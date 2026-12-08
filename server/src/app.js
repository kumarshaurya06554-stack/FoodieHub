import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { sendError, sendSuccess } from './utils/apiResponse.js';

const app = express();
app.set('trust proxy', 1);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, '');
  if (env.corsOrigins.includes(normalized)) return true;
  if (env.isDevelopment) {
    return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(normalized);
  }
  return false;
}

/**
 * Lightweight zero-dependency sliding-window rate limiter for auth endpoints in production.
 */
function createAuthRateLimiter({ windowMs = 15 * 60 * 1000, max = 40 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    if (!env.isProduction) return next();
    const key = req.ip || 'unknown';
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      return sendError(res, {
        statusCode: 429,
        message: 'Too many authentication attempts. Please wait a few minutes and try again.',
      });
    }

    entry.count += 1;
    return next();
  };
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin(origin, callback) {
      return callback(null, isAllowedOrigin(origin));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) =>
  sendSuccess(res, {
    statusCode: 200,
    message: 'FoodieHub API is healthy',
    data: { status: 'ok', environment: env.nodeEnv },
  })
);

app.use('/api/auth', createAuthRateLimiter(), authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/users', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
