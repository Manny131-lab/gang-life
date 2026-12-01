# QuickJS (quickjs-ng v0.10.1)

The small JavaScript engine that runs `engine/dist/gang-life-engine.js` inside Unreal. MIT licence (see LICENSE).
Source: https://github.com/quickjs-ng/quickjs, tag v0.10.1. Only the files needed for the library are kept.

Build the library once per platform:

- Mac: `sh build_mac.sh` (makes `lib/Mac/libquickjs.a`, Apple Silicon)
- Windows: `build_win.bat` from a Visual Studio x64 Native Tools prompt (makes `lib/Win64/quickjs.lib`)
