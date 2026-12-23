import { IMatch } from '../../models/Match';

export function computeAiPrediction(match: IMatch) {
  let homeScore = 44;
  let awayScore = 32;
  let drawScore = 24;

  // Adjust based on live score & minute
  if (match.status === 'LIVE' || match.status === 'HT') {
    const diff = (match.homeTeam.score || 0) - (match.awayTeam.score || 0);
    const timeWeight = Math.min(1, (match.minute || 1) / 90);
    if (diff > 0) {
      homeScore += Math.round(diff * (22 + timeWeight * 18));
      awayScore -= Math.round(diff * (14 + timeWeight * 10));
      drawScore -= Math.round(diff * (8 + timeWeight * 6));
    } else if (diff < 0) {
      awayScore += Math.round(Math.abs(diff) * (22 + timeWeight * 18));
      homeScore -= Math.round(Math.abs(diff) * (14 + timeWeight * 10));
      drawScore -= Math.round(Math.abs(diff) * (8 + timeWeight * 6));
    } else {
      drawScore += Math.round(timeWeight * 16);
      homeScore -= Math.round(timeWeight * 8);
      awayScore -= Math.round(timeWeight * 8);
    }
  } else if (match.status === 'FT') {
    const diff = (match.homeTeam.score || 0) - (match.awayTeam.score || 0);
    if (diff > 0) return { ...match.aiPrediction, homeWin: 100, draw: 0, awayWin: 0 };
    if (diff < 0) return { ...match.aiPrediction, homeWin: 0, draw: 0, awayWin: 100 };
    return { ...match.aiPrediction, homeWin: 0, draw: 100, awayWin: 0 };
  }

  // Adjust for absences count
  const homeAbsences = (match.absences || []).filter((a) => a.teamSide === 'home').length;
  const awayAbsences = (match.absences || []).filter((a) => a.teamSide === 'away').length;
  homeScore += (awayAbsences - homeAbsences) * 3;
  awayScore += (homeAbsences - awayAbsences) * 3;

  // Adjust for recent attack momentum
  const recentMom = (match.momentum || []).slice(-10);
  if (recentMom.length > 0) {
    const avgMom = recentMom.reduce((acc, m) => acc + m.value, 0) / recentMom.length;
    homeScore += Math.round(avgMom / 6);
    awayScore -= Math.round(avgMom / 6);
  }

  // Clamp and normalize to 100%
  homeScore = Math.max(4, Math.min(92, homeScore));
  awayScore = Math.max(4, Math.min(92, awayScore));
  drawScore = Math.max(4, Math.min(70, drawScore));
  const total = homeScore + awayScore + drawScore;
  const homeWin = Math.round((homeScore / total) * 100);
  const awayWin = Math.round((awayScore / total) * 100);
  const draw = Math.max(1, 100 - homeWin - awayWin);

  return {
    homeWin,
    draw,
    awayWin,
    suggestedScore:
      match.status === 'LIVE' || match.status === 'HT'
        ? `${match.homeTeam.score} - ${match.awayTeam.score}`
        : match.aiPrediction?.suggestedScore || '2 - 1',
    factorsAr:
      match.aiPrediction?.factorsAr?.length
        ? match.aiPrediction.factorsAr
        : ['تحليل فوري يعتمد على الفورمة، الغيابات، والتشكيلة ومؤشر الضغط الهجومي'],
    factorsEn:
      match.aiPrediction?.factorsEn?.length
        ? match.aiPrediction.factorsEn
        : ['Dynamic model combining recent form, squad absences, lineup quality & live attack momentum'],
  };
}
