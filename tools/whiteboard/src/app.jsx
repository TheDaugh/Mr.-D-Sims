import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Excalidraw, MainMenu, CaptureUpdateAction, convertToExcalidrawElements, serializeAsJSON, restore } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import * as chem from './chem.js';
import * as stats from './stats.js';
import * as physics from './physics.js';
import * as lesson34 from './lessons/stats-3-4.js';
import * as lesson35 from './lessons/stats-3-5.js';
import * as lesson36 from './lessons/stats-3-6.js';
import * as lessonTrends from './lessons/chem-trends.js';
import * as lessonBonding from './lessons/chem-bonding.js';
import * as lessonPractice3 from './lessons/chem-practice-3.js';
import * as lessonIonic from './lessons/chem-ionic.js';
import * as lessonFormulas from './lessons/chem-formulas.js';
import * as lessonPractice6 from './lessons/chem-practice-6.js';
import * as lessonCovalent from './lessons/chem-covalent.js';
import * as lessonNaming from './lessons/chem-naming.js';
import * as lessonPractice9 from './lessons/chem-practice-9.js';
import * as lessonZeff from './lessons/chem-zeff.js';
import * as lessonReactions2 from './lessons/chem-u5-practice-2.js';
import * as lessonBalance1 from './lessons/chem-u5-balance-1.js';
import * as lessonReactions4 from './lessons/chem-u5-practice-4.js';
import * as lessonBalance2 from './lessons/chem-u5-balance-2.js';
import * as lessonReactions6 from './lessons/chem-u5-practice-6.js';
import * as lessonFriction from './lessons/physics-friction.js';
import * as lessonInclines from './lessons/physics-inclines.js';
import * as lessonPhysPractice3 from './lessons/physics-practice-3.js';
import * as lessonPhysPractice6 from './lessons/physics-practice-6.js';
import * as lessonMomentum from './lessons/physics-momentum.js';
import * as lessonMomentum3 from './lessons/physics-momentum3.js';
import * as lessonMomentum5 from './lessons/physics-momentum5.js';
import * as lessonMomentum4 from './lessons/physics-momentum4.js';
import * as lessonMomentum6 from './lessons/physics-momentum6.js';
import * as lessonSystems from './lessons/physics-systems.js';
import * as lessonSprings from './lessons/physics-springs.js';

/* One app, one bundle, several boards. The page says which one (window.MRD_BOARD). The chem keys keep their old
   names so the boards and shelves already saved in a browser still load. */
var BOARDS = {
  chem: { title: 'Chem board', key: 'mrd-chem-whiteboard-v1', libKey: 'mrd-chem-library-v1', prefix: 'chem:', lib: chem },
  stats: { title: 'Stats board', key: 'mrd-stats-whiteboard-v1', libKey: 'mrd-stats-library-v1', prefix: 'stats:', lib: stats },
  physics: { title: 'Physics board', key: 'mrd-physics-whiteboard-v1', libKey: 'mrd-physics-library-v1', prefix: 'physics:', lib: physics }
};
var BOARD = BOARDS[window.MRD_BOARD] || BOARDS.chem;
var buildLibrary = BOARD.lib.buildLibrary, SHELVES = BOARD.lib.SHELVES;
/* A lesson board is a board with a whole lesson pre-drawn in frames (stats.html#lesson=3.4). It saves under its own key, so the
   plain board and each lesson board never overwrite one another. */
var LESSONS = { stats: { '3.4': lesson34, '3.5': lesson35, '3.6': lesson36 }, chem: { zeff: lessonZeff, trends: lessonTrends, bonding: lessonBonding, practice3: lessonPractice3, ionic: lessonIonic, formulas: lessonFormulas, practice6: lessonPractice6, covalent: lessonCovalent, naming: lessonNaming, practice9: lessonPractice9, reactions2: lessonReactions2, balance1: lessonBalance1, reactions4: lessonReactions4, balance2: lessonBalance2, reactions6: lessonReactions6 }, physics: { friction: lessonFriction, inclines: lessonInclines, practice3: lessonPhysPractice3, systems: lessonSystems, springs: lessonSprings, practice6: lessonPhysPractice6, momentum: lessonMomentum, momentum3: lessonMomentum3, momentum5: lessonMomentum5, momentum4: lessonMomentum4, momentum6: lessonMomentum6 } };
/* A lesson may export SIM = { <frame>: { controls, buttons, step } }: a panel of controls under the board that moves the
   elements whose ids start with sim- (the springs lesson has two). step(values, state, dt, event) returns { patch, busy }. */
var LESSON_ID = (location.hash.match(/^#lesson=([\w.]+)/) || [])[1];
var LESSON = ((LESSONS[window.MRD_BOARD] || {})[LESSON_ID]) || null;
/* #lesson=<id>&frame=<n> opens the lesson at frame n (teacher/boards.html links straight to a frame). Changing the address
   in an open board tab (a new lesson or frame from boards.html) reloads it; pagehide saves the drawing first. */
var START_FRAME = (location.hash.match(/[&?]frame=(\d+)/) || [])[1];
START_FRAME = START_FRAME === undefined ? null : Number(START_FRAME);
window.addEventListener('hashchange', function () { location.reload(); });
var SIMS = (LESSON && LESSON.SIM) || null;
var ACTIVE = LESSON ? LESSON.SHELVES.map(function (n) { return SHELVES.filter(function (s) { return s.name === n; })[0]; }).filter(Boolean) : SHELVES;   /* in the lesson's own order */
var ALL = location.hash === '#all'; /* every stencil laid out in a grid, never saved; for checking and for printing a stencil sheet */

var KEY = LESSON ? 'mrd-' + (window.MRD_BOARD || 'chem') + '-lesson-' + LESSON_ID + '-v1' : BOARD.key;
var LIB_KEY = BOARD.libKey; /* your own shelves and the stencils you add to them */

/* The Library panel is one flat list, so the board keeps shelves itself and shows one shelf at a time.
   Built-in stencils come from stencils.js every time. Anything you add to the library lands on the shelf
   that is open, and is saved here in this browser. */
function loadLib() {
  try {
    var d = JSON.parse(localStorage.getItem(LIB_KEY) || 'null');
    if (d && d.shelves && d.items) return d;
  } catch (e) { /* fall through to a fresh shelf list */ }
  return { shelves: [], items: [], last: ACTIVE[0].name };
}
function saveLib(lib) { try { localStorage.setItem(LIB_KEY, JSON.stringify(lib)); } catch (e) { /* storage full or blocked */ } }
function shelfOf(item) {
  var p = (item.name || '').split(' · ')[0], i;
  for (i = 0; i < SHELVES.length; i++) if (SHELVES[i].prefixes.indexOf(p) >= 0) return SHELVES[i].name;
  return null;
}

function hasFrames(els) { return (els || []).some(function (e) { return !e.isDeleted && /^lesson-frame-/.test(e.id); }); }

function loadSaved() {
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return null;
    var data = JSON.parse(raw);
    var r = restore(data, null, null);
    /* A lesson board wiped with the menu's "Reset the canvas" saves an empty scene. Treat a save with no lesson frames
       as no save, so the lesson is drawn again the next time it opens. */
    if (LESSON && !hasFrames(r.elements)) { localStorage.removeItem(KEY); return null; }
    return r;
  } catch (e) { return null; }
}

function App() {
  var apiRef = useRef(null);
  var timer = useRef(null);
  var saved = useRef(loadSaved());
  var lib = useRef(loadLib());
  var builtin = useRef(null);
  var shown = useRef(false); /* true once the current shelf has been pushed into the panel */
  var [shelf, setShelf] = useState(lib.current.last);
  var [shelves, setShelves] = useState(ACTIVE.map(function (s) { return s.name; }).concat(lib.current.shelves));

  var show = useCallback(function (name) {
    var api = apiRef.current;
    if (!api || !builtin.current) return;
    shown.current = false;
    var items = builtin.current.filter(function (it) { return shelfOf(it) === name; })
      .concat(lib.current.items.filter(function (it) { return it.shelf === name; }).map(function (it) { return it.item; }));
    api.updateLibrary({ libraryItems: items, merge: false, openLibraryMenu: true });
    lib.current.last = name; saveLib(lib.current);
    setTimeout(function () { shown.current = true; }, 400);
  }, []);

  var onApi = useCallback(function (api) {
    apiRef.current = api;
    if (!api) return;
    if (ALL || LESSON) window.MRD_API = api; /* for the stencil and lesson checks (tests and screenshots) */
    builtin.current = buildLibrary(convertToExcalidrawElements);
    var start = shelves.indexOf(lib.current.last) >= 0 ? lib.current.last : ACTIVE[0].name;
    setShelf(start);
    show(start);
    if (LESSON && (START_FRAME !== null || !saved.current)) setTimeout(function () { goFrame(START_FRAME || 0); }, 250);
  }, [show]);

  var raf = useRef(0), simS = useRef({}), simV = useRef({});
  var [simFrame, setSimFrame] = useState(null);
  var [simVals, setSimVals] = useState({});
  function applyPatch(patch) {
    var api = apiRef.current; if (!api) return;
    var next = api.getSceneElements().map(function (e) {
      var p = patch[e.id]; if (!p) return e;
      var n = Object.assign({}, e, { version: e.version + 1, versionNonce: Math.floor(Math.random() * 2147483647), updated: Date.now() });
      if (p.x !== undefined) n.x = p.x;
      if (p.y !== undefined) n.y = p.y;
      if (p.opacity !== undefined) n.opacity = p.opacity;
      if (p.pts) { var xs = p.pts.map(function (q) { return q[0]; }), ys = p.pts.map(function (q) { return q[1]; }); n.points = p.pts; n.width = Math.max.apply(null, xs) - Math.min.apply(null, xs); n.height = Math.max.apply(null, ys) - Math.min.apply(null, ys); }
      if (p.text !== undefined) { n.text = p.text; n.originalText = p.text; n.width = Math.ceil(p.text.length * (e.fontSize || 20) * 0.62); }
      return n;
    });
    api.updateScene({ elements: next, captureUpdate: CaptureUpdateAction.NEVER });
  }
  /* run one sim: apply the event once, then keep stepping while it says it is busy */
  function runSim(frame, ev) {
    var spec = SIMS && SIMS[frame]; if (!spec) return;
    var S = simS.current[frame] = simS.current[frame] || {}, last = performance.now(), first = ev;
    cancelAnimationFrame(raf.current);
    function tick(now) {
      var dt = first ? 0 : Math.min(0.03, (now - last) / 1000), r = spec.step(simV.current[frame], S, dt, first);
      first = undefined; last = now; applyPatch(r.patch);
      if (r.busy) raf.current = requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  function openSim(i) {
    cancelAnimationFrame(raf.current);
    if (!SIMS || !SIMS[i]) { setSimFrame(null); return; }
    if (!simV.current[i]) { simV.current[i] = {}; SIMS[i].controls.forEach(function (c) { simV.current[i][c.key] = c.value; }); }
    setSimVals(Object.assign({}, simV.current[i])); setSimFrame(i);
    setTimeout(function () { runSim(i, 'change'); }, 400);
  }
  function setVal(i, key, val) { simV.current[i][key] = val; setSimVals(Object.assign({}, simV.current[i])); runSim(i, 'change'); }

  /* Lesson boards: jump to a frame (one screen of the lesson). */
  function goFrame(i) {
    var api = apiRef.current; if (!api) return;
    openSim(i);
    var el = api.getSceneElements().filter(function (e) { return e.id === 'lesson-frame-' + i; })[0];
    if (el) api.scrollToContent(el, { fitToViewport: true, viewportZoomFactor: 0.94, animate: true, duration: 300 });
  }
  function resetLesson() {
    if (!window.confirm('Start this lesson board over? Everything you wrote on it will be erased.')) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* nothing to clear */ }
    latest.current = null; location.reload();
  }

  /* Items added to or deleted from the panel while a shelf is open belong to that shelf. */
  var onLibraryChange = useCallback(function (items) {
    if (!shown.current) return;
    var cur = lib.current, keep = cur.items.filter(function (it) { return it.shelf !== shelf; });
    var mine = items.filter(function (it) { return String(it.id).indexOf(BOARD.prefix) !== 0; })
      .map(function (it) { return { shelf: shelf, item: it }; });
    cur.items = keep.concat(mine);
    saveLib(cur);
  }, [shelf]);

  var pick = function (name) { setShelf(name); show(name); };
  var addShelf = function () {
    var n = (window.prompt('Name for the new shelf (a unit or a concept):') || '').trim();
    if (!n || shelves.indexOf(n) >= 0) return;
    lib.current.shelves.push(n); saveLib(lib.current);
    setShelves(shelves.concat([n])); pick(n);
  };
  var dropShelf = function () {
    if (lib.current.shelves.indexOf(shelf) < 0) return;
    if (!window.confirm('Delete the shelf "' + shelf + '" and the stencils you saved on it?')) return;
    lib.current.shelves = lib.current.shelves.filter(function (x) { return x !== shelf; });
    lib.current.items = lib.current.items.filter(function (it) { return it.shelf !== shelf; });
    saveLib(lib.current);
    setShelves(shelves.filter(function (x) { return x !== shelf; })); pick(ACTIVE[0].name);
  };

  /* Autosave. The save waits 800 ms after the last change, so a tab closed inside that window used to lose the last
     edit; the page now saves at once when it is hidden or closed. A failed save (storage full or blocked) shows a
     bar instead of failing silently. */
  var latest = useRef(null);
  var [saveErr, setSaveErr] = useState(false);
  var persist = useCallback(function () {
    var l = latest.current;
    if (!l || ALL) return;
    clearTimeout(timer.current);
    try {
      /* Wiped lesson board: forget it instead of saving an empty page, so reopening redraws the lesson. */
      if (LESSON && !hasFrames(l.elements)) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, serializeAsJSON(l.elements, l.appState, l.files, 'local'));
      setSaveErr(false); latest.current = null;
    }
    catch (e) { setSaveErr(true); }
  }, []);
  var onChange = useCallback(function (elements, appState, files) {
    if (ALL) return;
    latest.current = { elements: elements, appState: appState, files: files };
    clearTimeout(timer.current);
    timer.current = setTimeout(persist, 800);
  }, [persist]);

  useEffect(function () {
    var hide = function () { persist(); };
    var vis = function () { if (document.visibilityState === 'hidden') persist(); };
    window.addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', vis);
    return function () { clearTimeout(timer.current); window.removeEventListener('pagehide', hide); document.removeEventListener('visibilitychange', vis); };
  }, [persist]);

  var allEls = null;
  if (ALL && !allEls) {
    var items = buildLibrary(convertToExcalidrawElements), x = 0, y = 0, rowH = 0, out = [];
    items.forEach(function (it) {
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      it.elements.forEach(function (e) {
        var pts = e.points || [[0, 0], [e.width || 0, e.height || 0]];
        pts.forEach(function (p) { minX = Math.min(minX, e.x + p[0]); maxX = Math.max(maxX, e.x + p[0]); minY = Math.min(minY, e.y + p[1]); maxY = Math.max(maxY, e.y + p[1]); });
        if (!e.points) { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); maxX = Math.max(maxX, e.x + (e.width || 0)); maxY = Math.max(maxY, e.y + (e.height || 0)); }
      });
      var w = maxX - minX, h = maxY - minY;
      if (x > 0 && x + w > 2600) { x = 0; y += rowH + 90; rowH = 0; }
      out.push.apply(out, convertToExcalidrawElements([{ type: 'text', x: x, y: y - 28, text: it.name + '          ', fontSize: 18, fontFamily: 6, strokeColor: '#868e96' }]));
      it.elements.forEach(function (e) { out.push(Object.assign({}, e, { x: e.x - minX + x, y: e.y - minY + y })); });
      x += 0;
      x += Math.max(w, 330) + 70; rowH = Math.max(rowH, h);
    });
    allEls = out;
  }
  var preset = null;
  if (LESSON && !ALL && !saved.current) preset = { elements: LESSON.build(convertToExcalidrawElements), appState: { viewBackgroundColor: '#ffffff', objectsSnapModeEnabled: true, currentItemStrokeWidth: 2, currentItemRoughness: 0, currentItemFontFamily: 6, currentItemFontSize: 28 } };
  var init = preset ? preset : ALL ? { elements: allEls, appState: { viewBackgroundColor: '#ffffff' }, scrollToContent: true } : saved.current
    ? { elements: saved.current.elements, appState: Object.assign({}, saved.current.appState, { openSidebar: { name: 'default', tab: 'library' } }), scrollToContent: true }
    : { elements: [], appState: { openSidebar: { name: 'default', tab: 'library' }, objectsSnapModeEnabled: true, currentItemStrokeWidth: 2, currentItemRoughness: 0, currentItemFontFamily: 6, currentItemFontSize: 20 } };

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <Excalidraw
        excalidrawAPI={onApi}
        initialData={init}
        onChange={onChange}
        onLibraryChange={onLibraryChange}
        name={BOARD.title}
        UIOptions={{ canvasActions: { loadScene: true, saveToActiveFile: false, export: { saveFileToDisk: true }, toggleTheme: true } }}
      >
        {/* The default menu also lists GitHub, Twitter and Discord links and Excalidraw+ ads; a classroom board does not need them. */}
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.DefaultItems.SearchMenu />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ToggleTheme />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>
      {simFrame !== null && SIMS && SIMS[simFrame] && <div className="simpanel" role="group" aria-label="Simulation controls" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 112, zIndex: 6, whiteSpace: 'nowrap', background: '#fff', border: '2px solid #2f9e44', borderRadius: 10, padding: '8px 14px', display: 'flex', gap: 20, alignItems: 'center', fontSize: 15, boxShadow: '0 2px 8px rgba(0,0,0,.25)' }}>
        {SIMS[simFrame].controls.map(function (c) {
          return <label key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{c.label}
            {c.options ? c.options.map(function (o) { return <button key={o} className={simVals[c.key] === o ? 'on' : ''} aria-pressed={simVals[c.key] === o} style={{ padding: '3px 9px', border: '1px solid #2f9e44', borderRadius: 6, background: simVals[c.key] === o ? '#2f9e44' : '#fff', color: simVals[c.key] === o ? '#fff' : '#1e1e1e', cursor: 'pointer' }} onClick={function () { setVal(simFrame, c.key, o); }}>{o}</button>; })
              : <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><input type="range" aria-label={c.label} min={c.min} max={c.max} step={c.step} value={simVals[c.key] === undefined ? c.value : simVals[c.key]} onChange={function (e) { setVal(simFrame, c.key, Number(e.target.value)); }} /><b style={{ minWidth: 34 }}>{Number(simVals[c.key]).toFixed(c.step < 0.1 ? 2 : 1)}</b></span>}
          </label>;
        })}
        {SIMS[simFrame].buttons.map(function (b) { return <button key={b.label} style={{ padding: '5px 12px', border: '2px solid #1971c2', borderRadius: 6, background: '#e7f5ff', cursor: 'pointer', fontWeight: 700 }} onClick={function () { runSim(simFrame, b.ev); }}>{b.label}</button>; })}
      </div>}
      {saveErr && <div className="saveerr" role="alert">Not saved: this browser's storage is full or blocked. Use the menu, Save to, so you keep this board.</div>}
      {LESSON && !ALL && <div className="shelves frames" role="toolbar" aria-label="Lesson frames">
        {LESSON.FRAMES.map(function (n, i) { return <button key={n} onClick={function () { goFrame(i); }}>{n}</button>; })}
        <button className="add" onClick={resetLesson} title="Erase what you wrote and redraw the lesson">Start over</button>
      </div>}
      {!ALL && <div className="shelves" role="tablist" aria-label="Stencil shelves">
        {shelves.map(function (n) {
          return <button key={n} role="tab" aria-selected={n === shelf} className={n === shelf ? 'on' : ''} onClick={function () { pick(n); }}>{n}</button>;
        })}
        <button className="add" onClick={addShelf} title="New shelf for a unit or concept">+ Shelf</button>
        {lib.current.shelves.indexOf(shelf) >= 0 && <button className="add" onClick={dropShelf} title="Delete this shelf">Delete shelf</button>}
      </div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
