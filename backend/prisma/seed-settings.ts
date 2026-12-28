import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const prisma = new PrismaClient();

const DEFAULT_SETTINGS: Array<{ key: string; value: unknown }> = [
  // AI Model Configuration
  { key: 'GEMINI_MODEL_LITE', value: 'gemini-2.0-flash-lite' },
  { key: 'GEMINI_MODEL_MAIN', value: 'gemini-2.5-flash' },
  { key: 'GEMINI_DAILY_CALL_CAP', value: 150 },
  // Pricing Configuration
  { key: 'GST_RATE', value: 0.05 },
  { key: 'SHIPPING_FLAT_INR', value: 100 },
  { key: 'SHIPPING_FREE_THRESHOLD_INR', value: 1000 },
  { key: 'DEFAULT_LABOR_RATE_INR', value: 150 },
  // Moderation Thresholds
  { key: 'AUTO_APPROVE_RISK_THRESHOLD', value: 0.2 },
  { key: 'CATEGORY_SIMILARITY_THRESHOLD', value: 0.75 },
  { key: 'MODERATION_HIGH_RISK_THRESHOLD', value: 0.7 },
  // Feature Flags
  { key: 'LISTING_AI_STAGE_A_ENABLED', value: true },
  { key: 'LISTING_AI_STAGE_B_ENABLED', value: true },
  { key: 'PHOTO_MATCH_CONFIDENCE_THRESHOLD', value: 0.60 },
];

async function seedSettings() {
  console.log('Seeding default settings...');
  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {}, // never overwrite user-changed settings
      create: { key: setting.key, value: setting.value as any },
    });
  }
  console.log(`✅ Seeded ${DEFAULT_SETTINGS.length} settings (existing values preserved).`);
}

seedSettings()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
