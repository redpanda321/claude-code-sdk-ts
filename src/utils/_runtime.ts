// Phase 999.1 Plan 04 — Bun/Node runtime abstraction.
// All Bun-specific APIs used by CCB core must be routed through this module.
// Under Bun: uses Bun.file / Bun.write / Bun.spawn.
// Under Node: uses node:fs/promises / execa.

type SpawnResult = {
  exitCode: number;
  stdout: string;
  stderr: string;
};

type SpawnOptions = {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  stdin?: string;
};

// biome-ignore lint/suspicious/noExplicitAny: Bun global typing
const _Bun = (globalThis as any).Bun;

export const isBun = (): boolean => typeof _Bun !== "undefined";

export async function readFileText(path: string): Promise<string> {
  if (isBun()) {
    return await _Bun.file(path).text();
  }
  const { readFile } = await import("node:fs/promises");
  return readFile(path, "utf8");
}

export async function readFileBytes(path: string): Promise<Uint8Array> {
  if (isBun()) {
    return new Uint8Array(await _Bun.file(path).arrayBuffer());
  }
  const { readFile } = await import("node:fs/promises");
  return readFile(path);
}

export async function writeFileText(path: string, content: string): Promise<void> {
  if (isBun()) {
    await _Bun.write(path, content);
    return;
  }
  const { writeFile } = await import("node:fs/promises");
  await writeFile(path, content, "utf8");
}

export async function writeFileBytes(path: string, content: Uint8Array): Promise<void> {
  if (isBun()) {
    await _Bun.write(path, content);
    return;
  }
  const { writeFile } = await import("node:fs/promises");
  await writeFile(path, content);
}

export async function fileExists(path: string): Promise<boolean> {
  if (isBun()) {
    return await _Bun.file(path).exists();
  }
  const { access } = await import("node:fs/promises");
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function spawn(
  cmd: string,
  args: string[],
  opts: SpawnOptions = {},
): Promise<SpawnResult> {
  if (isBun()) {
    const proc = _Bun.spawn([cmd, ...args], {
      cwd: opts.cwd,
      env: opts.env,
      stdin: opts.stdin ? new TextEncoder().encoder.encode(opts.stdin) : undefined,
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stdout, stderr] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);
    const exitCode = await proc.exited;
    return { exitCode, stdout, stderr };
  }
  // Node: use execa lazily so Bun consumers don't pay for it
  const { execa } = await import("execa");
  const r = await execa(cmd, args, {
    cwd: opts.cwd,
    env: opts.env,
    input: opts.stdin,
    reject: false,
  });
  return {
    exitCode: r.exitCode ?? -1,
    stdout: typeof r.stdout === "string" ? r.stdout : r.stdout?.toString() ?? "",
    stderr: typeof r.stderr === "string" ? r.stderr : r.stderr?.toString() ?? "",
  };
}

/**
 * CommonJS interop. Under Node we use createRequire(import.meta.url);
 * under Bun we fall back to the same API (Bun supports it).
 */
export function createRequireFromHere(metaUrl: string): NodeRequire {
  // biome-ignore lint/suspicious/noExplicitAny: cross-runtime
  const mod = (globalThis as any).require ?? null;
  if (mod && typeof mod === "function") return mod as NodeRequire;
  // Lazy synchronous import path — works under both runtimes
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createRequire } = require("node:module") as typeof import("node:module");
  return createRequire(metaUrl);
}
