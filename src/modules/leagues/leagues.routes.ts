import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { League } from '../../models/League';
import { Standing, DrawBracket } from '../../models/SecondaryModels';
import { espnLiveService } from '../../providers/espnLive.service';
import { findCatalogLeague } from '../../providers/worldLeagues.catalog';
import { getTournamentHistory } from '../../providers/leagueHistory.catalog';
import { getEgyptianLeagueLive } from '../../providers/egyptianLeague.fallback';

const router = Router();

// GET /api/leagues — Returns ALL 48 World Leagues & Cups
router.get('/', async (_req: Request, res: Response) => {
  const leagues = espnLiveService.getAllWorldLeagues();
  res.json({ leagues, count: leagues.length });
});

router.get('/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const cat = findCatalogLeague(id);

  if (cat) {
    const withBudget = <T,>(p: Promise<T>, fallback: T, ms = 6000) =>
      Promise.race([p, new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))]).catch(() => fallback);

    const [rawGroups, rawMatches, rawLeaders, liveDraw] = await Promise.all([
      withBudget(espnLiveService.fetchStandingsGroups(cat.espnSlug), []),
      withBudget(espnLiveService.fetchFullSeasonMatches(cat.espnSlug), []),
      withBudget(espnLiveService.fetchLeagueLeaders(cat.espnSlug), { topScorers: [], topAssists: [] }),
      cat.type === 'CUP' ? DrawBracket.findOne({}).lean() : Promise.resolve(null),
    ]);

    let groups = rawGroups;
    let table = rawGroups.flatMap((g: any) => g.table || []);
    let matches = rawMatches;
    let topScorers = rawLeaders.topScorers;
    let topAssists = rawLeaders.topAssists;

    // LIVE 2026/27 Egyptian Premier League (Wikipedia Live + Transfermarkt Official Crests!)
    if (cat.slug === 'egy.1' && !table.length && !matches.length) {
      const egy = await getEgyptianLeagueLive();
      groups = egy.groups;
      table = egy.table;
      matches = egy.matches;
      topScorers = egy.topScorers;
      topAssists = egy.topAssists;
    }

    const history = getTournamentHistory(cat.slug, cat.nameAr, cat.nameEn);
    const matchingDraw =
      liveDraw &&
      (cat.slug === 'uefa.champions' || cat.slug === 'caf.champions')
        ? liveDraw
        : null;

    res.json({
      league: {
        _id: cat.slug,
        slug: cat.slug,
        nameAr: cat.nameAr,
        nameEn: cat.nameEn,
        shortName: cat.shortName,
        logoUrl: cat.logoUrl,
        countryCode: cat.countryCode,
        countryAr: cat.countryAr,
        countryEn: cat.countryEn,
        type: cat.type,
        category: cat.category,
        currentSeason: '2026/27',
        priority: cat.priority,
      },
      standing: { leagueId: cat.slug, season: '2026/27', table, groups },
      matches,
      topScorers,
      topAssists,
      history,
      liveDraw: matchingDraw,
    });
    return;
  }

  if (mongoose.isValidObjectId(id)) {
    const league = await League.findById(id).lean();
    if (league) {
      const mappedCat = findCatalogLeague(league.nameEn) || findCatalogLeague(league.slug);
      const slug = mappedCat?.espnSlug || 'eng.1';
      const [table, matches, leaders] = await Promise.all([
        espnLiveService.fetchStandings(slug),
        espnLiveService.fetchFullSeasonMatches(slug),
        espnLiveService.fetchLeagueLeaders(slug),
      ]);
      const history = getTournamentHistory(slug, league.nameAr, league.nameEn);
      res.json({
        league,
        standing: { leagueId: league._id, season: '2026/27', table },
        matches,
        topScorers: leaders.topScorers,
        topAssists: leaders.topAssists,
        history,
        liveDraw: null,
      });
      return;
    }
  }

  res.status(404).json({ error: 'League not found' });
});

router.get('/:id/standings', async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const cat = findCatalogLeague(id);
  if (cat) {
    let table = await espnLiveService.fetchStandings(cat.espnSlug);
    if (cat.slug === 'egy.1' && !table.length) {
      const egy = await getEgyptianLeagueLive();
      table = egy.table;
    }
    res.json({ league: cat, standing: { leagueId: cat.slug, season: '2026/27', table } });
    return;
  }
  const standing = mongoose.isValidObjectId(id) ? await Standing.findOne({ leagueId: id }).lean() : null;
  if (standing) {
    res.json({ standing });
    return;
  }
  res.status(404).json({ error: 'League standings not found' });
});

router.get('/:id/leaders', async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const cat = findCatalogLeague(id);
  const leaders = await espnLiveService.fetchLeagueLeaders(cat?.espnSlug || id);
  res.json(leaders);
});

export default router;
