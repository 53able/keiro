import { eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { appSettings } from '@/db/schema';
import {
  TRACKING_SESSION_KEY,
  TrackingSessionMetaSchema,
  type TrackingSessionMeta,
} from '@/services/tracking/constants';

/** 記録セッションのメタデータを保存する */
export const saveTrackingSession = async (
  session: TrackingSessionMeta,
): Promise<void> => {
  const value = JSON.stringify(TrackingSessionMetaSchema.parse(session));

  await db
    .insert(appSettings)
    .values({ key: TRACKING_SESSION_KEY, value })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value },
    });
};

/** 記録セッションのメタデータを読み込む */
export const loadTrackingSession = async (): Promise<TrackingSessionMeta | null> => {
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, TRACKING_SESSION_KEY));

  const raw = rows[0]?.value;
  if (raw === undefined) {
    return null;
  }

  const parsed = TrackingSessionMetaSchema.safeParse(JSON.parse(raw));
  return parsed.success ? parsed.data : null;
};

/** 記録セッションのメタデータを削除する */
export const clearTrackingSession = async (): Promise<void> => {
  await db.delete(appSettings).where(eq(appSettings.key, TRACKING_SESSION_KEY));
};
