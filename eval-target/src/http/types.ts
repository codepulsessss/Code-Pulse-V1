import type { Role } from '../types';

export interface AuthenticatedUser {
  id: string;
  role: Role;
}

export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  params: Record<string, string>;
  query: Record<string, string | undefined>;
  headers: Record<string, string | undefined>;
  body: unknown;
  ip: string;
  user?: AuthenticatedUser;
}

export interface HttpResponse {
  status: number;
  body: unknown;
}

export type Handler = (request: HttpRequest) => Promise<HttpResponse>;

export function ok(body: unknown): HttpResponse {
  return { status: 200, body };
}

export function created(body: unknown): HttpResponse {
  return { status: 201, body };
}

export function noContent(): HttpResponse {
  return { status: 204, body: null };
}
