import { z } from 'zod';

/** GPS トラックポイント */
export const TrackPointSchema = z.object({
  id: z.uuid(),
  logId: z.uuid(),
  lat: z.number(),
  lng: z.number(),
  altitude: z.number().nullable(),
  speed: z.number().nullable(),
  timestamp: z.iso.datetime(),
});

/** {@link TrackPointSchema} から導出される型 */
export type TrackPoint = z.infer<typeof TrackPointSchema>;
