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

## Configuration

See [`.env.example`](./.env.example) for every environment variable, with
required/optional and public/server-only markers. Never commit real keys or a
populated `.env.local`.

## Walkthrough

This is what the code does today, end to end. Use the
[testnet guide](./src/app/help/testnet/page.tsx) and a Freighter wallet on the
network selected by `NEXT_PUBLIC_STELLAR_NETWORK` (testnet by default).

> TODO: add a hosted demo link and screenshots of the three steps below once a
> demo deployment exists.

### 1. Create a listing

1. Sign in and connect a Stellar wallet.
2. Open `/dashboard/selling/new`.
3. Fill in the item name, category, description, asking price in USD and
   photographs. If no payout address is saved yet, enter your Stellar address
   (56 characters, starts with `G`) in "Where you get paid" and save it.
4. Press **Publish listing**. The app writes the listing as a draft, uploads
   the photographs to Supabase Storage, then marks it `active` and redirects
   to `/product/<id>`. If the upload fails, the draft remains in
   `/dashboard/selling`.

The listing price is stored in USD; the XLM figure shown is a reference
conversion. Escrow settlement is in XLM on Stellar.

### 2. Pay into escrow

1. Signed in as a different account than the seller, connect Freighter on the
   correct network and open the product page.
2. Press **Buy with escrow**. The dialog checks the seller's payout wallet and
   your XLM balance (price plus a small reserve).
3. Press **Pay … XLM into escrow** and approve both Freighter prompts:
   - `createEscrow` records the escrow on the Soroban contract with an order
     tag identifying the listing and your account. No money moves yet.
   - `fundEscrow` locks the XLM in the contract.
4. The browser then calls `POST /api/escrows/record`. The server reads the
   escrow from the chain, verifies the order tag, buyer, seller payout wallet,
   token and amount, saves the order and escrow rows, marks the listing sold
   and notifies the seller. On success you are sent to
   `/dashboard/escrow/<id>`.

If funding is interrupted after the escrow was created, the dialog lets you
retry locking the same escrow. If saving the order fails, the payment is still
on-chain and the dialog offers **Try saving again**.

### 3. Confirm delivery and release payment

1. The seller opens the order from `/dashboard/selling` or
   `/dashboard/escrow/<id>` and presses **Mark as shipped** (optional tracking
   note). That calls `POST /api/escrows/ship`, which updates the order and
   notifies the buyer.
2. Once the item arrives, the buyer opens the order from
   `/dashboard/buying` and presses **I received it: release payment to seller**.
   Approving Freighter calls `releaseEscrow` on-chain; the contract pays the
   seller (minus the platform fee) and the app syncs the order.
3. If something is wrong, the buyer can instead open a dispute with a reason
   and note from the same page. A Cash-fllow admin reviews it under
   `/dashboard/admin/disputes`, signs `resolve_dispute` on-chain, and records
   the ruling through the admin route. After the contract's 24-hour appeal
   window, either party (or anyone) can trigger the payout with
   `claimDisputedFunds` from the order page.

## Documentation

- [Supabase setup](./SUPABASE_SETUP.md)
- [Contributing](./CONTRIBUTING.md)

## License

MIT. See [LICENSE](./LICENSE). Maintained by gbengaeben.
