import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Player } from '../../models/Player';
import { espnLiveService } from '../../providers/espnLive.service';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { EGY_2026_CLUBS, clubLogo } from '../../providers/egyptianLeague.fallback';
import { translateClubName } from '../../providers/worldLeagues.catalog';
import { fetch365PlayerFullProfile, fetch365PlayerEnrichmentByName } from '../../providers/scores365.service';
import { fetchPlayerHonoursAndCareerFromWikipedia } from '../../providers/clubAndCoachHonours.service';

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
    const timeoutMs = options.light ? 2800 : 4000;
    const clubHint = basePlayer.currentTeamId?.nameEn || '';
    const skipProfile = Boolean(options.light && (basePlayer.marketValue?.amountEur || 0) > 0);

    // Run 365Scores (200ms, zero 429!) + Transfermarkt + Wikipedia Honours/NationalCareer IN PARALLEL!
    const isS365Base = String(basePlayer._id || '').startsWith('s365-p-');
    const [s365, tm, wikiExtras] = await Promise.all([
      isS365Base
        ? Promise.resolve(null)
        : fetch365PlayerEnrichmentByName(name, clubHint).catch(() => null),
      Promise.race([
        transfermarktAdapter.getPlayerEnrichmentByName(name, { ...options, skipProfile, clubHint }),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
      ]).catch(() => null),
      options.light
        ? Promise.resolve({ teamTrophies: [], individualAwards: [], nationalCareer: [] })
        : fetchPlayerHonoursAndCareerFromWikipedia(name).catch(() => ({ teamTrophies: [], individualAwards: [], nationalCareer: [] })),
    ]);

    const merged = { ...basePlayer };
    const curBdStr = merged.birthDate ? new Date(merged.birthDate).toISOString().slice(0, 10) : '';

    // 1) Apply fast 365Scores real data FIRST (fills contractUntil, foot, penalties, seasons, trophies, recentMatches, nationalCareer even when TM hits 429!)
    if (s365) {
      if (s365.photoUrl && s365.photoUrl.includes('s365Id=')) merged.photoUrl = s365.photoUrl;
      if (s365.contractUntil && !merged.contractUntil) merged.contractUntil = s365.contractUntil;
      if (s365.preferredFoot) merged.preferredFoot = s365.preferredFoot;
      if (s365.heightCm && s365.heightCm >= 150 && s365.heightCm <= 215 && (!merged.heightCm || merged.heightCm === 178 || merged.heightCm === 179)) {
        merged.heightCm = s365.heightCm;
      }
      if (s365.birthDate && (!curBdStr || curBdStr.endsWith('-01-01'))) merged.birthDate = s365.birthDate;
      if (s365.shirtNumber && !merged.shirtNumber) merged.shirtNumber = s365.shirtNumber;
      if (s365.transfers?.length && (!merged.transfers?.length || s365.transfers.length > merged.transfers.length)) merged.transfers = s365.transfers;
      if (s365.injuries?.length && !merged.injuries?.length) merged.injuries = s365.injuries;
      if (s365.recentMatches?.length) merged.recentMatches = s365.recentMatches;
      if (s365.nationalCareer?.length) merged.nationalCareer = s365.nationalCareer;
      if (s365.teamTrophies?.length && s365.teamTrophies.length >= (merged.teamTrophies?.length || 0)) merged.teamTrophies = s365.teamTrophies;
      if (s365.individualAwards?.length) merged.individualAwards = s365.individualAwards;
      if (s365.seasonStats?.length) {
        if (!merged.seasonStats?.length || s365.seasonStats.length > merged.seasonStats.length) {
          const prevMap = new Map<string, any>((merged.seasonStats || []).map((x: any) => [x.season, x]));
          merged.seasonStats = s365.seasonStats.map((s: any) => {
            const prev = prevMap.get(s.season);
            return prev
              ? {
                  ...s,
                  penaltiesScored: Math.max(s.penaltiesScored || 0, prev.penaltiesScored || 0),
                  penaltiesMissed: Math.max(s.penaltiesMissed || 0, prev.penaltiesMissed || 0),
                  top5Matches: prev.top5Matches?.length ? prev.top5Matches : s.top5Matches || [],
                  motmMatches: prev.motmMatches?.length ? prev.motmMatches : s.motmMatches || [],
                }
              : s;
          });
        } else {
          // Merge any missing newer 365Scores seasons (e.g. 2026/27) into seeded DB seasons
          const existingSeasons = new Set((merged.seasonStats || []).map((x: any) => x.season));
          const extra = s365.seasonStats.filter((x: any) => x.season && !existingSeasons.has(x.season));
          if (extra.length) {
            merged.seasonStats = [...extra, ...merged.seasonStats].sort((a: any, b: any) =>
              String(b.season || '').localeCompare(String(a.season || ''))
            );
          }
        }
      }
    }

    // 2) Overlay Transfermarkt rich fields when available (Market Value history, detailed Injuries/Absences, Jersey Numbers, National Career, Multi-Season stats!)
    if (tm) {
      if (tm.heightCm && tm.heightCm >= 150 && tm.heightCm <= 215) merged.heightCm = tm.heightCm;
      if (tm.preferredFoot) merged.preferredFoot = tm.preferredFoot;
      if (tm.birthDate) merged.birthDate = tm.birthDate;
      if ((tm as any).contractUntil) merged.contractUntil = (tm as any).contractUntil;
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
      if (tm.teamTrophies?.length) merged.teamTrophies = tm.teamTrophies;
      if (tm.individualAwards?.length) merged.individualAwards = tm.individualAwards;
      if ((tm as any).nationalCareer?.length) merged.nationalCareer = (tm as any).nationalCareer;
      if ((tm as any).jerseyNumbers?.length) merged.jerseyNumbers = (tm as any).jerseyNumbers;

      // Merge ALL Transfermarkt career seasons while preserving 365Scores real penaltiesScored & DB Top5/MOTM!
      if (tm.seasonStats?.length) {
        const prevBySeason = new Map<string, any>((merged.seasonStats || []).map((s: any) => [s.season, s]));
        const seenSeasons = new Set<string>();
        const mergedSeasons = tm.seasonStats.map((tmSeason: any) => {
          seenSeasons.add(tmSeason.season);
          const prevMatch = prevBySeason.get(tmSeason.season);
          return {
            ...tmSeason,
            penaltiesScored: Math.max(tmSeason.penaltiesScored || 0, prevMatch?.penaltiesScored || 0),
            penaltiesMissed: Math.max(tmSeason.penaltiesMissed || 0, prevMatch?.penaltiesMissed || 0),
            top5Matches: prevMatch?.top5Matches || tmSeason.top5Matches || [],
            motmMatches: prevMatch?.motmMatches || tmSeason.motmMatches || [],
            penaltiesSaved: prevMatch?.penaltiesSaved || tmSeason.penaltiesSaved || 0,
          };
        });
        for (const baseSeason of merged.seasonStats || []) {
          if (baseSeason?.season && !seenSeasons.has(baseSeason.season)) {
            mergedSeasons.push(baseSeason);
          }
        }
        merged.seasonStats = mergedSeasons.sort((a: any, b: any) =>
          String(b.season || '').localeCompare(String(a.season || ''))
        );
      }
    }

    // 3) Fill missing Trophies (Team + Individual) & National Career from Wikipedia (~200ms, never 429!)
    if (!(merged.teamTrophies?.length) && wikiExtras.teamTrophies.length) {
      merged.teamTrophies = wikiExtras.teamTrophies;
    }
    if (!(merged.individualAwards?.length) && wikiExtras.individualAwards.length) {
      merged.individualAwards = wikiExtras.individualAwards;
    }
    if (wikiExtras.nationalCareer.length && (!(merged.nationalCareer?.length) || wikiExtras.nationalCareer.length > merged.nationalCareer.length)) {
      merged.nationalCareer = wikiExtras.nationalCareer.map((n: any) => ({
        ...n,
        countryCode: n.countryCode || merged.nationalities?.[0]?.countryCode || 'un',
      }));
    }

    // 4) Derive clean jerseyNumbers fallback from current club + season history if TM /jersey_numbers hit 429
    if (!(merged.jerseyNumbers?.length) && merged.shirtNumber > 0) {
      const seenClubs = new Set<string>();
      const derived: any[] = [];
      for (const s of merged.seasonStats || []) {
        const cEn = s.clubNameEn || merged.currentTeamId?.nameEn || '';
        if (!cEn || seenClubs.has(`${s.season}:${cEn}`)) continue;
        seenClubs.add(`${s.season}:${cEn}`);
        derived.push({
          season: s.season,
          clubNameAr: s.clubNameAr || merged.currentTeamId?.nameAr || cEn,
          clubNameEn: cEn,
          clubLogoUrl: s.clubLogoUrl || merged.currentTeamId?.logoUrl || '',
          jerseyNumber: merged.shirtNumber,
        });
        if (derived.length >= 6) break;
      }
      if (derived.length) merged.jerseyNumbers = derived;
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
