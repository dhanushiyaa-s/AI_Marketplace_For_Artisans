import { createApp } from './app.js';
import { config } from './config/index.js';

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[KalaKrit Commerce] Server listening on port ${config.port} in ${config.env} mode`);
});

const gracefulShutdown = () => {
  console.log('[KalaKrit Commerce] Shutting down gracefully...');
  server.close(() => {
    console.log('[KalaKrit Commerce] HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
