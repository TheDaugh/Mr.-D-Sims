# Unit 5 Day 1 figures (handwritten look, same style as the physics exemplar). Run: python3 figs.py
import os, math, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, FancyArrowPatch, Ellipse, Circle, FancyBboxPatch, Polygon
FONT = os.environ.get('PH_FONT', '/tmp/claude-0/u5/PatrickHand-Regular.ttf')
OUT = os.environ.get('FIG_OUT', '/tmp/claude-0/u5/fig/')
fm.fontManager.addfont(FONT)
plt.rcParams['font.family'] = ['Patrick Hand', 'DejaVu Sans']
INK = "#1b2a6b"; NOTE = "#d9480f"; TEAL = "#0b7285"; TINT = "#e6fcf5"; GRAY = "#777777"; KEYC = "#c00000"
# one color per element, all day
EL = {"O": ("#e03131", .17), "H": ("#ffffff", .10), "Cu": ("#b5651d", .16), "Cl": ("#2b8a3e", .16)}

class C:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.f = plt.figure(figsize=(w, h), dpi=200)
        s.a = s.f.add_axes([0, 0, 1, 1]); s.a.set_xlim(0, w); s.a.set_ylim(0, h); s.a.axis('off')
    def t(s, x, y, txt, size=14, c=INK, ha='left', va='center', **k): s.a.text(x, y, txt, fontsize=size, color=c, ha=ha, va=va, **k)
    def ar(s, p0, p1, c=NOTE, lw=1.6, ms=11): s.a.add_patch(FancyArrowPatch(p0, p1, arrowstyle="-|>", mutation_scale=ms, color=c, lw=lw, shrinkA=0, shrinkB=0))
    def box(s, x, y, w, h, fc="none", ec=INK, lw=1.3, ls='-'): s.a.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw, ls=ls))
    def blank(s, x, y, w=0.7, h=0.3): s.box(x, y - h / 2, w, h, ec=GRAY, lw=1, ls=(0, (3, 2)))
    def circ(s, x, y, w, h, c=NOTE, lw=1.5): s.a.add_patch(Ellipse((x, y), w, h, fc='none', ec=c, lw=lw))
    def save(s, name): s.f.savefig(OUT + name + ".png"); plt.close(s.f)

def atom(c, x, y, el, k=1.0):
    col, r = EL[el]; r *= k
    c.a.add_patch(Circle((x, y), r, fc=col, ec="#333333", lw=.9, zorder=3))
    if el != "H": c.t(x, y, el, 7.5 * k, "white" if el != "H" else INK, ha='center', zorder=4)

def water(c, x, y, ang=0, k=1.0):
    for d in (-52, 52):
        a = math.radians(ang + 90 + d); atom(c, x + .17 * k * math.cos(a), y + .17 * k * math.sin(a), "H", k)
    atom(c, x, y, "O", k)

def diatomic(c, x, y, el, ang=0, k=1.0):
    r = EL[el][1] * k * .85; a = math.radians(ang)
    atom(c, x - r * math.cos(a), y - r * math.sin(a), el, k); atom(c, x + r * math.cos(a), y + r * math.sin(a), el, k)

def peroxide(c, x, y, k=1.0):  # H-O-O-H
    atom(c, x - .3 * k, y + .13 * k, "H", k); atom(c, x + .3 * k, y - .13 * k, "H", k)
    atom(c, x - .13 * k, y, "O", k); atom(c, x + .13 * k, y, "O", k)

def frame(c, x, y, w, h, lab):
    c.box(x, y, w, h, fc="#fffdf5", ec=INK, lw=1.2); c.t(x + w / 2, y + h + .12, lab, 11, GRAY, ha='center')

# ---------- method organizer: chemistry look (teal, rounded panels, flask badges) ----------
def flask(c, x, y, n, on=True):
    col = TEAL if on else "white"; ec = TEAL if on else GRAY
    c.a.add_patch(Polygon([(x - .07, y + .2), (x + .07, y + .2), (x + .07, y + .07), (x + .2, y - .16), (x - .2, y - .16), (x - .07, y + .07)], closed=True, fc=col, ec=ec, lw=1.3, joinstyle='round'))
    c.t(x, y - .04, str(n), 12, "white" if on else GRAY, ha='center')

def method():
    c = C(7.4, 2.45)
    names = [("LOOK", "Find a sign of change"), ("ZOOM IN", "Picture the particles"), ("WRITE", "Write the equation")]
    for i, (nm, vb) in enumerate(names):
        x0 = .1 + i * 2.5
        c.a.add_patch(FancyBboxPatch((x0, .1), 2.3, 2.25, boxstyle="round,pad=0,rounding_size=.18", fc=TINT, ec=TEAL, lw=1.6))
        flask(c, x0 + .3, 2.08, i + 1)
        c.t(x0 + .58, 2.12, nm, 17, TEAL, weight='bold'); c.t(x0 + .58, 1.86, vb, 9.5, INK)
    # 1 look: the five signs as small icons in a row, each named
    x = .1
    for k, (lab, dx) in enumerate([("gas forms", .35), ("color changes", 1.15), ("a solid forms", 1.95)]):
        pass
    c.a.plot([x + .25, x + .28, x + .72, x + .75], [1.55, .95, .95, 1.55], color=INK, lw=1.2); c.box(x + .28, .96, .44, .35, fc="#d0ebff", ec='none')
    for bx, by in [(.4, 1.1), (.52, 1.22), (.6, 1.05), (.48, 1.4)]: c.circ(x + bx, by, .07, .07, "#1971c2", 1)
    c.box(x + .95, .98, .1, .55, fc="white", ec=INK, lw=.9); c.a.add_patch(Circle((x + 1.0, .96), .07, fc=NOTE, ec=INK, lw=.9)); c.box(x + .97, .98, .06, .28, fc=NOTE, ec='none')
    for a in range(0, 360, 45):
        r = math.radians(a); c.a.plot([x + 1.65 + .07 * math.cos(r), x + 1.65 + .2 * math.cos(r)], [1.25 + .07 * math.sin(r), 1.25 + .2 * math.sin(r)], color="#f59f00", lw=1.2)
    c.t(x + 1.15, .62, "gas forms \u00b7 color changes", 10.5, INK, ha='center')
    c.t(x + 1.15, .42, "a solid forms \u00b7 hot or cold", 10.5, INK, ha='center'); c.t(x + 1.15, .22, "light is given off", 10.5, INK, ha='center')
    # 2 zoom in
    x = 2.6
    c.box(x + .15, .85, .8, .85, fc="white", ec=GRAY, lw=1, ls=(0, (3, 2))); c.box(x + 1.35, .85, .8, .85, fc="white", ec=GRAY, lw=1, ls=(0, (3, 2)))
    peroxide(c, x + .55, 1.45, .7); peroxide(c, x + .55, 1.08, .7)
    water(c, x + 1.55, 1.48, 0, .7); water(c, x + 1.55, 1.08, 0, .7); diatomic(c, x + 1.92, 1.27, "O", 90, .7)
    c.ar((x + 1.0, 1.27), (x + 1.3, 1.27), INK, 1.4, 9)
    c.t(x + 1.15, .55, "Same molecules, moved: physical.", 10, INK, ha='center')
    c.t(x + 1.15, .35, "New molecules: chemical.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Count: no atom is lost.", 10, NOTE, ha='center')
    # 3 write
    x = 5.1
    c.t(x + 1.15, 1.45, "2H\u2082O\u2082 \u2192 2H\u2082O + O\u2082", 14, INK, ha='center')
    c.a.plot([x + .2, x + .85], [1.25, 1.25], color="#1971c2", lw=1.4); c.a.plot([x + 1.15, x + 2.15], [1.25, 1.25], color=KEYC, lw=1.4)
    c.t(x + .52, 1.07, "reactant", 10.5, "#1971c2", ha='center'); c.t(x + 1.65, 1.07, "products", 10.5, KEYC, ha='center')
    c.t(x + 1.15, .55, "Left: what you start with.", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Right: what forms.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Same atoms on both sides.", 10, NOTE, ha='center')
    for i in range(2): c.ar((2.4 + i * 2.5, 1.2), (2.6 + i * 2.5, 1.2), TEAL, 2, 12)
    c.save("method")

def chip(n):
    c = C(1.55, .45)
    for i in range(3): flask(c, .25 + i * .5, .22, i + 1, i + 1 == n)
    c.save("chip%d" % n)

# ---------- part 1: the five signs, one icon each ----------
def signs(key):
    c = C(4.7, 1.25); lab = ["gas", "color change", "solid forms", "temperature change", "light"]
    for i in range(5):
        x = .1 + i * .93; c.box(x, .42, .8, .78, fc="#fffdf5", ec=INK, lw=1.1); cx = x + .4
        if i == 0:
            for bx, by in [(-.15, .62), (0, .8), (.15, .65), (-.05, 1.0), (.12, 1.05)]: c.circ(cx + bx, by, .1, .1, "#1971c2", 1.1)
        if i == 1:
            c.box(cx - .32, .6, .25, .4, fc="#d0ebff", ec=INK, lw=.8); c.ar((cx - .05, .8), (cx + .05, .8), INK, 1.1, 7); c.box(cx + .07, .6, .25, .4, fc="#d9480f", ec=INK, lw=.8)
        if i == 2:
            c.a.plot([cx - .2, cx - .2, cx + .2, cx + .2], [1.12, .5, .5, 1.12], color=INK, lw=1.1); c.box(cx - .2, .5, .4, .5, fc="#e7f5ff", ec='none')
            for sx in (-.12, -.04, .04, .12): c.a.add_patch(Circle((cx + sx, .56), .04, fc="#f8f9fa", ec=GRAY, lw=.7))
            for sx in (-.08, 0, .08): c.a.add_patch(Circle((cx + sx, .63), .04, fc="#f8f9fa", ec=GRAY, lw=.7))
        if i == 3:
            c.box(cx - .05, .6, .1, .5, fc="white", ec=INK, lw=.9); c.a.add_patch(Circle((cx, .58), .08, fc=NOTE, ec=INK, lw=.9)); c.box(cx - .03, .6, .06, .3, fc=NOTE, ec='none')
            c.ar((cx + .2, .7), (cx + .2, 1.05), NOTE, 1.2, 7); c.ar((cx - .2, 1.05), (cx - .2, .7), "#1971c2", 1.2, 7)
        if i == 4:
            for a in range(0, 360, 45):
                r = math.radians(a); c.a.plot([cx + .1 * math.cos(r), cx + .28 * math.cos(r)], [.8 + .1 * math.sin(r), .8 + .28 * math.sin(r)], color="#f59f00", lw=1.4)
            c.a.add_patch(Circle((cx, .8), .08, fc="#ffd43b", ec="#f59f00", lw=1))
        if key: c.t(cx, .2, lab[i], 9.5 if i != 3 else 8.5, KEYC, ha='center')
        else: c.blank(x + .02, .2, .76, .26)
    c.save("signs" + ("_key" if key else ""))

# ---------- part 2: before / after particle boxes (1.75 in wide) ----------
PW, PH = 1.75, 1.7
def pair(name, before, after, cap_b="before", cap_a="after", note=None, after_blank=False):
    c = C(PW, PH); bw = .75
    frame(c, .05, .45, bw, 1.0, cap_b); frame(c, .95, .45, bw, 1.0, cap_a)
    before(c, .05 + bw / 2, .95)
    if not after_blank: after(c, .95 + bw / 2, .95)
    c.ar((.81, .95), (.94, .95), INK, 1.2, 7)
    if note: c.t(PW / 2, .2, note, 10, KEYC, ha='center')
    c.save(name)

def ice(c, x, y):
    for i in range(2):
        for j in range(2): water(c, x - .17 + i * .34, y - .17 + j * .34, 0, .62)
def liquid(c, x, y):
    for (dx, dy, a) in [(-.16, .25, 20), (.18, .12, -30), (-.12, -.12, 70), (.17, -.3, 10)]: water(c, x + dx, y + dy, a, .62)
def steam(c, x, y):
    for (dx, dy, a) in [(-.22, .36, 30), (.22, .2, -50), (-.18, -.12, 80), (.2, -.36, 0)]: water(c, x + dx, y + dy, a, .62)
def perox(c, x, y):
    for dy in (.22, -.22): peroxide(c, x, y + dy, .62)
def perox_after(c, x, y):
    water(c, x - .16, y + .28, 0, .62); water(c, x + .16, y + .02, 20, .62); diatomic(c, x - .08, y - .3, "O", 30, .62)
def cucl2(c, x, y):
    for dy in (.25, -.25):
        atom(c, x, y + dy, "Cu", .8); atom(c, x - .25, y + dy, "Cl", .8); atom(c, x + .25, y + dy, "Cl", .8)
def cucl2_after(c, x, y):
    atom(c, x - .2, y + .3, "Cu", .8); atom(c, x + .2, y - .05, "Cu", .8); diatomic(c, x - .1, y - .3, "Cl", 20, .8); diatomic(c, x + .15, y + .32, "Cl", -30, .8)

# ---------- part 3: parts of an equation, labels blank on the student sheet ----------
def eqlabel(key):
    c = C(4.7, 1.55)
    parts = [(.35, "2", "coefficient"), (.62, "H\u2082", "subscript"), (.95, "(g)", "state"), (1.75, "+  O\u2082(g)", None), (2.7, "\u2192", "arrow: makes"), (3.55, "2H\u2082O(l)", None)]
    c.t(.3, .95, "2H\u2082(g)  +  O\u2082(g)   \u2192   2H\u2082O(l)", 22, INK)
    c.a.plot([.3, 2.35], [.68, .68], color="#1971c2", lw=1.4); c.a.plot([3.1, 4.4], [.68, .68], color=KEYC, lw=1.4)
    labs = [(1.3, .45, "reactants", "#1971c2"), (3.75, .45, "products", KEYC)]
    for x, y, t, col in labs:
        if key: c.t(x, y - .12, t, 12, KEYC, ha='center')
        else: c.blank(x - .45, y - .12, .9, .26)
    r = c.f.canvas.get_renderer()
    def xend(sub):  # x (inches) of the right edge of the leading substring
        t = c.a.text(.3, .95, sub, fontsize=22); w = t.get_window_extent(r).width / c.f.dpi; t.remove(); return .3 + w
    tops = [(xend("2") - .08, .95, .4, "coefficient"), (xend("2H\u2082") - .05, .82, 1.15, "subscript"),
            (xend("2H\u2082(g)  +  O\u2082(g)") - .12, 1.12, 1.95, "state"), (xend("2H\u2082(g)  +  O\u2082(g)   \u2192") - .02, 1.08, 2.75, "arrow")]
    for tx, ty, lx, t in tops:
        c.ar((lx, 1.3), (tx, ty + (.12 if t == "coefficient" else 0)), NOTE, 1.2, 7)
        if key: c.t(lx, 1.42, t, 11, KEYC, ha='center')
        else: c.blank(lx - .33, 1.42, .66, .24)
    c.save("eqlabel" + ("_key" if key else ""))

def figs():
    eqlabel(False); eqlabel(True)
    method(); [chip(n) for n in (1, 2, 3)]; signs(False); signs(True)
    pair("p2_ido", ice, liquid, "ice", "water")
    pair("p2_wedo", lambda c, x, y: cucl2(c, x, y), cucl2_after)
    pair("p2_wedo_key", lambda c, x, y: cucl2(c, x, y), cucl2_after, note="new particles: chemical")
    pair("p2_you", liquid, steam, "water", "steam", after_blank=True)
    pair("p2_you_key", liquid, steam, "water", "steam", note="same H2O, spread out: physical")
    pair("exit_pic", perox, perox_after)

if __name__ == "__main__":
    figs()
