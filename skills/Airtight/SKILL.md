---
name: airtight
description: >-
  Run complex work through 8 strictly separated roles with a zero-history Goldfish
  auditor after every change, automatic sanctions for rule breaches, and a ledger
  CLI that gates handoffs. Ships variants for software engineering and HyperFrames
  video, plus a template for any other domain. Use when the user asks for
  multi-agent, role-separated, audited, "airtight" or "goldfish" workflows, or wants
  bias-free review and strict build/network boundaries.
---

# Airtight

A separation-of-powers workflow. Nobody grades their own work, nobody builds what they wrote, and nobody leaves the project folder except the one role built for it. The rules are enforced by a small ledger CLI, not by good intentions.

You are the **coordinator**. You dispatch roles as subagents (or fresh isolated sessions if subagents are unavailable) and you never do a role's exclusive job yourself.

## Roles (details: [references/roles.md](./references/roles.md))

| Role | Owns | Forbidden |
| :--- | :--- | :--- |
| `architect` | Spec, plan, acceptance criteria | Writing implementation, running commands, leaving `./` |
| `scout` | **Only** access outside `./`; stages assets, needs user confirmation | Editing deliverables |
| `maker` | Primary implementation | Running builds/tests/renders, leaving `./` |
| `specialist` | Domain-specific secondary layer (set by variant) | Running builds, leaving `./` |
| `runner` | **Only** installs, builds, tests, lint, render, export | Changing specs or code to make a check pass |
| `goldfish` | Fresh zero-history verdict `PASS`/`FAIL` | Editing anything, reading history |
| `enforcer` | Sanctions and workspace hygiene | Producing deliverables |
| `wildcard` | Small chores inside `./` that fit no other role | Any exclusive job above |

## Setup (once per project)

1. Pick a variant: [software-engineering](./variants/software-engineering.md), [hyperframes-video](./variants/hyperframes-video.md), or copy [custom-template](./variants/custom-template.md). Read it fully; it adds bans and sets who the `specialist` is.
2. Initialise the ledger from the project root:
   `node <skill-dir>/scripts/airtight.mjs init --variant <name> [--require-run]`
   Use `--require-run` whenever the variant has a build/test/render step.

CLI reference: [references/cli.md](./references/cli.md). Alias below: `airtight` = `node <skill-dir>/scripts/airtight.mjs`.

## The loop

Repeat per deliverable. Every step ends with the **gate** before the next begins.

1. **Spec.** Dispatch `architect` with the user request. Output: a spec file plus `criteria.md` (testable acceptance criteria). `airtight change architect spec.md criteria.md`.
2. **Audit the spec.** `airtight packet spec.md --criteria criteria.md`, then dispatch a **new** `goldfish` with only that packet. Record: `airtight audit PASS|FAIL spec.md criteria.md --session <new-id>`. On `FAIL`, return findings to `architect`, record the new change, and audit with a **different** fresh goldfish.
3. **External needs.** If any role lacks data, docs, or assets, it asks `scout`. `scout` copies them into `./assets/`, runs `airtight stage <file> --source <origin>`, and shows the user a list (source, file, why). Nothing is usable until the user confirms and you run `airtight confirm <id>`.
4. **Build.** Dispatch `maker` (and `specialist` where the variant defines one) with the audited spec and confirmed assets only. After **each** unit of work: `airtight change <role> <paths>`, then goldfish packet and audit as in step 2. Do not batch several units behind one audit.
5. **Verify.** Dispatch `runner`. It executes everything through `airtight run --label <name> -- <command>` so the ledger records it. A failing check goes back to the owning role as a new change; the runner never patches code.
6. **Final audit.** A fresh goldfish inspects the real output (built artifact, test report, rendered media) against `criteria.md`.
7. **Gate and sanctions.** Run `airtight gate`. Exit `0` means the work is releasable. Non-zero means do not proceed; dispatch `enforcer` (see [references/enforcement.md](./references/enforcement.md)), fix per the printed remediation, and re-gate.
8. **Close out.** `enforcer` runs `airtight hygiene --fix`, then you report to the user: what was built, goldfish verdicts, sanctions issued.

## Dispatch rules

- Brief every role with its charter from [references/roles.md](./references/roles.md) plus only the files it needs. Keep prompts short and concrete: inputs, expected output path, done-criteria.
- **Goldfish is always new.** Never message an old goldfish, never include chat history, previous reviews, or "last time we...". Details and prompt: [references/goldfish.md](./references/goldfish.md).
- Roles hand work over by file path, not by retelling it. The ledger is the source of truth for what happened.
- If the user explicitly waives a rule, record it: `airtight sanction coordinator waiver "<what was waived>"`. Never waive silently.

## When not to use

One-line edits, quick questions, or throwaway scripts. Airtight costs extra agent turns on purpose; use it where wrong output is expensive.
