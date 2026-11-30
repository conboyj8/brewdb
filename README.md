# BrewDB

A brew log for people who dial in their coffee. Each brew records the method, dose, ratio, temperature, grind, time, a rating and tasting notes, so you can see what worked and make it again.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Work in progress.

## Local setup

You need Node 22 (see `.nvmrc`) and pnpm. The pnpm version is pinned in `package.json`; `corepack enable` will pick it up.

```bash
git clone https://github.com/conboyj8/brewdb.git
cd brewdb
pnpm install
pnpm dev
```

The app runs at http://localhost:3000.

## Scripts

| Command             | What it does                       |
| ------------------- | ---------------------------------- |
| `pnpm dev`          | Start the dev server               |
| `pnpm build`        | Production build                   |
| `pnpm start`        | Serve the production build         |
| `pnpm lint`         | Run ESLint                         |
| `pnpm typecheck`    | Generate route types and run `tsc` |
| `pnpm format`       | Format the codebase with Prettier  |
| `pnpm format:check` | Check formatting without writing   |

## License

MIT, see [LICENSE](LICENSE).
