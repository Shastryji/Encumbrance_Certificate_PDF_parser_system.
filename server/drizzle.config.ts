import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const config = {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://nirnai:nirnai_secret@localhost:5432/nirnai_ec?sslmode=disable',
  },
};
// Drizzle-kit 0.20 types don't match postgresql config; cast so compile succeeds. Runtime is correct.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default defineConfig(config as any);
