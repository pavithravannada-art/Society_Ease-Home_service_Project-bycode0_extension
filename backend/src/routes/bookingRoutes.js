import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  createBooking,
  getBooking,
  getBookingAvailability,
  listBookings,
  reviewBooking,
  updateBookingStatus,
  updateMoveOutClearance,
  verifyGatePass,
} from '../controllers/bookingController.js';
import { bookingCreateSchema, bookingReviewSchema, bookingStatusSchema } from '../validators/booking.js';
import { z } from 'zod';

const router = Router();
router.use(authenticate);
router.get('/availability', getBookingAvailability);
router.get('/verify-pass/:code', authorize('staff', 'admin'), verifyGatePass);
router.get('/', listBookings);
router.post('/', authorize('resident', 'admin'), validate(bookingCreateSchema), createBooking);
router.patch('/:id/review', authorize('admin'), validate(bookingReviewSchema), reviewBooking);
router.patch(
  '/:id/clearance',
  authorize('admin'),
  validate(z.object({
    duesCleared: z.boolean().optional(),
    noPendingComplaints: z.boolean().optional(),
    liftSlotConfirmed: z.boolean().optional(),
  }).refine((value) => Object.keys(value).length > 0)),
  updateMoveOutClearance
);
router.patch('/:id/status', validate(bookingStatusSchema), updateBookingStatus);
router.get('/:id', getBooking);

export default router;
