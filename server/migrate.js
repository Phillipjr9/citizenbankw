import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;
const databaseUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
const migrationPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations', '0001_customer_banking_core.sql');

if (!databaseUrl) {
  console.error('Missing DATABASE_URL (or POSTGRES_URL). Set it in the server environment; do not expose it to the browser.');
  process.exit(1);
}
if (process.env.ALLOW_DB_MIGRATIONS !== 'true') {
  console.error('Migration not run. Review the SQL, then set ALLOW_DB_MIGRATIONS=true to confirm applying it to the configured database.');
  process.exit(1);
}

const client = new Client({ connectionString: databaseUrl, ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 10000 });
try {
  await client.connect();
  const currentDatabase = await client.query('select current_database() as name, current_user as role');
  console.log(`Connected to database "${currentDatabase.rows[0].name}" as role "${currentDatabase.rows[0].role}". No URL or credentials are displayed.`);
  const sql = await fs.readFile(migrationPath, 'utf8');
  await client.query(sql);
  const result = await client.query('select version, applied_at from schema_migrations where version = $1', ['0001_customer_banking_core']);
  if (result.rowCount !== 1) throw new Error('Migration marker was not recorded');
  const tables = await client.query(`
    select table_name from information_schema.tables
    where table_schema = 'public' and table_name = any($1::text[])
    order by table_name
  `, [['customers','customer_credentials','customer_sessions','bank_accounts','ledger_transactions','ledger_entries','customer_messages','audit_events']]);
  console.log(`Migration applied/verified. Core tables present: ${tables.rows.map((row) => row.table_name).join(', ')}`);
} catch (error) {
  console.error(`Migration failed: ${error?.message || 'database operation failed'}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
