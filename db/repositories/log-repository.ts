import { eq } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { db } from '@/db/client';
import { logs, trackPoints } from '@/db/schema';
import type { ActivityType } from '@/domain/schemas/activity-type';
import type { TrackPoint } from '@/domain/schemas/track-point';

type CreateLogInput = Readonly<{
  activityType: ActivityType;
  startedAt: string;
  endedAt: string;
  trackPoints: readonly Omit<TrackPoint, 'logId'>[];
}>;

/**
 * 記録終了時にログとトラックポイントを一括保存する。
 */
export const createLogWithTrackPoints = async ({
  activityType,
  startedAt,
  endedAt,
  trackPoints: points,
}: CreateLogInput): Promise<string> => {
  const logId = randomUUID();
  const now = new Date().toISOString();

  await db.insert(logs).values({
    id: logId,
    title: '',
    activityType,
    planId: null,
    startedAt,
    endedAt,
    memo: '',
    fuelEfficiency: null,
    createdAt: now,
    updatedAt: now,
  });

  if (points.length > 0) {
    await db.insert(trackPoints).values(
      points.map((point) => ({
        id: point.id,
        logId,
        lat: point.lat,
        lng: point.lng,
        altitude: point.altitude,
        speed: point.speed,
        timestamp: point.timestamp,
      })),
    );
  }

  return logId;
};

/** ログ ID でトラックポイントを取得（時刻昇順） */
export const fetchTrackPointsByLogId = async (
  logId: string,
): Promise<readonly TrackPoint[]> => {
  const rows = await db
    .select()
    .from(trackPoints)
    .where(eq(trackPoints.logId, logId))
    .orderBy(trackPoints.timestamp);

  return rows.map((row) => ({
    id: row.id,
    logId: row.logId,
    lat: row.lat,
    lng: row.lng,
    altitude: row.altitude,
    speed: row.speed,
    timestamp: row.timestamp,
  }));
};

/** ログを削除 */
export const deleteLogById = async (logId: string): Promise<void> => {
  await db.delete(logs).where(eq(logs.id, logId));
};
