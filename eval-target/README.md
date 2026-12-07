# Orders Service

A small orders and inventory service. It exposes users, products, orders and
sales reports through a minimal HTTP router.

## Layout

- `src/config` - environment loading and constants
- `src/db` - database access abstraction and query helpers
- `src/repositories` - persistence for users, products, orders and audit entries
- `src/services` - business logic (pricing, inventory, orders, reports)
- `src/middleware` - authentication, rate limiting and error handling
- `src/controllers` - request handlers
- `src/http` - router and request/response types
- `tests` - unit tests

## Running locally

Set `JWT_SECRET` and `DATABASE_URL` before starting the service. `PORT`
defaults to 8080.

## Scripts

- `npm run build` compiles TypeScript
- `npm test` runs the unit tests
