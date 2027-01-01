import mongoose from 'mongoose';
import Notice from '../models/Notice.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotices = asyncHandler(async (req, res) => {
  const query = req.user.role === 'resident'
    ? { targetBlock: { $in: ['ALL', req.user.block] } }
    : {};
  const items = await Notice.find(query)
    .populate('createdBy', 'name')
    .sort({ pinned: -1, createdAt: -1 });
  res.json({ items });
});

export const createNotice = asyncHandler(async (req, res) => {
  const item = await Notice.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ item });
});

export const deleteNotice = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid notice ID');
  const item = await Notice.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Notice not found');
  res.json({ deleted: true });
});
