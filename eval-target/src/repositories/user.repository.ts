import { getDatabase } from '../db/connection';
import { buildLimit } from '../db/query-builder';
import type { Role, User } from '../types';

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: Date;
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
  };
}

export class UserRepository {
  async findById(id: string): Promise<User | null> {
    const rows = await getDatabase().query<UserRow>(
      'SELECT * FROM users WHERE id = ?',
      [id],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const rows = await getDatabase().query<UserRow>(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async create(user: User): Promise<void> {
    await getDatabase().execute(
      'INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)',
      [user.id, user.email, user.passwordHash, user.role, user.createdAt],
    );
  }

  async list(limit: number, offset: number): Promise<User[]> {
    const rows = await getDatabase().query<UserRow>(
      `SELECT * FROM users ORDER BY created_at DESC ${buildLimit(limit, offset)}`,
    );
    return rows.map(toUser);
  }

  async updateRole(id: string, role: Role): Promise<void> {
    await getDatabase().execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  }
}
