import { z } from 'zod';

import { ActivityTypeSchema } from './activity-type';

/** 実走ログ */
export const LogSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  activityType: ActivityTypeSchema,
  planId: z.uuid().nullable(),
  startedAt: z.iso.datetime(),
  endedAt: z.iso.datetime().nullable(),
  memo: z.string(),
  /** バイク用: 手動入力の燃費 (km/L) */
  fuelEfficiency: z.number().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

/** {@link LogSchema} から導出される型 */
export type Log = z.infer<typeof LogSchema>;
