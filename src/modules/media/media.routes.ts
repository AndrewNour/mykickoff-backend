import { Router, Request, Response } from 'express';
import axios from 'axios';
import { transfermarktAdapter } from '../../providers/transfermarkt.adapter';
import { build365AthletePhotoUrl, search365Athlete } from '../../providers/scores365.service';

const router = Router();

interface CachedPhoto {
  buffer: Buffer;
  contentType: string;
  expiresAt: number;
}

const photoCache = new Map<string, CachedPhoto>();

const WIKI_HEADERS = { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com; contact@mykickoff.com)' };

function stripDiacritics(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function isPlaceholderUrl(url?: string): boolean {
  if (!url) return true;
  const u = url.toLowerCase();
  return (
    u.includes('default.jpg') ||
    u.includes('default-team-logo') ||
    u.includes('no_image') ||
    u.includes('no_photo') ||
    u.includes('placeholder') ||
    u.includes('silhouette') ||
    u.includes('question_book') ||
    u.includes('flag_of_') ||
    u.includes('kit_body') ||
    (u.endsWith('.svg.png') && u.includes('symbol'))
  );
}

function isValidFootballPersonPage(
  title: string,
  description: string,
  extract: string,
  targetName: string,
  role = 'player'
): boolean {
  const normTitle = stripDiacritics(title);
  const normTarget = stripDiacritics(targetName);
  const nameTokens = normTarget.split(/\s+/).filter((t) => t.length >= 2);
  if (!nameTokens.length) return false;

  // Surname (or primary single name) MUST appear in Wikipedia page title!
  const surname = nameTokens[nameTokens.length - 1];
  const hasSurname = normTitle.includes(surname);
  const matchedTokens = nameTokens.filter((tok) => normTitle.includes(tok)).length;
  if (!hasSurname && matchedTokens < Math.min(2, nameTokens.length)) return false;

  const text = `${description} ${extract}`.toLowerCase();
  const isFootball =
    /\b(footballer|football player|soccer player|football manager|football coach|head coach|goalkeeper|midfielder|defender|forward|striker|winger|full-back|centre-back|premier league|la liga|serie a|bundesliga|ligue 1|champions league|fifa|uefa|fc\b|sc\b|national football team)\b/i.test(
      text
    );
  if (!isFootball) return false;

  // Reject historical monarchs / non-sport figures
  const isHistoricalTrap = /\b(king of|monarch|emperor|queen of|duke of|painter|composer|politician|bishop|1[45678]\d\d)\b/i.test(
    description.toLowerCase()
  );
  if (isHistoricalTrap) return false;

  // CRITICAL HOMONYM GUARD: For active players, NEVER return a retired legend or manager sharing the same name!
  if (role === 'player') {
    const isRetiredOrManager =
      /\b(retired|former\s+\w*\s*(footballer|football player|soccer player|professional footballer|international)|is a\s+[\w\s-]+football manager|is a\s+[\w\s-]+head coach|was a\s+[\w\s-]+footballer)\b/i.test(
        text
      );
    const bornTooOld = /\bborn\b[^.]{0,35}\b19[34567]\d\b/.test(extract) || /\(\s*19[34567]\d\s*[–-]/.test(extract);
    if ((isRetiredOrManager && !/\bplays as\b/i.test(extract)) || bornTooOld) {
      return false;
    }
  }
  return true;
}

function buildInitialsSvg(name: string, accentA = '#2563eb', accentB = '#84cc16'): Buffer {
  const parts = (name || 'MK').trim().split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accentA}"/>
        <stop offset="100%" stop-color="${accentB}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="60" fill="url(#g)"/>
    <text x="60" y="72" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="40" font-weight="800" fill="#ffffff">${initials || 'MK'}</text>
  </svg>`;
  return Buffer.from(svg, 'utf-8');
}

function buildShieldSvg(label: string, colorA = '#1d4ed8', colorB = '#0f172a'): Buffer {
  const short = (label || 'FC')
    .replace(/[^A-Za-z0-9\u0600-\u06FF\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${colorA}"/>
        <stop offset="100%" stop-color="${colorB}"/>
      </linearGradient>
    </defs>
    <path d="M60 8 L104 24 V60 C104 88 84 106 60 114 C36 106 16 88 16 60 V24 Z" fill="url(#sg)" stroke="#84cc16" stroke-width="4"/>
    <text x="60" y="70" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="900" fill="#ffffff">${short || 'FC'}</text>
  </svg>`;
  return Buffer.from(svg, 'utf-8');
}

async function downloadImg(url: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!url || isPlaceholderUrl(url)) return null;
  try {
    const res = await axios.get(url, {
      responseType: 'arraybuffer',
      headers: WIKI_HEADERS,
      timeout: 3200,
    });
    const buf = Buffer.from(res.data);
    if (buf.byteLength < 700) return null;
    const ct = String(res.headers['content-type'] || 'image/jpeg');
    if (!ct.startsWith('image/')) return null;
    return { buffer: buf, contentType: ct };
  } catch {
    return null;
  }
}

async function fetchValidatedWikiPersonThumb(rawName: string, role: string): Promise<string | null> {
  const candidates =
    role === 'coach'
      ? [rawName, `${rawName} (footballer)`, `${rawName} (football manager)`]
      : [rawName, `${rawName} (footballer)`];

  for (const title of candidates) {
    try {
      const slug = encodeURIComponent(title.replace(/\s+/g, '_'));
      const { data } = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
        headers: WIKI_HEADERS,
        timeout: 2600,
      });
      const thumb = data?.thumbnail?.source;
      if (
        thumb &&
        !isPlaceholderUrl(thumb) &&
        isValidFootballPersonPage(data?.title || '', data?.description || '', data?.extract || '', rawName, role)
      ) {
        return thumb;
      }
    } catch {
      // try next candidate
    }
  }

  // Fallback to Wikipedia search with STRICT surname + football + active-player validation
  try {
    const suffix = role === 'coach' ? 'football manager' : 'footballer';
    const { data } = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        generator: 'search',
        gsrsearch: `${rawName} ${suffix}`,
        gsrlimit: 4,
        prop: 'pageimages|description|extracts',
        exintro: 1,
        explaintext: 1,
        exsentences: 2,
        piprop: 'thumbnail',
        pithumbsize: 260,
        format: 'json',
      },
      headers: WIKI_HEADERS,
      timeout: 2800,
    });
    const pages = Object.values(data?.query?.pages || {}) as any[];
    pages.sort((a, b) => (a.index || 99) - (b.index || 99));
    for (const p of pages) {
      const src = p?.thumbnail?.source;
      if (
        src &&
        !isPlaceholderUrl(src) &&
        isValidFootballPersonPage(p?.title || '', p?.description || '', p?.extract || '', rawName, role)
      ) {
        return src;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchTheSportsDbPlayerThumb(name: string, clubHint?: string): Promise<string | null> {
  try {
    const { data } = await axios.get(
      `https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(name)}`,
      { timeout: 3000 }
    );
    const list: any[] = data?.player || [];
    const normTarget = stripDiacritics(name);
    const tokens = normTarget.split(/\s+/).filter((t) => t.length >= 2);
    const surname = tokens[tokens.length - 1] || normTarget;

    const soccerCandidates = list.filter((p) => {
      const sport = String(p.strSport || '').toLowerCase();
      const pName = stripDiacritics(p.strPlayer || '');
      if (!(sport === 'soccer' || sport === 'football' || !sport) || !pName.includes(surname)) return false;
      // Reject retired legends from TheSportsDB!
      const teamLower = String(p.strTeam || '').toLowerCase();
      if (teamLower.includes('_retired') || teamLower === 'retired') return false;
      const birthYear = parseInt(String(p.dateBorn || '').slice(0, 4), 10);
      if (birthYear > 1900 && birthYear < 1982) return false;
      return true;
    });

    let match = soccerCandidates[0];
    if (clubHint && soccerCandidates.length > 0) {
      const hintNorm = stripDiacritics(clubHint);
      const hintWords = hintNorm.split(/\s+/).filter((w) => w.length >= 4);
      const exactClub = soccerCandidates.find((p) => {
        const t = stripDiacritics(p.strTeam || '');
        return t && (t.includes(hintNorm) || hintNorm.includes(t) || hintWords.some((w) => t.includes(w)));
      });
      if (exactClub) match = exactClub;
      else if (soccerCandidates.length > 1) return null; // avoid picking wrong homonym if club doesn't match
    }
    const url = match?.strCutout || match?.strThumb;
    if (url && !isPlaceholderUrl(url)) return url;
  } catch {
    // ignore
  }
  return null;
}

async function fetchWikiSummaryThumb(title: string, allowSvg = true): Promise<string | null> {
  try {
    const slug = encodeURIComponent(title.replace(/\s+/g, '_'));
    const { data } = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
      headers: WIKI_HEADERS,
      timeout: 4000,
    });
    const src = data?.thumbnail?.source || data?.originalimage?.source;
    if (!src || isPlaceholderUrl(src)) return null;
    if (!allowSvg && /\.svg(\.png)?(\?|$)|logo/i.test(src)) return null;
    return src;
  } catch {
    return null;
  }
}

// GET /api/media/player-photo?name=Gustav+Isaksen&club=Al+Ittihad+Alexandria&role=coach|player&s365Id=...&s365Ver=...
router.get('/player-photo', async (req: Request, res: Response) => {
  const rawName = String(req.query.name || '').trim();
  const clubHint = String(req.query.club || '').trim();
  const role = String(req.query.role || 'player').toLowerCase();
  const s365Id = String(req.query.s365Id || '').replace(/[^0-9]/g, '');
  const s365Ver = String(req.query.s365Ver || '1').replace(/[^0-9]/g, '') || '1';
  const cacheKey = `person:v6:${role}:${s365Id || rawName.toLowerCase()}:${clubHint.toLowerCase()}`;

  const hit = photoCache.get(cacheKey);
  if (hit && Date.now() < hit.expiresAt) {
    res.setHeader('Content-Type', hit.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800');
    res.send(hit.buffer);
    return;
  }

  let img: { buffer: Buffer; contentType: string } | null = null;

  // 0. DIRECT 365Scores Official HD Athlete/Coach Portrait (~150ms, 100% genuine, zero homonym collisions!)
  if (s365Id) {
    img = await downloadImg(build365AthletePhotoUrl(s365Id, s365Ver));
  }

  if (!img && rawName) {
    // 1. FAST (~180ms, zero 429 rate limits!): 365Scores Global Search with clubHint disambiguation (covers Egyptian, Arab, CAF, young European stars & coaches!)
    const s365Hit = await search365Athlete(rawName, { clubHint: clubHint || undefined, isCoach: role === 'coach' });
    if (s365Hit?.photoUrl && s365Hit.imageVersion > 0) {
      const candidate = await downloadImg(s365Hit.photoUrl);
      // Reject 365Scores default silhouette (~3KB generic PNG) if too small
      if (candidate && candidate.buffer.byteLength > 4500) {
        img = candidate;
      }
    }

    // 2. FAST (~150ms): Strictly validated Wikipedia lookup (active-player guard rejects retired legends & pre-1980 homonyms!)
    if (!img) {
      const wikiUrl = await fetchValidatedWikiPersonThumb(rawName, role);
      if (wikiUrl) img = await downloadImg(wikiUrl);
    }

    // 3. TheSportsDB active soccer player cutout/portrait (rejects retired / pre-1982 & verifies clubHint!)
    if (!img && role !== 'coach') {
      const sdbUrl = await fetchTheSportsDbPlayerThumb(rawName, clubHint || undefined);
      if (sdbUrl) img = await downloadImg(sdbUrl);
    }

    // 4. Transfermarkt live portrait fallback (capped at 2.6s!)
    if (!img) {
      try {
        const tmUrl = await Promise.race([
          role === 'coach'
            ? transfermarktAdapter.getCoachPortraitUrl(rawName)
            : transfermarktAdapter.getPlayerPortraitUrl(rawName, clubHint || undefined),
          new Promise<null>((r) => setTimeout(() => r(null), 2600)),
        ]);
        if (tmUrl && !isPlaceholderUrl(tmUrl)) {
          img = await downloadImg(tmUrl);
        }
      } catch {
        // ignore
      }
    }
  }

  if (img) {
    photoCache.set(cacheKey, { ...img, expiresAt: Date.now() + 24 * 3600 * 1000 });
    res.setHeader('Content-Type', img.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800');
    res.send(img.buffer);
    return;
  }

  const fallbackBuf = buildInitialsSvg(rawName);
  photoCache.set(cacheKey, {
    buffer: fallbackBuf,
    contentType: 'image/svg+xml',
    expiresAt: Date.now() + 1800 * 1000,
  });
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=600');
  res.send(fallbackBuf);
});

// GET /api/media/team-logo?name=Al+Ahly&tmId=7
router.get('/team-logo', async (req: Request, res: Response) => {
  const rawName = String(req.query.name || '').trim();
  const tmId = String(req.query.tmId || '').replace(/[^0-9]/g, '');
  const cacheKey = `team:v2:${tmId || rawName.toLowerCase()}`;

  const hit = photoCache.get(cacheKey);
  if (hit && Date.now() < hit.expiresAt) {
    res.setHeader('Content-Type', hit.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(hit.buffer);
    return;
  }

  let img: { buffer: Buffer; contentType: string } | null = null;

  // 1. Direct Transfermarkt official club crest by tmId (instant & 100% genuine!)
  if (tmId) {
    img = await downloadImg(`https://tmssl.akamaized.net/images/wappen/head/${tmId}.png`);
  }

  // 2. TheSportsDB Soccer team badge lookup
  if (!img && rawName) {
    try {
      const { data } = await axios.get(
        `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(rawName)}`,
        { timeout: 4500 }
      );
      const team = (data?.teams || []).find((t: any) => String(t.strSport || '').toLowerCase() === 'soccer') || data?.teams?.[0];
      const badge = team?.strBadge || team?.strLogo;
      if (badge) img = await downloadImg(badge);
    } catch {
      // ignore
    }
  }

  // 3. Dynamic Transfermarkt club search -> official crest (fixes CAF/Egyptian/global clubs cleanly!)
  if (!img && rawName) {
    try {
      const foundId = await transfermarktAdapter.findClubIdByName(rawName);
      if (foundId) {
        img = await downloadImg(`https://tmssl.akamaized.net/images/wappen/head/${foundId}.png`);
      }
    } catch {
      // ignore
    }
  }

  // 4. Wikipedia ONLY if image URL is clearly a crest/logo (NEVER grab a player face photo!)
  if (!img && rawName) {
    const thumb = await fetchWikiSummaryThumb(rawName);
    if (thumb && /logo|crest|badge|emblem|shield|wappen|\.svg/i.test(thumb)) {
      img = await downloadImg(thumb);
    }
  }

  if (img) {
    photoCache.set(cacheKey, { ...img, expiresAt: Date.now() + 24 * 3600 * 1000 });
    res.setHeader('Content-Type', img.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(img.buffer);
    return;
  }

  const shieldBuf = buildShieldSvg(rawName || 'FC');
  photoCache.set(cacheKey, {
    buffer: shieldBuf,
    contentType: 'image/svg+xml',
    expiresAt: Date.now() + 3600 * 1000,
  });
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(shieldBuf);
});

const VERIFIED_LEAGUE_LOGOS: Record<string, string[]> = {
  'egy.1': [
    'https://tmssl.akamaized.net/images/logo/header/egy1.png',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Egyptian_Premier_League_logo_2026.svg/330px-Egyptian_Premier_League_logo_2026.svg.png',
  ],
  'caf.confed': [
    'https://upload.wikimedia.org/wikipedia/en/5/50/CAF-Confederation-Cup.png',
  ],
  'ksa.kings.cup': ['https://tmssl.akamaized.net/images/logo/header/sakc.png'],
  'fifa.intercontinental_cup': ['https://a.espncdn.com/i/leaguelogos/soccer/500/1932.png'],
  'global.gulf_cup': ['https://a.espncdn.com/i/leaguelogos/soccer/500/2243.png'],
  'fr.supercup': ['https://tmssl.akamaized.net/images/logo/header/fr1.png'],
  'fr.leaguecup': ['https://tmssl.akamaized.net/images/logo/header/frl.png'],
  'uefa.u19': ['https://tmssl.akamaized.net/images/logo/header/u19e.png'],
};

// GET /api/media/league-logo?slug=caf.confed&tmCode=afcc&name=CAF+Confederation+Cup
router.get('/league-logo', async (req: Request, res: Response) => {
  const slug = String(req.query.slug || '').trim().toLowerCase();
  const tmCode = String(req.query.tmCode || '').replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase();
  const rawName = String(req.query.name || slug || 'League').trim();
  const cacheKey = `league:v2:${tmCode || slug || rawName.toLowerCase()}`;

  const hit = photoCache.get(cacheKey);
  if (hit && Date.now() < hit.expiresAt) {
    res.setHeader('Content-Type', hit.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(hit.buffer);
    return;
  }

  let img: { buffer: Buffer; contentType: string } | null = null;

  // 1. Direct Transfermarkt official competition logo by tmCode (instant HTTP 200!)
  if (tmCode) {
    img = await downloadImg(`https://tmssl.akamaized.net/images/logo/header/${tmCode}.png`);
  }

  // 2. Verified competition logos map by slug
  if (!img && slug && VERIFIED_LEAGUE_LOGOS[slug]) {
    for (const candidateUrl of VERIFIED_LEAGUE_LOGOS[slug]) {
      img = await downloadImg(candidateUrl);
      if (img) break;
    }
  }

  // 3. Wikipedia exact title ONLY for official logo/emblem (never vintage team photos!)
  if (!img && rawName) {
    const thumb = await fetchWikiSummaryThumb(rawName);
    if (thumb && /logo|cup|trophy|badge|emblem|crest|\.svg|\.png/i.test(thumb)) {
      img = await downloadImg(thumb);
    }
  }

  if (img) {
    photoCache.set(cacheKey, { ...img, expiresAt: Date.now() + 24 * 3600 * 1000 });
    res.setHeader('Content-Type', img.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(img.buffer);
    return;
  }

  const shieldBuf = buildShieldSvg(rawName, '#0284c7', '#1e293b');
  photoCache.set(cacheKey, {
    buffer: shieldBuf,
    contentType: 'image/svg+xml',
    expiresAt: Date.now() + 3600 * 1000,
  });
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(shieldBuf);
});

// GET /api/media/stadium-photo?name=Stamford+Bridge
router.get('/stadium-photo', async (req: Request, res: Response) => {
  const rawName = String(req.query.name || '').trim();
  const cacheKey = `stadium:v1:${rawName.toLowerCase()}`;

  const hit = photoCache.get(cacheKey);
  if (hit && Date.now() < hit.expiresAt) {
    res.setHeader('Content-Type', hit.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(hit.buffer);
    return;
  }

  let img: { buffer: Buffer; contentType: string } | null = null;

  if (rawName) {
    // Try specific stadium titles on Wikipedia (skip .svg logos -> prefer actual aerial/pitch .jpg photos!)
    const cleaned = rawName.replace(/^Spotify\s+/i, '').trim();
    const candidates = [`${cleaned} (stadium)`, cleaned, `${cleaned} Stadium`];
    for (const title of candidates) {
      const photoUrl = await fetchWikiSummaryThumb(title, false);
      if (photoUrl) {
        img = await downloadImg(photoUrl);
        if (img) break;
      }
    }

    // Fallback: Wikipedia search for football stadium real photo
    if (!img) {
      try {
        const { data } = await axios.get('https://en.wikipedia.org/w/api.php', {
          params: {
            action: 'query',
            generator: 'search',
            gsrsearch: `${cleaned} football stadium`,
            gsrlimit: 4,
            prop: 'pageimages',
            piprop: 'thumbnail',
            pithumbsize: 1000,
            format: 'json',
          },
          headers: WIKI_HEADERS,
          timeout: 4500,
        });
        const pages = Object.values(data?.query?.pages || {}) as any[];
        pages.sort((a, b) => (a.index || 99) - (b.index || 99));
        for (const p of pages) {
          const src = p?.thumbnail?.source;
          if (src && !isPlaceholderUrl(src) && !/\.svg(\.png)?(\?|$)|logo/i.test(src)) {
            img = await downloadImg(src);
            if (img) break;
          }
        }
      } catch {
        // ignore
      }
    }
  }

  if (img) {
    photoCache.set(cacheKey, { ...img, expiresAt: Date.now() + 24 * 3600 * 1000 });
    res.setHeader('Content-Type', img.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(img.buffer);
    return;
  }

  // Clean midnight pitch banner SVG fallback if stadium has no Wikipedia photo
  const bannerSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0b132b"/>
          <stop offset="50%" stop-color="#14532d"/>
          <stop offset="100%" stop-color="#0b0e14"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#bg)"/>
      <circle cx="600" cy="200" r="95" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4"/>
      <line x1="600" y1="20" x2="600" y2="380" stroke="rgba(255,255,255,0.22)" stroke-width="4"/>
      <rect x="40" y="20" width="1120" height="360" rx="12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4"/>
    </svg>`,
    'utf-8'
  );
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(bannerSvg);
});

export default router;
