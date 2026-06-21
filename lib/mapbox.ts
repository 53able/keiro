import Mapbox from '@rnmapbox/maps';

/** Mapbox アクセストークン（EXPO_PUBLIC_ プレフィックス必須） */
export const MAPBOX_ACCESS_TOKEN =
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? '';

/** Mapbox が利用可能か */
export const isMapboxConfigured = (): boolean => MAPBOX_ACCESS_TOKEN.length > 0;

/** アプリ起動時に一度だけ呼ぶ */
export const initializeMapbox = (): void => {
  if (isMapboxConfigured()) {
    Mapbox.setAccessToken(MAPBOX_ACCESS_TOKEN);
  }
};

/** トラックポイントを Mapbox LineString 座標 [lng, lat][] に変換 */
export const toLineCoordinates = (
  points: ReadonlyArray<Readonly<{ lat: number; lng: number }>>,
): ReadonlyArray<[number, number]> =>
  points.map((point) => [point.lng, point.lat]);

/** 座標列から地図中心を算出 */
export const centerOfCoordinates = (
  coordinates: ReadonlyArray<[number, number]>,
): [number, number] | null => {
  if (coordinates.length === 0) {
    return null;
  }

  const sum = coordinates.reduce(
    (acc, [lng, lat]) => ({ lng: acc.lng + lng, lat: acc.lat + lat }),
    { lng: 0, lat: 0 },
  );

  return [sum.lng / coordinates.length, sum.lat / coordinates.length];
};
