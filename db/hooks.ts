import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { healthSamples, logs, plans, trackPoints } from '@/db/schema';

/** プラン一覧を live query で購読する */
export const usePlansQuery = () =>
  useLiveQuery(db.select().from(plans).orderBy(desc(plans.createdAt)));

/** ログ一覧を live query で購読する（開始日時降順） */
export const useLogsQuery = () =>
  useLiveQuery(db.select().from(logs).orderBy(desc(logs.startedAt)));

/** 単一ログを live query で購読する */
export const useLogQuery = (logId: string) =>
  useLiveQuery(db.select().from(logs).where(eq(logs.id, logId)));

/** ログに紐づくヘルスサンプルを live query で購読する */
export const useHealthSamplesQuery = (logId: string) =>
  useLiveQuery(
    db.select().from(healthSamples).where(eq(healthSamples.logId, logId)),
  );

/** ログに紐づくトラックポイントを live query で購読する */
export const useTrackPointsQuery = (logId: string | null) =>
  useLiveQuery(
    logId === null
      ? db
          .select()
          .from(trackPoints)
          .where(eq(trackPoints.logId, '00000000-0000-0000-0000-000000000000'))
      : db
          .select()
          .from(trackPoints)
          .where(eq(trackPoints.logId, logId))
          .orderBy(trackPoints.timestamp),
  );
