# Variant template

Copy to `variants/<domain>.md` and fill it in. Examples of domains: technical writing, data analysis, game dev, marketing campaigns, 3D, research reports, infrastructure changes.

Answer these five questions and the variant is done.

1. **What is the artifact?** (document, dataset, scene, config, build)
2. **Who is the `specialist`?** The one secondary craft that is not the main artifact (or "none").
3. **What does the `runner` execute?** The exact commands that prove the artifact works (validators, builds, linters, renders). If none exist, say so and initialise without `--require-run`.
4. **What must the goldfish look at, and how?** The real output, and the checks that matter in this domain.
5. **What is banned?** Shortcuts that look like success but aren't.

```markdown
# Variant: <name>

When to use / init command: `airtight init --variant <name> [--require-run]`

## Role mapping
| Role | Does |
| :--- | :--- |
| architect | ... |
| scout | ... |
| maker | ... |
| specialist | ... |
| runner | ... |
| goldfish | ... (what is in the packet, what output to open) |
| enforcer | ... |
| wildcard | ... |

## Bans (STRIKE & REJECT)
- ...

## Gates specific to this domain
- ...
```

Good variants are short. Don't restate the core rules; only add what is domain-specific.
