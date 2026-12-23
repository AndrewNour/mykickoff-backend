import axios from 'axios';
import { env } from '../config/env';

export const newsApiAdapter = {
  async fetchExternalNews(lang: 'ar' | 'en' = 'en') {
    if (env.GNEWS_API_KEY) {
      const { data } = await axios.get('https://gnews.io/api/v4/search', {
        params: {
          q: lang === 'ar' ? 'كرة القدم' : 'football OR soccer',
          lang,
          max: 10,
          apikey: env.GNEWS_API_KEY,
        },
        timeout: 6000,
      });
      return data?.articles || [];
    }
    if (env.NEWS_API_KEY && lang === 'en') {
      const { data } = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: 'Premier League OR Champions League OR La Liga',
          language: 'en',
          pageSize: 10,
          apiKey: env.NEWS_API_KEY,
        },
        timeout: 6000,
      });
      return data?.articles || [];
    }
    return [];
  },
};
