import mongoose from 'mongoose';

const timeSlots = ['09:00-12:00', '12:00-15:00', '15:00-18:00'];

const slotBookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true },
    bookingType: {
      type: String,
      enum: ['ELECTRONICS', 'SHIFTING'],
      required: true,
      index: true,
    },
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    block: { type: String, required: true, trim: true },
    flatNumber: { type: String, required: true, trim: true },
    bookingDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    timeSlot: { type: String, enum: timeSlots, required: true },
    needsServiceLift: { type: Boolean, default: true },
    vendorOrMoverName: { type: String, required: true, trim: true },
    contactPhone: { type: String, required: true, trim: true },
    vehicleNumber: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'In Progress', 'Completed', 'Rejected', 'Cancelled'],
      default: 'Pending',
      index: true,
      required: true,
    },
    gatePassCode: { type: String, unique: true, sparse: true },
    adminRemarks: { type: String, trim: true },
    electronicsDetails: {
      itemType: {
        type: String,
        enum: ['AC', 'TV', 'Fridge', 'Washing Machine', 'RO Purifier', 'Furniture', 'Other'],
      },
      brandModel: { type: String, trim: true },
      requiresInstallation: Boolean,
      quantity: { type: Number, min: 1 },
    },
    shiftingDetails: {
      moveType: { type: String, enum: ['Move-In', 'Move-Out'] },
      otherAddress: { type: String, trim: true },
      estimatedBoxes: { type: Number, min: 1 },
      heavyItems: [{ type: String, trim: true }],
      clearance: {
        duesCleared: { type: Boolean, default: false },
        noPendingComplaints: { type: Boolean, default: false },
        liftSlotConfirmed: { type: Boolean, default: false },
      },
    },
  },
  { timestamps: true }
);

slotBookingSchema.index({ bookingType: 1, block: 1, bookingDate: 1, timeSlot: 1, status: 1 });

export default mongoose.model('SlotBooking', slotBookingSchema);
