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
- Keep functions focused and avoid large monolithic methods. If a function exceeds ~30 lines, consider refactoring into smaller private methods or separate service classes.
- Use descriptive variable and method names that clearly indicate their purpose and the data they handle. Avoid generic names like `data` or `info` when more specific names can be used (e.g., `bookingDetails`, `userLocation`).
- For complex logic, add inline comments explaining the reasoning and any important edge cases. This is especially important for areas like the overstay penalty logic or the GSM barrier integration, where the flow may not be immediately obvious to future developers.
- When writing new code, try to follow the existing patterns and structure in the codebase to maintain consistency. For example, if a certain way of handling errors or structuring services is already established, adhere to that style in new implementations.
- For API endpoints, ensure that the request and response structures are well-defined and consistent across the application. Use DTOs (Data Transfer Objects) to validate and type-check incoming data, and ensure that error responses are standardized for easier handling on the frontend.
- When integrating with third-party services (like Stripe or Twilio), encapsulate the integration logic in separate service classes to keep the codebase organized and maintainable. This also makes it easier to mock these services during testing.
- Always add unit tests for new functionality, and consider edge cases and potential failure points. For critical business logic (like the overstay penalty), ensure that there are comprehensive tests covering various scenarios to prevent regressions in the future.
- Update the tests whenever you make changes to the codebase, especially if you are modifying existing functionality. This helps maintain the integrity of the test suite and ensures that it continues to provide value as a safety net for future changes.
- Update documentation (like this README) when adding new features or changing existing ones, especially if there are new environment variables, configuration options, or changes to the API contract. This helps maintain clarity for future developers and contributors.
- Do not imagine code or introduce new features that are not explicitly asked by me. If you are unsure about a requirement or need clarification, ask for more details before proceeding with the implementation. This helps ensure that the code you write is aligned with the project goals and requirements.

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
