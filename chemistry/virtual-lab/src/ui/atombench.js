// Lab 7 UI: the Atom Bench (Unit 4 days 1 and 2, college prep). One question stays on screen: "What will this atom do?" One picture holds the atom (or two atoms side by side, so the pull
// between them shows). Two readings: size, and pull (electronegativity). Moves on the outer ring: Remove an electron, Add an electron. Then dots, a short guided part on EN numbers and
// differences, a sandbox notebook and a written finding. Three checkpoints (trend, dots, bond). No huddle: the checks do that job.
// Modeled on the photoelectron lab (pes.js); the shared app hosts it. Every word a student sees is in content/labs/07-atom-bench.json.
// Nothing here may touch a window global at import time: the shared app imports every lab kind.
import { h } from "../../../../shared/virtual-lab/dom.js";
import * as CK from "../../../../shared/virtual-lab/checkpoint.js";
import * as L from "../engine/atombench-lab.js";

export const demoTotal = 10;
export const chestQuests = [];
const STEPS = ["a1", "a2", "a3", "a4", "a5", "b1", "b2", "b3", "cp1", "c", "cp2", "d", "cp3", "e", "done"];
const CP_OF = { cp1: "trend", cp2: "dots", cp3: "bond" };
const LOCK_TYPE = { a1: "trend", a2: "trend", a3: "trend", a4: "trend", a5: "trend", b1: "trend", b2: "trend", b3: "trend", cp1: "trend", c: "dots", cp2: "dots", d: "bond", cp3: "bond", e: "bond", done: "bond" };
const DOT_ORDER = ["O", "Mg"], DOT_Z = { O: 8, Mg: 12 }, SLOTS = ["A", "B"], KINDS = ["even", "uneven", "gives"];
const NAMED = { a1: { A: 11 }, a2: { A: 11 }, a3: { A: 17 }, a4: { A: 10 }, b1: { A: 11, B: 17 }, b2: { A: 11, B: 19 } };   // the guided steps name the atom to use
const D_LOAD = [[11, 17], [6, 8], [7, 17]];   // Part D pages: Na and Cl (worked), C and O (typed), N and Cl (classify)
const BLUE = "#2a6fb5", AMBER = "#c07a00", AMBER_DOT = "#e0a020", GREY = "#7a8a99", RED = "#d9480f";
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] === undefined ? "" : o[k]));
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
const en2 = (a) => (a.en == null ? "–" : a.en.toFixed(2));

// ---------- state the app saves (S.flame) ----------
const D0 = () => ({ counts: [0, 0, 0, 0], tries: 0, att: [], ok: false, compared: false, next: false, hint: "" });
export const fresh = () => ({
  huddle1: true, h1Forced: true, forced1: true, huddle2: true, h2Auto: true, forced2: true,   // no huddle on this lab: both are marked done
  A: 0, B: 0, slot: "A", ringsA: null, moved: null, tug: 0, map: "size", mapSet: false, picked: [], meas: {}, tried: {}, cmp: [],
  cp: Object.fromEntries(L.CK_TYPES.map((t) => [t, CK.track()])), lock: null, locks: [], helps: [], cpDots: [0, 0, 0, 0], cpKind: "",
  dots: { O: D0(), Mg: D0() }, en: { page: 0, val: "", tries: 0, att: [], hint: "", ok1: false, pick: "", pickTries: 0, pickHint: "" },
  jump: "", rec: [], finding: "", findingDone: false, fitb: { a1: "", b1: "", w1: "", a2: "", b2: "", w2: "", z3: "", v3: "", d3: "" }, coached: { trend: true, dots: true, bond: true }, showHow: "", handed: false, hovHelp: false
});
function merge(d, g) { for (const k in d) { if (g[k] === undefined) g[k] = d[k]; else if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && typeof g[k] === "object" && g[k]) merge(d[k], g[k]); } return g; }
export const fix = (g) => merge(fresh(), g);
export const noRestart = (g) => !!(g && g.lock);   // a locked screen is not an option to start over from
// The real-atom cloud view is the Trends Lab's picture (unit-4-bonding/atom-cloud.js). If it does not load the button just stays hidden.
export async function load(lab) {
  lab.prelab = { questions: [] };
  const add = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ok; document.head.append(s); });
  if (!window.TrendsData) await add("../unit-4-bonding/trends-data.js"); if (!window.AtomCloud) await add("../unit-4-bonding/atom-cloud.js");
}

// ---------- pictures ----------
// One atom: rings of electrons around a red nucleus. o.leave / o.arrive move the last outer electron for the Remove and Add animations.
export function atomG(rg, cx, cy, k, o) {
  const n = rg.length; let s = "";
  rg.forEach((c, i) => {
    const r = (28 + i * 30) * k, outer = i === n - 1;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${outer ? AMBER : GREY}" stroke-width="${outer ? 3 : 1.6}"/>`;
    if (o.Z !== "?" && k >= 0.8) s += `<text x="${(cx + r * 0.72 + 3).toFixed(1)}" y="${(cy + r * 0.72 + 10).toFixed(1)}" font-size="9" fill="#556372" stroke="#f4f7fb" stroke-width="3" paint-order="stroke">shell ${i + 1}</text>`;
    for (let q = 0; q < c; q++) {
      const ang = (2 * Math.PI * q) / c - Math.PI / 2 + (i % 2) * 0.35; let rr = r, op = 1;
      if (outer && o.leave !== undefined && q === c - 1) { rr = r + o.leave * 95 * k; op = 1 - o.leave; }
      if (outer && o.arrive !== undefined && q === c - 1) { rr = r + (1 - o.arrive) * 95 * k; op = 0.3 + 0.7 * o.arrive; }
      s += `<circle cx="${(cx + rr * Math.cos(ang)).toFixed(1)}" cy="${(cy + rr * Math.sin(ang)).toFixed(1)}" r="${5 * k}" fill="${outer ? AMBER_DOT : BLUE}" opacity="${op.toFixed(2)}"/>`;
    }
  });
  return s + `<circle cx="${cx}" cy="${cy}" r="${15 * k}" fill="${RED}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${11 * k}" font-weight="700" fill="#fff">${o.Z === "?" ? "?" : "+" + o.Z}</text>`;
}
// The bench picture: one atom, or two side by side. Between two atoms the shared electron sits closer to the stronger pull once the pull is tested.
function pairSvg(A, B, o) {
  const two = !!B, k = two ? 0.8 : 1, ax = two ? 110 : 250, bx = 390;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 250" role="img" aria-label="${o.alt}" style="width:100%;height:100%"><rect width="500" height="250" fill="var(--stage,#f4f7fb)" rx="10"/>`;
  s += atomG(o.rgA, ax, 128, k, { Z: A.Z, leave: o.leave, arrive: o.arrive }) + `<text x="${ax}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="${BLUE}">A  ${cap1(A.name)}</text>`;
  if (two) {
    s += atomG(B.rings, bx, 128, k, { Z: B.Z }) + `<text x="${bx}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="${AMBER}">B  ${cap1(B.name)}</text>`;
    s += `<line x1="${ax + 80}" y1="128" x2="${bx - 80}" y2="128" stroke="#9fb3c8" stroke-width="2" stroke-dasharray="5 5"/>`;
    if (o.share !== undefined) { const px = (ax + 80 + (bx - ax - 160) * o.share).toFixed(1); s += `<circle cx="${px}" cy="128" r="10" fill="#1d5fa8" stroke="#fff" stroke-width="2"/><text x="${px}" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="#1d5fa8">shared electron</text>`; }
    else if (o.noShare) s += `<text x="250" y="122" text-anchor="middle" font-size="12" fill="#6a7787">no pull</text>`;
  } else if (o.pull !== undefined) { const w = 2 + 7 * o.pull, x0 = 250 + 118, x1 = 250 + 62; s += `<circle cx="${x0 + 8}" cy="128" r="5" fill="#1d5fa8"/><line x1="${x0}" y1="128" x2="${x1}" y2="128" stroke="#1d5fa8" stroke-width="${w.toFixed(1)}"/><polygon points="${x1 + 2},${128 - w / 2 - 5} ${x1 - 10},128 ${x1 + 2},${128 + w / 2 + 5}" fill="#1d5fa8"/><text x="${x0 + 8}" y="152" text-anchor="middle" font-size="11" fill="#1d5fa8">loose electron</text><text x="${(x0 + x1) / 2}" y="${118 - w / 2}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d5fa8">pull ${A.en.toFixed(2)}</text>`; }
  else if (o.nopull) s += `<circle cx="${250 + 126}" cy="128" r="5" fill="#1d5fa8"/><text x="${250 + 70}" y="118" text-anchor="middle" font-size="11" fill="#6a7787">no pull</text>`;
  return s + "</svg>";
}
function dotSvg(sym, counts, o = {}) {   // the dot-symbol builder: the symbol in the middle, a pad on each side; a pad shows 0, 1 or 2 dots
  const pads = [[110, 24, 60, 40], [172, 70, 40, 60], [110, 136, 60, 40], [8, 70, 40, 60]], P = ["top", "right", "bottom", "left"], dots = (i, c) => {
    const [x, y, w, hh] = pads[i], horiz = i % 2 === 0, pts = c === 1 ? [0.5] : c === 2 ? [0.3, 0.7] : [];
    return pts.map((t) => `<circle cx="${horiz ? x + w * t : x + w / 2}" cy="${horiz ? y + hh / 2 : y + hh * t}" r="6" fill="#1e2630" pointer-events="none"/>`).join("");
  };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" role="img" aria-label="Dot symbol for ${sym}" style="width:${o.w || 220}px;height:${o.h || 200}px"><rect width="220" height="200" fill="var(--stage,#f4f7fb)" rx="8"/>`;
  s += `<text x="110" y="118" text-anchor="middle" font-size="44" font-weight="700" fill="#1e2630" font-family="Georgia,serif">${sym}</text>`;
  pads.forEach(([x, y, w, hh], i) => { const m = o.marks && o.marks[i]; s += `<rect ${o.edit ? `class="abPad" id="abPad_${P[i]}" data-i="${i}" tabindex="0" role="button" aria-label="${P[i]} side, ${counts[i]} dots"` : ""} x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="${m === "ok" ? "rgba(31,157,85,.18)" : m === "bad" ? "rgba(217,72,15,.18)" : "rgba(42,111,181,.08)"}" stroke="${m === "ok" ? "#1f9d55" : m === "bad" ? RED : "#9fb3c8"}" stroke-dasharray="${o.edit ? "4 3" : "0"}" ${o.edit ? 'style="cursor:pointer"' : ""}/>${dots(i, counts[i])}`; });
  return s + "</svg>";
}
// ---------- teaching pictures ----------
const svgWrap = (w, hh, body, alt) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hh}" role="img" aria-label="${alt}" style="width:100%;max-width:${w}px"><rect width="${w}" height="${hh}" fill="#f4f7fb" rx="8"/>${body}</svg>`;
// why we do each move: a before and after picture for Remove, Add and the pull test
function explainSvg(kind) {
  const T = (x, y, t, c = "#1e2630", sz = 12, w = 600) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" font-weight="${w}" fill="${c}">${t}</text>`;
  const arrow = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#1d5fa8" stroke-width="3"/><polygon points="${x2 + 8},${y} ${x2 - 2},${y - 6} ${x2 - 2},${y + 6}" fill="#1d5fa8"/>`;
  if (kind === "pull") { const a = L.atom(11), b = L.atom(17);
    return svgWrap(440, 130, atomG(a.rings, 70, 62, 0.5, { Z: 11 }) + atomG(b.rings, 370, 62, 0.5, { Z: 17 }) + `<line x1="120" y1="62" x2="320" y2="62" stroke="#9fb3c8" stroke-dasharray="5 5"/><circle cx="268" cy="62" r="8" fill="#1d5fa8"/>` + arrow(262, 300, 40) + T(70, 116, "Na: EN 0.93, weak pull") + T(370, 116, "Cl: EN 3.16, strong pull") + T(220, 30, "tug of war for the shared electron", "#1d5fa8", 12, 700), "Two atoms pulling on a shared electron");
  }
  const A = kind === "remove" ? L.atom(11) : L.atom(17);
  const after = kind === "remove" ? [2, 8] : [2, 8, 8], pa = kind === "remove" ? "outer shell now 8 of 8: full, stable" : "outer shell now 8 of 8: full, stable", pb = kind === "remove" ? "outer shell was 1 of 8" : "outer shell was 7 of 8";
  return svgWrap(440, 130, atomG(A.rings, 70, 62, 0.5, { Z: A.Z }) + arrow(150, 215, 62) + atomG(after, 320, 62, 0.5, { Z: A.Z }) + T(70, 120, pb) + T(320, 120, pa) + T(183, 50, kind === "remove" ? "lose 1" : "gain 1", "#1d5fa8", 12, 700), kind === "remove" ? "Sodium loses one electron and has a full outer shell" : "Chlorine gains one electron and has a full outer shell");
}
// EN bars for two atoms; gap draws the difference
function enChart(a, b, gap) {
  const X = (v) => 40 + (v / 4) * 300, row = (at, y, col) => `<text x="8" y="${y + 15}" font-size="14" font-weight="700" fill="#1e2630">${at.sym}</text><rect x="40" y="${y}" width="${(X(at.en) - 40).toFixed(0)}" height="22" rx="4" fill="${col}"/><text x="${(X(at.en) + 6).toFixed(0)}" y="${y + 16}" font-size="13" font-weight="700" fill="#1e2630">${en2(at)}</text>`;
  const lo = Math.min(a.en, b.en), hi = Math.max(a.en, b.en); let body = row(a, 8, "#4f9bd9") + row(b, 40, AMBER_DOT);
  if (gap) body += `<line x1="${X(lo)}" y1="76" x2="${X(hi)}" y2="76" stroke="${RED}" stroke-width="3"/><line x1="${X(lo)}" y1="70" x2="${X(lo)}" y2="82" stroke="${RED}" stroke-width="2"/><line x1="${X(hi)}" y1="70" x2="${X(hi)}" y2="82" stroke="${RED}" stroke-width="2"/><text x="${((X(lo) + X(hi)) / 2).toFixed(0)}" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="${RED}">difference ${hi.toFixed(2)} − ${lo.toFixed(2)} = ${L.bondDiff(a, b).toFixed(2)}</text>`;
  return svgWrap(420, gap ? 112 : 72, body, `EN bars for ${a.name} and ${b.name}`);
}
// what the difference means: the two rows of the rule on one number line, plus where the shared electron sits
function behaviorSvg(diff) {
  const X = (v) => 20 + (Math.min(v, 3.5) / 3.5) * 420, seg = (v0, v1, y, col, t, tc = "#1e2630") => `<rect x="${X(v0)}" y="${y}" width="${X(v1) - X(v0)}" height="24" fill="${col}"/><text x="${((X(v0) + X(v1)) / 2).toFixed(0)}" y="${y + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="${tc}">${t}</text>`;
  let b = `<text x="230" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#1e2630">EN difference</text>` + seg(0, 0.4, 24, "#bfe6c9", "even") + seg(0.4, 3.5, 24, "#ffe3a3", "two nonmetals: shares unevenly") + seg(0, 1, 54, "#e6eaef", "metal: no handover") + seg(1, 3.5, 54, "#f4b9a6", "metal and nonmetal: hands an electron over");
  [0, 0.4, 1, 2, 3].forEach((v) => { b += `<text x="${X(v)}" y="96" text-anchor="middle" font-size="10" fill="#556372">${v}</text><line x1="${X(v)}" y1="80" x2="${X(v)}" y2="86" stroke="#556372"/>`; });
  if (diff != null) b += `<polygon points="${X(diff)},84 ${X(diff) - 6},96 ${X(diff) + 6},96" fill="${RED}"/><text x="${X(diff)}" y="110" text-anchor="middle" font-size="11" font-weight="700" fill="${RED}">${diff.toFixed(2)}</text>`;
  const pic = (cx, off, t, extra) => `<circle cx="${cx - 30}" cy="150" r="14" fill="#c9d3de"/><circle cx="${cx + 30}" cy="150" r="14" fill="#c9d3de"/><circle cx="${cx + off}" cy="150" r="5" fill="#1d5fa8"/><text x="${cx}" y="180" text-anchor="middle" font-size="11" font-weight="700" fill="#1e2630">${t}</text>${extra || ""}`;
  b += pic(80, 0, "shares evenly") + pic(230, 16, "shares unevenly") + pic(380, 34, "hands it over", `<text x="${380 + 30}" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="${RED}">−</text><text x="${380 - 30}" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="${RED}">+</text>`);
  return svgWrap(460, 192, b, "What the EN difference means");
}
// a small movable calculator: + − × ÷ = C, drag the title bar
export function calcPanel(host, onClose) {
  let cur = "0", acc = null, op = null, fresh = true; const disp = h("input", { id: "abCalcDisp", readonly: "", value: "0", "aria-label": "Calculator display", style: "width:100%;box-sizing:border-box;text-align:right;font:700 20px system-ui,sans-serif;margin-bottom:4px" });
  const show = () => { disp.value = cur; }, run = () => { const a = Number(acc), b = Number(cur); const v = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : op === "÷" ? (b ? a / b : NaN) : b; cur = Number.isFinite(v) ? String(+v.toFixed(8)) : "error"; };
  const press = (k) => { if (cur === "error" && k !== "C") return; if (k === "C") { cur = "0"; acc = null; op = null; fresh = true; } else if (/[0-9.]/.test(k)) { if (fresh) { cur = k === "." ? "0." : k; fresh = false; } else if (!(k === "." && cur.includes("."))) cur += k; } else if (k === "=") { if (op) { run(); acc = null; op = null; fresh = true; } } else { if (op && !fresh) run(); acc = cur; op = k; fresh = true; } show(); };
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"], grid = h("div", { style: "display:grid;grid-template-columns:repeat(4,1fr);gap:3px" }, ...keys.map((k) => h("button", { type: "button", class: "abCalcKey", "data-k": k, style: "padding:6px 0;font:700 16px system-ui,sans-serif", onclick: () => press(k) }, k)), h("button", { type: "button", id: "abCalcC", style: "grid-column:1 / 5;padding:4px", onclick: () => press("C") }, "Clear"));
  const bar = h("div", { id: "abCalcBar", style: "cursor:move;font-weight:700;margin:-6px -8px 6px;padding:4px 8px;background:#dfe7f0;border-radius:8px 8px 0 0;display:flex;justify-content:space-between;touch-action:none" }, "Calculator ", h("button", { type: "button", id: "abCalcX", "aria-label": "Close calculator", style: "border:0;background:transparent;font-weight:700", onclick: () => { box.hidden = true; onClose(); } }, "✕"));
  const box = h("div", { id: "abCalc", hidden: "", style: "position:absolute;right:16px;top:70px;width:180px;z-index:8;background:#fff;color:#1e2630;border:2px solid #8fa0b3;border-radius:10px;padding:6px 8px;box-shadow:0 4px 14px #0005" }, bar, disp, grid);
  let drag = null; bar.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; const r = box.getBoundingClientRect(), hr = host().getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, hr }; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener("pointermove", (e) => { if (!drag) return; const hr = host().getBoundingClientRect(), sc = hr.width / host().offsetWidth || 1; box.style.left = Math.max(0, Math.min((e.clientX - hr.left - drag.dx) / sc, host().offsetWidth - 180)) + "px"; box.style.top = Math.max(0, Math.min((e.clientY - hr.top - drag.dy) / sc, host().offsetHeight - 60)) + "px"; box.style.right = "auto"; });
  bar.addEventListener("pointerup", () => { drag = null; });
  return box;
}

export const CSS = `.abRoot{display:grid;grid-template-columns:262px 1fr;grid-template-rows:352px 1fr;gap:8px 12px;height:620px;position:relative;font-size:13px}.abRoot h3{margin:0 0 4px;font-size:13px}
.abLeft{grid-row:1 / 3;overflow:auto;padding-right:2px}.abMain{display:flex;flex-direction:column;gap:4px;min-width:0}.abPicBox{height:215px;position:relative;border-radius:10px;overflow:hidden;flex:none}.abPicBox>*{width:100%;height:100%}.abPicBox canvas{display:block;background:#0b1020}
.abRoot .abEmpty{display:flex;align-items:center;justify-content:center;border:1px dashed #9fb3c8;border-radius:10px;color:#6a7787;text-align:center;padding:14px}
.abMsg{margin:0;font-size:12px;font-weight:600;min-height:16px}.abMsg.ok{color:#58d68d}.abMsg.no{color:#ffb454}
.abTab{display:grid;grid-template-columns:18px repeat(8,1fr);gap:2px;align-items:center}.abTab .gl,.abTab .pl{font-size:10px;color:#6a7787;text-align:center}.abTab button{padding:0;min-height:32px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;background:#fff;border:1px solid #c9d3de;border-radius:5px;color:#1e2630}
.abTab button b{font-size:13px}.abTab button small{font-size:8.5px;opacity:.7}.abTab button.num small{font-size:9.5px;opacity:1;font-weight:700}.abTab button.on{outline:3px solid ${BLUE};z-index:1}.abTab button.onB{outline:3px dashed ${AMBER};z-index:1}.abTab button:disabled{opacity:.45}
.abRow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}.abRow button[aria-pressed=true]{background:#f6d88f;border-color:${AMBER};font-weight:700}.abRoot input[type=range]{width:100%}.abTool{margin:8px 0;padding:6px 8px;border:1px solid #c9d3de;border-radius:8px;background:#f7fafd;color:#1e2630}.abTool h3{color:#1e2630}
.abRead{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 14px}.abRead>div{min-width:0}.abBars{display:grid;grid-template-columns:54px 1fr 38px;gap:2px 6px;align-items:center;font-size:12px}.abBars .bar{height:11px;background:#e3e9f0;border-radius:3px;overflow:hidden}.abBars .bar i{display:block;height:100%;background:#4f9bd9}.abBars.B .bar i{background:${AMBER_DOT}}.abBars em{font-style:normal;color:#8a97a6;font-size:11px;grid-column:2 / 4}.abBars b.v{font-size:12px;text-align:right}
.abStep{grid-column:2;border:1px solid var(--line);border-radius:10px;padding:8px 12px;overflow:auto;position:relative}.abStep h3{font-size:14px}.abNote{font-size:12px;opacity:.9;margin:3px 0}
.abPM{margin:5px 0;font-weight:600}.abPM.ok{color:#58d68d}.abPM.no{color:#ffb454}.abOpt{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0}.abCard{border:2px solid #c9d3de;border-radius:10px;padding:4px 10px;background:#f7fafd;cursor:pointer;color:#1e2630;text-align:center;font-weight:600}.abCard[aria-pressed=true]{border-color:${BLUE};box-shadow:0 0 0 2px ${BLUE}}
.abLock{position:absolute;inset:0;background:#0f1620;color:#fff;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;border-radius:10px}.abLock[hidden]{display:none}.abLock h2{font-size:26px;margin:0}.abLock .pin{font-size:20px;width:7em;text-align:center}.abLock .pesMsg{color:#ffb4a8}
.abRoot .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.abRoot textarea{width:100%;height:64px;font:14px system-ui,sans-serif;background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:6px}.abNb{border-collapse:collapse;font-size:11.5px}.abNb th,.abNb td{border:1px solid #c9d3de;padding:2px 6px;text-align:center}
.abRoot input[type=text],.abRoot input[type=number]{background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:4px 6px;font:600 15px system-ui,sans-serif}.abWhy{font-size:12.5px;font-style:italic;margin:3px 0;color:#34495e}.abBig2{font-size:15px;font-weight:600;margin:6px 0}.abStepNo{font-size:11px;opacity:.75;margin:0}.abFitb{line-height:2.1}.abFitb select{font:600 13px system-ui,sans-serif;background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:2px 4px}.abExpl svg{display:block}.abTick{display:inline-block;margin-right:12px}.abTick.on{color:#58d68d;font-weight:700}.abBig{font-size:18px;font-weight:700;margin:4px 0}`;

export function create(ctx) {
  const { lab, S, log, say, onChange } = ctx, U = lab.ui, A = lab.arrows, G = () => S.flame, $ = (id) => document.getElementById(id);
  const LEN = L.lengthOf(lab, location.search), god = () => ctx.isKey(), gate = () => god() || ctx.isDemo();
  const live = () => ["lab", "postlab", "done"].includes(S.stage) || ctx.isDemo();
  const ev = (t, d) => { if (!ctx.isDemo()) log.add(t, d); }, changed = () => { if (!ctx.isDemo()) onChange(); };
  const isOpen = () => { const d = $("dlgNotebook"); return !!(d && d.open); };
  const seed = () => String(ctx.studentKey() || "anon") + "|" + (lab.id || "");
  const qOf = (type) => L.question(type, G().cp[type].n, seed());
  const atomOf = (z) => (z ? L.atom(z) : null), nowRings = () => G().ringsA || atomOf(G().A).rings;
  const redoType = () => L.CK_TYPES.find((t) => G().cp[t].redo) || null, blocked = () => !!G().lock || !!redoType();
  const key2 = (a, b) => Math.min(a, b) + "-" + Math.max(a, b), cmpHas = (k) => G().cmp.some((c) => c.key === k);
  const triedOf = (z) => G().tried[z] || (G().tried[z] = {}), measOf = (z) => G().meas[z] || (G().meas[z] = { lets: false, pulls: false });

  // ---------- which step ----------
  const dotsDone = () => DOT_ORDER.every((k) => G().dots[k].ok && G().dots[k].compared && G().dots[k].next);
  const freeN = () => Object.entries(G().tried).filter(([z, t]) => ![11, 17, 10].includes(+z) && (t.tugOk || t.tugNo || t.addOk || t.addFull)).length;
  const goals = () => L.sandboxGoals(G().rec), findingOk = () => !!G().findingDone, eDone = () => Object.values(goals()).every(Boolean) && findingOk();
  function stepId() {
    const g = G(), t = (z) => g.tried[z] || {};
    if (g.jump && god() && !ctx.isDemo()) return g.jump;   // teacher QA: show this part whatever the student state is
    if (!g.picked.includes(11)) return "a1"; if (!t(11).tugOk) return "a2"; if (!t(17).addOk) return "a3"; if (!(t(10).addFull)) return "a4"; if (freeN() < 1) return "a5";
    if (!cmpHas("11-17")) return "b1"; if (!cmpHas("11-19")) return "b2"; if (g.cmp.length < 3) return "b3"; if (!g.cp.trend.passed) return "cp1";
    if (!dotsDone()) return "c"; if (!g.cp.dots.passed) return "cp2"; if (g.en.page < 3) return "d"; if (!g.cp.bond.passed) return "cp3"; if (!eDone()) return "e"; return "done";
  }
  const stepIdx = () => STEPS.indexOf(stepId()), shown = (tool) => gate() || stepIdx() >= { tug: 1, add: 2, pull: 1, slotB: 5, map: 7, rec: 13 }[tool];
  const enMode = () => gate() || stepIdx() >= STEPS.indexOf("d");   // from Part D the table and the bars show the EN numbers
  function questState() {
    const g = G(), t = (z) => g.tried[z] || {}, gl = goals();
    return { a_pick: g.picked.includes(11), a_tug: !!t(11).tugOk, a_add: !!t(17).addOk, a_ne: !!t(10).addFull, a_free: freeN() >= 1, b_cmp1: cmpHas("11-17"), b_cmp2: cmpHas("11-19"), b_free: g.cmp.length >= 3, _b_free: Math.min(3, g.cmp.length),
      cp1: g.cp.trend.passed, c_dots: dotsDone(), _c_dots: DOT_ORDER.filter((k) => g.dots[k].ok && g.dots[k].compared && g.dots[k].next).length, cp2: g.cp.dots.passed, d_en: g.en.page >= 3, cp3: g.cp.bond.passed,
      e_goals: Object.values(gl).every(Boolean), _e_goals: Object.values(gl).filter(Boolean).length, e_finding: findingOk(), handed: g.handed, t_help: g.hovHelp };
  }

  // ---------- actions ----------
  let anim = null, pullShown = null, cloudOn = false, cloudT = 0, msg = { text: "", ok: true }, dirty = true;
  const say2 = (text, ok = true) => { msg = { text, ok }; dirty = true; };
  const cloudOk = () => !!(window.AtomCloud && window.TrendsData && window.TrendsData.BY);
  function allowPick() { return true; }   // any atom is open at any step; the arrows and the step text name the one to use
  function setBench(z, slot) { const g = G(); if (slot === "A") { g.A = z; g.ringsA = null; g.moved = null; pullShown = null; anim = null; } else g.B = z; if (slot === "A" && !g.picked.includes(z)) g.picked.push(z); if (g.B) cloudOn = false; }
  function pick(z, slot) {
    const g = G(); slot = slot || g.slot; if (!live() || blocked() || !L.ZS.includes(z)) return false;
    if (!allowPick(z, slot)) { say(U.useNamed, "warn"); return false; }
    if (slot === "B" && !shown("slotB")) return false;
    setBench(z, slot); ev("ab_pick", { Z: z, slot, step: stepId() }); say2(""); render(); changed(); return true;
  }
  function setSlot(s) { if (!shown("slotB") && s === "B") return; G().slot = s; render(); }
  function checkCmp() {
    const g = G(); if (!g.A || !g.B || g.A === g.B) return; const a = atomOf(g.A), b = atomOf(g.B), k = key2(g.A, g.B);
    if (!(measOf(g.A).pulls && measOf(g.B).pulls) || g.cmp.some((c) => c.key === k)) return;
    g.cmp.push({ key: k, kind: L.pairKind(a, b) }); ev("ab_compare", { A: g.A, B: g.B, kind: L.pairKind(a, b) });
  }
  function tugGo() {   // Remove an electron: the force must beat that atom's hold
    const g = G(); if (!live() || blocked() || !g.A || g.moved || !shown("tug")) return; const a = atomOf(g.A), lv = g.tug / 1000, ok = L.tugLeaves(a, lv), t = triedOf(g.A);
    ev("ab_tug", { Z: g.A, level: +lv.toFixed(3), ok });
    if (!ok) { t.tugNo = (t.tugNo || 0) + 1; say2(U.tugNo, false); render(); changed(); return; }
    t.tugOk = true; measOf(g.A).lets = true; g.ringsA = L.tug(a); g.moved = "tug"; anim = { kind: "tug", t: 0, before: a.rings }; const st = L.ringState(g.ringsA);
    say2(fmt(U.tugYes, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : U.notFullWord }), st.full); render(); changed();
  }
  function addGo() {
    const g = G(); if (!live() || blocked() || !g.A || g.moved || !shown("add")) return; const a = atomOf(g.A), r = L.addOne(a), t = triedOf(g.A); ev("ab_add", { Z: g.A, ok: !!r });
    if (!r) { t.addFull = true; say2(U.addFull, false); render(); changed(); return; }
    t.addOk = true; g.ringsA = r; g.moved = "add"; anim = { kind: "add", t: 0 }; const st = L.ringState(r); say2(fmt(U.addYes, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : U.notFullWord }), st.full); render(); changed();
  }
  function putBack() { const g = G(); if (!g.moved) return; g.ringsA = null; g.moved = null; anim = null; say2(""); render(); }
  function pullGo() {   // measures every loaded atom; with two loaded the shared electron moves toward the stronger pull
    const g = G(); if (!live() || blocked() || !g.A || !shown("pull")) return; const a = atomOf(g.A), p = L.pullBar(a); measOf(g.A).pulls = true; if (g.B) measOf(g.B).pulls = true; anim = { kind: "pull", t: 0 }; pullShown = { Z: g.A, p };
    ev("ab_pull", { Z: g.A, B: g.B, pull: p }); say2(g.B ? fmt(U.pullPair, { name: cap1(atomOf(g.A).en != null && atomOf(g.B).en != null && atomOf(g.B).en > atomOf(g.A).en ? atomOf(g.B).name : atomOf(g.A).name) }) : p == null ? U.pullNone : U.pullYes, g.B ? true : p != null); checkCmp(); render(); changed();
  }
  function recordRow() {
    const g = G(); if (!live() || blocked() || !g.A || !shown("rec")) return false; const m = measOf(g.A); if (!m.pulls || g.rec.some((r) => r.Z === g.A) || g.rec.length >= 12) return false;
    g.rec.push(L.rowOf(atomOf(g.A))); ev("ab_record", { Z: g.A }); render(); changed(); return true;
  }
  function toggleCloud() { if (!cloudOk() || G().B) return; cloudOn = !cloudOn; cloudT = 0; dirty = true; render(); }
  // ----- Part C: dot symbols -----
  const sideClick = (arr, i) => { arr[i] = (arr[i] + 1) % 3; };
  function dotPad(k, i) { const d = G().dots[k]; if (blocked()) return; sideClick(d.counts, i); d.ok = false; d.compared = false; d.hint = ""; render(); changed(); }
  function checkDots(k) {
    const g = G(), d = g.dots[k], v = atomOf(DOT_Z[k]).valence, ok = L.gradeDots(v, d.counts), code = ok ? null : L.diagnoseDots(v, d.counts);
    d.tries++; d.ok = ok; d.hint = ok ? "" : U["dotsHint_" + code]; d.att.push({ counts: d.counts.slice(), ok, code }); ev("ab_dots", { el: k, counts: d.counts.slice(), ok, code }); render(); changed();
  }
  function compareDots(k) { const d = G().dots[k]; if (!d.ok) return; d.compared = true; ev("ab_dots_compare", { el: k }); render(); changed(); }
  // ----- Part D: a short guided look at EN numbers (no lock; every try is logged) -----
  function enGo0() { const e = G().en; if (e.page !== 0) return; e.page = 1; ev("ab_en_page", { page: 1 }); render(); changed(); }
  function enCheck1(val) {
    const e = G().en, item = { type: "bond", A: 6, B: 8, ans: { diff: L.bondDiff(atomOf(6), atomOf(8)), kind: "uneven" } }; if (e.page !== 1) return; e.val = String(val); e.tries++;
    const ok = L.gradeAnswer(item, { diff: e.val, kind: "uneven" }); e.att.push({ val: e.val, ok }); ev("ab_en_diff", { val: e.val, ok });
    if (ok) { e.ok1 = true; e.hint = ""; e.page = 2; } else e.hint = U["enHint_" + L.diagnose(item, { diff: e.val, kind: "uneven" })]; render(); changed();
  }
  function enCheck2(kind) {
    const e = G().en; if (e.page !== 2) return; e.pick = kind; e.pickTries++; const ok = kind === L.bondKind(atomOf(7), atomOf(17)); ev("ab_en_kind", { kind, ok });
    if (ok) { e.page = 3; e.pickHint = ""; } else e.pickHint = U.enKindHint; render(); changed();
  }
  // ----- checkpoints: three right in a row, a hint after a miss that never gives the answer, three misses lock (shared/virtual-lab/checkpoint.js) -----
  let cpNote = null, trendPick = { z: 0, reason: "" }, coachPage = 0, calcOpen = false;
  const curType = () => redoType() || CP_OF[stepId()] || null;
  function submit(type, attempt) {
    const g = G(); if (!live() || g.lock || curType() !== type) return; const t = g.cp[type], item = qOf(type), ok = L.gradeAnswer(item, attempt), code = ok ? null : L.diagnose(item, attempt);
    t.att.push({ n: t.n, p: type === "trend" ? { prop: item.prop, A: item.A, B: item.B } : type === "bond" ? { A: item.A, B: item.B } : { Z: item.Z }, ok, hint: code, at: new Date().toISOString() }); ev("ab_attempt", { type, n: t.n, answer: attempt, ok, code, redo: t.redo });
    const r = CK.grade(t, ok); trendPick = { z: 0, reason: "" }; if (type === "dots") g.cpDots = [0, 0, 0, 0]; if (type === "bond") g.cpKind = "";
    if (r === "right") cpNote = { type, ok: true, text: `${U.cpRight} ${fmt(U.cpRow, { s: t.streak, n: t.need })}` };
    else if (r === "pass") { cpNote = { type, ok: true, text: U.cpPass }; ev("ab_pass", { type }); }
    else { cpNote = { type, ok: false, text: `${U.cpMiss} ${U["cpHint_" + code]} ${U.cpNew}` }; if (r === "lock") { lockNow(type, "misses"); return; } }
    render(); changed();
  }
  function lockNow(type, reason) {
    const g = G(); if (g.lock) return; if (god() && !ctx.isDemo()) { say("Teacher key: a student's screen would lock here.", "warn"); return; }
    g.lock = CK.lockInfo(type, reason, stepId()); g.cp[type].atCp = CP_OF[stepId()] === type; if (reason === "help") g.cp[type].helps++;
    g.locks.push({ type, reason, step: stepId(), at: g.lock.at, unlockedAt: null }); ev("ab_lock", { type, reason }); if (!ctx.isDemo()) CK.mirrorSet(lab.id, g.lock, S.student); render(); changed();
  }
  function helpNow() { if (!live() || G().lock) return; const g = G(); g.helps.push({ step: stepId(), at: new Date().toISOString() }); ev("ab_help", { step: stepId() }); lockNow(LOCK_TYPE[stepId()], "help"); }
  function tryUnlock(code) { const ok = CK.codeOk(code); ev("ab_unlock_try", { ok }); if (ok) realUnlock(); return ok; }
  function realUnlock() {
    const g = G(), L0 = g.lock; if (!L0) return; CK.unlockTrack(g.cp[L0.type]); g.cp[L0.type].need = CK.REDO_NEED * 2; g.coached[L0.type] = false; coachPage = 0; const last = [...g.locks].reverse().find((x) => !x.unlockedAt); if (last) last.unlockedAt = new Date().toISOString();
    g.lock = null; cpNote = null; ev("ab_unlock", { type: L0.type }); if (!ctx.isDemo()) CK.mirrorClear(lab.id); render(); changed();
  }
  function ensureLockMirror() { if (ctx.isDemo() || G().lock || S.stage !== "lab") return; const m = CK.mirrorGet(lab.id); if (m) { G().lock = { type: m.type, reason: m.reason, step: stepId(), at: m.at }; G().locks.push({ type: m.type, reason: m.reason, step: stepId(), at: m.at, unlockedAt: null, restored: true }); } }
  const ready = () => god() || (stepId() === "done" && !G().lock);
  const handIn = () => { const g = G(); if (!live() || !ready()) return; g.handed = true; ev("ab_handin", {}); changed(); ctx.closeNotebook(); ctx.finish(); };

  // ---------- drawing ----------
  const els = {}; let styleOn = false, sig = "", lastG = null;
  function bars(slot, at) {
    const m = measOf(at.Z), pv = L.pullBar(at), showPull = m.pulls || enMode(), row = (lab2, v, txt, on) => [h("span", {}, lab2), on ? h("div", { class: "bar" }, h("i", { style: `width:${Math.round(v * 100)}%` })) : h("em", {}, U.notYet), on ? h("b", { class: "v" }, txt) : null];
    return h("div", { class: "abBars " + slot }, h("b", {}, `${slot}: ${at.sym}`), h("span", {}), h("span", {}), ...row(U.sizeWord, L.sizeBar(at), String(at.r), true), ...(pv == null && showPull ? [h("span", {}, U.pullsWord), h("em", {}, U.noneWord)] : row(U.pullsWord, pv || 0, en2(at), showPull)));
  }
  function drawPics() {
    const g = G(), a = atomOf(g.A), b = atomOf(g.B); if (!els.picBox) return; dirty = false;
    const o = { alt: a ? `${a.name} atom${b ? " and " + b.name + " atom" : ""}` : "" }; let rgA = a ? nowRings() : [];
    if (a && anim && anim.kind === "tug" && anim.t < 1) { rgA = anim.before; o.leave = anim.t; } else if (a && anim && anim.kind === "add" && anim.t < 1) o.arrive = anim.t;
    o.rgA = rgA;
    if (a && b && measOf(g.A).pulls && measOf(g.B).pulls && !g.moved) { if (a.en == null || b.en == null) o.noShare = true; else { const f = b.en / (a.en + b.en), t = anim && anim.kind === "pull" ? Math.min(1, anim.t * 1.6) : 1; o.share = 0.5 + (f - 0.5) * t; } }
    if (a && !b && pullShown && pullShown.Z === g.A && !g.moved) { if (pullShown.p == null) o.nopull = true; else o.pull = pullShown.p * (anim && anim.kind === "pull" ? Math.min(1, anim.t * 2) : 1); }
    const cloud = !!(a && !b && cloudOn && cloudOk());
    els.svgBox.style.display = cloud ? "none" : ""; els.canvas.style.display = cloud ? "" : "none"; els.empty.style.display = a ? "none" : "";
    els.svgBox.innerHTML = a ? pairSvg(a, b, o) : ""; els.cloudBtn.hidden = !(a && !b && cloudOk()); els.cloudBtn.textContent = cloudOn ? U.cloudOff : U.cloudOn; els.cloudNote.hidden = !cloud;
    const st = a ? L.ringState(rgA) : null; els.meterTxt.textContent = st ? fmt(U.meter, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : "" }) : "";
    els.msg.textContent = msg.text; els.msg.className = "abMsg " + (msg.text ? (msg.ok ? "ok" : "no") : "");
    els.bars.replaceChildren(...[a && bars("A", a), b && bars("B", b)].filter(Boolean));
  }
  function drawCloud() {
    const a = atomOf(G().A); if (!a || !cloudOn || !cloudOk() || !els.canvas.getContext) return; const c = els.canvas, w = c.clientWidth || 500, hh = c.clientHeight || 222; if (c.width !== w) c.width = w; if (c.height !== hh) c.height = hh;
    const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); try { window.AtomCloud.draw(g, a.sym, c.width / 2, c.height / 2, Math.min(c.height / 2 - 6, 105), cloudT, { spin: 0.7, tilt: 0.5, q: 0.6 }); } catch (e) { cloudOn = false; }
  }
  function render() {
    if (!els.root) return; const g = G();
    if (enMode() && !g.mapSet && !ctx.isDemo() && !god()) { g.mapSet = true; g.map = "pull"; }
    for (const z of L.ZS) { const c = $("abCell_" + z); if (!c) continue; const at = L.atom(z), m = g.meas[z] || {}; let bg = "", fg = "";
      const showEn = enMode() && g.map === "pull", v = g.map === "size" ? L.sizeBar(at) : (m.pulls || enMode()) ? (L.pullBar(at) == null ? 0 : L.pullBar(at)) : null, seen = g.map === "size" ? shown("map") : v != null;
      if (seen && v != null) { const t = Math.max(0, Math.min(1, v)), a0 = [255, 243, 196], b0 = [217, 72, 15]; bg = `rgb(${a0.map((x, i) => Math.round(x + (b0[i] - x) * t)).join(",")})`; fg = t > 0.6 ? "#fff" : ""; }
      c.style.background = bg; c.style.color = fg; c.classList.toggle("on", g.A === z); c.classList.toggle("onB", g.B === z); c.classList.toggle("num", showEn); c.setAttribute("aria-label", at.name); c.querySelector("small").textContent = showEn ? en2(at) : String(z);
      c.disabled = !live() || blocked() || !allowPick(z, g.slot); }
    for (const s of SLOTS) { const b = $("abSlot_" + s); if (b) b.setAttribute("aria-pressed", String(g.slot === s)); }
    els.slotRow.hidden = !shown("slotB"); els.mapRow.hidden = !shown("map"); els.tugTool.hidden = !shown("tug"); els.addBtn.hidden = !shown("add"); els.pullBtn.hidden = !shown("pull"); els.recBtn.hidden = !shown("rec"); els.calcBtn.hidden = !enMode(); if (!enMode()) { els.calc.hidden = true; calcOpen = false; } els.clearB.hidden = !(g.B && shown("slotB") && !["d", "cp3"].includes(stepId())); els.notes.textContent = [shown("add") ? U.addNote : "", shown("pull") ? U.pullNote : "", shown("rec") ? U.recNote : ""].filter(Boolean).join(" ");
    for (const m of ["size", "pull"]) { const b = $("abMap_" + m); if (b) b.setAttribute("aria-pressed", String(g.map === m)); }
    const has = !!g.A, off = !live() || blocked(); els.tug.value = g.tug; els.tugRead.textContent = fmt(U.tugRead, { lvl: Math.round(g.tug / 10) });
    els.tugBtn.disabled = off || !has || !!g.moved; els.addBtn.disabled = off || !has || !!g.moved; els.pullBtn.disabled = off || !has; els.backBtn.hidden = !g.moved; els.recBtn.disabled = off || !has || !(g.A && measOf(g.A).pulls) || g.rec.some((r) => r.Z === g.A);
    els.tug.disabled = off; els.help.disabled = !live() || !!g.lock; els.close.hidden = !!g.lock; drawPics();
    if (sigNow() !== sig) renderStep(); renderLock();
  }
  function renderLock() {
    const g = G(), Lk = g.lock, d = $("dlgNotebook"); if (!els.lock) return; els.lock.hidden = !Lk; if (d && !ctx.isDemo()) { if (Lk) d.setAttribute("data-gate", ""); else d.removeAttribute("data-gate"); }
    if (!Lk) { els.lock.dataset.at = ""; return; } if (els.lock.dataset.at === Lk.at) return; els.lock.dataset.at = Lk.at;
    els.lock.replaceChildren(...CK.lockScreen(Lk, { head: U.lockHead, miss: U.lockMiss, help: U.lockHelp, body: U.lockBody, word: U.unlockWord, wrong: U.pinWrong }, { pin: "abPin", go: "abPinGo", msg: "abPinMsg" }, () => tryUnlock(CK.todayCode())));
  }
  // ---------- step card ----------
  const sigNow = () => { const g = G(); return [stepId(), !!g.lock, redoType(), g.cp.trend.n, g.cp.dots.n, g.cp.bond.n, g.cp.trend.streak, g.cp.dots.streak, g.cp.bond.streak, cpNote && cpNote.text, JSON.stringify(g.dots), JSON.stringify(g.en), g.cpDots.join(""), g.rec.length, coachPage, g.coached.trend, g.coached.dots, g.coached.bond, g.showHow, g.findingDone, g.jump, g.cp.trend.n, g.cp.dots.n, g.cp.bond.n, g.A, g.B, g.moved, Object.keys(g.tried).length, g.cmp.length, g.picked.length].join("|"); };
  function renderStep() {
    const g = G(), st = stepId(), rt = redoType(); if (!els.stepCard) return; const kids = [];
    const coachT = g.lock ? "" : rt && !g.coached[rt] ? rt : g.showHow;
    if (coachT) kids.push(...coachBody(coachT));
    else if (rt && !g.lock) kids.push(h("h3", {}, fmt(U.redoNote, { n: g.cp[rt].need })), ...cpBody(rt));
    else if (CP_OF[st]) kids.push(h("h3", {}, lab.steps[st]), whyLine(st), ...cpBody(CP_OF[st]));
    else if (st === "c") kids.push(...dotsBody());
    else if (st === "d") kids.push(...enBody());
    else if (st === "e") kids.push(...eBody());
    else if (st === "done") kids.push(h("h3", {}, lab.steps.done), h("p", {}, U.handNote), h("div", { class: "row" }, h("button", { id: "abHand", class: "primary", onclick: handIn }, U.handBtn)));
    else kids.push(h("h3", {}, lab.steps[st]), ...partABody(st));
    if (st !== "done") kids.push(h("div", { class: "row", style: "margin-top:8px" }, els.help, h("span", { class: "abNote" }, U.helpNote)));
    if (god() && !ctx.isDemo()) kids.unshift(qaBar());
    els.stepCard.replaceChildren(...kids); sig = sigNow();   // after the bodies: the dots and EN pages load their atoms while they build
  }
  // teacher key only: jump to any part, or get a new checkpoint question, to QA each section and question type
  function jump(id) {
    const g = G(); g.jump = STEPS.includes(id) ? id : ""; const f = fresh();
    if (CP_OF[id]) { g.cp[CP_OF[id]] = CK.track(); g.lock = null; g.cpDots = [0, 0, 0, 0]; g.cpKind = ""; }
    if (id === "c") g.dots = f.dots; if (id === "d") g.en = f.en; if (id === "e") { g.findingDone = false; g.fitb = f.fitb; }
    coachPage = 0; render(); changed();
  }
  function qaBar() {
    const g = G(), sel = h("select", { id: "abJump", "aria-label": "Jump to part" }, h("option", { value: "" }, "Follow the lab"), ...STEPS.map((id) => h("option", { value: id }, (lab.steps[id] || id).replace(/\{[a-z]+\}/g, "…").slice(0, 46))));
    sel.value = g.jump || ""; sel.addEventListener("change", () => jump(sel.value));
    const nxt = h("button", { id: "abNextPart", type: "button", onclick: () => { const i = STEPS.indexOf(g.jump || stepId()); jump(STEPS[Math.min(i + 1, STEPS.length - 1)]); } }, "Next part ▶"), t0 = CP_OF[stepId()], step = (d) => () => { g.cp[t0].n = Math.max(0, g.cp[t0].n + d); dirty = true; render(); }, ans = t0 ? (() => { try { const q = qOf(t0); return JSON.stringify(q.ans ?? "").replace(/"/g, "").slice(0, 70); } catch { return ""; } })() : "";
    const nq = t0 ? [h("button", { id: "abPrevQ", type: "button", onclick: step(-1) }, "◀ Question"), h("b", { id: "abQNo" }, "#" + (g.cp[t0].n + 1)), h("button", { id: "abNewQ", type: "button", onclick: step(1) }, "Question ▶"), h("span", { id: "abQAns", style: "opacity:.8" }, "Answer: " + ans)] : [];
    return h("div", { id: "abQa", class: "row", style: "background:#fff3c4;color:#1e2630;border-radius:8px;padding:4px 8px;margin-bottom:6px;font-size:12px;gap:6px" }, "Teacher QA:", sel, nxt, ...nq);
  }
  const whyLine = (st) => (U["why_" + st] ? h("p", { class: "abWhy" }, U["why_" + st]) : null);
  const EXPL = { a2: "remove", a3: "add", a4: "add", b1: "pull", b2: "pull" };
  function partABody(st) {
    const g = G(), ex = [];
    if (EXPL[st]) { const d = h("div", { class: "abExpl", id: "abExpl" }); d.innerHTML = explainSvg(EXPL[st]); ex.push(h("div", { class: "row", style: "align-items:center" }, d, h("p", { class: "abWhy", style: "flex:1" }, U["expl_" + EXPL[st]]))); }
    else if (whyLine(st)) ex.push(whyLine(st));
    if (st === "b3") ex.push(h("p", { class: "abNote" }, fmt(U.b3Count, { n: Math.min(3, g.cmp.length) })));
    if (st === "a2" && (g.tried[11] || {}).tugNo) ex.push(h("p", { class: "abNote" }, U.a2Again));
    return ex;
  }
  // a worked example for a checkpoint type, one page at a time (shown first after a lock, and on request after two misses)
  function coachBody(type) {
    const g = G(), pages = U["coach_" + type], pg = Math.min(coachPage, pages.length - 1), vis = h("div", { class: "abExpl", id: "abCoachPic", style: "max-width:460px" });
    vis.innerHTML = type === "trend" ? pairSvg(atomOf(11), atomOf(19), { alt: "Sodium and potassium", rgA: atomOf(11).rings }) : type === "dots" ? dotSvg("Mg", L.dotsCanonical(2), { w: 190, h: 170 }) : pg < 2 ? enChart(atomOf(11), atomOf(17), pg >= 1) : behaviorSvg(L.bondDiff(atomOf(11), atomOf(17)));
    const last = pg === pages.length - 1, fin = () => { g.coached[type] = true; g.showHow = ""; ev("ab_coach_done", { type }); render(); changed(); };
    return [h("h3", {}, U.coachHead), h("p", { class: "abNote" }, fmt(U.coachNote, { n: g.cp[type].need })), vis, h("p", { class: "abBig2", id: "abCoachText" }, pages[pg]), h("div", { class: "row" }, pg > 0 ? h("button", { id: "abCoachBack", onclick: () => { coachPage--; sig = ""; render(); } }, U.backWord) : null, last ? h("button", { id: "abCoachGo", class: "primary", onclick: fin }, U.coachGo) : h("button", { id: "abCoachNext", class: "primary", onclick: () => { coachPage++; sig = ""; render(); } }, U.nextBtn))];
  }
  function cpBody(type) {
    const g = G(), t = g.cp[type], item = qOf(type), a = item.Z ? atomOf(item.Z) : null, out = [];
    if (cpNote && cpNote.type === type) out.push(h("p", { class: "abPM " + (cpNote.ok ? "ok" : "no"), role: "status" }, cpNote.text));
    out.push(h("p", { class: "abNote" }, fmt(U.cpRow, { s: t.streak, n: t.need })));
    const trail = (() => { let n = 0; for (let i = t.att.length - 1; i >= 0 && !t.att[i].ok; i--) n++; return n; })();
    if (trail >= 2) out.push(h("button", { id: "abShowHow", type: "button", onclick: () => { g.showHow = type; coachPage = 0; ev("ab_show_how", { type }); sig = ""; render(); } }, U.showHow));
    if (type === "trend") {
      const A1 = atomOf(item.A), B1 = atomOf(item.B), cards = [A1, B1].map((at) => h("button", { type: "button", class: "abCard", id: "abCk_" + at.sym, "aria-pressed": String(trendPick.z === at.Z), onclick: () => { trendPick.z = at.Z; cards.forEach((c, i) => c.setAttribute("aria-pressed", String(trendPick.z === [A1, B1][i].Z))); } }, cap1(at.name)));
      const reasons = ["shells", "protons", "electrons"].map((r) => h("label", { class: "abTick" }, h("input", { type: "radio", name: "abReason", id: "abReason_" + r, value: r, onchange: () => { trendPick.reason = r; } }), " " + U["reason_" + r]));
      out.push(h("p", {}, U["q_" + item.prop]), h("div", { class: "abOpt" }, ...cards), h("div", { class: "abOpt" }, ...reasons), h("button", { id: "abCheck", class: "primary", onclick: () => submit("trend", { ...trendPick }) }, U.cpCheck));
    } else if (type === "dots") {
      const bx = h("div", { id: "abCkDots" }); const redraw = () => { bx.innerHTML = dotSvg(a.sym, g.cpDots, { edit: true }); bx.querySelectorAll(".abPad").forEach((p) => { const f = () => { sideClick(g.cpDots, +p.dataset.i); redraw(); changed(); }; p.addEventListener("click", f); p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); }); };
      redraw(); out.push(h("p", {}, fmt(U.cpDotsQ, { name: cap1(a.name), rings: a.rings.join(", ") })), h("div", { class: "row", style: "align-items:flex-start" }, bx, h("div", {}, h("button", { id: "abClear", onclick: () => { g.cpDots = [0, 0, 0, 0]; redraw(); } }, U.clearBtn), " ", h("button", { id: "abCheck", class: "primary", onclick: () => submit("dots", g.cpDots.slice()) }, U.cpCheck))));
    } else {
      const A1 = atomOf(item.A), B1 = atomOf(item.B); if (g.A !== A1.Z || g.B !== B1.Z) { setBench(A1.Z, "A"); setBench(B1.Z, "B"); dirty = true; }   // the pair sits on the bench so the picture and the table match the question
      const inp = h("input", { id: "abAnswer", type: "text", inputmode: "decimal", autocomplete: "off", style: "width:5em", "aria-label": U.diffWord });
      const kinds = KINDS.map((k) => h("button", { type: "button", class: "abCard", id: "abKind_" + k, "aria-pressed": String(g.cpKind === k), onclick: () => { g.cpKind = k; KINDS.forEach((x) => { const e = $("abKind_" + x); if (e) e.setAttribute("aria-pressed", String(g.cpKind === x)); }); } }, U["kind_" + k]));
      const go = () => submit("bond", { diff: inp.value, kind: g.cpKind }); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      const ref = h("div", { id: "abRef", style: "max-width:460px" }); ref.innerHTML = behaviorSvg(null);
      out.push(h("p", {}, fmt(U.cpBondQ, { a: cap1(A1.name) + (L.roleOf(A1) === "metal" ? " (a metal)" : ""), b: cap1(B1.name) + (L.roleOf(B1) === "metal" ? " (a metal)" : "") })), h("div", { class: "row" }, U.diffWord, inp), h("div", { class: "abOpt" }, ...kinds), h("button", { id: "abCheck", class: "primary", onclick: go }, U.cpCheck), ref);
    }
    return out;
  }
  // Part C: build the dot symbol for each atom, check it, then compare it with the real atom
  function dotsBody() {
    const g = G(), k = DOT_ORDER.find((x) => !(g.dots[x].ok && g.dots[x].compared && g.dots[x].next)), d = g.dots[k], at = atomOf(DOT_Z[k]), out = [];
    if (g.A !== at.Z || g.B) { setBench(at.Z, "A"); g.B = 0; dirty = true; }
    out.push(h("h3", {}, fmt(lab.steps.c, { name: at.name, sym: at.sym })), whyLine("c"), h("p", { class: "abNote" }, U.cNote));
    if (d.hint) out.push(h("p", { class: "abPM no", role: "status" }, d.hint)); if (d.ok && !d.compared) out.push(h("p", { class: "abPM ok" }, fmt(U.dotsRight, { sym: at.sym, n: L.unpaired(at.valence) })));
    const bx = h("div", { id: "abDots" }); bx.innerHTML = dotSvg(at.sym, d.counts, { edit: true });
    bx.querySelectorAll(".abPad").forEach((p) => { const f = () => dotPad(k, +p.dataset.i); p.addEventListener("click", f); p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    const cmpBox = h("div", { id: "abReal" }); if (d.compared) { const real = L.dotsCanonical(at.valence); cmpBox.innerHTML = dotSvg(at.sym, real, { marks: real.map((x, i) => (x === d.counts[i] ? "ok" : "bad")), w: 160, h: 145 }); }
    out.push(h("div", { class: "row", style: "align-items:flex-start" }, bx, h("div", {}, h("div", { class: "row" }, h("button", { id: "abDotsCheck", class: "primary", onclick: () => checkDots(k) }, U.dotsCheck), h("button", { id: "abDotsCompare", disabled: d.ok ? null : "", onclick: () => compareDots(k) }, U.dotsCompare), h("button", { id: "abDotsClear", onclick: () => { d.counts = [0, 0, 0, 0]; d.ok = false; d.compared = false; d.hint = ""; render(); } }, U.clearBtn), d.compared ? h("button", { id: "abDotsNext", class: "primary", onclick: () => { d.next = true; ev("ab_dots_next", { el: k }); render(); changed(); } }, k === DOT_ORDER[DOT_ORDER.length - 1] ? U.dotsDone : U.dotsNext) : null)), cmpBox));
    return out;
  }
  // Part D: three short pages with pictures. Page 0: what EN is. Page 1: the difference, one worked and one to type (calculator open). Page 2: what the difference means, one to classify.
  function enBody() {
    const g = G(), e = g.en, p = Math.min(e.page, 2), [x, y] = D_LOAD[p], a = atomOf(x), b = atomOf(y), out = [], pic = (html, id) => { const d = h("div", { class: "abExpl", id: id || "abEnPic", style: "max-width:430px" }); d.innerHTML = html; return d; };
    if (g.A !== x || g.B !== y) { setBench(x, "A"); setBench(y, "B"); g.slot = "A"; dirty = true; }
    out.push(h("h3", {}, lab.steps.d), h("p", { class: "abStepNo" }, fmt(U.enPageNo, { n: p + 1 })));
    if (p === 0) out.push(h("div", { class: "row", style: "align-items:flex-start" }, pic(explainSvg("pull")), pic(enChart(a, b, false), "abEnPic2")), h("p", {}, U.en0a), h("p", {}, U.en0b), h("div", { class: "row" }, h("button", { id: "abEnNext", class: "primary", onclick: enGo0 }, U.nextBtn)));
    else if (p === 1) {
      const inp = h("input", { id: "abEnVal", type: "text", inputmode: "decimal", autocomplete: "off", style: "width:5em", value: e.val, "aria-label": U.diffWord }); inp.addEventListener("keydown", (ev2) => { if (ev2.key === "Enter") enCheck1(inp.value); });
      out.push(h("div", { class: "row", style: "align-items:flex-start" }, pic(enChart(a, b, false)), pic(enChart(atomOf(11), atomOf(17), true), "abEnPic2")), h("p", {}, U.en1a), h("p", {}, fmt(U.en1b, { a: cap1(a.name), b: cap1(b.name) })));
      if (e.hint) out.push(h("p", { class: "abPM no", role: "status" }, e.hint));
      out.push(h("div", { class: "row" }, `${a.sym} ${en2(a)}, ${b.sym} ${en2(b)}:  ${U.diffWord}`, inp, h("button", { id: "abEnCheck", class: "primary", onclick: () => enCheck1(inp.value) }, U.cpCheck)));
    } else {
      out.push(h("p", { class: "abPM ok" }, fmt(U.en2ok, { d: L.bondDiff(atomOf(6), atomOf(8)).toFixed(2) })), pic(behaviorSvg(L.bondDiff(atomOf(6), atomOf(8))), "abEnMeter"), h("p", { class: "abNote" }, U.ruleRead));
      if (e.pickHint) out.push(h("p", { class: "abPM no", role: "status" }, e.pickHint));
      out.push(h("p", {}, fmt(U.en2q, { a: cap1(a.name), b: cap1(b.name), d: L.bondDiff(a, b).toFixed(2) })), h("div", { class: "abOpt" }, ...KINDS.map((k) => h("button", { type: "button", class: "abCard", id: "abEnKind_" + k, onclick: () => enCheck2(k) }, U["kind_" + k]))));
    }
    return out;
  }
  // Part E: the sandbox, and a fill-in-the-blank finding graded against the student's own notebook
  const fitbText = (f) => { const n = (z) => (z ? cap1(atomOf(+z).name) : "___"); return [`${n(f.a1)} is bigger than ${n(f.b1)} because it has ${f.w1 === "shells" ? "more shells" : f.w1 === "protons" ? "fewer protons pulling on the same shells" : "___"}.`, `${n(f.a2)} pulls harder than ${n(f.b2)} on a shared electron because its outer electrons are ${f.w2 === "closer" ? "closer to" : f.w2 === "farther" ? "farther from" : "___"} the nucleus.`, `${n(f.z3)} has ${f.v3 || "___"} valence electrons, so it ${f.d3 === "gain" ? "gains" : f.d3 === "lose" ? "loses" : "___"} electrons to reach a full outer shell, an octet.`]; };
  function eBody() {
    const g = G(), gl = goals(), tick = (ok, t) => h("span", { class: "abTick" + (ok ? " on" : "") }, (ok ? "✔ " : "○ ") + t), out = [h("h3", {}, lab.steps.e), whyLine("e")];
    out.push(h("p", {}, tick(gl.group, U.goalGroup), tick(gl.period, U.goalPeriod), tick(gl.lose, U.goalLose), tick(gl.gain, U.goalGain)));
    const rows = g.rec.map((r) => { const a = atomOf(r.Z); return h("tr", {}, h("td", {}, a.sym), h("td", {}, r.shells), h("td", {}, r.protons), h("td", {}, r.valence), h("td", {}, a.r), h("td", {}, en2(a)), h("td", {}, U["closer_" + r.closer])); });
    out.push(h("table", { class: "abNb", id: "abNotebook" }, h("tr", {}, ...U.nbHead.map((t) => h("th", {}, t))), ...rows));
    const zs = [...new Set(g.rec.map((r) => r.Z))], atoms = zs.map((z) => [String(z), cap1(atomOf(z).name)]), nums = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), String(n)]), ticks = h("p", { id: "abFitbTicks" }), fin = h("button", { id: "abFinish", class: "primary", onclick: () => { if (!L.fitbCheck(g.rec, g.fitb).ok || !Object.values(goals()).every(Boolean)) return; g.finding = fitbText(g.fitb).join(" "); g.findingDone = true; ev("ab_finding", { fitb: g.fitb }); render(); changed(); } }, U.finishBtn);
    const upd = () => { const c = L.fitbCheck(g.rec, g.fitb), set = (k) => Object.values(g.fitb).length && ["a1", "b1", "w1", "a2", "b2", "w2", "z3", "v3", "d3"].filter((q) => (k === 1 ? ["a1", "b1", "w1"] : k === 2 ? ["a2", "b2", "w2"] : ["z3", "v3", "d3"]).includes(q)).every((q) => g.fitb[q]);
      ticks.replaceChildren(tick(c.s1, U.s1Name), tick(c.s2, U.s2Name), tick(c.s3, U.s3Name), ...(!c.ok && set(1) && set(2) && set(3) ? [h("span", { class: "abNote" }, " " + U.fitbCheckHint)] : [])); fin.disabled = !(c.ok && Object.values(goals()).every(Boolean)); };
    const sel = (k, opts) => { const e = h("select", { id: "abF_" + k, "aria-label": k }, h("option", { value: "" }, "…"), ...opts.map(([v, t]) => h("option", { value: v }, t))); e.value = g.fitb[k] || ""; e.addEventListener("change", () => { g.fitb[k] = e.value; upd(); changed(); }); return e; };
    out.push(h("h3", { style: "margin-top:8px" }, U.findingHead), h("p", { class: "abNote" }, U.findingAsk),
      h("p", { class: "abFitb" }, sel("a1", atoms), " is bigger than ", sel("b1", atoms), " because it has ", sel("w1", [["shells", "more shells"], ["protons", "fewer protons pulling on the same shells"]]), "."),
      h("p", { class: "abFitb" }, sel("a2", atoms), " pulls harder than ", sel("b2", atoms), " on a shared electron because its outer electrons are ", sel("w2", [["closer", "closer to"], ["farther", "farther from"]]), " the nucleus."),
      h("p", { class: "abFitb" }, sel("z3", atoms), " has ", sel("v3", nums), " valence electrons, so it ", sel("d3", [["gain", "gains"], ["lose", "loses"]]), " electrons to reach a full outer shell, an octet."), ticks, h("div", { class: "row" }, fin)); upd(); return out;
  }
  function build() {
    if (!styleOn) { styleOn = true; document.head.append(h("style", {}, CSS)); }
    els.svgBox = h("div", { id: "abPic" }); els.canvas = h("canvas", { id: "abCloud", style: "display:none" }); els.empty = h("div", { class: "abEmpty" }, U.pickFirst);
    els.picBox = h("div", { class: "abPicBox" }, els.empty, els.svgBox, els.canvas); els.meterTxt = h("span", { id: "abMeterTxt", class: "abNote" }); els.msg = h("p", { class: "abMsg", id: "abMsg", role: "status" });
    els.cloudBtn = h("button", { id: "abCloudBtn", type: "button", hidden: "", onclick: toggleCloud }, U.cloudOn); els.cloudNote = h("span", { class: "abNote", hidden: "" }, U.cloudNote); els.bars = h("div", { id: "abBars", class: "abRead" });
    els.slotRow = h("div", { class: "abRow" }, U.slotHead, ...SLOTS.map((s) => h("button", { id: "abSlot_" + s, type: "button", onclick: () => setSlot(s) }, s)));
    els.mapRow = h("div", { class: "abRow" }, U.mapHead, ...[["size", U.sizeWord], ["pull", U.pullsWord]].map(([m, t]) => h("button", { id: "abMap_" + m, type: "button", onclick: () => { G().map = m; render(); } }, t)));
    els.tug = h("input", { type: "range", id: "abTug", min: 0, max: 1000, step: 1, "aria-label": U.tugHead, oninput: (e) => { G().tug = +e.target.value; els.tugRead.textContent = fmt(U.tugRead, { lvl: Math.round(G().tug / 10) }); } });
    els.tugRead = h("span", { class: "abNote", id: "abTugRead" }); els.tugBtn = h("button", { id: "abTugBtn", class: "primary", onclick: tugGo }, U.tugBtn);
    els.tugTool = h("div", { class: "abTool" }, h("h3", {}, U.tugHead), h("p", { class: "abNote" }, U.tugNote), els.tug, els.tugRead, h("div", { class: "abRow" }, els.tugBtn));
    els.addBtn = h("button", { id: "abAddBtn", title: U.addNote, onclick: addGo }, U.addBtn); els.calcBtn = h("button", { id: "abCalcBtn", type: "button", onclick: () => { calcOpen = !calcOpen; els.calc.hidden = !calcOpen; } }, U.calcBtn); els.calc = calcPanel(() => els.root, () => { calcOpen = false; }); els.clearB = h("button", { id: "abClearB", type: "button", onclick: () => { const g = G(); g.B = 0; g.slot = "A"; dirty = true; render(); } }, U.clearBBtn); els.notes = h("p", { class: "abNote", id: "abNotes" }); els.pullBtn = h("button", { id: "abPullBtn", onclick: pullGo }, U.pullBtn); els.backBtn = h("button", { id: "abBackBtn", onclick: putBack }, U.backBtn); els.recBtn = h("button", { id: "abRecBtn", title: U.recNote, onclick: recordRow }, U.recBtn);
    els.help = h("button", { id: "abHelp", onclick: helpNow }, U.helpBtn); els.stepCard = h("div", { id: "abStep", class: "abStep" }); els.lock = h("div", { id: "abLock", class: "abLock", hidden: "" });
    els.close = h("button", { class: "x", "data-close": "", style: "position:absolute;right:0;top:-8px;z-index:4" }, U.closeWord);
    const cell = (z) => h("button", { id: "abCell_" + z, type: "button", onclick: () => pick(z) }, h("b", {}, L.SYM[z]), h("small", {}, z)), gs = [1, 2, 13, 14, 15, 16, 17, 18];
    const rowOf = (label, zs) => [h("span", { class: "pl" }, label), ...gs.map((gp) => { const z = zs.find((q) => L.atom(q).group === gp); return z ? cell(z) : h("span", {}); })];
    const tab = h("div", { class: "abTab", id: "abGrid" }, h("span", {}), ...gs.map((gp) => h("span", { class: "gl" }, gp)), ...rowOf(2, [3, 4, 5, 6, 7, 8, 9, 10]), ...rowOf(3, [11, 12, 13, 14, 15, 16, 17, 18]), ...rowOf(4, [19, 20]));
    els.root = h("div", { class: "abRoot" }, els.close,
      h("div", { class: "abLeft" }, h("h3", {}, U.tableHead), els.slotRow, tab, els.mapRow, els.tugTool, h("div", { class: "abRow" }, els.addBtn, els.pullBtn, els.backBtn, els.recBtn, els.clearB, els.calcBtn), els.notes),
      h("div", { class: "abMain" }, els.picBox, h("div", { class: "abRow", style: "margin:0" }, els.meterTxt, els.cloudBtn, els.cloudNote), els.msg, els.bars), els.stepCard, els.calc, els.lock);
    els.root.addEventListener("mouseover", (e) => { if (e.target.closest && e.target.closest("#abHelp") && !G().hovHelp) { G().hovHelp = true; changed(); } });
    return els.root;
  }
  const sheet = build();
  function step(dt) {
    if (G() !== lastG) { lastG = G(); cpNote = null; anim = null; pullShown = null; cloudOn = false; msg = { text: "", ok: true }; trendPick = { z: 0, reason: "" }; ensureLockMirror(); sig = ""; dirty = true; render(); }
    if (anim) { anim.t += dt / (anim.kind === "pull" ? 1.2 : 1.0); dirty = true; if (anim.t >= 1) { anim.t = 1; if (anim.kind !== "pull") anim = null; } }
    if (isOpen()) { if (dirty) drawPics(); if (cloudOn) { cloudT += dt; drawCloud(); } }
  }
  function refresh() {
    if (!els.root || !live()) return; ensureLockMirror(); render(); if (G().lock && !ctx.isDemo() && !god() && S.stage === "lab" && !isOpen()) ctx.openNotebook("bench");
    const b = $("btnNotebook"); if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = "⚛ Atom bench";
  }
  const station = (t) => { if (t.id !== "pull_rig") return false; ev("ab_open", { at: t.id }); ctx.openNotebook("bench"); say(U.stepUp); render(); return true; };

  // ---------- intro, cards, guide ----------
  const hookPic = () => { const d = h("div", { style: "width:230px;height:230px" }); d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 250" role="img" aria-label="An unlabeled atom" style="width:100%;height:100%"><rect width="250" height="250" fill="#f4f7fb" rx="10"/>${atomG(L.atom(lab.hook.Z).rings, 125, 125, 1, { Z: "?" })}</svg>`; return d; };
  function renderIntro(box, c) {
    const key = (k, t) => h("tr", {}, h("td", {}, h("kbd", {}, k)), h("td", {}, t)), name = h("input", { id: "student", type: "text", autocomplete: "name", style: "width:18em", placeholder: "First and last name" });
    const go = h("button", { id: "introGo", class: "primary", disabled: true, onclick: () => c.onIntroDone(name.value.trim()) }, "Start the pre-lab →");
    name.addEventListener("input", () => { go.disabled = name.value.trim().length < 3; }); if (c.S.student) { name.value = c.S.student; go.disabled = name.value.trim().length < 3; }
    box.replaceChildren(h("h2", {}, lab.title), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, hookPic(), h("div", {}, h("h3", {}, lab.hook.ask), h("p", {}, lab.intro), h("ol", {}, lab.introSteps.map((t) => h("li", {}, t))))),
      h("table", { class: "keys" }, ...lab.keyRows.map(([k, t]) => key(k, t))), h("label", { style: "display:block;margin:12px 0" }, "Your name ", name), h("div", { class: "controls foot" }, h("button", { id: "introDemo", onclick: c.onDemo }, "▶ Watch the demo"), go));
  }
  function cardPic(id) { const d = h("div", { style: "width:220px;height:220px" }), z = id === "shells" ? 11 : id === "valence" ? 8 : 10; d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 250" style="width:100%;height:100%"><rect width="250" height="250" fill="#f4f7fb" rx="10"/>${atomG(L.atom(z).rings, 125, 125, 1, { Z: z })}</svg>`; return d; }
  function renderPrelab(box, c) {
    let i = 0; const cards = lab.cards, draw = () => { const cd = cards[i]; box.replaceChildren(h("h2", {}, `${cd.term}`), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, cardPic(cd.id), h("p", { style: "max-width:30em;font-size:17px" }, cd.body)),
      h("div", { class: "controls foot" }, h("button", { id: "cardBack", disabled: i === 0, onclick: () => { i--; draw(); } }, "Back"), i < cards.length - 1 ? h("button", { id: "cardNext", class: "primary", onclick: () => { i++; if (!c.S.demo) log.add("ab_card", { card: cards[i].id }); draw(); } }, "Next") : h("button", { id: "cardDone", class: "primary", onclick: () => c.onPrelabDone() }, "Enter the lab →"))); }; draw();
  }
  // Arrows: the walk in, then each control the first time it is needed.
  function guide(id) {
    const E2 = (e, x) => (e ? ["el", e, x] : null), open = isOpen(), g = G(), btn = $("btnNotebook"), st = stepId();
    if (id === "door") return ["tile", "door", A.door]; if (id === "bench") return ["tile", "pull_rig", A.bench]; if (!open) return E2(btn, A.open); if (g.lock) return null;
    switch (id) {
      case "a_pick": return E2($("abCell_11"), A.pickNa);
      case "a_tug": return g.A !== 11 ? E2($("abCell_11"), A.pickNa) : g.tug < 380 ? E2($("abTug"), A.dial) : g.moved ? null : E2($("abTugBtn"), A.tug);
      case "a_add": return g.A !== 17 ? E2($("abCell_17"), A.pickCl) : g.moved ? E2($("abBackBtn"), A.back) : E2($("abAddBtn"), A.add);
      case "b_cmp1": case "b_cmp2": { const want = id === "b_cmp1" ? 17 : 19; if (st !== (id === "b_cmp1" ? "b1" : "b2")) return null; if (g.A !== 11) return E2($("abCell_11"), A.pickNa); if (g.slot !== "B") return E2($("abSlot_B"), A.slotB); if (g.B !== want) return E2($("abCell_" + want), fmt(A.pickB, { sym: L.SYM[want] })); return E2($("abPullBtn"), A.pull); }
      case "cp1": return st === "cp1" ? E2(document.querySelector("#abStep .abCard") || $("abStep"), A.check) : null;
      case "c_dots": return st === "c" ? E2($("abPad_top") || $("abStep"), A.pad) : null;
      case "d_en": return st === "d" ? E2($("abEnNext") || $("abEnVal") || $("abStep"), A.en) : null;
      case "e_goals": return st === "e" ? E2($("abRecBtn"), A.rec) : null;
    }
    return null;
  }
  // ---------- key, record ----------
  const tr = (th, ...tds) => h("tr", {}, h("th", {}, th), ...tds.map((t) => h("td", {}, t)));
  function key() {
    const rows = [], cut = Math.round(LEN * 0.55);
    rows.push(tr(`Timing (this run is ${LEN} minutes; change it with ?min=NN on the address)`, h("ol", {}, [`0 to 3: intro, three cards, walk in.`, `3 to ${Math.round(LEN * 0.3)}: Part A (Remove and Add on Na, Cl, Ne, one more) and Part B (compare Na and Cl, Na and K, one more pair).`, `${Math.round(LEN * 0.3)} to ${cut}: Checkpoint 1; Part C dot symbols for O and Mg (with unpaired counts); Checkpoint 2.`, `${cut} to ${Math.round(LEN * 0.8)}: Part D (EN numbers, the difference, what the pair does); Checkpoint 3.`, `${Math.round(LEN * 0.8)} to ${LEN}: Part E sandbox and the finding.`, `There is no huddle on this lab: the checkpoints are the concept checks. The paper practice the next day is the graded record.`].map((t) => h("li", {}, t)))));
    rows.push(tr("Part A moves", "Remove an electron takes the outermost one when the force is at or above that atom's hold (potassium goes with the lightest force, neon needs it all the way up). Add puts one electron on the outer ring if there is room. The line under the picture counts the outer ring against what that ring holds (2 for the first ring, 8 for the others). Sodium: Remove fills the ring (8 of 8), Add does not. Chlorine: Add fills it. Neon: no room, and Remove leaves 7 of 8."));
    rows.push(tr("Pull and EN", "The pull reading is electronegativity (the Unit 4 values in trends-data.js). With two atoms loaded, the test puts the shared electron closer to the stronger pull. Real atom: the cloud view (Trends Lab picture) is for one atom only, not the pair."));
    rows.push(tr("Checkpoints", "1 trend: pick the atom (bigger, or the harder pull), then the reason (more shells, more protons on the same shell, or more electrons). 2 dots: build the symbol for the atom shown; one dot on each side first, then pair up from the top. 3 bond: read the two EN numbers in the table, subtract, and say what the pair does (shares evenly under 0.4, shares unevenly at 0.4 or more, a metal with a gap of 1.0 or more hands an electron over). Three right in a row passes each. A miss shows a hint that points at what the student did, then a new question. Three misses in a row, or I need the teacher, locks the screen."));
    rows.push(tr("Unlock code", `Type today's unlock code on the student's screen (the "Unlock any locked student" code on the teacher pages; today it is ${CK.todayCode()}). Only that check resets; the student then needs 2 fresh ones right in a row. Every attempt, lock, unlock and help request is in the record.`));
    rows.push(tr("Part D answers", "Page 1 worked: 3.16 − 0.93 = 2.23 (Cl and Na). Page 1 try: carbon 2.55 and oxygen 3.44, difference 0.89 (shares unevenly). Page 2: nitrogen 3.04 and chlorine 3.16, difference 0.12, shares evenly."));
    rows.push(tr("Part E goals", "Record two atoms from one group, two from one period, one atom closer to losing electrons and one closer to gaining. Then a finding of 15 words or more that uses shell, proton, valence and octet and names a recorded atom."));
    rows.push(tr("Simplifications", h("ul", {}, ["Lithium to calcium only. Past calcium the d block fills and the shell picture needs a rule the unit does not teach.", "Size is the reference radius and pull is the Pauling electronegativity from the Unit 4 Trends Lab (chemistry/unit-4-bonding/trends-data.js).", "Remove takes one electron. Later electrons are harder to remove in real atoms; the lab never asks for them. There is no separate ionization-energy reading.", "Phosphorus, sulfur and chlorine tie in size, and no question uses those pairs.", "Noble gases have no electronegativity in the unit, so the pull test shows no pull for neon and argon.", "Bond questions use only pairs well clear of the 0.4 and 1.0 lines, so rounding never decides one."])));
    for (const z of L.ZS) { const a = L.atom(z); rows.push(tr(`${a.sym} (Z = ${z})`, `shells ${a.n}, rings ${a.rings.join(", ")}, valence ${a.valence}, unpaired ${L.unpaired(a.valence)}`, `radius ${a.r} pm, EN ${en2(a)}`)); }
    for (const t of L.CK_TYPES) rows.push(tr(`Checkpoint ${t}`, [0, 1, 2].map((n) => { const it = L.question(t, n, seed()); return t === "trend" ? `${U["q_" + it.prop]} ${L.SYM[it.A]} or ${L.SYM[it.B]} → ${L.SYM[it.ans.z]}, ${it.ans.reason}` : t === "dots" ? `dots for ${L.SYM[it.Z]} → ${it.ans.join("-")}` : `${L.SYM[it.A]} and ${L.SYM[it.B]} → ${it.ans.diff.toFixed(2)}, ${U["kind_" + it.ans.kind]}`; }).join(" | "), "First three variants for this student."));
    return rows;
  }
  function record(base) {
    const g = G(), cp = (t) => ({ passed: g.cp[t].passed, attempts: g.cp[t].att, unlocks: g.cp[t].unlocks, helps: g.cp[t].helps, redo: g.cp[t].redo });
    return { ...base, prelab: { cards: lab.cards.map((c) => c.id) }, submitted: g.handed, atombench: { lengthMin: LEN, tried: g.tried, measured: g.meas, compared: g.cmp, checks: Object.fromEntries(L.CK_TYPES.map((t) => [t, cp(t)])), locks: g.locks, helps: g.helps,
      dots: Object.fromEntries(DOT_ORDER.map((k) => [k, { ok: g.dots[k].ok, compared: g.dots[k].compared, next: g.dots[k].next, tries: g.dots[k].tries, attempts: g.dots[k].att }])), en: g.en, notebook: g.rec, finding: g.finding, fitb: g.fitb, findingOk: findingOk(), coached: g.coached, handed: g.handed, step: stepId() } };
  }
  // ---------- the demo: walk in, load an atom, real-atom view, remove, add, pair and test the pull, build dots, the EN part, the checks ----------
  async function demo({ say, walk, wait: w0, api }) {
    const cap = (n, t, ms) => say(n, t, Math.max(ms * 2, t.split(" ").length * 450 + 3000)), wait = (ms) => w0(Math.round(ms * 1.7));   // slow enough to read each caption
    const T = lab.demo, g = () => G(), pt = (sel, press = true) => api.point(sel, { press, wait }), force = (z, slot) => { setBench(z, slot); render(); };
    await cap(1, T[0], 5000);
    await cap(2, T[1], 3000); await walk("UUUUUURRU"); api.keys("E"); api.interact(); await wait(2200);
    await cap(3, T[2], 2800); await pt("#abCell_11"); force(11, "A"); await wait(2400);
    await cap(4, T[3], 2800); await pt("#abCloudBtn"); if (cloudOk()) { cloudOn = true; render(); await wait(2800); cloudOn = false; render(); } else await wait(800);
    await cap(5, T[4], 2200); await pt("#abTug", false); g().tug = 600; render(); await wait(600); await pt("#abTugBtn"); tugGo(); await wait(2800); putBack();
    await cap(6, T[5], 2200); await pt("#abCell_17"); force(17, "A"); await pt("#abAddBtn"); addGo(); await wait(2800); putBack();
    await cap(7, T[6], 2800); force(11, "A"); await pt("#abSlot_B"); force(17, "B"); g().slot = "B"; render(); await pt("#abCell_17", false); await pt("#abPullBtn"); pullGo(); await wait(3600);
    await cap(8, T[7], 2800); { const d = g().dots.O; force(8, "A"); g().B = 0; const keep = d.counts.slice(); d.counts = [0, 0, 0, 0]; renderStep(); await pt("#abPad_top"); d.counts = [1, 0, 0, 0]; renderStep(); await pt("#abPad_right"); d.counts = [1, 1, 0, 0]; renderStep(); await wait(900); d.counts = [1, 1, 1, 1]; renderStep(); await wait(900); d.counts = [2, 2, 1, 1]; renderStep(); await wait(1600); d.counts = keep; renderStep(); }
    await cap(9, T[8], 3200); { const e = g().en; force(11, "A"); force(17, "B"); await pt("#abCalcBtn"); e.page = 1; renderStep(); await wait(3000); e.page = 0; renderStep(); }
    api.closeNotebook(); await cap(10, T[9], 5000);
  }
  // hooks stay undefined on the returned object: demo.js sends any kind that has them to the photoelectron script; the test handle is hk
  const hooks = { reset() { anim = null; pullShown = null; cloudOn = false; msg = { text: "", ok: true }; cpNote = null; dirty = true; render(); }, pick: (z, slot) => { const g = G(), was = g.slot; if (slot) g.slot = slot; const r = pick(z, slot); g.slot = was; return r; }, setSlot, tugGo, addGo, pullGo, putBack, record: recordRow, dial(v) { G().tug = v; render(); },
    jump, submit, helpNow, tryUnlock, setFitb(k, v) { G().fitb[k] = String(v); render(); }, finish() { const g = G(); if (L.fitbCheck(g.rec, g.fitb).ok) { g.finding = fitbText(g.fitb).join(" "); g.findingDone = true; render(); } }, coachGo() { const g = G(); for (const t of L.CK_TYPES) g.coached[t] = true; g.showHow = ""; render(); }, checkDots, compareDots, dotPad, enGo0, enCheck1, enCheck2, toggleCloud, question: qOf, state: G, stepId, handIn, len: LEN, canPick: (z, s) => allowPick(z, s || G().slot), renderStep: () => render() };
  return { atombench: true, hooks: undefined, hk: hooks, sheet, step, refresh, draw: () => {}, station, canOpen: () => live(), showTab: () => {}, hintPicture: () => null, guide, key, print: () => [], record, questState, visible: () => true, unlocked: () => true,
    syncSources: () => {}, answered: () => [], evidence: () => [], recordComplete: () => true, renderPrelab, renderIntro, text: (k) => U[k] || "", holding: () => false, clock: { huddle1AtMin: 999, huddle2AtMin: 999 }, bottles: [], huddle: (n, hx) => hx.finish(), panel: () => ({ title: "", items: [] }),
    controls: h("div", { id: "abControls" }), demo };
}
