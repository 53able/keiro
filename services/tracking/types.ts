/** 位置情報サンプル（テスト注入可能な最小表現） */
export type LocationSample = Readonly<{
  lat: number;
  lng: number;
  altitude: number | null;
  speed: number | null;
  timestamp: Date;
}>;

/** 前景 GPS 監視のポート（expo-location を抽象化） */
export type LocationWatcherPort = Readonly<{
  requestPermission: () => Promise<boolean>;
  watch: (onSample: (sample: LocationSample) => void) => Promise<() => void>;
}>;

/** トラッキング状態 */
export type TrackingStatus = 'idle' | 'recording' | 'paused';

/** 記録中のセッション */
export type TrackingSession = Readonly<{
  logId: string;
  activityType: import('@/domain/schemas/activity-type').ActivityType;
  startedAt: string;
  /** 一時停止に費やした累積ミリ秒 */
  accumulatedPauseMs: number;
  /** 直近の一時停止開始時刻（ISO）。recording 中は null */
  pauseStartedAt: string | null;
  points: readonly import('@/domain/schemas/track-point').TrackPoint[];
}>;
