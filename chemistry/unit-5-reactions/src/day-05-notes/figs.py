# Unit 5 Day 5 figures: balancing B (groups, odd numbers, lone element last). Run: python3 figs.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lib'))
from figkit import *

def m_count(c, x):
    b = pieces(c, x + .6, 1.55, ["Ca", "(NO\u2083)\u2082"], 20)
    c.circ((b[1][0] + b[1][1]) / 2, 1.55, b[1][1] - b[1][0] + .1, .4, BLUE, 1.4); c.t(x + 1.15, 1.17, "2 groups of NO\u2083", 10, BLUE, ha='center')
    c.t(x + 1.15, .55, "Same group on both sides?", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Count it as one unit.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Keep groups whole.", 10, NOTE, ha='center')
def m_coef(c, x):
    c.t(x + .6, 1.55, "O\u2082", 18, INK, ha='center'); c.t(x + 1.65, 1.55, "Al\u2082O\u2083", 18, INK, ha='center')
    c.t(x + .6, 1.2, "even", 11, BLUE, ha='center'); c.t(x + 1.65, 1.2, "3: odd", 11, NOTE, ha='center')
    c.t(x + 1.15, .9, "\u2192  2Al\u2082O\u2083: 6", 12, PURPLE, ha='center')
    c.t(x + 1.15, .55, "Odd against a pair?", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Double the odd side first.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Whole numbers only.", 10, NOTE, ha='center')
def m_check(c, x):
    c.t(x + 1.15, 1.6, "C\u2083H\u2088 + O\u2082 \u2192 CO\u2082 + H\u2082O", 13, INK, ha='center')
    for i, (lab, col) in enumerate([("1  C", INK), ("2  H", INK), ("3  O last", NOTE)]): c.t(x + .75, 1.3 - i * .2, lab, 11, col)
    c.t(x + 1.15, .55, "Element on its own (O\u2082)?", 10, INK, ha='center')
    c.t(x + 1.15, .35, "Save it for last. Recount.", 10, INK, ha='center'); c.t(x + 1.15, .17, "Lone element last.", 10, NOTE, ha='center')

def groups():  # counting a group as one unit
    c = C(3.4, 1.05)
    b = pieces(c, .1, .7, ["CaCl\u2082 + Ag", "NO\u2083", "   \u2192 AgCl + Ca", "(NO\u2083)\u2082"], 15)
    for i in (1, 3): c.circ((b[i][0] + b[i][1]) / 2, .7, b[i][1] - b[i][0] + .1, .34, BLUE, 1.3)
    c.t(.1, .25, "NO\u2083 is on both sides, unchanged: count it as one unit.", 11, BLUE)
    c.save("p1_groups")

def pairs():  # O2 comes in pairs; Al2O3 has 3 O
    c = C(3.4, 1.25); k = .62
    c.t(.1, 1.08, "3 O\u2082", 12, INK)
    for i in range(3): mol(c, .3 + i * .42, .72, "O2", k)
    c.t(.78, .3, "6 O", 12, INK, ha='center')
    c.t(1.65, .72, "=", 18, INK, ha='center')
    c.t(1.95, 1.08, "2 Al\u2082O\u2083", 12, INK)
    for j in range(2):
        x0 = 2.15 + j * .65
        atom(c, x0, .88, "Al", k); atom(c, x0 + .24, .88, "Al", k)
        for q in range(3): atom(c, x0 - .1 + q * .17, .6, "O", k)
    c.t(2.6, .3, "6 O", 12, INK, ha='center')
    c.save("p2_pairs")

def figs():
    method([("COUNT", "Keep groups whole"), ("COEFFICIENT", "Odd? Double it"), ("CHECK", "Lone element last")], [m_count, m_coef, m_check])
    chips(); groups(); pairs()

if __name__ == "__main__":
    figs()
