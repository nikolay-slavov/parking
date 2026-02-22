# Repository Guidelines

## Project Structure & Module Organization
- `backend/`: NestJS API (TypeScript). Main app code is in `backend/src`, unit tests live beside sources as `*.spec.ts`, and e2e tests are in `backend/test`.
- `infrastructure/`: AWS CDK-related docs and future IaC code.
- `frontend/`: reserved for the React Native/Expo app (currently scaffold-level).
- `docker-compose.yml`: local dependencies (PostgreSQL/PostGIS, MinIO, bucket bootstrap).

## Build, Test, and Development Commands
- Start local services from repo root:
  ```bash
  docker compose up -d
  docker compose down
  ```
- Work on backend:
  ```bash
  cd backend
  npm install
  npm run start:dev   # watch mode
  npm run build       # compile to dist/
  npm run start:prod  # run compiled app
  ```
- Quality and tests:
  ```bash
  npm run lint
  npm run format
  npm run test
  npm run test:e2e
  npm run test:cov
  ```

## Coding Style & Naming Conventions
- Language: TypeScript with NestJS patterns (modules, controllers, services).
- Formatting/linting: ESLint + Prettier (`backend/eslint.config.mjs`, `npm run format`).
- Indentation: follow existing TypeScript style (2 spaces, semicolons enabled by formatter).
- Naming: files use Nest defaults (`*.module.ts`, `*.controller.ts`, `*.service.ts`); classes `PascalCase`; variables/functions `camelCase`.
- Keep business logic in services, not controllers.

## Testing Guidelines
- Framework: Jest for unit/integration, Supertest for e2e.
- Unit tests: `*.spec.ts` next to source files.
- E2E tests: `backend/test/*.e2e-spec.ts` using `backend/test/jest-e2e.json`.
- Run `npm run test:cov` for backend logic changes and avoid reducing coverage in touched areas.

## Commit & Pull Request Guidelines
- Current history mostly follows short, imperative messages, often Conventional Commit style (`chore: add ...`). Prefer: `type: short summary` (e.g., `feat: add parking spot search endpoint`).
- Keep commits focused and atomic.
- PRs should include:
  - clear description of behavior changes,
  - linked issue/task,
  - test evidence (commands run and results),
  - API examples or screenshots for user-visible changes.

## Security & Configuration Tips
- Never commit secrets. Use environment variables for DB, AWS/MinIO, and auth settings.
- For local object storage, MinIO console is available at `http://localhost:9001`.
