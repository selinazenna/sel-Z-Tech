"""Swap the site's background palette (and optionally its gold) in one go.

Usage:  python -I dev/palette-tools/palette.py public <name>
Run it from the committed burgundy state (git checkout -- public to get back there).
Names: onyx, plum, espresso, navy  (add more in PALETTES below).
"""
import pathlib, re, sys

# Current (burgundy) shades, darkest -> lightest, as the stylesheet uses them.
FROM_HEX = ["#120309", "#1a050e", "#1f0610", "#230713", "#270815", "#300a1a", "#451026", "#641a35"]
FROM_RGB = [(18, 3, 9), (31, 6, 16), (48, 10, 26), (52, 12, 28), (69, 16, 38), (100, 26, 53)]
FROM_RGB_SLOTS = [0, 2, 5, 5, 6, 7]  # which FROM_HEX shade each rgb triplet corresponds to (approx.)
GLOW_FROM = (128, 0, 32)             # the soft bottom glow behind every page
ACCENT_FROM = "#800020"              # --burgundy accent

PALETTES = {
    # warm near-black: lets the pink, gold and copper logo do all the talking
    "onyx":     dict(shades=["#070605", "#0b0908", "#0e0c0b", "#121010", "#151211", "#1b1715", "#262019", "#3a312a"],
                     glow=(90, 60, 40), accent="#3a2a20"),
    # deep plum / aubergine: rich, creative, plays nicely with pink
    "plum":     dict(shades=["#0b0510", "#120818", "#160a1e", "#1a0c24", "#1e0e29", "#261333", "#341b47", "#4a2864"],
                     glow=(110, 40, 120), accent="#5a2a7a"),
    # dark espresso: warm, cosy, premium
    "espresso": dict(shades=["#0d0806", "#130c09", "#18100c", "#1c130e", "#201510", "#2a1c15", "#3a281e", "#56392b"],
                     glow=(110, 60, 35), accent="#6a4533"),
    # the original navy, for comparison
    "navy":     dict(shades=["#000818", "#04102a", "#01112d", "#06152f", "#041633", "#071d40", "#0d2a57", "#173a70"],
                     glow=(13, 42, 87), accent="#173a70"),
}
# Logo-matched metallic gold (the neon gold was brighter/yellower than the logo's Z).
GOLD = {"#ffc93c": "#e3b45a", "#ffe27a": "#f6d98f", "#e0a800": "#b9852f"}
GOLD_RGB = {(255, 201, 60): (227, 180, 90), (255, 226, 122): (246, 217, 143)}

def hex2rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def main(root, name):
    p = PALETTES[name]
    hexmap = dict(zip(FROM_HEX, p["shades"]))
    hexmap[ACCENT_FROM] = p["accent"]
    hexmap.update(GOLD)
    rgbmap = {src: hex2rgb(p["shades"][slot]) for src, slot in zip(FROM_RGB, FROM_RGB_SLOTS)}
    rgbmap[GLOW_FROM] = p["glow"]
    rgbmap.update(GOLD_RGB)
    rgb_re = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)")

    def fix(m):
        key = tuple(int(x) for x in m.groups())
        if key not in rgbmap: return m.group(0)
        t = m.group(0); sep = ", " if ", " in t else ","
        return t[: t.index("(") + 1] + sep.join(map(str, rgbmap[key]))

    for f in pathlib.Path(root).rglob("*"):
        if f.suffix not in {".css", ".js", ".html"} or "vendor" in f.parts: continue
        s = o = f.read_text(encoding="utf-8")
        for a, b in hexmap.items():
            s = re.sub(re.escape(a), b, s, flags=re.I)
        s = rgb_re.sub(fix, s)
        if s != o:
            f.write_text(s, encoding="utf-8", newline="")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
