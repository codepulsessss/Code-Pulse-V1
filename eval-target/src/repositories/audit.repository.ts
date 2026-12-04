import { getDatabase } from '../db/connection';
import { randomId } from '../utils/crypto';
import type { AuditEntry } from '../types';

export class AuditRepository {
  async record(actorId: string, action: string, target: string): Promise<void> {
    await getDatabase().execute(
      'INSERT INTO audit_log (id, actor_id, action, target, created_at) VALUES (?, ?, ?, ?, ?)',
      [randomId(), actorId, action, target, new Date()],
    );
  }

  async listRecent(limit: number): Promise<AuditEntry[]> {
    const rows = await getDatabase().query<{
      id: string;
      actor_id: string;
      action: string;
      target: string;
      created_at: Date;
    }>('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ?', [limit]);

    return rows.map((row) => ({
      id: row.id,
      actorId: row.actor_id,
      action: row.action,
      target: row.target,
      createdAt: row.created_at,
    }));
  }
}
