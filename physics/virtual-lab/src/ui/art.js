// Room art and hover pictures for the physics lab, drawn in code (no images). The chemistry room engine calls these through window.VLAB_HOST:
//   art(kit)  -> { tileId: draw(x, y, state, tile) }   the isometric objects: track, balance, bar_shelf
//   icons     -> { id: draw(R, color) }                24x24 pictures for hover tips, the shelf screen and the carrying row
// The kit is the room renderer's own drawing helpers (box, fl, poly, P, R, tileAt, room).

export const art = ({ box, fl, poly, P, tileAt, room }) => ({
  // Four tiles wide: rail, cart with the fan on top, bars stacked on the cart, motion sensor at the far end.
  track: (x, y) => {
    let i = 0; while (tileAt(room, x - 1 - i, y)?.id === "track") i++;
    box(x, y + 0.3, 1, 0.4, 3, "#9aa4ae");                                  // the rail, one piece per tile
    box(x + 0.1, y + 0.25, 0.12, 0.5, 2, "#6b7480"); box(x + 0.78, y + 0.25, 0.12, 0.5, 2, "#6b7480");
    if (i === 0) { box(x + 0.05, y + 0.3, 0.12, 0.4, 7, "#6b7480", 3); }    // end stop
    if (i === 1) {                                                          // the cart (first half): body, wheels, the fan and its force sensor
      box(x + 0.15, y + 0.22, 0.85, 0.56, 4, "#5aa0d8", 3);
      box(x + 0.2, y + 0.18, 0.1, 0.12, 2, "#2b2f36", 3); box(x + 0.2, y + 0.7, 0.1, 0.12, 2, "#2b2f36", 3);
      box(x + 0.25, y + 0.35, 0.3, 0.3, 9, "#e8943a", 7);                   // fan housing
      box(x + 0.58, y + 0.45, 0.14, 0.14, 3, "#3ecf6a", 7);                 // force sensor
      box(x + 0.3, y + 0.45, 0.2, 0.1, 1, "#fff4e0", 16);                   // blades
    }
    if (i === 2) {                                                          // the cart (second half) with the bars stacked on it
      box(x, y + 0.22, 0.75, 0.56, 4, "#5aa0d8", 3);
      box(x + 0.7, y + 0.18, 0.1, 0.12, 2, "#2b2f36", 3); box(x + 0.7, y + 0.7, 0.1, 0.12, 2, "#2b2f36", 3);
      box(x + 0.1, y + 0.3, 0.5, 0.4, 3, "#2b2f36", 7); box(x + 0.1, y + 0.3, 0.5, 0.4, 3, "#3b3f46", 10);
    }
    if (i === 3) { box(x + 0.3, y + 0.22, 0.4, 0.56, 14, "#2f9e5a", 3); box(x + 0.38, y + 0.3, 0.1, 0.4, 5, "#cfeedd", 9); }   // motion sensor
  },
  // A small scale with a pan.
  balance: (x, y) => {
    box(x, y, 1, 1, 8, "#b98b5e");
    box(x + 0.15, y + 0.25, 0.7, 0.55, 4, "#58606b", 8);
    box(x + 0.25, y + 0.35, 0.5, 0.35, 1, "#c9ced6", 12);                   // the pan
    fl(x + 0.15, y + 0.8, 0.12, 0.5, 8.5, 10.5, "#27341f"); fl(x + 0.15, y + 0.8, 0.16, 0.36, 9, 10, "#9fe870");   // the readout
  },
  // Three tiles wide: a frame with a spring scale and ruler, a cart track ending in a pulley, a walkway model and a hanging chain.
  scale_rig: (x, y) => {
    let i = 0; while (tileAt(room, x - 1 - i, y)?.id === "scale_rig") i++;
    box(x, y + 0.15, 1, 0.7, 8, "#b98b5e");                                  // the bench, one piece per tile
    if (i === 0) { box(x + 0.4, y + 0.4, 0.08, 0.08, 30, "#6b7480", 8); box(x + 0.2, y + 0.35, 0.6, 0.1, 2, "#6b7480", 38); box(x + 0.42, y + 0.42, 0.14, 0.14, 8, "#e8943a", 26); box(x + 0.4, y + 0.4, 0.2, 0.2, 5, "#3b3f46", 14); box(x + 0.7, y + 0.3, 0.1, 0.4, 24, "#f6e7b8", 8); }
    if (i === 1) { box(x + 0.05, y + 0.3, 0.5, 0.4, 4, "#5aa0d8", 8); box(x + 0.8, y + 0.4, 0.15, 0.2, 6, "#cfd6de", 8); box(x + 0.9, y + 0.45, 0.1, 0.1, 6, "#3b3f46", 2); }
    if (i === 2) { box(x + 0.45, y + 0.4, 0.06, 0.06, 32, "#2b2f36", 8); box(x + 0.15, y + 0.3, 0.7, 0.4, 2, "#cfd6de", 18); box(x + 0.15, y + 0.3, 0.7, 0.4, 2, "#cfd6de", 28); }
  },
  // Lab 7, two tiles each. The friction tester: a grey disc on a base, an arm over it with a stack of weights and an orange sensor.
  friction_rig: (x, y) => {
    let i = 0; while (tileAt(room, x - 1 - i, y)?.id === "friction_rig") i++;
    box(x, y + 0.15, 1, 0.7, 8, "#b98b5e");
    if (i === 0) { box(x + 0.15, y + 0.2, 0.75, 0.6, 3, "#cfd6de", 8); box(x + 0.3, y + 0.3, 0.45, 0.4, 1, "#9aa4ae", 11); }
    if (i === 1) { box(x + 0.05, y + 0.4, 0.12, 0.12, 22, "#6b7480", 8); box(x - 0.6, y + 0.4, 0.9, 0.1, 2, "#6b7480", 28); box(x - 0.3, y + 0.38, 0.18, 0.16, 8, "#3b3f46", 30); box(x + 0.3, y + 0.35, 0.3, 0.3, 8, "#e8943a", 22); }
  },
  // The bend rig: two supports, a bar across them, weights hanging from the middle, a tall scale for the needle.
  bend_rig: (x, y) => {
    let i = 0; while (tileAt(room, x - 1 - i, y)?.id === "bend_rig") i++;
    box(x, y + 0.15, 1, 0.7, 8, "#b98b5e");
    if (i === 0) { box(x + 0.2, y + 0.4, 0.12, 0.2, 10, "#6b7480", 8); box(x + 0.2, y + 0.42, 0.8, 0.16, 2, "#8a96a3", 18); }
    if (i === 1) { box(x + 0.6, y + 0.4, 0.12, 0.2, 10, "#6b7480", 8); box(x, y + 0.42, 0.7, 0.16, 2, "#8a96a3", 18); box(x - 0.1, y + 0.4, 0.22, 0.2, 6, "#3b3f46", 9); box(x + 0.8, y + 0.3, 0.12, 0.4, 30, "#f6e7b8", 8); }
  },
  // The hoist: a frame with a drum on top, a cable, an orange sensor and a wooden crate.
  hoist_rig: (x, y) => {
    let i = 0; while (tileAt(room, x - 1 - i, y)?.id === "hoist_rig") i++;
    box(x, y + 0.2, 1, 0.6, 2, "#566170");
    if (i === 0) { box(x + 0.1, y + 0.4, 0.12, 0.12, 44, "#6b7480", 2); box(x + 0.1, y + 0.35, 1.6, 0.25, 4, "#7d8b99", 46); box(x + 0.75, y + 0.3, 0.35, 0.35, 6, "#cfd6de", 40); }
    if (i === 1) { box(x + 0.6, y + 0.4, 0.12, 0.12, 44, "#6b7480", 2); box(x - 0.1, y + 0.44, 0.06, 0.06, 14, "#1e2630", 26); box(x - 0.16, y + 0.4, 0.18, 0.16, 6, "#e8943a", 20); box(x - 0.35, y + 0.25, 0.55, 0.5, 12, "#b98b5e", 2); }
  },
  // Dark bars on a shelf.
  bar_shelf: (x, y) => {
    box(x + 0.05, y, 0.9, 0.6, 14, "#8a6a47");
    for (let r = 0; r < 2; r++) for (let j = 0; j < 3; j++) { fl(x + 0.05, y + 0.6, 0.1 + j * 0.28, 0.1 + j * 0.28 + 0.2, 2 + r * 6, 5 + r * 6, "#2b2f36"); fl(x + 0.05, y + 0.6, 0.1 + j * 0.28, 0.1 + j * 0.28 + 0.2, 5 + r * 6, 6 + r * 6, "#4a4f58"); }
  }
});

export const icons = {
  bar: (R) => { R(3, 9, 18, 8, "#2b2f36"); R(3, 9, 18, 2, "#4a4f58"); R(3, 17, 18, 1, "#0006"); R(6, 12, 4, 1, "#6b7480"); },
  cart: (R) => { R(3, 10, 18, 6, "#5aa0d8"); R(3, 14, 18, 2, "#3c7fb8"); R(5, 17, 4, 4, "#2b2f36"); R(15, 17, 4, 4, "#2b2f36"); R(5, 5, 5, 5, "#e8943a"); R(11, 7, 3, 3, "#3ecf6a"); },
  bar_shelf: (R) => { R(3, 3, 18, 18, "#8a6a47"); R(4, 4, 16, 16, "#6d5236"); R(4, 11, 16, 1, "#8a6a47"); for (let i = 0; i < 2; i++) for (let r = 0; r < 2; r++) { R(5 + i * 8, 5 + r * 8, 6, 4, "#2b2f36"); R(5 + i * 8, 5 + r * 8, 6, 1, "#4a4f58"); } },
  track: (R) => { R(2, 16, 20, 3, "#9aa4ae"); R(3, 19, 2, 3, "#6b7480"); R(19, 19, 2, 3, "#6b7480"); R(4, 10, 11, 6, "#5aa0d8"); R(5, 5, 4, 5, "#e8943a"); R(10, 7, 4, 3, "#2b2f36"); R(18, 8, 4, 8, "#2f9e5a"); },
  scale_rig: (R) => { R(3, 3, 18, 2, "#6b7480"); R(11, 5, 2, 3, "#6b7480"); R(9, 8, 6, 8, "#e8943a"); R(10, 9, 4, 6, "#fff4e0"); R(9, 17, 6, 4, "#3b3f46"); R(17, 5, 3, 16, "#f6e7b8"); },
  friction_rig: (R) => { R(3, 16, 18, 4, "#cfd6de"); R(5, 15, 14, 1, "#9aa4ae"); R(4, 5, 2, 11, "#6b7480"); R(4, 5, 15, 2, "#6b7480"); R(11, 7, 2, 8, "#566170"); R(9, 2, 6, 3, "#3b3f46"); R(16, 7, 4, 4, "#e8943a"); },
  bend_rig: (R) => { R(3, 12, 3, 6, "#6b7480"); R(18, 12, 3, 6, "#6b7480"); R(2, 10, 20, 2, "#8a96a3"); R(11, 12, 2, 4, "#1e2630"); R(8, 16, 8, 4, "#3b3f46"); R(21, 2, 2, 16, "#f6e7b8"); },
  hoist_rig: (R) => { R(2, 2, 20, 2, "#7d8b99"); R(3, 4, 2, 18, "#6b7480"); R(10, 4, 4, 3, "#cfd6de"); R(11, 7, 2, 3, "#1e2630"); R(10, 10, 4, 3, "#e8943a"); R(7, 14, 10, 8, "#b98b5e"); },
  stepcard: (R) => { R(3, 4, 18, 14, "#2f3b33"); R(3, 4, 18, 1, "#8a6a47"); R(5, 7, 10, 1, "#eef2ea"); R(5, 10, 13, 1, "#eef2ea"); R(5, 13, 8, 1, "#eef2ea"); R(4, 18, 16, 2, "#8a6a47"); },
  notice: (R) => { R(4, 3, 16, 17, "#a07c55"); R(6, 5, 12, 13, "#f4f4f0"); R(8, 8, 8, 1, "#566170"); R(8, 11, 8, 1, "#566170"); R(8, 14, 5, 1, "#566170"); R(11, 2, 2, 3, "#c0392b"); }
};
