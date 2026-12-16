"""Light-brown (dark) theme -> white-cream (light) theme with dark text. CSS + HTML only;
playground design presets and project artwork in JS keep their own colours."""
import pathlib, re, sys

root = pathlib.Path(sys.argv[1])
HEX = {
    "#3e2b20": "#ede0c8", "#5e4334": "#fbf5ea", "#563d2f": "#f3e9d8", "#654837": "#f7efe1",
    "#604535": "#f5ecdc", "#6d4f3d": "#f2e7d4", "#7c5c47": "#eadcc3", "#8e6b53": "#dfcba9",
}
RGB = {
    (62, 43, 32): (237, 224, 200), (94, 67, 52): (251, 245, 234), (109, 79, 61): (242, 231, 212),
    (112, 82, 64): (255, 252, 246), (124, 92, 71): (234, 220, 195), (142, 107, 83): (223, 203, 169),
    (74, 50, 36): (226, 190, 150),
}
VARS = {
    "--ink: var(--champagne);": "--ink: #3b2219;                 /* dark cocoa text on cream */",
    "--ink-soft: #dcc6a6;": "--ink-soft: #5e4334;",
    "--ink-mute: #a98f78;": "--ink-mute: #8a6e5a;",
    "--pink: #f2a9bb;                /* logo \"SEL\" pink */": "--pink: #d63d78;                /* deeper pink so links read on cream */",
    "--gold-light: #ffe27a;": "--gold-light: #ffd54a;",
    "--line: rgba(242, 169, 187, 0.14);": "--line: rgba(176, 90, 120, 0.18);",
}
rgb_re = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)")

def fix_rgb(m):
    key = tuple(int(x) for x in m.groups())
    if key not in RGB:
        return m.group(0)
    txt = m.group(0)
    sep = ", " if ", " in txt else ","
    return txt[: txt.index("(") + 1] + sep.join(str(v) for v in RGB[key])

def convert(text, css):
    out = []
    for line in text.split("\n"):
        if css and line.lstrip().startswith(".ann"):   # announcement banners keep their own dark designs
            out.append(line); continue
        for a, b in HEX.items():
            line = re.sub(re.escape(a), b, line, flags=re.I)
        line = rgb_re.sub(fix_rgb, line)
        out.append(line)
    text = "\n".join(out)
    if css:
        text = text.replace("color: var(--navy-900)", "color: var(--on-accent)")
        for a, b in VARS.items():
            assert a in text, a
            text = text.replace(a, b)
        text = text.replace("  --champagne: #f7e7ce;", "  --champagne: #f7e7ce;\n  --on-accent: #3b2219;           /* text on gold / pink buttons */")
        text = text.replace("Burgundy dominant", "Cream dominant")
    return text

for f in [root / "css" / "style.css", *root.glob("*.html")]:
    s = f.read_text(encoding="utf-8")
    n = convert(s, f.suffix == ".css")
    if n != s:
        f.write_text(n, encoding="utf-8", newline="")
        print(f.name)
