import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, FancyArrowPatch, Ellipse, Circle, FancyBboxPatch
fm.fontManager.addfont('/tmp/claude-0/f/PatrickHand-Regular.ttf')
plt.rcParams['font.family'] = ['Patrick Hand', 'DejaVu Sans']
INK = "#1b2a6b"; BACK = "#1971c2"; FRONT = "#2b8a3e"; HAND = "#e8590c"; NOTE = "#d9480f"
ROPE = "#6d4b2a"; GRAY = "#777777"; KEYC = "#c00000"; PALE = {BACK: "#e7f5ff", FRONT: "#ebfbee", HAND: "#fff4e6"}
OUT = "/tmp/claude-0/b5/fig/"

class C:
    """canvas in inches; y up"""
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.f = plt.figure(figsize=(w, h), dpi=200)
        s.a = s.f.add_axes([0, 0, 1, 1]); s.a.set_xlim(0, w); s.a.set_ylim(0, h); s.a.axis('off')
    def t(s, x, y, txt, size=14, c=INK, ha='left', va='center', **k):
        s.a.text(x, y, txt, fontsize=size, color=c, ha=ha, va=va, **k)
    def ul(s, x0, x1, y, c=INK, lw=1.4): s.a.plot([x0, x1], [y, y], color=c, lw=lw)
    def ar(s, p0, p1, c=NOTE, lw=1.6, ms=11): s.a.add_patch(FancyArrowPatch(p0, p1, arrowstyle="-|>", mutation_scale=ms, color=c, lw=lw, shrinkA=0, shrinkB=0))
    def box(s, x, y, w, h, fc="none", ec=INK, lw=1.3, ls='-'): s.a.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw, ls=ls))
    def blank(s, x, y, w=0.7, h=0.34): s.box(x, y - h / 2, w, h, ec=GRAY, lw=1, ls=(0, (3, 2)))
    def circ(s, x, y, w, h, c=NOTE, lw=1.5): s.a.add_patch(Ellipse((x, y), w, h, fc='none', ec=c, lw=lw))
    def save(s, name): s.f.savefig(OUT + name + ".png"); plt.close(s.f)

def floor(c, x0, x1, y):
    c.a.plot([x0, x1], [y, y], color="black", lw=1)
    x = x0 + .1
    while x < x1: c.a.plot([x, x - .1], [y, y - .12], color=GRAY, lw=.6); x += .2

def cart(c, x, y, w, h, col, txt):
    c.box(x, y, w, h, fc=PALE[col], ec=col, lw=1.4); c.t(x + w / 2, y + h / 2, txt, 11, col, ha='center')

# ---------- 1. method organizer (full width 7.4 x 2.5) ----------
def method(hl=None):
    c = C(7.4, 2.45)
    names = [("1", "SKETCH", "draw it"), ("2", "SEPARATE", "split it"), ("3", "SUM", "add it up")]
    for i, (n, nm, vb) in enumerate(names):
        x0 = .1 + i * 2.5
        c.box(x0, .1, 2.3, 2.25, fc="#fffdf5", ec=INK, lw=1.6)
        c.a.add_patch(Circle((x0 + .28, 2.05), .2, fc=NOTE, ec='none')); c.t(x0 + .28, 2.05, n, 15, 'white', ha='center')
        c.t(x0 + .6, 2.05, nm, 17, INK, weight='bold'); c.t(x0 + 2.2, 2.05, vb, 12, NOTE, ha='right')
    # panel 1: sketch
    x = .1
    floor(c, x + .15, x + 2.15, .75)
    cart(c, x + .25, .8, .8, .42, BACK, "back"); cart(c, x + 1.3, .8, .7, .42, FRONT, "front")
    c.a.plot([x + 1.05, x + 1.3], [1.01, 1.01], color=ROPE, lw=1.4)
    c.ar((x + 2.0, 1.01), (x + 2.2, 1.01), HAND, 1.4, 8)
    c.ar((x + .55, 1.55), (x + 1.75, 1.55), NOTE, 1.8); c.t(x + 1.95, 1.55, "+", 20, NOTE, ha='center')
    c.t(x + 1.15, 1.77, "mark which way they speed up", 9.5, GRAY, ha='center')
    c.t(x + 1.15, .42, "draw the setup and the rope", 11, INK, ha='center')
    # panel 2: separate
    x = 2.6
    for k, (col, nm) in enumerate([(BACK, "back"), (FRONT, "front")]):
        bx = x + .12 + k * 1.08; cx = bx + .44
        c.box(bx, .75, .88, .95, fc="none", ec=GRAY, lw=1, ls=(0, (3, 2)))
        c.box(cx - .13, 1.1, .26, .26, fc=PALE[col], ec=col, lw=1.3)
        c.ar((cx, 1.36), (cx, 1.5), GRAY, 1.2, 7); c.t(cx + .09, 1.59, "N", 8.5, GRAY)
        c.ar((cx, 1.1), (cx, .96), GRAY, 1.2, 7); c.t(cx + .09, .86, "W", 8.5, GRAY)
        c.ar((cx + .13, 1.23), (cx + .3, 1.23), ROPE if k == 0 else HAND, 1.2, 7); c.t(cx + .34, 1.23, "T" if k == 0 else "F", 8.5, ROPE if k == 0 else HAND)
        if k == 1: c.ar((cx - .13, 1.23), (cx - .3, 1.23), ROPE, 1.2, 7); c.t(cx - .34, 1.23, "T", 8.5, ROPE, ha='right')
        c.t(bx + .44, .6, nm, 9.5, col, ha='center')
    c.t(x + 1.15, .38, "one box per object,", 11, INK, ha='center'); c.t(x + 1.15, .2, "only forces ON it", 11, INK, ha='center')
    # panel 3: sum
    x = 5.1
    c.t(x + .2, 1.55, "ΣF = ma", 17, BACK); c.t(x + 1.25, 1.55, "back cart", 10, BACK)
    c.t(x + .2, 1.1, "ΣF = ma", 17, FRONT); c.t(x + 1.25, 1.1, "front cart", 10, FRONT)
    c.t(x + 1.15, .72, "one equation each", 10, GRAY, ha='center')
    c.t(x + 1.15, .38, "with the motion +", 11, INK, ha='center'); c.t(x + 1.15, .2, "against the motion −", 11, INK, ha='center')
    for i in range(2): c.ar((2.4 + i * 2.5 + .0, 1.2), (2.6 + i * 2.5, 1.2), INK, 2, 12)
    c.save("method")

# ---------- progress chips (1.5 x .34) ----------
def chip(n):
    c = C(1.55, .36)
    for i, nm in enumerate(["SKETCH", "SEPARATE", "SUM"]):
        pass
    for i in range(3):
        on = (i + 1 == n)
        c.a.add_patch(Circle((.2 + i * .5, .18), .15, fc=NOTE if on else "white", ec=NOTE if on else GRAY, lw=1.4))
        c.t(.2 + i * .5, .18, str(i + 1), 12, 'white' if on else GRAY, ha='center')
    c.t(1.62, .18, ["sketch", "separate", "sum"][n - 1] if n else "", 1, 'white')
    c.save("chip%d" % n)

# ---------- carts picture (I do) with handwritten annotation ----------
def carts(name, ann=True, w=5.2):
    c = C(w, 1.75)
    floor(c, .1, w - .1, .35)
    cart(c, .5, .38, 1.1, .55, BACK, "back cart\n3.0 kg"); cart(c, 2.2, .38, .95, .55, FRONT, "front cart\n2.0 kg")
    c.a.plot([1.6, 2.2], [.65, .65], color=ROPE, lw=1.6); c.t(1.9, .83, "rope", 9, ROPE, ha='center')
    c.ar((3.15, .65), (4.1, .65), HAND, 2); c.t(3.62, .83, "hand 10 N", 10, HAND, ha='center')
    if ann:
        c.ar((1.0, 1.3), (3.3, 1.3), NOTE, 2); c.t(3.55, 1.3, "+", 24, NOTE, ha='center')
        c.circ(3.55, 1.3, .42, .42)
        c.t(3.95, 1.42, "they speed up\nthis way, so call\nthis way +", 11, NOTE)
    c.save(name)

# ---------- single-object free-body diagrams ----------
def fbd(name, col, label, forces, w=2.5, h=2.1, drawn=True, notes=None, title=None):
    """forces: list of (dir, text, color); dir in up,down,left,right"""
    c = C(w, h)
    c.box(.04, .04, w - .08, h - .08, fc="none", ec=GRAY, lw=1.1, ls=(0, (3, 2)))
    cx, cy = w / 2, h / 2 - .02
    
    c.box(cx - .17, cy - .17, .34, .34, fc=PALE[col], ec=col, lw=1.4)
    if drawn:
        for d, txt, fc_ in forces:
            L = .5
            vec = {"up": (0, 1), "down": (0, -1), "left": (-1, 0), "right": (1, 0)}[d]
            p0 = (cx + vec[0] * .19, cy + vec[1] * .19); p1 = (cx + vec[0] * (.19 + L), cy + vec[1] * (.19 + L))
            c.ar(p0, p1, fc_, 1.8)
            c.t(p1[0] + vec[0] * .1 + (.0 if vec[0] else .12), p1[1] + vec[1] * .1, txt, 12, fc_, ha='left' if (vec[0] > 0 or vec[1] != 0) else 'right')
        if notes:
            for (x, y, tx, col_) in notes: c.t(x, y, tx, 9.5, col_ or NOTE)
    c.t(.12, h - .16, label, 11, col)
    c.save(name)

# ---------- handwritten math sheets ----------
def eqback(name):
    c = C(5.2, 1.5)
    c.t(.05, 1.3, "Back cart (3.0 kg)", 15, BACK); c.ul(.05, 1.75, 1.15, BACK)
    c.t(.05, .85, "ΣF = ma", 17); c.t(1.4, .85, "(write the law for this one object)", 10, GRAY)
    c.t(.05, .38, "T  =  (3.0 kg) a", 19)
    c.ar((3.0, .38), (2.15, .38), NOTE, 1.5, 9)
    c.t(3.05, .38, "only T pulls it sideways,\nand it pulls forward (+)", 10.5, NOTE)
    c.save(name)

def eqfront(name, key):
    c = C(5.2, 1.75)
    c.t(.05, 1.55, "Front cart (2.0 kg)", 15, FRONT); c.ul(.05, 1.85, 1.4, FRONT)
    c.t(.05, 1.1, "ΣF = ma", 17)
    y = .55
    if key:
        c.t(.05, y, "10", 19, HAND, weight='bold'); c.t(.42, y, "−", 19); c.t(.65, y, "T", 19, ROPE, weight='bold'); c.t(.95, y, "=  (2.0 kg) a", 19)
        c.t(.05, .17, "hand pulls forward: +", 10, HAND); c.t(1.6, .17, "rope pulls back: −", 10, ROPE)
    else:
        c.blank(.05, y, .6, .38); c.t(.75, y, "−", 19); c.blank(.95, y, .6, .38); c.t(1.65, y, "=  (2.0 kg) a", 19)
        c.t(.05, .17, "forward forces are +", 10, NOTE); c.t(1.55, .17, "backward forces are −", 10, NOTE)
        c.ar((.35, .33), (.35, .36), NOTE, 1, 1)
    c.save(name)

def eqtrailer(name, key):
    c = C(5.2, 1.5)
    c.t(.05, 1.3, "Trailer (200 kg)       Truck (800 kg)", 14, INK);
    c.t(.05, .7, "Trailer:", 13, FRONT); c.t(.05, .25, "Truck:", 13, BACK)
    if key:
        c.t(.85, .7, "T = 200 a", 18); c.t(.85, .25, "3000 − T = 800 a", 18)
    else:
        c.blank(.85, .7, .6, .38); c.t(1.55, .7, "=  200 a", 18)
        c.blank(.85, .25, .7, .38); c.t(1.65, .25, "−", 18); c.blank(1.8, .25, .6, .38); c.t(2.5, .25, "=  800 a", 18)
    c.save(name)

def part4(name, key):
    c = C(5.2, 2.7)
    c.t(.05, 2.5, "given: a = 2.0 m/s²", 16); c.ul(.05, 2.3, 2.35)
    c.t(.05, 2.05, "back cart:   T = ma", 17, BACK); c.t(.05, 1.6, "T = (3.0 kg)(2.0 m/s²)", 17, BACK)
    c.t(.05, 1.15, "T =", 19, ROPE, weight='bold')
    if key: c.t(.7, 1.15, "6.0 N", 19, KEYC); c.circ(.98, 1.15, .75, .42, KEYC)
    else: c.blank(.7, 1.15, .95, .42)
    c.ar((2.15, 1.15), (1.75, 1.15), NOTE, 1.5, 9); c.t(2.2, 1.15, "this is the rope's pull", 11, NOTE)
    c.t(.05, .72, "check with the front cart:", 13, FRONT); c.ul(.05, 2.2, .6, FRONT)
    c.t(.05, .33, "10 N − 6.0 N =", 15, FRONT); c.t(2.6, .33, "(2.0 kg)(2.0 m/s²) =", 15, FRONT)
    if key: c.t(1.5, .33, "4.0 N", 15, KEYC); c.t(4.6, .33, "4.0 N", 15, KEYC)
    else: c.blank(1.5, .33, .7, .34); c.blank(4.5, .33, .65, .34)
    c.save(name)

def setup2(name):
    c = C(3.4, 1.9)
    c.box(.2, 1.35, .75, .4, fc=PALE[BACK], ec=BACK, lw=1.4); c.t(.575, 1.55, "block", 10, BACK, ha='center')
    c.a.plot([0, 2.6], [1.35, 1.35], color='black', lw=1.2); c.a.plot([2.6, 2.6], [1.35, .1], color='black', lw=1.2)
    c.a.add_patch(Circle((2.6, 1.5), .11, fc="#cccccc", ec=GRAY)); c.a.plot([.95, 2.6], [1.5, 1.5], color=ROPE, lw=1.5); c.a.plot([2.71, 2.71], [1.5, .95], color=ROPE, lw=1.5)
    c.box(2.46, .55, .5, .4, fc=PALE[FRONT], ec=FRONT, lw=1.4); c.t(3.05, .75, "hanging\nmass", 9.5, FRONT)
    c.ar((1.1, 1.82), (2.0, 1.82), NOTE, 1.5, 9); c.t(2.2, 1.82, "+", 15, NOTE, ha='center')
    c.ar((3.25, 1.2), (3.25, .6), NOTE, 1.5, 9); c.t(3.12, .92, "+", 15, NOTE, ha='center', rotation=0)
    c.save(name)

def part5eq(name, key):
    c = C(5.2, 2.0)
    c.t(.05, 1.8, "Block:", 15, BACK); c.ul(.05, .75, 1.66, BACK)
    c.t(.05, 1.33, "ΣF = ma", 16)
    if key: c.t(1.5, 1.33, "T", 18, ROPE, weight='bold'); c.t(1.7, 1.33, "=  m", 16); c.t(2.07, 1.28, "block", 10); c.t(2.45, 1.33, "a", 16)
    else: c.blank(1.5, 1.33, .6, .36); c.t(2.2, 1.33, "=  m", 16); c.t(2.55, 1.28, "block", 10); c.t(2.95, 1.33, "a", 16)
    c.t(.05, .95, "Hanging mass (down is +):", 15, FRONT); c.ul(.05, 2.7, .82, FRONT)
    c.t(.05, .5, "ΣF = ma", 16)
    if key:
        c.t(1.5, .5, "W", 18, FRONT, weight='bold'); c.t(1.8, .5, "−", 18); c.t(2.05, .5, "T", 18, ROPE, weight='bold'); c.t(2.3, .5, "=  m", 16); c.t(2.67, .45, "hang", 10); c.t(3.05, .5, "a", 16)
        c.t(1.45, .15, "weight: +", 10, NOTE); c.t(2.0, .15, "rope: −", 10, NOTE)
    else:
        c.blank(1.5, .5, .5, .36); c.t(2.1, .5, "−", 18); c.blank(2.25, .5, .5, .36); c.t(2.85, .5, "=  m", 16); c.t(3.22, .45, "hang", 10); c.t(3.6, .5, "a", 16)
    c.save(name)

# ---------- build all ----------
method(); [chip(i) for i in (1, 2, 3)]
carts("carts_ido")
F = [("down", "W", GRAY), ("up", "N", GRAY)]
fbd("fbd_back_ido", BACK, "back cart", F + [("right", "T", ROPE)], notes=[(.12, .25, "W: always down", GRAY), (.12, .5, "N: always up", GRAY)])
fbd("fbd_front_key", FRONT, "front cart", F + [("right", "10 N", HAND), ("left", "T", ROPE)])
fbd("fbd_front_blank", FRONT, "front cart", F, drawn=True)
fbd("fbd_trailer_key", FRONT, "trailer", F + [("left", "T", ROPE)])
fbd("fbd_blank", FRONT, "", [], drawn=False)
fbd("fbd_block_blank", BACK, "block", [], drawn=False); fbd("fbd_hang_blank", FRONT, "hanging mass", [], drawn=False)
fbd("fbd_block_key", BACK, "block", F + [("right", "T", ROPE)]); fbd("fbd_hang_key", FRONT, "hanging mass", [("down", "W", GRAY), ("up", "T", ROPE)])
eqback("eq_back"); eqfront("eq_front_blank", False); eqfront("eq_front_key", True)
eqtrailer("eq_tr_blank", False); eqtrailer("eq_tr_key", True)
part4("p4_blank", False); part4("p4_key", True)
setup2("setup2"); part5eq("p5_blank", False); part5eq("p5_key", True)
print("ok")
