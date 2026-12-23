import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { News } from '../../models/SecondaryModels';
import { espnLiveService } from '../../providers/espnLive.service';
import { fetchLiveArabicNews, fetchArabicArticleFull } from '../../providers/arabicNews.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { region, category, q } = req.query;
  const regUpper = String(region || 'ALL').toUpperCase();
  const catUpper = String(category || 'ALL').toUpperCase();

  // Fetch 100% REAL LIVE Arabic News (365Scores AR + SkyNews Arabia Sport) AND Live Global News (ESPN FC)!
  const [liveArabicNews, liveGlobalNews] = await Promise.all([
    regUpper === 'GLOBAL' ? Promise.resolve([]) : fetchLiveArabicNews(),
    regUpper === 'ARABIC' ? Promise.resolve([]) : espnLiveService.fetchLiveNews(),
  ]);

  let combined: any[] = [...liveArabicNews, ...liveGlobalNews];

  if (catUpper && catUpper !== 'ALL') {
    combined = combined.filter((a) => String(a.category || '').toUpperCase() === catUpper);
  }

  if (q && typeof q === 'string' && q.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    combined = combined.filter(
      (a: any) =>
        rx.test(a.titleAr || '') ||
        rx.test(a.titleEn || '') ||
        rx.test(a.summaryAr || '') ||
        rx.test(a.summaryEn || '')
    );
  }

  combined.sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  res.json({ news: combined.slice(0, 28) });
});

// GET /api/news/:id — Full in-site article reader (BOTH Live Arabic & Live Global!)
router.get('/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (id.startsWith('ar-365-') || id.startsWith('ar-sky-')) {
    const fullAr = await fetchArabicArticleFull(id);
    if (!fullAr) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    res.json({ article: fullAr });
    return;
  }

  if (id.startsWith('espn-news-')) {
    const espnId = id.replace(/^espn-news-/, '');
    const full = await espnLiveService.fetchNewsArticleFull(espnId);
    if (!full) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    res.json({ article: full });
    return;
  }

  if (mongoose.isValidObjectId(id)) {
    const doc = await News.findById(id).lean();
    if (doc) {
      res.json({
        article: {
          ...doc,
          paragraphs: [doc.summaryAr || doc.summaryEn, doc.bodyAr || doc.bodyEn].filter(Boolean),
          paragraphsAr: [doc.summaryAr, doc.bodyAr].filter(Boolean),
          paragraphsEn: [doc.summaryEn, doc.bodyEn].filter(Boolean),
        },
      });
      return;
    }
  }

  res.status(404).json({ error: 'Article not found' });
});

export default router;
