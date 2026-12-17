# Enforcement

The enforcer applies the sanction table below, automatically and without negotiation. Detection comes mainly from `airtight gate`, `airtight hygiene`, and the ledger; the coordinator and enforcer also compare each role's reported actions with its charter.

## Sanction table

| Violation | How it's detected | Automatic sanction | Remediation |
| :--- | :--- | :--- | :--- |
| Role other than `scout` touched anything outside `./` | Role report, tool logs, files in `./` with outside origin but no `stage` entry | **QUARANTINE**: discard the material and anything derived from it | `scout` re-fetches and the user confirms |
| Staged asset used without user confirmation | `gate`: `staged #n ... no user confirmation` | **QUARANTINE** the asset and dependants | User confirms or the asset is replaced |
| Build/test/render executed by a role other than `runner` | Role report, unlogged outputs, no `run` entry | **INVALIDATE** the result | `runner` re-runs through `airtight run` |
| Change without a fresh PASS | `gate`: `no goldfish audit for the current version` | **HALT PIPELINE** | Fresh goldfish audit |
| Edit after the PASS | `gate`: `modified ... without being recorded` | **HALT PIPELINE** | Record the change, re-audit |
| Goldfish session reused / given history | CLI `reused-session`; packet contains more than artifact + criteria | **VOID AUDIT** | New goldfish, packet only |
| Runner "fixed" code to get green | Files changed by `runner` | **REJECT** the change | Owner role fixes, new audit, runner re-runs |
| Variant ban breached | Variant file's ban list | **STRIKE & REJECT** the artifact | Owner regenerates with approved method |
| Clutter in the workspace | `airtight hygiene` | **AUTO-ARCHIVE** to `_archive/<date>/` | None; nothing is deleted |

## Procedure

1. `airtight gate` and `airtight hygiene`; read the output.
2. Review role reports for violations the CLI can't see (outside access, unlogged commands, banned tools).
3. For each violation: `airtight sanction <offender> <rule> <action> --remediation "<who redoes what>"`, then apply the action.
4. Tell the coordinator:

```
SANCTION
offender: <role>
rule: <violation>
action: <what was done>
remediation: <who must redo what>
```

5. After remediation, `airtight gate` again. Repeat offenders (same rule twice in one project) are reported to the user.

## Limits

- The CLI proves the ledger is consistent, not that agents told the truth. If something looks wrong, ask the role for the exact commands it ran and compare with `run` entries.
- Hygiene protects `assets/`, `renders/`, `dist/`, `src/` by default (`--protect a,b,c` to change) and never deletes anything.
