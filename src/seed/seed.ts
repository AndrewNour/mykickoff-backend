import bcrypt from 'bcryptjs';
import mongoose, { Types } from 'mongoose';
import { connectDB } from '../config/db';
import { League } from '../models/League';
import { Team } from '../models/Team';
import { Player } from '../models/Player';
import { Match } from '../models/Match';
import { Coach, Stadium, Referee, Commentator } from '../models/Entities';
import { User } from '../models/User';
import { Standing, DrawBracket, Prediction, PrivateLeague, News } from '../models/SecondaryModels';
import {
  LEAGUES_DATA,
  COACHES_DATA,
  STADIUMS_DATA,
  REFEREES_DATA,
  COMMENTATORS_DATA,
  TEAMS_DATA,
} from './dataEntities';
import { PLAYERS_DATA } from './dataPlayers';

function generateHeatmap(position: 'GK' | 'DF' | 'MF' | 'FW', side: 'home' | 'away') {
  const baseX =
    position === 'GK' ? 10 : position === 'DF' ? 28 : position === 'MF' ? 54 : 78;
  const xCenter = side === 'home' ? baseX : 100 - baseX;
  const pts: { x: number; y: number; value: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const jitterX = ((i * 17) % 24) - 12;
    const jitterY = ((i * 29) % 72) + 14;
    pts.push({
      x: Math.max(4, Math.min(96, Math.round(xCenter + jitterX))),
      y: Math.max(8, Math.min(92, jitterY)),
      value: Number((0.45 + ((i * 13) % 55) / 100).toFixed(2)),
    });
  }
  return pts;
}

function generateMomentum(upToMinute: number, bias = 6) {
  const arr: { minute: number; value: number }[] = [];
  for (let m = 1; m <= upToMinute; m++) {
    const wave =
      Math.sin(m / 4.8) * 34 +
      Math.cos(m / 9.2) * 20 +
      bias +
      (((m * 37) % 19) - 9);
    arr.push({
      minute: m,
      value: Math.max(-75, Math.min(75, Math.round(wave))),
    });
  }
  return arr;
}

function buildLineupTemplate(
  teamSlug: string,
  side: 'home' | 'away',
  playersByTeam: Map<string, any[]>,
  formation: string
) {
  const realPlayers = playersByTeam.get(teamSlug) || [];
  const positions433: { pos: 'GK' | 'DF' | 'MF' | 'FW'; x: number; y: number }[] = [
    { pos: 'GK', x: 50, y: 8 },
    { pos: 'DF', x: 16, y: 26 },
    { pos: 'DF', x: 38, y: 24 },
    { pos: 'DF', x: 62, y: 24 },
    { pos: 'DF', x: 84, y: 26 },
    { pos: 'MF', x: 26, y: 50 },
    { pos: 'MF', x: 50, y: 46 },
    { pos: 'MF', x: 74, y: 50 },
    { pos: 'FW', x: 20, y: 76 },
    { pos: 'FW', x: 50, y: 80 },
    { pos: 'FW', x: 80, y: 76 },
  ];

  const usedIds = new Set<string>();
  const starters = positions433.map((slot, idx) => {
    const match = realPlayers.find(
      (p) => p.position === slot.pos && !usedIds.has(String(p._id))
    ) || realPlayers.find((p) => !usedIds.has(String(p._id)));

    if (match) usedIds.add(String(match._id));
    const ratingBase =
      match?.slug === 'bukayo-saka'
        ? 8.9
        : match?.slug === 'mohamed-salah'
        ? 8.4
        : match?.slug === 'cole-palmer'
        ? 7.9
        : Number((6.3 + ((idx * 7 + teamSlug.length) % 22) / 10).toFixed(1));

    return {
      playerId: match?._id,
      nameAr: match?.fullNameAr || `لاعب ${idx + 1}`,
      nameEn: match?.fullNameEn || `Player ${idx + 1}`,
      shirtNumber: match?.shirtNumber || idx + 1,
      position: slot.pos,
      gridX: slot.x,
      gridY: side === 'home' ? slot.y : 100 - slot.y,
      rating: Math.min(9.5, ratingBase),
      isCaptain: idx === 1 || match?.slug === 'martin-odegaard' || match?.slug === 'virgil-van-dijk',
      goals: match?.slug === 'bukayo-saka' ? 1 : 0,
      assists: match?.slug === 'bukayo-saka' ? 1 : 0,
      yellowCard: idx === 5,
      redCard: false,
    };
  });

  const substitutes = [
    { nameAr: 'بديل هجومي', nameEn: 'Impact Forward', shirtNumber: 19, position: 'FW' as const, rating: 6.8, subInMinute: 68 },
    { nameAr: 'بديل وسط', nameEn: 'Midfield Sub', shirtNumber: 16, position: 'MF' as const, rating: 6.6, subInMinute: 72 },
    { nameAr: 'حارس احتياطي', nameEn: 'Backup Keeper', shirtNumber: 13, position: 'GK' as const },
    { nameAr: 'مدافع احتياطي', nameEn: 'Reserve Defender', shirtNumber: 15, position: 'DF' as const },
  ];

  return { formation, starters, substitutes };
}

function buildPlayerMatchStatsFromLineups(
  homeTeamId: Types.ObjectId,
  awayTeamId: Types.ObjectId,
  lineups: any
) {
  const stats: any[] = [];
  const pushSide = (starters: any[], teamId: Types.ObjectId, side: 'home' | 'away') => {
    starters.forEach((p, idx) => {
      const isSaka = p.nameEn === 'Bukayo Saka';
      stats.push({
        playerId: p.playerId,
        playerNameAr: p.nameAr,
        playerNameEn: p.nameEn,
        teamId,
        teamSide: side,
        position: p.position,
        shirtNumber: p.shirtNumber,
        rating: p.rating,
        stats: {
          minutes: 74,
          goals: p.goals || 0,
          assists: p.assists || 0,
          shots: isSaka ? 4 : p.position === 'FW' ? 3 : p.position === 'MF' ? 2 : 0,
          shotsOnTarget: isSaka ? 3 : p.position === 'FW' ? 2 : 1,
          xG: isSaka ? 0.84 : p.position === 'FW' ? 0.42 : 0.14,
          passes: isSaka ? 42 : 34 + (idx * 3) % 28,
          passAccuracy: isSaka ? 91 : 80 + (idx * 4) % 15,
          keyPasses: isSaka ? 4 : p.position === 'MF' ? 3 : 1,
          dribblesAttempted: isSaka ? 6 : 3,
          dribblesWon: isSaka ? 5 : 2,
          tackles: p.position === 'DF' || p.position === 'MF' ? 3 : 1,
          interceptions: p.position === 'DF' ? 3 : 1,
          saves: p.position === 'GK' ? 4 : 0,
          yellowCards: p.yellowCard ? 1 : 0,
          redCards: p.redCard ? 1 : 0,
        },
        heatmap: generateHeatmap(p.position, side),
      });
    });
  };
  pushSide(lineups.home.starters, homeTeamId, 'home');
  pushSide(lineups.away.starters, awayTeamId, 'away');
  return stats;
}

export async function runSeed() {
  await connectDB();
  console.log('[Seed] Clearing existing collections and stale indexes for clean Midnight Broadcast seed...');
  const models: mongoose.Model<any>[] = [
    League,
    Team,
    Player,
    Match,
    Coach,
    Stadium,
    Referee,
    Commentator,
    Standing,
    DrawBracket,
    Prediction,
    PrivateLeague,
    News,
    User,
  ];
  await Promise.all(
    models.map(async (M) => {
      await M.deleteMany({});
      await M.collection.dropIndexes().catch(() => {});
    })
  );
  await Promise.all(models.map((M) => M.syncIndexes().catch(() => {})));

  // 1. Seed Leagues
  const leagues = await League.insertMany(LEAGUES_DATA);
  const leagueMap = new Map(leagues.map((l) => [l.slug, l]));

  // 2. Seed Coaches, Referees, Commentators
  const coaches = await Coach.insertMany(COACHES_DATA);
  const coachMap = new Map(coaches.map((c) => [c.slug, c]));

  const referees = await Referee.insertMany(REFEREES_DATA);
  const refMap = new Map(referees.map((r) => [r.slug, r]));

  const commentators = await Commentator.insertMany(COMMENTATORS_DATA);
  const commMap = new Map(commentators.map((c) => [c.slug, c]));

  // 3. Seed Stadiums (preliminary)
  const stadiums = await Stadium.insertMany(
    STADIUMS_DATA.map((s) => ({
      ...s,
      ownerTeamNameAr: '',
      ownerTeamNameEn: '',
      ownerTeamLogoUrl: '',
    }))
  );
  const stadiumMap = new Map(stadiums.map((s) => [s.slug, s]));

  // 4. Seed Teams
  const teams = await Team.insertMany(
    TEAMS_DATA.map((t) => ({
      slug: t.slug,
      nameAr: t.nameAr,
      nameEn: t.nameEn,
      shortName: t.shortName,
      logoUrl: t.logoUrl,
      primaryColor: t.primaryColor,
      countryCode: t.countryCode,
      countryAr: t.countryAr,
      countryEn: t.countryEn,
      foundedYear: t.foundedYear,
      leagueIds: t.leagueSlugs.map((slug) => leagueMap.get(slug)!._id),
      stadiumId: stadiumMap.get(t.stadiumSlug)?._id,
      currentCoachId: coachMap.get(t.coachSlug)?._id,
      currentSquad: [],
      trophies: t.trophies,
    }))
  );
  const teamMap = new Map(teams.map((t) => [t.slug, t]));

  // Backfill stadium owners & coach currentTeamId in parallel
  await Promise.all([
    ...STADIUMS_DATA.map((sSpec) => {
      const team = teamMap.get(sSpec.ownerTeamSlug);
      const stad = stadiumMap.get(sSpec.slug);
      if (team && stad) {
        stad.ownerTeamId = team._id;
        stad.ownerTeamNameAr = team.nameAr;
        stad.ownerTeamNameEn = team.nameEn;
        stad.ownerTeamLogoUrl = team.logoUrl;
        return stad.save();
      }
      return Promise.resolve();
    }),
    ...TEAMS_DATA.map((tSpec) => {
      const coach = coachMap.get(tSpec.coachSlug);
      const team = teamMap.get(tSpec.slug);
      if (coach && team && !coach.currentTeamId) {
        coach.currentTeamId = team._id;
        return coach.save();
      }
      return Promise.resolve();
    }),
  ]);

  // 5. Seed Star Players + Supplemental Squad Players for rich Club Profiles & 11-man Lineups
  const supplementalSquadTemplates: Record<
    string,
    { nameAr: string; nameEn: string; pos: 'GK' | 'DF' | 'MF' | 'FW'; num: number; natAr: string; natEn: string; code: string; flag: string }[]
  > = {
    arsenal: [
      { nameAr: 'غابرييل ماغالهايس', nameEn: 'Gabriel Magalhães', pos: 'DF', num: 6, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
      { nameAr: 'بن وايت', nameEn: 'Ben White', pos: 'DF', num: 4, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
      { nameAr: 'يوريين تيمبر', nameEn: 'Jurriën Timber', pos: 'DF', num: 12, natAr: 'هولندا', natEn: 'Netherlands', code: 'NL', flag: '🇳🇱' },
      { nameAr: 'ميكيل ميرينو', nameEn: 'Mikel Merino', pos: 'MF', num: 23, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'كاي هافيرتز', nameEn: 'Kai Havertz', pos: 'FW', num: 29, natAr: 'ألمانيا', natEn: 'Germany', code: 'DE', flag: '🇩🇪' },
      { nameAr: 'غابرييل مارتينيلي', nameEn: 'Gabriel Martinelli', pos: 'FW', num: 11, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
      { nameAr: 'لياندرو تروسار', nameEn: 'Leandro Trossard', pos: 'FW', num: 19, natAr: 'بلجيكا', natEn: 'Belgium', code: 'BE', flag: '🇧🇪' },
    ],
    chelsea: [
      { nameAr: 'روبرت سانشيز', nameEn: 'Robert Sánchez', pos: 'GK', num: 1, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'ريس جيمس', nameEn: 'Reece James', pos: 'DF', num: 24, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
      { nameAr: 'ليفي كولويل', nameEn: 'Levi Colwill', pos: 'DF', num: 6, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
      { nameAr: 'ويسلي فوفانا', nameEn: 'Wesley Fofana', pos: 'DF', num: 29, natAr: 'فرنسا', natEn: 'France', code: 'FR', flag: '🇫🇷' },
      { nameAr: 'مارك كوكوريلا', nameEn: 'Marc Cucurella', pos: 'DF', num: 3, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'مويسيس كايسيدو', nameEn: 'Moisés Caicedo', pos: 'MF', num: 25, natAr: 'الإكوادور', natEn: 'Ecuador', code: 'EC', flag: '🇪🇨' },
      { nameAr: 'إنزو فيرنانديز', nameEn: 'Enzo Fernández', pos: 'MF', num: 8, natAr: 'الأرجنتين', natEn: 'Argentina', code: 'AR', flag: '🇦🇷' },
      { nameAr: 'نيكولاس جاكسون', nameEn: 'Nicolas Jackson', pos: 'FW', num: 15, natAr: 'السنغال', natEn: 'Senegal', code: 'SN', flag: '🇸🇳' },
      { nameAr: 'بيدرو نيتو', nameEn: 'Pedro Neto', pos: 'FW', num: 7, natAr: 'البرتغال', natEn: 'Portugal', code: 'PT', flag: '🇵🇹' },
      { nameAr: 'نوني مادويكي', nameEn: 'Noni Madueke', pos: 'FW', num: 11, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
    ],
    'man-city': [
      { nameAr: 'إيدرسون', nameEn: 'Ederson', pos: 'GK', num: 31, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
      { nameAr: 'روبن دياز', nameEn: 'Rúben Dias', pos: 'DF', num: 3, natAr: 'البرتغال', natEn: 'Portugal', code: 'PT', flag: '🇵🇹' },
      { nameAr: 'يوشكو غفارديول', nameEn: 'Joško Gvardiol', pos: 'DF', num: 24, natAr: 'كرواتيا', natEn: 'Croatia', code: 'HR', flag: '🇭🇷' },
      { nameAr: 'رودري', nameEn: 'Rodri', pos: 'MF', num: 16, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'فيل فودين', nameEn: 'Phil Foden', pos: 'MF', num: 47, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
      { nameAr: 'برناردو سيلفا', nameEn: 'Bernardo Silva', pos: 'MF', num: 20, natAr: 'البرتغال', natEn: 'Portugal', code: 'PT', flag: '🇵🇹' },
    ],
    liverpool: [
      { nameAr: 'إبراهيما كوناتي', nameEn: 'Ibrahima Konaté', pos: 'DF', num: 5, natAr: 'فرنسا', natEn: 'France', code: 'FR', flag: '🇫🇷' },
      { nameAr: 'ترينت ألكسندر أرنولد', nameEn: 'Trent Alexander-Arnold', pos: 'DF', num: 66, natAr: 'إنجلترا', natEn: 'England', code: 'GB-ENG', flag: '🇬🇧' },
      { nameAr: 'أليكسيس ماك أليستر', nameEn: 'Alexis Mac Allister', pos: 'MF', num: 10, natAr: 'الأرجنتين', natEn: 'Argentina', code: 'AR', flag: '🇦🇷' },
      { nameAr: 'دومينيك سوبوسلاي', nameEn: 'Dominik Szoboszlai', pos: 'MF', num: 8, natAr: 'المجر', natEn: 'Hungary', code: 'HU', flag: '🇭🇺' },
      { nameAr: 'لويس دياز', nameEn: 'Luis Díaz', pos: 'FW', num: 7, natAr: 'كولومبيا', natEn: 'Colombia', code: 'CO', flag: '🇨🇴' },
    ],
    'real-madrid': [
      { nameAr: 'فينيسيوس جونيور', nameEn: 'Vinícius Júnior', pos: 'FW', num: 7, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
      { nameAr: 'فيديريكو فالفيردي', nameEn: 'Federico Valverde', pos: 'MF', num: 8, natAr: 'أوروغواي', natEn: 'Uruguay', code: 'UY', flag: '🇺🇾' },
      { nameAr: 'أنطونيو روديغر', nameEn: 'Antonio Rüdiger', pos: 'DF', num: 22, natAr: 'ألمانيا', natEn: 'Germany', code: 'DE', flag: '🇩🇪' },
      { nameAr: 'رودريغو', nameEn: 'Rodrygo', pos: 'FW', num: 11, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
    ],
    barcelona: [
      { nameAr: 'بيدري', nameEn: 'Pedri', pos: 'MF', num: 8, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'رافينيا', nameEn: 'Raphinha', pos: 'FW', num: 11, natAr: 'البرازيل', natEn: 'Brazil', code: 'BR', flag: '🇧🇷' },
      { nameAr: 'روبرت ليفاندوفسكي', nameEn: 'Robert Lewandowski', pos: 'FW', num: 9, natAr: 'بولندا', natEn: 'Poland', code: 'PL', flag: '🇵🇱' },
      { nameAr: 'باو كوبارسي', nameEn: 'Pau Cubarsí', pos: 'DF', num: 2, natAr: 'إسبانيا', natEn: 'Spain', code: 'ES', flag: '🇪🇸' },
      { nameAr: 'مارك أندريه تير شتيغن', nameEn: 'Marc-André ter Stegen', pos: 'GK', num: 1, natAr: 'ألمانيا', natEn: 'Germany', code: 'DE', flag: '🇩🇪' },
    ],
    'al-ahly': [
      { nameAr: 'وسام أبو علي', nameEn: 'Wessam Abou Ali', pos: 'FW', num: 9, natAr: 'فلسطين', natEn: 'Palestine', code: 'PS', flag: '🇵🇸' },
      { nameAr: 'حسين الشحات', nameEn: 'Hussein El Shahat', pos: 'FW', num: 14, natAr: 'مصر', natEn: 'Egypt', code: 'EG', flag: '🇪🇬' },
      { nameAr: 'مروان عطية', nameEn: 'Marwan Attia', pos: 'MF', num: 13, natAr: 'مصر', natEn: 'Egypt', code: 'EG', flag: '🇪🇬' },
      { nameAr: 'رامي ربيعة', nameEn: 'Ramy Rabia', pos: 'DF', num: 5, natAr: 'مصر', natEn: 'Egypt', code: 'EG', flag: '🇪🇬' },
    ],
    zamalek: [
      { nameAr: 'محمد عواد', nameEn: 'Mohamed Awad', pos: 'GK', num: 1, natAr: 'مصر', natEn: 'Egypt', code: 'EG', flag: '🇪🇬' },
      { nameAr: 'عبد الله السعيد', nameEn: 'Abdallah El Said', pos: 'MF', num: 19, natAr: 'مصر', natEn: 'Egypt', code: 'EG', flag: '🇪🇬' },
      { nameAr: 'سيف الدين الجزيري', nameEn: 'Seifeddine Jaziri', pos: 'FW', num: 30, natAr: 'تونس', natEn: 'Tunisia', code: 'TN', flag: '🇹🇳' },
    ],
  };

  const allPlayerDocs: any[] = [];
  for (const spec of PLAYERS_DATA) {
    const team = teamMap.get(spec.teamSlug)!;
    const baseVal = spec.marketValueEur;
    allPlayerDocs.push({
      slug: spec.slug,
      fullNameAr: spec.fullNameAr,
      fullNameEn: spec.fullNameEn,
      photoUrl: spec.photoUrl,
      birthDate: new Date(spec.birthDate),
      heightCm: spec.heightCm,
      preferredFoot: spec.preferredFoot,
      position: spec.position,
      shirtNumber: spec.shirtNumber,
      currentTeamId: team._id,
      nationalities: spec.nationalities,
      marketValue: {
        amountEur: baseVal,
        updatedAt: new Date(),
        history: [
          { date: new Date('2022-06-01'), value: Math.round(baseVal * 0.62) },
          { date: new Date('2023-06-01'), value: Math.round(baseVal * 0.78) },
          { date: new Date('2024-06-01'), value: Math.round(baseVal * 0.91) },
          { date: new Date('2025-06-01'), value: Math.round(baseVal * 0.97) },
          { date: new Date('2026-06-01'), value: baseVal },
        ],
      },
      seasonStats: spec.seasons.map((s) => {
        const lg = leagueMap.get(s.leagueSlug)!;
        const tm = teamMap.get(s.teamSlug)!;
        return {
          season: s.season,
          leagueId: lg._id,
          leagueNameAr: lg.nameAr,
          leagueNameEn: lg.nameEn,
          teamId: tm._id,
          teamNameAr: tm.nameAr,
          teamNameEn: tm.nameEn,
          teamLogoUrl: tm.logoUrl,
          appearances: s.appearances,
          minutes: s.minutes,
          ratingAvg: s.ratingAvg,
          goals: s.goals,
          assists: s.assists,
          penaltiesScored: s.penaltiesScored,
          penaltiesMissed: s.penaltiesMissed,
          disallowedGoals: s.disallowedGoals,
          yellowCards: s.yellowCards,
          redCards: s.redCards,
          cleanSheets: s.cleanSheets,
          penaltiesSaved: s.penaltiesSaved,
          motmCount: s.motmCount,
          motmMatchIds: [],
          motmMatches: [],
          top5Matches: [],
        };
      }),
      trophies: spec.trophies,
      transfers: spec.transfers.map((tr) => ({
        date: new Date(tr.date),
        fromTeamAr: tr.fromTeamAr,
        fromTeamEn: tr.fromTeamEn,
        fromTeamLogoUrl: '',
        toTeamAr: tr.toTeamAr,
        toTeamEn: tr.toTeamEn,
        toTeamLogoUrl: team.logoUrl,
        fee: tr.fee,
        type: tr.type,
      })),
      injuries: spec.injuries.map((inj) => ({
        ...inj,
        startDate: new Date(inj.startDate),
        endDate: new Date(inj.endDate),
      })),
    });
  }

  for (const [teamSlug, roster] of Object.entries(supplementalSquadTemplates)) {
    const team = teamMap.get(teamSlug)!;
    const primaryLeague = leagues.find((l) => team.leagueIds.some((id) => id.equals(l._id))) || leagues[0];
    for (const rp of roster) {
      const slug = rp.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      allPlayerDocs.push({
        slug,
        fullNameAr: rp.nameAr,
        fullNameEn: rp.nameEn,
        photoUrl: '',
        birthDate: new Date('1998-05-15'),
        heightCm: 182,
        preferredFoot: 'Right',
        position: rp.pos,
        shirtNumber: rp.num,
        currentTeamId: team._id,
        nationalities: [{ countryCode: rp.code, nameAr: rp.natAr, nameEn: rp.natEn, flagEmoji: rp.flag, isPrimary: true }],
        marketValue: {
          amountEur: 45000000,
          updatedAt: new Date(),
          history: [
            { date: new Date('2023-06-01'), value: 32000000 },
            { date: new Date('2024-06-01'), value: 40000000 },
            { date: new Date('2026-01-01'), value: 45000000 },
          ],
        },
        seasonStats: [
          {
            season: '2025/26',
            leagueId: primaryLeague._id,
            leagueNameAr: primaryLeague.nameAr,
            leagueNameEn: primaryLeague.nameEn,
            teamId: team._id,
            teamNameAr: team.nameAr,
            teamNameEn: team.nameEn,
            teamLogoUrl: team.logoUrl,
            appearances: 19,
            minutes: 1640,
            ratingAvg: 7.38,
            goals: rp.pos === 'FW' ? 9 : rp.pos === 'MF' ? 4 : rp.pos === 'DF' ? 2 : 0,
            assists: rp.pos === 'MF' ? 6 : 3,
            penaltiesScored: rp.pos === 'FW' ? 1 : 0,
            penaltiesMissed: 0,
            disallowedGoals: 1,
            yellowCards: 3,
            redCards: 0,
            cleanSheets: rp.pos === 'GK' || rp.pos === 'DF' ? 9 : 0,
            penaltiesSaved: rp.pos === 'GK' ? 2 : 0,
            motmCount: 2,
            motmMatchIds: [],
            motmMatches: [],
            top5Matches: [],
          },
        ],
        trophies: team.trophies.slice(0, 2).map((t) => ({
          tournamentNameAr: t.nameAr,
          tournamentNameEn: t.nameEn,
          clubNameAr: team.nameAr,
          clubNameEn: team.nameEn,
          clubLogoUrl: team.logoUrl,
          season: t.seasons[t.seasons.length - 1] || '2023/24',
        })),
        transfers: [],
        injuries: [],
      });
    }
  }

  const players = await Player.insertMany(allPlayerDocs);
  const playerMap = new Map(players.map((p) => [p.slug, p]));
  const playersByTeam = new Map<string, any[]>();
  for (const p of players) {
    const team = teams.find((t) => t._id.equals(p.currentTeamId!));
    if (team) {
      if (!playersByTeam.has(team.slug)) playersByTeam.set(team.slug, []);
      playersByTeam.get(team.slug)!.push(p);
    }
  }

  // Update each team's currentSquad in parallel
  await Promise.all(
    teams.map((team) => {
      const squad = (playersByTeam.get(team.slug) || []).map((p) => ({
        playerId: p._id,
        position: p.position,
        shirtNumber: p.shirtNumber,
      }));
      team.currentSquad = squad as any;
      return team.save();
    })
  );

  // 6. Seed Matches (Today LIVE/HT/FT/SCHEDULED + Yesterday + Tomorrow + Historical H2H!)
  const now = new Date();
  const todayBase = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 19, 0, 0);
  const yesterday = new Date(todayBase.getTime() - 86400000);
  const tomorrow = new Date(todayBase.getTime() + 86400000);

  const arsenal = teamMap.get('arsenal')!;
  const chelsea = teamMap.get('chelsea')!;
  const manCity = teamMap.get('man-city')!;
  const liverpool = teamMap.get('liverpool')!;
  const tottenham = teamMap.get('tottenham')!;
  const astonVilla = teamMap.get('aston-villa')!;
  const realMadrid = teamMap.get('real-madrid')!;
  const barcelona = teamMap.get('barcelona')!;
  const bayern = teamMap.get('bayern-munich')!;
  const inter = teamMap.get('inter-milan')!;
  const psg = teamMap.get('psg')!;
  const dortmund = teamMap.get('dortmund')!;
  const alAhly = teamMap.get('al-ahly')!;
  const zamalek = teamMap.get('zamalek')!;
  const alHilal = teamMap.get('al-hilal')!;
  const alNassr = teamMap.get('al-nassr')!;

  const epl = leagueMap.get('premier-league')!;
  const ucl = leagueMap.get('uefa-champions-league')!;
  const laLiga = leagueMap.get('la-liga')!;
  const egyptLg = leagueMap.get('egyptian-premier-league')!;
  const saudiLg = leagueMap.get('saudi-pro-league')!;

  const saka = playerMap.get('bukayo-saka')!;
  const palmer = playerMap.get('cole-palmer')!;
  const odegaard = playerMap.get('martin-odegaard')!;
  const salah = playerMap.get('mohamed-salah')!;
  const haaland = playerMap.get('erling-haaland')!;
  const mbappe = playerMap.get('kylian-mbappe')!;
  const yamal = playerMap.get('lamine-yamal')!;
  const kane = playerMap.get('harry-kane')!;
  const emam = playerMap.get('emam-ashour')!;
  const ronaldo = playerMap.get('cristiano-ronaldo')!;
  const salem = playerMap.get('salem-al-dawsari')!;

  const arsCheLineups = {
    confirmed: true,
    home: buildLineupTemplate('arsenal', 'home', playersByTeam, '4-3-3'),
    away: buildLineupTemplate('chelsea', 'away', playersByTeam, '4-2-3-1'),
  };

  const mciLivLineups = {
    confirmed: true,
    home: buildLineupTemplate('man-city', 'home', playersByTeam, '4-3-3'),
    away: buildLineupTemplate('liverpool', 'away', playersByTeam, '4-2-3-1'),
  };

  const rmaBarLineups = {
    confirmed: true,
    home: buildLineupTemplate('real-madrid', 'home', playersByTeam, '4-3-3'),
    away: buildLineupTemplate('barcelona', 'away', playersByTeam, '4-2-3-1'),
  };

  const ahlZamLineups = {
    confirmed: true,
    home: buildLineupTemplate('al-ahly', 'home', playersByTeam, '4-3-3'),
    away: buildLineupTemplate('zamalek', 'away', playersByTeam, '4-2-3-1'),
  };

  const bayIntLineups = {
    confirmed: true,
    home: buildLineupTemplate('bayern-munich', 'home', playersByTeam, '4-2-3-1'),
    away: buildLineupTemplate('inter-milan', 'away', playersByTeam, '3-5-2'),
  };

  const matchesToInsert: any[] = [
    // FEATURED LIVE MATCH — MATCHES PAGE 2 MOCKUP EXACTLY (Arsenal 2-1 Chelsea, 74' LIVE, Bukayo Saka 8.9 MOTM)
    {
      slug: 'arsenal-vs-chelsea-live',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2025/26',
      roundAr: 'الجولة 22 — ديربي لندن',
      roundEn: 'Matchweek 22 — London Derby',
      kickoffAt: new Date(todayBase.getTime() - 3600000),
      status: 'LIVE',
      minute: 74,
      isFeatured: true,
      isHistoricalH2H: false,
      homeTeam: {
        teamId: arsenal._id,
        nameAr: arsenal.nameAr,
        nameEn: arsenal.nameEn,
        shortName: arsenal.shortName,
        logoUrl: arsenal.logoUrl,
        score: 2,
        coachId: arsenal.currentCoachId,
      },
      awayTeam: {
        teamId: chelsea._id,
        nameAr: chelsea.nameAr,
        nameEn: chelsea.nameEn,
        shortName: chelsea.shortName,
        logoUrl: chelsea.logoUrl,
        score: 1,
        coachId: chelsea.currentCoachId,
      },
      stadiumId: stadiumMap.get('emirates-stadium')!._id,
      broadcastChannels: [
        { name: 'beIN Sports 1 HD Premium', region: 'MENA' },
        { name: 'Sky Sports Main Event', region: 'UK' },
        { name: 'NBC / Peacock', region: 'USA' },
      ],
      referees: {
        main: refMap.get('michael-oliver')!._id,
        assistant1: refMap.get('anthony-taylor')!._id,
        assistant2: refMap.get('clement-turpin')!._id,
        var: refMap.get('paul-tierney')!._id,
      },
      commentatorIds: [commMap.get('issam-chawali')!._id, commMap.get('peter-drury')!._id],
      manOfTheMatch: {
        playerId: saka._id,
        playerNameAr: saka.fullNameAr,
        playerNameEn: saka.fullNameEn,
        photoUrl: saka.photoUrl,
        teamId: arsenal._id,
        rating: 8.9,
        goals: 1,
        assists: 1,
        keyPasses: 4,
        dribbles: '5/6',
        announcedAt: new Date(),
      },
      lineups: arsCheLineups,
      events: [
        { minute: 19, type: 'GOAL', teamSide: 'home', playerId: saka._id, playerNameAr: 'بوكايو ساكا', playerNameEn: 'Bukayo Saka', assistPlayerNameAr: 'مارتن أوديغارد', assistPlayerNameEn: 'Martin Ødegaard', detailAr: 'تسديدة يسارية مقوسة في الزاوية البعيدة', detailEn: 'Curled left-footed finish into the far corner' },
        { minute: 34, type: 'DISALLOWED_GOAL', teamSide: 'away', playerNameAr: 'نيكولاس جاكسون', playerNameEn: 'Nicolas Jackson', detailAr: 'ألغاه الحكم بعد الرجوع للـ VAR بداعي التسلل (12 سم)', detailEn: 'Disallowed after VAR review — Offside by 12cm' },
        { minute: 41, type: 'PENALTY_GOAL', teamSide: 'away', playerId: palmer._id, playerNameAr: 'كول بالمر', playerNameEn: 'Cole Palmer', detailAr: 'ركلة جزاء احتُسبت بعد مراجعة VAR', detailEn: 'Penalty awarded following pitchside VAR review' },
        { minute: 56, type: 'YELLOW_CARD', teamSide: 'away', playerNameAr: 'مويسيس كايسيدو', playerNameEn: 'Moisés Caicedo', detailAr: 'تدخل متهور (خُفف من طرد محتمل بعد VAR)', detailEn: 'Reckless challenge (VAR confirmed Yellow)' },
        { minute: 67, type: 'GOAL', teamSide: 'home', playerId: odegaard._id, playerNameAr: 'مارتن أوديغارد', playerNameEn: 'Martin Ødegaard', assistPlayerNameAr: 'بوكايو ساكا', assistPlayerNameEn: 'Bukayo Saka', detailAr: 'تمريرة حاسمة من ساكا وإنهاء متقن داخل المنطقة', detailEn: 'Clinical first-time finish assisted by Saka' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 54, away: 46, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 14, away: 9 },
        { key: 'shotsOnTarget', labelAr: 'التسديدات على المرمى', labelEn: 'Shots on Target', home: 6, away: 4 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 2.18, away: 1.32 },
        { key: 'bigChances', labelAr: 'الفرص المحققة', labelEn: 'Big Chances', home: 4, away: 2 },
        { key: 'corners', labelAr: 'الركنيات', labelEn: 'Corners', home: 7, away: 4 },
        { key: 'passAccuracy', labelAr: 'دقة التمرير', labelEn: 'Pass Accuracy', home: 89, away: 85, unit: '%' },
        { key: 'fouls', labelAr: 'الأخطاء', labelEn: 'Fouls', home: 8, away: 11 },
        { key: 'offsides', labelAr: 'التسلل', labelEn: 'Offsides', home: 1, away: 3 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(arsenal._id, chelsea._id, arsCheLineups),
      shotMap: [
        { x: 84, y: 64, xG: 0.34, teamSide: 'home', playerId: saka._id, playerNameAr: 'بوكايو ساكا', playerNameEn: 'Bukayo Saka', minute: 19, outcome: 'GOAL' },
        { x: 89, y: 50, xG: 0.52, teamSide: 'home', playerId: odegaard._id, playerNameAr: 'مارتن أوديغارد', playerNameEn: 'Martin Ødegaard', minute: 67, outcome: 'GOAL' },
        { x: 78, y: 38, xG: 0.14, teamSide: 'home', playerNameAr: 'ديكلان رايس', playerNameEn: 'Declan Rice', minute: 28, outcome: 'SAVED' },
        { x: 91, y: 44, xG: 0.41, teamSide: 'home', playerNameAr: 'كاي هافيرتز', playerNameEn: 'Kai Havertz', minute: 52, outcome: 'POST' },
        { x: 82, y: 58, xG: 0.19, teamSide: 'home', playerId: saka._id, playerNameAr: 'بوكايو ساكا', playerNameEn: 'Bukayo Saka', minute: 61, outcome: 'SAVED' },
        { x: 12, y: 50, xG: 0.78, teamSide: 'away', playerId: palmer._id, playerNameAr: 'كول بالمر', playerNameEn: 'Cole Palmer', minute: 41, outcome: 'GOAL' },
        { x: 20, y: 36, xG: 0.16, teamSide: 'away', playerNameAr: 'نيكولاس جاكسون', playerNameEn: 'Nicolas Jackson', minute: 14, outcome: 'SAVED' },
        { x: 24, y: 63, xG: 0.11, teamSide: 'away', playerId: palmer._id, playerNameAr: 'كول بالمر', playerNameEn: 'Cole Palmer', minute: 59, outcome: 'BLOCKED' },
        { x: 18, y: 45, xG: 0.22, teamSide: 'away', playerNameAr: 'بيدرو نيتو', playerNameEn: 'Pedro Neto', minute: 71, outcome: 'MISSED' },
      ],
      momentum: generateMomentum(74, 8),
      highlights: [
        { titleAr: 'هدف بوكايو ساكا الصاروخي (د 19)', titleEn: 'Bukayo Saka Curled Opener (19\')', type: 'GOAL', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'https://media.api-sports.io/football/venues/494.png', duration: '0:42' },
        { titleAr: 'قرار VAR المثير بإلغاء هدف جاكسون (د 34)', titleEn: 'VAR Disallows Jackson Equalizer for Offside (34\')', type: 'VAR', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'https://media.api-sports.io/football/venues/494.png', duration: '1:15' },
        { titleAr: 'هدف مارتن أوديغارد بتمريرة ساكا السحرية (د 67)', titleEn: 'Ødegaard Restores Arsenal Lead from Saka Assist (67\')', type: 'GOAL', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'https://media.api-sports.io/football/venues/494.png', duration: '0:54' },
      ],
      aiPrediction: {
        homeWin: 68,
        draw: 21,
        awayWin: 11,
        suggestedScore: '2 - 1',
        factorsAr: [
          'أرسنال يسيطر بنسبة استحواذ 54% وxG أعلى (2.18 مقابل 1.32)',
          'تألق استثنائي لبوكايو ساكا (تقييم 8.9 و5 مراوغات ناجحة)',
          'غياب روميو لافيا أثر على عمق وسط تشيلسي',
        ],
        factorsEn: [
          'Arsenal dominating possession (54%) and xG (2.18 vs 1.32)',
          'Bukayo Saka unstoppable on the right flank (8.9 rating, 5/6 dribbles)',
          'Midfield absences stretching Chelsea transitions late in the second half',
        ],
      },
      crowdVotes: { home: 1842, draw: 412, away: 731 },
      absences: [
        { playerNameAr: 'غابرييل جيسوس', playerNameEn: 'Gabriel Jesus', teamId: arsenal._id, teamSide: 'home', reasonType: 'INJURY', reasonAr: 'إصابة في أربطة الركبة', reasonEn: 'Knee Ligament Injury', expectedReturnDate: new Date(now.getTime() + 28 * 86400000) },
        { playerNameAr: 'تاكيهيرو تومياسو', playerNameEn: 'Takehiro Tomiyasu', teamId: arsenal._id, teamSide: 'home', reasonType: 'INJURY', reasonAr: 'إجهاد في عضلة الساق', reasonEn: 'Calf Muscle Strain', expectedReturnDate: new Date(now.getTime() + 10 * 86400000) },
        { playerNameAr: 'روميو لافيا', playerNameEn: 'Roméo Lavia', teamId: chelsea._id, teamSide: 'away', reasonType: 'INJURY', reasonAr: 'شد في العضلة الخلفية', reasonEn: 'Hamstring Strain', expectedReturnDate: new Date(now.getTime() + 14 * 86400000) },
        { playerNameAr: 'بينوا بادياشيل', playerNameEn: 'Benoît Badiashile', teamId: chelsea._id, teamSide: 'away', reasonType: 'SUSPENSION', reasonAr: 'إيقاف لتراكم البطاقات الصفراء', reasonEn: 'Yellow Card Accumulation Suspension', expectedReturnDate: new Date(now.getTime() + 5 * 86400000) },
      ],
      varEvents: [
        {
          minute: 34,
          incidentType: 'GOAL_CHECK',
          status: 'DISALLOWED',
          decisionAr: 'إلغاء الهدف بعد مراجعة الـ VAR',
          decisionEn: 'Goal Disallowed after VAR Review',
          reasonAr: 'تسلل شبه آلي بمسافة 12 سم على نيكولاس جاكسون لحظة التمريرة البينية.',
          reasonEn: 'Semi-automated offside confirmed Nicolas Jackson was 12cm beyond the last defender.',
          teamSide: 'away',
          playerNameAr: 'نيكولاس جاكسون',
          playerNameEn: 'Nicolas Jackson',
        },
        {
          minute: 40,
          incidentType: 'PENALTY_CHECK',
          status: 'CONFIRMED',
          decisionAr: 'احتساب ركلة جزاء لتشيلسي بعد مراجعة الشاشة',
          decisionEn: 'Penalty Awarded to Chelsea after On-Field Review',
          reasonAr: 'عرقلة واضحة داخل منطقة الجزاء بدون لمس الكرة؛ الحكم راجع الشاشة واحتسب ركلة الجزاء.',
          reasonEn: 'Clear late trip inside the box with no contact on the ball; referee awarded penalty after pitchside review.',
          teamSide: 'away',
          playerNameAr: 'كول بالمر',
          playerNameEn: 'Cole Palmer',
        },
        {
          minute: 56,
          incidentType: 'RED_CARD',
          status: 'OVERTURNED',
          decisionAr: 'عدم احتساب طرد والاكتفاء ببطاقة صفراء',
          decisionEn: 'Potential Red Card Overturned — Yellow Card Stands',
          reasonAr: 'التدخل كان منخفض الارتفاع دون استخدام قوة مفرطة، فأكد الـ VAR البطاقة الصفراء فقط.',
          reasonEn: 'Contact was low with bent knee and lacked excessive force; VAR cleared straight red card.',
          teamSide: 'away',
          playerNameAr: 'مويسيس كايسيدو',
          playerNameEn: 'Moisés Caicedo',
        },
      ],
    },

    // Man City 1 - 1 Liverpool (HT) — matching mockup!
    {
      slug: 'man-city-vs-liverpool-ht',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2025/26',
      roundAr: 'الجولة 22 — قمة القمة',
      roundEn: 'Matchweek 22 — Title Showdown',
      kickoffAt: new Date(todayBase.getTime() - 2700000),
      status: 'HT',
      minute: 45,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: manCity._id, nameAr: manCity.nameAr, nameEn: manCity.nameEn, shortName: manCity.shortName, logoUrl: manCity.logoUrl, score: 1, coachId: manCity.currentCoachId },
      awayTeam: { teamId: liverpool._id, nameAr: liverpool.nameAr, nameEn: liverpool.nameEn, shortName: liverpool.shortName, logoUrl: liverpool.logoUrl, score: 1, coachId: liverpool.currentCoachId },
      stadiumId: stadiumMap.get('etihad-stadium')!._id,
      broadcastChannels: [
        { name: 'beIN Sports 2 HD', region: 'MENA' },
        { name: 'Sky Sports Premier League', region: 'UK' },
      ],
      referees: { main: refMap.get('anthony-taylor')!._id, var: refMap.get('paul-tierney')!._id },
      commentatorIds: [commMap.get('hafid-derradji')!._id, commMap.get('peter-drury')!._id],
      manOfTheMatch: {
        playerId: salah._id,
        playerNameAr: salah.fullNameAr,
        playerNameEn: salah.fullNameEn,
        photoUrl: salah.photoUrl,
        teamId: liverpool._id,
        rating: 8.4,
        goals: 1,
        assists: 0,
        keyPasses: 3,
        dribbles: '4/5',
      },
      lineups: mciLivLineups,
      events: [
        { minute: 17, type: 'GOAL', teamSide: 'home', playerId: haaland._id, playerNameAr: 'إيرلينغ هالاند', playerNameEn: 'Erling Haaland', assistPlayerNameAr: 'عمر مرموش', assistPlayerNameEn: 'Omar Marmoush', detailAr: 'تمريرة رائعة من مرموش وإنهاء قوي من هالاند', detailEn: 'Cutback from Marmoush lashed home by Haaland' },
        { minute: 38, type: 'GOAL', teamSide: 'away', playerId: salah._id, playerNameAr: 'محمد صلاح', playerNameEn: 'Mohamed Salah', detailAr: 'تسديدة مقوسة لا تُصد في المقص الأيسر', detailEn: 'Unstoppable curler into the top left corner' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 58, away: 42, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 9, away: 7 },
        { key: 'shotsOnTarget', labelAr: 'التسديدات على المرمى', labelEn: 'Shots on Target', home: 4, away: 3 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 1.24, away: 1.11 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(manCity._id, liverpool._id, mciLivLineups),
      shotMap: [
        { x: 88, y: 48, xG: 0.48, teamSide: 'home', playerId: haaland._id, playerNameAr: 'إيرلينغ هالاند', playerNameEn: 'Erling Haaland', minute: 17, outcome: 'GOAL' },
        { x: 16, y: 34, xG: 0.29, teamSide: 'away', playerId: salah._id, playerNameAr: 'محمد صلاح', playerNameEn: 'Mohamed Salah', minute: 38, outcome: 'GOAL' },
      ],
      momentum: generateMomentum(45, 2),
      highlights: [],
      aiPrediction: { homeWin: 43, draw: 29, awayWin: 28, suggestedScore: '2 - 2', factorsAr: ['توازن تكتيكي عالٍ في الشوط الأول', 'تألق صلاح وهالاند ومرموش'], factorsEn: ['Razor-thin first-half tactical battle', 'Salah, Haaland & Marmoush all electric'] },
      crowdVotes: { home: 940, draw: 510, away: 1120 },
      absences: [
        { playerNameAr: 'جون ستونز', playerNameEn: 'John Stones', teamId: manCity._id, teamSide: 'home', reasonType: 'INJURY', reasonAr: 'إصابة في الفخذ', reasonEn: 'Thigh Injury', expectedReturnDate: new Date(now.getTime() + 12 * 86400000) },
      ],
      varEvents: [
        {
          minute: 39,
          incidentType: 'GOAL_CHECK',
          status: 'CONFIRMED',
          decisionAr: 'تأكيد صحة هدف محمد صلاح بعد فحص التسلل',
          decisionEn: 'Mohamed Salah Goal Confirmed after VAR Offside Check',
          reasonAr: 'الكرة لم تتجاوز خط التسلل؛ صلاح كان في موقف سليم بفارق 9 سم.',
          reasonEn: 'Semi-automated lines showed Salah 9cm onside at the moment of the pass.',
          teamSide: 'away',
          playerNameAr: 'محمد صلاح',
          playerNameEn: 'Mohamed Salah',
        },
      ],
    },

    // Tottenham 0 - 2 Aston Villa (FT) — matching mockup!
    {
      slug: 'tottenham-vs-aston-villa-ft',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2025/26',
      roundAr: 'الجولة 22',
      roundEn: 'Matchweek 22',
      kickoffAt: new Date(todayBase.getTime() - 7200000),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: tottenham._id, nameAr: tottenham.nameAr, nameEn: tottenham.nameEn, shortName: tottenham.shortName, logoUrl: tottenham.logoUrl, score: 0, coachId: tottenham.currentCoachId },
      awayTeam: { teamId: astonVilla._id, nameAr: astonVilla.nameAr, nameEn: astonVilla.nameEn, shortName: astonVilla.shortName, logoUrl: astonVilla.logoUrl, score: 2, coachId: astonVilla.currentCoachId },
      stadiumId: stadiumMap.get('tottenham-hotspur-stadium')!._id,
      broadcastChannels: [{ name: 'beIN Sports 3 HD', region: 'MENA' }],
      referees: { main: refMap.get('michael-oliver')!._id },
      commentatorIds: [commMap.get('peter-drury')!._id],
      manOfTheMatch: {
        playerNameAr: 'أولي واتكينز',
        playerNameEn: 'Ollie Watkins',
        teamId: astonVilla._id,
        rating: 8.6,
        goals: 2,
        assists: 0,
        keyPasses: 2,
        dribbles: '3/4',
        announcedAt: new Date(),
      },
      lineups: {
        confirmed: true,
        home: buildLineupTemplate('tottenham', 'home', playersByTeam, '4-3-3'),
        away: buildLineupTemplate('aston-villa', 'away', playersByTeam, '4-4-2'),
      },
      events: [
        { minute: 27, type: 'GOAL', teamSide: 'away', playerNameAr: 'أولي واتكينز', playerNameEn: 'Ollie Watkins', detailAr: 'هجمة مرتدة سريعة وإنهاء متقن', detailEn: 'Clinical finish on the counter' },
        { minute: 81, type: 'GOAL', teamSide: 'away', playerNameAr: 'أولي واتكينز', playerNameEn: 'Ollie Watkins', detailAr: 'تسديدة أرضية حاسمة', detailEn: 'Low drive sealing the victory' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 61, away: 39, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 13, away: 11 },
      ],
      playerMatchStats: [],
      shotMap: [],
      momentum: generateMomentum(90, -5),
      highlights: [],
      aiPrediction: { homeWin: 48, draw: 26, awayWin: 26, suggestedScore: '1 - 1', factorsAr: ['فاعلية هجومية فائقة لأستون فيلا'], factorsEn: ['Aston Villa ruthless on the break'] },
      crowdVotes: { home: 510, draw: 240, away: 490 },
      absences: [],
      varEvents: [],
    },

    // Real Madrid vs Barcelona (21:00 SCHEDULED) — matching mockup!
    {
      slug: 'real-madrid-vs-barcelona-clasico',
      leagueId: laLiga._id,
      leagueNameAr: laLiga.nameAr,
      leagueNameEn: laLiga.nameEn,
      leagueLogoUrl: laLiga.logoUrl,
      season: '2025/26',
      roundAr: 'الجولة 21 — الكلاسيكو',
      roundEn: 'Matchday 21 — El Clásico',
      kickoffAt: new Date(todayBase.getTime() + 7200000),
      status: 'SCHEDULED',
      minute: 0,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: realMadrid._id, nameAr: realMadrid.nameAr, nameEn: realMadrid.nameEn, shortName: realMadrid.shortName, logoUrl: realMadrid.logoUrl, score: 0, coachId: realMadrid.currentCoachId },
      awayTeam: { teamId: barcelona._id, nameAr: barcelona.nameAr, nameEn: barcelona.nameEn, shortName: barcelona.shortName, logoUrl: barcelona.logoUrl, score: 0, coachId: barcelona.currentCoachId },
      stadiumId: stadiumMap.get('santiago-bernabeu')!._id,
      broadcastChannels: [
        { name: 'beIN Sports 1 HD', region: 'MENA' },
        { name: 'ESPN+', region: 'USA' },
        { name: 'DAZN LaLiga', region: 'Spain' },
      ],
      referees: { main: refMap.get('szymon-marciniak')!._id, var: refMap.get('clement-turpin')!._id },
      commentatorIds: [commMap.get('issam-chawali')!._id, commMap.get('hafid-derradji')!._id],
      lineups: rmaBarLineups,
      events: [],
      teamStats: [],
      playerMatchStats: buildPlayerMatchStatsFromLineups(realMadrid._id, barcelona._id, rmaBarLineups),
      shotMap: [],
      momentum: [],
      highlights: [],
      aiPrediction: {
        homeWin: 46,
        draw: 24,
        awayWin: 30,
        suggestedScore: '2 - 1',
        factorsAr: [
          'أفضلية ملعب سانتياغو برنابيو وسجل ريال مدريد التهديفي',
          'سرعة مبابي وفينيسيوس ضد خط دفاع برشلونة المتقدم',
          'فورمة لامين يامال المذهلة في صناعة الفرص (تقييم 8.28)',
        ],
        factorsEn: [
          'Santiago Bernabéu home advantage and Madrid counter-attacking pace',
          'Mbappé & Vinícius attacking Barcelona’s high offside line',
          'Lamine Yamal in dazzling creative form (8.28 season rating)',
        ],
      },
      crowdVotes: { home: 3420, draw: 880, away: 3110 },
      absences: [
        { playerNameAr: 'داني كارفاخال', playerNameEn: 'Dani Carvajal', teamId: realMadrid._id, teamSide: 'home', reasonType: 'INJURY', reasonAr: 'تأهيل بعد إصابة الركبة', reasonEn: 'Knee Recovery', expectedReturnDate: new Date(now.getTime() + 45 * 86400000) },
        { playerNameAr: 'غافي', playerNameEn: 'Gavi', teamId: barcelona._id, teamSide: 'away', reasonType: 'DOUBTFUL', reasonAr: 'إجهاد عضلي — فحص طبي قبل المباراة', reasonEn: 'Muscle Knock — Late Fitness Test', expectedReturnDate: new Date(now.getTime() + 3 * 86400000) },
      ],
      varEvents: [],
    },

    // UEFA Champions League: Bayern Munich 2 - 1 Inter Milan (58' LIVE)
    {
      slug: 'bayern-vs-inter-ucl-live',
      leagueId: ucl._id,
      leagueNameAr: ucl.nameAr,
      leagueNameEn: ucl.nameEn,
      leagueLogoUrl: ucl.logoUrl,
      season: '2025/26',
      roundAr: 'مرحلة الدوري — الجولة 7',
      roundEn: 'League Phase — Matchday 7',
      kickoffAt: new Date(todayBase.getTime() - 3200000),
      status: 'LIVE',
      minute: 58,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: bayern._id, nameAr: bayern.nameAr, nameEn: bayern.nameEn, shortName: bayern.shortName, logoUrl: bayern.logoUrl, score: 2, coachId: bayern.currentCoachId },
      awayTeam: { teamId: inter._id, nameAr: inter.nameAr, nameEn: inter.nameEn, shortName: inter.shortName, logoUrl: inter.logoUrl, score: 1, coachId: inter.currentCoachId },
      stadiumId: stadiumMap.get('allianz-arena')!._id,
      broadcastChannels: [
        { name: 'beIN Sports 4 HD', region: 'MENA' },
        { name: 'TNT Sports 1', region: 'UK' },
      ],
      referees: { main: refMap.get('clement-turpin')!._id, var: refMap.get('szymon-marciniak')!._id },
      commentatorIds: [commMap.get('hafid-derradji')!._id],
      manOfTheMatch: {
        playerId: kane._id,
        playerNameAr: kane.fullNameAr,
        playerNameEn: kane.fullNameEn,
        photoUrl: kane.photoUrl,
        teamId: bayern._id,
        rating: 8.7,
        goals: 2,
        assists: 0,
        keyPasses: 2,
        dribbles: '2/2',
      },
      lineups: bayIntLineups,
      events: [
        { minute: 12, type: 'PENALTY_GOAL', teamSide: 'home', playerId: kane._id, playerNameAr: 'هاري كين', playerNameEn: 'Harry Kane', detailAr: 'ركلة جزاء متقنة في الزاوية العليا', detailEn: 'Clinical top-corner penalty' },
        { minute: 33, type: 'GOAL', teamSide: 'away', playerNameAr: 'لاوتارو مارتينيز', playerNameEn: 'Lautaro Martínez', detailAr: 'رأسية متقنة داخل المنطقة', detailEn: 'Bullet header at the near post' },
        { minute: 51, type: 'GOAL', teamSide: 'home', playerId: kane._id, playerNameAr: 'هاري كين', playerNameEn: 'Harry Kane', detailAr: 'تسديدة صاروخية من خارج المنطقة', detailEn: 'Thunderous strike from outside the area' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 60, away: 40, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 13, away: 7 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 2.04, away: 0.98 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(bayern._id, inter._id, bayIntLineups),
      shotMap: [
        { x: 88, y: 50, xG: 0.78, teamSide: 'home', playerId: kane._id, playerNameAr: 'هاري كين', playerNameEn: 'Harry Kane', minute: 12, outcome: 'GOAL' },
        { x: 77, y: 46, xG: 0.16, teamSide: 'home', playerId: kane._id, playerNameAr: 'هاري كين', playerNameEn: 'Harry Kane', minute: 51, outcome: 'GOAL' },
        { x: 14, y: 54, xG: 0.35, teamSide: 'away', playerNameAr: 'لاوتارو مارتينيز', playerNameEn: 'Lautaro Martínez', minute: 33, outcome: 'GOAL' },
      ],
      momentum: generateMomentum(58, 10),
      highlights: [],
      aiPrediction: { homeWin: 71, draw: 19, awayWin: 10, suggestedScore: '3 - 1', factorsAr: ['ضغط ألماني مستمر على ملعب أليانز أرينا'], factorsEn: ['Relentless Bayern pressure at Allianz Arena'] },
      crowdVotes: { home: 1210, draw: 330, away: 590 },
      absences: [],
      varEvents: [
        {
          minute: 11,
          incidentType: 'PENALTY_CHECK',
          status: 'CONFIRMED',
          decisionAr: 'تأكيد ركلة جزاء لبايرن ميونخ',
          decisionEn: 'Bayern Penalty Confirmed by VAR',
          reasonAr: 'لمسة يد واضحة ومكبّرة لحجم الجسم داخل منطقة الجزاء.',
          reasonEn: 'Unnatural arm position blocking a goal-bound shot inside the box.',
          teamSide: 'home',
          playerNameAr: 'هاري كين',
          playerNameEn: 'Harry Kane',
        },
      ],
    },

    // Cairo Derby LIVE: Al Ahly 2 - 0 Zamalek (63' LIVE)
    {
      slug: 'al-ahly-vs-zamalek-cairo-derby',
      leagueId: egyptLg._id,
      leagueNameAr: egyptLg.nameAr,
      leagueNameEn: egyptLg.nameEn,
      leagueLogoUrl: egyptLg.logoUrl,
      season: '2025/26',
      roundAr: 'القمة 131 — الدوري المصري',
      roundEn: 'Cairo Derby 131 — Matchday 16',
      kickoffAt: new Date(todayBase.getTime() - 3500000),
      status: 'LIVE',
      minute: 63,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: alAhly._id, nameAr: alAhly.nameAr, nameEn: alAhly.nameEn, shortName: alAhly.shortName, logoUrl: alAhly.logoUrl, score: 2, coachId: alAhly.currentCoachId },
      awayTeam: { teamId: zamalek._id, nameAr: zamalek.nameAr, nameEn: zamalek.nameEn, shortName: zamalek.shortName, logoUrl: zamalek.logoUrl, score: 0, coachId: zamalek.currentCoachId },
      stadiumId: stadiumMap.get('cairo-international-stadium')!._id,
      broadcastChannels: [{ name: 'ON Time Sports 1 HD', region: 'Egypt / MENA' }],
      referees: { main: refMap.get('amin-omar')!._id, var: refMap.get('szymon-marciniak')!._id },
      commentatorIds: [commMap.get('medhat-shalaby')!._id],
      manOfTheMatch: {
        playerId: emam._id,
        playerNameAr: emam.fullNameAr,
        playerNameEn: emam.fullNameEn,
        photoUrl: emam.photoUrl,
        teamId: alAhly._id,
        rating: 8.8,
        goals: 1,
        assists: 1,
        keyPasses: 4,
        dribbles: '4/5',
      },
      lineups: ahlZamLineups,
      events: [
        { minute: 22, type: 'GOAL', teamSide: 'home', playerId: emam._id, playerNameAr: 'إمام عاشور', playerNameEn: 'Emam Ashour', detailAr: 'تسديدة صاروخية من خارج منطقة الجزاء', detailEn: 'Long-range screamer into the top corner' },
        { minute: 54, type: 'GOAL', teamSide: 'home', playerNameAr: 'وسام أبو علي', playerNameEn: 'Wessam Abou Ali', assistPlayerNameAr: 'إمام عاشور', assistPlayerNameEn: 'Emam Ashour', detailAr: 'رأسية رائعة بعد عرضية إمام عاشور', detailEn: 'Towering header from Emam Ashour cross' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 57, away: 43, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 12, away: 6 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 1.92, away: 0.74 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(alAhly._id, zamalek._id, ahlZamLineups),
      shotMap: [
        { x: 79, y: 48, xG: 0.14, teamSide: 'home', playerId: emam._id, playerNameAr: 'إمام عاشور', playerNameEn: 'Emam Ashour', minute: 22, outcome: 'GOAL' },
        { x: 91, y: 52, xG: 0.44, teamSide: 'home', playerNameAr: 'وسام أبو علي', playerNameEn: 'Wessam Abou Ali', minute: 54, outcome: 'GOAL' },
      ],
      momentum: generateMomentum(63, 12),
      highlights: [],
      aiPrediction: { homeWin: 81, draw: 13, awayWin: 6, suggestedScore: '2 - 0', factorsAr: ['تفوق واضح للأهلي في وسط الملعب والشباك النظيفة للشناوي'], factorsEn: ['Al Ahly controlling midfield tempo with El Shenawy commanding the box'] },
      crowdVotes: { home: 2890, draw: 340, away: 1920 },
      absences: [],
      varEvents: [],
    },

    // Riyadh Derby FT: Al Hilal 3 - 2 Al Nassr
    {
      slug: 'al-hilal-vs-al-nassr-riyadh-derby',
      leagueId: saudiLg._id,
      leagueNameAr: saudiLg.nameAr,
      leagueNameEn: saudiLg.nameEn,
      leagueLogoUrl: saudiLg.logoUrl,
      season: '2025/26',
      roundAr: 'ديربي الرياض — الجولة 19',
      roundEn: 'Riyadh Derby — Round 19',
      kickoffAt: new Date(todayBase.getTime() - 9000000),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: alHilal._id, nameAr: alHilal.nameAr, nameEn: alHilal.nameEn, shortName: alHilal.shortName, logoUrl: alHilal.logoUrl, score: 3, coachId: alHilal.currentCoachId },
      awayTeam: { teamId: alNassr._id, nameAr: alNassr.nameAr, nameEn: alNassr.nameEn, shortName: alNassr.shortName, logoUrl: alNassr.logoUrl, score: 2, coachId: alNassr.currentCoachId },
      stadiumId: stadiumMap.get('kingdom-arena')!._id,
      broadcastChannels: [{ name: 'SSC 1 HD', region: 'Saudi / MENA' }],
      referees: { main: refMap.get('szymon-marciniak')!._id },
      commentatorIds: [commMap.get('medhat-shalaby')!._id, commMap.get('issam-chawali')!._id],
      manOfTheMatch: {
        playerId: salem._id,
        playerNameAr: salem.fullNameAr,
        playerNameEn: salem.fullNameEn,
        photoUrl: salem.photoUrl,
        teamId: alHilal._id,
        rating: 8.8,
        goals: 1,
        assists: 2,
        keyPasses: 5,
        dribbles: '6/7',
        announcedAt: new Date(),
      },
      lineups: {
        confirmed: true,
        home: buildLineupTemplate('al-hilal', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('al-nassr', 'away', playersByTeam, '4-2-3-1'),
      },
      events: [
        { minute: 15, type: 'GOAL', teamSide: 'away', playerId: ronaldo._id, playerNameAr: 'كريستيانو رونالدو', playerNameEn: 'Cristiano Ronaldo', detailAr: 'رأسية مذهلة على طريقة الدون', detailEn: 'Trademark towering header by Ronaldo' },
        { minute: 39, type: 'GOAL', teamSide: 'home', playerId: salem._id, playerNameAr: 'سالم الدوسري', playerNameEn: 'Salem Al-Dawsari', detailAr: 'اختراق ومهارة فردية رائعة', detailEn: 'Dazzling solo run and finish' },
        { minute: 77, type: 'PENALTY_GOAL', teamSide: 'away', playerId: ronaldo._id, playerNameAr: 'كريستيانو رونالدو', playerNameEn: 'Cristiano Ronaldo', detailAr: 'ركلة جزاء متقنة', detailEn: 'Unerring penalty strike' },
        { minute: 88, type: 'GOAL', teamSide: 'home', playerNameAr: 'ألكسندر ميتروفيتش', playerNameEn: 'Aleksandar Mitrović', assistPlayerNameAr: 'سالم الدوسري', assistPlayerNameEn: 'Salem Al-Dawsari', detailAr: 'هدف الفوز القاتل في الدقائق الأخيرة', detailEn: 'Dramatic late winner assisted by Al-Dawsari' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 53, away: 47, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 16, away: 14 },
      ],
      playerMatchStats: [],
      shotMap: [],
      momentum: generateMomentum(90, 4),
      highlights: [],
      aiPrediction: { homeWin: 55, draw: 23, awayWin: 22, suggestedScore: '3 - 2', factorsAr: ['قوة هجومية كاسحة للفريقين'], factorsEn: ['End-to-end attacking classic'] },
      crowdVotes: { home: 2150, draw: 410, away: 2090 },
      absences: [],
      varEvents: [],
    },

    // Tomorrow UCL Fixture
    {
      slug: 'psg-vs-dortmund-ucl-tomorrow',
      leagueId: ucl._id,
      leagueNameAr: ucl.nameAr,
      leagueNameEn: ucl.nameEn,
      leagueLogoUrl: ucl.logoUrl,
      season: '2025/26',
      roundAr: 'مرحلة الدوري — الجولة 7',
      roundEn: 'League Phase — Matchday 7',
      kickoffAt: tomorrow,
      status: 'SCHEDULED',
      minute: 0,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: psg._id, nameAr: psg.nameAr, nameEn: psg.nameEn, shortName: psg.shortName, logoUrl: psg.logoUrl, score: 0, coachId: psg.currentCoachId },
      awayTeam: { teamId: dortmund._id, nameAr: dortmund.nameAr, nameEn: dortmund.nameEn, shortName: dortmund.shortName, logoUrl: dortmund.logoUrl, score: 0, coachId: dortmund.currentCoachId },
      stadiumId: stadiumMap.get('allianz-arena')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('clement-turpin')!._id },
      commentatorIds: [commMap.get('hafid-derradji')!._id],
      lineups: {
        confirmed: false,
        home: buildLineupTemplate('psg', 'home', playersByTeam, '4-3-3'),
        away: buildLineupTemplate('dortmund', 'away', playersByTeam, '4-2-3-1'),
      },
      events: [],
      teamStats: [],
      playerMatchStats: [],
      shotMap: [],
      momentum: [],
      highlights: [],
      aiPrediction: { homeWin: 52, draw: 24, awayWin: 24, suggestedScore: '2 - 1', factorsAr: ['سرعة أجنحة باريس وحكيمي'], factorsEn: ['PSG wing pace led by Hakimi'] },
      crowdVotes: { home: 820, draw: 290, away: 510 },
      absences: [],
      varEvents: [],
    },

    // Yesterday Finished Match
    {
      slug: 'barcelona-vs-inter-yesterday',
      leagueId: ucl._id,
      leagueNameAr: ucl.nameAr,
      leagueNameEn: ucl.nameEn,
      leagueLogoUrl: ucl.logoUrl,
      season: '2025/26',
      roundAr: 'مباراة ودية دولية',
      roundEn: 'International Showcase',
      kickoffAt: yesterday,
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: false,
      homeTeam: { teamId: barcelona._id, nameAr: barcelona.nameAr, nameEn: barcelona.nameEn, shortName: barcelona.shortName, logoUrl: barcelona.logoUrl, score: 3, coachId: barcelona.currentCoachId },
      awayTeam: { teamId: inter._id, nameAr: inter.nameAr, nameEn: inter.nameEn, shortName: inter.shortName, logoUrl: inter.logoUrl, score: 1, coachId: inter.currentCoachId },
      stadiumId: stadiumMap.get('santiago-bernabeu')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('szymon-marciniak')!._id },
      commentatorIds: [commMap.get('issam-chawali')!._id],
      manOfTheMatch: {
        playerId: yamal._id,
        playerNameAr: yamal.fullNameAr,
        playerNameEn: yamal.fullNameEn,
        photoUrl: yamal.photoUrl,
        teamId: barcelona._id,
        rating: 9.1,
        goals: 1,
        assists: 2,
        keyPasses: 6,
        dribbles: '7/8',
        announcedAt: yesterday,
      },
      lineups: {
        confirmed: true,
        home: buildLineupTemplate('barcelona', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('inter-milan', 'away', playersByTeam, '3-5-2'),
      },
      events: [
        { minute: 21, type: 'GOAL', teamSide: 'home', playerId: yamal._id, playerNameAr: 'لامين يامال', playerNameEn: 'Lamine Yamal', detailAr: 'تسديدة مذهلة بالقدم اليسرى', detailEn: 'Sublime left-footed curler' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 64, away: 36, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 17, away: 8 },
      ],
      playerMatchStats: [],
      shotMap: [],
      momentum: generateMomentum(90, 14),
      highlights: [],
      aiPrediction: { homeWin: 58, draw: 22, awayWin: 20, suggestedScore: '2 - 1', factorsAr: [], factorsEn: [] },
      crowdVotes: { home: 1400, draw: 300, away: 620 },
      absences: [],
      varEvents: [],
    },

    // ====== FULL HISTORICAL H2H MEETINGS (CLICKABLE FOR COMPLETE DETAILS, LINEUPS, RATINGS, EVENTS, VAR!) ======
    {
      slug: 'h2h-arsenal-5-0-chelsea-2024',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2023/24',
      roundAr: 'الجولة 29 — مواجهة تاريخية',
      roundEn: 'Matchweek 29 — Historic London Derby',
      kickoffAt: new Date('2024-04-23T19:00:00Z'),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: true,
      homeTeam: { teamId: arsenal._id, nameAr: arsenal.nameAr, nameEn: arsenal.nameEn, shortName: arsenal.shortName, logoUrl: arsenal.logoUrl, score: 5, coachId: arsenal.currentCoachId },
      awayTeam: { teamId: chelsea._id, nameAr: chelsea.nameAr, nameEn: chelsea.nameEn, shortName: chelsea.shortName, logoUrl: chelsea.logoUrl, score: 0, coachId: chelsea.currentCoachId },
      stadiumId: stadiumMap.get('emirates-stadium')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('michael-oliver')!._id, var: refMap.get('paul-tierney')!._id },
      commentatorIds: [commMap.get('issam-chawali')!._id],
      manOfTheMatch: {
        playerId: odegaard._id,
        playerNameAr: odegaard.fullNameAr,
        playerNameEn: odegaard.fullNameEn,
        photoUrl: odegaard.photoUrl,
        teamId: arsenal._id,
        rating: 9.4,
        goals: 0,
        assists: 2,
        keyPasses: 8,
        dribbles: '4/4',
        announcedAt: new Date('2024-04-23T21:00:00Z'),
      },
      lineups: arsCheLineups,
      events: [
        { minute: 4, type: 'GOAL', teamSide: 'home', playerNameAr: 'لياندرو تروسار', playerNameEn: 'Leandro Trossard', assistPlayerNameAr: 'ديكلان رايس', assistPlayerNameEn: 'Declan Rice', detailAr: 'هدف مبكر بزاوية ضيقة', detailEn: 'Early near-post finish' },
        { minute: 52, type: 'GOAL', teamSide: 'home', playerNameAr: 'بن وايت', playerNameEn: 'Ben White', detailAr: 'متابعة داخل المنطقة', detailEn: 'Composed finish from a corner' },
        { minute: 57, type: 'GOAL', teamSide: 'home', playerNameAr: 'كاي هافيرتز', playerNameEn: 'Kai Havertz', assistPlayerNameAr: 'مارتن أوديغارد', assistPlayerNameEn: 'Martin Ødegaard', detailAr: 'تمريرة عبقريّة من أوديغارد', detailEn: 'Sublime Ødegaard through ball' },
        { minute: 65, type: 'GOAL', teamSide: 'home', playerNameAr: 'كاي هافيرتز', playerNameEn: 'Kai Havertz', assistPlayerNameAr: 'بوكايو ساكا', assistPlayerNameEn: 'Bukayo Saka', detailAr: 'ثنائية هافيرتز ضد فريقه السابق', detailEn: 'Havertz brace against former club' },
        { minute: 70, type: 'GOAL', teamSide: 'home', playerNameAr: 'بن وايت', playerNameEn: 'Ben White', assistPlayerNameAr: 'مارتن أوديغارد', assistPlayerNameEn: 'Martin Ødegaard', detailAr: 'الهدف الخامس التاريخي', detailEn: 'Fifth goal capping an unforgettable rout' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 45, away: 55, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 27, away: 7 },
        { key: 'shotsOnTarget', labelAr: 'التسديدات على المرمى', labelEn: 'Shots on Target', home: 10, away: 1 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 3.31, away: 1.59 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(arsenal._id, chelsea._id, arsCheLineups),
      shotMap: [
        { x: 92, y: 38, xG: 0.31, teamSide: 'home', playerNameAr: 'لياندرو تروسار', playerNameEn: 'Leandro Trossard', minute: 4, outcome: 'GOAL' },
        { x: 89, y: 55, xG: 0.45, teamSide: 'home', playerNameAr: 'كاي هافيرتز', playerNameEn: 'Kai Havertz', minute: 57, outcome: 'GOAL' },
      ],
      momentum: generateMomentum(90, 20),
      highlights: [],
      aiPrediction: { homeWin: 62, draw: 22, awayWin: 16, suggestedScore: '2 - 0', factorsAr: [], factorsEn: [] },
      crowdVotes: { home: 2400, draw: 310, away: 620 },
      absences: [],
      varEvents: [],
    },
    {
      slug: 'h2h-chelsea-1-1-arsenal-2024',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2024/25',
      roundAr: 'الجولة 11 — ستامفورد بريدج',
      roundEn: 'Matchweek 11 — Stamford Bridge',
      kickoffAt: new Date('2024-11-10T16:30:00Z'),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: true,
      homeTeam: { teamId: chelsea._id, nameAr: chelsea.nameAr, nameEn: chelsea.nameEn, shortName: chelsea.shortName, logoUrl: chelsea.logoUrl, score: 1, coachId: chelsea.currentCoachId },
      awayTeam: { teamId: arsenal._id, nameAr: arsenal.nameAr, nameEn: arsenal.nameEn, shortName: arsenal.shortName, logoUrl: arsenal.logoUrl, score: 1, coachId: arsenal.currentCoachId },
      stadiumId: stadiumMap.get('emirates-stadium')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('michael-oliver')!._id, var: refMap.get('paul-tierney')!._id },
      commentatorIds: [commMap.get('peter-drury')!._id],
      manOfTheMatch: {
        playerId: palmer._id,
        playerNameAr: palmer.fullNameAr,
        playerNameEn: palmer.fullNameEn,
        photoUrl: palmer.photoUrl,
        teamId: chelsea._id,
        rating: 8.3,
        goals: 0,
        assists: 1,
        keyPasses: 5,
        dribbles: '4/6',
        announcedAt: new Date('2024-11-10T18:30:00Z'),
      },
      lineups: {
        confirmed: true,
        home: buildLineupTemplate('chelsea', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('arsenal', 'away', playersByTeam, '4-3-3'),
      },
      events: [
        { minute: 60, type: 'GOAL', teamSide: 'away', playerNameAr: 'غابرييل مارتينيلي', playerNameEn: 'Gabriel Martinelli', assistPlayerNameAr: 'مارتن أوديغارد', assistPlayerNameEn: 'Martin Ødegaard', detailAr: 'تسديدة قوية من زاوية ضيقة', detailEn: 'Smashed inside the near post' },
        { minute: 70, type: 'GOAL', teamSide: 'home', playerNameAr: 'بيدرو نيتو', playerNameEn: 'Pedro Neto', assistPlayerNameAr: 'كول بالمر', assistPlayerNameEn: 'Cole Palmer', detailAr: 'تسديدة صاروخية من خارج المنطقة', detailEn: 'Drilled low from outside the box' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 51, away: 49, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 17, away: 13 },
        { key: 'xG', labelAr: 'الأهداف المتوقعة (xG)', labelEn: 'Expected Goals (xG)', home: 1.48, away: 1.62 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(chelsea._id, arsenal._id, {
        home: buildLineupTemplate('chelsea', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('arsenal', 'away', playersByTeam, '4-3-3'),
      }),
      shotMap: [],
      momentum: generateMomentum(90, 0),
      highlights: [],
      aiPrediction: { homeWin: 35, draw: 30, awayWin: 35, suggestedScore: '1 - 1', factorsAr: [], factorsEn: [] },
      crowdVotes: { home: 800, draw: 600, away: 910 },
      absences: [],
      varEvents: [
        {
          minute: 32,
          incidentType: 'GOAL_CHECK',
          status: 'DISALLOWED',
          decisionAr: 'إلغاء هدف هافيرتز بداعي التسلل',
          decisionEn: 'Havertz Goal Disallowed for Offside',
          reasonAr: 'تسلل طفيف عند تنفيذ الركلة الحرة السريعة.',
          reasonEn: 'Marginal offside detected from quick free-kick delivery.',
          teamSide: 'away',
          playerNameAr: 'كاي هافيرتز',
          playerNameEn: 'Kai Havertz',
        },
      ],
    },
    {
      slug: 'h2h-chelsea-2-2-arsenal-2023',
      leagueId: epl._id,
      leagueNameAr: epl.nameAr,
      leagueNameEn: epl.nameEn,
      leagueLogoUrl: epl.logoUrl,
      season: '2023/24',
      roundAr: 'الجولة 9 — ستامفورد بريدج',
      roundEn: 'Matchweek 9 — Stamford Bridge',
      kickoffAt: new Date('2023-10-21T16:30:00Z'),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: true,
      homeTeam: { teamId: chelsea._id, nameAr: chelsea.nameAr, nameEn: chelsea.nameEn, shortName: chelsea.shortName, logoUrl: chelsea.logoUrl, score: 2, coachId: chelsea.currentCoachId },
      awayTeam: { teamId: arsenal._id, nameAr: arsenal.nameAr, nameEn: arsenal.nameEn, shortName: arsenal.shortName, logoUrl: arsenal.logoUrl, score: 2, coachId: arsenal.currentCoachId },
      stadiumId: stadiumMap.get('emirates-stadium')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('anthony-taylor')!._id },
      commentatorIds: [commMap.get('issam-chawali')!._id],
      manOfTheMatch: {
        playerId: playerMap.get('declan-rice')!._id,
        playerNameAr: 'ديكلان رايس',
        playerNameEn: 'Declan Rice',
        teamId: arsenal._id,
        rating: 8.5,
        goals: 1,
        assists: 0,
        keyPasses: 3,
        dribbles: '2/2',
      },
      lineups: {
        confirmed: true,
        home: buildLineupTemplate('chelsea', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('arsenal', 'away', playersByTeam, '4-3-3'),
      },
      events: [
        { minute: 15, type: 'PENALTY_GOAL', teamSide: 'home', playerId: palmer._id, playerNameAr: 'كول بالمر', playerNameEn: 'Cole Palmer', detailAr: 'ركلة جزاء بعد مراجعة VAR', detailEn: 'VAR-awarded penalty converted by Palmer' },
        { minute: 48, type: 'GOAL', teamSide: 'home', playerNameAr: 'ميخايلو مودريك', playerNameEn: 'Mykhailo Mudryk', detailAr: 'كرة ساقطة مذهلة', detailEn: 'Looped finish over the keeper' },
        { minute: 77, type: 'GOAL', teamSide: 'away', playerNameAr: 'ديكلان رايس', playerNameEn: 'Declan Rice', detailAr: 'تسديدة بعيدة المدى رائعة', detailEn: 'Stunning 35-yard first-time strike' },
        { minute: 84, type: 'GOAL', teamSide: 'away', playerNameAr: 'لياندرو تروسار', playerNameEn: 'Leandro Trossard', assistPlayerNameAr: 'بوكايو ساكا', assistPlayerNameEn: 'Bukayo Saka', detailAr: 'تعادل قاتل بعرضية ساكا', detailEn: 'Back-post equalizer from Saka cross' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 44, away: 56, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 11, away: 13 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(chelsea._id, arsenal._id, {
        home: buildLineupTemplate('chelsea', 'home', playersByTeam, '4-2-3-1'),
        away: buildLineupTemplate('arsenal', 'away', playersByTeam, '4-3-3'),
      }),
      shotMap: [],
      momentum: generateMomentum(90, -2),
      highlights: [],
      aiPrediction: { homeWin: 33, draw: 33, awayWin: 34, suggestedScore: '2 - 2', factorsAr: [], factorsEn: [] },
      crowdVotes: { home: 600, draw: 450, away: 700 },
      absences: [],
      varEvents: [],
    },
    {
      slug: 'h2h-real-madrid-0-4-barcelona-2024',
      leagueId: laLiga._id,
      leagueNameAr: laLiga.nameAr,
      leagueNameEn: laLiga.nameEn,
      leagueLogoUrl: laLiga.logoUrl,
      season: '2024/25',
      roundAr: 'الكلاسيكو — الجولة 11',
      roundEn: 'El Clásico — Matchday 11',
      kickoffAt: new Date('2024-10-26T19:00:00Z'),
      status: 'FT',
      minute: 90,
      isFeatured: false,
      isHistoricalH2H: true,
      homeTeam: { teamId: realMadrid._id, nameAr: realMadrid.nameAr, nameEn: realMadrid.nameEn, shortName: realMadrid.shortName, logoUrl: realMadrid.logoUrl, score: 0, coachId: realMadrid.currentCoachId },
      awayTeam: { teamId: barcelona._id, nameAr: barcelona.nameAr, nameEn: barcelona.nameEn, shortName: barcelona.shortName, logoUrl: barcelona.logoUrl, score: 4, coachId: barcelona.currentCoachId },
      stadiumId: stadiumMap.get('santiago-bernabeu')!._id,
      broadcastChannels: [{ name: 'beIN Sports 1 HD', region: 'MENA' }],
      referees: { main: refMap.get('szymon-marciniak')!._id },
      commentatorIds: [commMap.get('issam-chawali')!._id],
      manOfTheMatch: {
        playerId: yamal._id,
        playerNameAr: yamal.fullNameAr,
        playerNameEn: yamal.fullNameEn,
        photoUrl: yamal.photoUrl,
        teamId: barcelona._id,
        rating: 9.2,
        goals: 1,
        assists: 1,
        keyPasses: 5,
        dribbles: '6/7',
      },
      lineups: rmaBarLineups,
      events: [
        { minute: 30, type: 'DISALLOWED_GOAL', teamSide: 'home', playerId: mbappe._id, playerNameAr: 'كيليان مبابي', playerNameEn: 'Kylian Mbappé', detailAr: 'هدف ملغي بداعي التسلل بعد مصيدة برشلونة', detailEn: 'Disallowed for offside via Barcelona high line' },
        { minute: 54, type: 'GOAL', teamSide: 'away', playerNameAr: 'روبرت ليفاندوفسكي', playerNameEn: 'Robert Lewandowski', detailAr: 'الهدف الأول لبرشلونة', detailEn: 'Clinical opener' },
        { minute: 56, type: 'GOAL', teamSide: 'away', playerNameAr: 'روبرت ليفاندوفسكي', playerNameEn: 'Robert Lewandowski', detailAr: 'ثنائية سريعة خلال دقيقتين', detailEn: 'Quickfire brace' },
        { minute: 77, type: 'GOAL', teamSide: 'away', playerId: yamal._id, playerNameAr: 'لامين يامال', playerNameEn: 'Lamine Yamal', detailAr: 'أصغر هداف في تاريخ الكلاسيكو', detailEn: 'Youngest scorer in El Clásico history' },
        { minute: 84, type: 'GOAL', teamSide: 'away', playerNameAr: 'رافينيا', playerNameEn: 'Raphinha', detailAr: 'الهدف الرابع بمهارة عالية', detailEn: 'Dinked fourth goal' },
      ],
      teamStats: [
        { key: 'possession', labelAr: 'الاستحواذ', labelEn: 'Possession', home: 42, away: 58, unit: '%' },
        { key: 'shots', labelAr: 'التسديدات', labelEn: 'Shots', home: 9, away: 15 },
        { key: 'offsides', labelAr: 'التسلل', labelEn: 'Offsides', home: 12, away: 1 },
      ],
      playerMatchStats: buildPlayerMatchStatsFromLineups(realMadrid._id, barcelona._id, rmaBarLineups),
      shotMap: [],
      momentum: generateMomentum(90, -14),
      highlights: [],
      aiPrediction: { homeWin: 45, draw: 25, awayWin: 30, suggestedScore: '2 - 2', factorsAr: [], factorsEn: [] },
      crowdVotes: { home: 2900, draw: 500, away: 2700 },
      absences: [],
      varEvents: [
        {
          minute: 30,
          incidentType: 'GOAL_CHECK',
          status: 'DISALLOWED',
          decisionAr: 'إلغاء هدف كيليان مبابي بداعي التسلل',
          decisionEn: 'Mbappé Goal Disallowed by VAR Offside',
          reasonAr: 'تسلل شبه آلي على مبابي بفارق 18 سم.',
          reasonEn: 'Semi-automated offside caught Mbappé 18cm ahead of the last defender.',
          teamSide: 'home',
          playerNameAr: 'كيليان مبابي',
          playerNameEn: 'Kylian Mbappé',
        },
      ],
    },
  ];

  const insertedMatches = await Match.insertMany(matchesToInsert);
  const matchBySlug = new Map(insertedMatches.map((m) => [m.slug, m]));

  // 7. Populate Player Top 5 Matches & MOTM Matches per season linked to real match documents!
  const featuredArsChe = matchBySlug.get('arsenal-vs-chelsea-live')!;
  const mciLiv = matchBySlug.get('man-city-vs-liverpool-ht')!;
  const h2h50 = matchBySlug.get('h2h-arsenal-5-0-chelsea-2024')!;
  const h2h11 = matchBySlug.get('h2h-chelsea-1-1-arsenal-2024')!;
  const clasicoH2h = matchBySlug.get('h2h-real-madrid-0-4-barcelona-2024')!;
  const bayInt = matchBySlug.get('bayern-vs-inter-ucl-live')!;
  const ahlZam = matchBySlug.get('al-ahly-vs-zamalek-cairo-derby')!;
  const hilNas = matchBySlug.get('al-hilal-vs-al-nassr-riyadh-derby')!;

  const opponentSamples = [
    { matchId: featuredArsChe._id, ar: 'تشيلسي', en: 'Chelsea', logo: chelsea.logoUrl, score: '2 - 1' },
    { matchId: mciLiv._id, ar: 'مانشستر سيتي', en: 'Man City', logo: manCity.logoUrl, score: '1 - 1' },
    { matchId: h2h50._id, ar: 'تشيلسي', en: 'Chelsea', logo: chelsea.logoUrl, score: '5 - 0' },
    { matchId: clasicoH2h._id, ar: 'ريال مدريد', en: 'Real Madrid', logo: realMadrid.logoUrl, score: '0 - 4' },
    { matchId: bayInt._id, ar: 'إنتر ميلان', en: 'Inter Milan', logo: inter.logoUrl, score: '2 - 1' },
    { matchId: ahlZam._id, ar: 'الزمالك', en: 'Zamalek SC', logo: zamalek.logoUrl, score: '2 - 0' },
    { matchId: hilNas._id, ar: 'النصر السعودي', en: 'Al Nassr', logo: alNassr.logoUrl, score: '3 - 2' },
    { matchId: h2h11._id, ar: 'أرسنال', en: 'Arsenal', logo: arsenal.logoUrl, score: '1 - 1' },
  ];

  await Promise.all(
    players.map((player) => {
      const playerTeam = teams.find((t) => t._id.equals(player.currentTeamId!));
      const validOpps = opponentSamples.filter((o) => !playerTeam || o.en !== playerTeam.nameEn);
      for (const st of player.seasonStats) {
        const baseRating = Math.min(9.6, st.ratingAvg + 1.1);
        const top5 = [0, 1, 2, 3, 4].map((idx) => {
          const opp = validOpps[(idx + player.shirtNumber) % validOpps.length];
          return {
            matchId: opp.matchId,
            opponentNameAr: opp.ar,
            opponentNameEn: opp.en,
            opponentLogoUrl: opp.logo,
            scoreline: opp.score,
            rating: Number(Math.max(7.2, baseRating - idx * 0.25).toFixed(1)),
            goals: player.position === 'GK' ? 0 : idx < 3 ? Math.max(1, 2 - Math.floor(idx / 2)) : 0,
            assists: player.position === 'GK' ? 0 : idx % 2 === 0 ? 1 : 0,
            date: new Date(Date.now() - (idx + 1) * 14 * 86400000),
          };
        });
        st.top5Matches = top5;
        st.motmMatches = top5.slice(0, Math.min(st.motmCount, 5));
        st.motmMatchIds = st.motmMatches.map((m: any) => m.matchId!).filter(Boolean);
      }
      return player.save();
    })
  );

  // 8. Seed Standings for all leagues
  const buildStandingTable = (teamSlugs: string[], basePts = 52) =>
    teamSlugs.map((slug, i) => {
      const t = teamMap.get(slug)!;
      const played = 21;
      const won = Math.max(4, Math.floor((basePts - i * 4) / 3));
      const drawn = (i % 4) + 2;
      const lost = Math.max(0, played - won - drawn);
      const pts = won * 3 + drawn;
      const gf = won * 2 + 12 - i;
      const ga = lost * 2 + 9 + i;
      const forms: ('W' | 'D' | 'L')[][] = [
        ['W', 'W', 'W', 'D', 'W'],
        ['W', 'D', 'W', 'W', 'W'],
        ['W', 'W', 'L', 'W', 'D'],
        ['D', 'W', 'W', 'L', 'W'],
        ['L', 'W', 'D', 'W', 'L'],
        ['L', 'D', 'L', 'W', 'L'],
      ];
      return {
        rank: i + 1,
        teamId: t._id,
        teamNameAr: t.nameAr,
        teamNameEn: t.nameEn,
        logoUrl: t.logoUrl,
        played,
        won,
        drawn,
        lost,
        goalsFor: gf,
        goalsAgainst: ga,
        goalDifference: gf - ga,
        points: pts,
        form: forms[i % forms.length],
        zone: i < 4 ? ('UCL' as const) : i === 4 ? ('UEL' as const) : ('NONE' as const),
      };
    });

  await Standing.insertMany([
    { leagueId: epl._id, season: '2025/26', table: buildStandingTable(['arsenal', 'liverpool', 'man-city', 'chelsea', 'aston-villa', 'tottenham'], 54) },
    { leagueId: laLiga._id, season: '2025/26', table: buildStandingTable(['real-madrid', 'barcelona'], 51) },
    { leagueId: ucl._id, season: '2025/26', table: buildStandingTable(['liverpool', 'arsenal', 'barcelona', 'inter-milan', 'bayern-munich', 'real-madrid', 'psg', 'dortmund'], 21) },
    { leagueId: egyptLg._id, season: '2025/26', table: buildStandingTable(['al-ahly', 'zamalek'], 44) },
    { leagueId: saudiLg._id, season: '2025/26', table: buildStandingTable(['al-hilal', 'al-nassr'], 49) },
    { leagueId: leagueMap.get('bundesliga')!._id, season: '2025/26', table: buildStandingTable(['bayern-munich', 'dortmund'], 47) },
    { leagueId: leagueMap.get('serie-a')!._id, season: '2025/26', table: buildStandingTable(['inter-milan'], 48) },
    { leagueId: leagueMap.get('ligue-1')!._id, season: '2025/26', table: buildStandingTable(['psg'], 50) },
  ]);

  // 9. Seed Live Draw & Knockout Bracket (UEFA Champions League Round of 16!)
  const teamMini = (t: any) => ({ teamId: t._id, nameAr: t.nameAr, nameEn: t.nameEn, logoUrl: t.logoUrl });
  await DrawBracket.create({
    tournamentId: ucl._id,
    slug: 'ucl-2025-26-r16',
    tournamentNameAr: ucl.nameAr,
    tournamentNameEn: ucl.nameEn,
    tournamentLogoUrl: ucl.logoUrl,
    season: '2025/26',
    stageAr: 'قرعة دور الـ 16 — البث المباشر',
    stageEn: 'Round of 16 — Live Draw',
    status: 'LIVE',
    feed: [
      { order: 1, tieId: 'R16-1', messageAr: 'قرعة نارية! أرسنال يواجه باريس سان جيرمان في دور الـ 16', messageEn: 'Blockbuster tie! Arsenal drawn against Paris Saint-Germain in R16', revealedAt: new Date(Date.now() - 240000) },
      { order: 2, tieId: 'R16-2', messageAr: 'ريال مدريد يصطدم ببوروسيا دورتموند في إعادة لنهائي ويمبلي', messageEn: 'Real Madrid face Borussia Dortmund in a Wembley final rematch', revealedAt: new Date(Date.now() - 180000) },
      { order: 3, tieId: 'R16-3', messageAr: 'ليفربول في مواجهة مثيرة ضد إنتر ميلان', messageEn: 'Liverpool drawn against Inter Milan in heavyweight clash', revealedAt: new Date(Date.now() - 120000) },
      { order: 4, tieId: 'R16-4', messageAr: 'قمة كبرى: برشلونة ضد بايرن ميونخ!', messageEn: 'Giant clash: Barcelona drawn against Bayern Munich!', revealedAt: new Date(Date.now() - 60000) },
      { order: 5, tieId: 'R16-5', messageAr: 'مانشستر سيتي يلتقي تشيلسي في قمة إنجليزية خالصة', messageEn: 'All-English showdown: Man City drawn vs Chelsea', revealedAt: new Date(Date.now() - 20000) },
    ],
    rounds: [
      {
        roundKey: 'R16',
        titleAr: 'دور الـ 16',
        titleEn: 'Round of 16',
        ties: [
          { tieId: 'R16-1', revealed: true, homeTeam: teamMini(arsenal), awayTeam: teamMini(psg), nextTieId: 'QF-1', leg1Date: 'Mar 4', leg2Date: 'Mar 12' },
          { tieId: 'R16-2', revealed: true, homeTeam: teamMini(realMadrid), awayTeam: teamMini(dortmund), nextTieId: 'QF-1', leg1Date: 'Mar 4', leg2Date: 'Mar 12' },
          { tieId: 'R16-3', revealed: true, homeTeam: teamMini(liverpool), awayTeam: teamMini(inter), nextTieId: 'QF-2', leg1Date: 'Mar 5', leg2Date: 'Mar 11' },
          { tieId: 'R16-4', revealed: true, homeTeam: teamMini(barcelona), awayTeam: teamMini(bayern), nextTieId: 'QF-2', leg1Date: 'Mar 5', leg2Date: 'Mar 11' },
          { tieId: 'R16-5', revealed: true, homeTeam: teamMini(manCity), awayTeam: teamMini(chelsea), nextTieId: 'QF-3', leg1Date: 'Mar 4', leg2Date: 'Mar 12' },
          { tieId: 'R16-6', revealed: false, homeTeam: teamMini(astonVilla), awayTeam: teamMini(tottenham), nextTieId: 'QF-3', leg1Date: 'Mar 5', leg2Date: 'Mar 11' },
          { tieId: 'R16-7', revealed: false, homeTeam: teamMini(alHilal), awayTeam: teamMini(alAhly), nextTieId: 'QF-4', leg1Date: 'Mar 5', leg2Date: 'Mar 11' },
          { tieId: 'R16-8', revealed: false, homeTeam: teamMini(alNassr), awayTeam: teamMini(zamalek), nextTieId: 'QF-4', leg1Date: 'Mar 4', leg2Date: 'Mar 12' },
        ],
      },
      {
        roundKey: 'QF',
        titleAr: 'ربع النهائي',
        titleEn: 'Quarter-Finals',
        ties: [
          { tieId: 'QF-1', revealed: false, homeTeam: { nameAr: 'الفائز من R16-1', nameEn: 'Winner R16-1', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من R16-2', nameEn: 'Winner R16-2', logoUrl: '' }, nextTieId: 'SF-1' },
          { tieId: 'QF-2', revealed: false, homeTeam: { nameAr: 'الفائز من R16-3', nameEn: 'Winner R16-3', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من R16-4', nameEn: 'Winner R16-4', logoUrl: '' }, nextTieId: 'SF-1' },
          { tieId: 'QF-3', revealed: false, homeTeam: { nameAr: 'الفائز من R16-5', nameEn: 'Winner R16-5', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من R16-6', nameEn: 'Winner R16-6', logoUrl: '' }, nextTieId: 'SF-2' },
          { tieId: 'QF-4', revealed: false, homeTeam: { nameAr: 'الفائز من R16-7', nameEn: 'Winner R16-7', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من R16-8', nameEn: 'Winner R16-8', logoUrl: '' }, nextTieId: 'SF-2' },
        ],
      },
      {
        roundKey: 'SF',
        titleAr: 'نصف النهائي',
        titleEn: 'Semi-Finals',
        ties: [
          { tieId: 'SF-1', revealed: false, homeTeam: { nameAr: 'الفائز من QF-1', nameEn: 'Winner QF-1', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من QF-2', nameEn: 'Winner QF-2', logoUrl: '' }, nextTieId: 'FINAL-1' },
          { tieId: 'SF-2', revealed: false, homeTeam: { nameAr: 'الفائز من QF-3', nameEn: 'Winner QF-3', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من QF-4', nameEn: 'Winner QF-4', logoUrl: '' }, nextTieId: 'FINAL-1' },
        ],
      },
      {
        roundKey: 'FINAL',
        titleAr: 'النهائي',
        titleEn: 'Final',
        ties: [
          { tieId: 'FINAL-1', revealed: false, homeTeam: { nameAr: 'الفائز من SF-1', nameEn: 'Winner SF-1', logoUrl: '' }, awayTeam: { nameAr: 'الفائز من SF-2', nameEn: 'Winner SF-2', logoUrl: '' } },
        ],
      },
    ],
  });

  // 10. Seed Arabic & Global News
  await News.insertMany([
    {
      titleAr: 'بوكايو ساكا يقود أرسنال لتفوق مثير أمام تشيلسي وسط جدل تحكيمي وتدخلات الـ VAR',
      titleEn: 'Bukayo Saka Inspires Arsenal Lead Over Chelsea Amid Dramatic Triple VAR Interventions',
      summaryAr: 'سجل ساكا وصنع هدف أوديغارد ليحصد أعلى تقييم (8.9) في ديربي لندن المشتعل على ملعب الإمارات.',
      summaryEn: 'Saka scored a curling opener and assisted Ødegaard to lead the ratings (8.9) in an electric Emirates derby.',
      bodyAr: 'في واحدة من أكثر مباريات الموسم إثارة، خطف بوكايو ساكا الأنظار بتقييم استثنائي 8.9 بعد تسجيله الهدف الأول وصناعة الثاني لمارتن أوديغارد، بينما تدخلت تقنية الفيديو VAR في ثلاث لقطات حاسمة.',
      bodyEn: 'Bukayo Saka delivered a masterclass at the Emirates Stadium, combining razor-sharp wing play with clinical end product while VAR shaped key turning points across both halves.',
      imageUrl: 'https://media.api-sports.io/football/venues/494.png',
      sourceName: 'MyKickOff Desk',
      sourceUrl: 'https://mykickoff.com/news/1',
      region: 'GLOBAL',
      lang: 'both',
      category: 'MATCH',
      relatedTeamIds: [arsenal._id, chelsea._id],
      relatedLeagueIds: [epl._id],
      publishedAt: new Date(Date.now() - 1800000),
    },
    {
      titleAr: 'قمة القاهرة 131: إمام عاشور ووسام أبو علي يشعلان ستاد القاهرة بتقدم الأهلي على الزمالك',
      titleEn: 'Cairo Derby 131: Emam Ashour & Abou Ali Fire Al Ahly Ahead Against Zamalek',
      summaryAr: 'سيطرة حمراء في قمة الدوري المصري الممتاز وسط حضور جماهيري كامل في ستاد القاهرة الدولي.',
      summaryEn: 'Al Ahly take command in front of a packed Cairo International Stadium with stunning strikes.',
      bodyAr: 'افتتح إمام عاشور التسجيل بتسديدة صاروخية من خارج منطقة الجزاء قبل أن يرسل عرضية متقنة لوسام أبو علي ليضاعف النتيجة للنادي الأهلي.',
      bodyEn: 'Emam Ashour lit up the Cairo Derby with a thunderous strike from distance before setting up Wessam Abou Ali for a clinical second.',
      imageUrl: 'https://media.api-sports.io/football/venues/486.png',
      sourceName: 'FilGoal / MyKickOff Arabic',
      sourceUrl: 'https://mykickoff.com/news/2',
      region: 'ARABIC',
      lang: 'both',
      category: 'MATCH',
      relatedTeamIds: [alAhly._id, zamalek._id],
      relatedLeagueIds: [egyptLg._id],
      publishedAt: new Date(Date.now() - 3200000),
    },
    {
      titleAr: 'كلاسيكو الأرض الليلة: هل ينجح مبابي في فك شفرة مصيدة التسلل الخاصة بهانزي فليك؟',
      titleEn: 'El Clásico Preview: Can Mbappé & Real Madrid Unlock Hansi Flick’s High Line?',
      summaryAr: 'تحليل تكتيكي شامل لموقعة البرنابيو المرتقبة مع توقعات الذكاء الاصطناعي وأبرز الغيابات.',
      summaryEn: 'Full tactical preview of tonight’s Santiago Bernabéu showdown with AI probabilities and team news.',
      bodyAr: 'يدخل ريال مدريد الكلاسيكو برغبة الثأر من رباعية الذهاب، معتمداً على انطلاقات كيليان مبابي وجود بيلينغهام في مواجهة موهبة لامين يامال الصاعدة.',
      bodyEn: 'Real Madrid look to avenge their earlier defeat as Mbappé and Bellingham square off against Lamine Yamal and Barcelona’s fearless high defensive line.',
      imageUrl: 'https://media.api-sports.io/football/venues/1456.png',
      sourceName: 'Marca / MyKickOff Global',
      sourceUrl: 'https://mykickoff.com/news/3',
      region: 'GLOBAL',
      lang: 'both',
      category: 'ANALYSIS',
      relatedTeamIds: [realMadrid._id, barcelona._id],
      relatedLeagueIds: [laLiga._id],
      publishedAt: new Date(Date.now() - 5400000),
    },
    {
      titleAr: 'عمر مرموش ومحمد صلاح يخطفان الأنظار في قمة الاتحاد بين مانشستر سيتي وليفربول',
      titleEn: 'Egyptian Stars Shine: Marmoush Assist & Salah Screamer Light Up Man City vs Liverpool',
      summaryAr: 'تألق مصري استثنائي في الدوري الإنجليزي؛ مرموش يصنع لهالاند وصلاح يرد بهدف عالمي.',
      summaryEn: 'A showcase of Egyptian brilliance as Omar Marmoush sets up Haaland before Mohamed Salah responds with a trademark curler.',
      bodyAr: 'في ليلة عربية خالصة بالبريميرليغ، صنع النجم المصري عمر مرموش هدف التقدم لإيرلينغ هالاند قبل أن يعادل الملك المصري محمد صلاح النتيجة بتسديدة مذهلة أكدتها تقنية VAR.',
      bodyEn: 'Egyptian football took center stage at the Etihad as Marmoush teed up Haaland before Mohamed Salah bent an unstoppable equalizer past Ederson.',
      imageUrl: 'https://media.api-sports.io/football/venues/555.png',
      sourceName: 'beIN Sports Arabic',
      sourceUrl: 'https://mykickoff.com/news/4',
      region: 'ARABIC',
      lang: 'both',
      category: 'MATCH',
      relatedTeamIds: [manCity._id, liverpool._id],
      relatedLeagueIds: [epl._id],
      publishedAt: new Date(Date.now() - 4000000),
    },
    {
      titleAr: 'ديربي الرياض الملحمي: سالم الدوسري يقود الهلال لفوز قاتل 3-2 رغم ثنائية رونالدو',
      titleEn: 'Riyadh Derby Thriller: Salem Al-Dawsari Inspires Al Hilal 3-2 Comeback Despite Ronaldo Brace',
      summaryAr: 'المملكة أرينا يشهد ملحمة كروية حسمها ميتروفيتش في الدقيقة 88 بتمريرة الدوسري.',
      summaryEn: 'Kingdom Arena witnessed a five-goal classic settled in the 88th minute after Cristiano Ronaldo struck twice.',
      bodyAr: 'رغم تسجيل كريستيانو رونالدو لهدفين رائعين، تألق سالم الدوسري وسجل هدفاً وصنع هدفين ليحصد جائزة رجل المباراة بتقييم 8.8 ويقود الهلال لصدارة دوري روشن.',
      bodyEn: 'Cristiano Ronaldo bagged a sensational brace, but Salem Al-Dawsari stole the show with a goal, two assists, and an 8.8 MOTM display for Al Hilal.',
      imageUrl: 'https://media.api-sports.io/football/venues/19248.png',
      sourceName: 'Arriyadiyah / SSC',
      sourceUrl: 'https://mykickoff.com/news/5',
      region: 'ARABIC',
      lang: 'both',
      category: 'MATCH',
      relatedTeamIds: [alHilal._id, alNassr._id],
      relatedLeagueIds: [saudiLg._id],
      publishedAt: new Date(Date.now() - 8600000),
    },
    {
      titleAr: 'مباشر: قرعة دور الـ 16 من دوري أبطال أوروبا تسفر عن قمم نارية ومسار مشتعل للنهائي',
      titleEn: 'LIVE: UEFA Champions League Round of 16 Draw Delivers Giant Knockouts',
      summaryAr: 'برشلونة ضد بايرن ميونخ، أرسنال ضد باريس، وريال مدريد ضد دورتموند في طريق مفتوح نحو النهائي.',
      summaryEn: 'Barcelona vs Bayern, Arsenal vs PSG, and Real Madrid vs Dortmund headline a mouthwatering bracket.',
      bodyAr: 'يمكنك متابعة سحب المواجهات المتبقية لحظة بلحظة عبر قسم القرعات الحية في MyKickOff ومشاهدة شجرة البطولة كاملة حتى النهائي.',
      bodyEn: 'Follow every ball drawn live in the MyKickOff Live Draws tracker with full interactive bracket progression all the way to the final.',
      imageUrl: 'https://media.api-sports.io/football/venues/700.png',
      sourceName: 'UEFA / MyKickOff',
      sourceUrl: 'https://mykickoff.com/news/6',
      region: 'GLOBAL',
      lang: 'both',
      category: 'UCL',
      relatedTeamIds: [arsenal._id, psg._id, barcelona._id, bayern._id],
      relatedLeagueIds: [ucl._id],
      publishedAt: new Date(Date.now() - 10800000),
    },
  ]);

  // 11. Seed Single User Account (user: andrew, pass: 123) & Private Prediction League
  const andrewPass = await bcrypt.hash('123', 10);
  const andrewUser = await User.create({
    username: 'andrew',
    name: 'andrew',
    email: 'andrew@mykickoff.com',
    passwordHash: andrewPass,
    role: 'admin',
    predictionPoints: 0,
    preferences: {
      lang: 'ar',
      theme: 'dark',
      spoilerFree: false,
      onboardingCompleted: true,
      leagueOrder: [],
      matchOrder: {},
      favoriteTeams: [arsenal._id, liverpool._id, realMadrid._id, alAhly._id],
      favoriteLeagues: [epl._id, ucl._id, laLiga._id, egyptLg._id],
      notifications: { goals: true, kickoff: true, lineups: true, var: true, fullTime: true, teamOverrides: {} },
    },
  });

  await PrivateLeague.create({
    name: 'MyKickOff Champions Club',
    description: 'دوري توقعات الأصدقاء الرسمي لموسم 2026/27 — 3 نقاط للنتيجة الصحيحة، نقطة للفائز الصحيح، و0 للخطأ!',
    inviteCode: 'MK2026',
    ownerId: andrewUser._id,
    memberIds: [andrewUser._id],
  });

  console.log(
    `[Seed] Done! Seeded ${leagues.length} leagues, ${teams.length} clubs, ${players.length} players, ${insertedMatches.length} matches, ${coaches.length} coaches, ${stadiums.length} stadiums, ${referees.length} referees, ${commentators.length} commentators.`
  );
}

if (require.main === module) {
  runSeed()
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Error:', err);
      process.exit(1);
    });
}
