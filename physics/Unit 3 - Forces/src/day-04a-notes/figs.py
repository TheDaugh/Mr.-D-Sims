import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch

RED = "#c00000"; BLUE = "#1971c2"; GRAY = "#555555"

def arrow(ax, p0, p1, c=RED, lw=1.8):
    ax.add_patch(FancyArrowPatch(p0, p1, arrowstyle="-|>", mutation_scale=12, color=c, lw=lw))

def box(ax, x, y, w, h, t):
    ax.add_patch(Rectangle((x, y), w, h, fc="#e7f5ff", ec=BLUE, lw=1.2)); ax.text(x + w / 2, y + h / 2, t, ha="center", va="center", fontsize=8)

def floor(ax, x0, x1, y=0):
    ax.plot([x0, x1], [y, y], color="black", lw=1)
    for x in [x0 + 0.15 + 0.3 * i for i in range(int((x1 - x0) / 0.3))]: ax.plot([x, x - 0.15], [y, y - 0.18], color=GRAY, lw=0.6)

def finish(fig, ax, name, xl, yl):
    ax.set_xlim(*xl); ax.set_ylim(*yl); ax.set_aspect("equal"); ax.axis("off"); fig.tight_layout(pad=0.1); fig.savefig(name); plt.close(fig)

# 1. two carts, hand pulls the front one
def setup(name):
    fig, ax = plt.subplots(figsize=(4.6, 1.3), dpi=200)
    floor(ax, 0, 9.4)
    box(ax, 0.6, 0.15, 2.0, 0.9, "back cart\n3.0 kg"); box(ax, 4.0, 0.15, 1.6, 0.9, "front cart\n2.0 kg")
    ax.plot([2.6, 4.0], [0.6, 0.6], color="#6d4b2a", lw=1.4); ax.text(3.3, 0.78, "rope", fontsize=7, ha="center", color="#6d4b2a")
    arrow(ax, (5.6, 0.6), (7.8, 0.6), BLUE); ax.text(6.7, 0.78, "hand pulls 10 N", fontsize=8, color=BLUE, ha="center")
    finish(fig, ax, name, (0, 9.4), (-0.3, 1.4))

# 2. one free-body box per cart. key=True draws the forces.
def fbd(key, name):
    fig, ax = plt.subplots(figsize=(4.6, 1.9), dpi=200)
    for cx, lab in [(2.0, "back cart"), (6.8, "front cart")]:
        ax.add_patch(Rectangle((cx - 1.7, 0.0), 3.4, 2.6, fill=False, ec=GRAY, lw=0.9, ls="--"))
        ax.add_patch(Rectangle((cx - 0.2, 1.1), 0.4, 0.4, fc="#e7f5ff", ec=BLUE, lw=1.2))
        ax.text(cx, -0.25, lab, fontsize=8, ha="center", va="top")
    if key:
        c = 2.0; arrow(ax, (c, 1.5), (c, 2.3)); ax.text(c + 0.12, 2.0, "N", fontsize=8, color=RED); arrow(ax, (c, 1.1), (c, 0.3)); ax.text(c + 0.12, 0.45, "W", fontsize=8, color=RED); arrow(ax, (c + 0.2, 1.3), (c + 1.5, 1.3)); ax.text(c + 0.85, 1.45, "T", fontsize=8, color=RED, ha="center")
        c = 6.8; arrow(ax, (c, 1.5), (c, 2.3)); ax.text(c + 0.12, 2.0, "N", fontsize=8, color=RED); arrow(ax, (c, 1.1), (c, 0.3)); ax.text(c + 0.12, 0.45, "W", fontsize=8, color=RED); arrow(ax, (c + 0.2, 1.3), (c + 1.5, 1.3), BLUE); ax.text(c + 0.85, 1.45, "10 N", fontsize=8, color=BLUE, ha="center"); arrow(ax, (c - 0.2, 1.3), (c - 1.5, 1.3)); ax.text(c - 0.85, 1.45, "T", fontsize=8, color=RED, ha="center")
    finish(fig, ax, name, (0, 8.6), (-0.9, 2.8))

# 3. block on a table tied over a pulley to a hanging mass
def setup2(name):
    fig, ax = plt.subplots(figsize=(3.4, 1.9), dpi=200)
    ax.plot([0, 5.0], [2.0, 2.0], color="black", lw=1.2); ax.plot([5.0, 5.0], [2.0, -0.4], color="black", lw=1.2)
    ax.add_patch(Circle((5.25, 2.18), 0.18, fc="#ced4da", ec="black", lw=0.8))
    box(ax, 1.0, 2.0, 1.6, 0.8, "block")
    ax.plot([2.6, 5.25], [2.36, 2.36], color="#6d4b2a", lw=1.1); ax.plot([5.43, 5.43], [2.18, 0.9], color="#6d4b2a", lw=1.1)
    box(ax, 5.08, 0.1, 0.7, 0.8, ""); ax.text(5.95, 0.5, "hanging\nmass", fontsize=7.5, va="center")
    finish(fig, ax, name, (-0.1, 7.2), (-0.9, 3.0))

def fbd2(key, name):
    fig, ax = plt.subplots(figsize=(4.6, 1.9), dpi=200)
    for cx, lab in [(2.0, "block"), (6.8, "hanging mass")]:
        ax.add_patch(Rectangle((cx - 1.7, 0.0), 3.4, 2.6, fill=False, ec=GRAY, lw=0.9, ls="--"))
        ax.add_patch(Rectangle((cx - 0.2, 1.1), 0.4, 0.4, fc="#e7f5ff", ec=BLUE, lw=1.2))
        ax.text(cx, -0.25, lab, fontsize=8, ha="center", va="top")
    if key:
        c = 2.0; arrow(ax, (c, 1.5), (c, 2.3)); ax.text(c + 0.12, 2.0, "N", fontsize=8, color=RED); arrow(ax, (c, 1.1), (c, 0.3)); ax.text(c + 0.12, 0.45, "W", fontsize=8, color=RED); arrow(ax, (c + 0.2, 1.3), (c + 1.5, 1.3)); ax.text(c + 0.85, 1.45, "T", fontsize=8, color=RED, ha="center")
        c = 6.8; arrow(ax, (c, 1.5), (c, 2.4)); ax.text(c + 0.12, 2.0, "T", fontsize=8, color=RED); arrow(ax, (c, 1.1), (c, 0.2)); ax.text(c + 0.12, 0.45, "W", fontsize=8, color=RED)
    finish(fig, ax, name, (0, 8.6), (-0.9, 2.8))

setup("setup.png"); fbd(False, "fbd_blank.png"); fbd(True, "fbd.png")
setup2("setup2.png"); fbd2(False, "fbd2_blank.png"); fbd2(True, "fbd2.png")
