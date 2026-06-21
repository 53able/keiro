import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { activityTypeLabels } from '@/domain/schemas';

/** 設定タブ */
export default function SettingsScreen() {
  return (
    <Box className="flex-1 bg-background-0">
      <Center className="flex-1 px-6">
        <VStack space="md" className="items-center">
          <Heading size="xl">設定</Heading>
          <Text className="text-center text-typography-500">
            対応アクティビティ: {Object.values(activityTypeLabels).join(' / ')}
          </Text>
          <Text className="text-center text-typography-400">
            権限・既定値の設定は Issue #9 で実装予定。
          </Text>
        </VStack>
      </Center>
    </Box>
  );
}
