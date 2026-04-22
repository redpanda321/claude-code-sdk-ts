# claude-code-sdk-ts

[![ci](https://github.com/redpanda321/claude-code-sdk-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/redpanda321/claude-code-sdk-ts/actions/workflows/ci.yml)
[![npm (scoped)](https://img.shields.io/npm/v/@redpanda321/claude-code-sdk-ts)](https://www.npmjs.com/package/@redpanda321/claude-code-sdk-ts)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

TypeScript SDK for building Claude Code–style agents — a library reshape of
[claude-code-best](https://github.com/claudeCodeJp/claude-code-best) (**CCB**).

> **Status: pre-alpha.** Phase 999.1 is in-flight. The public API is unstable
> and intentionally minimal while the carve-in debt from CCB is drained.
> Do not depend on anything beyond the `./adapters` entry in production yet.

---

## Attribution

This package is a **carve-in** of CCB, not a rewrite:

- Source files under `src/` started as a verbatim copy of the CCB tree (see
  [CARVE-OUT.md](https://github.com/redpanda321/claude-code-sdk-ts/blob/main/CARVE-OUT.md)
  for the removed CLI/TUI surface).
- CCB's own license applies to the carved-in material; see [LICENSE](./LICENSE).
- The repackaging work is MIT-licensed by @redpanda321.

## Install

```bash
pnpm add @redpanda321/claude-code-sdk-ts
# or
npm i @redpanda321/claude-code-sdk-ts
# or
bun add @redpanda321/claude-code-sdk-ts
```

### Requirements

- Node ≥ 20, or Bun ≥ 1.3
- ESM-only (no CommonJS build)
- TypeScript 5.6+ recommended

## Quickstart — adapter (only stable entry today)

The `./adapters` subpath exposes a bidirectional bridge between CCB's `Tool`
shape and `@anthropic-ai/claude-agent-sdk`'s `SdkMcpToolDefinition`. It lets
you mount a CCB tool inside an agent-sdk turn loop (or wrap an agent-sdk
tool so your CCB-shaped dispatcher can invoke it).

```ts
import { z } from "zod";
import { toAgentSDKTool, fromAgentSDKTool }
  from "@redpanda321/claude-code-sdk-ts/adapters";

// --- CCB → agent-sdk ---
const echo = {
  name: "echo",
  inputSchema: { message: z.string() },
  description: async () => "Echoes input back",
  isEnabled: () => true,
  isReadOnly: () => true,
  isConcurrencySafe: () => true,
  call: async (args: { message: string }) => ({ text: args.message }),
};

const agentTool = toAgentSDKTool(echo, { descriptionFallback: "echo" });
// hand agentTool.handler to an agent-sdk tool registry

// --- agent-sdk → CCB ---
const asCCB = fromAgentSDKTool({
  name: "echo",
  description: "Echoes input back",
  inputSchema: { message: z.string() },
  handler: async (args) => ({
    content: [{ type: "text", text: String((args as any).message) }],
  }),
});
// asCCB now has the CCB Tool surface (description(), call(), isEnabled(), …)
```

### What the adapter drops

Agent-sdk tool definitions have no slot for the richer CCB metadata. When
you call `toAgentSDKTool`, the following fields are **not forwarded**:

- `aliases`, `searchHint`
- `outputSchema`, `inputsEquivalent`, `inputJSONSchema`
- `isConcurrencySafe`, `isEnabled`, `isReadOnly`, `isDestructive`
- `checkPermissions`, `toAutoClassifierInput`, `userFacingName`

When you call `fromAgentSDKTool`, the returned tool uses these conservative
defaults: `isEnabled = true`, `isReadOnly = false`, `isConcurrencySafe = false`.

## Public API — subpath exports

```text
@redpanda321/claude-code-sdk-ts              # root barrel (roadmap only today)
@redpanda321/claude-code-sdk-ts/adapters     # ← bidirectional agent-sdk bridge (stable)
@redpanda321/claude-code-sdk-ts/tools
@redpanda321/claude-code-sdk-ts/providers
@redpanda321/claude-code-sdk-ts/mcp
@redpanda321/claude-code-sdk-ts/subagents
@redpanda321/claude-code-sdk-ts/plugins
@redpanda321/claude-code-sdk-ts/hooks
@redpanda321/claude-code-sdk-ts/skills
@redpanda321/claude-code-sdk-ts/commands
@redpanda321/claude-code-sdk-ts/memdir
@redpanda321/claude-code-sdk-ts/permissions
@redpanda321/claude-code-sdk-ts/compaction
```

All entries beyond `./adapters` are **intentionally empty** in the current
release. See [ROADMAP.md](./ROADMAP.md) for the carve-in plan that fills them.

## Provider matrix

The SDK does not ship a model runtime of its own; it targets whichever
provider the consumer's agent loop uses. Through the adapter, any tool
that works inside `@anthropic-ai/claude-agent-sdk` is reachable. Direct
provider barrels (`./providers`) are part of the carve-in roadmap.

| Provider                | Today                    | Roadmap          |
| ----------------------- | ------------------------ | ---------------- |
| Anthropic (agent-sdk)   | ✅ via `./adapters`       | direct in `./providers` |
| Bedrock                 | —                        | via CCB carve-in |
| Vertex AI               | —                        | via CCB carve-in |
| Foundry / Azure OpenAI  | —                        | via CCB carve-in |

## Development

```bash
pnpm install
pnpm run build          # tsup → dist/
pnpm run test           # node:test + tsx
pnpm run lint           # biome
pnpm run typecheck      # tsc --noEmit (currently has carve-in debt; see CI)
```

## Contributing

Pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md)
first; there is an active carve-in plan and many files are deliberately in
an intermediate state. See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

## Security

Report vulnerabilities privately per [SECURITY.md](./SECURITY.md).

## License

MIT © @redpanda321. Files carved in from CCB retain their upstream license
headers where present. See [LICENSE](./LICENSE).
