import { getIO } from '../config/socket';
import { espnLiveService } from '../providers/espnLive.service';
import { notificationService } from './notification.service';

interface LiveSnapshot {
  homeScore: number;
  awayScore: number;
  status: string;
  minute: number;
  varCount: number;
}

const snapshots = new Map<string, LiveSnapshot>();
let pollerInterval: NodeJS.Timeout | null = null;

function todayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Real-time live global match poller — ZERO fake simulation! Only real match changes pushed via Socket.IO
export function startFastGoalPoller() {
  if (pollerInterval) return;

  pollerInterval = setInterval(async () => {
    try {
      const io = getIO();
      if (!io) return;

      const liveList = await espnLiveService.fetchMatchesByDate(todayYmd());
      for (const match of liveList) {
        const id = String(match._id);
        const prev = snapshots.get(id);
        const cur: LiveSnapshot = {
          homeScore: match.homeTeam.score,
          awayScore: match.awayTeam.score,
          status: match.status,
          minute: match.minute,
          varCount: match.varEvents?.length || 0,
        };

        if (!prev) {
          snapshots.set(id, cur);
          continue;
        }

        // Detect REAL Goal scored!
        if (cur.homeScore > prev.homeScore || cur.awayScore > prev.awayScore) {
          const teamSide: 'home' | 'away' = cur.homeScore > prev.homeScore ? 'home' : 'away';
          const latestGoal = [...(match.events || [])]
            .reverse()
            .find((e: any) => e.type === 'GOAL' || e.type === 'PENALTY_GOAL' || e.type === 'OWN_GOAL');

          io.emit('match:goal_alert', {
            matchId: id,
            minute: cur.minute,
            teamSide,
            scorerAr: latestGoal?.playerNameAr || (teamSide === 'home' ? match.homeTeam.nameAr : match.awayTeam.nameAr),
            scorerEn: latestGoal?.playerNameEn || (teamSide === 'home' ? match.homeTeam.nameEn : match.awayTeam.nameEn),
            homeTeam: match.homeTeam,
            awayTeam: match.awayTeam,
            leagueNameAr: match.leagueNameAr,
            leagueNameEn: match.leagueNameEn,
            aiPrediction: match.aiPrediction,
          });

          notificationService.sendGoalPush({
            matchId: id,
            homeTeamId: String(match.homeTeam.teamId),
            awayTeamId: String(match.awayTeam.teamId),
            title: `⚽ GOAL! ${match.homeTeam.nameEn} ${cur.homeScore} - ${cur.awayScore} ${match.awayTeam.nameEn}`,
            body: `${latestGoal?.playerNameEn || ''} (${cur.minute}')`,
          });
        }

        // Detect REAL VAR Event!
        if (cur.varCount > prev.varCount) {
          const latestVar = match.varEvents[match.varEvents.length - 1];
          io.emit('match:var_event', {
            matchId: id,
            homeTeam: match.homeTeam,
            awayTeam: match.awayTeam,
            varEvent: latestVar,
          });
        }

        // Detect REAL clock / score / status change (Kickoff, HT, FT)
        if (
          cur.minute !== prev.minute ||
          cur.status !== prev.status ||
          cur.homeScore !== prev.homeScore ||
          cur.awayScore !== prev.awayScore
        ) {
          io.emit('match:score_updated', {
            matchId: id,
            minute: cur.minute,
            status: cur.status,
            homeScore: cur.homeScore,
            awayScore: cur.awayScore,
            aiPrediction: match.aiPrediction,
          });

          if (cur.status === 'FT' && prev.status !== 'FT' && match.manOfTheMatch) {
            io.emit('match:motm_announced', {
              matchId: id,
              homeTeam: match.homeTeam,
              awayTeam: match.awayTeam,
              manOfTheMatch: match.manOfTheMatch,
            });
          }
        }

        snapshots.set(id, cur);
      }
    } catch {
      // keep live poller resilient across transient network blips
    }
  }, 15_000);

  console.log('[LivePoller] Real-time global match sync active (polling live fixtures every 15s)');
}
