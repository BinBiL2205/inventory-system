import { Injectable } from '@nestjs/common';
import type { JsonValue } from '../database/db.types';
import type { DbExecutor } from '../database/kysely';

export interface AuditLogInput {
  actorId: string;
  action: string;
  entity: string;
  entityId: string;
  before?: JsonValue;
  after?: JsonValue;
}

/**
 * Mencatat audit log di dalam transaksi yang sama dengan mutasi bisnis.
 */
@Injectable()
export class AuditLoggerService {
  async log(executor: DbExecutor, input: AuditLogInput): Promise<void> {
    await executor
      .insertInto('audit_logs')
      .values({
        actor_id: input.actorId,
        action: input.action,
        entity: input.entity,
        entity_id: input.entityId,
        before: input.before ?? null,
        after: input.after ?? null,
      })
      .execute();
  }
}
