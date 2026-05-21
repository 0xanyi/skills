# kingschat-oauth-integration

Self-contained Claude skill for adding "Sign in with KingsChat" to a Next.js + NextAuth app.

- **`SKILL.md`** — Claude reads this. Quick-start, env vars, gotchas, checklist.
- **`reference/`** — long-form docs (upstream guide, deep dive, troubleshooting log). Bundled so the skill works offline.
- **`templates/`** — ready-to-copy source files. Mirror the target Next.js project structure.

## Use from any machine

If you've cloned the skills repo (see the parent `README.md`), this folder is already linked into `~/.claude/skills/` and Claude will discover it automatically. Just open a new project and ask Claude to "set up KingsChat sign-in using the kingschat-oauth-integration skill".

## Manual copy (without Claude)

```bash
cp -r templates/api/auth/kingschat-signin                <project>/src/app/api/auth/
cp -r templates/api/auth/kingschat-session-bridge        <project>/src/app/api/auth/
cp -r templates/api/auth/link-kingschat                  <project>/src/app/api/auth/
cp -r templates/api/test/kingschat-debug                 <project>/src/app/api/test/
cp    templates/components/auth/KingsChatButton.tsx      <project>/src/components/auth/
cp    templates/types/kingschat.d.ts                     <project>/src/types/
cat   templates/.env.example                             >> <project>/.env
# then:
#  - paste templates/prisma-fragment.prisma into prisma/schema.prisma and migrate
#  - paste kingsChatTempAuthBranch from templates/lib/auth-credentials-branch.ts
#    into your CredentialsProvider.authorize() in src/lib/auth.ts
```
