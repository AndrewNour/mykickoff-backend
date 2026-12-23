import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDB } from './config/db';
import { initRedis } from './config/redis';
import { initSocket } from './config/socket';
import { startFastGoalPoller } from './jobs/fastGoalPoller.job';
import { startHighlightsSyncJob } from './jobs/highlightsSync.job';
import { League } from './models/League';
import { runSeed } from './seed/seed';

async function bootstrap() {
  try {
    await connectDB();
    initRedis();

    // Auto-seed if MongoDB cluster is fresh/empty
    const leagueCount = await League.countDocuments();
    if (leagueCount === 0) {
      console.log('[Server] Empty database detected — running initial Midnight Broadcast seed...');
      await runSeed();
    }

    const app = createApp();
    const server = http.createServer(app);
    initSocket(server);
    startFastGoalPoller();
    startHighlightsSyncJob();

    server.listen(env.PORT, () => {
      console.log(`[MyKickOff Backend] Running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
  }
}

bootstrap();
