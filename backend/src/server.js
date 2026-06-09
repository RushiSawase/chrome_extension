import { app } from './app.js';
import { connectToDatabase, disconnectFromDatabase } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  await connectToDatabase();

  const server = app.listen(env.port, () => {
    console.info(`API server running on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.info(`${signal} received. Shutting down server.`);
    server.close(async () => {
      await disconnectFromDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((error) => {
  console.error('Failed to start server.', error);
  process.exit(1);
});
