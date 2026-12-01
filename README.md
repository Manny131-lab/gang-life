# Gang Life

A life sim (the V0.9 engine) with an open world on top of it. The engine decides every consequence: crews,
ranks, guns, cases, court, money, turf and time. The street layer only shows the world and reports what you
do in it back to the engine.

## What's here
| Path | What it is |
|---|---|
| `v09.html` | Gang Life V0.9, the full game (engine + every phone screen) |
| `src/script0.js`, `src/script1.js` | The V0.9 scripts pulled out of `v09.html` (GLV9 world engine, life engine and screens) |
| `src/worldfp.js`, `src/worldfp.css`, `src/world.css` | The first-person 3D street layer |
| `vendor/three-0.158.0.min.js` | Three.js, bundled so the page needs no network |
| `build.py` | Builds `dist/gang-life-world.html`: V0.9 + bridge + street layer in one page |
| `engine/` | The V0.9 engine with no browser and no UI, plus one API (`api.js`) for Unreal, Node and the web |
| `engine/test.js` | Headless engine tests |
| `engine/host.js` | Text-only bridge to the engine (JSON in, JSON out) used by Unreal |
| `unreal/GangLife/` | The Unreal Engine 5.8 project (C++), see `UNREAL_PLAN.md` |
| `UNREAL_PLAN.md` | The plan for the Unreal Engine 5 version |

## Build and test
```bash
python3 build.py
```
```bash
python3 engine/build_engine.py
```
```bash
node engine/test.js
```

`dist/gang-life-world.html` opens straight in a browser. Saves live in that browser's local storage.
