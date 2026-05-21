# espees-payment-integration

Self-contained Claude skill for integrating the ESPEES merchant payment gateway.

- **`SKILL.md`** — Claude reads this. Quick-start, env vars, gotchas, checklist.
- **`reference/`** — long-form docs (raw API spec, deep dive). Bundled so the skill works offline.
- **`templates/`** — ready-to-copy source files. Mirror the target Next.js project structure.

## Use from any machine

If you've cloned the skills repo (see the parent `README.md`), this folder is already linked into `~/.claude/skills/` and Claude will discover it automatically. Just open a new project and ask Claude to "set up ESPEES payments using the espees-payment-integration skill".

## Manual copy (without Claude)

```bash
cp -r templates/lib/espees-api.ts                            <project>/src/lib/
cp -r templates/api/payments/espees                          <project>/src/app/api/payments/
cp -r templates/components/payments                          <project>/src/components/
cp -r templates/app/payments/espees                          <project>/src/app/payments/
cat   templates/.env.example                                 >> <project>/.env
# then paste templates/prisma-fragment.prisma into prisma/schema.prisma and migrate
```
