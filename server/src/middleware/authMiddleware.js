import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findUserById } from '../models/userModel.js';
import { AppError } from '../utils/apiResponse.js';

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token.trim();
}

/**
 * Require a valid JWT and attach the authenticated user to req.user.
 */
export function authenticate(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = findUserById(decoded.userId);
    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid authentication token.', 401));
  }
}

/**
 * Attach req.user if a valid Bearer token is present, without blocking anonymous access.
 */
export function optionalAuthenticate(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = findUserById(decoded.userId);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token on optional auth routes
  }

  return next();
}

