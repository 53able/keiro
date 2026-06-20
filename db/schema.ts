import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** プラン */
export const plans = sqliteTable('plans', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  activityType: text('activity_type').notNull(),
  memo: text('memo').notNull().default(''),
  routeGeometryJson: text('route_geometry_json'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

/** ウェイポイント */
export const waypoints = sqliteTable('waypoints', {
  id: text('id').primaryKey(),
  planId: text('plan_id')
    .notNull()
    .references(() => plans.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  lat: real('lat').notNull(),
  lng: real('lng').notNull(),
  name: text('name').notNull().default(''),
  memo: text('memo').notNull().default(''),
});

/** 実走ログ */
export const logs = sqliteTable('logs', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  activityType: text('activity_type').notNull(),
  planId: text('plan_id').references(() => plans.id, { onDelete: 'set null' }),
  startedAt: text('started_at').notNull(),
  endedAt: text('ended_at'),
  memo: text('memo').notNull().default(''),
  fuelEfficiency: real('fuel_efficiency'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

/** GPS トラックポイント */
export const trackPoints = sqliteTable('track_points', {
  id: text('id').primaryKey(),
  logId: text('log_id')
    .notNull()
    .references(() => logs.id, { onDelete: 'cascade' }),
  lat: real('lat').notNull(),
  lng: real('lng').notNull(),
  altitude: real('altitude'),
  speed: real('speed'),
  timestamp: text('timestamp').notNull(),
});

/** ヘルスサンプル */
export const healthSamples = sqliteTable('health_samples', {
  id: text('id').primaryKey(),
  logId: text('log_id')
    .notNull()
    .references(() => logs.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  value: real('value').notNull(),
  timestamp: text('timestamp').notNull(),
});

/** アプリ設定（キー・値） */
export const appSettings = sqliteTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type PlanRow = typeof plans.$inferSelect;
export type LogRow = typeof logs.$inferSelect;
