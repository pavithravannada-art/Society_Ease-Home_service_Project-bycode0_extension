import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    block: user.block,
    flatNumber: user.flatNumber,
    specialization: user.specialization,
  };
}

function createToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, block, flatNumber } = req.body;
  const existing = await User.exists({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({
      name,
      email,
      passwordHash,
      phone,
      block,
      flatNumber,
      role: 'resident',
    });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'An account with this email already exists');
    throw error;
  }

  res.status(201).json({ user: publicUser(user), token: createToken(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ user: publicUser(user), token: createToken(user) });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export { publicUser };
