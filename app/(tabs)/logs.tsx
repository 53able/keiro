import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable } from 'react-native';

import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useLogsQuery, useTrackPointsQuery } from '@/db/hooks';
import { formatDistanceKm } from '@/domain/format/format-metrics';
import { computeMetrics } from '@/domain/metrics/compute-metrics';
import { activityTypeLabels } from '@/domain/schemas/activity-type';

type LogRow = NonNullable<ReturnType<typeof useLogsQuery>['data']>[number];

/** ログ 1 行分の距離を live query で算出 */
const LogListItem = ({ log }: { log: LogRow }) => {
  const router = useRouter();
  const { data: trackPointRows } = useTrackPointsQuery(log.id);

  const metrics = useMemo(
    () =>
      computeMetrics(
        (trackPointRows ?? []).map((point) => ({
          lat: point.lat,
          lng: point.lng,
          altitude: point.altitude,
          speed: point.speed,
          timestamp: point.timestamp,
        })),
      ),
    [trackPointRows],
  );

  const title =
    log.title.length > 0
      ? log.title
      : format(new Date(log.startedAt), 'M月d日 HH:mm', { locale: ja });

  return (
    <Pressable onPress={() => router.push(`/logs/${log.id}`)}>
      <Box className="border-b border-outline-100 px-4 py-4">
        <Text className="text-lg font-semibold text-typography-900">{title}</Text>
        <Text className="mt-1 text-typography-500">
          {activityTypeLabels[log.activityType as keyof typeof activityTypeLabels]} ·{' '}
          {formatDistanceKm(metrics.distanceMeters)}
        </Text>
      </Box>
    </Pressable>
  );
};

/** ログ一覧タブ */
export default function LogsScreen() {
  const { data: logRows } = useLogsQuery();

  if ((logRows?.length ?? 0) === 0) {
    return (
      <Box className="flex-1 bg-background-0">
        <Center className="flex-1 px-6">
          <VStack space="md" className="items-center">
            <Heading size="xl">ログ</Heading>
            <Text className="text-center text-typography-500">
              まだ記録がありません。記録タブから GPS トラッキングを開始してください。
            </Text>
          </VStack>
        </Center>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background-0">
      <Box className="border-b border-outline-100 px-4 py-3">
        <Heading size="lg">ログ</Heading>
      </Box>
      <FlatList
        data={logRows}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <LogListItem log={item} />}
      />
    </Box>
  );
}
