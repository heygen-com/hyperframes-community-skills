# CLI reference

Run from the project root. Node 18+, no dependencies. `airtight` = `node <skill-dir>/scripts/airtight.mjs`.
State lives in `.airtight/` (git-ignored automatically).

| Command | Who | Purpose |
| :--- | :--- | :--- |
| `init [--variant v] [--require-run]` | coordinator | Create ledger and config. |
| `change <role> <paths...> [--note t]` | architect, maker, specialist, wildcard | Record a unit of work with a content hash. Opens a required audit. |
| `packet <paths...> --criteria f.md` | coordinator | Build the history-free packet for a goldfish. |
| `audit PASS\|FAIL <paths...> --session id [--findings t]` | coordinator (for goldfish) | Record a verdict. Reused session id: sanction + void. `FAIL` exits 2. |
| `run [--label n] -- <cmd...>` | runner | Execute and log a command with its exit code. |
| `stage <file> --source origin` | scout | Register an externally sourced file; unusable until confirmed. |
| `confirm <stage-id> [--by who]` | coordinator, after the user agrees | Release a staged asset. |
| `sanction <role> <rule> <action...> [--remediation t]` | enforcer | Log a sanction. |
| `gate [--require-run]` | enforcer, coordinator | Exit 0 only if every change has a PASS for its exact current content, nothing was edited unlogged, staged assets are confirmed, and (with `--require-run`) a successful run followed the last change. |
| `hygiene [--fix] [--protect a,b]` | enforcer | Find temp clutter (`*.log`, `*.tmp`, `*.bak`, `.tmp*`, `tmp/`, `.cache/`); `--fix` moves it to `_archive/<date>/`. |
| `status` | anyone | Counts and recent sanctions. |

Notes:
- A path set is tracked as one unit (`change maker a.txt b.txt` is audited as that set). Use the same set in `audit`.
- Directories are hashed recursively, skipping `.git`, `.airtight`, `node_modules`, `_archive`.
- Paths outside the project root are rejected.
