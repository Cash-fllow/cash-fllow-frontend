# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

### Added
- Storybook configuration, workflow, docs, and restored dependency set.
- Typed fixtures for activity feed, escrow defaults, listings, and profile defaults.
- `scripts/check-public-env.mjs` and `pnpm run check:public-env`.

### Changed
- Replaced placeholder demo data with typed fixtures in activity feed, escrow data, and profile defaults.
- Documented all public `NEXT_PUBLIC_*` variables in `.env.example`.
- Reconciled `STORYBOOK.md` with the shipped Storybook configuration.

### Build metadata (recorded for this release)
- Package: `cash-fllow-frontend@0.1.0`
- Next.js: `16.2.1`
- React / React DOM: `19.2.4` / `19.2.4`
- Node (local): `26.13.1`; CI uses Node 20
- pnpm: `10.34.5`
- Build command: `NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ci-placeholder-publishable-key pnpm build`
- Output: `.next/` (ignored)
