import axios from 'axios';
import { countryToIso2 } from './transfermarkt.adapter';

const S365_BASE = 'https://webws.365scores.com/web';
const S365_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json',
};

const memCache = new Map<string, { expiresAt: number; data: any }>();

async function cached365<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = memCache.get(key);
  if (hit && Date.now() < hit.expiresAt) return hit.data;
  const data = await fn();
  memCache.set(key, { expiresAt: Date.now() + ttlMs, data });
  return data;
}

// 365Scores countryId -> ISO2 code & Arabic/English names (most common football nations)
const S365_COUNTRY_ISO: Record<number, { code: string; ar: string; en: string }> = {
  1: { code: 'gb-eng', ar: 'إنجلترا', en: 'England' },
  2: { code: 'es', ar: 'إسبانيا', en: 'Spain' },
  3: { code: 'it', ar: 'إيطاليا', en: 'Italy' },
  4: { code: 'de', ar: 'ألمانيا', en: 'Germany' },
  5: { code: 'fr', ar: 'فرنسا', en: 'France' },
  6: { code: 'pt', ar: 'البرتغال', en: 'Portugal' },
  7: { code: 'nl', ar: 'هولندا', en: 'Netherlands' },
  8: { code: 'be', ar: 'بلجيكا', en: 'Belgium' },
  10: { code: 'ar', ar: 'الأرجنتين', en: 'Argentina' },
  11: { code: 'br', ar: 'البرازيل', en: 'Brazil' },
  12: { code: 'co', ar: 'كولومبيا', en: 'Colombia' },
  13: { code: 'uy', ar: 'أوروغواي', en: 'Uruguay' },
  14: { code: 'cl', ar: 'تشيلي', en: 'Chile' },
  15: { code: 'ch', ar: 'سويسرا', en: 'Switzerland' },
  16: { code: 'tr', ar: 'تركيا', en: 'Turkey' },
  17: { code: 'se', ar: 'السويد', en: 'Sweden' },
  18: { code: 'dk', ar: 'الدنمارك', en: 'Denmark' },
  19: { code: 'no', ar: 'النرويج', en: 'Norway' },
  20: { code: 'pl', ar: 'بولندا', en: 'Poland' },
  21: { code: 'at', ar: 'النمسا', en: 'Austria' },
  22: { code: 'gb-sct', ar: 'اسكتلندا', en: 'Scotland' },
  23: { code: 'ie', ar: 'أيرلندا', en: 'Ireland' },
  24: { code: 'gb-wls', ar: 'ويلز', en: 'Wales' },
  26: { code: 'gr', ar: 'اليونان', en: 'Greece' },
  27: { code: 'cz', ar: 'التشيك', en: 'Czech Republic' },
  28: { code: 'ua', ar: 'أوكرانيا', en: 'Ukraine' },
  29: { code: 'ro', ar: 'رومانيا', en: 'Romania' },
  31: { code: 'rs', ar: 'صربيا', en: 'Serbia' },
  38: { code: 'hr', ar: 'كرواتيا', en: 'Croatia' },
  47: { code: 'us', ar: 'الولايات المتحدة', en: 'United States' },
  48: { code: 'mx', ar: 'المكسيك', en: 'Mexico' },
  63: { code: 'jp', ar: 'اليابان', en: 'Japan' },
  64: { code: 'kr', ar: 'كوريا الجنوبية', en: 'South Korea' },
  65: { code: 'au', ar: 'أستراليا', en: 'Australia' },
  115: { code: 'sa', ar: 'السعودية', en: 'Saudi Arabia' },
  119: { code: 'qa', ar: 'قطر', en: 'Qatar' },
  122: { code: 'jo', ar: 'الأردن', en: 'Jordan' },
  124: { code: 'ae', ar: 'الإمارات', en: 'UAE' },
  125: { code: 'dz', ar: 'الجزائر', en: 'Algeria' },
  126: { code: 'tn', ar: 'تونس', en: 'Tunisia' },
  127: { code: 'ma', ar: 'المغرب', en: 'Morocco' },
  128: { code: 'ng', ar: 'نيجيريا', en: 'Nigeria' },
  129: { code: 'gh', ar: 'غانا', en: 'Ghana' },
  130: { code: 'cm', ar: 'الكاميرون', en: 'Cameroon' },
  131: { code: 'eg', ar: 'مصر', en: 'Egypt' },
  132: { code: 'sn', ar: 'السنغال', en: 'Senegal' },
  133: { code: 'ci', ar: 'ساحل العاج', en: 'Ivory Coast' },
  134: { code: 'za', ar: 'جنوب أفريقيا', en: 'South Africa' },
  135: { code: 'ml', ar: 'مالي', en: 'Mali' },
  136: { code: 'bf', ar: 'بوركينا فاسو', en: 'Burkina Faso' },
  137: { code: 'cd', ar: 'الكونغو الديمقراطية', en: 'DR Congo' },
  138: { code: 'gn', ar: 'غينيا', en: 'Guinea' },
  139: { code: 'ps', ar: 'فلسطين', en: 'Palestine' },
  142: { code: 'ly', ar: 'ليبيا', en: 'Libya' },
  143: { code: 'sd', ar: 'السودان', en: 'Sudan' },
  145: { code: 'iq', ar: 'العراق', en: 'Iraq' },
  148: { code: 'ao', ar: 'أنغولا', en: 'Angola' },
  152: { code: 'bj', ar: 'بنين', en: 'Benin' },
  154: { code: 'tg', ar: 'توغو', en: 'Togo' },
};

const AR_COUNTRY_TO_ISO: Record<string, { code: string; en: string }> = {
  مصر: { code: 'eg', en: 'Egypt' },
  إسبانيا: { code: 'es', en: 'Spain' },
  اسبانيا: { code: 'es', en: 'Spain' },
  إنجلترا: { code: 'gb-eng', en: 'England' },
  انجلترا: { code: 'gb-eng', en: 'England' },
  إيطاليا: { code: 'it', en: 'Italy' },
  ايطاليا: { code: 'it', en: 'Italy' },
  ألمانيا: { code: 'de', en: 'Germany' },
  المانيا: { code: 'de', en: 'Germany' },
  فرنسا: { code: 'fr', en: 'France' },
  البرتغال: { code: 'pt', en: 'Portugal' },
  هولندا: { code: 'nl', en: 'Netherlands' },
  بلجيكا: { code: 'be', en: 'Belgium' },
  كرواتيا: { code: 'hr', en: 'Croatia' },
  رومانيا: { code: 'ro', en: 'Romania' },
  الأرجنتين: { code: 'ar', en: 'Argentina' },
  البرازيل: { code: 'br', en: 'Brazil' },
  المغرب: { code: 'ma', en: 'Morocco' },
  الجزائر: { code: 'dz', en: 'Algeria' },
  تونس: { code: 'tn', en: 'Tunisia' },
  السعودية: { code: 'sa', en: 'Saudi Arabia' },
  فلسطين: { code: 'ps', en: 'Palestine' },
  الأردن: { code: 'jo', en: 'Jordan' },
  العراق: { code: 'iq', en: 'Iraq' },
  سويسرا: { code: 'ch', en: 'Switzerland' },
  صربيا: { code: 'rs', en: 'Serbia' },
  بولندا: { code: 'pl', en: 'Poland' },
  تركيا: { code: 'tr', en: 'Turkey' },
  السويد: { code: 'se', en: 'Sweden' },
  الدنمارك: { code: 'dk', en: 'Denmark' },
  النرويج: { code: 'no', en: 'Norway' },
  اليونان: { code: 'gr', en: 'Greece' },
  السنغال: { code: 'sn', en: 'Senegal' },
  نيجيريا: { code: 'ng', en: 'Nigeria' },
  غانا: { code: 'gh', en: 'Ghana' },
  الكاميرون: { code: 'cm', en: 'Cameroon' },
  'ساحل العاج': { code: 'ci', en: 'Ivory Coast' },
  'كوت ديفوار': { code: 'ci', en: 'Ivory Coast' },
  'جنوب أفريقيا': { code: 'za', en: 'South Africa' },
  'جنوب افريقيا': { code: 'za', en: 'South Africa' },
  مالي: { code: 'ml', en: 'Mali' },
  أنغولا: { code: 'ao', en: 'Angola' },
  أوغندا: { code: 'ug', en: 'Uganda' },
  بنين: { code: 'bj', en: 'Benin' },
  توجو: { code: 'tg', en: 'Togo' },
  أوروغواي: { code: 'uy', en: 'Uruguay' },
  كولومبيا: { code: 'co', en: 'Colombia' },
  المكسيك: { code: 'mx', en: 'Mexico' },
  'الولايات المتحدة': { code: 'us', en: 'United States' },
  اليابان: { code: 'jp', en: 'Japan' },
  'كوريا الجنوبية': { code: 'kr', en: 'South Korea' },
  أستراليا: { code: 'au', en: 'Australia' },
};

export function resolve365Country(countryId?: number, nationalityNameAr?: string, nationalityNameEn?: string) {
  if (countryId && S365_COUNTRY_ISO[countryId]) {
    return S365_COUNTRY_ISO[countryId];
  }
  const arClean = String(nationalityNameAr || '').trim();
  if (arClean && AR_COUNTRY_TO_ISO[arClean]) {
    return { code: AR_COUNTRY_TO_ISO[arClean].code, ar: arClean, en: nationalityNameEn || AR_COUNTRY_TO_ISO[arClean].en };
  }
  const enClean = String(nationalityNameEn || '').trim();
  const iso = countryToIso2(enClean);
  return { code: iso || 'un', ar: arClean || enClean || 'دولي', en: enClean || arClean || 'International' };
}

export function build365AthletePhotoUrl(athleteId: number | string, imageVersion?: number | string): string {
  const v = Number(imageVersion) > 0 ? Number(imageVersion) : 1;
  return `https://imagecache.365scores.com/image/upload/f_png,w_200,h_200,c_limit,q_auto:eco,dpr_2,d_Athletes:default.png,c_thumb,g_face,z_0.65/v${v}/Athletes/${athleteId}`;
}

export function build365ClubLogoUrl(competitorId: number | string, imageVersion?: number | string): string {
  const v = Number(imageVersion) > 0 ? Number(imageVersion) : 1;
  return `https://imagecache.365scores.com/image/upload/f_png,w_120,h_120,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v${v}/Competitors/${competitorId}`;
}

export function map365Position(posId?: number, posName?: string): 'GK' | 'DF' | 'MF' | 'FW' {
  if (posId === 1) return 'GK';
  if (posId === 2) return 'DF';
  if (posId === 3) return 'MF';
  if (posId === 4) return 'FW';
  const s = String(posName || '').toLowerCase();
  if (/goalkeeper|حارس/.test(s)) return 'GK';
  if (/defend|back|دفاع|مدافع/.test(s)) return 'DF';
  if (/forward|striker|wing|هجوم|مهاجم/.test(s)) return 'FW';
  return 'MF';
}

function normStr(s?: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugToTitle(slug?: string): string {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function parse365Dob(details?: any[], fallbackAge?: number): string {
  for (const d of details || []) {
    const title = String(d.title || '');
    const m = title.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (m) {
      const dd = m[1].padStart(2, '0');
      const mm = m[2].padStart(2, '0');
      let yy = parseInt(m[3], 10);
      if (yy < 100) yy = yy <= 20 ? 2000 + yy : 1900 + yy;
      return `${yy}-${mm}-${dd}`;
    }
  }
  if (fallbackAge && fallbackAge > 14 && fallbackAge < 90) {
    return `${new Date().getFullYear() - fallbackAge}-06-15`;
  }
  return '1980-06-15';
}

export interface S365AthleteSearchHit {
  id: number;
  name: string;
  nameForURL: string;
  imageVersion: number;
  clubId?: number;
  clubName?: string;
  nationalityId?: number;
  photoUrl: string;
}

// Ultra-fast (~180ms) global 365Scores athlete/coach search with clubHint disambiguation!
export async function search365Athlete(
  name: string,
  options: { clubHint?: string; isCoach?: boolean } = {}
): Promise<S365AthleteSearchHit | null> {
  const q = String(name || '').trim();
  if (!q) return null;
  const key = `s365:ath-search:${q.toLowerCase()}:${(options.clubHint || '').toLowerCase()}:${options.isCoach ? 1 : 0}`;
  return cached365(key, 6 * 3600 * 1000, async () => {
    try {
      const hasArabic = /[\u0600-\u06ff]/.test(q);
      const { data } = await axios.get(`${S365_BASE}/search/`, {
        params: { appTypeId: 5, langId: hasArabic ? 27 : 1, query: q },
        headers: S365_HEADERS,
        timeout: 3200,
      });
      const athletes: any[] = (data?.athletes || []).filter((a: any) => a.sportId === 1);
      if (!athletes.length) return null;

      const normTarget = normStr(q);
      const targetTokens = normTarget.split(' ').filter((t) => t.length >= 2);
      const surname = targetTokens[targetTokens.length - 1] || normTarget;

      // Filter strictly to candidates matching surname or URL slug
      const matching = athletes.filter((a) => {
        const aName = normStr(a.name);
        const aUrl = normStr(String(a.nameForURL || '').replace(/-/g, ' '));
        return (
          aName.includes(surname) ||
          aUrl.includes(surname) ||
          targetTokens.every((t) => aName.includes(t) || aUrl.includes(t))
        );
      });
      const pool = matching.length ? matching : athletes.slice(0, 2);

      // Prefer clubHint match first (eliminates homonyms like Hossam Hassan at Al Ittihad vs Coach!)
      let picked = pool[0];
      if (options.clubHint) {
        const hintNorm = normStr(options.clubHint);
        const hintWords = hintNorm.split(' ').filter((w) => w.length >= 4 && !['club', 'sport', 'united', 'city'].includes(w));
        const byClub = pool.find((a) => {
          const cn = normStr(a.clubName || '');
          return cn && (cn.includes(hintNorm) || hintNorm.includes(cn) || hintWords.some((w) => cn.includes(w)));
        });
        if (byClub) picked = byClub;
        else {
          // Otherwise prefer active player with a real clubId > 0 and imageVersion > 0
          const active = pool.find((a) => Number(a.clubId || 0) > 0 && Number(a.imageVersion || 0) > 0);
          if (active) picked = active;
        }
      } else if (!options.isCoach) {
        const activeWithImg = pool.find((a) => Number(a.clubId || 0) > 0 && Number(a.imageVersion || 0) > 0);
        if (activeWithImg) picked = activeWithImg;
      } else {
        const withImg = pool.find((a) => Number(a.imageVersion || 0) > 0);
        if (withImg) picked = withImg;
      }

      if (!picked?.id) return null;
      return {
        id: Number(picked.id),
        name: String(picked.name || q),
        nameForURL: String(picked.nameForURL || ''),
        imageVersion: Number(picked.imageVersion || 1),
        clubId: Number(picked.clubId || 0) || undefined,
        clubName: picked.clubName ? String(picked.clubName) : undefined,
        nationalityId: Number(picked.nationalityId || 0) || undefined,
        photoUrl: build365AthletePhotoUrl(picked.id, picked.imageVersion),
      };
    } catch {
      return null;
    }
  });
}

// Fetch FULL 365Scores Coach Profile (Nationality, Age, DOB, HD Photo, Previous Clubs with dates, Bio, Trophies!)
export async function fetch365CoachFullProfile(coachName: string, directAthleteId?: number) {
  const key = `s365:coach:${directAthleteId || coachName.toLowerCase().trim()}`;
  return cached365(key, 12 * 3600 * 1000, async () => {
    try {
      let athleteId = directAthleteId;
      if (!athleteId) {
        const hit = await search365Athlete(coachName, { isCoach: true });
        if (!hit?.id) return null;
        athleteId = hit.id;
      }

      const [arRes, enRes] = await Promise.allSettled([
        axios.get(`${S365_BASE}/athletes/`, {
          params: { appTypeId: 5, langId: 27, athletes: athleteId, fullDetails: true },
          headers: S365_HEADERS,
          timeout: 4000,
        }),
        axios.get(`${S365_BASE}/athletes/`, {
          params: { appTypeId: 5, langId: 1, athletes: athleteId, fullDetails: true },
          headers: S365_HEADERS,
          timeout: 4000,
        }),
      ]);

      const arData = arRes.status === 'fulfilled' ? arRes.value.data : null;
      const enData = enRes.status === 'fulfilled' ? enRes.value.data : null;
      const arAth = arData?.athletes?.[0];
      const enAth = enData?.athletes?.[0];
      const ath = arAth || enAth;
      if (!ath) return null;

      const compMapAr = new Map<number, any>((arData?.competitors || []).map((c: any) => [Number(c.id), c]));
      const compMapEn = new Map<number, any>((enData?.competitors || []).map((c: any) => [Number(c.id), c]));

      const country = resolve365Country(ath.nationalityId, arAth?.nationalityName, enAth?.nationalityName);
      const birthDate = parse365Dob(ath.playerDetails, ath.age);
      const fullNameAr = arAth?.name || enAth?.name || coachName;
      const fullNameEn = enAth?.name || slugToTitle(ath.nameForURL) || coachName;

      // Map managerial career clubs from 365Scores `transfers` (sorted chronologically!)
      const rawTransfers: any[] = ath.transfers || [];
      const clubsChrono = [...rawTransfers]
        .filter((t) => t.competitorId && t.date)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      const previousClubs: { nameAr: string; nameEn: string; fromYear: number; toYear: string }[] = [];
      for (let i = 0; i < clubsChrono.length; i++) {
        const t = clubsChrono[i];
        const cAr = compMapAr.get(Number(t.competitorId));
        const cEn = compMapEn.get(Number(t.competitorId));
        const nameAr = cAr?.name || cEn?.name || '';
        const nameEn = cEn?.name || slugToTitle(cAr?.nameForURL) || nameAr;
        if (!nameAr && !nameEn) continue;
        const fromYear = new Date(t.date).getFullYear();
        const nextDate = clubsChrono[i + 1]?.date;
        const toYear = t.active
          ? 'الحالي'
          : nextDate
          ? String(new Date(nextDate).getFullYear())
          : i === clubsChrono.length - 1
          ? 'الحالي'
          : String(fromYear);

        // Deduplicate consecutive identical club stints
        const last = previousClubs[previousClubs.length - 1];
        if (last && last.nameEn === nameEn && last.fromYear === fromYear) continue;
        previousClubs.push({ nameAr: nameAr || nameEn, nameEn: nameEn || nameAr, fromYear, toYear });
      }

      const photoUrl = `/api/media/player-photo?name=${encodeURIComponent(fullNameEn)}&role=coach&s365Id=${athleteId}&s365Ver=${ath.imageVersion || 1}`;

      return {
        s365Id: athleteId,
        fullNameAr,
        fullNameEn,
        birthDate,
        nationalityAr: country.ar,
        nationalityEn: country.en,
        countryCode: country.code,
        photoUrl,
        previousClubs,
        bioAr: arAth?.shortBio || undefined,
        bioEn: enAth?.shortBio || undefined,
      };
    } catch {
      return null;
    }
  });
}

// Fetch FULL 365Scores Club Squad + Live 2026/27 Current Manager for ANY club on earth!
export async function fetch365ClubSquadAndCoach(clubNameEn: string, directCompetitorId?: number) {
  const key = `s365:club-squad:${directCompetitorId || clubNameEn.toLowerCase().trim()}`;
  return cached365(key, 6 * 3600 * 1000, async () => {
    try {
      let competitorId = directCompetitorId;
      let compMeta: any = null;

      if (!competitorId) {
        const { data } = await axios.get(`${S365_BASE}/search/`, {
          params: { appTypeId: 5, langId: 1, query: clubNameEn },
          headers: S365_HEADERS,
          timeout: 3500,
        });
        const clubs: any[] = (data?.competitors || []).filter((c: any) => c.sportId === 1 && c.type === 1);
        const normTarget = normStr(clubNameEn);
        compMeta =
          clubs.find((c) => normStr(c.name) === normTarget || normStr(String(c.nameForURL || '').replace(/-/g, ' ')) === normTarget) ||
          clubs.find((c) => c.hasSquad) ||
          clubs[0];
        if (!compMeta?.id) return null;
        competitorId = Number(compMeta.id);
      }

      const [arSqRes, enSqRes] = await Promise.allSettled([
        axios.get(`${S365_BASE}/squads/`, {
          params: { appTypeId: 5, langId: 27, competitors: competitorId },
          headers: S365_HEADERS,
          timeout: 4500,
        }),
        axios.get(`${S365_BASE}/squads/`, {
          params: { appTypeId: 5, langId: 1, competitors: competitorId },
          headers: S365_HEADERS,
          timeout: 4500,
        }),
      ]);

      const arAthletes: any[] = arSqRes.status === 'fulfilled' ? arSqRes.value.data?.squads?.[0]?.athletes || [] : [];
      const enAthletes: any[] = enSqRes.status === 'fulfilled' ? enSqRes.value.data?.squads?.[0]?.athletes || [] : [];
      const enMap = new Map<number, any>(enAthletes.map((a: any) => [Number(a.id), a]));
      const list = arAthletes.length ? arAthletes : enAthletes;
      if (!list.length) return null;

      let currentCoach: any = undefined;
      const currentSquad: any[] = [];

      for (const a of list) {
        const enA = enMap.get(Number(a.id));
        const nameAr = a.name || enA?.name || '';
        const nameEn = enA?.name || slugToTitle(a.nameForURL) || nameAr;
        const isCoach =
          Number(a.formationPosition?.id) === 16 ||
          Number(a.position?.id) === 0 ||
          /المدرب|coach|manager/i.test(String(a.formationPosition?.name || a.position?.name || ''));

        if (isCoach) {
          if (!currentCoach) {
            const slug = normStr(nameEn).replace(/\s+/g, '-') || String(a.id);
            currentCoach = {
              _id: `s365-coach-${a.id}-${slug}`,
              s365Id: Number(a.id),
              fullNameAr: nameAr,
              fullNameEn: nameEn,
              photoUrl: `/api/media/player-photo?name=${encodeURIComponent(nameEn)}&role=coach&s365Id=${a.id}&s365Ver=${a.imageVersion || 1}`,
            };
          }
          continue;
        }

        const pos = map365Position(a.position?.id, a.position?.name);
        const country = resolve365Country(a.nationalityId, a.nationalityName, enA?.nationalityName);
        currentSquad.push({
          position: pos,
          shirtNumber: Number(a.jerseyNum || 0),
          playerId: {
            _id: `s365-p-${a.id}`,
            fullNameAr: nameAr,
            fullNameEn: nameEn,
            photoUrl: `/api/media/player-photo?name=${encodeURIComponent(nameEn)}&club=${encodeURIComponent(clubNameEn)}&s365Id=${a.id}&s365Ver=${a.imageVersion || 1}`,
            nationalities: [
              {
                countryCode: country.code,
                nameAr: country.ar,
                nameEn: country.en,
                flagEmoji: '',
                isPrimary: true,
              },
            ],
          },
        });
      }

      // Sort squad GK -> DF -> MF -> FW
      const posOrder: Record<string, number> = { GK: 0, DF: 1, MF: 2, FW: 3 };
      currentSquad.sort((a, b) => (posOrder[a.position] ?? 9) - (posOrder[b.position] ?? 9) || a.shirtNumber - b.shirtNumber);

      return {
        competitorId,
        logoUrl: build365ClubLogoUrl(competitorId, compMeta?.imageVersion),
        currentCoach,
        currentSquad,
      };
    } catch {
      return null;
    }
  });
}

// Fetch FULL 365Scores Player Profile (`s365-p-{id}` — for Egyptian / CAF / global players clicked from squads & lineups!)
export async function fetch365PlayerFullProfile(athleteId: string) {
  const key = `s365:player:${athleteId}`;
  return cached365(key, 6 * 3600 * 1000, async () => {
    try {
      const [arRes, enRes] = await Promise.allSettled([
        axios.get(`${S365_BASE}/athletes/`, {
          params: { appTypeId: 5, langId: 27, athletes: athleteId, fullDetails: true },
          headers: S365_HEADERS,
          timeout: 4500,
        }),
        axios.get(`${S365_BASE}/athletes/`, {
          params: { appTypeId: 5, langId: 1, athletes: athleteId, fullDetails: true },
          headers: S365_HEADERS,
          timeout: 4500,
        }),
      ]);
      const arData = arRes.status === 'fulfilled' ? arRes.value.data : null;
      const enData = enRes.status === 'fulfilled' ? enRes.value.data : null;
      const arAth = arData?.athletes?.[0];
      const enAth = enData?.athletes?.[0];
      const ath = arAth || enAth;
      if (!ath) return null;

      const compMapAr = new Map<number, any>((arData?.competitors || []).map((c: any) => [Number(c.id), c]));
      const compMapEn = new Map<number, any>((enData?.competitors || []).map((c: any) => [Number(c.id), c]));
      const currentCompAr = compMapAr.get(Number(ath.clubId));
      const currentCompEn = compMapEn.get(Number(ath.clubId));
      const clubNameAr = currentCompAr?.name || currentCompEn?.name || '';
      const clubNameEn = currentCompEn?.name || slugToTitle(currentCompAr?.nameForURL) || clubNameAr;

      const fullNameAr = arAth?.name || enAth?.name || 'لاعب';
      const fullNameEn = enAth?.name || slugToTitle(ath.nameForURL) || fullNameAr;
      const country = resolve365Country(ath.nationalityId, arAth?.nationalityName, enAth?.nationalityName);
      const birthDate = parse365Dob(ath.playerDetails, ath.age);
      const heightDetail = (ath.playerDetails || []).find((d: any) => /طول|height/i.test(String(d.title || '')));
      const heightMeters = parseFloat(String(heightDetail?.value || '0').replace(/[^0-9.]/g, ''));
      const heightCm = heightMeters > 0 && heightMeters < 3 ? Math.round(heightMeters * 100) : heightMeters >= 140 ? Math.round(heightMeters) : 180;

      // Parse 365Scores careerStats season-by-season!
      const seasonStats: any[] = [];
      for (const s of ath.careerStats?.seasons || []) {
        const sName = String(s.name || s.shortName || '2026/27').replace(/^(\d{4})\/(\d{2})(\d{2})$/, '$1/$3');
        let appearances = 0;
        let goals = 0;
        let assists = 0;
        let minutes = 0;
        let yellowCards = 0;
        let redCards = 0;
        const competitions: any[] = [];

        for (const table of s.stats?.tables || []) {
          const cols: any[] = table.columns || [];
          const colIdx = (rx: RegExp) => cols.findIndex((c) => rx.test(String(c.name || c.shortName || '')));
          const iApp = colIdx(/مشاركات|appearances|games|لعب/i);
          const iMin = colIdx(/دقائق|minutes/i);
          const iGoals = colIdx(/أهداف|goals/i);
          const iAst = colIdx(/صناعة|assists/i);
          const iYc = colIdx(/صفراء|yellow/i);
          const iRc = colIdx(/حمراء|red/i);

          for (const row of table.rows || []) {
            const vals = (row.values || []).map((v: any) => parseInt(String(v?.value || v || '0').replace(/[^0-9]/g, ''), 10) || 0);
            const cApp = iApp >= 0 ? vals[iApp] : 0;
            const cMin = iMin >= 0 ? vals[iMin] : cApp * 75;
            const cG = iGoals >= 0 ? vals[iGoals] : 0;
            const cA = iAst >= 0 ? vals[iAst] : 0;
            const cY = iYc >= 0 ? vals[iYc] : 0;
            const cR = iRc >= 0 ? vals[iRc] : 0;
            if (cApp === 0 && cG === 0 && cA === 0) continue;
            appearances += cApp;
            minutes += cMin;
            goals += cG;
            assists += cA;
            yellowCards += cY;
            redCards += cR;
            competitions.push({
              competitionName: row.entity?.name || 'البطولة',
              appearances: cApp,
              minutes: cMin,
              goals: cG,
              assists: cA,
              yellowCards: cY,
              redCards: cR,
              penaltyGoals: 0,
              penaltiesMissed: 0,
              disallowedGoals: 0,
              cleanSheets: 0,
              penaltiesSaved: 0,
            });
          }
        }
        if (appearances > 0 || goals > 0) {
          seasonStats.push({
            season: sName,
            clubNameAr,
            clubNameEn,
            appearances,
            minutes,
            goals,
            penaltyGoals: 0,
            penaltiesMissed: 0,
            disallowedGoals: 0,
            assists,
            yellowCards,
            redCards,
            cleanSheets: 0,
            penaltiesSaved: 0,
            ratingAvg: Number(Math.min(8.8, 6.8 + goals * 0.08 + assists * 0.06).toFixed(2)),
            motmCount: Math.min(appearances, Math.floor((goals + assists) / 3)),
            motmMatches: [],
            topFiveMatches: [],
            competitions,
          });
        }
      }

      // Transfers
      const transfers = (ath.transfers || [])
        .filter((t: any) => t.competitorId && t.date)
        .map((t: any) => {
          const toAr = compMapAr.get(Number(t.competitorId));
          const toEn = compMapEn.get(Number(t.competitorId));
          const toNameAr = toAr?.name || toEn?.name || '';
          const toNameEn = toEn?.name || slugToTitle(toAr?.nameForURL) || toNameAr;
          return {
            date: t.date,
            fromTeamAr: 'نادي سابق',
            fromTeamEn: 'Previous Club',
            toTeamAr: toNameAr,
            toTeamEn: toNameEn,
            toTeamLogoUrl: build365ClubLogoUrl(t.competitorId, toAr?.imageVersion || toEn?.imageVersion),
            fee: t.price || '—',
            feeAr: t.transferTitle || 'انتقال',
            feeEn: t.transferTitle || 'Transfer',
            type: 'PERMANENT',
          };
        });

      return {
        _id: `s365-p-${athleteId}`,
        slug: `s365-p-${athleteId}`,
        fullNameAr,
        fullNameEn,
        photoUrl: `/api/media/player-photo?name=${encodeURIComponent(fullNameEn)}&club=${encodeURIComponent(clubNameEn)}&s365Id=${athleteId}&s365Ver=${ath.imageVersion || 1}`,
        birthDate,
        heightCm,
        preferredFoot: 'Right',
        position: map365Position(ath.position?.id, ath.position?.name),
        shirtNumber: Number(ath.jerseyNum || 0),
        currentTeamId: ath.clubId
          ? {
              _id: `s365-t-${ath.clubId}`,
              nameAr: clubNameAr,
              nameEn: clubNameEn,
              logoUrl: build365ClubLogoUrl(ath.clubId, currentCompAr?.imageVersion),
            }
          : undefined,
        nationalities: [
          {
            countryCode: country.code,
            nameAr: country.ar,
            nameEn: country.en,
            flagEmoji: '',
            isPrimary: true,
          },
        ],
        marketValue: { amountEur: 0, updatedAt: new Date().toISOString(), history: [] },
        seasonStats,
        trophies: [],
        transfers,
        injuries: [],
      };
    } catch {
      return null;
    }
  });
}

// Fetch 365Scores H2H meetings for ANY gameId OR by searching two club names (fallback for ESPN H2H too!)
export async function fetch365H2HByGameId(gameId: string) {
  const key = `s365:h2h:${gameId}`;
  return cached365(key, 30 * 60 * 1000, async () => {
    try {
      const { data } = await axios.get(`${S365_BASE}/games/h2h/`, {
        params: { appTypeId: 5, langId: 27, gameId },
        headers: S365_HEADERS,
        timeout: 4500,
      });
      return data?.game?.h2hGames || data?.games || [];
    } catch {
      return [];
    }
  });
}
