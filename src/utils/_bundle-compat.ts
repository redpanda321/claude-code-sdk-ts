// Phase 999.1 Plan 04 — Shim for CCB's `bun:bundle` virtual module.
// CCB's Bun.build() injects a virtual `bun:bundle` module whose `feature(name)`
// function reports whether a build-time FEATURE_<NAME> flag was set.
//
// In the SDK we evaluate feature flags at runtime using process.env so the
// published package works in any environment (Node, Bun, edge) without a
// custom build plugin. Build-time constant folding is still possible by
// configuring tsup's `define` option.
//
// Every `import { feature } from 'bun:bundle'` call site in CCB core is
// rewritten to `import { feature } from '<rel>/utils/_bundle-compat.js'`.

export function feature(name: string): boolean {
  const v = process.env[`FEATURE_${name}`];
  return v === "1" || v === "true" || v === "on";
}
