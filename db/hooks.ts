import { desc } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { logs, plans } from '@/db/schema';

/** プラン一覧を live query で購読する */
export const usePlansQuery = () =>
  useLiveQuery(db.select().from(plans).orderBy(desc(plans.createdAt)));

/** ログ一覧を live query で購読する */
export const useLogsQuery = () =>
  useLiveQuery(db.select().from(logs).orderBy(desc(logs.startedAt)));
