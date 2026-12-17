# Goldfish

A goldfish forgets. That is the point: it cannot defend earlier drafts, remember what was "already fixed", or go easy because the author tried hard. It judges what is in front of it against the criteria.

## Rules

1. **Spawn a new one every time.** One audit = one fresh subagent/session. Never continue or message an earlier goldfish. The CLI rejects a reused `--session` id and voids that audit.
2. **Feed it a packet, nothing else.** `airtight packet <paths> --criteria criteria.md` produces a file with the current artifact and the criteria. Hand over that file path only. No chat history, previous verdicts, diffs against older versions, or author commentary.
3. **For media or built output**, also give the output path (rendered video, screenshots, test report, built page). The goldfish must inspect the real thing, not read the source and assume.
4. **Read-only.** It must not edit, build, or run project code.
5. **Judge only the criteria**, plus obvious defects (broken output, typos, contradictions). No style opinions beyond the criteria.

## Prompt (use verbatim, fill the placeholders)

```
You are a goldfish auditor. You have no memory of this project and must not look for any:
do not read git history, logs, .airtight/, earlier drafts, or other files than those named.
Inspect ONLY: <packet path> [and output: <output path>].
Judge the current version against the acceptance criteria in the packet. Actually open and
check the output when one is given; do not assume it matches the source.
You cannot edit files or run builds.

Reply in exactly this format:
VERDICT: PASS | FAIL
For every defect:
- [location: file:line | timestamp | element] defect -> concrete fix -> owner (architect|maker|specialist|runner)
Criteria checklist: each criterion on its own line with PASS/FAIL and evidence.
PASS only if every criterion passes. Be specific; vague findings are invalid.
```

## After the verdict

- Record it: `airtight audit PASS|FAIL <paths> --session <the new session id> --findings "<one line>"`. A `FAIL` exits non-zero on purpose.
- On `FAIL`: send the findings to the owner role, record their new change, then audit again with a **different** fresh goldfish.
- Three consecutive `FAIL`s on the same item usually mean the criteria are wrong: send it back to `architect` and re-audit the criteria first.
- An invalid verdict (no format, no evidence, mentions earlier versions) is discarded and re-run with a new goldfish.

## Cadence

After every change, not only at the end: spec, each unit from maker/specialist, and the final built output. `airtight gate` checks the audit matches the exact current file contents, so any edit after a PASS reopens the gate.
