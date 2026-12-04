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
| `pnpm run check:public-env` | Check that every `NEXT_PUBLIC_*` value is documented and non-secret |

## Configuration

See [`.env.example`](./.env.example) for every environment variable. Values prefixed `NEXT_PUBLIC_` are inlined into the browser bundle and must be safe to publish; secrets (such as `SUPABASE_SERVICE_ROLE_KEY`) stay server-only. Never commit real keys or a populated `.env.local`.

## Documentation

- [Supabase setup](./SUPABASE_SETUP.md)
- [Contributing](./CONTRIBUTING.md)

## License

MIT. See [LICENSE](./LICENSE). Maintained by gbengaeben.
