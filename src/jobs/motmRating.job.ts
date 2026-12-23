import { Match } from '../models/Match';
import { getIO } from '../config/socket';

export async function finalizeMotmForMatch(matchId: string) {
  const match = await Match.findById(matchId);
  if (!match) return null;

  const sorted = [...(match.playerMatchStats || [])].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const top = sorted[0];
  if (top) {
    match.manOfTheMatch = {
      playerId: top.playerId,
      playerNameAr: top.playerNameAr,
      playerNameEn: top.playerNameEn,
      teamId: top.teamId,
      rating: top.rating,
      goals: top.stats?.goals || 0,
      assists: top.stats?.assists || 0,
      keyPasses: top.stats?.keyPasses || 0,
      dribbles: `${top.stats?.dribblesWon || 0}/${top.stats?.dribblesAttempted || 0}`,
      announcedAt: new Date(),
    };
    await match.save();
  }

  const io = getIO();
  if (io && match.manOfTheMatch) {
    io.emit('match:motm_announced', {
      matchId: String(match._id),
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      manOfTheMatch: match.manOfTheMatch,
    });
  }
  return match.manOfTheMatch;
}
