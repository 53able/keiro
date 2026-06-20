import { z } from 'zod';

/** アクティビティ種別（バイク / 散歩 / ラン） */
export const ActivityTypeSchema = z.enum(['touring', 'walking', 'running']);

/** {@link ActivityTypeSchema} から導出される型 */
export type ActivityType = z.infer<typeof ActivityTypeSchema>;

/** UI表示用ラベル */
export const activityTypeLabels: Record<ActivityType, string> = {
  touring: 'ツーリング',
  walking: '散歩',
  running: 'ランニング',
};
