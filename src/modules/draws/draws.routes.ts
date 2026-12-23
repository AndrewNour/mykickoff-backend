import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { DrawBracket } from '../../models/SecondaryModels';
import { getIO } from '../../config/socket';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const draws = await DrawBracket.find({}).sort({ createdAt: -1 }).lean();
  res.json({ draws });
});

router.get('/:tournamentId/live', async (req: Request, res: Response) => {
  const { tournamentId } = req.params;
  const query = mongoose.isValidObjectId(tournamentId)
    ? { $or: [{ tournamentId }, { _id: tournamentId }] }
    : { slug: tournamentId };
  const draw = await DrawBracket.findOne(query).lean();
  if (!draw) {
    res.status(404).json({ error: 'Live draw not found' });
    return;
  }
  res.json({ draw });
});

// POST /api/draws/:tournamentId/reveal-next — Reveals next unrevealed tie live over Socket.IO!
router.post('/:tournamentId/reveal-next', async (req: Request, res: Response) => {
  const { tournamentId } = req.params;
  const query = mongoose.isValidObjectId(tournamentId)
    ? { $or: [{ tournamentId }, { _id: tournamentId }] }
    : { slug: tournamentId };
  const draw = await DrawBracket.findOne(query);
  if (!draw) {
    res.status(404).json({ error: 'Live draw not found' });
    return;
  }

  const r16 = draw.rounds.find((r) => r.roundKey === 'R16');
  const nextTie = r16?.ties.find((t) => !t.revealed);

  if (!nextTie) {
    draw.status = 'COMPLETED';
    await draw.save();
    res.json({ draw, completed: true });
    return;
  }

  nextTie.revealed = true;
  const order = draw.feed.length + 1;
  const feedItem = {
    order,
    tieId: nextTie.tieId,
    messageAr: `سحب جديد في القرعة! ${nextTie.homeTeam?.nameAr} يواجه ${nextTie.awayTeam?.nameAr}`,
    messageEn: `New tie drawn! ${nextTie.homeTeam?.nameEn} vs ${nextTie.awayTeam?.nameEn}`,
    revealedAt: new Date(),
  };
  draw.feed.unshift(feedItem);

  const remaining = r16?.ties.filter((t) => !t.revealed).length || 0;
  if (remaining === 0) {
    draw.status = 'COMPLETED';
  }
  await draw.save();

  const io = getIO();
  if (io) {
    io.emit('draw:tie_revealed', {
      tournamentId: String(draw.tournamentId),
      drawId: String(draw._id),
      tie: nextTie,
      feedItem,
      status: draw.status,
    });
  }

  res.json({ draw, revealedTie: nextTie, feedItem });
});

// Reset draw to demo again
router.post('/:tournamentId/reset', async (req: Request, res: Response) => {
  const { tournamentId } = req.params;
  const query = mongoose.isValidObjectId(tournamentId)
    ? { $or: [{ tournamentId }, { _id: tournamentId }] }
    : { slug: tournamentId };
  const draw = await DrawBracket.findOne(query);
  if (!draw) {
    res.status(404).json({ error: 'Live draw not found' });
    return;
  }
  const r16 = draw.rounds.find((r) => r.roundKey === 'R16');
  if (r16) {
    r16.ties.forEach((t, idx) => {
      t.revealed = idx < 5;
    });
  }
  draw.feed = draw.feed.slice(-5);
  draw.status = 'LIVE';
  await draw.save();
  res.json({ draw });
});

export default router;
