import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['resident', 'staff', 'admin'],
      default: 'resident',
      required: true,
    },
    block: {
      type: String,
      trim: true,
      required() {
        return this.role === 'resident';
      },
    },
    flatNumber: {
      type: String,
      trim: true,
      required() {
        return this.role === 'resident';
      },
    },
    specialization: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
