// Tutorial pointer: a bouncing arrow over a DOM element or a room tile, positioned in stage (1280x720) coordinates.
import { h } from "./dom.js";
export function createGuide(stage) {
  const el = h("div", { id: "guide", hidden: true, style: "pointer-events:none" }, h("div", { class: "gtext" }), h("div", { class: "garrow" }, "▼"));
  let shownText = "", gone = "";   // an arrow the student pressed (or closed) stays gone until the arrow's text changes, so it never sits on the instructions
  const close = h("button", { id: "guideClose", type: "button", "aria-label": "Hide this arrow", title: "Hide this arrow", style: "pointer-events:auto;margin-left:8px;cursor:pointer;border:0;background:transparent;font-weight:700", onclick: () => { gone = shownText; el.hidden = true; } }, "✕");
  el.firstChild.append(close); const label = (t) => { el.firstChild.firstChild && el.firstChild.firstChild.nodeType === 3 ? (el.firstChild.firstChild.textContent = t) : el.firstChild.prepend(document.createTextNode(t)); };
  stage.append(el);
  const k = () => stage.getBoundingClientRect().width / 1280;
  return {
    onEl(target, text) { if (!target) return this.hide(); if (!target.__guideDismiss) { target.__guideDismiss = true; target.addEventListener("click", () => { gone = shownText; el.hidden = true; }, true); } const r = target.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = k(); this.at((r.left + r.width / 2 - sr.left) / s, (r.top - sr.top) / s, text); },
    onTile(canvas, pt, text) { const r = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = k(), q = r.width / canvas.width; this.at((r.left - sr.left + pt[0] * 2 * q) / s, (r.top - sr.top + pt[1] * 2 * q) / s, text); },
    at(x, y, text) { if (gone && text !== gone) gone = ""; shownText = text; if (text === gone) { el.hidden = true; return; } el.hidden = false; el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px"; label(text); },
    hide() { el.hidden = true; }
  };
}
