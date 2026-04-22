# ROADMAP

This file tracks what needs to land before `claude-code-sdk-ts` can cut
its first `@next` release and then 1.0. It is the authoritative source
for "why is X barrel empty?"

## Phase 999.1 — shipped this cycle

- [x] Bootstrap (Plan 01): tooling, tsconfig, tsup, biome, changesets.
- [x] .gitignore setup (Plan 09): parent ignores this repo's working tree.
- [x] Carve-out (Plan 02): documented removal of CLI/TUI/entrypoint surface.
- [x] Carve-in core (Plan 03+04): `src/**` seeded from CCB (1944 files),
      `@ant/*` workspace packages imported, runtime shims added.
- [x] Public API shape (Plan 05): 12 subpath barrels + exports map + tsup
      multi-entry build. All non-adapter barrels are intentionally empty.
- [x] Adapters (Plan 06): bidirectional `@anthropic-ai/claude-agent-sdk`
      bridge + node:test suite (7 tests).
- [x] CI matrix (Plan 07): Node 20/22 + Bun on ubuntu, running build+test.
      Lint/typecheck currently `continue-on-error` pending carve-in cleanup.
- [x] Docs (Plan 08): README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT.

## Phase 999.1 — deferred

These are documented in `.planning/phases/999.1-*/` (parent repo) and must
land before 1.0. Order matters: every item below unblocks the next.

### 1. Drain tsc debt

- ~5,100 `tsc --noEmit` errors stem from deleted CLI/TUI modules still
  referenced by surviving code (commands, entrypoints, proactive agents,
  ink/react imports).
- Fix: prune each import site to what the SDK actually needs, or re-home
  the dependency into a lightweight internal shim.

### 2. Populate the public barrels

- `./tools` — export `Tool`, `ToolResult`, `ToolUseContext`, `buildTool`.
- `./providers` — direct Anthropic / Bedrock / Vertex / Foundry providers.
- `./mcp` — MCP server + client wiring.
- `./subagents`, `./plugins`, `./hooks`, `./skills`, `./commands`,
  `./memdir`, `./permissions`, `./compaction` — each gated on its own
  Plan 05-followup carve-in pass.
- Root barrel: surface `query()` + top-level `Tool` + `CCBError` + version
  constant once each leaf barrel stabilises.

### 3. Test coverage

- Port CCB's existing test fixtures that are SDK-relevant (tool contract,
  MCP handshake, permissions engine, compaction).
- Target ≥70% line coverage on populated barrels before 1.0.

### 4. Publish

- `npm publish --tag next` once (2) has at least `./tools` and
  `./providers` populated. Requires `NPM_TOKEN` repo secret.
- Switch the release workflow from manual to changesets-driven once the
  public surface is stable.

## Post-1.0 (out of scope for 999.1)

- OpenTelemetry tracing exporter shipped by default.
- Browser-safe build (Cloudflare Workers, Deno Deploy) without
  `better-sqlite3` and other native deps.
- Direct bindings for OpenAI Agents SDK, Vercel AI SDK, Mastra — these
  live *next to* the CCB core, not in place of it.
