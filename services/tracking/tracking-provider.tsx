import { randomUUID } from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useTrackPointsQuery } from '@/db/hooks';
import {
  createDraftLog,
  finalizeLog,
} from '@/db/repositories/log-repository';
import {
  clearTrackingSession,
  loadTrackingSession,
  saveTrackingSession,
} from '@/db/repositories/tracking-session-repository';
import { computeMetrics } from '@/domain/metrics/compute-metrics';
import type { Metrics, MetricsPoint } from '@/domain/metrics/metrics';
import type { ActivityType } from '@/domain/schemas/activity-type';
import type { TrackPoint } from '@/domain/schemas/track-point';
import {
  startBackgroundLocationUpdates,
  stopBackgroundLocationUpdates,
} from '@/services/tracking/background-location-task';
import type { TrackingSessionMeta } from '@/services/tracking/constants';
import {
  getTrackingPermissionStatus,
  requestTrackingPermissions,
  type TrackingPermissionResult,
} from '@/services/tracking/location-permissions';
import type { TrackingSession, TrackingStatus } from '@/services/tracking/types';

type TrackingContextValue = Readonly<{
  status: TrackingStatus;
  session: TrackingSession | null;
  trackPoints: readonly TrackPoint[];
  permissions: TrackingPermissionResult;
  /** 直近の start で検出した権限問題 */
  permissionIssue: 'foreground' | 'background' | null;
  liveMetrics: Metrics;
  start: (activityType: ActivityType) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => Promise<string | null>;
}>;

const TrackingContext = createContext<TrackingContextValue | null>(null);

const toMetricsPoints = (points: readonly TrackPoint[]): MetricsPoint[] =>
  points.map(({ lat, lng, altitude, speed, timestamp }) => ({
    lat,
    lng,
    altitude,
    speed,
    timestamp,
  }));

const elapsedMsExcludingPause = (session: TrackingSession): number => {
  const now = Date.now();
  const pauseMs =
    session.pauseStartedAt !== null ? now - Date.parse(session.pauseStartedAt) : 0;

  return Math.max(
    0,
    now - Date.parse(session.startedAt) - session.accumulatedPauseMs - pauseMs,
  );
};

const metaToSession = (meta: TrackingSessionMeta): TrackingSession => ({
  logId: meta.logId,
  activityType: meta.activityType,
  startedAt: meta.startedAt,
  accumulatedPauseMs: meta.accumulatedPauseMs,
  pauseStartedAt: meta.pauseStartedAt,
});

/**
 * 前景/背景 GPS トラッキングのセッション状態を管理するプロバイダ。
 * トラックポイントは SQLite に逐次保存し、useLiveQuery で購読する。
 */
export const TrackingProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [session, setSession] = useState<TrackingSession | null>(null);
  const [permissions, setPermissions] = useState<TrackingPermissionResult>({
    foreground: false,
    background: false,
  });
  const [permissionIssue, setPermissionIssue] = useState<
    'foreground' | 'background' | null
  >(null);

  const activeLogId = session?.logId ?? null;
  const { data: trackPointRows } = useTrackPointsQuery(activeLogId);
  const trackPoints: readonly TrackPoint[] = useMemo(
    () =>
      (trackPointRows ?? []).map((row) => ({
        id: row.id,
        logId: row.logId,
        lat: row.lat,
        lng: row.lng,
        altitude: row.altitude,
        speed: row.speed,
        timestamp: row.timestamp,
      })),
    [trackPointRows],
  );

  const persistSession = useCallback(
    async (next: TrackingSession, nextStatus: TrackingStatus) => {
      await saveTrackingSession({
        ...next,
        status: nextStatus === 'idle' ? 'recording' : nextStatus,
      });
    },
    [],
  );

  const restoreSession = useCallback(async () => {
    const saved = await loadTrackingSession();
    if (saved === null) {
      return;
    }

    const restored = metaToSession(saved);
    setSession(restored);
    setStatus(saved.status);

    if (saved.status === 'recording') {
      const { isBackgroundLocationRunning } = await import(
        '@/services/tracking/background-location-task'
      );
      const running = await isBackgroundLocationRunning();
      if (!running) {
        await startBackgroundLocationUpdates();
      }
    }
  }, []);

  useEffect(() => {
    void getTrackingPermissionStatus().then(setPermissions);
    void restoreSession();
  }, [restoreSession]);

  const start = useCallback(async (activityType: ActivityType) => {
    const result = await requestTrackingPermissions();
    setPermissions(result);

    if (!result.foreground) {
      setPermissionIssue('foreground');
      return;
    }

    setPermissionIssue(result.background ? null : 'background');

    const logId = randomUUID();
    const startedAt = new Date().toISOString();
    const nextSession: TrackingSession = {
      logId,
      activityType,
      startedAt,
      accumulatedPauseMs: 0,
      pauseStartedAt: null,
    };

    await createDraftLog(logId, activityType, startedAt);
    await saveTrackingSession({
      ...nextSession,
      status: 'recording',
    });

    setSession(nextSession);
    setStatus('recording');
    await startBackgroundLocationUpdates();
  }, []);

  const pause = useCallback(async () => {
    await stopBackgroundLocationUpdates();

    setSession((current) => {
      if (current === null) {
        return current;
      }

      const paused: TrackingSession = {
        ...current,
        pauseStartedAt: new Date().toISOString(),
      };

      void persistSession(paused, 'paused');
      return paused;
    });
    setStatus('paused');
  }, [persistSession]);

  const resume = useCallback(async () => {
    setSession((current) => {
      if (current === null || current.pauseStartedAt === null) {
        return current;
      }

      const pauseDuration = Date.now() - Date.parse(current.pauseStartedAt);
      const resumed: TrackingSession = {
        ...current,
        accumulatedPauseMs: current.accumulatedPauseMs + pauseDuration,
        pauseStartedAt: null,
      };

      void persistSession(resumed, 'recording');
      return resumed;
    });
    setStatus('recording');
    await startBackgroundLocationUpdates();
  }, [persistSession]);

  const stop = useCallback(async (): Promise<string | null> => {
    await stopBackgroundLocationUpdates();

    const current = session;
    if (current === null) {
      setStatus('idle');
      return null;
    }

    const endedAt = new Date().toISOString();
    await finalizeLog(current.logId, endedAt);
    await clearTrackingSession();

    setSession(null);
    setStatus('idle');

    return current.logId;
  }, [session]);

  const liveMetrics = useMemo(() => {
    if (session === null) {
      return computeMetrics([]);
    }

    const base = computeMetrics(toMetricsPoints(trackPoints));

    if (status === 'idle') {
      return base;
    }

    const elapsedSeconds = elapsedMsExcludingPause(session) / 1000;

    return {
      ...base,
      durationSeconds: elapsedSeconds,
      avgSpeedMps:
        elapsedSeconds > 0 ? base.distanceMeters / elapsedSeconds : base.avgSpeedMps,
      avgPaceSecPerKm:
        base.distanceMeters > 0
          ? elapsedSeconds / (base.distanceMeters / 1000)
          : base.avgPaceSecPerKm,
    };
  }, [session, status, trackPoints]);

  const value = useMemo(
    () => ({
      status,
      session,
      trackPoints,
      permissions,
      permissionIssue,
      liveMetrics,
      start,
      pause,
      resume,
      stop,
    }),
    [
      status,
      session,
      trackPoints,
      permissions,
      permissionIssue,
      liveMetrics,
      start,
      pause,
      resume,
      stop,
    ],
  );

  return (
    <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>
  );
};

/** トラッキングコンテキストを取得する */
export const useTracking = (): TrackingContextValue => {
  const context = useContext(TrackingContext);
  if (context === null) {
    throw new Error('useTracking must be used within TrackingProvider');
  }

  return context;
};
