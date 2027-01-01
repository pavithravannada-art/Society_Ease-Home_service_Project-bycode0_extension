import mongoose from 'mongoose';
import ServiceRequest from '../models/ServiceRequest.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCode } from '../utils/codeGenerator.js';
import { canTransitionService, serviceSlaHours } from '../services/statusTransitions.js';

function validId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid service request ID');
}

export const listServices = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const query = {};

  if (req.user.role === 'resident') query.resident = req.user._id;
  if (req.user.role === 'staff') query.assignedTo = req.user._id;
  if (req.query.status) query.status = req.query.status;
  if (req.query.priority) query.priority = req.query.priority;
  if (req.query.search) {
    const search = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { requestCode: { $regex: search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    ServiceRequest.find(query)
      .populate('resident', 'name block flatNumber')
      .populate('assignedTo', 'name specialization')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ServiceRequest.countDocuments(query),
  ]);
  res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const createService = asyncHandler(async (req, res) => {
  let resident = req.user;
  if (req.user.role === 'admin' && !req.body.resident) {
    throw new ApiError(400, 'Admin-created service requests must specify a resident');
  }
  if (req.user.role === 'admin') {
    resident = await User.findById(req.body.resident);
    if (!resident || resident.role !== 'resident') throw new ApiError(400, 'Resident account not found');
  }

  const dueAt = new Date(Date.now() + serviceSlaHours(req.body.priority) * 60 * 60 * 1000);
  const record = await ServiceRequest.create({
    requestCode: generateCode('SRV'),
    resident: resident._id,
    block: resident.block,
    flatNumber: resident.flatNumber,
    category: req.body.category,
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority,
    preferredDate: req.body.preferredDate,
    dueAt,
  });

  res.status(201).json({ item: record });
});

export const getService = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await ServiceRequest.findById(req.params.id)
    .populate('resident', 'name block flatNumber')
    .populate('assignedTo', 'name specialization phone');
  if (!item) throw new ApiError(404, 'Service request not found');

  const isOwner = item.resident._id.equals(req.user._id);
  const isAssignedStaff = req.user.role === 'staff' && item.assignedTo?._id.equals(req.user._id);
  if (!isOwner && !isAssignedStaff && req.user.role !== 'admin') {
    throw new ApiError(403, 'You cannot view this service request');
  }

  res.json({ item });
});

export const updateServiceStatus = asyncHandler(async (req, res) => {
  validId(req.params.id);
  const item = await ServiceRequest.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Service request not found');

  const isOwner = item.resident.equals(req.user._id);
  const isAssignedStaff = req.user.role === 'staff' && item.assignedTo?.equals(req.user._id);
  const { status } = req.body;
  if (req.user.role === 'resident' && (!isOwner || !['Cancelled', 'Closed'].includes(status))) {
    throw new ApiError(403, 'Residents may only cancel or close their own requests');
  }
  if (req.user.role === 'staff' && (!isAssignedStaff || !['In Progress', 'Resolved'].includes(status))) {
    throw new ApiError(403, 'Staff may only update assigned requests to In Progress or Resolved');
  }
  if (!canTransitionService(item.status, status)) {
    throw new ApiError(400, `Cannot change service status from ${item.status} to ${status}`);
  }

  item.status = status;
  if (req.body.resolutionNote && ['Resolved', 'Closed'].includes(status)) {
    item.resolutionNote = req.body.resolutionNote;
  }
  await item.save();
  res.json({ item });
});

export const assignService = asyncHandler(async (req, res) => {
  validId(req.params.id);
  if (!mongoose.isValidObjectId(req.body.assignedTo)) {
    throw new ApiError(400, 'Invalid staff user ID');
  }
  const [item, staff] = await Promise.all([
    ServiceRequest.findById(req.params.id),
    User.findById(req.body.assignedTo),
  ]);
  if (!item) throw new ApiError(404, 'Service request not found');
  if (!staff || staff.role !== 'staff') throw new ApiError(400, 'Assigned user must be staff');
  if (item.status !== 'Assigned' && !canTransitionService(item.status, 'Assigned')) {
    throw new ApiError(400, `Cannot assign a request with status ${item.status}`);
  }

  item.assignedTo = staff._id;
  item.status = 'Assigned';
  await item.save();
  res.json({ item });
});
