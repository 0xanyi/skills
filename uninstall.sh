#!/usr/bin/env bash
# Remove the symlinks (or copies) this repo installed into ~/.claude/skills/.
# Only touches entries whose basename matches a skill folder in this repo.

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"

echo "Uninstalling skills from: $TARGET_DIR"
echo

shopt -s nullglob
removed=0
for skill_path in "$REPO_DIR"/*/; do
  skill_name="$(basename "$skill_path")"
  [[ "$skill_name" == ".git" ]] && continue
  [[ ! -f "$skill_path/SKILL.md" ]] && continue

  target="$TARGET_DIR/$skill_name"
  if [[ -L "$target" ]]; then
    rm "$target"
    echo "  unlink  $skill_name"
    removed=$((removed + 1))
  elif [[ -d "$target" ]]; then
    # Only remove a copied directory if its contents match this repo (best-effort).
    if diff -rq "$skill_path" "$target" >/dev/null 2>&1; then
      rm -rf "$target"
      echo "  remove  $skill_name (copy)"
      removed=$((removed + 1))
    else
      echo "  skip    $skill_name (local edits detected — remove manually)"
    fi
  fi
done

echo
echo "Removed: $removed"
