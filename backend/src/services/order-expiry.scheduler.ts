import { expireStaleOrders } from '../controllers/order.controller.js';
import { config } from '../config/index.js';

let intervalId: NodeJS.Timeout | null = null;

/**
 * Sweeps the database for orders past their expiry TTL and restores reserved inventory.
 */
export const runOrderExpirySweep = async (): Promise<number> => {
  try {
    const expiredCount = await expireStaleOrders();
    return expiredCount || 0;
  } catch (error: any) {
    console.error('[Order Expiry Scheduler] Sweep error:', error?.message || error);
    return 0;
  }
};

/**
 * Starts the automated background timer for order expiry and inventory compensation.
 */
export const startOrderExpiryScheduler = (
  intervalMs: number = config.orderExpiryIntervalMs
): NodeJS.Timeout => {
  if (intervalId) {
    clearInterval(intervalId);
  }

  console.log(`[Order Expiry Scheduler] Daemon active (Interval: ${Math.round(intervalMs / 1000)}s, Order TTL: ${config.orderExpiryTtlMinutes}m)`);

  // Run initial sweep on startup
  runOrderExpirySweep().then((count) => {
    if (count > 0) {
      console.log(`[Order Expiry Scheduler] Initial sweep: Restored stock for ${count} expired order(s).`);
    }
  });

  intervalId = setInterval(async () => {
    const count = await runOrderExpirySweep();
    if (count > 0) {
      console.log(`[Order Expiry Scheduler] Restored reserved inventory for ${count} expired order(s).`);
    }
  }, intervalMs);

  return intervalId;
};

/**
 * Stops the automated background timer for clean shutdown.
 */
export const stopOrderExpiryScheduler = (): void => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log('[Order Expiry Scheduler] Daemon stopped.');
  }
};
