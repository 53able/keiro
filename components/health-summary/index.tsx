import { Linking } from 'react-native';

import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { LogHealthSummary } from '@/domain/health/log-health-summary';
import { hasHealthData } from '@/domain/health/log-health-summary';
import type { HealthPermissionStatus } from '@/services/health/types';

type HealthSummaryProps = Readonly<{
  summary: LogHealthSummary;
  isLoading: boolean;
  isAvailable: boolean;
  permissionStatus: HealthPermissionStatus;
  onRequestPermissions: () => void;
}>;

/** ログ詳細のヘルス指標（心拍・カロリー） */
export const HealthSummary = ({
  summary,
  isLoading,
  isAvailable,
  permissionStatus,
  onRequestPermissions,
}: HealthSummaryProps) => {
  if (!isAvailable) {
    return (
      <Text className="text-typography-400">
        ヘルス連携は iOS のみ対応しています。
      </Text>
    );
  }

  if (permissionStatus === 'notDetermined') {
    return (
      <VStack space="sm">
        <Text className="text-typography-500">
          心拍・消費カロリーを表示するには HealthKit の読み取り権限が必要です。
        </Text>
        <Button variant="outline" onPress={onRequestPermissions}>
          <ButtonText>ヘルスデータへのアクセスを許可</ButtonText>
        </Button>
      </VStack>
    );
  }

  if (isLoading) {
    return <Text className="text-typography-400">ヘルスデータを読み込み中…</Text>;
  }

  if (!hasHealthData(summary)) {
    return (
      <VStack space="sm">
        <Text className="text-typography-400">
          この期間の心拍・カロリーデータはありません。Health アプリでデータが記録されているか、設定で keiro への読み取りが許可されているか確認してください。
        </Text>
        <Button variant="outline" onPress={() => void Linking.openSettings()}>
          <ButtonText>設定を開く</ButtonText>
        </Button>
      </VStack>
    );
  }

  return (
    <VStack space="sm">
      <Text className="font-semibold text-typography-900">ヘルス</Text>
      {summary.avgHeartRateBpm !== null && (
        <Box className="flex-row items-center justify-between">
          <Text className="text-typography-500">平均心拍</Text>
          <Text className="font-semibold text-typography-900">
            {Math.round(summary.avgHeartRateBpm)} bpm
          </Text>
        </Box>
      )}
      {summary.totalCaloriesKcal !== null && (
        <Box className="flex-row items-center justify-between">
          <Text className="text-typography-500">消費カロリー</Text>
          <Text className="font-semibold text-typography-900">
            {Math.round(summary.totalCaloriesKcal)} kcal
          </Text>
        </Box>
      )}
    </VStack>
  );
};
