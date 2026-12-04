import type { Handler } from '../http/types';
import { ok } from '../http/types';
import { UserService } from '../services/user.service';
import type { Role } from '../types';
import { UnauthorizedError, ValidationError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';

const ROLES: Role[] = ['customer', 'staff', 'admin'];

export class UserController {
  constructor(private readonly users: UserService) {}

  me: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    return ok(await this.users.getProfile(request.user.id));
  };

  list: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    const result = await this.users.listUsers(request.user, parsePagination(request.query));
    return ok(result);
  };

  changeRole: Handler = async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    const role = (request.body as { role?: string } | undefined)?.role;
    if (!role || !ROLES.includes(role as Role)) {
      throw new ValidationError(`role must be one of: ${ROLES.join(', ')}`);
    }
    const updated = await this.users.changeRole(request.user, request.params.id, role as Role);
    return ok(updated);
  };
}
