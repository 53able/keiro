import { haversineDistanceMeters } from './haversine-distance';
import { MetricsSchema, type Metrics, type MetricsPoint } from './metrics';

/** GPS ジッタ除去: この距離未満のセグメントは移動とみなさない */
const MIN_SEGMENT_METERS = 2;

/** 獲得標高のノイズ閾値 (m) */
const ELEVATION_GAIN_THRESHOLD_METERS = 3;

/** 経過秒数を ISO 8601 2 点から算出する */
const elapsedSeconds = (from: string, to: string): number =>
  Math.max(0, (Date.parse(to) - Date.parse(from)) / 1000);

/**
 * トラックポイント配列から指標を算出する純関数。
 * 点 0 個・1 個、停止区間、GPS ノイズを安全に扱う。
 */
export const computeMetrics = (points: readonly MetricsPoint[]): Metrics => {
  if (points.length === 0) {
    return MetricsSchema.parse({
      distanceMeters: 0,
      durationSeconds: 0,
      avgSpeedMps: null,
      maxSpeedMps: null,
      avgPaceSecPerKm: null,
      elevationGainMeters: 0,
    });
  }

  if (points.length === 1) {
    return MetricsSchema.parse({
      distanceMeters: 0,
      durationSeconds: 0,
      avgSpeedMps: null,
      maxSpeedMps: points[0].speed,
      avgPaceSecPerKm: null,
      elevationGainMeters: 0,
    });
  }

  const sorted = [...points].sort(
    (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp),
  );

  const segmentStats = sorted.slice(1).reduce<{
    distanceMeters: number;
    maxSpeedMps: number | null;
    elevationGainMeters: number;
  }>(
    (acc, point, index) => {
      const previous = sorted[index];
      const segmentDistance = haversineDistanceMeters(previous, point);
      const segmentDuration = elapsedSeconds(previous.timestamp, point.timestamp);
      const segmentSpeed =
        segmentDuration > 0 ? segmentDistance / segmentDuration : null;
      const reportedSpeed = point.speed ?? segmentSpeed;
      const countedDistance =
        segmentDistance >= MIN_SEGMENT_METERS ? segmentDistance : 0;

      const altitudeDelta =
        previous.altitude !== null && point.altitude !== null
          ? point.altitude - previous.altitude
          : 0;
      const elevationGain =
        altitudeDelta >= ELEVATION_GAIN_THRESHOLD_METERS ? altitudeDelta : 0;

      return {
        distanceMeters: acc.distanceMeters + countedDistance,
        maxSpeedMps:
          reportedSpeed === null
            ? acc.maxSpeedMps
            : Math.max(acc.maxSpeedMps ?? reportedSpeed, reportedSpeed),
        elevationGainMeters: acc.elevationGainMeters + elevationGain,
      };
    },
    { distanceMeters: 0, maxSpeedMps: sorted[0].speed, elevationGainMeters: 0 },
  );

  const durationSeconds = elapsedSeconds(
    sorted[0].timestamp,
    sorted[sorted.length - 1].timestamp,
  );

  const avgSpeedMps =
    durationSeconds > 0 ? segmentStats.distanceMeters / durationSeconds : null;

  const avgPaceSecPerKm =
    segmentStats.distanceMeters > 0
      ? durationSeconds / (segmentStats.distanceMeters / 1000)
      : null;

  return MetricsSchema.parse({
    distanceMeters: segmentStats.distanceMeters,
    durationSeconds,
    avgSpeedMps,
    maxSpeedMps: segmentStats.maxSpeedMps,
    avgPaceSecPerKm,
    elevationGainMeters: segmentStats.elevationGainMeters,
  });
};
