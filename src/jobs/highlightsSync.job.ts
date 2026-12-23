import { syncYoutubeHighlights } from '../providers/youtubeHighlights.service';

let timer: NodeJS.Timeout | null = null;

export function startHighlightsSyncJob() {
  if (timer) return;

  const run = async () => {
    try {
      const res = await syncYoutubeHighlights();
      if (res.synced > 0) {
        console.log(`[YouTube Sync (${res.mode.toUpperCase()})] Synced ${res.synced} new highlights from beIN SPORTS & ON Sport`);
      }
    } catch (err: any) {
      console.error('[YouTube Sync Error]', err?.message || err);
    }
  };

  // Run immediately after boot (Zero-Key Official RSS OR YouTube Data API v3), then every 15 minutes!
  setTimeout(run, 2500);
  timer = setInterval(run, 15 * 60 * 1000);
  console.log(
    `[YouTube Sync] Automatic beIN SPORTS & ON Sport highlights sync active (${
      process.env.YOUTUBE_API_KEY ? 'YouTube API v3' : 'Official Channel RSS + Live Lookup'
    }).`
  );
}
