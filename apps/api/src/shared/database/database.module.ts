import { Global, Module } from '@nestjs/common';
import { getEnv } from '../config/env';
import { createDatabaseClient, type DbClient } from './kysely';

export const DB_CLIENT = Symbol('DB_CLIENT');

@Global()
@Module({
  providers: [
    {
      provide: DB_CLIENT,
      useFactory: (): DbClient => createDatabaseClient(getEnv().DATABASE_URL),
    },
  ],
  exports: [DB_CLIENT],
})
export class DatabaseModule {}
