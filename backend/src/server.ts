import { createApp } from './app.js';
import { spawn, ChildProcess } from 'node:child_process';
import { config } from './config/index.js';
import { startOrderExpiryScheduler, stopOrderExpiryScheduler } from './services/order-expiry.scheduler.js';

const app = createApp();

let seedProcess: ChildProcess | undefined;

const server = app.listen(config.port, () => {
  console.log(`[KalaKrit Commerce] Server listening on port ${config.port} in ${config.env} mode`);
  // Start background order expiry daemon
  startOrderExpiryScheduler();

  // Run the idempotent production seed after the HTTP port is open.
  // This keeps Render's port scan independent of Gemini/network latency.
  if (process.env.RUN_PRODUCTION_SEED !== 'false') {
    console.log('[KalaKrit seed] Starting background production seed after server startup.');
    seedProcess = spawn(process.execPath, ['prisma/seed-production.cjs'], {
      cwd: process.cwd(),
      env: process.env,
      stdio: 'inherit',
    });
    seedProcess.on('error', (error) => console.error('[KalaKrit seed] Could not start background seed:', error));
    seedProcess.on('exit', (code) => console.log(`[KalaKrit seed] Background seed exited with code ${code}.`));
  }
});

const gracefulShutdown = () => {
  console.log('[KalaKrit Commerce] Shutting down gracefully...');
  stopOrderExpiryScheduler();
  if (seedProcess && !seedProcess.killed) seedProcess.kill('SIGTERM');
  server.close(() => {
    console.log('[KalaKrit Commerce] HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
// Reload configuration

