import { eq } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { db } from '@/db/client';
import { healthSamples } from '@/db/schema';
import {
  emptyLogHealthSummary,
  hasHealthData,
  LogHealthSummarySchema,
  type LogHealthSummary,
} from '@/domain/health/log-health-summary';

/** health_samples 行から LogHealthSummary を復元する */
const summaryFromRows = (
  rows: ReadonlyArray<{ type: string; value: number }>,
): LogHealthSummary => {
  const heartRate = rows.find((row) => row.type === 'heartRate');
  const calories = rows.find((row) => row.type === 'calories');

  return LogHealthSummarySchema.parse({
    avgHeartRateBpm: heartRate?.value ?? null,
    totalCaloriesKcal: calories?.value ?? null,
  });
};

/** ログのヘルス集計を DB から取得する */
export const getLogHealthSummary = async (logId: string): Promise<LogHealthSummary> => {
  const rows = await db
    .select()
    .from(healthSamples)
    .where(eq(healthSamples.logId, logId));

  if (rows.length === 0) {
    return emptyLogHealthSummary();
  }

  return summaryFromRows(rows);
};

/** ログのヘルス集計を DB にキャッシュする */
export const saveLogHealthSummary = async (
  logId: string,
  summary: LogHealthSummary,
  endedAt: string,
): Promise<void> => {
  await db.delete(healthSamples).where(eq(healthSamples.logId, logId));

  const inserts = [
    summary.avgHeartRateBpm !== null
      ? {
          id: randomUUID(),
          logId,
          type: 'heartRate' as const,
          value: summary.avgHeartRateBpm,
          timestamp: endedAt,
        }
      : null,
    summary.totalCaloriesKcal !== null
      ? {
          id: randomUUID(),
          logId,
          type: 'calories' as const,
          value: summary.totalCaloriesKcal,
          timestamp: endedAt,
        }
      : null,
  ].filter((row) => row !== null);

  if (inserts.length > 0) {
    await db.insert(healthSamples).values(inserts);
  }
};

/** DB にキャッシュ済みのヘルス集計があるか */
export const hasCachedHealthSummary = async (logId: string): Promise<boolean> => {
  const summary = await getLogHealthSummary(logId);
  return hasHealthData(summary);
};

export { summaryFromRows };
