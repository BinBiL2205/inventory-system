import { Inject, Injectable } from '@nestjs/common';
import type { UserRole } from '@repo/contracts';
import { DB_CLIENT } from '../../shared/database/database.module';
import type { DbClient } from '../../shared/database/kysely';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
}

@Injectable()
export class AuthRepository {
  constructor(@Inject(DB_CLIENT) private readonly db: DbClient) {}

  async findByEmail(email: string): Promise<UserRecord | undefined> {
    const row = await this.db
      .selectFrom('users')
      .select(['id', 'email', 'password_hash', 'role', 'is_active'])
      .where('email', '=', email.toLowerCase())
      .executeTakeFirst();

    return row as UserRecord | undefined;
  }

  async findById(id: string): Promise<UserRecord | undefined> {
    const row = await this.db
      .selectFrom('users')
      .select(['id', 'email', 'password_hash', 'role', 'is_active'])
      .where('id', '=', id)
      .executeTakeFirst();

    return row as UserRecord | undefined;
  }
}
