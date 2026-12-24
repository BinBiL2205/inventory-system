import { Kysely, PostgresDialect, type Transaction } from 'kysely';
import { Pool } from 'pg';
import type { DB } from './db.types';

export type DbClient = Kysely<DB>;
export type DbTransaction = Transaction<DB>;
export type DbExecutor = DbClient | DbTransaction;

export function createDatabaseClient(connectionString: string): DbClient {
  const pool = new Pool({
    connectionString,
  });

  return new Kysely<DB>({
    dialect: new PostgresDialect({
      pool,
    }),
  });
}

/**
 * Helper transaksi tunggal Kysely agar seluruh perubahan saldo, ledger,
 * dan audit_logs berjalan atomik.
 */
export async function withTransaction<T>(
  db: DbClient,
  callback: (trx: DbTransaction) => Promise<T>,
): Promise<T> {
  return db.transaction().execute(callback);
}
