# Gang Life in Unreal Engine 5

Goal: Harlow at AAA quality, first person, with the V0.9 engine deciding everything.

## The rule
Unreal draws the world, runs physics, shooting, driving and AI movement. **The V0.9 engine decides every
consequence**: who lives in Harlow, crews and ranks, guns, cases, court, money, turf, time. Unreal never
changes life state on its own; it reports street events to the engine and shows what the engine returns.

## Pieces
| Piece | Where | Status |
|---|---|---|
| Engine package (`engine/dist/gang-life-engine.js`) | Same code as V0.9, no UI, one API | Built, 17 headless tests pass |
| Engine API (`engine/api.js`) | newLife, streetStart, advanceWeek, decisions, screens, guns, street events, save/load | Built |
| Browser street layer (`src/worldfp.js`) | First-person web version, phone companion | Live as the artifact |
| Engine host (`engine/host.js`) | Keeps the life inside the engine; JSON in, JSON out | Built, tested in Node and QuickJS |
| Unreal project (`unreal/GangLife`) | UE 5.8 C++ project, all code, no assets yet | Written, first build on the Mac next |

## Unreal stack
- **UE 5.4+**, C++ project, first-person template as the base.
- **QuickJS** (quickjs-ng, MIT, vendored in the `GangLifeEngine` plugin) runs `gang-life-engine.js` plus
  `engine/host.js` inside Unreal. Chosen over Puerts: plain C, builds on Mac and Windows with no prebuilt
  binaries to chase. A `UGangLifeEngineSubsystem` (game-instance subsystem) owns the engine, runs calls on a
  big-stack thread, keeps the HUD numbers, and saves through `USaveGame`. Street start takes about 9 s in
  QuickJS, so it runs in the background while the block loads.
- **Lumen** (global illumination, reflections), **Nanite** (scan-quality geometry), **Virtual Shadow Maps**,
  volumetric fog and clouds, **Quixel Megascans** (free in Unreal) for brick, asphalt, concrete, trash, plants.
- **MetaHuman** for the crew, opps and family, driven by Unreal's animation retargeting.
- **Chaos Vehicles** for cars, **Mass AI / State Trees** for crowds, crews and police.
- **PCG** (procedural content generation) to lay out Harlow's 8 districts from the same map data the engine uses.

## Vertical slice (first milestone)
1. Engine boots inside Unreal; street start; HUD shows name, age, cash, week from the engine.
2. One Bellmont block (the Houses courtyard, 1180 Bellmont Ave, Haddad Market) built at final quality.
3. One rival block (Rook Street) a short drive away, with the road between.
4. Crew and opps are the engine's real members (MetaHumans with name plates).
5. First-person pistol with ADS, recoil, reload; hit reactions; the engine's street gun.
6. A spin-block job: take it from a ranking crew member, GPS, the fight, get back, paid by the engine.
7. Shooting → `street.shooting` → case, detectives, court, all from the engine.
8. Phone in hand opens the engine's screens (UMG UI built from `screen()` / `runItem()`).

## Next after the slice
All 8 districts, traffic and police chases, day and night, rival retaliation, crew riding with you, more gun
types (added to the engine's gun table, not only in Unreal), interiors (home, the bodega, the precinct).

## How the Unreal project is laid out
- `unreal/GangLife/GangLife.uproject`, engine 5.8. Opens on `/Engine/Maps/Entry`; `AGangLifeGameMode` builds the
  rest in code, so the whole slice so far lives in git with no binary assets.
- `Plugins/GangLifeEngine`: QuickJS + `UGangLifeEngineSubsystem` (`Call`, `StartStreetLife`, `AdvanceWeek`,
  `ReportStreetEvent`, `SaveLife`/`LoadLife`, `GetHud`). Build QuickJS once per machine:
  `sh Plugins/GangLifeEngine/Source/ThirdParty/quickjs/build_mac.sh`.
- `Source/GangLife`: `AGangLifeCharacter` (first person, Enhanced Input made in code: WASD, mouse, Shift, Space,
  N for next week), `AGangLifeHUD` (the engine's numbers on screen), `ABellmontBlock` (blockout of Bellmont Ave,
  1180 Bellmont Ave with its stoop, Haddad Market, the Bellmont Houses courtyard; sun, sky, fog, Lumen; the
  engine's real Bellmont crew standing in the courtyard with names and ranks).
- The engine files are read from `engine/` in the repo (or `Content/EngineJS` in a packaged build).

## The owner's Mac (current machine)
MacBook Neo, Apple A18 Pro, 8 GB memory, ~105 GB free, macOS 26, Xcode 27.2, UE 5.8. It will run the editor on
medium settings; the full AAA look (Lumen at high quality, Nanite-heavy scenes, MetaHumans in numbers) needs the
stronger machine below. The project is the same on both.

## What a full-quality machine needs
Windows 10/11, RTX 3060 or better (RTX 4070+ is comfortable), 32 GB RAM, ~250 GB free SSD space,
Unreal Engine 5.4+ from the Epic Games Launcher, Visual Studio 2022 with the C++ game development workload.
