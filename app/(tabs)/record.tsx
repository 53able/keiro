import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView } from 'react-native';

import { MetricsSummary } from '@/components/metrics-summary';
import { TrackMap } from '@/components/track-map';
import { TrackingControls } from '@/components/tracking-controls';
import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  ActivityTypeSchema,
  activityTypeLabels,
  type ActivityType,
} from '@/domain/schemas/activity-type';
import { useTracking } from '@/services/tracking/tracking-provider';

const activityTypes = ActivityTypeSchema.options;

/** 記録タブ（前景/背景 GPS トラッキング） */
export default function RecordScreen() {
  const router = useRouter();
  const {
    status,
    session,
    trackPoints,
    permissions,
    permissionIssue,
    liveMetrics,
    start,
    pause,
    resume,
    stop,
  } = useTracking();
  const [activityType, setActivityType] = useState<ActivityType>('walking');
  const [isBusy, setIsBusy] = useState(false);

  const handleStart = useCallback(async () => {
    setIsBusy(true);
    try {
      await start(activityType);
    } finally {
      setIsBusy(false);
    }
  }, [activityType, start]);

  const handleStop = useCallback(() => {
    Alert.alert('記録を終了', 'ログとして保存しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '保存して終了',
        style: 'default',
        onPress: () => {
          void (async () => {
            setIsBusy(true);
            try {
              const logId = await stop();
              if (logId !== null) {
                router.push(`/logs/${logId}`);
              }
            } finally {
              setIsBusy(false);
            }
          })();
        },
      },
    ]);
  }, [router, stop]);

  const isRecording = status !== 'idle';
  const foregroundDenied = permissionIssue === 'foreground';
  const backgroundDenied =
    permissionIssue === 'background' ||
    (isRecording && permissions.foreground && !permissions.background);

  return (
    <Box className="flex-1 bg-background-0">
      <Box className="h-64 border-b border-outline-100">
        <TrackMap points={trackPoints} followUser={status === 'recording'} />
      </Box>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 gap-4">
        <VStack space="md">
          <Heading size="lg">記録</Heading>

          {foregroundDenied && (
            <VStack space="sm">
              <Text className="text-error-600">
                位置情報の権限が必要です。設定アプリから「使用中」を許可してください。
              </Text>
              <Button variant="outline" onPress={() => void Linking.openSettings()}>
                <ButtonText>設定を開く</ButtonText>
              </Button>
            </VStack>
          )}

          {backgroundDenied && (
            <VStack space="sm">
              <Text className="text-warning-700">
                「常に許可」が未設定です。画面オフ中も記録するには設定から常時位置情報を許可してください。
              </Text>
              <Button variant="outline" onPress={() => void Linking.openSettings()}>
                <ButtonText>位置情報の設定を開く</ButtonText>
              </Button>
            </VStack>
          )}

          {!isRecording && (
            <VStack space="sm">
              <Text className="text-typography-500">アクティビティ種別</Text>
              <Box className="flex-row flex-wrap gap-2">
                {activityTypes.map((type) => (
                  <Pressable
                    key={type}
                    onPress={() => setActivityType(type)}
                    className={`rounded-full border px-4 py-2 ${
                      activityType === type
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-outline-200 bg-background-0'
                    }`}
                  >
                    <Text
                      className={
                        activityType === type
                          ? 'font-semibold text-primary-700'
                          : 'text-typography-600'
                      }
                    >
                      {activityTypeLabels[type]}
                    </Text>
                  </Pressable>
                ))}
              </Box>
            </VStack>
          )}

          {isRecording && session !== null && (
            <Text className="text-typography-500">
              {activityTypeLabels[session.activityType]} ·{' '}
              {status === 'paused' ? '一時停止中' : '記録中'}
              {permissions.background ? ' · バックグラウンド有効' : ''}
            </Text>
          )}

          <MetricsSummary metrics={liveMetrics} compact />

          <TrackingControls
            status={status}
            onStart={handleStart}
            onPause={() => void pause()}
            onResume={() => void resume()}
            onStop={handleStop}
            isBusy={isBusy}
          />
        </VStack>
      </ScrollView>
    </Box>
  );
}
