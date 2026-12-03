# BrewDB

[![CI](https://github.com/conboyj8/brewdb/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/conboyj8/brewdb/actions/workflows/ci.yml)

A brew log for people who dial in their coffee. Each brew records the method, dose, ratio, temperature, grind, time, a rating and tasting notes, so you can see what worked and make it again.

Built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL and Prisma. Work in progress.

## Local setup

You need Node 22 (see `.nvmrc`), pnpm and Docker. The pnpm version is pinned in `package.json`; `corepack enable` will pick it up.

```bash
git clone https://github.com/conboyj8/brewdb.git
cd brewdb
pnpm install
cp .env.example .env
pnpm db:up
pnpm db:migrate
pnpm dev
```

The app runs at http://localhost:3000.

`pnpm install` also generates the Prisma client into `src/generated/prisma`. Run `pnpm db:generate` after editing `prisma/schema.prisma` if you aren't running a migration.

### Database

`pnpm db:up` starts Postgres in Docker on `localhost:5432` and waits until it's healthy. The credentials in `docker-compose.yml` are for local development only, and the port is bound to localhost. On first start it also creates a `brewdb_test` database for the integration tests.

Data lives in the `brewdb_pgdata` volume, so it survives `pnpm db:down`. To start from an empty database, run `docker compose down -v`, which deletes the volume.

The app checks its environment variables on startup and exits with a list of what's missing or invalid.

### Tests

Unit tests sit next to the code as `*.test.ts` and don't need a database. Integration tests live in `tests/integration/` and run against a real Postgres database, `brewdb_test`, so they need `pnpm db:up` first. They take `DATABASE_URL` from `.env.test` rather than your shell, so they never touch the development database. Before the run they apply any pending migrations to it, and before each test they empty every table. They refuse to run against a database whose name doesn't end in `_test`.

`pnpm test:coverage` runs the unit tests with coverage for `src/lib` and writes an HTML report to `coverage/`.

CI runs formatting, lint, type checks, tests and a production build on every pull request and every push to `main`.

### Design system

Colours, type, radius and shadow tokens live in `src/app/globals.css`, with a dark theme that follows the system setting by default. The base components in `src/components/ui` come from [shadcn/ui](https://ui.shadcn.com) and are themed with those tokens. In development, http://localhost:3000/styleguide shows the tokens and every component; in production it returns 404.

## Scripts

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `pnpm dev`              | Start the dev server                         |
| `pnpm build`            | Production build                             |
| `pnpm start`            | Serve the production build                   |
| `pnpm lint`             | Run ESLint                                   |
| `pnpm typecheck`        | Generate route types and run `tsc`           |
| `pnpm test`             | Run all tests once                           |
| `pnpm test:unit`        | Run unit tests only                          |
| `pnpm test:component`   | Run component tests only                     |
| `pnpm test:integration` | Run integration tests only                   |
| `pnpm test:coverage`    | Run unit tests with a coverage report        |
| `pnpm test:watch`       | Run tests in watch mode                      |
| `pnpm format`           | Format the codebase with Prettier            |
| `pnpm format:check`     | Check formatting without writing             |
| `pnpm db:up`            | Start Postgres and wait for it to be healthy |
| `pnpm db:down`          | Stop Postgres (keeps the data)               |
| `pnpm db:migrate`       | Create and apply migrations in development   |
| `pnpm db:studio`        | Open Prisma Studio                           |
| `pnpm db:generate`      | Regenerate the Prisma client                 |

## License

MIT, see [LICENSE](LICENSE).
