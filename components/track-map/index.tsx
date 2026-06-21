import Mapbox, { Camera, LineLayer, MapView, ShapeSource, UserLocation } from '@rnmapbox/maps';
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { centerOfCoordinates, isMapboxConfigured, toLineCoordinates } from '@/lib/mapbox';

type TrackMapProps = Readonly<{
  points: ReadonlyArray<Readonly<{ lat: number; lng: number }>>;
  followUser?: boolean;
}>;

/**
 * 軌跡ポリラインと現在地を表示する Mapbox 地図。
 * トークン未設定時はプレースホルダを表示する。
 */
export const TrackMap = ({ points, followUser = false }: TrackMapProps) => {
  const coordinates = useMemo(() => toLineCoordinates(points), [points]);
  const center = useMemo(() => centerOfCoordinates(coordinates), [coordinates]);

  if (!isMapboxConfigured()) {
    return (
      <View className="flex-1 items-center justify-center bg-background-100 px-6">
        <Text className="text-center text-typography-500">
          地図を表示するには EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN を設定してください。
        </Text>
      </View>
    );
  }

  const lineGeoJson = {
    type: 'Feature' as const,
    geometry: {
      type: 'LineString' as const,
      coordinates: [...coordinates],
    },
    properties: {},
  };

  return (
    <MapView style={{ flex: 1 }} styleURL={Mapbox.StyleURL.Outdoors}>
      <Camera
        zoomLevel={coordinates.length > 0 ? 14 : 12}
        centerCoordinate={center ?? undefined}
        followUserLocation={followUser}
        followZoomLevel={15}
      />
      <UserLocation visible />
      {coordinates.length >= 2 && (
        <ShapeSource id="track-line" shape={lineGeoJson}>
          <LineLayer
            id="track-line-layer"
            style={{
              lineColor: '#2563eb',
              lineWidth: 4,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        </ShapeSource>
      )}
    </MapView>
  );
};
