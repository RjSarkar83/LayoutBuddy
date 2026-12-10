/* ============================================================
   LayoutBuddy — minimal 2D layout editor
   Vanilla JS · no build · no dependencies
   ============================================================ */
'use strict';

/* ---------- constants ---------- */
const SNAP = 1.016;   // 1-inch drag-snap step (1 in = 0.0254 m × 40 px)
const MINOR = 1.016;  // minor grid line step = 1 inch (1 in = 0.0254 m × 40 px)
const MAJOR = 12.192; // major grid line step = 1 foot (12 in)
const MIN_SIZE = 1.016; // 1-inch minimum object size

/* ---------- tiny helpers ----------
   NOTE: `f` and `esc` are defined in assets.js (shared global scope) —
   do NOT redeclare them here, it would throw a SyntaxError. */
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* snap step = 1 inch on every page (40 px = 1 m → 1 in = 1.016 px) */
const snapStep = () => SNAP;
const snapv = (v) => { const s = snapStep(); return Math.round(v / s) * s; };

/* ---------- state ---------- */
let uid = 1;
const newId = () => 'o' + (uid++);

const state = {
  page: { w: 480, h: 320, bg: '#ffffff' },
  objects: [],
  /* multi-page (r37): current page is live (page/objects); others live in pages[] */
  pageName: 'Page 1',
  pageOrder: ['Page 1'],
  pages: [],
  sel: new Set(),
  tool: 'select',
  zoom: 1,
  pan: { x: 0, y: 0 },
  grid: true,
  snap: true,
  alignTo: 'sel',
  elevTheme: {},         // alignment target: sel = selection group · page = page edges
  unit: 'in',              // display unit: in | m | ft | mm (default INCHES — internal stays px @40/m)
  marquee: null,
  gesture: null,
  guides: [],              // smart alignment guides shown while dragging
  pinch: null,             // two-finger touch zoom session
  space: false,
  addSeq: 0,
};

let undoStack = [];
let redoStack = [];
let editing = null;          // inline text edit session
let propsBefore = null;      // snapshot before property editing

/* ---------- DOM ---------- */
const svg = $('#canvas');
const stage = $('#stage');
const worldG = $('#world');
const gridLayer = $('#gridLayer');
const objLayer = $('#objLayer');
const uiLayer = $('#uiLayer');
const propsEl = $('#props');
const badge = $('#badge');
const toastEl = $('#toast');
const inlineEdit = $('#inlineEdit');
const fileInput = $('#fileInput');

const byId = (id) => state.objects.find((o) => o.id === id);

/* ============================================================
   History
   ============================================================ */
const snap = () => JSON.stringify({ page: state.page, objects: state.objects, pageName: state.pageName, pageOrder: state.pageOrder, pages: state.pages });

function pushUndo(before) {
  if (before == null || before === snap()) return;
  undoStack.push(before);
  if (undoStack.length > 120) undoStack.shift();
  redoStack = [];
}

/* ============================================================
   💾 Autosave + restore — har change localStorage me
   (armed only after boot, so default load never clobbers
   a previous session the user may still want to restore)
   ============================================================ */
const AS_KEY = 'layoutbuddy_autosave_v1';
const AS_HIST = 'layoutbuddy_autosave_hist_v1';   /* last5 snapshots */
let asArmed = false, asTimer = 0;
function scheduleAutosave() {
  if (!asArmed) return;
  clearTimeout(asTimer);
  asTimer = setTimeout(autosaveWrite, 800);
}
function autosaveWrite() {
  try {
    const data = { app: 'layoutbuddy', version: 1, ts: Date.now(), unit: state.unit,
      alignTo: state.alignTo, elevTheme: state.elevTheme || {}, page: state.page, objects: state.objects,
      pageName: state.pageName, pageOrder: state.pageOrder, pages: state.pages };
    const next = JSON.stringify(data);
    const prev = localStorage.getItem(AS_KEY);
    if (prev && prev !== next) {
      /* previous snapshot ko history me daalo (max5) */
      let hist = [];
      try { hist = JSON.parse(localStorage.getItem(AS_HIST) || '[]'); } catch (e2) { hist = []; }
      if (!Array.isArray(hist)) hist = [];
      hist.unshift({ ts: Date.now(), data: prev });
      try { localStorage.setItem(AS_HIST, JSON.stringify(hist.slice(0, 5))); } catch (e3) { /* full — chhod do */ }
    }
    localStorage.setItem(AS_KEY, next);
  } catch (e) { /* quota / private mode — chup reh */ }
}
function openHist() {
  let hist = [];
  try { hist = JSON.parse(localStorage.getItem(AS_HIST) || '[]'); } catch (e) { hist = []; }
  if (!Array.isArray(hist)) hist = [];
  $('#histBody').innerHTML = hist.length
    ? hist.map((h, i) => {
        let n = 0;
        try { n = (JSON.parse(h.data) || {}).objects?.length || 0; } catch (e) { n = 0; }
        return `<button class="btn wide hist-row" data-hist="${i}">🕘 ${new Date(h.ts).toLocaleString()} — <b>${n}</b> objects</button>`;
      }).join('')
    : '<p class="note">Abhi koi purana version nahi — kuch edit karo, autosave history ban jayegi.</p>';
  $('#histModal').hidden = false;
}
function autosaveOffer() {
  try {
    const d = JSON.parse(localStorage.getItem(AS_KEY) || 'null');
    if (!d || d.app !== 'layoutbuddy' || !Array.isArray(d.objects) || !d.objects.length || !d.page) return;
    const c = $('#restoreCount');
    if (c) c.textContent = d.objects.length;
    const bar = $('#restoreBar');
    if (bar) bar.hidden = false;
  } catch (e) { /* corrupt — ignore */ }
}
function restore(s) {
  const d = JSON.parse(s);
  state.page = d.page;
  state.objects = d.objects;
  state.pageName = d.pageName || 'Page 1';
  state.pageOrder = Array.isArray(d.pageOrder) && d.pageOrder.length ? d.pageOrder : ['Page 1'];
  state.pages = Array.isArray(d.pages) ? d.pages : [];
  state.sel = new Set([...state.sel].filter((id) => state.objects.some((o) => o.id === id)));
  bumpUid();
  renderAll();
  scheduleAutosave();
}
function undo() {
  if (!undoStack.length) return toast('Nothing to undo');
  redoStack.push(snap());
  restore(undoStack.pop());
  toast('Undid ✓');
}
function redo() {
  if (!redoStack.length) return toast('Nothing to redo');
  undoStack.push(snap());
  restore(redoStack.pop());
  toast('Redid ✓');
}
function bumpUid() {
  state.objects.forEach((o) => {
    const m = /^o(\d+)$/.exec(o.id || '');
    if (m) uid = Math.max(uid, +m[1] + 1);
  });
}

/* ============================================================
   Geometry
   ============================================================ */
function objBox(o) {
  if (o.type === 'line') {
    const x = Math.min(o.x, o.x + o.w);
    const y = Math.min(o.y, o.y + o.h);
    return { x, y, w: Math.abs(o.w), h: Math.abs(o.h) };
  }
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}
function rotCorners(o) {
  const b = objBox(o);
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const r = (o.rot || 0) * Math.PI / 180;
  const cos = Math.cos(r), sin = Math.sin(r);
  return [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]
    .map(([px, py]) => {
      const dx = px - cx, dy = py - cy;
      return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
    });
}
function aabb(o) {
  const c = rotCorners(o);
  const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
function selAABB() {
  const list = [...state.sel].map(byId).filter(Boolean);
  if (!list.length) return null;
  const bs = list.map(aabb);
  const x = Math.min(...bs.map((b) => b.x));
  const y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
}
function screenToWorld(sx, sy) {
  const r = stage.getBoundingClientRect();
  return [(sx - r.left - state.pan.x) / state.zoom, (sy - r.top - state.pan.y) / state.zoom];
}
function worldToScreen(wx, wy) {
  return [wx * state.zoom + state.pan.x, wy * state.zoom + state.pan.y];
}

/* ============================================================
   Rendering
   ============================================================ */
function objMarkup(o) {
  let inner = '';
  let hit = '';

  if (o.type === 'asset') {
    const a = ASSET_MAP[o.assetId];
    /* labelOff = user cleared the label → draw blank instead of the default text */
    inner = a ? a.draw(o.w, o.h, o.labelOff ? ' ' : (o.label || ''), o) : '';
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  } else if (o.type === 'image') {
    inner = `<image href="${esc(o.src || '')}" x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" preserveAspectRatio="none"/>`;
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  }
  if (o.type === 'rect') {
    inner = R(0, 0, o.w, o.h, { f: o.fill, s: o.stroke, sw: o.sw, rx: o.rx || 0, dash: o.dash || '' });
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  } else if (o.type === 'ellipse') {
    inner = E(o.w / 2, o.h / 2, o.w / 2, o.h / 2, { f: o.fill, s: o.stroke, sw: o.sw });
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  } else if (o.type === 'line') {
    inner = L(0, 0, o.w, o.h, { s: o.stroke, sw: o.sw, cap: o.cap, dash: o.dash || '' });
    if (o.arrow) {
      /* arrowhead at the (w,h) end, sized off the line width */
      const ang = Math.atan2(o.h, o.w);
      const hl = Math.min(16, Math.hypot(o.w, o.h) * 0.4) + o.sw;
      const wing = hl * 0.45;
      const bx = o.w - Math.cos(ang) * hl, by = o.h - Math.sin(ang) * hl;
      const p1x = bx - Math.sin(ang) * wing, p1y = by + Math.cos(ang) * wing;
      const p2x = bx + Math.sin(ang) * wing, p2y = by - Math.cos(ang) * wing;
      inner += `<path d="M${f(o.w)},${f(o.h)} L${f(p1x)},${f(p1y)} L${f(p2x)},${f(p2y)} Z" fill="${o.stroke}" stroke="${o.stroke}" stroke-width="0.8" stroke-linejoin="round"/>`;
    }
  } else if (o.type === 'text') {
    inner = `<text x="0" y="${f(o.fontSize)}" fill="${o.fill}" font-size="${f(o.fontSize)}" font-family="system-ui, 'Segoe UI', Roboto, sans-serif" font-weight="${o.weight || 400}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(o.text)}</text>`;
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  } else if (o.type === 'path') {
    /* exploded part: d lives in original draw coords → shift/scale into the box */
    const sx = o._ow ? o.w / o._ow : 1;
    const sy = o._oh ? o.h / o._oh : 1;
    const tr = [];
    if (sx !== 1 || sy !== 1) tr.push(`scale(${f(sx)} ${f(sy)})`);
    if (o._lx || o._ly) tr.push(`translate(${f(-(o._lx || 0))} ${f(-(o._ly || 0))})`);
    inner = `<path${tr.length ? ` transform="${tr.join(' ')}"` : ''} d="${esc(o.d || '')}" fill="${o.fill}" stroke="${o.stroke}" stroke-width="${f(o.sw)}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.join ? ` stroke-linejoin="${o.join}"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}/>`;
    hit = `<rect x="0" y="0" width="${f(o.w)}" height="${f(o.h)}" fill="transparent" pointer-events="all"/>`;
  }
  /* rotation centre is LOCAL (after translate), i.e. the box middle */
  const rot = o.rot ? ` rotate(${f(o.rot)} ${f(o.w / 2)} ${f(o.h / 2)})` : '';
  /* flip (mirror inside the box) + optional opacity — applied to every type */
  const flip = (o.flipX || o.flipY)
    ? `<g transform="translate(${f(o.flipX ? o.w : 0)} ${f(o.flipY ? o.h : 0)}) scale(${o.flipX ? -1 : 1} ${o.flipY ? -1 : 1})">`
    : '';
  const op = (o.op != null && +o.op < 1) ? ` opacity="${f(+o.op)}"` : '';
  return `<g data-id="${o.id}" transform="translate(${f(o.x)} ${f(o.y)})${rot}"${op}>${flip}${hit}${inner}${flip ? '</g>' : ''}</g>`;
}

function gridMarkup() {
  if (!state.grid) return '';
  const { w, h } = state.page;
  const z = state.zoom;
  const sw = 1 / z;
  const minorPx = MINOR * z;          // on-screen spacing of the 1-in lines
  const fine = MINOR / 2;             // 0.5-in sub-lines for deep zoom
  let s = '';
  const vline = (x, color, w2) => { s += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f(h)}" stroke="${color}" stroke-width="${f(w2 || sw)}"/>`; };
  const hline = (y, color, w2) => { s += `<line x1="0" y1="${f(y)}" x2="${f(w)}" y2="${f(y)}" stroke="${color}" stroke-width="${f(w2 || sw)}"/>`; };

  /* zoomed way out → step majors up to 4 ft so lines stay readable */
  const majStep = (MAJOR * z >= 5) ? MAJOR : MAJOR * 4;
  /* adaptive tiers: draw each level only when its screen spacing is readable */
  if (fine * z >= 7) {                             // very zoomed in → 0.5-in lines
    for (let j = 1; j * fine <= w + 0.01; j += 2) vline(j * fine, '#f1f5fb');
    for (let j = 1; j * fine <= h + 0.01; j += 2) hline(j * fine, '#f1f5fb');
  }
  if (minorPx >= 7) {                              // 1-in minor grid
    for (let k = 0; k * MINOR <= w + 0.01; k++) { if (k % 12 === 0) continue; vline(k * MINOR, '#e3e9f2'); }
    for (let k = 0; k * MINOR <= h + 0.01; k++) { if (k % 12 === 0) continue; hline(k * MINOR, '#e3e9f2'); }
  }
  for (let k = 0; k * majStep <= w + 0.01; k++) vline(k * majStep, '#c9d3e2');   // 1-ft major grid
  for (let k = 0; k * majStep <= h + 0.01; k++) hline(k * majStep, '#c9d3e2');
  vline(w / 2, '#c7d2fe', 1.3 / z);               // page centre cross
  hline(h / 2, '#c7d2fe', 1.3 / z);
  return s;
}

/* ---------- smart alignment guides (move gesture) ---------- */
const GUIDE_TOL = 6;   // screen px — world tolerance = GUIDE_TOL / zoom

function guideCandidates(exclude) {
  const xs = [], ys = [];
  const P = state.page;
  const addX = (v, a, b) => xs.push({ v, a, b });
  const addY = (v, a, b) => ys.push({ v, a, b });
  addX(0, 0, P.h); addX(P.w / 2, 0, P.h); addX(P.w, 0, P.h);
  addY(0, 0, P.w); addY(P.h / 2, 0, P.w); addY(P.h, 0, P.w);
  for (const o of state.objects) {
    if (exclude && exclude.has(o.id)) continue;
    const b = aabb(o);
    addX(b.x, b.y, b.y + b.h); addX(b.x + b.w / 2, b.y, b.y + b.h); addX(b.x + b.w, b.y, b.y + b.h);
    addY(b.y, b.x, b.x + b.w); addY(b.y + b.h / 2, b.x, b.x + b.w); addY(b.y + b.h, b.x, b.x + b.w);
  }
  return { xs, ys };
}

/* nearest (key → candidate) pair within tol; returns null when nothing aligns */
function bestSnap(keys, cands, tol) {
  let best = null;
  for (const k of keys) {
    for (const c of cands) {
      const d = c.v - k;
      if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, c };
    }
  }
  return best;
}

function uiMarkup() {
  const z = state.zoom;
  let s = '';

  if (state.marquee) {
    const m = state.marquee;
    s += `<rect x="${f(m.x)}" y="${f(m.y)}" width="${f(m.w)}" height="${f(m.h)}" fill="rgba(79,70,229,.08)" stroke="#4f46e5" stroke-width="${f(1.4 / z)}" stroke-dasharray="${f(5 / z)} ${f(4 / z)}"/>`;
  }

  /* smart alignment guides — pink lines (draw before the selection early-return:
     drawing a new shape has no selection but still shows guides) */
  const gw = 1.4 / z;
  for (const gd of state.guides) {
    const a = gd.a - 6 / z, b = gd.b + 6 / z;
    if (gd.axis === 'v') s += `<line x1="${f(gd.v)}" y1="${f(a)}" x2="${f(gd.v)}" y2="${f(b)}" stroke="#f43f5e" stroke-width="${f(gw)}" stroke-linecap="round"/>`;
    else s += `<line x1="${f(a)}" y1="${f(gd.v)}" x2="${f(b)}" y2="${f(gd.v)}" stroke="#f43f5e" stroke-width="${f(gw)}" stroke-linecap="round"/>`;
  }

  /* measure tool — live tape preview (blue dashed line + perpendicular ticks) */
  if (state.gesture && state.gesture.type === 'measure' && state.gesture.x1 != null) {
    const mg = state.gesture;
    const mdx = mg.x1 - mg.ax, mdy = mg.y1 - mg.ay;
    const md = Math.hypot(mdx, mdy) || 1;
    const tlen = 7 / z;
    const txx = (-mdy / md) * tlen, tyy = (mdx / md) * tlen;
    s += `<line x1="${f(mg.ax)}" y1="${f(mg.ay)}" x2="${f(mg.x1)}" y2="${f(mg.y1)}" stroke="#2563eb" stroke-width="${f(2 / z)}" stroke-dasharray="${f(7 / z)} ${f(5 / z)}"/>`;
    s += `<line x1="${f(mg.ax - txx)}" y1="${f(mg.ay - tyy)}" x2="${f(mg.ax + txx)}" y2="${f(mg.ay + tyy)}" stroke="#2563eb" stroke-width="${f(1.6 / z)}" stroke-linecap="round"/>`;
    s += `<line x1="${f(mg.x1 - txx)}" y1="${f(mg.y1 - tyy)}" x2="${f(mg.x1 + txx)}" y2="${f(mg.y1 + tyy)}" stroke="#2563eb" stroke-width="${f(1.6 / z)}" stroke-linecap="round"/>`;
    s += `<circle cx="${f((mg.ax + mg.x1) / 2)}" cy="${f((mg.ay + mg.y1) / 2)}" r="${f(3 / z)}" fill="#2563eb"/>`;
  }

  const ids = [...state.sel];
  if (!ids.length) return s;

  const hs = 9 / z;          // handle size (screen-constant)
  const rw = 1.5 / z;        // selection stroke

  if (ids.length === 1) {
    const o = byId(ids[0]);
    if (!o) return s;
    const b = objBox(o);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const gRot = o.rot ? ` rotate(${f(o.rot)} ${f(cx)} ${f(cy)})` : '';
    s += `<g transform="${gRot}">`;
    s += `<rect x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" fill="none" stroke="#4f46e5" stroke-width="${f(rw)}" stroke-dasharray="${f(6 / z)} ${f(4 / z)}"/>`;

    if (o.type === 'line') {
      if (!o.rot) {
        s += `<circle data-handle="p1" cx="${f(o.x)}" cy="${f(o.y)}" r="${f(hs * 0.7)}" fill="#fff" stroke="#4f46e5" stroke-width="${f(rw)}"/>`;
        s += `<circle data-handle="p2" cx="${f(o.x + o.w)}" cy="${f(o.y + o.h)}" r="${f(hs * 0.7)}" fill="#fff" stroke="#4f46e5" stroke-width="${f(rw)}"/>`;
      }
    } else if (o.type !== 'text') {
      const pts = {
        nw: [b.x, b.y], n: [b.x + b.w / 2, b.y], ne: [b.x + b.w, b.y],
        e: [b.x + b.w, b.y + b.h / 2], se: [b.x + b.w, b.y + b.h],
        s: [b.x + b.w / 2, b.y + b.h], sw: [b.x, b.y + b.h], w: [b.x, b.y + b.h / 2],
      };
      for (const k in pts) {
        const [px, py] = pts[k];
        s += `<rect data-handle="${k}" x="${f(px - hs / 2)}" y="${f(py - hs / 2)}" width="${f(hs)}" height="${f(hs)}" rx="${f(hs * 0.22)}" fill="#fff" stroke="#4f46e5" stroke-width="${f(rw)}"/>`;
      }
    }
    // rotate handle
    s += `<line x1="${f(cx)}" y1="${f(b.y)}" x2="${f(cx)}" y2="${f(b.y - 16 / z)}" stroke="#4f46e5" stroke-width="${f(rw)}"/>`;
    s += `<circle data-handle="rotate" cx="${f(cx)}" cy="${f(b.y - 20 / z)}" r="${f(6.5 / z)}" fill="#f59e0b" stroke="#fff" stroke-width="${f(rw)}"/>`;
    s += `</g>`;

    // dimension label (unrotated, screen-sized, unit-aware)
    const szt = `${pxToUnitStr(b.w)} × ${pxToUnitStr(b.h)} ${unitLabel()}`;
    const tw = Math.max(92, szt.length * 6.4 + 16);
    s += `<g transform="translate(${f(b.x + b.w)} ${f(b.y + b.h)})"><rect x="${f(6 / z)}" y="${f(4 / z)}" width="${f(tw / z)}" height="${f(18 / z)}" rx="${f(4 / z)}" fill="#0f172a" opacity=".85"/><text x="${f((6 + tw / 2) / z)}" y="${f(17 / z)}" fill="#fff" font-size="${f(11 / z)}" text-anchor="middle" font-family="system-ui, sans-serif">${szt}</text></g>`;
  } else {
    const u = selAABB();
    if (!u) return s;
    s += `<rect x="${f(u.x)}" y="${f(u.y)}" width="${f(u.w)}" height="${f(u.h)}" fill="none" stroke="#4f46e5" stroke-width="${f(rw)}" stroke-dasharray="${f(6 / z)} ${f(4 / z)}"/>`;
    s += `<g transform="translate(${f(u.x + u.w)} ${f(u.y + u.h)})"><rect x="${f(6 / z)}" y="${f(4 / z)}" width="${f(66 / z)}" height="${f(18 / z)}" rx="${f(4 / z)}" fill="#0f172a" opacity=".85"/><text x="${f(39 / z)}" y="${f(17 / z)}" fill="#fff" font-size="${f(11 / z)}" text-anchor="middle" font-family="system-ui, sans-serif">${ids.length} selected</text></g>`;
  }
  return s;
}

function renderScene() {
  worldG.setAttribute('transform', `translate(${f(state.pan.x)} ${f(state.pan.y)}) scale(${f(state.zoom)})`);
  const { w, h, bg } = state.page;
  gridLayer.innerHTML = gridMarkup();
  objLayer.innerHTML = state.objects.filter((o) => !o.hidden).map(objMarkup).join('');
  uiLayer.innerHTML = uiMarkup();
  // page rect lives in static HTML; update attrs
  const pageRect = $('#pageRect');
  pageRect.setAttribute('width', f(w));
  pageRect.setAttribute('height', f(h));
  pageRect.setAttribute('fill', bg);
}

function renderStatus() {
  $('#zoomLabel').textContent = Math.round(state.zoom * 100) + '%';
  const n = state.sel.size;
  $('#stSel').textContent = n === 0 ? 'Nothing selected'
    : n === 1 ? describeSel() : `${n} objects selected`;
  $('#btnGrid').classList.toggle('active', state.grid);
  $('#btnSnap').classList.toggle('active', state.snap);
  $('#btnUndo').disabled = !undoStack.length;
  $('#btnRedo').disabled = !redoStack.length;
  document.querySelectorAll('[data-tool]').forEach((b) =>
    b.classList.toggle('active', b.dataset.tool === state.tool));
  svg.dataset.tool = state.tool;
  const tip = $('#stTip');
  if (tip) tip.textContent = TIPS[state.tool] || TIPS.select;
}
/* contextual status-bar hint per tool */
const TIPS = {
  select: 'Wheel = zoom · Space+drag = pan · Shift+click = multi · Pink line = smart align · Ctrl+Alt+L/R/T/B/H/M align',
  rect: 'Drag to draw a box · Shift = square · R',
  ellipse: 'Drag to draw a circle · Shift = perfect circle · C',
  line: 'Drag to draw a line · Shift = 45° steps · L',
  text: 'Click the page to type · double-click existing text to edit · T',
  hand: 'Drag to pan the view · or hold Space · H',
};
function describeSel() {
  const o = byId([...state.sel][0]);
  if (!o) return 'Nothing selected';
  const names = { rect: 'Rectangle', ellipse: 'Circle', line: 'Line / Wall', text: 'Text', asset: (ASSET_MAP[o.assetId] || {}).name || 'Item' };
  const b = objBox(o);
  return `${o.name || names[o.type] || 'Object'} · ${pxToUnitStr(b.w)} × ${pxToUnitStr(b.h)} ${unitLabel()}`;
}

function renderAll() {
  renderScene();
  renderProps();
  renderStatus();
  renderLayers();
  document.body.classList.toggle('has-sel', state.sel.size > 0);
}
/* shared nudge (arrow keys + touch pad) — CAD-style fine move */
function nudgeSel(dx, dy) {
  if (!state.sel.size) return;
  const before = snap();
  [...state.sel].forEach((id) => { const o = byId(id); if (o) { o.x += dx; o.y += dy; } });
  pushUndo(before);
  renderAll();
}
/* rAF-coalesced scene renderer — drag/pinch hot path. First call in a frame
   renders synchronously (keeps pointer semantics crisp); bursts inside the
   same frame collapse into ONE rAF render → ≤2 draws/frame instead of N. */
let sceneLast = 0, sceneRAF = 0;
function scheduleScene() {
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if (now - sceneLast >= 16) {
    sceneLast = now;
    renderScene();
    return;
  }
  if (!sceneRAF) {
    sceneRAF = requestAnimationFrame(() => {
      sceneRAF = 0;
      sceneLast = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      renderScene();
    });
  }
}

/* ============================================================
   Layers panel — every object as a separate, editable layer
   ============================================================ */
function layerName(o) {
  if (o.name) return o.name;
  if (o.type === 'text') return String(o.text || 'Text').slice(0, 20);
  if (o.type === 'asset') return (ASSET_MAP[o.assetId] || {}).name || 'Item';
  /* minimal one-word labels for the layers list */
  return ({ rect: 'Rect', ellipse: 'Circle', line: 'Line', path: 'Shape', image: 'Image' })[o.type] || typeName(o);
}
function renderLayers() {
  const list = $('#layerList');
  if (!list) return;
  const cnt = $('#layerCount');
  if (cnt) cnt.textContent = state.objects.length;
  const rows = [];
  for (let i = state.objects.length - 1; i >= 0; i--) {
    const o = state.objects[i];
    rows.push(`<div class="layer${state.sel.has(o.id) ? ' sel' : ''}${o.hidden ? ' off' : ''}" data-lid="${o.id}" title="Select · dbl-click = rename">
      <button class="lay-eye" data-lay="eye" title="Show / hide / छुपाएँ">${o.hidden ? '🚫' : '👁'}</button>
      <button class="lay-eye" data-lay="lock" title="Lock / unlock — locked par canvas se select nahi hoga">${o.locked ? '🔒' : '🔓'}</button>
      <span class="lay-name">${esc(layerName(o))}</span>
      <span class="lay-ops">
        <button class="lay-btn" data-lay="up" title="Forward / आगे">▲</button>
        <button class="lay-btn" data-lay="down" title="Backward / पीछे">▼</button>
        <button class="lay-btn" data-lay="del" title="Delete / हटाएँ">🗑</button>
      </span>
    </div>`);
  }
  list.innerHTML = rows.join('') || '<div class="lay-empty">Khali — item add karo</div>';
}
function layerMove(id, dir) {
  const i = state.objects.findIndex((o) => o.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.objects.length) return;
  const before = snap();
  const arr = state.objects.slice();
  [arr[i], arr[j]] = [arr[j], arr[i]];
  state.objects = arr;
  pushUndo(before);
  renderAll();
}
function layerHide(id) {
  const o = byId(id);
  if (!o) return;
  const before = snap();
  o.hidden = !o.hidden;
  if (o.hidden) state.sel.delete(id);
  pushUndo(before);
  renderAll();
}
function layerLock(id) {
  const o = byId(id);
  if (!o) return;
  const before = snap();
  o.locked = !o.locked;
  if (o.locked) state.sel.delete(id);
  pushUndo(before);
  renderAll();
  toast(o.locked ? '🔒 Locked — ab canvas par select nahi hoga' : '🔓 Unlocked');
}
function layerDelete(id) {
  const i = state.objects.findIndex((o) => o.id === id);
  if (i < 0) return;
  const before = snap();
  state.objects.splice(i, 1);
  state.sel.delete(id);
  pushUndo(before);
  renderAll();
  toast('Layer deleted ✓ (Ctrl+Z wapas laayega)');
}
function layerRename(id) {
  const row = document.querySelector(`.layer[data-lid="${id}"]`);
  const o = byId(id);
  if (!row || !o) return;
  const nameEl = row.querySelector('.lay-name');
  if (!nameEl || row.querySelector('.lay-name-input')) return;
  const before = snap();
  const inp = document.createElement('input');
  inp.className = 'lay-name-input';
  inp.value = o.name || layerName(o);
  nameEl.replaceWith(inp);
  inp.focus();
  inp.select();
  let done = false;
  const commit = (save) => {
    if (done) return;
    done = true;
    if (save) {
      const v = inp.value.trim();
      if (v && v !== layerName(o)) { o.name = v; pushUndo(before); }
    }
    renderAll();
  };
  inp.addEventListener('keydown', (e) => {
    e.stopPropagation();               /* Enter/Esc must not hit global shortcuts */
    if (e.key === 'Enter') commit(true);
    else if (e.key === 'Escape') commit(false);
  });
  inp.addEventListener('blur', () => commit(true));
}
(() => {
  const listEl = $('#layerList');
  if (!listEl) return;
  listEl.addEventListener('click', (e) => {
    const row = e.target.closest('.layer');
    if (!row) return;
    const id = row.dataset.lid;
    const btn = e.target.closest('[data-lay]');
    if (btn) {
      if (btn.dataset.lay === 'eye') { layerHide(id); return; }
      if (btn.dataset.lay === 'lock') { layerLock(id); return; }
      if (btn.dataset.lay === 'up') { layerMove(id, 1); return; }
      if (btn.dataset.lay === 'down') { layerMove(id, -1); return; }
      if (btn.dataset.lay === 'del') { layerDelete(id); return; }
    }
    if (e.target.closest('.lay-name-input')) return;
    if (e.shiftKey) {
      const mem = groupMembers(id);
      const any = mem.some((m) => state.sel.has(m));
      mem.forEach((m) => { if (any) state.sel.delete(m); else state.sel.add(m); });
    } else {
      state.sel = new Set(groupMembers(id));
    }
    renderAll();
  });
  listEl.addEventListener('dblclick', (e) => {
    const nameEl = e.target.closest('.lay-name');
    if (!nameEl) return;
    const row = nameEl.closest('.layer');
    if (row) layerRename(row.dataset.lid);
  });
})();

/* ============================================================
   Properties panel
   ============================================================ */
function m(v) { return (v / 40); }          // px → meters
function u(v) { return v * 40; }            // meters → px

/* ---------- display units: m / ft / in / mm (internal always px @ 40/m) ---------- */
const UNITS = {
  m:  { s: 1, dp: 2, step: 0.01 },
  ft: { s: 3.280839895, dp: 2, step: 0.01 },
  in: { s: 39.37007874, dp: 2, step: 1 },
  mm: { s: 1000, dp: 1, step: 1 },
};
function unitCfg() { return UNITS[state.unit] || UNITS.m; }
function unitLabel() { return UNITS[state.unit] ? state.unit : 'm'; }
function rdp(v, dp) { const p = Math.pow(10, dp); return Math.round(v * p) / p; }
function mToUnit(mVal) { const c = unitCfg(); return rdp(mVal * c.s, c.dp); }   // meters → unit number
function unitToM(val) { return val / unitCfg().s; }                            // unit → meters
function pxToUnit(px) { return mToUnit(m(px)); }                               // px → unit number
function pxToUnitStr(px) { return pxToUnit(px).toFixed(unitCfg().dp); }        // px → unit string
function areaToUnitStr(m2) {
  const c = unitCfg();
  const a = m2 * c.s * c.s;
  const dp = state.unit === 'mm' ? 0 : (a >= 10 ? 1 : 2);
  return rdp(a, dp) + ' ' + unitLabel() + '²';
}
function fm(v) { return pxToUnit(v); }        // input-value helper (unit-aware)
/* quick-size chip numbers: whole inches in 'in' mode, unit dp elsewhere */
function chipN(mVal) { return state.unit === 'in' ? Math.round(mToUnit(mVal)) : mToUnit(mVal); }

function typeName(o) {
  return { rect: 'Rectangle', ellipse: 'Circle / Oval', line: 'Line / Wall', text: 'Text', path: 'Shape (ungrouped part)', image: 'Image / Logo', asset: (ASSET_MAP[o.assetId] || {}).name || 'Item' }[o.type] || 'Object';
}
function hasLabel(o) {
  if (o.type !== 'asset') return false;
  const a = ASSET_MAP[o.assetId];
  return !!(a && a.draw.length >= 3);
}
/* visible default text of an asset's label slot (probe the draw with a marker) */
function assetDefaultLabel(o) {
  const a = ASSET_MAP[o.assetId];
  if (!a || a.draw.length < 3) return '';
  const texts = (m) => {
    try {
      const r = new DOMParser().parseFromString(
        `<svg xmlns="http://www.w3.org/2000/svg">${m}</svg>`, 'image/svg+xml');
      return [...r.documentElement.querySelectorAll('text')].map((t) => t.textContent);
    } catch (e) { return []; }
  };
  try {
    const MARK = '@@LB@@';
    const t0 = texts(a.draw(o.w, o.h, ''));
    const t1 = texts(a.draw(o.w, o.h, MARK));
    for (let i = 0; i < t1.length; i++) if (t1[i] === MARK) return t0[i] || '';
  } catch (e) { /* ignore */ }
  return '';
}
/* quick-pick colour swatches (one-tap, no OS picker needed) */
const SW_COLORS = ['#ffffff', '#f1f5f9', '#0f172a', '#dc2626', '#f59e0b', '#16a34a', '#2563eb', '#7c3aed', '#db2777'];
function swatchRow(prop, cur) {
  return `<div class="swatches" data-swatch-for="${prop}">${SW_COLORS.map((c) =>
    `<button type="button" class="sw${cur === c ? ' on' : ''}" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
}

function renderProps() {
  /* self-heal: drop selection ids that no longer exist */
  if (state.sel.size) {
    state.sel = new Set([...state.sel].filter((id) => state.objects.some((o) => o.id === id)));
  }
  const ids = [...state.sel];
  if (!ids.length) {
    const p = state.page;
    propsEl.innerHTML = `
      <div class="p-head">📄 Page</div>
      <div class="p-body">
        <div class="p-label">Quick sizes</div>
        <div class="chips">
          <button class="chip" data-page="12x8">Shop ${chipN(12)}×${chipN(8)}</button>
          <button class="chip" data-page="10x7">Store ${chipN(10)}×${chipN(7)}</button>
          <button class="chip" data-page="8x6">Room ${chipN(8)}×${chipN(6)}</button>
          <button class="chip" data-page="6.4x4">Front ${chipN(6.4)}×${chipN(4)}</button>
          <button class="chip" data-page="1.8288x0.9144">Flex 6×3 ft</button>
          <button class="chip" data-page="2.4384x1.2192">Board 8×4 ft</button>
        </div>
        <div class="row2">
          <label>Width (${unitLabel()})<input type="number" data-page-prop="w" step="${unitCfg().step}" min="${mToUnit(0.3)}" max="${mToUnit(60)}" value="${fm(p.w)}"></label>
          <label>Height (${unitLabel()})<input type="number" data-page-prop="h" step="${unitCfg().step}" min="${mToUnit(0.3)}" max="${mToUnit(60)}" value="${fm(p.h)}"></label>
        </div>
        <label class="iline">Background <input type="color" data-page-prop="bg" value="${p.bg}"></label>
        <label class="iline"><input type="checkbox" data-page-prop="grid" ${state.grid ? 'checked' : ''}> Show grid</label>
        <label class="iline"><input type="checkbox" data-page-prop="snap" ${state.snap ? 'checked' : ''}> Snap to grid (${mToUnit(snapStep() / 40)} ${unitLabel()})</label>
      </div>
      <div class="p-head">💡 How to use</div>
      <div class="p-body tips">
        <p><b>1.</b> Click an item on the left — or drag it onto the page.</p>
        <p><b>2.</b> Drag to move · corner dots resize · orange dot rotates.</p>
        <p><b>3.</b> Double-click any text to edit it.</p>
        <p><b>4.</b> <kbd>Ctrl</kbd>+<kbd>Z</kbd> undo · <kbd>Del</kbd> remove.</p>
        <p><b>📐</b> Grid + snap = <b>1 inch</b> — shapes hamesha 1 in par align.</p>
        <button class="btn wide" data-cmd="areareport">📊 Area Report — total carpet area</button>
        <button class="btn wide" data-cmd="frontextras">📐 Front Dimensions + Material Legend</button>
        <button class="btn wide" data-cmd="addfloor">🏗️ Add Floor — ek aur manzil (G+n)</button>
        <button class="btn wide" data-cmd="hist">📜 Version History — last5 autosaves</button>
        <button class="btn wide" data-cmd="cost">💰 Cost Estimate — BOQ (paint + flooring)</button>
        <button class="btn wide" data-cmd="help">Open full help</button>
      </div>`;
    return;
  }

  const multi = ids.length > 1;
  const o = byId(ids[0]);
  let html = `<div class="p-head">🎛 ${multi ? `${ids.length} objects` : typeName(o)}</div><div class="p-body">`;

  if (!multi) {
    if (o.type === 'line') {
      html += `<div class="row2">
        <label>X1 (${unitLabel()})<input type="number" data-prop="x1" step="${unitCfg().step}" value="${fm(o.x)}"></label>
        <label>Y1 (${unitLabel()})<input type="number" data-prop="y1" step="${unitCfg().step}" value="${fm(o.y)}"></label>
        <label>X2 (${unitLabel()})<input type="number" data-prop="x2" step="${unitCfg().step}" value="${fm(o.x + o.w)}"></label>
        <label>Y2 (${unitLabel()})<input type="number" data-prop="y2" step="${unitCfg().step}" value="${fm(o.y + o.h)}"></label>
      </div>`;
    } else {
      html += `<div class="row2">
        <label>X (${unitLabel()})<input type="number" data-prop="x" step="${unitCfg().step}" value="${fm(o.x)}"></label>
        <label>Y (${unitLabel()})<input type="number" data-prop="y" step="${unitCfg().step}" value="${fm(o.y)}"></label>
        <label>W (${unitLabel()})<input type="number" data-prop="w" step="${unitCfg().step}" min="${mToUnit(m(MIN_SIZE))}" value="${fm(o.w)}"></label>
        <label>H (${unitLabel()})<input type="number" data-prop="h" step="${unitCfg().step}" min="${mToUnit(m(MIN_SIZE))}" value="${fm(o.h)}"></label>
      </div>`;
    }
    html += `<label>Rotation °<input type="number" data-prop="rot" step="15" value="${Math.round(o.rot || 0)}"></label>`;
    html += `<label>Opacity % <span class="note">(पारदर्शिता)</span><input type="number" data-prop="op" min="5" max="100" step="5" value="${Math.round((o.op == null ? 1 : o.op) * 100)}"></label>`;

    if (o.type === 'text') {
      html += `<label>Text<textarea data-prop="text" rows="2">${esc(o.text)}</textarea></label>
        <div class="row2">
          <label>Font size<input type="number" data-prop="fontSize" step="1" min="6" max="120" value="${o.fontSize}"></label>
          <label class="iline nobot"><input type="checkbox" data-prop="bold" ${o.weight >= 700 ? 'checked' : ''}> Bold</label>
        </div>
        <label>Color <input type="color" data-prop="fill" value="${o.fill}"></label>
        ${swatchRow('fill', o.fill)}`;
    } else if (o.type === 'rect' || o.type === 'ellipse' || o.type === 'path') {
      html += `<label>Fill <input type="color" data-prop="fill" value="${o.fill === 'none' ? '#ffffff' : o.fill}"></label>
        ${swatchRow('fill', o.fill)}
        <label class="iline"><input type="checkbox" data-prop="fillnone" ${o.fill === 'none' ? 'checked' : ''}> No fill (transparent)</label>
        <label>Border <input type="color" data-prop="stroke" value="${o.stroke}"></label>
        ${swatchRow('stroke', o.stroke)}
        <div class="row2">
          <label>Border width<input type="number" data-prop="sw" step="0.5" min="0.5" max="20" value="${o.sw}"></label>
          ${o.type === 'rect' ? `<label>Corner radius<input type="number" data-prop="rx" step="1" min="0" max="60" value="${o.rx || 0}"></label>` : '<label></label>'}
        </div>
        <label>Stroke style / बॉर्डर<select data-prop="dash">
          <option value="" ${!o.dash ? 'selected' : ''}>Solid — सॉलिड</option>
          <option value="6 4" ${o.dash === '6 4' ? 'selected' : ''}>Dashed — डैश्ड</option>
          <option value="2 3" ${o.dash === '2 3' ? 'selected' : ''}>Dotted — डॉटेड</option>
        </select></label>`;
    } else if (o.type === 'line') {
      html += `<label>Line color <input type="color" data-prop="stroke" value="${o.stroke}"></label>
        ${swatchRow('stroke', o.stroke)}
        <div class="row2">
          <label>Line width<input type="number" data-prop="sw" step="1" min="1" max="30" value="${o.sw}"></label>
          <label class="iline nobot"><input type="checkbox" data-prop="arrow" ${o.arrow ? 'checked' : ''}> Arrow</label>
        </div>
        <label>Stroke style / बॉर्डर<select data-prop="dash">
          <option value="" ${!o.dash ? 'selected' : ''}>Solid — सॉलिड</option>
          <option value="6 4" ${o.dash === '6 4' ? 'selected' : ''}>Dashed — डैश्ड</option>
          <option value="2 3" ${o.dash === '2 3' ? 'selected' : ''}>Dotted — डॉटेड</option>
        </select></label>`;
    } else if (hasLabel(o)) {
      html += `<label>Label text <span class="note">(khali = text hatao)</span><input type="text" data-prop="label" placeholder="(default text)" value="${esc(o.labelOff ? '' : (o.label || assetDefaultLabel(o)))}"></label>`;
    } else if (o.type === 'asset') {
      html += `<p class="note">This item has a built-in style. Use position, size & rotation — or pick a coloured Basic shape.</p>`;
    }

    /* 📐 live room area — resize karo, sq ft turant update */
    if (o.type === 'asset' && o.assetId === 'room') {
      const ar = Math.round(sqftOf(o.w, o.h) * 10) / 10;
      html += `<div class="p-head">📐 Room Area</div><div class="p-body">
        <div class="room-big">${ar} <span>sq ft</span></div>
        <p class="note">${(o.w / 40).toFixed(2)} × ${(o.h / 40).toFixed(2)} m · ${(o.w / 40 * 3.280839895).toFixed(1)}' × ${(o.h / 40 * 3.280839895).toFixed(1)}' — size badlo, area apne aap</p>
        <p class="note">Naam badalne ke liye upar <b>Label text</b> field.</p>
      </div>`;
    }
  }

  /* 🎨 elevation theme handle — selection me themed panel ho toh dikhao */
  {
    const themed = ids.map((id) => byId(id)).find((ob) => ob && ob.tgrp && ob.trole);
    if (themed && typeof ELEV_THEMES !== 'undefined') {
      const cur = (state.elevTheme && state.elevTheme[themed.tgrp]) || 'classic';
      html += `<div class="p-head">🎨 Elevation Theme</div><div class="p-body"><div class="btnrow">`;
      Object.keys(ELEV_THEMES).forEach((k) => {
        const t = ELEV_THEMES[k];
        html += `<button class="btn sq${k === cur ? ' active' : ''}" data-elevtheme="${k}" title="${esc(t.name)} — poora elevation theme" style="background:${t.primary[0]};border-color:${t.primary[1]};color:#fff">${k === cur ? '✓' : ''}</button>`;
      });
      html += `</div><p class="note">Ek click = poora elevation theme (front/side/plan nahi) / एक क्लिक = पूरा थीम</p></div>`;
    }
  }
  html += `</div><div class="p-head">Arrange</div><div class="p-body">
    <div class="btnrow">
      <button class="btn sq" data-cmd="back" title="Send to back">⏪</button>
      <button class="btn sq" data-cmd="bwd" title="Backward">◀</button>
      <button class="btn sq" data-cmd="fwd" title="Forward">▶</button>
      <button class="btn sq" data-cmd="front" title="Bring to front">⏩</button>
      <button class="btn sq" data-cmd="center" title="Centre on page">🎯</button>
    </div>`;

  if (ids.length >= 1) {
    const single = ids.length === 1;
    const pg = single || state.alignTo === 'page';   // page target: single OR ⬜ Page mode
    const t = (label) => pg ? `${label} to page / पेज तक` : `${label} / ग्रुप तक`;
    /* alignment target — professional relative-to toggle */
    html += `<div class="btnrow">
      <button class="btn${!single && state.alignTo === 'sel' ? ' active' : ''}" data-alignto="sel" ${single ? 'disabled' : ''} title="Align to selection group / चुने हुए ग्रुप तक">▣ Group</button>
      <button class="btn${pg ? ' active' : ''}" data-alignto="page" title="Align to page / पेज तक">⬜ Page</button>
    </div>`;
    html += `<div class="btnrow">
      <button class="btn sq" data-align="l" title="${t('Align left')}">⇤</button>
      <button class="btn sq" data-align="h" title="${t('Align centre')}">↔</button>
      <button class="btn sq" data-align="r" title="${t('Align right')}">⇥</button>
      <button class="btn sq" data-align="t" title="${t('Align top')}">⤒</button>
      <button class="btn sq" data-align="m" title="${t('Align middle')}">↕</button>
      <button class="btn sq" data-align="b" title="${t('Align bottom')}">⤓</button>
    </div>`;
    html += `<div class="btnrow">
      <button class="btn sq" data-cmd="fliph" title="Flip horizontally — mirror left/right / आर-पार पलटें">⇄ Flip H</button>
      <button class="btn sq" data-cmd="flipv" title="Flip vertically — mirror up/down / ऊपर-नीचे पलटें">⇅ Flip V</button>`;
    if (ids.length >= 3) {
      html += `<button class="btn sq" data-align="dh" title="Distribute horizontally — equal gaps / बराबर गैप">⇥ ⇤</button>
      <button class="btn sq" data-align="dv" title="Distribute vertically — equal gaps / बराबर गैप">⤒ ⤓</button>`;
    }
    html += `</div>`;
  }

  html += `<div class="btnrow wide-row">
      <button class="btn grow" data-cmd="dup">⧉ Duplicate</button>
      <button class="btn grow danger" data-cmd="del">🗑 Delete</button>
    </div>`;
  /* Group / Ungroup actions */
  {
    const obs = ids.map((id) => byId(id)).filter(Boolean);
    const hasAsset = obs.some((ob) => ob.type === 'asset');
    const gset = new Set(obs.map((ob) => ob.gid).filter(Boolean));
    const inOneGroup = gset.size === 1 && obs.length > 1;
    const canGroup = obs.length >= 2 && !inOneGroup;
    const canUngroup = gset.size > 0 || hasAsset;
    if (canGroup || canUngroup) {
      html += `<div class="btnrow wide-row">`;
      if (canGroup) html += `<button class="btn grow" data-cmd="group" title="Selected ko ek unit banao — click se poora group select / ग्रुप बनाएँ">🔗 Group</button>`;
      if (canUngroup) html += `<button class="btn grow" data-cmd="ungroup" title="Group ya item ke parts alag karo — Ctrl+Shift+G / अलग करें">✂️ Ungroup</button>`;
      html += `</div>`;
    }
  }
  html += `</div>`;
  propsEl.innerHTML = html;
}

/* ============================================================
   Elevation theme handle — one click re-skins the WHOLE elevation
   (front + side) via tgrp/trole tags from the template builder.
   ============================================================ */
function applyElevTheme(key, grp) {
  const th = (typeof ELEV_THEMES !== 'undefined') && ELEV_THEMES[key];
  if (!th) return;
  if (!grp) {
    for (const id of state.sel) {
      const o = byId(id);
      if (o && o.tgrp) { grp = o.tgrp; break; }
    }
  }
  if (!grp) return toast('Elevation panel select karo / pehle panel chuno');
  const before = snap();
  let n = 0;
  state.objects.forEach((o) => {
    if (o.tgrp !== grp || !o.trole) return;
    if (o.trole === 'themeName') { o.text = th.name; n++; return; }
    const c = th[o.trole];
    if (!c) return;
    o.fill = c[0];
    o.stroke = (o.type === 'text') ? c[0] : (c[1] || c[0]);
    n++;
  });
  if (!n) return toast('No themed objects here');
  state.elevTheme = state.elevTheme || {};
  state.elevTheme[grp] = key;
  pushUndo(before);
  renderAll();
  toast(`Theme: ${th.name} ✓`);
}

/* ============================================================
   Toast
   ============================================================ */
let toastTimer = null;
/* 📐 front extras — dimension chains + material legend (undoable, one click) */
function addFrontExtras() {
  const themed = state.objects.filter((o) => o && o.tgrp && o.trole);
  if (!themed.length) { toast('\uD83D\uDCD0 Front chahiye — \uD83C\uDFD7\uFE0F Front Elevations group se template load karo'); return; }
  if (state.objects.some((o) => o.type === 'text' && (o.text || '').indexOf('MATERIAL LEGEND') === 0)) {
    toast('Pehle se added \u2713 — Ctrl+Z se hatao'); return;
  }
  const grp = themed[0].tgrp;
  const before = snap();
  const wall = state.objects.find((o) => o.tgrp === grp && o.trole === 'wall');
  let bx, by, bw, bh;
  if (wall) { bx = wall.x; by = wall.y; bw = wall.w; bh = wall.h; }
  else {
    bx = Math.min(...themed.map((o) => o.x)); by = Math.min(...themed.map((o) => o.y));
    bw = Math.max(...themed.map((o) => o.x + o.w)) - bx;
    bh = Math.max(...themed.map((o) => o.y + o.h)) - by;
  }
  const ground = by + bh;
  const dimH = u(0.42);
  const mk = (assetId, x, y, w, h, extra) => Object.assign(
    { id: newId(), type: 'asset', assetId, x, y, w, h, rot: 0, stroke: '#334155', fill: '#ffffff', sw: 1.6 }, extra || {});
  const mkT = (text, x, y, size, extra) => Object.assign(
    { id: newId(), type: 'text', text, x, y, w: Math.max(30, text.length * size * 0.62), h: size * 1.25,
      rot: 0, fontSize: size, stroke: '#0f172a', fill: '#0f172a', sw: 0, weight: 400 }, extra || {});
  const add = [];
  /* horizontal chain:4 segments + overall */
  const segN = 4, segW = bw / segN;
  const ySeg = ground + u(1.75), yAll = ground + u(2.3);
  for (let i = 0; i < segN; i++) add.push(mk('dimension', bx + i * segW, ySeg, segW, dimH));
  add.push(mk('dimension', bx, yAll, bw, dimH));
  /* vertical chain right:2 segments + overall (rot -90 like frontElev) */
  const X = bx + bw + u(1.0), Xo = bx + bw + u(1.6);
  const segH = bh / 2;
  add.push(mk('dimension', X - segH / 2, by + segH / 2 - dimH / 2, segH, dimH, { rot: -90 }));
  add.push(mk('dimension', X - segH / 2, by + segH * 1.5 - dimH / 2, segH, dimH, { rot: -90 }));
  add.push(mk('dimension', Xo - bh / 2, by + bh / 2 - dimH / 2, bh, dimH, { rot: -90 }));
  /* material legend from CURRENT theme */
  const th = ELEV_THEMES[(state.elevTheme && state.elevTheme[grp]) || 'classic'] || ELEV_THEMES.classic;
  const legendY = ground + u(3.15);
  add.push(mkT('MATERIAL LEGEND \u2014 ' + th.name, bx, legendY, 11, { fill: '#334155', stroke: '#334155', weight: 700 }));
  const roles = [['Wall', th.wall], ['Band/Fascia', th.primary], ['ACP/Accent', th.accent], ['Glass10mm', th.glass]];
  const blockW = bw / 4, rowY = ground + u(3.6);
  roles.forEach((r, i) => {
    const x = bx + i * blockW;
    add.push({ id: newId(), type: 'rect', x, y: rowY, w: u(0.5), h: u(0.5), rot: 0,
      fill: r[1][0], stroke: r[1][1], sw: 1.5, rx: 4 });
    add.push(mkT(r[0], x + u(0.65), rowY - u(0.03), 9.5, { fill: '#334155', stroke: '#334155', weight: 700 }));
    add.push(mkT(r[1][0], x + u(0.65), rowY + u(0.36), 8.5, { fill: '#64748b', stroke: '#64748b' }));
  });
  /* grow page so chains + legend fit */
  state.page.h = Math.max(state.page.h, ground + u(4.7));
  state.page.w = Math.max(state.page.w, bx + bw + u(2.1));
  state.objects.push(...add);
  pushUndo(before);
  fitView();
  renderAll();
  toast('Dimensions + Material Legend added \uD83D\uDCD0\u2713 (undo: Ctrl+Z)');
}

/* 🏗️ add one storey to the current front — mass grows up, roof shifts,
   top window row cloned, vertical chains rescaled, band added. Undo = one step. */
function addFloor() {
  const themed = state.objects.filter((o) => o && o.tgrp && o.trole);
  if (!themed.length) { toast('🏗️ Front template chahiye — 🏗️ group se load karo'); return; }
  const grp = themed[0].tgrp;
  const wall = state.objects.find((o) => o.tgrp === grp && o.trole === 'wall');
  if (!wall) { toast('Building mass nahi mila'); return; }
  const Hf = u(3.5);
  const T = wall.y, B = wall.h;
  const scale = (B + Hf) / B;
  const before = snap();
  /*1. sab kuch neeche + page grow (naya floor upar jagah banaye) */
  state.objects.forEach((o) => { o.y += Hf; });
  state.page.h += Hf;
  /*2. mass upar grow */
  wall.y -= Hf;
  wall.h += Hf;
  /*3. roof elements (originally mass ke upar) = net zero shift */
  state.objects.forEach((o) => {
    if (o === wall) return;
    if (o.y + (o.h || 0) / 2 < T + Hf) o.y -= Hf;
  });
  /*4. vertical dimension chains → affine rescale to new height */
  state.objects.forEach((o) => {
    if (o.type === 'asset' && o.assetId === 'dimension' && (o.rot || 0) !== 0) {
      const cx = o.x + o.w / 2;
      const rel = (o.y + o.h / 2) - (T + Hf);          /* from old top */
      const ncy = T + rel * scale;
      const nw = o.w * scale;
      o.w = nw; o.x = cx - nw / 2; o.y = ncy - o.h / 2;
    }
  });
  /*5. topmost window row clone into new floor */
  const wins = state.objects.filter((o) => o.assetId === 'window' && o.tgrp === grp);
  if (wins.length) {
    const minY = Math.min(...wins.map((w) => w.y));
    wins.filter((w) => w.y <= minY + u(0.3)).forEach((w) => {
      state.objects.push(Object.assign({}, w, { id: newId(), y: w.y - Hf }));
    });
  }
  /*6. floor band at old-top boundary */
  state.objects.push({ id: newId(), type: 'rect', x: wall.x, y: T + Hf, w: wall.w, h: u(0.3),
    rot: 0, fill: '#e2e8f0', stroke: '#94a3b8', sw: 1.5, rx: 0 });
  pushUndo(before);
  fitView();
  renderAll();
  toast('🏗️ Floor added ✓ — ek aur manzil ready');
}

/* \U0001F4CA area report → PNG (hand-drawn canvas, zero-dep) */
/* ---------- cost estimate / BOQ (r36) — rooms = assetId 'room' (same as area report) ---------- */
function costNum(id, dflt) {
  const el = document.getElementById(id);
  const v = el ? parseFloat(el.value) : NaN;
  return isNaN(v) || v < 0 ? dflt : v;
}
function buildCost() {
  const wh = costNum('costWh', 10);
  const rateP = costNum('costPaint', 18);
  const rateF = costNum('costFloor', 45);
  const rooms = state.objects.filter((o) => o.assetId === 'room');
  const rows = rooms.map((o, i) => {
    const area = sqftOf(o.w, o.h);                       /* same math as area report */
    const fw = (o.w / 40) * 3.280839895, fh = (o.h / 40) * 3.280839895;
    const perim = 2 * (fw + fh);                         /* full perimeter = wall length */
    const wall = perim * wh;
    return {
      name: ((o.label || '').trim()) || ('Room ' + (i + 1)),
      area, perim, wall,
      paint: wall * rateP,
      floor: area * rateF,
    };
  });
  const t = rows.reduce((acc, r) => ({
    area: acc.area + r.area, perim: acc.perim + r.perim, wall: acc.wall + r.wall,
    paint: acc.paint + r.paint, floor: acc.floor + r.floor,
  }), { area: 0, perim: 0, wall: 0, paint: 0, floor: 0 });
  t.total = t.paint + t.floor;
  return { rows, t, wh, rateP, rateF };
}
function inr(n) { return Math.round(n).toLocaleString('en-IN'); }
function renderCost() {
  const body = document.getElementById('costBody');
  if (!body) return;
  const { rows, t, wh, rateP, rateF } = buildCost();
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="5" style="color:#94a3b8">Pehle Room/Area asset add karo \uD83E\uDDEF</td></tr>';
  } else {
    body.innerHTML = rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${Math.round(r.area * 10) / 10}</td><td>${Math.round(r.perim * 10) / 10}</td><td>${inr(r.paint)}</td><td>${inr(r.floor)}</td></tr>`).join('');
  }
  const el = document.getElementById('costTotal');
  if (el) {
    el.innerHTML = `<span>${rows.length} room(s) &middot; wall ${inr(t.wall)} ft&sup2; @ &#8377;${rateP} + floor ${inr(t.area)} ft&sup2; @ &#8377;${rateF} (h=${wh} ft)</span><span>GRAND &#8377; ${inr(t.total)}</span>`;
  }
}
function openCost() {
  const m = document.getElementById('costModal');
  if (!m) return;
  m.hidden = false;
  renderCost();
  renderAll();
}
function exportCostCSV() {
  const { rows, t } = buildCost();
  if (!rows.length) return toast('Pehle koi Room / Area add karo \uD83E\uDDEF');
  const r1 = (n) => Math.round(n * 10) / 10;
  let csv = 'Room,Area sqft,Wall ft,Paint INR,Floor INR\n';
  for (const r of rows) csv += `${r.name},${r1(r.area)},${r1(r.perim)},${Math.round(r.paint)},${Math.round(r.floor)}\n`;
  csv += `TOTAL,${r1(t.area)},${r1(t.perim)},${Math.round(t.paint)},${Math.round(t.floor)}\n`;
  csv += `GRAND TOTAL INR,${Math.round(t.total)}\n`;
  download(new Blob([csv], { type: 'text/csv' }), 'cost-estimate.csv');
  toast('CSV downloaded \u2713');
}

function drawReportCanvas() {
  const rooms = state.objects.filter((o) => o.assetId === 'room');
  if (!rooms.length) { toast('Pehle koi Room / Area add karo \uD83E\uDDEF'); return null; }
  const W = 620, pad = 24, rowH = 36;
  const H = pad * 2 + 70 + 30 + rooms.length * rowH + 52;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g) { toast('Canvas support nahi \u26A0\uFE0F'); return null; }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#0f172a'; g.font = 'bold 20px system-ui, sans-serif';
  g.fillText('LayoutBuddy \u2014 Area Report', pad, pad + 26);
  g.fillStyle = '#64748b'; g.font = '12px system-ui, sans-serif';
  g.fillText(new Date().toLocaleString() + ' \u00B7 ' + rooms.length + ' room(s)', pad, pad + 48);
  let y = pad + 66;
  g.fillStyle = '#eef2ff'; g.fillRect(pad, y, W - 2 * pad, 30);
  g.fillStyle = '#4338ca'; g.font = 'bold 12px system-ui, sans-serif';
  g.fillText('ROOM', pad + 10, y + 20);
  g.fillText('SIZE (FT)', pad + 260, y + 20);
  g.fillText('SQ FT', pad + 460, y + 20);
  y += 30;
  rooms.forEach((o, i) => {
    const a = Math.round(sqftOf(o.w, o.h) * 10) / 10;
    const fw = (o.w / 40) * 3.280839895, fh = (o.h / 40) * 3.280839895;
    if (i % 2) { g.fillStyle = '#f8fafc'; g.fillRect(pad, y, W - 2 * pad, rowH); }
    g.fillStyle = '#0f172a'; g.font = '13px system-ui, sans-serif';
    g.fillText(((o.label || '').trim()) || ('Room ' + (i + 1)), pad + 10, y + 23);
    g.fillText(fw.toFixed(1) + "' \u00D7 " + fh.toFixed(1) + "'", pad + 260, y + 23);
    g.font = 'bold 13px system-ui, sans-serif';
    g.fillText(String(a), pad + 460, y + 23);
    y += rowH;
  });
  const total = Math.round(rooms.reduce((s, o) => s + sqftOf(o.w, o.h), 0) * 10) / 10;
  g.fillStyle = '#eef2ff'; g.fillRect(pad, y, W - 2 * pad, 44);
  g.fillStyle = '#312e81'; g.font = 'bold 15px system-ui, sans-serif';
  g.fillText('TOTAL', pad + 10, y + 28);
  g.fillText(total + ' sq ft', pad + 400, y + 28);
  return c;
}

function exportReportPNG() {
  const c = drawReportCanvas();
  if (!c) return;
  c.toBlob((b) => {
    if (b) { download(b, 'area-report.png'); toast('Report PNG saved \u2713'); }
    else toast('PNG export failed');
  }, 'image/png');
}

function exportReportPDF() {
  const c = drawReportCanvas();
  if (!c) return;
  const dataUrl = c.toDataURL('image/jpeg', 0.92);
  const bytes = buildPDFBytes(dataUrl.slice(dataUrl.indexOf(',') + 1),
    c.width, c.height, c.width * 0.75, c.height * 0.75);
  download(new Blob([bytes], { type: 'application/pdf' }), 'area-report.pdf');
  toast('Report PDF saved \u2713');
}

function openAreaReport() {
  const rooms = state.objects.filter((o) => o.assetId === 'room');
  const total = rooms.reduce((sum, o) => sum + sqftOf(o.w, o.h), 0);
  const rows = rooms.map((o, i) => {
    const a = Math.round(sqftOf(o.w, o.h) * 10) / 10;
    const nm = (o.label || '').trim() || ('Room ' + (i + 1));
    const fw = (o.w / 40) * 3.280839895, fh = (o.h / 40) * 3.280839895;
    return `<tr><td>${esc(nm)}</td><td>${fw.toFixed(1)}' × ${fh.toFixed(1)}'</td><td><b>${a}</b></td></tr>`;
  }).join('');
  $('#areaBody').innerHTML = rooms.length
    ? `<table class="areatable"><tr><th>Room</th><th>Size (ft)</th><th>sq ft</th></tr>${rows}<tr class="tot"><td>Total — ${rooms.length} room${rooms.length > 1 ? 's' : ''}</td><td></td><td><b>${Math.round(total * 10) / 10}</b> sq ft</td></tr></table>`
    : `<p class="note">Abhi koi room nahi hai 🧮 — left library me <b>Structure → Room / Area</b> pe click karo, page par drag se size do, phir yahan sab rooms ka total milega.</p>`;
  $('#areaModal').hidden = false;
}
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* ============================================================
   Tools
   ============================================================ */
function setTool(t) {
  state.tool = t;
  renderStatus();
}

/* ============================================================
   Object operations
   ============================================================ */
function addObjectAt(assetId, wx, wy) {
  const a = ASSET_MAP[assetId];
  if (!a) return;
  const before = snap();
  const o = {
    id: newId(), type: 'asset', assetId,
    x: snapv(wx - a.w / 2), y: snapv(wy - a.h / 2),
    w: a.w, h: a.h, rot: 0,
    stroke: '#334155', fill: '#ffffff', sw: 1.6, label: '',
  };
  state.objects.push(o);
  state.sel = new Set([o.id]);
  pushUndo(before);
  renderAll();
  toast(`Added ${a.name}`);
}
function addAtViewCenter(assetId) {
  const r = stage.getBoundingClientRect();
  const [wx, wy] = screenToWorld(r.left + r.width / 2, r.top + r.height / 2);
  const off = (state.addSeq++ % 6) * 12;
  addObjectAt(assetId, wx + off, wy + off);
}
function deleteSel() {
  if (!state.sel.size) return;
  const before = snap();
  state.objects = state.objects.filter((o) => !state.sel.has(o.id));
  state.sel.clear();
  pushUndo(before);
  renderAll();
  toast('Deleted — Ctrl+Z to undo');
}

/* ============================================================
   Ungroup (explode): break an asset into editable primitive
   parts — rect / ellipse / line / text / path — so every
   text can be changed or removed and each part deleted alone.
   ============================================================ */
function explodeSel() {
  const before = snap();
  /* 1) plain multi-object groups → just clear the gid */
  let ungrouped = 0;
  [...state.sel].forEach((id) => {
    const o = byId(id);
    if (o && o.gid) { delete o.gid; ungrouped++; }
  });
  const assets = [...state.sel].map(byId).filter((o) => o && o.type === 'asset' && ASSET_MAP[o.assetId]);
  if (!assets.length) {
    if (ungrouped) {
      pushUndo(before);
      renderAll();
      toast(`Ungrouped ${ungrouped} objects ✓ / ग्रुप तोड़ा`);
      return;
    }
    toast('Ungroup ke liye item chuno — phir uske parts alag ho jayenge');
    return;
  }
  const newSel = new Set();
  let count = 0;
  for (const o of assets) {
    const parts = explodeAsset(o);
    if (!parts.length) continue;
    const idx = state.objects.indexOf(o);
    if (idx < 0) continue;
    state.objects.splice(idx, 1, ...parts);
    parts.forEach((p) => newSel.add(p.id));
    count += parts.length;
  }
  if (!count) {
    if (ungrouped) { pushUndo(before); renderAll(); toast(`Ungrouped ${ungrouped} ✓`); }
    else toast('Is item ke parts alag nahi ho sake');
    return;
  }
  state.sel = newSel;
  pushUndo(before);
  renderAll();
  toast(`Ungroup ✓ — ${count} parts: text badlo 📝 · har part alag delete 🗑`);
}

function explodeAsset(o) {
  const a = ASSET_MAP[o.assetId];
  if (!a) return [];
  let markup = '';
  try { markup = a.draw(o.w, o.h, o.labelOff ? ' ' : (o.label || '')); } catch (e) { return []; }
  if (!markup || typeof markup !== 'string') return [];
  let root;
  try {
    root = new DOMParser().parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, 'image/svg+xml').documentElement;
  } catch (e) { return []; }
  if (!root || root.tagName === 'parsererror' || root.tagName === 'html') return [];

  const out = [];
  const rot = o.rot || 0;
  const th = rot * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
  const R = (vx, vy) => [vx * cos - vy * sin, vx * sin + vy * cos];   /* SVG rotate matrix */
  const Ac = [o.w / 2, o.h / 2];
  const [rAx, rAy] = R(Ac[0], Ac[1]);
  /* rotate a point around the asset centre (for baked-rotation parts) */
  const rotP = (px, py) => { const [rx, ry] = R(px - Ac[0], py - Ac[1]); return [Ac[0] + rx, Ac[1] + ry]; };
  /* place a primitive box (top-left L, size C) so the whole asset rotation
     lands exactly where the asset used to draw it */
  const place = (lx, ly, pw, ph) => {
    /* asset flipped → mirror the part's local box first (content flip = flag) */
    if (o.flipX) lx = o.w - lx - pw;
    if (o.flipY) ly = o.h - ly - ph;
    const [rLx, rLy] = R(lx, ly);
    const C = [pw / 2, ph / 2];
    const [rCx, rCy] = R(C[0], C[1]);
    return {
      x: o.x + Ac[0] + rLx - rAx + rCx - C[0],
      y: o.y + Ac[1] + rLy - rAy + rCy - C[1],
      rot,
    };
  };
  const num = (v, d = 0) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
  const base = () => ({ hidden: !!o.hidden, flipX: !!o.flipX, flipY: !!o.flipY });

  const visit = (el) => {
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'g' || tag === 'svg') { [...el.children].forEach(visit); return; }
    const st = (n) => el.getAttribute(n);

    if (tag === 'rect') {
      const w = num(st('width')), h = num(st('height'));
      if (!(w > 0) || !(h > 0)) return;
      out.push(Object.assign(base(), place(num(st('x')), num(st('y')), w, h), {
        id: newId(), type: 'rect', w, h,
        fill: st('fill') || 'none', stroke: st('stroke') || '#334155',
        sw: num(st('stroke-width'), 1.5), rx: num(st('rx')),
        dash: st('stroke-dasharray') || '',
      }));
    } else if (tag === 'circle') {
      const r = num(st('r'));
      if (!(r > 0)) return;
      out.push(Object.assign(base(), place(num(st('cx')) - r, num(st('cy')) - r, r * 2, r * 2), {
        id: newId(), type: 'ellipse', w: r * 2, h: r * 2,
        fill: st('fill') || 'none', stroke: st('stroke') || '#334155',
        sw: num(st('stroke-width'), 1.5),
      }));
    } else if (tag === 'ellipse') {
      const rx = num(st('rx')), ry = num(st('ry'));
      if (!(rx > 0) || !(ry > 0)) return;
      out.push(Object.assign(base(), place(num(st('cx')) - rx, num(st('cy')) - ry, rx * 2, ry * 2), {
        id: newId(), type: 'ellipse', w: rx * 2, h: ry * 2,
        fill: st('fill') || 'none', stroke: st('stroke') || '#334155',
        sw: num(st('stroke-width'), 1.5),
      }));
    } else if (tag === 'line') {
      let x1 = num(st('x1')), y1 = num(st('y1')), x2 = num(st('x2')), y2 = num(st('y2'));
      /* asset flip → mirror the endpoints (bakes into geometry, no flag needed) */
      if (o.flipX) { const t = x1; x1 = o.w - x2; x2 = o.w - t; }
      if (o.flipY) { const t = y1; y1 = o.h - y2; y2 = o.h - t; }
      if (rot) { const p1 = rotP(x1, y1), p2 = rotP(x2, y2); x1 = p1[0]; y1 = p1[1]; x2 = p2[0]; y2 = p2[1]; }
      out.push(Object.assign(base(), {
        id: newId(), type: 'line',
        x: o.x + x1, y: o.y + y1, w: x2 - x1, h: y2 - y1, rot: 0,
        stroke: st('stroke') || '#334155', sw: num(st('stroke-width'), 1.6),
        cap: st('stroke-linecap') || 'butt',
        dash: st('stroke-dasharray') || '',
        flipX: false, flipY: false,
      }));
    } else if (tag === 'path') {
      const d = st('d') || '';
      if (!d) return;
      /* bbox of the path in asset-local coords (browser), else full box */
      let lx = 0, ly = 0, pw = o.w, ph = o.h;
      try {
        const svgTmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgTmp.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden');
        const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        probe.setAttribute('d', d);
        svgTmp.appendChild(probe);
        document.body.appendChild(svgTmp);
        if (typeof probe.getBBox === 'function') {
          const bb = probe.getBBox();
          if (bb && bb.width > 0 && bb.height > 0) { lx = bb.x; ly = bb.y; pw = bb.width; ph = bb.height; }
        }
        svgTmp.remove();
      } catch (e) { /* jsdom / no layout → keep full asset box */ }
      out.push(Object.assign(base(), place(lx, ly, pw, ph), {
        id: newId(), type: 'path', d,
        w: pw, h: ph, _lx: lx, _ly: ly, _ow: pw, _oh: ph,
        fill: st('fill') || 'none', stroke: st('stroke') || '#334155',
        sw: num(st('stroke-width'), 1.5),
        dash: st('stroke-dasharray') || '',
        join: st('stroke-linejoin') || '',
        cap: st('stroke-linecap') || '',
      }));
    } else if (tag === 'text') {
      const fs = num(st('font-size'), 10);
      const txt = el.textContent || '';
      if (!txt) return;
      const w = Math.max(18, txt.length * fs * 0.62);
      const h = fs * 1.25;
      const anchor = st('text-anchor') || 'start';
      const tx = num(st('x'));
      const lx = anchor === 'middle' ? tx - w / 2 : anchor === 'end' ? tx - w : tx;
      const ly = num(st('y')) - fs;
      out.push(Object.assign(base(), place(lx, ly, w, h), {
        id: newId(), type: 'text', text: txt,
        fontSize: fs, weight: num(st('font-weight'), 400),
        fill: st('fill') || '#0f172a',
        w, h,
      }));
    }
  };
  [...root.children].forEach(visit);
  return out;
}
function duplicateSel() {
  if (!state.sel.size) return;
  const before = snap();
  const clones = [];
  [...state.sel].forEach((id) => {
    const o = byId(id);
    if (!o) return;
    const c = JSON.parse(JSON.stringify(o));
    c.id = newId();
    c.x += MAJOR; c.y += MAJOR;          /* offset 1 ft — visible + on 1-in grid */
    clones.push(c);
  });
  state.objects.push(...clones);
  state.sel = new Set(clones.map((c) => c.id));
  pushUndo(before);
  renderAll();
  toast('Duplicated ✓');
}
/* clipboard (in-app, works offline & in file://) */
let clipboard = [];
function copySel() {
  if (!state.sel.size) return toast('Nothing selected');
  clipboard = [...state.sel].map((id) => JSON.parse(JSON.stringify(byId(id))));
  toast(`Copied ${clipboard.length} ✓`);
}
function cutSel() {
  if (!state.sel.size) return toast('Nothing selected');
  copySel();
  deleteSel();
}
function pasteClip() {
  if (!clipboard.length) return toast('Clipboard empty');
  const before = snap();
  const clones = clipboard.map((o) => {
    const c = JSON.parse(JSON.stringify(o));
    c.id = newId();
    c.x += MAJOR; c.y += MAJOR;          /* offset 1 ft — visible + on 1-in grid */
    return c;
  });
  state.objects.push(...clones);
  state.sel = new Set(clones.map((c) => c.id));
  pushUndo(before);
  renderAll();
  toast(`Pasted ${clones.length} ✓`);
}
function selectAll() {
  state.sel = new Set(state.objects.map((o) => o.id));
  renderAll();
}
function reorder(cmd) {
  if (!state.sel.size) return;
  const before = snap();
  const sel = state.objects.filter((o) => state.sel.has(o.id));
  const rest = state.objects.filter((o) => !state.sel.has(o.id));
  if (cmd === 'front') state.objects = [...rest, ...sel];
  else if (cmd === 'back') state.objects = [...sel, ...rest];
  else if (cmd === 'fwd') {
    state.objects = state.objects.slice();
    for (let i = state.objects.length - 2; i >= 0; i--) {
      if (state.sel.has(state.objects[i].id) && !state.sel.has(state.objects[i + 1].id)) {
        [state.objects[i], state.objects[i + 1]] = [state.objects[i + 1], state.objects[i]];
      }
    }
  } else if (cmd === 'bwd') {
    state.objects = state.objects.slice();
    for (let i = 1; i < state.objects.length; i++) {
      if (state.sel.has(state.objects[i].id) && !state.sel.has(state.objects[i - 1].id)) {
        [state.objects[i], state.objects[i - 1]] = [state.objects[i - 1], state.objects[i]];
      }
    }
  }
  pushUndo(before);
  renderAll();
}
function centerOnPage() {
  if (!state.sel.size) return;
  const before = snap();
  const u = selAABB();
  const dx = state.page.w / 2 - (u.x + u.w / 2);
  const dy = state.page.h / 2 - (u.y + u.h / 2);
  [...state.sel].forEach((id) => { const o = byId(id); o.x += dx; o.y += dy; });
  pushUndo(before);
  renderAll();
}
/* ---------- groups: gid ties objects into one clickable unit ---------- */
function groupMembers(id) {
  const o = byId(id);
  if (!o || !o.gid) return [id];
  return state.objects.filter((x) => x.gid === o.gid).map((x) => x.id);
}
function groupSel() {
  if (state.sel.size < 2) { toast('Select 2+ objects to group / कम से कम 2 ऑब्जेक्ट चुनें'); return; }
  const before = snap();
  const gid = 'g' + newId();
  const n = state.sel.size;
  [...state.sel].forEach((id) => { const o = byId(id); if (o) o.gid = gid; });
  pushUndo(before);
  renderAll();
  toast(`Grouped ${n} objects ✓ / ग्रुप बना`);
}
function flipSel(axis) {
  if (!state.sel.size) return;
  const before = snap();
  [...state.sel].forEach((id) => {
    const o = byId(id);
    if (!o) return;
    if (axis === 'h') o.flipX = !o.flipX; else o.flipY = !o.flipY;
  });
  pushUndo(before);
  renderAll();
  toast(axis === 'h' ? 'Flipped ⇄ / आर-पार पलटा' : 'Flipped ⇅ / ऊपर-नीचे पलटा');
}

function alignSel(kind) {
  if (state.sel.size < 1) return;
  const before = snap();
  /* distribute — equal gaps across 3+ objects */
  if (kind === 'dh' || kind === 'dv') {
    if (state.sel.size < 3) { toast('Select 3+ objects to distribute / 3+ चुनें'); return; }
    const horiz = kind === 'dh';
    const list = [...state.sel].map((id) => byId(id)).filter(Boolean)
      .sort((a, b) => (horiz ? a.x - b.x : a.y - b.y));
    const first = horiz ? list[0].x : list[0].y;
    const lastO = list[list.length - 1];
    const lastEdge = horiz ? lastO.x + lastO.w : lastO.y + lastO.h;
    const total = list.reduce((s, ob) => s + (horiz ? ob.w : ob.h), 0);
    const gap = (lastEdge - first - total) / (list.length - 1);
    let cur = first + (horiz ? list[0].w : list[0].h) + gap;
    for (let i = 1; i < list.length - 1; i++) {
      const ob = list[i];
      if (horiz) ob.x = cur; else ob.y = cur;
      cur += (horiz ? ob.w : ob.h) + gap;
    }
    pushUndo(before);
    renderAll();
    toast('Distributed evenly ✓ / बराबर गैप');
    return;
  }
  /* single → page; ⬜ Page mode → page; otherwise ▣ Group (selection AABB) */
  const u = (state.sel.size === 1 || state.alignTo === 'page')
    ? { x: 0, y: 0, w: state.page.w, h: state.page.h }
    : selAABB();
  [...state.sel].forEach((id) => {
    const o = byId(id);
    const b = aabb(o);
    if (kind === 'l') o.x += u.x - b.x;
    if (kind === 'r') o.x += (u.x + u.w) - (b.x + b.w);
    if (kind === 'h') o.x += (u.x + u.w / 2) - (b.x + b.w / 2);
    if (kind === 't') o.y += u.y - b.y;
    if (kind === 'b') o.y += (u.y + u.h) - (b.y + b.h);
    if (kind === 'm') o.y += (u.y + u.h / 2) - (b.y + b.h / 2);
  });
  pushUndo(before);
  renderAll();
  toast('Aligned ✓ / अलाइन');
}

/* ============================================================
   Resize math (anchor-preserving, rotation-aware)
   ============================================================ */
const RESIZE_SIGNS = {
  se: [1, 1], ne: [1, -1], sw: [-1, 1], nw: [-1, -1],
  e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1],
};
const ANCHOR_LOCAL = { // anchor offset within START rect (fractions)
  se: [0, 0], ne: [0, 1], sw: [1, 0], nw: [1, 1],
  e: [0, 0.5], w: [1, 0.5], n: [0.5, 1], s: [0.5, 0],
};
const ANCHOR_NEW = { // anchor offset within NEW rect (fractions)
  se: [0, 0], ne: [0, 1], sw: [1, 0], nw: [1, 1],
  e: [0, 0.5], w: [1, 0.5], n: [0.5, 1], s: [0.5, 0],
};

function beginResize(g, handle, o) {
  const s = { x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot || 0 };
  const b = { x: s.x, y: s.y, w: s.w, h: s.h }; // raw for line = signed; lines don't reach here
  const th = s.rot * Math.PI / 180;
  const cos = Math.cos(th), sin = Math.sin(th);
  const [fx, fy] = ANCHOR_LOCAL[handle];
  const lx = s.x + fx * s.w, ly = s.y + fy * s.h;
  const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
  const dx = lx - cx, dy = ly - cy;
  g.start = s;
  g.A = [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
  g.handle = handle;
}
function applyResize(g, pt) {
  const s = g.start;
  const th = s.rot * Math.PI / 180;
  const cos = Math.cos(th), sin = Math.sin(th);
  const px = pt[0] - g.A[0], py = pt[1] - g.A[1];
  const lx = px * cos + py * sin;    // (P − A) · u
  const ly = -px * sin + py * cos;   // (P − A) · v
  const [sx, sy] = RESIZE_SIGNS[g.handle];
  let w = sx !== 0 ? sx * lx : s.w;
  let h = sy !== 0 ? sy * ly : s.h;

  const corner = sx !== 0 && sy !== 0;
  if (g.shift && corner && s.h > 0 && s.w > 0) {
    const k = s.w / s.h;
    if (w / h > k) h = w / k; else w = h * k;
  } else if (g.shift) {
    if (g.handle === 'e' && s.w > 0) h = w * (s.h / s.w);
    if (g.handle === 'w' && s.w > 0) h = w * (s.h / s.w);
    if (g.handle === 'n' && s.h > 0) w = h * (s.w / s.h);
    if (g.handle === 's' && s.h > 0) w = h * (s.w / s.h);
  }
  w = Math.max(w, MIN_SIZE);
  h = Math.max(h, MIN_SIZE);
  if (state.snap && s.rot === 0) { w = snapv(w); h = snapv(h); w = Math.max(w, MIN_SIZE); h = Math.max(h, MIN_SIZE); }

  const [ax, ay] = ANCHOR_NEW[g.handle];
  const rx = ax * w - w / 2, ry = ay * h - h / 2;
  const wx = g.A[0] - (rx * cos - ry * sin);
  const wy = g.A[1] - (rx * sin + ry * cos);
  return { x: wx - w / 2, y: wy - h / 2, w, h };
}

/* ============================================================
   Pointer interaction
   ============================================================ */
function setBadge(text, sx, sy) {
  if (!text) { badge.hidden = true; return; }
  badge.hidden = false;
  badge.textContent = text;
  const r = stage.getBoundingClientRect();
  badge.style.left = (sx - r.left + 14) + 'px';
  badge.style.top = (sy - r.top + 14) + 'px';
}
function hideBadge() { badge.hidden = true; }

/* active pointers — powers two-finger pinch zoom on touch devices */
const ptrs = new Map();

/* ============================================================
   Touch UX: long-press context menu + double-tap edit
   ============================================================ */
let lpTimer = 0, lpX = 0, lpY = 0, lpMoved = false, tapT0 = 0;
let lastTapT = 0, lastTapX = 0, lastTapY = 0;
function cancelLongPress() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = 0; } }
function hitObjectAt(sx, sy) {
  const [wx, wy] = screenToWorld(sx, sy);
  for (let i = state.objects.length - 1; i >= 0; i--) {
    const o = state.objects[i];
    if (o.hidden) continue;
    const b = aabb(o);
    if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return o.id;
  }
  return null;
}
function hideCtxMenu() { const m = $('#ctxMenu'); if (m) m.hidden = true; }
function showCtxMenu(cx, cy, id) {
  const menu = $('#ctxMenu');
  if (!menu) return;
  if (id && !state.sel.has(id)) {
    state.sel = new Set(groupMembers(id));
    renderAll();
  }
  const hasSel = state.sel.size > 0;
  const obs = [...state.sel].map(byId).filter(Boolean);
  menu.querySelectorAll('button').forEach((b) => {
    const c = b.dataset.cmd;
    if (c === 'paste') b.hidden = false;
    else if (c === 'ungroup') b.hidden = !(obs.some((o) => o && o.type === 'asset') || obs.some((o) => o && o.gid));
    else b.hidden = !hasSel;
  });
  menu.hidden = false;
  const mw = menu.offsetWidth || 210, mh = menu.offsetHeight || 320;
  menu.style.left = Math.max(4, Math.min(cx, window.innerWidth - mw - 8)) + 'px';
  menu.style.top = Math.max(4, Math.min(cy, window.innerHeight - mh - 8)) + 'px';
}

svg.addEventListener('pointerdown', (e) => {
  if (editing) commitInline();
  /* touch → arm long-press (context menu) + tap tracking (double-tap edit) */
  if (e.pointerType === 'touch') {
    lpMoved = false; lpX = e.clientX; lpY = e.clientY; tapT0 = Date.now();
    cancelLongPress();
    lpTimer = setTimeout(() => {
      lpTimer = 0;
      if (lpMoved) return;
      showCtxMenu(lpX, lpY, hitObjectAt(lpX, lpY));
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* no vibrate */ }
    }, 500);
  }
  /* pinch is touch-only: mouse/pen never start a pinch session */
  if (e.pointerType === 'touch' || e.pointerType === 'pen') {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (ptrs.size === 2) {
    /* two fingers → pinch zoom; cancel whatever the first finger was doing */
    const g = state.gesture;
    state.gesture = null;
    state.marquee = null;
    state.guides = [];
    svg.classList.remove('grabbing');
    hideBadge();
    if (g && g.before) restore(g.before);
    else if (g) renderAll();
    const p = [...ptrs.values()];
    state.pinch = {
      d0: Math.max(1, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)),
      z0: state.zoom,
      mx: (p[0].x + p[1].x) / 2,
      my: (p[0].y + p[1].y) / 2,
    };
    return;
  }
  if (state.pinch) return;
  if (e.button === 1 || state.tool === 'hand' || state.space) {
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    state.gesture = { type: 'pan', sx: e.clientX, sy: e.clientY, px: state.pan.x, py: state.pan.y };
    svg.classList.add('grabbing');
    return;
  }
  if (e.button !== 0) return;
  const wp = screenToWorld(e.clientX, e.clientY);
  try { svg.setPointerCapture(e.pointerId); } catch (_) {}

  /* measure tape — tap a shape → drop its W×H dims; drag → measure distance */
  if (state.tool === 'measure') {
    const hitEl = e.target.closest && e.target.closest('[data-id]');
    const hitOb = hitEl ? byId(hitEl.dataset.id) : null;
    if (hitOb) {
      const b = aabb(hitOb);
      state.gesture = { type: 'measureTap', id: hitOb.id, ax: wp[0], ay: wp[1], sx: e.clientX, sy: e.clientY, before: snap() };
      setBadge(`${pxToUnitStr(b.w)} × ${pxToUnitStr(b.h)} ${unitLabel()}`, e.clientX, e.clientY);
      return;
    }
    state.gesture = { type: 'measure', ax: wp[0], ay: wp[1], before: snap() };
    return;
  }
  /* draw tools work anywhere */
  if (state.tool === 'rect') {
    const before = snap();
    const x = state.snap ? snapv(wp[0]) : wp[0];
    const y = state.snap ? snapv(wp[1]) : wp[1];
    const o = {
      id: newId(), type: 'rect', x, y, w: 0, h: 0, rot: 0,
      fill: '#ffffff', stroke: '#334155', sw: 1.6,
    };
    state.objects.push(o);
    state.gesture = { type: 'drawRect', id: o.id, ax: x, ay: y, before };
    renderScene();
    return;
  }
  if (state.tool === 'ellipse') {
    const before = snap();
    const x = state.snap ? snapv(wp[0]) : wp[0];
    const y = state.snap ? snapv(wp[1]) : wp[1];
    const o = {
      id: newId(), type: 'ellipse', x, y, w: 0, h: 0, rot: 0,
      fill: '#ffffff', stroke: '#334155', sw: 1.6,
    };
    state.objects.push(o);
    state.gesture = { type: 'drawEllipse', id: o.id, ax: x, ay: y, before };
    renderScene();
    return;
  }
  if (state.tool === 'line') {
    const before = snap();
    const x = state.snap ? snapv(wp[0]) : wp[0];
    const y = state.snap ? snapv(wp[1]) : wp[1];
    const o = { id: newId(), type: 'line', x, y, w: 0, h: 0, rot: 0, stroke: '#334155', sw: 6, fill: 'none' };
    state.objects.push(o);
    state.gesture = { type: 'drawLine', id: o.id, ax: x, ay: y, before };
    renderScene();
    return;
  }
  if (state.tool === 'text') {
    const before = snap();
    const o = {
      id: newId(), type: 'text',
      x: state.snap ? snapv(wp[0]) : wp[0],
      y: state.snap ? snapv(wp[1]) : wp[1],
      w: 60, h: 22, rot: 0, text: 'Text', fontSize: 18, fill: '#0f172a', weight: 400, stroke: '#0f172a', sw: 0,
    };
    o.w = Math.max(40, o.text.length * o.fontSize * 0.58);
    o.h = o.fontSize * 1.25;
    state.objects.push(o);
    state.sel = new Set([o.id]);
    pushUndo(before);
    renderAll();
    /* Cancel pointerdown so no mousedown fires: mousedown's default focusing
       action would move focus to the canvas and instantly blur-commit the
       editor we are about to open (text tool "won't edit" bug). */
    e.preventDefault();
    openInline(o, 'text');
    setTool('select');
    return;
  }

  /* select tool */
  const hEl = e.target.closest && e.target.closest('[data-handle]');
  if (hEl && state.sel.size === 1) {
    const o = byId([...state.sel][0]);
    const handle = hEl.dataset.handle;
    const g = { type: handle === 'rotate' ? 'rotate' : (handle === 'p1' || handle === 'p2' ? 'endpoint' : 'resize'), id: o.id, handle, before: snap(), shift: e.shiftKey, wp };
    if (g.type === 'resize') beginResize(g, handle, o);
    if (g.type === 'rotate') {
      const b = objBox(o);
      g.center = [b.x + b.w / 2, b.y + b.h / 2];
      g.a0 = Math.atan2(wp[1] - g.center[1], wp[0] - g.center[0]);
      g.rot0 = o.rot || 0;
    }
    if (g.type === 'endpoint') g.orig = { x: o.x, y: o.y, w: o.w, h: o.h };
    state.gesture = g;
    return;
  }

  const objEl = e.target.closest && e.target.closest('[data-id]');
  if (objEl) {
    const id = objEl.dataset.id;
    const oLock = byId(id);
    if (oLock && oLock.locked) { toast('🔒 Locked layer — 🔓 se unlock karo (layers panel)'); return; }
    if (e.shiftKey) {
      const mem = groupMembers(id);
      const any = mem.some((m) => state.sel.has(m));
      mem.forEach((m) => { if (any) state.sel.delete(m); else state.sel.add(m); });
      renderAll();
      return;
    }
    if (!state.sel.has(id)) state.sel = new Set(groupMembers(id));
    const g = { type: 'move', before: snap(), wp, orig: new Map(), u0: selAABB() };
    [...state.sel].forEach((sid) => {
      const o = byId(sid);
      if (o) g.orig.set(sid, { x: o.x, y: o.y });
    });
    state.gesture = g;
    renderAll();
    return;
  }

  /* empty space → marquee */
  state.marquee = { x: wp[0], y: wp[1], w: 0, h: 0 };
  if (!e.shiftKey) state.sel.clear();
  state.gesture = { type: 'marquee', ox: wp[0], oy: wp[1], add: e.shiftKey };
  renderAll();
});

svg.addEventListener('pointermove', (e) => {
  /* finger moved → cancel long-press (it's a drag, not a hold) */
  if (lpTimer && (Math.abs(e.clientX - lpX) > 10 || Math.abs(e.clientY - lpY) > 10)) {
    lpMoved = true;
    cancelLongPress();
  }
  const wp = screenToWorld(e.clientX, e.clientY);
  $('#stCursor').textContent = `X ${pxToUnitStr(wp[0])} · Y ${pxToUnitStr(wp[1])} ${unitLabel()}`;

  /* two-finger pinch: pan by midpoint drift, zoom by finger spread */
  if (state.pinch) {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size >= 2) {
      const p = [...ptrs.values()];
      const d = Math.max(1, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y));
      const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      const r = stage.getBoundingClientRect();
      state.pan.x += mx - state.pinch.mx;
      state.pan.y += my - state.pinch.my;
      state.pinch.mx = mx;
      state.pinch.my = my;
      const target = clamp(state.pinch.z0 * d / state.pinch.d0, 0.1, 6);
      if (Math.abs(target - state.zoom) > 1e-9) zoomAt(target / state.zoom, mx - r.left, my - r.top, true);
      else scheduleScene();
    }
    return;
  }

  const g = state.gesture;
  if (!g) return;

  /* tap-on-shape: hold until it becomes a real drag (>12 px → tape drag) */
  if (g.type === 'measureTap') {
    if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 12) g.type = 'measure';
    else return;
  }

  /* measure tape — live distance + Δ readout, Shift snaps to 45° */
  if (g.type === 'measure') {
    let x1 = state.snap ? snapv(wp[0]) : wp[0];
    let y1 = state.snap ? snapv(wp[1]) : wp[1];
    if (e.shiftKey) {
      const dx0 = x1 - g.ax, dy0 = y1 - g.ay;
      const d0 = Math.hypot(dx0, dy0);
      const ang = Math.round(Math.atan2(dy0, dx0) / (Math.PI / 4)) * (Math.PI / 4);
      x1 = g.ax + Math.cos(ang) * d0;
      y1 = g.ay + Math.sin(ang) * d0;
    }
    g.x1 = x1; g.y1 = y1;
    const dx = x1 - g.ax, dy = y1 - g.ay;
    const d = Math.hypot(dx, dy);
    setBadge(`${pxToUnitStr(d)} ${unitLabel()} · Δ ${pxToUnitStr(Math.abs(dx))} × ${pxToUnitStr(Math.abs(dy))}`, e.clientX, e.clientY);
    scheduleScene();
    return;
  }

  if (g.type === 'pan') {
    state.pan.x = g.px + (e.clientX - g.sx);
    state.pan.y = g.py + (e.clientY - g.sy);
    scheduleScene();
    return;
  }

  if (g.type === 'marquee') {
    state.marquee = {
      x: Math.min(g.ox, wp[0]), y: Math.min(g.oy, wp[1]),
      w: Math.abs(wp[0] - g.ox), h: Math.abs(wp[1] - g.oy),
    };
    scheduleScene();
    return;
  }

  if (g.type === 'move') {
    let dx = wp[0] - g.wp[0], dy = wp[1] - g.wp[1];
    /* CAD orthogonal drag: Shift locks movement to the dominant axis */
    if (e.shiftKey) {
      if (Math.abs(dx) >= Math.abs(dy)) dy = 0; else dx = 0;
    }
    if (state.snap && g.u0) {
      dx = snapv(g.u0.x + dx) - g.u0.x;
      dy = snapv(g.u0.y + dy) - g.u0.y;
    }
    /* smart guides: refine grid-snapped position onto nearby object/page
       edges & centres (alignment beats grid when both are close) */
    state.guides = [];
    if (state.snap && g.u0) {
      const tol = GUIDE_TOL / state.zoom;
      const mv = { x: g.u0.x + dx, y: g.u0.y + dy, w: g.u0.w, h: g.u0.h };
      const c = guideCandidates(state.sel);
      const bx = bestSnap([mv.x, mv.x + mv.w / 2, mv.x + mv.w], c.xs, tol);
      if (bx) {
        dx += bx.d; mv.x += bx.d;
        state.guides.push({ axis: 'v', v: bx.c.v, a: Math.min(mv.y, bx.c.a), b: Math.max(mv.y + mv.h, bx.c.b) });
      }
      const by = bestSnap([mv.y, mv.y + mv.h / 2, mv.y + mv.h], c.ys, tol);
      if (by) {
        dy += by.d; mv.y += by.d;
        state.guides.push({ axis: 'h', v: by.c.v, a: Math.min(mv.x, by.c.a), b: Math.max(mv.x + mv.w, by.c.b) });
      }
    }
    g.orig.forEach((pos, id) => {
      const o = byId(id);
      if (o) { o.x = pos.x + dx; o.y = pos.y + dy; }
    });
    const u = selAABB();
    setBadge(`${pxToUnitStr(u.x)}, ${pxToUnitStr(u.y)} ${unitLabel()}`, e.clientX, e.clientY);
    scheduleScene();
    return;
  }

  if (g.type === 'resize') {
    const o = byId(g.id);
    if (!o) return;
    g.shift = e.shiftKey;
    const r = applyResize(g, wp);
    o.x = r.x; o.y = r.y; o.w = r.w; o.h = r.h;
    setBadge(`${pxToUnitStr(r.w)} × ${pxToUnitStr(r.h)} ${unitLabel()}`, e.clientX, e.clientY);
    scheduleScene();
    return;
  }

  if (g.type === 'rotate') {
    const o = byId(g.id);
    if (!o) return;
    const a = Math.atan2(wp[1] - g.center[1], wp[0] - g.center[0]);
    let deg = g.rot0 + (a - g.a0) * 180 / Math.PI;
    if (e.shiftKey) deg = Math.round(deg / 15) * 15;
    deg = ((deg % 360) + 360) % 360;
    if (deg > 180) deg -= 360;
    o.rot = Math.round(deg * 10) / 10;
    setBadge(`${Math.round(o.rot)}°`, e.clientX, e.clientY);
    scheduleScene();
    return;
  }

  if (g.type === 'endpoint') {
    const o = byId(g.id);
    if (!o) return;
    let px = state.snap ? snapv(wp[0]) : wp[0];
    let py = state.snap ? snapv(wp[1]) : wp[1];
    if (e.shiftKey) {
      // snap angle relative to the other endpoint
      const ox = g.handle === 'p1' ? o.x + o.w : o.x;
      const oy = g.handle === 'p1' ? o.y + o.h : o.y;
      const ang = Math.atan2(py - oy, px - ox);
      const step = Math.PI / 4;
      const sa = Math.round(ang / step) * step;
      const len = Math.hypot(px - ox, py - oy);
      px = ox + Math.cos(sa) * len;
      py = oy + Math.sin(sa) * len;
      if (state.snap) { px = snapv(px); py = snapv(py); }
    }
    if (g.handle === 'p1') { o.x = px; o.y = py; o.w = g.orig.x + g.orig.w - px; o.h = g.orig.y + g.orig.h - py; }
    else { o.w = px - o.x; o.h = py - o.y; }
    scheduleScene();
    return;
  }

  if (g.type === 'drawRect' || g.type === 'drawEllipse') {
    const o = byId(g.id);
    if (!o) return;
    let dx = wp[0] - g.ax, dy = wp[1] - g.ay;
    if (e.shiftKey) { const mm = Math.max(Math.abs(dx), Math.abs(dy)); dx = (dx < 0 ? -1 : 1) * mm; dy = (dy < 0 ? -1 : 1) * mm; }
    let x = Math.min(g.ax, g.ax + dx), y = Math.min(g.ay, g.ay + dy);
    let w = Math.abs(dx), h = Math.abs(dy);
    if (state.snap) {
      x = snapv(x); y = snapv(y);
      w = snapv(x + w) - x; h = snapv(y + h) - y;
    }
    o.x = x; o.y = y; o.w = Math.max(0, w); o.h = Math.max(0, h);
    setBadge(`${pxToUnitStr(o.w)} × ${pxToUnitStr(o.h)} ${unitLabel()}`, e.clientX, e.clientY);
    scheduleScene();
    return;
  }

  if (g.type === 'drawLine') {
    const o = byId(g.id);
    if (!o) return;
    let ex = wp[0], ey = wp[1];
    if (e.shiftKey) {
      const dx = ex - g.ax, dy = ey - g.ay;
      const ang = Math.atan2(dy, dx);
      const sa = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
      const len = Math.hypot(dx, dy);
      ex = g.ax + Math.cos(sa) * len;
      ey = g.ay + Math.sin(sa) * len;
    }
    if (state.snap) { ex = snapv(ex); ey = snapv(ey); }
    o.w = ex - g.ax; o.h = ey - g.ay;
    setBadge(`${pxToUnitStr(Math.abs(o.w))}, ${pxToUnitStr(Math.abs(o.h))} ${unitLabel()}`, e.clientX, e.clientY);
    renderScene();
    return;
  }
});

svg.addEventListener('pointerup', (e) => {
  ptrs.delete(e.pointerId);
  cancelLongPress();
  if (state.pinch && ptrs.size < 2) state.pinch = null;
  const g = state.gesture;
  state.gesture = null;
  svg.classList.remove('grabbing');
  hideBadge();
  state.guides = [];
  if (!g) return;

  /* quick untouched tap → double-tap detection (mobile dblclick) */
  if (e.pointerType === 'touch' && tapT0 && !lpMoved && (Date.now() - tapT0) < 400) {
    if (lastTapT && (Date.now() - lastTapT) < 320 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 30) {
      lastTapT = 0;
      svg.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: e.clientX, clientY: e.clientY }));
    } else {
      lastTapT = Date.now();
      lastTapX = e.clientX;
      lastTapY = e.clientY;
    }
  }

  if (g.type === 'pan') return;

  if (g.type === 'marquee') {
    const m = state.marquee;
    state.marquee = null;
    if (m && (m.w > 4 || m.h > 4)) {
      const hit = state.objects.filter((o) => {
        if (o.locked) return false;
        const b = aabb(o);
        return b.x < m.x + m.w && b.x + b.w > m.x && b.y < m.y + m.h && b.y + b.h > m.y;
      });
      const hitIds = [];
      hit.forEach((o) => groupMembers(o.id).forEach((m) => { if (!hitIds.includes(m)) hitIds.push(m); }));
      if (m.add) hitIds.forEach((m) => state.sel.add(m));
      else state.sel = new Set(hitIds);
    }
    renderAll();
    return;
  }

  /* tap on a shape with the tape → write its size: W below + H on the right */
  if (g.type === 'measureTap') {
    const ob = byId(g.id);
    if (ob) {
      const b = aabb(ob);
      const wDim = {
        id: newId(), type: 'asset', assetId: 'dimension',
        x: b.x, y: b.y + b.h + 20, w: b.w, h: 24, rot: 0,
        stroke: '#334155', fill: '#ffffff', sw: 1.6,
      };
      const hDim = {
        id: newId(), type: 'asset', assetId: 'dimension',
        x: b.x + b.w + 28 - b.h / 2, y: b.y + b.h / 2 - 12, w: b.h, h: 24, rot: -90,
        stroke: '#334155', fill: '#ffffff', sw: 1.6,
      };
      state.objects.push(wDim, hDim);
      pushUndo(g.before);
      state.sel = new Set([wDim.id, hDim.id]);
    }
    renderAll();
    return;
  }

  /* measure tape → drop a live, unit-aware dimension line at the midpoint */
  if (g.type === 'measure') {
    if (g.x1 != null) {
      const dx = g.x1 - g.ax, dy = g.y1 - g.ay;
      const d = Math.hypot(dx, dy);
      if (d >= 8) {
        const o = {
          id: newId(), type: 'asset', assetId: 'dimension',
          x: (g.ax + g.x1) / 2 - d / 2, y: (g.ay + g.y1) / 2 - 12,
          w: d, h: 24, rot: Math.atan2(dy, dx) * 180 / Math.PI,
          stroke: '#334155', fill: '#ffffff', sw: 1.6,
        };
        state.objects.push(o);
        pushUndo(g.before);
        state.sel = new Set([o.id]);
      }
    }
    renderAll();
    return;
  }

  if (g.type === 'drawRect' || g.type === 'drawLine' || g.type === 'drawEllipse') {
    const o = byId(g.id);
    const tiny = o && (Math.abs(o.w) < SNAP * 0.5 && Math.abs(o.h) < SNAP * 0.5);
    if (tiny || !o) {
      restore(g.before);   // discard the accidental tiny shape
      return;
    }
    pushUndo(g.before);
    state.sel = new Set([g.id]);
    setTool('select');
    renderAll();
    return;
  }

  pushUndo(g.before);
  renderAll();
});

/* browser stole the touch (system gesture, rotation…) → abort cleanly */
svg.addEventListener('pointercancel', (e) => {
  ptrs.delete(e.pointerId);
  cancelLongPress();
  if (state.pinch && ptrs.size < 2) state.pinch = null;
  const g = state.gesture;
  state.gesture = null;
  state.marquee = null;
  state.guides = [];
  svg.classList.remove('grabbing');
  hideBadge();
  if (!g) return;
  if (g.before) restore(g.before);
  else renderAll();
});

/* Double-click → edit text/label.
   NOTE: we must NOT trust e.target here. svg.setPointerCapture() on pointerdown
   retargets the compatibility mouse events (click/dblclick) to the svg root, so
   e.target.closest('[data-id]') always returned null and the editor never opened.
   Hit-test geometrically instead — coordinates stay correct under capture. */
function dblEditTarget(wx, wy) {
  for (let i = state.objects.length - 1; i >= 0; i--) {
    const o = state.objects[i];
    if (o.type !== 'text' && !hasLabel(o)) continue;   // only editable objects
    const b = aabb(o);
    if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return o;
  }
  return null;
}

svg.addEventListener('dblclick', (e) => {
  let o = null;
  const [wx, wy] = screenToWorld(e.clientX, e.clientY);
  o = dblEditTarget(wx, wy);                       // capture-safe geometric hit
  if (!o && e.target.closest) {                    // fallback (no coords / plain DOM)
    const el = e.target.closest('[data-id]');
    if (el) { const t = byId(el.dataset.id); if (t && (t.type === 'text' || hasLabel(t))) o = t; }
  }
  if (!o) {
    /* fixed-text item under the cursor → tell the user how to edit it */
    for (let i = state.objects.length - 1; i >= 0; i--) {
      const t = state.objects[i];
      if (t.type !== 'asset' || hasLabel(t)) continue;
      const b = aabb(t);
      if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) {
        toast('Fixed text? ✂️ Ungroup karo (Ctrl+Shift+G) — phir text badlo ya delete karo');
        if (!state.sel.has(t.id)) { state.sel = new Set([t.id]); renderAll(); }
        return;
      }
    }
    return;
  }
  if (!state.sel.has(o.id)) { state.sel = new Set([o.id]); renderAll(); }
  if (o.type === 'text') openInline(o, 'text');
  else openInline(o, 'label');
});

svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = stage.getBoundingClientRect();
  zoomAt(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

/* right-click (desktop) / long-press (touch) → action menu */
svg.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  showCtxMenu(e.clientX, e.clientY, hitObjectAt(e.clientX, e.clientY));
});

function zoomAt(factor, sx, sy, deferred) {
  const z0 = state.zoom;
  const z1 = clamp(z0 * factor, 0.1, 6);
  const wx = (sx - state.pan.x) / z0;
  const wy = (sy - state.pan.y) / z0;
  state.zoom = z1;
  state.pan.x = sx - wx * z1;
  state.pan.y = sy - wy * z1;
  if (deferred) scheduleScene(); else renderScene();
  renderStatus();
}
function zoomStep(dir) {
  const r = stage.getBoundingClientRect();
  zoomAt(dir > 0 ? 1.25 : 0.8, r.width / 2, r.height / 2);
}
function fitView() {
  const r = stage.getBoundingClientRect();
  const pad = 56;
  const z = Math.min((r.width - pad * 2) / state.page.w, (r.height - pad * 2) / state.page.h);
  state.zoom = clamp(z, 0.1, 4);
  state.pan.x = (r.width - state.page.w * state.zoom) / 2;
  state.pan.y = (r.height - state.page.h * state.zoom) / 2;
  renderScene();
  renderStatus();
}

/* ============================================================
   Inline text editing
   ============================================================ */
function openInline(o, field) {
  if (editing && editing.id === o.id && editing.field === field) return;  /* dedupe (synthetic + native dblclick) */
  const b = objBox(o);
  const [sx, sy] = worldToScreen(b.x, b.y);
  inlineEdit.hidden = false;
  inlineEdit.value = field === 'label'
    ? (o.labelOff ? '' : (o.label || assetDefaultLabel(o)))
    : (o[field] || '');
  inlineEdit.placeholder = field === 'label' ? 'Type label… (khali = text hatao)' : 'Type text…';
  inlineEdit.style.left = sx + 'px';
  inlineEdit.style.top = sy + 'px';
  inlineEdit.style.width = Math.max(90, b.w * state.zoom) + 'px';
  inlineEdit.style.height = Math.max(30, b.h * state.zoom) + 'px';
  inlineEdit.style.fontSize = Math.max(13, ((o.fontSize || 16) * state.zoom)) + 'px';
  editing = { id: o.id, field, before: snap() };
  inlineEdit.focus();
  inlineEdit.select();
  /* Re-focus on the next frame: a focusing default action still pending from
     the triggering event (mousedown/dblclick) runs first and would steal focus,
     blurring the editor into an instant commit ("text won't edit" bug). */
  requestAnimationFrame(() => {
    if (editing && editing.id === o.id && !inlineEdit.hidden && document.activeElement !== inlineEdit) {
      inlineEdit.focus();
      inlineEdit.select();
    }
  });
}
function commitInline() {
  if (!editing) return;
  const { id, field, before } = editing;
  editing = null;
  const o = byId(id);
  const val = inlineEdit.value;
  inlineEdit.hidden = true;
  if (o) {
    if (field === 'label') {
      /* empty input = remove the label text (labelOff), not "reset to default" */
      const cur = o.labelOff ? '' : (o.label || assetDefaultLabel(o));
      if (val !== cur) {
        if (val === '') { o.label = ''; o.labelOff = true; }
        else { o.label = val; o.labelOff = false; }
        pushUndo(before);
      }
    } else if ((o[field] || '') !== val) {
      o[field] = val;
      if (o.type === 'text') reflowText(o);
      pushUndo(before);
    }
  }
  renderAll();
}
function cancelInline() {
  if (!editing) return;
  const { before } = editing;
  editing = null;
  inlineEdit.hidden = true;
  restore(before);
}
function reflowText(o) {
  o.w = Math.max(30, (o.text || ' ').length * o.fontSize * 0.58);
  o.h = o.fontSize * 1.25;
}
inlineEdit.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter') { e.preventDefault(); commitInline(); }
  if (e.key === 'Escape') { e.preventDefault(); cancelInline(); }
});
inlineEdit.addEventListener('blur', () => { if (editing) commitInline(); });

/* ============================================================
   Library
   ============================================================ */
function buildLibrary() {
  const wrap = $('#library');
  let html = '';
  CATS.forEach((cat) => {
    const items = ASSETS.filter((a) => a.cat === cat.id);
    if (!items.length) return;
    html += `<details open class="cat"><summary>${cat.icon} ${cat.name} <span class="count">${items.length}</span></summary><div class="grid">`;
    items.forEach((a) => {
      const kw = (a.kw || '').toLowerCase();
      html += `<button class="lib-item" data-asset="${a.id}" data-kw="${esc((a.name + ' ' + kw).toLowerCase())}" title="Click to add · or drag onto the page">
        <span class="thumb"><svg viewBox="0 0 ${a.w} ${a.h}" preserveAspectRatio="xMidYMid meet">${a.draw(a.w, a.h, ' ')}</svg></span>
        <span class="lbl">${a.name}</span>
      </button>`;
    });
    html += `</div></details>`;
  });
  wrap.innerHTML = html;
}

function bindLibrary() {
  const wrap = $('#library');
  let drag = null;

  wrap.addEventListener('pointerdown', (e) => {
    const item = e.target.closest('.lib-item');
    if (!item) return;
    e.preventDefault();
    drag = { id: item.dataset.asset, sx: e.clientX, sy: e.clientY, active: false, item };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  function onMove(e) {
    if (!drag) return;
    if (!drag.active && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.active = true;
      const a = ASSET_MAP[drag.id];
      const g = document.createElement('div');
      g.id = 'ghost';
      g.innerHTML = `<svg viewBox="0 0 ${a.w} ${a.h}">${a.draw(a.w, a.h, ' ')}</svg>`;
      document.body.appendChild(g);
      drag.ghost = g;
      document.body.classList.add('dragging');
    }
    if (drag.active && drag.ghost) {
      drag.ghost.style.left = e.clientX + 'px';
      drag.ghost.style.top = e.clientY + 'px';
      drag.ghost.classList.toggle('over', isInStage(e.clientX, e.clientY));
    }
  }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    if (!drag) return;
    const d = drag;
    drag = null;
    document.body.classList.remove('dragging');
    if (d.ghost) d.ghost.remove();
    if (d.active) {
      if (isInStage(e.clientX, e.clientY)) {
        const [wx, wy] = screenToWorld(e.clientX, e.clientY);
        addObjectAt(d.id, wx, wy);
        closeLeftIfSmall();
      }
    } else {
      addAtViewCenter(d.id);
      closeLeftIfSmall();
    }
  }
  function isInStage(x, y) {
    const r = stage.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  $('#search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    wrap.querySelectorAll('.lib-item').forEach((it) => {
      it.hidden = q ? !it.dataset.kw.includes(q) : false;
    });
    wrap.querySelectorAll('.cat').forEach((c) => {
      const any = [...c.querySelectorAll('.lib-item')].some((i) => !i.hidden);
      c.hidden = !any;
      if (q) c.open = true;
    });
  });
}

/* ============================================================
   Templates / page
   ============================================================ */
function loadTemplate(kind) {
  const before = snap();
  const t = buildTemplate(kind);
  state.page = t.page;
  state.objects = t.objects;
  state.pageName = 'Page 1';
  state.pageOrder = ['Page 1'];
  state.pages = [];
  state.sel.clear();
  state.addSeq = 0;
  bumpUid();
  pushUndo(before);
  fitView();
  renderAll();
  toast(`Loaded “${t.name}”`);
}

/* ============================================================
   Export / import
   ============================================================ */
/* ---------- theme: Auto (raat 19–7 OR system dark) / Light / Dark (r39) ---------- */
const THEME_KEY = 'layoutbuddy_theme_v1';
function themeMode() {
  try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { return 'auto'; }
}
function isNightNow() {
  const h = new Date().getHours();
  return h >= 19 || h < 7;               /* night window:7PM →7AM local */
}
function systemDark() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; }
}
function applyTheme() {
  const mode = themeMode();
  const dark = mode === 'dark' || (mode !== 'light' && (isNightNow() || systemDark()));
  document.documentElement.classList.toggle('theme-dark', dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  const btn = document.querySelector('[data-cmd="theme"]');
  if (btn) {
    btn.textContent = mode === 'auto' ? '🌗' : mode === 'dark' ? '🌙' : '☀️';
    btn.title = 'Theme: ' + mode.toUpperCase() + ' — click = Auto → Light → Dark';
  }
}
function cycleTheme() {
  const m = themeMode();
  const next = m === 'auto' ? 'light' : m === 'light' ? 'dark' : 'auto';
  try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode */ }
  applyTheme();
  if (next === 'auto') toast('Theme: Auto — raat19:00–07:00 dark 🌗');
  else if (next === 'dark') toast('Theme: Dark 🌙');
  else toast('Theme: Light ☀️');
}
/* keep it live: re-check every minute (clock crossing) + system appearance change */
setInterval(applyTheme, 60000);
try {
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applyTheme);
    else if (mq.addListener) mq.addListener(applyTheme);
  }
} catch (e) { /* older browsers */ }

/* ---------- multi-page (r37): swap design — current page lives in state.page/objects ---------- */
function saveCurrentPage() {
  const i = state.pages.findIndex((p) => p.name === state.pageName);
  const slot = {
    name: state.pageName,
    page: JSON.parse(JSON.stringify(state.page)),
    objects: JSON.parse(JSON.stringify(state.objects)),
  };
  if (i >= 0) state.pages[i] = slot;
  else state.pages.push(slot);
}
function switchPage(name) {
  if (!name || name === state.pageName) return;
  if (!state.pages.some((p) => p.name === name)) return toast('Page not found');
  const before = snap();
  saveCurrentPage();
  const i = state.pages.findIndex((p) => p.name === name);
  const slot = state.pages.splice(i, 1)[0];
  state.pageName = slot.name;
  state.page = slot.page;
  state.objects = slot.objects;
  state.sel.clear();
  bumpUid();
  pushUndo(before);
  fitView();
  renderAll();
  renderPageTabs();
  toast(`Page “${name}” ✓`);
}
function addPage() {
  const before = snap();
  saveCurrentPage();
  let n = state.pageOrder.length + 1;
  let name = 'Page ' + n;
  while (state.pageOrder.includes(name)) { n++; name = 'Page ' + n; }
  state.pageName = name;
  state.pageOrder.push(name);
  state.page = { w: 480, h: 320, bg: '#ffffff' };
  state.objects = [];
  state.sel.clear();
  pushUndo(before);
  fitView();
  renderAll();
  renderPageTabs();
  toast('Naya page ✓');
}
function renamePage(oldName, newName) {
  newName = String(newName || '').trim();
  if (!newName || newName === oldName) return;
  if (state.pageOrder.includes(newName)) return toast('Naam pehle se hai ⚠');
  const before = snap();
  const idx = state.pageOrder.indexOf(oldName);
  if (idx >= 0) state.pageOrder[idx] = newName;
  const slot = state.pages.find((p) => p.name === oldName);
  if (slot) slot.name = newName;
  if (state.pageName === oldName) state.pageName = newName;
  pushUndo(before);
  renderPageTabs();
  toast('Renamed ✓');
}
function deletePage(name) {
  if (state.pageOrder.length <= 1) return toast('Last page delete nahi ho sakti');
  if (name === state.pageName) return toast('Current page delete nahi — pehle switch karo');
  const before = snap();
  state.pages = state.pages.filter((p) => p.name !== name);
  state.pageOrder = state.pageOrder.filter((n2) => n2 !== name);
  pushUndo(before);
  renderPageTabs();
  toast('Page deleted ✓');
}
function renderPageTabs() {
  const bar = document.getElementById('pgList');
  if (!bar) return;
  bar.innerHTML = state.pageOrder.map((name) => {
    const cur = name === state.pageName;
    const x = state.pageOrder.length > 1
      ? `<button class="pg-x" data-pdel="${esc(name)}" title="Delete page">×</button>` : '';
    return `<div class="pg-row${cur ? ' active' : ''}" data-page="${esc(name)}" title="Click = switch · dblclick = rename">${esc(name)}${x}</div>`;
  }).join('');
}
/* templates section: minimize to icon row (r40) — default collapsed, persisted */
function setTplOpen(open) {
  const list = document.querySelector('.tpl-list');
  const blk = document.getElementById('tplBlock');
  const tgl = document.getElementById('tplToggle');
  if (!list || !blk) return;
  list.hidden = !open;
  blk.classList.toggle('collapsed', !open);
  if (tgl) tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
  try { localStorage.setItem('layoutbuddy_tpl_open', open ? '1' : '0'); } catch (e) { /* private mode */ }
}

function buildExportSVG() {
  const { w, h, bg } = state.page;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}">`;
  s += `<rect width="${f(w)}" height="${f(h)}" fill="${bg}"/>`;
  s += state.objects.filter((o) => !o.hidden).map(objMarkup).join('');
  s += `</svg>`;
  return s;
}
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
}
function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}
function exportSVG() {
  download(new Blob([buildExportSVG()], { type: 'image/svg+xml' }), `layoutbuddy-${stamp()}.svg`);
  toast('SVG downloaded ✓');
}
function exportPNG() {
  const { w, h, bg } = state.page;
  const scale = clamp(1600 / w, 2, 6);
  const svgStr = buildExportSVG();
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob((b) => {
      if (b) { download(b, `layoutbuddy-${stamp()}.png`); toast('PNG downloaded ✓'); }
      else toast('PNG export failed');
    }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('PNG export failed'); };
  img.src = url;
}
function exportJPG() {
  const { w, h, bg } = state.page;
  const scale = clamp(1600 / w, 2, 6);
  const svgStr = buildExportSVG();
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg || '#ffffff';   /* JPEG has no alpha — white base */
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob((b) => {
      if (b) { download(b, `layoutbuddy-${stamp()}.jpg`); toast('JPG downloaded ✓'); }
      else toast('JPG export failed');
    }, 'image/jpeg', 0.92);
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('JPG export failed'); };
  img.src = url;
}

/* ---------- PDF export — zero-dep: JPEG embedded in a minimal PDF ----------
   Rasterise the export SVG → JPEG → single-page PDF (DCTDecode XObject). */
/* ---------- vector PDF: buildExportSVG → PDF operators (no raster) ----------
   V1 scope: rect/line/ellipse/path/text via affine walk; images skipped;
   Devanagari → '?' (Helvetica has no Indic glyphs). */
function buildVectorPDF(svgStr, pw, ph) {
  const xml = new DOMParser().parseFromString(svgStr, 'image/svg+xml');
  const svg = xml.documentElement;
  const sw = parseFloat(svg.getAttribute('width')) || 1;
  const k = pw / sw;                       /* px → pt */
  const H = ph;
  const parts = [];
  const N = (v) => String(Math.round(v * 1000) / 1000);
  /* affine [a b c d e f]: x' = a x + c y + e ; y' = b x + d y + f */
  const mm = (m, n) => [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
  ];
  const AP = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const parseT = (str) => {
    let m = [1, 0, 0, 1, 0, 0];
    const re = /([a-zA-Z]+)\s*\(([^)]*)\)/g;
    let t;
    while ((t = re.exec(str))) {
      const args = t[2].trim().split(/[\s,]+/).map(Number);
      let l = [1, 0, 0, 1, 0, 0];
      if (t[1] === 'translate') l = [1, 0, 0, 1, args[0] || 0, args[1] || 0];
      else if (t[1] === 'scale') l = [args[0], 0, 0, args[1] != null ? args[1] : args[0], 0, 0];
      else if (t[1] === 'rotate') {
        const a = (args[0] || 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
        l = [c, sn, -sn, c, 0, 0];
        if (args.length >= 3) l = mm([1, 0, 0, 1, args[1], args[2]], mm(l, [1, 0, 0, 1, -args[1], -args[2]]));
      }
      m = mm(m, l);
    }
    return m;
  };
  const hex = (c) => {
    if (!c || c === 'none' || c === 'transparent') return null;
    let h = String(c).trim();
    if (h[0] !== '#') return null;
    h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  };
  const rgb = (c, op) => c ? `${N(c[0])} ${N(c[1])} ${N(c[2])} ${op} ` : '';
  /* svg y-down + px→pt base flip */
  const F = [k, 0, 0, -k, 0, H];

  /* ---- path d parser → segments ---- */
  const parseD = (d) => {
    const segs = [];
    const tok = String(d).match(/[MmLlHhVvQqCcAaZz]|-?\d*\.?\d+/g) || [];
    let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, cmd = '';
    const num = () => parseFloat(tok[i++]);
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      if (!cmd) break;
      const C = cmd.toUpperCase(), rel = cmd !== C;
      if (C === 'Z') { segs.push({ c: 'Z' }); cx = sx; cy = sy; continue; }
      if (C === 'M') { let x = num(), y = num(); if (rel) { x += cx; y += cy; } segs.push({ c: 'M', p: [x, y] }); cx = sx = x; cy = sy = y; cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') { let x = num(), y = num(); if (rel) { x += cx; y += cy; } segs.push({ c: 'L', p: [x, y] }); cx = x; cy = y; }
      else if (C === 'H') { let x = num(); if (rel) x += cx; segs.push({ c: 'L', p: [x, cy] }); cx = x; }
      else if (C === 'V') { let y = num(); if (rel) y += cy; segs.push({ c: 'L', p: [cx, y] }); cy = y; }
      else if (C === 'Q') { let qx = num(), qy = num(), x = num(), y = num(); if (rel) { qx += cx; qy += cy; x += cx; y += cy; } segs.push({ c: 'Q', p: [qx, qy, x, y] }); cx = x; cy = y; }
      else if (C === 'C') { let a = num(), b = num(), c2 = num(), d2 = num(), x = num(), y = num(); if (rel) { a += cx; b += cy; c2 += cx; d2 += cy; x += cx; y += cy; } segs.push({ c: 'C', p: [a, b, c2, d2, x, y] }); cx = x; cy = y; }
      else if (C === 'A') { let rx = num(), ry = num(), rot = num(), laf = num(), fs = num(), x = num(), y = num(); if (rel) { x += cx; y += cy; } segs.push({ c: 'A', p: [rx, ry, rot, laf, fs, x, y, cx, cy] }); cx = x; cy = y; }
      else { i++; }
    }
    return segs;
  };
  /* SVG endpoint arc → cubic Beziers (spec parameterization) */
  const arcCubics = (x1, y1, rx, ry, phiDeg, fa, fs, x2, y2) => {
    if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
    rx = Math.abs(rx); ry = Math.abs(ry);
    const phi = (phiDeg || 0) * Math.PI / 180;
    const cp = Math.cos(phi), sp = Math.sin(phi);
    const dx2 = (x1 - x2) / 2, dy2 = (y1 - y2) / 2;
    const x1p = cp * dx2 + sp * dy2, y1p = -sp * dx2 + cp * dy2;
    const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lam > 1) { const s2 = Math.sqrt(lam); rx *= s2; ry *= s2; }
    const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    let co = den ? Math.sqrt(Math.max(0, num / den)) : 0;
    if (fa === fs) co = -co;
    const cxp = co * rx * y1p / ry, cyp = -co * ry * x1p / rx;
    const cx = cp * cxp - sp * cyp + (x1 + x2) / 2;
    const cy = sp * cxp + cp * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => {
      const dd = Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1;
      let a = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / dd)));
      if (ux * vy - uy * vx < 0) a = -a;
      return a;
    };
    const th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!fs && dth > 0) dth -= 2 * Math.PI;
    if (fs && dth < 0) dth += 2 * Math.PI;
    const n = Math.max(1, Math.ceil(Math.abs(dth / (Math.PI / 2))));
    const del = dth / n, tt = (4 / 3) * Math.tan(del / 4);
    const out = [];
    let th = th1;
    for (let j = 0; j < n; j++) {
      const th2 = th + del;
      const c1 = Math.cos(th), s1 = Math.sin(th), c2 = Math.cos(th2), s2 = Math.sin(th2);
      const P = (co2, si2) => [cx + rx * cp * co2 - ry * sp * si2, cy + rx * sp * co2 + ry * cp * si2];
      const D = (co2, si2) => [-rx * cp * si2 - ry * sp * co2, -rx * sp * si2 + ry * cp * co2];
      const p1 = P(c1, s1), p2 = P(c2, s2), d1 = D(c1, s1), d2 = D(c2, s2);
      out.push([p1[0] + tt * d1[0], p1[1] + tt * d1[1], p2[0] - tt * d2[0], p2[1] - tt * d2[1], p2[0], p2[1]]);
      th = th2;
    }
    return out;
  };

  const styleOf = (el) => ({
    fill: hex(el.getAttribute('fill')),
    stroke: hex(el.getAttribute('stroke')),
    sw: parseFloat(el.getAttribute('stroke-width')) || 1,
    dash: (el.getAttribute('stroke-dasharray') || '').trim(),
    cap: el.getAttribute('stroke-linecap') || 'butt',
    join: el.getAttribute('stroke-linejoin') || 'miter',
  });
  const setState = (st, M) => {
    const sc = k * Math.hypot(M[0], M[1]);      /* uniform scale px→pt */
    let out = '0 G 0 g1 w []0 d 0 J0 j ';
    if (st.fill) out += rgb(st.fill, 'rg');
    if (st.stroke) {
      out += rgb(st.stroke, 'RG');
      out += `${N(st.sw * sc)} w `;
      if (st.dash) out += `[${st.dash.split(/[\s,]+/).map((v) => N(parseFloat(v) * sc)).join(' ')}]0 d `;
      out += st.cap === 'round' ? '1 J ' : st.cap === 'square' ? '2 J ' : '';
      out += st.join === 'round' ? '1 j ' : st.join === 'bevel' ? '2 j ' : '';
    }
    return out;
  };

  /* segment list (svg space) → path ops in device space */
  const emitPath = (segs, T, st, M) => {
    if (!st.fill && !st.stroke) return;
    let d = '', px = 0, py = 0;
    const to = (x, y) => AP(T, x, y);
    for (const s of segs) {
      if (s.c === 'M') { const q = to(s.p[0], s.p[1]); d += `${N(q[0])} ${N(q[1])} m `; px = s.p[0]; py = s.p[1]; }
      else if (s.c === 'L') { const q = to(s.p[0], s.p[1]); d += `${N(q[0])} ${N(q[1])} l `; px = s.p[0]; py = s.p[1]; }
      else if (s.c === 'Q') {
        const [qx, qy, x, y] = s.p;
        const c1x = px + (2 / 3) * (qx - px), c1y = py + (2 / 3) * (qy - py);
        const c2x = x + (2 / 3) * (qx - x), c2y = y + (2 / 3) * (qy - y);
        const a = to(c1x, c1y), b = to(c2x, c2y), c = to(x, y);
        d += `${N(a[0])} ${N(a[1])} ${N(b[0])} ${N(b[1])} ${N(c[0])} ${N(c[1])} c `;
        px = x; py = y;
      } else if (s.c === 'C') {
        const [a, b, c2, d2, x, y] = s.p;
        const p1 = to(a, b), p2 = to(c2, d2), p3 = to(x, y);
        d += `${N(p1[0])} ${N(p1[1])} ${N(p2[0])} ${N(p2[1])} ${N(p3[0])} ${N(p3[1])} c `;
        px = x; py = y;
      } else if (s.c === 'A') {
        const [rx, ry, rot, laf, fs, x, y, x1, y1] = s.p;
        for (const cb of arcCubics(x1, y1, rx, ry, rot, laf, fs, x, y)) {
          const p1 = to(cb[0], cb[1]), p2 = to(cb[2], cb[3]), p3 = to(cb[4], cb[5]);
          d += `${N(p1[0])} ${N(p1[1])} ${N(p2[0])} ${N(p2[1])} ${N(p3[0])} ${N(p3[1])} c `;
        }
        px = x; py = y;
      } else if (s.c === 'Z') d += 'h ';
    }
    if (!d) return;
    const paint = st.fill && st.stroke ? 'B' : st.fill ? 'f' : 'S';
    parts.push(setState(st, M) + d + paint);
  };

  const rectSegs = (x, y, w, h, rx) => {
    w = Math.max(0, w); h = Math.max(0, h);
    if (!rx) return [{ c: 'M', p: [x, y] }, { c: 'L', p: [x + w, y] }, { c: 'L', p: [x + w, y + h] }, { c: 'L', p: [x, y + h] }, { c: 'Z' }];
    const r = Math.min(rx, w / 2, h / 2), kk = 0.5522847498;
    return [
      { c: 'M', p: [x + r, y] }, { c: 'L', p: [x + w - r, y] },
      { c: 'C', p: [x + w - r + r * kk, y, x + w, y + r - r * kk, x + w, y + r] },
      { c: 'L', p: [x + w, y + h - r] },
      { c: 'C', p: [x + w, y + h - r + r * kk, x + w - r + r * kk, y + h, x + w - r, y + h] },
      { c: 'L', p: [x + r, y + h] },
      { c: 'C', p: [x + r - r * kk, y + h, x, y + h - r + r * kk, x, y + h - r] },
      { c: 'L', p: [x, y + r] },
      { c: 'C', p: [x, y + r - r * kk, x + r - r * kk, y, x + r, y] },
      { c: 'Z' },
    ];
  };
  const ellipseSegs = (cx, cy, rx, ry) => {
    const kk = 0.5522847498;
    return [
      { c: 'M', p: [cx + rx, cy] },
      { c: 'C', p: [cx + rx, cy + ry * kk, cx + rx * kk, cy + ry, cx, cy + ry] },
      { c: 'C', p: [cx - rx * kk, cy + ry, cx - rx, cy + ry * kk, cx - rx, cy] },
      { c: 'C', p: [cx - rx, cy - ry * kk, cx - rx * kk, cy - ry, cx, cy - ry] },
      { c: 'C', p: [cx + rx * kk, cy - ry, cx + rx, cy - ry * kk, cx + rx, cy] },
      { c: 'Z' },
    ];
  };

  const drawText = (el, M) => {
    const txt = el.textContent || '';
    if (!txt.trim()) return;
    const size = parseFloat(el.getAttribute('font-size')) || 10;
    let x = parseFloat(el.getAttribute('x')) || 0;
    const y = parseFloat(el.getAttribute('y')) || 0;
    const anchor = el.getAttribute('text-anchor') || 'start';
    const wEst = txt.length * size * 0.6;
    if (anchor === 'middle') x -= wEst / 2;
    else if (anchor === 'end') x -= wEst;
    const G = mm(F, M);
    const pos = AP(G, x, y);
    const Tm = [G[0], G[1], -G[2], -G[3], pos[0], pos[1]];
    const fill = hex(el.getAttribute('fill')) || [0, 0, 0];
    const weight = parseInt(el.getAttribute('font-weight') || '400', 10);
    const font = weight >= 700 ? '/F2' : '/F1';
    const str = txt.replace(/[()\\]/g, (c) => '\\' + c)
      .replace(/[^\x20-\x7E]/g, '?');
    parts.push(`${rgb(fill, 'rg')}BT ${font} ${N(size)} Tf ${N(Tm[0])} ${N(Tm[1])} ${N(Tm[2])} ${N(Tm[3])} ${N(Tm[4])} ${N(Tm[5])} Tm (${str}) Tj ET`);
  };

  const walk = (node, M, opac) => {
    for (const el of [...node.children]) {
      const tag = el.tagName;
      const gop = parseFloat(el.getAttribute('opacity'));
      const op2 = isNaN(gop) ? opac : opac * gop;
      if (tag === 'g') {
        if (op2 !== 1) parts.push(`${N(op2)} ca ${N(op2)} CA`);
        walk(el, mm(M, parseT(el.getAttribute('transform') || '')), op2);
        if (op2 !== 1) parts.push('1 ca 1 CA');
        continue;
      }
      if (tag === 'image') continue;           /* V1: images not embedded */
      const T = mm(F, M);
      const st = styleOf(el);
      if (tag === 'rect') {
        emitPath(rectSegs(parseFloat(el.getAttribute('x')) || 0, parseFloat(el.getAttribute('y')) || 0,
          parseFloat(el.getAttribute('width')) || 0, parseFloat(el.getAttribute('height')) || 0,
          parseFloat(el.getAttribute('rx')) || 0), T, st, M);
      } else if (tag === 'line') {
        emitPath([{ c: 'M', p: [parseFloat(el.getAttribute('x1')) || 0, parseFloat(el.getAttribute('y1')) || 0] },
          { c: 'L', p: [parseFloat(el.getAttribute('x2')) || 0, parseFloat(el.getAttribute('y2')) || 0] }], T, st, M);
      } else if (tag === 'ellipse') {
        emitPath(ellipseSegs(parseFloat(el.getAttribute('cx')) || 0, parseFloat(el.getAttribute('cy')) || 0,
          parseFloat(el.getAttribute('rx')) || 0, parseFloat(el.getAttribute('ry')) || 0), T, st, M);
      } else if (tag === 'path') {
        emitPath(parseD(el.getAttribute('d') || ''), T, st, M);
      } else if (tag === 'text') {
        drawText(el, M);
      }
    }
  };
  walk(svg, [1, 0, 0, 1, 0, 0], 1);

  /* ---- assemble PDF (xref pattern from buildPDFBytes — r24-tested) ---- */
  const enc = (str) => {
    const u = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) u[i] = str.charCodeAt(i) & 0xff;
    return u;
  };
  const content = parts.join('\n') + '\n';
  const partsB = []; const offs = []; let pos = 0;
  const put = (u) => { partsB.push(u); pos += u.length; };
  const putStr = (str) => put(enc(str));
  putStr('%PDF-1.4\n');
  offs[1] = pos;
  putStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offs[2] = pos;
  putStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  offs[3] = pos;
  putStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw)} ${f(ph)}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
  offs[4] = pos;
  putStr(`4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
  offs[5] = pos;
  putStr('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
  offs[6] = pos;
  putStr('6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');
  const xrefPos = pos;
  let xref = 'xref\n0 7\n0000000000 65535 f \n';
  for (let n = 1; n <= 6; n++) xref += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
  putStr(xref);
  putStr(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);
  const out = new Uint8Array(pos);
  let o = 0;
  for (const part of partsB) { out.set(part, o); o += part.length; }
  return out;
}

function buildPDFBytes(jpegB64, iw, ih, pw, ph) {
  const bin = atob(jpegB64);
  const jpg = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
  const enc = (str) => {
    const u = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) u[i] = str.charCodeAt(i) & 0xff;
    return u;
  };
  const parts = [];
  const offs = [];
  let pos = 0;
  const put = (u) => { parts.push(u); pos += u.length; };
  const putStr = (str) => put(enc(str));
  putStr('%PDF-1.4\n');
  offs[1] = pos;
  putStr('1 0 obj\n<< /Type /Catalog /Pages2 0 R >>\nendobj\n');
  offs[2] = pos;
  putStr('2 0 obj\n<< /Type /Pages /Kids[3 0 R] /Count1 >>\nendobj\n');
  offs[3] = pos;
  putStr(`3 0 obj\n<< /Type /Page /Parent2 0 R /MediaBox[00 ${f(pw)} ${f(ph)}] /Resources<< /XObject<< /Im04 0 R >> >> /Contents5 0 R >>\nendobj\n`);
  offs[4] = pos;
  putStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
  put(jpg);
  putStr('\nendstream\nendobj\n');
  const content = `q\n${f(pw)}0 0 ${f(ph)}0 0 cm\n/Im0 Do\nQ\n`;
  offs[5] = pos;
  putStr(`5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
  const xrefPos = pos;
  let xref = 'xref\n06\n000000000065535 f \n';
  for (let n = 1; n <= 5; n++) xref += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
  putStr(xref);
  putStr(`trailer\n<< /Size6 /Root1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);
  const out = new Uint8Array(pos);
  let o = 0;
  for (const part of parts) { out.set(part, o); o += part.length; }
  return out;
}
function exportPDF() {
  const { w, h } = state.page;
  /* vector PDF — text selectable, lines crisp (V1: imported images skipped) */
  const bytes = buildVectorPDF(buildExportSVG(), w * 0.75, h * 0.75);
  download(new Blob([bytes], { type: 'application/pdf' }), `layoutbuddy-${stamp()}.pdf`);
  toast('PDF downloaded ✓ (vector)');
}

/* ---------- image / logo import (local file only — zero network) ---------- */
function importImageFile() {
  const el = $('#imgInput');
  if (el) el.click();
}
function initImageImport() {
  const el = $('#imgInput');
  if (!el) return;
  el.addEventListener('change', () => {
    const file = el.files && el.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        const before = snap();
        let w = (im.naturalWidth || 200) / 40;    /* 40 px = 1 unit (PPM) */
        let h = (im.naturalHeight || 200) / 40;
        const maxW = state.page.w * 0.45;
        if (w > maxW) { h *= maxW / w; w = maxW; }
        w = Math.max(w, 4); h = Math.max(h, 3);
        const r = stage.getBoundingClientRect();
        const [cx, cy] = screenToWorld(r.left + r.width / 2, r.top + r.height / 2);
        const o = {
          id: newId(), type: 'image', src: rd.result,
          x: snapv(cx - w / 2), y: snapv(cy - h / 2),
          w, h, rot: 0, fill: '', stroke: '', sw: 0, op: 1,
        };
        state.objects.push(o);
        state.sel = new Set([o.id]);
        pushUndo(before);
        renderAll();
        el.value = '';
        toast('Image added ✓ / इमेज जुड़ गई');
      };
      im.onerror = () => toast('Could not read image / इमेज नहीं पढ़ी जा सकी');
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}
initImageImport();
function saveJSON() {
  const data = { app: 'layoutbuddy', version: 1, unit: state.unit, alignTo: state.alignTo, elevTheme: state.elevTheme || {}, page: state.page, objects: state.objects, pageName: state.pageName, pageOrder: state.pageOrder, pages: state.pages };
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `layoutbuddy-${stamp()}.json`);
  toast('Project saved ✓');
}
function openJSON() { fileInput.click(); }
/* shared project apply — file open (r24) + autosave restore (r31) */
function applyProject(d) {
  if (!d || !Array.isArray(d.objects) || !d.page) throw new Error('bad');
  const before = snap();

      state.page = {
        w: clamp(+d.page.w || 480, 40, 2400),
        h: clamp(+d.page.h || 320, 40, 2400),
        bg: /^#[0-9a-f]{6}$/i.test(d.page.bg || '') ? d.page.bg : '#ffffff',
      };
      state.objects = d.objects
        .filter((o) => o && ['asset', 'rect', 'ellipse', 'line', 'text', 'path', 'image'].includes(o.type))
        .map((o) => {
          const wv = +o.w, hv = +o.h;
          return {
            id: typeof o.id === 'string' ? o.id : newId(),
            type: o.type, assetId: o.assetId,
            x: +o.x || 0, y: +o.y || 0,
            w: Number.isFinite(wv) ? wv : 40,
            h: Number.isFinite(hv) ? hv : 40,
            rot: +o.rot || 0,
            fill: o.fill || '#ffffff', stroke: o.stroke || '#334155', sw: +o.sw || 1.6,
            rx: +o.rx || 0, arrow: !!o.arrow,
            text: o.text || '', fontSize: +o.fontSize || 18, weight: +o.weight || 400,
            label: o.label || '', labelOff: !!o.labelOff,
            dash: o.dash || '', cap: o.cap || '', join: o.join || '',
            name: o.name || '', hidden: !!o.hidden,
            d: o.d || '', _lx: +o._lx || 0, _ly: +o._ly || 0,
            _ow: +o._ow || 0, _oh: +o._oh || 0,
            src: o.src || '', op: o.op != null ? +o.op : 1,
            flipX: !!o.flipX, flipY: !!o.flipY, gid: o.gid || '', locked: !!o.locked,
          };
        })
        .filter((o) => o.type !== 'asset' || ASSET_MAP[o.assetId]);
      state.sel.clear();
      state.unit = UNITS[d.unit] ? d.unit : 'm';
      state.alignTo = d.alignTo === 'page' ? 'page' : 'sel';
      state.elevTheme = (d.elevTheme && typeof d.elevTheme === 'object') ? d.elevTheme : {};
      state.pageName = typeof d.pageName === 'string' && d.pageName ? d.pageName : 'Page 1';
      state.pageOrder = Array.isArray(d.pageOrder) && d.pageOrder.length ? d.pageOrder : [state.pageName];
      state.pages = Array.isArray(d.pages) ? d.pages : [];
      const us = $('#unitSel');
      if (us) us.value = state.unit;
      bumpUid();
      pushUndo(before);
      fitView();
      renderAll();
}
fileInput.addEventListener('change', () => {
  const file = fileInput.files && fileInput.files[0];
  fileInput.value = '';
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      applyProject(JSON.parse(rd.result));
      toast('Project opened ✓');
    } catch (err) {
      toast('Sorry — that file is not a LayoutBuddy project');
    }
  };
  rd.readAsText(file);
});

/* ============================================================
   Commands (toolbar / props buttons)
   ============================================================ */
function runCmd(cmd) {
  hideCtxMenu();
  switch (cmd) {
    case 'undo': undo(); break;
    case 'redo': redo(); break;
    case 'png': exportPNG(); break;
    case 'jpg': exportJPG(); break;
    case 'copy': copySel(); break;
    case 'paste': pasteClip(); break;
    case 'svg': exportSVG(); break;
    case 'pdf': exportPDF(); break;
    case 'imgimport': importImageFile(); break;
    case 'group': groupSel(); break;
    case 'fliph': flipSel('h'); break;
    case 'flipv': flipSel('v'); break;
    case 'save': saveJSON(); break;
    case 'open': openJSON(); break;
    case 'fit': fitView(); break;
    case 'zin': zoomStep(1); break;
    case 'zout': zoomStep(-1); break;
    case 'z100': { const r = stage.getBoundingClientRect(); zoomAt(1 / state.zoom, r.width / 2, r.height / 2); break; }
    case 'tleft': {
      const hid = document.body.classList.toggle('hide-left');
      $('#btnLeft').classList.toggle('active', !hid);
      break;
    }
    case 'tright': {
      const hid2 = document.body.classList.toggle('hide-right');
      $('#btnRight').classList.toggle('active', !hid2);
      break;
    }
    case 'grid': state.grid = !state.grid; renderAll(); break;
    case 'snap': state.snap = !state.snap; renderAll(); toast(state.snap ? 'Snap ON' : 'Snap OFF'); break;
    case 'help': $('#helpModal').hidden = false; break;
    case 'closehelp': $('#helpModal').hidden = true; break;
    case 'areareport': openAreaReport(); break;
    case 'frontextras': addFrontExtras(); break;
    case 'reportpng': exportReportPNG(); break;
    case 'reportpdf': exportReportPDF(); break;
  case 'cost': openCost(); break;
  case 'closecost': $('#costModal').hidden = true; break;
  case 'costcsv': exportCostCSV(); break;
  case 'theme': cycleTheme(); break;
    case 'shortcuts': $('#shortcutsModal').hidden = false; break;
    case 'closeshortcuts': $('#shortcutsModal').hidden = true; break;
    case 'addfloor': addFloor(); break;
    case 'hist': openHist(); break;
    case 'closehist': $('#histModal').hidden = true; break;
    case 'closearea': $('#areaModal').hidden = true; break;
    case 'restore': {
      try {
        const d = JSON.parse(localStorage.getItem(AS_KEY) || 'null');
        applyProject(d);
        $('#restoreBar').hidden = true;
        toast('Session restored ✓ — Ctrl+Z se undo');
      } catch (e) {
        $('#restoreBar').hidden = true;
        toast('Autosave data expire ho gaya');
      }
      break;
    }
    case 'dismissbar': $('#restoreBar').hidden = true; break;
    case 'dup': duplicateSel(); break;
    case 'del': deleteSel(); break;
    case 'ungroup': explodeSel(); break;
    case 'front': case 'back': case 'fwd': case 'bwd': reorder(cmd); break;
    case 'center': centerOnPage(); break;
    default: break;
  }
}

document.addEventListener('click', (e) => {
  const toolBtn = e.target.closest('[data-tool]');
  if (toolBtn) { setTool(toolBtn.dataset.tool); toolBtn.blur(); return; }

  const cmdBtn = e.target.closest('[data-cmd]');
  if (cmdBtn) { runCmd(cmdBtn.dataset.cmd); cmdBtn.blur(); return; }

  const tplBtn = e.target.closest('[data-tpl]');
  if (tplBtn) { loadTemplate(tplBtn.dataset.tpl); closeLeftIfSmall(); tplBtn.blur(); return; }

  const alignBtn = e.target.closest('[data-align]');
  if (alignBtn) { alignSel(alignBtn.dataset.align); alignBtn.blur(); return; }

  const alignToBtn = e.target.closest('[data-alignto]');
  if (alignToBtn) {
    state.alignTo = alignToBtn.dataset.alignto === 'page' ? 'page' : 'sel';
    alignToBtn.blur();
    renderProps();
    return;
  }

  const thBtn = e.target.closest('[data-elevtheme]');
  if (thBtn) {
    applyElevTheme(thBtn.dataset.elevtheme);
    thBtn.blur();
    return;
  }

  const pageBtn = e.target.closest('[data-page]');
  if (pageBtn) {
    const before = snap();
    const [w, h] = pageBtn.dataset.page.split('x').map(Number);
    state.page.w = u(w); state.page.h = u(h);
    pushUndo(before);
    fitView(); renderAll();
    return;
  }

  /* colour swatch in props */
  const sw = e.target.closest('[data-color]');
  if (sw) {
    const wrap = sw.closest('[data-swatch-for]');
    if (wrap && state.sel.size) {
      const prop = wrap.dataset.swatchFor;
      const before = snap();
      state.sel.forEach((id) => {
        const o = byId(id);
        if (o && prop in o) o[prop] = sw.dataset.color;
      });
      pushUndo(before);
      renderAll();
    }
    return;
  }

  /* click on canvas background clears selection (handled via pointerdown marquee) */
});

/* page / object property inputs */
propsEl.addEventListener('focusin', (e) => {
  if (e.target.matches('[data-prop],[data-page-prop]')) propsBefore = snap();
});
propsEl.addEventListener('input', (e) => {
  const t = e.target;

  if (t.dataset.pageProp) {
    const k = t.dataset.pageProp;
    if (k === 'grid') state.grid = t.checked;
    else if (k === 'snap') state.snap = t.checked;
    else if (k === 'bg') state.page.bg = t.value;
    else {
      const v = parseFloat(t.value);
      if (!isNaN(v)) state.page[k] = clamp(u(unitToM(v)), 12, 2400);
    }
    renderScene(); renderStatus();
    return;
  }

  const prop = t.dataset.prop;
  if (!prop || !state.sel.size) return;
  const o = byId([...state.sel][0]);
  if (!o) return;
  const num = () => { const v = parseFloat(t.value); return isNaN(v) ? null : v; };

  if (prop === 'x') { const v = num(); if (v != null) o.x = u(unitToM(v)); }
  else if (prop === 'y') { const v = num(); if (v != null) o.y = u(unitToM(v)); }
  else if (prop === 'w') { const v = num(); if (v != null) o.w = Math.max(MIN_SIZE, u(unitToM(v))); }
  else if (prop === 'h') { const v = num(); if (v != null) o.h = Math.max(MIN_SIZE, u(unitToM(v))); }
  else if (prop === 'x1') { const v = num(); if (v != null) { o.w = o.x + o.w - u(unitToM(v)); o.x = u(unitToM(v)); } }
  else if (prop === 'y1') { const v = num(); if (v != null) { o.h = o.y + o.h - u(unitToM(v)); o.y = u(unitToM(v)); } }
  else if (prop === 'x2') { const v = num(); if (v != null) o.w = u(unitToM(v)) - o.x; }
  else if (prop === 'y2') { const v = num(); if (v != null) o.h = u(unitToM(v)) - o.y; }
  else if (prop === 'rot') { const v = num(); if (v != null) o.rot = clamp(v, -360, 360); }
  else if (prop === 'op') { const v = num(); if (v != null) o.op = clamp(v / 100, 0.05, 1); }
  else if (prop === 'dash') o.dash = t.value || '';
  else if (prop === 'fontSize') { const v = num(); if (v != null) { o.fontSize = clamp(v, 6, 120); reflowText(o); } }
  else if (prop === 'sw') { const v = num(); if (v != null) o.sw = clamp(v, 0.5, 30); }
  else if (prop === 'rx') { const v = num(); if (v != null) o.rx = clamp(v, 0, 100); }
  else if (prop === 'text') { o.text = t.value; reflowText(o); }
  else if (prop === 'label') {
    /* empty = remove label text (hide default), not "back to default" */
    const cur = o.labelOff ? '' : (o.label || assetDefaultLabel(o));
    if (t.value !== cur) {
      if (t.value === '') { o.label = ''; o.labelOff = true; }
      else { o.label = t.value; o.labelOff = false; }
    }
  }
  else if (prop === 'fill') o.fill = t.value;
  else if (prop === 'stroke') o.stroke = t.value;
  else if (prop === 'bold') o.weight = t.checked ? 700 : 400;
  else if (prop === 'arrow') o.arrow = t.checked;
  else if (prop === 'fillnone') o.fill = t.checked ? 'none' : '#ffffff';

  renderScene(); renderStatus();
});
propsEl.addEventListener('change', (e) => {
  if (e.target.matches('[data-prop],[data-page-prop]')) {
    pushUndo(propsBefore);
    propsBefore = null;
    renderProps();
    renderStatus();
  }
});

/* ============================================================
   Keyboard
   ============================================================ */
window.addEventListener('keydown', (e) => {
  const inField = e.target.matches && e.target.matches('input,textarea,select');

  if (e.key === 'Escape') {
    if (!$('#ctxMenu').hidden) { hideCtxMenu(); return; }
    if (!$('#helpModal').hidden) { $('#helpModal').hidden = true; return; }
    if (!$('#areaModal').hidden) { $('#areaModal').hidden = true; return; }
    if (!$('#shortcutsModal').hidden) { $('#shortcutsModal').hidden = true; return; }
    if (!$('#histModal').hidden) { $('#histModal').hidden = true; return; }
    if (!$('#costModal').hidden) { $('#costModal').hidden = true; return; }
    if (editing) { cancelInline(); return; }
    if (state.gesture) {
      const g = state.gesture;
      state.gesture = null;
      state.marquee = null;
      state.guides = [];
      if (g.before) restore(g.before);
      else renderAll();
      return;
    }
    if (state.sel.size) { state.sel.clear(); renderAll(); return; }
    if (state.tool !== 'select') setTool('select');
    return;
  }
  if (inField) return;

  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSel(); return; }
  if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); selectAll(); return; }
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveJSON(); return; }
  if (mod && e.key.toLowerCase() === 'c') { e.preventDefault(); copySel(); return; }
  if (mod && e.key.toLowerCase() === 'x') { e.preventDefault(); cutSel(); return; }
  if (mod && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteClip(); return; }
  if (mod && e.key === '0') { e.preventDefault(); fitView(); return; }
  if (mod && e.shiftKey && e.key.toLowerCase() === 'g') { e.preventDefault(); explodeSel(); return; }
  if (mod && e.key.toLowerCase() === 'g') { e.preventDefault(); runCmd('grid'); return; }
  /* professional align shortcuts: Ctrl+Alt + L/H/R/T/M/B */
  if (mod && e.altKey && e.key.length === 1 && 'lhrtmb'.includes(e.key.toLowerCase())) {
    e.preventDefault(); alignSel(e.key.toLowerCase()); return;
  }

  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
  if (e.key === '?') { runCmd('shortcuts'); return; }

  if (e.key === 'v' || e.key === 'V') return setTool('select');
  if (e.key === 'r' || e.key === 'R') return setTool('rect');
  if (e.key === 'c' || e.key === 'C') return setTool('ellipse');
  if (e.key === 'l' || e.key === 'L') return setTool('line');
  if (e.key === 't' || e.key === 'T') return setTool('text');
  if (e.key === 'm' || e.key === 'M') return setTool('measure');
  if (e.key === 'h' || e.key === 'H') return setTool('hand');

  if (!mod) {
    if (e.key === '+' || e.key === '=') return zoomStep(1);
    if (e.key === '-' || e.key === '_') return zoomStep(-1);
    if (e.key === 'f' || e.key === 'F') return fitView();
  }

  if (e.code === 'Space' && !state.space) {
    e.preventDefault();
    state.space = true;
    svg.classList.add('grab');
    return;
  }

  if (e.key.startsWith('Arrow') && state.sel.size) {
    e.preventDefault();
    const step = e.shiftKey ? MAJOR : SNAP;   /* shift+arrow = 1 ft, arrow = 1 in */
    let dx = 0, dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    if (e.key === 'ArrowRight') dx = step;
    if (e.key === 'ArrowUp') dy = -step;
    if (e.key === 'ArrowDown') dy = step;
    nudgeSel(dx, dy);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') { state.space = false; svg.classList.remove('grab'); }
});

/* ============================================================
   Init
   ============================================================ */
/* small screens: close the library drawer after picking an item/template */
function closeLeftIfSmall() {
  try {
    if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
      document.body.classList.add('hide-left');
      const b = $('#btnLeft');
      if (b) b.classList.remove('active');
    }
  } catch (e) { /* no matchMedia */ }
}

/* responsive drawers: ≤820px props becomes an overlay (hidden by default),
   ≤640px library becomes an overlay too — canvas always gets the space */
function setupResponsive() {
  const pairs = [
    { q: '(max-width: 820px)', cls: 'hide-right', btn: '#btnRight' },
    { q: '(max-width: 640px)', cls: 'hide-left', btn: '#btnLeft' },
  ];
  pairs.forEach((p) => {
    try {
      const mq = window.matchMedia(p.q);
      const apply = (on) => {
        document.body.classList.toggle(p.cls, on);
        const b = $(p.btn);
        if (b) b.classList.toggle('active', !on);
      };
      if (mq.matches) apply(true);
      const onChange = (e) => apply(e.matches);
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    } catch (e) { /* no matchMedia */ }
  });
}

/* ---------- touch nudge pad (phones: CAD-style fine move) ---------- */
document.querySelectorAll('#nudgePad [data-nudge]').forEach((b) => {
  b.addEventListener('click', () => {
    const [dx, dy] = b.dataset.nudge.split(',').map(Number);
    nudgeSel(dx * SNAP, dy * SNAP);      /* 1 in per tap */
    b.blur();
  });
});

/* close the context menu on any outside press */
document.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest && !e.target.closest('#ctxMenu')) hideCtxMenu();
}, true);

/* viewport changes (rotation, URL-bar collapse, desktop resize) → cheap re-render */
window.addEventListener('resize', () => { hideCtxMenu(); renderScene(); });
window.addEventListener('orientationchange', () => setTimeout(() => renderScene(), 250));

function init() {
  buildLibrary();
  bindLibrary();
  setupResponsive();

  /* offline shell — installable PWA (http/https only; file:// skips) */
  try {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (e) { /* no SW support */ }

  $('#btnUndo').addEventListener('click', undo);
  $('#btnRedo').addEventListener('click', redo);

  /* display unit: m / ft / in / mm */
  const unitSel = $('#unitSel');
  if (unitSel) {
    unitSel.value = unitLabel();
    unitSel.addEventListener('change', () => {
      state.unit = UNITS[unitSel.value] ? unitSel.value : 'm';
      renderProps();
      renderScene();
      renderStatus();
      toast(`Unit: ${state.unit} / माप इकाई`);
    });
  }

  /* dismissible hint */
  const hint = $('#hintCard');
  $('#hintClose').addEventListener('click', () => hint.classList.add('gone'));
  $('#helpFromHint').addEventListener('click', () => runCmd('help'));
  $('#helpModal').addEventListener('click', (e) => { if (e.target.id === 'helpModal') runCmd('closehelp'); });
  $('#areaModal').addEventListener('click', (e) => { if (e.target.id === 'areaModal') runCmd('closearea'); });
  $('#shortcutsModal').addEventListener('click', (e) => { if (e.target.id === 'shortcutsModal') runCmd('closeshortcuts'); });
  $('#histBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hist]');
    if (!b) return;
    try {
      let hist = JSON.parse(localStorage.getItem(AS_HIST) || '[]');
      const entry = hist[+b.dataset.hist];
      if (!entry) throw new Error('gone');
      applyProject(JSON.parse(entry.data));
      $('#histModal').hidden = true;
      toast('Version restore ✓ — Ctrl+Z se wapas');
    } catch (err) { toast('Version expire ho gaya'); }
  });
  $('#costModal').addEventListener('click', (e) => { if (e.target.id === 'costModal') runCmd('closecost'); });
/* multi-page: pages section in left panel (r40) */
(() => {
  const bar = document.getElementById('pagesBlock');
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    const x = e.target.closest('[data-pdel]');
    if (x) { deletePage(x.dataset.pdel); return; }
    if (e.target.closest('[data-padd]')) { addPage(); return; }
    const t = e.target.closest('[data-page]');
    if (t) switchPage(t.dataset.page);
  });
  bar.addEventListener('dblclick', (e) => {
    const t = e.target.closest('[data-page]');
    if (!t) return;
    const nn = window.prompt('Page ka naam / Rename page:', t.dataset.page);
    if (nn != null) renamePage(t.dataset.page, nn);
  });
})();
/* templates collapse toggle (r40) */
(() => {
  const tgl = document.getElementById('tplToggle');
  if (tgl) tgl.addEventListener('click', () => {
    const list = document.querySelector('.tpl-list');
    setTplOpen(!!(list && list.hidden));
  });
  let open = false;
  try { open = localStorage.getItem('layoutbuddy_tpl_open') === '1'; } catch (err) { open = false; }
  setTplOpen(open);          /* default = minimized (icon row) */
})();
renderPageTabs();
applyTheme();
/* cost inputs re-render live (r36) */
['costWh', 'costPaint', 'costFloor'].forEach((id) => { const el = document.getElementById(id); if (el) el.addEventListener('input', renderCost); });
$('#histModal').addEventListener('click', (e) => { if (e.target.id === 'histModal') runCmd('closehist'); });

  /* template buttons pe Hindi tooltip */
  document.querySelectorAll('[data-tpl]').forEach((b) => {
    const t = TEMPLATES.find((x) => x.id === b.dataset.tpl);
    if (t && t.hi) b.title = t.name + ' · ' + t.hi;
  });

  loadTemplate('retail');
  requestAnimationFrame(() => { fitView(); renderAll(); });
  /* arm autosave AFTER boot load — default template kabhi purana session na mitaye */
  asArmed = true;
  autosaveOffer();
}
init();
