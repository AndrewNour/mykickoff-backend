import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { User } from '../../models/User';
import { env } from '../../config/env';
import { validateBody } from '../../middlewares/validate';
import { requireAuth, AuthRequest } from '../../middlewares/authJwt';
import { authRateLimiter } from '../../middlewares/rateLimit';

const router = Router();
const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID || undefined);

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  username: z.string().min(2).max(40).optional(),
  email: z.string().email(),
  password: z.string().min(3).max(128),
});

const loginSchema = z.object({
  email: z.string().min(1), // accepts username (e.g. "andrew") OR email!
  password: z.string().min(1),
});

function signTokens(user: { _id: any; email: string; role: string }) {
  const payload = { id: String(user._id), email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, env.JWT_SECRET, { expiresIn: '2h' });
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
  return { accessToken, refreshToken };
}

function sanitizeUser(user: any) {
  return {
    id: String(user._id),
    username: user.username || '',
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || '',
    role: user.role,
    predictionPoints: user.predictionPoints || 0,
    preferences: user.preferences,
  };
}

router.post('/register', authRateLimiter, validateBody(registerSchema), async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      preferences: {
        lang: 'ar',
        theme: 'dark',
        spoilerFree: false,
        onboardingCompleted: false,
        leagueOrder: [],
        matchOrder: {},
        favoriteTeams: [],
        favoriteLeagues: [],
        notifications: { goals: true, kickoff: true, lineups: true, var: true, fullTime: true, teamOverrides: {} },
      },
    });
    const tokens = signTokens(user);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();

    res.status(201).json({
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/login', authRateLimiter, validateBody(loginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const identifier = String(email || '').trim().toLowerCase();
    const user = await User.findOne({
      $or: [
        { email: identifier },
        { username: identifier },
        { name: new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      ],
    });
    if (!user || !user.passwordHash) {
      res.status(401).json({ error: 'بيانات الدخول غير صحيحة / Invalid username or password' });
      return;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: 'بيانات الدخول غير صحيحة / Invalid username or password' });
      return;
    }
    const tokens = signTokens(user);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();

    res.json({
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

router.post('/google', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      res.status(400).json({
        error: 'يلزم رمز Google OAuth حقيقي لتسجيل الدخول بجوجل / Valid Google credential token is required',
      });
      return;
    }
    if (!env.GOOGLE_CLIENT_ID) {
      res.status(503).json({
        error:
          'تسجيل الدخول عبر Google غير مُفعّل بعد على الخادم (أضف GOOGLE_CLIENT_ID في إعدادات Vercel) — يمكنك إنشاء حساب أو الدخول بالبريد الإلكتروني وكلمة المرور.',
      });
      return;
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      res.status(401).json({ error: 'بيانات حساب Google غير صالحة / Invalid Google credential' });
      return;
    }

    const email = payload.email.toLowerCase();
    const name = payload.name || email.split('@')[0];
    const googleId = payload.sub;
    const avatarUrl = payload.picture || '';

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        avatarUrl,
        preferences: {
          lang: 'ar',
          theme: 'dark',
          spoilerFree: false,
          onboardingCompleted: false,
          leagueOrder: [],
          matchOrder: {},
          favoriteTeams: [],
          favoriteLeagues: [],
          notifications: { goals: true, kickoff: true, lineups: true, var: true, fullTime: true, teamOverrides: {} },
        },
      });
    } else {
      user.googleId = googleId;
      if (avatarUrl) user.avatarUrl = avatarUrl;
      await user.save();
    }

    const tokens = signTokens(user);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();

    res.json({
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'فشل تسجيل الدخول عبر Google / Google auth failed' });
  }
});

router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(401).json({ error: 'Refresh token required' });
      return;
    }
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { id: string; email: string; role: string };
    const user = await User.findById(decoded.id);
    if (!user || !user.refreshTokenHash) {
      res.status(401).json({ error: 'Session expired' });
      return;
    }
    const valid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!valid) {
      res.status(401).json({ error: 'Refresh token mismatch' });
      return;
    }
    const tokens = signTokens(user);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();
    res.json({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/logout', requireAuth, async (req: AuthRequest, res: Response) => {
  await User.findByIdAndUpdate(req.user!.id, { $unset: { refreshTokenHash: 1 } });
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

export default router;
