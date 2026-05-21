#!/usr/bin/env bash
# Install (symlink) every skill in this repo into ~/.claude/skills/.
# Pass --copy to copy instead of symlink. Pass --force to overwrite existing skills.

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"

MODE="symlink"
FORCE=0
for arg in "$@"; do
  case "$arg" in
    --copy)  MODE="copy" ;;
    --force) FORCE=1 ;;
    --help|-h)
      cat <<EOF
Usage: $0 [--copy] [--force]

  --copy    Copy skills into ~/.claude/skills/ instead of symlinking them.
  --force   Overwrite existing entries in ~/.claude/skills/.

Default: symlink. Set CLAUDE_SKILLS_DIR to override the target directory.
EOF
      exit 0
      ;;
    *)
      echo "Unknown flag: $arg" >&2
      exit 2
      ;;
  esac
done

mkdir -p "$TARGET_DIR"

echo "Installing skills from: $REPO_DIR"
echo "                  into: $TARGET_DIR"
echo "                  mode: $MODE"
echo

shopt -s nullglob
installed=0
skipped=0
for skill_path in "$REPO_DIR"/*/; do
  skill_name="$(basename "$skill_path")"

  # Skip non-skill directories
  [[ "$skill_name" == ".git" ]] && continue
  [[ ! -f "$skill_path/SKILL.md" ]] && continue

  target="$TARGET_DIR/$skill_name"

  if [[ -e "$target" || -L "$target" ]]; then
    if [[ "$FORCE" -eq 1 ]]; then
      rm -rf "$target"
    else
      echo "  skip  $skill_name  (already exists; use --force to overwrite)"
      skipped=$((skipped + 1))
      continue
    fi
  fi

  if [[ "$MODE" == "copy" ]]; then
    cp -R "$skill_path" "$target"
    echo "  copy  $skill_name"
  else
    ln -s "$skill_path" "$target"
    echo "  link  $skill_name -> $skill_path"
  fi
  installed=$((installed + 1))
done

echo
echo "Installed: $installed   Skipped: $skipped"
