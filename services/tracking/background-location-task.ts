import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import { appendTrackPoint } from '@/db/repositories/log-repository';
import { loadTrackingSession } from '@/db/repositories/tracking-session-repository';
import {
  BACKGROUND_LOCATION_TASK,
  TRACKING_NOTIFICATION,
} from '@/services/tracking/constants';
import type { LocationSample } from '@/services/tracking/types';

const toSample = (location: Location.LocationObject): LocationSample => ({
  lat: location.coords.latitude,
  lng: location.coords.longitude,
  altitude: location.coords.altitude,
  speed: location.coords.speed,
  timestamp: new Date(location.timestamp),
});

/** バックグラウンド位置更新タスク（アプリ起動前に登録必須） */
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error !== null && error !== undefined) {
    console.error('Background location task error:', error.message);
    return;
  }

  const session = await loadTrackingSession();
  if (session === null || session.status !== 'recording') {
    return;
  }

  const locations = (data as { locations?: Location.LocationObject[] } | undefined)
    ?.locations;

  if (locations === undefined) {
    return;
  }

  await Promise.all(
    locations.map((location) =>
      appendTrackPoint(session.logId, toSample(location)),
    ),
  );
});

/** バックグラウンド位置更新タスクが定義済みか */
export const isBackgroundLocationTaskDefined = (): boolean =>
  TaskManager.isTaskDefined(BACKGROUND_LOCATION_TASK);

/** バックグラウンド位置更新が実行中か */
export const isBackgroundLocationRunning = async (): Promise<boolean> =>
  Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);

/** バックグラウンド位置更新を開始する（前景/背景両方で配信） */
export const startBackgroundLocationUpdates = async (): Promise<void> => {
  await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    distanceInterval: 5,
    timeInterval: 3000,
    showsBackgroundLocationIndicator: true,
    activityType: Location.ActivityType.Fitness,
    foregroundService: {
      notificationTitle: TRACKING_NOTIFICATION.title,
      notificationBody: TRACKING_NOTIFICATION.body,
      notificationColor: '#2563eb',
    },
  });
};

/** バックグラウンド位置更新を停止する */
export const stopBackgroundLocationUpdates = async (): Promise<void> => {
  const running = await isBackgroundLocationRunning();
  if (running) {
    await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  }
};
