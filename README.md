# claude-code-sdk-ts

TypeScript SDK for building Claude Code-style agents — a reshape of
[claude-code-best](https://github.com/claudeCodeJp/claude-code-best) (CCB) as a library.

> **Status:** pre-alpha. Phase 999.1 bootstrap (shell only). First `@next` release
> will follow once the core carve-in lands.

## Install

```bash
pnpm add @redpanda321/claude-code-sdk-ts
# or
npm i @redpanda321/claude-code-sdk-ts
# or
bun add @redpanda321/claude-code-sdk-ts
```

## Requirements

- Node ≥ 20, or Bun ≥ 1.3
- ESM-only (no CommonJS build)

## Relationship to CCB

This package is **CCB repackaged SDK-first** — NOT a port onto
`@anthropic-ai/claude-agent-sdk`, OpenAI Agents SDK, Vercel AI SDK, or Mastra.
CCB itself is the baseline codebase. A bidirectional adapter for
`@anthropic-ai/claude-agent-sdk` is exposed under
`@redpanda321/claude-code-sdk-ts/adapters/agent-sdk`.

The sibling CLI/TUI repo (the `ccb` binary) is split out separately — see
[`.planning/phases/999.1-port-claude-code-to-claude-code-sdk-ts/999.1-CLI-SPLIT.md`](https://github.com/redpanda321/myagent.ai/blob/main/.planning/phases/999.1-port-claude-code-to-claude-code-sdk-ts/999.1-CLI-SPLIT.md)
in the parent workspace for the plan.

## License

[MIT](./LICENSE) © 2026 redpanda321
