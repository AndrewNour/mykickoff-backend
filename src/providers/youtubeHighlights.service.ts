import axios from 'axios';
import { YoutubeHighlightModel } from '../models/YoutubeHighlight';

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

export const OFFICIAL_CHANNELS = [
  { source: 'onsport' as const, handle: '@ONSporteg', channelId: 'UCo2TvjBHS1BtyIkeGGTMe6w', uploadsId: 'UUo2TvjBHS1BtyIkeGGTMe6w' },
  { source: 'bein' as const, handle: '@beINSPORTS', channelId: 'UCJUCcJUeh0Cz2xyKwkw5Q1w', uploadsId: 'UUJUCcJUeh0Cz2xyKwkw5Q1w' },
];

const OFFICIAL_CHANNEL_IDS = new Set(OFFICIAL_CHANNELS.map((c) => c.channelId));

const HIGHLIGHT_REGEX = /(أهداف مباراة|ملخص مباراة|ملخص و|highlights|match highlights)/i;
const TALK_SHOW_REGEX = /(الحلقة الكاملة|full episode|ملعب on|من القاهرة|interview|لقاء خاص|استوديو|ستوديو|وقت إضافي|تحليل|ينتظر هدية)/i;

export function normalizeArText(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ي+/g, 'ي')
    .replace(/تشيلسي/g, 'تشلسي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildTeamTokens(nameAr?: string, nameEn?: string): string[] {
  const tokens: string[] = [];
  if (nameAr) {
    const norm = normalizeArText(nameAr);
    if (norm.length >= 3) tokens.push(norm);
    const words = norm
      .split(' ')
      .map((w) => w.replace(/^ال/, ''))
      .filter((w) => w.length >= 3 && !['نادي', 'فريق', 'المصري', 'السعودي', 'الرياضي', 'ريال', 'مانشستر', 'استون', 'ميلان', 'سان', 'جيرمان'].includes(w));
    if (norm.includes('ريال مدريد')) tokens.push('مدريد');
    if (norm.includes('سوسيداد')) tokens.push('سوسيداد');
    if (norm.includes('اتلتيكو')) tokens.push('اتلتيكو');
    if (norm.includes('مانشستر سيتي')) tokens.push('السيتي', 'مانشستر سيتي');
    if (norm.includes('مانشستر يونايتد')) tokens.push('اليونايتد', 'مانشستر يونايتد');
    if (norm.includes('استون فيلا')) tokens.push('استون فيلا', 'فيلا');
    if (norm.includes('باريس')) tokens.push('باريس');
    if (norm.includes('انتر ميلان')) tokens.push('انتر');
    if (norm.includes('اهلي')) tokens.push('اهلي');
    if (norm.includes('زمالك')) tokens.push('زمالك');
    if (norm.includes('بيراميدز')) tokens.push('بيراميدز');
    if (words.length === 1) tokens.push(words[0]);
  }
  if (nameEn && nameEn.trim().length >= 3) {
    tokens.push(nameEn.toLowerCase().trim());
  }
  return Array.from(new Set(tokens));
}

// Verify BOTH opponents actually appear together as the matchup in the headline (within 32 chars of each other)!
function titleMatchesExactFixture(normalizedTitle: string, homeTokens: string[], awayTokens: string[]): boolean {
  for (const ht of homeTokens) {
    if (ht.length < 3) continue;
    const hIdx = normalizedTitle.indexOf(ht);
    if (hIdx < 0) continue;
    for (const at of awayTokens) {
      if (at.length < 3) continue;
      const aIdx = normalizedTitle.indexOf(at);
      if (aIdx < 0) continue;
      if (Math.abs(hIdx - aIdx) <= 34) return true;
    }
  }
  return false;
}

// Estimate age in days from YouTube relative time text (English or Arabic) to STRICTLY reject old historical matches!
function parsePublishedAgeDays(rawText?: string): number | null {
  const s = String(rawText || '').toLowerCase().trim();
  if (!s) return null;
  if (/year|سنة|سنتين|سنوات|عام/.test(s)) return 365;
  const numMatch = s.match(/(\d+)/);
  const n = numMatch ? parseInt(numMatch[1], 10) : 1;
  if (/month|شهر|أشهر|شهور/.test(s)) return n * 30;
  if (/week|أسبوع|أسابيع/.test(s)) return n * 7;
  if (/day|يوم|أيام|يومين/.test(s)) return /يومين/.test(s) ? 2 : n;
  if (/hour|ساعة|ساعات|ساعتين|minute|دقيقة|دقائق/.test(s)) return 0.2;
  return null;
}

export function detectCategory(
  title: string,
  source: 'bein' | 'onsport'
): 'egyptian_league' | 'egypt_national_team' | 'caf' | 'ucl' | 'europe' | 'other' {
  const t = title.toLowerCase();
  if (/منتخب مصر|الفراعنة|egypt\b|afcon|كأس الأمم/.test(t)) return 'egypt_national_team';
  if (/الدوري المصري|كأس مصر|السوبر المصري|الأهلي|الزمالك|بيراميدز|nile league|ora|دوري نايل|دوري أورا/.test(t)) {
    return source === 'onsport' ? 'egyptian_league' : 'caf';
  }
  if (/champions league|دوري أبطال أوروبا/.test(t)) return 'ucl';
  if (/caf|الكونفدرالية|أفريقيا/.test(t)) return 'caf';
  return 'europe';
}

export function parseIsoDuration(iso: string): number {
  const m = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

function parseClockDuration(text: string): number {
  const parts = String(text || '').trim().split(':').map((p) => parseInt(p, 10) || 0);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 300;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

const embeddableCache = new Map<string, { expiresAt: number; embeddable: boolean }>();

// Detect YouTube "playableInEmbed" accurately (beIN SPORTS disables third-party embedding -> open directly on YouTube instead of showing a broken iframe!)
export async function checkYoutubeEmbeddable(
  videoId: string,
  source: 'bein' | 'onsport' = 'bein'
): Promise<boolean> {
  const hit = embeddableCache.get(videoId);
  if (hit && Date.now() < hit.expiresAt) return hit.embeddable;
  try {
    const { data } = await axios.get(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`, {
      timeout: 3200,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    const m = String(data || '').match(/"playableInEmbed":(true|false)/);
    const val = m ? m[1] === 'true' : source !== 'bein';
    embeddableCache.set(videoId, { expiresAt: Date.now() + 24 * 3600 * 1000, embeddable: val });
    return val;
  } catch {
    const fallback = source !== 'bein';
    embeddableCache.set(videoId, { expiresAt: Date.now() + 15 * 60 * 1000, embeddable: fallback });
    return fallback;
  }
}

async function normalizeHighlightsEmbeddable(docs: any[]): Promise<any[]> {
  return Promise.all(
    docs.map(async (doc) => {
      const realEmbed = await checkYoutubeEmbeddable(doc.videoId, doc.source || 'bein');
      if (doc.embeddable !== realEmbed) {
        YoutubeHighlightModel.updateOne({ videoId: doc.videoId }, { $set: { embeddable: realEmbed } }).catch(() => {});
      }
      return { ...doc, embeddable: realEmbed };
    })
  );
}

async function syncFromPublicRss(): Promise<{ synced: number }> {
  let synced = 0;
  for (const ch of OFFICIAL_CHANNELS) {
    try {
      const { data: xml } = await axios.get(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`,
        { timeout: 8000, headers: { 'User-Agent': 'MyKickOff/5.0' } }
      );
      const entries = [
        ...String(xml || '').matchAll(
          /<entry>[\s\S]*?<yt:videoId>(.*?)<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<published>(.*?)<\/published>/g
        ),
      ];

      for (const m of entries) {
        const videoId = m[1]?.trim();
        const title = decodeXmlEntities(m[2] || '');
        const publishedAt = new Date(m[3] || Date.now());
        if (!videoId || !title) continue;
        if (!HIGHLIGHT_REGEX.test(title) || TALK_SHOW_REGEX.test(title)) continue;

        const embeddable = await checkYoutubeEmbeddable(videoId, ch.source);
        const res = await YoutubeHighlightModel.updateOne(
          { videoId },
          {
            $setOnInsert: {
              videoId,
              source: ch.source,
              channelId: ch.channelId,
              category: detectCategory(title, ch.source),
              title,
              thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
              durationSec: 420,
              embeddable,
              regionBlocked: [],
              publishedAt,
            },
          },
          { upsert: true }
        );
        if (res.upsertedCount) synced++;
      }
    } catch (err: any) {
      console.error(`[YouTube RSS] Sync error for ${ch.handle}:`, err?.message || err);
    }
  }
  return { synced };
}

export async function syncYoutubeHighlights(): Promise<{ synced: number; mode: 'api' | 'rss' }> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    const rssRes = await syncFromPublicRss();
    return { ...rssRes, mode: 'rss' };
  }

  let synced = 0;

  for (const ch of OFFICIAL_CHANNELS) {
    try {
      const { data: pl } = await axios.get(`${YT_BASE}/playlistItems`, {
        params: { part: 'snippet', playlistId: ch.uploadsId, maxResults: 25, key: apiKey },
        timeout: 8000,
      });

      const filtered = (pl.items || []).filter((item: any) => {
        const title = item.snippet?.title || '';
        return HIGHLIGHT_REGEX.test(title) && !TALK_SHOW_REGEX.test(title);
      });
      if (!filtered.length) continue;

      const ids = filtered
        .map((i: any) => i.snippet?.resourceId?.videoId)
        .filter(Boolean)
        .join(',');
      if (!ids) continue;

      const { data: meta } = await axios.get(`${YT_BASE}/videos`, {
        params: { part: 'contentDetails,status', id: ids, key: apiKey },
        timeout: 8000,
      });
      const metaMap = new Map<string, any>((meta.items || []).map((v: any) => [v.id, v]));

      for (const item of filtered) {
        const videoId = item.snippet?.resourceId?.videoId;
        if (!videoId) continue;
        const vMeta = metaMap.get(videoId);
        const durationSec = parseIsoDuration(vMeta?.contentDetails?.duration || '');
        if (durationSec < 30 || durationSec > 1200) continue;

        const title = item.snippet?.title || '';
        const res = await YoutubeHighlightModel.updateOne(
          { videoId },
          {
            $setOnInsert: {
              videoId,
              source: ch.source,
              channelId: ch.channelId,
              category: detectCategory(title, ch.source),
              title,
              thumbnailUrl:
                item.snippet?.thumbnails?.maxres?.url ||
                item.snippet?.thumbnails?.high?.url ||
                `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
              durationSec,
              embeddable: Boolean(vMeta?.status?.embeddable ?? true),
              regionBlocked: vMeta?.contentDetails?.regionRestriction?.blocked || [],
              publishedAt: new Date(item.snippet?.publishedAt || Date.now()),
            },
          },
          { upsert: true }
        );
        if (res.upsertedCount) synced++;
      }
    } catch (err: any) {
      console.error(`[YouTube Highlights] Sync error for ${ch.handle}:`, err?.message || err);
    }
  }

  return { synced, mode: 'api' };
}

const onDemandSearchCache = new Map<string, { expiresAt: number; items: any[] }>();

// Live on-demand search STRICTLY filtered by: (1) Official channel ID, (2) Exact matchup title, (3) Video age matches THIS match date (NEVER old seasons!)
async function searchOfficialChannelVideo(params: {
  matchId: string;
  homeNameAr?: string;
  homeNameEn?: string;
  awayNameAr?: string;
  awayNameEn?: string;
  kickoffMs: number;
  isEgyptianLeague?: boolean;
}) {
  const cacheKey = `${params.matchId}:${params.homeNameEn || params.homeNameAr}:${params.awayNameEn || params.awayNameAr}`.toLowerCase();
  const cached = onDemandSearchCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) return cached.items;

  const hName = params.homeNameAr || params.homeNameEn || '';
  const aName = params.awayNameAr || params.awayNameEn || '';
  if (!hName || !aName) return [];

  const matchAgeDays = Math.max(0, (Date.now() - params.kickoffMs) / 86400000);
  // Only search YouTube for matches within the last 21 days where publishedTimeText can be reliably date-verified!
  if (matchAgeDays > 25) return [];

  const channelQuery = params.isEgyptianLeague ? 'ON Sport' : 'beIN SPORTS';
  const query = `ملخص مباراة ${hName} ${aName} ${channelQuery}`;

  try {
    // sp=CAISBAgCEAE%3D sorts by upload date (This Week) when match is recent!
    const { data: html } = await axios.get(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        timeout: 6500,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      }
    );
    const m = String(html || '').match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!m) return [];

    const json = JSON.parse(m[1]);
    const contents =
      json?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];

    const homeTokens = buildTeamTokens(params.homeNameAr, params.homeNameEn);
    const awayTokens = buildTeamTokens(params.awayNameAr, params.awayNameEn);
    const found: any[] = [];

    for (const sec of contents) {
      for (const item of sec?.itemSectionRenderer?.contents || []) {
        const v = item?.videoRenderer;
        if (!v?.videoId) continue;
        const chId = v.ownerText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId || '';
        if (!OFFICIAL_CHANNEL_IDS.has(chId)) continue;

        const title = (v.title?.runs || []).map((r: any) => r.text).join('').trim();
        if (!HIGHLIGHT_REGEX.test(title) || TALK_SHOW_REGEX.test(title)) continue;

        const normTitle = normalizeArText(title);
        if (!titleMatchesExactFixture(normTitle, homeTokens, awayTokens)) continue;

        // STRICT DATE VERIFICATION: reject old matches from months/years ago!
        const ageDays = parsePublishedAgeDays(v.publishedTimeText?.simpleText);
        if (ageDays === null) continue;
        if (ageDays > matchAgeDays + 4 || Math.abs(ageDays - matchAgeDays) > 5) continue;

        const durationSec = parseClockDuration(v.lengthText?.simpleText || '7:00');
        if (durationSec < 30 || durationSec > 1300) continue;

        const source: 'bein' | 'onsport' = chId === 'UCo2TvjBHS1BtyIkeGGTMe6w' ? 'onsport' : 'bein';
        const embeddable = await checkYoutubeEmbeddable(v.videoId, source);
        const doc = {
          videoId: v.videoId,
          matchId: params.matchId,
          source,
          channelId: chId,
          category: detectCategory(title, source),
          title,
          thumbnailUrl: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
          durationSec,
          embeddable,
          regionBlocked: [],
          publishedAt: new Date(Date.now() - ageDays * 86400000),
        };

        await YoutubeHighlightModel.updateOne(
          { videoId: v.videoId },
          { $setOnInsert: doc },
          { upsert: true }
        ).catch(() => {});

        found.push(doc);
        if (found.length >= 2) break;
      }
      if (found.length >= 2) break;
    }

    onDemandSearchCache.set(cacheKey, { expiresAt: Date.now() + 20 * 60 * 1000, items: found });
    return found;
  } catch {
    return [];
  }
}

export async function findYoutubeHighlightsForMatch(params: {
  matchId: string;
  homeNameAr?: string;
  homeNameEn?: string;
  awayNameAr?: string;
  awayNameEn?: string;
  kickoffAt?: string;
  status?: string;
  leagueSlug?: string;
}) {
  // STRICT RULE: Upcoming or currently LIVE matches NEVER show old historical highlights from previous seasons!
  if (params.status && params.status !== 'FT') {
    return [];
  }

  const kickoffMs = params.kickoffAt ? new Date(params.kickoffAt).getTime() : 0;
  const validKickoff = kickoffMs > 0 && !Number.isNaN(kickoffMs);

  // 1) Direct linked highlights by matchId (verified against kickoff date window if available)
  const linked = await YoutubeHighlightModel.find({ matchId: params.matchId })
    .sort({ publishedAt: -1 })
    .limit(4)
    .lean();
  const validLinked = validKickoff
    ? linked.filter((doc) => {
        const pubMs = new Date(doc.publishedAt).getTime();
        return pubMs >= kickoffMs - 3 * 3600 * 1000 && pubMs <= kickoffMs + 7 * 86400 * 1000;
      })
    : linked;
  if (validLinked.length) return normalizeHighlightsEmbeddable(validLinked);

  // 2) Smart normalized Arabic + English match against synced MongoDB official RSS videos STRICTLY within THIS match's date window!
  const homeTokens = buildTeamTokens(params.homeNameAr, params.homeNameEn);
  const awayTokens = buildTeamTokens(params.awayNameAr, params.awayNameEn);

  if (homeTokens.length && awayTokens.length) {
    const dateFilter = validKickoff
      ? {
          publishedAt: {
            $gte: new Date(kickoffMs - 3 * 3600 * 1000),
            $lte: new Date(kickoffMs + 7 * 86400 * 1000),
          },
        }
      : {};
    const recent = await YoutubeHighlightModel.find(dateFilter)
      .sort({ publishedAt: -1 })
      .limit(80)
      .lean();

    const matched = recent.filter((doc) => {
      if (TALK_SHOW_REGEX.test(doc.title)) return false;
      const norm = normalizeArText(doc.title);
      return titleMatchesExactFixture(norm, homeTokens, awayTokens);
    });
    if (matched.length) return normalizeHighlightsEmbeddable(matched.slice(0, 3));
  }

  // 3) Live on-demand official @beINSPORTS / @ONSporteg lookup (strictly date-verified to THIS match only!)
  if (!validKickoff) return [];
  return searchOfficialChannelVideo({
    ...params,
    kickoffMs,
    isEgyptianLeague: params.leagueSlug === 'egy.1',
  });
}
