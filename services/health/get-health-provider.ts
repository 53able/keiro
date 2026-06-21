import { Platform } from 'react-native';

import { iosHealthProvider } from '@/services/health/ios-health-provider';
import { noopHealthProvider } from '@/services/health/noop-health-provider';
import type { HealthProviderPort } from '@/services/health/types';

/** プラットフォームに応じたヘルスプロバイダを返す */
export const getHealthProvider = (): HealthProviderPort =>
  Platform.OS === 'ios' ? iosHealthProvider : noopHealthProvider;
