#!/bin/bash
# Monthly draft of "Therese's Field Notes", in Loops.
#
# macOS runs this every Thursday morning (see the .plist beside it). It does
# nothing unless the coming Tuesday, five days out, is the first Tuesday of
# the month. On that Thursday:
#   1. loops.mjs reads Loops: the next issue number, the posts earlier issues
#      already featured, and the latest issue as the model to follow.
#   2. Claude Code writes the issue. It can only read the blog feed; it has
#      no access to Loops at all.
#   3. loops.mjs checks the draft and saves it as an UNSENT draft campaign
#      addressed to the Field Notes list, then sends James a test copy.
# A Mac notification gives the result. James reviews the test in his inbox
# and clicks Send in Loops. Nothing here can send or schedule a campaign.
#
# Usage:
#   draft.sh                       normal weekly run (checks the date first)
#   draft.sh --dry-run 2027-01-05  writes the draft to the log only, saves nothing
#   draft.sh --force 2027-01-05    saves a real Loops draft for that date now
#
# Two Keychain items, created once by James:
#   - The Claude token: run `claude setup-token` in Terminal, copy the token
#     it prints, then run scripts/field-notes/save-token.sh. That script
#     takes the token from the clipboard, strips stray spaces and line breaks
#     (a leading space broke the first token on 2026-12-02), replaces any
#     token saved before, and never shows it. Typing the token into
#     `security add-generic-password` by hand failed repeatedly with
#     "already exists", because that command can't replace an item.
#   - The Loops API key (Loops → Settings → API):
#       security add-generic-password -a "$USER" -s loops-api-key -w
# Nothing is written to a file.
# Output goes to ~/Library/Logs/field-notes.log.

set -euo pipefail

# A scheduled job on a Mac only searches /usr/bin, /bin, /usr/sbin and /sbin
# for programs, not the folders a Terminal adds. Node lives in /usr/local/bin
# on this Mac (that is what made the 2026-11-26 run fail).
export PATH="/usr/local/bin:/opt/homebrew/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

CLAUDE=/Users/jameschang/.local/bin/claude
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"

mode=create
issue_date=""
case "${1:-}" in
  --dry-run) mode=dry-run; issue_date="${2:?give the issue date, YYYY-MM-DD}" ;;
  --force)   issue_date="${2:?give the issue date, YYYY-MM-DD}" ;;
  "")
    issue_date="$(date -v+5d +%F)"
    weekday="$(date -v+5d +%u)"   # 2 = Tuesday
    day="$(date -v+5d +%d)"
    if [ "$weekday" != 2 ] || [ "$((10#$day))" -gt 7 ]; then
      echo "$(date '+%F %T') $issue_date is not a first Tuesday; nothing to do."
      exit 0
    fi
    ;;
  *) echo "Unknown option: $1" >&2; exit 64 ;;
esac

notify() {
  # The text is passed as an argument, not pasted into the script, so quotes
  # in a subject line can't break it.
  /usr/bin/osascript - "$1" <<'APPLESCRIPT' || true
on run argv
  display notification (item 1 of argv) with title "Therese's Field Notes" sound name "Glass"
end run
APPLESCRIPT
  echo "$(date '+%F %T') $1"
}

echo "$(date '+%F %T') Drafting Field Notes for $issue_date ($mode)."

if token="$(/usr/bin/security find-generic-password -s field-notes-claude-token -w 2>/dev/null)"; then
  export CLAUDE_CODE_OAUTH_TOKEN="$token"
fi
if ! LOOPS_API_KEY="$(/usr/bin/security find-generic-password -s loops-api-key -w 2>/dev/null)"; then
  notify 'FAILED: no Loops API key in the Keychain ("loops-api-key"); see draft.sh.'
  exit 1
fi
export LOOPS_API_KEY

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# 1. What Loops already has.
if ! node "$HERE/loops.mjs" context "$issue_date" >"$work/context.json"; then
  notify "$(tail -1 "$work/context.json")"
  exit 1
fi
if node -e 'process.exit(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).existingDraft?0:1)' "$work/context.json"; then
  notify "ALREADY DRAFTED: a Loops draft for $issue_date exists."
  exit 0
fi
number="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).nextIssueNumber)' "$work/context.json")"

# 2. Claude writes the issue. Its only tool is reading the blog feed.
cd "$REPO"
"$CLAUDE" -p "$(cat "$HERE/prompt.md")

ISSUE_DATE: $issue_date
ISSUE_NUMBER: $number
CONTEXT:
$(cat "$work/context.json")" \
  --allowedTools "Bash(curl -s https://www.theresewhite.com/blog-feed.xml)" \
  --disallowedTools "Edit,Write,WebFetch" \
  >"$work/answer.txt" 2>&1 || true
cat "$work/answer.txt"

# 3. Check it, and save it (create mode) or just report (dry run).
if grep -qiE 'Failed to authenticate|OAuth access token is invalid|Invalid API key|/login' "$work/answer.txt" && ! grep -q '```json' "$work/answer.txt"; then
  # The Keychain token is missing, wrong or revoked. Saying "no draft" here
  # sent the reader looking in the wrong place (seen 2026-12-02).
  result="FAILED: Claude sign-in failed. Save a fresh token: claude setup-token, then security add-generic-password -U -a \"\$USER\" -s field-notes-claude-token -w"
elif grep -q '^FAILED:' "$work/answer.txt" && ! grep -q '```json' "$work/answer.txt"; then
  result="$(grep '^FAILED:' "$work/answer.txt" | tail -1)"
elif [ "$mode" = dry-run ]; then
  result="$(node "$HERE/loops.mjs" check "$issue_date" "$work/answer.txt" || true)"
else
  result="$(node "$HERE/loops.mjs" create "$issue_date" "$work/answer.txt" || true)"
fi
[ -n "$result" ] || result="FAILED: no result; see ~/Library/Logs/field-notes.log"
notify "$result"
