import { z } from 'zod';

import { ActivityTypeSchema } from '@/domain/schemas/activity-type';

/** app_settings に保存する記録セッションのメタデータ */
export const TrackingSessionMetaSchema = z.object({
  logId: z.uuid(),
  activityType: ActivityTypeSchema,
  startedAt: z.iso.datetime(),
  accumulatedPauseMs: z.number(),
  pauseStartedAt: z.iso.datetime().nullable(),
  status: z.enum(['recording', 'paused']),
});

/** {@link TrackingSessionMetaSchema} から導出される型 */
export type TrackingSessionMeta = z.infer<typeof TrackingSessionMetaSchema>;

/** app_settings のキー */
export const TRACKING_SESSION_KEY = 'tracking.session';

/** バックグラウンド位置タスク名 */
export const BACKGROUND_LOCATION_TASK = 'keiro-background-location';

/** 記録中 OS 通知の文言 */
export const TRACKING_NOTIFICATION = {
  title: 'keiro',
  body: 'GPS 記録中',
} as const;
