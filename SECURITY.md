# Security Policy

## Supported versions

`claude-code-sdk-ts` is pre-alpha. Only the latest `main` receives
security fixes during Phase 999.1. Once `@next` is published, the latest
`@next` tag becomes the supported line; once we cut 1.0, the latest
minor will receive fixes.

| Version | Supported |
| ------- | --------- |
| `main`  | ✅        |
| < 0.x   | ❌        |

## Reporting a vulnerability

**Do not open a public GitHub issue for security problems.**

Report privately through GitHub's
[private vulnerability reporting](https://github.com/redpanda321/claude-code-sdk-ts/security/advisories/new).

Please include:

1. A description of the issue and its impact.
2. Minimal reproduction steps or a proof of concept.
3. The affected commit SHA or package version.
4. Your proposed disclosure timeline.

We aim to acknowledge within 5 business days and ship a fix within 30
days of confirmation, coordinating disclosure with the reporter.

## Scope

In scope:

- Code published from this repository under `@redpanda321/claude-code-sdk-ts`.
- The `./adapters` entry and its inputs/outputs.

Out of scope:

- Vulnerabilities in upstream dependencies (report those upstream first).
- Issues in the CCB material that also reproduce in upstream CCB —
  please report those to the CCB maintainers as well.
