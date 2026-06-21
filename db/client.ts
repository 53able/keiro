import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';

import * as schema from './schema';

const DATABASE_NAME = 'keiro.db';

/** SQLite 接続（シングルトン） */
const expoDb = SQLite.openDatabaseSync(DATABASE_NAME);

/** Drizzle ORM インスタンス */
export const db = drizzle(expoDb, { schema });

export { schema };
