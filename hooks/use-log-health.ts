import { useCallback, useEffect, useMemo, useState } from 'react';

import { useHealthSamplesQuery } from '@/db/hooks';
import {
  saveLogHealthSummary,
  summaryFromRows,
} from '@/db/repositories/health-repository';
import {
  emptyLogHealthSummary,
  hasHealthData,
  type LogHealthSummary,
} from '@/domain/health/log-health-summary';
import { getHealthProvider } from '@/services/health/get-health-provider';
import type { HealthPermissionStatus } from '@/services/health/types';

type UseLogHealthResult = Readonly<{
  summary: LogHealthSummary;
  isLoading: boolean;
  isAvailable: boolean;
  permissionStatus: HealthPermissionStatus;
  requestPermissions: () => Promise<void>;
  syncFromHealthKit: () => Promise<void>;
}>;

/**
 * ログ詳細向け: DB キャッシュを優先し、未キャッシュなら HealthKit から取得する。
 */
export const useLogHealth = (
  logId: string,
  startedAt: string,
  endedAt: string | null,
): UseLogHealthResult => {
  const provider = useMemo(() => getHealthProvider(), []);
  const { data: sampleRows } = useHealthSamplesQuery(logId);
  const [permissionStatus, setPermissionStatus] =
    useState<HealthPermissionStatus>('unavailable');
  const [isLoading, setIsLoading] = useState(false);
  const [fetchedSummary, setFetchedSummary] = useState<LogHealthSummary | null>(
    null,
  );

  const cachedSummary = useMemo(
    () => summaryFromRows(sampleRows ?? []),
    [sampleRows],
  );

  const summary = hasHealthData(cachedSummary)
    ? cachedSummary
    : (fetchedSummary ?? emptyLogHealthSummary());

  const syncFromHealthKit = useCallback(async () => {
    if (endedAt === null || !provider.isAvailable()) {
      return;
    }

    setIsLoading(true);
    try {
      const next = await provider.fetchLogHealthSummary({ startedAt, endedAt });
      setFetchedSummary(next);

      if (hasHealthData(next)) {
        await saveLogHealthSummary(logId, next, endedAt);
      }
    } finally {
      setIsLoading(false);
    }
  }, [endedAt, logId, provider, startedAt]);

  const requestPermissions = useCallback(async () => {
    const granted = await provider.requestPermissions();
    setPermissionStatus(granted ? 'authorized' : 'notDetermined');

    if (granted) {
      await syncFromHealthKit();
    }
  }, [provider, syncFromHealthKit]);

  useEffect(() => {
    void provider.getPermissionStatus().then(setPermissionStatus);
  }, [provider]);

  useEffect(() => {
    if (hasHealthData(cachedSummary) || endedAt === null || !provider.isAvailable()) {
      return;
    }

    if (permissionStatus !== 'authorized') {
      return;
    }

    void syncFromHealthKit();
  }, [
    cachedSummary,
    endedAt,
    permissionStatus,
    provider,
    syncFromHealthKit,
  ]);

  return {
    summary,
    isLoading,
    isAvailable: provider.isAvailable(),
    permissionStatus,
    requestPermissions,
    syncFromHealthKit,
  };
};
