import { z } from 'zod';

const commonBookingFields = {
  resident: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  block: z.string().trim().min(1).max(20).optional(),
  flatNumber: z.string().trim().min(1).max(20).optional(),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Invalid calendar date'),
  timeSlot: z.enum(['09:00-12:00', '12:00-15:00', '15:00-18:00']),
  needsServiceLift: z.boolean().default(true),
  vendorOrMoverName: z.string().trim().min(1).max(120),
  contactPhone: z.string().trim().min(7).max(20),
  vehicleNumber: z.string().trim().max(30).optional(),
};

export const bookingCreateSchema = z.discriminatedUnion('bookingType', [
  z.object({
    ...commonBookingFields,
    bookingType: z.literal('ELECTRONICS'),
    electronicsDetails: z.object({
      itemType: z.enum(['AC', 'TV', 'Fridge', 'Washing Machine', 'RO Purifier', 'Furniture', 'Other']),
      brandModel: z.string().trim().max(120).optional(),
      requiresInstallation: z.boolean().default(false),
      quantity: z.number().int().min(1).max(20).default(1),
    }).strict(),
  }).strict(),
  z.object({
    ...commonBookingFields,
    bookingType: z.literal('SHIFTING'),
    shiftingDetails: z.object({
      moveType: z.enum(['Move-In', 'Move-Out']),
      otherAddress: z.string().trim().max(300).optional(),
      estimatedBoxes: z.number().int().min(1).max(1000),
      heavyItems: z.array(z.string().trim().min(1).max(100)).max(50).default([]),
    }).strict(),
  }).strict(),
]);

export const bookingReviewSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  adminRemarks: z.string().trim().max(2000).optional(),
});

export const bookingStatusSchema = z.object({
  status: z.enum(['In Progress', 'Completed', 'Cancelled']),
});
