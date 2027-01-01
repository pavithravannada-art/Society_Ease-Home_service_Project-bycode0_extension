import ServiceRequest from '../models/ServiceRequest.js';
import SlotBooking from '../models/SlotBooking.js';
import Notice from '../models/Notice.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const serviceFilter = {};
  const bookingFilter = {};
  if (req.user.role === 'resident') {
    serviceFilter.resident = req.user._id;
    bookingFilter.resident = req.user._id;
  } else if (req.user.role === 'staff') {
    serviceFilter.assignedTo = req.user._id;
  }

  const [serviceCounts, bookingCounts, pinnedNotices, recentServices, recentBookings] =
    await Promise.all([
      ServiceRequest.aggregate([
        { $match: serviceFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      SlotBooking.aggregate([
        { $match: bookingFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Notice.find(
        req.user.role === 'resident'
          ? { pinned: true, targetBlock: { $in: ['ALL', req.user.block] } }
          : { pinned: true }
      ).sort({ createdAt: -1 }).limit(5),
      ServiceRequest.find(serviceFilter).sort({ createdAt: -1 }).limit(5)
        .populate('resident', 'name block flatNumber'),
      SlotBooking.find(bookingFilter).sort({ createdAt: -1 }).limit(5)
        .populate('resident', 'name block flatNumber'),
    ]);

  res.json({
    services: Object.fromEntries(serviceCounts.map(({ _id, count }) => [_id, count])),
    bookings: Object.fromEntries(bookingCounts.map(({ _id, count }) => [_id, count])),
    pinnedNotices,
    recentServices,
    recentBookings,
  });
});
