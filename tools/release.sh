#!/bin/bash
# Run by GitHub, not by hand. Releases the newest version in CHANGELOG.md unless it is out already.
set -euo pipefail
version=$(grep -m1 '^## ' CHANGELOG.md | sed 's/^## //')
[[ $version =~ ^[0-9]+(\.[0-9]+)+$ ]] || { echo "No version at the top of CHANGELOG.md: '$version'"; exit 1; }
if gh release view "v$version" > /dev/null 2>&1; then echo "v$version is out already"; exit 0; fi
notes=$(mktemp)
awk '/^## /{ n++; next } n == 1' CHANGELOG.md | sed '/./,$!d' > "$notes"
cat >> "$notes" <<'END'

**Play it:** https://serhiikazarian.github.io/groove/

It is one file. Download `index.html` and it works offline, in any browser since the spring of 2024. Not yet tried on real phones.
END
node tools/build.cjs index.html full      # with its comments, for whoever wants to read it
gh release create "v$version" index.html --target "$GITHUB_SHA" --title "Kolorytm $version" --notes-file "$notes" --latest
