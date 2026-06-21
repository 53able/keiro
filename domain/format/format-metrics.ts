import { formatDuration, intervalToDuration } from 'date-fns';

import type { Metrics } from '@/domain/metrics/metrics';

/** メートルを km 表示文字列に変換 */
export const formatDistanceKm = (meters: number): string =>
  meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${Math.round(meters)} m`;

/** m/s を km/h 表示文字列に変換 */
export const formatSpeedKmh = (mps: number | null): string =>
  mps === null ? '—' : `${(mps * 3.6).toFixed(1)} km/h`;

/** 秒/km を mm:ss /km 形式に変換 */
export const formatPace = (secPerKm: number | null): string => {
  if (secPerKm === null) {
    return '—';
  }

  const duration = intervalToDuration({ start: 0, end: secPerKm * 1000 });
  const minutes = duration.minutes ?? 0;
  const seconds = String(duration.seconds ?? 0).padStart(2, '0');

  return `${minutes}:${seconds} /km`;
};

/** 秒数を H:mm:ss 形式に変換 */
export const formatElapsed = (totalSeconds: number): string => {
  const duration = intervalToDuration({ start: 0, end: totalSeconds * 1000 });

  return formatDuration(duration, {
    format: totalSeconds >= 3600 ? ['hours', 'minutes', 'seconds'] : ['minutes', 'seconds'],
  });
};

/** 獲得標高 (m) */
export const formatElevationGain = (meters: number): string =>
  `${Math.round(meters)} m`;

/** 指標サマリ用のラベル付き行 */
export const metricsSummaryRows = (
  metrics: Metrics,
): ReadonlyArray<{ label: string; value: string }> => [
  { label: '距離', value: formatDistanceKm(metrics.distanceMeters) },
  { label: '時間', value: formatElapsed(metrics.durationSeconds) },
  { label: '平均速度', value: formatSpeedKmh(metrics.avgSpeedMps) },
  { label: '最高速度', value: formatSpeedKmh(metrics.maxSpeedMps) },
  { label: '平均ペース', value: formatPace(metrics.avgPaceSecPerKm) },
  { label: '獲得標高', value: formatElevationGain(metrics.elevationGainMeters) },
];
