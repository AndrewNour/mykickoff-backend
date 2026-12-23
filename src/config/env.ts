import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  MONGO_URI: process.env.MONGO_URI || '',
  REDIS_URL: process.env.REDIS_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'mykickoff_access_secret_dev',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'mykickoff_refresh_secret_dev',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  API_FOOTBALL_KEY: process.env.API_FOOTBALL_KEY || '',
  HIGHLIGHTLY_API_KEY: process.env.HIGHLIGHTLY_API_KEY || '',
  SPORTMONKS_KEY: process.env.SPORTMONKS_KEY || '',
  NEWS_API_KEY: process.env.NEWS_API_KEY || '',
  GNEWS_API_KEY: process.env.GNEWS_API_KEY || '',
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || 'mykickoff_hmac_secret',
  R2_BUCKET: process.env.R2_BUCKET || 'mykickoff-logos',
  CDN_BASE_URL: process.env.CDN_BASE_URL || '',
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY || '',
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY || '',
  VAPID_SUBJECT: process.env.VAPID_SUBJECT || 'mailto:alerts@mykickoff.com',
  ENABLE_LIVE_SIMULATOR: process.env.ENABLE_LIVE_SIMULATOR !== 'false',
};
