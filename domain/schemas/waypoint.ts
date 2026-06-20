import { z } from 'zod';

/** プラン上の順序付き地点 */
export const WaypointSchema = z.object({
  id: z.uuid(),
  planId: z.uuid(),
  order: z.number().int().nonnegative(),
  lat: z.number(),
  lng: z.number(),
  name: z.string(),
  memo: z.string(),
});

/** {@link WaypointSchema} から導出される型 */
export type Waypoint = z.infer<typeof WaypointSchema>;
