import { eq } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { db } from '@/db/client';
import { logs, trackPoints } from '@/db/schema';
import type { ActivityType } from '@/domain/schemas/activity-type';
import type { TrackPoint } from '@/domain/schemas/track-point';
import type { LocationSample } from '@/services/tracking/types';

type CreateLogInput = Readonly<{
  activityType: ActivityType;
  startedAt: string;
  endedAt: string;
  trackPoints: readonly Omit<TrackPoint, 'logId'>[];
}>;

/**
 * 記録終了時にログとトラックポイントを一括保存する。
 * @deprecated 記録中は draft + append を使用する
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

/**
 * 記録開始時に endedAt 未設定のドラフトログを作成する。
 */
export const createDraftLog = async (
  logId: string,
  activityType: ActivityType,
  startedAt: string,
): Promise<void> => {
  const now = new Date().toISOString();

  await db.insert(logs).values({
    id: logId,
    title: '',
    activityType,
    planId: null,
    startedAt,
    endedAt: null,
    memo: '',
    fuelEfficiency: null,
    createdAt: now,
    updatedAt: now,
  });
};

/**
 * 位置サンプルをトラックポイントとして追記する。
 */
export const appendTrackPoint = async (
  logId: string,
  sample: LocationSample,
): Promise<void> => {
  await db.insert(trackPoints).values({
    id: randomUUID(),
    logId,
    lat: sample.lat,
    lng: sample.lng,
    altitude: sample.altitude,
    speed: sample.speed,
    timestamp: sample.timestamp.toISOString(),
  });
};

/**
 * ドラフトログを確定する（endedAt を設定）。
 */
export const finalizeLog = async (logId: string, endedAt: string): Promise<void> => {
  await db
    .update(logs)
    .set({ endedAt, updatedAt: new Date().toISOString() })
    .where(eq(logs.id, logId));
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

/** 未確定のドラフトログを削除（記録キャンセル用） */
export const deleteDraftLogById = async (logId: string): Promise<void> => {
  await db.delete(logs).where(eq(logs.id, logId));
};
