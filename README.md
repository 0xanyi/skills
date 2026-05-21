# claude-skills

Personal collection of Claude skills, shared across machines via Git.

Each subdirectory is a self-contained skill (a `SKILL.md` plus any `reference/` docs and `templates/` files it needs). Drop the whole folder into `~/.claude/skills/` and Claude will discover it automatically.

## Layout

```
.
├── README.md
├── install.sh                    ← symlink every skill into ~/.claude/skills/
├── uninstall.sh                  ← remove the symlinks
├── espees-payment-integration/
│   ├── SKILL.md
│   ├── README.md
│   ├── reference/
│   └── templates/
├── kingschat-oauth-integration/
│   ├── SKILL.md
│   ├── README.md
│   ├── reference/
│   └── templates/
└── ...
```

## Setup on a new machine

```bash
# 1. Clone wherever you keep your code
git clone git@github.com:<you>/claude-skills.git ~/code/claude-skills

# 2. Symlink every skill into ~/.claude/skills/
cd ~/code/claude-skills
./install.sh

# 3. (Optional) verify
ls -la ~/.claude/skills
```

`install.sh` creates symlinks rather than copying, so `git pull` in the repo immediately updates the skills Claude sees. If you'd rather copy than symlink, run `./install.sh --copy`.

## Adding a new skill

1. Create a new directory: `mkdir my-new-skill && cd my-new-skill`.
2. Add a `SKILL.md` with frontmatter at the top:
   ```markdown
   ---
   name: my-new-skill
   description: One-sentence description Claude uses to decide whether to load this skill.
   ---

   # My New Skill
   ...
   ```
3. (Optional) add `reference/` and `templates/` subdirectories for long-form docs and copy-paste source.
4. Add a `README.md` for humans reading the repo on GitHub.
5. Commit, push, run `./install.sh` on every machine that needs it.

## Why symlinks

- Single source of truth in Git
- `git pull` is the only update step
- Per-machine local edits aren't accidentally committed (they show up as dirty in `git status`)
- Removing a skill is `rm` of the symlink — the source file isn't touched

## Skills currently in this repo

| Skill | What it does |
|---|---|
| `espees-payment-integration` | Integrate the ESPEES merchant payment gateway into a Next.js app — initiate, confirm, reconcile. |
| `kingschat-oauth-integration` | Add "Sign in with KingsChat" to a Next.js + NextAuth app via the non-standard post-redirect flow. |
