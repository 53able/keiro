import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView } from 'react-native';

import { MetricsSummary } from '@/components/metrics-summary';
import { HealthSummary } from '@/components/health-summary';
import { TrackMap } from '@/components/track-map';
import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useLogQuery, useTrackPointsQuery } from '@/db/hooks';
import { activityTypeLabels } from '@/domain/schemas/activity-type';
import { computeMetrics } from '@/domain/metrics/compute-metrics';
import { useLogHealth } from '@/hooks/use-log-health';

/** ログ詳細（軌跡地図 + 指標サマリ） */
export default function LogDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const logId = id ?? '';
  const { data: logRows } = useLogQuery(logId);
  const { data: trackPointRows } = useTrackPointsQuery(logId);

  const log = logRows?.[0];
  const points = trackPointRows ?? [];

  const {
    summary: healthSummary,
    isLoading: isHealthLoading,
    isAvailable: isHealthAvailable,
    permissionStatus: healthPermissionStatus,
    requestPermissions: requestHealthPermissions,
  } = useLogHealth(logId, log?.startedAt ?? '', log?.endedAt ?? null);

  const metrics = useMemo(
    () =>
      computeMetrics(
        points.map((point) => ({
          lat: point.lat,
          lng: point.lng,
          altitude: point.altitude,
          speed: point.speed,
          timestamp: point.timestamp,
        })),
      ),
    [points],
  );

  if (log === undefined) {
    return (
      <Box className="flex-1 items-center justify-center bg-background-0">
        <Text className="text-typography-500">ログが見つかりません。</Text>
      </Box>
    );
  }

  const title =
    log.title.length > 0
      ? log.title
      : format(new Date(log.startedAt), 'M月d日 HH:mm', { locale: ja });

  return (
    <>
      <Stack.Screen options={{ title }} />
      <Box className="flex-1 bg-background-0">
        <Box className="h-72">
          <TrackMap points={points} />
        </Box>
        <ScrollView contentContainerClassName="px-4 py-4">
          <VStack space="md">
            <Heading size="lg">{title}</Heading>
            <Text className="text-typography-500">
              {activityTypeLabels[log.activityType as keyof typeof activityTypeLabels]}
            </Text>
            {log.endedAt !== null && (
              <Text className="text-typography-400">
                {format(new Date(log.startedAt), 'yyyy/M/d HH:mm', { locale: ja })}
                {' — '}
                {format(new Date(log.endedAt), 'HH:mm', { locale: ja })}
              </Text>
            )}
            <MetricsSummary metrics={metrics} />
            <HealthSummary
              summary={healthSummary}
              isLoading={isHealthLoading}
              isAvailable={isHealthAvailable}
              permissionStatus={healthPermissionStatus}
              onRequestPermissions={() => void requestHealthPermissions()}
            />
          </VStack>
        </ScrollView>
      </Box>
    </>
  );
}
