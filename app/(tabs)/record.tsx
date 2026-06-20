import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';

/** 記録タブ（GPS トラッキング開始画面のプレースホルダ） */
export default function RecordScreen() {
  return (
    <Box className="flex-1 bg-background-0">
      <Center className="flex-1 px-6">
        <VStack space="md" className="items-center">
          <Heading size="xl">記録</Heading>
          <Text className="text-center text-typography-500">
            ここから GPS トラッキングを開始します。Issue #2 で実装予定。
          </Text>
        </VStack>
      </Center>
    </Box>
  );
}
