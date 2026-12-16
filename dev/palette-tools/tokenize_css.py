"""One-off: move style.css from hard-coded dark colours onto theme tokens
(dark + light). Announcement themes (.ann--*) keep their own fixed designs."""
import pathlib, re, sys

css_path = pathlib.Path(sys.argv[1])
s = css_path.read_text(encoding="utf-8")

# ---- 1. replace the old :root block with the new token system ----
root_start = s.index(":root {")
root_end = s.index("}", root_start) + 1
TOKENS = """:root {
  /* ---- fixed brand colours (same in both themes) ---- */
  --rose: #ff5c93;               /* signature pink */
  --pink-hot: #ff5c93;
  --magenta: #d9479d;
  --fill-gold-1: #ffe08a;        /* metallic gold for buttons / fills */
  --fill-gold-2: #e6b85c;
  --fill-gold-3: #d99a6c;
  --fill-rose: #f6a3c0;
  --on-accent: #1b1411;          /* text on gold / pink fills */

  --radius: 22px;
  --radius-sm: 12px;
  --ease: cubic-bezier(.22, .9, .25, 1);
  --font-display: "Fraunces", Georgia, "Times New Roman", serif;
  --font-body: "Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-serif: "Fraunces", Georgia, serif;
  --maxw: 1220px;
  --nav-h: 78px;

  /* ---- DARK (default): warm onyx ---- */
  color-scheme: dark;
  --bg: #0e0c0b;
  --bg-deep: #080706;
  --surface: #161312;
  --surface-2: #1e1a18;
  --surface-3: #2a2421;
  --text: #f5ece0;               /* champagne */
  --text-soft: #cfc2b2;
  --text-mute: #9a8c7d;
  --pink: #f4a6c0;               /* pink for text & lines */
  --gold: #e6b85c;
  --gold-light: #f3cf7e;         /* gold for text */
  --gold-deep: #b9852f;
  --copper: #c27a4f;
  --copper-light: #dd9a6f;
  --shadow: #000;
  --success: #6fd3a5; --success-text: #a8ecc9;
  --danger: #ff7b8a;  --danger-text: #ffb3bd;
  --ambient-rose: rgba(255, 92, 147, .10);
  --ambient-gold: rgba(230, 184, 92, .06);
  --ambient-base: rgba(60, 40, 30, .35);
  --logo-sel: #f4a6c0;
  --logo-tech: #d0905f;
}
[data-theme="light"] {
  /* ---- LIGHT: warm porcelain ---- */
  color-scheme: light;
  --bg: #faf6f0;
  --bg-deep: #f1e9dd;
  --surface: #ffffff;
  --surface-2: #f6efe5;
  --surface-3: #ece1d2;
  --text: #1e1714;
  --text-soft: #4d4038;
  --text-mute: #786a5f;
  --pink: #c8376b;
  --gold: #c8932f;
  --gold-light: #8f6212;         /* bronze: gold that reads on light */
  --gold-deep: #7a540f;
  --copper: #a85f33;
  --copper-light: #9a5428;
  --shadow: #6b4c37;
  --success: #2e9d6c; --success-text: #1d6b49;
  --danger: #d23a4f;  --danger-text: #a3243a;
  --ambient-rose: rgba(255, 92, 147, .10);
  --ambient-gold: rgba(230, 184, 92, .14);
  --ambient-base: rgba(236, 225, 210, .9);
  --logo-sel: #d8497c;
  --logo-tech: #a85f33;
}
:root {
  /* legacy names still used by a few scripts */
  --ink: var(--text); --ink-soft: var(--text-soft); --ink-mute: var(--text-mute);
  --line: color-mix(in srgb, var(--pink) 16%, transparent);
  --glass: color-mix(in srgb, var(--surface) 60%, transparent);
}"""
s = s[:root_start] + TOKENS + s[root_end:]

# header comment
s = re.sub(r"/\* =+\n   SEL-Z-TECH — Design system\n.*?=+ \*/",
           "/* =========================================================\n   SEL-Z-TECH — Design system\n"
           "   Two themes (dark onyx / light porcelain) built on tokens below.\n"
           "   Rose pink + metallic gold accents, champagne / cocoa text.\n"
           "   ========================================================= */", s, count=1, flags=re.S)

# ---- 2. line-by-line colour conversion (skip announcement themes) ----
BG = {(31, 6, 16): "bg", (18, 3, 9): "bg-deep", (48, 10, 26): "surface", (52, 12, 28): "surface",
      (69, 16, 38): "surface-2", (100, 26, 53): "surface-3"}
NAMED = {(242, 169, 187): "pink", (255, 201, 60): "gold", (255, 226, 122): "gold-light", (0, 0, 0): "shadow",
         (155, 231, 196): "success", (255, 123, 138): "danger", (194, 122, 79): "copper"}
rgba = re.compile(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)")

def mix(var, a):
    pct = round(float(a) * 100, 1)
    pct = int(pct) if pct == int(pct) else pct
    return f"color-mix(in srgb, var(--{var}) {pct}%, transparent)"

def conv(m):
    rgb = tuple(int(m.group(i)) for i in (1, 2, 3)); a = m.group(4)
    if rgb in BG: return mix(BG[rgb], a)
    if rgb in NAMED: return mix(NAMED[rgb], a)
    if rgb == (255, 255, 255) and float(a) < 0.4: return mix("text", a)
    return m.group(0)

VARS = [("var(--navy-950)", "var(--bg-deep)"), ("var(--navy-900)", "var(--bg)"), ("var(--navy-850)", "var(--surface)"),
        ("var(--navy-800)", "var(--surface)"), ("var(--navy-700)", "var(--surface-2)"), ("var(--navy-600)", "var(--surface-3)"),
        ("var(--ink-soft)", "var(--text-soft)"), ("var(--ink-mute)", "var(--text-mute)"), ("var(--ink)", "var(--text)")]
HEX = {"#1a050e": "var(--bg-deep)", "#641a35": "var(--surface-3)", "#230713": "var(--bg-deep)",
       "#9be7c4": "var(--success-text)", "#c9f5df": "var(--success-text)", "#ffc2c9": "var(--danger-text)",
       "#ff9aa6": "var(--danger-text)", "#f3d9b1": "var(--text-soft)"}

out = []
in_tokens = True
for line in s.split("\n"):
    if in_tokens:
        out.append(line)
        if line.startswith("  --glass:"): in_tokens = False
        continue
    if line.lstrip().startswith((".ann--", ".ann-ribbon.ann--")):
        out.append(line); continue
    line = line.replace("color: var(--navy-900)", "color: var(--on-accent)").replace("border-top-color: var(--navy-900)", "border-top-color: var(--on-accent)")
    for a, b in VARS: line = line.replace(a, b)
    for a, b in HEX.items(): line = re.sub(re.escape(a), b, line, flags=re.I)
    line = rgba.sub(conv, line)
    out.append(line)
s = "\n".join(out)

# ---- 3. targeted rewrites ----
def sub1(old, new):
    global s
    assert old in s, old[:80]
    s = s.replace(old, new, 1)

sub1("""    radial-gradient(1100px 700px at 85% -10%, rgba(217, 71, 157, 0.10), transparent 60%),
    radial-gradient(900px 600px at -10% 30%, color-mix(in srgb, var(--gold) 6%, transparent), transparent 60%),
    radial-gradient(1200px 900px at 50% 120%, rgba(128, 0, 32, 0.45), transparent 70%),""",
"""    radial-gradient(1100px 700px at 85% -10%, var(--ambient-rose), transparent 60%),
    radial-gradient(900px 600px at -10% 30%, var(--ambient-gold), transparent 60%),
    radial-gradient(1200px 900px at 50% 120%, var(--ambient-base), transparent 70%),""")
# gold buttons / active chips use fixed metallic fills (so light mode keeps shiny gold buttons)
s = s.replace("linear-gradient(120deg, var(--gold-light), var(--gold) 45%, var(--copper-light))",
              "linear-gradient(120deg, var(--fill-gold-1), var(--fill-gold-2) 45%, var(--fill-gold-3))")
s = s.replace("linear-gradient(120deg, var(--gold-light), var(--pink))",
              "linear-gradient(120deg, var(--fill-gold-1), var(--fill-rose))")
s = s.replace(".skip-link {\n  position: absolute; left: 16px; top: -60px; z-index: 1000;\n  background: var(--gold);",
              ".skip-link {\n  position: absolute; left: 16px; top: -60px; z-index: 1000;\n  background: var(--fill-gold-2);")
# smooth theme switching
s = s.replace("body {\n  margin: 0;", "body {\n  margin: 0;\n  transition: background-color .4s, color .4s;", 1)

# announcement themes: drop the burgundy left over in their fixed designs
for a, b in {"#1f0610, #451026": "#120d14, #2a1530", "#641a35, #1f0610": "#1d2a44, #0b1222",
             "#1f0610 10%, #800020 55%": "#120d0c 10%, #5b1a3f 55%", "#1f0610": "#1b1411"}.items():
    s = s.replace(a, b)

css_path.write_text(s, encoding="utf-8", newline="")
left = re.findall(r"rgba\(\s*(?:31|18|48|52|69|100),\s*(?:6|3|10|12|16|26)", s)
print("ok; leftover burgundy rgba:", len(left), "| --navy left:", s.count("--navy"))
