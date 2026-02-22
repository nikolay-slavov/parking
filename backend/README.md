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

````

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

## AI Coding Guidelines

- Prefer dependency injection using NestJS modules.
- Use TypeORM QueryBuilder for PostGIS queries (e.g., ST_DistanceSphere).
- Keep business logic in Services, not Controllers.e
````
