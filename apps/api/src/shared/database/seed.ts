import { loadEnv } from '../config/env';
import { hashPassword } from '../../modules/auth/password.util';
import { createDatabaseClient } from './kysely';

/**
 * Seed awal idempoten (aman dijalankan berulang kali):
 * - user admin: admin@inventory.local / admin12345 (ganti di non-dev)
 * - user supervisor: supervisor@inventory.local / supervisor12345
 * - gudang normal: GDG-UTAMA
 * - gudang karantina: GDG-KARANTINA
 */
async function runSeed(): Promise<void> {
  const env = loadEnv();
  const db = createDatabaseClient(env.DATABASE_URL);

  try {
    await db
      .insertInto('users')
      .values([
        {
          email: 'admin@inventory.local',
          password_hash: hashPassword('admin12345'),
          role: 'admin',
          is_active: true,
        },
        {
          email: 'supervisor@inventory.local',
          password_hash: hashPassword('supervisor12345'),
          role: 'supervisor',
          is_active: true,
        },
      ])
      .onConflict((oc) => oc.column('email').doNothing())
      .execute();

    await db
      .insertInto('warehouses')
      .values([
        {
          code: 'GDG-UTAMA',
          name: 'Gudang Utama',
          type: 'normal',
        },
        {
          code: 'GDG-KARANTINA',
          name: 'Gudang Karantina',
          type: 'quarantine',
        },
      ])
      .onConflict((oc) => oc.column('code').doNothing())
      .execute();

    console.log('Seed awal selesai (idempoten).');
  } finally {
    await db.destroy();
  }
}

void runSeed();
