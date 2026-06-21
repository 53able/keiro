import { z } from 'zod';

/** ログ期間のヘルス集計 */
export const LogHealthSummarySchema = z.object({
  /** 平均心拍 (bpm) */
  avgHeartRateBpm: z.number().nullable(),
  /** 消費カロリー (kcal) */
  totalCaloriesKcal: z.number().nullable(),
});

/** {@link LogHealthSummarySchema} から導出される型 */
export type LogHealthSummary = z.infer<typeof LogHealthSummarySchema>;

/** 空のヘルス集計 */
export const emptyLogHealthSummary = (): LogHealthSummary =>
  LogHealthSummarySchema.parse({
    avgHeartRateBpm: null,
    totalCaloriesKcal: null,
  });

/** 表示可能なヘルスデータがあるか */
export const hasHealthData = (summary: LogHealthSummary): boolean =>
  summary.avgHeartRateBpm !== null || summary.totalCaloriesKcal !== null;
