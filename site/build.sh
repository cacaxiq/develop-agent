#!/bin/sh
# Puts the board of the mine beside the page, so the hero can run it live.
# The page itself needs no build: everything else in public/ is served as it is.
set -e
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$here/public/mine"
cp "$here/../board/index.html" "$here/public/mine/index.html"
echo "site: board copied to public/mine/index.html"
