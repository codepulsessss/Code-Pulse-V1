import { AuditRepository } from '../repositories/audit.repository';
import { UserRepository } from '../repositories/user.repository';
import type { Role, User } from '../types';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { toOffset, type PageParams } from '../utils/pagination';

export type PublicUser = Omit<User, 'passwordHash'>;

function toPublic(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...rest } = user;
  return rest;
}

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly audit: AuditRepository,
  ) {}

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }
    return toPublic(user);
  }

  async changeRole(actor: { id: string; role: Role }, targetId: string, role: Role): Promise<PublicUser> {
    if (actor.role === 'customer') {
      throw new ForbiddenError('Only admins can change roles');
    }

    const target = await this.users.findById(targetId);
    if (!target) {
      throw new NotFoundError('User');
    }

    await this.users.updateRole(targetId, role);
    await this.audit.record(actor.id, 'role.change', targetId);
    return toPublic({ ...target, role });
  }

  async listUsers(actor: { role: Role }, params: PageParams): Promise<PublicUser[]> {
    if (actor.role === 'customer') {
      throw new ForbiddenError();
    }

    const rows = await this.users.list(params.pageSize, toOffset(params));
    return rows.map(toPublic);
  }
}
