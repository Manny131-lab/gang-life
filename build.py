"""Builds dist/gang-life-world.html from the V0.9 page plus the first-person street layer.

The V0.9 game is kept byte-for-byte except for three small patches:
  1. the page title,
  2. the desktop three-column layout is turned off (the app now lives inside a phone frame),
  3. a bridge (window.__GLW) is added to the root component so the world can read the live
     game state and run actions through the same path every button uses.
"""
import json, re, pathlib

ROOT = pathlib.Path(__file__).parent
src = (ROOT / "v09.html").read_text()


def patch(text, old, new, count=1):
    n = text.count(old)
    if n != count:
        raise SystemExit(f"patch point found {n} times, expected {count}: {old[:60]!r}")
    return text.replace(old, new)


# district shapes straight from the game's Harlow map data
i = src.index("fd = [{ id: \"northgate\"")
j = src.index("];", i)
districts = [
    {"id": m[0], "name": m[1], "shape": [[int(v) for v in pt.split(",")] for pt in m[2].split()], "label": [int(m[3]), int(m[4])]}
    for m in re.findall(r'\{ id: "(\w+)", name: "([^"]+)".*?shape: "([^"]+)", label: \[(\d+), (\d+)\]', src[i:j + 1])
]
assert len(districts) == 8, len(districts)
data = {"w": 360, "h": 420, "park": {"cx": 170, "cy": 192, "rx": 30, "ry": 20}, "districts": districts}

out = patch(src, "<title>Gang Life V0.9</title>", "<title>Gang Life World</title>")
out = patch(out, 'matchMedia("(min-width: 1100px)")', 'matchMedia("(min-width: 100000px)")')
bridge = (
    "// Gang Life World bridge: the street layer reads the live state and acts through H, like every button.\n"
    "    window.__GLW = { st: () => F.current, busy: () => !!(B.current || p.current), "
    "act: (fn, title) => H(fn, title, \"stay\"), item: (it, title) => sn(it, title), nav: (stack) => o(stack), sheet: () => p.current, clear: () => d(null), decisions: () => F.current.queue.length, "
    "week: () => { let s = F.current; if (!s.alive || B.current || p.current || E.current) return \"blocked\"; "
    "if (ae(s).week >= 52) { Zs(false); return \"year\"; } "
    "return H((he) => GLV9.advanceWeek(he, w9ctx, w9Tok(s)), \"Week\", \"stay\") ? \"ok\" : \"fail\"; } };\n"
    "    function Zs(P) {"
)
out = patch(out, "function Zs(P) {", bridge)
engine = (
    "// Gang Life World: the engine's own helpers, so street events are recorded exactly like the game records them.\n"
    "  typeof window != \"undefined\" && (window.__GLE = { get Mi() { return Mi; }, We: (...a) => We(...a), So: (...a) => So(...a), Y2: (...a) => Y2(...a), "
    "rt: (...a) => rt(...a), mr: (...a) => mr(...a), yl: (...a) => yl(...a), k: (...a) => k(...a), Ee: (...a) => Ee(...a), J: (...a) => J(...a), "
    "xi: (...a) => xi(...a), M: (...a) => M(...a), gn: (...a) => gn(...a), v: (...a) => v(...a) });\n"
    "  // Developer and test hook. Not used by the interface."
)
out = patch(out, "// Developer and test hook. Not used by the interface.", engine)

three = (ROOT / 'vendor/three-0.158.0.min.js').read_text()
world = (
    '<div id="glw">\n'
    '  <canvas id="glw-canvas" aria-label="Harlow streets"></canvas>\n  <div id="glw-hurt"></div><div id="glw-fade"></div>\n'
    '  <div id="glw-cross"><i></i><i></i><i></i><i></i><b></b></div><div id="glw-hitm"></div><div id="glw-dmgdir"></div>\n'
    '  <div id="glw-id" class="glw-hud glw-card"><div class="n"></div><div class="m"></div><div class="c"></div><div class="d"></div><div id="glw-hp"><span></span></div></div>\n'
    '  <div id="glw-clock" class="glw-hud glw-card"><div class="t"></div><div class="bar"><span></span></div><div class="s"></div></div>\n'
    '  <div id="glw-tr" class="glw-hud"><div id="glw-stars" class="glw-card" aria-label="Wanted level"></div><div id="glw-mini" class="glw-card" role="button" aria-label="Open city map"><canvas></canvas></div></div>\n'
    '  <div id="glw-obj" class="glw-hud glw-card"><b></b><span></span></div>\n'
    '  <div id="glw-toasts" class="glw-hud"></div>\n'
    '  <div id="glw-decide" class="glw-hud glw-card" role="button">A decision is waiting <span>Open phone</span></div>\n'
    '  <div id="glw-prompt" class="glw-hud glw-card" role="button"></div>\n'
    '  <div id="glw-ammo" class="glw-hud glw-card"></div>\n'
    '  <div id="glw-ctl" class="glw-hud">\n'
    '    <div id="glw-stick"><i></i></div>\n'
    '    <button id="glw-phonebtn" class="glw-btn" aria-label="Open phone">📱<small>Phone</small><span class="dot"></span></button>\n'
    '    <button id="glw-bagbtn" class="glw-btn" aria-label="Inventory">🎒<small>Bag</small></button>\n'
    '    <button id="glw-draw" class="glw-btn" aria-label="Pull or put away the gun"></button>\n'
    '    <button id="glw-run" class="glw-btn" aria-label="Run">RUN</button>\n'
    '    <button id="glw-fire" class="glw-btn" aria-label="Fire">FIRE</button>\n'
    '    <button id="glw-aim" class="glw-btn" aria-label="Aim">🎯<small>Aim</small></button>\n'
    '    <button id="glw-reload" class="glw-btn" aria-label="Reload">↻<small>Reload</small></button>\n'
    '    <button id="glw-jump" class="glw-btn" aria-label="Jump"></button>\n'
    '    <button id="glw-act" class="glw-btn">Action</button>\n'
    '    <div id="glw-keys" class="glw-card"><b>WASD</b> move · <b>Mouse</b> look · <b>Click</b> fire · <b>Right-click</b> aim · <b>R</b> reload · <b>Q</b> gun · <b>I</b> bag · <b>E</b> talk/enter · <b>F</b> car · <b>V</b> car view · <b>M</b> map · <b>P</b> phone</div>\n'
    '  </div>\n'
    '  <div id="glw-click"><div class="glw-card">Click to play<span>Mouse to look · Esc to free the cursor</span></div></div>\n'
    '  <div id="glw-sheet"><div class="in"></div></div>\n'
    '  <div id="glw-bag"><div class="in"></div></div>\n'
    '  <div id="glw-map"><canvas></canvas><div class="row opps"></div><div class="row">Tap a place for GPS <button class="close">Close</button></div></div>\n'
    '  <div id="glw-menu"><div class="in glw-card"><h2>Gang Life</h2>'
    '<button class="street"><b>Street start</b><span>18, on the Bellmont block with the crew. The engine lives your years from 14 to 18 first, so your past is real.</span></button>'
    '<button class="keep"><b>Keep my life</b><span class="keepinfo"></span></button>'
    '<p>Your whole life still runs in your phone. Out here, everything you do goes back into it: shootings open real cases, rank and money are paid by the engine.</p></div></div>\n'
    '  <div id="glw-loading"><div class="glw-card">Living your years 14 to 18…<span>The engine is playing out school, the crew, and the block</span></div></div>\n'
    '  <button id="glw-newlife" class="glw-hud glw-card" aria-label="New life">☰</button>\n'
    '</div>\n'
    '<div id="phone" aria-label="Phone"><div id="phone-bar"><button id="phone-close">← Back to the streets</button><span>Phone</span></div><div id="phone-screen"></div></div>\n'
    f'<style>{(ROOT / "src/world.css").read_text()}{(ROOT / "src/worldfp.css").read_text()}</style>\n'
    f'<script>window.GLW_DATA = {json.dumps(data)};</script>\n'
    f'<script>{three}</script>\n'
    f'<script>{(ROOT / "src/worldfp.js").read_text()}</script>\n'
)
out = patch(out, "</body>", world + "</body>")
(ROOT / "dist").mkdir(exist_ok=True)
(ROOT / "dist/gang-life-world.html").write_text(out)
print("built", len(out), "bytes")
