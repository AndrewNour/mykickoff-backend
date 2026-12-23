import { Router, Response } from 'express';
import { User } from '../../models/User';
import { requireAuth, AuthRequest } from '../../middlewares/authJwt';

const router = Router();

router.get('/preferences', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id)
    .populate('preferences.favoriteTeams', 'nameAr nameEn logoUrl shortName')
    .populate('preferences.favoriteLeagues', 'nameAr nameEn logoUrl shortName');
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ preferences: user.preferences });
});

router.put('/preferences', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const body = req.body || {};
  const current = user.preferences || ({} as any);
  user.preferences = {
    lang: body.lang ?? current.lang ?? 'ar',
    theme: body.theme ?? current.theme ?? 'dark',
    spoilerFree: typeof body.spoilerFree === 'boolean' ? body.spoilerFree : current.spoilerFree ?? false,
    onboardingCompleted:
      typeof body.onboardingCompleted === 'boolean'
        ? body.onboardingCompleted
        : current.onboardingCompleted ?? false,
    leagueOrder: Array.isArray(body.leagueOrder) ? body.leagueOrder : current.leagueOrder ?? [],
    matchOrder: body.matchOrder ?? current.matchOrder ?? {},
    favoriteTeams: Array.isArray(body.favoriteTeams) ? body.favoriteTeams : current.favoriteTeams ?? [],
    favoriteLeagues: Array.isArray(body.favoriteLeagues) ? body.favoriteLeagues : current.favoriteLeagues ?? [],
    notifications: body.notifications
      ? { ...(current.notifications || {}), ...body.notifications }
      : current.notifications,
  };
  user.markModified('preferences');
  await user.save();
  res.json({ preferences: user.preferences });
});

router.post('/push-subscribe', requireAuth, async (req: AuthRequest, res: Response) => {
  const { endpoint, keys } = req.body || {};
  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    res.status(400).json({ error: 'Invalid push subscription object' });
    return;
  }
  const user = await User.findById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const exists = user.pushSubscriptions.some((s) => s.endpoint === endpoint);
  if (!exists) {
    user.pushSubscriptions.push({ endpoint, keys });
    await user.save();
  }
  res.json({ ok: true, count: user.pushSubscriptions.length });
});

export default router;
