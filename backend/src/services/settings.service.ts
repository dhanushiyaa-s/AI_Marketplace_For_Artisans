/**
 * Settings Service
 * Reads dynamic configuration from the Setting table with an in-memory cache.
 * Cache TTL: 60 seconds. Falls back to hardcoded defaults if DB is unavailable.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SettingsCache {
  values: Record<string, unknown>;
  fetchedAt: number;
}

let cache: SettingsCache | null = null;
const CACHE_TTL_MS = 60_000; // 60 seconds

/** Hardcoded defaults — used if DB is down or key is missing */
const DEFAULTS: Record<string, unknown> = {
  GEMINI_MODEL_LITE: process.env.GEMINI_MODEL_LITE ?? 'gemini-2.0-flash-lite',
  GEMINI_MODEL_MAIN: process.env.GEMINI_MODEL_MAIN ?? 'gemini-2.5-flash',
  GEMINI_DAILY_CALL_CAP: 150,
  GST_RATE: 0.05,
  SHIPPING_FLAT_INR: 100,
  SHIPPING_FREE_THRESHOLD_INR: 1000,
  DEFAULT_LABOR_RATE_INR: 150,
  AUTO_APPROVE_RISK_THRESHOLD: 0.2,
  CATEGORY_SIMILARITY_THRESHOLD: 0.75,
  MODERATION_HIGH_RISK_THRESHOLD: 0.7,
  LISTING_AI_STAGE_A_ENABLED: true,
  LISTING_AI_STAGE_B_ENABLED: true,
  PHOTO_MATCH_CONFIDENCE_THRESHOLD: 0.60,
};

async function loadSettings(): Promise<Record<string, unknown>> {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.values;
  }
  try {
    const rows = await prisma.setting.findMany();
    const values: Record<string, unknown> = { ...DEFAULTS };
    for (const row of rows) {
      values[row.key] = row.value;
    }
    cache = { values, fetchedAt: now };
    return values;
  } catch {
    // DB unavailable — return defaults
    return { ...DEFAULTS };
  }
}

export async function getSetting<T = unknown>(key: string): Promise<T> {
  const settings = await loadSettings();
  return (settings[key] ?? DEFAULTS[key]) as T;
}

export function getSettingSync(key: string): unknown {
  return cache?.values[key] ?? DEFAULTS[key];
}

/** Invalidate cache (call after admin updates a setting) */
export function invalidateSettingsCache(): void {
  cache = null;
}

export async function getAllSettings(): Promise<Record<string, unknown>> {
  return loadSettings();
}


export async function getFloatSetting(key: string, fallback?: number): Promise<number> {
  const val = await getSetting<unknown>(key);
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) return parsed;
  }
  return fallback ?? ((DEFAULTS[key] as number) || 0);
}
