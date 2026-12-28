import { createApp } from './app.js';
import { config } from './config/index.js';
import { startOrderExpiryScheduler, stopOrderExpiryScheduler } from './services/order-expiry.scheduler.js';

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[KalaKrit Commerce] Server listening on port ${config.port} in ${config.env} mode`);
  // Start background order expiry daemon
  startOrderExpiryScheduler();
});

const gracefulShutdown = () => {
  console.log('[KalaKrit Commerce] Shutting down gracefully...');
  stopOrderExpiryScheduler();
  server.close(() => {
    console.log('[KalaKrit Commerce] HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
// Reload configuration

