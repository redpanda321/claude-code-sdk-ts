// Phase 999.1 Plan 05 — root public API (skeleton).
//
// Root barrel for `@redpanda321/claude-code-sdk-ts`. Subsystem-specific
// APIs live at `@redpanda321/claude-code-sdk-ts/<sub>` — see the
// `exports` field in package.json and the per-directory barrels under
// `src/<sub>/index.ts`.
//
// This barrel is intentionally empty at the end of Plan 05: every real
// re-export (query, Tool, providers, tools, hooks, plugins, skills,
// commands, memdir, subagents, permissions, compaction) pulls in CCB
// internals whose transitive imports still cross into the carved-out CLI
// subtree (ink/react/commands/proactive/...). That cleanup is the whole
// of Plan 06. Once Plan 06 lands:
//   export { query } from "./query.js";
//   export { Tool } from "./Tool.js";
//   export type { QueryOptions, QueryResult, Message, ToolResult } from "./types/index.js";
export {};
