import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Team } from '../../models/Team';
import { Match } from '../../models/Match';
import { News } from '../../models/SecondaryModels';
import { espnLiveService } from '../../providers/espnLive.service';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { getClubCompleteHonours } from '../../providers/clubAndCoachHonours.service';
import { EGY_2026_CLUBS, clubLogo, getEgyptianLeagueLive } from '../../providers/egyptianLeague.fallback';

const router = Router();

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

    // Egyptian Premier League club ID format: egy-t-{clubKey}
    if (id.startsWith('egy-t-')) {
      const clubKey = id.replace(/^egy-t-/, '');
      const meta = EGY_2026_CLUBS.find((c) => c.id === clubKey);
      if (!meta) {
        res.status(404).json({ error: 'Club not found' });
        return;
      }
      const [liveCoach, honours, egyData] = await Promise.all([
        Promise.race([
          transfermarktAdapter.getClubCurrentCoach(meta.nameEn),
          new Promise<null>((r) => setTimeout(() => r(null), 5000)),
        ]),
        getClubCompleteHonours(meta.nameEn),
        getEgyptianLeagueLive(),
      ]);
      const clubMatches = (egyData.matches || []).filter(
        (m: any) => m.homeTeam.teamId === id || m.awayTeam.teamId === id
      );
      const club = {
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
        foundedYear: meta.id === 'ahly' ? 1907 : meta.id === 'zamalek' ? 1911 : 2008,
        leagueIds: ['egy.1'],
        currentCoachId: liveCoach?.name
          ? {
              _id: `espn-coach-${liveCoach.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              fullNameAr: liveCoach.name,
              fullNameEn: liveCoach.name,
              photoUrl: `/api/media/player-photo?name=${encodeURIComponent(liveCoach.name)}&role=coach`,
            }
          : undefined,
        currentSquad: [],
        trophies: honours,
      };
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

      const [dbClub, completeHonours, leagueMatches] = await Promise.all([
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
      ]);

      // ALWAYS prefer COMPLETE real honours over partial seeded DB honours!
      if (completeHonours.length) {
        club.trophies = completeHonours;
      } else if (dbClub?.trophies?.length) {
        club.trophies = dbClub.trophies;
      }

      // NEVER overwrite a LIVE Transfermarkt coach (e.g., Xabi Alonso at Chelsea!) with stale seeded DB coach (Enzo Maresca!)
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

    res.json({ club, matches, news });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
