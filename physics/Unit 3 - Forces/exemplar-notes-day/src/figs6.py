exec(open('/tmp/claude-0/b5/figs5.py').read())

def mini(c, cx, cy, col, forces, L=.3):
    c.box(cx-.11, cy-.11, .22, .22, fc=PALE[col], ec=col, lw=1.3)
    for d, txt, fc_ in forces:
        v = {"up": (0, 1), "down": (0, -1), "left": (-1, 0), "right": (1, 0)}[d]
        c.ar((cx+v[0]*.13, cy+v[1]*.13), (cx+v[0]*(.13+L), cy+v[1]*(.13+L)), fc_, 1.5, 8)
        c.t(cx+v[0]*(.13+L+.1)+(0 if v[0] else .1), cy+v[1]*(.13+L+.1), txt, 9.5, fc_, ha='center' if v[1] else ('left' if v[0] > 0 else 'right'))

W3, H3 = 1.85, 2.6
def eq_ido():
    c = C(W3, H3); c.t(.03, 2.46, "Back cart (3.0 kg)", 12.5, BACK); c.ul(.03, 1.5, 2.34, BACK)
    mini(c, .4, 1.75, BACK, [("down", "W", GRAY), ("up", "N", GRAY), ("right", "T", ROPE)])
    c.t(1.1, 1.95, "W, N cancel", 8.5, GRAY); c.t(1.1, 1.78, "sideways only", 8.5, NOTE)
    c.t(.03, .98, "ΣF = ma", 15); c.t(.03, .76, "add the forces on THIS cart", 9, NOTE)
    c.box(.03, .03, W3-.06, .6, fc="none", ec=GRAY, lw=1, ls=(0, (3, 2)))
    c.save("eq3_ido")
def eq_wedo(key):
    c = C(W3, H3); c.t(.03, 2.46, "Front cart (2.0 kg)", 12.5, FRONT); c.ul(.03, 1.58, 2.34, FRONT)
    mini(c, .95, 1.72, FRONT, [("down", "W", GRAY), ("up", "N", GRAY), ("right", "10 N", HAND), ("left", "T", ROPE)], .3)
    c.t(.03, 1.0, "ΣF = ma", 15); c.t(.03, .78, "forward +, backward −", 9, NOTE)
    y = .5
    if key:
        c.t(.1, y, "10", 14, HAND); c.t(.5, y, "−", 14); c.t(.7, y, "T", 14, ROPE); c.t(.95, y, "=  2.0 a", 14)
    else:
        c.blank(.03, y, .36, .3); c.t(.46, y, "−", 14); c.blank(.62, y, .36, .3); c.t(1.04, y, "=  2.0 a", 14)
    c.t(.2, .2, "hand", 9.5, HAND, ha='center'); c.t(.8, .2, "rope", 9.5, ROPE, ha='center')
    c.save("eq3_wedo" + ("_key" if key else ""))
def eq_you(key):
    c = C(W3, H3); c.t(.03, 2.46, "Truck (800 kg)", 12.5, BACK); c.ul(.03, 1.3, 2.34, BACK)
    mini(c, 1.0, 1.75, BACK, [("down", "W", GRAY), ("up", "N", GRAY), ("left", "3000 N", HAND), ("right", "T", ROPE)], .3)
    c.t(.03, 1.05, "+ is the way they speed up (left)", 8.5, NOTE)
    y1, y2 = .72, .3
    c.t(.03, y1, "Truck:", 11, BACK); c.t(.03, y2, "Trailer:", 11, FRONT)
    if key:
        c.t(.6, y1, "3000 − T = 800 a", 11.5); c.t(.6, y2, "T = 200 a", 12)
    else:
        c.blank(.6, y1, .3, .28); c.t(.94, y1, "−", 12); c.blank(1.03, y1, .26, .28); c.t(1.33, y1, "= 800 a", 11)
        c.blank(.6, y2, .3, .28); c.t(.94, y2, "= 200 a", 11)
    c.save("eq3_you" + ("_key" if key else ""))
eq_ido(); eq_wedo(False); eq_wedo(True); eq_you(False); eq_you(True)

def setup2b():
    c = C(3.5, 1.9)
    c.box(.2, 1.35, .75, .4, fc=PALE[BACK], ec=BACK, lw=1.4); c.t(.575, 1.55, "block", 10, BACK, ha='center')
    c.a.plot([0, 2.1], [1.35, 1.35], color='black', lw=1.2); c.a.plot([2.1, 2.1], [1.35, .1], color='black', lw=1.2)
    c.a.add_patch(Circle((2.25, 1.5), .11, fc="#cccccc", ec=GRAY)); c.a.plot([.95, 2.25], [1.5, 1.5], color=ROPE, lw=1.5); c.a.plot([2.36, 2.36], [1.5, .95], color=ROPE, lw=1.5)
    c.box(2.16, .55, .4, .4, fc=PALE[FRONT], ec=FRONT, lw=1.4); c.t(2.7, .75, "hanging\nmass", 9.5, FRONT)
    c.ar((1.1, 1.85), (1.9, 1.85), NOTE, 1.5, 9); c.t(2.1, 1.85, "+", 15, NOTE, ha='center')
    c.ar((3.3, 1.0), (3.3, .5), NOTE, 1.5, 9); c.t(3.18, .75, "+", 15, NOTE, ha='center')
    c.save("setup2")
setup2b()
print("ok6")
