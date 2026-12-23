import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { env } from '../config/env';
import { getCache } from '../config/redis';
import { getIO } from '../config/socket';
import { Match } from '../models/Match';
import { computeAiPrediction } from '../modules/ai/ai.service';
import { notificationService } from '../jobs/notification.service';

const router = Router();

function verifyHmacSignature(payload: string, signature?: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', env.WEBHOOK_SECRET).update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

// POST /api/webhooks/goal — <100ms HMAC-verified instant goal broadcast pipeline
router.post('/goal', async (req: Request, res: Response) => {
  const start = Date.now();
  try {
    const signature = req.header('X-Webhook-Signature');
    const rawBody = JSON.stringify(req.body || {});
    if (env.NODE_ENV === 'production' && !verifyHmacSignature(rawBody, signature)) {
      res.status(401).json({ error: 'Invalid HMAC webhook signature' });
      return;
    }

    const { matchId, teamSide = 'home', scorerAr, scorerEn, minute, eventKey } = req.body || {};
    if (!matchId) {
      res.status(400).json({ error: 'matchId is required' });
      return;
    }

    // Deduplication check via Redis/Memory Cache
    const cache = getCache();
    const dedupKey = `goal_dedup:${matchId}:${eventKey || `${teamSide}_${minute}`}`;
    const alreadySeen = await cache.get(dedupKey);
    if (alreadySeen) {
      res.json({ ok: true, deduplicated: true, latencyMs: Date.now() - start });
      return;
    }
    await cache.set(dedupKey, '1', 'EX', 120);

    const match = await Match.findById(matchId);
    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    if (teamSide === 'home') match.homeTeam.score += 1;
    else match.awayTeam.score += 1;
    if (minute) match.minute = Number(minute);
    match.status = 'LIVE';

    const goalEv = {
      minute: match.minute,
      type: 'GOAL' as const,
      teamSide: teamSide as 'home' | 'away',
      playerNameAr: scorerAr || 'هدف جديد',
      playerNameEn: scorerEn || 'Goal Scorer',
      detailAr: 'هدف مؤكد عبر البث المباشر',
      detailEn: 'Confirmed instant webhook goal',
    };
    match.events.push(goalEv);
    match.aiPrediction = computeAiPrediction(match);
    await match.save();

    const io = getIO();
    io?.emit('match:goal_alert', {
      matchId: String(match._id),
      minute: match.minute,
      teamSide,
      scorerAr: goalEv.playerNameAr,
      scorerEn: goalEv.playerNameEn,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      leagueNameAr: match.leagueNameAr,
      leagueNameEn: match.leagueNameEn,
      event: goalEv,
      aiPrediction: match.aiPrediction,
    });

    notificationService.sendGoalPush({
      matchId: String(match._id),
      homeTeamId: String(match.homeTeam.teamId),
      awayTeamId: String(match.awayTeam.teamId),
      title: `⚽ GOAL! ${match.homeTeam.nameEn} ${match.homeTeam.score}-${match.awayTeam.score} ${match.awayTeam.nameEn}`,
      body: `${goalEv.playerNameEn} (${match.minute}')`,
    });

    res.json({ ok: true, latencyMs: Date.now() - start });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
