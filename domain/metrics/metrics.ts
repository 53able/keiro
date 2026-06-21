import { z } from 'zod';

/** トラックポイントから算出される指標 */
export const MetricsSchema = z.object({
  /** 総移動距離 (m) */
  distanceMeters: z.number(),
  /** 経過時間 (秒) */
  durationSeconds: z.number(),
  /** 平均速度 (m/s) */
  avgSpeedMps: z.number().nullable(),
  /** 最高速度 (m/s) */
  maxSpeedMps: z.number().nullable(),
  /** 平均ペース (秒/km)。距離 0 のとき null */
  avgPaceSecPerKm: z.number().nullable(),
  /** 獲得標高 (m) */
  elevationGainMeters: z.number(),
});

/** {@link MetricsSchema} から導出される型 */
export type Metrics = z.infer<typeof MetricsSchema>;

/** 指標算出の入力点（DB 行に依存しない最小表現） */
export const MetricsPointSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  altitude: z.number().nullable(),
  speed: z.number().nullable(),
  timestamp: z.iso.datetime(),
});

/** {@link MetricsPointSchema} から導出される型 */
export type MetricsPoint = z.infer<typeof MetricsPointSchema>;
