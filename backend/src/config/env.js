import dotenv from 'dotenv';

dotenv.config();

const toInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production.');
}

export const env = Object.freeze({
  nodeEnv,
  isProduction,
  port: toInteger(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/productivity_analytics',
  jwtSecret: process.env.JWT_SECRET || 'local-development-secret-change-before-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  extensionOrigin: process.env.EXTENSION_ORIGIN || '',
  rateLimitWindowMs: toInteger(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: toInteger(process.env.RATE_LIMIT_MAX, 300),
  reportTimezone: process.env.REPORT_TIMEZONE || 'Asia/Kolkata'
});

export const allowedOrigins = [env.clientOrigin, env.extensionOrigin].filter(Boolean);
