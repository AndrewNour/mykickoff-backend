import axios from 'axios';

export interface LiveArabicNewsItem {
  _id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  bodyAr: string;
  bodyEn: string;
  imageUrl: string;
  sourceName: string;
  sourceUrl: string;
  region: 'ARABIC';
  lang: 'ar';
  category: 'MATCH' | 'TRANSFER' | 'INJURY' | 'GENERAL';
  publishedAt: string;
}

const arabicArticleIndex = new Map<string, LiveArabicNewsItem>();
const fullArticleCache = new Map<string, { expiresAt: number; article: any }>();
let feedCache: { expiresAt: number; items: LiveArabicNewsItem[] } | null = null;

function decodeHtml(str: string): string {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return ' ';
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return ' ';
      }
    })
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;|&ldquo;|&rdquo;|&laquo;|&raquo;/g, '"')
    .replace(/&#39;|&apos;|&lsquo;|&rsquo;/g, "'")
    .replace(/&ndash;|&mdash;/g, '—')
    .replace(/&hellip;/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyNews(title: string): 'MATCH' | 'TRANSFER' | 'INJURY' | 'GENERAL' {
  if (/انتقال|صفقة|رحيل|تعاقد|عرض|سعر|عقد|تجديد|ميركاتو/.test(title)) return 'TRANSFER';
  if (/إصابة|اصابة|غياب|عملية|جراحة|علاج/.test(title)) return 'INJURY';
  if (/مباراة|فوز|هدف|دوري|كأس|قمة|تعادل|هزيمة/.test(title)) return 'MATCH';
  return 'GENERAL';
}

function isFootballRelevant(text: string): boolean {
  // Keep football/soccer stories cleanly focused
  if (/سلة|تنس|ملاكمة|فورمولا|سباحة|طائرة|يد|أولمبياد|مصارعة|غولف/.test(text) && !/قدم|دوري|كأس|نادي|مدرب|لاعب|مباراة|منتخب|أبطال/.test(text)) {
    return false;
  }
  return true;
}

async function fetch365ScoresArabicNews(): Promise<LiveArabicNewsItem[]> {
  try {
    const { data } = await axios.get('https://webws.365scores.com/web/news/', {
      params: { appTypeId: 5, langId: 27, sportId: 1 },
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      timeout: 4500,
    });
    const list: any[] = data?.news || [];
    const out: LiveArabicNewsItem[] = [];
    for (const item of list.slice(0, 14)) {
      const title = decodeHtml(item.title || '');
      const img = String(item.image || '').trim();
      const url = String(item.url || '').trim();
      if (!title || !img || img.includes('default')) continue;
      const id = `ar-365-${item.id}`;
      const cleanSummary = decodeHtml(item.description || '') || `تغطية حصرية: ${title} — تابع كافة التفاصيل والمستجدات الكروية عبر MyKickOff.`;
      const art: LiveArabicNewsItem = {
        _id: id,
        titleAr: title,
        titleEn: title,
        summaryAr: cleanSummary,
        summaryEn: cleanSummary,
        bodyAr: cleanSummary,
        bodyEn: cleanSummary,
        imageUrl: img,
        sourceName: '365Scores عربي',
        sourceUrl: url,
        region: 'ARABIC',
        lang: 'ar',
        category: classifyNews(title),
        publishedAt: item.publishDate ? new Date(item.publishDate).toISOString() : new Date().toISOString(),
      };
      arabicArticleIndex.set(id, art);
      out.push(art);
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchSkyNewsArabiaSport(): Promise<LiveArabicNewsItem[]> {
  try {
    const { data: xml } = await axios.get('https://www.skynewsarabia.com/rss/sport.xml', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      timeout: 4500,
    });
    const items = [...String(xml || '').matchAll(/<item>([\s\S]*?)<\/item>/g)];
    const out: LiveArabicNewsItem[] = [];
    for (let idx = 0; idx < items.length && out.length < 14; idx++) {
      const block = items[idx][1];
      const title = decodeHtml(block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
      const link = decodeHtml(block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '');
      const desc = decodeHtml(block.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '');
      const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '';
      const imgMatch =
        block.match(/<enclosure[^>]+url="([^"]+)"/i) ||
        block.match(/<media:content[^>]+url="([^"]+)"/i) ||
        block.match(/<media:thumbnail[^>]+url="([^"]+)"/i);
      const imageUrl = imgMatch?.[1] || '';
      if (!title || !imageUrl || !isFootballRelevant(`${title} ${desc}`)) continue;

      const slugId = link.match(/\/sport\/(\d+)/)?.[1] || String(idx + 1);
      const id = `ar-sky-${slugId}`;
      const art: LiveArabicNewsItem = {
        _id: id,
        titleAr: title,
        titleEn: title,
        summaryAr: desc || title,
        summaryEn: desc || title,
        bodyAr: desc || title,
        bodyEn: desc || title,
        imageUrl,
        sourceName: 'سكاي نيوز عربية',
        sourceUrl: link,
        region: 'ARABIC',
        lang: 'ar',
        category: classifyNews(title),
        publishedAt: pubDate && !Number.isNaN(new Date(pubDate).getTime()) ? new Date(pubDate).toISOString() : new Date().toISOString(),
      };
      arabicArticleIndex.set(id, art);
      out.push(art);
    }
    return out;
  } catch {
    return [];
  }
}

export async function fetchLiveArabicNews(): Promise<LiveArabicNewsItem[]> {
  if (feedCache && Date.now() < feedCache.expiresAt) return feedCache.items;

  const [n365, nSky] = await Promise.all([fetch365ScoresArabicNews(), fetchSkyNewsArabiaSport()]);
  const seen = new Set<string>();
  const combined: LiveArabicNewsItem[] = [];
  for (const item of [...n365, ...nSky]) {
    const key = item.titleAr.slice(0, 32);
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(item);
  }
  combined.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  feedCache = { expiresAt: Date.now() + 5 * 60 * 1000, items: combined };
  return combined;
}

// Fetch FULL multi-paragraph Arabic article body right inside /news/:id!
export async function fetchArabicArticleFull(id: string) {
  const hit = fullArticleCache.get(id);
  if (hit && Date.now() < hit.expiresAt) return hit.article;

  if (!arabicArticleIndex.has(id)) {
    await fetchLiveArabicNews();
  }
  const base = arabicArticleIndex.get(id);
  if (!base) return null;

  let paragraphs: string[] = [];
  if (base.sourceUrl) {
    try {
      const { data: html } = await axios.get(base.sourceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.9',
        },
        timeout: 4500,
      });
      const cleanedHtml = String(html || '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<nav[\s\S]*?<\/nav>/gi, '')
        .replace(/<footer[\s\S]*?<\/footer>/gi, '')
        .replace(/<header[\s\S]*?<\/header>/gi, '');

      const pMatches = [...cleanedHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
      const extracted = pMatches
        .map((m) => decodeHtml(m[1]))
        .filter(
          (p) =>
            p.length >= 45 &&
            /[\u0600-\u06FF]/.test(p) &&
            !/جميع الحقوق محفوظة|سياسة الخصوصية|ملفات تعريف الارتباط|اشترك في|تابعنا على|اقرأ أيضا|شاهد أيضا/i.test(p)
        );
      if (extracted.length >= 2) {
        paragraphs = extracted.slice(0, 12);
      }
    } catch {
      // fallback to clean RSS summary
    }
  }

  if (!paragraphs.length) {
    paragraphs = [base.summaryAr || base.titleAr];
  }

  const article = {
    ...base,
    byline: base.sourceName,
    paragraphs,
    paragraphsAr: paragraphs,
    paragraphsEn: paragraphs,
  };
  fullArticleCache.set(id, { expiresAt: Date.now() + 15 * 60 * 1000, article });
  return article;
}
