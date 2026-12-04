import type { Handler } from '../http/types';
import { created, ok } from '../http/types';
import { AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register: Handler = async (request) => {
    const body = (request.body ?? {}) as { email?: unknown; password?: unknown };
    const user = await this.auth.register(body.email, body.password);
    return created({ id: user.id, email: user.email, role: user.role });
  };

  login: Handler = async (request) => {
    const body = (request.body ?? {}) as { email?: unknown; password?: unknown };
    const session = await this.auth.login(body.email, body.password);
    return ok(session);
  };
}
