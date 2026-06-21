import {
  AuthorizationRequestStatus,
  getRequestStatusForAuthorization,
  isHealthDataAvailable,
  queryStatisticsForQuantity,
  requestAuthorization,
} from '@kingstinct/react-native-healthkit';

import {
  emptyLogHealthSummary,
  LogHealthSummarySchema,
  type LogHealthSummary,
} from '@/domain/health/log-health-summary';
import { HEALTH_READ_QUANTITY_TYPES } from '@/services/health/constants';
import type { HealthPermissionStatus, HealthProviderPort } from '@/services/health/types';

const dateFilter = (startedAt: string, endedAt: string) => ({
  filter: {
    date: {
      startDate: new Date(startedAt),
      endDate: new Date(endedAt),
    },
  },
});

/** iOS HealthKit 実装 */
export const iosHealthProvider: HealthProviderPort = {
  isAvailable: () => isHealthDataAvailable(),

  getPermissionStatus: async (): Promise<HealthPermissionStatus> => {
    if (!isHealthDataAvailable()) {
      return 'unavailable';
    }

    const status = await getRequestStatusForAuthorization({
      toRead: [...HEALTH_READ_QUANTITY_TYPES],
    });

    if (status === AuthorizationRequestStatus.shouldRequest) {
      return 'notDetermined';
    }

    return 'authorized';
  },

  requestPermissions: async () => {
    if (!isHealthDataAvailable()) {
      return false;
    }

    return requestAuthorization({
      toRead: [...HEALTH_READ_QUANTITY_TYPES],
    });
  },

  fetchLogHealthSummary: async ({
    startedAt,
    endedAt,
  }): Promise<LogHealthSummary> => {
    if (!isHealthDataAvailable()) {
      return emptyLogHealthSummary();
    }

    const options = dateFilter(startedAt, endedAt);

    const [heartRateStats, caloriesStats] = await Promise.all([
      queryStatisticsForQuantity(
        'HKQuantityTypeIdentifierHeartRate',
        ['discreteAverage'],
        { ...options, unit: 'count/min' },
      ),
      queryStatisticsForQuantity(
        'HKQuantityTypeIdentifierActiveEnergyBurned',
        ['cumulativeSum'],
        { ...options, unit: 'kcal' },
      ),
    ]);

    return LogHealthSummarySchema.parse({
      avgHeartRateBpm: heartRateStats.averageQuantity?.quantity ?? null,
      totalCaloriesKcal: caloriesStats.sumQuantity?.quantity ?? null,
    });
  },
};
