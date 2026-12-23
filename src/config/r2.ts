import { env } from './env';

export function resolveCdnLogoUrl(rawUrl: string, entityType: 'team' | 'league' | 'player' = 'team'): string {
  if (!rawUrl) return '';
  if (env.CDN_BASE_URL && !rawUrl.startsWith(env.CDN_BASE_URL) && !rawUrl.startsWith('http')) {
    return `${env.CDN_BASE_URL.replace(/\/$/, '')}/${entityType}s/${rawUrl}`;
  }
  return rawUrl;
}

export const r2Config = {
  bucket: env.R2_BUCKET,
  cdnBaseUrl: env.CDN_BASE_URL,
  cacheControl: 'public, max-age=2592000, immutable',
  format: 'webp',
};
