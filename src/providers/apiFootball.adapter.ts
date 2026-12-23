import axios from 'axios';
import { env } from '../config/env';

const client = axios.create({
  baseURL: 'https://v3.football.api-sports.io',
  timeout: 8000,
});

export const apiFootballAdapter = {
  isConfigured(): boolean {
    return Boolean(env.API_FOOTBALL_KEY);
  },
  async fetchLiveFixtures() {
    if (!this.isConfigured()) return [];
    const { data } = await client.get('/fixtures', {
      params: { live: 'all' },
      headers: { 'x-apisports-key': env.API_FOOTBALL_KEY },
    });
    return data?.response || [];
  },
  async fetchFixtureEvents(fixtureExtId: string) {
    if (!this.isConfigured()) return [];
    const { data } = await client.get('/fixtures/events', {
      params: { fixture: fixtureExtId },
      headers: { 'x-apisports-key': env.API_FOOTBALL_KEY },
    });
    return data?.response || [];
  },
  async fetchFixtureLineups(fixtureExtId: string) {
    if (!this.isConfigured()) return [];
    const { data } = await client.get('/fixtures/lineups', {
      params: { fixture: fixtureExtId },
      headers: { 'x-apisports-key': env.API_FOOTBALL_KEY },
    });
    return data?.response || [];
  },
};
