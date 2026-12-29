#!/usr/bin/env bash
# Uploads the app over encrypted FTP. Nothing on the server is ever deleted.
# Every file arrives under a temporary name, its size is checked, and only then it takes its place.
# sw.js comes last: phones look at it to find out whether there is a new version, so everything else has to be there by then.
set -euo pipefail
cd "$(dirname "$0")/.."
host=$(printf %s "$FTP_SERVER" | tr -d '[:space:]'); host=${host#*://}; host=${host%%/*}
login=$(mktemp); trap 'rm -f "$login"' EXIT
esc() { printf %s "$1" | sed 's/[\\"]/\\&/g'; }
# the login goes into a file only this user can read, so that it never shows up in a list of programs
printf 'user = "%s:%s"\n' "$(esc "$FTP_USERNAME")" "$(esc "$FTP_PASSWORD")" > "$login"
ftp() { curl -sS --ssl-reqd --connect-timeout 30 --max-time 300 -K "$login" ${FTP_CURL:-} "$@"; }

send() {
  local f=$1 size there try
  size=$(wc -c < "$f" | tr -d ' ')
  for try in 1 2 3; do
    if ftp --ftp-create-dirs -T "$f" "ftp://$host/$f.new"; then
      there=$(ftp -I "ftp://$host/$f.new" | tr -d '\r' | awk 'tolower($1)=="content-length:"{print $2}') || there=
      if [ "$there" = "$size" ]; then
        ftp -o /dev/null -l -Q "RNFR $f.new" -Q "RNTO $f" "ftp://$host/"
        echo "$f ($size)"; return 0
      fi
      echo "$f arrived with ${there:-?} of $size bytes, again"
    fi
    sleep $((try * 3))
  done
  echo "::error::$f could not be uploaded."; return 1
}

git ls-files | grep -vE '^(\.github/|README\.md$|\.nojekyll$|(index|beach)\.html$|sw\.js$)' | while read -r f; do send "$f"; done
for f in beach.html index.html sw.js; do send "$f"; done
