import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { corsMiddleware } from './config/cors';
import { apiRateLimiter } from './middlewares/rateLimit';
import { errorHandler } from './middlewares/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import matchesRoutes from './modules/matches/matches.routes';
import clubsRoutes from './modules/clubs/clubs.routes';
import playersRoutes from './modules/players/players.routes';
import leaguesRoutes from './modules/leagues/leagues.routes';
import entitiesRoutes from './modules/entities/entities.routes';
import drawsRoutes from './modules/draws/draws.routes';
import predictionsRoutes from './modules/predictions/predictions.routes';
import newsRoutes from './modules/news/news.routes';
import calendarRoutes from './modules/calendar/calendar.routes';
import searchRoutes from './modules/search/search.routes';
import mediaRoutes from './modules/media/media.routes';
import highlightsRoutes from './modules/highlights/highlights.routes';
import webhookRoutes from './webhooks/goalWebhook.controller';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(corsMiddleware);
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(morgan('dev'));
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mykickoff-backend',
      edition: 'Midnight Broadcast v3',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/matches', matchesRoutes);
  app.use('/api/clubs', clubsRoutes);
  app.use('/api/players', playersRoutes);
  app.use('/api/leagues', leaguesRoutes);
  app.use('/api', entitiesRoutes); // /api/coaches/:id, /api/stadiums/:id, /api/referees/:id, /api/commentators/:id
  app.use('/api/draws', drawsRoutes);
  app.use('/api/predictions', predictionsRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/calendar', calendarRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/highlights', highlightsRoutes);
  app.use('/api/admin/highlights', (req, res, next) => {
    req.url = `/admin${req.url}`;
    highlightsRoutes(req, res, next);
  });
  app.use('/api/webhooks', webhookRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
