import mongoose from 'mongoose';
import SlotBooking from '../models/SlotBooking.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCode } from '../utils/codeGenerator.js';
import { canTransitionBooking } from '../services/statusTransitions.js';
import {
  ACTIVE_BOOKING_STATUSES,
  createUniqueGatePassCode,
  getAvailability,
  hasMoveOutClearance,
  releaseSlot,
  reserveSlot,
} from '../services/bookingRules.js';

function validId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid booking ID');
}

export const getBookingAvailability = asyncHandler(async (req, res) => {
  const { date, type } = req.query;
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date || '') ||
    Number.isNaN(parsedDate.valueOf()) ||
    parsedDate.toISOString().slice(0, 10) !== date ||
    !['ELECTRONICS', 'SHIFTING'].includes(type)
  ) {
    throw new ApiError(400, 'A valid date and booking type are required');
  }
  const block = req.user.role === 'resident' ? req.user.block : req.query.block;
  if (!block) throw new ApiError(400, 'Block is required');

  const slots = await getAvailability({ block, bookingDate: date, bookingType: type });
  res.json({ block, date, type, slots });
});

export const listBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const query = {};

  if (req.user.role === 'resident') query.resident = req.user._id;
  if (req.query.type && ['ELECTRONICS', 'SHIFTING'].includes(req.query.type)) {
    query.bookingType = req.query.type;
  }
  if (req.query.status) query.status = req.query.status;
  if (req.query.search) {
    const search = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { bookingCode: { $regex: search, $options: 'i' } },
      { vendorOrMoverName: { $regex: search, $options: 'i' } },
      { block: { $regex: search, $options: 'i' } },
      { flatNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    SlotBooking.find(query)
      .populate('resident', 'name block flatNumber phone')
      .sort({ bookingDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    SlotBooking.countDocuments(query),
  ]);
  res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const createBooking = asyncHandler(async (req, res) => {
  let resident = req.user;
  if (req.user.role === 'admin') {
    if (!req.body.resident) throw new ApiError(400, 'Admin-created bookings must specify a resident');
    resident = await User.findById(req.body.resident);
    if (!resident || resident.role !== 'resident') throw new ApiError(400, 'Resident account not found');
  }

  const booking = {
    bookingType: req.body.bookingType,
    resident: resident._id,
    block: resident.block,
    flatNumber: resident.flatNumber,
    bookingDate: req.body.bookingDate,
    timeSlot: req.body.timeSlot,
    needsServiceLift: req.body.needsServiceLift,
    vendorOrMoverName: req.body.vendorOrMoverName,
    contactPhone: req.body.contactPhone,
    vehicleNumber: req.body.vehicleNumber,
    ...(req.body.bookingType === 'ELECTRONICS'
      ? { electronicsDetails: req.body.electronicsDetails }
      : { shiftingDetails: req.body.shiftingDetails }),
  };

  await reserveSlot(booking);
  try {
    const item = await SlotBooking.create({
      ...booking,
      bookingCode: generateCode(booking.bookingType === 'ELECTRONICS' ? 'ELC' : 'SHF'),
    });
    res.status(201).json({ item });
  } catch (error) {
    await releaseSlot(booking);
    if (error.code === 11000) throw new ApiError(409, 'Could not reserve this booking slot');
    throw error;
  }
});

export const getBooking = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await SlotBooking.findById(req.params.id).populate(
    'resident',
    'name block flatNumber phone'
  );
  if (!item) throw new ApiError(404, 'Booking not found');

  const isOwner = item.resident._id.equals(req.user._id);
  if (!isOwner && !['staff', 'admin'].includes(req.user.role)) {
    throw new ApiError(403, 'You cannot view this booking');
  }
  res.json({ item });
});

export const reviewBooking = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await SlotBooking.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Booking not found');
  if (item.status !== 'Pending') throw new ApiError(400, 'Only pending bookings can be reviewed');

  if (req.body.decision === 'Approved') {
    if (!hasMoveOutClearance(item)) {
      throw new ApiError(400, 'Complete all move-out clearance checks before approval');
    }
    item.status = 'Approved';
  } else {
    item.status = 'Rejected';
  }
  item.adminRemarks = req.body.adminRemarks;
  if (item.status === 'Rejected') {
    await item.save();
  } else {
    let saved = false;
    for (let attempt = 0; attempt < 5 && !saved; attempt += 1) {
      item.gatePassCode = await createUniqueGatePassCode(SlotBooking);
      try {
        await item.save();
        saved = true;
      } catch (error) {
        if (error.code !== 11000 || attempt === 4) throw error;
      }
    }
    if (!saved) throw new ApiError(503, 'Could not issue a unique gate pass; try again');
  }

  if (item.status === 'Rejected') await releaseSlot(item);
  res.json({ item });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await SlotBooking.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Booking not found');

  const isOwner = item.resident.equals(req.user._id);
  if (req.user.role === 'resident' && (!isOwner || req.body.status !== 'Cancelled')) {
    throw new ApiError(403, 'Residents may only cancel their own bookings');
  }
  if (req.user.role === 'staff' && !['In Progress', 'Completed'].includes(req.body.status)) {
    throw new ApiError(403, 'Staff may only mark bookings In Progress or Completed');
  }
  if (!canTransitionBooking(item.status, req.body.status)) {
    throw new ApiError(400, `Cannot change booking status from ${item.status} to ${req.body.status}`);
  }

  item.status = req.body.status;
  await item.save();
  if (['Cancelled', 'Completed'].includes(item.status)) await releaseSlot(item);
  res.json({ item });
});

export const updateMoveOutClearance = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await SlotBooking.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Booking not found');
  if (item.bookingType !== 'SHIFTING' || item.shiftingDetails?.moveType !== 'Move-Out') {
    throw new ApiError(400, 'Clearance checklist only applies to move-out bookings');
  }

  item.shiftingDetails.clearance = {
    ...(item.shiftingDetails.clearance?.toObject() || {}),
    ...req.body,
  };
  await item.save();
  res.json({ item });
});

export const verifyGatePass = asyncHandler(async (req, res) => {
  const code = req.params.code;
  if (!/^\d{6}$/.test(code)) {
    return res.json({ valid: false, status: 'Invalid / Expired' });
  }
  const item = await SlotBooking.findOne({
    gatePassCode: code,
    status: { $in: ACTIVE_BOOKING_STATUSES.slice(1) },
  }).populate('resident', 'name block flatNumber');

  if (!item) return res.json({ valid: false, status: 'Invalid / Expired' });
  res.json({
    valid: true,
    status: item.status,
    booking: {
      bookingCode: item.bookingCode,
      bookingType: item.bookingType,
      bookingDate: item.bookingDate,
      timeSlot: item.timeSlot,
      block: item.block,
      flatNumber: item.flatNumber,
      vendorOrMoverName: item.vendorOrMoverName,
      resident: item.resident.name,
    },
  });
});
