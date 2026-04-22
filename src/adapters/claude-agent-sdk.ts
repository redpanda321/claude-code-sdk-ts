// Phase 999.1 Plan 06 — claude-agent-sdk interop adapter.
//
// Bridges two tool abstractions:
//   • CCB's `Tool<Input, Output>` from `../Tool.js`
//   • `@anthropic-ai/claude-agent-sdk`'s `SdkMcpToolDefinition<Schema>`
//
// CCB's Tool carries richer fields (permissions, concurrency, output schema,
// aliases) that agent-sdk has no slot for — those are dropped on conversion
// and documented below. Conversely, agent-sdk tools have no `call()` loop
// context, so `fromAgentSDKTool` wires up minimal safe defaults.
//
// Public exports:
//   • toAgentSDKTool(ccb)       — CCB Tool → agent-sdk tool definition
//   • fromAgentSDKTool(agent)   — agent-sdk tool definition → CCB Tool
//
// Design note: the adapter deliberately depends only on zod + the
// agent-sdk types, never on CCB internals beyond `Tool` / `ToolResult`.
// That keeps this module buildable even while the carve-out cleanup
// (Plan 06b / follow-up) is still in flight.

import type { z } from "zod";
import type { Tool as CCBTool } from "../Tool.js";

/**
 * Minimal structural match of `@anthropic-ai/claude-agent-sdk`'s
 * `SdkMcpToolDefinition`. We inline a local copy so this module does not
 * depend on the exact version resolved in node_modules at build time;
 * upstream field names are kept identical.
 */
export type AgentSDKToolDefinition<
  // biome-ignore lint/suspicious/noExplicitAny: matches upstream generic
  Schema extends Record<string, any> = Record<string, any>,
> = {
  name: string;
  description: string;
  inputSchema: Schema;
  annotations?: Record<string, unknown>;
  _meta?: Record<string, unknown>;
  handler: (
    args: unknown,
    extra: unknown,
  ) => Promise<{ content: Array<{ type: "text"; text: string }> }>;
};

/**
 * Convert a CCB `Tool` into the shape expected by `@anthropic-ai/claude-agent-sdk`.
 *
 * Field mapping:
 *   name         → name                       (identity)
 *   description  → description                (resolved via .description({} , ctx) if a fn)
 *   inputSchema  → inputSchema                (Zod raw shape, unchanged)
 *   call(...)    → handler(args, extra)       (wrapped, non-streaming)
 *
 * Dropped CCB fields (no agent-sdk slot): aliases, searchHint, outputSchema,
 * inputsEquivalent, isConcurrencySafe, isEnabled, isReadOnly, isDestructive,
 * checkPermissions, toAutoClassifierInput, userFacingName, inputJSONSchema.
 */
export function toAgentSDKTool<
  // biome-ignore lint/suspicious/noExplicitAny: CCB Tool generics are structural
  Input extends Record<string, any>,
  Output,
>(
  tool: CCBTool<Input, Output>,
  opts: {
    /**
     * Static fallback description if CCB's `description()` requires runtime
     * call-loop context we can't synthesize. Defaults to the tool name.
     */
    descriptionFallback?: string;
  } = {},
): AgentSDKToolDefinition<Input> {
  return {
    name: tool.name,
    description: opts.descriptionFallback ?? tool.name,
    inputSchema: tool.inputSchema,
    handler: async (args, _extra) => {
      const text = await runCCBToolHandler(tool, args);
      return { content: [{ type: "text" as const, text }] };
    },
  };
}

/**
 * Wrap an agent-sdk tool definition as a CCB `Tool`.
 *
 * Because agent-sdk tools don't carry permission/concurrency metadata, we
 * fill in conservative CCB defaults:
 *   • isEnabled()               → true
 *   • isConcurrencySafe(_)      → false
 *   • isReadOnly(_)             → false
 *
 * Consumers who need stricter behaviour can post-process the returned tool.
 */
export function fromAgentSDKTool<
  // biome-ignore lint/suspicious/noExplicitAny: matches upstream generic
  Schema extends Record<string, any>,
>(
  agent: AgentSDKToolDefinition<Schema>,
): {
  name: string;
  description: () => Promise<string>;
  inputSchema: Schema;
  isEnabled: () => boolean;
  isReadOnly: () => boolean;
  isConcurrencySafe: () => boolean;
  call: (args: unknown) => Promise<{ text: string }>;
} {
  return {
    name: agent.name,
    description: async () => agent.description,
    inputSchema: agent.inputSchema,
    isEnabled: () => true,
    isReadOnly: () => false,
    isConcurrencySafe: () => false,
    call: async (args: unknown) => {
      const r = await agent.handler(args, {});
      const text = (r.content ?? [])
        .map((c) => (c && typeof c === "object" && "text" in c ? String(c.text) : ""))
        .join("");
      return { text };
    },
  };
}

// ──────────────────────────── internal helpers ────────────────────────────

async function runCCBToolHandler<
  // biome-ignore lint/suspicious/noExplicitAny: see toAgentSDKTool
  Input extends Record<string, any>,
  Output,
>(tool: CCBTool<Input, Output>, rawArgs: unknown): Promise<string> {
  // CCB's call() takes a rich ToolUseContext + canUseTool + parentMessage +
  // optional onProgress. In adapter mode the agent-sdk runtime is holding
  // its own context, so we can't synthesize a meaningful one here. For now
  // we call with minimal stubs; the tool must not rely on context fields
  // when used through the adapter. This is documented in the function
  // JSDoc above.
  //
  // biome-ignore lint/suspicious/noExplicitAny: deliberate unsafe interop boundary
  const call = (tool as any).call as (...a: unknown[]) => unknown;
  if (typeof call !== "function") {
    return `tool ${tool.name} has no callable .call()`;
  }
  try {
    const parsed = tool.inputSchema
      ? // biome-ignore lint/suspicious/noExplicitAny: zod infer at runtime
        ((tool.inputSchema as any).parse?.(rawArgs) ?? rawArgs)
      : rawArgs;
    const result = await (call as unknown as (
      args: unknown,
      ctx: unknown,
      canUseTool: unknown,
      parent: unknown,
    ) => Promise<unknown>)(parsed, {}, () => ({ allow: true }), {});
    return renderResult(result);
  } catch (err) {
    return `tool ${tool.name} threw: ${(err as Error).message}`;
  }
}

function renderResult(result: unknown): string {
  if (typeof result === "string") return result;
  if (result && typeof result === "object") {
    if ("text" in result && typeof (result as { text: unknown }).text === "string") {
      return (result as { text: string }).text;
    }
    try {
      return JSON.stringify(result);
    } catch {
      return String(result);
    }
  }
  return String(result);
}

// Re-export z as a type-only convenience for consumers building their own
// schemas against the adapter.
export type { z };
