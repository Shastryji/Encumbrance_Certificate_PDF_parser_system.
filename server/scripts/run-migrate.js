/**
 * Run the init migration SQL against the database.
 * Usage: node scripts/run-migrate.js
 * Requires: .env with DATABASE_URL (or defaults to local Docker Postgres).
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nirnai:nirnai_secret@localhost:5432/nirnai_ec?sslmode=disable';

const sqlPath = path.join(__dirname, '..', 'drizzle', '0000_init.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

async function main() {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    await client.query(sql);
    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

main();
