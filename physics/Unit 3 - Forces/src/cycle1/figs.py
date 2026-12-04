import math
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, FancyArrowPatch, Arc, Rectangle

RED = "#c00000"; BLUE = "#1971c2"; GRAY = "#555555"

def arrow(ax, p0, p1, c, lw=2.0):
    ax.add_patch(FancyArrowPatch(p0, p1, arrowstyle="-|>", mutation_scale=12, color=c, lw=lw))

def save(fig, name):
    fig.tight_layout(pad=0.1); fig.savefig(name); plt.close(fig)

# ---- friction against push for an 11 kg crate: climbs to 65 N, drops to 43 N, stays flat ----
def fgraph(name):
    fig, ax = plt.subplots(figsize=(3.3, 2.0), dpi=200)
    ax.plot([0, 65, 65.01, 120], [0, 65, 43, 43], color=RED, lw=2)
    ax.set_xlim(0, 120); ax.set_ylim(0, 80)
    ax.set_xlabel("push (N)", fontsize=8); ax.set_ylabel("friction (N)", fontsize=8)
    ax.set_xticks(range(0, 121, 20)); ax.set_yticks(range(0, 81, 10)); ax.tick_params(labelsize=7); ax.grid(color="#ddd", lw=0.6)
    ax.text(70, 4, "11 kg crate", fontsize=7.5, color=GRAY)
    save(fig, name)

# ---- Egyptian sled: stone on a sled, rope pulling, a wet strip of sand ahead ----
def sled(name):
    fig, ax = plt.subplots(figsize=(4.4, 1.5), dpi=200)
    ax.add_patch(Rectangle((0, 0), 11, 0.5, fc="#f1e3b5", ec="none"))
    ax.add_patch(Rectangle((6.8, 0), 3.2, 0.5, fc="#b99a4e", ec="none")); ax.text(8.4, 0.1, "wet", fontsize=7, ha="center", color="white")
    ax.add_patch(Rectangle((2.0, 0.5), 3.0, 0.2, fc="#8d6e3b", ec="black", lw=0.8))
    ax.add_patch(Rectangle((2.5, 0.7), 2.0, 1.2, fc="#ced4da", ec="black", lw=0.8)); ax.text(3.5, 1.2, "statue", fontsize=7.5, ha="center")
    arrow(ax, (5.0, 0.6), (7.4, 0.6), BLUE); ax.text(7.5, 0.72, "pull", fontsize=7.5, color=BLUE)
    ax.set_xlim(0, 11); ax.set_ylim(0, 2.1); ax.set_aspect("equal"); ax.axis("off")
    save(fig, name)

# ---- a ramp with a block that is held at rest (blank, for students to draw on) ----
def ramp(name, th=30):
    fig, ax = plt.subplots(figsize=(3.0, 1.9), dpi=200)
    t = math.radians(th); L = 6.0; h = L * math.tan(t)
    ax.add_patch(Polygon([(0, 0), (L, 0), (L, h)], closed=True, fc="#f1f3f5", ec="black", lw=1))
    u = (math.cos(t), math.sin(t)); n = (-math.sin(t), math.cos(t)); s = 2.6; w, hh = 1.3, 0.9
    p = (s * u[0], s * u[1])
    ax.add_patch(Polygon([p, (p[0] + w * u[0], p[1] + w * u[1]), (p[0] + w * u[0] + hh * n[0], p[1] + w * u[1] + hh * n[1]), (p[0] + hh * n[0], p[1] + hh * n[1])], closed=True, fc="#e7f5ff", ec=BLUE, lw=1.2))
    ax.text(5.2, 0.15, "at rest", fontsize=7.5, color=GRAY, ha="right")
    ax.set_xlim(-0.2, 6.2); ax.set_ylim(-0.3, 3.7); ax.set_aspect("equal"); ax.axis("off")
    save(fig, name)

# ---- the accessible-ramp rule: up 1 for every 12 along the ground ----
def ada(name):
    fig, ax = plt.subplots(figsize=(4.0, 1.3), dpi=200)
    L, H = 12.0, 1.0
    ax.add_patch(Polygon([(0, 0), (L, 0), (L, H)], closed=True, fc="#e9ecef", ec="black", lw=1))
    ax.annotate("", xy=(L, -0.3), xytext=(0, -0.3), arrowprops=dict(arrowstyle="<->", lw=0.8, color=GRAY)); ax.text(L / 2, -0.85, "12 along the ground", ha="center", fontsize=7.5, color=GRAY)
    ax.annotate("", xy=(L + 0.3, H), xytext=(L + 0.3, 0), arrowprops=dict(arrowstyle="<->", lw=0.8, color=GRAY)); ax.text(L + 0.6, H / 2, "1 up", va="center", fontsize=7.5, color=GRAY)
    ax.add_patch(Arc((0, 0), 3.0, 3.0, theta1=0, theta2=math.degrees(math.atan(1 / 12)), lw=0.8)); ax.text(3.4, 0.1, "θ", fontsize=9)
    ax.set_xlim(-0.3, 14.2); ax.set_ylim(-1.3, 1.8); ax.set_aspect("equal"); ax.axis("off")
    save(fig, name)

fgraph("fgraph.png"); sled("sled.png"); ramp("ramp.png"); ada("ada.png")
