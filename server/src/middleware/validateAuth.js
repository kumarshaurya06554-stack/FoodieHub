import { AppError } from '../utils/apiResponse.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isSafeImagePath(value) {
  if (!value) return true;
  if (value.startsWith('/')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateRegister(req, res, next) {
  const { name, email, password, profile_image: profileImage } = req.body || {};
  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    errors.push('Name must be between 2 and 80 characters.');
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()) || email.trim().length > 120) {
    errors.push('Please provide a valid email address.');
  }

  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    errors.push('Password must be between 6 and 100 characters.');
  }

  if (
    profileImage !== undefined &&
    profileImage !== '' &&
    (typeof profileImage !== 'string' ||
      profileImage.trim().length > 500 ||
      !isSafeImagePath(profileImage.trim()))
  ) {
    errors.push('Profile image must be a valid HTTP(S) URL or path under 500 characters.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.profile_image = typeof profileImage === 'string' ? profileImage.trim() : '';
  return next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('Please provide a valid email address.');
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }

  req.body.email = email.trim().toLowerCase();
  return next();
}

