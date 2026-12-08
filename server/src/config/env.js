import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

function requireEnv(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

const nodeEnv = (process.env.NODE_ENV || 'development').trim();
const jwtSecret = requireEnv('JWT_SECRET');

if (
  nodeEnv === 'production' &&
  (jwtSecret.length < 16 ||
    jwtSecret.includes('replace_with') ||
    jwtSecret.includes('local_dev'))
) {
  throw new Error(
    'Production JWT_SECRET must be a strong secret of at least 16 characters.'
  );
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isDevelopment: nodeEnv === 'development',
  isProduction: nodeEnv === 'production',
  dbPath: path.resolve(SERVER_ROOT, process.env.DB_PATH || './database/foodiehub.sqlite'),
  jwtSecret,
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
};
