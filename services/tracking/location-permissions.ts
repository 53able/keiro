import * as Location from 'expo-location';

/** 位置情報権限の結果 */
export type TrackingPermissionResult = Readonly<{
  foreground: boolean;
  background: boolean;
}>;

/**
 * 前景・常時位置情報の権限を順にリクエストする。
 * 前景が拒否された場合は background も false になる。
 */
export const requestTrackingPermissions =
  async (): Promise<TrackingPermissionResult> => {
    const { status: foregroundStatus } =
      await Location.requestForegroundPermissionsAsync();

    if (foregroundStatus !== 'granted') {
      return { foreground: false, background: false };
    }

    const { status: backgroundStatus } =
      await Location.requestBackgroundPermissionsAsync();

    return {
      foreground: true,
      background: backgroundStatus === 'granted',
    };
  };

/** 現在の位置情報権限状態を取得する */
export const getTrackingPermissionStatus =
  async (): Promise<TrackingPermissionResult> => {
    const foreground = await Location.getForegroundPermissionsAsync();
    const background = await Location.getBackgroundPermissionsAsync();

    return {
      foreground: foreground.status === 'granted',
      background: background.status === 'granted',
    };
  };

/** 常時位置情報が利用可能か（iOS/Android の OS 設定含む） */
export const isBackgroundLocationAvailable = async (): Promise<boolean> => {
  const status = await getTrackingPermissionStatus();
  return status.foreground && status.background;
};
