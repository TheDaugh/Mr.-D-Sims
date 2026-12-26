# Figures for the Unit 5 practice sheets: the hump yard (Day 4) and the battleship broadside (Day 6).
# python3 figs.py  -> day-04/hump.png, day-06/broadside.png
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Polygon, Circle, FancyArrow
import numpy as np, os
H = os.path.dirname(os.path.abspath(__file__))
BLUE = "#1971c2"; GRAY = "#555555"; RED = "#c00000"

def car(ax, x, y, w=1.6, h=0.7, ang=0, fc="#adb5bd", label=None):
    c, s = np.cos(ang), np.sin(ang)
    pts = [(0, 0.18), (w, 0.18), (w, h), (0, h)]
    pts = [(x + px * c - py * s, y + px * s + py * c) for px, py in pts]
    ax.add_patch(Polygon(pts, closed=True, fc=fc, ec="black", lw=1))
    for wx in (0.3, w - 0.3):
        ax.add_patch(Circle((x + wx * c - 0.09 * s, y + wx * s + 0.09 * c), 0.11, fc="black"))
    if label: ax.text(x + w / 2 * c - (h + 0.25) * s, y + w / 2 * s + (h + 0.25) * c, label, ha="center", fontsize=8, color=GRAY)

def hump():
    fig, ax = plt.subplots(figsize=(6.2, 1.9), dpi=200)
    xs = np.linspace(0, 6, 100); ys = np.where(xs < 2, 0.9 * (1 - ((xs - 2) / 2) ** 2) * 0 + 1.1 * np.exp(-((xs - 2) / 0.9) ** 2), 1.1 * np.exp(-((xs - 2) / 0.9) ** 2))
    ax.plot(xs, ys, color="black", lw=1.4); ax.plot([6, 13.5], [0, 0], color="black", lw=1.4)
    ax.text(2, 1.35, "the hump", ha="center", fontsize=8.5, weight="bold")
    car(ax, 4.0, 0.0, fc="#ffd8a8")
    ax.add_patch(FancyArrow(5.75, 0.45, 1.2, 0, width=0.04, head_width=0.18, head_length=0.25, color=BLUE, length_includes_head=True))
    ax.text(6.35, 0.68, "rolls in", ha="center", fontsize=8, color=BLUE)
    for k in range(4): car(ax, 7.6 + k * 1.75, 0, fc="#adb5bd")
    ax.text(7.6 + 1.5 * 1.75 + 0.8, 1.05, "cars already on the track, at rest", ha="center", fontsize=8, color=GRAY)
    ax.set_xlim(-0.2, 14.8); ax.set_ylim(-0.3, 1.6); ax.set_aspect("equal"); ax.axis("off")
    fig.savefig(os.path.join(H, "day-04", "hump.png"), bbox_inches="tight", pad_inches=0.03); plt.close(fig)

def broadside():
    fig, ax = plt.subplots(figsize=(6.2, 2.1), dpi=200)
    hull = [(0, 0), (1.2, -0.55), (8.0, -0.55), (9.4, 0), (8.0, 0.55), (1.2, 0.55)]
    ax.add_patch(Polygon(hull, closed=True, fc="#dee2e6", ec="black", lw=1.2))
    for tx in (2.2, 3.4, 7.3):
        ax.add_patch(Circle((tx, 0), 0.32, fc="#868e96", ec="black", lw=0.8))
        for dx in (-0.16, 0, 0.16): ax.plot([tx + dx, tx + dx], [0.25, 1.15], color="black", lw=1.6)
    for tx in (2.2, 3.4, 7.3):
        for dx in (-0.16, 0, 0.16): ax.add_patch(FancyArrow(tx + dx, 1.25, 0, 0.75, width=0.03, head_width=0.14, head_length=0.18, color=RED, length_includes_head=True))
    ax.text(9.6, 1.55, "nine shells fly out sideways", fontsize=8.5, color=RED, va="center")
    ax.add_patch(FancyArrow(5.3, -0.75, 0, -0.45, width=0.05, head_width=0.2, head_length=0.18, color=BLUE, length_includes_head=True))
    ax.text(5.6, -1.0, "the ship recoils the other way: how fast?", fontsize=8.5, color=BLUE, va="center")
    ax.text(0.2, -0.95, "top view", fontsize=8, color=GRAY)
    ax.set_xlim(-0.2, 15.5); ax.set_ylim(-1.35, 2.2); ax.set_aspect("equal"); ax.axis("off")
    fig.savefig(os.path.join(H, "day-06", "broadside.png"), bbox_inches="tight", pad_inches=0.03); plt.close(fig)

hump(); broadside()
