# Contributing to claude-code-sdk-ts

Thanks for your interest! This package is in active **carve-in** from
[claude-code-best](https://github.com/claudeCodeJp/claude-code-best) (CCB).
That shapes how contributions work today.

## State of the repo

- `src/` was seeded verbatim from the CCB tree. Many files import CLI/TUI
  surfaces that have been removed during the carve-out and therefore fail
  `tsc --noEmit` today. CI runs `lint`/`typecheck` with `continue-on-error`
  until that debt is drained — see [ROADMAP.md](./ROADMAP.md).
- Only the `./adapters` entry is considered **stable**. The other subpaths
  (`./tools`, `./providers`, …) exist as empty barrels so downstream code
  can already import from the final module graph.
- We do not yet have a full test suite. The only live tests live under
  `test/adapters/` and run under `node --import tsx --test`.

## Ground rules

1. **No cross-cutting refactors** while the carve-in is incomplete. File
   moves multiply conflict surface and block the roadmap.
2. **Never edit files inside `packages/*/`** if they are vendored from the
   CCB `@ant/*` workspace — treat them as upstream.
3. **Semver for adapters.** The `./adapters` entry is the only surface
   with semver guarantees pre-1.0. Breaking changes there require a
   changeset entry.

## Development workflow

```bash
pnpm install
pnpm run build          # tsup
pnpm run test           # node:test via tsx
pnpm run lint           # biome
pnpm run format         # biome --write
pnpm run typecheck      # tsc (expect errors during carve-in)
```

## Pull request checklist

- [ ] Touches only files owned by this repo (not vendored CCB packages).
- [ ] `pnpm run build` is green.
- [ ] `pnpm run test` is green (add tests for new adapter behaviour).
- [ ] Added a changeset (`pnpm changeset`) for any user-visible change
      under `./adapters`.
- [ ] Updated README / ROADMAP if the public surface moves.

## Reporting security issues

Do **not** file a public issue. See [SECURITY.md](./SECURITY.md).

## Code of conduct

This project follows the
[Contributor Covenant 2.1](./CODE_OF_CONDUCT.md).
