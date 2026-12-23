import { Router, Request, Response } from 'express';
import { Player } from '../../models/Player';
import { Team } from '../../models/Team';
import { espnLiveService } from '../../providers/espnLive.service';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { translateArabicFootballQuery, hasArabicChars } from '../../providers/arabicSearch.util';
import { translateClubName } from '../../providers/worldLeagues.catalog';

const router = Router();

// GET /api/search?q=... — Instant global search (Arabic + English!) across Players, Clubs & ALL World Leagues
router.get('/', async (req: Request, res: Response) => {
  try {
    const raw = String(req.query.q || '').trim();
    if (!raw) {
      res.json({ players: [], clubs: [], leagues: [] });
      return;
    }

    const enQuery = hasArabicChars(raw) ? translateArabicFootballQuery(raw) : raw;
    const escapedRaw = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedEn = enQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rxRaw = new RegExp(escapedRaw, 'i');
    const rxEn = new RegExp(escapedEn, 'i');

    const [dbPlayers, dbClubs, espnGlobal] = await Promise.all([
      Player.find({
        $or: [{ fullNameAr: rxRaw }, { fullNameEn: rxRaw }, { fullNameEn: rxEn }],
      })
        .populate('currentTeamId', 'nameAr nameEn logoUrl')
        .select('slug fullNameAr fullNameEn photoUrl position shirtNumber currentTeamId nationalities marketValue')
        .limit(6)
        .lean(),
      Team.find({
        $or: [
          { nameAr: rxRaw },
          { nameEn: rxRaw },
          { nameEn: rxEn },
          { shortName: rxRaw },
          { countryAr: rxRaw },
          { countryEn: rxEn },
        ],
      })
        .select('slug nameAr nameEn shortName logoUrl countryAr countryEn')
        .limit(6)
        .lean(),
      espnLiveService.searchGlobal(enQuery),
    ]);

    const mappedDbPlayers = dbPlayers.map((p) => ({
      ...p,
      photoUrl: `/api/media/player-photo?name=${encodeURIComponent(p.fullNameEn)}`,
    }));

    const seenPlayerNames = new Set(mappedDbPlayers.map((p) => p.fullNameEn.toLowerCase()));
    let mergedPlayers: any[] = [
      ...mappedDbPlayers,
      ...espnGlobal.players.filter((p: any) => !seenPlayerNames.has(String(p.fullNameEn).toLowerCase())),
    ];

    // Transfermarkt fallback whenever ESPN/DB returns fewer than 2 players (e.g. Lionel Messi, Egyptian stars, legends!)
    if (mergedPlayers.length < 2 && enQuery.length >= 3) {
      try {
        const tmPlayers = await Promise.race([
          transfermarktAdapter.searchPlayersList(enQuery),
          new Promise<any[]>((r) => setTimeout(() => r([]), 3500)),
        ]);
        for (const tp of tmPlayers) {
          const pName = String(tp.name || '').trim();
          if (!pName || seenPlayerNames.has(pName.toLowerCase())) continue;
          seenPlayerNames.add(pName.toLowerCase());
          const clubName = tp.club?.name || '';
          mergedPlayers.push({
            _id: `tm-p-${tp.id}`,
            fullNameAr: pName,
            fullNameEn: pName,
            photoUrl: `/api/media/player-photo?name=${encodeURIComponent(pName)}${clubName ? `&club=${encodeURIComponent(clubName)}` : ''}`,
            position: tp.position || 'FW',
            shirtNumber: 10,
            currentTeamId: clubName
              ? {
                  nameAr: translateClubName(clubName),
                  nameEn: clubName,
                }
              : undefined,
          });
        }
      } catch {
        // ignore
      }
    }
    mergedPlayers = mergedPlayers.slice(0, 8);

    const seenClubNames = new Set(dbClubs.map((c) => c.nameEn.toLowerCase()));
    const mergedClubs = [
      ...dbClubs,
      ...espnGlobal.clubs.filter((c: any) => !seenClubNames.has(String(c.nameEn).toLowerCase())),
    ].slice(0, 8);

    const allWorldLeagues = espnLiveService.getAllWorldLeagues();
    const matchedLeagues = allWorldLeagues
      .filter(
        (l) =>
          rxRaw.test(l.nameAr) ||
          rxRaw.test(l.nameEn) ||
          rxEn.test(l.nameEn) ||
          rxRaw.test(l.shortName) ||
          rxRaw.test(l.countryAr) ||
          rxEn.test(l.countryEn)
      )
      .slice(0, 8);

    res.json({ players: mergedPlayers, clubs: mergedClubs, leagues: matchedLeagues });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
