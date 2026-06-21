import {
  emptyLogHealthSummary,
  type LogHealthSummary,
} from '@/domain/health/log-health-summary';
import type { HealthPermissionStatus, HealthProviderPort } from '@/services/health/types';

/** Android / Web 向けの no-op ヘルスプロバイダ */
export const noopHealthProvider: HealthProviderPort = {
  isAvailable: () => false,
  getPermissionStatus: async (): Promise<HealthPermissionStatus> => 'unavailable',
  requestPermissions: async () => false,
  fetchLogHealthSummary: async (): Promise<LogHealthSummary> => emptyLogHealthSummary(),
};
