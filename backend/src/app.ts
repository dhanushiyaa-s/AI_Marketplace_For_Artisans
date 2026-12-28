import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import artisanRoutes from './routes/artisan.routes.js';
import categoryRoutes from './routes/category.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import adminRoutes from './routes/admin.routes.js';
import chatRoutes from './routes/chat.routes.js';
import reportRoutes from './routes/report.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import path from 'path';
import fs from 'fs';
import { errorHandler } from './middleware/error.middleware.js';
import { getFloatSetting } from './services/settings.service.js';

export const createApp = (): Application => {
  const app = express();

  // Ensure uploads directory exists
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Security and utilities
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static uploads serving for product images
  app.use('/uploads', express.static(uploadsDir));

  // Routes
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/artisan', artisanRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api', chatRoutes);

  // Dynamic public settings (GST, shipping thresholds) for cart calculation
  app.get('/api/settings/public', async (_req, res, next) => {
    try {
      const gstRate = await getFloatSetting('GST_RATE');
      const shippingFlatInr = await getFloatSetting('SHIPPING_FLAT_INR');
      const shippingFreeThresholdInr = await getFloatSetting('SHIPPING_FREE_THRESHOLD_INR');
      res.json({
        success: true,
        data: {
          gstRate,
          shippingFlatInr,
          shippingFreeThresholdInr,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // Catch-all 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: `Endpoint ${req.method} ${req.originalUrl} not found`,
        statusCode: 404,
      },
    });
  });

  // Central error handler
  app.use(errorHandler);

  return app;
};
