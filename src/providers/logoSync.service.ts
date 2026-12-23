import { resolveCdnLogoUrl, r2Config } from '../config/r2';

export const logoSyncService = {
  getLogoUrl(sourceUrl: string, entityType: 'team' | 'league' | 'player' = 'team'): string {
    return resolveCdnLogoUrl(sourceUrl, entityType);
  },
  getCachePolicy() {
    return r2Config;
  },
};
