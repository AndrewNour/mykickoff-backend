import type { Request, Response } from 'express';
import { createApp } from './app';
import { connectDB } from './config/db';
import { initRedis } from './config/redis';

const app = createApp();
let initialized = false;

async function ensureReady() {
  if (!initialized) {
    initRedis();
    initialized = true;
  }
  await connectDB();
}

export default async function handler(req: Request, res: Response) {
  try {
    await ensureReady();
    return app(req, res);
  } catch (err: any) {
    console.error('[Vercel Handler] Startup error:', err?.message || err);
    res.status(500).json({ error: 'Server initialization failed' });
  }
}
