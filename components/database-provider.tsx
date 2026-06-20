import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { createContext, useContext, type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { db } from '@/db/client';
import migrations from '@/drizzle/migrations';

type MigrationState = {
  readonly isReady: boolean;
};

const DatabaseContext = createContext<MigrationState>({ isReady: false });

/**
 * SQLite マイグレーション完了後に子コンポーネントを描画するプロバイダ。
 */
export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: '#dc2626', textAlign: 'center' }}>
          データベースの初期化に失敗しました。
        </Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>データベースを準備中…</Text>
      </View>
    );
  }

  return (
    <DatabaseContext.Provider value={{ isReady: true }}>{children}</DatabaseContext.Provider>
  );
};

/** DB 初期化完了を確認するフック */
export const useDatabaseReady = (): MigrationState => useContext(DatabaseContext);
