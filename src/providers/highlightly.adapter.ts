import axios from 'axios';
import { env } from '../config/env';

const client = axios.create({
  baseURL: 'https://soccer.highlightly.net',
  timeout: 8000,
});

export const highlightlyAdapter = {
  isConfigured(): boolean {
    return Boolean(env.HIGHLIGHTLY_API_KEY);
  },
  async fetchHighlights(params: { matchId?: string; homeTeamName?: string; awayTeamName?: string; date?: string }) {
    if (!this.isConfigured()) return [];
    try {
      const { data } = await client.get('/highlights', {
        params: {
          ...(params.matchId ? { matchId: params.matchId } : {}),
          ...(params.homeTeamName ? { homeTeamName: params.homeTeamName } : {}),
          ...(params.awayTeamName ? { awayTeamName: params.awayTeamName } : {}),
          ...(params.date ? { date: params.date } : {}),
          limit: 6,
        },
        headers: { 'x-rapidapi-key': env.HIGHLIGHTLY_API_KEY },
      });
      const list = data?.data || [];
      return list.map((h: any) => ({
        titleAr: h.title || 'ملخص المباراة',
        titleEn: h.title || 'Match Highlights',
        type: h.type === 'VERIFIED' ? 'HIGHLIGHTS' : 'GOAL',
        url: h.url || h.embedUrl || '',
        embedUrl: h.embedUrl || '',
        thumbnailUrl: h.imgUrl || '',
        duration: h.duration || '',
        source: 'Highlightly',
      }));
    } catch {
      return [];
    }
  },
  async fetchMomentum(matchExtId: string) {
    if (!this.isConfigured()) return [];
    try {
      const { data } = await client.get(`/matches/${matchExtId}/momentum`, {
        headers: { 'x-rapidapi-key': env.HIGHLIGHTLY_API_KEY },
      });
      return data?.momentum || [];
    } catch {
      return [];
    }
  },
};
