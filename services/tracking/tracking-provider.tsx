import { randomUUID } from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { createLogWithTrackPoints } from '@/db/repositories/log-repository';
import { computeMetrics } from '@/domain/metrics/compute-metrics';
import type { Metrics, MetricsPoint } from '@/domain/metrics/metrics';
import type { ActivityType } from '@/domain/schemas/activity-type';
import type { TrackPoint } from '@/domain/schemas/track-point';
import { expoLocationWatcher } from '@/services/tracking/location-watcher';
import type {
  LocationSample,
  LocationWatcherPort,
  TrackingSession,
  TrackingStatus,
} from '@/services/tracking/types';

type TrackingContextValue = Readonly<{
  status: TrackingStatus;
  session: TrackingSession | null;
  permissionDenied: boolean;
  liveMetrics: Metrics;
  start: (activityType: ActivityType) => Promise<void>;
  pause: () => void;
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

type TrackingProviderProps = Readonly<{
  children: ReactNode;
  locationWatcher?: LocationWatcherPort;
}>;

/**
 * 前景 GPS トラッキングのセッション状態を管理するプロバイダ。
 */
export const TrackingProvider = ({
  children,
  locationWatcher = expoLocationWatcher,
}: TrackingProviderProps) => {
  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [session, setSession] = useState<TrackingSession | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const stopWatching = useCallback(() => {
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
  }, []);

  const appendPoint = useCallback((sample: LocationSample) => {
    setSession((current) => {
      if (current === null) {
        return current;
      }

      const point: TrackPoint = {
        id: randomUUID(),
        logId: current.logId,
        lat: sample.lat,
        lng: sample.lng,
        altitude: sample.altitude,
        speed: sample.speed,
        timestamp: sample.timestamp.toISOString(),
      };

      return { ...current, points: [...current.points, point] };
    });
  }, []);

  const startWatching = useCallback(async () => {
    stopWatching();
    const unsubscribe = await locationWatcher.watch((sample) => appendPoint(sample));
    unsubscribeRef.current = unsubscribe;
  }, [appendPoint, locationWatcher, stopWatching]);

  const start = useCallback(
    async (activityType: ActivityType) => {
      const granted = await locationWatcher.requestPermission();
      if (!granted) {
        setPermissionDenied(true);
        return;
      }

      setPermissionDenied(false);
      const logId = randomUUID();
      const startedAt = new Date().toISOString();

      setSession({
        logId,
        activityType,
        startedAt,
        accumulatedPauseMs: 0,
        pauseStartedAt: null,
        points: [],
      });
      setStatus('recording');
      await startWatching();
    },
    [locationWatcher, startWatching],
  );

  const pause = useCallback(() => {
    stopWatching();
    setStatus('paused');
    setSession((current) =>
      current === null
        ? current
        : { ...current, pauseStartedAt: new Date().toISOString() },
    );
  }, [stopWatching]);

  const resume = useCallback(async () => {
    setSession((current) => {
      if (current === null || current.pauseStartedAt === null) {
        return current;
      }

      const pauseDuration = Date.now() - Date.parse(current.pauseStartedAt);

      return {
        ...current,
        accumulatedPauseMs: current.accumulatedPauseMs + pauseDuration,
        pauseStartedAt: null,
      };
    });
    setStatus('recording');
    await startWatching();
  }, [startWatching]);

  const stop = useCallback(async (): Promise<string | null> => {
    stopWatching();

    const current = session;
    if (current === null) {
      setStatus('idle');
      return null;
    }

    const endedAt = new Date().toISOString();

    const logId = await createLogWithTrackPoints({
      activityType: current.activityType,
      startedAt: current.startedAt,
      endedAt,
      trackPoints: current.points.map(({ id, lat, lng, altitude, speed, timestamp }) => ({
        id,
        lat,
        lng,
        altitude,
        speed,
        timestamp,
      })),
    });

    setSession(null);
    setStatus('idle');

    return logId;
  }, [session, stopWatching]);

  const liveMetrics = useMemo(() => {
    if (session === null) {
      return computeMetrics([]);
    }

    const base = computeMetrics(toMetricsPoints(session.points));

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
  }, [session, status]);

  const value = useMemo(
    () => ({
      status,
      session,
      permissionDenied,
      liveMetrics,
      start,
      pause,
      resume,
      stop,
    }),
    [status, session, permissionDenied, liveMetrics, start, pause, resume, stop],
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
