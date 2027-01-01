import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['General', 'Maintenance', 'Emergency', 'Event'],
      default: 'General',
      required: true,
    },
    targetBlock: { type: String, default: 'ALL', trim: true },
    pinned: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Notice', noticeSchema);
