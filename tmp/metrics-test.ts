// 実行: npx tsx tmp/metrics-test.ts
import assert from 'node:assert/strict';

import { computeMetrics } from '../domain/metrics/compute-metrics';
import type { MetricsPoint } from '../domain/metrics/metrics';

const point = (
  lat: number,
  lng: number,
  timestamp: string,
  altitude: number | null = null,
  speed: number | null = null,
): MetricsPoint => ({
  lat,
  lng,
  altitude,
  speed,
  timestamp,
});

/** 点 0 個 */
assert.deepEqual(computeMetrics([]), {
  distanceMeters: 0,
  durationSeconds: 0,
  avgSpeedMps: null,
  maxSpeedMps: null,
  avgPaceSecPerKm: null,
  elevationGainMeters: 0,
});

/** 点 1 個 */
assert.deepEqual(computeMetrics([point(35.68, 139.76, '2026-06-21T09:00:00.000Z', 10, 1.2)]), {
  distanceMeters: 0,
  durationSeconds: 0,
  avgSpeedMps: null,
  maxSpeedMps: 1.2,
  avgPaceSecPerKm: null,
  elevationGainMeters: 0,
});

/** 停止区間: 2 点が同一座標 → 距離 0 */
assert.equal(
  computeMetrics([
    point(35.68, 139.76, '2026-06-21T09:00:00.000Z'),
    point(35.68, 139.76, '2026-06-21T09:05:00.000Z'),
  ]).distanceMeters,
  0,
);

/** GPS ノイズ: 1m 未満の微小移動は距離に含めない */
const jitterMetrics = computeMetrics([
  point(35.681, 139.767, '2026-06-21T09:00:00.000Z'),
  point(35.681001, 139.767001, '2026-06-21T09:00:05.000Z'),
  point(35.681002, 139.767002, '2026-06-21T09:00:10.000Z'),
]);
assert.equal(jitterMetrics.distanceMeters, 0);

/** 実移動 + 獲得標高 */
const movingMetrics = computeMetrics([
  point(35.681, 139.767, '2026-06-21T09:00:00.000Z', 100),
  point(35.682, 139.768, '2026-06-21T09:01:00.000Z', 110),
  point(35.683, 139.769, '2026-06-21T09:02:00.000Z', 115),
]);
assert.ok(movingMetrics.distanceMeters > 200);
assert.equal(movingMetrics.elevationGainMeters, 15);
assert.ok(movingMetrics.avgSpeedMps !== null && movingMetrics.avgSpeedMps > 0);
assert.ok(movingMetrics.avgPaceSecPerKm !== null);

console.log('metrics-test: all passed');
