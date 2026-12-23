import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Team } from '../../models/Team';
import { Match } from '../../models/Match';
import { News } from '../../models/SecondaryModels';
import { espnLiveService } from '../../providers/espnLive.service';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { getClubCompleteHonours } from '../../providers/clubAndCoachHonours.service';
import { EGY_2026_CLUBS, clubLogo, getEgyptianLeagueLive } from '../../providers/egyptianLeague.fallback';
import { fetch365ClubSquadAndCoach } from '../../providers/scores365.service';

const router = Router();

function computeClubAnalytics(club: any) {
  const squad: any[] = club.currentSquad || [];
  const ages: number[] = [];
  let foreignCount = 0;
  let totalMv = 0;
  const clubCountry = String(club.countryCode || '').toLowerCase();

  for (const s of squad) {
    const p = s.playerId;
    if (!p) continue;
    if (p.age && p.age > 14 && p.age < 50) ages.push(Number(p.age));
    else if (p.birthDate) {
      const dt = new Date(p.birthDate);
      if (!Number.isNaN(dt.getTime())) {
        const a = Math.floor((Date.now() - dt.getTime()) / (365.25 * 24 * 3600 * 1000));
        if (a > 14 && a < 50) ages.push(a);
      }
    }
    const pCode = String(p.nationalities?.[0]?.countryCode || '').toLowerCase();
    if (clubCountry && clubCountry !== 'int' && pCode && pCode !== 'un' && !pCode.startsWith(clubCountry.slice(0, 2))) {
      foreignCount++;
    }
    if (p.marketValue?.amountEur) totalMv += Number(p.marketValue.amountEur);
  }

  const avgAge = ages.length ? Number((ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1)) : 0;
  const topValuable = [...squad]
    .filter((s) => s.playerId?.marketValue?.amountEur > 0)
    .sort((a, b) => (b.playerId.marketValue.amountEur || 0) - (a.playerId.marketValue.amountEur || 0))
    .slice(0, 5)
    .map((s) => ({
      _id: s.playerId._id,
      fullNameAr: s.playerId.fullNameAr,
      fullNameEn: s.playerId.fullNameEn,
      photoUrl: s.playerId.photoUrl,
      position: s.position,
      shirtNumber: s.shirtNumber,
      marketValueEur: s.playerId.marketValue.amountEur,
    }));

  return {
    squadSize: squad.length,
    avgAge,
    foreignPlayersCount: foreignCount,
    totalMarketValueEur: totalMv,
    topValuable,
  };
}

router.get('/', async (_req: Request, res: Response) => {
  const clubs = await Team.find({})
    .select('slug nameAr nameEn shortName logoUrl primaryColor countryCode countryAr countryEn foundedYear leagueIds')
    .sort({ nameEn: 1 })
    .lean();
  res.json({ clubs });
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    // 365Scores generic club ID format: s365-t-{competitorId}
    if (id.startsWith('s365-t-')) {
      const compId = Number(id.replace(/^s365-t-/, ''));
      const sqData = compId > 0 ? await fetch365ClubSquadAndCoach('', compId) : null;
      if (!sqData) {
        res.status(404).json({ error: 'Club not found' });
        return;
      }
      const s365ClubObj: any = {
        _id: id,
        slug: id,
        nameAr: String(req.query.nameAr || req.query.name || 'نادي كرة قدم'),
        nameEn: String(req.query.name || 'Football Club'),
        shortName: 'FC',
        logoUrl: sqData.logoUrl,
        primaryColor: '#2563eb',
        countryCode: 'eg',
        countryAr: 'دولي',
        countryEn: 'International',
        foundedYear: 1920,
        leagueIds: [],
        currentCoachId: sqData.currentCoach,
        currentSquad: sqData.currentSquad,
        trophies: [],
      };
      s365ClubObj.squadAnalytics = computeClubAnalytics(s365ClubObj);
      res.json({
        club: s365ClubObj,
        matches: [],
        news: [],
      });
      return;
    }

    // Egyptian Premier League club ID format: egy-t-{clubKey}
    if (id.startsWith('egy-t-')) {
      const clubKey = id.replace(/^egy-t-/, '');
      const meta = EGY_2026_CLUBS.find((c) => c.id === clubKey);
      if (!meta) {
        res.status(404).json({ error: 'Club not found' });
        return;
      }
      const [s365Club, liveCoachTm, honours, egyData] = await Promise.all([
        fetch365ClubSquadAndCoach(meta.nameEn).catch(() => null),
        Promise.race([
          transfermarktAdapter.getClubCurrentCoach(meta.nameEn),
          new Promise<null>((r) => setTimeout(() => r(null), 2200)),
        ]),
        getClubCompleteHonours(meta.nameEn),
        getEgyptianLeagueLive(),
      ]);
      const clubMatches = (egyData.matches || []).filter(
        (m: any) => m.homeTeam.teamId === id || m.awayTeam.teamId === id
      );
      const resolvedCoach =
        s365Club?.currentCoach ||
        (liveCoachTm?.name
          ? {
              _id: `espn-coach-${liveCoachTm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              fullNameAr: liveCoachTm.name,
              fullNameEn: liveCoachTm.name,
              photoUrl: `/api/media/player-photo?name=${encodeURIComponent(liveCoachTm.name)}&role=coach`,
            }
          : undefined);
      const club: any = {
        _id: id,
        slug: id,
        nameAr: meta.nameAr,
        nameEn: meta.nameEn,
        shortName: meta.code,
        logoUrl: clubLogo(meta),
        primaryColor: '#2563eb',
        countryCode: 'eg',
        countryAr: 'مصر',
        countryEn: 'Egypt',
        foundedYear: meta.id === 'ahly' ? 1907 : meta.id === 'zamalek' ? 1911 : meta.id === 'ittihad' ? 1914 : meta.id === 'masry' ? 1920 : 2008,
        leagueIds: ['egy.1'],
        currentCoachId: resolvedCoach,
        currentSquad: s365Club?.currentSquad || [],
        trophies: honours,
      };
      club.squadAnalytics = computeClubAnalytics(club);
      res.json({ club, matches: clubMatches, news: [] });
      return;
    }

    // Live ESPN club ID format: espn-t-{leagueSlug}-{teamId}
    if (id.startsWith('espn-t-')) {
      const withoutPrefix = id.replace(/^espn-t-/, '');
      const lastDash = withoutPrefix.lastIndexOf('-');
      const leagueSlug = withoutPrefix.slice(0, lastDash) || 'eng.1';
      const espnTeamId = withoutPrefix.slice(lastDash + 1);
      const club: any = await espnLiveService.fetchTeamProfile(leagueSlug, espnTeamId);
      if (!club) {
        res.status(404).json({ error: 'Club not found' });
        return;
      }

      const [dbClub, completeHonours, leagueMatches, s365Fallback] = await Promise.all([
        Team.findOne({
          $or: [
            { nameEn: new RegExp(`^${club.nameEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i') },
            { shortName: club.shortName },
          ],
        })
          .populate('currentCoachId')
          .populate('stadiumId')
          .lean(),
        getClubCompleteHonours(club.nameEn),
        espnLiveService.fetchLeagueUpcomingAndRecent(leagueSlug),
        (!club.currentSquad?.length || !club.currentCoachId)
          ? fetch365ClubSquadAndCoach(club.nameEn).catch(() => null)
          : Promise.resolve(null),
      ]);

      // ALWAYS prefer COMPLETE real honours over partial seeded DB honours!
      if (completeHonours.length) {
        club.trophies = completeHonours;
      } else if (dbClub?.trophies?.length) {
        club.trophies = dbClub.trophies;
      }

      // Hydrate missing squad & coach instantly from 365Scores (~200ms) for CAF, Saudi, European & Arab clubs!
      if (!club.currentSquad?.length && s365Fallback?.currentSquad?.length) {
        club.currentSquad = s365Fallback.currentSquad;
      }
      if (!club.currentCoachId && s365Fallback?.currentCoach) {
        club.currentCoachId = s365Fallback.currentCoach;
      }

      // NEVER overwrite a LIVE manager with stale seeded DB coach!
      if (!club.currentCoachId && dbClub?.currentCoachId) {
        const coachObj: any = { ...(dbClub.currentCoachId as any) };
        coachObj.photoUrl = `/api/media/player-photo?name=${encodeURIComponent(coachObj.fullNameEn || 'Coach')}&role=coach`;
        club.currentCoachId = coachObj;
      }
      if (!club.stadiumId && dbClub?.stadiumId) club.stadiumId = dbClub.stadiumId;
      if (dbClub?.foundedYear && club.foundedYear === 1900) club.foundedYear = dbClub.foundedYear;

      const clubMatches = leagueMatches.filter(
        (m: any) => m.homeTeam.teamId === id || m.awayTeam.teamId === id
      );
      club.squadAnalytics = computeClubAnalytics(club);
      res.json({ club, matches: clubMatches, news: [] });
      return;
    }

    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const club: any = await Team.findOne(query)
      .populate('stadiumId')
      .populate('currentCoachId')
      .populate('leagueIds', 'nameAr nameEn logoUrl shortName')
      .populate(
        'currentSquad.playerId',
        'slug fullNameAr fullNameEn photoUrl birthDate position shirtNumber nationalities marketValue seasonStats'
      )
      .lean();

    if (!club) {
      res.status(404).json({ error: 'Club not found' });
      return;
    }

    // Upgrade DB club with LIVE Transfermarkt current coach & COMPLETE trophies!
    const [liveCoach, completeHonours, matches, news] = await Promise.all([
      Promise.race([
        transfermarktAdapter.getClubCurrentCoach(club.nameEn),
        new Promise<null>((r) => setTimeout(() => r(null), 5000)),
      ]),
      getClubCompleteHonours(club.nameEn),
      Match.find({
        isHistoricalH2H: { $ne: true },
        $or: [{ 'homeTeam.teamId': club._id }, { 'awayTeam.teamId': club._id }],
      })
        .sort({ kickoffAt: -1 })
        .limit(10)
        .lean(),
      News.find({ relatedTeamIds: club._id }).sort({ publishedAt: -1 }).limit(6).lean(),
    ]);

    if (liveCoach?.name) {
      const slug = liveCoach.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      club.currentCoachId = {
        _id: `espn-coach-${slug}`,
        fullNameAr: liveCoach.name,
        fullNameEn: liveCoach.name,
        photoUrl: `/api/media/player-photo?name=${encodeURIComponent(liveCoach.name)}&role=coach`,
      };
    } else if (club.currentCoachId?.fullNameEn) {
      club.currentCoachId.photoUrl = `/api/media/player-photo?name=${encodeURIComponent(club.currentCoachId.fullNameEn)}&role=coach`;
    }

    if (completeHonours.length) club.trophies = completeHonours;

    for (const s of club.currentSquad || []) {
      const p: any = s.playerId;
      if (p?.fullNameEn) {
        p.photoUrl = `/api/media/player-photo?name=${encodeURIComponent(p.fullNameEn)}`;
      }
    }

    club.squadAnalytics = computeClubAnalytics(club);
    res.json({ club, matches, news });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
