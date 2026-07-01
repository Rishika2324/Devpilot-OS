import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function bootstrap() {
  await connectDB();

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(`🚀 DevPilot OS API running at http://localhost:${env.port}${env.apiPrefix}`);
    logger.info(`   Environment: ${env.nodeEnv}`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.warn(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection', reason);
  });
}

bootstrap();
