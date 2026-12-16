"""Burgundy backgrounds -> light (caramel/mocha) brown. Pass --reverse to go back.
Browns are kept just dark enough that champagne text still reads (contrast >= 4.5:1)."""
import pathlib, re, sys

root = pathlib.Path(sys.argv[1])
reverse = "--reverse" in sys.argv
HEX = {
    "#120309": "#3e2b20", "#1f0610": "#5e4334", "#1a050e": "#563d2f", "#270815": "#654837",
    "#230713": "#604535", "#300a1a": "#6d4f3d", "#451026": "#7c5c47", "#641a35": "#8e6b53",
}
RGB = {
    (18, 3, 9): (62, 43, 32), (31, 6, 16): (94, 67, 52), (48, 10, 26): (109, 79, 61),
    (52, 12, 28): (112, 82, 64), (69, 16, 38): (124, 92, 71), (100, 26, 53): (142, 107, 83),
    (128, 0, 32): (74, 50, 36),
}
if reverse:
    HEX = {b: a for a, b in HEX.items()}
    RGB = {b: a for a, b in RGB.items()}
rgb_re = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)")

def fix_rgb(m):
    key = tuple(int(x) for x in m.groups())
    if key not in RGB:
        return m.group(0)
    txt = m.group(0)
    sep = ", " if ", " in txt else ","
    return txt[: txt.index("(") + 1] + sep.join(str(v) for v in RGB[key])

for f in root.rglob("*"):
    if f.suffix not in {".css", ".js", ".html"} or "vendor" in f.parts:
        continue
    s = o = f.read_text(encoding="utf-8")
    for a, b in HEX.items():
        s = re.sub(re.escape(a), b, s, flags=re.I)
    s = rgb_re.sub(fix_rgb, s)
    if s != o:
        f.write_text(s, encoding="utf-8", newline="")
        print(f.relative_to(root))
