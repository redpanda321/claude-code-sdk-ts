// Phase 999.1 Plan 06 — adapter round-trip tests.
//
// Uses node:test so we don't need vitest installed. Plan 07 may add a
// vitest layer but this test is runtime-independent by design.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import {
  toAgentSDKTool,
  fromAgentSDKTool,
  type AgentSDKToolDefinition,
} from "../../src/adapters/claude-agent-sdk.js";

const echoShape = { message: z.string() } as const;

// Minimal CCB-shaped tool object. We intentionally build it structurally
// instead of importing the full CCB Tool type because Plan 05/06 still
// carry the carve-out cleanup debt that keeps the full type from
// type-checking. The adapter treats its input structurally.
// biome-ignore lint/suspicious/noExplicitAny: structural match for adapter contract
function makeCCBTool(): any {
  return {
    name: "echo",
    description: async () => "Returns the message verbatim",
    inputSchema: echoShape,
    isEnabled: () => true,
    isReadOnly: () => true,
    isConcurrencySafe: () => true,
    call: async (args: { message: string }) => ({ text: args.message }),
  };
}

describe("toAgentSDKTool", () => {
  it("copies name and inputSchema", () => {
    const ccb = makeCCBTool();
    const agent = toAgentSDKTool(ccb, { descriptionFallback: "echoes input" });
    assert.equal(agent.name, "echo");
    assert.equal(agent.inputSchema, echoShape);
    assert.equal(agent.description, "echoes input");
    assert.equal(typeof agent.handler, "function");
  });

  it("handler wraps call() result in MCP content", async () => {
    const ccb = makeCCBTool();
    const agent = toAgentSDKTool(ccb);
    const r = await agent.handler({ message: "hi" }, {});
    assert.ok(Array.isArray(r.content));
    assert.equal(r.content[0]?.type, "text");
    assert.equal(r.content[0]?.text, "hi");
  });

  it("handler surfaces thrown errors as text content", async () => {
    const ccb = {
      ...makeCCBTool(),
      call: async () => {
        throw new Error("kaboom");
      },
    };
    const agent = toAgentSDKTool(ccb);
    const r = await agent.handler({ message: "x" }, {});
    assert.match(r.content[0]?.text ?? "", /kaboom/);
  });
});

describe("fromAgentSDKTool", () => {
  const agent: AgentSDKToolDefinition<typeof echoShape> = {
    name: "echo",
    description: "Returns the message verbatim",
    inputSchema: echoShape,
    handler: async (args) => ({
      content: [{ type: "text", text: String((args as { message: string }).message) }],
    }),
  };

  it("produces a CCB-shaped tool with safe defaults", () => {
    const ccb = fromAgentSDKTool(agent);
    assert.equal(ccb.name, "echo");
    assert.equal(ccb.inputSchema, echoShape);
    assert.equal(ccb.isEnabled(), true);
    assert.equal(ccb.isReadOnly(), false);
    assert.equal(ccb.isConcurrencySafe(), false);
  });

  it("async description() returns the original string", async () => {
    const ccb = fromAgentSDKTool(agent);
    assert.equal(await ccb.description(), "Returns the message verbatim");
  });

  it("call() concatenates text content", async () => {
    const ccb = fromAgentSDKTool(agent);
    const r = await ccb.call({ message: "yo" });
    assert.equal(r.text, "yo");
  });
});

describe("round-trip", () => {
  it("CCB → agent → CCB preserves name and delivers same payload", async () => {
    const ccb = makeCCBTool();
    const agent = toAgentSDKTool(ccb);
    const backToCCB = fromAgentSDKTool(
      agent as unknown as AgentSDKToolDefinition<typeof echoShape>,
    );
    assert.equal(backToCCB.name, "echo");
    const r = await backToCCB.call({ message: "ping" });
    assert.equal(r.text, "ping");
  });
});
