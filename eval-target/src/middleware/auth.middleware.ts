import type { Handler, HttpRequest } from '../http/types';
import type { Role } from '../types';
import { AuthService } from '../services/auth.service';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export function extractBearerToken(request: HttpRequest): string | undefined {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return undefined;
  }
  return header.slice('Bearer '.length).trim();
}

export function requireAuth(auth: AuthService, handler: Handler): Handler {
  return async (request) => {
    const session = auth.verifySession(extractBearerToken(request));
    return handler({ ...request, user: { id: session.userId, role: session.role } });
  };
}

export function requireRole(auth: AuthService, roles: Role[], handler: Handler): Handler {
  return requireAuth(auth, async (request) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    if (!roles.includes(request.user.role)) {
      throw new ForbiddenError();
    }
    return handler(request);
  });
}
