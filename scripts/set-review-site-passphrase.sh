#!/usr/bin/env bash
# Changes the password for the review copy, white.pasadenaworks.com.
#
# Run it in the Terminal app, not through Claude, so the password is never
# written into a chat log:
#
#   scripts/set-review-site-passphrase.sh
#
# It asks for the new password twice without showing it, and writes only a
# scrambled copy (a SHA-256 hash) into review/site/passphrase.json. Then
# commit that file and rebuild the review copy (gh workflow run
# deploy-review.yml). Capitals and spaces at either end don't matter: the
# password screen (review/gate.js) trims and lowercases what is typed the same
# way this script does.
#
# NOT SECURITY. The hash ships in the review copy's pages, and a short or
# common password can be worked out from it. It keeps casual visitors and
# search engines out, nothing more. Nothing confidential belongs on the
# review copy.
set -euo pipefail
cd "$(dirname "$0")/.."

IFS= read -r -s -p "New review-copy password: " first; echo
IFS= read -r -s -p "Type it again: " second; echo
if [[ "$first" != "$second" ]]; then echo "They didn't match. Nothing changed." >&2; exit 1; fi

normalized="$(printf '%s' "$first" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' | tr '[:upper:]' '[:lower:]')"
if [[ -z "$normalized" ]]; then echo "The password can't be empty. Nothing changed." >&2; exit 1; fi

hash="$(printf '%s' "theresewhite-review:$normalized" | shasum -a 256 | cut -d' ' -f1)"
node -e '
const fs = require("fs");
const file = "review/site/passphrase.json";
const data = JSON.parse(fs.readFileSync(file, "utf8"));
data.hash = process.argv[1];
fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
' "$hash"
echo "Saved to review/site/passphrase.json. Commit it, then run: gh workflow run deploy-review.yml"
