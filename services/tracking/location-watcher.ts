import * as Location from 'expo-location';

import type { LocationSample, LocationWatcherPort } from '@/services/tracking/types';

const toSample = (location: Location.LocationObject): LocationSample => ({
  lat: location.coords.latitude,
  lng: location.coords.longitude,
  altitude: location.coords.altitude,
  speed: location.coords.speed,
  timestamp: new Date(location.timestamp),
});

/** expo-location による前景 GPS 監視 */
export const expoLocationWatcher: LocationWatcherPort = {
  requestPermission: async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  },
  watch: async (onSample) => {
    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 5,
        timeInterval: 3000,
      },
      (location) => onSample(toSample(location)),
    );

    return () => subscription.remove();
  },
};
