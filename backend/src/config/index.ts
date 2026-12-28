import dotenv from 'dotenv';
import path from 'path';

const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'backend', '.env'),
  path.resolve(__dirname, '../../.env'),
];

for (const envPath of envPaths) {
  dotenv.config({ path: envPath });
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_must_change_in_production_min_32_chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  cashfree: {
    clientId: process.env.CASHFREE_CLIENT_ID || '',
    clientSecret: process.env.CASHFREE_CLIENT_SECRET || '',
    env: (process.env.CASHFREE_ENV || 'sandbox').toLowerCase(),
  },
  allowDemoPayments: process.env.ALLOW_DEMO_PAYMENTS === 'true',
  orderExpiryTtlMinutes: parseInt(process.env.ORDER_EXPIRY_TTL_MINUTES || '15', 10),
  orderExpiryIntervalMs: parseInt(process.env.ORDER_EXPIRY_INTERVAL_MS || '120000', 10),
  embeddingDimensions: parseInt(process.env.EMBEDDING_DIMENSIONS || '768', 10),
  labourRateInr: process.env.LABOUR_RATE_INR ? parseInt(process.env.LABOUR_RATE_INR, 10) : undefined,
  internalApiKey: process.env.INTERNAL_API_KEY || 'kalakrit-internal-secret-2026',
};
