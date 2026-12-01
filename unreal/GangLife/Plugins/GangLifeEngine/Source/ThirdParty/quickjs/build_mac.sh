#!/bin/sh
# Builds lib/Mac/libquickjs.a for Apple Silicon. Run from anywhere.
set -e
cd "$(dirname "$0")"
mkdir -p lib/Mac obj
for f in quickjs libregexp libunicode cutils xsum; do
  clang -c -O2 -arch arm64 -mmacosx-version-min=13.0 -fPIC -D_GNU_SOURCE -w -Isrc "src/$f.c" -o "obj/$f.o"
done
rm -f lib/Mac/libquickjs.a
ar rcs lib/Mac/libquickjs.a obj/*.o
rm -rf obj
echo "Built lib/Mac/libquickjs.a"
