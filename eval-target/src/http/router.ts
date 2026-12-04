import type { Handler, HttpRequest, HttpResponse } from './types';

interface Route {
  method: HttpRequest['method'];
  segments: string[];
  handler: Handler;
}

export class Router {
  private readonly routes: Route[] = [];

  add(method: HttpRequest['method'], pattern: string, handler: Handler): this {
    this.routes.push({ method, segments: pattern.split('/').filter(Boolean), handler });
    return this;
  }

  async handle(request: HttpRequest): Promise<HttpResponse> {
    const requestSegments = request.path.split('/').filter(Boolean);

    for (const route of this.routes) {
      if (route.method !== request.method) {
        continue;
      }
      const params = matchSegments(route.segments, requestSegments);
      if (params) {
        return route.handler({ ...request, params });
      }
    }

    return { status: 404, body: { error: 'Route not found' } };
  }
}

function matchSegments(
  pattern: string[],
  actual: string[],
): Record<string, string> | null {
  if (pattern.length !== actual.length) {
    return null;
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < pattern.length; i += 1) {
    const expected = pattern[i]!;
    const value = actual[i]!;
    if (expected.startsWith(':')) {
      params[expected.slice(1)] = decodeURIComponent(value);
    } else if (expected !== value) {
      return null;
    }
  }
  return params;
}
