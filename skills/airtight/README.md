# Airtight

**A multi-agent workflow where nobody grades their own work.**

Agent teams usually fail in three ways: the author reviews their own draft and passes it, the builder quietly runs half-checked code, and someone "just grabs" an unverified file from somewhere else. Airtight prevents these by design:

- **8 roles with hard boundaries.** Only `runner` builds. Only `scout` leaves the project folder.
- **Goldfish audits after every change.** A brand-new, zero-history reviewer sees only the current artifact and the acceptance criteria.
- **Automatic sanctions.** Violations are voided, quarantined or halted, not just flagged.
- **A ledger CLI that makes it checkable.** `gate` only opens if every change has a PASS for its exact content, nothing was edited unlogged, and external assets were confirmed by the user.
- **Variants.** Software engineering and HyperFrames video included; a template makes it work for any domain.

## Install

```bash
npx skills add Nibecar-Cofeben/airtight
```

Or copy the folder to `.agents/skills/airtight/` (project) or `~/.agents/skills/airtight/` (global). Needs Node 18+ for the CLI. Works with any agent that supports skills and can spawn subagents or fresh sessions.

## Use

Ask your agent, for example:

> Use airtight with the software-engineering variant to add rate limiting to the API.
>
> Use airtight with the hyperframes-video variant to make a 20 s vertical promo.

The agent initialises the ledger, dispatches the roles, and only reports done when `airtight gate` exits 0.

## The loop

```text
architect ──► goldfish ──► (scout ► user confirms) ──► maker / specialist ──► goldfish (after EVERY change)
                                                                     │
                                                       runner (only role that builds) ──► final goldfish
                                                                     │
                                                          gate ► enforcer (sanctions, hygiene) ► done
```

## The roles

| Role | Owns | Forbidden |
| :--- | :--- | :--- |
| `architect` | Spec and acceptance criteria | Implementing, running commands |
| `scout` | Only access outside `./`, user-confirmed | Editing deliverables |
| `maker` | Primary implementation | Builds, tests, renders |
| `specialist` | Domain secondary layer | Builds |
| `runner` | Only installs, builds, tests, renders | Fixing others' work |
| `goldfish` | Fresh PASS/FAIL verdicts | Editing, remembering |
| `enforcer` | Sanctions and hygiene | Producing deliverables |
| `wildcard` | Small chores | Any exclusive job |

## CLI at a glance

```bash
airtight init --variant software-engineering --require-run
airtight change maker src/                 # record a unit of work
airtight packet src/ --criteria criteria.md  # history-free packet for the goldfish
airtight audit PASS src/ --session gf-7    # session ids can't be reused
airtight run --label tests -- npm test     # runner's logged execution
airtight gate                              # exit 0 = releasable
airtight hygiene --fix                     # archive clutter, delete nothing
```

(`airtight` = `node scripts/airtight.mjs`.) Full reference in [references/cli.md](./references/cli.md).

## Layout

```text
airtight/
├── SKILL.md                  entry point (the loop and dispatch rules)
├── scripts/airtight.mjs      ledger + gate CLI, zero dependencies
├── references/
│   ├── roles.md              charters, prompts, boundary matrix
│   ├── goldfish.md           the zero-history audit protocol and prompt
│   ├── enforcement.md        sanction table and procedure
│   └── cli.md                command reference
└── variants/
    ├── software-engineering.md
    ├── hyperframes-video.md
    └── custom-template.md
```

## What it can't do

The ledger proves consistency, not honesty: an agent could run something outside the wrapper. The enforcer cross-checks role reports against `run` entries and flags gaps. It's a guardrail, not a sandbox.

## Add your own variant

Copy [variants/custom-template.md](./variants/custom-template.md), answer five questions, and ship it.

## License

MIT
