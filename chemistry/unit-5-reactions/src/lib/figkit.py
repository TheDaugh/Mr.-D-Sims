# Shared figure kit for Unit 5 (lifted from day-01-notes/figs.py: Patrick Hand, teal chemistry look, one color per element).
# from figkit import *   (run figs.py from its own folder; FIG_OUT sets where PNGs go)
import os, sys, math, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, FancyArrowPatch, Ellipse, Circle, FancyBboxPatch, Polygon
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../../../..'))
FONT = os.environ.get('PH_FONT', os.path.join(REPO, 'physics/Unit 3 - Forces/exemplar-notes-day/src/PatrickHand-Regular.ttf'))
OUT = os.environ.get('FIG_OUT', '/tmp/u5fig/')
os.makedirs(OUT, exist_ok=True)
fm.fontManager.addfont(FONT)
plt.rcParams['font.family'] = ['Patrick Hand', 'DejaVu Sans']
PURPLE = "#7048e8"; INK = "#1b2a6b"; NOTE = "#d9480f"; TEAL = "#0b7285"; TINT = "#e6fcf5"; GRAY = "#777777"; KEYC = "#c00000"; BLUE = "#1971c2"; GREEN = "#2b8a3e"
# one color per element across the unit (Day 1 set O, H, Cu, Cl)
EL = {"O": ("#e03131", .17), "H": ("#ffffff", .10), "Cu": ("#b5651d", .16), "Cl": ("#2b8a3e", .16), "N": ("#1c7ed6", .16),
      "C": ("#343a40", .16), "Na": ("#7048e8", .17), "Mg": ("#868e96", .17), "Al": ("#adb5bd", .17), "S": ("#fab005", .17),
      "K": ("#ae3ec9", .18), "Ca": ("#5c940d", .17), "I": ("#5f3dc4", .18), "Br": ("#a0522d", .17), "Li": ("#e64980", .16), "Fe": ("#495057", .17)}
DARKTEXT = {"H", "Al", "S"}

class C:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.f = plt.figure(figsize=(w, h), dpi=200)
        s.a = s.f.add_axes([0, 0, 1, 1]); s.a.set_xlim(0, w); s.a.set_ylim(0, h); s.a.axis('off')
    def t(s, x, y, txt, size=14, c=INK, ha='left', va='center', **k): return s.a.text(x, y, txt, fontsize=size, color=c, ha=ha, va=va, **k)
    def ar(s, p0, p1, c=NOTE, lw=1.6, ms=11): s.a.add_patch(FancyArrowPatch(p0, p1, arrowstyle="-|>", mutation_scale=ms, color=c, lw=lw, shrinkA=0, shrinkB=0))
    def box(s, x, y, w, h, fc="none", ec=INK, lw=1.3, ls='-'): s.a.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw, ls=ls))
    def blank(s, x, y, w=0.7, h=0.3): s.box(x, y - h / 2, w, h, ec=GRAY, lw=1, ls=(0, (3, 2)))
    def circ(s, x, y, w, h, c=NOTE, lw=1.5): s.a.add_patch(Ellipse((x, y), w, h, fc='none', ec=c, lw=lw))
    def line(s, xs, ys, c=INK, lw=1.3): s.a.plot(xs, ys, color=c, lw=lw)
    def save(s, name): s.f.savefig(os.path.join(OUT, name + ".png")); plt.close(s.f)

def atom(c, x, y, el, k=1.0):
    col, r = EL[el]; r *= k
    c.a.add_patch(Circle((x, y), r, fc=col, ec="#333333", lw=.9, zorder=3))
    if el != "H": c.t(x, y, el, 7.5 * k, INK if el in DARKTEXT else "white", ha='center', zorder=4)

# molecule layouts as (element, dx, dy) in units of the O radius; drawn at scale k
def _ring(center, n, d, start=90):
    return [(center, 0, 0)] + [("H", d * math.cos(math.radians(start + i * 360 / n)), d * math.sin(math.radians(start + i * 360 / n))) for i in range(n)]
LAYOUT = {
    "H2O": [("O", 0, 0), ("H", -.13, .11), ("H", .13, .11)],
    "H2O2": [("H", -.3, .13), ("O", -.13, 0), ("O", .13, 0), ("H", .3, -.13)],
    "CO2": [("O", -.29, 0), ("C", 0, 0), ("O", .29, 0)],
    "NH3": [("N", 0, 0), ("H", -.17, -.08), ("H", .17, -.08), ("H", 0, .17)],
    "CH4": [("C", 0, 0), ("H", -.17, .1), ("H", .17, .1), ("H", -.17, -.1), ("H", .17, -.1)],
    "NaCl": [("Na", -.15, 0), ("Cl", .15, 0)], "MgO": [("Mg", -.15, 0), ("O", .15, 0)], "HCl": [("H", -.12, 0), ("Cl", .1, 0)],
    "KCl": [("K", -.16, 0), ("Cl", .15, 0)], "CuCl2": [("Cl", -.27, 0), ("Cu", 0, 0), ("Cl", .27, 0)],
    "Na2O": [("Na", -.28, -.05), ("O", 0, .05), ("Na", .28, -.05)],
    "CaO": [("Ca", -.15, 0), ("O", .15, 0)], "AlBr3": [("Al", 0, 0), ("Br", -.3, -.1), ("Br", .3, -.1), ("Br", 0, .3)],
}
for d in ("H", "O", "N", "Cl", "Br", "I"): LAYOUT[d + "2"] = [(d, -EL[d][1] * .85, 0), (d, EL[d][1] * .85, 0)]
for e in EL: LAYOUT.setdefault(e, [(e, 0, 0)])
def mol(c, x, y, f, k=1.0, ang=0):
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    for el, dx, dy in LAYOUT[f]: atom(c, x + k * (dx * ca - dy * sa), y + k * (dx * sa + dy * ca), el, k)
def molw(f):  # rough width of a molecule at k=1
    xs = [dx for _, dx, _ in LAYOUT[f]]; return max(xs) - min(xs) + 2 * max(EL[e][1] for e, _, _ in LAYOUT[f])

def frame(c, x, y, w, h, lab=None):
    c.box(x, y, w, h, fc="#fffdf5", ec=INK, lw=1.2)
    if lab: c.t(x + w / 2, y + h + .12, lab, 11, GRAY, ha='center')

def fill_box(c, x, y, w, h, mols, k=.7, seed=0):
    """Place a list of formulas inside a box in a loose grid (exact count, no overlap)."""
    n = len(mols); cols = max(1, math.ceil(math.sqrt(n * w / h))); rows = math.ceil(n / cols)
    for i, f in enumerate(mols):
        r, q = divmod(i, cols)
        jx = ((i * 37 + seed) % 7 - 3) * .012; jy = ((i * 53 + seed) % 5 - 2) * .012
        cx = x + (q + .5) * w / cols + jx; cy = y + h - (r + .5) * h / rows + jy
        mol(c, cx, cy, f, k, ((i * 41 + seed) % 5 - 2) * 12)

# ---------- chemistry look: flask badges, step chips, method strip ----------
def flask(c, x, y, n, on=True):
    col = TEAL if on else "white"; ec = TEAL if on else GRAY
    c.a.add_patch(Polygon([(x - .07, y + .2), (x + .07, y + .2), (x + .07, y + .07), (x + .2, y - .16), (x - .2, y - .16), (x - .07, y + .07)], closed=True, fc=col, ec=ec, lw=1.3, joinstyle='round'))
    c.t(x, y - .04, str(n), 12, "white" if on else GRAY, ha='center')

def chips(prefix=""):
    for n in (1, 2, 3):
        c = C(1.55, .45)
        for i in range(3): flask(c, .25 + i * .5, .22, i + 1, i + 1 == n)
        c.save(prefix + "chip%d" % n)

def method(names, drawers, name="method", w=7.4, h=2.45):
    """names: [(TITLE, verb)]; drawers: functions (c, x0) that draw inside each 2.3-wide panel."""
    c = C(w, h)
    for i, (nm, vb) in enumerate(names):
        x0 = .1 + i * 2.5
        c.a.add_patch(FancyBboxPatch((x0, .1), 2.3, 2.25, boxstyle="round,pad=0,rounding_size=.18", fc=TINT, ec=TEAL, lw=1.6))
        flask(c, x0 + .3, 2.08, i + 1)
        c.t(x0 + .58, 2.12, nm, 17 if len(nm) < 10 else 14, TEAL, weight='bold'); c.t(x0 + .58, 1.86, vb, 9.5, INK)
        drawers[i](c, x0)
    for i in range(len(names) - 1): c.ar((2.4 + i * 2.5, 1.2), (2.6 + i * 2.5, 1.2), TEAL, 2, 12)
    c.save(name)

def tally(c, x, y, rows, size=11, dy=.2, marks=None, colw=(.35, .3, .3)):
    """Small left | right count table: rows = [(el, left, right)]; marks: {row: 'x'|'ok'}."""
    c.t(x, y, "", size); c.t(x + colw[0] + colw[1] / 2, y, "left", size - 2, GRAY, ha='center'); c.t(x + colw[0] + colw[1] + colw[2] / 2, y, "right", size - 2, GRAY, ha='center')
    c.line([x + colw[0] + colw[1], x + colw[0] + colw[1]], [y - .1, y - .12 - dy * len(rows)], GRAY, 1)
    for i, (el, l, r) in enumerate(rows):
        yy = y - dy * (i + 1)
        c.t(x + .05, yy, el, size); c.t(x + colw[0] + colw[1] / 2, yy, str(l), size, ha='center'); c.t(x + colw[0] + colw[1] + colw[2] / 2, yy, str(r), size, ha='center')
        m = (marks or {}).get(i)
        if m == 'x': c.circ(x + colw[0] + colw[1], yy, colw[1] + colw[2], dy * .9, NOTE, 1.3)
        if m == 'ok': c.t(x + sum(colw) + .08, yy, "\u2713", size, GREEN)

def pieces(c, x, y, parts, size=15, col=INK):
    """Draw text pieces left to right; returns [(x0, x1)] of each piece in inches, measured from the drawn text."""
    r = c.f.canvas.get_renderer(); out = []; inv = c.a.transData.inverted()
    for p in parts:
        t = c.t(x, y, p, size, col); bb = t.get_window_extent(r)
        x0 = inv.transform((bb.x0, bb.y0))[0]; x1 = inv.transform((bb.x1, bb.y0))[0]; out.append((x0 + .06, x1 + .06)); x = x1  # shortcut: the saved PNG lands ~0.06 in right of the measured extent
    return out
