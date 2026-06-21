import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

type TabIconProps = {
  readonly color: ColorValue;
};

const RecordIcon = ({ color }: TabIconProps) => (
  <SymbolView
    name={{ ios: 'record.circle', android: 'radio_button_checked', web: 'radio_button_checked' }}
    tintColor={color}
    size={24}
  />
);

const LogsIcon = ({ color }: TabIconProps) => (
  <SymbolView
    name={{ ios: 'list.bullet', android: 'list', web: 'list' }}
    tintColor={color}
    size={24}
  />
);

const PlansIcon = ({ color }: TabIconProps) => (
  <SymbolView name={{ ios: 'map', android: 'map', web: 'map' }} tintColor={color} size={24} />
);

const SettingsIcon = ({ color }: TabIconProps) => (
  <SymbolView
    name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
    tintColor={color}
    size={24}
  />
);

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        headerShown: true,
      }}>
      <Tabs.Screen name="record" options={{ title: '記録', tabBarIcon: RecordIcon }} />
      <Tabs.Screen name="logs" options={{ title: 'ログ', tabBarIcon: LogsIcon }} />
      <Tabs.Screen name="plans" options={{ title: 'プラン', tabBarIcon: PlansIcon }} />
      <Tabs.Screen name="settings" options={{ title: '設定', tabBarIcon: SettingsIcon }} />
    </Tabs>
  );
}
