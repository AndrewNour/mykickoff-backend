// Arabic-to-English Football Query Translator & Phonetic Transliterator
// Ensures Arabic queries like "ليونيل ميسي", "كريستيانو رونالدو", "عمر مرموش", "محمد صلاح", "الرجاء" work across ESPN & Transfermarkt!

const ARABIC_FOOTBALL_DICT: Record<string, string> = {
  // World Superstars
  'ليونيل ميسي': 'Lionel Messi',
  'ميسي': 'Lionel Messi',
  'كريستيانو رونالدو': 'Cristiano Ronaldo',
  'كريستيانو': 'Cristiano Ronaldo',
  'رونالدو': 'Cristiano Ronaldo',
  'محمد صلاح': 'Mohamed Salah',
  'صلاح': 'Mohamed Salah',
  'كيليان مبابي': 'Kylian Mbappe',
  'مبابي': 'Kylian Mbappe',
  'إيرلينغ هالاند': 'Erling Haaland',
  'ايرلينج هالاند': 'Erling Haaland',
  'هالاند': 'Erling Haaland',
  'لامين يامال': 'Lamine Yamal',
  'يامال': 'Lamine Yamal',
  'فينيسيوس جونيور': 'Vinicius Junior',
  'فينيسيوس': 'Vinicius Junior',
  'جود بيلينغهام': 'Jude Bellingham',
  'بيلينجهام': 'Jude Bellingham',
  'بيلينغهام': 'Jude Bellingham',
  'بوكايو ساكا': 'Bukayo Saka',
  'ساكا': 'Bukayo Saka',
  'كول بالمر': 'Cole Palmer',
  'بالمر': 'Cole Palmer',
  'بيدري': 'Pedri',
  'غافي': 'Gavi',
  'جافي': 'Gavi',
  'رافينيا': 'Raphinha',
  'رودري': 'Rodri',
  'عمر مرموش': 'Omar Marmoush',
  'مرموش': 'Omar Marmoush',
  'مارموش': 'Omar Marmoush',
  'أشرف حكيمي': 'Achraf Hakimi',
  'حكيمي': 'Achraf Hakimi',
  'كريم بنزيما': 'Karim Benzema',
  'بنزيما': 'Karim Benzema',
  'نيمار': 'Neymar',
  'روبرت ليفاندوفسكي': 'Robert Lewandowski',
  'ليفاندوفسكي': 'Robert Lewandowski',
  'هاري كين': 'Harry Kane',
  'كين': 'Harry Kane',
  'فيل فودين': 'Phil Foden',
  'فودين': 'Phil Foden',
  'كيفين دي بروين': 'Kevin De Bruyne',
  'دي بروين': 'Kevin De Bruyne',
  'لوكا مودريتش': 'Luka Modric',
  'مودريتش': 'Luka Modric',
  'لاوتارو مارتينيز': 'Lautaro Martinez',
  'لاوتارو': 'Lautaro Martinez',
  'فيكتور أوسيمين': 'Victor Osimhen',
  'أوسيمين': 'Victor Osimhen',
  'أنطوان غريزمان': 'Antoine Griezmann',
  'جريزمان': 'Antoine Griezmann',
  'جمال موسيالا': 'Jamal Musiala',
  'موسيالا': 'Jamal Musiala',
  'فلوريان فيرتز': 'Florian Wirtz',
  'فيرتز': 'Florian Wirtz',
  'ألكسندر إيزاك': 'Alexander Isak',
  'إيزاك': 'Alexander Isak',
  'برونو فيرنانديز': 'Bruno Fernandes',
  'فان دايك': 'Virgil van Dijk',
  'كورتوا': 'Thibaut Courtois',
  'دوناروما': 'Gianluigi Donnarumma',
  'أليسون': 'Alisson',
  'سواريز': 'Luis Suarez',
  'ديمبيلي': 'Ousmane Dembele',
  'عثمان ديمبيلي': 'Ousmane Dembele',
  'أوديجارد': 'Martin Odegaard',
  'أوديغارد': 'Martin Odegaard',
  'ديكلان رايس': 'Declan Rice',
  'رايس': 'Declan Rice',
  'فيرمين لوبيز': 'Fermin Lopez',
  'داني أولمو': 'Dani Olmo',
  'أولمو': 'Dani Olmo',
  'جوليان ألفاريز': 'Julian Alvarez',
  'ألفاريز': 'Julian Alvarez',
  'كفاراتسخيليا': 'Khvicha Kvaratskhelia',
  'رياض محرز': 'Riyad Mahrez',
  'محرز': 'Riyad Mahrez',
  'سالم الدوسري': 'Salem Al-Dawsari',
  'الدوسري': 'Salem Al-Dawsari',
  'إمام عاشور': 'Emam Ashour',
  'أحمد سيد زيزو': 'Zizo',
  'زيزو': 'Zizo',
  'وسام أبو علي': 'Wessam Abou Ali',
  'حسام حسن': 'Hossam Hassan',
  'إبراهيم عادل': 'Ibrahim Adel',
  'فيستون ماييلي': 'Fiston Mayele',
  'تريزيجيه': 'Trezeguet',
  'مصطفى محمد': 'Mostafa Mohamed',
  'محمد النني': 'Mohamed Elneny',
  // Major Clubs
  'ريال مدريد': 'Real Madrid',
  'برشلونة': 'Barcelona',
  'تشيلسي': 'Chelsea',
  'أرسنال': 'Arsenal',
  'ارسنال': 'Arsenal',
  'ليفربول': 'Liverpool',
  'مانشستر سيتي': 'Manchester City',
  'مانشستر يونايتد': 'Manchester United',
  'توتنهام': 'Tottenham Hotspur',
  'أستون فيلا': 'Aston Villa',
  'إنتر ميلان': 'Inter Milan',
  'انتر ميلان': 'Inter Milan',
  'ميلان': 'AC Milan',
  'يوفنتوس': 'Juventus',
  'نابولي': 'Napoli',
  'روما': 'AS Roma',
  'لاتسيو': 'Lazio',
  'بايرن ميونخ': 'Bayern Munich',
  'دورتموند': 'Borussia Dortmund',
  'باريس سان جيرمان': 'Paris Saint-Germain',
  'أتلتيكو مدريد': 'Atletico Madrid',
  'الأهلي': 'Al Ahly',
  'الزمالك': 'Zamalek',
  'بيراميدز': 'Pyramids',
  'الهلال': 'Al Hilal',
  'النصر': 'Al Nassr',
  'الاتحاد': 'Al Ittihad',
  'الرجاء': 'Raja Casablanca',
  'الوداد': 'Wydad',
  'الترجي': 'Esperance',
};

function normAr(s: string): string {
  return s
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

const NORMALIZED_DICT = new Map<string, string>(
  Object.entries(ARABIC_FOOTBALL_DICT).map(([k, v]) => [normAr(k), v])
);

const AR_CHAR_MAP: Record<string, string> = {
  ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh',
  د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's',
  ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'k',
  ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'o', ي: 'i',
  ئ: 'i', ؤ: 'o', ء: '',
};

export function hasArabicChars(str: string): boolean {
  return /[\u0600-\u06FF]/.test(str);
}

export function translateArabicFootballQuery(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  if (!hasArabicChars(trimmed)) return trimmed;

  const norm = normAr(trimmed);
  if (NORMALIZED_DICT.has(norm)) return NORMALIZED_DICT.get(norm)!;

  // Substring match (e.g. "ليونيل ميسي" or "محمد صلاح")
  for (const [k, v] of NORMALIZED_DICT.entries()) {
    if (norm.includes(k) || (norm.length >= 3 && k.includes(norm))) {
      return v;
    }
  }

  // Fallback phonetic transliteration so ANY Arabic football name is searchable!
  return norm
    .split('')
    .map((ch) => (AR_CHAR_MAP[ch] !== undefined ? AR_CHAR_MAP[ch] : ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
