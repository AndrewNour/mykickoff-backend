import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Player } from '../../models/Player';
import { espnLiveService } from '../../providers/espnLive.service';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { EGY_2026_CLUBS, clubLogo } from '../../providers/egyptianLeague.fallback';
import { translateClubName } from '../../providers/worldLeagues.catalog';
import { fetch365PlayerFullProfile } from '../../providers/scores365.service';

const router = Router();

function attachStablePhoto(player: any) {
  if (!player) return player;
  if (typeof player.photoUrl === 'string' && player.photoUrl.includes('s365Id=')) {
    return player;
  }
  const club = player.currentTeamId?.nameEn || '';
  return {
    ...player,
    photoUrl: `/api/media/player-photo?name=${encodeURIComponent(player.fullNameEn || player.fullNameAr || 'Player')}${
      club ? `&club=${encodeURIComponent(club)}` : ''
    }`,
  };
}

async function enrichWithTransfermarkt(basePlayer: any, options: { light?: boolean } = {}) {
  const name = basePlayer.fullNameEn || basePlayer.fullNameAr;
  if (!name) return basePlayer;
  try {
    const timeoutMs = options.light ? 3000 : 4200;
    const clubHint = basePlayer.currentTeamId?.nameEn || '';
    const skipProfile = Boolean(options.light && (basePlayer.marketValue?.amountEur || 0) > 0);
    const tm = await Promise.race([
      transfermarktAdapter.getPlayerEnrichmentByName(name, { ...options, skipProfile, clubHint }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
    if (!tm) return basePlayer;

    const merged = { ...basePlayer };
    if (tm.heightCm && tm.heightCm >= 150 && tm.heightCm <= 215) merged.heightCm = tm.heightCm;
    if (tm.preferredFoot) merged.preferredFoot = tm.preferredFoot;
    if (tm.birthDate) merged.birthDate = tm.birthDate;
    if (tm.shirtNumber && !merged.shirtNumber) merged.shirtNumber = tm.shirtNumber;

    if (tm.nationalities?.length && (!merged.nationalities?.length || merged.nationalities.length < tm.nationalities.length)) {
      merged.nationalities = tm.nationalities;
    }
    if (tm.marketValueEur > 0) {
      merged.marketValue = {
        amountEur: tm.marketValueEur,
        updatedAt: new Date().toISOString(),
        history: tm.marketValueHistory?.length ? tm.marketValueHistory : merged.marketValue?.history || [],
      };
    }
    if (tm.transfers?.length) merged.transfers = tm.transfers;
    if (tm.injuries?.length) merged.injuries = tm.injuries;
    if (tm.trophies?.length) merged.trophies = tm.trophies;
    if (tm.teamTrophies?.length) merged.teamTrophies = tm.teamTrophies;
    if (tm.individualAwards?.length) merged.individualAwards = tm.individualAwards;

    // Merge ALL Transfermarkt career seasons with basePlayer seasons (always preserving 2026/27 + DB Top5/MOTM metadata)
    if (tm.seasonStats?.length) {
      const dbBySeason = new Map<string, any>((basePlayer.seasonStats || []).map((s: any) => [s.season, s]));
      const seenSeasons = new Set<string>();
      const mergedSeasons = tm.seasonStats.map((tmSeason: any) => {
        seenSeasons.add(tmSeason.season);
        const dbMatch = dbBySeason.get(tmSeason.season);
        return {
          ...tmSeason,
          top5Matches: dbMatch?.top5Matches || tmSeason.top5Matches || [],
          motmMatches: dbMatch?.motmMatches || tmSeason.motmMatches || [],
          penaltiesSaved: dbMatch?.penaltiesSaved || tmSeason.penaltiesSaved || 0,
          penaltiesMissed: dbMatch?.penaltiesMissed ?? tmSeason.penaltiesMissed ?? 0,
        };
      });
      // Keep any newer basePlayer seasons (e.g. current 2026/27) not yet returned by Transfermarkt
      for (const baseSeason of basePlayer.seasonStats || []) {
        if (baseSeason?.season && !seenSeasons.has(baseSeason.season)) {
          mergedSeasons.push(baseSeason);
        }
      }
      merged.seasonStats = mergedSeasons.sort((a: any, b: any) =>
        String(b.season || '').localeCompare(String(a.season || ''))
      );
    }
    return merged;
  } catch {
    return basePlayer;
  }
}

router.get('/', async (req: Request, res: Response) => {
  const { teamId, position } = req.query;
  const filter: any = {};
  if (teamId && mongoose.isValidObjectId(String(teamId))) filter.currentTeamId = teamId;
  if (position && ['GK', 'DF', 'MF', 'FW'].includes(String(position))) filter.position = position;

  const players = await Player.find(filter)
    .populate('currentTeamId', 'nameAr nameEn logoUrl shortName')
    .select('slug fullNameAr fullNameEn photoUrl position shirtNumber currentTeamId nationalities marketValue seasonStats')
    .sort({ 'marketValue.amountEur': -1 })
    .lean();

  res.json({ players: players.map(attachStablePhoto) });
});

// GET /api/players/compare?p1=&p2=&season1=&season2=
router.get('/compare', async (req: Request, res: Response) => {
  try {
    const { p1, p2, season, season1, season2 } = req.query;
    if (!p1 || !p2) {
      res.status(400).json({ error: 'Both p1 and p2 player IDs are required' });
      return;
    }

    const loadFullPlayer = async (val: string) => {
      let base: any = null;
      if (val.startsWith('s365-p-')) {
        base = await fetch365PlayerFullProfile(val.replace(/^s365-p-/, ''));
      } else if (val.startsWith('espn-p-')) {
        base = await espnLiveService.fetchPlayerProfile(val.replace(/^espn-p-/, ''));
      } else if (val.startsWith('tm-p-')) {
        const tmId = val.replace(/^tm-p-/, '');
        const tm = await transfermarktAdapter.getPlayerEnrichmentById(tmId, { light: true });
        if (tm) {
          const pName = tm.playerName || `Player ${tmId}`;
          const curClub = tm.currentClub;
          return {
            _id: val,
            slug: val,
            fullNameAr: pName,
            fullNameEn: pName,
            photoUrl: `/api/media/player-photo?name=${encodeURIComponent(pName)}${curClub?.nameEn ? `&club=${encodeURIComponent(curClub.nameEn)}` : ''}`,
            position: 'FW',
            shirtNumber: tm.shirtNumber || 10,
            birthDate: tm.birthDate || '1990-01-01',
            heightCm: tm.heightCm || 178,
            preferredFoot: tm.preferredFoot || 'Right',
            currentTeamId: curClub
              ? { _id: curClub.id, nameAr: translateClubName(curClub.nameEn), nameEn: curClub.nameEn, logoUrl: curClub.logoUrl }
              : undefined,
            nationalities: tm.nationalities || [],
            marketValue: { amountEur: tm.marketValueEur || 0, history: tm.marketValueHistory || [] },
            seasonStats: tm.seasonStats || [],
            trophies: tm.trophies || [],
            teamTrophies: tm.teamTrophies || [],
            individualAwards: tm.individualAwards || [],
            transfers: tm.transfers || [],
            injuries: tm.injuries || [],
          };
        }
      } else {
        const q = mongoose.isValidObjectId(val) ? { _id: val } : { slug: val };
        base = await Player.findOne(q).populate('currentTeamId', 'nameAr nameEn logoUrl shortName').lean();
      }
      if (!base) return null;
      const enriched = await enrichWithTransfermarkt(attachStablePhoto(base), { light: true });
      return enriched;
    };

    const [player1, player2] = await Promise.all([loadFullPlayer(String(p1)), loadFullPlayer(String(p2))]);
    if (!player1 || !player2) {
      res.status(404).json({ error: 'One or both players not found' });
      return;
    }

    const s1Target = String(season1 || season || player1.seasonStats?.[0]?.season || '2026/27');
    const s2Target = String(season2 || season || player2.seasonStats?.[0]?.season || '2026/27');

    const pickSeason = (pl: any, target: string) =>
      pl.seasonStats?.find((st: any) => st.season === target) || pl.seasonStats?.[0] || null;

    res.json({
      comparison: {
        player1: {
          ...player1,
          availableSeasons: (player1.seasonStats || []).map((s: any) => s.season),
          selectedSeasonStats: pickSeason(player1, s1Target),
        },
        player2: {
          ...player2,
          availableSeasons: (player2.seasonStats || []).map((s: any) => s.season),
          selectedSeasonStats: pickSeason(player2, s2Target),
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/players/:id?season=2026/27&competition=ALL
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { season, competition } = req.query;

    let basePlayer: any = null;
    if (id.startsWith('s365-p-')) {
      basePlayer = await fetch365PlayerFullProfile(id.replace(/^s365-p-/, ''));
    } else if (id.startsWith('espn-p-')) {
      const livePlayer = await espnLiveService.fetchPlayerProfile(id.replace(/^espn-p-/, ''));
      if (livePlayer) {
        const dbRich = await Player.findOne({
          fullNameEn: new RegExp(`^${livePlayer.fullNameEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        })
          .populate('currentTeamId', 'slug nameAr nameEn logoUrl shortName primaryColor')
          .lean();
        basePlayer = dbRich || livePlayer;
      }
    } else if (id.startsWith('egy-p-')) {
      const rawBody = id.replace(/^egy-p-/, '');
      const [encodedName, clubKey] = rawBody.split('--');
      const pName = decodeURIComponent(encodedName || '').replace(/-/g, ' ').trim();
      const clubMeta = EGY_2026_CLUBS.find((c) => c.id === clubKey);
      basePlayer = {
        _id: id,
        slug: id,
        fullNameAr: pName,
        fullNameEn: pName,
        photoUrl: `/api/media/player-photo?name=${encodeURIComponent(pName)}${clubMeta ? `&club=${encodeURIComponent(clubMeta.nameEn)}` : ''}`,
        birthDate: '1996-01-01',
        heightCm: 179,
        preferredFoot: 'Right',
        position: 'FW',
        shirtNumber: 9,
        currentTeamId: clubMeta
          ? { _id: `egy-t-${clubMeta.id}`, nameAr: clubMeta.nameAr, nameEn: clubMeta.nameEn, logoUrl: clubLogo(clubMeta) }
          : undefined,
        nationalities: [{ countryCode: 'eg', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '', isPrimary: true }],
        marketValue: { amountEur: 0, updatedAt: new Date().toISOString(), history: [] },
        seasonStats: [],
        trophies: [],
        transfers: [],
        injuries: [],
      };
    } else if (id.startsWith('tm-p-')) {
      const tmId = id.replace(/^tm-p-/, '');
      const tm = await transfermarktAdapter.getPlayerEnrichmentById(tmId);
      if (tm) {
        const pName = (tm as any).playerName || `Player ${tmId}`;
        const curClub = (tm as any).currentClub;
        basePlayer = {
          _id: id,
          slug: id,
          fullNameAr: pName,
          fullNameEn: pName,
          photoUrl: `/api/media/player-photo?name=${encodeURIComponent(pName)}${curClub?.nameEn ? `&club=${encodeURIComponent(curClub.nameEn)}` : ''}`,
          birthDate: tm.birthDate || '1990-01-01',
          heightCm: tm.heightCm || 178,
          preferredFoot: tm.preferredFoot || 'Right',
          position: 'FW',
          shirtNumber: tm.shirtNumber || 10,
          currentTeamId: curClub
            ? { _id: curClub.id, nameAr: translateClubName(curClub.nameEn), nameEn: curClub.nameEn, logoUrl: curClub.logoUrl }
            : undefined,
          nationalities: tm.nationalities || [],
          marketValue: { amountEur: tm.marketValueEur || 0, updatedAt: new Date().toISOString(), history: tm.marketValueHistory || [] },
          seasonStats: tm.seasonStats || [],
          trophies: tm.trophies || [],
          teamTrophies: tm.teamTrophies || [],
          individualAwards: tm.individualAwards || [],
          transfers: tm.transfers || [],
          injuries: tm.injuries || [],
        };
      }
    } else {
      const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
      basePlayer = await Player.findOne(query)
        .populate('currentTeamId', 'slug nameAr nameEn logoUrl shortName primaryColor')
        .lean();
    }

    if (!basePlayer) {
      res.status(404).json({ error: 'Player not found' });
      return;
    }

    // Skip duplicate TM call if already built directly from tm-p-*
    const player = id.startsWith('tm-p-') ? attachStablePhoto(basePlayer) : await enrichWithTransfermarkt(attachStablePhoto(basePlayer));
    const availableSeasons = (player.seasonStats || []).map((s: any) => s.season);
    const requestedSeason = typeof season === 'string' && season ? season : availableSeasons[0];
    const seasonObj =
      (player.seasonStats || []).find((s: any) => s.season === requestedSeason) ||
      player.seasonStats?.[0] ||
      null;

    // Available competitions for this season (ALL + individual tournaments!)
    const seasonCompetitions = (seasonObj?.competitions || []).map((c: any) => ({
      id: c.competitionId,
      nameAr: c.competitionNameAr,
      nameEn: c.competitionNameEn,
    }));

    let selectedSeasonStats = seasonObj;
    const compFilter = typeof competition === 'string' && competition && competition !== 'ALL' ? competition : null;
    if (compFilter && seasonObj?.competitions?.length) {
      const compStats = seasonObj.competitions.find((c: any) => c.competitionId === compFilter);
      if (compStats) {
        selectedSeasonStats = {
          ...compStats,
          top5Matches: seasonObj.top5Matches || [],
          motmMatches: seasonObj.motmMatches || [],
        };
      }
    }

    // Determine club displayed for the selected season (updates dynamically when switching seasons!)
    const currentTeamName = String(player.currentTeamId?.nameEn || '').toLowerCase();
    const seasonClubName = String(seasonObj?.clubNameEn || '').toLowerCase();
    const isSameAsCurrent =
      Boolean(currentTeamName && seasonClubName) &&
      (seasonClubName.includes(currentTeamName) || currentTeamName.includes(seasonClubName));

    const seasonClub = seasonObj?.clubNameEn
      ? {
          _id: isSameAsCurrent ? player.currentTeamId?._id : undefined,
          nameAr: seasonObj.clubNameAr || seasonObj.clubNameEn,
          nameEn: seasonObj.clubNameEn,
          logoUrl: seasonObj.clubLogoUrl || (isSameAsCurrent ? player.currentTeamId?.logoUrl : '') || '',
        }
      : player.currentTeamId || null;

    // Ensure teamTrophies & individualAwards arrays always exist cleanly
    const teamTrophies =
      player.teamTrophies ||
      (player.trophies || []).filter((t: any) => t.category !== 'INDIVIDUAL');
    const individualAwards =
      player.individualAwards ||
      (player.trophies || []).filter((t: any) => t.category === 'INDIVIDUAL');

    res.json({
      player: {
        ...player,
        teamTrophies,
        individualAwards,
      },
      availableSeasons,
      selectedSeason: seasonObj?.season || null,
      selectedSeasonClub: seasonClub,
      availableCompetitions: seasonCompetitions,
      selectedCompetition: compFilter || 'ALL',
      selectedSeasonStats,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
