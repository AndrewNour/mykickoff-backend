export interface WorldLeagueDef {
  slug: string;
  espnSlug: string;
  nameAr: string;
  nameEn: string;
  shortName: string;
  countryCode: string;
  countryAr: string;
  countryEn: string;
  type: 'LEAGUE' | 'CUP';
  category: 'WORLD_CUPS' | 'EUROPE' | 'ARAB_AFRICA' | 'AMERICAS_ASIA';
  logoUrl: string;
  priority: number;
}

const espnLeagueLogo = (id: number) => `https://a.espncdn.com/i/leaguelogos/soccer/500/${id}.png`;

export const WORLD_LEAGUES_CATALOG: WorldLeagueDef[] = [
  // Top World & European Competitions
  { slug: 'eng.1', espnSlug: 'eng.1', nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League', shortName: 'EPL', countryCode: 'GB', countryAr: 'إنجلترا', countryEn: 'England', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(23), priority: 1 },
  { slug: 'uefa.champions', espnSlug: 'uefa.champions', nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', shortName: 'UCL', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(2), priority: 2 },
  { slug: 'esp.1', espnSlug: 'esp.1', nameAr: 'الدوري الإسباني', nameEn: 'La Liga', shortName: 'LAL', countryCode: 'ES', countryAr: 'إسبانيا', countryEn: 'Spain', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(15), priority: 3 },
  { slug: 'ita.1', espnSlug: 'ita.1', nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', shortName: 'SA', countryCode: 'IT', countryAr: 'إيطاليا', countryEn: 'Italy', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(12), priority: 4 },
  { slug: 'ger.1', espnSlug: 'ger.1', nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', shortName: 'BUN', countryCode: 'DE', countryAr: 'ألمانيا', countryEn: 'Germany', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(10), priority: 5 },
  { slug: 'fra.1', espnSlug: 'fra.1', nameAr: 'الدوري الفرنسي', nameEn: 'Ligue 1', shortName: 'L1', countryCode: 'FR', countryAr: 'فرنسا', countryEn: 'France', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(9), priority: 6 },

  // Arab & African Leagues & Cups (ALL verified official crests!)
  { slug: 'egy.1', espnSlug: 'egy.1', nameAr: 'الدوري المصري الممتاز', nameEn: 'Egyptian Premier League', shortName: 'EGY', countryCode: 'EG', countryAr: 'مصر', countryEn: 'Egypt', type: 'LEAGUE', category: 'ARAB_AFRICA', logoUrl: '/api/media/league-logo?slug=egy.1&tmCode=egy1&name=Egyptian+Premier+League', priority: 7 },
  { slug: 'ksa.1', espnSlug: 'ksa.1', nameAr: 'دوري روشن السعودي', nameEn: 'Saudi Pro League', shortName: 'SPL', countryCode: 'SA', countryAr: 'السعودية', countryEn: 'Saudi Arabia', type: 'LEAGUE', category: 'ARAB_AFRICA', logoUrl: espnLeagueLogo(2488), priority: 8 },
  { slug: 'ksa.kings.cup', espnSlug: 'ksa.kings.cup', nameAr: 'كأس خادم الحرمين الشريفين', nameEn: "Saudi King's Cup", shortName: 'KSC', countryCode: 'SA', countryAr: 'السعودية', countryEn: 'Saudi Arabia', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: '/api/media/league-logo?slug=ksa.kings.cup&tmCode=sakc&name=King+Cup+of+Champions', priority: 9 },
  { slug: 'caf.champions', espnSlug: 'caf.champions', nameAr: 'دوري أبطال أفريقيا', nameEn: 'CAF Champions League', shortName: 'CAFCL', countryCode: 'AF', countryAr: 'أفريقيا', countryEn: 'Africa', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: espnLeagueLogo(2391), priority: 10 },
  { slug: 'caf.confed', espnSlug: 'caf.confed', nameAr: 'كأس الكونفدرالية الأفريقية', nameEn: 'CAF Confederation Cup', shortName: 'CAFCC', countryCode: 'AF', countryAr: 'أفريقيا', countryEn: 'Africa', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: '/api/media/league-logo?slug=caf.confed&name=CAF+Confederation+Cup', priority: 11 },
  { slug: 'caf.nations', espnSlug: 'caf.nations', nameAr: 'كأس الأمم الأفريقية (AFCON)', nameEn: 'Africa Cup of Nations', shortName: 'AFCON', countryCode: 'AF', countryAr: 'أفريقيا', countryEn: 'Africa', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: espnLeagueLogo(76), priority: 12 },
  { slug: 'afc.champions', espnSlug: 'afc.champions', nameAr: 'دوري أبطال آسيا للنخبة', nameEn: 'AFC Champions League Elite', shortName: 'ACL', countryCode: 'AS', countryAr: 'آسيا', countryEn: 'Asia', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: espnLeagueLogo(2200), priority: 13 },
  { slug: 'global.gulf_cup', espnSlug: 'global.gulf_cup', nameAr: 'كأس الخليج العربي', nameEn: 'Arabian Gulf Cup', shortName: 'GULF', countryCode: 'SA', countryAr: 'الخليج العربي', countryEn: 'Arabian Gulf', type: 'CUP', category: 'ARAB_AFRICA', logoUrl: '/api/media/league-logo?slug=global.gulf_cup&name=Arabian+Gulf+Cup', priority: 14 },

  // World & Continental Cups (ALL verified official ESPN / Transfermarkt IDs!)
  { slug: 'uefa.europa', espnSlug: 'uefa.europa', nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Europa League', shortName: 'UEL', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(2310), priority: 15 },
  { slug: 'uefa.europa.conf', espnSlug: 'uefa.europa.conf', nameAr: 'دوري المؤتمر الأوروبي', nameEn: 'UEFA Conference League', shortName: 'UECL', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(20296), priority: 16 },
  { slug: 'uefa.super_cup', espnSlug: 'uefa.super_cup', nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', shortName: 'USC', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(1272), priority: 17 },
  { slug: 'uefa.nations', espnSlug: 'uefa.nations', nameAr: 'دوري الأمم الأوروبية', nameEn: 'UEFA Nations League', shortName: 'UNL', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(2395), priority: 18 },
  { slug: 'uefa.euro', espnSlug: 'uefa.euro', nameAr: 'كأس أمم أوروبا (اليورو)', nameEn: 'UEFA European Championship', shortName: 'EURO', countryCode: 'EU', countryAr: 'أوروبا', countryEn: 'Europe', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(74), priority: 19 },
  { slug: 'fifa.world', espnSlug: 'fifa.world', nameAr: 'كأس العالم FIFA', nameEn: 'FIFA World Cup', shortName: 'WC', countryCode: 'WORLD', countryAr: 'العالم', countryEn: 'World', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(4), priority: 20 },
  { slug: 'fifa.cwc', espnSlug: 'fifa.cwc', nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', shortName: 'CWC', countryCode: 'WORLD', countryAr: 'العالم', countryEn: 'World', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(1932), priority: 21 },
  { slug: 'fifa.intercontinental_cup', espnSlug: 'fifa.intercontinental_cup', nameAr: 'كأس الإنتركونتيننتال FIFA', nameEn: 'FIFA Intercontinental Cup', shortName: 'FIC', countryCode: 'WORLD', countryAr: 'العالم', countryEn: 'World', type: 'CUP', category: 'WORLD_CUPS', logoUrl: '/api/media/league-logo?slug=fifa.intercontinental_cup&name=FIFA+Intercontinental+Cup', priority: 22 },
  { slug: 'conmebol.america', espnSlug: 'conmebol.america', nameAr: 'كوبا أمريكا', nameEn: 'Copa América', shortName: 'COPA', countryCode: 'SA', countryAr: 'أمريكا الجنوبية', countryEn: 'South America', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(83), priority: 23 },
  { slug: 'afc.asian.cup', espnSlug: 'afc.asian.cup', nameAr: 'كأس آسيا', nameEn: 'AFC Asian Cup', shortName: 'ASIAN', countryCode: 'AS', countryAr: 'آسيا', countryEn: 'Asia', type: 'CUP', category: 'WORLD_CUPS', logoUrl: espnLeagueLogo(2243), priority: 24 },

  // Major Domestic Cups (Europe) — EFL Trophy (eng.trophy U21 academy cup) REMOVED per user request!
  { slug: 'eng.fa', espnSlug: 'eng.fa', nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'English FA Cup', shortName: 'FAC', countryCode: 'GB', countryAr: 'إنجلترا', countryEn: 'England', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(40), priority: 25 },
  { slug: 'eng.league_cup', espnSlug: 'eng.league_cup', nameAr: 'كأس الرابطة الإنجليزية (كاراباو)', nameEn: 'Carabao Cup (EFL Cup)', shortName: 'EFL', countryCode: 'GB', countryAr: 'إنجلترا', countryEn: 'England', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(41), priority: 26 },
  { slug: 'esp.copa_del_rey', espnSlug: 'esp.copa_del_rey', nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', shortName: 'CDR', countryCode: 'ES', countryAr: 'إسبانيا', countryEn: 'Spain', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(80), priority: 27 },
  { slug: 'esp.super_cup', espnSlug: 'esp.super_cup', nameAr: 'كأس السوبر الإسباني', nameEn: 'Supercopa de España', shortName: 'SUPES', countryCode: 'ES', countryAr: 'إسبانيا', countryEn: 'Spain', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(431), priority: 28 },
  { slug: 'ita.coppa_italia', espnSlug: 'ita.coppa_italia', nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', shortName: 'CIT', countryCode: 'IT', countryAr: 'إيطاليا', countryEn: 'Italy', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(2192), priority: 29 },
  { slug: 'ita.super_cup', espnSlug: 'ita.super_cup', nameAr: 'كأس السوبر الإيطالي', nameEn: 'Italian Supercoppa', shortName: 'SUPIT', countryCode: 'IT', countryAr: 'إيطاليا', countryEn: 'Italy', type: 'CUP', category: 'EUROPE', logoUrl: 'https://a.espncdn.com/guid/9ac93c94-9f6b-4428-839d-1b8a5fdc7a6a/logos/default-dark.png', priority: 30 },
  { slug: 'ger.dfb_pokal', espnSlug: 'ger.dfb_pokal', nameAr: 'كأس ألمانيا (DFB-Pokal)', nameEn: 'German DFB-Pokal', shortName: 'DFB', countryCode: 'DE', countryAr: 'ألمانيا', countryEn: 'Germany', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(2061), priority: 31 },
  { slug: 'fra.coupe_de_france', espnSlug: 'fra.coupe_de_france', nameAr: 'كأس فرنسا', nameEn: 'Coupe de France', shortName: 'CDF', countryCode: 'FR', countryAr: 'فرنسا', countryEn: 'France', type: 'CUP', category: 'EUROPE', logoUrl: espnLeagueLogo(182), priority: 32 },

  // Other European Leagues
  { slug: 'eng.2', espnSlug: 'eng.2', nameAr: 'دوري التشامبيونشيب الإنجليزي', nameEn: 'EFL Championship', shortName: 'CHA', countryCode: 'GB', countryAr: 'إنجلترا', countryEn: 'England', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(24), priority: 33 },
  { slug: 'ned.1', espnSlug: 'ned.1', nameAr: 'الدوري الهولندي', nameEn: 'Dutch Eredivisie', shortName: 'ERE', countryCode: 'NL', countryAr: 'هولندا', countryEn: 'Netherlands', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(11), priority: 34 },
  { slug: 'por.1', espnSlug: 'por.1', nameAr: 'الدوري البرتغالي الممتاز', nameEn: 'Portuguese Primeira Liga', shortName: 'POR', countryCode: 'PT', countryAr: 'البرتغال', countryEn: 'Portugal', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(14), priority: 35 },
  { slug: 'tur.1', espnSlug: 'tur.1', nameAr: 'الدوري التركي الممتاز', nameEn: 'Turkish Süper Lig', shortName: 'TUR', countryCode: 'TR', countryAr: 'تركيا', countryEn: 'Turkey', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(18), priority: 36 },
  { slug: 'sco.1', espnSlug: 'sco.1', nameAr: 'الدوري الإسكتلندي الممتاز', nameEn: 'Scottish Premiership', shortName: 'SCO', countryCode: 'GB', countryAr: 'إسكتلندا', countryEn: 'Scotland', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(45), priority: 37 },
  { slug: 'bel.1', espnSlug: 'bel.1', nameAr: 'الدوري البلجيكي الممتاز', nameEn: 'Belgian Pro League', shortName: 'BEL', countryCode: 'BE', countryAr: 'بلجيكا', countryEn: 'Belgium', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(6), priority: 38 },
  { slug: 'gre.1', espnSlug: 'gre.1', nameAr: 'الدوري اليوناني الممتاز', nameEn: 'Greek Super League', shortName: 'GRE', countryCode: 'GR', countryAr: 'اليونان', countryEn: 'Greece', type: 'LEAGUE', category: 'EUROPE', logoUrl: espnLeagueLogo(98), priority: 39 },

  // Americas & Asia
  { slug: 'usa.1', espnSlug: 'usa.1', nameAr: 'الدوري الأمريكي (MLS)', nameEn: 'Major League Soccer (MLS)', shortName: 'MLS', countryCode: 'US', countryAr: 'أمريكا', countryEn: 'USA', type: 'LEAGUE', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(19), priority: 40 },
  { slug: 'mex.1', espnSlug: 'mex.1', nameAr: 'الدوري المكسيكي (Liga MX)', nameEn: 'Mexican Liga MX', shortName: 'LMX', countryCode: 'MX', countryAr: 'المكسيك', countryEn: 'Mexico', type: 'LEAGUE', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(22), priority: 41 },
  { slug: 'bra.1', espnSlug: 'bra.1', nameAr: 'الدوري البرازيلي', nameEn: 'Brazilian Série A', shortName: 'BRA', countryCode: 'BR', countryAr: 'البرازيل', countryEn: 'Brazil', type: 'LEAGUE', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(85), priority: 42 },
  { slug: 'bra.copa_do_brazil', espnSlug: 'bra.copa_do_brazil', nameAr: 'كأس البرازيل', nameEn: 'Copa do Brasil', shortName: 'CDB', countryCode: 'BR', countryAr: 'البرازيل', countryEn: 'Brazil', type: 'CUP', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(528), priority: 43 },
  { slug: 'arg.1', espnSlug: 'arg.1', nameAr: 'الدوري الأرجنتيني', nameEn: 'Argentine Liga Profesional', shortName: 'ARG', countryCode: 'AR', countryAr: 'الأرجنتين', countryEn: 'Argentina', type: 'LEAGUE', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(1), priority: 44 },
  { slug: 'conmebol.libertadores', espnSlug: 'conmebol.libertadores', nameAr: 'كوبا ليبرتادوريس', nameEn: 'CONMEBOL Libertadores', shortName: 'LIB', countryCode: 'SA', countryAr: 'أمريكا الجنوبية', countryEn: 'South America', type: 'CUP', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(58), priority: 45 },
  { slug: 'conmebol.sudamericana', espnSlug: 'conmebol.sudamericana', nameAr: 'كوبا سودأميريكانا', nameEn: 'CONMEBOL Sudamericana', shortName: 'SUD', countryCode: 'SA', countryAr: 'أمريكا الجنوبية', countryEn: 'South America', type: 'CUP', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(1208), priority: 46 },
  { slug: 'jpn.1', espnSlug: 'jpn.1', nameAr: 'الدوري الياباني (J1)', nameEn: 'Japanese J1 League', shortName: 'J1', countryCode: 'JP', countryAr: 'اليابان', countryEn: 'Japan', type: 'LEAGUE', category: 'AMERICAS_ASIA', logoUrl: espnLeagueLogo(2199), priority: 47 },
];

const catalogBySlug = new Map(WORLD_LEAGUES_CATALOG.map((l) => [l.slug, l]));

export function findCatalogLeague(slugOrName?: string): WorldLeagueDef | undefined {
  if (!slugOrName) return undefined;
  const key = slugOrName.toLowerCase();
  if (key.includes('eng.trophy') || key.includes('efl-trophy')) return undefined;
  if (catalogBySlug.has(key)) return catalogBySlug.get(key);
  return WORLD_LEAGUES_CATALOG.find(
    (l) =>
      key.includes(l.slug) ||
      key.includes(l.nameEn.toLowerCase()) ||
      (key.includes('italian-supercoppa') && l.slug === 'ita.super_cup') ||
      (key.includes('premier-league') && l.slug === 'eng.1') ||
      (key.includes('champions-league') && l.slug === 'uefa.champions') ||
      (key.includes('europa-league') && l.slug === 'uefa.europa') ||
      (key.includes('la-liga') && l.slug === 'esp.1') ||
      (key.includes('serie-a') && l.slug === 'ita.1') ||
      (key.includes('bundesliga') && l.slug === 'ger.1') ||
      (key.includes('ligue-1') && l.slug === 'fra.1') ||
      (key.includes('primeira-liga') && l.slug === 'por.1') ||
      (key.includes('eredivisie') && l.slug === 'ned.1') ||
      (key.includes('super-lig') && l.slug === 'tur.1') ||
      (key.includes('saudi') && l.slug === 'ksa.1') ||
      (key.includes('apertura') && l.slug === 'mex.1') ||
      (key.includes('clausura') && l.slug === 'mex.1') ||
      (key.includes('fa-cup') && l.slug === 'eng.fa') ||
      (key.includes('carabao') && l.slug === 'eng.league_cup')
  );
}

// Arabic club names dictionary for popular global & Egyptian clubs
export const CLUB_ARABIC_NAMES: Record<string, string> = {
  Arsenal: 'أرسنال',
  Chelsea: 'تشيلسي',
  Liverpool: 'ليفربول',
  'Manchester City': 'مانشستر سيتي',
  'Manchester United': 'مانشستر يونايتد',
  'Tottenham Hotspur': 'توتنهام',
  'Aston Villa': 'أستون فيلا',
  'Newcastle United': 'نيوكاسل يونايتد',
  'Brighton & Hove Albion': 'برايتون',
  'West Ham United': 'وست هام يونايتد',
  'Crystal Palace': 'كريستال بالاس',
  'Leicester City': 'ليستر سيتي',
  'Nottingham Forest': 'نوتنغهام فورست',
  'Coventry City': 'كوفنتري سيتي',
  Everton: 'إيفرتون',
  Fulham: 'فولهام',
  Brentford: 'برينتفورد',
  'Real Madrid': 'ريال مدريد',
  Barcelona: 'برشلونة',
  'Atlético Madrid': 'أتلتيكو مدريد',
  Sevilla: 'إشبيلية',
  Valencia: 'فالنسيا',
  Villarreal: 'فياريال',
  'Real Betis': 'ريال بيتيس',
  'Athletic Club': 'أتلتيك بيلباو',
  'Real Sociedad': 'ريال سوسيداد',
  Espanyol: 'إسبانيول',
  Osasuna: 'أوساسونا',
  'Racing Santander': 'راسينغ سانتاندير',
  'Deportivo La Coruña': 'ديبورتيفو لاكورونيا',
  Internazionale: 'إنتر ميلان',
  'Inter Milan': 'إنتر ميلان',
  'AC Milan': 'إيه سي ميلان',
  Juventus: 'يوفنتوس',
  Napoli: 'نابولي',
  'AS Roma': 'روما',
  Lazio: 'لاتسيو',
  Atalanta: 'أتالانتا',
  Fiorentina: 'فيورنتينا',
  Sassuolo: 'ساسولو',
  Parma: 'بارما',
  Como: 'كومو',
  Bologna: 'بولونيا',
  'Bayern Munich': 'بايرن ميونخ',
  'Borussia Dortmund': 'بوروسيا دورتموند',
  'Bayer Leverkusen': 'باير ليفركوزن',
  'RB Leipzig': 'لايبزيغ',
  'Eintracht Frankfurt': 'آينتراخت فرانكفورت',
  'Paris Saint-Germain': 'باريس سان جيرمان',
  Marseille: 'مارسيليا',
  Lyon: 'ليون',
  Monaco: 'موناكو',
  'Sporting CP': 'سبورتينغ لشبونة',
  Benfica: 'بنفيكا',
  'FC Porto': 'بورتو',
  Braga: 'سبورتينغ براغا',
  Ajax: 'أياكس أمستردام',
  PSV: 'آيندهوفن',
  Feyenoord: 'فينورد',
  Galatasaray: 'غلطة سراي',
  Fenerbahçe: 'فنربخشة',
  Beşiktaş: 'بشكتاش',
  'Al Hilal': 'الهلال السعودي',
  'Al Nassr': 'النصر السعودي',
  'Al Ittihad': 'الاتحاد',
  'Al Ahli': 'الأهلي السعودي',
  'Al Shabab': 'الشباب السعودي',
  'Al Ahly': 'الأهلي المصري',
  Zamalek: 'الزمالك',
  Pyramids: 'بيراميدز',
  'Inter Miami CF': 'إنتر ميامي',
  América: 'كلوب أمريكا',
  Monterrey: 'مونتيري',
  'Tigres UANL': 'تيغريس أونال',
  Flamengo: 'فلامنغو',
  Palmeiras: 'بالميراس',
  'River Plate': 'ريفر بليت',
  'Boca Juniors': 'بوكا جونيورز',
  'Leeds United': 'ليدز يونايتد',
  'Ipswich Town': 'إيبسويتش تاون',
  'AFC Bournemouth': 'بورنموث',
  Sunderland: 'سندرلاند',
  'Hull City': 'هال سيتي',
  Wolverhampton: 'وولفرهامبتون',
  Southampton: 'ساوثهامبتون',
  Burnley: 'بيرنلي',
  'Sheffield United': 'شيفيلد يونايتد',
  'Luton Town': 'لوتون تاون',
  'Al Masry': 'المصري البورسعيدي',
  'Ceramica Cleopatra': 'سيراميكا كليوباترا',
  'Cleopatra FC': 'سيراميكا كليوباترا',
  Smouha: 'سموحة',
  Ismaily: 'الإسماعيلي',
  'Modern Sport': 'مودرن سبورت',
  'ZED': 'زد إف سي',
  'Wadi Degla': 'وادي دجلة',
  'Mokawloon': 'المقاولون العرب',
  'National Bank': 'البنك الأهلي',
  'Bank El Ahly': 'البنك الأهلي',
  'Enppi': 'إنبي',
  'Petrojet': 'بتروجيت',
  'Ghazl El Mahalla': 'غزل المحلة',
  'El Gouna': 'الجونة',
  'El Gaish': 'طلائع الجيش',
  'Qanah': 'القناة',
  'Asyut Petroleum': 'بترول أسيوط',
  'Petrol Asyut': 'بترول أسيوط',
  'Abou Qir': 'أبو قير للأسمدة',
  'Abo Qir': 'أبو قير للأسمدة',
  'RS Berkane': 'نهضة بركان',
  'USM Alger': 'اتحاد العاصمة',
  'CS Constantine': 'شباب قسنطينة',
  'Simba SC': 'سيمبا',
  'Stellenbosch': 'ستيلينبوش',
  'Espérance': 'الترجي التونسي',
  'Mamelodi Sundowns': 'صن داونز',
  'Wydad': 'الوداد الرياضي',
  'Raja': 'الرجاء الرياضي',
};

export function translateClubName(enName: string): string {
  if (!enName) return '';
  if (CLUB_ARABIC_NAMES[enName]) return CLUB_ARABIC_NAMES[enName];
  for (const [k, v] of Object.entries(CLUB_ARABIC_NAMES)) {
    if (enName.toLowerCase().includes(k.toLowerCase())) return v;
  }
  return enName;
}
