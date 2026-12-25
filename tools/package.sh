#!/bin/sh
# Copies the files the browser needs to dist/Vismriti and zips them. Run: sh tools/package.sh
set -e
cd "$(dirname "$0")/.."
version=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
rm -rf dist && mkdir -p dist/Vismriti
cp -r manifest.json ./*.js ./*.html ./*.css icons LICENSE.txt dist/Vismriti/
(cd dist && zip -qr "Vismriti-v$version.zip" Vismriti)
echo "dist/Vismriti and dist/Vismriti-v$version.zip are ready"
