import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import {
  createUser,
  findUserByEmail,
  getUserProfileWithStats,
} from '../models/userModel.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

function signToken(user) {
  return jwt.sign({ userId: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, profile_image: profileImage } = req.body;

    const existing = findUserByEmail(email);
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = createUser({ name, email, passwordHash, profileImage });
    const token = signToken(user);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account registered successfully',
      data: { user, token },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const userRecord = findUserByEmail(email);
    if (!userRecord) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const passwordMatches = await bcrypt.compare(password, userRecord.password);
    if (!passwordMatches) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      profile_image: userRecord.profile_image || '',
      created_at: userRecord.created_at,
    };

    const token = signToken(user);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged in successfully',
      data: { user, token },
    });
  } catch (error) {
    return next(error);
  }
}

export function getMe(req, res, next) {
  try {
    const profile = getUserProfileWithStats(req.user.id);
    if (!profile) {
      return next(new AppError('User account not found.', 404));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Authenticated user fetched successfully',
      data: profile,
    });
  } catch (error) {
    return next(error);
  }
}

