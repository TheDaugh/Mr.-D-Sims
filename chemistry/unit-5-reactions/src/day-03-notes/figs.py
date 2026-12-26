# Unit 5 Day 3 figures: conservation of mass and balancing A. Run: python3 figs.py  (FIG_OUT sets the folder)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lib'))
from figkit import *

# ---------- method strip: COUNT / COEFFICIENT / CHECK ----------
def m_count(c, x):
    tally(c, x + .45, 1.55, [("H", 2, 2), ("O", 2, 1)], 13, .27, {1: 'x'}, (.35, .45, .45))
    c.t(x + 1.15, .55, "Atoms = coefficient \u00d7 subscript.", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Count left, then right.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Circle what does not match.", 10, NOTE, ha='center')
def m_coef(c, x):
    c.t(x + .45, 1.5, "2", 26, PURPLE, ha='center', weight='bold'); c.t(x + .62, 1.48, "H\u2082O", 22, INK)
    c.ar((x + .45, 1.05), (x + .45, 1.28), PURPLE, 1.3, 8); c.t(x + .12, .95, "add whole molecules", 9.5, PURPLE)
    c.t(x + 1.55, 1.48, "H\u2082O\u2082", 20, GRAY); c.line([x + 1.25, x + 1.95], [1.3, 1.65], NOTE, 2); c.line([x + 1.25, x + 1.95], [1.65, 1.3], NOTE, 2)
    c.t(x + 1.65, .95, "a new substance", 9.5, NOTE, ha='center')
    c.t(x + 1.15, .55, "Put a big number in front.", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Never change a small number.", 10, NOTE, ha='center'); c.t(x + 1.15, .17, "One element at a time.", 10, INK, ha='center')
def m_check(c, x):
    c.t(x + 1.15, 1.6, "2H\u2082 + O\u2082 \u2192 2H\u2082O", 15, INK, ha='center')
    tally(c, x + .5, 1.3, [("H", 4, 4), ("O", 2, 2)], 12, .22, {0: 'ok', 1: 'ok'}, (.35, .4, .4))
    c.t(x + 1.15, .55, "Recount every element.", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Lowest whole numbers.", 10, INK, ha='center'); c.t(x + 1.15, .17, "A 1 is not written.", 10, NOTE, ha='center')

# ---------- before / after particle pictures (1.75 in wide, as Day 1) ----------
PW, PH = 1.75, 1.7
def pair(name, before, after, after_blank=False, note=None, k=.72):
    c = C(PW, PH); bw = .78
    frame(c, .04, .45, bw, 1.0, "before"); frame(c, .93, .45, bw, 1.0, "after")
    fill_box(c, .04, .45, bw, 1.0, before, k)
    if not after_blank: fill_box(c, .93, .45, bw, 1.0, after, k, 3)
    c.ar((.83, .95), (.92, .95), INK, 1.2, 7)
    if note: c.t(PW / 2, .2, note, 10, KEYC, ha='center')
    c.save(name)

def subs():  # why not change a subscript: water vs hydrogen peroxide
    c = C(3.2, 1.3)
    mol(c, .45, .7, "H2O", 1.1); c.t(.45, .25, "H\u2082O  water", 12, INK, ha='center')
    mol(c, 1.75, .7, "H2O2", 1.1); c.t(1.75, .25, "H\u2082O\u2082  hydrogen peroxide", 12, INK, ha='center')
    c.ar((.85, .7), (1.25, .7), NOTE, 1.4, 9); c.t(1.05, 1.15, "change the 1 to 2?", 10, NOTE, ha='center')
    c.t(2.75, .78, "a different", 12, NOTE, ha='center'); c.t(2.75, .58, "substance", 12, NOTE, ha='center')
    c.save("p2_subs")

def figs():
    method([("COUNT", "Count each element"), ("COEFFICIENT", "Fix a side that is short"), ("CHECK", "Recount and reduce")], [m_count, m_coef, m_check])
    chips()
    pair("p1_ido", ["H2", "O2"], ["H2O"]); pair("p1_ido_key", ["H2", "O2"], ["H2O"], note="one O is missing")
    pair("p1_wedo", ["Na", "Cl2"], ["NaCl"]); pair("p1_wedo_key", ["Na", "Cl2"], ["NaCl"], note="one Cl is missing")
    subs()
    pair("p2_ido", ["H2", "H2", "O2"], ["H2O", "H2O"])
    pair("p2_wedo", ["Na", "Na", "Cl2"], [], after_blank=True); pair("p2_wedo_key", ["Na", "Na", "Cl2"], ["NaCl", "NaCl"], note="2 Na, 2 Cl each side")
    pair("p2_you", [], [], after_blank=True); pair("p2_you_key", ["Mg", "Mg", "O2"], ["MgO", "MgO"], note="2 Mg, 2 O each side")
    # pair("p2_you") draws an empty before box too: fill_box with [] draws nothing
    pair("exit_pic", ["Ca", "O2"], ["CaO"])

if __name__ == "__main__":
    figs()
