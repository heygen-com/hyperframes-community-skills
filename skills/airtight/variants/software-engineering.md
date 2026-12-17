# Variant: Software engineering

For features, bug fixes, refactors, APIs, CLIs and web apps. Initialise with `--variant software-engineering --require-run`.

## Role mapping

| Role | Does |
| :--- | :--- |
| `architect` | `spec.md`: behaviour, interfaces, data shapes, edge cases, non-goals. `criteria.md`: concrete checks ("`POST /x` with empty body returns 400 and `{error}`"), including which tests must exist. |
| `scout` | Fetches library docs, changelogs, API schemas from outside `./` into `assets/docs/`; user confirms. |
| `maker` | Production code and test files. Does not execute anything. |
| `specialist` | Security-sensitive or data-sensitive layer: auth rules, DB migrations, query performance, secrets handling. Skip if the task has none. |
| `runner` | `install`, typecheck, lint, unit and integration tests, build, via `airtight run`. |
| `goldfish` | Each audit packet = changed files + criteria. Checks: spec conformance, edge cases, error handling, duplicated logic, test quality (do tests really assert the criteria?), leaked secrets. For the final audit also gets the test report. |
| `enforcer` | Sanctions maker-run tests, unlogged commands, unconfirmed docs, leftovers (`*.log`, scratch scripts). |
| `wildcard` | Changelog entry, fixtures, README table. |

## Bans (enforcer applies STRIKE & REJECT)

- No hardcoded secrets, tokens, or machine-specific paths.
- "Tests pass" is only valid if a `run` entry succeeded after the last change.
- Tests must not be weakened, skipped, or deleted to get green; goldfish rejects it.
- No new dependency without being named in the spec (and confirmed docs if it came from outside).

## Packet tips

Audit per unit (one module or feature slice). For large diffs, list the files in the packet; the goldfish may open each file directly but nothing else in the repo history.
