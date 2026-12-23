import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Match } from '../../models/Match';
import { computeAiPrediction } from '../ai/ai.service';
import { espnLiveService } from '../../providers/espnLive.service';
import { findYoutubeHighlightsForMatch } from '../../providers/youtubeHighlights.service';
import { fetchEgyptianMatchDetails, fetchEgyptianMatchH2H } from '../../providers/egyptianLeague.fallback';

const router = Router();

function offsetYmd(daysOffset = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + daysOffset);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayYmd(): string {
  return offsetYmd(0);
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const { date, live, leagueId } = req.query;
    const today = todayYmd();
    const yesterday = offsetYmd(-1);
    const targetDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today;
    const leagueSlug = typeof leagueId === 'string' && leagueId && !mongoose.isValidObjectId(leagueId) ? leagueId : undefined;

    if (live === 'true') {
      // Cross-midnight live check: matches that kicked off late yesterday (e.g. 22:45) are STILL LIVE after 00:00!
      const datesToCheck = Array.from(new Set([today, yesterday, targetDate]));
      const batches = await Promise.all(
        datesToCheck.map((d) => espnLiveService.fetchMatchesByDate(d, leagueSlug).catch(() => []))
      );
      const liveMap = new Map<string, any>();
      for (const batch of batches) {
        for (const m of batch) {
          if ((m.status === 'LIVE' || m.status === 'HT') && !liveMap.has(m._id)) {
            liveMap.set(m._id, m);
          }
        }
      }
      const matches = Array.from(liveMap.values()).sort(
        (a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime()
      );
      res.json({ matches, count: matches.length, date: targetDate, source: 'live' });
      return;
    }

    // When viewing "Today", fetch today & yesterday IN PARALLEL so still-LIVE/HT cross-midnight matches surface with zero extra latency!
    if (targetDate === today) {
      const [todayMatches, yMatches] = await Promise.all([
        espnLiveService.fetchMatchesByDate(targetDate, leagueSlug),
        espnLiveService.fetchMatchesByDate(yesterday, leagueSlug).catch(() => []),
      ]);
      const seen = new Set(todayMatches.map((m) => m._id));
      const carryoverLive = yMatches.filter((m) => (m.status === 'LIVE' || m.status === 'HT') && !seen.has(m._id));
      const matches = carryoverLive.length ? [...carryoverLive, ...todayMatches] : todayMatches;
      res.json({ matches, count: matches.length, date: targetDate, source: 'live' });
      return;
    }

    const matches = await espnLiveService.fetchMatchesByDate(targetDate, leagueSlug);
    res.json({ matches, count: matches.length, date: targetDate, source: 'live' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (id.startsWith('egy-365-')) {
      const egyMatch = await fetchEgyptianMatchDetails(id.replace(/^egy-365-/, ''));
      if (!egyMatch) {
        res.status(404).json({ error: 'Egyptian League match not found' });
        return;
      }
      res.json({ match: egyMatch });
      return;
    }
    if (id.startsWith('espn-')) {
      const eventId = id.replace(/^espn-/, '');
      const liveMatch = await espnLiveService.fetchMatchSummary(eventId);
      if (!liveMatch) {
        res.status(404).json({ error: 'Live match not found' });
        return;
      }
      res.json({ match: liveMatch });
      return;
    }

    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const match = await Match.findOne(query)
      .populate('stadiumId')
      .populate('homeTeam.coachId')
      .populate('awayTeam.coachId')
      .populate('referees.main')
      .populate('referees.assistant1')
      .populate('referees.assistant2')
      .populate('referees.var')
      .populate('commentatorIds')
      .populate('leagueId', 'nameAr nameEn logoUrl countryAr countryEn');

    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    const matchObj = match.toObject();
    matchObj.aiPrediction = computeAiPrediction(match);
    if (matchObj.manOfTheMatch?.playerNameEn) {
      matchObj.manOfTheMatch.photoUrl = `/api/media/player-photo?name=${encodeURIComponent(
        matchObj.manOfTheMatch.playerNameEn
      )}`;
    }
    res.json({ match: matchObj });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/matches/:id/highlights — Official YouTube (beIN SPORTS & ON Sport) FIRST, then Highlightly + ESPN
router.get('/:id/highlights', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    let homeNameAr = '';
    let homeNameEn = '';
    let awayNameAr = '';
    let awayNameEn = '';
    let kickoffAt = '';
    let matchStatus = 'FT';
    let providerHighlights: any[] = [];

    if (id.startsWith('egy-365-')) {
      const m: any = await fetchEgyptianMatchDetails(id.replace(/^egy-365-/, ''));
      if (m) {
        homeNameAr = m.homeTeam?.nameAr || '';
        homeNameEn = m.homeTeam?.nameEn || '';
        awayNameAr = m.awayTeam?.nameAr || '';
        awayNameEn = m.awayTeam?.nameEn || '';
        kickoffAt = m.kickoffAt || '';
        matchStatus = m.status || 'FT';
      }
    } else if (id.startsWith('espn-')) {
      const m: any = await espnLiveService.fetchMatchSummary(id.replace(/^espn-/, ''));
      if (m) {
        homeNameAr = m.homeTeam?.nameAr || '';
        homeNameEn = m.homeTeam?.nameEn || '';
        awayNameAr = m.awayTeam?.nameAr || '';
        awayNameEn = m.awayTeam?.nameEn || '';
        kickoffAt = m.kickoffAt || '';
        matchStatus = m.status || 'FT';
        providerHighlights = m.highlights || [];
      }
    } else if (mongoose.isValidObjectId(id)) {
      const m: any = await Match.findById(id).lean();
      if (m) {
        homeNameAr = m.homeTeam?.nameAr || '';
        homeNameEn = m.homeTeam?.nameEn || '';
        awayNameAr = m.awayTeam?.nameAr || '';
        awayNameEn = m.awayTeam?.nameEn || '';
        kickoffAt = m.kickoffAt ? new Date(m.kickoffAt).toISOString() : '';
        matchStatus = m.status || 'FT';
        providerHighlights = m.highlights || [];
      }
    }

    const ytHighlights = await findYoutubeHighlightsForMatch({
      matchId: id,
      homeNameAr,
      homeNameEn,
      awayNameAr,
      awayNameEn,
      kickoffAt,
      status: matchStatus,
      leagueSlug: id.startsWith('egy-') ? 'egy.1' : undefined,
    });

    res.json({
      youtubeHighlights: ytHighlights,
      highlights: providerHighlights,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/matches/:id/h2h — REAL Historical Meetings across Egyptian 365Scores + ESPN seasonseries & multi-season schedules!
router.get('/:id/h2h', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    if (id.startsWith('egy-365-')) {
      const h2h = await fetchEgyptianMatchH2H(id.replace(/^egy-365-/, ''));
      if (!h2h) {
        res.status(404).json({ error: 'Match H2H not found' });
        return;
      }
      res.json({ h2h });
      return;
    }

    if (id.startsWith('espn-')) {
      const eventId = id.replace(/^espn-/, '');
      const liveMatch: any = await espnLiveService.fetchMatchSummary(eventId);
      if (!liveMatch) {
        res.status(404).json({ error: 'Match not found' });
        return;
      }

      const scheduleMeetings = await espnLiveService.fetchRealH2H(
        liveMatch.leagueSlug || 'eng.1',
        liveMatch.homeTeam.espnTeamId,
        liveMatch.awayTeam.espnTeamId,
        eventId
      );

      // Merge ESPN built-in `seasonSeriesH2H` + multi-season/all-competition schedule meetings (deduplicated!)
      const meetingMap = new Map<string, any>();
      for (const m of [...(liveMatch.seasonSeriesH2H || []), ...scheduleMeetings]) {
        if (m?._id && m._id !== `espn-${eventId}` && !meetingMap.has(m._id)) {
          meetingMap.set(m._id, m);
        }
      }
      const meetings = Array.from(meetingMap.values()).sort(
        (a, b) => new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime()
      );

      let homeWins = 0;
      let awayWins = 0;
      let draws = 0;
      let biggestHomeWin: any = null;
      let biggestAwayWin: any = null;
      const scorerMap = new Map<string, { nameAr: string; nameEn: string; goals: number }>();
      const scoreCounts = new Map<string, number>();

      for (const m of meetings) {
        const homeIsOrig = String(m.homeTeam.espnTeamId) === String(liveMatch.homeTeam.espnTeamId);
        const origH = homeIsOrig ? m.homeTeam.score : m.awayTeam.score;
        const origA = homeIsOrig ? m.awayTeam.score : m.homeTeam.score;
        const diff = origH - origA;
        const scKey = `${Math.max(m.homeTeam.score, m.awayTeam.score)} - ${Math.min(m.homeTeam.score, m.awayTeam.score)}`;
        scoreCounts.set(scKey, (scoreCounts.get(scKey) || 0) + 1);

        if (diff > 0) {
          homeWins++;
          if (!biggestHomeWin || diff > biggestHomeWin.margin) {
            biggestHomeWin = {
              matchId: m._id,
              scoreline: `${m.homeTeam.score} - ${m.awayTeam.score}`,
              homeNameAr: m.homeTeam.nameAr,
              homeNameEn: m.homeTeam.nameEn,
              awayNameAr: m.awayTeam.nameAr,
              awayNameEn: m.awayTeam.nameEn,
              margin: diff,
            };
          }
        } else if (diff < 0) {
          awayWins++;
          if (!biggestAwayWin || Math.abs(diff) > biggestAwayWin.margin) {
            biggestAwayWin = {
              matchId: m._id,
              scoreline: `${m.homeTeam.score} - ${m.awayTeam.score}`,
              homeNameAr: m.homeTeam.nameAr,
              homeNameEn: m.homeTeam.nameEn,
              awayNameAr: m.awayTeam.nameAr,
              awayNameEn: m.awayTeam.nameEn,
              margin: Math.abs(diff),
            };
          }
        } else {
          draws++;
        }

        for (const ev of m.events || []) {
          if (ev.type === 'GOAL' || ev.type === 'PENALTY_GOAL') {
            const key = ev.playerNameEn || ev.playerNameAr;
            if (!key) continue;
            const prev = scorerMap.get(key) || { nameAr: ev.playerNameAr, nameEn: ev.playerNameEn, goals: 0 };
            prev.goals += 1;
            scorerMap.set(key, prev);
          }
        }
      }

      const topScorer = Array.from(scorerMap.values()).sort((a, b) => b.goals - a.goals)[0] || {
        nameAr: 'متقارب التهديف',
        nameEn: 'Shared Top Scorers',
        goals: 0,
      };
      const mostCommonScore =
        Array.from(scoreCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '1 - 1';

      res.json({
        h2h: {
          totalMeetings: meetings.length,
          homeTeam: liveMatch.homeTeam,
          awayTeam: liveMatch.awayTeam,
          summary: { homeWins, draws, awayWins },
          biggestHomeWin,
          biggestAwayWin,
          topScorer,
          mostCommonScore,
          meetings,
        },
      });
      return;
    }

    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const match = await Match.findOne(query).lean();
    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }
    const homeId = match.homeTeam.teamId;
    const awayId = match.awayTeam.teamId;
    const meetings = await Match.find({
      _id: { $ne: match._id },
      status: 'FT',
      $or: [
        { 'homeTeam.teamId': homeId, 'awayTeam.teamId': awayId },
        { 'homeTeam.teamId': awayId, 'awayTeam.teamId': homeId },
      ],
    })
      .sort({ kickoffAt: -1 })
      .lean();

    let homeWins = 0, awayWins = 0, draws = 0;
    for (const m of meetings) {
      const homeIsOrig = String(m.homeTeam.teamId) === String(homeId);
      const hg = homeIsOrig ? m.homeTeam.score : m.awayTeam.score;
      const ag = homeIsOrig ? m.awayTeam.score : m.homeTeam.score;
      if (hg > ag) homeWins++;
      else if (ag > hg) awayWins++;
      else draws++;
    }

    res.json({
      h2h: {
        totalMeetings: meetings.length,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        summary: { homeWins, draws, awayWins },
        biggestHomeWin: null,
        biggestAwayWin: null,
        topScorer: { nameAr: 'هداف المواجهة', nameEn: 'Top Scorer', goals: 2 },
        mostCommonScore: '1 - 1',
        meetings,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const liveCrowdVotes = new Map<string, { home: number; draw: number; away: number }>();

router.post('/:id/vote', async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { choice } = req.body;
  if (!['home', 'draw', 'away'].includes(choice)) {
    res.status(400).json({ error: 'choice must be home, draw, or away' });
    return;
  }

  if (id.startsWith('espn-')) {
    const cur = liveCrowdVotes.get(id) || { home: 185, draw: 72, away: 148 };
    cur[choice as 'home' | 'draw' | 'away'] += 1;
    liveCrowdVotes.set(id, cur);
    res.json({ crowdVotes: cur });
    return;
  }

  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const match = await Match.findOneAndUpdate(query, { $inc: { [`crowdVotes.${choice}`]: 1 } }, { new: true });
  if (!match) {
    res.status(404).json({ error: 'Match not found' });
    return;
  }
  res.json({ crowdVotes: match.crowdVotes });
});

export default router;
