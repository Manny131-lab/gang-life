#!/bin/sh
# Packages Gang Life into a Mac app you can open without the Unreal editor.
# Output: unreal/Build/Mac/GangLife.app (or unreal/Build/Mac-arm64/...). Close the editor first.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
UE="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.8}"
PROJ="$HERE/GangLife/GangLife.uproject"

# the engine files ride along inside the app
mkdir -p "$HERE/GangLife/Content/EngineJS"
cp "$ROOT/engine/dist/gang-life-engine.js" "$ROOT/engine/host.js" "$HERE/GangLife/Content/EngineJS/"

# QuickJS library, once
LIB="$HERE/GangLife/Plugins/GangLifeEngine/Source/ThirdParty/quickjs/lib/Mac/libquickjs.a"
[ -f "$LIB" ] || sh "$HERE/GangLife/Plugins/GangLifeEngine/Source/ThirdParty/quickjs/build_mac.sh"

"$UE/Engine/Build/BatchFiles/RunUAT.sh" BuildCookRun \
  -project="$PROJ" -platform=Mac -clientconfig=Development \
  -build -cook -stage -pak \
  -unattended -utf8output -nop4

# UE 5.8's archive step copies the bare binary app; the staged one is the complete game.
# The staged app also leaves out three engine libraries the executable links, so add them.
STAGED="$HERE/GangLife/Saved/StagedBuilds/Mac/GangLife.app"
cp "$UE/Engine/Binaries/Mac/libtbb.12.dylib" "$UE/Engine/Binaries/Mac/libtbbmalloc.2.dylib" \
   "$UE/Engine/Binaries/ThirdParty/Apple/MetalShaderConverter/Mac/libmetalirconverter.dylib" "$STAGED/Contents/MacOS/"
codesign --force --deep -s - "$STAGED"
mkdir -p "$HERE/Build/Mac"
rm -rf "$HERE/Build/Mac/GangLife.app"
ditto "$STAGED" "$HERE/Build/Mac/GangLife.app"
echo "Done. The app is $HERE/Build/Mac/GangLife.app"
