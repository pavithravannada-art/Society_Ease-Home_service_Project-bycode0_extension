import mongoose from 'mongoose';

const slotCapacitySchema = new mongoose.Schema(
  {
    bookingType: { type: String, enum: ['ELECTRONICS', 'SHIFTING'], required: true },
    block: { type: String, required: true },
    bookingDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    activeCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

slotCapacitySchema.index(
  { bookingType: 1, block: 1, bookingDate: 1, timeSlot: 1 },
  { unique: true }
);

export default mongoose.model('SlotCapacity', slotCapacitySchema);
