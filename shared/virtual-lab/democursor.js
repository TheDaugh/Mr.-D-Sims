// The demo's pointer: a mouse arrow that glides to a control and presses it, and a key badge for keyboard moves.
// Every lab demo uses it so students see what is pressed, not only a caption. Nothing here is logged.
export function createDemoCursor(stage) {
  const cur = document.createElement("div"), keys = document.createElement("div");
  cur.id = "demoCursor"; cur.hidden = true; cur.innerHTML = '<svg width="30" height="36" viewBox="0 0 30 36"><path d="M3 2 L3 28 L10 22 L15 33 L20 31 L15 20 L25 20 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg><span class="dcRing"></span>';
  keys.id = "demoKeys"; keys.hidden = true; stage.append(cur, keys);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let kt = 0;
  return {
    async point(target, { press = true, wait = sleep } = {}) {
      const el = typeof target === "string" ? document.querySelector(target) : target; if (!el || el.hidden || !el.offsetParent) return false;
      const sr = stage.getBoundingClientRect(), sc = sr.width / stage.offsetWidth || 1, r = el.getBoundingClientRect();
      cur.hidden = false; cur.style.left = ((r.left + r.width / 2 - sr.left) / sc - 4) + "px"; cur.style.top = ((r.top + r.height / 2 - sr.top) / sc - 3) + "px";
      await wait(900);
      if (press) { cur.classList.add("press"); el.classList.add("demoPress"); await wait(450); cur.classList.remove("press"); el.classList.remove("demoPress"); }
      return true;
    },
    keys(text) { keys.textContent = text; keys.hidden = !text; clearTimeout(kt); kt = setTimeout(() => { keys.hidden = true; }, 1600); },
    hide() { cur.hidden = true; keys.hidden = true; },
  };
}
