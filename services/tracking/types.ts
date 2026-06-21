/** 位置情報サンプル（DB 保存用の最小表現） */
export type LocationSample = Readonly<{
  lat: number;
  lng: number;
  altitude: number | null;
  speed: number | null;
  timestamp: Date;
}>;

/** トラッキング状態 */
export type TrackingStatus = 'idle' | 'recording' | 'paused';

/** 記録中のセッション（ポイントは DB の live query から取得） */
export type TrackingSession = Readonly<{
  logId: string;
  activityType: import('@/domain/schemas/activity-type').ActivityType;
  startedAt: string;
  /** 一時停止に費やした累積ミリ秒 */
  accumulatedPauseMs: number;
  /** 直近の一時停止開始時刻（ISO）。recording 中は null */
  pauseStartedAt: string | null;
}>;
