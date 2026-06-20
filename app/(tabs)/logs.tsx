import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useLogsQuery } from '@/db/hooks';

/** ログ一覧タブ */
export default function LogsScreen() {
  const { data: logRows } = useLogsQuery();
  const count = logRows?.length ?? 0;

  return (
    <Box className="flex-1 bg-background-0">
      <Center className="flex-1 px-6">
        <VStack space="md" className="items-center">
          <Heading size="xl">ログ</Heading>
          <Text className="text-center text-typography-500">
            保存済みログ: {count} 件
          </Text>
          <Text className="text-center text-typography-400">
            GPS 記録の一覧・詳細は Issue #2 で実装予定。
          </Text>
        </VStack>
      </Center>
    </Box>
  );
}
