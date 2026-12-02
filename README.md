# cash-fllow Frontend

Next.js web client for the cash-fllow peer-to-peer marketplace. Buyers and sellers connect a Stellar wallet, list items and settle through escrow smart contracts.

## Requirements

- Node.js 20 or newer
- pnpm (pinned in `package.json`; enable with `corepack enable`)
- Freighter wallet extension for on-chain flows

## Quick start

```bash
git clone https://github.com/Cash-fllow/cash-fllow-frontend.git
cd cash-fllow-frontend
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev
```

The development server runs on `http://localhost:3001` by default. Do not use npm or yarn: the repository is pnpm-only and `pnpm-lock.yaml` is the source of truth.

## Common commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm test` | Run unit tests |
| `pnpm lint` | Lint the codebase |
| `pnpm storybook` | Start Storybook |
| `pnpm build-storybook` | Build the static Storybook site |

## Configuration

See [`.env.example`](./.env.example) for the public environment variables. Never commit real keys or a populated `.env.local`.

## Documentation

- [Supabase setup](./SUPABASE_SETUP.md)
- [Storybook](./STORYBOOK.md)
- [Contributing](./CONTRIBUTING.md)

## License

MIT. See [LICENSE](./LICENSE). Maintained by gbengaeben.
