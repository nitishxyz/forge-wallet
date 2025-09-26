# Forge Wallet — Agent Guidelines

These instructions apply to the whole repository.

## Solana SDKs and Programs

- Use the modern Solana SDKs:
  - `@solana/kit` for RPC, transactions, signers, addresses, and helpers.
  - Program clients (generated) from the `@solana-program/*` scope:
    - `@solana-program/system`
    - `@solana-program/compute-budget`
    - `@solana-program/token`
    - `@solana-program/token-2022`
- Do NOT use legacy packages: `@solana/web3.js` or `@solana/spl-token`.
- Prefer typed helpers and instruction builders from the above packages.

## Data Layer

- Local persistence: Drizzle ORM with SQLite.
- Reactive fetching/mutations: TanStack Query as the local API/query layer.
- Cache sequencing: read/write through Drizzle; queries derive from DB and RPC where needed.

## Key Management (Mobile)

- Multiple wallets supported.
- Private keys are stored only in Expo Secure Store. The DB must store only references/metadata (public key, label, createdAt, etc.).
- Never log, persist, or transmit private keys or mnemonics.

## Schema Conventions

- One Drizzle schema file per table, plus an index and relations file.
- Suggested tables (may evolve): `wallets`, `token_mints`, `token_metadata`, `user_token_accounts`, `transactions`.
- Keep naming consistent and explicit; prefer snake_case table names.

## General

- Favor functional, composable utilities over monoliths.
- Keep UI imports stable via `@/primitives` and update the local UI README when adding components.
- Update documentation when adding/altering primitives, schema, or Solana flows.
