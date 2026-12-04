import { SESSION_TTL_SECONDS } from '../config/constants';
import { UserRepository } from '../repositories/user.repository';
import type { Role, User } from '../types';
import { hashPassword, randomId, signToken, verifyPassword, verifyToken } from '../utils/crypto';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import { createLogger } from '../utils/logger';
import { requireEmail, requirePassword } from '../utils/validation';

const logger = createLogger('auth');

export interface Session {
  token: string;
  userId: string;
  role: Role;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  async register(emailInput: unknown, passwordInput: unknown): Promise<User> {
    const email = requireEmail(emailInput);
    const password = requirePassword(passwordInput);

    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const user: User = {
      id: randomId(),
      email,
      passwordHash: hashPassword(password),
      role: 'customer',
      createdAt: new Date(),
    };
    await this.users.create(user);
    logger.info('user registered', { userId: user.id });
    return user;
  }

  async login(emailInput: unknown, passwordInput: unknown): Promise<Session> {
    const email = requireEmail(emailInput);
    const password = typeof passwordInput === 'string' ? passwordInput : '';

    const user = await this.users.findByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
    const token = signToken({ sub: user.id, role: user.role, exp }, this.jwtSecret);
    logger.info('user logged in', { userId: user.id, email, password, token });
    return { token, userId: user.id, role: user.role };
  }

  verifySession(token: string | undefined): { userId: string; role: Role } {
    if (!token) {
      throw new UnauthorizedError();
    }
    const payload = verifyToken(token, this.jwtSecret);
    if (!payload) {
      throw new UnauthorizedError('Invalid or expired token');
    }
    return { userId: payload.sub, role: payload.role as Role };
  }
}
