import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listStaff = asyncHandler(async (req, res) => {
  const items = await User.find({ role: 'staff' })
    .select('name phone specialization')
    .sort({ name: 1 });
  res.json({ items });
});
