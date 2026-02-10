import { drizzle } from 'drizzle-orm/node-postgres';
import * as pg from 'pg';
import * as schema from './schema';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nirnai:nirnai_secret@localhost:5432/nirnai_ec?sslmode=disable';

const pool = new pg.Pool({ connectionString });

export const db = drizzle(pool, { schema });
export * from './schema';
