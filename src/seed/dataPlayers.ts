export interface PlayerSeedSpec {
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: string;
  heightCm: number;
  preferredFoot: 'Right' | 'Left' | 'Both';
  position: 'GK' | 'DF' | 'MF' | 'FW';
  shirtNumber: number;
  teamSlug: string;
  nationalities: { countryCode: string; nameAr: string; nameEn: string; flagEmoji: string; isPrimary: boolean }[];
  marketValueEur: number;
  trophies: { tournamentNameAr: string; tournamentNameEn: string; clubNameAr: string; clubNameEn: string; clubLogoUrl: string; season: string }[];
  transfers: { date: string; fromTeamAr: string; fromTeamEn: string; toTeamAr: string; toTeamEn: string; fee: string; type: string }[];
  injuries: { typeAr: string; typeEn: string; startDate: string; endDate: string; missedGames: number }[];
  seasons: {
    season: string;
    leagueSlug: string;
    teamSlug: string;
    appearances: number;
    minutes: number;
    ratingAvg: number;
    goals: number;
    assists: number;
    penaltiesScored: number;
    penaltiesMissed: number;
    disallowedGoals: number;
    yellowCards: number;
    redCards: number;
    cleanSheets: number;
    penaltiesSaved: number;
    motmCount: number;
  }[];
}

export const PLAYERS_DATA: PlayerSeedSpec[] = [
  {
    slug: 'bukayo-saka',
    fullNameAr: 'بوكايو ساكا',
    fullNameEn: 'Bukayo Saka',
    photoUrl: 'https://media.api-sports.io/football/players/1460.png',
    birthDate: '2001-09-05',
    heightCm: 178,
    preferredFoot: 'Left',
    position: 'FW',
    shirtNumber: 7,
    teamSlug: 'arsenal',
    nationalities: [
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: true },
      { countryCode: 'NG', nameAr: 'نيجيريا', nameEn: 'Nigeria', flagEmoji: '🇳🇬', isPrimary: false },
    ],
    marketValueEur: 150000000,
    trophies: [
      { tournamentNameAr: 'كأس الاتحاد الإنجليزي', tournamentNameEn: 'FA Cup', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2019/20' },
      { tournamentNameAr: 'درع المجتمع الإنجليزي', tournamentNameEn: 'FA Community Shield', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2020/21' },
      { tournamentNameAr: 'درع المجتمع الإنجليزي', tournamentNameEn: 'FA Community Shield', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2019-07-01', fromTeamAr: 'أكاديمية أرسنال', fromTeamEn: 'Arsenal U21', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: 'Academy', type: 'Promotion' },
    ],
    injuries: [
      { typeAr: 'تمزق في العضلة الخلفية للفخذ', typeEn: 'Hamstring Tear', startDate: '2024-12-21', endDate: '2025-03-18', missedGames: 14 },
      { typeAr: 'إجهاد عضلي خفيف', typeEn: 'Muscle Fatigue', startDate: '2023-10-04', endDate: '2023-10-18', missedGames: 2 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 21, minutes: 1840, ratingAvg: 8.12, goals: 14, assists: 11, penaltiesScored: 4, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 28, minutes: 2390, ratingAvg: 7.89, goals: 15, assists: 13, penaltiesScored: 3, penaltiesMissed: 0, disallowedGoals: 3, yellowCards: 5, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 6 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 35, minutes: 2922, ratingAvg: 7.75, goals: 16, assists: 9, penaltiesScored: 6, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
    ],
  },
  {
    slug: 'martin-odegaard',
    fullNameAr: 'مارتن أوديغارد',
    fullNameEn: 'Martin Ødegaard',
    photoUrl: 'https://media.api-sports.io/football/players/37127.png',
    birthDate: '1998-12-17',
    heightCm: 178,
    preferredFoot: 'Left',
    position: 'MF',
    shirtNumber: 8,
    teamSlug: 'arsenal',
    nationalities: [
      { countryCode: 'NO', nameAr: 'النرويج', nameEn: 'Norway', flagEmoji: '🇳🇴', isPrimary: true },
    ],
    marketValueEur: 110000000,
    trophies: [
      { tournamentNameAr: 'درع المجتمع الإنجليزي', tournamentNameEn: 'FA Community Shield', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2023/24' },
      { tournamentNameAr: 'كأس ملك إسبانيا', tournamentNameEn: 'Copa del Rey', clubNameAr: 'ريال سوسيداد', clubNameEn: 'Real Sociedad', clubLogoUrl: 'https://media.api-sports.io/football/teams/548.png', season: '2019/20' },
    ],
    transfers: [
      { date: '2021-08-20', fromTeamAr: 'ريال مدريد', fromTeamEn: 'Real Madrid', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: '€35M', type: 'Permanent' },
      { date: '2021-01-27', fromTeamAr: 'ريال مدريد', fromTeamEn: 'Real Madrid', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: 'Loan', type: 'Loan' },
    ],
    injuries: [
      { typeAr: 'التواء في الكاحل', typeEn: 'Ankle Sprain', startDate: '2024-09-09', endDate: '2024-11-05', missedGames: 11 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 20, minutes: 1765, ratingAvg: 7.91, goals: 8, assists: 12, penaltiesScored: 2, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 5 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 27, minutes: 2290, ratingAvg: 7.64, goals: 7, assists: 10, penaltiesScored: 1, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 4 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 35, minutes: 3098, ratingAvg: 7.82, goals: 8, assists: 10, penaltiesScored: 2, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 6 },
    ],
  },
  {
    slug: 'william-saliba',
    fullNameAr: 'ويليام ساليبا',
    fullNameEn: 'William Saliba',
    photoUrl: 'https://media.api-sports.io/football/players/22090.png',
    birthDate: '2001-03-24',
    heightCm: 192,
    preferredFoot: 'Right',
    position: 'DF',
    shirtNumber: 2,
    teamSlug: 'arsenal',
    nationalities: [
      { countryCode: 'FR', nameAr: 'فرنسا', nameEn: 'France', flagEmoji: '🇫🇷', isPrimary: true },
      { countryCode: 'CM', nameAr: 'الكاميرون', nameEn: 'Cameroon', flagEmoji: '🇨🇲', isPrimary: false },
    ],
    marketValueEur: 90000000,
    trophies: [
      { tournamentNameAr: 'درع المجتمع الإنجليزي', tournamentNameEn: 'FA Community Shield', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2019-07-25', fromTeamAr: 'سانت إتيان', fromTeamEn: 'Saint-Étienne', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: '€30M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'إصابة في أسفل الظهر', typeEn: 'Lower Back Injury', startDate: '2023-03-16', endDate: '2023-06-15', missedGames: 11 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 21, minutes: 1890, ratingAvg: 7.58, goals: 2, assists: 1, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 3, redCards: 0, cleanSheets: 11, penaltiesSaved: 0, motmCount: 2 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 35, minutes: 3110, ratingAvg: 7.45, goals: 2, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 5, redCards: 1, cleanSheets: 16, penaltiesSaved: 0, motmCount: 3 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 38, minutes: 3420, ratingAvg: 7.49, goals: 2, assists: 1, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 4, redCards: 0, cleanSheets: 18, penaltiesSaved: 0, motmCount: 3 },
    ],
  },
  {
    slug: 'david-raya',
    fullNameAr: 'دافيد رايا',
    fullNameEn: 'David Raya',
    photoUrl: 'https://media.api-sports.io/football/players/19465.png',
    birthDate: '1995-09-15',
    heightCm: 183,
    preferredFoot: 'Right',
    position: 'GK',
    shirtNumber: 22,
    teamSlug: 'arsenal',
    nationalities: [
      { countryCode: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', flagEmoji: '🇪🇸', isPrimary: true },
    ],
    marketValueEur: 40000000,
    trophies: [
      { tournamentNameAr: 'كأس أمم أوروبا (يورو 2024)', tournamentNameEn: 'UEFA Euro 2024', clubNameAr: 'منتخب إسبانيا', clubNameEn: 'Spain', clubLogoUrl: 'https://media.api-sports.io/football/teams/9.png', season: '2024' },
      { tournamentNameAr: 'القفاز الذهبي للدوري الإنجليزي', tournamentNameEn: 'Premier League Golden Glove', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2024-07-04', fromTeamAr: 'برينتفورد', fromTeamEn: 'Brentford', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: '€31.9M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 21, minutes: 1890, ratingAvg: 7.48, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 1, redCards: 0, cleanSheets: 12, penaltiesSaved: 3, motmCount: 3 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 37, minutes: 3330, ratingAvg: 7.36, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 3, redCards: 0, cleanSheets: 17, penaltiesSaved: 4, motmCount: 4 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 32, minutes: 2880, ratingAvg: 7.21, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 2, redCards: 0, cleanSheets: 16, penaltiesSaved: 2, motmCount: 2 },
    ],
  },
  {
    slug: 'declan-rice',
    fullNameAr: 'ديكلان رايس',
    fullNameEn: 'Declan Rice',
    photoUrl: 'https://media.api-sports.io/football/players/2937.png',
    birthDate: '1999-01-14',
    heightCm: 188,
    preferredFoot: 'Right',
    position: 'MF',
    shirtNumber: 41,
    teamSlug: 'arsenal',
    nationalities: [
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: true },
      { countryCode: 'IE', nameAr: 'أيرلندا', nameEn: 'Republic of Ireland', flagEmoji: '🇮🇪', isPrimary: false },
    ],
    marketValueEur: 120000000,
    trophies: [
      { tournamentNameAr: 'دوري المؤتمر الأوروبي', tournamentNameEn: 'UEFA Europa Conference League', clubNameAr: 'وست هام', clubNameEn: 'West Ham', clubLogoUrl: 'https://media.api-sports.io/football/teams/48.png', season: '2022/23' },
      { tournamentNameAr: 'درع المجتمع الإنجليزي', tournamentNameEn: 'FA Community Shield', clubNameAr: 'أرسنال', clubNameEn: 'Arsenal', clubLogoUrl: 'https://media.api-sports.io/football/teams/42.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2023-07-15', fromTeamAr: 'وست هام يونايتد', fromTeamEn: 'West Ham United', toTeamAr: 'أرسنال', toTeamEn: 'Arsenal', fee: '€116.6M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 21, minutes: 1850, ratingAvg: 7.72, goals: 5, assists: 7, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 4 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'arsenal', appearances: 34, minutes: 2980, ratingAvg: 7.55, goals: 6, assists: 8, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 6, redCards: 1, cleanSheets: 0, penaltiesSaved: 0, motmCount: 3 },
    ],
  },
  {
    slug: 'cole-palmer',
    fullNameAr: 'كول بالمر',
    fullNameEn: 'Cole Palmer',
    photoUrl: 'https://media.api-sports.io/football/players/152982.png',
    birthDate: '2002-05-06',
    heightCm: 185,
    preferredFoot: 'Left',
    position: 'MF',
    shirtNumber: 20,
    teamSlug: 'chelsea',
    nationalities: [
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: true },
      { countryCode: 'KN', nameAr: 'سانت كيتس ونيفيس', nameEn: 'Saint Kitts and Nevis', flagEmoji: '🇰🇳', isPrimary: false },
    ],
    marketValueEur: 130000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'مانشستر سيتي', clubNameEn: 'Manchester City', clubLogoUrl: 'https://media.api-sports.io/football/teams/50.png', season: '2022/23' },
      { tournamentNameAr: 'كأس العالم للأندية', tournamentNameEn: 'FIFA Club World Cup', clubNameAr: 'تشيلسي', clubNameEn: 'Chelsea', clubLogoUrl: 'https://media.api-sports.io/football/teams/49.png', season: '2025' },
    ],
    transfers: [
      { date: '2023-09-01', fromTeamAr: 'مانشستر سيتي', fromTeamEn: 'Manchester City', toTeamAr: 'تشيلسي', toTeamEn: 'Chelsea', fee: '€47M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'chelsea', appearances: 21, minutes: 1845, ratingAvg: 8.05, goals: 16, assists: 9, penaltiesScored: 6, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'chelsea', appearances: 36, minutes: 3180, ratingAvg: 7.94, goals: 21, assists: 12, penaltiesScored: 7, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 6, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'chelsea', appearances: 34, minutes: 2617, ratingAvg: 7.89, goals: 22, assists: 11, penaltiesScored: 9, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 7, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 10 },
    ],
  },
  {
    slug: 'mohamed-salah',
    fullNameAr: 'محمد صلاح',
    fullNameEn: 'Mohamed Salah',
    photoUrl: 'https://media.api-sports.io/football/players/306.png',
    birthDate: '1992-06-15',
    heightCm: 175,
    preferredFoot: 'Left',
    position: 'FW',
    shirtNumber: 11,
    teamSlug: 'liverpool',
    nationalities: [
      { countryCode: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '🇪🇬', isPrimary: true },
    ],
    marketValueEur: 65000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2018/19' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2019/20' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2024/25' },
      { tournamentNameAr: 'كأس العالم للأندية', tournamentNameEn: 'FIFA Club World Cup', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2019' },
    ],
    transfers: [
      { date: '2017-07-01', fromTeamAr: 'روما', fromTeamEn: 'AS Roma', toTeamAr: 'ليفربول', toTeamEn: 'Liverpool', fee: '€42M', type: 'Permanent' },
      { date: '2016-07-01', fromTeamAr: 'تشيلسي', fromTeamEn: 'Chelsea', toTeamAr: 'روما', toTeamEn: 'AS Roma', fee: '€15M', type: 'Permanent' },
      { date: '2014-01-26', fromTeamAr: 'بازل', fromTeamEn: 'FC Basel', toTeamAr: 'تشيلسي', toTeamEn: 'Chelsea', fee: '€16.5M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'إصابة في العضلة الخلفية (أمم أفريقيا)', typeEn: 'Hamstring Strain', startDate: '2024-01-19', endDate: '2024-02-17', missedGames: 6 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 21, minutes: 1852, ratingAvg: 8.24, goals: 19, assists: 13, penaltiesScored: 5, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 37, minutes: 3250, ratingAvg: 8.31, goals: 29, assists: 18, penaltiesScored: 8, penaltiesMissed: 1, disallowedGoals: 4, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 13 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 32, minutes: 2536, ratingAvg: 7.72, goals: 18, assists: 10, penaltiesScored: 5, penaltiesMissed: 2, disallowedGoals: 2, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
    ],
  },
  {
    slug: 'virgil-van-dijk',
    fullNameAr: 'فيرجيل فان دايك',
    fullNameEn: 'Virgil van Dijk',
    photoUrl: 'https://media.api-sports.io/football/players/290.png',
    birthDate: '1991-07-08',
    heightCm: 195,
    preferredFoot: 'Right',
    position: 'DF',
    shirtNumber: 4,
    teamSlug: 'liverpool',
    nationalities: [
      { countryCode: 'NL', nameAr: 'هولندا', nameEn: 'Netherlands', flagEmoji: '🇳🇱', isPrimary: true },
      { countryCode: 'SR', nameAr: 'سورينام', nameEn: 'Suriname', flagEmoji: '🇸🇷', isPrimary: false },
    ],
    marketValueEur: 32000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2018/19' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2019/20' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2024/25' },
    ],
    transfers: [
      { date: '2018-01-01', fromTeamAr: 'ساوثهامبتون', fromTeamEn: 'Southampton', toTeamAr: 'ليفربول', toTeamEn: 'Liverpool', fee: '€84.65M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'قطع في الرباط الصليبي الأمامي', typeEn: 'Cruciate Ligament Tear', startDate: '2020-10-18', endDate: '2021-07-12', missedGames: 48 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 21, minutes: 1890, ratingAvg: 7.64, goals: 3, assists: 1, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 3, redCards: 0, cleanSheets: 11, penaltiesSaved: 0, motmCount: 3 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 37, minutes: 3330, ratingAvg: 7.61, goals: 4, assists: 2, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 17, penaltiesSaved: 0, motmCount: 4 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 36, minutes: 3177, ratingAvg: 7.42, goals: 2, assists: 2, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 3, redCards: 1, cleanSheets: 12, penaltiesSaved: 0, motmCount: 3 },
    ],
  },
  {
    slug: 'alisson-becker',
    fullNameAr: 'أليسون بيكر',
    fullNameEn: 'Alisson Becker',
    photoUrl: 'https://media.api-sports.io/football/players/280.png',
    birthDate: '1992-10-02',
    heightCm: 193,
    preferredFoot: 'Right',
    position: 'GK',
    shirtNumber: 1,
    teamSlug: 'liverpool',
    nationalities: [
      { countryCode: 'BR', nameAr: 'البرازيل', nameEn: 'Brazil', flagEmoji: '🇧🇷', isPrimary: true },
    ],
    marketValueEur: 28000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2018/19' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'ليفربول', clubNameEn: 'Liverpool', clubLogoUrl: 'https://media.api-sports.io/football/teams/40.png', season: '2024/25' },
      { tournamentNameAr: 'كوبا أمريكا', tournamentNameEn: 'Copa América', clubNameAr: 'منتخب البرازيل', clubNameEn: 'Brazil', clubLogoUrl: 'https://media.api-sports.io/football/teams/6.png', season: '2019' },
    ],
    transfers: [
      { date: '2018-07-19', fromTeamAr: 'روما', fromTeamEn: 'AS Roma', toTeamAr: 'ليفربول', toTeamEn: 'Liverpool', fee: '€62.5M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'شد في العضلة الخلفية', typeEn: 'Hamstring Injury', startDate: '2024-10-05', endDate: '2024-12-08', missedGames: 11 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 19, minutes: 1710, ratingAvg: 7.51, goals: 0, assists: 1, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 1, redCards: 0, cleanSheets: 10, penaltiesSaved: 2, motmCount: 3 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'liverpool', appearances: 28, minutes: 2500, ratingAvg: 7.44, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 1, redCards: 0, cleanSheets: 14, penaltiesSaved: 3, motmCount: 4 },
    ],
  },
  {
    slug: 'erling-haaland',
    fullNameAr: 'إيرلينغ هالاند',
    fullNameEn: 'Erling Haaland',
    photoUrl: 'https://media.api-sports.io/football/players/1100.png',
    birthDate: '2000-07-21',
    heightCm: 195,
    preferredFoot: 'Left',
    position: 'FW',
    shirtNumber: 9,
    teamSlug: 'man-city',
    nationalities: [
      { countryCode: 'NO', nameAr: 'النرويج', nameEn: 'Norway', flagEmoji: '🇳🇴', isPrimary: true },
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: false },
    ],
    marketValueEur: 200000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'مانشستر سيتي', clubNameEn: 'Manchester City', clubLogoUrl: 'https://media.api-sports.io/football/teams/50.png', season: '2022/23' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'مانشستر سيتي', clubNameEn: 'Manchester City', clubLogoUrl: 'https://media.api-sports.io/football/teams/50.png', season: '2022/23' },
      { tournamentNameAr: 'الدوري الإنجليزي الممتاز', tournamentNameEn: 'Premier League', clubNameAr: 'مانشستر سيتي', clubNameEn: 'Manchester City', clubLogoUrl: 'https://media.api-sports.io/football/teams/50.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2022-07-01', fromTeamAr: 'بوروسيا دورتموند', fromTeamEn: 'Borussia Dortmund', toTeamAr: 'مانشستر سيتي', toTeamEn: 'Manchester City', fee: '€60M', type: 'Permanent' },
      { date: '2020-01-01', fromTeamAr: 'ريد بول سالزبورغ', fromTeamEn: 'RB Salzburg', toTeamAr: 'بوروسيا دورتموند', toTeamEn: 'Borussia Dortmund', fee: '€20M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'إصابة إجهاد في القدم', typeEn: 'Foot Stress Reaction', startDate: '2023-12-07', endDate: '2024-01-29', missedGames: 10 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'man-city', appearances: 21, minutes: 1850, ratingAvg: 7.98, goals: 21, assists: 4, penaltiesScored: 5, penaltiesMissed: 1, disallowedGoals: 4, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
      { season: '2024/25', leagueSlug: 'premier-league', teamSlug: 'man-city', appearances: 35, minutes: 3080, ratingAvg: 7.82, goals: 27, assists: 5, penaltiesScored: 6, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
      { season: '2023/24', leagueSlug: 'premier-league', teamSlug: 'man-city', appearances: 31, minutes: 2553, ratingAvg: 7.64, goals: 27, assists: 5, penaltiesScored: 7, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 1, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
    ],
  },
  {
    slug: 'omar-marmoush',
    fullNameAr: 'عمر مرموش',
    fullNameEn: 'Omar Marmoush',
    photoUrl: 'https://media.api-sports.io/football/players/81573.png',
    birthDate: '1999-02-07',
    heightCm: 183,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 7,
    teamSlug: 'man-city',
    nationalities: [
      { countryCode: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '🇪🇬', isPrimary: true },
      { countryCode: 'CA', nameAr: 'كندا', nameEn: 'Canada', flagEmoji: '🇨🇦', isPrimary: false },
    ],
    marketValueEur: 75000000,
    trophies: [],
    transfers: [
      { date: '2025-01-23', fromTeamAr: 'آينتراخت فرانكفورت', fromTeamEn: 'Eintracht Frankfurt', toTeamAr: 'مانشستر سيتي', toTeamEn: 'Manchester City', fee: '€75M', type: 'Permanent' },
      { date: '2023-07-01', fromTeamAr: 'فولفسبورغ', fromTeamEn: 'VfL Wolfsburg', toTeamAr: 'آينتراخت فرانكفورت', toTeamEn: 'Eintracht Frankfurt', fee: 'Free', type: 'Free Transfer' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'premier-league', teamSlug: 'man-city', appearances: 20, minutes: 1620, ratingAvg: 7.86, goals: 12, assists: 8, penaltiesScored: 1, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 5 },
      { season: '2024/25', leagueSlug: 'bundesliga', teamSlug: 'man-city', appearances: 33, minutes: 2740, ratingAvg: 8.01, goals: 22, assists: 13, penaltiesScored: 3, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
    ],
  },
  {
    slug: 'kylian-mbappe',
    fullNameAr: 'كيليان مبابي',
    fullNameEn: 'Kylian Mbappé',
    photoUrl: 'https://media.api-sports.io/football/players/278.png',
    birthDate: '1998-12-20',
    heightCm: 178,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 9,
    teamSlug: 'real-madrid',
    nationalities: [
      { countryCode: 'FR', nameAr: 'فرنسا', nameEn: 'France', flagEmoji: '🇫🇷', isPrimary: true },
      { countryCode: 'CM', nameAr: 'الكاميرون', nameEn: 'Cameroon', flagEmoji: '🇨🇲', isPrimary: false },
      { countryCode: 'DZ', nameAr: 'الجزائر', nameEn: 'Algeria', flagEmoji: '🇩🇿', isPrimary: false },
    ],
    marketValueEur: 180000000,
    trophies: [
      { tournamentNameAr: 'كأس العالم', tournamentNameEn: 'FIFA World Cup', clubNameAr: 'منتخب فرنسا', clubNameEn: 'France', clubLogoUrl: 'https://media.api-sports.io/football/teams/2.png', season: '2018' },
      { tournamentNameAr: 'كأس السوبر الأوروبي', tournamentNameEn: 'UEFA Super Cup', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2024/25' },
      { tournamentNameAr: 'الدوري الفرنسي (6 مرات)', tournamentNameEn: 'Ligue 1 (x6)', clubNameAr: 'باريس سان جيرمان', clubNameEn: 'PSG', clubLogoUrl: 'https://media.api-sports.io/football/teams/85.png', season: '2017–2024' },
    ],
    transfers: [
      { date: '2024-07-01', fromTeamAr: 'باريس سان جيرمان', fromTeamEn: 'PSG', toTeamAr: 'ريال مدريد', toTeamEn: 'Real Madrid', fee: 'Free', type: 'Free Transfer' },
      { date: '2018-07-01', fromTeamAr: 'موناكو', fromTeamEn: 'AS Monaco', toTeamAr: 'باريس سان جيرمان', toTeamEn: 'PSG', fee: '€180M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'كسر في الأنف (يورو 2024)', typeEn: 'Broken Nose', startDate: '2024-06-17', endDate: '2024-06-24', missedGames: 1 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 20, minutes: 1760, ratingAvg: 8.15, goals: 18, assists: 7, penaltiesScored: 5, penaltiesMissed: 1, disallowedGoals: 5, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
      { season: '2024/25', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 34, minutes: 2940, ratingAvg: 7.92, goals: 26, assists: 6, penaltiesScored: 7, penaltiesMissed: 2, disallowedGoals: 6, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 10 },
      { season: '2023/24', leagueSlug: 'ligue-1', teamSlug: 'psg', appearances: 29, minutes: 2158, ratingAvg: 8.08, goals: 27, assists: 7, penaltiesScored: 6, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 5, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 11 },
    ],
  },
  {
    slug: 'jude-bellingham',
    fullNameAr: 'جود بيلينغهام',
    fullNameEn: 'Jude Bellingham',
    photoUrl: 'https://media.api-sports.io/football/players/129718.png',
    birthDate: '2003-06-29',
    heightCm: 186,
    preferredFoot: 'Right',
    position: 'MF',
    shirtNumber: 5,
    teamSlug: 'real-madrid',
    nationalities: [
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: true },
      { countryCode: 'IE', nameAr: 'أيرلندا', nameEn: 'Republic of Ireland', flagEmoji: '🇮🇪', isPrimary: false },
    ],
    marketValueEur: 180000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2023/24' },
      { tournamentNameAr: 'الدوري الإسباني', tournamentNameEn: 'La Liga', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2023-07-01', fromTeamAr: 'بوروسيا دورتموند', fromTeamEn: 'Borussia Dortmund', toTeamAr: 'ريال مدريد', toTeamEn: 'Real Madrid', fee: '€103M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'إصابة في عضلة الساق', typeEn: 'Calf Muscle Injury', startDate: '2024-08-23', endDate: '2024-09-16', missedGames: 4 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 19, minutes: 1680, ratingAvg: 8.04, goals: 11, assists: 9, penaltiesScored: 1, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 5, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 6 },
      { season: '2024/25', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 31, minutes: 2710, ratingAvg: 7.88, goals: 14, assists: 11, penaltiesScored: 2, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 7, redCards: 1, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
      { season: '2023/24', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 28, minutes: 2323, ratingAvg: 8.05, goals: 19, assists: 6, penaltiesScored: 1, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 5, redCards: 1, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
    ],
  },
  {
    slug: 'thibaut-courtois',
    fullNameAr: 'تيبو كورتوا',
    fullNameEn: 'Thibaut Courtois',
    photoUrl: 'https://media.api-sports.io/football/players/730.png',
    birthDate: '1992-05-11',
    heightCm: 200,
    preferredFoot: 'Left',
    position: 'GK',
    shirtNumber: 1,
    teamSlug: 'real-madrid',
    nationalities: [
      { countryCode: 'BE', nameAr: 'بلجيكا', nameEn: 'Belgium', flagEmoji: '🇧🇪', isPrimary: true },
    ],
    marketValueEur: 28000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2021/22' },
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2023/24' },
      { tournamentNameAr: 'الدوري الإسباني (3 مرات)', tournamentNameEn: 'La Liga (x3)', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2020, 2022, 2024' },
    ],
    transfers: [
      { date: '2018-08-09', fromTeamAr: 'تشيلسي', fromTeamEn: 'Chelsea', toTeamAr: 'ريال مدريد', toTeamEn: 'Real Madrid', fee: '€35M', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'قطع في الرباط الصليبي', typeEn: 'ACL Tear', startDate: '2023-08-10', endDate: '2024-04-28', missedGames: 44 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 20, minutes: 1800, ratingAvg: 7.62, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 1, redCards: 0, cleanSheets: 11, penaltiesSaved: 3, motmCount: 4 },
      { season: '2024/25', leagueSlug: 'la-liga', teamSlug: 'real-madrid', appearances: 31, minutes: 2790, ratingAvg: 7.54, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 2, redCards: 0, cleanSheets: 16, penaltiesSaved: 4, motmCount: 5 },
    ],
  },
  {
    slug: 'lamine-yamal',
    fullNameAr: 'لامين يامال',
    fullNameEn: 'Lamine Yamal',
    photoUrl: 'https://media.api-sports.io/football/players/386828.png',
    birthDate: '2007-07-13',
    heightCm: 180,
    preferredFoot: 'Left',
    position: 'FW',
    shirtNumber: 19,
    teamSlug: 'barcelona',
    nationalities: [
      { countryCode: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', flagEmoji: '🇪🇸', isPrimary: true },
      { countryCode: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', flagEmoji: '🇲🇦', isPrimary: false },
      { countryCode: 'GQ', nameAr: 'غينيا الاستوائية', nameEn: 'Equatorial Guinea', flagEmoji: '🇬🇶', isPrimary: false },
    ],
    marketValueEur: 180000000,
    trophies: [
      { tournamentNameAr: 'كأس أمم أوروبا (يورو 2024)', tournamentNameEn: 'UEFA Euro 2024', clubNameAr: 'منتخب إسبانيا', clubNameEn: 'Spain', clubLogoUrl: 'https://media.api-sports.io/football/teams/9.png', season: '2024' },
      { tournamentNameAr: 'الدوري الإسباني', tournamentNameEn: 'La Liga', clubNameAr: 'برشلونة', clubNameEn: 'Barcelona', clubLogoUrl: 'https://media.api-sports.io/football/teams/529.png', season: '2022/23' },
      { tournamentNameAr: 'الدوري الإسباني', tournamentNameEn: 'La Liga', clubNameAr: 'برشلونة', clubNameEn: 'Barcelona', clubLogoUrl: 'https://media.api-sports.io/football/teams/529.png', season: '2024/25' },
    ],
    transfers: [
      { date: '2023-07-01', fromTeamAr: 'لا ماسيا (برشلونة)', fromTeamEn: 'La Masia (Barça U19)', toTeamAr: 'برشلونة', toTeamEn: 'Barcelona', fee: 'Academy', type: 'Promotion' },
    ],
    injuries: [
      { typeAr: 'إصابة في الكاحل الأيمن', typeEn: 'Right Ankle Syndesmosis', startDate: '2024-11-10', endDate: '2024-11-30', missedGames: 3 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'la-liga', teamSlug: 'barcelona', appearances: 20, minutes: 1740, ratingAvg: 8.28, goals: 12, assists: 15, penaltiesScored: 1, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
      { season: '2024/25', leagueSlug: 'la-liga', teamSlug: 'barcelona', appearances: 35, minutes: 2910, ratingAvg: 8.06, goals: 13, assists: 17, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 10 },
      { season: '2023/24', leagueSlug: 'la-liga', teamSlug: 'barcelona', appearances: 37, minutes: 2201, ratingAvg: 7.42, goals: 5, assists: 5, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 6, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 4 },
    ],
  },
  {
    slug: 'harry-kane',
    fullNameAr: 'هاري كين',
    fullNameEn: 'Harry Kane',
    photoUrl: 'https://media.api-sports.io/football/players/184.png',
    birthDate: '1993-07-28',
    heightCm: 188,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 9,
    teamSlug: 'bayern-munich',
    nationalities: [
      { countryCode: 'GB-ENG', nameAr: 'إنجلترا', nameEn: 'England', flagEmoji: '🇬🇧', isPrimary: true },
    ],
    marketValueEur: 95000000,
    trophies: [
      { tournamentNameAr: 'الدوري الألماني', tournamentNameEn: 'Bundesliga', clubNameAr: 'بايرن ميونخ', clubNameEn: 'Bayern Munich', clubLogoUrl: 'https://media.api-sports.io/football/teams/157.png', season: '2024/25' },
      { tournamentNameAr: 'الحذاء الذهبي الأوروبي', tournamentNameEn: 'European Golden Shoe', clubNameAr: 'بايرن ميونخ', clubNameEn: 'Bayern Munich', clubLogoUrl: 'https://media.api-sports.io/football/teams/157.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2023-08-12', fromTeamAr: 'توتنهام', fromTeamEn: 'Tottenham', toTeamAr: 'بايرن ميونخ', toTeamEn: 'Bayern Munich', fee: '€95M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'bundesliga', teamSlug: 'bayern-munich', appearances: 18, minutes: 1580, ratingAvg: 8.19, goals: 20, assists: 7, penaltiesScored: 7, penaltiesMissed: 0, disallowedGoals: 2, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
      { season: '2024/25', leagueSlug: 'bundesliga', teamSlug: 'bayern-munich', appearances: 31, minutes: 2680, ratingAvg: 8.05, goals: 31, assists: 9, penaltiesScored: 9, penaltiesMissed: 0, disallowedGoals: 3, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 11 },
      { season: '2023/24', leagueSlug: 'bundesliga', teamSlug: 'bayern-munich', appearances: 32, minutes: 2839, ratingAvg: 8.11, goals: 36, assists: 8, penaltiesScored: 5, penaltiesMissed: 0, disallowedGoals: 4, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 12 },
    ],
  },
  {
    slug: 'lautaro-martinez',
    fullNameAr: 'لاوتارو مارتينيز',
    fullNameEn: 'Lautaro Martínez',
    photoUrl: 'https://media.api-sports.io/football/players/217.png',
    birthDate: '1997-08-22',
    heightCm: 174,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 10,
    teamSlug: 'inter-milan',
    nationalities: [
      { countryCode: 'AR', nameAr: 'الأرجنتين', nameEn: 'Argentina', flagEmoji: '🇦🇷', isPrimary: true },
    ],
    marketValueEur: 110000000,
    trophies: [
      { tournamentNameAr: 'كأس العالم', tournamentNameEn: 'FIFA World Cup', clubNameAr: 'منتخب الأرجنتين', clubNameEn: 'Argentina', clubLogoUrl: 'https://media.api-sports.io/football/teams/26.png', season: '2022' },
      { tournamentNameAr: 'الدوري الإيطالي', tournamentNameEn: 'Serie A', clubNameAr: 'إنتر ميلان', clubNameEn: 'Inter Milan', clubLogoUrl: 'https://media.api-sports.io/football/teams/505.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2018-07-04', fromTeamAr: 'راسينغ كلوب', fromTeamEn: 'Racing Club', toTeamAr: 'إنتر ميلان', toTeamEn: 'Inter Milan', fee: '€25M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'serie-a', teamSlug: 'inter-milan', appearances: 19, minutes: 1620, ratingAvg: 7.78, goals: 13, assists: 5, penaltiesScored: 3, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 5 },
      { season: '2024/25', leagueSlug: 'serie-a', teamSlug: 'inter-milan', appearances: 33, minutes: 2740, ratingAvg: 7.71, goals: 21, assists: 6, penaltiesScored: 4, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 5, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
    ],
  },
  {
    slug: 'achraf-hakimi',
    fullNameAr: 'أشرف حكيمي',
    fullNameEn: 'Achraf Hakimi',
    photoUrl: 'https://media.api-sports.io/football/players/9.png',
    birthDate: '1998-11-04',
    heightCm: 181,
    preferredFoot: 'Right',
    position: 'DF',
    shirtNumber: 2,
    teamSlug: 'psg',
    nationalities: [
      { countryCode: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', flagEmoji: '🇲🇦', isPrimary: true },
      { countryCode: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', flagEmoji: '🇪🇸', isPrimary: false },
    ],
    marketValueEur: 65000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا', tournamentNameEn: 'UEFA Champions League', clubNameAr: 'ريال مدريد', clubNameEn: 'Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2017/18' },
      { tournamentNameAr: 'الدوري الفرنسي', tournamentNameEn: 'Ligue 1', clubNameAr: 'باريس سان جيرمان', clubNameEn: 'PSG', clubLogoUrl: 'https://media.api-sports.io/football/teams/85.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2021-07-06', fromTeamAr: 'إنتر ميلان', fromTeamEn: 'Inter Milan', toTeamAr: 'باريس سان جيرمان', toTeamEn: 'PSG', fee: '€68M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'ligue-1', teamSlug: 'psg', appearances: 19, minutes: 1680, ratingAvg: 7.79, goals: 5, assists: 8, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 9, penaltiesSaved: 0, motmCount: 4 },
      { season: '2024/25', leagueSlug: 'ligue-1', teamSlug: 'psg', appearances: 30, minutes: 2620, ratingAvg: 7.68, goals: 6, assists: 9, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 6, redCards: 0, cleanSheets: 14, penaltiesSaved: 0, motmCount: 5 },
    ],
  },
  {
    slug: 'mohamed-el-shenawy',
    fullNameAr: 'محمد الشناوي',
    fullNameEn: 'Mohamed El Shenawy',
    photoUrl: 'https://media.api-sports.io/football/players/18276.png',
    birthDate: '1988-12-18',
    heightCm: 191,
    preferredFoot: 'Right',
    position: 'GK',
    shirtNumber: 1,
    teamSlug: 'al-ahly',
    nationalities: [
      { countryCode: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '🇪🇬', isPrimary: true },
    ],
    marketValueEur: 2200000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أفريقيا (4 مرات)', tournamentNameEn: 'CAF Champions League (x4)', clubNameAr: 'الأهلي المصري', clubNameEn: 'Al Ahly SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1577.png', season: '2020, 2021, 2023, 2024' },
      { tournamentNameAr: 'الدوري المصري الممتاز (7 مرات)', tournamentNameEn: 'Egyptian Premier League (x7)', clubNameAr: 'الأهلي المصري', clubNameEn: 'Al Ahly SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1577.png', season: '2017–2025' },
    ],
    transfers: [
      { date: '2016-07-01', fromTeamAr: 'بتروجيت', fromTeamEn: 'Petrojet', toTeamAr: 'الأهلي المصري', toTeamEn: 'Al Ahly SC', fee: '€350K', type: 'Permanent' },
    ],
    injuries: [
      { typeAr: 'خلع في الكتف', typeEn: 'Shoulder Dislocation', startDate: '2024-01-23', endDate: '2024-04-20', missedGames: 13 },
    ],
    seasons: [
      { season: '2025/26', leagueSlug: 'egyptian-premier-league', teamSlug: 'al-ahly', appearances: 16, minutes: 1440, ratingAvg: 7.56, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 1, redCards: 0, cleanSheets: 11, penaltiesSaved: 4, motmCount: 4 },
      { season: '2024/25', leagueSlug: 'egyptian-premier-league', teamSlug: 'al-ahly', appearances: 29, minutes: 2610, ratingAvg: 7.49, goals: 0, assists: 0, penaltiesScored: 0, penaltiesMissed: 0, disallowedGoals: 0, yellowCards: 2, redCards: 0, cleanSheets: 19, penaltiesSaved: 5, motmCount: 5 },
    ],
  },
  {
    slug: 'emam-ashour',
    fullNameAr: 'إمام عاشور',
    fullNameEn: 'Emam Ashour',
    photoUrl: 'https://media.api-sports.io/football/players/109681.png',
    birthDate: '1998-02-20',
    heightCm: 179,
    preferredFoot: 'Right',
    position: 'MF',
    shirtNumber: 22,
    teamSlug: 'al-ahly',
    nationalities: [
      { countryCode: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '🇪🇬', isPrimary: true },
    ],
    marketValueEur: 3500000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أفريقيا', tournamentNameEn: 'CAF Champions League', clubNameAr: 'الأهلي المصري', clubNameEn: 'Al Ahly SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1577.png', season: '2023/24' },
      { tournamentNameAr: 'الدوري المصري الممتاز', tournamentNameEn: 'Egyptian Premier League', clubNameAr: 'الأهلي المصري', clubNameEn: 'Al Ahly SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1577.png', season: '2023/24' },
    ],
    transfers: [
      { date: '2023-07-18', fromTeamAr: 'ميتيلاند', fromTeamEn: 'FC Midtjylland', toTeamAr: 'الأهلي المصري', toTeamEn: 'Al Ahly SC', fee: '€2.7M', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'egyptian-premier-league', teamSlug: 'al-ahly', appearances: 16, minutes: 1380, ratingAvg: 8.02, goals: 10, assists: 7, penaltiesScored: 2, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 6 },
      { season: '2024/25', leagueSlug: 'egyptian-premier-league', teamSlug: 'al-ahly', appearances: 30, minutes: 2590, ratingAvg: 7.89, goals: 14, assists: 11, penaltiesScored: 3, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 6, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
    ],
  },
  {
    slug: 'ahmed-sayed-zizo',
    fullNameAr: 'أحمد سيد زيزو',
    fullNameEn: 'Ahmed Sayed Zizo',
    photoUrl: 'https://media.api-sports.io/football/players/64095.png',
    birthDate: '1996-01-10',
    heightCm: 178,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 25,
    teamSlug: 'zamalek',
    nationalities: [
      { countryCode: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flagEmoji: '🇪🇬', isPrimary: true },
    ],
    marketValueEur: 4500000,
    trophies: [
      { tournamentNameAr: 'كأس الكونفدرالية الأفريقية', tournamentNameEn: 'CAF Confederation Cup', clubNameAr: 'الزمالك', clubNameEn: 'Zamalek SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1040.png', season: '2023/24' },
      { tournamentNameAr: 'الدوري المصري الممتاز (مرتان)', tournamentNameEn: 'Egyptian Premier League (x2)', clubNameAr: 'الزمالك', clubNameEn: 'Zamalek SC', clubLogoUrl: 'https://media.api-sports.io/football/teams/1040.png', season: '2020/21, 2021/22' },
    ],
    transfers: [
      { date: '2019-01-31', fromTeamAr: 'موريرينسي', fromTeamEn: 'Moreirense', toTeamAr: 'الزمالك', toTeamEn: 'Zamalek SC', fee: '€250K', type: 'Permanent' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'egyptian-premier-league', teamSlug: 'zamalek', appearances: 16, minutes: 1410, ratingAvg: 7.84, goals: 9, assists: 8, penaltiesScored: 4, penaltiesMissed: 0, disallowedGoals: 1, yellowCards: 2, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 5 },
      { season: '2024/25', leagueSlug: 'egyptian-premier-league', teamSlug: 'zamalek', appearances: 31, minutes: 2740, ratingAvg: 7.91, goals: 15, assists: 12, penaltiesScored: 6, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 9 },
    ],
  },
  {
    slug: 'cristiano-ronaldo',
    fullNameAr: 'كريستيانو رونالدو',
    fullNameEn: 'Cristiano Ronaldo',
    photoUrl: 'https://media.api-sports.io/football/players/874.png',
    birthDate: '1985-02-05',
    heightCm: 187,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 7,
    teamSlug: 'al-nassr',
    nationalities: [
      { countryCode: 'PT', nameAr: 'البرتغال', nameEn: 'Portugal', flagEmoji: '🇵🇹', isPrimary: true },
    ],
    marketValueEur: 15000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال أوروبا (5 مرات)', tournamentNameEn: 'UEFA Champions League (x5)', clubNameAr: 'مانشستر يونايتد / ريال مدريد', clubNameEn: 'Man Utd / Real Madrid', clubLogoUrl: 'https://media.api-sports.io/football/teams/541.png', season: '2008, 2014, 2016, 2017, 2018' },
      { tournamentNameAr: 'كأس أمم أوروبا (يورو 2016)', tournamentNameEn: 'UEFA Euro 2016', clubNameAr: 'منتخب البرتغال', clubNameEn: 'Portugal', clubLogoUrl: 'https://media.api-sports.io/football/teams/27.png', season: '2016' },
      { tournamentNameAr: 'كأس الملك سلمان للأندية', tournamentNameEn: 'Arab Club Champions Cup', clubNameAr: 'النصر السعودي', clubNameEn: 'Al Nassr', clubLogoUrl: 'https://media.api-sports.io/football/teams/2939.png', season: '2023' },
    ],
    transfers: [
      { date: '2023-01-01', fromTeamAr: 'مانشستر يونايتد', fromTeamEn: 'Manchester United', toTeamAr: 'النصر السعودي', toTeamEn: 'Al Nassr', fee: 'Free', type: 'Free Transfer' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'saudi-pro-league', teamSlug: 'al-nassr', appearances: 19, minutes: 1690, ratingAvg: 8.05, goals: 20, assists: 5, penaltiesScored: 6, penaltiesMissed: 1, disallowedGoals: 3, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 8 },
      { season: '2024/25', leagueSlug: 'saudi-pro-league', teamSlug: 'al-nassr', appearances: 31, minutes: 2740, ratingAvg: 8.12, goals: 32, assists: 8, penaltiesScored: 8, penaltiesMissed: 1, disallowedGoals: 4, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 11 },
      { season: '2023/24', leagueSlug: 'saudi-pro-league', teamSlug: 'al-nassr', appearances: 31, minutes: 2649, ratingAvg: 8.18, goals: 35, assists: 11, penaltiesScored: 8, penaltiesMissed: 0, disallowedGoals: 5, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 13 },
    ],
  },
  {
    slug: 'salem-al-dawsari',
    fullNameAr: 'سالم الدوسري',
    fullNameEn: 'Salem Al-Dawsari',
    photoUrl: 'https://media.api-sports.io/football/players/2891.png',
    birthDate: '1991-08-19',
    heightCm: 171,
    preferredFoot: 'Right',
    position: 'FW',
    shirtNumber: 29,
    teamSlug: 'al-hilal',
    nationalities: [
      { countryCode: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', flagEmoji: '🇸🇦', isPrimary: true },
    ],
    marketValueEur: 3000000,
    trophies: [
      { tournamentNameAr: 'دوري أبطال آسيا (مرتان)', tournamentNameEn: 'AFC Champions League (x2)', clubNameAr: 'الهلال السعودي', clubNameEn: 'Al Hilal', clubLogoUrl: 'https://media.api-sports.io/football/teams/2932.png', season: '2019, 2021' },
      { tournamentNameAr: 'دوري روشن السعودي (6 مرات)', tournamentNameEn: 'Saudi Pro League (x6)', clubNameAr: 'الهلال السعودي', clubNameEn: 'Al Hilal', clubLogoUrl: 'https://media.api-sports.io/football/teams/2932.png', season: '2017–2024' },
    ],
    transfers: [
      { date: '2018-01-21', fromTeamAr: 'الهلال السعودي', fromTeamEn: 'Al Hilal', toTeamAr: 'فياريال', toTeamEn: 'Villarreal', fee: 'Loan', type: 'Loan' },
    ],
    injuries: [],
    seasons: [
      { season: '2025/26', leagueSlug: 'saudi-pro-league', teamSlug: 'al-hilal', appearances: 19, minutes: 1640, ratingAvg: 7.94, goals: 11, assists: 10, penaltiesScored: 2, penaltiesMissed: 1, disallowedGoals: 1, yellowCards: 3, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 6 },
      { season: '2024/25', leagueSlug: 'saudi-pro-league', teamSlug: 'al-hilal', appearances: 31, minutes: 2680, ratingAvg: 7.89, goals: 16, assists: 12, penaltiesScored: 3, penaltiesMissed: 1, disallowedGoals: 2, yellowCards: 4, redCards: 0, cleanSheets: 0, penaltiesSaved: 0, motmCount: 7 },
    ],
  },
];
