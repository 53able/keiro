import { z } from 'zod';

import { ActivityTypeSchema } from './activity-type';

/** プラン（事前計画） */
export const PlanSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  activityType: ActivityTypeSchema,
  memo: z.string(),
  /** Mapbox Directions 応答などの GeoJSON 文字列 */
  routeGeometryJson: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

/** {@link PlanSchema} から導出される型 */
export type Plan = z.infer<typeof PlanSchema>;
