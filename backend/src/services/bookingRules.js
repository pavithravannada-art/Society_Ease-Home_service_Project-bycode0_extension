import SlotCapacity from '../models/SlotCapacity.js';
import ApiError from '../utils/ApiError.js';
import { generateGatePassCode } from '../utils/codeGenerator.js';

const ACTIVE_BOOKING_STATUSES = ['Pending', 'Approved', 'In Progress'];

export function getSlotCapacity(bookingType) {
  return bookingType === 'SHIFTING' ? 1 : 2;
}

export async function reserveSlot({ bookingType, block, bookingDate, timeSlot }) {
  const key = { bookingType, block, bookingDate, timeSlot };
  const capacity = getSlotCapacity(bookingType);

  try {
    const updated = await SlotCapacity.findOneAndUpdate(
      { ...key, activeCount: { $lt: capacity } },
      { $inc: { activeCount: 1 }, $setOnInsert: key },
      { new: true, upsert: true, setDefaultsOnInsert: false }
    );
    if (updated) return;
  } catch (error) {
    if (error.code !== 11000) throw error;

    const retried = await SlotCapacity.findOneAndUpdate(
      { ...key, activeCount: { $lt: capacity } },
      { $inc: { activeCount: 1 } },
      { new: true }
    );
    if (retried) return;
  }

  throw new ApiError(409, 'This time slot has reached capacity');
}

export async function releaseSlot({ bookingType, block, bookingDate, timeSlot }) {
  await SlotCapacity.updateOne(
    { bookingType, block, bookingDate, timeSlot, activeCount: { $gt: 0 } },
    { $inc: { activeCount: -1 } }
  );
}

export async function getAvailability({ block, bookingDate, bookingType }) {
  const capacity = getSlotCapacity(bookingType);
  const rows = await SlotCapacity.find({ block, bookingDate, bookingType }).lean();
  const counts = new Map(rows.map(({ timeSlot, activeCount }) => [timeSlot, activeCount]));

  return ['09:00-12:00', '12:00-15:00', '15:00-18:00'].map((timeSlot) => {
    const activeCount = counts.get(timeSlot) || 0;
    return {
      timeSlot,
      capacity,
      activeCount,
      available: Math.max(0, capacity - activeCount),
      status: activeCount >= capacity ? 'Full' : activeCount ? 'Limited' : 'Available',
    };
  });
}

export function hasMoveOutClearance(booking) {
  if (booking.bookingType !== 'SHIFTING' || booking.shiftingDetails?.moveType !== 'Move-Out') {
    return true;
  }

  const { duesCleared, noPendingComplaints, liftSlotConfirmed } =
    booking.shiftingDetails.clearance || {};
  return Boolean(duesCleared && noPendingComplaints && liftSlotConfirmed);
}

export async function createUniqueGatePassCode(SlotBooking) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateGatePassCode();
    const exists = await SlotBooking.exists({ gatePassCode: code });
    if (!exists) return code;
  }
  throw new ApiError(503, 'Could not generate a unique gate pass; try again');
}

export { ACTIVE_BOOKING_STATUSES };
