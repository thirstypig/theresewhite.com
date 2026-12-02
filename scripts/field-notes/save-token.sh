#!/bin/bash
# Saves the Claude token for the Field Notes draft job in the Mac's Keychain.
#
# How to use:
#   1. In Terminal, run:  claude setup-token   and approve in the browser.
#   2. Select the token it prints (from sk-ant- to the end) and press ⌘C.
#   3. Run:  bash ~/Projects/theresewhite.com/scripts/field-notes/save-token.sh
#
# It takes the token from what you copied, removes any spaces or line breaks
# the copy picked up, replaces any token saved before, checks it looks like a
# Claude token, and then clears the clipboard. It never shows the token.

set -euo pipefail
ITEM=field-notes-claude-token

token="$(pbpaste | tr -d '[:space:]')"
case "$token" in
  sk-ant-*) ;;
  *)
    echo "What you copied doesn't look like a Claude token (it should start with sk-ant-)."
    echo "Copy the token itself from the 'claude setup-token' output, then run this again."
    exit 1
    ;;
esac
if [ "${#token}" -lt 60 ]; then
  echo "What you copied is too short to be a whole Claude token. Copy all of it and run this again."
  exit 1
fi

/usr/bin/security delete-generic-password -s "$ITEM" >/dev/null 2>&1 || true
/usr/bin/security add-generic-password -a "$USER" -s "$ITEM" -w "$token"
printf '' | pbcopy
echo "Saved. The Field Notes job will use this token. (Your clipboard was cleared.)"
