import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Match } from '../../models/Match';
import { Team } from '../../models/Team';
import { espnLiveService } from '../../providers/espnLive.service';

const router = Router();

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcs(text: string): string {
  return (text || '').replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n');
}

function buildIcs(events: any[], calendarName: string): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MyKickOff//Midnight Broadcast Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(calendarName)}`,
  ];

  for (const m of events) {
    const start = new Date(m.kickoffAt);
    const end = new Date(start.getTime() + 115 * 60000);
    const summary = `${m.homeTeam.nameEn} vs ${m.awayTeam.nameEn} (${m.leagueNameEn})`;
    const desc = `${m.homeTeam.nameAr} ضد ${m.awayTeam.nameAr} — ${m.leagueNameAr} | Live on MyKickOff`;
    const location = m.stadiumId?.nameEn || 'Football Stadium';

    lines.push(
      'BEGIN:VEVENT',
      `UID:match-${m._id}@mykickoff.com`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:${escapeIcs(summary)}`,
      `DESCRIPTION:${escapeIcs(desc)}`,
      `LOCATION:${escapeIcs(location)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Kickoff in 15 minutes: ${escapeIcs(summary)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

router.get('/match/:matchId.ics', async (req: Request, res: Response) => {
  const matchId = String(req.params.matchId);
  let match: any = null;

  if (matchId.startsWith('espn-')) {
    match = await espnLiveService.fetchMatchSummary(matchId.replace(/^espn-/, ''));
  } else {
    const query = mongoose.isValidObjectId(matchId) ? { _id: matchId } : { slug: matchId };
    match = await Match.findOne(query).populate('stadiumId', 'nameEn nameAr').lean();
  }

  if (!match) {
    res.status(404).json({ error: 'Match not found' });
    return;
  }
  const ics = buildIcs([match], `${match.homeTeam.nameEn} vs ${match.awayTeam.nameEn}`);
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="mykickoff-${match._id}.ics"`);
  res.send(ics);
});

router.get('/:teamId.ics', async (req: Request, res: Response) => {
  const teamId = String(req.params.teamId);

  if (teamId.startsWith('espn-t-')) {
    const withoutPrefix = teamId.replace(/^espn-t-/, '');
    const lastDash = withoutPrefix.lastIndexOf('-');
    const leagueSlug = withoutPrefix.slice(0, lastDash) || 'eng.1';
    const matches = (await espnLiveService.fetchLeagueUpcomingAndRecent(leagueSlug)).filter(
      (m: any) => m.homeTeam.teamId === teamId || m.awayTeam.teamId === teamId
    );
    const ics = buildIcs(matches, `MyKickOff Fixtures`);
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="mykickoff-${teamId}.ics"`);
    res.send(ics);
    return;
  }

  const teamQuery = mongoose.isValidObjectId(teamId) ? { _id: teamId } : { slug: teamId };
  const team = await Team.findOne(teamQuery).lean();
  if (!team) {
    res.status(404).json({ error: 'Club not found' });
    return;
  }
  const matches = await Match.find({
    isHistoricalH2H: { $ne: true },
    $or: [{ 'homeTeam.teamId': team._id }, { 'awayTeam.teamId': team._id }],
  })
    .populate('stadiumId', 'nameEn nameAr')
    .sort({ kickoffAt: 1 })
    .lean();

  const ics = buildIcs(matches, `MyKickOff — ${team.nameEn} Fixtures`);
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="mykickoff-${team.slug}.ics"`);
  res.send(ics);
});

export default router;
