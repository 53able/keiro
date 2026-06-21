import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import '@/services/tracking/background-location-task';
import { DatabaseProvider } from '@/components/database-provider';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useColorScheme } from '@/components/useColorScheme';
import { initializeMapbox } from '@/lib/mapbox';
import { TrackingProvider } from '@/services/tracking/tracking-provider';
import '@/global.css';

initializeMapbox();

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme() ?? 'light';
  const gluestackMode = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <GluestackUIProvider mode={gluestackMode}>
      <DatabaseProvider>
        <TrackingProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="logs" options={{ headerShown: false }} />
            </Stack>
          </ThemeProvider>
        </TrackingProvider>
      </DatabaseProvider>
    </GluestackUIProvider>
  );
}
