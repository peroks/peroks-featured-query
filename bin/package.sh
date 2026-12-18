#!/bin/sh
# Builds dist/peroks-featured-query.zip from the files that .distignore doesn't list. Run from the plugin root.
set -e

slug=peroks-featured-query

rm -rf dist
mkdir -p "dist/$slug"
rsync -a --exclude-from=.distignore ./ "dist/$slug/"
(cd dist && zip -qr "$slug.zip" "$slug")
