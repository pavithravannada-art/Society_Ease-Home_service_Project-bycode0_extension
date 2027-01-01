import mongoose from 'mongoose';

const serviceRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, required: true, unique: true },
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    block: { type: String, required: true, trim: true },
    flatNumber: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Plumbing',
        'Electrical',
        'Carpentry',
        'Cleaning',
        'Pest Control',
        'Appliance Repair',
      ],
      required: true,
    },
    title: { type: String, required: true, maxlength: 120, trim: true },
    description: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      required: true,
    },
    preferredDate: Date,
    status: {
      type: String,
      enum: ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Cancelled'],
      default: 'Open',
      index: true,
      required: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    dueAt: { type: Date, required: true },
    resolutionNote: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('ServiceRequest', serviceRequestSchema);
