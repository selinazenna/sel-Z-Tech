"""Swap the navy/gold palette for burgundy / pink / neon gold / champagne."""
import pathlib, re, sys

root = pathlib.Path(sys.argv[1])
HEX = {
    # navy -> burgundy (deep wine backgrounds)
    "#000818": "#120309", "#01112d": "#1f0610", "#04102a": "#1a050e", "#041633": "#270815",
    "#06152f": "#230713", "#071d40": "#300a1a", "#0d2a57": "#451026", "#173a70": "#641a35",
    # gold -> neon gold
    "#e3b45a": "#ffc93c", "#f6d98f": "#ffe27a", "#b9852f": "#e0a800",
    # cool ink -> champagne
    "#eef1f8": "#f7e7ce", "#b9c2d8": "#dcc6a6", "#8792ad": "#a98f78",
}
RGB = {
    (0, 8, 24): (18, 3, 9), (1, 17, 45): (31, 6, 16), (7, 29, 64): (48, 10, 26),
    (10, 30, 66): (52, 12, 28), (13, 42, 87): (69, 16, 38), (23, 58, 112): (100, 26, 53),
    (227, 180, 90): (255, 201, 60),
}
rgb_re = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)")

def fix_rgb(m):
    key = tuple(int(x) for x in m.groups())
    if key not in RGB:
        return m.group(0)
    head = m.group(0)[: m.group(0).index("(") + 1]
    sep = ", " if ", " in m.group(0) else ","
    return head + sep.join(str(v) for v in RGB[key])

total = 0
for f in root.rglob("*"):
    if f.suffix not in {".css", ".js", ".html"} or "vendor" in f.parts:
        continue
    s = f.read_text(encoding="utf-8")
    o = s
    for a, b in HEX.items():
        s = re.sub(re.escape(a), b, s, flags=re.I)
    s = rgb_re.sub(fix_rgb, s)
    if s != o:
        f.write_text(s, encoding="utf-8", newline="")
        n = sum(1 for x, y in zip(o.splitlines(), s.splitlines()) if x != y)
        total += n
        print(f"{f.relative_to(root)}: {n} lines")
print("total", total)
