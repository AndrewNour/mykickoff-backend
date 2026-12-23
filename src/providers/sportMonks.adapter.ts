import axios from 'axios';
import { env } from '../config/env';

const client = axios.create({
  baseURL: 'https://api.sportmonks.com/v3/football',
  timeout: 8000,
});

export const sportMonksAdapter = {
  isConfigured(): boolean {
    return Boolean(env.SPORTMONKS_KEY);
  },
  async fetchPlayerSeasonDeepStats(playerExtId: string) {
    if (!this.isConfigured()) return null;
    const { data } = await client.get(`/players/${playerExtId}`, {
      params: {
        api_token: env.SPORTMONKS_KEY,
        include: 'statistics.details;trophies;transfers',
      },
    });
    return data?.data || null;
  },
};
