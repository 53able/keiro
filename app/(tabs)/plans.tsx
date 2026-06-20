import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { usePlansQuery } from '@/db/hooks';

/** プラン一覧タブ */
export default function PlansScreen() {
  const { data: planRows } = usePlansQuery();
  const count = planRows?.length ?? 0;

  return (
    <Box className="flex-1 bg-background-0">
      <Center className="flex-1 px-6">
        <VStack space="md" className="items-center">
          <Heading size="xl">プラン</Heading>
          <Text className="text-center text-typography-500">
            保存済みプラン: {count} 件
          </Text>
          <Text className="text-center text-typography-400">
            ルート計画の作成は Issue #5 で実装予定。
          </Text>
        </VStack>
      </Center>
    </Box>
  );
}
