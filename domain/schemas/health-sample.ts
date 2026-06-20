import { z } from 'zod';

/** ヘルスデータ種別 */
export const HealthSampleTypeSchema = z.enum(['heartRate', 'calories']);

/** HealthKit / Health Connect 由来のサンプル */
export const HealthSampleSchema = z.object({
  id: z.uuid(),
  logId: z.uuid(),
  type: HealthSampleTypeSchema,
  value: z.number(),
  timestamp: z.iso.datetime(),
});

/** {@link HealthSampleTypeSchema} から導出される型 */
export type HealthSampleType = z.infer<typeof HealthSampleTypeSchema>;

/** {@link HealthSampleSchema} から導出される型 */
export type HealthSample = z.infer<typeof HealthSampleSchema>;
