# keiro

ツーリング・散歩・ランニングの計画とログを管理するオフラインファーストのモバイルアプリ。

## 技術スタック

- Expo + React Native + TypeScript（development build 前提）
- expo-router（4タブ: 記録 / ログ / プラン / 設定）
- gluestack-ui v3 + NativeWind
- expo-sqlite + Drizzle ORM（useLiveQuery）
- Zod スキーマファースト

## 開発

```bash
npm install
npm run typecheck
npx expo start --dev-client
```

iOS development build:

```bash
npx expo run:ios
```

## 設計

- PRD: [docs/design-docs/touring-walk-run-app.md](docs/design-docs/touring-walk-run-app.md)
- Issues: https://github.com/53able/keiro/issues
