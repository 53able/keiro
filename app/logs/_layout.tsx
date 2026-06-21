import { Stack } from 'expo-router';

/** ログ詳細ルートグループ */
export default function LogsLayout() {
  return (
    <Stack>
      <Stack.Screen name="[id]" options={{ headerShown: true, title: 'ログ詳細' }} />
    </Stack>
  );
}
