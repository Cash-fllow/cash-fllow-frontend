# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

### Added

- Unit tests for the admin dispute workspace and the order filter and sort
  pipeline.
- Typed fixtures for activity, orders, listings and seller profiles, shared by
  the demo surfaces and the tests.
- `pnpm run check:public-env`, which fails when a `NEXT_PUBLIC_*` value is
  undocumented or looks like a secret. The check runs in CI.
- This changelog, with the build metadata recorded for the release.

### Changed

- Retired Storybook. The unused packages, config, workflow and documentation
  were removed and `pnpm-lock.yaml` was regenerated to match `package.json`.
- Expanded `.env.example` to document every public variable, plus the
  server-only service-role key and why it must not be public.
- Replaced the inline demo order and activity data with typed fixtures.
- Updated the development cycle notes and the product card comment so they no
  longer describe a Storybook setup that does not exist.

### Fixed

- `pnpm install --frozen-lockfile` no longer fails because the lockfile still
  lists the removed Storybook dependency.
- The test suite restores jsdom storage when a newer Node runtime ships an
  inactive global `localStorage`, so tests behave the same locally and in CI.

### Release metadata

- Package: `cash-fllow-frontend@0.1.0`
- Next.js: `16.2.1`
- React / React DOM: `19.2.4` / `19.2.4`
- Node.js: `20` in CI (local verification on `26.13.1`)
- pnpm: `10.34.5`
- Build command: `NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ci-placeholder-publishable-key pnpm build`
- Output: `.next/` (gitignored)
