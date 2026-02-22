# Backend API (NestJS)

## 📖 Purpose

The REST API that handles spatial querying for parking spots, booking transactions, and integrations with third-party services (AWS Cognito, Stripe, Twilio).

## 🛠 Tech Stack

- **Framework:** NestJS (Node.js)
- **Language:** TypeScript
- **ORM:** TypeORM
- **Database:** PostgreSQL with PostGIS

## 🚀 Installation & Running

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Authentication (AWS Cognito JWT)

Protected endpoints use `Authorization: Bearer <jwt>` and validate tokens with AWS Cognito.

Required environment variables:

- `DATABASE_URL`
- `COGNITO_USER_POOL_ID`
- `COGNITO_CLIENT_ID`
- `COGNITO_TOKEN_USE` (optional, defaults to `access`, can be `id`)

Role model:

- Local `users` table stores `roles` as an enum array.
- Supported roles: `HOST`, `DRIVER`.
- A single user can have both roles.

Sample endpoints:

- `GET /` public
- `GET /me` protected (valid JWT required)
- `GET /host-only` protected + `HOST` role required

## AI Coding Guidelines

- Prefer dependency injection using NestJS modules.
- Use TypeORM QueryBuilder for PostGIS queries (e.g., ST_DistanceSphere).
- Keep business logic in Services, not Controllers.e
