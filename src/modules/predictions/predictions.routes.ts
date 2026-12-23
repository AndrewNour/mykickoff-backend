import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { Prediction, PrivateLeague } from '../../models/SecondaryModels';
import { User } from '../../models/User';
import { Match } from '../../models/Match';
import { espnLiveService } from '../../providers/espnLive.service';
import { requireAuth, optionalAuth, AuthRequest } from '../../middlewares/authJwt';

const router = Router();

// Official Scoring System:
// Exact score = 3 pts | Correct winner/draw = 1 pt | Wrong = 0 pts
export function scorePrediction(
  predHome: number,
  predAway: number,
  actualHome: number,
  actualAway: number
): number {
  if (predHome === actualHome && predAway === actualAway) return 3;
  const predOutcome = predHome > predAway ? 'home' : predAway > predHome ? 'away' : 'draw';
  const actualOutcome = actualHome > actualAway ? 'home' : actualAway > actualHome ? 'away' : 'draw';
  return predOutcome === actualOutcome ? 1 : 0;
}

// GET /api/predictions — user's predictions
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const predictions = await Prediction.find({ userId: req.user!.id })
    .populate('matchId', 'homeTeam awayTeam status kickoffAt leagueNameAr leagueNameEn')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ predictions });
});

// POST /api/predictions — create or update match score prediction
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { matchId, predictedHomeScore, predictedAwayScore } = req.body;
    if (!matchId || predictedHomeScore === undefined || predictedAwayScore === undefined) {
      res.status(400).json({ error: 'matchId, predictedHomeScore, and predictedAwayScore are required' });
      return;
    }

    // Lock predictions once match has kicked off!
    if (String(matchId).startsWith('espn-')) {
      const m = await espnLiveService.fetchMatchSummary(String(matchId).replace(/^espn-/, ''));
      if (m && m.status !== 'SCHEDULED') {
        res.status(400).json({ error: 'Predictions are locked once the match has started' });
        return;
      }
    } else {
      const m = await Match.findById(matchId).select('status').lean();
      if (m && m.status !== 'SCHEDULED') {
        res.status(400).json({ error: 'Predictions are locked once the match has started' });
        return;
      }
    }
    const homeS = Math.max(0, Math.min(20, Number(predictedHomeScore)));
    const awayS = Math.max(0, Math.min(20, Number(predictedAwayScore)));
    const predictedWinner: 'home' | 'draw' | 'away' =
      homeS > awayS ? 'home' : awayS > homeS ? 'away' : 'draw';

    const existing = await Prediction.findOne({ userId: req.user!.id, matchId });
    const prediction = await Prediction.findOneAndUpdate(
      { userId: req.user!.id, matchId },
      { predictedHomeScore: homeS, predictedAwayScore: awayS, predictedWinner },
      { upsert: true, new: true }
    );

    // Increment crowdVotes if new prediction (points are awarded strictly on match completion: 3 exact / 1 winner / 0 wrong)
    if (!existing && !String(matchId).startsWith('espn-')) {
      await Match.findByIdAndUpdate(matchId, { $inc: { [`crowdVotes.${predictedWinner}`]: 1 } }).catch(() => {});
    }

    res.status(201).json({
      prediction,
      scoringRules: { exactScore: 3, correctWinner: 1, wrong: 0 },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/predictions/leaderboard
router.get('/leaderboard', async (_req: Request, res: Response) => {
  const leaders = await User.find({})
    .select('name avatarUrl predictionPoints')
    .sort({ predictionPoints: -1 })
    .limit(25)
    .lean();
  res.json({
    leaderboard: leaders.map((u, idx) => ({
      rank: idx + 1,
      id: String(u._id),
      name: u.name,
      avatarUrl: u.avatarUrl || '',
      points: u.predictionPoints || 0,
    })),
  });
});

// GET /api/predictions/private-leagues
router.get('/private-leagues', optionalAuth, async (req: AuthRequest, res: Response) => {
  const filter = req.user ? { memberIds: req.user.id } : {};
  const leagues = await PrivateLeague.find(filter)
    .populate('ownerId', 'name')
    .populate('memberIds', 'name avatarUrl predictionPoints')
    .sort({ createdAt: -1 })
    .lean();

  const formatted = leagues.map((lg: any) => ({
    ...lg,
    standings: (lg.memberIds || [])
      .map((m: any) => ({
        id: String(m._id),
        name: m.name,
        avatarUrl: m.avatarUrl || '',
        points: m.predictionPoints || 0,
      }))
      .sort((a: any, b: any) => b.points - a.points),
  }));
  res.json({ privateLeagues: formatted });
});

// POST /api/predictions/private-leagues — create private league
router.post('/private-leagues', requireAuth, async (req: AuthRequest, res: Response) => {
  const { name, description } = req.body;
  if (!name || String(name).trim().length < 2) {
    res.status(400).json({ error: 'League name is required (min 2 chars)' });
    return;
  }
  const inviteCode = `MK${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const league = await PrivateLeague.create({
    name: String(name).trim(),
    description: description || '',
    inviteCode,
    ownerId: req.user!.id,
    memberIds: [req.user!.id],
  });
  res.status(201).json({ privateLeague: league });
});

// POST /api/predictions/private-leagues/join — join by invite code
router.post('/private-leagues/join', requireAuth, async (req: AuthRequest, res: Response) => {
  const { inviteCode } = req.body;
  if (!inviteCode) {
    res.status(400).json({ error: 'Invite code is required' });
    return;
  }
  const league = await PrivateLeague.findOneAndUpdate(
    { inviteCode: String(inviteCode).trim().toUpperCase() },
    { $addToSet: { memberIds: req.user!.id } },
    { new: true }
  ).populate('memberIds', 'name avatarUrl predictionPoints');

  if (!league) {
    res.status(404).json({ error: 'Invalid invite code' });
    return;
  }
  res.json({ privateLeague: league });
});

export default router;
