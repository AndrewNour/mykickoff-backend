import { Player } from '../models/Player';

export async function syncPlayerSeasonEvent(params: {
  playerId?: string;
  season?: string;
  goalsDelta?: number;
  assistsDelta?: number;
  disallowedGoalsDelta?: number;
  yellowCardsDelta?: number;
  redCardsDelta?: number;
}) {
  if (!params.playerId) return;
  const player = await Player.findById(params.playerId);
  if (!player) return;

  const season = params.season || '2025/26';
  const stat = player.seasonStats.find((s) => s.season === season) || player.seasonStats[0];
  if (!stat) return;

  if (params.goalsDelta) stat.goals += params.goalsDelta;
  if (params.assistsDelta) stat.assists += params.assistsDelta;
  if (params.disallowedGoalsDelta) stat.disallowedGoals += params.disallowedGoalsDelta;
  if (params.yellowCardsDelta) stat.yellowCards += params.yellowCardsDelta;
  if (params.redCardsDelta) stat.redCards += params.redCardsDelta;
  await player.save();
}
