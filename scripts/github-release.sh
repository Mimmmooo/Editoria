#!/usr/bin/env bash
# Create a GitHub release (if it does not exist yet) and upload files to it, replacing files of
# the same name. A new release is not marked "latest" yet: the release workflow does that once
# every file is there, because installed apps look for updates in the latest release. Needs GITHUB_TOKEN and GITHUB_REPOSITORY; uses curl and node only.
#
#   scripts/github-release.sh <tag> <title> <notes file> <file>...
set -euo pipefail

tag="${1:?tag}"
title="${2:?title}"
notes="${3:?notes file}"
shift 3
api="https://api.github.com/repos/$GITHUB_REPOSITORY"
auth=(-H "Authorization: Bearer $GITHUB_TOKEN" -H "Accept: application/vnd.github+json")

json() { node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const v=JSON.parse(s);console.log($1)})"; }

body="$(TAG="$tag" TITLE="$title" NOTES="$notes" node -e "
  const fs=require('fs');
  console.log(JSON.stringify({tag_name:process.env.TAG,name:process.env.TITLE,
    body:fs.readFileSync(process.env.NOTES,'utf8'),draft:false,prerelease:false,make_latest:'false'}))")"
# Find the release, or create it. The job of another system may create it at the same moment, and
# GitHub sometimes answers with an error for a while: then look again and try again, a few times.
release=""
for attempt in 1 2 3 4 5 6; do
  release="$(curl -fsS "${auth[@]}" "$api/releases/tags/$tag" 2>/dev/null || true)"
  [[ -n "$release" ]] && break
  if release="$(curl -fsS "${auth[@]}" -X POST "$api/releases" -d "$body")" && [[ -n "$release" ]]; then
    echo "Created release $tag"
    break
  fi
  release=""
  echo "The release $tag could not be found or created yet (attempt $attempt); trying again."
  sleep $((attempt * 10))
done
if [[ -z "$release" ]]; then
  echo "The release $tag could not be found or created." >&2
  exit 1
fi
id="$(printf '%s' "$release" | json 'v.id')"

for file in "$@"; do
  name="$(basename "$file" | tr ' ' '.')"
  existing="$(curl -fsS "${auth[@]}" "$api/releases/$id/assets?per_page=100" |
    NAME="$name" json "(v.find(a=>a.name===process.env.NAME)||{}).id||''")"
  if [[ -n "$existing" ]]; then
    curl -fsS "${auth[@]}" -X DELETE "$api/releases/assets/$existing" >/dev/null
  fi
  curl -fsS "${auth[@]}" -H "Content-Type: application/octet-stream" --data-binary @"$file" \
    "https://uploads.github.com/repos/$GITHUB_REPOSITORY/releases/$id/assets?name=$name" >/dev/null
  echo "Uploaded $name"
done
