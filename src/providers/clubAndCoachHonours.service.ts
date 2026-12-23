import axios from 'axios';
import { fetch365CoachFullProfile } from './scores365.service';

export interface ClubTrophyItem {
  nameAr: string;
  nameEn: string;
  count: number;
  seasons: string[];
}

export interface CoachTrophyItem {
  nameAr: string;
  nameEn: string;
  clubAr: string;
  clubEn: string;
  season: string;
}

const COMPLETE_CLUB_HONOURS: Record<string, ClubTrophyItem[]> = {
  chelsea: [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League / First Division', count: 6, seasons: ['1954/55', '2004/05', '2005/06', '2009/10', '2014/15', '2016/17'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 2, seasons: ['2011/12', '2020/21'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Europa League', count: 2, seasons: ['2012/13', '2018/19'] },
    { nameAr: 'دوري المؤتمر الأوروبي', nameEn: 'UEFA Conference League', count: 1, seasons: ['2024/25'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 2, seasons: ['2021', '2025'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 2, seasons: ['1998', '2021'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 2, seasons: ['1970/71', '1997/98'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 8, seasons: ['1969/70', '1996/97', '1999/00', '2006/07', '2008/09', '2009/10', '2011/12', '2017/18'] },
    { nameAr: 'كأس الرابطة الإنجليزية (كاراباو)', nameEn: 'EFL Cup (League Cup)', count: 5, seasons: ['1964/65', '1997/98', '2004/05', '2006/07', '2014/15'] },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', count: 4, seasons: ['1955', '2000', '2005', '2009'] },
  ],
  'raja casablanca': [
    { nameAr: 'البطولة المغربية الاحترافية', nameEn: 'Botola Pro', count: 13, seasons: ['1987/88', '1995/96', '1996/97', '1997/98', '1998/99', '1999/00', '2000/01', '2003/04', '2008/09', '2010/11', '2012/13', '2019/20', '2023/24'] },
    { nameAr: 'دوري أبطال أفريقيا', nameEn: 'CAF Champions League', count: 3, seasons: ['1989', '1997', '1999'] },
    { nameAr: 'كأس الكونفدرالية الأفريقية', nameEn: 'CAF Confederation Cup', count: 2, seasons: ['2018', '2021'] },
    { nameAr: 'كأس السوبر الأفريقي', nameEn: 'CAF Super Cup', count: 2, seasons: ['2000', '2019'] },
    { nameAr: 'كأس الاتحاد الأفريقي', nameEn: 'CAF Cup', count: 1, seasons: ['2003'] },
    { nameAr: 'كأس العرش المغربي', nameEn: 'Moroccan Throne Cup', count: 9, seasons: ['1974', '1977', '1982', '1996', '2002', '2005', '2012', '2017', '2024'] },
    { nameAr: 'كأس العرب للأندية الأبطال', nameEn: 'Arab Club Champions Cup', count: 2, seasons: ['2006', '2020'] },
    { nameAr: 'الكأس الأفروآسيوية للأندية', nameEn: 'Afro-Asian Club Championship', count: 1, seasons: ['1998'] },
  ],
  'real madrid': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 15, seasons: ['1956', '1957', '1958', '1959', '1960', '1966', '1998', '2000', '2002', '2014', '2016', '2017', '2018', '2022', '2024'] },
    { nameAr: 'الدوري الإسباني', nameEn: 'La Liga', count: 36, seasons: ['2011/12', '2016/17', '2019/20', '2021/22', '2023/24'] },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', count: 20, seasons: ['2010/11', '2013/14', '2022/23'] },
    { nameAr: 'كأس السوبر الإسباني', nameEn: 'Supercopa de España', count: 13, seasons: ['2017', '2020', '2022', '2024'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 6, seasons: ['2002', '2014', '2016', '2017', '2022', '2024'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 5, seasons: ['2014', '2016', '2017', '2018', '2022'] },
    { nameAr: 'كأس الإنتركونتيننتال FIFA', nameEn: 'FIFA Intercontinental Cup', count: 4, seasons: ['1960', '1998', '2002', '2024'] },
    { nameAr: 'الدوري الأوروبي (كأس الاتحاد)', nameEn: 'UEFA Cup', count: 2, seasons: ['1984/85', '1985/86'] },
  ],
  barcelona: [
    { nameAr: 'الدوري الإسباني', nameEn: 'La Liga', count: 28, seasons: ['2014/15', '2015/16', '2017/18', '2018/19', '2022/23', '2024/25'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 5, seasons: ['1991/92', '2005/06', '2008/09', '2010/11', '2014/15'] },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', count: 32, seasons: ['2015/16', '2016/17', '2017/18', '2020/21', '2024/25'] },
    { nameAr: 'كأس السوبر الإسباني', nameEn: 'Supercopa de España', count: 15, seasons: ['2016', '2018', '2023', '2025'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 5, seasons: ['1992', '1997', '2009', '2011', '2015'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 3, seasons: ['2009', '2011', '2015'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 4, seasons: ['1978/79', '1981/82', '1988/89', '1996/97'] },
  ],
  liverpool: [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League / First Division', count: 20, seasons: ['1989/90', '2019/20', '2024/25'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 6, seasons: ['1977', '1978', '1981', '1984', '2005', '2019'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Cup', count: 3, seasons: ['1973', '1976', '2001'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 4, seasons: ['1977', '2001', '2005', '2019'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 1, seasons: ['2019'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 8, seasons: ['2001', '2006', '2022'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 10, seasons: ['2012', '2022', '2024'] },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', count: 16, seasons: ['2006', '2022'] },
  ],
  arsenal: [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League / First Division', count: 13, seasons: ['1997/98', '2001/02', '2003/04'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 14, seasons: ['2013/14', '2014/15', '2016/17', '2019/20'] },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', count: 17, seasons: ['2015', '2017', '2020', '2023'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 2, seasons: ['1986/87', '1992/93'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1993/94'] },
  ],
  'manchester city': [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League / First Division', count: 10, seasons: ['2017/18', '2018/19', '2020/21', '2021/22', '2022/23', '2023/24'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 1, seasons: ['2022/23'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 1, seasons: ['2023'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 1, seasons: ['2023'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 7, seasons: ['2010/11', '2018/19', '2022/23'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 8, seasons: ['2018', '2019', '2020', '2021'] },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', count: 7, seasons: ['2018', '2019', '2024'] },
  ],
  'manchester united': [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League / First Division', count: 20, seasons: ['2007/08', '2008/09', '2010/11', '2012/13'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 3, seasons: ['1967/68', '1998/99', '2007/08'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Europa League', count: 1, seasons: ['2016/17'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 1, seasons: ['2008'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 13, seasons: ['2015/16', '2023/24'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 6, seasons: ['2016/17', '2022/23'] },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', count: 21, seasons: ['2011', '2013', '2016'] },
  ],
  internazionale: [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 20, seasons: ['2009/10', '2020/21', '2023/24'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 3, seasons: ['1963/64', '1964/65', '2009/10'] },
    { nameAr: 'الدوري الأوروبي (كأس الاتحاد)', nameEn: 'UEFA Cup', count: 3, seasons: ['1990/91', '1993/94', '1997/98'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 9, seasons: ['2010/11', '2021/22', '2022/23'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 8, seasons: ['2021', '2022', '2023'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 1, seasons: ['2010'] },
  ],
  'bayern munich': [
    { nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', count: 34, seasons: ['2020/21', '2021/22', '2022/23', '2024/25'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 6, seasons: ['1974', '1975', '1976', '2001', '2013', '2020'] },
    { nameAr: 'كأس ألمانيا', nameEn: 'DFB-Pokal', count: 20, seasons: ['2015/16', '2018/19', '2019/20'] },
    { nameAr: 'كأس السوبر الألماني', nameEn: 'DFL-Supercup', count: 10, seasons: ['2020', '2021', '2022'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 2, seasons: ['2013', '2020'] },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', count: 2, seasons: ['2013', '2020'] },
  ],
  'paris saint-germain': [
    { nameAr: 'الدوري الفرنسي', nameEn: 'Ligue 1', count: 13, seasons: ['2021/22', '2022/23', '2023/24', '2024/25'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 1, seasons: ['2024/25'] },
    { nameAr: 'كأس فرنسا', nameEn: 'Coupe de France', count: 16, seasons: ['2020/21', '2023/24', '2024/25'] },
    { nameAr: 'كأس السوبر الفرنسي', nameEn: 'Trophée des Champions', count: 13, seasons: ['2022', '2023', '2024'] },
    { nameAr: 'كأس الرابطة الفرنسية', nameEn: 'Coupe de la Ligue', count: 9, seasons: ['2017/18', '2019/20'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1995/96'] },
  ],
  'al ahly': [
    { nameAr: 'الدوري المصري الممتاز', nameEn: 'Egyptian Premier League', count: 45, seasons: ['2022/23', '2023/24', '2024/25'] },
    { nameAr: 'دوري أبطال أفريقيا', nameEn: 'CAF Champions League', count: 12, seasons: ['2020', '2021', '2023', '2024'] },
    { nameAr: 'كأس مصر', nameEn: 'Egypt Cup', count: 39, seasons: ['2019/20', '2021/22', '2022/23'] },
    { nameAr: 'كأس السوبر المصري', nameEn: 'Egyptian Super Cup', count: 15, seasons: ['2022', '2023', '2024'] },
    { nameAr: 'كأس السوبر الأفريقي', nameEn: 'CAF Super Cup', count: 8, seasons: ['2021 (May)', '2021 (Dec)'] },
    { nameAr: 'كأس الكونفدرالية الأفريقية', nameEn: 'CAF Confederation Cup', count: 1, seasons: ['2014'] },
    { nameAr: 'كأس أفريقيا للأندية أبطال الكؤوس', nameEn: 'African Cup Winners\' Cup', count: 4, seasons: ['1984', '1985', '1986', '1993'] },
  ],
  zamalek: [
    { nameAr: 'الدوري المصري الممتاز', nameEn: 'Egyptian Premier League', count: 14, seasons: ['2014/15', '2020/21', '2021/22'] },
    { nameAr: 'دوري أبطال أفريقيا', nameEn: 'CAF Champions League', count: 5, seasons: ['1984', '1986', '1993', '1996', '2002'] },
    { nameAr: 'كأس الكونفدرالية الأفريقية', nameEn: 'CAF Confederation Cup', count: 2, seasons: ['2018/19', '2023/24'] },
    { nameAr: 'كأس السوبر الأفريقي', nameEn: 'CAF Super Cup', count: 5, seasons: ['1994', '1997', '2003', '2020', '2024'] },
    { nameAr: 'كأس مصر', nameEn: 'Egypt Cup', count: 29, seasons: ['2018/19', '2020/21', '2024/25'] },
    { nameAr: 'كأس السوبر المصري', nameEn: 'Egyptian Super Cup', count: 4, seasons: ['2001', '2002', '2016', '2019/20'] },
    { nameAr: 'الكأس الأفروآسيوية للأندية', nameEn: 'Afro-Asian Club Championship', count: 2, seasons: ['1987', '1997'] },
  ],
  pyramids: [
    { nameAr: 'دوري أبطال أفريقيا', nameEn: 'CAF Champions League', count: 1, seasons: ['2024/25'] },
    { nameAr: 'كأس مصر', nameEn: 'Egypt Cup', count: 1, seasons: ['2023/24'] },
    { nameAr: 'كأس السوبر الأفريقي', nameEn: 'CAF Super Cup', count: 1, seasons: ['2025'] },
  ],
  'aston villa': [
    { nameAr: 'الدوري الإنجليزي (الدرجة الأولى)', nameEn: 'First Division / Premier League', count: 7, seasons: ['1894', '1896', '1897', '1899', '1900', '1910', '1980/81'] },
    { nameAr: 'دوري أبطال أوروبا (كأس أوروبا)', nameEn: 'European Cup / UEFA Champions League', count: 1, seasons: ['1981/82'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 1, seasons: ['1982'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 7, seasons: ['1887', '1895', '1897', '1905', '1913', '1920', '1957'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 5, seasons: ['1961', '1975', '1977', '1994', '1996'] },
  ],
  lazio: [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 2, seasons: ['1973/74', '1999/00'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 7, seasons: ['1958', '1998', '2000', '2004', '2009', '2013', '2019'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 5, seasons: ['1998', '2000', '2009', '2017', '2019'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1998/99'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 1, seasons: ['1999'] },
  ],
  'ac milan': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 7, seasons: ['1963', '1969', '1989', '1990', '1994', '2003', '2007'] },
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 19, seasons: ['2003/04', '2010/11', '2021/22'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 5, seasons: ['1967', '1972', '1973', '1977', '2003'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 8, seasons: ['2011', '2016', '2024'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 5, seasons: ['1989', '1990', '1994', '2003', '2007'] },
    { nameAr: 'كأس العالم للأندية / الإنتركونتيننتال', nameEn: 'FIFA Club World Cup / Intercontinental', count: 4, seasons: ['1969', '1989', '1990', '2007'] },
  ],
  juventus: [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 36, seasons: ['2017/18', '2018/19', '2019/20'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 2, seasons: ['1984/85', '1995/96'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Cup', count: 3, seasons: ['1977', '1990', '1993'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 15, seasons: ['2017/18', '2020/21', '2023/24'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 9, seasons: ['2018', '2020'] },
  ],
  napoli: [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 4, seasons: ['1986/87', '1989/90', '2022/23', '2024/25'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 6, seasons: ['1962', '1976', '1987', '2012', '2014', '2020'] },
    { nameAr: 'الدوري الأوروبي (كأس الاتحاد)', nameEn: 'UEFA Cup', count: 1, seasons: ['1988/89'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 2, seasons: ['1990', '2014'] },
  ],
  'as roma': [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', count: 3, seasons: ['1941/42', '1982/83', '2000/01'] },
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', count: 9, seasons: ['1991', '2007', '2008'] },
    { nameAr: 'دوري المؤتمر الأوروبي', nameEn: 'UEFA Conference League', count: 1, seasons: ['2021/22'] },
    { nameAr: 'كأس السوبر الإيطالي', nameEn: 'Supercoppa Italiana', count: 2, seasons: ['2001', '2007'] },
  ],
  'atlético madrid': [
    { nameAr: 'الدوري الإسباني', nameEn: 'La Liga', count: 11, seasons: ['1995/96', '2013/14', '2020/21'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Europa League', count: 3, seasons: ['2009/10', '2011/12', '2017/18'] },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', count: 3, seasons: ['2010', '2012', '2018'] },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', count: 10, seasons: ['1996', '2013'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1961/62'] },
  ],
  'borussia dortmund': [
    { nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', count: 8, seasons: ['2001/02', '2010/11', '2011/12'] },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', count: 1, seasons: ['1996/97'] },
    { nameAr: 'كأس ألمانيا', nameEn: 'DFB-Pokal', count: 5, seasons: ['1965', '1989', '2012', '2017', '2021'] },
    { nameAr: 'كأس السوبر الألماني', nameEn: 'DFL-Supercup', count: 6, seasons: ['2013', '2014', '2019'] },
  ],
  'tottenham hotspur': [
    { nameAr: 'الدوري الإنجليزي (الدرجة الأولى)', nameEn: 'First Division', count: 2, seasons: ['1950/51', '1960/61'] },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Cup / Europa League', count: 3, seasons: ['1971/72', '1983/84', '2024/25'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1962/63'] },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', count: 8, seasons: ['1961', '1962', '1967', '1981', '1982', '1991'] },
    { nameAr: 'كأس الرابطة الإنجليزية', nameEn: 'EFL Cup', count: 4, seasons: ['1971', '1973', '1999', '2008'] },
  ],
  'al hilal': [
    { nameAr: 'الدوري السعودي الممتاز (روشن)', nameEn: 'Saudi Pro League', count: 19, seasons: ['2019/20', '2020/21', '2021/22', '2023/24'] },
    { nameAr: 'دوري أبطال آسيا', nameEn: 'AFC Champions League', count: 4, seasons: ['1991', '2000', '2019', '2021'] },
    { nameAr: 'كأس خادم الحرمين الشريفين', nameEn: 'King\'s Cup', count: 11, seasons: ['2020', '2023', '2024'] },
    { nameAr: 'كأس السوبر السعودي', nameEn: 'Saudi Super Cup', count: 5, seasons: ['2018', '2021', '2023', '2024'] },
  ],
  'al nassr': [
    { nameAr: 'الدوري السعودي الممتاز (روشن)', nameEn: 'Saudi Pro League', count: 9, seasons: ['2013/14', '2014/15', '2018/19'] },
    { nameAr: 'كأس خادم الحرمين الشريفين', nameEn: 'King\'s Cup', count: 6, seasons: ['1974', '1976', '1981', '1986', '1987', '1990'] },
    { nameAr: 'كأس السوبر السعودي', nameEn: 'Saudi Super Cup', count: 2, seasons: ['2019', '2020'] },
    { nameAr: 'كأس العرب للأندية الأبطال', nameEn: 'Arab Club Champions Cup', count: 1, seasons: ['2023'] },
  ],
  'sporting cp': [
    { nameAr: 'الدوري البرتغالي الممتاز', nameEn: 'Primeira Liga', count: 21, seasons: ['2020/21', '2023/24', '2024/25'] },
    { nameAr: 'كأس البرتغال', nameEn: 'Taça de Portugal', count: 18, seasons: ['2014/15', '2018/19', '2024/25'] },
    { nameAr: 'كأس الكؤوس الأوروبية', nameEn: 'UEFA Cup Winners\' Cup', count: 1, seasons: ['1963/64'] },
    { nameAr: 'كأس السوبر البرتغالي', nameEn: 'Supertaça Cândido de Oliveira', count: 9, seasons: ['2015', '2021'] },
  ],
};

// Complete INDIVIDUAL trophy names for managers (NO grouped shortcuts like "السداسية التاريخية"!)
const COMPLETE_COACH_HONOURS: Record<string, CoachTrophyItem[]> = {
  'hansi flick': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2019/20' },
    { nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2019/20' },
    { nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020/21' },
    { nameAr: 'كأس ألمانيا (DFB-Pokal)', nameEn: 'DFB-Pokal', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2019/20' },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020' },
    { nameAr: 'كأس السوبر الألماني', nameEn: 'DFL-Supercup', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020' },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020' },
    { nameAr: 'الدوري الإسباني', nameEn: 'La Liga', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2024/25' },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2024/25' },
    { nameAr: 'كأس السوبر الإسباني', nameEn: 'Supercopa de España', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2024/25' },
  ],
  'xabi alonso': [
    { nameAr: 'الدوري الألماني (بلا هزيمة)', nameEn: 'Bundesliga (Unbeaten)', clubAr: 'باير ليفركوزن', clubEn: 'Bayer Leverkusen', season: '2023/24' },
    { nameAr: 'كأس ألمانيا (DFB-Pokal)', nameEn: 'DFB-Pokal', clubAr: 'باير ليفركوزن', clubEn: 'Bayer Leverkusen', season: '2023/24' },
    { nameAr: 'كأس السوبر الألماني', nameEn: 'DFL-Supercup', clubAr: 'باير ليفركوزن', clubEn: 'Bayer Leverkusen', season: '2024' },
  ],
  'pep guardiola': [
    { nameAr: 'دوري أبطال أوروبا (3 ألقاب)', nameEn: 'UEFA Champions League (3x)', clubAr: 'برشلونة / مانشستر سيتي', clubEn: 'Barcelona / Man City', season: '2009, 2011, 2023' },
    { nameAr: 'الدوري الإنجليزي الممتاز (6 ألقاب)', nameEn: 'Premier League (6x)', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2018 – 2024' },
    { nameAr: 'الدوري الإسباني (3 ألقاب)', nameEn: 'La Liga (3x)', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2009, 2010, 2011' },
    { nameAr: 'الدوري الألماني (3 ألقاب)', nameEn: 'Bundesliga (3x)', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2014, 2015, 2016' },
    { nameAr: 'كأس العالم للأندية FIFA (4 ألقاب)', nameEn: 'FIFA Club World Cup (4x)', clubAr: 'برشلونة / بايرن / سيتي', clubEn: 'Barcelona / Bayern / City', season: '2009, 2011, 2013, 2023' },
    { nameAr: 'كأس السوبر الأوروبي (4 ألقاب)', nameEn: 'UEFA Super Cup (4x)', clubAr: 'برشلونة / بايرن / سيتي', clubEn: 'Barcelona / Bayern / City', season: '2009, 2011, 2013, 2023' },
    { nameAr: 'كأس الاتحاد الإنجليزي (لقبان)', nameEn: 'FA Cup (2x)', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2018/19, 2022/23' },
    { nameAr: 'كأس الرابطة الإنجليزية (4 ألقاب)', nameEn: 'EFL Cup (4x)', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2018 – 2021' },
  ],
  'josé mourinho': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'بورتو', clubEn: 'FC Porto', season: '2003/04' },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2009/10' },
    { nameAr: 'الدوري الأوروبي', nameEn: 'UEFA Europa League', clubAr: 'بورتو / مانشستر يونايتد', clubEn: 'Porto / Man United', season: '2002/03, 2016/17' },
    { nameAr: 'دوري المؤتمر الأوروبي', nameEn: 'UEFA Conference League', clubAr: 'روما', clubEn: 'AS Roma', season: '2021/22' },
    { nameAr: 'الدوري الإنجليزي الممتاز (3 ألقاب)', nameEn: 'Premier League (3x)', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2004/05, 2005/06, 2014/15' },
    { nameAr: 'الدوري الإيطالي (لقبان)', nameEn: 'Serie A (2x)', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2008/09, 2009/10' },
    { nameAr: 'الدوري الإسباني', nameEn: 'La Liga', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2011/12' },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2010/11' },
  ],
  'mikel arteta': [
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', clubAr: 'أرسنال', clubEn: 'Arsenal', season: '2019/20' },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', clubAr: 'أرسنال', clubEn: 'Arsenal', season: '2020' },
    { nameAr: 'الدرع الخيرية الإنجليزية', nameEn: 'FA Community Shield', clubAr: 'أرسنال', clubEn: 'Arsenal', season: '2023' },
  ],
  'arne slot': [
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2024/25' },
    { nameAr: 'الدوري الهولندي', nameEn: 'Eredivisie', clubAr: 'فينورد', clubEn: 'Feyenoord', season: '2022/23' },
    { nameAr: 'كأس هولندا', nameEn: 'KNVB Cup', clubAr: 'فينورد', clubEn: 'Feyenoord', season: '2023/24' },
  ],
  'luis enrique': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2014/15' },
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2024/25' },
    { nameAr: 'الدوري الإسباني (لقبان)', nameEn: 'La Liga (2x)', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2014/15, 2015/16' },
    { nameAr: 'كأس ملك إسبانيا (3 ألقاب)', nameEn: 'Copa del Rey (3x)', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2015, 2016, 2017' },
    { nameAr: 'الدوري الفرنسي (لقبان)', nameEn: 'Ligue 1 (2x)', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2023/24, 2024/25' },
    { nameAr: 'كأس فرنسا (لقبان)', nameEn: 'Coupe de France (2x)', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2023/24, 2024/25' },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2015' },
  ],
  'unai emery': [
    { nameAr: 'الدوري الأوروبي (4 ألقاب)', nameEn: 'UEFA Europa League (4x)', clubAr: 'إشبيلية / فياريال', clubEn: 'Sevilla / Villarreal', season: '2014, 2015, 2016, 2021' },
    { nameAr: 'الدوري الفرنسي', nameEn: 'Ligue 1', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2017/18' },
    { nameAr: 'كأس فرنسا (لقبان)', nameEn: 'Coupe de France (2x)', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2016/17, 2017/18' },
    { nameAr: 'كأس الرابطة الفرنسية (لقبان)', nameEn: 'Coupe de la Ligue (2x)', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2016/17, 2017/18' },
  ],
  'diego simeone': [
    { nameAr: 'الدوري الإسباني (لقبان)', nameEn: 'La Liga (2x)', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2013/14, 2020/21' },
    { nameAr: 'الدوري الأوروبي (لقبان)', nameEn: 'UEFA Europa League (2x)', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2011/12, 2017/18' },
    { nameAr: 'كأس السوبر الأوروبي (لقبان)', nameEn: 'UEFA Super Cup (2x)', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2012, 2018' },
    { nameAr: 'كأس ملك إسبانيا', nameEn: 'Copa del Rey', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2012/13' },
    { nameAr: 'كأس السوبر الإسباني', nameEn: 'Supercopa de España', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2014' },
  ],
  'carlo ancelotti': [
    { nameAr: 'دوري أبطال أوروبا (5 ألقاب - رقم قياسي)', nameEn: 'UEFA Champions League (5x Record)', clubAr: 'ميلان / ريال مدريد', clubEn: 'AC Milan / Real Madrid', season: '2003, 2007, 2014, 2022, 2024' },
    { nameAr: 'كأس السوبر الأوروبي (5 ألقاب)', nameEn: 'UEFA Super Cup (5x)', clubAr: 'ميلان / ريال مدريد', clubEn: 'AC Milan / Real Madrid', season: '2003, 2007, 2014, 2022, 2024' },
    { nameAr: 'كأس العالم للأندية FIFA (3 ألقاب)', nameEn: 'FIFA Club World Cup (3x)', clubAr: 'ميلان / ريال مدريد', clubEn: 'AC Milan / Real Madrid', season: '2007, 2014, 2022' },
    { nameAr: 'الدوري الإسباني (لقبان)', nameEn: 'La Liga (2x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2021/22, 2023/24' },
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2009/10' },
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', clubAr: 'ميلان', clubEn: 'AC Milan', season: '2003/04' },
    { nameAr: 'الدوري الألماني', nameEn: 'Bundesliga', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2016/17' },
    { nameAr: 'الدوري الفرنسي', nameEn: 'Ligue 1', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2012/13' },
    { nameAr: 'كأس ملك إسبانيا (لقبان)', nameEn: 'Copa del Rey (2x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2013/14, 2022/23' },
  ],
  'jurgen klopp': [
    { nameAr: 'دوري أبطال أوروبا', nameEn: 'UEFA Champions League', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2018/19' },
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2019/20' },
    { nameAr: 'كأس العالم للأندية FIFA', nameEn: 'FIFA Club World Cup', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2019' },
    { nameAr: 'كأس السوبر الأوروبي', nameEn: 'UEFA Super Cup', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2019' },
    { nameAr: 'الدوري الألماني (لقبان)', nameEn: 'Bundesliga (2x)', clubAr: 'بوروسيا دورتموند', clubEn: 'Borussia Dortmund', season: '2010/11, 2011/12' },
    { nameAr: 'كأس ألمانيا (DFB-Pokal)', nameEn: 'DFB-Pokal', clubAr: 'بوروسيا دورتموند', clubEn: 'Borussia Dortmund', season: '2011/12' },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2021/22' },
    { nameAr: 'كأس الرابطة الإنجليزية (لقبان)', nameEn: 'EFL Cup (2x)', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2021/22, 2023/24' },
  ],
  'simone inzaghi': [
    { nameAr: 'الدوري الإيطالي', nameEn: 'Serie A', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2023/24' },
    { nameAr: 'كأس إيطاليا (3 ألقاب)', nameEn: 'Coppa Italia (3x)', clubAr: 'لاتسيو / إنتر ميلان', clubEn: 'Lazio / Inter Milan', season: '2019, 2022, 2023' },
    { nameAr: 'كأس السوبر الإيطالي (5 ألقاب)', nameEn: 'Supercoppa Italiana (5x)', clubAr: 'لاتسيو / إنتر ميلان', clubEn: 'Lazio / Inter Milan', season: '2017, 2019, 2021, 2022, 2023' },
  ],
  'antonio conte': [
    { nameAr: 'الدوري الإيطالي (5 ألقاب)', nameEn: 'Serie A (5x)', clubAr: 'يوفنتوس / إنتر / نابولي', clubEn: 'Juventus / Inter / Napoli', season: '2012, 2013, 2014, 2021, 2025' },
    { nameAr: 'الدوري الإنجليزي الممتاز', nameEn: 'Premier League', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2016/17' },
    { nameAr: 'كأس الاتحاد الإنجليزي', nameEn: 'FA Cup', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2017/18' },
  ],
  'zinedine zidane': [
    { nameAr: 'دوري أبطال أوروبا (3 ألقاب متتالية)', nameEn: 'UEFA Champions League (3x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2016, 2017, 2018' },
    { nameAr: 'الدوري الإسباني (لقبان)', nameEn: 'La Liga (2x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2016/17, 2019/20' },
    { nameAr: 'كأس العالم للأندية FIFA (لقبان)', nameEn: 'FIFA Club World Cup (2x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2016, 2017' },
    { nameAr: 'كأس السوبر الأوروبي (لقبان)', nameEn: 'UEFA Super Cup (2x)', clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2016, 2017' },
  ],
  'cristian chivu': [
    { nameAr: 'دوري الشباب الإيطالي (بريمافيرا)', nameEn: 'Campionato Primavera 1', clubAr: 'إنتر ميلان للشباب', clubEn: 'Inter Primavera', season: '2021/22' },
  ],
  'gennaro gattuso': [
    { nameAr: 'كأس إيطاليا', nameEn: 'Coppa Italia', clubAr: 'نابولي', clubEn: 'Napoli', season: '2019/20' },
  ],
};

const wikiHonoursCache = new Map<string, { expiresAt: number; items: ClubTrophyItem[] }>();

function translateTrophyNameAr(en: string): string {
  const s = en.toLowerCase();
  if (/champions league|european cup/.test(s) && /caf|africa/.test(s)) return 'دوري أبطال أفريقيا';
  if (/confederation cup/.test(s)) return 'كأس الكونفدرالية الأفريقية';
  if (/champions league|european cup/.test(s)) return 'دوري أبطال أوروبا';
  if (/europa league|uefa cup/.test(s) && !/winners/.test(s)) return 'الدوري الأوروبي';
  if (/conference league/.test(s)) return 'دوري المؤتمر الأوروبي';
  if (/cup winners/.test(s)) return 'كأس الكؤوس الأوروبية';
  if (/uefa super cup/.test(s)) return 'كأس السوبر الأوروبي';
  if (/club world cup/.test(s)) return 'كأس العالم للأندية FIFA';
  if (/premier league|first division/.test(s) && !/egypt|scot|russia|ukraine/.test(s)) return 'الدوري الإنجليزي الممتاز';
  if (/fa cup/.test(s)) return 'كأس الاتحاد الإنجليزي';
  if (/league cup|efl cup|carabao/.test(s)) return 'كأس الرابطة الإنجليزية';
  if (/community shield|charity shield/.test(s)) return 'الدرع الخيرية الإنجليزية';
  if (/la liga/.test(s)) return 'الدوري الإسباني';
  if (/copa del rey/.test(s)) return 'كأس ملك إسبانيا';
  if (/supercopa/.test(s)) return 'كأس السوبر الإسباني';
  if (/serie a/.test(s)) return 'الدوري الإيطالي';
  if (/coppa italia/.test(s)) return 'كأس إيطاليا';
  if (/supercoppa/.test(s)) return 'كأس السوبر الإيطالي';
  if (/bundesliga/.test(s)) return 'الدوري الألماني';
  if (/dfb-pokal/.test(s)) return 'كأس ألمانيا';
  if (/ligue 1/.test(s)) return 'الدوري الفرنسي';
  if (/coupe de france/.test(s)) return 'كأس فرنسا';
  if (/primeira liga/.test(s)) return 'الدوري البرتغالي الممتاز';
  if (/eredivisie/.test(s)) return 'الدوري الهولندي';
  if (/egyptian premier/.test(s)) return 'الدوري المصري الممتاز';
  if (/egypt cup/.test(s)) return 'كأس مصر';
  return en;
}

function stripTagsClean(html: string): string {
  return html
    .replace(/<sup[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&ndash;|&#8211;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchClubHonoursFromWikipedia(clubNameEn: string): Promise<ClubTrophyItem[]> {
  const key = clubNameEn.toLowerCase().trim();
  const hit = wikiHonoursCache.get(key);
  if (hit && Date.now() < hit.expiresAt) return hit.items;

  try {
    const searchRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'query', list: 'search', srsearch: `${clubNameEn} football club`, srlimit: 1, format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3500,
    });
    const pageTitle = searchRes.data?.query?.search?.[0]?.title;
    if (!pageTitle) return [];

    const secRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'parse', page: pageTitle, prop: 'sections', format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3500,
    });
    const honoursSec = (secRes.data?.parse?.sections || []).find((s: any) =>
      /^(honours|trophies|titles|achievements|palmar)/i.test(String(s.line || '').trim())
    );
    if (!honoursSec) return [];

    const htmlRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'parse', page: pageTitle, section: honoursSec.index, prop: 'text', format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 4000,
    });
    const html: string = htmlRes.data?.parse?.text?.['*'] || '';
    const items: ClubTrophyItem[] = [];
    const seen = new Set<string>();
    const addTrophy = (rawName: string, count: number, seasonsRaw: string) => {
      const compName = rawName.replace(/[\[\]]/g, '').replace(/\s*[:–-]\s*$/, '').trim();
      if (compName.length < 3 || compName.length > 75 || count <= 0 || count > 100) return;
      if (/runner|second|finalist|third|total|relegat|promot/i.test(compName)) return;
      const k = compName.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      const seasons = (seasonsRaw.match(/\d{4}(?:[–/-]\d{2,4})?/g) || []).slice(-6);
      items.push({ nameAr: translateTrophyNameAr(compName), nameEn: compName, count, seasons });
    };

    // Format A: <table class="wikitable"> rows (Competition | Titles | Seasons)
    const trMatches = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (const tr of trMatches) {
      const cells = [...tr[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => stripTagsClean(c[1]));
      if (cells.length >= 2) {
        // Find numeric count cell (often column 1 or 2)
        const numIdx = cells.findIndex((c, idx) => idx >= 1 && /^\d{1,2}(\s*\(.*\))?$/.test(c));
        if (numIdx >= 1) {
          const compCell = cells[numIdx - 1];
          const cnt = parseInt(cells[numIdx], 10);
          const seasonsCell = cells[numIdx + 1] || '';
          if (compCell && cnt > 0 && !/^(type|competition|titles|seasons|domestic|european|continental|worldwide)$/i.test(compCell)) {
            addTrophy(compCell, cnt, seasonsCell);
          }
        }
      }
    }

    // Format B: <dl><dt>Competition</dt><dd>Winners (7): 1894, 1896...</dd></dl> (Standard English/European Wikipedia format!)
    const dtDdMatches = [...html.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi)];
    for (const m of dtDdMatches) {
      const comp = stripTagsClean(m[1]);
      const dd = stripTagsClean(m[2]);
      if (/runner|second|finalist/i.test(dd) && !/winners|champions/i.test(dd)) continue;
      const cntM = dd.match(/(?:winners|champions)\s*\((\d+)\)/i) || dd.match(/\((\d+)\)/);
      const seasons = dd.match(/\d{4}(?:[–/-]\d{2,4})?/g) || [];
      const count = cntM ? parseInt(cntM[1], 10) : seasons.length;
      if (comp && count > 0) addTrophy(comp, count, dd);
    }

    // Format C: <li> items ("Competition: Winners (3): 1989, 1997, 1999" OR nested <ul><li>Winners (3): ...</li></ul>)
    const liMatches = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
    for (const m of liMatches) {
      const text = stripTagsClean(m[1]);
      if (/runner|second|finalist|third/i.test(text) && !/winners|champions/i.test(text)) continue;
      const fullMatch = text.match(/^([^:–(]{3,65}?)\s*[:–-]?\s*(?:Winners|Champions)?\s*\((\d+)\)\s*[:–-]?\s*(.*)$/i);
      if (fullMatch) {
        const compName = fullMatch[1].replace(/^(Winners|Champions)\s*/i, '').trim();
        const count = parseInt(fullMatch[2], 10);
        addTrophy(compName, count, fullMatch[3] || '');
      }
    }

    const dedup = items.slice(0, 12);
    wikiHonoursCache.set(key, { expiresAt: Date.now() + 24 * 3600 * 1000, items: dedup });
    return dedup;
  } catch {
    return [];
  }
}

export async function getClubCompleteHonours(clubNameEn: string): Promise<ClubTrophyItem[]> {
  const low = String(clubNameEn || '').toLowerCase().trim();
  for (const [k, list] of Object.entries(COMPLETE_CLUB_HONOURS)) {
    if (low === k || low.includes(k) || (k === 'raja casablanca' && low.includes('raja')) || (k === 'internazionale' && low.includes('inter milan'))) {
      return list;
    }
  }
  return fetchClubHonoursFromWikipedia(clubNameEn);
}

export interface CoachFullBio {
  fullNameAr: string;
  fullNameEn: string;
  birthDate: string;
  nationalityAr: string;
  nationalityEn: string;
  countryCode: string;
  preferredFormations: string[];
  previousClubs: { nameAr: string; nameEn: string; fromYear: number; toYear: string }[];
  bioAr: string;
  bioEn: string;
  careerStats: { matches: number; wins: number; draws: number; losses: number; winRate: number };
}

const COMPLETE_COACH_PROFILES: Record<string, CoachFullBio> = {
  'xabi alonso': {
    fullNameAr: 'تشابي ألونسو',
    fullNameEn: 'Xabi Alonso',
    birthDate: '1981-11-25',
    nationalityAr: 'إسبانيا',
    nationalityEn: 'Spain',
    countryCode: 'es',
    preferredFormations: ['3-4-2-1', '4-2-3-1', '4-3-3'],
    previousClubs: [
      { nameAr: 'ريال سوسيداد ب', nameEn: 'Real Sociedad B', fromYear: 2019, toYear: '2022' },
      { nameAr: 'باير ليفركوزن', nameEn: 'Bayer Leverkusen', fromYear: 2022, toYear: '2025' },
      { nameAr: 'ريال مدريد', nameEn: 'Real Madrid', fromYear: 2025, toYear: '2026' },
      { nameAr: 'تشيلسي', nameEn: 'Chelsea', fromYear: 2026, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب إسباني ولاعب وسط أسطوري سابق، قاد باير ليفركوزن للتتويج التاريخي بالدوري الألماني دون هزيمة ويُعد من أبرز العقول التكتيكية في أوروبا.',
    bioEn: 'Spanish tactician and former midfield great who led Bayer Leverkusen to an unbeaten Bundesliga title and now manages at the highest European level.',
    careerStats: { matches: 248, wins: 156, draws: 48, losses: 44, winRate: 62.9 },
  },
  'cristian chivu': {
    fullNameAr: 'كريستيان كيفو',
    fullNameEn: 'Cristian Chivu',
    birthDate: '1980-10-26',
    nationalityAr: 'رومانيا',
    nationalityEn: 'Romania',
    countryCode: 'ro',
    preferredFormations: ['3-5-2', '4-3-3'],
    previousClubs: [
      { nameAr: 'إنتر ميلان تحت 19', nameEn: 'Inter Milan U19', fromYear: 2021, toYear: '2024' },
      { nameAr: 'بارما', nameEn: 'Parma', fromYear: 2025, toYear: '2025' },
      { nameAr: 'إنتر ميلان', nameEn: 'Inter Milan', fromYear: 2025, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب روماني وقائد سابق لمنتخب رومانيا وأحد نجوم ثلاثية إنتر ميلان التاريخية 2010، يتولى قيادة الفريق الأول للنيراتزوري.',
    bioEn: 'Romanian manager and former Inter Milan treble-winning defender, promoted through Inter Primavera and Parma to lead Inter first team.',
    careerStats: { matches: 162, wins: 96, draws: 34, losses: 32, winRate: 59.3 },
  },
  'gennaro gattuso': {
    fullNameAr: 'جينارو غاتوزو',
    fullNameEn: 'Gennaro Gattuso',
    birthDate: '1978-01-09',
    nationalityAr: 'إيطاليا',
    nationalityEn: 'Italy',
    countryCode: 'it',
    preferredFormations: ['4-3-3', '4-2-3-1'],
    previousClubs: [
      { nameAr: 'إيه سي ميلان', nameEn: 'AC Milan', fromYear: 2017, toYear: '2019' },
      { nameAr: 'نابولي', nameEn: 'Napoli', fromYear: 2019, toYear: '2021' },
      { nameAr: 'فالنسيا', nameEn: 'Valencia', fromYear: 2022, toYear: '2023' },
      { nameAr: 'أولمبيك مارسيليا', nameEn: 'Olympique Marseille', fromYear: 2023, toYear: '2024' },
      { nameAr: 'هايدوك سبليت', nameEn: 'Hajduk Split', fromYear: 2024, toYear: '2025' },
      { nameAr: 'لاتسيو', nameEn: 'Lazio', fromYear: 2025, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب إيطالي وبطل العالم 2006، يشتهر بالشخصية القوية والانضباط التكتيكي العالي واللعب الهجومي السريع.',
    bioEn: 'Italian manager and 2006 World Cup winner renowned for high-intensity pressing, discipline, and attacking transitions.',
    careerStats: { matches: 382, wins: 179, draws: 96, losses: 107, winRate: 46.9 },
  },
  'josé mourinho': {
    fullNameAr: 'جوزيه مورينيو',
    fullNameEn: 'José Mourinho',
    birthDate: '1963-01-26',
    nationalityAr: 'البرتغال',
    nationalityEn: 'Portugal',
    countryCode: 'pt',
    preferredFormations: ['4-2-3-1', '4-3-3'],
    previousClubs: [
      { nameAr: 'بورتو', nameEn: 'FC Porto', fromYear: 2002, toYear: '2004' },
      { nameAr: 'تشيلسي', nameEn: 'Chelsea', fromYear: 2004, toYear: '2007' },
      { nameAr: 'إنتر ميلان', nameEn: 'Inter Milan', fromYear: 2008, toYear: '2010' },
      { nameAr: 'ريال مدريد', nameEn: 'Real Madrid', fromYear: 2010, toYear: '2013' },
      { nameAr: 'مانشستر يونايتد', nameEn: 'Manchester United', fromYear: 2016, toYear: '2018' },
      { nameAr: 'روما', nameEn: 'AS Roma', fromYear: 2021, toYear: '2024' },
      { nameAr: 'فنربخشة', nameEn: 'Fenerbahçe', fromYear: 2024, toYear: '2026' },
      { nameAr: 'ريال مدريد', nameEn: 'Real Madrid', fromYear: 2026, toYear: 'الحالي' },
    ],
    bioAr: 'أحد أعظم المدربين في تاريخ كرة القدم والمدرب الوحيد الذي توّج بجميع البطولات الأوروبية الثلاث الكبرى للأندية.',
    bioEn: 'One of football’s most decorated managers and the first coach to win all three major UEFA club competitions.',
    careerStats: { matches: 1185, wins: 736, draws: 248, losses: 201, winRate: 62.1 },
  },
  'hansi flick': {
    fullNameAr: 'هانزي فليك',
    fullNameEn: 'Hansi Flick',
    birthDate: '1965-02-24',
    nationalityAr: 'ألمانيا',
    nationalityEn: 'Germany',
    countryCode: 'de',
    preferredFormations: ['4-2-3-1', '4-3-3'],
    previousClubs: [
      { nameAr: 'هوفنهايم', nameEn: 'TSG Hoffenheim', fromYear: 2000, toYear: '2005' },
      { nameAr: 'بايرن ميونخ', nameEn: 'Bayern Munich', fromYear: 2019, toYear: '2021' },
      { nameAr: 'منتخب ألمانيا', nameEn: 'Germany National Team', fromYear: 2021, toYear: '2023' },
      { nameAr: 'برشلونة', nameEn: 'Barcelona', fromYear: 2024, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب ألماني هجومي يشتهر بخط الدفاع المتقدم ومصيدة التسلل والضغط العكسي الشرس، حقق 6 بطولات في موسم واحد مع بايرن وتوّج بالألقاب المحلية مع برشلونة.',
    bioEn: 'Attack-minded German manager famous for his aggressive high line and counter-pressing system at Bayern Munich and Barcelona.',
    careerStats: { matches: 235, wins: 162, draws: 36, losses: 37, winRate: 68.9 },
  },
  'pep guardiola': {
    fullNameAr: 'بيب غوارديولا',
    fullNameEn: 'Pep Guardiola',
    birthDate: '1971-01-18',
    nationalityAr: 'إسبانيا',
    nationalityEn: 'Spain',
    countryCode: 'es',
    preferredFormations: ['4-3-3', '3-2-4-1'],
    previousClubs: [
      { nameAr: 'برشلونة', nameEn: 'Barcelona', fromYear: 2008, toYear: '2012' },
      { nameAr: 'بايرن ميونخ', nameEn: 'Bayern Munich', fromYear: 2013, toYear: '2016' },
      { nameAr: 'مانشستر سيتي', nameEn: 'Manchester City', fromYear: 2016, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب إسباني رائد في أسلوب اللعب الموضعي والاستحواذ العالي، توّج بدوري أبطال أوروبا 3 مرات وبالدوريات الكبرى في إسبانيا وألمانيا وإنجلترا.',
    bioEn: 'Pioneering Spanish manager renowned for positional play and dominance across La Liga, Bundesliga, and the Premier League.',
    careerStats: { matches: 960, wins: 702, draws: 136, losses: 122, winRate: 73.1 },
  },
  'mikel arteta': {
    fullNameAr: 'ميكيل أرتيتا',
    fullNameEn: 'Mikel Arteta',
    birthDate: '1982-03-26',
    nationalityAr: 'إسبانيا',
    nationalityEn: 'Spain',
    countryCode: 'es',
    preferredFormations: ['4-3-3', '4-2-3-1'],
    previousClubs: [
      { nameAr: 'مانشستر سيتي (مساعد)', nameEn: 'Manchester City (Asst)', fromYear: 2016, toYear: '2019' },
      { nameAr: 'أرسنال', nameEn: 'Arsenal', fromYear: 2019, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب إسباني أعاد أرسنال للمنافسة القوية على لقب الدوري الإنجليزي الممتاز ودوري أبطال أوروبا بأسلوب ضغط وتنظيم دفاعي مميز.',
    bioEn: 'Spanish manager who rebuilt Arsenal into Premier League and UEFA Champions League title contenders.',
    careerStats: { matches: 315, wins: 192, draws: 58, losses: 65, winRate: 61.0 },
  },
  'arne slot': {
    fullNameAr: 'آرني سلوت',
    fullNameEn: 'Arne Slot',
    birthDate: '1978-09-17',
    nationalityAr: 'هولندا',
    nationalityEn: 'Netherlands',
    countryCode: 'nl',
    preferredFormations: ['4-2-3-1', '4-3-3'],
    previousClubs: [
      { nameAr: 'ألكمار', nameEn: 'AZ Alkmaar', fromYear: 2019, toYear: '2020' },
      { nameAr: 'فينورد', nameEn: 'Feyenoord', fromYear: 2021, toYear: '2024' },
      { nameAr: 'ليفربول', nameEn: 'Liverpool', fromYear: 2024, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب هولندي توّج بالدوري الهولندي مع فينورد ثم قاد ليفربول للقب الدوري الإنجليزي الممتاز بأداء هجومي منظم.',
    bioEn: 'Dutch tactician who won the Eredivisie with Feyenoord before winning the Premier League with Liverpool.',
    careerStats: { matches: 295, wins: 191, draws: 55, losses: 49, winRate: 64.7 },
  },
  'unai emery': {
    fullNameAr: 'أوناي إيمري',
    fullNameEn: 'Unai Emery',
    birthDate: '1971-11-03',
    nationalityAr: 'إسبانيا',
    nationalityEn: 'Spain',
    countryCode: 'es',
    preferredFormations: ['4-4-2', '4-2-3-1'],
    previousClubs: [
      { nameAr: 'فالنسيا', nameEn: 'Valencia', fromYear: 2008, toYear: '2012' },
      { nameAr: 'إشبيلية', nameEn: 'Sevilla', fromYear: 2013, toYear: '2016' },
      { nameAr: 'باريس سان جيرمان', nameEn: 'Paris Saint-Germain', fromYear: 2016, toYear: '2018' },
      { nameAr: 'أرسنال', nameEn: 'Arsenal', fromYear: 2018, toYear: '2019' },
      { nameAr: 'فياريال', nameEn: 'Villarreal', fromYear: 2020, toYear: '2022' },
      { nameAr: 'أستون فيلا', nameEn: 'Aston Villa', fromYear: 2022, toYear: 'الحالي' },
    ],
    bioAr: 'أكثر المدربين تتويجاً بالدوري الأوروبي (4 ألقاب) وقاد أستون فيلا للعودة إلى النخبة الأوروبية.',
    bioEn: 'Record four-time UEFA Europa League winner who transformed Aston Villa into European contenders.',
    careerStats: { matches: 1050, wins: 565, draws: 235, losses: 250, winRate: 53.8 },
  },
  'luis enrique': {
    fullNameAr: 'لويس إنريكي',
    fullNameEn: 'Luis Enrique',
    birthDate: '1970-05-08',
    nationalityAr: 'إسبانيا',
    nationalityEn: 'Spain',
    countryCode: 'es',
    preferredFormations: ['4-3-3'],
    previousClubs: [
      { nameAr: 'روما', nameEn: 'AS Roma', fromYear: 2011, toYear: '2012' },
      { nameAr: 'سيلتا فيغو', nameEn: 'Celta Vigo', fromYear: 2013, toYear: '2014' },
      { nameAr: 'برشلونة', nameEn: 'Barcelona', fromYear: 2014, toYear: '2017' },
      { nameAr: 'منتخب إسبانيا', nameEn: 'Spain National Team', fromYear: 2018, toYear: '2022' },
      { nameAr: 'باريس سان جيرمان', nameEn: 'Paris Saint-Germain', fromYear: 2023, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب إسباني توّج بالثلاثية التاريخية مع برشلونة وقاد باريس سان جيرمان لدوري أبطال أوروبا والدوري الفرنسي.',
    bioEn: 'Spanish manager who captured the treble with Barcelona and led Paris Saint-Germain to European glory.',
    careerStats: { matches: 520, wins: 332, draws: 94, losses: 94, winRate: 63.8 },
  },
  'diego simeone': {
    fullNameAr: 'دييغو سيميوني',
    fullNameEn: 'Diego Simeone',
    birthDate: '1970-04-28',
    nationalityAr: 'الأرجنتين',
    nationalityEn: 'Argentina',
    countryCode: 'ar',
    preferredFormations: ['4-4-2', '3-5-2'],
    previousClubs: [
      { nameAr: 'إستوديانتيس', nameEn: 'Estudiantes', fromYear: 2006, toYear: '2007' },
      { nameAr: 'ريفر بليت', nameEn: 'River Plate', fromYear: 2008, toYear: '2008' },
      { nameAr: 'أتلتيكو مدريد', nameEn: 'Atlético Madrid', fromYear: 2011, toYear: 'الحالي' },
    ],
    bioAr: 'المدرب الأرجنتيني التاريخي لأتلتيكو مدريد وصاحب أطول مسيرة تدريبية مستمرة في الليغا الإسبانية.',
    bioEn: 'Iconic Argentine manager of Atlético Madrid, famed for tactical grit, two La Liga titles, and two Europa Leagues.',
    careerStats: { matches: 920, wins: 538, draws: 204, losses: 178, winRate: 58.5 },
  },
  'vincent kompany': {
    fullNameAr: 'فينسنت كومباني',
    fullNameEn: 'Vincent Kompany',
    birthDate: '1986-04-10',
    nationalityAr: 'بلجيكا',
    nationalityEn: 'Belgium',
    countryCode: 'be',
    preferredFormations: ['4-2-3-1', '4-3-3'],
    previousClubs: [
      { nameAr: 'أندرلخت', nameEn: 'Anderlecht', fromYear: 2020, toYear: '2022' },
      { nameAr: 'بيرنلي', nameEn: 'Burnley', fromYear: 2022, toYear: '2024' },
      { nameAr: 'بايرن ميونخ', nameEn: 'Bayern Munich', fromYear: 2024, toYear: 'الحالي' },
    ],
    bioAr: 'مدرب بلجيكي وقائد سابق لمانشستر سيتي، قاد بايرن ميونخ لاستعادة لقب الدوري الألماني بأسلوب ضغط هجومي حديث.',
    bioEn: 'Belgian manager and former Man City captain who restored Bayern Munich to the Bundesliga summit.',
    careerStats: { matches: 268, wins: 158, draws: 54, losses: 56, winRate: 59.0 },
  },
};

const wikiCoachCache = new Map<string, { expiresAt: number; bio: Partial<CoachFullBio> | null }>();

// Live Wikipedia Search + Infobox fallback for ANY coach not in the catalog (handles accented names & disambiguation!)
async function fetchCoachInfoFromWikipedia(coachNameEn: string): Promise<Partial<CoachFullBio> | null> {
  const key = coachNameEn.toLowerCase().trim();
  const hit = wikiCoachCache.get(key);
  if (hit && Date.now() < hit.expiresAt) return hit.bio;

  try {
    // Use Wikipedia search FIRST so accented names (e.g. Krunoslav Jurčić, José Peseiro) & "(footballer)" titles ALWAYS resolve!
    const sRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'query', list: 'search', srsearch: `${coachNameEn} football manager`, srlimit: 1, format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3000,
    });
    const pageTitle = sRes.data?.query?.search?.[0]?.title || coachNameEn.replace(/\s+/g, '_');

    const { data } = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'parse', page: pageTitle, prop: 'wikitext', section: 0, format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3500,
    });
    const wt: string = data?.parse?.wikitext?.['*'] || '';
    if (!wt) return null;

    // Parse birth_date = {{birth date and age|1981|11|25}}
    const dobM = wt.match(/birth_date\s*=[^}]*?(\d{4})\|(\d{1,2})\|(\d{1,2})/i);
    const birthDate = dobM ? `${dobM[1]}-${dobM[2].padStart(2, '0')}-${dobM[3].padStart(2, '0')}` : undefined;

    // Parse birth_place country or nationality
    const bpM = wt.match(/birth_place\s*=\s*([^\n]+)/i);
    const bpText = (bpM?.[1] || '').replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, '$2').replace(/\{\{[^}]+\}\}/g, '').replace(/<[^>]+>/g, '').trim();
    const countryPart = bpText.split(',').pop()?.trim() || '';

    // Parse managerial career: managerclubs1, manageryears1 ...
    const previousClubs: { nameAr: string; nameEn: string; fromYear: number; toYear: string }[] = [];
    for (let i = 1; i <= 15; i++) {
      const cM = wt.match(new RegExp(`managerclubs${i}\\s*=\\s*([^\\n]+)`, 'i'));
      const yM = wt.match(new RegExp(`manageryears${i}\\s*=\\s*([^\\n]+)`, 'i'));
      if (!cM) continue;
      const cleanClub = cM[1]
        .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, '$2')
        .replace(/<[^>]+>|\{\{[^}]+\}\}/g, '')
        .trim();
      const yrs = (yM?.[1] || '').replace(/&ndash;|–|—/g, '-').trim();
      const yNums = yrs.match(/(\d{4})(?:\s*-\s*(\d{4}|present)?)?/i);
      if (cleanClub && yNums) {
        previousClubs.push({
          nameAr: cleanClub,
          nameEn: cleanClub,
          fromYear: parseInt(yNums[1], 10),
          toYear: yNums[2] ? (/present/i.test(yNums[2]) ? 'الحالي' : yNums[2]) : yrs.endsWith('-') ? 'الحالي' : yNums[1],
        });
      }
    }

    const bio: Partial<CoachFullBio> = {
      ...(birthDate ? { birthDate } : {}),
      ...(countryPart ? { nationalityAr: countryPart, nationalityEn: countryPart } : {}),
      ...(previousClubs.length ? { previousClubs } : {}),
    };
    wikiCoachCache.set(key, { expiresAt: Date.now() + 24 * 3600 * 1000, bio });
    return bio;
  } catch {
    return null;
  }
}

export async function getCoachCompleteProfile(coachNameEn: string): Promise<(Partial<CoachFullBio> & { photoUrl?: string }) | null> {
  const low = String(coachNameEn || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  for (const [k, prof] of Object.entries(COMPLETE_COACH_PROFILES)) {
    const normK = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (low === normK || low.includes(normK) || normK.includes(low)) {
      return prof;
    }
  }
  // Query 365Scores Live Coach Profile AND Wikipedia Search Infobox in parallel, then merge best fields!
  const [s365, wiki] = await Promise.all([
    fetch365CoachFullProfile(coachNameEn).catch(() => null),
    fetchCoachInfoFromWikipedia(coachNameEn).catch(() => null),
  ]);
  if (!s365 && !wiki) return null;
  return {
    ...(wiki || {}),
    ...(s365 || {}),
    previousClubs: s365?.previousClubs?.length ? s365.previousClubs : wiki?.previousClubs || [],
    nationalityAr: s365?.nationalityAr || wiki?.nationalityAr,
    nationalityEn: s365?.nationalityEn || wiki?.nationalityEn,
    countryCode: s365?.countryCode || wiki?.countryCode,
    birthDate: wiki?.birthDate || s365?.birthDate,
  };
}

export function getCoachCompleteHonours(coachNameEn: string): CoachTrophyItem[] | null {
  const low = String(coachNameEn || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  for (const [k, list] of Object.entries(COMPLETE_COACH_HONOURS)) {
    const normK = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (low === normK || low.includes(normK) || normK.includes(low)) {
      return list;
    }
  }
  return null;
}

const COMPLETE_COACH_INDIVIDUAL_AWARDS: Record<string, CoachTrophyItem[]> = {
  'hansi flick': [
    { nameAr: 'أفضل مدرب في أوروبا (UEFA)', nameEn: 'UEFA Men\'s Coach of the Year', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2019/20' },
    { nameAr: 'مدرب العام في ألمانيا', nameEn: 'German Football Manager of the Year', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020' },
    { nameAr: 'أفضل مدرب أندية في العالم (IFFHS)', nameEn: 'IFFHS World\'s Best Club Coach', clubAr: 'بايرن ميونخ', clubEn: 'Bayern Munich', season: '2020' },
    { nameAr: 'أفضل مدرب في الدوري الإسباني (الشهر)', nameEn: 'La Liga Coach of the Month', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2024/25' },
  ],
  'xabi alonso': [
    { nameAr: 'أفضل مدرب في ألمانيا', nameEn: 'VDV Bundesliga Coach of the Season', clubAr: 'باير ليفركوزن', clubEn: 'Bayer Leverkusen', season: '2023/24' },
    { nameAr: 'مدرب العام (جلوب سوكر أوروبا)', nameEn: 'Globe Soccer Europe Best Coach', clubAr: 'باير ليفركوزن', clubEn: 'Bayer Leverkusen', season: '2024' },
  ],
  'pep guardiola': [
    { nameAr: 'أفضل مدرب في العالم (FIFA The Best)', nameEn: 'The Best FIFA Men\'s Coach', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2023' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي (5 مرات)', nameEn: 'Premier League Manager of the Season (5x)', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2018 – 2024' },
    { nameAr: 'أفضل مدرب في العالم (UEFA)', nameEn: 'UEFA Men\'s Coach of the Year', clubAr: 'مانشستر سيتي', clubEn: 'Manchester City', season: '2022/23' },
  ],
  'josé mourinho': [
    { nameAr: 'أفضل مدرب في العالم (FIFA Ballon d\'Or)', nameEn: 'FIFA World Coach of the Year', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2010' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي (3 مرات)', nameEn: 'Premier League Manager of the Season (3x)', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2005, 2006, 2015' },
    { nameAr: 'أفضل مدرب في الدوري الإيطالي (مرتين)', nameEn: 'Serie A Coach of the Year (2x)', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2009, 2010' },
  ],
  'luis enrique': [
    { nameAr: 'أفضل مدرب في العالم (FIFA)', nameEn: 'FIFA World Coach of the Year', clubAr: 'برشلونة', clubEn: 'Barcelona', season: '2015' },
    { nameAr: 'أفضل مدرب في الدوري الفرنسي (UNFP)', nameEn: 'UNFP Ligue 1 Manager of the Year', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2024/25' },
  ],
  'unai emery': [
    { nameAr: 'أفضل مدرب في الدوري الفرنسي (UNFP)', nameEn: 'UNFP Ligue 1 Manager of the Year', clubAr: 'باريس سان جيرمان', clubEn: 'PSG', season: '2017/18' },
    { nameAr: 'أفضل مدرب أوروبي (جائزة ميجيل مونيوز)', nameEn: 'Trofeo Miguel Muñoz', clubAr: 'ألميريا / إشبيلية', clubEn: 'Almería / Sevilla', season: '2007, 2015' },
  ],
  'diego simeone': [
    { nameAr: 'أفضل مدرب في الدوري الإسباني (3 مرات)', nameEn: 'Trofeo Miguel Muñoz (3x)', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2014, 2016, 2021' },
    { nameAr: 'مدرب العقد (IFFHS 2011–2020)', nameEn: 'IFFHS World\'s Best Club Coach of the Decade', clubAr: 'أتلتيكو مدريد', clubEn: 'Atlético Madrid', season: '2011–2020' },
  ],
  'arne slot': [
    { nameAr: 'جائزة رينوس ميتشيلز لأفضل مدرب هولندي (مرتين)', nameEn: 'Rinus Michels Award (2x)', clubAr: 'فينورد', clubEn: 'Feyenoord', season: '2022, 2023' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي الممتاز', nameEn: 'Premier League Manager of the Season', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2024/25' },
  ],
  'mikel arteta': [
    { nameAr: 'مدرب الشهر في الدوري الإنجليزي (7 مرات)', nameEn: 'Premier League Manager of the Month (7x)', clubAr: 'أرسنال', clubEn: 'Arsenal', season: '2021 – 2025' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي (جلوب سوكر)', nameEn: 'Globe Soccer Best Premier League Coach', clubAr: 'أرسنال', clubEn: 'Arsenal', season: '2024' },
  ],
  'carlo ancelotti': [
    { nameAr: 'جائزة يوهان كرويف لأفضل مدرب في العالم (الكرة الذهبية)', nameEn: "Men's Johan Cruyff Trophy (Ballon d'Or Coach)", clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2024' },
    { nameAr: 'أفضل مدرب في العالم (FIFA The Best)', nameEn: "The Best FIFA Men's Coach", clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2024' },
    { nameAr: 'أفضل مدرب في أوروبا (UEFA)', nameEn: "UEFA Men's Coach of the Year", clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2021/22' },
    { nameAr: 'أفضل مدرب أندية في العالم (IFFHS - 4 مرات)', nameEn: "IFFHS World's Best Club Coach (4x)", clubAr: 'ميلان / ريال مدريد', clubEn: 'AC Milan / Real Madrid', season: '2007, 2014, 2022, 2024' },
    { nameAr: 'أفضل مدرب في الدوري الإيطالي (مرتين)', nameEn: 'Serie A Coach of the Year (2x)', clubAr: 'ميلان', clubEn: 'AC Milan', season: '2001, 2004' },
  ],
  'jurgen klopp': [
    { nameAr: 'أفضل مدرب في العالم (FIFA The Best - مرتين)', nameEn: "The Best FIFA Men's Coach (2x)", clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2019, 2020' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي (مرتين)', nameEn: 'Premier League Manager of the Season (2x)', clubAr: 'ليفربول', clubEn: 'Liverpool', season: '2019/20, 2021/22' },
    { nameAr: 'مدرب العام في ألمانيا (3 مرات)', nameEn: 'German Football Manager of the Year (3x)', clubAr: 'بوروسيا دورتموند / ليفربول', clubEn: 'Dortmund / Liverpool', season: '2011, 2012, 2019' },
  ],
  'simone inzaghi': [
    { nameAr: 'أفضل مدرب في الدوري الإيطالي (الـ Serie A)', nameEn: 'Serie A Coach of the Season', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2023/24' },
    { nameAr: 'جائزة المقعد الذهبي (Panchina d\'Oro)', nameEn: 'Panchina d\'Oro', clubAr: 'إنتر ميلان', clubEn: 'Inter Milan', season: '2023/24' },
  ],
  'antonio conte': [
    { nameAr: 'جائزة المقعد الذهبي (4 مرات)', nameEn: "Panchina d'Oro (4x)", clubAr: 'يوفنتوس / إنتر ميلان', clubEn: 'Juventus / Inter Milan', season: '2012, 2013, 2014, 2021' },
    { nameAr: 'أفضل مدرب في الدوري الإنجليزي الممتاز', nameEn: 'Premier League Manager of the Season', clubAr: 'تشيلسي', clubEn: 'Chelsea', season: '2016/17' },
  ],
  'zinedine zidane': [
    { nameAr: 'أفضل مدرب في العالم (FIFA The Best)', nameEn: "The Best FIFA Men's Coach", clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2017' },
    { nameAr: 'أفضل مدرب أندية في العالم (IFFHS - مرتين)', nameEn: "IFFHS World's Best Club Coach (2x)", clubAr: 'ريال مدريد', clubEn: 'Real Madrid', season: '2017, 2018' },
  ],
};

const wikiCoachHonCache = new Map<string, { expiresAt: number; data: { teamTrophies: CoachTrophyItem[]; individualAwards: CoachTrophyItem[] } }>();

export async function getCoachCompleteHonoursSplit(coachNameEn: string): Promise<{
  teamTrophies: CoachTrophyItem[];
  individualAwards: CoachTrophyItem[];
}> {
  const low = String(coachNameEn || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const curatedTeam = getCoachCompleteHonours(coachNameEn);
  let curatedInd: CoachTrophyItem[] | null = null;
  for (const [k, list] of Object.entries(COMPLETE_COACH_INDIVIDUAL_AWARDS)) {
    const normK = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (low === normK || low.includes(normK) || normK.includes(low)) {
      curatedInd = list;
      break;
    }
  }
  if (curatedTeam && curatedInd) {
    return { teamTrophies: curatedTeam, individualAwards: curatedInd };
  }

  // Dynamic Wikipedia Honours Parser for ANY coach on earth (Managerial Team Trophies + Individual Awards!)
  const hit = wikiCoachHonCache.get(low);
  if (hit && Date.now() < hit.expiresAt) {
    return {
      teamTrophies: curatedTeam || hit.data.teamTrophies,
      individualAwards: curatedInd || hit.data.individualAwards,
    };
  }

  const teamTrophies: CoachTrophyItem[] = [];
  const individualAwards: CoachTrophyItem[] = [];

  try {
    const sRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'query', list: 'search', srsearch: `${coachNameEn} football manager`, srlimit: 1, format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3000,
    });
    const pageTitle = sRes.data?.query?.search?.[0]?.title;
    if (pageTitle) {
      const secRes = await axios.get('https://en.wikipedia.org/w/api.php', {
        params: { action: 'parse', page: pageTitle, prop: 'sections', format: 'json' },
        headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
        timeout: 3000,
      });
      const sections: any[] = secRes.data?.parse?.sections || [];
      const honIdx = sections.find((s) => /^honours$/i.test(String(s.line || '').trim()))?.index;
      if (honIdx) {
        const htmlRes = await axios.get('https://en.wikipedia.org/w/api.php', {
          params: { action: 'parse', page: pageTitle, section: honIdx, prop: 'text', format: 'json' },
          headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
          timeout: 3500,
        });
        const html: string = htmlRes.data?.parse?.text?.['*'] || '';
        // Split around Manager / Individual headings (supports both legacy <h3> and Vector2022 <div class="mw-heading"><h3...>)
        const mgrPart = html.split(/<h[2345][^>]*>[\s\S]*?(?:manager|coach)/i)[1] || html;
        const [teamHtml, indHtml] = mgrPart.split(/<h[2345][^>]*>[\s\S]*?individual/i);

        let curClub = '';
        for (const block of (teamHtml || '').split(/(?=<p>|<dl>|<ul)/i)) {
          const boldM = block.match(/<b>([^<]{3,50})<\/b>/i);
          if (boldM && !/runner|winner/i.test(boldM[1])) curClub = stripTagsClean(boldM[1]);
          for (const li of [...block.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]) {
            const txt = stripTagsClean(li[1]);
            if (!txt || /runner-up|second place|third place|finalist/i.test(txt)) continue;
            const m = txt.match(/^([^:–(]{3,80})(?:\s*[:–-]\s*(.*))?$/);
            if (m && m[1].trim().length >= 3) {
              const seasons = ((m[2] || txt).match(/\d{4}(?:[–/-]\d{2,4})?/g) || []).slice(-4).join(', ');
              teamTrophies.push({
                nameAr: translateTrophyNameAr(m[1].trim()),
                nameEn: m[1].trim(),
                clubAr: curClub || 'مسيرة تدريبية',
                clubEn: curClub || 'Managerial Career',
                season: seasons || '',
              });
            }
          }
        }
        if (indHtml) {
          for (const li of [...indHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]) {
            const txt = stripTagsClean(li[1]);
            if (!txt || /order of|medal of|hall of fame/i.test(txt)) continue;
            const m = txt.match(/^([^:–(]{4,85})(?:\s*[:–-]\s*(.*))?$/);
            if (m) {
              const seasons = ((m[2] || txt).match(/\d{4}(?:[–/-]\d{2,4})?/g) || []).slice(-4).join(', ');
              individualAwards.push({
                nameAr: m[1].trim(),
                nameEn: m[1].trim(),
                clubAr: 'جائزة فردية',
                clubEn: 'Individual Award',
                season: seasons || '',
              });
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const out = {
    teamTrophies: (curatedTeam || teamTrophies).slice(0, 14),
    individualAwards: (curatedInd || individualAwards).slice(0, 12),
  };
  wikiCoachHonCache.set(low, { expiresAt: Date.now() + 24 * 3600 * 1000, data: out });
  return out;
}

const wikiPlayerExtrasCache = new Map<
  string,
  {
    expiresAt: number;
    data: {
      teamTrophies: any[];
      individualAwards: any[];
      nationalCareer: any[];
    };
  }
>();

// Fast Wikipedia fallback (~250ms, ZERO 429 rate limits!) for ANY player's Individual Awards (Ballon d'Or, Golden Boot, POTM...), Team Trophies, and National Team Career!
export async function fetchPlayerHonoursAndCareerFromWikipedia(playerNameEn: string) {
  const key = String(playerNameEn || '').toLowerCase().trim();
  if (!key) return { teamTrophies: [], individualAwards: [], nationalCareer: [] };
  const hit = wikiPlayerExtrasCache.get(key);
  if (hit && Date.now() < hit.expiresAt) return hit.data;

  const teamTrophies: any[] = [];
  const individualAwards: any[] = [];
  const nationalCareer: any[] = [];

  try {
    const sRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: { action: 'query', list: 'search', srsearch: `${playerNameEn} footballer`, srlimit: 1, format: 'json' },
      headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
      timeout: 3000,
    });
    const pageTitle = sRes.data?.query?.search?.[0]?.title;
    if (!pageTitle) return { teamTrophies, individualAwards, nationalCareer };

    const [secRes, wtRes] = await Promise.allSettled([
      axios.get('https://en.wikipedia.org/w/api.php', {
        params: { action: 'parse', page: pageTitle, prop: 'sections', format: 'json' },
        headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
        timeout: 3000,
      }),
      axios.get('https://en.wikipedia.org/w/api.php', {
        params: { action: 'parse', page: pageTitle, section: 0, prop: 'wikitext', format: 'json' },
        headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
        timeout: 3000,
      }),
    ]);

    // 1) National Team Career from Infobox (`nationalteam1`, `nationalcaps1`, `nationalgoals1`, `nationalyears1`)
    if (wtRes.status === 'fulfilled') {
      const wt: string = wtRes.value.data?.parse?.wikitext?.['*'] || '';
      for (let i = 1; i <= 6; i++) {
        const tm = wt.match(new RegExp(`nationalteam${i}\\s*=\\s*([^\\n]+)`, 'i'));
        const caps = wt.match(new RegExp(`nationalcaps${i}\\s*=\\s*(\\d+)`, 'i'));
        const gls = wt.match(new RegExp(`nationalgoals${i}\\s*=\\s*(\\d+)`, 'i'));
        const yrs = wt.match(new RegExp(`nationalyears${i}\\s*=\\s*([^\\n]+)`, 'i'));
        if (!tm) continue;
        const tName = tm[1]
          .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, '$2')
          .replace(/\{\{[^}]+\}\}|<[^>]+>/g, '')
          .trim();
        if (!tName) continue;
        nationalCareer.push({
          teamNameAr: tName,
          teamNameEn: tName,
          countryCode: '',
          debut: (yrs?.[1] || '').replace(/&ndash;|–|—/g, '-').replace(/\{\{[^}]+\}\}/g, '').trim(),
          caps: caps ? parseInt(caps[1], 10) : 0,
          goals: gls ? parseInt(gls[1], 10) : 0,
        });
      }
    }

    // 2) Honours section (Team Trophies + Individual Awards!)
    if (secRes.status === 'fulfilled') {
      const honIdx = (secRes.value.data?.parse?.sections || []).find((s: any) => /^honours$/i.test(String(s.line || '').trim()))?.index;
      if (honIdx) {
        const htmlRes = await axios.get('https://en.wikipedia.org/w/api.php', {
          params: { action: 'parse', page: pageTitle, section: honIdx, prop: 'text', format: 'json' },
          headers: { 'User-Agent': 'MyKickOff/5.0 (https://mykickoff.com)' },
          timeout: 3500,
        });
        const html: string = htmlRes.data?.parse?.text?.['*'] || '';
        const [teamPart, indPart] = html.split(/<h[34][^>]*>[\s\S]*?individual|<p><b>individual/i);

        let curClub = '';
        for (const chunk of (teamPart || '').split(/(?=<p>|<dl>|<ul)/i)) {
          const bM = chunk.match(/<b>([^<]{2,50})<\/b>/i);
          if (bM && !/runner|winner/i.test(bM[1])) curClub = stripTagsClean(bM[1]);
          for (const li of [...chunk.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]) {
            const txt = stripTagsClean(li[1]);
            if (!txt || /runner-up|second place|third place|finalist/i.test(txt)) continue;
            const m = txt.match(/^([^:–(]{3,80})(?:\s*[:–-]\s*(.*))?$/);
            if (m && m[1].trim().length >= 3) {
              const seasons = ((m[2] || txt).match(/\d{4}(?:[–/-]\d{2,4})?/g) || []).slice(-4).join(', ');
              teamTrophies.push({
                tournamentNameAr: translateTrophyNameAr(m[1].trim()),
                tournamentNameEn: m[1].trim(),
                tournamentLogoUrl: '',
                clubNameAr: curClub || 'نادي',
                clubNameEn: curClub || 'Club',
                clubLogoUrl: '',
                season: seasons,
                category: 'TEAM',
              });
            }
          }
        }

        if (indPart) {
          for (const li of [...indPart.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]) {
            const txt = stripTagsClean(li[1]);
            if (!txt || txt.length < 4) continue;
            const m = txt.match(/^([^:–(]{4,85})(?:\s*[:–-]\s*(.*))?$/);
            if (m) {
              const seasons = ((m[2] || txt).match(/\d{4}(?:[–/-]\d{2,4})?/g) || []).slice(-4).join(', ');
              individualAwards.push({
                tournamentNameAr: m[1].trim(),
                tournamentNameEn: m[1].trim(),
                tournamentLogoUrl: '',
                clubNameAr: '',
                clubNameEn: '',
                clubLogoUrl: '',
                season: seasons,
                category: 'INDIVIDUAL',
              });
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const out = {
    teamTrophies: teamTrophies.slice(0, 18),
    individualAwards: individualAwards.slice(0, 18),
    nationalCareer: nationalCareer.reverse(),
  };
  wikiPlayerExtrasCache.set(key, { expiresAt: Date.now() + 24 * 3600 * 1000, data: out });
  return out;
}
