import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middlewares/rateLimit.middleware.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';
import { UPLOAD_DIR } from './middlewares/upload.middleware.js';

/**
 * Builds and configures the Express application.
 * Separated from server.js so it can be imported in tests without listening.
 */
export function createApp() {
  const app = express();

  // Security headers. Allow static uploads to be embedded cross-origin (dev SPA).
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // CORS — allow the SPA origin
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );

  // Body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Serve uploaded files (bug attachments, etc.)
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Rate limiting (global)
  app.use(env.apiPrefix, apiLimiter);

  // API routes
  app.use(env.apiPrefix, routes);

  // 404 + error handling (must be last)
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
