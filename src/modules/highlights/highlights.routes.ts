import { Router, Request, Response } from 'express';
import { YoutubeHighlightModel } from '../../models/YoutubeHighlight';
import { syncYoutubeHighlights } from '../../providers/youtubeHighlights.service';
import { requireAuth, AuthRequest } from '../../middlewares/authJwt';

const router = Router();

// GET /api/highlights?source=all|bein|onsport&category=&page=1&limit=20
router.get('/', async (req: Request, res: Response) => {
  try {
    const source = String(req.query.source || 'all').toLowerCase();
    const category = String(req.query.category || '').toLowerCase();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));

    const filter: any = {};
    if (source === 'bein' || source === 'onsport') filter.source = source;
    if (category && category !== 'all') filter.category = category;

    const [highlights, total] = await Promise.all([
      YoutubeHighlightModel.find(filter)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      YoutubeHighlightModel.countDocuments(filter),
    ]);

    res.json({ highlights, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/highlights/:id/link-match — manually link a YouTube highlight to a match
router.patch('/admin/:id/link-match', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { matchId } = req.body;
    const updated = await YoutubeHighlightModel.findByIdAndUpdate(
      String(req.params.id),
      { matchId: matchId ? String(matchId) : null },
      { new: true }
    ).lean();
    if (!updated) {
      res.status(404).json({ error: 'Highlight not found' });
      return;
    }
    res.json({ highlight: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/highlights/sync — trigger immediate sync from beIN SPORTS & ON Sport
router.post('/admin/sync', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const result = await syncYoutubeHighlights();
    res.json({ ok: true, ...result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
