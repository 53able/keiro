import type { LogHealthSummary } from '@/domain/health/log-health-summary';

/** ヘルス権限の状態 */
export type HealthPermissionStatus =
  | 'unavailable'
  | 'notDetermined'
  | 'authorized';

type FetchLogHealthInput = Readonly<{
  startedAt: string;
  endedAt: string;
}>;

/** iOS HealthKit / Android Health Connect を抽象化するポート */
export type HealthProviderPort = Readonly<{
  isAvailable: () => boolean;
  getPermissionStatus: () => Promise<HealthPermissionStatus>;
  requestPermissions: () => Promise<boolean>;
  fetchLogHealthSummary: (input: FetchLogHealthInput) => Promise<LogHealthSummary>;
}>;
