/* ============================================================
   LayoutBuddy — Asset Library & Templates
   All drawings are clean, minimal line-art (2D plan / elevation).
   Pure data + SVG string builders. No dependencies.
   ============================================================ */
'use strict';

const PPM = 40; // pixels per meter (1 m = 40 units on the page)
/* px area → square feet (1 m² =10.7639104 ft²) — room labels + report */
function sqftOf(wpx, hpx) { return (wpx / PPM) * (hpx / PPM) * 10.7639104; }

/* ---------- tiny SVG helpers ---------- */
const f = (n) => Math.round(n * 100) / 100;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  );
}

function R(x, y, w, h, o = {}) {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" fill="${o.f || 'none'}" stroke="${o.s || '#334155'}" stroke-width="${o.sw || 1.6}"${o.rx ? ` rx="${o.rx}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
function L(x1, y1, x2, y2, o = {}) {
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${o.s || '#334155'}" stroke-width="${o.sw || 1.6}" stroke-linecap="${o.cap || 'butt'}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
function E(cx, cy, rx, ry, o = {}) {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(Math.max(0, rx))}" ry="${f(Math.max(0, ry))}" fill="${o.f || 'none'}" stroke="${o.s || '#334155'}" stroke-width="${o.sw || 1.6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
function Ci(cx, cy, r, o = {}) { return E(cx, cy, r, r, o); }
function P(d, o = {}) {
  return `<path d="${d}" fill="${o.f || 'none'}" stroke="${o.s || '#334155'}" stroke-width="${o.sw || 1.6}" stroke-linecap="${o.cap || 'butt'}" stroke-linejoin="${o.join || 'miter'}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
function T(x, y, txt, o = {}) {
  return `<text x="${f(x)}" y="${f(y)}" fill="${o.f || '#0f172a'}" font-size="${o.size || 10}" font-family="system-ui, 'Segoe UI', Roboto, sans-serif" text-anchor="${o.anchor || 'start'}"${o.weight ? ` font-weight="${o.weight}"` : ''}>${esc(txt)}</text>`;
}
/* centered label (for signboards, fascia, banners …).
   maxW (optional, px) shrinks the font so long text never overflows its box. */
function lbl(cx, cy, txt, size, fill = '#0f172a', maxW = 0) {
  if (!txt) return '';
  if (maxW > 0 && txt.length) size = Math.min(size, maxW / (txt.length * 0.66));
  return T(cx, cy + size * 0.34, txt, { size, anchor: 'middle', f: fill, weight: 700 });
}

const INK = '#334155';
const MID = '#64748b';
const SOFT = '#cbd5e1';
const PAPER = '#ffffff';

/* ============================================================
   CATEGORIES
   ============================================================ */
const CATS = [
  { id: 'shapes', name: 'Basic Shapes', icon: '◻️' },
  { id: 'structure', name: 'Walls & Doors', icon: '🚪' },
  { id: 'racks', name: 'Racks & Shelves', icon: '🗄️' },
  { id: 'counters', name: 'Counters', icon: '🧾' },
  { id: 'islands', name: 'Islands & Displays', icon: '🏝️' },
  { id: 'furniture', name: 'Furniture', icon: '🪑' },
  { id: 'mobile', name: 'Mobile & Electronics', icon: '📱' },
  { id: 'facade', name: 'Facade & Front', icon: '🏬' },
  { id: 'signage', name: 'Signage', icon: '🪧' },
  { id: 'ads', name: 'Advertising & Branding', icon: '📣' },
  { id: 'construction', name: 'Construction & Site', icon: '🏗️' },
  { id: 'pack', name: 'Packaging & Products', icon: '📦' },
  { id: 'decor', name: 'Decor & Fixtures', icon: '🪴' },
  { id: 'fab', name: 'Fabrication & Planning', icon: '📐' },
  { id: 'mockup', name: 'Mockup & Tour', icon: '🎬' },
];

  /* ============ elevation colour themes (whole-front switch) ============ */
  /* roles → [fill, stroke]; text roles use [fill] only */
  const ELEV_THEMES = {
    classic: { name: 'Brown Classic', wall: ['#f5f1eb', '#d6c9b4'], primary: ['#92400e', '#78350f'], accent: ['#292524', '#0c0a09'], glass: ['#dbeafe', '#93c5fd'], plinth: ['#44403c', '#292524'], textOn: ['#ffffff'] },
    ocean:   { name: 'Ocean Blue',    wall: ['#f8fafc', '#cbd5e1'], primary: ['#1d4ed8', '#1e40af'], accent: ['#0f172a', '#020617'], glass: ['#dbeafe', '#93c5fd'], plinth: ['#1e3a8a', '#172554'], textOn: ['#ffffff'] },
    royal:   { name: 'Royal Purple',  wall: ['#faf5ff', '#e9d5ff'], primary: ['#7c3aed', '#6d28d9'], accent: ['#1e1b4b', '#0f0c29'], glass: ['#e0e7ff', '#a5b4fc'], plinth: ['#4c1d95', '#2e1065'], textOn: ['#ffffff'] },
    forest:  { name: 'Emerald Green', wall: ['#f0fdf4', '#bbf7d0'], primary: ['#047857', '#065f46'], accent: ['#052e16', '#022c22'], glass: ['#d1fae5', '#6ee7b7'], plinth: ['#064e3b', '#022c22'], textOn: ['#ffffff'] },
    sunset:  { name: 'Sunset Orange', wall: ['#fff7ed', '#fed7aa'], primary: ['#c2410c', '#9a3412'], accent: ['#1c1917', '#0c0a09'], glass: ['#ffedd5', '#fdba74'], plinth: ['#431407', '#1c1917'], textOn: ['#ffffff'] },
    mono:    { name: 'Mono Black',    wall: ['#fafafa', '#e5e5e5'], primary: ['#18181b', '#09090b'], accent: ['#3f3f46', '#27272a'], glass: ['#e4e4e7', '#a1a1aa'], plinth: ['#27272a', '#09090b'], textOn: ['#ffffff'] },
    rose:    { name: 'Rose Red',      wall: ['#fff1f2', '#fecdd3'], primary: ['#be123c', '#9f1239'], accent: ['#111827', '#030712'], glass: ['#ffe4e6', '#fda4af'], plinth: ['#881337', '#4c0519'], textOn: ['#ffffff'] },
    teal:    { name: 'Teal Cyan',     wall: ['#ecfeff', '#a5f3fc'], primary: ['#0e7490', '#155e75'], accent: ['#083344', '#020617'], glass: ['#cffafe', '#67e8f9'], plinth: ['#164e63', '#083344'], textOn: ['#ffffff'] },
  };


/* ============================================================
   ASSETS  —  w/h are default sizes in page units (40 = 1 m)
   draw(w, h, label)  →  SVG markup string
   ============================================================ */
const ASSETS = [
  /* ---------------- Basic shapes ---------------- */
  {
    id: 'box', name: 'Rectangle', cat: 'shapes', kw: 'box rect square block', w: 120, h: 80,
    draw: (w, h) => R(0, 0, w, h, { f: PAPER }),
  },
  {
    id: 'roundbox', name: 'Round Box', cat: 'shapes', kw: 'rounded rect soft', w: 120, h: 80,
    draw: (w, h) => R(0, 0, w, h, { f: PAPER, rx: Math.min(10, h / 4) }),
  },
  {
    id: 'circle', name: 'Circle / Oval', cat: 'shapes', kw: 'circle oval round', w: 80, h: 80,
    draw: (w, h) => E(w / 2, h / 2, w / 2, h / 2, { f: PAPER }),
  },
  {
    id: 'arrow', name: 'Arrow', cat: 'shapes', kw: 'arrow direction flow', w: 100, h: 40,
    draw: (w, h) => {
      const y = h / 2, hs = Math.min(h * 0.7, 18);
      return L(4, y, w - hs, y, { sw: 2.4 }) +
        P(`M${f(w - hs)},${f(y - hs / 2)} L${f(w - 4)},${f(y)} L${f(w - hs)},${f(y + hs / 2)} Z`, { f: INK, s: INK, sw: 1 });
    },
  },
  {
    id: 'area', name: 'Zone Area (m²)', cat: 'shapes', kw: 'zone area region highlight dashed square meters', w: 160, h: 120,
    draw: (w, h, label) => {
      const a = (w / PPM) * (h / PPM);
      const t = label || areaToUnitStr(a);
      const size = Math.min(15, Math.max(10, Math.min(w, h) * 0.12));
      return R(0, 0, w, h, { f: '#eef2ff', s: '#6366f1', sw: 1.6, dash: '7 5', rx: 6 }) +
        T(w / 2, h / 2 + size * 0.35, t, { size, anchor: 'middle', f: '#4338ca', weight: 700 });
    },
  },

  /* ---------------- Walls & doors (plan) ---------------- */
  {
    id: 'wall', name: 'Wall', cat: 'structure', kw: 'wall partition', w: 80, h: 8,
    draw: (w, h) => R(0, 0, w, h, { f: '#334155', s: '#334155', sw: 1 }),
  },
  {
    id: 'door', name: 'Door', cat: 'structure', kw: 'door darwaza entrance', w: 40, h: 40,
    draw: (w, h) => {
      const m = 2, leaf = Math.min(w, h) - 2 * m;
      return L(m, h - m, m, h - m - leaf, { sw: 2.2 }) +
        P(`M${f(m + leaf)},${f(h - m)} A${f(leaf)},${f(leaf)} 0 0 0 ${f(m)},${f(h - m - leaf)}`, { s: MID, sw: 1.4, dash: '4 3' });
    },
  },
  {
    id: 'ddoor', name: 'Double Door', cat: 'structure', kw: 'double door entrance', w: 80, h: 40,
    draw: (w, h) => {
      const m = 2, leaf = Math.min(w / 2, h) - 2 * m, cx = w / 2;
      return L(cx - 2, h - m, cx - 2, h - m - leaf, { sw: 2.2 }) +
        L(cx + 2, h - m, cx + 2, h - m - leaf, { sw: 2.2 }) +
        P(`M${f(cx - 2 - leaf)},${f(h - m)} A${f(leaf)},${f(leaf)} 0 0 1 ${f(cx - 2)},${f(h - m - leaf)}`, { s: MID, sw: 1.4, dash: '4 3' }) +
        P(`M${f(cx + 2 + leaf)},${f(h - m)} A${f(leaf)},${f(leaf)} 0 0 0 ${f(cx + 2)},${f(h - m - leaf)}`, { s: MID, sw: 1.4, dash: '4 3' });
    },
  },
  {
    id: 'window', name: 'Window', cat: 'structure', kw: 'window glass khidki', w: 80, h: 10,
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      return R(0, 0, w, h, { f: T ? o.fill : PAPER, s: T ? o.stroke : '#334155' }) +
        L(0, h / 2, w, h / 2, { s: T ? o.stroke : MID, sw: 1.2 });
    },
  },
  {
    id: 'opening', name: 'Wall Opening', cat: 'structure', kw: 'opening gap passage', w: 60, h: 8,
    draw: (w, h) => L(0, 1, 0, h - 1, { sw: 2 }) + L(w, 1, w, h - 1, { sw: 2 }),
  },
  {
    id: 'pillar', name: 'Pillar', cat: 'structure', kw: 'pillar column support', w: 24, h: 24,
    draw: (w, h) => R(0, 0, w, h, { f: '#e2e8f0' }) + L(0, 0, w, h, { s: MID, sw: 1.2 }) + L(w, 0, 0, h, { s: MID, sw: 1.2 }),
  },
  {
    id: 'stairs', name: 'Stairs', cat: 'structure', kw: 'stairs steps seedhi', w: 100, h: 80,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      const n = 6;
      for (let i = 1; i < n; i++) s += L(0, (h / n) * i, w, (h / n) * i, { s: MID, sw: 1.2 });
      s += L(w / 2, h - 6, w / 2, 6, { s: '#6366f1', sw: 1.8 });
      s += P(`M${f(w / 2 - 5)},${f(12)} L${f(w / 2)},${f(4)} L${f(w / 2 + 5)},${f(12)} Z`, { f: '#6366f1', s: '#6366f1', sw: 1 });
      return s;
    },
  },
  {
    /* live area label — drag to fit the room, sq ft auto */
    id: 'room', name: 'Room / Area', cat: 'structure',
    kw: 'room area carpet sqft square feet size rectangle kitna', w: 144, h: 120,
    draw: (w, h, label) => {
      const area = Math.round(sqftOf(w, h) * 10) / 10;
      const name = label || 'Room';
      const small = Math.max(7, Math.min(15, Math.min(w, h) * 0.13));
      const big = Math.max(9, Math.min(24, Math.min(w, h) * 0.2));
      const ftv = (px) => Math.round((px / PPM) * 3.280839895 * 10) / 10;
      let s = R(0, 0, w, h, { f: '#eef2ff', s: '#6366f1', sw: 1.8, rx: Math.min(8, w * 0.06), dash: '9 7' });
      s += lbl(w / 2, h / 2 - big * 1.05, name, small, '#4338ca');
      s += lbl(w / 2, h / 2 - big * 0.15, area + ' sq ft', big, '#312e81');
      s += lbl(w / 2, h / 2 + big * 0.7, ftv(w) + "' × " + ftv(h) + "'", small * 0.9, '#64748b');
      return s;
    },
  },

  {
    id: 'lift', name: 'Lift / Elevator', cat: 'structure',
    kw: 'lift elevator chalwan cabin shaft', w: 70, h: 70,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#f1f5f9', s: INK, sw: 1.8, rx: 4 });
      s += L(w / 2, h * 0.2, w / 2, h * 0.84, { s: INK, sw: 1.4 });
      s += L(w * 0.1, h * 0.2, w * 0.9, h * 0.2, { s: MID, sw: 1.2 });
      s += P('M' + f(w * 0.2) + ',' + f(h * 0.62) + ' L' + f(w * 0.3) + ',' + f(h * 0.46) + ' L' + f(w * 0.4) + ',' + f(h * 0.62) + ' Z', { f: '#6366f1', s: '#6366f1' });
      s += P('M' + f(w * 0.6) + ',' + f(h * 0.46) + ' L' + f(w * 0.7) + ',' + f(h * 0.62) + ' L' + f(w * 0.8) + ',' + f(h * 0.46) + ' Z', { f: '#6366f1', s: '#6366f1' });
      s += lbl(w / 2, h * 0.86, label || 'LIFT', Math.max(6, w * 0.14), MID);
      return s;
    },
  },
  /* ---------------- Racks & shelves (plan) ---------------- */
  {
    id: 'gondola', name: 'Gondola Rack', cat: 'racks', kw: 'gondola rack shelf shelving रैक', w: 80, h: 32,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(0, h / 2, w, h / 2, { s: INK, sw: 2 });
      const n = Math.max(2, Math.round(w / 20));
      for (let i = 1; i < n; i++) {
        const x = (w / n) * i;
        s += L(x, 0, x, h / 2, { s: MID, sw: 1.2 }) + L(x, h / 2, x, h, { s: MID, sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'wallshelf', name: 'Wall Shelf', cat: 'racks', kw: 'wall shelf rack backwall शेल्फ', w: 80, h: 20,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER }) + L(0, 2.5, w, 2.5, { s: INK, sw: 3 });
      const n = Math.max(2, Math.round(w / 22));
      for (let i = 1; i < n; i++) { const x = (w / n) * i; s += L(x, 2.5, x, h, { s: MID, sw: 1.2 }); }
      return s;
    },
  },
  {
    id: 'shelfunit', name: 'Shelf Unit', cat: 'racks', kw: 'shelf unit small rack', w: 40, h: 16,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER }) + L(0, 2, w, 2, { s: INK, sw: 2.4 });
      const n = 4;
      for (let i = 1; i < n; i++) { const x = (w / n) * i; s += L(x, 2, x, h, { s: MID, sw: 1.1 }); }
      return s;
    },
  },
  {
    id: 'clothingrack', name: 'Clothing Rack', cat: 'racks', kw: 'clothing rail hanger kapda clothes', w: 60, h: 24,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += R(0, 0, 5, h, { f: '#e2e8f0' }) + R(w - 5, 0, 5, h, { f: '#e2e8f0' });
      s += L(5, h / 2, w - 5, h / 2, { s: INK, sw: 2.2 });
      const n = Math.max(3, Math.round((w - 10) / 10));
      for (let i = 1; i <= n; i++) {
        const x = 5 + ((w - 10) / (n + 1)) * i;
        s += L(x - 3, h / 2 - 5, x + 3, h / 2 + 5, { s: MID, sw: 1.1 });
      }
      return s;
    },
  },
  {
    id: 'shoewall', name: 'Slant Display', cat: 'racks', kw: 'slant shoe display wall', w: 80, h: 18,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER }) + L(0, 2, w, 2, { s: INK, sw: 3 });
      const n = Math.max(3, Math.round(w / 16));
      for (let i = 0; i < n; i++) {
        const x = (w / n) * i + 3;
        s += L(x, h - 2, x + 8, 3, { s: MID, sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'gridwall', name: 'Grid Wall', cat: 'racks', kw: 'grid mesh wall hooks', w: 40, h: 12,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      for (let i = 1; i < 6; i++) s += L((w / 6) * i, 0, (w / 6) * i, h, { s: SOFT, sw: 1 });
      s += L(0, h / 2, w, h / 2, { s: SOFT, sw: 1 });
      return s;
    },
  },

  {
    id: 'shoerack', name: 'Shoe Rack', cat: 'racks',
    kw: 'shoe rack juta paatra slippers storage', w: 80, h: 40,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER, s: INK, sw: 1.6 });
      for (let i = 1; i < 3; i++) s += L(0, (h / 3) * i, w, (h / 3) * i, { s: MID, sw: 1.2 });
      const pair = (cx, cy) => {
        let p = '';
        p += R(cx - 7, cy - 4, 6, 7, { f: '#e2e8f0', s: INK, sw: 1, rx: 2 });
        p += R(cx + 1, cy - 4, 6, 7, { f: '#e2e8f0', s: INK, sw: 1, rx: 2 });
        return p;
      };
      s += pair(w * 0.2, h * 0.17) + pair(w * 0.55, h * 0.17);
      s += pair(w * 0.35, h * 0.5) + pair(w * 0.72, h * 0.5);
      s += pair(w * 0.18, h * 0.83) + pair(w * 0.6, h * 0.83);
      return s;
    },
  },
  /* ---------------- Counters ---------------- */
  {
    id: 'counter', name: 'Counter', cat: 'counters', kw: 'counter table desk काउंटर', w: 72, h: 24,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += R(0, 0, w, h * 0.35, { f: '#f1f5f9' });
      s += R(w - 16, h * 0.4, 12, 9, { f: '#e2e8f0', s: MID, sw: 1.2, rx: 1.5 });
      return s;
    },
  },
  {
    id: 'lcounter', name: 'L Counter', cat: 'counters', kw: 'l-shape counter corner', w: 64, h: 64,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.32;
      return P(`M0,0 H${f(w)} V${f(t)} H${f(t)} V${f(h)} H0 Z`, { f: PAPER }) +
        P(`M${f(t * 0.45)},${f(t * 0.45)} H${f(w - t * 0.5)} V${f(t * 0.9)} H${f(t * 0.9)} V${f(h - t * 0.45)} H${f(t * 0.45)} Z`, { s: MID, sw: 1.2 });
    },
  },
  {
    id: 'checkout', name: 'Checkout + Backwall', cat: 'counters', kw: 'checkout billing cash counter backwall', w: 80, h: 36,
    draw: (w, h) => {
      let s = R(0, 0, w, 7, { f: '#e2e8f0' }); // backwall
      const cy = 11, ch = h - 13;
      s += R(0, cy, w, ch, { f: PAPER });
      s += R(0, cy, w, ch * 0.35, { f: '#f1f5f9' });
      s += R(w - 18, cy + ch * 0.4, 13, 9, { f: '#e2e8f0', s: MID, sw: 1.2, rx: 1.5 });
      s += R(6, cy + ch * 0.4, 12, 8, { f: '#eef2ff', s: '#6366f1', sw: 1.1, rx: 1.5 });
      return s;
    },
  },
  {
    id: 'roundcounter', name: 'Round Counter', cat: 'counters', kw: 'round counter circular circle', w: 48, h: 48,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2;
      return Ci(cx, cy, Math.min(w, h) / 2, { f: PAPER }) +
        Ci(cx, cy, Math.min(w, h) / 2 - 7, { f: '#f1f5f9', s: MID, sw: 1.2 }) +
        R(cx + 4, cy - 6, 10, 8, { f: '#e2e8f0', s: MID, sw: 1.1, rx: 1.5 });
    },
  },

  {
    id: 'qsrcounter', name: 'QSR Counter + Sink', cat: 'counters',
    kw: 'counter sink service juice food court washing', w: 120, h: 50,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 1.6, rx: 3 });
      s += L(0, h * 0.3, w, h * 0.3, { s: MID, sw: 1.2 });
      const circ = (cx, cy, r) => P('M' + f(cx - r) + ',' + f(cy) + ' a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(2 * r) + ',0 a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(-2 * r) + ',0 Z', { f: '#e2e8f0', s: INK, sw: 1.2 });
      s += circ(w * 0.25, h * 0.65, h * 0.22);
      s += circ(w * 0.55, h * 0.65, h * 0.22);
      s += R(w * 0.78, h * 0.45, w * 0.16, h * 0.4, { f: '#fef3c7', s: INK, sw: 1.2, rx: 2 });
      s += lbl(w * 0.86, h * 0.18, 'POS', Math.max(6, h * 0.2), MID);
      return s;
    },
  },
  /* ---------------- Islands & displays ---------------- */
  {
    id: 'island', name: 'Island Display', cat: 'islands', kw: 'island display table central', w: 80, h: 48,
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: PAPER, rx: 5 });
      const cols = 3, rows = 2, pad = 7;
      const gw = (w - pad * 2) / cols, gh = (h - pad * 2) / rows;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++)
          s += R(pad + i * gw + 2, pad + j * gh + 2, gw - 4, gh - 4, { f: '#f1f5f9', s: SOFT, sw: 1.1, rx: 2 });
      return s;
    },
  },
  {
    id: 'islandround', name: 'Round Island', cat: 'islands', kw: 'round island circular display', w: 56, h: 56,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
      let s = Ci(cx, cy, r, { f: PAPER }) + Ci(cx, cy, r * 0.4, { f: '#f1f5f9', s: MID, sw: 1.2 });
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i + Math.PI / 4;
        s += L(cx + Math.cos(a) * r * 0.4, cy + Math.sin(a) * r * 0.4, cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, { s: SOFT, sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'displaytable', name: 'Display Table', cat: 'islands', kw: 'display table show table', w: 48, h: 32,
    draw: (w, h) => R(0, 0, w, h, { f: PAPER, rx: 4 }) + R(4, 4, w - 8, h - 8, { f: '#f1f5f9', s: SOFT, sw: 1.1, rx: 3 }),
  },
  {
    id: 'promocrate', name: 'Promo Crate', cat: 'islands', kw: 'promo crate sale box offer', w: 40, h: 40,
    draw: (w, h) => R(0, 0, w, h, { f: '#fff7ed', s: '#f59e0b', sw: 1.8 }) +
      L(0, 0, w, h, { s: '#f59e0b', sw: 1.2 }) + L(w, 0, 0, h, { s: '#f59e0b', sw: 1.2 }),
  },
  {
    id: 'mannequin', name: 'Mannequin', cat: 'islands', kw: 'mannequin dummy stand', w: 24, h: 24,
    draw: (w, h) => Ci(w / 2, h / 2, Math.min(w, h) / 2 - 1, { f: PAPER }) +
      Ci(w / 2, h / 2, Math.min(w, h) / 4, { f: '#e2e8f0', s: MID, sw: 1.2 }),
  },

  {
    id: 'cornerdisplay', name: 'Corner Display', cat: 'islands',
    kw: 'corner display wedge shelved end cap nukkad', w: 100, h: 100,
    draw: (w, h) => {
      let s = '';
      s += R(0, 0, w * 0.34, h, { f: '#f1f5f9', s: INK, sw: 1.6, rx: 3 });
      s += R(0, h * 0.66, w, h * 0.34, { f: '#f1f5f9', s: INK, sw: 1.6, rx: 3 });
      for (let i = 1; i < 3; i++) s += L(0, (h / 3) * i, w * 0.34, (h / 3) * i, { s: MID, sw: 1 });
      for (let i = 1; i < 3; i++) s += L((w / 3) * i, h * 0.66, (w / 3) * i, h, { s: MID, sw: 1 });
      s += R(w * 0.06, h * 0.08, w * 0.2, h * 0.16, { f: '#c7d2fe', s: '#6366f1', sw: 1, rx: 2 });
      s += R(w * 0.42, h * 0.74, w * 0.2, h * 0.16, { f: '#fde68a', s: '#d97706', sw: 1, rx: 2 });
      return s;
    },
  },
  /* ---------------- Facade & front (elevation) ---------------- */
  {
    id: 'storefront', name: 'Storefront', cat: 'facade', kw: 'shop front storefront glass elevation', w: 160, h: 120, view: 'elev',
    draw: (w, h, label) => {
      const fascia = Math.max(18, h * 0.18);
      let s = R(0, 0, w, h, { f: PAPER, sw: 2 });
      s += R(0, 0, w, fascia, { f: '#1e293b', s: '#1e293b', sw: 2 });
      s += lbl(w / 2, fascia / 2, label || 'SHOP NAME', Math.max(9, fascia * 0.5), '#ffffff');
      const gy = fascia + 4, gh = h - gy - 6, doorW = Math.max(24, w * 0.22), dx = (w - doorW) / 2;
      s += R(4, gy, dx - 8, gh, { f: '#dbeafe', s: MID, sw: 1.5 });
      s += R(dx + doorW + 4, gy, w - dx - doorW - 8, gh, { f: '#dbeafe', s: MID, sw: 1.5 });
      s += R(dx, gy, doorW, gh, { f: '#eff6ff', s: INK, sw: 1.8 });
      s += L(dx + doorW / 2, gy, dx + doorW / 2, gy + gh, { s: MID, sw: 1.3 });
      // glass shine
      s += L(8, gy + gh - 6, Math.max(12, dx - 16), gy + 6, { s: '#93c5fd', sw: 1.4 });
      s += L(dx + doorW + 10, gy + gh - 6, Math.min(w - 8, dx + doorW + 26), gy + 6, { s: '#93c5fd', sw: 1.4 });
      s += R(0, h - 5, w, 5, { f: '#e2e8f0', s: MID, sw: 1.2 });
      return s;
    },
  },
  {
    id: 'glazing', name: 'Glass Panel', cat: 'facade', kw: 'glazing glass window panel', w: 80, h: 100, view: 'elev',
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      const shine = T ? o.stroke : '#93c5fd';
      return R(0, 0, w, h, { f: T ? o.fill : '#dbeafe', s: T ? o.stroke : MID, sw: 1.8 }) +
        L(w * 0.15, h - 8, w * 0.55, 8, { s: shine, sw: 1.6 }) +
        L(w * 0.45, h - 8, w * 0.85, 8, { s: shine, sw: 1.6 });
    },
  },
  {
    id: 'entrance', name: 'Entrance', cat: 'facade', kw: 'entrance door opening gate', w: 48, h: 96, view: 'elev',
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      return R(0, 0, w, h, { f: T ? o.fill : '#f8fafc', s: T ? o.stroke : INK, sw: 2.4 }) +
        R(4, 4, w - 8, h - 4, { f: PAPER, s: MID, sw: 1.3 }) +
        L(w / 2, 4, w / 2, h, { s: SOFT, sw: 1.2 }) +
        P(`M${f(w / 2 - 7)},${f(h * 0.55)} L${f(w / 2)},${f(h * 0.45)} L${f(w / 2 + 7)},${f(h * 0.55)}`, { s: T ? o.stroke : '#6366f1', sw: 2, join: 'round', cap: 'round' });
    },
  },
  {
    id: 'shutter', name: 'Shutter', cat: 'facade', kw: 'shutter rolling gate security', w: 120, h: 100, view: 'elev',
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      let s = R(0, 0, w, h, { f: T ? o.fill : '#f1f5f9', s: T ? o.stroke : INK, sw: 2 });
      for (let y = 6; y < h; y += 7) s += L(0, y, w, y, { s: T ? o.stroke : SOFT, sw: 1.2 });
      return s + R(0, h - 6, w, 6, { f: T ? o.stroke : '#cbd5e1', s: T ? o.stroke : INK, sw: 1.5 });
    },
  },
  {
    id: 'fascia', name: 'Fascia Board', cat: 'facade', kw: 'fascia board front signage band', w: 160, h: 26, view: 'elev',
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      return R(0, 0, w, h, { f: T ? o.fill : '#1e293b', s: T ? o.stroke : '#0f172a', sw: 2 }) +
      R(3, 3, w - 6, h - 6, { f: 'none', s: T ? o.stroke : '#475569', sw: 1 }) +
      lbl(w / 2, h / 2, label || 'SHOP NAME', Math.max(10, h * 0.52), '#ffffff');
    },
  },
  {
    id: 'cladding', name: 'Cladding Panel', cat: 'facade', kw: 'cladding panel wall texture facade', w: 80, h: 60, view: 'elev',
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5efe6', s: INK, sw: 1.8 });
      const n = Math.max(3, Math.round(w / 14));
      for (let i = 1; i < n; i++) s += L((w / n) * i, 0, (w / n) * i, h, { s: '#d6c9b4', sw: 1.3 });
      s += R(0, 0, w, h, { f: 'none', s: INK, sw: 1.8 });
      return s;
    },
  },
  {
    id: 'canopy', name: 'Canopy / Awning', cat: 'facade', kw: 'canopy awning chhajja shade', w: 120, h: 32, view: 'elev',
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      let s = P(`M2,2 H${f(w - 2)} V${f(h - 10)} L${f(w - 10)},${f(h - 2)} H${f(10)} L${f(2)},${f(h - 10)} Z`, { f: T ? o.fill : '#eef2ff', s: T ? o.stroke : '#6366f1', sw: 1.8, join: 'round' });
      const n = Math.max(3, Math.round(w / 24));
      for (let i = 1; i < n; i++) s += L((w / n) * i, 3, (w / n) * i, h - 8, { s: T ? o.stroke : '#a5b4fc', sw: 1.2 });
      return s;
    },
  },

  /* ---------------- Signage ---------------- */
  {
    id: 'signboard', name: 'Sign Board', cat: 'signage', kw: 'sign board name board signage board', w: 80, h: 22, view: 'elev',
    draw: (w, h, label) => R(0, 0, w, h, { f: PAPER, s: INK, sw: 2.2, rx: 3 }) +
      R(3, 3, w - 6, h - 6, { f: 'none', s: SOFT, sw: 1 }) +
      lbl(w / 2, h / 2, label || 'YOUR NAME', Math.max(8, h * 0.44), '#0f172a'),
  },
  {
    id: 'lightbox', name: 'Light Box', cat: 'signage', kw: 'lightbox glow sign illuminated', w: 48, h: 16, view: 'elev',
    draw: (w, h, label) => R(0, 0, w, h, { f: '#fef9c3', s: '#ca8a04', sw: 2, rx: 3 }) +
      lbl(w / 2, h / 2, label || 'SIGN', Math.max(7, h * 0.5), '#854d0e') +
      L(2, -4, 6, 0, { s: '#ca8a04', sw: 1.4 }) + L(w - 6, 0, w - 2, -4, { s: '#ca8a04', sw: 1.4 }),
  },
  {
    id: 'banner', name: 'Hanging Banner', cat: 'signage', kw: 'banner hanging vertical poster', w: 26, h: 64, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M2,2 H${f(w - 2)} V${f(h - 8)} L${f(w / 2)},${f(h - 2)} L2,${f(h - 8)} Z`, { f: '#eef2ff', s: '#6366f1', sw: 1.8, join: 'round' });
      s += L(w / 2, 0, w / 2, -5, { s: MID, sw: 1.6 });
      s += lbl(w / 2, h * 0.4, label || 'SALE', Math.max(8, w * 0.4), '#4338ca');
      s += L(6, h * 0.62, w - 6, h * 0.62, { s: '#a5b4fc', sw: 1.3 });
      return s;
    },
  },
  {
    id: 'standee', name: 'Standee', cat: 'signage', kw: 'standee stand poster rollup', w: 32, h: 80, view: 'elev',
    draw: (w, h, label) => {
      let s = E(w / 2, h - 4, w / 2, 4, { f: '#e2e8f0', s: INK, sw: 1.6 });
      s += R(3, 6, w - 6, h - 16, { f: PAPER, s: INK, sw: 1.8, rx: 2 });
      s += lbl(w / 2, h * 0.3, label || 'INFO', Math.max(7, w * 0.3), '#0f172a');
      s += L(7, h * 0.48, w - 7, h * 0.48, { s: SOFT, sw: 1.2 });
      s += L(7, h * 0.58, w - 7, h * 0.58, { s: SOFT, sw: 1.2 });
      s += L(w / 2, h - 10, w / 2, h - 4, { s: INK, sw: 2 });
      return s;
    },
  },
  {
    id: 'decal', name: 'Window Sticker', cat: 'signage', kw: 'sticker decal window vinyl logo', w: 18, h: 18, view: 'elev',
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 1;
      let d = '';
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr) + ' ';
      }
      return Ci(cx, cy, r, { f: '#fdf2f8', s: '#db2777', sw: 1.6 }) + P(d + 'Z', { f: '#f472b6', s: '#db2777', sw: 1, join: 'round' });
    },
  },
  {
    id: 'poster', name: 'Poster Frame', cat: 'signage', kw: 'poster frame picture art wall', w: 26, h: 36, view: 'elev',
    draw: (w, h) => R(0, 0, w, h, { f: PAPER, s: INK, sw: 2 }) +
      R(3, 3, w - 6, h - 6, { f: '#f8fafc', s: SOFT, sw: 1 }) +
      P(`M6,${f(h - 8)} L${f(w * 0.38)},${f(h * 0.38)} L${f(w * 0.6)},${f(h * 0.62)} L${f(w * 0.78)},${f(h * 0.48)} L${f(w - 6)},${f(h - 8)} Z`, { f: '#dbeafe', s: '#60a5fa', sw: 1.1, join: 'round' }) +
      Ci(w * 0.72, h * 0.28, 3, { f: '#fde68a', s: '#f59e0b', sw: 1 }),
  },

  {
    id: 'shopnumber', name: 'Property Number Plaque', cat: 'signage',
    kw: 'property number plaque house shop address board number', w: 54, h: 40,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172a', s: '#0f172a', sw: 1.4, rx: 6 });
      s += R(3, 3, w - 6, h - 6, { f: 'none', s: '#fbbf24', sw: 1.2, rx: 4 });
      s += P('M' + f(w / 2) + ',' + f(h * 0.16) + ' L' + f(w * 0.78) + ',' + f(h * 0.38) + ' L' + f(w * 0.22) + ',' + f(h * 0.38) + ' Z', { f: 'none', s: '#fbbf24', sw: 1.4 });
      s += lbl(w / 2, h * 0.46, label || '#12', Math.max(8, h * 0.3), '#fbbf24');
      return s;
    },
  },
  {
    id: 'projectboard', name: 'Site Notice Board', cat: 'signage',
    kw: 'site notice board project safety hoarding under construction', w: 90, h: 70,
    draw: (w, h, label) => {
      let s = '';
      s += L(w * 0.2, h * 0.5, w * 0.2, h, { s: INK, sw: 2.4 });
      s += L(w * 0.8, h * 0.5, w * 0.8, h, { s: INK, sw: 2.4 });
      s += R(0, 0, w, h * 0.54, { f: '#fef9c3', s: INK, sw: 1.8, rx: 3 });
      s += L(w * 0.08, h * 0.16, w * 0.92, h * 0.16, { s: '#b45309', sw: 2.2 });
      s += L(w * 0.08, h * 0.3, w * 0.7, h * 0.3, { s: MID, sw: 1.4 });
      s += L(w * 0.08, h * 0.42, w * 0.55, h * 0.42, { s: MID, sw: 1.4 });
      if (label) s += lbl(w / 2, h * 0.58, label, Math.max(6, w * 0.1), INK, w * 0.95);
      return s;
    },
  },
  /* ---------------- Decor & fixtures ---------------- */
  {
    id: 'plant', name: 'Plant', cat: 'decor', kw: 'plant paudha tree green pot', w: 22, h: 22,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
      let s = Ci(cx, cy, r, { f: '#dcfce7', s: '#16a34a', sw: 1.6 });
      s += Ci(cx - r * 0.3, cy - r * 0.2, r * 0.38, { f: '#86efac', s: '#16a34a', sw: 1.1 });
      s += Ci(cx + r * 0.3, cy + r * 0.15, r * 0.38, { f: '#86efac', s: '#16a34a', sw: 1.1 });
      s += Ci(cx + r * 0.05, cy - r * 0.4, r * 0.3, { f: '#bbf7d0', s: '#16a34a', sw: 1.1 });
      return s;
    },
  },
  {
    id: 'wallart', name: 'Wall Art / Artpiece', cat: 'decor', kw: 'art artpiece wall art decor painting', w: 36, h: 26, view: 'elev',
    draw: (w, h) => R(0, 0, w, h, { f: PAPER, s: '#8b5cf6', sw: 2.2, rx: 1.5 }) +
      R(3, 3, w - 6, h - 6, { f: '#faf5ff', s: SOFT, sw: 1 }) +
      P(`M6,${f(h - 7)} L${f(w * 0.36)},${f(h * 0.42)} L${f(w * 0.56)},${f(h * 0.64)} L${f(w * 0.74)},${f(h * 0.5)} L${f(w - 6)},${f(h - 7)} Z`, { f: '#ede9fe', s: '#8b5cf6', sw: 1.1, join: 'round' }) +
      Ci(w * 0.74, h * 0.28, 3, { f: '#fde68a', s: '#f59e0b', sw: 1 }),
  },
  {
    id: 'rug', name: 'Rug / Carpet', cat: 'decor', kw: 'rug carpet carpet mat', w: 80, h: 56,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#fdf4ff', s: '#a855f7', sw: 1.8, rx: 5, dash: '' });
      s += R(5, 5, w - 10, h - 10, { f: 'none', s: '#d8b4fe', sw: 1.3, rx: 3 });
      s += R(w * 0.3, h * 0.3, w * 0.4, h * 0.4, { f: 'none', s: '#d8b4fe', sw: 1.3, rx: 3 });
      for (let x = 6; x < w; x += 8) { s += L(x, 0, x, -3, { s: '#a855f7', sw: 1.1 }); s += L(x, h, x, h + 3, { s: '#a855f7', sw: 1.1 }); }
      return s;
    },
  },
  {
    id: 'tv', name: 'TV / Screen', cat: 'decor', kw: 'tv screen monitor display digital', w: 52, h: 30, view: 'elev',
    draw: (w, h) => R(0, 0, w, h, { f: '#0f172b', s: '#0f172b', sw: 2, rx: 2 }) +
      R(3, 3, w - 6, h - 8, { f: '#1e293b', s: 'none' }) +
      P(`M6,${f(h - 5)} L${f(w * 0.4)},${f(8)} L${f(w * 0.62)},${f(h - 6)} Z`, { f: '#334155', s: 'none' }) +
      L(w / 2 - 6, h, w / 2 + 6, h, { s: INK, sw: 2.4 }),
  },
  {
    id: 'fittingroom', name: 'Fitting Room', cat: 'decor', kw: 'fitting room trial change clothes', w: 48, h: 40,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(4, 4, w - 4, 4, { s: INK, sw: 2.4 });
      s += P(`M6,6 Q${f(w * 0.3)},${f(h - 6)} ${f(w * 0.55)},6 Q${f(w * 0.78)},${f(h - 6)} ${f(w - 6)},6`, { s: '#8b5cf6', sw: 1.8, join: 'round' });
      s += Ci(6, 6, 2, { f: '#8b5cf6', s: '#8b5cf6', sw: 1 });
      s += Ci(w - 6, 6, 2, { f: '#8b5cf6', s: '#8b5cf6', sw: 1 });
      return s;
    },
  },
  {
    id: 'ceilinglight', name: 'Ceiling Light', cat: 'decor', kw: 'light lamp ceiling bulb', w: 18, h: 18,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 1;
      let s = Ci(cx, cy, r, { f: '#fef9c3', s: '#ca8a04', sw: 1.6 });
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        s += L(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3, cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95, { s: '#eab308', sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'flowarrow', name: 'Customer Flow', cat: 'decor', kw: 'flow arrow path customer route direction', w: 120, h: 70,
    draw: (w, h) => P(`M6,${f(h - 8)} C${f(w * 0.3)},${f(h - 8)} ${f(w * 0.25)},${f(10)} ${f(w * 0.55)},${f(12)} S${f(w - 26)},${f(h * 0.55)} ${f(w - 14)},${f(h * 0.42)}`, { s: '#f59e0b', sw: 2.6, cap: 'round' }) +
      P(`M${f(w - 22)},${f(h * 0.42 - 7)} L${f(w - 8)},${f(h * 0.42)} L${f(w - 22)},${f(h * 0.42 + 7)} Z`, { f: '#f59e0b', s: '#f59e0b', sw: 1, join: 'round' }),
  },
  {
    id: 'mirror', name: 'Mirror', cat: 'decor', kw: 'mirror looking glass', w: 32, h: 10, view: 'elev',
    draw: (w, h) => R(0, 0, w, h, { f: '#eff6ff', s: '#60a5fa', sw: 1.8, rx: 2 }) +
      L(5, h - 2, 14, 2, { s: '#93c5fd', sw: 1.4 }) + L(13, h - 2, 22, 2, { s: '#93c5fd', sw: 1.4 }),
  },

  {
    id: 'mandir', name: 'Mandir / Temple Unit', cat: 'decor',
    kw: 'mandir temple puja god idol home shrine', w: 60, h: 56,
    draw: (w, h) => {
      let s = '';
      s += R(w * 0.1, h * 0.42, w * 0.8, h * 0.56, { f: '#fef3c7', s: '#b45309', sw: 1.8, rx: 3 });
      s += R(w * 0.04, h * 0.9, w * 0.92, h * 0.1, { f: '#d97706', s: '#92400e', sw: 1.4, rx: 2 });
      s += P('M' + f(w * 0.14) + ',' + f(h * 0.44) + ' Q' + f(w * 0.5) + ',' + f(-h * 0.1) + ' ' + f(w * 0.86) + ',' + f(h * 0.44) + ' Z', { f: '#fde68a', s: '#b45309', sw: 1.8 });
      s += L(w * 0.5, h * 0.06, w * 0.5, -h * 0.1, { s: '#b45309', sw: 1.4 });
      s += P('M' + f(w * 0.5) + ',' + f(-h * 0.1) + ' L' + f(w * 0.68) + ',' + f(-h * 0.04) + ' L' + f(w * 0.5) + ',' + f(h * 0.02) + ' Z', { f: '#f59e0b', s: '#b45309' });
      s += R(w * 0.38, h * 0.58, w * 0.24, h * 0.24, { f: '#fff7ed', s: '#92400e', sw: 1.4, rx: 8 });
      return s;
    },
  },
  {
    id: 'cooler', name: 'Air Cooler', cat: 'decor',
    kw: 'air cooler desert water cooler pankha summer', w: 56, h: 46,
    draw: (w, h) => {
      let s = R(0, h * 0.08, w, h * 0.84, { f: '#e0f2fe', s: INK, sw: 1.7, rx: 4 });
      for (let i = 1; i <= 4; i++) s += L(w * 0.1, h * (0.08 + i * 0.15), w * 0.9, h * (0.08 + i * 0.15), { s: '#0284c7', sw: 1.3 });
      s += R(w * 0.06, h * 0.86, w * 0.2, h * 0.12, { f: '#334155', s: INK, sw: 1, rx: 3 });
      s += R(w * 0.74, h * 0.86, w * 0.2, h * 0.12, { f: '#334155', s: INK, sw: 1, rx: 3 });
      s += R(w * 0.38, h * 0.12, w * 0.24, h * 0.1, { f: '#bae6fd', s: '#0284c7', sw: 1, rx: 2 });
      return s;
    },
  },
  {
    id: 'dustbin', name: 'Dustbin', cat: 'decor',
    kw: 'dustbin trash kachra bin waste', w: 26, h: 30,
    draw: (w, h) => {
      let s = P('M' + f(w * 0.16) + ',' + f(h * 0.24) + ' L' + f(w * 0.84) + ',' + f(h * 0.24) + ' L' + f(w * 0.72) + ',' + f(h * 0.96) + ' L' + f(w * 0.28) + ',' + f(h * 0.96) + ' Z', { f: '#f1f5f9', s: INK, sw: 1.6 });
      s += R(w * 0.08, h * 0.08, w * 0.84, h * 0.14, { f: '#64748b', s: INK, sw: 1.4, rx: 3 });
      s += L(w * 0.36, h * 0.08, w * 0.36, h * 0.0, { s: INK, sw: 1.6 });
      s += L(w * 0.44, h * 0.4, w * 0.44, h * 0.84, { s: MID, sw: 1 });
      s += L(w * 0.56, h * 0.4, w * 0.56, h * 0.84, { s: MID, sw: 1 });
      return s;
    },
  },
  {
    id: 'waterpurifier', name: 'Water Purifier (RO)', cat: 'decor',
    kw: 'water purifier ro aquaguard drinking dispenser', w: 32, h: 46,
    draw: (w, h) => {
      let s = R(0, 0, w, h * 0.7, { f: '#f8fafc', s: INK, sw: 1.7, rx: 4 });
      s += R(w * 0.14, h * 0.1, w * 0.72, h * 0.26, { f: '#dbeafe', s: '#2563eb', sw: 1.3, rx: 3 });
      s += L(w * 0.3, h * 0.7, w * 0.3, h * 0.84, { s: INK, sw: 2 });
      s += L(w * 0.7, h * 0.7, w * 0.7, h * 0.84, { s: INK, sw: 2 });
      s += R(w * 0.2, h * 0.84, w * 0.2, h * 0.1, { f: '#2563eb', s: '#1d4ed8', sw: 1, rx: 2 });
      s += R(w * 0.6, h * 0.84, w * 0.2, h * 0.1, { f: '#dc2626', s: '#b91c1c', sw: 1, rx: 2 });
      s += lbl(w / 2, h * 0.5, 'RO', Math.max(6, w * 0.3), '#2563eb');
      return s;
    },
  },
  /* ---------------- Furniture ---------------- */
  {
    id: 'desk', name: 'Office Desk', cat: 'furniture', kw: 'office desk table workstation computer', w: 70, h: 36,
    draw: (w, h) => R(0, 0, w, h, { f: PAPER, rx: 3 }) +
      R(w * 0.28, 4, w * 0.44, h * 0.34, { f: '#e2e8f0', s: MID, sw: 1.2, rx: 2 }) +
      L(6, h - 7, w - 6, h - 7, { s: SOFT, sw: 1.2 }),
  },
  {
    id: 'officechair', name: 'Office Chair', cat: 'furniture', kw: 'office chair seat swivel work', w: 32, h: 32,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2 + 3, r = Math.min(w, h) * 0.32;
      return Ci(cx, cy, r, { f: PAPER, sw: 1.7 }) +
        P(`M${f(cx - r - 3)},${f(cy - 6)} A${f(r + 4)},${f(r + 4)} 0 0 1 ${f(cx + r + 3)},${f(cy - 6)}`, { s: INK, sw: 2.2, cap: 'round' });
    },
  },
  {
    id: 'sofa', name: 'Sofa', cat: 'furniture', kw: 'sofa couch seating living waiting', w: 84, h: 38,
    draw: (w, h) => {
      const b = h * 0.3;
      return R(0, 0, w, h, { f: PAPER, rx: 6 }) +
        L(4, b, w - 4, b, { s: MID, sw: 1.4 }) +
        L(w / 2, b + 2, w / 2, h - 4, { s: SOFT, sw: 1.2 }) +
        L(w * 0.16, b, w * 0.16, h - 4, { s: SOFT, sw: 1.2 }) +
        L(w * 0.84, b, w * 0.84, h - 4, { s: SOFT, sw: 1.2 });
    },
  },
  {
    id: 'diningtable', name: 'Dining Table + Chairs', cat: 'furniture', kw: 'dining table chairs restaurant food kitchen', w: 110, h: 80,
    draw: (w, h) => {
      const m = 18, tw = w - 2 * m, th = h - 2 * m;
      let s = R(m, m, tw, th, { f: PAPER, rx: 5, sw: 1.8 });
      const cw = tw * 0.28, ch = m - 6;
      [[m + tw * 0.08, 4], [m + tw * 0.62, 4], [m + tw * 0.08, h - ch - 4], [m + tw * 0.62, h - ch - 4]]
        .forEach(([x, y]) => { s += R(x, y, cw, ch, { f: '#e2e8f0', rx: 3, sw: 1.2 }); });
      s += R(4, m + th * 0.28, m - 8, th * 0.44, { f: '#e2e8f0', rx: 3, sw: 1.2 });
      s += R(w - m + 4, m + th * 0.28, m - 8, th * 0.44, { f: '#e2e8f0', rx: 3, sw: 1.2 });
      return s;
    },
  },
  {
    id: 'meetingtable', name: 'Meeting Table', cat: 'furniture', kw: 'meeting table conference boardroom office', w: 140, h: 84,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, rx = w * 0.3, ry = h * 0.22;
      let s = E(cx, cy, rx, ry, { f: PAPER, sw: 1.8 });
      for (let i = 0; i < 8; i++) {
        const t = ((i + 0.5) / 8) * Math.PI * 2;
        s += Ci(cx + Math.cos(t) * (rx + 11), cy + Math.sin(t) * (ry + 11), 6, { f: '#e2e8f0', s: MID, sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'washbasin', name: 'Wash Basin', cat: 'furniture', kw: 'wash basin sink salon bathroom washing', w: 44, h: 34,
    draw: (w, h) => R(2, 2, w - 4, h - 4, { f: PAPER, rx: 6, sw: 1.7 }) +
      E(w / 2, h / 2 + 2, w * 0.3, h * 0.26, { f: '#eff6ff', s: SOFT, sw: 1.2 }) +
      Ci(w / 2, 8, 2.5, { f: '#cbd5e1', s: MID, sw: 1.2 }),
  },

  {
    id: 'chair', name: 'Chair (plain)', cat: 'furniture',
    kw: 'chair kursi simple seat classroom dining', w: 40, h: 44,
    draw: (w, h) => {
      let s = R(w * 0.14, h * 0.34, w * 0.72, h * 0.5, { f: '#e2e8f0', s: INK, sw: 1.6, rx: 4 });
      s += R(w * 0.14, h * 0.04, w * 0.72, h * 0.3, { f: '#cbd5e1', s: INK, sw: 1.6, rx: 4 });
      s += L(w * 0.2, h * 0.84, w * 0.2, h, { s: INK, sw: 2 });
      s += L(w * 0.8, h * 0.84, w * 0.8, h, { s: INK, sw: 2 });
      return s;
    },
  },
  {
    id: 'studytbl', name: 'Study Table', cat: 'furniture',
    kw: 'study table desk homework books children', w: 100, h: 52,
    draw: (w, h) => {
      let s = R(0, 0, w, h * 0.5, { f: '#fde68a', s: INK, sw: 1.7, rx: 3 });
      s += R(w * 0.6, h * 0.5, w * 0.34, h * 0.42, { f: '#fbbf24', s: INK, sw: 1.5, rx: 2 });
      s += L(w * 0.62, h * 0.71, w * 0.92, h * 0.71, { s: '#92400e', sw: 1.2 });
      s += L(w * 0.06, h * 0.5, w * 0.06, h, { s: INK, sw: 2.4 });
      s += L(w * 0.5, h * 0.5, w * 0.5, h, { s: INK, sw: 2.4 });
      s += R(w * 0.1, h * 0.06, w * 0.26, h * 0.34, { f: '#dbeafe', s: '#2563eb', sw: 1.3, rx: 2 });
      s += L(w * 0.23, h * 0.06, w * 0.23, h * 0.4, { s: '#2563eb', sw: 1.1 });
      return s;
    },
  },
  /* ---------------- Advertising & branding ---------------- */
  {
    id: 'billboard', name: 'Hoarding / Billboard', cat: 'ads', kw: 'billboard hoarding advertising outdoor board', w: 160, h: 110, view: 'elev',
    draw: (w, h, label) => {
      const ph = h * 0.72;
      let s = R(0, 0, w, ph, { f: PAPER, sw: 2.2 });
      s += R(6, 6, w - 12, ph - 12, { f: '#eef2ff', s: SOFT, sw: 1 });
      s += lbl(w / 2, ph / 2, label || 'YOUR BRAND', Math.max(11, ph * 0.26), '#4338ca');
      s += L(w * 0.3, ph, w * 0.25, h - 4, { sw: 3, s: MID });
      s += L(w * 0.7, ph, w * 0.75, h - 4, { sw: 3, s: MID });
      s += L(w * 0.15, h - 4, w * 0.85, h - 4, { sw: 2, s: MID });
      return s;
    },
  },
  {
    id: 'glowsign', name: 'Glow Sign Board', cat: 'ads', kw: 'glow sign backlit board shop name illuminated', w: 130, h: 44, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172b', rx: 6, sw: 2.2 });
      const n = Math.max(6, Math.round(w / 14));
      for (let i = 0; i < n; i++) {
        const x = 6 + (w - 12) * (i / (n - 1));
        s += Ci(x, 6, 2.2, { f: '#fef3c7', s: '#f59e0b', sw: 1 });
        s += Ci(x, h - 6, 2.2, { f: '#fef3c7', s: '#f59e0b', sw: 1 });
      }
      s += lbl(w / 2, h / 2, label || 'SHOP NAME', Math.max(10, h * 0.34), '#fde68a');
      return s;
    },
  },
  {
    id: 'ledboard', name: 'LED Display Board', cat: 'ads', kw: 'led screen digital display video board advertising', w: 130, h: 78, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172b', rx: 4, sw: 2.2 });
      for (let x = 8; x < w - 4; x += 8) s += L(x, 5, x, h - 5, { s: '#1e293b', sw: 1 });
      for (let y = 8; y < h - 4; y += 8) s += L(5, y, w - 5, y, { s: '#1e293b', sw: 1 });
      s += R(6, 6, w - 12, h - 12, { f: 'none', s: '#334155', sw: 1 });
      s += lbl(w / 2, h / 2, label || 'AD GOES HERE', Math.max(10, h * 0.16), '#a5b4fc');
      return s;
    },
  },
  {
    id: 'flexframe', name: 'Flex Banner Frame', cat: 'ads', kw: 'flex banner frame poster advertising print', w: 120, h: 84, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER, sw: 2.4 });
      s += R(6, 6, w - 12, h - 12, { f: '#fdf4ff', s: SOFT, sw: 1.2 });
      [[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]].forEach(([x, y]) => {
        s += Ci(x, y, 2.5, { f: '#e2e8f0', s: MID, sw: 1 });
      });
      s += lbl(w / 2, h / 2, label || 'PROMO', Math.max(12, h * 0.2), '#a21caf');
      return s;
    },
  },
  {
    id: 'rollup', name: 'Roll-up Standee', cat: 'ads', kw: 'rollup roll up standee retractable banner marketing', w: 56, h: 120, view: 'elev',
    draw: (w, h, label) => {
      const base = h - 14;
      let s = R(w * 0.15, base, w * 0.7, 12, { f: '#e2e8f0', s: INK, sw: 1.8, rx: 3 });
      s += L(w / 2, base, w / 2, 14, { s: MID, sw: 2 });
      s += R(w * 0.1, 8, w * 0.8, base - 16, { f: PAPER, s: INK, sw: 2 });
      s += lbl(w / 2, (8 + base) / 2, label || 'YOUR OFFER', Math.max(9, w * 0.16), '#4338ca');
      return s;
    },
  },
  {
    id: 'acrylicletters', name: '3D Acrylic Letters', cat: 'ads', kw: 'acrylic letters 3d channel letters brand name elevation', w: 140, h: 40, view: 'elev',
    draw: (w, h, label) => {
      const txt = label || 'BRAND', size = h * 0.72;
      return T(w / 2 + 3, h * 0.5 + size * 0.36 + 3, txt, { size, anchor: 'middle', f: '#c7d2fe', weight: 800 }) +
        T(w / 2, h * 0.5 + size * 0.36, txt, { size, anchor: 'middle', f: '#4f46e5', weight: 800 });
    },
  },
  {
    id: 'wallmural', name: 'Wall Branding / Mural', cat: 'ads', kw: 'wall mural branding paint graphic wall art advertising', w: 140, h: 90, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#faf5ff', s: INK, sw: 2 });
      s += Ci(w * 0.16, h * 0.5, h * 0.24, { f: '#e9d5ff', s: '#a855f7', sw: 1.5 });
      s += P(`M${f(w * 0.78)},${f(h * 0.78)} L${f(w * 0.88)},${f(h * 0.3)} L${f(w * 0.97)},${f(h * 0.78)} Z`,
        { f: '#ddd6fe', s: '#8b5cf6', sw: 1.4, join: 'round' });
      s += R(w * 0.3, h * 0.32, w * 0.56, h * 0.36, { f: '#ffffff', s: '#a855f7', sw: 1.6, rx: 6 });
      s += lbl(w * 0.58, h * 0.5, label || 'BRAND STORY', Math.max(10, h * 0.15), '#6d28d9');
      return s;
    },
  },
  {
    id: 'tentcard', name: 'Tent Card', cat: 'ads', kw: 'tent card table card menu offer a-frame', w: 54, h: 44, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M${f(w / 2)},3 L${f(w - 4)},${f(h - 4)} L4,${f(h - 4)} Z`, { f: PAPER, s: INK, sw: 2, join: 'round' });
      s += P(`M${f(w / 2)},3 L${f(w / 2)},${f(h - 4)}`, { s: SOFT, sw: 1.2, dash: '4 3' });
      s += lbl(w * 0.62, h * 0.6, label || 'OFFER', Math.max(8, h * 0.2), '#b45309');
      return s;
    },
  },
  {
    id: 'shelftalker', name: 'Shelf Talker', cat: 'ads', kw: 'shelf talker price tag promo label retail', w: 36, h: 54, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M4,6 H${f(w - 4)} V${f(h - 14)} L${f(w / 2)},${f(h - 4)} L4,${f(h - 14)} Z`,
        { f: '#fef9c3', s: '#ca8a04', sw: 1.8, join: 'round' });
      s += lbl(w / 2, h * 0.38, label || 'NEW', Math.max(8, w * 0.3), '#92400e');
      s += L(8, h * 0.58, w - 8, h * 0.58, { s: '#ca8a04', sw: 1.2 });
      s += L(8, h * 0.7, w - 8, h * 0.7, { s: '#ca8a04', sw: 1.2 });
      return s;
    },
  },
  {
    id: 'backdrop', name: 'Step & Repeat Backdrop', cat: 'ads', kw: 'backdrop step repeat press wall logo grid event', w: 150, h: 90, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER, s: INK, sw: 2.2 });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
        const cx = (w / 5) * (i + 0.5), cy = (h / 3) * (j + 0.5);
        s += Ci(cx, cy, 5, { f: 'none', s: '#c7d2fe', sw: 1.3 });
        s += Ci(cx, cy, 2, { f: '#c7d2fe', s: 'none', sw: 0 });
      }
      s += R(w * 0.2, h * 0.34, w * 0.6, h * 0.32, { f: '#ffffff', s: '#4f46e5', sw: 1.6, rx: 4 });
      s += lbl(w / 2, h / 2, label || 'LOGO', Math.max(11, h * 0.16), '#4f46e5');
      return s;
    },
  },
  {
    id: 'flagbanner', name: 'Feather Flag', cat: 'ads', kw: 'feather flag banner pole outdoor advertising', w: 50, h: 130, view: 'elev',
    draw: (w, h, label) => {
      let s = L(w * 0.3, h - 6, w * 0.3, 8, { s: MID, sw: 2.6 });
      s += E(w * 0.3, h - 5, w * 0.28, 4, { f: '#e2e8f0', s: MID, sw: 1.4 });
      s += P(`M${f(w * 0.3)},10 Q${f(w - 2)},${f(h * 0.2)} ${f(w - 6)},${f(h * 0.42)} L${f(w * 0.3)},${f(h * 0.46)} Z`,
        { f: '#eef2ff', s: '#4f46e5', sw: 1.8, join: 'round' });
      s += lbl(w * 0.55, h * 0.28, label || 'SALE', Math.max(8, w * 0.24), '#4338ca');
      return s;
    },
  },
  {
    id: 'brandmark', name: 'Logo Placeholder', cat: 'ads', kw: 'logo brand mark placeholder identity', w: 64, h: 64, view: 'elev',
    draw: (w, h, label) => {
      let s = R(2, 2, w - 4, h - 4, { f: '#eef2ff', s: '#4f46e5', sw: 2.2, rx: 12 });
      const cx = w / 2, cy = h * 0.44, r = Math.min(w, h) * 0.2;
      let d = '';
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr) + ' ';
      }
      s += P(d + 'Z', { f: '#4f46e5', s: '#4f46e5', sw: 1, join: 'round' });
      s += lbl(w / 2, h * 0.84, label || 'LOGO', Math.max(8, h * 0.14), '#4338ca');
      return s;
    },
  },

  /* ---------------- Fabrication & planning ---------------- */
  {
    id: 'dimension', name: 'Dimension Line', cat: 'fab', kw: 'dimension measure size planning drawing annotation', w: 140, h: 26,
    draw: (w, h, label) => {
      const y = h - 8, t = label || pxToUnitStr(w) + ' ' + unitLabel();
      let s = L(4, 2, 4, h - 2, { s: MID, sw: 1.2 });
      s += L(w - 4, 2, w - 4, h - 2, { s: MID, sw: 1.2 });
      s += L(4, y, w - 4, y, { s: '#4f46e5', sw: 1.4 });
      s += P(`M4,${f(y)} L12,${f(y - 3.5)} L12,${f(y + 3.5)} Z`, { f: '#4f46e5', s: '#4f46e5', sw: 0.8 });
      s += P(`M${f(w - 4)},${f(y)} L${f(w - 12)},${f(y - 3.5)} L${f(w - 12)},${f(y + 3.5)} Z`, { f: '#4f46e5', s: '#4f46e5', sw: 0.8 });
      s += T(w / 2, y - 5, t, { size: 11, anchor: 'middle', f: '#4338ca', weight: 700 });
      return s;
    },
  },
  {
    id: 'cutline', name: 'Cut Line', cat: 'fab', kw: 'cut line marking trim fabrication drawing', w: 140, h: 16,
    draw: (w, h, label) => {
      const y = h / 2;
      let s = L(2, y, w - 2, y, { s: '#dc2626', sw: 1.6, dash: '12 4 3 4' });
      s += L(6, 3, 6, h - 3, { s: '#dc2626', sw: 1.4 });
      s += L(w - 6, 3, w - 6, h - 3, { s: '#dc2626', sw: 1.4 });
      if (label) s += T(w / 2, y - 4, label, { size: 10, anchor: 'middle', f: '#dc2626', weight: 700 });
      return s;
    },
  },
  {
    id: 'bendline', name: 'Bend Line', cat: 'fab', kw: 'bend line fold sheet metal fabrication acp', w: 140, h: 16,
    draw: (w, h, label) => {
      const y = h / 2;
      let s = L(2, y, w - 2, y, { s: '#7c3aed', sw: 1.6, dash: '10 4 2 4' });
      s += P(`M10,${f(y)} L18,${f(y - 3.5)} L18,${f(y + 3.5)} Z`, { f: '#7c3aed', s: '#7c3aed', sw: 0.6 });
      s += P(`M${f(w - 10)},${f(y)} L${f(w - 18)},${f(y - 3.5)} L${f(w - 18)},${f(y + 3.5)} Z`, { f: '#7c3aed', s: '#7c3aed', sw: 0.6 });
      if (label) s += T(w / 2, y - 5, label, { size: 10, anchor: 'middle', f: '#7c3aed', weight: 700 });
      return s;
    },
  },
  {
    id: 'drillhole', name: 'Drill / Fixing Point', cat: 'fab', kw: 'drill hole fixing screw anchor mark fabrication', w: 24, h: 24,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 2;
      return Ci(cx, cy, r, { f: 'none', s: '#0f172a', sw: 1.6 }) +
        L(cx - r, cy, cx + r, cy, { s: '#0f172a', sw: 1.2 }) +
        L(cx, cy - r, cx, cy + r, { s: '#0f172a', sw: 1.2 });
    },
  },
  {
    id: 'sectionmark', name: 'Section Marker', cat: 'fab', kw: 'section marker cut detail drawing annotation', w: 72, h: 36,
    draw: (w, h, label) => {
      const cy = h / 2, r = Math.min(h / 2 - 4, 13), cx = w / 2;
      let s = Ci(cx, cy, r, { f: PAPER, s: '#0f172a', sw: 1.8 });
      s += T(cx, cy + 4, label || 'A', { size: r * 1.1, anchor: 'middle', f: '#0f172a', weight: 800 });
      s += L(cx - r - 16, cy, cx - r - 2, cy, { s: '#0f172a', sw: 1.6 });
      s += P(`M${f(cx - r - 2)},${f(cy)} L${f(cx - r - 9)},${f(cy - 3.5)} L${f(cx - r - 9)},${f(cy + 3.5)} Z`, { f: '#0f172a', s: '#0f172a', sw: 0.6 });
      s += L(cx + r + 2, cy, cx + r + 16, cy, { s: '#0f172a', sw: 1.6 });
      s += P(`M${f(cx + r + 2)},${f(cy)} L${f(cx + r + 9)},${f(cy - 3.5)} L${f(cx + r + 9)},${f(cy + 3.5)} Z`, { f: '#0f172a', s: '#0f172a', sw: 0.6 });
      return s;
    },
  },
  {
    id: 'levelmark', name: 'Level Marker', cat: 'fab', kw: 'level marker elevation datum ±0.00 planning', w: 66, h: 26,
    draw: (w, h, label) => {
      const y = h - 6;
      let s = P(`M${f(w * 0.5)},${f(y - 8)} L${f(w * 0.5 - 6)},${f(y)} L${f(w * 0.5 + 6)},${f(y)} Z`, { f: '#0f172a', s: '#0f172a', sw: 1, join: 'round' });
      s += L(4, y, w - 4, y, { s: '#0f172a', sw: 1.4 });
      s += T(w / 2, y - 11, label || '±0.00', { size: 10, anchor: 'middle', f: '#0f172a', weight: 700 });
      return s;
    },
  },
  {
    id: 'angle', name: 'L-Angle Section', cat: 'fab', kw: 'angle l section steel aluminium profile fabrication', w: 64, h: 64,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.25;
      return P(`M4,4 H${f(4 + t)} V${f(h - 4 - t)} H${f(w - 4)} V${f(h - 4)} H4 Z`, { f: '#e2e8f0', s: INK, sw: 1.8, join: 'round' });
    },
  },
  {
    id: 'cchannel', name: 'C-Channel Section', cat: 'fab', kw: 'c channel section u profile steel fabrication', w: 64, h: 48,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.22;
      return P(`M4,4 H${f(w - 4)} V${f(4 + t)} H${f(w - 4 - t)} V${f(h - 4 - t)} H${f(w - 4)} V${f(h - 4)} H4 Z`,
        { f: '#e2e8f0', s: INK, sw: 1.8, join: 'round' });
    },
  },
  {
    id: 'boxsection', name: 'Box Section', cat: 'fab', kw: 'box section square tube hollow fabrication', w: 56, h: 56,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.18;
      return R(4, 4, w - 8, h - 8, { f: '#e2e8f0', s: INK, sw: 1.8 }) +
        R(4 + t, 4 + t, w - 8 - 2 * t, h - 8 - 2 * t, { f: PAPER, s: INK, sw: 1.4 });
    },
  },
  {
    id: 'perforated', name: 'Perforated Sheet', cat: 'fab', kw: 'perforated sheet mesh hole panel fabrication', w: 92, h: 64,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER, s: INK, sw: 1.8 });
      for (let x = 10; x < w - 5; x += 12) for (let y = 10; y < h - 5; y += 12)
        s += Ci(x, y, 3, { f: '#e2e8f0', s: MID, sw: 1 });
      return s;
    },
  },
  {
    id: 'ledroute', name: 'LED Strip Route', cat: 'fab', kw: 'led strip route lighting wiring path signage fabrication', w: 140, h: 24,
    draw: (w, h, label) => {
      const y = h / 2;
      let s = L(6, y, w - 12, y, { s: '#f59e0b', sw: 2.4, dash: '9 6' });
      s += P(`M${f(w - 12)},${f(y - 4.5)} L${f(w - 3)},${f(y)} L${f(w - 12)},${f(y + 4.5)} Z`, { f: '#f59e0b', s: '#f59e0b', sw: 0.8 });
      for (let x = 14; x < w - 20; x += 20) s += Ci(x, y, 2.6, { f: '#fef3c7', s: '#f59e0b', sw: 1.2 });
      if (label) s += T(w / 2, y - 6, label, { size: 10, anchor: 'middle', f: '#b45309', weight: 700 });
      return s;
    },
  },
  {
    id: 'cable', name: 'Cable Route', cat: 'fab', kw: 'cable wire conduit route electrical planning', w: 140, h: 20,
    draw: (w, h, label) => {
      const y = h / 2;
      let s = L(8, y, w - 8, y, { s: '#64748b', sw: 2, dash: '10 5' });
      s += R(1, y - 4, 8, 8, { f: '#e2e8f0', s: '#64748b', sw: 1.3, rx: 2 });
      s += R(w - 9, y - 4, 8, 8, { f: '#e2e8f0', s: '#64748b', sw: 1.3, rx: 2 });
      if (label) s += T(w / 2, y - 6, label, { size: 10, anchor: 'middle', f: '#475569', weight: 700 });
      return s;
    },
  },
  {
    id: 'ibeam', name: 'I-Beam Section', cat: 'fab', kw: 'i beam h section steel girder structural beam fabrication', w: 72, h: 64,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.14;            /* flange thickness */
      const tw = t * 1.1;                         /* web thickness */
      const cx = w / 2;
      const d = `M4,4 H${f(w - 4)} V${f(4 + t)} H${f(cx + tw / 2)} V${f(h - 4 - t)} H${f(w - 4)} V${f(h - 4)} H4 V${f(h - 4 - t)} H${f(cx - tw / 2)} V${f(4 + t)} H4 Z`;
      return P(d, { f: '#e2e8f0', s: INK, sw: 1.8, join: 'round' });
    },
  },
  {
    id: 'pipe', name: 'Pipe / Tube Section', cat: 'fab', kw: 'pipe tube round section circle rod hollow cylinder fabrication', w: 56, h: 56,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 4;
      return Ci(cx, cy, r, { f: '#e2e8f0', s: INK, sw: 1.8 }) +
        Ci(cx, cy, r * 0.6, { f: PAPER, s: INK, sw: 1.5 });
    },
  },
  {
    id: 'bracket', name: 'Mounting Bracket', cat: 'fab', kw: 'bracket l mount fixing plate holes hardware fabrication', w: 72, h: 64,
    draw: (w, h) => {
      const t = Math.min(w, h) * 0.22;
      let s = P(`M4,4 H${f(4 + t)} V${f(h - 4 - t)} H${f(w - 4)} V${f(h - 4)} H4 Z`, { f: '#e2e8f0', s: INK, sw: 1.8, join: 'round' });
      const r = Math.max(3, t * 0.32);
      s += Ci(4 + t / 2, h / 2, r, { f: PAPER, s: INK, sw: 1.3 });
      s += Ci((w + 4 + t) / 2, h - 4 - t / 2, r, { f: PAPER, s: INK, sw: 1.3 });
      return s;
    },
  },
  {
    id: 'weld', name: 'Weld Symbol', cat: 'fab', kw: 'weld fillet joint arc welding symbol fabrication drawing', w: 96, h: 44,
    draw: (w, h, label) => {
      const y = h * 0.62;
      const th = Math.min(14, h * 0.55), tw2 = Math.min(14, w * 0.2);
      let s = L(4, y, w - 24, y, { s: '#0f172a', sw: 1.6 });
      s += L(w - 24, y, w - 8, Math.max(4, h * 0.16), { s: '#0f172a', sw: 1.6 });
      const ay = Math.max(4, h * 0.16);
      s += P(`M${f(w - 5)},${f(ay - 2)} l-8,2.5 l3,5.5 Z`, { f: '#0f172a', s: '#0f172a', sw: 0.5 });
      const tx = w * 0.38;
      s += P(`M${f(tx)},${f(y)} L${f(tx + tw2)},${f(y)} L${f(tx + tw2)},${f(y - th)} Z`, { f: '#0f172a', s: '#0f172a', sw: 0.8 });
      if (label) s += T(tx + tw2 + 4, y - 2, label, { size: Math.min(11, h * 0.5), f: '#0f172a', weight: 700 });
      return s;
    },
  },
  {
    id: 'northarrow', name: 'North Arrow', cat: 'fab', kw: 'north arrow compass direction map drawing orientation', w: 48, h: 64,
    draw: (w, h) => {
      const k = Math.min(1, w / 48);
      const cx = w / 2;
      let s = P(`M${f(cx)},${f(6 * k)} L${f(cx - 12 * k)},${f(40 * k)} L${f(cx)},${f(32 * k)} L${f(cx + 12 * k)},${f(40 * k)} Z`, { f: '#0f172a', s: '#0f172a', sw: 1, join: 'round' });
      s += P(`M${f(cx)},${f(6 * k)} L${f(cx + 12 * k)},${f(40 * k)} L${f(cx)},${f(32 * k)} Z`, { f: '#94a3b8', s: '#0f172a', sw: 1, join: 'round' });
      s += T(cx, h - 4 * k, 'N', { size: 16 * k, anchor: 'middle', f: '#0f172a', weight: 800 });
      return s;
    },
  },
  {
    id: 'scalebar', name: 'Scale Bar', cat: 'fab', kw: 'scale bar graphic ruler drawing reference legend', w: 150, h: 40,
    draw: (w, h, label) => {
      const k = w / 150;
      const y = 13 * Math.min(1, k + 0.2), seg = (w - 20) / 4, hh = 9;
      let s = T(w / 2, 9, label || 'SCALE 1:50', { size: Math.max(6, 9 * k), anchor: 'middle', f: '#4338ca', weight: 700 });
      for (let i = 0; i < 4; i++) s += R(10 + i * seg, y, seg, hh, { f: i % 2 ? PAPER : '#0f172a', s: '#0f172a', sw: 1.2 });
      for (let i = 0; i <= 4; i++) s += T(10 + i * seg, y + hh + 10, String(i), { size: Math.max(6, 9 * k), anchor: 'middle', f: '#475569' });
      s += T(w - 8, y + hh + 10, unitLabel(), { size: Math.max(6, 9 * k), anchor: 'end', f: '#4338ca', weight: 700 });
      return s;
    },
  },
  {
    id: 'titleblock', name: 'Title Block', cat: 'fab', kw: 'title block drawing frame stamp project scale date sheet professional', w: 240, h: 76,
    draw: (w, h, label) => {
      const k = w / 240;
      const sw = Math.max(0.7, 1.6 * k);
      let s = R(0, 0, w, h, { f: PAPER, s: '#0f172a', sw: Math.max(1, 2 * k) });
      s += L(0, 22 * k, w, 22 * k, { s: '#0f172a', sw });
      s += L(0, 48 * k, w, 48 * k, { s: '#0f172a', sw });
      s += L(w * 0.55, 22 * k, w * 0.55, h, { s: '#0f172a', sw });
      s += L(w * 0.78, 48 * k, w * 0.78, h, { s: '#0f172a', sw });
      s += T(7 * k, 15 * k, label || 'PROJECT: __________________', { size: Math.max(5, 11 * k), f: '#0f172a', weight: 700 });
      s += T(7 * k, 38 * k, 'TITLE: __________________', { size: Math.max(4.5, 10 * k), f: '#334155' });
      s += T(w * 0.55 + 7 * k, 38 * k, 'DRAWN: ______', { size: Math.max(4.5, 10 * k), f: '#334155' });
      s += T(7 * k, 65 * k, 'SCALE 1:50', { size: Math.max(4.5, 9.5 * k), f: '#64748b' });
      s += T(w * 0.55 + 7 * k, 65 * k, 'DATE: __/__/__', { size: Math.max(4.5, 9.5 * k), f: '#64748b' });
      s += T(w * 0.78 + 7 * k, 65 * k, 'SHEET 01', { size: Math.max(4.5, 9.5 * k), f: '#4338ca', weight: 700 });
      return s;
    },
  },
  {
    id: 'revisioncloud', name: 'Revision Cloud', cat: 'fab', kw: 'revision cloud change mark delta drawing annotation update', w: 110, h: 64,
    draw: (w, h, label) => {
      const r = 7;
      const nx = Math.max(1, Math.ceil((w - 20) / 14)), ny = Math.max(1, Math.ceil((h - 20) / 14));
      const sx = (w - 20) / nx, sy = (h - 20) / ny;
      let d = `M10,10`;
      for (let i = 0; i < nx; i++) d += ` a${r},${r} 0 0 1 ${f(sx)},0`;
      for (let i = 0; i < ny; i++) d += ` a${r},${r} 0 0 1 0,${f(sy)}`;
      for (let i = 0; i < nx; i++) d += ` a${r},${r} 0 0 1 ${f(-sx)},0`;
      for (let i = 0; i < ny; i++) d += ` a${r},${r} 0 0 1 0,${f(-sy)}`;
      d += ' Z';
      let s = P(d, { f: '#fefce8', s: '#ca8a04', sw: 1.6, join: 'round' });
      s += T(w / 2, h / 2 + 4, label || 'A1', { size: Math.min(11, h * 0.24), anchor: 'middle', f: '#b45309', weight: 800 });
      return s;
    },
  },
  {
    id: 'socket', name: 'Power Socket', cat: 'fab', kw: 'socket outlet plug point electrical power 220v socket board', w: 44, h: 44,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2;
      let s = R(2, 2, w - 4, h - 4, { f: PAPER, s: '#334155', sw: 1.6, rx: 5 });
      s += Ci(cx, cy - 6.5, 3.1, { f: '#0f172a', s: '#0f172a', sw: 1 });
      s += Ci(cx - 6.5, cy + 5, 3.1, { f: '#0f172a', s: '#0f172a', sw: 1 });
      s += Ci(cx + 6.5, cy + 5, 3.1, { f: '#0f172a', s: '#0f172a', sw: 1 });
      return s;
    },
  },
  {
    id: 'switch', name: 'Switch Board', cat: 'fab', kw: 'switch board light fan switch electrical point panel', w: 64, h: 36,
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: PAPER, s: '#334155', sw: 1.6, rx: 4 });
      const n = 3, gap = (w - 12) / n;
      for (let i = 0; i < n; i++) {
        const x = 6 + i * gap;
        s += R(x + 2, 6, Math.max(4, gap - 8), h - 12, { f: '#e2e8f0', s: '#334155', sw: 1.3, rx: 2 });
        s += L(x + 2 + Math.max(4, gap - 8) / 2, h - 9, x + 2 + Math.max(4, gap - 8) / 2, 9, { s: '#0f172a', sw: 1.5, cap: 'round' });
      }
      return s;
    },
  },

  /* ============================================================
     PACKAGING & PRODUCTS  (Pacdora-style mockups, front view)
     ============================================================ */
  {
    id: 'carton', name: 'Folding Carton', cat: 'pack', kw: 'carton box folding packaging tuck product', w: 56, h: 72,
    draw: (w, h, label) => {
      const lid = h * 0.16;
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(0, lid, w, lid, { sw: 1.4 });
      s += L(w * 0.5, 0, w * 0.5, lid, { s: SOFT, sw: 1, dash: '3 3' });
      s += L(w * 0.2, lid, w * 0.2, h, { s: SOFT, sw: 1, dash: '4 3' });
      s += L(w * 0.8, lid, w * 0.8, h, { s: SOFT, sw: 1, dash: '4 3' });
      s += R(w * 0.14, h * 0.36, w * 0.72, h * 0.32, { f: '#f8fafc', s: SOFT, sw: 1.2, rx: 3 });
      s += lbl(w / 2, h * 0.52, label || 'YOUR BRAND', Math.min(11, w * 0.13), undefined, w * 0.68);
      return s;
    },
  },
  {
    id: 'mailerbox', name: 'Mailer Box', cat: 'pack', kw: 'mailer shipping ecommerce box packaging product', w: 76, h: 52,
    draw: (w, h, label) => {
      const lid = h * 0.32;
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(0, lid, w, lid, { sw: 1.4 });
      s += R(w * 0.44, 0, w * 0.12, h, { f: '#eef2ff', s: 'none' });
      s += L(w * 0.44, 0, w * 0.44, h, { s: SOFT, sw: 1 });
      s += L(w * 0.56, 0, w * 0.56, h, { s: SOFT, sw: 1 });
      s += lbl(w / 2, lid + (h - lid) * 0.55, label || 'FRAGILE', Math.min(11, w * 0.1), undefined, w * 0.8);
      return s;
    },
  },
  {
    id: 'giftbox', name: 'Gift Box', cat: 'pack', kw: 'gift box present ribbon packaging product', w: 64, h: 56,
    draw: (w, h) => {
      const lidH = h * 0.3;
      let s = R(0, lidH, w, h - lidH, { f: PAPER });
      s += R(0, 0, w, lidH, { f: '#f8fafc' });
      s += L(0, lidH, w, lidH, { sw: 1.6 });
      s += R(w * 0.44, 0, w * 0.12, h, { f: '#fce7f3', s: 'none' });
      s += L(w * 0.44, 0, w * 0.44, h, { s: '#ec4899', sw: 1.4 });
      s += L(w * 0.56, 0, w * 0.56, h, { s: '#ec4899', sw: 1.4 });
      const cx = w / 2, ky = lidH * 0.42;
      s += P(`M${f(cx)},${f(ky)} C${f(cx - w * 0.22)},${f(ky - lidH * 0.5)} ${f(cx - w * 0.26)},${f(ky + lidH * 0.4)} ${f(cx)},${f(ky + lidH * 0.12)} C${f(cx + w * 0.26)},${f(ky + lidH * 0.4)} ${f(cx + w * 0.22)},${f(ky - lidH * 0.5)} ${f(cx)},${f(ky)} Z`, { f: '#fbcfe8', s: '#ec4899', sw: 1.4, join: 'round' });
      s += Ci(cx, ky + lidH * 0.1, Math.min(5, w * 0.07), { f: '#ec4899', s: '#be185d', sw: 1.2 });
      return s;
    },
  },
  {
    id: 'pizzabox', name: 'Pizza Box', cat: 'pack', kw: 'pizza box food packaging product', w: 72, h: 72,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += R(w * 0.07, h * 0.07, w * 0.86, h * 0.86, { s: SOFT, sw: 1.2, rx: 4 });
      const cx = w / 2, cy = h * 0.4, r = Math.min(w, h) * 0.17;
      s += P(`M${f(cx - r)},${f(cy + r * 0.8)} L${f(cx)},${f(cy - r)} L${f(cx + r)},${f(cy + r * 0.8)} Z`, { f: '#fef3c7', s: '#d97706', sw: 1.4, join: 'round' });
      s += Ci(cx - r * 0.25, cy + r * 0.3, r * 0.17, { f: '#dc2626', s: 'none' });
      s += Ci(cx + r * 0.3, cy + r * 0.4, r * 0.15, { f: '#dc2626', s: 'none' });
      s += lbl(cx, h * 0.72, label || 'PIZZA', Math.min(14, w * 0.16), undefined, w * 0.8);
      return s;
    },
  },
  {
    id: 'sleeve', name: 'Box Sleeve', cat: 'pack', kw: 'sleeve band wrap packaging product', w: 84, h: 36,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(w * 0.14, 0, w * 0.14, h, { s: '#7c3aed', sw: 1.3, dash: '5 4' });
      s += L(w * 0.86, 0, w * 0.86, h, { s: '#7c3aed', sw: 1.3, dash: '5 4' });
      s += R(w * 0.24, h * 0.2, w * 0.52, h * 0.6, { f: '#eef2ff', s: 'none', rx: 3 });
      s += lbl(w / 2, h * 0.53, label || 'YOUR BRAND', Math.min(12, w * 0.1), undefined, w * 0.5);
      return s;
    },
  },
  {
    id: 'pouch', name: 'Stand-up Pouch', cat: 'pack', kw: 'pouch bag standup zip packaging product', w: 48, h: 72,
    draw: (w, h, label) => {
      const zip = h * 0.14;
      let s = P(`M2,${f(zip)} L2,${f(h - 4)} Q2,${f(h)} 6,${f(h)} L${f(w - 6)},${f(h)} Q${f(w)},${f(h)} ${f(w)},${f(h - 4)} L${f(w)},${f(zip)} Q${f(w / 2)},${f(zip * 0.2)} 2,${f(zip)} Z`, { f: PAPER, join: 'round' });
      s += L(4, zip, w - 4, zip, { s: '#64748b', sw: 1.6, dash: '4 3' });
      s += Ci(w - 10, zip + 4, 2.4, { f: '#94a3b8', s: 'none' });
      s += R(w * 0.16, h * 0.34, w * 0.68, h * 0.34, { f: '#f8fafc', s: SOFT, sw: 1.2, rx: 3 });
      s += lbl(w / 2, h * 0.51, label || 'SNACKS', Math.min(10, w * 0.17), undefined, w * 0.62);
      s += P(`M6,${f(h * 0.86)} Q${f(w / 2)},${f(h * 0.78)} ${f(w - 6)},${f(h * 0.86)}`, { s: SOFT, sw: 1.2 });
      return s;
    },
  },
  {
    id: 'sachet', name: 'Sachet', cat: 'pack', kw: 'sachet packet small sachet packaging product', w: 36, h: 48,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER });
      const zig = (y, dir) => {
        let d = `M4,${f(y)}`; const n = 6, seg = (w - 8) / n;
        for (let i = 0; i < n; i++) d += ` L${f(4 + seg * i + seg / 2)},${f(y + dir * 4)} L${f(4 + seg * (i + 1))},${f(y)}`;
        return P(d, { s: SOFT, sw: 1.2 });
      };
      s += zig(h * 0.14, -1);
      s += zig(h * 0.86, 1);
      s += lbl(w / 2, h * 0.53, label || '10 g', Math.min(10, w * 0.2), undefined, w * 0.8);
      return s;
    },
  },
  {
    id: 'paperbag', name: 'Paper Bag', cat: 'pack', kw: 'paper bag shopping handle packaging product', w: 52, h: 68,
    draw: (w, h, label) => {
      const top = h * 0.16;
      let s = P(`M${f(w * 0.24)},${f(top)} C${f(w * 0.24)},${f(top - h * 0.1)} ${f(w * 0.76)},${f(top - h * 0.1)} ${f(w * 0.76)},${f(top)}`, { s: INK, sw: 1.8 });
      s += R(0, top, w, h - top, { f: PAPER });
      s += L(w * 0.7, top, w * 0.7, h, { s: SOFT, sw: 1.2, dash: '4 3' });
      s += R(w * 0.14, h * 0.42, w * 0.5, h * 0.26, { f: '#f8fafc', s: SOFT, sw: 1.2, rx: 2 });
      s += lbl(w * 0.39, h * 0.55, label || 'THANK YOU', Math.min(9, w * 0.15), undefined, w * 0.48);
      return s;
    },
  },
  {
    id: 'bottle', name: 'Bottle', cat: 'pack', kw: 'bottle water soda drink packaging product', w: 30, h: 78,
    draw: (w, h, label) => {
      const capH = h * 0.08, neckW = w * 0.42, shY = h * 0.2;
      const nx1 = (w - neckW) / 2, nx2 = nx1 + neckW;
      let s = R(nx1, 0, neckW, capH, { f: '#e2e8f0', rx: 2 });
      s += P(`M${f(nx1)},${f(capH)} L${f(nx1)},${f(shY * 0.5)} Q${f(nx1)},${f(shY)} ${f(w * 0.12)},${f(shY + h * 0.06)} L${f(w * 0.1)},${f(h - 3)} Q${f(w * 0.1)},${f(h)} ${f(w * 0.16)},${f(h)} L${f(w * 0.84)},${f(h)} Q${f(w * 0.9)},${f(h)} ${f(w * 0.9)},${f(h - 3)} L${f(w * 0.88)},${f(shY + h * 0.06)} Q${f(w - nx1)},${f(shY)} ${f(nx2)},${f(shY * 0.5)} L${f(nx2)},${f(capH)} Z`, { f: PAPER, join: 'round' });
      s += R(w * 0.1, h * 0.42, w * 0.8, h * 0.26, { f: '#eef2ff', s: SOFT, sw: 1.1 });
      s += lbl(w / 2, h * 0.55, label || 'AQUA', Math.min(9, w * 0.3), undefined, w * 0.74);
      return s;
    },
  },
  {
    id: 'can', name: 'Can', cat: 'pack', kw: 'can beverage soda drink packaging product', w: 30, h: 52,
    draw: (w, h, label) => {
      const topRy = h * 0.09, botCy = h - topRy;
      let s = P(`M1,${f(topRy)} L1,${f(botCy)} Q${f(w / 2)},${f(h)} ${f(w - 1)},${f(botCy)} L${f(w - 1)},${f(topRy)}`, { f: PAPER });
      s += E(w / 2, topRy, w / 2 - 1, topRy, { f: '#e2e8f0' });
      s += E(w / 2, topRy, (w / 2 - 1) * 0.6, topRy * 0.6, { s: SOFT, sw: 1 });
      s += R(1, h * 0.34, w - 2, h * 0.3, { f: '#eef2ff', s: 'none' });
      s += L(1, h * 0.34, w - 1, h * 0.34, { s: SOFT, sw: 1 });
      s += L(1, h * 0.64, w - 1, h * 0.64, { s: SOFT, sw: 1 });
      s += lbl(w / 2, h * 0.51, label || 'COLA', Math.min(9, w * 0.3), undefined, w * 0.86);
      return s;
    },
  },
  {
    id: 'cup', name: 'Paper Cup', cat: 'pack', kw: 'cup coffee tea drink packaging product', w: 40, h: 56,
    draw: (w, h, label) => {
      const lidH = h * 0.14;
      let s = R(w * 0.06, 0, w * 0.88, lidH, { f: '#e2e8f0', rx: 3 });
      s += P(`M${f(w * 0.1)},${f(lidH)} L${f(w * 0.2)},${f(h - 2)} Q${f(w * 0.2)},${f(h)} ${f(w * 0.26)},${f(h)} L${f(w * 0.74)},${f(h)} Q${f(w * 0.8)},${f(h)} ${f(w * 0.8)},${f(h - 2)} L${f(w * 0.9)},${f(lidH)}`, { f: PAPER, join: 'round' });
      s += P(`M${f(w * 0.135)},${f(h * 0.38)} L${f(w * 0.865)},${f(h * 0.38)} L${f(w * 0.815)},${f(h * 0.72)} L${f(w * 0.185)},${f(h * 0.72)} Z`, { f: '#fef3c7', s: '#d97706', sw: 1.2 });
      s += lbl(w / 2, h * 0.58, label || 'LATTE', Math.min(9, w * 0.24), undefined, w * 0.6);
      return s;
    },
  },
  {
    id: 'jar', name: 'Jar', cat: 'pack', kw: 'jar container food packaging product', w: 40, h: 48,
    draw: (w, h, label) => {
      const lidH = h * 0.24;
      let s = R(w * 0.06, 0, w * 0.88, lidH, { f: '#e2e8f0', rx: 3 });
      s += L(w * 0.24, 0, w * 0.24, lidH, { s: SOFT, sw: 1 });
      s += L(w * 0.5, 0, w * 0.5, lidH, { s: SOFT, sw: 1 });
      s += L(w * 0.76, 0, w * 0.76, lidH, { s: SOFT, sw: 1 });
      s += R(w * 0.04, lidH, w * 0.92, h - lidH, { f: PAPER, rx: 5 });
      s += R(w * 0.14, h * 0.44, w * 0.72, h * 0.36, { f: '#f8fafc', s: SOFT, sw: 1.2, rx: 2 });
      s += lbl(w / 2, h * 0.62, label || 'JAM', Math.min(10, w * 0.26), undefined, w * 0.66);
      return s;
    },
  },
  {
    id: 'tube', name: 'Tube', cat: 'pack', kw: 'tube toothpaste cream cosmetic packaging product', w: 26, h: 64,
    draw: (w, h, label) => {
      const capH = h * 0.12, cr = h * 0.1;
      let s = R(w * 0.28, 0, w * 0.44, capH, { f: '#e2e8f0', rx: 2 });
      s += P(`M${f(w * 0.3)},${f(capH)} L${f(w * 0.16)},${f(capH + h * 0.1)} L${f(w * 0.1)},${f(h - cr)} L${f(w * 0.9)},${f(h - cr)} L${f(w * 0.84)},${f(capH + h * 0.1)} L${f(w * 0.7)},${f(capH)}`, { f: PAPER, join: 'round' });
      s += R(w * 0.06, h - cr, w * 0.88, cr, { f: '#e2e8f0' });
      s += L(w * 0.06, h - cr * 0.5, w * 0.94, h - cr * 0.5, { s: SOFT, sw: 1, dash: '3 2' });
      s += lbl(w / 2, h * 0.48, label || 'PASTE', Math.min(8, w * 0.34), undefined, w * 0.6);
      return s;
    },
  },
  {
    id: 'mug', name: 'Mug', cat: 'pack', kw: 'mug cup coffee drink packaging product', w: 54, h: 42,
    draw: (w, h, label) => {
      const hw = w * 0.26, bw = w - hw * 0.4;
      let s = P(`M${f(w - hw)},${f(h * 0.26)} q${f(hw * 0.75)},${f(h * 0.04)} ${f(hw * 0.7)},${f(h * 0.26)} q${f(-hw * 0.05)},${f(h * 0.26)} ${f(-hw * 0.72)},${f(h * 0.2)}`, { s: INK, sw: 2.4, cap: 'round' });
      s += R(0, h * 0.1, bw, h * 0.86, { f: PAPER, rx: 5 });
      s += E(bw / 2, h * 0.15, bw / 2 - 3, h * 0.05, { f: '#f1f5f9', s: SOFT, sw: 1.1 });
      s += lbl(bw / 2, h * 0.58, label || 'COFFEE', Math.min(10, bw * 0.26), undefined, bw * 0.85);
      return s;
    },
  },
  {
    id: 'foodbox', name: 'Food Box', cat: 'pack', kw: 'food box takeaway meal container packaging', w: 60, h: 42,
    draw: (w, h, label) => {
      const lid = h * 0.4;
      let s = R(0, 0, w, lid, { f: PAPER });
      s += R(0, lid, w, h - lid, { f: '#f8fafc' });
      s += L(0, lid, w, lid, { sw: 1.6 });
      s += P(`M${f(w * 0.42)},${f(lid)} L${f(w * 0.42)},${f(lid + h * 0.16)} Q${f(w * 0.42)},${f(lid + h * 0.26)} ${f(w * 0.5)},${f(lid + h * 0.26)} Q${f(w * 0.58)},${f(lid + h * 0.26)} ${f(w * 0.58)},${f(lid + h * 0.16)} L${f(w * 0.58)},${f(lid)}`, { f: PAPER, join: 'round' });
      s += lbl(w / 2, lid * 0.58, label || 'MEAL BOX', Math.min(10, w * 0.16), undefined, w * 0.9);
      return s;
    },
  },
  {
    id: 'label', name: 'Product Label', cat: 'pack', kw: 'label sticker print packaging product', w: 76, h: 44,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: PAPER, rx: 6 });
      s += R(3, 3, w - 6, h - 6, { s: SOFT, sw: 1.1, rx: 4, dash: '4 3' });
      s += lbl(w / 2, h * 0.46, label || 'YOUR BRAND', Math.min(14, w * 0.14), undefined, w * 0.88);
      s += T(w / 2, h * 0.78, 'NET 250 g', { size: Math.min(9, h * 0.2), anchor: 'middle', f: MID });
      return s;
    },
  },
  {
    id: 'dieline', name: 'Box Dieline', cat: 'pack', kw: 'dieline die line net fold cut box packaging template', w: 170, h: 116,
    draw: (w, h, label) => {
      const yT = h * 0.22, yB = h * 0.78;
      const gx = w * 0.05;
      const p = [gx, w * 0.36, w * 0.54, w * 0.84, w];
      const fold = { s: '#7c3aed', sw: 1.2, dash: '6 4' };
      let s = R(gx, yT, w - gx, yB - yT, { f: PAPER });
      s += P(`M${f(gx)},${f(yT + h * 0.05)} L${f(gx * 0.2)},${f(yT + h * 0.05)} L${f(gx * 0.2)},${f(yB - h * 0.05)} L${f(gx)},${f(yB - h * 0.05)}`, { f: '#f1f5f9' });
      const flap = (x1, x2, farY, fill) => P(`M${f(x1)},${f(yT)} L${f(x1)},${f(farY)} L${f(x2)},${f(farY)} L${f(x2)},${f(yT)}`, { f: fill || PAPER, join: 'round' });
      const bflap = (x1, x2, farY, fill) => P(`M${f(x1)},${f(yB)} L${f(x1)},${f(farY)} L${f(x2)},${f(farY)} L${f(x2)},${f(yB)}`, { f: fill || PAPER, join: 'round' });
      s += flap(p[0] + 2, p[1] - 2, h * 0.03);
      s += flap(p[1] + w * 0.015, p[2] - w * 0.015, yT - h * 0.1, '#f8fafc');
      s += flap(p[2] + 2, p[3] - 2, h * 0.03);
      s += flap(p[3] + w * 0.015, p[4] - 2, yT - h * 0.1, '#f8fafc');
      s += bflap(p[0] + 2, p[1] - 2, h * 0.97);
      s += bflap(p[1] + w * 0.015, p[2] - w * 0.015, yB + h * 0.1, '#f8fafc');
      s += bflap(p[2] + 2, p[3] - 2, h * 0.97);
      s += bflap(p[3] + w * 0.015, p[4] - 2, yB + h * 0.1, '#f8fafc');
      s += L(gx, yT + h * 0.05, gx, yB - h * 0.05, fold);
      for (const x of [p[1], p[2], p[3]]) s += L(x, yT, x, yB, fold);
      s += L(gx, yT, w, yT, fold);
      s += L(gx, yB, w, yB, fold);
      const mid = (a, b) => (a + b) / 2, cy = (yT + yB) / 2;
      const fs = Math.min(9, (p[1] - p[0]) * 0.3);
      s += T(mid(p[0], p[1]), cy + fs * 0.35, label || 'FRONT', { size: Math.min(fs, (p[1] - p[0]) * 0.9 / Math.max(1, (label || 'FRONT').length * 0.66)), anchor: 'middle', f: '#0f172a', weight: 700 });
      s += T(mid(p[1], p[2]), cy + fs * 0.35, 'SIDE', { size: Math.min(fs, (p[2] - p[1]) * 0.4), anchor: 'middle', f: MID });
      s += T(mid(p[2], p[3]), cy + fs * 0.35, 'BACK', { size: fs, anchor: 'middle', f: MID, weight: 700 });
      s += T(mid(p[3], p[4]), cy + fs * 0.35, 'SIDE', { size: Math.min(fs, (p[4] - p[3]) * 0.4), anchor: 'middle', f: MID });
      return s;
    },
  },
  {
    id: 'book', name: 'Book', cat: 'pack', kw: 'book cover paperback print packaging product', w: 46, h: 62,
    draw: (w, h, label) => {
      const sp = w * 0.14;
      let s = R(0, 0, w, h, { f: PAPER });
      s += L(sp, 0, sp, h, { sw: 1.6 });
      s += lbl((sp + w) / 2 + sp * 0.2, h * 0.4, label || 'STORY BOOK', Math.min(11, w * 0.15), undefined, (w - sp) * 0.85);
      s += L(sp + w * 0.14, h * 0.52, w - w * 0.14, h * 0.52, { s: SOFT, sw: 1.3 });
      s += R(w * 0.3, h * 0.7, w * 0.4, h * 0.045, { f: '#e2e8f0', s: 'none' });
      return s;
    },
  },
  {
    id: 'tshirt', name: 'T-Shirt', cat: 'pack', kw: 'tshirt shirt apparel print mockup product', w: 76, h: 70,
    draw: (w, h, label) => {
      const d = `M${f(w * 0.32)},${f(h * 0.08)} L${f(w * 0.2)},${f(h * 0.04)} L${f(w * 0.02)},${f(h * 0.3)} L${f(w * 0.16)},${f(h * 0.4)} L${f(w * 0.16)},${f(h * 0.96)} L${f(w * 0.84)},${f(h * 0.96)} L${f(w * 0.84)},${f(h * 0.4)} L${f(w * 0.98)},${f(h * 0.3)} L${f(w * 0.8)},${f(h * 0.04)} L${f(w * 0.68)},${f(h * 0.08)} Q${f(w * 0.5)},${f(h * 0.2)} ${f(w * 0.32)},${f(h * 0.08)} Z`;
      let s = P(d, { f: PAPER, join: 'round' });
      s += R(w * 0.3, h * 0.34, w * 0.4, h * 0.34, { s: SOFT, sw: 1.1, dash: '4 3', rx: 3 });
      s += lbl(w / 2, h * 0.53, label || 'PRINT', Math.min(10, w * 0.12), undefined, w * 0.38);
      return s;
    },
  },
  {
    id: 'sticker', name: 'Sticker', cat: 'pack', kw: 'sticker badge round label print packaging product', w: 44, h: 44,
    draw: (w, h, label) => {
      const r = Math.min(w, h) / 2 - 1;
      let s = Ci(w / 2, h / 2, r, { f: '#fef3c7' });
      s += Ci(w / 2, h / 2, r * 0.78, { s: '#f59e0b', sw: 1.4, dash: '4 3' });
      s += lbl(w / 2, h / 2, label || 'NEW', Math.min(13, r * 0.62), undefined, r * 1.4);
      return s;
    },
  },

  {
    id: 'hatch', name: 'Hatch Fill', cat: 'fab',
    kw: 'hatch section cut pattern diagonal poona', w: 80, h: 60,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: PAPER, s: INK, sw: 1.6 });
      for (let x0 = -h; x0 < w; x0 += 9) {
        const sx = Math.max(x0, 0), sy = h - (sx - x0);
        const ex = Math.min(x0 + h, w), ey = h - (ex - x0);
        if (ex > sx + 0.5) s += L(sx, sy, ex, ey, { s: SOFT, sw: 1 });
      }
      return s;
    },
  },
  {
    id: 'tray', name: 'Serving Tray / Thali', cat: 'pack',
    kw: 'tray thali plate steel serving food round', w: 70, h: 50,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 1.7, rx: 8 });
      s += R(4, 4, w - 8, h - 8, { f: 'none', s: SOFT, sw: 1.1, rx: 6 });
      const circ = (cx, cy, r) => P('M' + f(cx - r) + ',' + f(cy) + ' a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(2 * r) + ',0 a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(-2 * r) + ',0 Z', { f: '#e2e8f0', s: MID, sw: 1.1 });
      s += circ(w * 0.3, h * 0.5, h * 0.24);
      s += circ(w * 0.58, h * 0.34, h * 0.14);
      s += circ(w * 0.58, h * 0.68, h * 0.14);
      s += circ(w * 0.82, h * 0.5, h * 0.14);
      return s;
    },
  },
  /* ---------------- Mockup & Tour (design → execution pitch) ---------------- */
  {
    id: 'designwindow', name: 'Design Window (Affinity)', cat: 'mockup',
    kw: 'affinity designer design app artboard screen mockup design process layer vector',
    w: 260, h: 170,
    draw: (w, h, label) => {
      const bar = 24, tools = 26, panel = 70;
      let s = R(0, 0, w, h, { f: '#f8fafc', s: '#0f172a', sw: 2.2, rx: 8 });
      s += R(0, 0, w, bar + 8, { f: '#1e293b', s: 'none', rx: 8 });
      s += R(0, bar - 6, w, 8, { f: '#1e293b', s: 'none' });
      s += Ci(14, 12, 4, { f: '#f87171', s: '#ef4444', sw: 1 });
      s += Ci(28, 12, 4, { f: '#fbbf24', s: '#f59e0b', sw: 1 });
      s += Ci(42, 12, 4, { f: '#4ade80', s: '#22c55e', sw: 1 });
      s += T(56, 16, label || 'brand-sign.afdesign', { size: 10, f: '#cbd5e1' });
      /* left tool strip */
      s += R(0, bar, tools, h - bar, { f: '#e2e8f0', s: 'none' });
      s += L(tools, bar, tools, h, { s: '#cbd5e1', sw: 1 });
      s += P(`M8,${f(bar + 8)} L8,${f(bar + 22)} L12,${f(bar + 18)} L15,${f(bar + 24)} L17.5,${f(bar + 23)} L14.5,${f(bar + 17)} L19,${f(bar + 17)} Z`, { f: '#334155', s: '#334155', sw: 1, join: 'round' });
      s += T(9, bar + 46, 'T', { size: 12, f: '#334155', weight: 700 });
      s += R(7, bar + 56, 13, 11, { f: 'none', s: '#334155', sw: 1.4 });
      s += Ci(13.5, bar + 86, 6.5, { f: 'none', s: '#334155', sw: 1.4 });
      s += L(7, bar + 108, 19, bar + 108, { s: '#334155', sw: 1.6 });
      /* right layers panel */
      const px0 = w - panel;
      s += R(px0, bar, panel, h - bar, { f: '#f1f5f9', s: '#cbd5e1', sw: 1 });
      s += T(px0 + 8, bar + 14, 'LAYERS', { size: 8, f: '#64748b', weight: 700 });
      ['Logo', 'Board', 'Background'].forEach((rname, i) => {
        const y = bar + 22 + i * 22;
        s += R(px0 + 6, y, panel - 12, 17, { f: '#ffffff', s: '#cbd5e1', sw: 1, rx: 3 });
        s += T(px0 + 12, y + 12, rname, { size: 8, f: '#334155' });
        s += Ci(px0 + panel - 13, y + 8.5, 3, { f: i === 0 ? '#6366f1' : '#e2e8f0', s: '#94a3b8', sw: 1 });
      });
      /* canvas + artboard with selection handles */
      const cw = w - tools - panel, ch = h - bar;
      s += R(tools, bar, cw, ch, { f: '#e2e8f0', s: 'none' });
      const ax = tools + 14, ay = bar + 12, aw = cw - 28, ah = ch - 26;
      s += R(ax, ay, aw, ah, { f: '#ffffff', s: '#3b82f6', sw: 1.8 });
      const swd = aw * 0.72, shd = Math.min(44, ah * 0.4);
      const sx = ax + (aw - swd) / 2, sy = ay + ah * 0.26;
      s += R(sx, sy, swd, shd, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 4 });
      s += lbl(sx + swd / 2, sy + shd / 2, 'YOUR BRAND', Math.min(13, shd * 0.32), '#fde68a', swd - 12);
      s += L(ax + aw * 0.2, sy + shd + 14, ax + aw * 0.8, sy + shd + 14, { s: '#cbd5e1', sw: 3.5 });
      [[ax, ay], [ax + aw, ay], [ax, ay + ah], [ax + aw, ay + ah]].forEach(([hx, hy]) => {
        s += R(hx - 3, hy - 3, 6, 6, { f: '#ffffff', s: '#3b82f6', sw: 1.4 });
      });
      s += P(`M${f(ax + aw - 30)},${f(ay + ah - 34)} l0,16 l4.5,-4.5 l3,6.5 l3.5,-1.8 l-3,-6.5 l6.5,-1.2 Z`, { f: '#0f172a', s: '#ffffff', sw: 1, join: 'round' });
      /* swatches under layers */
      ['#6366f1', '#f59e0b', '#0f172a'].forEach((c, i) => {
        s += Ci(px0 + 16 + i * 18, h - 16, 6, { f: c, s: '#94a3b8', sw: 1 });
      });
      return s;
    },
  },
  {
    id: 'approvedart', name: 'Approved Artwork', cat: 'mockup',
    kw: 'approved artwork stamp sign off client approval version final',
    w: 220, h: 150,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#ffffff', s: '#0f172a', sw: 2.2, rx: 8 });
      s += R(0, 0, w, 22, { f: '#f1f5f9', s: 'none', rx: 8 });
      s += R(0, 14, w, 8, { f: '#f1f5f9', s: 'none' });
      s += T(10, 15, label || 'artwork-v2', { size: 9, f: '#64748b' });
      const aw = w - 76, ah = h - 56;
      s += R(12, 30, aw, ah, { f: '#f8fafc', s: '#cbd5e1', sw: 1.2, rx: 4 });
      const swd = aw - 28, shd = Math.min(40, ah * 0.45);
      s += R(26, 42, swd, shd, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 4 });
      s += lbl(26 + swd / 2, 42 + shd / 2, 'YOUR BRAND', Math.min(12, shd * 0.34), '#fde68a', swd - 10);
      ['#4f46e5', '#f59e0b', '#0f172a'].forEach((c, i) => {
        s += Ci(26 + i * 18, 42 + shd + 22, 6, { f: c, s: '#94a3b8', sw: 1 });
      });
      s += T(12 + aw - 8, 30 + ah - 8, '1200 × 800 mm', { size: 9, anchor: 'end', f: '#64748b' });
      /* approved stamp */
      s += Ci(w - 32, 56, 22, { f: '#22c55e', s: '#16a34a', sw: 2.5 });
      s += P(`M${f(w - 43)},56 l7,7 l13,-15`, { s: '#ffffff', sw: 3.5, cap: 'round', join: 'round' });
      s += T(w - 32, 90, 'APPROVED', { size: 10, anchor: 'middle', f: '#16a34a', weight: 800 });
      /* footer strip */
      s += R(0, h - 26, w, 26, { f: '#ecfdf5', s: 'none', rx: 8 });
      s += R(0, h - 26, w, 10, { f: '#ecfdf5', s: 'none' });
      s += T(12, h - 9, 'Client sign-off · colours locked', { size: 9.5, f: '#047857', weight: 600 });
      return s;
    },
  },
  {
    id: 'printroll', name: 'Print & Material', cat: 'mockup',
    kw: 'print vinyl roll flex material cmyk production eco solvent laminate',
    w: 220, h: 150,
    draw: (w, h, label) => {
      let s = R(8, h - 30, w - 16, 24, { f: '#334155', s: '#0f172a', sw: 1.6, rx: 5 });
      s += T(w / 2, h - 14, 'ECO-SOLVENT · LAMINATED', { size: 8.5, anchor: 'middle', f: '#cbd5e1', weight: 700 });
      /* feed strip from roll → under sheet */
      s += R(56, 60, 24, 26, { f: '#e0f2fe', s: '#0f172a', sw: 1.6 });
      /* printed sheet with CMYK bars */
      const sx = 74, sy = 16, swd = w - 88, shd = h - 58;
      s += R(sx, sy, swd, shd, { f: '#ffffff', s: '#0f172a', sw: 2, rx: 3 });
      const cols = ['#06b6d4', '#ec4899', '#eab308', '#111827'];
      const bw = (swd - 16) / 4;
      cols.forEach((c, i) => { s += R(sx + 8 + i * bw, sy + 8, bw - 3, 12, { f: c, s: 'none' }); });
      s += lbl(sx + swd / 2, sy + shd * 0.58, 'BRAND PRINT', Math.min(14, shd * 0.2), '#4f46e5', swd - 16);
      s += L(sx + 16, sy + shd - 16, sx + swd - 16, sy + shd - 16, { s: '#cbd5e1', sw: 3.5 });
      /* vinyl roll */
      s += Ci(38, 72, 28, { f: '#e0f2fe', s: '#0f172a', sw: 2 });
      s += Ci(38, 72, 9, { f: '#bae6fd', s: '#64748b', sw: 1.4 });
      s += T(w - 10, 14, '3M VINYL', { size: 9, anchor: 'end', f: '#64748b', weight: 700 });
      return s;
    },
  },
  {
    id: 'execmockup', name: 'Execution Mockup (Storefront)', cat: 'mockup',
    kw: 'execution installed storefront mockup facade elevation real site glow sign',
    w: 300, h: 200,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h - 34, { f: '#e0f2fe', s: 'none' });
      s += R(0, h - 34, w, 34, { f: '#e2e8f0', s: 'none' });
      s += L(0, h - 34, w, h - 34, { s: '#cbd5e1', sw: 1.5 });
      const bx = 26, by = 22, bw2 = w - 52, bh2 = h - 56;
      s += R(bx, by, bw2, bh2, { f: '#f8fafc', s: '#0f172a', sw: 2.2 });
      s += R(bx, by, bw2, 44, { f: '#0f172a', s: '#0f172a', sw: 1.5 });
      s += lbl(bx + bw2 / 2, by + 22, label || 'YOUR BRAND', 15, '#fde68a', bw2 - 70);
      for (let i = 0; i < 8; i++) {
        const gx = bx + 10 + (bw2 - 20) * (i / 7);
        s += Ci(gx, by + 6, 2, { f: '#fef3c7', s: '#f59e0b', sw: 0.8 });
        s += Ci(gx, by + 38, 2, { f: '#fef3c7', s: '#f59e0b', sw: 0.8 });
      }
      const dw = 64, dx = bx + bw2 / 2 - dw / 2, dy = by + 64, dh = bh2 - 64;
      s += R(dx, dy, dw, dh, { f: '#dbeafe', s: '#64748b', sw: 2 });
      s += L(dx + dw / 2, dy, dx + dw / 2, dy + dh, { s: '#94a3b8', sw: 1.4 });
      s += L(dx + dw / 2 - 6, dy + dh * 0.45, dx + dw / 2 - 6, dy + dh * 0.62, { s: '#475569', sw: 2.4, cap: 'round' });
      s += L(dx + dw / 2 + 6, dy + dh * 0.45, dx + dw / 2 + 6, dy + dh * 0.62, { s: '#475569', sw: 2.4, cap: 'round' });
      const ww = 62, wh = 56, wy = dy + 6;
      s += R(bx + 16, wy, ww, wh, { f: '#eff6ff', s: '#64748b', sw: 1.8 });
      s += L(bx + 16 + ww / 2, wy, bx + 16 + ww / 2, wy + wh, { s: '#94a3b8', sw: 1.2 });
      s += R(bx + bw2 - 16 - ww, wy, ww, wh, { f: '#eff6ff', s: '#64748b', sw: 1.8 });
      s += L(bx + bw2 - 16 - ww / 2, wy, bx + bw2 - 16 - ww / 2, wy + wh, { s: '#94a3b8', sw: 1.2 });
      s += Ci(w - 34, 36, 14, { f: '#22c55e', s: '#16a34a', sw: 2 });
      s += P(`M${f(w - 41)},36 l5,5 l9,-10`, { s: '#ffffff', sw: 2.8, cap: 'round', join: 'round' });
      s += R(6, h - 48, 16, 14, { f: '#fdba74', s: '#9a3412', sw: 1.4, rx: 2 });
      s += Ci(14, h - 54, 10, { f: '#4ade80', s: '#16a34a', sw: 1.4 });
      return s;
    },
  },
  {
    id: 'signboardmock', name: 'Sign Board Mockup', cat: 'mockup',
    kw: 'sign board mockup name plate wall mount acrylic glow shop brand elevation',
    w: 240, h: 160,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h - 18, { f: '#eef2f7', s: 'none' });
      s += R(0, h - 18, w, 18, { f: '#e2e8f0', s: 'none' });
      s += L(0, h - 18, w, h - 18, { s: '#cbd5e1', sw: 1.5 });
      /* depth edge + front board */
      s += R(30, 34, w - 56, h - 74, { f: '#94a3b8', s: 'none', rx: 6 });
      s += R(22, 26, w - 60, h - 74, { f: '#0f172a', s: '#0f172a', sw: 2.2, rx: 6 });
      s += R(32, 36, w - 80, h - 94, { f: '#1e293b', s: '#334155', sw: 1.2, rx: 4 });
      s += lbl(32 + (w - 80) / 2, 36 + (h - 94) / 2, label || 'YOUR BRAND', 15, '#fde68a', w - 96);
      s += L(50, 88, w - 56, 88, { s: '#475569', sw: 2 });
      [[38, 42], [w - 54, 42], [38, h - 64], [w - 54, h - 64]].forEach(([sx, sy]) => {
        s += Ci(sx, sy, 2.5, { f: '#64748b', s: '#94a3b8', sw: 1 });
      });
      s += T(w / 2, h - 30, 'ACP + ACRYLIC · 4 mm', { size: 9, anchor: 'middle', f: '#64748b', weight: 700 });
      return s;
    },
  },
  {
    id: 'acpcladding', name: 'ACP Cladding Mockup', cat: 'mockup',
    kw: 'acp cladding panel facade aluminium composite elevation mockup groove rivet',
    w: 240, h: 150,
    draw: (w, h, label, o) => {
      const T = o && o.trole;
      let s = R(0, 0, w, h, { f: T ? o.fill : '#cbd5e1', s: T ? o.stroke : '#64748b', sw: 2 });
      const g = 5, cols = 3, rows = 2;
      const pw = (w - g * (cols + 1)) / cols;
      const ph = (h - g * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = g + c * (pw + g), y = g + r * (ph + g);
          const shade = T ? o.fill : ((r + c) % 2 ? '#f8fafc' : '#e2e8f0');
          s += R(x, y, pw, ph, { f: shade, s: '#94a3b8', sw: 1.4, rx: 2 });
          s += L(x + 5, y + 6, x + pw - 5, y + 6, { s: '#ffffff', sw: 2 });
          s += L(x + 5, y + ph - 6, x + pw - 5, y + ph - 6, { s: '#cbd5e1', sw: 1.2 });
        }
      }
      [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]].forEach(([rx, ry]) => {
        s += Ci(rx, ry, 2.5, { f: '#64748b', s: '#475569', sw: 1 });
      });
      s += R(w / 2 - 46, h / 2 - 11, 92, 22, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 4 });
      s += lbl(w / 2, h / 2, label || 'ACP 4 MM', 11, '#fde68a', 84);
      return s;
    },
  },
  {
    id: 'standeemockup', name: 'Standee Mockup', cat: 'mockup',
    kw: 'standee rollup banner stand display mockup marketing poster floor',
    w: 150, h: 220,
    draw: (w, h, label) => {
      let s = E(w / 2, h - 10, 52, 8, { f: '#e2e8f0', s: 'none' });
      s += R(w / 2 - 42, h - 26, 84, 13, { f: '#334155', s: '#0f172a', sw: 1.6, rx: 6 });
      s += L(w / 2, h - 26, w / 2, h - 60, { s: '#64748b', sw: 3 });
      s += R(14, 8, w - 28, h - 66, { f: '#ffffff', s: '#0f172a', sw: 2.2, rx: 4 });
      s += lbl(w / 2, 36, label || 'NEW ARRIVAL', 13, '#4f46e5', w - 44);
      s += R(26, 50, w - 52, 58, { f: '#eef2ff', s: '#c7d2fe', sw: 1.4, rx: 4, dash: '5 4' });
      s += lbl(w / 2, 82, 'IMAGE', 11, '#818cf8', 70);
      s += L(30, 116, w - 30, 116, { s: '#cbd5e1', sw: 3.5 });
      s += L(38, 126, w - 38, 126, { s: '#cbd5e1', sw: 3.5 });
      s += R(20, h - 82, w - 40, 18, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 3 });
      s += lbl(w / 2, h - 69, 'VISIT US', 10, '#fde68a', w - 56);
      return s;
    },
  },
  {
    id: 'archgate', name: 'Arch Gate Design Mockup', cat: 'mockup',
    kw: 'arch gate entrance welcome grand opening ceremony decoration frame mockup lights',
    w: 280, h: 190,
    draw: (w, h, label) => {
      let s = L(12, h - 14, w - 12, h - 14, { s: '#cbd5e1', sw: 2.5 });
      s += R(36, 64, 26, h - 78, { f: '#f8fafc', s: '#0f172a', sw: 2.2 });
      s += R(w - 62, 64, 26, h - 78, { f: '#f8fafc', s: '#0f172a', sw: 2.2 });
      s += R(28, h - 28, 42, 14, { f: '#e2e8f0', s: '#0f172a', sw: 1.8, rx: 2 });
      s += R(w - 70, h - 28, 42, 14, { f: '#e2e8f0', s: '#0f172a', sw: 1.8, rx: 2 });
      /* arch band */
      s += P(`M36,70 A104,66 0 0 1 244,70 L224,70 A84,48 0 0 0 56,70 Z`, { f: '#0f172a', s: '#0f172a', sw: 1.5, join: 'round' });
      /* hanging lights on the inner edge */
      [[60, 58], [84, 34], [140, 22], [196, 34], [220, 58]].forEach(([lx, ly]) => {
        s += Ci(lx, ly, 3.5, { f: '#fef3c7', s: '#f59e0b', sw: 1.2 });
      });
      /* banner across the opening */
      s += R(66, 46, 148, 30, { f: '#1e293b', s: '#f59e0b', sw: 1.6, rx: 4 });
      s += lbl(140, 61, label || 'GRAND OPENING', 13, '#fde68a', 138);
      /* pillar plaques */
      s += R(37, 96, 24, 40, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 3 });
      s += lbl(49, 116, 'BRAND', 7.5, '#fde68a', 22);
      s += R(w - 61, 96, 24, 40, { f: '#0f172a', s: '#0f172a', sw: 1, rx: 3 });
      s += lbl(w - 49, 116, 'BRAND', 7.5, '#fde68a', 22);
      return s;
    },
  },
  {
    id: 'nameplate', name: 'Nameplate Mockup', cat: 'mockup', kw: 'nameplate steel brass engraved plate office door board fabrication', w: 170, h: 64,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#cbd5e1', s: '#64748b', sw: 2, rx: 4 });
      s += R(4, 4, w - 8, h - 8, { f: '#e2e8f0', s: '#94a3b8', sw: 1.2, rx: 3 });
      [[11, 11], [w - 11, 11], [11, h - 11], [w - 11, h - 11]].forEach(([sx, sy]) => {
        s += Ci(sx, sy, 3.4, { f: '#94a3b8', s: '#64748b', sw: 1.2 });
        s += L(sx - 2, sy, sx + 2, sy, { s: '#475569', sw: 1.1 });
      });
      s += lbl(w / 2, h * 0.3, label || 'SHARMA & SONS', 13, '#334155', w - 44);
      s += lbl(w / 2, h * 0.6, 'FABRICATION WORKS', 8, '#64748b', w - 44);
      return s;
    },
  },
  /* ============================================================
     r24 BULK ADD — construction · mobile store · sign types ·
     interior furniture · branding · decor fixtures (57 items)
     ============================================================ */

  /* ---------------- Construction & Site ---------------- */
  {
    id: 'brickwall', name: 'Brick Wall Course', cat: 'construction', kw: 'brick wall course eent ईंट masonry', w: 80, h: 30,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#e7c9a9', s: '#92400e', sw: 1.6 });
      const rows = 3, rh = h / rows;
      for (let r = 1; r < rows; r++) s += L(0, r * rh, w, r * rh, { s: '#b45309', sw: 1.2 });
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) ? w / 8 : 0;
        for (let x = off; x < w; x += w / 4) s += L(x, r * rh, x, (r + 1) * rh, { s: '#b45309', sw: 1.1 });
      }
      return s;
    },
  },
  {
    id: 'block', name: 'Concrete Block', cat: 'construction', kw: 'concrete block cmu hollow brick', w: 40, h: 20,
    draw: (w, h) => R(0, 0, w, h, { f: '#e2e8f0', s: INK, sw: 1.6 }) +
      R(w * 0.15, h * 0.2, w * 0.28, h * 0.6, { f: PAPER, s: MID, sw: 1.2 }) +
      R(w * 0.57, h * 0.2, w * 0.28, h * 0.6, { f: PAPER, s: MID, sw: 1.2 }),
  },
  {
    id: 'cementbag', name: 'Cement Bag', cat: 'construction', kw: 'cement bag opc material', w: 34, h: 44,
    draw: (w, h, label) => {
      let s = P(`M5,${f(h - 2)} L3,${f(h * 0.22)} Q3,2 ${f(w / 2)},2 Q${f(w - 3)},2 ${f(w - 3)},${f(h * 0.22)} L${f(w - 5)},${f(h - 2)} Z`, { f: '#f1f5f9', s: INK, sw: 1.7, join: 'round' });
      s += L(4, h * 0.34, w - 4, h * 0.34, { s: SOFT, sw: 1.2 });
      s += lbl(w / 2, h * 0.55, label || 'CEMENT', Math.max(7, w * 0.26), '#334155', w - 8);
      s += L(w / 2, h * 0.1, w / 2, h * 0.22, { s: MID, sw: 1.2 });
      return s;
    },
  },
  {
    id: 'sandpile', name: 'Sand Pile', cat: 'construction', kw: 'sand pile material mtra रेत', w: 60, h: 34,
    draw: (w, h) => {
      let s = P(`M2,${f(h - 2)} Q${f(w * 0.25)},${f(h * 0.1)} ${f(w / 2)},${f(h * 0.12)} Q${f(w * 0.78)},${f(h * 0.1)} ${f(w - 2)},${f(h - 2)} Z`, { f: '#fde68a', s: '#b45309', sw: 1.7, join: 'round' });
      [[0.3, 0.6], [0.5, 0.45], [0.68, 0.62], [0.42, 0.75], [0.6, 0.78]].forEach(([px, py]) => {
        s += Ci(w * px, h * py, 1.6, { f: '#f59e0b', s: '#b45309', sw: 0.8 });
      });
      return s;
    },
  },
  {
    id: 'rebar', name: 'Rebar Bundle', cat: 'construction', kw: 'rebar steel reinforcement bars saria', w: 44, h: 30,
    draw: (w, h) => {
      let s = '';
      const r = Math.min(h * 0.22, w * 0.12);
      [[0.25, 0.3], [0.5, 0.26], [0.75, 0.3], [0.32, 0.68], [0.58, 0.7], [0.82, 0.66]].forEach(([px, py]) => {
        s += Ci(w * px, h * py, r, { f: '#fca5a5', s: '#b91c1c', sw: 1.4 });
        s += Ci(w * px, h * py, r * 0.4, { f: 'none', s: '#b91c1c', sw: 1 });
      });
      s += L(w * 0.1, h * 0.5, w * 0.92, h * 0.48, { s: '#7f1d1d', sw: 1.6, dash: '5 3' });
      return s;
    },
  },
  {
    id: 'scaffold', name: 'Scaffold Frame', cat: 'construction', kw: 'scaffold staging frame site', w: 70, h: 90, view: 'elev',
    draw: (w, h) => {
      let s = '';
      const m = 6;
      s += L(m, 4, m, h - 4, { s: '#94a3b8', sw: 2.4 });
      s += L(w - m, 4, w - m, h - 4, { s: '#94a3b8', sw: 2.4 });
      const rows = Math.max(3, Math.round(h / 26));
      for (let i = 0; i <= rows; i++) {
        const y = 4 + (h - 8) * (i / rows);
        s += L(m, y, w - m, y, { s: '#64748b', sw: 1.8 });
        if (i < rows) {
          const y2 = 4 + (h - 8) * ((i + 1) / rows);
          s += i % 2 ? L(m, y, w - m, y2, { s: '#cbd5e1', sw: 1.2 }) : L(w - m, y, m, y2, { s: '#cbd5e1', sw: 1.2 });
        }
      }
      s += R(2, h - 6, 10, 4, { f: '#e2e8f0', s: '#64748b', sw: 1.2 });
      s += R(w - 12, h - 6, 10, 4, { f: '#e2e8f0', s: '#64748b', sw: 1.2 });
      return s;
    },
  },
  {
    id: 'ladder', name: 'Ladder', cat: 'construction', kw: 'ladder seedhi सीढ़ी stairs access', w: 30, h: 90, view: 'elev',
    draw: (w, h) => {
      let s = '';
      s += L(5, 2, 5, h - 2, { s: '#94a3b8', sw: 2.6 });
      s += L(w - 5, 2, w - 5, h - 2, { s: '#94a3b8', sw: 2.6 });
      const n = Math.max(4, Math.round(h / 16));
      for (let i = 1; i < n; i++) {
        const y = 2 + (h - 4) * (i / n);
        s += L(5, y, w - 5, y, { s: '#64748b', sw: 2 });
      }
      return s;
    },
  },
  {
    id: 'barrier', name: 'Site Barrier', cat: 'construction', kw: 'barrier barricade caution site road', w: 80, h: 40, view: 'elev',
    draw: (w, h) => {
      let s = P(`M10,${f(h - 2)} L${f(w * 0.3)},6 M${f(w * 0.3)},${f(h - 2)} L10,6`, { s: '#94a3b8', sw: 2.4 });
      s += P(`M${f(w - 10)},${f(h - 2)} L${f(w * 0.7)},6 M${f(w * 0.7)},${f(h - 2)} L${f(w - 10)},6`, { s: '#94a3b8', sw: 2.4 });
      const bh = h * 0.3;
      s += R(4, h * 0.28, w - 8, bh, { f: '#fef3c7', s: '#b45309', sw: 1.8 });
      const n = Math.max(3, Math.round(w / 18));
      for (let i = 0; i < n; i += 2) {
        const x = 4 + (w - 8) * (i / n);
        s += P(`M${f(x)},${f(h * 0.28 + bh)} L${f(x + (w - 8) / n)},${f(h * 0.28)}`, { s: '#f59e0b', sw: 4 });
      }
      s += R(4, h * 0.28, w - 8, bh, { f: 'none', s: '#b45309', sw: 1.8 });
      return s;
    },
  },
  {
    id: 'cone', name: 'Traffic Cone', cat: 'construction', kw: 'cone safety warning site', w: 26, h: 34, view: 'elev',
    draw: (w, h) => {
      let s = R(2, h - 6, w - 4, 5, { f: '#fed7aa', s: '#c2410c', sw: 1.5, rx: 2 });
      s += P(`M${f(w / 2)},3 L${f(w - 5)},${f(h - 6)} L5,${f(h - 6)} Z`, { f: '#f97316', s: '#c2410c', sw: 1.6, join: 'round' });
      s += P(`M${f(w * 0.34)},${f(h * 0.42)} L${f(w * 0.66)},${f(h * 0.42)} L${f(w * 0.72)},${f(h * 0.6)} L${f(w * 0.28)},${f(h * 0.6)} Z`, { f: PAPER, s: '#c2410c', sw: 1 });
      return s;
    },
  },
  {
    id: 'mixer', name: 'Concrete Mixer', cat: 'construction', kw: 'mixer concrete machine site drum', w: 70, h: 56, view: 'elev',
    draw: (w, h) => {
      let s = '';
      const cx = w * 0.46, cy = h * 0.4, r = Math.min(w, h) * 0.3;
      s += Ci(cx, cy, r, { f: '#e2e8f0', s: '#475569', sw: 2.2 });
      s += P(`M${f(cx - r * 0.7)},${f(cy + r * 0.5)} A${f(r)},${f(r)} 0 0 1 ${f(cx + r * 0.7)},${f(cy - r * 0.4)}`, { s: '#64748b', sw: 1.6 });
      s += P(`M${f(cx + r * 0.5)},${f(cy - r * 0.6)} L${f(w - 6)},${f(cy - r * 0.9)} L${f(w - 8)},${f(cy - r * 0.2)} Z`, { f: '#f59e0b', s: '#b45309', sw: 1.6, join: 'round' });
      s += P(`M${f(cx - r)},${f(cy + r * 0.6)} L8,${f(h - 12)} L${f(w - 14)},${f(h - 12)}`, { s: '#475569', sw: 2.4, join: 'round' });
      s += Ci(14, h - 7, 5.5, { f: '#334155', s: '#0f172a', sw: 1.6 });
      s += Ci(w - 20, h - 7, 5.5, { f: '#334155', s: '#0f172a', sw: 1.6 });
      return s;
    },
  },
  {
    id: 'kerb', name: 'Kerb / Paver Strip', cat: 'construction', kw: 'kerb paver block paving stone', w: 80, h: 22,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#cbd5e1', s: '#64748b', sw: 1.6 });
      const cols = Math.max(4, Math.round(w / 16));
      for (let i = 1; i < cols; i++) s += L((w / cols) * i, 0, (w / cols) * i, h, { s: '#94a3b8', sw: 1.2 });
      s += L(0, h / 2, w, h / 2, { s: '#94a3b8', sw: 1.1, dash: '6 4' });
      return s;
    },
  },
  {
    id: 'glasssheet', name: 'Glass Sheet', cat: 'construction', kw: 'glass sheet panel material finishing', w: 56, h: 40,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#e0f2fe', s: '#0284c7', sw: 1.8, rx: 2 });
      s += P(`M${f(w * 0.14)},${f(h - 6)} L${f(w * 0.44)},6 M${f(w * 0.44)},${f(h - 6)} L${f(w * 0.7)},6`, { s: '#7dd3fc', sw: 3 });
      s += R(2, 2, w - 4, h - 4, { f: 'none', s: '#bae6fd', sw: 1 });
      return s;
    },
  },
  {
    id: 'toolbox', name: 'Tool Box', cat: 'construction', kw: 'toolbox tools site maintenance', w: 50, h: 30, view: 'elev',
    draw: (w, h) => {
      let s = P(`M${f(w * 0.34)},6 Q${f(w / 2)},-2 ${f(w * 0.66)},6`, { s: '#64748b', sw: 2.2 });
      s += R(3, 8, w - 6, h - 11, { f: '#f59e0b', s: '#9a3412', sw: 1.8, rx: 2 });
      s += L(3, h * 0.44, w - 3, h * 0.44, { s: '#9a3412', sw: 1.4 });
      s += R(w / 2 - 5, h * 0.36, 10, 7, { f: '#fef3c7', s: '#9a3412', sw: 1.3, rx: 1.5 });
      return s;
    },
  },

  {
    id: 'paintbucket', name: 'Paint Bucket', cat: 'construction',
    kw: 'paint bucket tin colour distemper', w: 36, h: 42,
    draw: (w, h) => {
      let s = P('M' + f(w * 0.14) + ',' + f(h * 0.26) + ' L' + f(w * 0.86) + ',' + f(h * 0.26) + ' L' + f(w * 0.76) + ',' + f(h * 0.96) + ' L' + f(w * 0.24) + ',' + f(h * 0.96) + ' Z', { f: '#f1f5f9', s: INK, sw: 1.7 });
      s += R(w * 0.08, h * 0.14, w * 0.84, h * 0.14, { f: '#64748b', s: INK, sw: 1.4, rx: 2 });
      s += P('M' + f(w * 0.2) + ',' + f(h * 0.16) + ' Q' + f(w * 0.5) + ',' + f(-h * 0.08) + ' ' + f(w * 0.8) + ',' + f(h * 0.16), { f: 'none', s: INK, sw: 1.5 });
      s += R(w * 0.26, h * 0.44, w * 0.48, h * 0.2, { f: '#6366f1', s: '#4338ca', sw: 1.2, rx: 2 });
      return s;
    },
  },
  {
    id: 'tilepile', name: 'Tile Stack', cat: 'construction',
    kw: 'tile stack pile ceramic flooring vat', w: 60, h: 30,
    draw: (w, h) => {
      let s = '';
      const n = 4;
      for (let i = 0; i < n; i++) {
        const y = h - (i + 1) * (h / n) + 1;
        s += R(i * 2, y, w - i * 4, h / n - 2, { f: i % 2 ? '#f1f5f9' : '#e2e8f0', s: INK, sw: 1.3, rx: 1 });
      }
      return s;
    },
  },
  {
    id: 'wirespool', name: 'Wire Spool', cat: 'construction',
    kw: 'wire spool cable copper reel current', w: 50, h: 50,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, R1 = Math.min(w, h) * 0.44;
      const circ = (r, fill, st, sw) => P('M' + f(cx - r) + ',' + f(cy) + ' a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(2 * r) + ',0 a' + f(r) + ',' + f(r) + ' 0 1,0 ' + f(-2 * r) + ',0 Z', { f: fill, s: st, sw });
      let s = circ(R1, '#334155', '#0f172a', 1.6);
      s += circ(R1 * 0.62, '#f59e0b', '#b45309', 1.4);
      s += circ(R1 * 0.24, '#f1f5f9', INK, 1.4);
      s += L(cx + R1 * 0.9, cy + R1 * 0.4, w, h * 0.92, { s: '#b45309', sw: 2.2 });
      return s;
    },
  },
  /* ---------------- Mobile & Electronics Store ---------------- */
  {
    id: 'phonedisplay', name: 'Phone Display Stand', cat: 'mobile', kw: 'phone mobile display stand smartphone', w: 34, h: 48, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M${f(w * 0.5)},${f(h * 0.62)} L${f(w * 0.5)},${f(h - 8)}`, { s: '#94a3b8', sw: 2.4 });
      s += R(w * 0.2, h - 8, w * 0.6, 6, { f: '#e2e8f0', s: '#64748b', sw: 1.5, rx: 2 });
      s += R(w * 0.18, 3, w * 0.64, h * 0.6, { f: '#0f172b', s: '#334155', sw: 2, rx: 4 });
      s += R(w * 0.24, h * 0.1, w * 0.52, h * 0.44, { f: '#38bdf8', s: 'none', sw: 0, rx: 2 });
      s += L(w * 0.4, h * 0.56, w * 0.6, h * 0.56, { s: '#94a3b8', sw: 1.4 });
      if (label) s += lbl(w / 2, h * 0.3, label, Math.max(6, w * 0.2), '#e0f2fe', w * 0.5);
      return s;
    },
  },
  {
    id: 'pegboard', name: 'Accessory Pegboard', cat: 'mobile', kw: 'pegboard accessories wall hooks phone cases', w: 90, h: 70, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 1.8, rx: 3 });
      const gx = Math.max(6, w / 14), gy = Math.max(6, h / 10);
      for (let x = gx; x < w; x += gx) for (let y = gy; y < h; y += gy) s += Ci(x, y, 0.9, { f: SOFT, s: SOFT, sw: 0.6 });
      [[0.18, 0.2], [0.46, 0.16], [0.74, 0.22]].forEach(([px, py], i) => {
        const cw = w * 0.18, ch = h * 0.34;
        s += R(w * px, h * py, cw, ch, { f: ['#dbeafe', '#fce7f3', '#dcfce7'][i], s: '#475569', sw: 1.4, rx: 3 });
        s += L(w * px + cw / 2, h * py - 4, w * px + cw / 2, h * py, { s: '#64748b', sw: 1.4 });
      });
      s += R(w * 0.14, h * 0.66, w * 0.72, h * 0.2, { f: '#eef2ff', s: '#6366f1', sw: 1.4, rx: 3 });
      s += lbl(w / 2, h * 0.76, label || 'ACCESSORIES', Math.max(7, h * 0.12), '#4338ca', w * 0.66);
      return s;
    },
  },
  {
    id: 'accessoryrack', name: 'Accessory Spinner', cat: 'mobile', kw: 'spinner rack accessories floor stand cases', w: 44, h: 44,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 2;
      let s = Ci(cx, cy, r, { f: '#f8fafc', s: INK, sw: 1.8 });
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        s += L(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, { s: MID, sw: 1.3 });
      }
      s += Ci(cx, cy, r * 0.28, { f: '#e0f2fe', s: '#0284c7', sw: 1.5 });
      [[0.5, 0.25], [0.75, 0.5], [0.5, 0.75], [0.25, 0.5]].forEach(([px, py]) => {
        s += R(w * px - 4, h * py - 5, 8, 10, { f: '#fce7f3', s: '#be185d', sw: 1.2, rx: 1.5 });
      });
      return s;
    },
  },
  {
    id: 'chargingcounter', name: 'Charging Counter', cat: 'mobile', kw: 'charging counter phones cable display', w: 90, h: 34,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#e2e8f0', s: INK, sw: 1.8, rx: 3 });
      s += R(3, 3, w - 6, h - 6, { f: '#f8fafc', s: SOFT, sw: 1 });
      const n = Math.max(3, Math.floor((w - 12) / 16));
      for (let i = 0; i < n; i++) {
        const x = 8 + i * ((w - 16) / n);
        s += R(x, h * 0.24, 10, h * 0.5, { f: '#0f172b', s: '#334155', sw: 1.4, rx: 1.5 });
        s += P(`M${f(x + 5)},${f(h * 0.74)} Q${f(x + 9)},${f(h * 0.9)} ${f(x + 13)},${f(h * 0.66)}`, { s: '#64748b', sw: 1.2 });
        s += L(x + 3, h * 0.34, x + 7, h * 0.34, { s: '#38bdf8', sw: 1.2 });
      }
      return s;
    },
  },
  {
    id: 'repairbench', name: 'Repair Bench', cat: 'mobile', kw: 'repair bench service tools screen fix', w: 96, h: 44, view: 'elev',
    draw: (w, h) => {
      let s = R(2, h * 0.42, w - 4, h * 0.16, { f: '#cbd5e1', s: INK, sw: 1.7 });
      s += R(6, h * 0.58, w * 0.3, h * 0.36, { f: '#e2e8f0', s: INK, sw: 1.5 });
      s += R(6 + w * 0.02, h * 0.64, w * 0.26, h * 0.1, { f: PAPER, s: MID, sw: 1.1 });
      s += R(6 + w * 0.02, h * 0.78, w * 0.26, h * 0.1, { f: PAPER, s: MID, sw: 1.1 });
      s += R(w - 34, h * 0.58, 28, h * 0.36, { f: '#e2e8f0', s: INK, sw: 1.5 });
      /* phone under lamp + tools */
      s += R(w * 0.44, h * 0.2, 16, h * 0.22, { f: '#0f172b', s: '#334155', sw: 1.5, rx: 2 });
      s += L(w * 0.6, h * 0.1, w * 0.66, h * 0.4, { s: '#f59e0b', sw: 2.2 });
      s += Ci(w * 0.67, h * 0.08, 3.5, { f: '#fef3c7', s: '#f59e0b', sw: 1.3 });
      s += L(w * 0.16, h * 0.3, w * 0.26, h * 0.4, { s: '#64748b', sw: 2.2, cap: 'round' });
      s += L(w * 0.3, h * 0.34, w * 0.36, h * 0.4, { s: '#64748b', sw: 2.2, cap: 'round' });
      return s;
    },
  },
  {
    id: 'simkiosk', name: 'SIM / Recharge Kiosk', cat: 'mobile', kw: 'sim kiosk recharge counter small booth', w: 54, h: 44,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#eef2ff', s: '#4f46e5', sw: 1.9, rx: 5 });
      s += R(5, 5, w - 10, h - 10, { f: PAPER, s: '#a5b4fc', sw: 1.1, rx: 3 });
      s += lbl(w / 2, h * 0.4, label || 'SIM · RECHARGE', Math.max(7, h * 0.16), '#4338ca', w - 14);
      s += R(w * 0.24, h * 0.56, w * 0.52, h * 0.24, { f: '#e0f2fe', s: '#0284c7', sw: 1.3, rx: 2 });
      return s;
    },
  },
  {
    id: 'tvwall', name: 'TV Display Wall', cat: 'mobile', kw: 'tv wall screens electronics display led', w: 110, h: 66, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#f1f5f9', s: INK, sw: 1.8 });
      const cols = 3, rows = 2, pad = 5;
      const tw = (w - pad * (cols + 1)) / cols, th = (h - pad * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = pad + c * (tw + pad), y = pad + r * (th + pad);
        s += R(x, y, tw, th, { f: '#0f172b', s: '#334155', sw: 1.6, rx: 2 });
        s += R(x + 2, y + 2, tw - 4, th - 4, { f: r === 0 && c === 1 ? '#38bdf8' : '#1e293b', s: 'none', sw: 0, rx: 1 });
      }
      if (label) s += lbl(w / 2, h - 1, label, Math.max(7, h * 0.1), '#475569', w - 10);
      return s;
    },
  },
  {
    id: 'laptopshelf', name: 'Laptop Shelf', cat: 'mobile', kw: 'laptop shelf display electronics mac', w: 90, h: 40, view: 'elev',
    draw: (w, h) => {
      let s = R(2, h * 0.72, w - 4, h * 0.2, { f: '#e2e8f0', s: INK, sw: 1.7 });
      const n = Math.max(2, Math.floor((w - 12) / 30));
      for (let i = 0; i < n; i++) {
        const x = 8 + i * ((w - 16) / n);
        const lw = Math.min(26, (w - 16) / n - 4);
        s += P(`M${f(x)},${f(h * 0.72)} L${f(x + 3)},${f(h * 0.22)} L${f(x + lw - 3)},${f(h * 0.22)} L${f(x + lw)},${f(h * 0.72)} Z`, { f: '#f8fafc', s: '#475569', sw: 1.6, join: 'round' });
        s += R(x + 5, h * 0.28, lw - 10, h * 0.34, { f: '#38bdf8', s: 'none', sw: 0, rx: 1 });
        s += L(x - 2, h * 0.72, x + lw + 2, h * 0.72, { s: '#94a3b8', sw: 2.4 });
      }
      return s;
    },
  },
  {
    id: 'appliance', name: 'Washing Machine', cat: 'mobile', kw: 'washing machine appliance electronics home', w: 46, h: 54, view: 'elev',
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: '#f8fafc', s: INK, sw: 2, rx: 3 });
      s += R(6, 6, w - 12, h * 0.16, { f: '#e2e8f0', s: MID, sw: 1.2, rx: 2 });
      s += Ci(w * 0.3, h * 0.56, Math.min(w, h) * 0.24, { f: '#e0f2fe', s: '#475569', sw: 2 });
      s += Ci(w * 0.3, h * 0.56, Math.min(w, h) * 0.15, { f: '#bae6fd', s: '#0284c7', sw: 1.3 });
      s += Ci(w * 0.74, h * 0.14, 2.4, { f: '#4ade80', s: '#166534', sw: 1 });
      s += L(w * 0.6, h * 0.14, w * 0.9, h * 0.14, { s: MID, sw: 1.4 });
      s += L(w * 0.6, h * 0.3, w - 8, h * 0.3, { s: SOFT, sw: 1.3 });
      return s;
    },
  },
  {
    id: 'refrigerator', name: 'Refrigerator', cat: 'mobile', kw: 'fridge refrigerator appliance electronics home', w: 48, h: 76, view: 'elev',
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: '#f8fafc', s: INK, sw: 2, rx: 4 });
      s += L(4, h * 0.36, w - 4, h * 0.36, { s: INK, sw: 1.8 });
      s += L(w * 0.78, h * 0.1, w * 0.78, h * 0.3, { s: '#64748b', sw: 2.6, cap: 'round' });
      s += L(w * 0.78, h * 0.44, w * 0.78, h * 0.78, { s: '#64748b', sw: 2.6, cap: 'round' });
      s += R(6, h * 0.42, w * 0.4, h * 0.2, { f: '#eef2ff', s: SOFT, sw: 1, rx: 2 });
      s += Ci(w * 0.2, h * 0.88, 2, { f: '#38bdf8', s: '#0284c7', sw: 1 });
      return s;
    },
  },

  /* ---------------- Sign Board Types ---------------- */
  {
    id: 'neonboard', name: 'Neon Sign', cat: 'signage', kw: 'neon sign glow tube led script', w: 110, h: 46, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#1e1b4b', s: '#312e81', sw: 2, rx: 7 });
      s += P(`M${f(w * 0.1)},${f(h * 0.62)} Q${f(w * 0.2)},${f(h * 0.2)} ${f(w * 0.32)},${f(h * 0.55)} T${f(w * 0.54)},${f(h * 0.5)} T${f(w * 0.76)},${f(h * 0.45)} T${f(w * 0.92)},${f(h * 0.5)}`, { s: '#f472b6', sw: 3.2, cap: 'round' });
      s += P(`M${f(w * 0.1)},${f(h * 0.62)} Q${f(w * 0.2)},${f(h * 0.2)} ${f(w * 0.32)},${f(h * 0.55)} T${f(w * 0.54)},${f(h * 0.5)} T${f(w * 0.76)},${f(h * 0.45)} T${f(w * 0.92)},${f(h * 0.5)}`, { s: '#fbcfe8', sw: 1.2, cap: 'round' });
      s += lbl(w / 2, h * 0.82, label || 'OPEN', Math.max(8, h * 0.24), '#f472b6', w - 16);
      [[0.08, 0.16], [0.92, 0.16], [0.08, 0.86], [0.92, 0.86]].forEach(([px, py]) => {
        s += Ci(w * px, h * py, 2, { f: '#fef08a', s: '#facc15', sw: 1 });
      });
      return s;
    },
  },
  {
    id: 'bladesign', name: 'Blade Sign (Projecting)', cat: 'signage', kw: 'blade sign projecting hanging bracket shop', w: 74, h: 78, view: 'elev',
    draw: (w, h, label) => {
      let s = L(4, 6, w * 0.5, 6, { s: '#475569', sw: 3, cap: 'round' });
      s += L(4, 6, 4, 20, { s: '#475569', sw: 3, cap: 'round' });
      s += P(`M${f(w * 0.16)},6 L${f(w * 0.16)},14 M${f(w * 0.44)},6 L${f(w * 0.44)},14`, { s: '#64748b', sw: 1.6 });
      s += R(w * 0.1, 14, w * 0.44, h - 24, { f: '#0f172b', s: '#0f172a', sw: 2, rx: 6 });
      s += R(w * 0.14, 18, w * 0.36, h - 32, { f: 'none', s: '#38bdf8', sw: 1.2, rx: 4 });
      s += lbl(w * 0.32, h * 0.44, label || 'CAFE', Math.max(8, w * 0.2), '#7dd3fc', w * 0.34);
      s += P(`M${f(w * 0.54)},${f(h * 0.5)} L${f(w * 0.62)},${f(h * 0.5)}`, { s: '#94a3b8', sw: 1.4 });
      s += R(w * 0.62, h * 0.3, w * 0.3, h * 0.4, { f: '#f8fafc', s: INK, sw: 1.6, rx: 3 });
      s += lbl(w * 0.77, h * 0.5, label || 'SHOP', Math.max(7, w * 0.24), '#334155', w * 0.28);
      return s;
    },
  },
  {
    id: 'pylon', name: 'Pylon / Totem Sign', cat: 'signage', kw: 'pylon totem tall sign monument directory', w: 56, h: 130, view: 'elev',
    draw: (w, h, label) => {
      let s = R(w * 0.28, h * 0.1, w * 0.44, h * 0.82, { f: '#e2e8f0', s: '#475569', sw: 2, rx: 4 });
      s += R(w * 0.1, h - 12, w * 0.8, 10, { f: '#94a3b8', s: '#475569', sw: 1.7, rx: 2 });
      s += R(w * 0.33, h * 0.14, w * 0.34, h * 0.3, { f: '#0f172b', s: '#0f172a', sw: 1.6, rx: 3 });
      s += lbl(w / 2, h * 0.26, label || 'BRAND', Math.max(8, w * 0.3), '#fde68a', w * 0.3);
      const rows = 4;
      for (let i = 0; i < rows; i++) {
        const y = h * 0.5 + i * (h * 0.09);
        s += R(w * 0.34, y, w * 0.32, h * 0.06, { f: PAPER, s: MID, sw: 1.1, rx: 1.5 });
      }
      s += P(`M${f(w * 0.4)},${f(h * 0.47)} L${f(w * 0.6)},${f(h * 0.47)}`, { s: '#64748b', sw: 1.4 });
      return s;
    },
  },
  {
    id: 'wayfinding', name: 'Wayfinding Sign', cat: 'signage', kw: 'wayfinding direction arrow sign post directions', w: 96, h: 76, view: 'elev',
    draw: (w, h, label) => {
      let s = L(w / 2, h * 0.5, w / 2, h - 4, { s: '#64748b', sw: 3.4 });
      s += P(`M${f(w * 0.3)},${f(h - 4)} L${f(w * 0.7)},${f(h - 4)}`, { s: '#475569', sw: 3.4, cap: 'round' });
      s += R(w * 0.06, 4, w * 0.88, h * 0.4, { f: '#ecfdf5', s: '#047857', sw: 2, rx: 4 });
      s += P(`M${f(w * 0.14)},${f(h * 0.24)} L${f(w * 0.3)},${f(h * 0.12)} L${f(w * 0.3)},${f(h * 0.2)} L${f(w * 0.5)},${f(h * 0.2)} L${f(w * 0.5)},${f(h * 0.28)} L${f(w * 0.3)},${f(h * 0.28)} L${f(w * 0.3)},${f(h * 0.36)} Z`, { f: '#047857', s: '#065f46', sw: 1.2, join: 'round' });
      s += lbl(w * 0.68, h * 0.25, label || 'EXIT', Math.max(8, w * 0.2), '#065f46', w * 0.34);
      return s;
    },
  },
  {
    id: 'directory', name: 'Directory Board', cat: 'signage', kw: 'directory board listing floors building tenants', w: 78, h: 96, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 2, rx: 4 });
      s += R(4, 4, w - 8, h * 0.14, { f: '#1e293b', s: 'none', sw: 0, rx: 3 });
      s += lbl(w / 2, h * 0.1, label || 'DIRECTORY', Math.max(8, h * 0.1), '#f8fafc', w - 14);
      const rows = 6;
      for (let i = 0; i < rows; i++) {
        const y = h * 0.24 + i * (h * 0.115);
        s += L(8, y, w * 0.4, y, { s: '#334155', sw: 2.4 });
        s += L(w * 0.5, y, w - 10, y, { s: SOFT, sw: 2 });
        s += Ci(w - 7, y - 3, 2, { f: '#6366f1', s: '#4f46e5', sw: 0.9 });
      }
      return s;
    },
  },
  {
    id: 'rooftopletters', name: 'Rooftop Letters', cat: 'signage', kw: 'rooftop letters big brand roof sign structure', w: 130, h: 66, view: 'elev',
    draw: (w, h, label) => {
      let s = '';
      const baseY = h * 0.86;
      s += L(4, baseY, w - 4, baseY, { s: '#64748b', sw: 2.6 });
      const cols = Math.max(4, Math.round(w / 16));
      for (let i = 0; i <= cols; i++) {
        const x = 4 + (w - 8) * (i / cols);
        s += L(x, baseY, x + (i % 2 ? 6 : -6), h * 0.6, { s: '#cbd5e1', sw: 1.3 });
      }
      s += L(4, h * 0.6, w - 4, h * 0.6, { s: '#94a3b8', sw: 1.6 });
      s += lbl(w / 2, h * 0.44, label || 'BRAND NAME', Math.max(14, h * 0.42), '#dc2626', w - 16);
      s += L(w * 0.1, baseY + 4, w * 0.1, h - 2, { s: '#475569', sw: 3 });
      s += L(w * 0.9, baseY + 4, w * 0.9, h - 2, { s: '#475569', sw: 3 });
      return s;
    },
  },
  {
    id: 'menuboard', name: 'Menu Board', cat: 'signage', kw: 'menu board restaurant cafe food pricing', w: 110, h: 74, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172b', s: '#020617', sw: 2.4, rx: 5 });
      s += R(5, 5, w - 10, h * 0.18, { f: '#1e293b', s: '#334155', sw: 1.1, rx: 3 });
      s += lbl(w / 2, h * 0.13, label || 'MENU', Math.max(9, h * 0.13), '#fde68a', w - 20);
      const rows = 4;
      for (let i = 0; i < rows; i++) {
        const y = h * 0.36 + i * (h * 0.15);
        s += L(10, y, w * 0.55, y, { s: '#e2e8f0', sw: 2.6 });
        s += L(w * 0.62, y, w - 12, y, { s: '#fbbf24', sw: 2.6 });
      }
      return s;
    },
  },
  {
    id: 'chalkboard', name: 'Chalkboard Sign', cat: 'signage', kw: 'chalkboard slate chalk cafe specials board', w: 84, h: 64, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#92400e', s: '#78350f', sw: 2.6, rx: 4 });
      s += R(5, 5, w - 10, h - 10, { f: '#1c1917', s: '#44403c', sw: 1.4, rx: 3 });
      s += lbl(w / 2, h * 0.32, label || 'TODAY SPECIAL', Math.max(9, h * 0.16), '#fef9c3', w - 24);
      s += P(`M${f(w * 0.16)},${f(h * 0.5)} Q${f(w * 0.3)},${f(h * 0.42)} ${f(w * 0.44)},${f(h * 0.5)} T${f(w * 0.72)},${f(h * 0.48)}`, { s: '#a5f3fc', sw: 1.8, cap: 'round' });
      s += L(w * 0.2, h * 0.66, w * 0.5, h * 0.66, { s: '#e7e5e4', sw: 2, cap: 'round' });
      s += L(w * 0.58, h * 0.66, w * 0.68, h * 0.66, { s: '#fca5a5', sw: 2, cap: 'round' });
      s += L(w * 0.2, h * 0.78, w * 0.42, h * 0.78, { s: '#d6d3d1', sw: 2, cap: 'round' });
      return s;
    },
  },

  /* ---------------- Interior Furniture ---------------- */
  {
    id: 'bed', name: 'Double Bed', cat: 'furniture', kw: 'bed double mattress bedroom sleep', w: 96, h: 120,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 1.9, rx: 4 });
      s += R(4, 4, w - 8, h * 0.2, { f: '#e2e8f0', s: MID, sw: 1.4, rx: 4 });
      s += R(w * 0.1, 7, w * 0.36, h * 0.14, { f: PAPER, s: SOFT, sw: 1.3, rx: 5 });
      s += R(w * 0.54, 7, w * 0.36, h * 0.14, { f: PAPER, s: SOFT, sw: 1.3, rx: 5 });
      s += R(4, h * 0.3, w - 8, h * 0.66, { f: '#dbeafe', s: '#2563eb', sw: 1.5, rx: 4 });
      s += L(4, h * 0.42, w - 4, h * 0.42, { s: '#93c5fd', sw: 1.4 });
      s += R(0, h - 8, w, 8, { f: '#e2e8f0', s: INK, sw: 1.5, rx: 2 });
      return s;
    },
  },
  {
    id: 'bunkbed', name: 'Bunk Bed', cat: 'furniture', kw: 'bunk bed kids double layer', w: 110, h: 76, view: 'elev',
    draw: (w, h) => {
      let s = '';
      const m = 6, lw = 8;
      s += L(m, 4, m, h - 4, { s: '#92400e', sw: 3 });
      s += L(w - m, 4, w - m, h - 4, { s: '#92400e', sw: 3 });
      s += R(m, h * 0.14, w - 2 * m, h * 0.2, { f: '#dbeafe', s: '#2563eb', sw: 1.7, rx: 3 });
      s += R(m, h * 0.6, w - 2 * m, h * 0.2, { f: '#dbeafe', s: '#2563eb', sw: 1.7, rx: 3 });
      s += R(m + 3, h * 0.16, w * 0.2, h * 0.1, { f: PAPER, s: SOFT, sw: 1.2, rx: 4 });
      s += R(m + 3, h * 0.62, w * 0.2, h * 0.1, { f: PAPER, s: SOFT, sw: 1.2, rx: 4 });
      s += L(m, h * 0.4, w - m, h * 0.4, { s: '#78350f', sw: 2.4 });
      /* ladder */
      const lx = w - m - lw;
      s += L(lx, h * 0.36, lx, h - 4, { s: '#a16207', sw: 2.2 });
      s += L(lx + 7, h * 0.36, lx + 7, h - 4, { s: '#a16207', sw: 2.2 });
      for (let i = 1; i <= 3; i++) s += L(lx, h * 0.4 + i * h * 0.14, lx + 7, h * 0.4 + i * h * 0.14, { s: '#a16207', sw: 1.8 });
      return s;
    },
  },
  {
    id: 'wardrobe', name: 'Wardrobe', cat: 'furniture', kw: 'wardrobe closet almirah storage bedroom', w: 100, h: 44,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5f1eb', s: '#78350f', sw: 1.9, rx: 2 });
      s += L(w / 2, 3, w / 2, h - 3, { s: '#92400e', sw: 1.6 });
      s += L(w * 0.25, 3, w * 0.25, h - 3, { s: '#d6c9b4', sw: 1.3 });
      s += L(w * 0.75, 3, w * 0.75, h - 3, { s: '#d6c9b4', sw: 1.3 });
      s += L(w / 2 - 5, h * 0.5, w / 2 - 5, h * 0.66, { s: '#44403c', sw: 2.4, cap: 'round' });
      s += L(w / 2 + 5, h * 0.5, w / 2 + 5, h * 0.66, { s: '#44403c', sw: 2.4, cap: 'round' });
      return s;
    },
  },
  {
    id: 'tvunit', name: 'TV Unit + Console', cat: 'furniture', kw: 'tv unit console media cabinet living', w: 110, h: 56, view: 'elev',
    draw: (w, h) => {
      let s = R(w * 0.16, 2, w * 0.68, h * 0.5, { f: '#0f172b', s: '#334155', sw: 2, rx: 2 });
      s += R(w * 0.19, 5, w * 0.62, h * 0.5 - 6, { f: '#1e293b', s: 'none', sw: 0, rx: 1 });
      s += lbl(w * 0.5, h * 0.3, 'TV', Math.max(8, h * 0.16), '#38bdf8', w * 0.4);
      s += R(4, h * 0.6, w - 8, h * 0.34, { f: '#e7e5e4', s: '#78350f', sw: 1.8, rx: 2 });
      s += L(w * 0.36, h * 0.62, w * 0.36, h * 0.92, { s: '#a8a29e', sw: 1.3 });
      s += L(w * 0.64, h * 0.62, w * 0.64, h * 0.92, { s: '#a8a29e', sw: 1.3 });
      s += L(w * 0.08, h * 0.78, w * 0.3, h * 0.78, { s: '#57534e', sw: 2, cap: 'round' });
      s += L(w * 0.7, h * 0.78, w * 0.92, h * 0.78, { s: '#57534e', sw: 2, cap: 'round' });
      return s;
    },
  },
  {
    id: 'coffeetable', name: 'Coffee Table', cat: 'furniture', kw: 'coffee table centre living low', w: 70, h: 46,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5f1eb', s: '#78350f', sw: 1.9, rx: 6 });
      s += R(5, 5, w - 10, h - 10, { f: 'none', s: '#d6c9b4', sw: 1.3, rx: 4 });
      s += Ci(w / 2, h / 2, Math.min(w, h) * 0.14, { f: '#fef3c7', s: '#b45309', sw: 1.3 });
      return s;
    },
  },
  {
    id: 'armchair', name: 'Armchair', cat: 'furniture', kw: 'armchair lounge chair single seating', w: 56, h: 56,
    draw: (w, h) => {
      let s = R(4, 4, w - 8, h - 8, { f: '#e0f2fe', s: '#0369a1', sw: 1.9, rx: 8 });
      s += R(10, 10, w - 20, h * 0.42, { f: '#bae6fd', s: '#0284c7', sw: 1.5, rx: 6 });
      s += R(4, h * 0.5, w - 8, h * 0.34, { f: '#e0f2fe', s: '#0369a1', sw: 1.5, rx: 5 });
      s += R(4, 4, 8, h - 8, { f: '#38bdf8', s: '#0369a1', sw: 1.5, rx: 4 });
      s += R(w - 12, 4, 8, h - 8, { f: '#38bdf8', s: '#0369a1', sw: 1.5, rx: 4 });
      return s;
    },
  },
  {
    id: 'nightstand', name: 'Nightstand', cat: 'furniture', kw: 'nightstand bedside table drawer bedroom', w: 34, h: 30,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5f1eb', s: '#78350f', sw: 1.8, rx: 2 });
      s += L(3, h * 0.5, w - 3, h * 0.5, { s: '#a8a29e', sw: 1.3 });
      s += Ci(w / 2, h * 0.26, 2.2, { f: '#b45309', s: '#78350f', sw: 1 });
      s += Ci(w / 2, h * 0.74, 2.2, { f: '#b45309', s: '#78350f', sw: 1 });
      return s;
    },
  },
  {
    id: 'dresser', name: 'Dresser / Chest', cat: 'furniture', kw: 'dresser chest drawers storage bedroom', w: 74, h: 62, view: 'elev',
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: '#f5f1eb', s: '#78350f', sw: 1.9, rx: 3 });
      const rows = 4, pad = 4;
      const dh = (h - 8 - pad * (rows + 1)) / rows;
      for (let i = 0; i < rows; i++) {
        const y = 4 + pad + i * (dh + pad);
        s += R(6, y, w - 12, dh, { f: PAPER, s: '#a8a29e', sw: 1.3, rx: 2 });
        s += L(w / 2 - 7, y + dh / 2, w / 2 + 7, y + dh / 2, { s: '#57534e', sw: 2.2, cap: 'round' });
      }
      s += L(8, h - 2, 8, h + 2, { s: '#78350f', sw: 2.4 });
      s += L(w - 8, h - 2, w - 8, h + 2, { s: '#78350f', sw: 2.4 });
      return s;
    },
  },
  {
    id: 'barstool', name: 'Bar Stool', cat: 'furniture', kw: 'bar stool high seat counter cafe', w: 32, h: 32,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2;
      let s = Ci(cx, cy, Math.min(w, h) / 2 - 2, { f: '#fef3c7', s: '#92400e', sw: 1.8 });
      s += Ci(cx, cy, Math.min(w, h) * 0.3, { f: 'none', s: '#b45309', sw: 1.3 });
      s += Ci(cx, cy, 2.4, { f: '#92400e', s: '#78350f', sw: 1.2 });
      return s;
    },
  },
  {
    id: 'bench', name: 'Bench', cat: 'furniture', kw: 'bench seat waiting long outdoor', w: 90, h: 30,
    draw: (w, h) => {
      let s = R(0, 4, w, h - 8, { f: '#f5f1eb', s: '#78350f', sw: 1.8, rx: 3 });
      const slats = 3;
      for (let i = 1; i < slats; i++) s += L(3, 4 + (h - 8) * (i / slats), w - 3, 4 + (h - 8) * (i / slats), { s: '#d6c9b4', sw: 1.3 });
      s += L(6, h - 4, 6, h + 2, { s: '#57534e', sw: 2.6 });
      s += L(w - 6, h - 4, w - 6, h + 2, { s: '#57534e', sw: 2.6 });
      return s;
    },
  },
  {
    id: 'curtain', name: 'Curtain', cat: 'furniture', kw: 'curtain drapes window cloth folds', w: 70, h: 90, view: 'elev',
    draw: (w, h) => {
      let s = L(0, 4, w, 4, { s: '#475569', sw: 3, cap: 'round' });
      s += Ci(4, 4, 3, { f: '#94a3b8', s: '#475569', sw: 1.3 });
      s += Ci(w - 4, 4, 3, { f: '#94a3b8', s: '#475569', sw: 1.3 });
      const folds = Math.max(4, Math.round(w / 12));
      for (let i = 0; i < folds; i++) {
        const x = 6 + (w - 12) * (i / (folds - 1));
        const sway = (i % 2 ? 4 : -4);
        s += P(`M${f(x)},7 Q${f(x + sway)},${f(h * 0.5)} ${f(x + sway * 1.4)},${f(h - 3)}`, { s: i % 2 ? '#7c3aed' : '#a78bfa', sw: i % 2 ? 2.6 : 1.8, cap: 'round' });
      }
      s += P(`M6,7 Q${f(w / 2)},${f(h * 0.2)} ${f(w - 6)},7`, { s: '#c4b5fd', sw: 1.4 });
      return s;
    },
  },
  {
    id: 'bookcase', name: 'Bookcase', cat: 'furniture', kw: 'bookcase bookshelf books shelf library', w: 84, h: 92, view: 'elev',
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5f1eb', s: '#78350f', sw: 2, rx: 2 });
      const shelves = 4, sh = (h - 6) / shelves;
      const bookCols = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed', '#db2777'];
      for (let i = 0; i < shelves; i++) {
        const y = 3 + i * sh;
        if (i > 0) s += L(3, y, w - 3, y, { s: '#a8a29e', sw: 2 });
        let x = 6;
        let bi = 0;
        while (x < w - 10) {
          const bw2 = 4 + ((i * 7 + bi * 3) % 5);
          const bh2 = sh * (0.55 + ((i + bi) % 3) * 0.12);
          if (x + bw2 > w - 6) break;
          s += R(x, y + sh - bh2 - 2, bw2, bh2, { f: bookCols[(i + bi) % bookCols.length], s: 'none', sw: 0 });
          x += bw2 + 1.5;
          bi++;
        }
      }
      s += R(0, 0, w, h, { f: 'none', s: '#78350f', sw: 2, rx: 2 });
      return s;
    },
  },

  /* ---------------- Branding & Fabrication ---------------- */
  {
    id: 'vinylwrap', name: 'Vinyl Wrap Sheet', cat: 'ads', kw: 'vinyl wrap sheet material print branding', w: 76, h: 52,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#fdf4ff', s: '#a21caf', sw: 1.8, rx: 2 });
      s += P(`M${f(w * 0.62)},2 L${f(w - 2)},2 L${f(w - 2)},${f(h * 0.42)} Z`, { f: '#fae8ff', s: '#a21caf', sw: 1.4, join: 'round' });
      s += P(`M${f(w * 0.62)},2 L${f(w - 2)},${f(h * 0.42)}`, { s: '#d946ef', sw: 1.3 });
      s += P(`M8,${f(h * 0.7)} Q${f(w * 0.3)},${f(h * 0.5)} ${f(w * 0.55)},${f(h * 0.72)} T${f(w * 0.92)},${f(h * 0.66)}`, { s: '#c026d3', sw: 2.4, cap: 'round' });
      s += L(8, h * 0.28, w * 0.5, h * 0.28, { s: '#f0abfc', sw: 3, cap: 'round' });
      return s;
    },
  },
  {
    id: 'pricetag', name: 'Price Tag', cat: 'ads', kw: 'price tag hang label retail offer', w: 44, h: 34, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M10,4 L${f(w - 4)},${f(h / 2)} L10,${f(h - 4)} Z`, { f: '#fef9c3', s: '#ca8a04', sw: 1.8, join: 'round' });
      s += Ci(14, h / 2, 3, { f: PAPER, s: '#ca8a04', sw: 1.4 });
      s += P(`M11,${f(h / 2 - 3)} Q2,${f(h * 0.2)} 4,4`, { s: '#94a3b8', sw: 1.4 });
      s += lbl(w * 0.6, h / 2, label || '₹999', Math.max(8, h * 0.3), '#854d0e', w * 0.44);
      return s;
    },
  },
  {
    id: 'brochure', name: 'Brochure / Flyer', cat: 'ads', kw: 'brochure flyer leaflet print marketing paper', w: 64, h: 46,
    draw: (w, h) => {
      let s = R(2, 2, w - 4, h - 4, { f: PAPER, s: INK, sw: 1.7, rx: 2 });
      s += R(6, 6, w * 0.34, h - 12, { f: '#eef2ff', s: '#6366f1', sw: 1.3, rx: 1.5 });
      s += lbl(w * 0.23, h * 0.4, 'FLYER', Math.max(6, h * 0.14), '#4338ca', w * 0.3);
      const lines = 4;
      for (let i = 0; i < lines; i++) {
        const y = 10 + i * (h - 20) / (lines - 1);
        s += L(w * 0.46, y, w - 8, y, { s: i === 0 ? '#334155' : SOFT, sw: i === 0 ? 2.6 : 2 });
      }
      return s;
    },
  },
  {
    id: 'vehiclewrap', name: 'Vehicle Wrap (Van)', cat: 'ads', kw: 'vehicle wrap van car branding mobile advertising', w: 130, h: 64, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M6,${f(h * 0.72)} L6,${f(h * 0.34)} Q6,${f(h * 0.2)} 22,${f(h * 0.2)} L${f(w * 0.62)},${f(h * 0.2)} L${f(w * 0.78)},${f(h * 0.42)} L${f(w - 6)},${f(h * 0.46)} L${f(w - 6)},${f(h * 0.72)} Z`, { f: '#f8fafc', s: '#334155', sw: 2, join: 'round' });
      s += P(`M${f(w * 0.64)},${f(h * 0.24)} L${f(w * 0.75)},${f(h * 0.42)} L${f(w * 0.64)},${f(h * 0.42)} Z`, { f: '#bae6fd', s: '#334155', sw: 1.4, join: 'round' });
      s += R(w * 0.1, h * 0.3, w * 0.46, h * 0.3, { f: '#eef2ff', s: '#6366f1', sw: 1.4, rx: 3 });
      s += lbl(w * 0.33, h * 0.46, label || 'YOUR BRAND', Math.max(8, h * 0.16), '#4338ca', w * 0.42);
      s += Ci(w * 0.26, h * 0.74, h * 0.14, { f: '#334155', s: '#0f172a', sw: 1.7 });
      s += Ci(w * 0.26, h * 0.74, h * 0.06, { f: '#94a3b8', s: '#475569', sw: 1.2 });
      s += Ci(w * 0.78, h * 0.74, h * 0.14, { f: '#334155', s: '#0f172a', sw: 1.7 });
      s += Ci(w * 0.78, h * 0.74, h * 0.06, { f: '#94a3b8', s: '#475569', sw: 1.2 });
      return s;
    },
  },
  {
    id: 'brandedcup', name: 'Branded Cup', cat: 'ads', kw: 'branded cup paper cup merchandise logo', w: 36, h: 50, view: 'elev',
    draw: (w, h) => {
      let s = P(`M${f(w * 0.18)},${f(h * 0.2)} L${f(w * 0.1)},${f(h - 4)} L${f(w * 0.9)},${f(h - 4)} L${f(w * 0.82)},${f(h * 0.2)} Z`, { f: PAPER, s: '#64748b', sw: 1.8, join: 'round' });
      s += R(w * 0.12, h * 0.1, w * 0.76, h * 0.12, { f: '#e2e8f0', s: '#64748b', sw: 1.5, rx: 3 });
      s += R(w * 0.14, h * 0.4, w * 0.72, h * 0.26, { f: '#fee2e2', s: '#dc2626', sw: 1.3, rx: 2 });
      s += lbl(w / 2, h * 0.53, 'LOGO', Math.max(6, h * 0.1), '#b91c1c', w * 0.6);
      return s;
    },
  },
  {
    id: 'popdisplay', name: 'POP Display Stand', cat: 'ads', kw: 'pop display point purchase floor stand branding', w: 70, h: 110, view: 'elev',
    draw: (w, h, label) => {
      let s = P(`M${f(w * 0.3)},${f(h - 10)} L${f(w * 0.38)},${f(h * 0.55)} M${f(w * 0.7)},${f(h - 10)} L${f(w * 0.62)},${f(h * 0.55)}`, { s: '#64748b', sw: 2.6 });
      s += R(w * 0.18, h - 12, w * 0.64, 9, { f: '#cbd5e1', s: '#475569', sw: 1.6, rx: 3 });
      s += R(6, 6, w - 12, h * 0.52, { f: '#fff7ed', s: '#c2410c', sw: 2, rx: 4 });
      s += R(10, 10, w - 20, h * 0.14, { f: '#ea580c', s: 'none', sw: 0, rx: 3 });
      s += lbl(w / 2, h * 0.16, label || 'NEW', Math.max(8, h * 0.08), '#fff7ed', w - 26);
      s += lbl(w / 2, h * 0.36, 'OFFER', Math.max(9, h * 0.1), '#9a3412', w - 26);
      s += R(w * 0.2, h * 0.44, w * 0.6, h * 0.05, { f: '#fed7aa', s: 'none', sw: 0, rx: 2 });
      return s;
    },
  },

  /* ---------------- Decor & Fixtures (interior other) ---------------- */
  {
    id: 'chandelier', name: 'Chandelier', cat: 'decor', kw: 'chandelier lights fancy ceiling decor', w: 56, h: 56,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2;
      let s = Ci(cx, cy, Math.min(w, h) * 0.16, { f: '#fef3c7', s: '#b45309', sw: 1.7 });
      const arms = 6, r = Math.min(w, h) * 0.42;
      for (let i = 0; i < arms; i++) {
        const a = (Math.PI * 2 * i) / arms;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        s += L(cx, cy, x, y, { s: '#b45309', sw: 1.5 });
        s += Ci(x, y, 4, { f: '#fde68a', s: '#f59e0b', sw: 1.3 });
      }
      return s;
    },
  },
  {
    id: 'floorlamp', name: 'Floor Lamp', cat: 'decor', kw: 'floor lamp standing light decor', w: 34, h: 78, view: 'elev',
    draw: (w, h) => {
      let s = P(`M${f(w * 0.26)},4 L${f(w * 0.74)},4 L${f(w * 0.64)},${f(h * 0.3)} L${f(w * 0.36)},${f(h * 0.3)} Z`, { f: '#fef3c7', s: '#b45309', sw: 1.7, join: 'round' });
      s += L(w / 2, h * 0.3, w / 2, h - 8, { s: '#64748b', sw: 2.6 });
      s += P(`M${f(w * 0.24)},${f(h - 4)} Q${f(w / 2)},${f(h - 14)} ${f(w * 0.76)},${f(h - 4)} Z`, { f: '#e2e8f0', s: '#475569', sw: 1.6, join: 'round' });
      s += P(`M${f(w * 0.34)},${f(h * 0.34)} L${f(w * 0.24)},${f(h * 0.46)} M${f(w * 0.66)},${f(h * 0.34)} L${f(w * 0.76)},${f(h * 0.46)}`, { s: '#fde68a', sw: 1.6, cap: 'round' });
      return s;
    },
  },
  {
    id: 'walllamp', name: 'Wall Sconce', cat: 'decor', kw: 'wall lamp sconce light fixture', w: 40, h: 36, view: 'elev',
    draw: (w, h) => {
      let s = R(2, h * 0.2, 5, h * 0.4, { f: '#94a3b8', s: '#475569', sw: 1.5, rx: 1.5 });
      s += P(`M7,${f(h * 0.26)} L${f(w * 0.7)},${f(h * 0.14)} L${f(w * 0.7)},${f(h * 0.66)} L7,${f(h * 0.56)} Z`, { f: '#fef3c7', s: '#b45309', sw: 1.7, join: 'round' });
      s += P(`M${f(w * 0.74)},${f(h * 0.3)} L${f(w - 3)},${f(h * 0.2)} M${f(w * 0.74)},${f(h * 0.5)} L${f(w - 3)},${f(h * 0.6)}`, { s: '#fde68a', sw: 1.6, cap: 'round' });
      return s;
    },
  },
  {
    id: 'partition', name: 'Partition Screen', cat: 'decor', kw: 'partition screen divider folding privacy', w: 90, h: 26,
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f5f3ff', s: '#7c3aed', sw: 1.8, rx: 2 });
      const panels = Math.max(3, Math.round(w / 22));
      for (let i = 1; i < panels; i++) {
        const x = (w / panels) * i;
        s += L(x, 2, x + (i % 2 ? 3 : -3), h - 2, { s: '#a78bfa', sw: 1.5 });
      }
      s += R(0, 0, w, h, { f: 'none', s: '#7c3aed', sw: 1.8, rx: 2 });
      return s;
    },
  },
  {
    id: 'watercooler', name: 'Water Cooler', cat: 'decor', kw: 'water cooler dispenser drinking office', w: 40, h: 66, view: 'elev',
    draw: (w, h) => {
      let s = R(w * 0.16, h * 0.3, w * 0.68, h * 0.66, { f: '#f8fafc', s: INK, sw: 1.9, rx: 3 });
      s += P(`M${f(w * 0.3)},${f(h * 0.3)} L${f(w * 0.32)},${f(h * 0.08)} Q${f(w / 2)},${f(h * 0.02)} ${f(w * 0.68)},${f(h * 0.08)} L${f(w * 0.7)},${f(h * 0.3)} Z`, { f: '#bae6fd', s: '#0284c7', sw: 1.7, join: 'round' });
      s += L(w * 0.36, h * 0.14, w * 0.64, h * 0.14, { s: '#7dd3fc', sw: 1.4 });
      s += R(w * 0.26, h * 0.42, w * 0.48, h * 0.12, { f: '#e2e8f0', s: MID, sw: 1.2, rx: 2 });
      s += Ci(w * 0.36, h * 0.64, 3, { f: '#38bdf8', s: '#0284c7', sw: 1.2 });
      s += Ci(w * 0.64, h * 0.64, 3, { f: '#f87171', s: '#b91c1c', sw: 1.2 });
      s += R(w * 0.3, h * 0.76, w * 0.4, h * 0.12, { f: PAPER, s: SOFT, sw: 1.1, rx: 1.5 });
      return s;
    },
  },
  {
    id: 'cctv', name: 'CCTV Camera', cat: 'decor', kw: 'cctv camera security surveillance monitor', w: 54, h: 40, view: 'elev',
    draw: (w, h) => {
      let s = P(`M4,6 L16,6 L16,18 L4,18 Z`, { f: '#e2e8f0', s: '#475569', sw: 1.6, join: 'round' });
      s += P(`M16,7 L${f(w * 0.62)},${f(h * 0.3)} L${f(w * 0.62)},${f(h * 0.72)} L16,${f(h - 6)} Z`, { f: '#f8fafc', s: '#334155', sw: 1.8, join: 'round' });
      s += Ci(w * 0.66, h * 0.5, 5, { f: '#0f172b', s: '#334155', sw: 1.5 });
      s += Ci(w * 0.67, h * 0.48, 1.8, { f: '#38bdf8', s: 'none', sw: 0 });
      s += P(`M${f(w * 0.74)},${f(h * 0.36)} L${f(w - 4)},${f(h * 0.18)} M${f(w * 0.76)},${f(h * 0.5)} L${f(w - 3)},${f(h * 0.5)} M${f(w * 0.74)},${f(h * 0.64)} L${f(w - 4)},${f(h * 0.82)}`, { s: '#f59e0b', sw: 1.4, dash: '3 3', cap: 'round' });
      return s;
    },
  },
  {
    id: 'extinguisher', name: 'Fire Extinguisher', cat: 'decor', kw: 'fire extinguisher safety emergency red', w: 26, h: 54, view: 'elev',
    draw: (w, h) => {
      let s = R(w * 0.2, h * 0.24, w * 0.6, h * 0.7, { f: '#dc2626', s: '#991b1b', sw: 1.8, rx: 5 });
      s += R(w * 0.3, h * 0.1, w * 0.4, h * 0.16, { f: '#991b1b', s: '#7f1d1d', sw: 1.4, rx: 2 });
      s += L(w * 0.34, h * 0.1, w * 0.2, h * 0.06, { s: '#334155', sw: 2.2, cap: 'round' });
      s += P(`M${f(w * 0.7)},${f(h * 0.14)} Q${f(w + 4)},${f(h * 0.2)} ${f(w * 0.8)},${f(h * 0.36)}`, { s: '#334155', sw: 1.7 });
      s += R(w * 0.2, h * 0.46, w * 0.6, h * 0.14, { f: PAPER, s: 'none', sw: 0, rx: 1 });
      s += lbl(w / 2, h * 0.53, 'FIRE', Math.max(5.5, h * 0.07), '#991b1b', w * 0.56);
      return s;
    },
  },
  {
    id: 'ac', name: 'Split AC Unit', cat: 'decor', kw: 'ac air conditioner cooling hvac split', w: 74, h: 26, view: 'elev',
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: '#64748b', sw: 1.8, rx: 5 });
      s += R(4, 4, w - 8, h * 0.4, { f: '#f1f5f9', s: SOFT, sw: 1.1, rx: 3 });
      const vents = Math.max(4, Math.round(w / 12));
      for (let i = 0; i < vents; i++) {
        const x = 6 + (w - 12) * (i / (vents - 1));
        s += L(x, h * 0.6, x, h * 0.82, { s: '#cbd5e1', sw: 1.4 });
      }
      s += L(5, h * 0.54, w - 5, h * 0.54, { s: '#94a3b8', sw: 1.3 });
      s += Ci(w - 8, h * 0.24, 2.2, { f: '#4ade80', s: '#16a34a', sw: 1 });
      return s;
    },
  },
  /* ---- r25: brand mobile store kit (8 assets) ---- */
  {
    id: 'demotable', name: 'Demo Table', cat: 'mobile', kw: 'demo table phones try hands-on brand', w: 96, h: 44,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 1.9, rx: 7 });
      s += R(4, 4, w - 8, h - 8, { f: 'none', s: SOFT, sw: 1.1, rx: 5 });
      const cols = Math.max(4, Math.floor((w - 14) / 15));
      const pw = 9, ph = h * 0.3;
      for (let i = 0; i < cols; i++) {
        const x = 8 + i * ((w - 16 - pw) / Math.max(1, cols - 1));
        s += R(x, 6, pw, ph, { f: '#0f172b', s: '#334155', sw: 1.3, rx: 1.5 });
        s += R(x + 1.5, 7.5, pw - 3, ph - 3, { f: '#38bdf8', s: 'none', sw: 0, rx: 1 });
        s += Ci(x + pw / 2, 6 + ph + 3, 1.4, { f: '#94a3b8', s: '#64748b', sw: 0.9 });
      }
      s += lbl(w / 2, h * 0.72, label || 'DEMO', Math.max(7, h * 0.2), '#1d4ed8', w - 20);
      return s;
    },
  },
  {
    id: 'brandwall', name: 'Brand Logo Wall', cat: 'mobile', kw: 'brand wall logo backdrop experience store', w: 120, h: 72, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172b', s: '#020617', sw: 2.2, rx: 4 });
      const r = Math.min(h * 0.3, w * 0.1);
      s += Ci(w * 0.2, h * 0.46, r, { f: '#38bdf8', s: '#0ea5e9', sw: 2.4 });
      s += Ci(w * 0.2, h * 0.46, r * 0.55, { f: 'none', s: '#e0f2fe', sw: 1.6 });
      s += lbl(w * 0.62, h * 0.44, label || 'YOUR BRAND', Math.max(11, h * 0.24), '#f8fafc', w * 0.52);
      s += L(w * 0.4, h * 0.62, w * 0.86, h * 0.62, { s: '#38bdf8', sw: 2.4, cap: 'round' });
      s += lbl(w * 0.62, h * 0.8, 'EXPERIENCE STORE', Math.max(7, h * 0.12), '#94a3b8', w * 0.5);
      for (let i = 0; i < 3; i++) s += L(6 + i * 4, h - 6, w - 6, h - 6 - i * 0, { s: '#1e293b', sw: 1 });
      return s;
    },
  },
  {
    id: 'phonewall', name: 'Phone Boxes Wall', cat: 'mobile', kw: 'phone boxes wall shelves retail display packed', w: 110, h: 70, view: 'elev',
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f1f5f9', s: INK, sw: 2, rx: 3 });
      const shelves = 3, sh = (h - 6) / shelves;
      const boxCols = ['#dbeafe', '#fce7f3', '#dcfce7', '#fef3c7'];
      for (let i = 0; i < shelves; i++) {
        const y = 3 + i * sh;
        if (i > 0) s += L(3, y, w - 3, y, { s: '#94a3b8', sw: 2.2 });
        const n = Math.max(4, Math.floor((w - 10) / 18));
        const bw2 = (w - 8 - (n - 1) * 3) / n;
        for (let c = 0; c < n; c++) {
          const x = 4 + c * (bw2 + 3);
          s += R(x, y + 3, bw2, sh - 7, { f: boxCols[(i + c) % boxCols.length], s: '#64748b', sw: 1.2, rx: 1.5 });
          s += L(x + 2, y + sh * 0.45, x + bw2 - 2, y + sh * 0.45, { s: '#94a3b8', sw: 1 });
        }
      }
      return s;
    },
  },
  {
    id: 'accessorywall', name: 'Accessory Slatwall', cat: 'mobile', kw: 'accessory slatwall cases earphones hanging wall', w: 110, h: 70, view: 'elev',
    draw: (w, h) => {
      let s = R(0, 0, w, h, { f: '#f8fafc', s: INK, sw: 2, rx: 3 });
      const slats = Math.max(4, Math.round(h / 14));
      for (let i = 1; i < slats; i++) {
        const y = (h / slats) * i;
        s += L(3, y, w - 3, y, { s: '#e2e8f0', sw: 2.4 });
        s += L(3, y + 1.5, w - 3, y + 1.5, { s: '#cbd5e1', sw: 1 });
      }
      const rows = Math.max(2, slats - 1);
      const cols = Math.max(5, Math.floor((w - 10) / 16));
      const caseCols = ['#e0f2fe', '#fce7f3', '#fef9c3', '#dcfce7'];
      for (let r = 0; r < rows; r++) {
        const y = (h / slats) * (r + 1);
        const cw = Math.min(12, (w - 8) / cols - 3);
        for (let c = 0; c < cols; c++) {
          const x = 5 + c * ((w - 10) / cols);
          s += L(x + cw / 2, y - 4, x + cw / 2, y, { s: '#64748b', sw: 1.3 });
          s += R(x, y, cw, Math.min(11, h / slats - 6), { f: caseCols[(r + c) % caseCols.length], s: '#475569', sw: 1.1, rx: 2 });
        }
      }
      return s;
    },
  },
  {
    id: 'queuepost', name: 'Queue Stanchion', cat: 'mobile', kw: 'queue stanchion rope post line crowd', w: 30, h: 30,
    draw: (w, h) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 2;
      let s = Ci(cx, cy, r, { f: '#e2e8f0', s: '#475569', sw: 1.7 });
      s += Ci(cx, cy, r * 0.34, { f: '#94a3b8', s: '#475569', sw: 1.3 });
      s += P(`M${f(cx + r * 0.8)},${f(cy - r * 0.5)} Q${f(cx + r * 1.9)},${f(cy)} ${f(cx + r * 0.8)},${f(cy + r * 0.5)}`, { s: '#7c3aed', sw: 2, cap: 'round' });
      return s;
    },
  },
  {
    id: 'earbudsstand', name: 'Earbuds Demo Stand', cat: 'mobile', kw: 'earbuds pods gadget demo tether stand', w: 36, h: 46, view: 'elev',
    draw: (w, h) => {
      let s = P(`M${f(w * 0.5)},${f(h * 0.55)} L${f(w * 0.5)},${f(h - 8)}`, { s: '#94a3b8', sw: 2.2 });
      s += R(w * 0.22, h - 8, w * 0.56, 6, { f: '#e2e8f0', s: '#64748b', sw: 1.5, rx: 2 });
      s += R(w * 0.14, h * 0.1, w * 0.72, h * 0.44, { f: '#f8fafc', s: '#334155', sw: 1.7, rx: 4 });
      s += Ci(w * 0.36, h * 0.32, Math.min(w, h) * 0.1, { f: '#e0f2fe', s: '#0284c7', sw: 1.4 });
      s += Ci(w * 0.64, h * 0.32, Math.min(w, h) * 0.1, { f: '#e0f2fe', s: '#0284c7', sw: 1.4 });
      s += P(`M${f(w * 0.5)},${f(h * 0.54)} Q${f(w * 0.8)},${f(h * 0.66)} ${f(w * 0.5)},${f(h * 0.76)}`, { s: '#64748b', sw: 1.3, dash: '3 2' });
      return s;
    },
  },
  {
    id: 'brandposter', name: 'Backlit Brand Poster', cat: 'mobile', kw: 'backlit poster light box brand tall panel', w: 60, h: 96, view: 'elev',
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#0f172b', s: '#38bdf8', sw: 2.4, rx: 4 });
      s += R(5, 5, w - 10, h * 0.5, { f: '#1e293b', s: 'none', sw: 0, rx: 3 });
      s += P(`M${f(w * 0.2)},${f(h * 0.42)} L${f(w * 0.42)},${f(h * 0.18)} L${f(w * 0.6)},${f(h * 0.34)} L${f(w * 0.8)},${f(h * 0.14)}`, { s: '#38bdf8', sw: 2.6, cap: 'round', join: 'round' });
      s += Ci(w * 0.3, h * 0.24, 4, { f: '#fde68a', s: '#f59e0b', sw: 1.2 });
      s += lbl(w / 2, h * 0.66, label || 'NEW LAUNCH', Math.max(8, h * 0.1), '#f8fafc', w - 14);
      s += L(w * 0.18, h * 0.76, w * 0.82, h * 0.76, { s: '#38bdf8', sw: 2.2, cap: 'round' });
      s += L(w * 0.26, h * 0.84, w * 0.74, h * 0.84, { s: '#64748b', sw: 2 });
      s += R(3, h - 6, w - 6, 3, { f: '#38bdf8', s: 'none', sw: 0, rx: 1.5 });
      return s;
    },
  },
  {
    id: 'billingdesk', name: 'Billing Desk (POS)', cat: 'mobile', kw: 'billing desk pos card payment counter checkout', w: 88, h: 36,
    draw: (w, h, label) => {
      let s = R(0, 0, w, h, { f: '#e2e8f0', s: INK, sw: 1.9, rx: 4 });
      s += R(4, 4, w - 8, h - 8, { f: '#f8fafc', s: SOFT, sw: 1.1, rx: 3 });
      s += R(8, 7, w * 0.3, h * 0.44, { f: '#0f172b', s: '#334155', sw: 1.5, rx: 2 });
      s += R(10, 9, w * 0.3 - 4, h * 0.44 - 4, { f: '#38bdf8', s: 'none', sw: 0, rx: 1 });
      s += R(w * 0.46, 7, w * 0.16, h * 0.4, { f: PAPER, s: '#475569', sw: 1.3, rx: 1.5 });
      s += L(w * 0.49, h * 0.3, w * 0.59, h * 0.3, { s: '#94a3b8', sw: 1.1 });
      s += R(w * 0.7, 8, w * 0.2, h * 0.36, { f: '#fef9c3', s: '#ca8a04', sw: 1.3, rx: 2 });
      s += Ci(w * 0.8, h * 0.26, 2, { f: '#f59e0b', s: '#b45309', sw: 0.9 });
      s += lbl(w / 2, h * 0.8, label || 'BILLING', Math.max(7, h * 0.22), '#1d4ed8', w - 16);
      return s;
    },
  },
];

const ASSET_MAP = {};
ASSETS.forEach((a) => { ASSET_MAP[a.id] = a; });

/* ============================================================
   TEMPLATES — ready-made layouts (meters → page units)
   ============================================================ */
function buildTemplate(kind) {
  let n = 0;
  const id = () => `t${kind[0]}${n++}`;
  const U = (m) => m * PPM;

  /* helper: asset by meters, top-left */
  const A = (assetId, x, y, w, h, extra = {}) => {
    const a = ASSET_MAP[assetId];
    return Object.assign({
      id: id(), type: 'asset', assetId,
      x: U(x), y: U(y), w: U(w), h: U(h), rot: 0,
      stroke: INK, fill: PAPER, sw: 1.6,
    }, extra);
  };
  /* helper: asset by meters, CENTER + rotation (for wall runs) */
  const Ac = (assetId, cx, cy, len, thick, rot, extra = {}) => {
    const a = ASSET_MAP[assetId];
    return A(assetId, cx - len / 2, cy - thick / 2, len, thick, Object.assign({ rot }, extra));
  };
  /* helper: text by meters */
  const Txt = (text, x, y, sizePx, extra = {}) => Object.assign({
    id: id(), type: 'text', text,
    x: U(x), y: U(y), w: Math.max(30, text.length * sizePx * 0.62), h: sizePx * 1.25,
    rot: 0, fontSize: sizePx, stroke: '#0f172a', fill: '#0f172a', sw: 0,
    weight: 400,
  }, extra);
  const Tx = (text, x, y, sizePx, extra = {}) => Txt(text, x, y, sizePx, extra);

  /* shared rect helper — per-builder blocks may shadow it locally */
  const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
    id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
    fill, stroke: stroke || fill, sw: 1.5, rx,
  });

  /* ===== shared FRONT-ELEVATION builder — sector facades + branded shop fronts =====
     opts: { name, wm (page width m), hm (building height m), floors (window rows
     above ground), brand, title, sub, glow, left/right ground units
     ('shutter' | 'glazing' | null), leftSign, uw, ew, acp, wn, sw } */
  const frontElev = (o) => {
    const page = { w: U(o.wm), h: U(o.hm + 2.9), bg: '#ffffff' };
    const bx = 1.0, bw = o.wm - 2;
    const top = 1.3, ground = top + o.hm;
    const gTop = ground - 3.4;                    // ground-floor zone top
    const fh = (gTop - top) / o.floors;           // upper floor height
    const wn = o.wn || (bw >= 10 ? 5 : bw >= 7 ? 4 : 3);
    const winW = 1.6, winH = 1.5;
    const winIn = o.pil ? 1.15 : 0.8;
    const firstX = bx + winIn, lastX = bx + bw - winIn - winW;
    const step = wn > 1 ? (lastX - firstX) / (wn - 1) : 0;
    const pad = o.pil ? 1.1 : 0.4, cx = bw / 2;
    const glazeH = o.riser ? 1.8 : 2.4;
    const glazeY = gTop + 0.9;
    const ew = o.ew || Math.max(1.8, Math.min(3.2, bw * 0.3));
    const ex = bx + cx - ew / 2;
    const lAvail = (cx - ew / 2 - 0.3) - pad;
    const rAvail = bw - pad - (cx + ew / 2 + 0.3);
    const uw = o.uw || 3.0;
    const lw = o.left ? Math.min(uw, lAvail) : 0;
    const rw = o.right ? Math.min(uw, rAvail) : 0;
    const lx = bx + pad, rx = bx + bw - pad - rw;
    const objects = [
      /* ground line + building mass */
      { id: id(), type: 'line', x: U(bx - 0.7), y: U(ground), w: U(bw + 1.4), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(bx, top, bw, o.hm, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      /* brand-colour signage band behind fascia + sign board */
      ...(o.band ? [Object.assign(Box(bx - 0.3, top - 1.25, bw + 0.6, 1.3, o.band, '#0f172a'), { tgrp: 'front', trole: 'primary' })] : []),
      /* ground-floor band */
      Box(bx, gTop, bw, 0.28, '#e2e8f0', '#94a3b8'),
    ];
    /* side pilasters — full height ACP columns framing the shopfront */
    if (o.pil) {
      objects.push(A('acpcladding', bx + 0.12, top + 0.08, 0.82, o.hm - 0.16, { tgrp: 'front', trole: 'accent' }));
      objects.push(A('acpcladding', bx + bw - 0.94, top + 0.08, 0.82, o.hm - 0.16, { tgrp: 'front', trole: 'accent' }));
    }
    for (let j = 1; j < o.floors; j++) objects.push(Box(bx, top + j * fh, bw, 0.28, '#e2e8f0', '#94a3b8'));
    /* upper-floor windows + optional ACP pilasters */
    for (let j = 0; j < o.floors; j++) {
      const zTop = top + j * fh;
      const wy = zTop + (fh - winH) / 2;
      for (let i = 0; i < wn; i++) objects.push(A('window', firstX + i * step, wy, winW, winH, { tgrp: 'front', trole: 'glass' }));
      if (o.acp) {
        objects.push(A('acpcladding', bx + 0.1, zTop + 0.1, 1.3, fh - 0.2, { tgrp: 'front', trole: 'accent' }));
        objects.push(A('acpcladding', bx + bw - 1.4, zTop + 0.1, 1.3, fh - 0.2, { tgrp: 'front', trole: 'accent' }));
      }
    }
    /* ground floor: left unit · entrance + canopy · right unit / glow sign */
    if (o.left && lw >= 1.2) {
      if (o.left === 'shutter') objects.push(A('shutter', lx, gTop + 0.95, lw, 2.35, { tgrp: 'front', trole: 'accent' }));
      else objects.push(A('glazing', lx, glazeY, lw, glazeH, { tgrp: 'front', trole: 'glass' }));
      if (o.leftSign) objects.push(A('signboard', lx, gTop + 0.3, lw, 0.55, { label: o.leftSign }));
    }
    objects.push(A('entrance', ex, gTop + 0.3, ew, 3.1, { tgrp: 'front', trole: 'accent' }));
    objects.push(A('canopy', ex - 0.3, gTop + 0.05, ew + 0.6, 0.45, { tgrp: 'front', trole: 'primary' }));
    if (o.right && rw >= 1.2) {
      if (o.right === 'shutter') objects.push(A('shutter', rx, gTop + 0.95, rw, 2.35, { tgrp: 'front', trole: 'accent' }));
      else objects.push(A('glazing', rx, glazeY, rw, glazeH, { tgrp: 'front', trole: 'glass' }));
      if (o.glow) objects.push(A('glowsign', rx, gTop + 0.3, rw, 0.55, { label: o.glow, tgrp: 'front', trole: 'accent' }));
      else if (o.rightSign) objects.push(A('signboard', rx, gTop + 0.3, rw, 0.55, { label: o.rightSign }));
    } else if (o.glow) {
      objects.push(A('glowsign', ex, gTop + 0.3, Math.max(2.2, ew), 0.55, { label: o.glow, tgrp: 'front', trole: 'accent' }));
    }
    /* stallriser under glazing (classic shopfront knee panel) */
    const glassUnits = [];
    if (o.left && o.left !== 'shutter' && lw >= 1.2) glassUnits.push([lx, lw]);
    if (o.right && o.right !== 'shutter' && rw >= 1.2) glassUnits.push([rx, rw]);
    if (o.riser) glassUnits.forEach(([gx, gw]) => objects.push(Box(gx, ground - 0.7, gw, 0.7, '#e2e8f0', '#94a3b8')));
    /* glass mullions + transom bar */
    if (o.mull) glassUnits.forEach(([gx, gw]) => {
      const bot = o.riser ? ground - 0.7 : glazeY + glazeH;
      objects.push({ id: id(), type: 'line', x: U(gx), y: U(glazeY + 0.55), w: U(gw), h: 0, rot: 0, stroke: '#64748b', fill: 'none', sw: 2 });
      const nv = gw >= 2.6 ? 2 : gw >= 1.6 ? 1 : 0;
      for (let i = 1; i <= nv; i++) {
        const vx = gx + (gw * i) / (nv + 1);
        objects.push({ id: id(), type: 'line', x: U(vx), y: U(glazeY), w: 0, h: U(bot - glazeY), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 });
      }
    });
    /* entrance threshold step outside the door */
    if (o.threshold) objects.push(Box(ex - 0.55, ground + 0.1, ew + 1.1, 0.4, '#e2e8f0', '#94a3b8'));
    /* recessed downlights in the entrance canopy */
    if (o.lights) {
      const ln = Math.max(3, Math.round((ew + 0.6) / 1.1));
      for (let i = 0; i < ln; i++) {
        const lxc = ex - 0.2 + (ew + 0.4) * (ln === 1 ? 0.5 : i / (ln - 1));
        objects.push(A('ceilinglight', lxc - 0.13, gTop + 0.15, 0.26, 0.26));
      }
    }
    /* top: fascia band + main sign board */
    const sw = o.sw || Math.max(3, Math.min(5.4, bw * 0.42));
    objects.push(A('fascia', bx - 0.3, top - 0.75, bw + 0.6, 0.8, { label: o.brand, tgrp: 'front', trole: 'primary' }));
    if (o.logo) objects.push(A('brandmark', bx + 0.3, top - 0.68, 0.66, 0.66));
    objects.push(A('signboard', bx + cx - sw / 2, top - 1.15, sw, 1.0, { label: o.brand }));
    if (o.no) objects.push(A('signboard', bx + bw - 1.3, top - 0.6, 1.0, 0.55, { label: o.no }));
    /* dimensions (live unit-aware labels) */
    objects.push(A('dimension', bx, ground + 0.15, bw, 0.42));
    objects.push(A('dimension', bx + bw + 0.65 - o.hm / 2, top + o.hm / 2 - 0.21, o.hm, 0.42, { rot: -90 }));
    /* decor + notes */
    objects.push(A('plant', 0.3, ground - 0.6, 0.5, 0.5));
    objects.push(A('plant', o.wm - 0.8, ground - 0.6, 0.5, 0.5));
    /* auto-shrink long copy so narrow pages (salon wm8) stay in bounds */
    const fit = (str, base) => {
      const avail = (o.wm - 1) * 40 - 4;
      return Math.max(5.5, Math.floor(Math.min(base, avail / (str.length * 0.62)) * 2) / 2);
    };
    objects.push(Tx(o.title, 1.0, ground + 0.95, fit(o.title, 13), { weight: 800, fill: '#1d4ed8' }));
    objects.push(Tx(o.sub, 1.0, ground + 1.3, fit(o.sub, 8), { fill: MID }));
    return { page, objects, name: o.name };
  };


  if (kind === 'retail') {
    const page = { w: U(12), h: U(8), bg: '#ffffff' };
    const objects = [
      /* outer walls (12 × 8 m) with entrance gap at bottom centre */
      Ac('wall', 6, 0.1, 12, 0.2, 0),
      Ac('wall', 0.1, 4, 8, 0.2, 90),
      Ac('wall', 11.9, 4, 8, 0.2, 90),
      Ac('wall', 2.7, 7.9, 5.4, 0.2, 0),
      Ac('wall', 9.3, 7.9, 5.4, 0.2, 0),
      A('opening', 5.4, 7.8, 1.2, 0.2),
      /* storage room (top-left) */
      Ac('wall', 3.3, 1.35, 2.5, 0.2, 90),
      Ac('wall', 1.0, 2.7, 1.8, 0.2, 0),
      Ac('wall', 2.95, 2.7, 0.5, 0.2, 0),
      A('door', 1.8, 1.75, 0.9, 0.9),
      Tx('STORAGE', 0.45, 1.15, 11, { fill: MID, stroke: MID }),
      /* shelving on walls */
      Ac('wallshelf', 7.6, 0.55, 7.6, 0.5, 0),
      Ac('wallshelf', 0.55, 5.3, 4.2, 0.5, -90),
      Ac('wallshelf', 11.45, 4.6, 5.4, 0.5, 90),
      /* display windows on front wall (sit exactly on the 7.8–8.0 m wall) */
      A('window', 0.5, 7.7, 2.4, 0.3),
      A('window', 8.9, 7.7, 2.4, 0.3),
      /* gondola racks in sales floor */
      A('gondola', 4.6, 3.2, 2.6, 0.9),
      A('gondola', 4.6, 5.0, 2.6, 0.9),
      A('gondola', 8.0, 3.2, 2.6, 0.9),
      /* checkout counters (bottom-right) */
      A('checkout', 9.15, 5.9, 1.9, 0.85),
      Tx('CHECKOUT', 9.2, 5.45, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      /* labels */
      Tx('SALES FLOOR', 4.5, 6.7, 15, { weight: 700 }),
      Tx('ENTRANCE', 5.25, 7.1, 10, { fill: MID, stroke: MID }),
      A('plant', 1.35, 6.85, 0.55, 0.55),
      A('island', 4.7, 1.0, 2.2, 1.3),
      Tx('12 × 8 m', 1.25, 6.55, 11, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Retail Shop — 12 × 8 m' };
  }

  if (kind === 'clothing') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.25, 6.9, 4.5, 0.2, 0),
      Ac('wall', 7.95, 6.9, 4.1, 0.2, 0),
      A('opening', 4.5, 6.8, 1.4, 0.2),
      /* glass front (sit exactly on the 6.8–7.0 m wall) */
      A('window', 0.4, 6.7, 3.6, 0.3),
      A('window', 6.0, 6.7, 3.6, 0.3),
      /* fitting rooms (top-right) */
      A('fittingroom', 8.2, 0.4, 1.4, 1.2),
      A('fittingroom', 8.2, 1.8, 1.4, 1.2),
      Tx('FITTING', 7.9, 3.1, 9, { fill: MID, stroke: MID }),
      /* clothing racks left column */
      A('clothingrack', 0.6, 1.0, 2.4, 0.7),
      A('clothingrack', 0.6, 2.4, 2.4, 0.7),
      A('clothingrack', 0.6, 3.8, 2.4, 0.7),
      /* gondolas centre */
      A('gondola', 3.9, 1.0, 2.8, 0.9),
      A('gondola', 3.9, 2.6, 2.8, 0.9),
      A('gondola', 3.9, 4.2, 2.8, 0.9),
      /* island display */
      A('island', 4.0, 5.5, 2.4, 1.1),
      /* wall shelf right — flush to wall, clear of fitting rooms & cashier */
      Ac('wallshelf', 9.55, 5.0, 3.2, 0.5, 90),
      /* cashier counter near entrance */
      A('checkout', 7.3, 5.6, 2.0, 0.9),
      Tx('CASHIER', 7.45, 5.2, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      /* decor */
      A('plant', 0.5, 6.1, 0.5, 0.5),
      A('plant', 6.7, 6.15, 0.5, 0.5),
      Tx('NEW ARRIVALS', 3.9, 0.45, 12, { fill: '#db2777', stroke: '#db2777', weight: 700 }),
      Tx('10 × 7 m', 1.4, 6.3, 11, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Clothing Store — 10 × 7 m' };
  }

  if (kind === 'facade') {
    const page = { w: U(6.4), h: U(4), bg: '#ffffff' };
    const objects = [
      /* ground line */
      {
        id: id(), type: 'line', x: U(0.2), y: U(3.55), w: U(6), h: 0, rot: 0,
        stroke: '#0f172a', fill: 'none', sw: 4,
      },
      /* side cladding */
      A('cladding', 0.15, 0.75, 0.9, 2.8),
      A('cladding', 5.35, 0.75, 0.9, 2.8),
      /* main storefront + fascia */
      A('storefront', 1.1, 0.7, 4.2, 2.85, { label: 'MY SHOP' }),
      A('fascia', 0.9, 0.15, 4.6, 0.5, { label: 'MY SHOP' }),
      /* signage */
      A('lightbox', 0.22, 1.4, 0.75, 0.28, { label: 'OPEN' }),
      A('signboard', 5.45, 1.3, 0.75, 0.5, { label: 'SALE' }),
      A('standee', 4.85, 2.55, 0.42, 0.95, { label: 'NEW' }),
      A('canopy', 1.35, 0.72, 3.7, 0.42),
      /* decor */
      A('plant', 0.35, 3.0, 0.5, 0.5),
      A('plant', 5.55, 3.0, 0.5, 0.5),
      Tx('FRONT FASCIA / ELEVATION', 1.9, 3.7, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }),
    ];
    return { page, objects, name: 'Shop Front Elevation' };
  }

  if (kind === 'restaurant') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      /* outer walls (10 × 7 m), entrance gap bottom-centre */
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.25, 6.9, 4.5, 0.2, 0),
      Ac('wall', 7.95, 6.9, 4.1, 0.2, 0),
      A('opening', 4.5, 6.8, 1.4, 0.2),
      A('window', 0.5, 6.7, 2.6, 0.3),
      A('window', 6.5, 6.7, 2.6, 0.3),
      /* kitchen (top-left) */
      Ac('wall', 3.3, 1.3, 2.6, 0.2, 90),
      Ac('wall', 1.0, 2.6, 2.0, 0.2, 0),
      Ac('wall', 2.95, 2.6, 0.7, 0.2, 0),
      A('door', 2.0, 1.6, 0.6, 0.9),
      A('counter', 0.4, 0.4, 2.5, 0.6),
      Tx('KITCHEN', 0.45, 2.3, 11, { fill: MID, stroke: MID }),
      /* dining */
      A('diningtable', 4.2, 0.7, 2.4, 1.7),
      A('diningtable', 7.2, 0.7, 2.4, 1.7),
      A('diningtable', 4.2, 3.2, 2.4, 1.7),
      A('diningtable', 7.2, 3.2, 2.4, 1.7),
      Tx('DINING', 5.4, 5.6, 14, { weight: 700 }),
      /* billing + waiting */
      A('counter', 7.5, 5.6, 2.0, 0.7),
      Tx('BILLING', 7.6, 5.35, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('sofa', 0.5, 5.4, 2.0, 0.9),
      A('plant', 3.2, 6.15, 0.5, 0.5),
      A('plant', 9.4, 5.05, 0.35, 0.35),
      Tx('ENTRANCE', 4.7, 6.45, 10, { fill: MID, stroke: MID }),
      Tx('10 × 7 m', 0.5, 4.9, 11, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Restaurant / Café — 10 × 7 m' };
  }

  if (kind === 'office') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.25, 6.9, 4.5, 0.2, 0),
      Ac('wall', 7.95, 6.9, 4.1, 0.2, 0),
      A('opening', 4.5, 6.8, 1.4, 0.2),
      A('window', 0.5, 6.7, 2.6, 0.3),
      A('window', 6.5, 6.7, 2.6, 0.3),
      /* director cabin (top-left) */
      Ac('wall', 3.4, 1.35, 2.7, 0.2, 90),
      Ac('wall', 1.0, 2.7, 2.0, 0.2, 0),
      Ac('wall', 3.15, 2.7, 0.5, 0.2, 0),
      A('door', 2.0, 1.7, 0.9, 0.9),
      A('desk', 0.5, 0.5, 1.7, 0.9),
      A('officechair', 1.0, 1.5, 0.7, 0.7),
      Tx('DIRECTOR', 0.5, 2.4, 10, { fill: MID, stroke: MID }),
      /* meeting room (top-right) */
      Ac('wall', 6.6, 1.35, 2.7, 0.2, 90),
      Ac('wall', 6.95, 2.7, 0.7, 0.2, 0),
      Ac('wall', 9.1, 2.7, 1.8, 0.2, 0),
      A('door', 7.3, 1.7, 0.9, 0.9),
      A('meetingtable', 7.3, 0.3, 2.3, 1.4),
      Tx('MEETING', 8.4, 2.45, 10, { fill: MID, stroke: MID }),
      /* open office */
      Tx('OPEN OFFICE', 4.3, 2.95, 12, { weight: 700 }),
      A('desk', 4.2, 3.3, 1.6, 0.9), A('officechair', 4.6, 4.3, 0.7, 0.7),
      A('desk', 6.4, 3.3, 1.6, 0.9), A('officechair', 6.8, 4.3, 0.7, 0.7),
      /* reception + waiting */
      A('counter', 6.6, 5.7, 1.8, 0.7),
      Tx('RECEPTION', 6.7, 5.45, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('sofa', 0.5, 5.5, 2.0, 0.9),
      A('plant', 0.5, 3.2, 0.5, 0.5),
      A('plant', 9.3, 3.2, 0.5, 0.5),
      Tx('WAITING', 0.6, 5.25, 9, { fill: MID, stroke: MID }),
      Tx('ENTRANCE', 4.6, 6.5, 10, { fill: MID, stroke: MID }),
      Tx('10 × 7 m', 0.5, 4.6, 11, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Office — 10 × 7 m' };
  }

  if (kind === 'pharmacy') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 1.65, 5.9, 3.3, 0.2, 0),
      Ac('wall', 6.35, 5.9, 3.3, 0.2, 0),
      A('opening', 3.3, 5.8, 1.4, 0.2),
      A('window', 0.5, 5.7, 2.2, 0.3),
      A('window', 5.4, 5.7, 2.2, 0.3),
      /* shelves */
      Ac('wallshelf', 2.0, 0.55, 3.6, 0.5, 0),
      Ac('wallshelf', 5.9, 0.55, 3.6, 0.5, 0),
      Ac('wallshelf', 0.55, 2.6, 3.4, 0.5, -90),
      Ac('wallshelf', 7.45, 4.0, 1.8, 0.5, 90),
      /* OTC island + prescription counter */
      A('island', 1.6, 2.5, 2.0, 1.2),
      Tx('OTC MEDICINES', 4.9, 3.2, 10, { weight: 700 }),
      A('island', 4.9, 1.4, 2.2, 1.3),
      A('lcounter', 4.9, 4.0, 1.8, 1.6),
      Tx('PRESCRIPTION', 5.0, 3.75, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      /* waiting */
      A('sofa', 0.5, 4.6, 2.0, 0.9),
      Tx('WAITING', 1.0, 4.35, 10, { fill: MID, stroke: MID }),
      A('plant', 7.4, 5.15, 0.4, 0.4),
      Tx('ENTRANCE', 3.5, 5.45, 10, { fill: MID, stroke: MID }),
      Tx('8 × 6 m', 1.0, 1.5, 10, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Pharmacy — 8 × 6 m' };
  }

  if (kind === 'grocery') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.25, 6.9, 4.5, 0.2, 0),
      Ac('wall', 7.95, 6.9, 4.1, 0.2, 0),
      A('opening', 4.5, 6.8, 1.4, 0.2),
      A('window', 0.5, 6.7, 2.6, 0.3),
      A('window', 6.5, 6.7, 2.6, 0.3),
      /* storage (top-left) */
      Ac('wall', 3.3, 1.35, 2.5, 0.2, 90),
      Ac('wall', 1.0, 2.7, 1.8, 0.2, 0),
      Ac('wall', 2.95, 2.7, 0.5, 0.2, 0),
      A('door', 1.8, 1.75, 0.9, 0.9),
      Tx('STORAGE', 0.45, 1.15, 11, { fill: MID, stroke: MID }),
      /* gondolas */
      Tx('GROCERY', 4.5, 0.62, 14, { weight: 700 }),
      A('gondola', 4.4, 1.0, 2.6, 0.9),
      A('gondola', 4.4, 2.6, 2.6, 0.9),
      A('gondola', 4.4, 4.2, 2.6, 0.9),
      A('gondola', 7.6, 1.0, 2.0, 0.9),
      A('gondola', 7.6, 2.6, 2.0, 0.9),
      /* fresh counter + billing */
      A('promocrate', 1.0, 5.6, 1.0, 1.0),
      A('promocrate', 2.3, 5.6, 1.0, 1.0),
      Tx('FRESH', 1.0, 5.35, 10, { fill: '#16a34a', stroke: '#16a34a', weight: 700 }),
      A('checkout', 7.8, 5.5, 1.9, 0.9),
      Tx('BILLING', 7.9, 5.25, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('plant', 0.5, 3.3, 0.5, 0.5),
      A('plant', 9.35, 4.55, 0.4, 0.4),
      Tx('ENTRANCE', 4.7, 6.45, 10, { fill: MID, stroke: MID }),
      Tx('10 × 7 m', 0.5, 4.6, 11, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Grocery / Kirana — 10 × 7 m' };
  }

  if (kind === 'salon') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 1.65, 5.9, 3.3, 0.2, 0),
      Ac('wall', 6.35, 5.9, 3.3, 0.2, 0),
      A('opening', 3.3, 5.8, 1.4, 0.2),
      A('window', 0.5, 5.7, 2.2, 0.3),
      A('window', 5.4, 5.7, 2.2, 0.3),
      /* styling stations along top wall */
      A('mirror', 0.8, 0.15, 0.9, 0.22),
      A('mirror', 2.6, 0.15, 0.9, 0.22),
      A('mirror', 4.4, 0.15, 0.9, 0.22),
      A('officechair', 1.0, 0.7, 0.7, 0.7),
      A('officechair', 2.8, 0.7, 0.7, 0.7),
      A('officechair', 4.6, 0.7, 0.7, 0.7),
      Tx('STYLING', 0.7, 1.9, 11, { weight: 700 }),
      /* wash area (right) */
      A('washbasin', 6.8, 0.5, 0.9, 0.7),
      A('washbasin', 6.8, 1.6, 0.9, 0.7),
      Tx('WASH', 6.7, 2.7, 10, { fill: MID, stroke: MID }),
      Ac('wallshelf', 7.45, 4.0, 1.8, 0.5, 90),
      /* retail + reception + waiting */
      A('displaytable', 2.6, 3.0, 1.6, 1.1),
      Tx('RETAIL', 2.7, 2.75, 10, { weight: 700 }),
      A('lcounter', 4.9, 4.1, 1.7, 1.5),
      Tx('RECEPTION', 5.0, 3.85, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('sofa', 0.5, 4.4, 2.0, 0.9),
      Tx('WAITING', 0.6, 4.15, 10, { fill: MID, stroke: MID }),
      A('plant', 0.5, 3.2, 0.5, 0.5),
      A('plant', 7.3, 5.15, 0.45, 0.45),
      Tx('ENTRANCE', 3.5, 5.45, 10, { fill: MID, stroke: MID }),
      Tx('8 × 6 m', 0.5, 2.6, 10, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Salon / Parlor — 8 × 6 m' };
  }

  if (kind === 'electronics') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 1.65, 5.9, 3.3, 0.2, 0),
      Ac('wall', 6.35, 5.9, 3.3, 0.2, 0),
      A('opening', 3.3, 5.8, 1.4, 0.2),
      A('window', 0.5, 5.7, 2.2, 0.3),
      A('window', 5.4, 5.7, 2.2, 0.3),
      /* display counters + wall shelves */
      A('counter', 0.5, 0.4, 3.0, 0.7),
      A('counter', 4.3, 0.4, 3.0, 0.7),
      Ac('wallshelf', 0.55, 2.7, 3.0, 0.5, -90),
      Ac('wallshelf', 7.45, 2.7, 3.0, 0.5, 90),
      Tx('MOBILES & ELECTRONICS', 1.5, 1.6, 12, { weight: 700 }),
      /* islands + service */
      A('island', 2.4, 2.5, 2.2, 1.3),
      A('island', 5.1, 2.5, 2.0, 1.3),
      A('checkout', 4.9, 4.6, 2.0, 0.9),
      Tx('SERVICE', 5.0, 4.35, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('sofa', 0.5, 4.5, 2.0, 0.9),
      Tx('WAITING', 0.9, 4.3, 10, { fill: MID, stroke: MID }),
      A('plant', 7.35, 4.7, 0.4, 0.4),
      Tx('ENTRANCE', 3.5, 5.45, 10, { fill: MID, stroke: MID }),
      Tx('8 × 6 m', 2.9, 4.05, 10, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Electronics Shop — 8 × 6 m' };
  }

  if (kind === 'jewelry') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 1.65, 5.9, 3.3, 0.2, 0),
      Ac('wall', 6.35, 5.9, 3.3, 0.2, 0),
      A('opening', 3.3, 5.8, 1.4, 0.2),
      A('window', 0.5, 5.7, 2.2, 0.3),
      A('window', 5.4, 5.7, 2.2, 0.3),
      /* glass counters along walls */
      A('counter', 0.5, 0.4, 3.0, 0.7),
      A('counter', 4.3, 0.4, 3.0, 0.7),
      Ac('counter', 0.55, 2.9, 3.4, 0.7, -90),
      Ac('counter', 7.45, 2.9, 3.4, 0.7, 90),
      Tx('FINE JEWELLERY', 2.9, 1.7, 12, { weight: 700 }),
      /* islands + cashier */
      A('islandround', 3.4, 2.5, 1.6, 1.6),
      A('islandround', 5.7, 4.4, 1.2, 1.2),
      A('checkout', 0.6, 4.7, 1.9, 0.9),
      Tx('CASHIER', 1.1, 4.45, 10, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      A('plant', 2.9, 5.15, 0.4, 0.4),
      A('plant', 7.3, 5.15, 0.4, 0.4),
      Tx('ENTRANCE', 3.5, 5.45, 10, { fill: MID, stroke: MID }),
      Tx('8 × 6 m', 5.6, 3.9, 10, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Jewellery Showroom — 8 × 6 m' };
  }

  if (kind === 'dieline') {
    const page = { w: U(6.4), h: U(4.5), bg: '#ffffff' };
    const objects = [
      Tx('TUCK-END CARTON — DIELINE', 0.5, 0.55, 14, { weight: 700 }),
      Tx('solid red = cut · dashed purple = fold', 0.5, 0.95, 9, { fill: MID, stroke: MID }),
      A('dieline', 0.6, 1.15, 4.5, 2.9, { label: 'FRONT' }),
      A('dimension', 0.6, 4.1, 4.5, 0.35, { label: '400 mm' }),
      Ac('dimension', 0.32, 2.6, 2.7, 0.4, 90, { label: '260 mm' }),
      /* legend */
      A('cutline', 5.15, 1.4, 0.7, 0.3, { label: 'CUT' }),
      A('bendline', 5.15, 2.2, 0.7, 0.3, { label: 'FOLD' }),
      Tx('GLUE FLAP', 5.15, 3.0, 8, { fill: MID, stroke: MID }),
      Tx('TUCK NET', 5.15, 3.4, 8, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Box Dieline — Tuck Carton' };
  }

  if (kind === 'labelsheet') {
    const page = { w: U(5.6), h: U(3.8), bg: '#ffffff' };
    const objects = [
      Tx('LABEL & STICKER SHEET', 0.5, 0.55, 14, { weight: 700 }),
      Tx('edit text in the right panel', 0.5, 0.9, 9, { fill: MID, stroke: MID }),
      A('label', 0.5, 1.22, 1.7, 1.1, { label: 'YOUR BRAND' }),
      A('label', 2.5, 1.22, 1.7, 1.1, { label: '500 ml' }),
      A('label', 0.5, 2.55, 1.7, 1.0, { label: 'ORGANIC' }),
      A('label', 2.5, 2.55, 1.7, 1.0, { label: 'INGREDIENTS' }),
      A('sticker', 4.5, 1.22, 0.9, 0.9, { label: 'NEW' }),
      A('sticker', 4.5, 2.78, 0.9, 0.9, { label: 'SALE' }),
      A('sleeve', 4.35, 2.25, 1.1, 0.45, { label: 'WRAP' }),
    ];
    return { page, objects, name: 'Label & Sticker Sheet' };
  }

  if (kind === 'giftset') {
    const page = { w: U(6), h: U(4.4), bg: '#ffffff' };
    const objects = [
      Tx('GIFT PACKAGING SET', 0.5, 0.55, 14, { weight: 700 }),
      A('wall', 0.5, 3.3, 5.35, 0.06),
      A('giftbox', 0.7, 1.8, 1.6, 1.5),
      A('paperbag', 2.6, 1.5, 1.3, 1.8),
      A('mug', 4.0, 2.5, 1.05, 0.8),
      A('bottle', 5.15, 1.6, 0.6, 1.7),
      Tx('GIFT BOX', 1.0, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('PAPER BAG', 2.75, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('MUG', 4.3, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('BOTTLE', 5.0, 3.6, 9, { fill: MID, stroke: MID }),
      A('sticker', 0.6, 1.0, 0.6, 0.6, { label: 'GIFT' }),
    ];
    return { page, objects, name: 'Gift Packaging Set' };
  }

  if (kind === 'foodpack') {
    const page = { w: U(6), h: U(4.4), bg: '#ffffff' };
    const objects = [
      Tx('FOOD PACKAGING SET', 0.5, 0.55, 14, { weight: 700 }),
      A('wall', 0.5, 3.3, 5.45, 0.06),
      A('pizzabox', 0.6, 1.8, 1.5, 1.5),
      A('foodbox', 2.4, 2.25, 1.5, 1.05),
      A('cup', 4.2, 2.3, 0.75, 1.0),
      A('pouch', 5.1, 2.0, 0.75, 1.3),
      Tx('PIZZA BOX', 0.8, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('MEAL BOX', 2.65, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('CUP', 4.4, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('POUCH', 5.05, 3.6, 9, { fill: MID, stroke: MID }),
      A('sachet', 3.95, 1.0, 0.5, 0.65, { label: '10 g' }),
      A('sticker', 4.7, 0.85, 0.6, 0.6, { label: 'FRESH' }),
    ];
    return { page, objects, name: 'Food To-Go Packaging' };
  }

  if (kind === 'productline') {
    const page = { w: U(7), h: U(4.4), bg: '#ffffff' };
    const objects = [
      Tx('PRODUCT LINEUP — FRONT VIEWS', 0.5, 0.55, 14, { weight: 700 }),
      Tx('double-click any caption to rename', 0.5, 0.9, 9, { fill: MID, stroke: MID }),
      A('wall', 0.5, 3.3, 6.0, 0.06),
      A('bottle', 0.7, 1.6, 0.6, 1.7),
      A('can', 1.6, 2.2, 0.7, 1.1),
      A('cup', 2.6, 2.3, 0.8, 1.0),
      A('jar', 3.7, 2.3, 0.85, 1.0),
      A('tube', 4.85, 2.0, 0.5, 1.3),
      A('carton', 5.6, 2.15, 0.9, 1.15),
      Tx('BOTTLE', 0.75, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('CAN', 1.75, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('CUP', 2.8, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('JAR', 3.95, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('TUBE', 4.95, 3.6, 9, { fill: MID, stroke: MID }),
      Tx('CARTON', 5.7, 3.6, 9, { fill: MID, stroke: MID }),
    ];
    return { page, objects, name: 'Product Lineup' };
  }

  if (kind === 'recce') {
    /* Site survey sheet: dimensioned front elevation + filled measurement
       table + checklist. All values are self-consistent (accurate):
       6000 = 800 pier + 3500 shutter + 500 pier + 1200 glass;
       clear height 3400 = total 4000 − fascia 600. */
    const page = { w: U(12), h: U(9), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const EX = 0.95, EY = 1.75;                 /* elevation origin (m) */
    const objects = [
      /* ---- header ---- */
      Box(0, 0, 12, 0.95, '#0f172a', '#0f172a'),
      Txt('SITE RECCE — SHOP FRONT MEASUREMENT', 0.4, 0.2, 18, { fill: '#ffffff', weight: 800 }),
      Txt('Accurate tape survey · sizes in mm · site visit par fill karein', 0.4, 0.6, 9.5, { fill: '#94a3b8' }),
      Txt('SHEET 01/01', 10.4, 0.28, 8.5, { fill: '#fde68a', weight: 700 }),
      Txt('RECCE ID: ______', 10.4, 0.56, 7, { fill: '#94a3b8' }),
      Box(0, 0.95, 12, 0.08, '#6366f1', '#6366f1'),
      /* ---- front elevation ---- */
      Txt('FRONT ELEVATION — measured (mm)', 0.4, 1.15, 10, { fill: '#4338ca', weight: 700 }),
      Box(EX, EY, 6, 4, '#f8fafc', '#334155'),
      A('fascia', EX, EY, 6, 0.6, { label: 'SHOP NAME' }),
      Box(EX, EY + 0.6, 0.8, 3.4, '#e2e8f0', '#94a3b8'),
      Box(EX + 4.3, EY + 0.6, 0.5, 3.4, '#e2e8f0', '#94a3b8'),
      A('shutter', EX + 0.8, EY + 1.2, 3.5, 2.8),
      A('glazing', EX + 4.8, EY + 2, 1.2, 2),
      Box(0.6, EY + 4, 6.7, 0.06, '#334155', '#334155'),
      Txt('GROUND LEVEL', 5.7, EY + 4.14, 8, { fill: '#64748b', weight: 700 }),
      Txt('SHUTTER 3500×2800', 2.45, EY + 0.72, 8, { fill: '#475569', weight: 700 }),
      Txt('GLASS', 6.04, EY + 2.85, 8, { fill: '#4338ca', weight: 700 }),
      /* ---- dimension lines — accurate mm (rot -90 = vertical) ---- */
      A('dimension', EX - 0.1, EY + 4.45, 6.2, 0.6, { label: '6000 mm' }),
      A('dimension', EX + 0.8, EY + 5.15, 3.5, 0.6, { label: '3500 mm' }),
      A('dimension', EX + 4.8, EY + 5.15, 1.2, 0.6, { label: '1200 mm' }),
      A('dimension', EX + 4.7, EY + 1.7, 4, 0.6, { label: '4000 mm', rot: -90 }),
      A('dimension', EX + 4.4, EY + 2, 3.4, 0.6, { label: '3400 mm', rot: -90 }),
      A('dimension', EX - 0.75, EY, 0.6, 0.6, { label: '600 mm', rot: -90 }),
      A('dimension', EX - 1, EY + 2.3, 2.8, 0.6, { label: '2800 mm', rot: -90 }),
      /* ---- measurement table (values match the drawing exactly) ---- */
      Box(8.15, 1.75, 3.45, 4.3, '#ffffff', '#e2e8f0', 8),
      Box(8.15, 1.75, 3.45, 0.42, '#0f172a', '#0f172a', 8),
      Box(8.15, 2.05, 3.45, 0.12, '#0f172a', '#0f172a'),
      Txt('MEASUREMENT TABLE', 8.3, 1.86, 10, { fill: '#ffffff', weight: 700 }),
      Txt('PARAMETER', 8.3, 2.26, 7.5, { fill: '#64748b', weight: 700 }),
      Txt('SIZE', 10.0, 2.26, 7.5, { fill: '#64748b', weight: 700 }),
      Txt('UNIT', 11.25, 2.26, 7.5, { fill: '#64748b', weight: 700 }),
      ...[
        ['Overall width', '6000', 'mm'],
        ['Fascia height', '600', 'mm'],
        ['Total height', '4000', 'mm'],
        ['Clear height', '3400', 'mm'],
        ['Shutter W×H', '3500×2800', 'mm'],
        ['Glass W×H', '1200×2000', 'mm'],
        ['Pier widths', '800 / 500', 'mm'],
        ['Sign area', '6000×600', 'mm'],
      ].flatMap((r, i) => {
        const y = 2.62 + i * 0.42;
        return [
          Txt(r[0], 8.3, y, 8.5, { fill: '#334155' }),
          Txt(r[1], 10.0, y, 8.5, { fill: '#4338ca', weight: 700 }),
          Txt(r[2], 11.25, y, 8.5, { fill: '#64748b' }),
          Box(8.3, y + 0.34, 3.05, 0.02, '#e2e8f0', '#e2e8f0'),
        ];
      }),
      /* ---- site photos card ---- */
      Box(8.15, 6.3, 3.45, 1.1, '#ffffff', '#e2e8f0', 8),
      Txt('SITE PHOTOS', 8.35, 6.46, 9, { fill: '#4338ca', weight: 700 }),
      Txt('Front: ____   Left: ____', 8.35, 6.76, 8, { fill: '#334155' }),
      Txt('Right: ____  Close-up: ____', 8.35, 7.0, 8, { fill: '#334155' }),
      /* ---- recce checklist ---- */
      Box(0.4, 7.55, 5.9, 1.32, '#ffffff', '#e2e8f0', 8),
      Txt('RECCE CHECKLIST / साइट माप-चेक', 0.6, 7.7, 9.5, { fill: '#4338ca', weight: 700 }),
      ...[
        ['Overall W×H taped', 'Photos F/L/R/close'],
        ['Fascia height taped', 'Neighbour gap noted'],
        ['Shutter W×H noted', 'Step / ground level'],
        ['Power point 220V', 'Client sign-off'],
      ].flatMap((pair, i) => {
        const y = 7.98 + i * 0.21;
        return [
          Box(0.65, y + 0.02, 0.15, 0.15, '#ffffff', '#475569'),
          Txt(pair[0], 0.91, y, 8, { fill: '#334155' }),
          Box(3.4, y + 0.02, 0.15, 0.15, '#ffffff', '#475569'),
          Txt(pair[1], 3.66, y, 8, { fill: '#334155' }),
        ];
      }),
      /* ---- notes ---- */
      Box(6.6, 7.55, 5.0, 1.32, '#ffffff', '#e2e8f0', 8),
      Txt('NOTES / OBSERVATIONS', 6.8, 7.7, 9.5, { fill: '#4338ca', weight: 700 }),
      Box(6.85, 8.1, 4.5, 0.025, '#cbd5e1', '#cbd5e1'),
      Box(6.85, 8.42, 4.5, 0.025, '#cbd5e1', '#cbd5e1'),
      Txt('Recce by: ________  Date: ______', 6.85, 8.56, 8, { fill: '#64748b' }),
    ];
    return { page, objects, name: 'Site Recce — Shop Front Survey' };
  }

  if (kind === 'tourexec') {
    const page = { w: U(40), h: U(22.5), bg: '#f1f5f9' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const Circ = (cx, cy, r, fill, stroke) => ({
      id: id(), type: 'ellipse', x: U(cx - r), y: U(cy - r), w: U(r * 2), h: U(r * 2), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5,
    });
    const panels = [
      { n: '1', t: '01 · DESIGN', s: 'Affinity Designer — final layout', asset: 'designwindow', ax: 1.2, ay: 5.6, aw: 6.4, ah: 4.19,
        b: ['• Artboard + logo lockup', '• Colours, type & spacing', '• Editable .afdesign file', '• Live preview for client'] },
      { n: '2', t: '02 · APPROVED', s: 'Client sign-off — colours locked', asset: 'approvedart', ax: 1.4, ay: 5.7, aw: 6.0, ah: 4.09,
        b: ['• Sign-off stamp on artwork', '• Colours locked (Pantone)', '• Size: 1200 × 800 mm', '• 1 revision round free'] },
      { n: '3', t: '03 · PRINT', s: 'Material + production stage', asset: 'printroll', ax: 1.4, ay: 5.7, aw: 6.0, ah: 4.09,
        b: ['• 3M vinyl + 3 mm ACP', '• CMYK eco-solvent print', '• Matte laminate finish', '• QC + die-cut check'] },
      { n: '4', t: '04 · EXECUTION', s: 'Installed on-site mockup', asset: 'execmockup', ax: 1.1, ay: 5.6, aw: 6.6, ah: 4.4,
        b: ['• Facade pe installed', '• Edge-lit glow letters', '• Same-day install (2 hrs)', '• Final walkthrough photo'] },
    ];
    /* pixel-precise part builders — every mockup layer stays a separate object */
    const Bx = (px, py, ww, hh, fill, stroke, rx = 0, sw = 1.5) => ({
      id: id(), type: 'rect', x: px, y: py, w: ww, h: hh, rot: 0,
      fill, stroke: stroke == null ? fill : stroke, sw, rx,
    });
    const CiP = (cx, cy, r, fill, stroke, sw = 1.5) => ({
      id: id(), type: 'ellipse', x: cx - r, y: cy - r, w: r * 2, h: r * 2, rot: 0,
      fill, stroke: stroke == null ? fill : stroke, sw,
    });
    const LnP = (px, py, dx, dy, stroke, sw = 1.5, cap) => ({
      id: id(), type: 'line', x: px, y: py, w: dx, h: dy, rot: 0,
      stroke, sw, fill: 'none', cap,
    });
    const TxP = (text, px, baseline, size, fill, weight = 400, anchor) => ({
      id: id(), type: 'text', text, x: px, y: baseline - size,
      w: Math.max(30, text.length * size * 0.62), h: size * 1.25, rot: 0,
      fontSize: size, fill, stroke: fill, sw: 0, weight, anchor,
    });
    const heroes = {
      designwindow: (ox, oy) => [
        Bx(ox, oy, 260, 170, '#f8fafc', '#0f172a', 8, 2.2),
        Bx(ox, oy, 260, 32, '#1e293b', null, 8, 1),
        Bx(ox, oy + 26, 260, 8, '#1e293b', null, 0, 1),
        CiP(ox + 14, oy + 12, 4, '#f87171', '#ef4444', 1),
        CiP(ox + 28, oy + 12, 4, '#fbbf24', '#f59e0b', 1),
        CiP(ox + 42, oy + 12, 4, '#4ade80', '#22c55e', 1),
        TxP('brand-sign.afdesign', ox + 56, oy + 16, 10, '#cbd5e1'),
        Bx(ox, oy + 24, 26, 146, '#e2e8f0', null, 0, 1),
        LnP(ox + 26, oy + 24, 0, 146, '#cbd5e1', 1),
        TxP('T', ox + 9, oy + 46, 12, '#334155', 700),
        Bx(ox + 7, oy + 56, 13, 11, 'none', '#334155', 0, 1.4),
        CiP(ox + 13.5, oy + 86, 6.5, 'none', '#334155', 1.4),
        LnP(ox + 7, oy + 108, 12, 0, '#334155', 1.6),
        Bx(ox + 190, oy + 24, 70, 146, '#f1f5f9', '#cbd5e1', 0, 1),
        TxP('LAYERS', ox + 198, oy + 38, 8, '#64748b', 700),
        ...['Logo', 'Board', 'Background'].flatMap((rn, i) => {
          const ry = oy + 46 + i * 22;
          return [
            Bx(ox + 196, ry, 58, 17, '#ffffff', '#cbd5e1', 3, 1),
            TxP(rn, ox + 202, ry + 12, 8, '#334155'),
            CiP(ox + 247, ry + 8.5, 3, i === 0 ? '#6366f1' : '#e2e8f0', '#94a3b8', 1),
          ];
        }),
        CiP(ox + 206, oy + 154, 6, '#6366f1', '#94a3b8', 1),
        CiP(ox + 224, oy + 154, 6, '#f59e0b', '#94a3b8', 1),
        CiP(ox + 242, oy + 154, 6, '#0f172a', '#94a3b8', 1),
        Bx(ox + 26, oy + 24, 164, 146, '#e2e8f0', null, 0, 1),
        Bx(ox + 40, oy + 36, 136, 120, '#ffffff', '#3b82f6', 0, 1.8),
        Bx(ox + 85, oy + 67, 46, 44, '#0f172a', '#0f172a', 4, 1),
        TxP('YOUR BRAND', ox + 108, oy + 93.4, 13, '#fde68a', 700, 'middle'),
        LnP(ox + 67, oy + 125, 82, 0, '#cbd5e1', 3.5),
        Bx(ox + 37, oy + 33, 6, 6, '#ffffff', '#3b82f6', 0, 1.4),
        Bx(ox + 173, oy + 33, 6, 6, '#ffffff', '#3b82f6', 0, 1.4),
        Bx(ox + 37, oy + 153, 6, 6, '#ffffff', '#3b82f6', 0, 1.4),
        Bx(ox + 173, oy + 153, 6, 6, '#ffffff', '#3b82f6', 0, 1.4),
      ],
      approvedart: (ox, oy) => [
        Bx(ox, oy, 220, 150, '#ffffff', '#0f172a', 8, 2.2),
        Bx(ox, oy, 220, 22, '#f1f5f9', null, 8, 1),
        Bx(ox, oy + 14, 220, 8, '#f1f5f9', null, 0, 1),
        TxP('artwork-v2', ox + 10, oy + 15, 9, '#64748b'),
        Bx(ox + 12, oy + 30, 144, 94, '#f8fafc', '#cbd5e1', 4, 1.2),
        Bx(ox + 26, oy + 42, 116, 40, '#0f172a', '#0f172a', 4, 1),
        TxP('YOUR BRAND', ox + 84, oy + 66, 12, '#fde68a', 700, 'middle'),
        CiP(ox + 26, oy + 104, 6, '#4f46e5', '#94a3b8', 1),
        CiP(ox + 44, oy + 104, 6, '#f59e0b', '#94a3b8', 1),
        CiP(ox + 62, oy + 104, 6, '#0f172a', '#94a3b8', 1),
        TxP('1200 × 800 mm', ox + 148, oy + 116, 9, '#64748b', 400, 'end'),
        CiP(ox + 188, oy + 56, 22, '#22c55e', '#16a34a', 2.5),
        LnP(ox + 177, oy + 56, 7, 7, '#ffffff', 3.5, 'round'),
        LnP(ox + 184, oy + 63, 13, -15, '#ffffff', 3.5, 'round'),
        TxP('APPROVED', ox + 188, oy + 90, 10, '#16a34a', 800, 'middle'),
        Bx(ox, oy + 124, 220, 26, '#ecfdf5', null, 8, 1),
        Bx(ox, oy + 124, 220, 12, '#ecfdf5', null, 0, 1),
        TxP('Client sign-off · colours locked', ox + 12, oy + 141, 9.5, '#047857', 600),
      ],
      printroll: (ox, oy) => [
        Bx(ox + 8, oy + 120, 204, 24, '#334155', '#0f172a', 5, 1.6),
        TxP('ECO-SOLVENT · LAMINATED', ox + 110, oy + 136, 8.5, '#cbd5e1', 700, 'middle'),
        Bx(ox + 56, oy + 60, 24, 26, '#e0f2fe', '#0f172a', 0, 1.6),
        Bx(ox + 74, oy + 16, 132, 92, '#ffffff', '#0f172a', 3, 2),
        Bx(ox + 82, oy + 24, 26, 12, '#06b6d4', null, 0, 1),
        Bx(ox + 111, oy + 24, 26, 12, '#ec4899', null, 0, 1),
        Bx(ox + 140, oy + 24, 26, 12, '#eab308', null, 0, 1),
        Bx(ox + 169, oy + 24, 26, 12, '#111827', null, 0, 1),
        TxP('BRAND PRINT', ox + 140, oy + 74, 14, '#4f46e5', 700, 'middle'),
        LnP(ox + 90, oy + 92, 100, 0, '#cbd5e1', 3.5),
        CiP(ox + 38, oy + 72, 28, '#e0f2fe', '#0f172a', 2),
        CiP(ox + 38, oy + 72, 9, '#bae6fd', '#64748b', 1.4),
        TxP('3M VINYL', ox + 210, oy + 14, 9, '#64748b', 700, 'end'),
      ],
      execmockup: (ox, oy) => [
        Bx(ox, oy, 300, 166, '#e0f2fe', null, 0, 1),
        Bx(ox, oy + 166, 300, 34, '#e2e8f0', null, 0, 1),
        LnP(ox, oy + 166, 300, 0, '#cbd5e1', 1.5),
        Bx(ox + 26, oy + 22, 248, 144, '#f8fafc', '#0f172a', 0, 2.2),
        Bx(ox + 26, oy + 22, 248, 44, '#0f172a', '#0f172a', 0, 1.5),
        TxP('YOUR BRAND', ox + 150, oy + 49, 15, '#fde68a', 700, 'middle'),
        ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
          const gx = ox + 36 + 228 * (i / 5);
          return [CiP(gx, oy + 28, 2, '#fef3c7', '#f59e0b', 0.8), CiP(gx, oy + 60, 2, '#fef3c7', '#f59e0b', 0.8)];
        }),
        Bx(ox + 118, oy + 86, 64, 80, '#dbeafe', '#64748b', 0, 2),
        LnP(ox + 150, oy + 86, 0, 80, '#94a3b8', 1.4),
        LnP(ox + 144, oy + 122, 0, 14, '#475569', 2.4, 'round'),
        LnP(ox + 156, oy + 122, 0, 14, '#475569', 2.4, 'round'),
        Bx(ox + 42, oy + 92, 62, 56, '#eff6ff', '#64748b', 0, 1.8),
        LnP(ox + 73, oy + 92, 0, 56, '#94a3b8', 1.2),
        Bx(ox + 196, oy + 92, 62, 56, '#eff6ff', '#64748b', 0, 1.8),
        LnP(ox + 227, oy + 92, 0, 56, '#94a3b8', 1.2),
        CiP(ox + 266, oy + 36, 14, '#22c55e', '#16a34a', 2),
        LnP(ox + 259, oy + 36, 5, 5, '#ffffff', 2.8, 'round'),
        LnP(ox + 264, oy + 41, 9, -10, '#ffffff', 2.8, 'round'),
        Bx(ox + 6, oy + 152, 16, 14, '#fdba74', '#9a3412', 2, 1.4),
        CiP(ox + 14, oy + 146, 10, '#4ade80', '#16a34a', 1.4),
      ],
    };
    const objects = [
      Box(0, 0, 40, 2.6, '#0f172a', '#0f172a'),
      Txt('STORE TOUR — DESIGN → EXECUTION', 1.2, 0.75, 34, { fill: '#ffffff', weight: 800 }),
      Txt('Affinity Designer → Approval → Print → Installed mockup · मॉकअप प्रेज़ेंटेशन', 1.2, 1.75, 13, { fill: '#94a3b8' }),
      Txt('LAYOUTBUDDY · CLIENT PITCH', 30.4, 1.35, 11, { fill: '#fde68a', weight: 700 }),
      Box(0, 2.6, 40, 0.14, '#6366f1', '#6366f1'),
    ];
    panels.forEach((p, i) => {
      const x = 1.2 + i * 9.6;
      objects.push(Box(x, 3.4, 8.8, 13, '#ffffff', '#e2e8f0', 10));
      objects.push(Circ(x + 0.85, 4.35, 0.42, '#6366f1', '#4f46e5'));
      objects.push(Txt(p.n, x + 0.72, 4.13, 17, { fill: '#ffffff', weight: 800 }));
      objects.push(Txt(p.t, x + 1.5, 3.95, 19, { weight: 700 }));
      objects.push(Txt(p.s, x + 1.5, 4.68, 11, { fill: '#64748b' }));
      /* hero mockup exploded into separate editable layers */
      heroes[p.asset](U(x + p.ax), U(p.ay)).forEach((part) => objects.push(part));
      p.b.forEach((line, j) => objects.push(Txt(line, x + 0.5, 10.6 + j * 0.68, 11.5, { fill: '#334155' })));
      objects.push(Box(x + 0.4, 14.8, 3.4, 0.95, '#eef2ff', '#c7d2fe', 8));
      objects.push(Txt(`STEP ${p.n} OF 04`, x + 0.62, 15.1, 10.5, { fill: '#4338ca', weight: 700 }));
      if (i < 3) objects.push(A('arrow', x + 8.85, 9.45, 0.7, 0.28));
    });
    objects.push(Box(1.2, 17.3, 37.6, 2.7, '#0f172a', '#0f172a', 12));
    objects.push(Txt('MATERIALS   3M Vinyl + 3 mm ACP · LED edge-lit · Warranty 2 yrs', 1.9, 17.85, 13.5, { fill: '#e2e8f0', weight: 600 }));
    objects.push(Txt('TIMELINE   Design 2d → Approval 1d → Print 1d → Install 2h', 1.9, 18.7, 12.5, { fill: '#94a3b8' }));
    objects.push(Circ(33.4, 18.65, 0.34, '#4f46e5', '#4f46e5'));
    objects.push(Circ(34.3, 18.65, 0.34, '#f59e0b', '#f59e0b'));
    objects.push(Circ(35.2, 18.65, 0.34, '#0f172a', '#94a3b8'));
    objects.push(Txt('PANTONE 2935 C', 35.8, 18.4, 10.5, { fill: '#fde68a', weight: 700 }));
    objects.push(Txt('Sab kuch editable — double-click to rename · Export ⬇ PNG / SVG', 1.2, 21.1, 12, { fill: '#64748b' }));
    objects.push(Txt('LayoutBuddy · Store Tour v1.0', 31.6, 21.1, 11, { fill: '#94a3b8' }));
    return { page, objects, name: 'Store Tour — Design → Execution' };
  }

  if (kind === 'fabrication') {
    /* Steel fabrication drawing: base plate plan + section + beam + title block */
    const page = { w: U(6), h: U(4), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const objects = [
      Box(0.08, 0.08, 5.84, 3.84, 'none', '#334155'),
      Txt('STEEL FABRICATION DRAWING', 0.28, 0.26, 12, { fill: '#0f172a', weight: 800 }),
      Txt('Sizes in mm · scale 1:20', 0.28, 0.58, 7.5, { fill: '#64748b' }),
      A('northarrow', 5.42, 0.22, 0.34, 0.52),
      /* base plate plan */
      Txt('BASE PLATE — PLAN', 0.45, 0.98, 7, { fill: '#4338ca', weight: 700 }),
      Box(0.7, 1.2, 1.4, 1.4, '#e2e8f0', '#334155'),
      A('drillhole', 0.8, 1.3, 0.2, 0.2),
      A('drillhole', 1.98, 1.3, 0.2, 0.2),
      A('drillhole', 0.8, 2.48, 0.2, 0.2),
      A('drillhole', 1.98, 2.48, 0.2, 0.2),
      A('boxsection', 1.1, 1.6, 0.6, 0.6),
      A('weld', 2.2, 1.4, 0.8, 0.38, { label: '6' }),
      A('weld', 2.2, 2.1, 0.8, 0.38, { label: '6' }),
      A('dimension', 0.7, 2.65, 1.4, 0.45, { label: '400 mm' }),
      A('dimension', 0, 1.45, 0.9, 0.45, { label: '400 mm', rot: -90 }),
      /* section A—A */
      Txt('SECTION A—A', 3.0, 0.98, 7, { fill: '#4338ca', weight: 700 }),
      Box(3.25, 1.2, 0.5, 1.4, '#e2e8f0', '#334155'),
      Box(3.0, 2.6, 1.0, 0.16, '#cbd5e1', '#334155'),
      Box(2.7, 2.76, 1.9, 0.05, '#64748b', '#64748b'),
      A('levelmark', 4.45, 2.48, 0.8, 0.32, { label: '±0.00' }),
      A('dimension', 2.275, 1.2, 1.4, 0.45, { label: '1550', rot: -90 }),
      A('sectionmark', 4.45, 1.25, 0.8, 0.4, { label: 'A' }),
      /* beam detail */
      Txt('BEAM ISLB 300', 4.3, 0.98, 6.5, { fill: '#4338ca', weight: 700 }),
      A('ibeam', 4.55, 1.2, 0.85, 0.7),
      Txt('20 mm PLATE', 4.42, 2.05, 6.5, { fill: '#64748b' }),
      /* notes + title block */
      Box(0.28, 3.15, 3.1, 0.6, '#f8fafc', '#e2e8f0', 4),
      Txt('1. M20 anchor bolts, embed 300', 0.38, 3.3, 6, { fill: '#334155' }),
      Txt('2. Fillet weld 6 mm all round', 0.38, 3.45, 6, { fill: '#334155' }),
      Txt('3. Red oxide + 2 coats enamel', 0.38, 3.6, 6, { fill: '#334155' }),
      A('titleblock', 3.55, 3.15, 2.2, 0.68),
    ];
    return { page, objects, name: 'Steel Fabrication Drawing' };
  }

  if (kind === 'electrical') {
    /* Electrical layout: walls, lights, sockets, switch, cable routes, legend */
    const page = { w: U(6), h: U(5), bg: '#ffffff' };
    const objects = [
      Txt('ELECTRICAL LAYOUT', 0.35, 0.26, 12, { fill: '#0f172a', weight: 800 }),
      Txt('Lighting · power · points', 0.35, 0.56, 7.5, { fill: '#64748b' }),
      /* legend */
      { id: id(), type: 'rect', x: U(3.7), y: U(0.14), w: U(2.15), h: U(0.66), rot: 0, fill: '#ffffff', stroke: '#e2e8f0', sw: 1.5, rx: 5 },
      Txt('LEGEND ○ light □ sock', 3.85, 0.3, 6, { fill: '#475569', weight: 700 }),
      Txt('▯ switch  – – cable', 3.85, 0.5, 6, { fill: '#64748b' }),
      /* walls with door gap at bottom centre */
      Ac('wall', 3, 0.95, 6, 0.18, 0),
      Ac('wall', 0.1, 2.75, 3.6, 0.18, 90),
      Ac('wall', 5.9, 2.75, 3.6, 0.18, 90),
      Ac('wall', 1.3, 4.45, 2.4, 0.18, 0),
      Ac('wall', 4.4, 4.45, 3.0, 0.18, 0),
      A('opening', 2.5, 4.36, 0.4, 0.18),
      A('switch', 3.05, 4.26, 0.5, 0.28),
      /* ceiling lights */
      A('ceilinglight', 1.15, 1.5, 0.5, 0.5),
      A('ceilinglight', 4.55, 1.5, 0.5, 0.5),
      A('ceilinglight', 1.15, 3.4, 0.5, 0.5),
      A('ceilinglight', 4.55, 3.4, 0.5, 0.5),
      A('ceilinglight', 2.85, 2.4, 0.55, 0.55),
      /* sockets */
      A('socket', 0.3, 1.9, 0.3, 0.3),
      A('socket', 5.45, 2.9, 0.3, 0.3),
      A('socket', 0.3, 3.7, 0.3, 0.3),
      /* cable runs + cove LED */
      A('cable', 1.0, 1.05, 3.8, 0.22, { label: 'LIGHTING CIRCUIT' }),
      A('cable', 2.3, 1.15, 2.2, 0.22, { rot: -90 }),
      A('ledroute', 0.55, 4.0, 4.8, 0.28, { label: 'COVE LED' }),
      Txt('LIVING ROOM', 1.5, 2.05, 9, { fill: '#94a3b8', weight: 700 }),
    ];
    return { page, objects, name: 'Electrical Layout — Lighting & Power' };
  }

  if (kind === 'cutlist') {
    /* Furniture cut list: plan + side elevation + dimensioned cut-list table */
    const page = { w: U(5.6), h: U(4), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const objects = [
      Txt('DINING TABLE — CUT LIST', 0.35, 0.24, 11, { fill: '#0f172a', weight: 800 }),
      Txt('6 seater · Sheesham + ply · sizes in mm', 0.35, 0.52, 7, { fill: '#64748b' }),
      /* plan */
      A('diningtable', 0.55, 0.95, 2.1, 1.35),
      A('dimension', 0.55, 2.38, 2.1, 0.45, { label: '1100 mm' }),
      A('dimension', 0, 1.1, 0.8, 0.45, { label: '750 mm', rot: -90 }),
      /* side elevation */
      Txt('SIDE ELEVATION', 0.55, 3.0, 6.5, { fill: '#4338ca', weight: 700 }),
      Box(0.55, 3.1, 2.1, 0.09, '#b45309', '#78350f'),
      Box(0.62, 3.19, 0.11, 0.55, '#92400e', '#78350f'),
      Box(2.47, 3.19, 0.11, 0.55, '#92400e', '#78350f'),
      Box(0.73, 3.22, 1.74, 0.07, '#a16207', '#78350f'),
      Txt('8×40 screws · dowels 8×30', 0.55, 3.9, 6, { fill: '#64748b' }),
      /* cut-list table */
      Box(2.95, 0.85, 2.4, 3.0, '#ffffff', '#e2e8f0', 8),
      Box(2.95, 0.85, 2.4, 0.34, '#0f172a', '#0f172a', 8),
      Txt('CUT LIST (mm)', 3.08, 0.94, 8, { fill: '#ffffff', weight: 700 }),
      Txt('PART', 3.08, 1.3, 6.5, { fill: '#64748b', weight: 700 }),
      Txt('SIZE', 4.05, 1.3, 6.5, { fill: '#64748b', weight: 700 }),
      Txt('QTY', 5.0, 1.3, 6.5, { fill: '#64748b', weight: 700 }),
      ...[
        ['Top', '1100×750×18', '1'],
        ['Side rail', '1064×90×18', '2'],
        ['End rail', '614×90×18', '2'],
        ['Leg', '700×70×70', '4'],
        ['Apron', '950×60×20', '2'],
        ['Stretcher', '900×50×20', '2'],
        ['Gusset', '150×150×18', '4'],
      ].flatMap((r, i) => {
        const y = 1.52 + i * 0.3;
        return [
          Txt(r[0], 3.08, y, 6, { fill: '#334155' }),
          Txt(r[1], 4.05, y, 5.5, { fill: '#4338ca', weight: 700 }),
          Txt(r[2], 5.02, y, 6, { fill: '#334155' }),
          Box(3.08, y + 0.12, 2.15, 0.015, '#e2e8f0', '#e2e8f0'),
        ];
      }),
      Txt('Sheesham · PU finish', 3.08, 3.72, 6, { fill: '#64748b' }),
    ];
    return { page, objects, name: 'Furniture Cut List — Dining Table' };
  }

  if (kind === 'gate') {
    /* Sliding gate elevation: MS frame, bars, lock, wheels, dims */
    const page = { w: U(5.4), h: U(3.5), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const objects = [
      Txt('SLIDING GATE — FABRICATION', 0.3, 0.22, 10, { fill: '#0f172a', weight: 800 }),
      Txt('MS pipe 40×40 · 4500×2100 mm', 0.3, 0.48, 6.5, { fill: '#64748b' }),
      Box(0.4, 0.8, 4.0, 1.7, 'none', '#334155'),
      /* vertical bars */
      ...Array.from({ length: 12 }, (_, i) => Box(0.55 + i * 0.31, 0.92, 0.09, 1.46, '#e2e8f0', '#334155')),
      /* horizontal rails */
      Box(0.5, 1.1, 3.8, 0.08, '#cbd5e1', '#94a3b8'),
      Box(0.5, 2.14, 3.8, 0.08, '#cbd5e1', '#94a3b8'),
      /* lock + wheels + guide post */
      Box(3.95, 1.5, 0.28, 0.34, '#0f172a', '#0f172a'),
      Txt('LOCK', 3.86, 1.96, 5.5, { fill: '#64748b' }),
      A('circle', 0.6, 2.46, 0.26, 0.26),
      A('circle', 3.9, 2.46, 0.26, 0.26),
      Box(4.6, 0.65, 0.13, 2.07, '#94a3b8', '#64748b'),
      /* ground + dimensions */
      Box(0.2, 2.72, 4.9, 0.04, '#64748b', '#64748b'),
      Txt('GROUND', 4.5, 2.86, 5.5, { fill: '#64748b' }),
      A('dimension', 0.4, 2.9, 4.0, 0.4, { label: '4500 mm' }),
      A('dimension', 4.1, 0.8, 1.7, 0.45, { label: '2100 mm', rot: -90 }),
      Txt('Wheels Ø100 · lock 300×350 · enamel finish', 0.3, 3.42, 6, { fill: '#64748b' }),
    ];
    return { page, objects, name: 'Sliding Gate — Fabrication Drawing' };
  }

  if (kind === 'hoarding') {
    /* Flex hoarding mockup: 8×4 ft board on wall with print + dimension notes */
    const page = { w: U(4), h: U(3), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const objects = [
      Txt('FLEX HOARDING — MOCKUP', 0.3, 0.2, 9, { fill: '#0f172a', weight: 800 }),
      Box(0, 2.3, 4, 0.7, '#f1f5f9', '#e2e8f0'),
      Box(0.2, 0.38, 3.6, 1.7, '#e2e8f0', '#cbd5e1'),
      Box(0.5, 0.5, 3.0, 1.4, '#334155', '#0f172a'),
      Box(0.57, 0.57, 2.86, 1.26, '#1d4ed8', '#1d4ed8'),
      Txt('YOUR BRAND HERE', 1.05, 1.0, 8, { fill: '#ffffff', weight: 800 }),
      Txt('8×4 ft · FLEX PRINT', 1.12, 1.35, 6, { fill: '#bfdbfe' }),
      Box(0.7, 1.9, 0.1, 0.4, '#64748b', '#475569'),
      Box(3.2, 1.9, 0.1, 0.4, '#64748b', '#475569'),
      Box(0.55, 2.3, 2.9, 0.06, '#cbd5e1', '#cbd5e1'),
      A('dimension', 0.5, 2.45, 3.0, 0.4, { label: '8 ft / 2440 mm' }),
      A('dimension', 3.11, 0.5, 1.4, 0.42, { label: '4 ft', rot: -90 }),
      Txt('PRINT: flex + eyelets · MS frame 25×25', 0.3, 2.97, 6, { fill: '#64748b' }),
    ];
    return { page, objects, name: 'Flex Hoarding Mockup — 8×4 ft' };
  }

  /* ============================================================
     HOSPITAL — complete 3-floor plan (24 × 16 m each floor)
     ============================================================ */
  if (kind === 'hosp1' || kind === 'hosp2' || kind === 'hosp3') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const RF = '#f1f5f9', RS = '#94a3b8';                 /* room floor */
    const BEDF = '#dbeafe', BEDS = '#2563eb';             /* beds */
    const OTF = '#ecfdf5', OTS = '#059669';               /* theatres */
    const BLUE = '#1d4ed8';
    const Bed = (x, y) => [
      Box(x, y, 0.95, 1.9, BEDF, BEDS, 4),
      Box(x + 0.06, y + 0.06, 0.83, 0.4, '#eff6ff', '#2563eb', 3),
    ];
    const objects = [];

    /* ---------- shared outer shell + corridor (same on all floors) ---------- */
    objects.push(
      Box(0, 7, 24, 2, '#f8fafc', '#e2e8f0'),             /* corridor */
      Ac('wall', 12, 0.1, 24, 0.2, 0),                    /* top */
      Ac('wall', 0.1, 8, 16, 0.2, 90),                    /* left */
      Ac('wall', 23.9, 8, 16, 0.2, 90),                   /* right */
      Ac('wall', 1.5, 15.9, 3, 0.2, 0),                   /* bottom 0–3 */
      Ac('wall', 15, 15.9, 18, 0.2, 0),                   /* bottom 6–24 */
      A('opening', 3, 15.8, 3, 0.2),                      /* main entrance gap */
      /* y = 9 wall (corridor ↔ lower rooms) is FLOOR-SPECIFIC — each floor
         below defines its own door gaps (ground has the medical-store door) */
      /* core verticals y9–16: stairs | lift+store | rest */
      Ac('wall', 9, 12.5, 7, 0.2, 90),
      Ac('wall', 11.5, 12.5, 7, 0.2, 90),
      Ac('wall', 13.5, 12.5, 7, 0.2, 90),
      Ac('wall', 19, 12.5, 7, 0.2, 90),
      Ac('wall', 12.5, 12, 2, 0.2, 0),                    /* lift | store */
    );

    if (kind === 'hosp1') {
      /* ================= GROUND FLOOR ================= */
      objects.push(
        /* room floors */
        Box(0, 0, 6, 7, RF, RS), Box(6, 0, 6, 7, RF, RS),
        Box(12, 0, 6, 7, RF, RS), Box(18, 0, 6, 7, RF, RS),
        Box(0, 9, 6.5, 7, RF, RS), Box(6.5, 9, 2.5, 7, RF, RS),  /* waiting | MEDICAL STORE */
        Box(11.5, 9, 2, 3, RF, RS), Box(11.5, 12, 2, 4, RF, RS),
        Box(13.5, 9, 5.5, 7, RF, RS), Box(19, 9, 5, 7, RF, RS),
        /* y=9 corridor wall — gaps: 4–5 waiting · 7–8 MEDICAL STORE ·
           10–11 stairs · 12–13 lift · 15–16 pharmacy · 21–22 casualty */
        Ac('wall', 2, 9, 4, 0.2, 0),
        Ac('wall', 6, 9, 2, 0.2, 0),
        Ac('wall', 9, 9, 2, 0.2, 0),
        Ac('wall', 11.5, 9, 1, 0.2, 0),
        Ac('wall', 14, 9, 2, 0.2, 0),
        Ac('wall', 18.5, 9, 5, 0.2, 0),
        Ac('wall', 23, 9, 2, 0.2, 0),
        Ac('wall', 6.5, 12.5, 7, 0.2, 90),                /* waiting | medical store */
        A('door', 4, 8.5, 0.9, 0.9),
        A('door', 7, 8.5, 0.9, 0.9),
        A('door', 10, 8.5, 0.9, 0.9),
        A('opening', 12, 8.9, 1, 0.2),
        A('door', 15, 8.5, 0.9, 0.9),
        A('door', 21, 8.5, 0.9, 0.9),
        /* top-room dividers + corridor wall y=7 (gaps at doors) */
        Ac('wall', 6, 3.5, 7, 0.2, 90),
        Ac('wall', 12, 3.5, 7, 0.2, 90),
        Ac('wall', 18, 3.5, 7, 0.2, 90),
        Ac('wall', 1.25, 7, 2.5, 0.2, 0),
        Ac('wall', 6, 7, 5, 0.2, 0),
        Ac('wall', 12, 7, 5, 0.2, 0),
        Ac('wall', 18, 7, 5, 0.2, 0),
        Ac('wall', 22.75, 7, 2.5, 0.2, 0),
        A('door', 2.5, 6.5, 0.9, 0.9), A('door', 8.5, 6.5, 0.9, 0.9),
        A('door', 14.5, 6.5, 0.9, 0.9), A('door', 20.5, 6.5, 0.9, 0.9),
        /* OPD cabins */
        A('desk', 0.4, 0.5, 1.4, 0.8), A('officechair', 0.9, 1.45, 0.6, 0.6),
        Box(3.6, 4.1, 1.9, 0.85, '#e0f2fe', '#0284c7', 4),
        A('desk', 6.4, 0.5, 1.4, 0.8), A('officechair', 6.9, 1.45, 0.6, 0.6),
        Box(9.6, 4.1, 1.9, 0.85, '#e0f2fe', '#0284c7', 4),
        A('desk', 12.4, 0.5, 1.4, 0.8), A('officechair', 12.9, 1.45, 0.6, 0.6),
        Box(15.6, 4.1, 1.9, 0.85, '#e0f2fe', '#0284c7', 4),
        /* diagnostic */
        Box(18.6, 1, 2.3, 1.5, '#e2e8f0', '#64748b', 6),
        A('counter', 21.4, 4.6, 2.2, 0.8),
        /* reception + waiting */
        A('counter', 0.5, 9.5, 2.5, 0.9),
        A('sofa', 3.6, 13.9, 2.0, 0.9),
        A('sofa', 3.6, 12.3, 2.0, 0.9),
        A('sofa', 0.6, 12.6, 2.0, 0.9),
        A('plant', 5.9, 9.6, 0.55, 0.55),
        /* MEDICAL STORE (public, next to entrance) */
        A('counter', 6.8, 9.5, 1.9, 0.8),
        Box(6.6, 12.0, 0.35, 3.6, '#fef3c7', '#d97706'),
        Box(8.65, 12.0, 0.35, 3.6, '#fef3c7', '#d97706'),
        /* stairs + lift + store */
        A('stairs', 9.15, 10.2, 2.2, 4.4),
        Box(11.6, 9.1, 1.8, 2.8, '#e2e8f0', '#64748b', 4),
        Box(11.6, 12.3, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
        Box(11.6, 13.0, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
        /* pharmacy */
        A('counter', 14, 9.5, 2.6, 0.9),
        Box(13.7, 12.2, 0.4, 3.8, '#fef3c7', '#d97706'),
        Box(18.6, 12.2, 0.4, 3.8, '#fef3c7', '#d97706'),
        /* casualty trolleys */
        Box(19.5, 10, 1.9, 0.9, '#fee2e2', '#dc2626', 4),
        Box(22, 10, 1.9, 0.9, '#fee2e2', '#dc2626', 4),
        Box(19.5, 12.3, 1.9, 0.9, '#fee2e2', '#dc2626', 4),
        /* labels */
        Tx('OPD — 1', 0.4, 6.6, 10.5, { weight: 700, fill: BLUE }),
        Tx('OPD — 2', 6.4, 6.6, 10.5, { weight: 700, fill: BLUE }),
        Tx('OPD — 3', 12.4, 6.6, 10.5, { weight: 700, fill: BLUE }),
        Tx('DIAGNOSTIC (X-RAY + LAB)', 18.4, 6.6, 9.5, { weight: 700, fill: BLUE }),
        Tx('X-RAY MACHINE', 18.7, 2.9, 7.5, { fill: MID }),
        Tx('WAITING HALL', 4.3, 11.4, 11, { weight: 700 }),
        Tx('RECEPTION', 0.6, 11.0, 9, { weight: 700, fill: '#047857' }),
        Tx('MEDICAL STORE', 6.65, 11.6, 9, { weight: 700, fill: '#b45309' }),
        Tx('OTC + PRESCRIPTION', 6.6, 15.6, 6.5, { fill: MID }),
        Tx('STAIRS', 9.35, 15.6, 8.5, { weight: 700 }),
        Tx('LIFT', 11.9, 10.7, 8.5, { weight: 700 }),
        Tx('STORE', 11.85, 14.6, 8, { weight: 700, fill: MID }),
        Tx('PHARMACY', 14.9, 11.7, 11, { weight: 700, fill: '#b45309' }),
        Tx('PRESCRIPTION COUNTER', 14.1, 10.8, 7, { fill: MID }),
        Tx('CASUALTY / EMT', 19.6, 15.6, 10.5, { weight: 700, fill: '#b91c1c' }),
        Tx('MAIN ENTRANCE', 3.15, 15.3, 9, { fill: MID }),
        Tx('🏥 CITY HOSPITAL — GROUND FLOOR', 0.4, 8.35, 13, { weight: 800, fill: BLUE }),
        Tx('24 × 16 m · OPD · PHARMACY · CASUALTY', 14.7, 8.35, 9, { fill: MID }),
      );
      return { page, objects, name: 'Hospital — Ground Floor (24×16 m)' };
    }

    if (kind === 'hosp2') {
      /* ================= FIRST FLOOR ================= */
      objects.push(
        Box(0, 0, 9, 7, RF, RS), Box(9, 0, 9, 7, RF, RS),
        Box(18, 0, 6, 3.5, RF, RS), Box(18, 3.5, 6, 3.5, RF, RS),
        Box(0, 9, 9, 7, RF, RS),
        Box(11.5, 9, 2, 3, RF, RS), Box(11.5, 12, 2, 4, RF, RS),
        Box(13.5, 9, 5.5, 7, RF, RS),
        Box(19, 9, 5, 3.5, RF, RS), Box(19, 12.5, 5, 3.5, RF, RS),
        /* y=9 corridor wall — gaps: 4–5 ICU · 10–11 stairs · 12–13 lift · 15–16 recovery · 21–22 W.C. */
        Ac('wall', 2, 9, 4, 0.2, 0),
        Ac('wall', 7.5, 9, 5, 0.2, 0),
        Ac('wall', 11.5, 9, 1, 0.2, 0),
        Ac('wall', 14, 9, 2, 0.2, 0),
        Ac('wall', 18.5, 9, 5, 0.2, 0),
        Ac('wall', 23, 9, 2, 0.2, 0),
        A('door', 4, 8.5, 0.9, 0.9),
        A('door', 10, 8.5, 0.9, 0.9),
        A('opening', 12, 8.9, 1, 0.2),
        A('door', 15, 8.5, 0.9, 0.9),
        A('door', 21, 8.5, 0.9, 0.9),
        /* dividers + corridor wall y=7 (gaps 2.5–3.5, 11.5–12.5, 19.5–20.5) */
        Ac('wall', 9, 3.5, 7, 0.2, 90),
        Ac('wall', 18, 3.5, 7, 0.2, 90),
        Ac('wall', 21.5, 3.5, 7, 0.2, 90),
        Ac('wall', 1.25, 7, 2.5, 0.2, 0),
        Ac('wall', 7.5, 7, 6, 0.2, 0),
        Ac('wall', 13, 7, 5, 0.2, 0),
        Ac('wall', 18, 7, 3, 0.2, 0),
        Ac('wall', 22.25, 7, 3.5, 0.2, 0),
        A('door', 2.5, 6.5, 0.9, 0.9), A('door', 11.5, 6.5, 0.9, 0.9),
        A('door', 19.5, 6.5, 0.9, 0.9),
        Ac('wall', 21.5, 12.5, 5, 0.2, 0),                /* W.C. M | F */
        /* ward dividers inside rooms (bed bays) — none: open wards */
        /* MALE WARD — 8 beds (2 rows × 4) */
        ...Bed(0.6, 1.0), ...Bed(2.55, 1.0), ...Bed(4.5, 1.0), ...Bed(6.45, 1.0),
        ...Bed(0.6, 3.9), ...Bed(2.55, 3.9), ...Bed(4.5, 3.9), ...Bed(6.45, 3.9),
        /* FEMALE WARD — 8 beds */
        ...Bed(9.6, 1.0), ...Bed(11.55, 1.0), ...Bed(13.5, 1.0), ...Bed(15.45, 1.0),
        ...Bed(9.6, 3.9), ...Bed(11.55, 3.9), ...Bed(13.5, 3.9), ...Bed(15.45, 3.9),
        /* ICU — 6 beds */
        ...Bed(0.6, 10.0), ...Bed(2.55, 10.0), ...Bed(4.5, 10.0),
        ...Bed(0.6, 13.0), ...Bed(2.55, 13.0), ...Bed(4.5, 13.0),
        Box(0.6, 9.25, 0.9, 0.45, '#0f172a', '#0f172a', 2),
        Box(2.55, 9.25, 0.9, 0.45, '#0f172a', '#0f172a', 2),
        /* RECOVERY — 6 beds */
        ...Bed(14.0, 10.0), ...Bed(15.95, 10.0), ...Bed(17.9, 10.0),
        ...Bed(14.0, 13.0), ...Bed(15.95, 13.0), ...Bed(17.9, 13.0),
        /* nurse / doctor */
        A('counter', 18.4, 4.3, 2.3, 0.9),
        A('desk', 18.4, 0.5, 1.4, 0.8), A('officechair', 18.9, 1.45, 0.6, 0.6),
        /* stairs / lift / linen */
        A('stairs', 9.15, 10.2, 2.2, 4.4),
        Box(11.6, 9.1, 1.8, 2.8, '#e2e8f0', '#64748b', 4),
        Box(11.6, 12.3, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
        Box(11.6, 13.0, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
        /* washrooms */
        A('washbasin', 19.3, 9.4, 0.7, 0.5), A('washbasin', 20.6, 9.4, 0.7, 0.5),
        A('washbasin', 19.3, 12.9, 0.7, 0.5), A('washbasin', 20.6, 12.9, 0.7, 0.5),
        /* labels */
        Tx('GENERAL WARD — MALE (8 BEDS)', 0.5, 6.6, 10.5, { weight: 700, fill: BLUE }),
        Tx('GENERAL WARD — FEMALE (8 BEDS)', 9.5, 6.6, 10.5, { weight: 700, fill: BLUE }),
        Tx("DOCTOR'S ROOM", 18.4, 3.1, 9.5, { weight: 700 }),
        Tx('NURSE STATION', 18.4, 6.6, 9.5, { weight: 700, fill: '#047857' }),
        Tx('ICU — 6 BEDS · CRITICAL CARE', 0.5, 15.6, 10.5, { weight: 700, fill: '#b91c1c' }),
        Tx('STAIRS', 9.35, 15.6, 8.5, { weight: 700 }),
        Tx('LIFT', 11.9, 10.7, 8.5, { weight: 700 }),
        Tx('LINEN + STORE', 11.6, 14.6, 7.5, { weight: 700, fill: MID }),
        Tx('RECOVERY / OBSERVATION', 13.9, 15.6, 9.5, { weight: 700, fill: '#047857' }),
        Tx('W.C. — M', 19.4, 12.1, 9, { weight: 700, fill: MID }),
        Tx('W.C. — F', 19.4, 15.6, 9, { weight: 700, fill: MID }),
        Tx('🏥 CITY HOSPITAL — FIRST FLOOR', 0.4, 8.35, 13, { weight: 800, fill: BLUE }),
        Tx('24 × 16 m · WARDS · ICU · RECOVERY', 15.0, 8.35, 9, { fill: MID }),
      );
      return { page, objects, name: 'Hospital — First Floor (24×16 m)' };
    }

    /* ================= SECOND FLOOR ================= */
    objects.push(
      Box(0, 0, 7, 7, RF, RS), Box(7, 0, 7, 7, RF, RS),
      Box(14, 0, 4, 3.5, RF, RS), Box(14, 3.5, 4, 3.5, RF, RS),
      Box(18, 0, 6, 7, RF, RS),
      Box(0, 9, 9, 7, RF, RS),
      Box(11.5, 9, 2, 3, RF, RS), Box(11.5, 12, 2, 4, RF, RS),
      Box(13.5, 9, 5.5, 7, RF, RS), Box(19, 9, 5, 7, RF, RS),
      /* y=9 corridor wall — gaps: 4–5 physio · 10–11 stairs · 12–13 lift · 15–16 conference · 21–22 lounge */
      Ac('wall', 2, 9, 4, 0.2, 0),
      Ac('wall', 7.5, 9, 5, 0.2, 0),
      Ac('wall', 11.5, 9, 1, 0.2, 0),
      Ac('wall', 14, 9, 2, 0.2, 0),
      Ac('wall', 18.5, 9, 5, 0.2, 0),
      Ac('wall', 23, 9, 2, 0.2, 0),
      A('door', 4, 8.5, 0.9, 0.9),
      A('door', 10, 8.5, 0.9, 0.9),
      A('opening', 12, 8.9, 1, 0.2),
      A('door', 15, 8.5, 0.9, 0.9),
      A('door', 21, 8.5, 0.9, 0.9),
      /* dividers + corridor wall y=7 (gaps 2.5–3.5, 9.5–10.5, 15.5–16.5, 20.5–21.5) */
      Ac('wall', 7, 3.5, 7, 0.2, 90),
      Ac('wall', 14, 3.5, 7, 0.2, 90),
      Ac('wall', 18, 3.5, 7, 0.2, 90),
      Ac('wall', 1.25, 7, 2.5, 0.2, 0),
      Ac('wall', 6.5, 7, 6, 0.2, 0),
      Ac('wall', 13, 7, 5, 0.2, 0),
      Ac('wall', 18.5, 7, 4, 0.2, 0),
      Ac('wall', 22.75, 7, 2.5, 0.2, 0),
      A('door', 2.5, 6.5, 0.9, 0.9), A('door', 9.5, 6.5, 0.9, 0.9),
      A('door', 15.5, 6.5, 0.9, 0.9), A('door', 20.5, 6.5, 0.9, 0.9),
      Ac('wall', 16, 3.5, 4, 0.2, 0),                    /* scrub | sterile */
      /* OT — 1 */
      Box(2.3, 2.5, 2.3, 1.1, OTF, OTS, 6),
      Box(2.6, 1.1, 1.7, 0.5, '#d1fae5', OTS, 4),
      Box(2.4, 4.4, 0.7, 0.7, '#ccfbf1', OTS, 35),
      /* OT — 2 */
      Box(9.3, 2.5, 2.3, 1.1, OTF, OTS, 6),
      Box(9.6, 1.1, 1.7, 0.5, '#d1fae5', OTS, 4),
      Box(9.4, 4.4, 0.7, 0.7, '#ccfbf1', OTS, 35),
      /* scrub + sterile */
      Box(14.3, 0.5, 1.4, 0.6, '#ccfbf1', OTS, 4),
      Box(14.3, 4.1, 1.4, 0.6, '#fef3c7', '#d97706', 4),
      Box(16.4, 4.1, 1.4, 0.6, '#fef3c7', '#d97706', 4),
      Box(14.3, 5.4, 3.4, 0.35, '#fde68a', '#d97706'),
      /* admin */
      A('meetingtable', 19.2, 1.0, 2.6, 1.4),
      A('desk', 22.0, 4.6, 1.5, 0.8), A('officechair', 22.4, 5.5, 0.6, 0.6),
      /* physio */
      Box(1.0, 10.4, 3.2, 1.8, '#fef3c7', '#d97706', 6),
      A('sofa', 5.6, 14.6, 2.0, 0.9),
      /* core */
      A('stairs', 9.15, 10.2, 2.2, 4.4),
      Box(11.6, 9.1, 1.8, 2.8, '#e2e8f0', '#64748b', 4),
      Box(11.6, 12.3, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
      Box(11.6, 13.0, 1.8, 0.3, '#cbd5e1', '#94a3b8'),
      /* conference + lounge */
      A('meetingtable', 14.6, 11.0, 3.8, 1.7),
      A('sofa', 19.5, 10.0, 2.0, 0.9), A('sofa', 21.8, 10.0, 2.0, 0.9),
      A('tv', 21.0, 13.4, 1.9, 1.05),
      A('plant', 19.4, 15.0, 0.55, 0.55),
      /* labels */
      Tx('OPERATION THEATRE — 1', 0.4, 6.6, 10, { weight: 700, fill: '#047857' }),
      Tx('OPERATION THEATRE — 2', 7.4, 6.6, 10, { weight: 700, fill: '#047857' }),
      Tx('SCRUB', 14.3, 3.1, 9, { weight: 700, fill: '#047857' }),
      Tx('STERILE STORE', 14.3, 6.6, 8.5, { weight: 700, fill: '#b45309' }),
      Tx('ADMIN & OFFICE', 18.4, 6.6, 10, { weight: 700, fill: BLUE }),
      Tx('PHYSIOTHERAPY & REHAB', 0.5, 15.6, 10, { weight: 700, fill: '#b45309' }),
      Tx('STAIRS', 9.35, 15.6, 8.5, { weight: 700 }),
      Tx('LIFT', 11.9, 10.7, 8.5, { weight: 700 }),
      Tx('STORE', 11.85, 14.6, 8, { weight: 700, fill: MID }),
      Tx('CONFERENCE HALL', 14.2, 15.6, 10, { weight: 700, fill: BLUE }),
      Tx("DOCTORS' LOUNGE", 19.5, 12.7, 9.5, { weight: 700, fill: '#047857' }),
      Tx('🏥 CITY HOSPITAL — SECOND FLOOR', 0.4, 8.35, 13, { weight: 800, fill: BLUE }),
      Tx('24 × 16 m · OT · STERILE · ADMIN', 15.2, 8.35, 9, { fill: MID }),
    );
    return { page, objects, name: 'Hospital — Second Floor (24×16 m)' };
  }

  if (kind === 'hosp4') {
    /* ===== HOSPITAL FRONT ELEVATION — 3 floors · sign board · ACP cladding facade ===== */
    const page = { w: U(16), h: U(12.4), bg: '#ffffff' };
    const Box = (x, y, ww, hh, fill, stroke, rx = 0) => ({
      id: id(), type: 'rect', x: U(x), y: U(y), w: U(ww), h: U(hh), rot: 0,
      fill, stroke: stroke || fill, sw: 1.5, rx,
    });
    const objects = [
      /* ground line + building mass (14 m wide, 9.5 m tall = G+2) */
      { id: id(), type: 'line', x: U(0.3), y: U(10.8), w: U(15.4), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(1.0, 1.3, 14, 9.5, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      /* floor bands */
      Box(1.0, 7.1, 14, 0.28, '#e2e8f0', '#94a3b8'),
      Box(1.0, 3.8, 14, 0.28, '#e2e8f0', '#94a3b8'),
      /* ACP cladding pilasters — left & right on 1st + 2nd floor */
      A('acpcladding', 1.1, 4.1, 1.3, 3.0, { tgrp: 'front', trole: 'accent' }),
      A('acpcladding', 13.6, 4.1, 1.3, 3.0, { tgrp: 'front', trole: 'accent' }),
      A('acpcladding', 1.1, 7.4, 1.3, 3.3, { tgrp: 'front', trole: 'accent' }),
      A('acpcladding', 13.6, 7.4, 1.3, 3.3, { tgrp: 'front', trole: 'accent' }),
      /* 2nd floor windows */
      A('window', 3.0, 1.9, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }), A('window', 5.6, 1.9, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', 8.2, 1.9, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }), A('window', 10.8, 1.9, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }),
      /* 1st floor windows */
      A('window', 3.0, 5.2, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }), A('window', 5.6, 5.2, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', 8.2, 5.2, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }), A('window', 10.8, 5.2, 1.6, 1.5, { tgrp: 'front', trole: 'glass' }),
      /* ---- ground floor: medical store · entrance · OPD glazing ---- */
      A('shutter', 2.2, 8.3, 2.4, 2.4, { tgrp: 'front', trole: 'accent' }),
      A('signboard', 2.15, 7.5, 2.5, 0.6, { label: 'MEDICAL STORE' }),
      A('entrance', 6.7, 7.6, 2.6, 3.1, { tgrp: 'front', trole: 'accent' }),
      A('canopy', 6.4, 7.35, 3.2, 0.45, { tgrp: 'front', trole: 'primary' }),
      A('glazing', 10.3, 8.2, 3.0, 2.4, { tgrp: 'front', trole: 'glass' }),
      A('glowsign', 10.4, 7.5, 2.4, 0.55, { label: 'EMERGENCY', tgrp: 'front', trole: 'accent' }),
      /* ---- top: fascia band + main sign board ---- */
      A('fascia', 0.7, 0.55, 14.6, 0.8, { label: 'CITY HOSPITAL', tgrp: 'front', trole: 'primary' }),
      A('signboard', 5.4, 0.15, 5.2, 1.0, { label: 'CITY HOSPITAL' }),
      /* dimension lines */
      A('dimension', 1.0, 10.95, 14, 0.42, { label: '16000 mm' }),
      A('dimension', 10.9, 5.84, 9.5, 0.42, { rot: -90, label: '11600 mm' }),  /* center at x15.65 */
      /* decor + notes */
      A('plant', 0.4, 10.2, 0.5, 0.5),
      A('plant', 15.05, 10.2, 0.5, 0.5),
      Tx('HOSPITAL — FRONT ELEVATION (3 FLOORS)', 1.0, 11.75, 13, { weight: 800, fill: '#1d4ed8' }),
      Tx('ACP 4 mm cladding · sign board 5.2×1.0 m · glass entrance + fascia · sizes in mm', 1.0, 12.1, 8, { fill: MID }),
    ];
    return { page, objects, name: 'Hospital — Front Elevation (ACP facade)' };
  }

  /* ============================ HOTEL ============================ */
  if (kind === 'hotel1') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const objects = [
      /* room floors */
      Box(0, 0, 8, 7, RF, RS), Box(8, 0, 5, 7, RF, RS), Box(13, 0, 3, 7, RF, RS),
      Box(16, 0, 2, 7, RF, RS), Box(18, 0, 6, 7, RF, RS),
      Box(0, 9, 7, 7, RF, RS), Box(7, 9, 10, 7, RF, RS), Box(17, 9, 7, 7, RF, RS),
      /* outer shell + main entrance */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 5.5, 15.9, 11, 0.2, 0),
      Ac('wall', 19, 15.9, 10, 0.2, 0),
      A('opening', 11, 15.8, 3, 0.2),
      A('ddoor', 11.5, 15, 1, 1),
      /* corridor wall y7 — gaps3.5–4.5 ·10.5–11.5 ·14.5–15.5 ·16.5–17.5 ·21–22 */
      Ac('wall', 1.75, 7, 3.5, 0.2, 0),
      Ac('wall', 7.45, 7, 6.1, 0.2, 0),
      Ac('wall', 12.95, 7, 3.1, 0.2, 0),
      Ac('wall', 16, 7, 1, 0.2, 0),
      Ac('wall', 19.25, 7, 3.5, 0.2, 0),
      Ac('wall', 22.95, 7, 2.1, 0.2, 0),
      A('door', 3.5, 6.5, 0.9, 0.9),
      A('door', 10.5, 6.5, 0.9, 0.9),
      A('opening', 14.5, 6.9, 1, 0.2),
      A('opening', 16.5, 6.9, 1, 0.2),
      A('door', 21, 6.5, 0.9, 0.9),
      /* wall y9 — front office · LOBBY (open) · restaurant */
      Ac('wall', 1.75, 9, 3.5, 0.2, 0),
      Ac('wall', 5.7, 9, 2.6, 0.2, 0),
      Ac('wall', 18.25, 9, 2.5, 0.2, 0),
      Ac('wall', 22.2, 9, 3.6, 0.2, 0),
      A('door', 3.5, 8.5, 0.9, 0.9),
      A('opening', 7, 8.9, 10, 0.2),
      A('door', 19.5, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 8, 3.5, 7, 0.2, 90),
      Ac('wall', 13, 3.5, 7, 0.2, 90),
      Ac('wall', 16, 3.5, 7, 0.2, 90),
      Ac('wall', 18, 3.5, 7, 0.2, 90),
      Ac('wall', 7, 12.5, 7, 0.2, 90),
      Ac('wall', 17, 12.5, 7, 0.2, 90),
      /* ---- content ---- */
      Ac('counter', 4, 1.2, 6, 0.8, 0),
      Tx('KITCHEN', 2.7, 3.3, 11, { weight: 700 }),
      Box(9, 1.4, 3.2, 1.5, '#e0f2fe', '#0284c7'),
      A('officechair', 9.5, 3.2, 0.6, 0.6), A('officechair', 11.3, 3.2, 0.6, 0.6),
      Tx('STAFF ROOM', 9, 5.5, 10, { weight: 700 }),
      A('stairs', 13.2, 0.7, 2.6, 5.4),
      Tx('STAIRS', 13.6, 6.3, 8.5, { weight: 700 }),
      Box(16.3, 1.6, 1.4, 3, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 16.35, 5.3, 8.5, { weight: 700 }),
      Box(18.4, 0.5, 0.4, 5.8, '#fef3c7', '#d97706'),
      Box(19.2, 0.5, 0.4, 5.8, '#fef3c7', '#d97706'),
      Tx('STORE', 20.9, 3.3, 10, { weight: 700 }),
      A('counter', 0.6, 13.6, 3.6, 0.9),
      A('officechair', 1.7, 12.8, 0.6, 0.6),
      Tx('FRONT OFFICE', 0.6, 11.3, 10, { weight: 700 }),
      A('counter', 8, 9.8, 3, 0.9),
      A('sofa', 9.4, 13.4, 2, 0.9), A('sofa', 12.4, 13.4, 2, 0.9),
      A('plant', 15.9, 9.7, 0.55, 0.55), A('plant', 7.5, 15, 0.55, 0.55),
      Tx('LOBBY + RECEPTION', 9.3, 12.3, 12, { weight: 700 }),
      A('diningtable', 18.2, 10.6, 2.2, 1.7), A('diningtable', 21.2, 10.6, 2.2, 1.7),
      A('diningtable', 18.2, 13.7, 2.2, 1.7), A('diningtable', 21.2, 13.7, 2.2, 1.7),
      Tx('RESTAURANT', 18.7, 10.3, 10, { weight: 700 }),
      Tx('ENTRANCE', 11.3, 14.7, 9, { fill: MID }),
      Tx('HOTEL — GROUND FLOOR', 7.4, 15.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'Hotel — Ground Floor (24×16 m)' };
  }

  if (kind === 'hotel2') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const room = (x, y, w, h, label, twin) => [
      Box(x, y, w, h, RF, RS),
      Box(x + 0.5, y + 0.6, 1.5, 2, '#dbeafe', '#2563eb'),
      Box(x + 0.6, y + 0.7, 1.3, 0.4, '#eff6ff', '#93c5fd'),
      twin ? Box(x + 2.2, y + 0.6, 1.5, 2, '#dbeafe', '#2563eb') : Box(x + w - 1.1, y + 0.5, 0.6, 1.8, '#e2e8f0', '#94a3b8'),
      Tx(label, x + 0.4, y + 4.6, 9, { weight: 700 }),
    ];
    const objects = [
      ...room(0, 0, 4.5, 7, 'ROOM101', false),
      ...room(4.5, 0, 4.5, 7, 'ROOM102', true),
      ...room(9, 0, 4, 7, 'ROOM103', false),
      ...room(18, 0, 6, 7, 'ROOM104', true),
      ...room(0, 9, 6, 7, 'ROOM105', false),
      ...room(6, 9, 6, 7, 'ROOM106', true),
      ...room(12, 9, 6, 7, 'ROOM107', false),
      ...room(18, 9, 6, 7, 'ROOM108', true),
      /* outer shell + stairs/lift openings (core aligned with ground floor) */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 12, 15.9, 24, 0.2, 0),
      Ac('wall', 1.75, 7, 3.5, 0.2, 0),
      Ac('wall', 7.45, 7, 6.1, 0.2, 0),
      Ac('wall', 12.95, 7, 3.1, 0.2, 0),
      Ac('wall', 16, 7, 1, 0.2, 0),
      Ac('wall', 19.25, 7, 3.5, 0.2, 0),
      Ac('wall', 22.95, 7, 2.1, 0.2, 0),
      A('door', 3.5, 6.5, 0.9, 0.9),
      A('door', 10.5, 6.5, 0.9, 0.9),
      A('opening', 14.5, 6.9, 1, 0.2),
      A('opening', 16.5, 6.9, 1, 0.2),
      A('door', 21, 6.5, 0.9, 0.9),
      /* corridor wall y9 — doors to rooms */
      Ac('wall', 1.25, 9, 2.5, 0.2, 0),
      Ac('wall', 5.95, 9, 5.1, 0.2, 0),
      Ac('wall', 11.95, 9, 5.1, 0.2, 0),
      Ac('wall', 17.95, 9, 5.1, 0.2, 0),
      Ac('wall', 22.7, 9, 2.6, 0.2, 0),
      A('door', 2.5, 8.5, 0.9, 0.9),
      A('door', 8.5, 8.5, 0.9, 0.9),
      A('door', 14.5, 8.5, 0.9, 0.9),
      A('door', 20.5, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 4.5, 3.5, 7, 0.2, 90),
      Ac('wall', 9, 3.5, 7, 0.2, 90),
      Ac('wall', 13, 3.5, 7, 0.2, 90),
      Ac('wall', 16, 3.5, 7, 0.2, 90),
      Ac('wall', 18, 3.5, 7, 0.2, 90),
      Ac('wall', 6, 12.5, 7, 0.2, 90),
      Ac('wall', 12, 12.5, 7, 0.2, 90),
      Ac('wall', 18, 12.5, 7, 0.2, 90),
      /* core (same x as ground floor) */
      A('stairs', 13.2, 0.7, 2.6, 5.4),
      Tx('STAIRS', 13.6, 6.3, 8.5, { weight: 700 }),
      Box(16.3, 1.6, 1.4, 3, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 16.35, 5.3, 8.5, { weight: 700 }),
      Tx('HOTEL — FIRST FLOOR', 0.4, 8.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'Hotel — First Floor (24×16 m)' };
  }

  if (kind === 'hotel3') return frontElev({
    name: 'Hotel — Front Elevation (2 floors)',
    wm: 16, hm: 10.4, floors: 2, brand: 'GRAND HOTEL',
    title: 'HOTEL — FRONT ELEVATION (2 FLOORS)',
    sub: 'ACP cladding · sign board4.8×1.1 m · glass lobby + fascia · sizes in mm',
    glow: 'RECEPTION 24×7', left: 'glazing', right: 'glazing', acp: true, wn: 5, sw: 4.8, ew: 3.2,
  });

  /* ============================ SCHOOL ============================ */
  if (kind === 'school1') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const desks = (x, y, cols, rows) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
        out.push(Box(x + c * 1.7, y + r * 1.6, 1.2, 0.7, '#e0f2fe', '#0284c7'));
      return out;
    };
    const objects = [
      Box(0, 0, 6, 7, RF, RS), Box(6, 0, 6, 7, RF, RS), Box(12, 0, 5, 7, RF, RS), Box(17, 0, 7, 7, RF, RS),
      Box(0, 9, 10, 7, RF, RS), Box(10, 9, 3, 7, RF, RS), Box(13, 9, 2, 7, RF, RS), Box(15, 9, 9, 7, RF, RS),
      /* outer shell + entrance */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 2, 15.9, 4, 0.2, 0),
      Ac('wall', 15.5, 15.9, 9, 0.2, 0),
      A('opening', 4, 15.8, 3, 0.2),
      /* corridor wall y7 — gaps2.5–3.4 ·8.5–9.4 ·14–14.9 ·20.5–21.4 */
      Ac('wall', 1.25, 7, 2.5, 0.2, 0),
      Ac('wall', 5.95, 7, 5.1, 0.2, 0),
      Ac('wall', 11.95, 7, 4.1, 0.2, 0),
      Ac('wall', 17.7, 7, 5.6, 0.2, 0),
      Ac('wall', 22.7, 7, 2.6, 0.2, 0),
      A('door', 2.5, 6.5, 0.9, 0.9),
      A('door', 8.5, 6.5, 0.9, 0.9),
      A('door', 14, 6.5, 0.9, 0.9),
      A('door', 20.5, 6.5, 0.9, 0.9),
      /* wall y9 — hall · stairs · lift · class-3 */
      Ac('wall', 2, 9, 4, 0.2, 0),
      Ac('wall', 7.95, 9, 6.1, 0.2, 0),
      Ac('wall', 12.7, 9, 1.6, 0.2, 0),
      Ac('wall', 16.7, 9, 4.6, 0.2, 0),
      Ac('wall', 21.95, 9, 4.1, 0.2, 0),
      A('door', 4, 8.5, 0.9, 0.9),
      A('opening', 11, 8.9, 0.9, 0.2),
      A('opening', 13.5, 8.9, 0.9, 0.2),
      A('door', 19, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 6, 3.5, 7, 0.2, 90),
      Ac('wall', 12, 3.5, 7, 0.2, 90),
      Ac('wall', 17, 3.5, 7, 0.2, 90),
      Ac('wall', 10, 12.5, 7, 0.2, 90),
      Ac('wall', 15, 12.5, 7, 0.2, 90),
      /* ---- content ---- */
      ...desks(0.8, 1, 3, 2),
      Tx('CLASS-1', 1.7, 5.6, 11, { weight: 700 }),
      ...desks(6.8, 1, 3, 2),
      Tx('CLASS-2', 7.7, 5.6, 11, { weight: 700 }),
      A('desk', 12.8, 1, 1.6, 1), A('officechair', 13.4, 2.2, 0.6, 0.6),
      A('sofa', 15.2, 4.4, 1.6, 0.8),
      Tx('PRINCIPAL', 12.7, 3.6, 10, { weight: 700 }),
      Box(18, 1.4, 4.4, 1.5, '#e0f2fe', '#0284c7'),
      A('officechair', 18.6, 3.2, 0.6, 0.6), A('officechair', 21.4, 3.2, 0.6, 0.6),
      Tx('STAFF ROOM', 18.4, 5.6, 10, { weight: 700 }),
      /* hall + core */
      Box(1.5, 11, 3, 0.8, '#fef3c7', '#d97706'), Box(5.5, 11, 3, 0.8, '#fef3c7', '#d97706'),
      Tx('ASSEMBLY HALL', 2.4, 13.6, 12, { weight: 700 }),
      A('stairs', 10.2, 10.2, 2.6, 4.4),
      Tx('STAIRS', 10.5, 15.4, 8.5, { weight: 700 }),
      Box(13.2, 10.6, 1.6, 2.6, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 13.25, 14.4, 8.5, { weight: 700 }),
      ...desks(15.8, 10, 4, 2),
      Tx('CLASS-3', 18.4, 15.2, 11, { weight: 700 }),
      Tx('SCHOOL — GROUND FLOOR', 15.4, 8.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'School — Ground Floor (24×16 m)' };
  }

  if (kind === 'school2') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const desks = (x, y, cols, rows) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
        out.push(Box(x + c * 1.7, y + r * 1.6, 1.2, 0.7, '#e0f2fe', '#0284c7'));
      return out;
    };
    const objects = [
      Box(0, 0, 8, 7, RF, RS), Box(8, 0, 7, 7, RF, RS), Box(15, 0, 9, 7, RF, RS),
      Box(0, 9, 10, 7, RF, RS), Box(10, 9, 5, 7, RF, RS), Box(15, 9, 9, 7, RF, RS),
      /* outer shell */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 12, 15.9, 24, 0.2, 0),
      /* corridor wall y7 — library · lab · computer lab */
      Ac('wall', 1.75, 7, 3.5, 0.2, 0),
      Ac('wall', 7.45, 7, 6.1, 0.2, 0),
      Ac('wall', 14.45, 7, 4.1, 0.2, 0),
      Ac('wall', 20.35, 7, 3.6, 0.2, 0),
      A('door', 3.5, 6.5, 0.9, 0.9),
      A('door', 11, 6.5, 0.9, 0.9),
      A('door', 19, 6.5, 0.9, 0.9),
      /* wall y9 — class-4 · core · class-5 */
      Ac('wall', 2, 9, 4, 0.2, 0),
      Ac('wall', 7.95, 9, 6.1, 0.2, 0),
      Ac('wall', 12.7, 9, 1.6, 0.2, 0),
      Ac('wall', 16.7, 9, 4.6, 0.2, 0),
      Ac('wall', 21.95, 9, 4.1, 0.2, 0),
      A('door', 4, 8.5, 0.9, 0.9),
      A('opening', 11, 8.9, 0.9, 0.2),
      A('opening', 13.5, 8.9, 0.9, 0.2),
      A('door', 19, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 8, 3.5, 7, 0.2, 90),
      Ac('wall', 15, 3.5, 7, 0.2, 90),
      Ac('wall', 10, 12.5, 7, 0.2, 90),
      Ac('wall', 15, 12.5, 7, 0.2, 90),
      /* ---- content ---- */
      A('shelfunit', 0.5, 0.6, 1.4, 5.4), A('shelfunit', 2.4, 0.6, 1.4, 5.4),
      A('shelfunit', 4.3, 0.6, 1.4, 5.4),
      Box(6.2, 2.4, 1.4, 2.4, '#fef3c7', '#d97706'),
      Tx('LIBRARY', 6.1, 5.8, 11, { weight: 700 }),
      Ac('counter', 11.5, 2, 5, 0.9, 0),
      Ac('counter', 11.5, 4.4, 5, 0.9, 0),
      Tx('SCIENCE LAB', 11.6, 6.1, 10, { weight: 700 }),
      ...desks(15.8, 1, 4, 2),
      Box(21.6, 1, 1.8, 1.1, '#0f172b', '#334155', 2),
      Tx('COMPUTER LAB', 16.4, 5.6, 10, { weight: 700 }),
      ...desks(1, 10, 5, 2),
      Tx('CLASS-4', 3.6, 15.2, 11, { weight: 700 }),
      /* core — same x as ground floor */
      A('stairs', 10.2, 10.2, 2.6, 4.4),
      Tx('STAIRS', 10.5, 15.4, 8.5, { weight: 700 }),
      Box(13.2, 10.6, 1.6, 2.6, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 13.25, 14.4, 8.5, { weight: 700 }),
      ...desks(15.8, 10, 4, 2),
      Tx('CLASS-5', 18.4, 15.2, 11, { weight: 700 }),
      Tx('SCHOOL — FIRST FLOOR', 15.4, 8.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'School — First Floor (24×16 m)' };
  }

  if (kind === 'school3') return frontElev({
    name: 'School — Front Elevation',
    wm: 16, hm: 7.6, floors: 1, brand: 'CITY PUBLIC SCHOOL',
    title: 'SCHOOL — FRONT ELEVATION',
    sub: 'Sign board + glazing · entrance + canopy · window row · sizes in mm',
    glow: 'ADMISSIONS OPEN', left: 'glazing', right: 'glazing', acp: false, wn: 6, sw: 5.6, ew: 3.0,
  });

  /* ============================ BANK ============================ */
  if (kind === 'bank1') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const objects = [
      Box(0, 0, 5, 7, RF, RS), Box(5, 0, 5, 7, RF, RS), Box(10, 0, 6, 7, RF, RS),
      Box(16, 0, 3, 7, RF, RS), Box(19, 0, 2, 7, RF, RS), Box(21, 0, 3, 7, RF, RS),
      Box(0, 9, 5, 7, RF, RS), Box(5, 9, 14, 7, RF, RS), Box(19, 9, 5, 7, RF, RS),
      /* outer shell + entrance */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 5.5, 15.9, 11, 0.2, 0),
      Ac('wall', 19, 15.9, 10, 0.2, 0),
      A('opening', 11, 15.8, 3, 0.2),
      A('ddoor', 11.5, 15, 1, 1),
      /* corridor wall y7 */
      Ac('wall', 1, 7, 2, 0.2, 0),
      Ac('wall', 4.95, 7, 4.1, 0.2, 0),
      Ac('wall', 10.45, 7, 5.1, 0.2, 0),
      Ac('wall', 15.2, 7, 2.6, 0.2, 0),
      Ac('wall', 18.45, 7, 2.1, 0.2, 0),
      Ac('wall', 21.2, 7, 1.6, 0.2, 0),
      Ac('wall', 23.45, 7, 1.1, 0.2, 0),
      A('door', 2, 6.5, 0.9, 0.9),
      A('door', 7, 6.5, 0.9, 0.9),
      A('door', 13, 6.5, 0.9, 0.9),
      A('opening', 16.5, 6.9, 0.9, 0.2),
      A('opening', 19.5, 6.9, 0.9, 0.2),
      A('door', 22, 6.5, 0.9, 0.9),
      /* wall y9 — deposit · banking hall · waiting */
      Ac('wall', 1, 9, 2, 0.2, 0),
      Ac('wall', 4.95, 9, 4.1, 0.2, 0),
      Ac('wall', 14.45, 9, 13.1, 0.2, 0),
      Ac('wall', 22.95, 9, 2.1, 0.2, 0),
      A('door', 2, 8.5, 0.9, 0.9),
      A('door', 7, 8.5, 0.9, 0.9),
      A('door', 21, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 5, 3.5, 7, 0.2, 90),
      Ac('wall', 10, 3.5, 7, 0.2, 90),
      Ac('wall', 16, 3.5, 7, 0.2, 90),
      Ac('wall', 19, 3.5, 7, 0.2, 90),
      Ac('wall', 21, 3.5, 7, 0.2, 90),
      Ac('wall', 5, 12.5, 7, 0.2, 90),
      Ac('wall', 19, 12.5, 7, 0.2, 90),
      /* ---- content ---- */
      Box(0.5, 0.5, 4, 6, '#fef9c3', '#ca8a04', 4),
      Box(1.3, 1.5, 2.2, 2.2, '#fde68a', '#b45309'),
      Tx('VAULT', 1.4, 5.2, 10, { weight: 700 }),
      A('desk', 5.8, 1, 1.6, 1), A('officechair', 6.4, 2.2, 0.6, 0.6),
      A('sofa', 8, 4.6, 1.6, 0.8),
      Tx('MANAGER', 5.7, 3.8, 10, { weight: 700 }),
      Box(10.8, 1.2, 1.6, 1, '#e0f2fe', '#0284c7'), Box(13, 1.2, 1.6, 1, '#e0f2fe', '#0284c7'),
      Box(10.8, 3.4, 1.6, 1, '#e0f2fe', '#0284c7'), Box(13, 3.4, 1.6, 1, '#e0f2fe', '#0284c7'),
      Tx('BACK OFFICE', 11.4, 5.8, 10, { weight: 700 }),
      A('stairs', 16.2, 0.7, 2.6, 5.4),
      Tx('STAIRS', 16.5, 6.3, 8.5, { weight: 700 }),
      Box(19.2, 1.6, 1.4, 3, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 19.2, 5.3, 8.5, { weight: 700 }),
      Box(21.4, 0.6, 0.4, 5.6, '#fef3c7', '#d97706'), Box(22.2, 0.6, 0.4, 5.6, '#fef3c7', '#d97706'),
      Tx('RECORDS', 21.4, 6.4, 8.5, { weight: 700 }),
      A('counter', 0.6, 13.8, 3.6, 0.9),
      Tx('DEPOSIT / CHEQUE', 0.5, 11.4, 9, { weight: 700 }),
      Box(6, 9.5, 2.4, 0.9, '#e0f2fe', '#0284c7'),
      Box(9, 9.5, 2.4, 0.9, '#e0f2fe', '#0284c7'),
      Box(12, 9.5, 2.4, 0.9, '#e0f2fe', '#0284c7'),
      Box(15, 9.5, 2.4, 0.9, '#e0f2fe', '#0284c7'),
      Tx('CASH COUNTERS ×4', 6.4, 11.6, 10, { weight: 700, fill: '#1d4ed8' }),
      A('sofa', 6, 13.6, 2, 0.9), A('sofa', 9, 13.6, 2, 0.9),
      A('plant', 17.6, 14.8, 0.55, 0.55),
      Tx('WAITING QUEUE', 12.6, 14.4, 9, { fill: MID }),
      Box(21.8, 9.6, 1.6, 1.1, '#f1f5f9', '#64748b', 2),
      Tx('ATM', 22.2, 11.6, 9, { weight: 700 }),
      A('sofa', 19.6, 13.4, 2, 0.9),
      Tx('WAITING', 20.4, 12.6, 10, { weight: 700 }),
      Tx('BANK — GROUND FLOOR', 5.6, 15.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'Bank — Ground Floor (24×16 m)' };
  }

  if (kind === 'bank2') {
    const page = { w: U(24), h: U(16), bg: '#ffffff' };
    const RF = '#f1f5f9', RS = '#cbd5e1';
    const desks4 = (x, y) => [
      Box(x, y, 1.6, 1, '#e0f2fe', '#0284c7'), Box(x + 2.2, y, 1.6, 1, '#e0f2fe', '#0284c7'),
      Box(x, y + 2.2, 1.6, 1, '#e0f2fe', '#0284c7'), Box(x + 2.2, y + 2.2, 1.6, 1, '#e0f2fe', '#0284c7'),
    ];
    const objects = [
      Box(0, 0, 10, 7, RF, RS), Box(10, 0, 6, 7, RF, RS), Box(16, 0, 3, 7, RF, RS),
      Box(19, 0, 2, 7, RF, RS), Box(21, 0, 3, 7, RF, RS),
      Box(0, 9, 12, 7, RF, RS), Box(12, 9, 6, 7, RF, RS), Box(18, 9, 6, 7, RF, RS),
      /* outer shell */
      Ac('wall', 12, 0.1, 24, 0.2, 0),
      Ac('wall', 0.1, 8, 16, 0.2, 90),
      Ac('wall', 23.9, 8, 16, 0.2, 90),
      Ac('wall', 12, 15.9, 24, 0.2, 0),
      /* corridor wall y7 */
      Ac('wall', 2, 7, 4, 0.2, 0),
      Ac('wall', 8.45, 7, 3.1, 0.2, 0),
      Ac('wall', 13.45, 7, 2.1, 0.2, 0),
      Ac('wall', 15.2, 7, 2.6, 0.2, 0),
      Ac('wall', 18.45, 7, 2.1, 0.2, 0),
      Ac('wall', 21.2, 7, 1.6, 0.2, 0),
      Ac('wall', 23.45, 7, 1.1, 0.2, 0),
      A('door', 4, 6.5, 0.9, 0.9),
      A('door', 11, 6.5, 0.9, 0.9),
      A('opening', 16.5, 6.9, 0.9, 0.2),
      A('opening', 19.5, 6.9, 0.9, 0.2),
      A('door', 22, 6.5, 0.9, 0.9),
      /* wall y9 — conference · staff · office-2 */
      Ac('wall', 2, 9, 4, 0.2, 0),
      Ac('wall', 9.45, 9, 5.1, 0.2, 0),
      Ac('wall', 17.45, 9, 3.1, 0.2, 0),
      Ac('wall', 22.45, 9, 2.1, 0.2, 0),
      A('door', 4, 8.5, 0.9, 0.9),
      A('door', 15, 8.5, 0.9, 0.9),
      A('door', 21, 8.5, 0.9, 0.9),
      /* verticals */
      Ac('wall', 10, 3.5, 7, 0.2, 90),
      Ac('wall', 16, 3.5, 7, 0.2, 90),
      Ac('wall', 19, 3.5, 7, 0.2, 90),
      Ac('wall', 21, 3.5, 7, 0.2, 90),
      Ac('wall', 12, 12.5, 7, 0.2, 90),
      Ac('wall', 18, 12.5, 7, 0.2, 90),
      /* ---- content ---- */
      ...desks4(1, 1), ...desks4(5.6, 1),
      Tx('ADMIN', 4.4, 5.8, 11, { weight: 700 }),
      Box(10.8, 1.2, 1.6, 1, '#e0f2fe', '#0284c7'), Box(13, 1.2, 1.6, 1, '#e0f2fe', '#0284c7'),
      Box(10.8, 3.4, 1.6, 1, '#e0f2fe', '#0284c7'),
      Tx('DEPARTMENT-1', 10.7, 5.8, 10, { weight: 700 }),
      /* core — same x as ground floor */
      A('stairs', 16.2, 0.7, 2.6, 5.4),
      Tx('STAIRS', 16.5, 6.3, 8.5, { weight: 700 }),
      Box(19.2, 1.6, 1.4, 3, '#e2e8f0', '#94a3b8'),
      Tx('LIFT', 19.2, 5.3, 8.5, { weight: 700 }),
      Box(21.4, 0.6, 0.4, 5.6, '#fef3c7', '#d97706'), Box(22.2, 0.6, 0.4, 5.6, '#fef3c7', '#d97706'),
      Tx('RECORDS', 21.4, 6.4, 8.5, { weight: 700 }),
      A('meetingtable', 2, 11, 5, 3),
      A('officechair', 2.6, 10.2, 0.6, 0.6), A('officechair', 5.4, 10.2, 0.6, 0.6),
      A('officechair', 2.6, 14.2, 0.6, 0.6), A('officechair', 5.4, 14.2, 0.6, 0.6),
      Tx('CONFERENCE', 3.4, 15.4, 11, { weight: 700 }),
      Box(13, 11, 4.4, 1.5, '#e0f2fe', '#0284c7'),
      A('officechair', 13.6, 12.8, 0.6, 0.6), A('officechair', 16, 12.8, 0.6, 0.6),
      Tx('STAFF ROOM', 13.6, 15.4, 10, { weight: 700 }),
      ...desks4(19, 10.4),
      Tx('OFFICE-2', 20.2, 15.4, 10, { weight: 700 }),
      Tx('BANK — FIRST FLOOR', 0.4, 8.6, 11, { weight: 800, fill: '#1d4ed8' }),
    ];
    return { page, objects, name: 'Bank — First Floor (24×16 m)' };
  }

  if (kind === 'bank3') return frontElev({
    name: 'Bank — Front Elevation (2 floors)',
    wm: 16, hm: 10.4, floors: 2, brand: 'NATIONAL BANK',
    title: 'BANK — FRONT ELEVATION (2 FLOORS)',
    sub: 'ACP cladding · security glazing · sign board + fascia · sizes in mm',
    glow: 'ATM 24×7', left: 'glazing', right: 'glazing', acp: true, wn: 5, sw: 5.0, ew: 2.8,
  });

  /* ==================== BRANDED SHOP FRONTS ==================== */
  if (kind === 'restfront') return frontElev({
    name: 'Restaurant — Front Elevation',
    wm: 12, hm: 6.6, floors: 1, brand: 'SPICE GARDEN',
    title: 'RESTAURANT — FRONT ELEVATION',
    sub: 'Fascia sign + glass dining front · glow board · sizes in mm',
    glow: 'OPEN 11AM–11PM', left: 'glazing', right: 'glazing', leftSign: 'PURE VEG',
    acp: false, wn: 4, sw: 4.6, ew: 2.6,
  });

  if (kind === 'salonfront') return frontElev({
    name: 'Salon — Front Elevation',
    wm: 8, hm: 6.6, floors: 1, brand: 'STYLE STUDIO',
    title: 'SALON — FRONT ELEVATION',
    sub: 'Unisex salon · backlit sign + display glazing · sizes in mm',
    glow: 'WALK-INS WELCOME', left: 'glazing', right: 'glazing',
    acp: false, wn: 3, sw: 3.6, ew: 2.2,
  });

  if (kind === 'retailfront') return frontElev({
    name: 'Retail Showroom — Front Elevation',
    wm: 12, hm: 7.8, floors: 2, brand: 'FASHION STORE',
    title: 'RETAIL SHOWROOM — FRONT ELEVATION',
    sub: 'Shutter + display glazing · sign board + glow · sizes in mm',
    glow: 'SEASON SALE', left: 'shutter', right: 'glazing', leftSign: 'NEW ARRIVALS',
    acp: false, wn: 4, sw: 4.6, ew: 2.6,
  });

  if (kind === 'groceryfront') return frontElev({
    name: 'Grocery Store — Front Elevation',
    wm: 10, hm: 6.6, floors: 1, brand: 'SUPER MART',
    title: 'GROCERY STORE — FRONT ELEVATION',
    sub: 'Shutter + glazing · daily-need sign board · sizes in mm',
    glow: 'OPEN 24×7', left: 'shutter', right: 'glazing',
    acp: false, wn: 3, sw: 4.0, ew: 2.4,
  });


  /* ============================ MOBILE STORE ============================ */
  if (kind === 'mobile1') {
    const page = { w: U(12), h: U(8), bg: '#ffffff' };
    const objects = [
      /* outer shell (12×8) + entrance gap at bottom centre */
      Ac('wall', 6, 0.1, 12, 0.2, 0),
      Ac('wall', 0.1, 4, 8, 0.2, 90),
      Ac('wall', 11.9, 4, 8, 0.2, 90),
      Ac('wall', 2.7, 7.9, 5.4, 0.2, 0),
      Ac('wall', 9.3, 7.9, 5.4, 0.2, 0),
      A('opening', 5.4, 7.8, 1.2, 0.2),
      A('window', 0.5, 7.7, 2.4, 0.3),
      A('window', 8.9, 7.7, 2.4, 0.3),
      /* service / repair room (top-left) */
      Ac('wall', 3.3, 1.35, 2.5, 0.2, 90),
      Ac('wall', 1.0, 2.7, 1.8, 0.2, 0),
      Ac('wall', 2.95, 2.7, 0.5, 0.2, 0),
      A('door', 1.8, 1.75, 0.9, 0.9),
      A('repairbench', 0.35, 0.35, 2.6, 1.1),
      Tx('SERVICE / REPAIR', 0.4, 2.45, 9.5, { fill: MID, stroke: MID }),
      /* back wall — brand logo wall + phone boxes wall */
      A('brandwall', 3.7, 0.3, 3.1, 1.5),
      A('phonewall', 7.1, 0.3, 4.5, 1.5),
      /* right wall — accessory slatwall (centre-based, rot 90) */
      Ac('accessorywall', 11.1, 3.6, 4.6, 1.4, 90),
      /* left wall — backlit brand poster (rot -90) */
      Ac('brandposter', 0.7, 3.5, 1.6, 1.0, -90),
      /* demo tables 2×2 */
      A('demotable', 4.2, 3.1, 2.4, 1.1),
      A('demotable', 7.2, 3.1, 2.4, 1.1),
      A('demotable', 4.2, 5.0, 2.4, 1.1),
      A('demotable', 7.2, 5.0, 2.4, 1.1),
      /* billing (bottom-right) + earbuds stand */
      A('billingdesk', 9.3, 6.15, 2.3, 0.95),
      A('earbudsstand', 8.75, 6.3, 0.5, 0.65),
      Tx('BILLING', 9.3, 5.9, 9.5, { fill: '#4338ca', stroke: '#4338ca', weight: 700 }),
      /* waiting (left) + SIM kiosk (front-left) */
      A('bench', 0.5, 4.7, 2.2, 0.7),
      Tx('WAITING', 0.55, 4.62, 9.5, { fill: MID, stroke: MID }),
      A('simkiosk', 0.55, 6.1, 1.6, 1.3),
      /* queue posts flanking entrance */
      A('queuepost', 4.85, 7.0, 0.4, 0.4),
      A('queuepost', 6.75, 7.0, 0.4, 0.4),
      /* labels + decor */
      Tx('BRAND MOBILE STORE', 3.6, 2.5, 12, { weight: 800, fill: '#1d4ed8' }),
      Tx('DEMO ZONE', 5.55, 4.6, 11, { weight: 700 }),
      Tx('ENTRANCE', 5.25, 7.35, 10, { fill: MID, stroke: MID }),
      A('plant', 11.4, 7.3, 0.5, 0.5),
    ];
    return { page, objects, name: 'Brand Mobile Store — 12 × 8 m' };
  }

  if (kind === 'mobile2') return frontElev({
    name: 'Mobile Store — Front Elevation (revised)',
    wm: 12, hm: 6.6, floors: 1, brand: 'MOBILE WORLD',
    title: 'MOBILE STORE — FRONT ELEVATION',
    sub: 'ACP pilasters · stallriser · mullions · canopy lights · logo band · sizes in mm',
    glow: 'OPEN · OFFERS', left: 'glazing', right: 'glazing', leftSign: 'SALE',
    acp: false, wn: 4, sw: 4.6, ew: 2.6,
    band: '#1d4ed8', pil: true, riser: true, mull: true,
    threshold: true, lights: true, logo: true, no: 'S-12',
  });


  /* ================= MOBILE STORE — FRONT + SIDE ELEVATION =================
     Two-level shop elevation (reference: front + side, brand panel, cornice
     lights, glass shopfront). EVERY colour panel tagged tgrp/trole so the
     🎨 Elevation-Theme handle can re-skin front + side in one click. */
  if (kind === 'mobile3') {
    const page = { w: U(16), h: U(12), bg: '#ffffff' };
    const T0 = ELEV_THEMES.classic;
    const G = 'm3';
    const TB = (x, y, w, h, role, rx = 0) =>
      Object.assign(Box(x, y, w, h, T0[role][0], T0[role][1], rx), { tgrp: G, trole: role });
    const TT = (text, x, y, size, role, extra = {}) =>
      Object.assign(Tx(text, x, y, size, Object.assign({ fill: T0[role][0], stroke: T0[role][0] }, extra)),
        { tgrp: G, trole: role });
    const ground = 10.0, top = 1.4, fh1 = 3.2;          /* ground floor h */
    const gTop = ground - fh1;                           /*6.8 */
    const objects = [
      /* ---------------- FRONT ELEVATION (x1..9) ---------------- */
      TB(1, top, 8, ground - top, 'wall'),
      /* cornice + recessed lights */
      TB(0.8, top, 8.4, 0.55, 'primary'),
      A('ceilinglight', 1.5, 1.52, 0.3, 0.3),
      A('ceilinglight', 3.3, 1.52, 0.3, 0.3),
      A('ceilinglight', 5.1, 1.52, 0.3, 0.3),
      A('ceilinglight', 6.9, 1.52, 0.3, 0.3),
      /* upper brand panel (rounded) + brand copy */
      TB(1.6, 2.4, 6.8, 3.9, 'primary', 14),
      TT('MOBILE WORLD', 2.8, 3.9, 24, 'textOn', { weight: 800 }),
      TT('SMARTPHONE · GADGET STORE', 2.9, 4.55, 11, 'textOn'),
      /* upper window strip */
      TB(2.7, 4.8, 4.6, 1.3, 'accent', 3),
      TB(2.85, 4.95, 4.3, 1.0, 'glass', 2),
      Object.assign({ id: id(), type: 'line', x: U(5.0), y: U(4.95), w: 0, h: U(1.0), rot: 0, stroke: T0.accent[0], fill: 'none', sw: 2 }, { tgrp: G, trole: 'accent' }),
      /* ground fascia band + brand */
      TB(1, gTop - 0.3, 8, 0.8, 'primary'),
      TT('MOBILE WORLD', 3.7, gTop + 0.2, 14, 'textOn', { weight: 800 }),
      /* glass shopfront: left display · entrance · right display */
      TB(1.25, gTop + 0.55, 2.6, 2.4, 'accent'),
      TB(1.4, gTop + 0.7, 2.3, 2.1, 'glass'),
      TB(1.6, gTop + 0.95, 1.4, 1.5, 'primary', 2),
      TT('OFFERS', 1.72, gTop + 1.75, 10, 'textOn', { weight: 700 }),
      TB(6.15, gTop + 0.55, 2.6, 2.4, 'accent'),
      TB(6.3, gTop + 0.7, 2.3, 2.1, 'glass'),
      TB(6.5, gTop + 0.95, 1.4, 1.5, 'primary', 2),
      TT('SALE', 6.78, gTop + 1.75, 11, 'textOn', { weight: 700 }),
      TB(3.95, gTop + 0.55, 2.1, 2.65, 'accent'),
      TB(4.1, gTop + 0.7, 1.8, 2.5, 'glass'),
      Object.assign({ id: id(), type: 'line', x: U(4.1), y: U(gTop + 1.35), w: U(1.8), h: 0, rot: 0, stroke: T0.accent[0], fill: 'none', sw: 2 }, { tgrp: G, trole: 'accent' }),
      Object.assign({ id: id(), type: 'line', x: U(5.55), y: U(gTop + 1.8), w: 0, h: U(0.55), rot: 0, stroke: T0.accent[0], fill: 'none', sw: 3, cap: 'round' }, { tgrp: G, trole: 'accent' }),
      /* plinth + threshold + plants */
      TB(1, ground - 0.3, 8, 0.3, 'plinth'),
      Box(3.85, ground + 0.05, 2.3, 0.3, '#e2e8f0', '#94a3b8'),
      A('plant', 0.45, ground - 0.6, 0.55, 0.55),
      A('plant', 8.5, ground - 0.6, 0.55, 0.55),

      /* ---------------- SIDE ELEVATION (x11..15, depth 4) ---------------- */
      TB(11, top, 4, ground - top, 'wall'),
      TB(10.8, top, 4.4, 0.55, 'primary'),
      A('ceilinglight', 11.7, 1.52, 0.3, 0.3),
      A('ceilinglight', 13.5, 1.52, 0.3, 0.3),
      TB(11.4, 2.4, 3.2, 3.9, 'primary', 12),
      TT('MOBILE WORLD', 11.79, 3.5, 13, 'textOn', { weight: 800 }),
      TB(11.9, 4.7, 2.2, 1.2, 'accent', 3),
      TB(12.0, 4.8, 2.0, 1.0, 'glass', 2),
      TB(11, gTop - 0.3, 4, 0.8, 'primary'),
      TB(11.5, gTop + 0.55, 1.8, 2.65, 'accent'),
      TB(11.65, gTop + 0.7, 1.5, 2.5, 'plinth'),
      TB(13.5, gTop + 0.9, 1.3, 1.2, 'accent'),
      TB(13.6, gTop + 1.0, 1.1, 1.0, 'glass'),
      TB(11, ground - 0.3, 4, 0.3, 'plinth'),

      /* ---------------- dimensions (live unit-aware) ---------------- */
      A('dimension', 1, ground + 0.15, 8, 0.42),
      A('dimension', 11, ground + 0.15, 4, 0.42),
      A('dimension', 0.55 - (ground - top) / 2, top + (ground - top) / 2 - 0.21, ground - top, 0.42, { rot: -90 }),

      /* ---------------- captions · title · hint · theme legend ---------------- */
      Tx('MOBILE STORE — FRONT + SIDE ELEVATION', 1, 0.95, 15, { weight: 800, fill: '#1d4ed8' }),
      Tx('FRONT ELEVATION', 3.6, 11.1, 12, { weight: 700 }),
      Tx('SIDE ELEVATION', 11.7, 11.1, 12, { weight: 700 }),
      Tx('🎨 koi bhi panel select karo → props me Theme — ek click poora theme', 1, 11.6, 9, { fill: MID }),
      Tx('COLOR THEME', 11.6, 0.4, 8.5, { fill: MID, weight: 700 }),
      Object.assign(Tx('Brown Classic', 11.6, 1.3, 8.5, { fill: '#334155' }), { tgrp: G, trole: 'themeName' }),
      TB(11.6, 0.55, 0.55, 0.55, 'wall'),
      TB(12.3, 0.55, 0.55, 0.55, 'primary'),
      TB(13.0, 0.55, 0.55, 0.55, 'accent'),
      TB(13.7, 0.55, 0.55, 0.55, 'glass'),
    ];
    return { page, objects, name: 'Mobile Store — Front + Side Elevation' };
  }


  if (kind === 'tailor') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 1.7, 5.9, 3.4, 0.2, 0),
      Ac('wall', 6.3, 5.9, 3.4, 0.2, 0),
      A('opening', 3.4, 5.8, 1.2, 0.2),
      A('window', 0.6, 5.7, 1.8, 0.3),
      A('window', 6.2, 5.7, 1.6, 0.3),
      /* cutting table centre */
      Box(2.6, 1.7, 2.8, 1.4, '#fef3c7', '#b45309', 4),
      Tx('CUTTING TABLE', 3.0, 2.25, 10, { fill: '#92400e', stroke: '#92400e', weight: 700 }),
      /* sewing stations */
      Box(0.5, 0.6, 1.3, 0.7, '#e0f2fe', '#0369a1', 3),
      Tx('MACHINE', 0.7, 0.85, 8, { fill: '#0369a1', stroke: '#0369a1' }),
      Box(0.5, 3.3, 1.3, 0.7, '#e0f2fe', '#0369a1', 3),
      Tx('MACHINE', 0.7, 3.55, 8, { fill: '#0369a1', stroke: '#0369a1' }),
      Box(6.2, 3.9, 1.3, 0.7, '#e0f2fe', '#0369a1', 3),
      Tx('MACHINE', 6.4, 4.15, 8, { fill: '#0369a1', stroke: '#0369a1' }),
      /* fabric + utility */
      Ac('wallshelf', 4.4, 0.5, 3.0, 0.5, 0),
      A('shelfunit', 6.4, 0.5, 1.4, 0.9),
      A('wardrobe', 0.5, 4.5, 1.1, 1.1),
      /* billing + display */
      A('lcounter', 4.9, 4.5, 1.6, 1.4),
      Tx('BILLING', 5.0, 4.25, 9, { fill: '#4338ca', stroke: '#4338ca' }),
      A('mannequin', 7.3, 5.0, 0.5, 0.5),
      A('mirror', 2.1, 4.6, 0.9, 1.2),
      A('plant', 7.4, 5.4, 0.4, 0.4),
      Tx('TAILOR SHOP', 2.4, 4.4, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }),
      Tx('ENTRANCE', 3.3, 5.5, 9, { fill: MID, stroke: MID }),
      Tx('8 × 6 m', 0.6, 1.6, 10, { fill: '#6366f1', stroke: '#6366f1' }),
    ];
    return { page, objects, name: 'Tailor Shop — 8 × 6 m' };
  }

  if (kind === 'gym') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.0, 6.9, 4.0, 0.2, 0),
      Ac('wall', 8.0, 6.9, 4.0, 0.2, 0),
      A('opening', 4.4, 6.8, 1.2, 0.2),
      A('window', 7.0, 6.7, 2.0, 0.3),
      /* cardio */
      Box(6.4, 0.6, 1.0, 1.9, '#e0f2fe', '#0369a1', 3),
      Box(7.6, 0.6, 1.0, 1.9, '#e0f2fe', '#0369a1', 3),
      Box(8.8, 0.6, 1.0, 1.9, '#e0f2fe', '#0369a1', 3),
      Tx('CARDIO', 7.2, 2.7, 10, { fill: '#0369a1', stroke: '#0369a1', weight: 700 }),
      /* free weights */
      A('bench', 0.6, 0.7, 1.6, 0.7),
      A('bench', 0.6, 2.0, 1.6, 0.7),
      Box(2.7, 0.7, 1.5, 1.0, '#fee2e2', '#b91c1c', 3),
      Tx('FREE WEIGHTS', 0.7, 3.1, 9, { fill: '#b91c1c', stroke: '#b91c1c', weight: 700 }),
      /* mirror + yoga + lockers */
      A('mirror', 0.4, 4.3, 0.3, 2.2),
      Box(4.4, 4.3, 2.4, 1.9, '#dcfce7', '#15803d', 4),
      Tx('YOGA / STRETCH', 4.5, 5.15, 9, { fill: '#15803d', stroke: '#15803d' }),
      A('wardrobe', 8.7, 4.3, 1.0, 1.7),
      A('wardrobe', 7.5, 4.3, 1.0, 1.7),
      Tx('LOCKERS', 7.6, 6.15, 9, { fill: MID, stroke: MID }),
      /* reception */
      A('lcounter', 0.6, 5.1, 1.6, 1.5),
      Tx('RECEPTION', 0.7, 4.85, 9, { fill: '#4338ca', stroke: '#4338ca' }),
      A('ceilinglight', 3.4, 1.4, 0.5, 0.5),
      A('ceilinglight', 5.6, 3.2, 0.5, 0.5),
      A('plant', 9.4, 6.3, 0.4, 0.4),
      Tx('GYM & FITNESS — 10 × 7 m', 3.2, 3.7, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }),
      Tx('ENTRANCE', 4.3, 6.5, 9, { fill: MID, stroke: MID }),
    ];
    return { page, objects, name: 'Gym Layout — 10 × 7 m' };
  }

  if (kind === 'godown') {
    const page = { w: U(12), h: U(8), bg: '#ffffff' };
    const objects = [
      Ac('wall', 6, 0.1, 12, 0.2, 0),
      Ac('wall', 0.1, 4, 8, 0.2, 90),
      Ac('wall', 11.9, 4, 8, 0.2, 90),
      Ac('wall', 1.5, 7.9, 3.0, 0.2, 0),
      Ac('wall', 9.0, 7.9, 6.0, 0.2, 0),
      A('shutter', 3.1, 7.68, 2.8, 0.4),
      A('window', 7.2, 7.7, 2.2, 0.3),
      /* racking rows */
      A('shelfunit', 1.0, 0.6, 3.0, 0.8),
      A('shelfunit', 5.0, 0.6, 3.0, 0.8),
      A('shelfunit', 9.0, 0.6, 2.2, 0.8),
      A('shelfunit', 1.0, 2.4, 3.0, 0.8),
      A('shelfunit', 5.0, 2.4, 3.0, 0.8),
      A('shelfunit', 9.0, 2.4, 2.2, 0.8),
      A('shelfunit', 1.0, 4.2, 3.0, 0.8),
      A('shelfunit', 5.0, 4.2, 3.0, 0.8),
      Tx('RACK ROW A', 1.4, 1.7, 9, { fill: MID, stroke: MID }),
      Tx('RACK ROW B', 1.4, 3.5, 9, { fill: MID, stroke: MID }),
      Tx('RACK ROW C', 1.4, 5.3, 9, { fill: MID, stroke: MID }),
      /* pillars + lane */
      A('pillar', 4.2, 5.8, 0.4, 0.4),
      A('pillar', 8.2, 5.8, 0.4, 0.4),
      Tx('LOADING LANE', 3.3, 6.9, 9, { fill: '#b45309', stroke: '#b45309', weight: 700 }),
      /* office cabin */
      Box(8.6, 5.4, 3.0, 2.2, '#f8fafc', '#334155', 2),
      Tx('OFFICE', 9.5, 5.7, 10, { weight: 700 }),
      A('desk', 9.0, 6.3, 1.2, 0.7),
      A('chair', 10.5, 6.3, 0.5, 0.5),
      A('ladder', 7.0, 5.0, 1.3, 0.5),
      A('dustbin', 0.5, 7.3, 0.3, 0.3),
      Tx('GODOWN — 12 × 8 m', 0.5, 6.4, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }),
    ];
    return { page, objects, name: 'Godown / Warehouse — 12 × 8 m' };
  }

  if (kind === 'coaching') {
    const page = { w: U(10), h: U(7), bg: '#ffffff' };
    const objects = [
      Ac('wall', 5, 0.1, 10, 0.2, 0),
      Ac('wall', 0.1, 3.5, 7, 0.2, 90),
      Ac('wall', 9.9, 3.5, 7, 0.2, 90),
      Ac('wall', 2.0, 6.9, 4.0, 0.2, 0),
      Ac('wall', 8.0, 6.9, 4.0, 0.2, 0),
      A('opening', 4.4, 6.8, 1.2, 0.2),
      A('window', 0.5, 6.7, 2.0, 0.3),
      A('window', 7.2, 6.7, 1.8, 0.3),
      /* board + teacher */
      Box(3.2, 0.35, 3.6, 0.32, '#f1f5f9', '#334155', 2),
      Tx('WHITEBOARD', 4.1, 0.05, 9, { fill: MID, stroke: MID }),
      A('desk', 4.3, 1.3, 1.4, 0.7),
      A('chair', 4.7, 2.1, 0.5, 0.5),
      Tx('TEACHER', 4.35, 1.0, 8, { fill: '#4338ca', stroke: '#4338ca' }),
      A('projectboard', 8.9, 0.5, 0.9, 0.9),
      Tx('NOTICE', 8.9, 1.45, 8, { fill: MID, stroke: MID }),
    ];
    /*3 cols ×4 rows of desk+chair */
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 1.1 + c * 2.7, y = 3.0 + r * 0.95;
        objects.push(A('desk', x, y, 1.3, 0.55));
        objects.push(A('chair', x + 0.42, y + 0.6, 0.45, 0.45));
      }
    }
    objects.push(A('ceilinglight', 2.6, 4.4, 0.5, 0.5));
    objects.push(A('ceilinglight', 6.6, 4.4, 0.5, 0.5));
    objects.push(A('plant', 0.5, 6.3, 0.4, 0.4));
    objects.push(Tx('CLASSROOM — COACHING', 0.5, 2.4, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }));
    objects.push(Tx('ENTRANCE', 4.3, 6.5, 9, { fill: MID, stroke: MID }));
    return { page, objects, name: 'Coaching Classes — 10 × 7 m' };
  }

  if (kind === 'kitchen') {
    const page = { w: U(8), h: U(6), bg: '#ffffff' };
    const objects = [
      Ac('wall', 4, 0.1, 8, 0.2, 0),
      Ac('wall', 0.1, 3, 6, 0.2, 90),
      Ac('wall', 7.9, 3, 6, 0.2, 90),
      Ac('wall', 2.6, 5.9, 4.0, 0.2, 0),
      Ac('wall', 7.0, 5.9, 1.8, 0.2, 0),
      A('opening', 4.4, 5.8, 1.2, 0.2),
      A('window', 0.6, 5.7, 1.8, 0.3),
      /* counter runs */
      A('lcounter', 0.5, 0.5, 2.4, 0.7),
      A('lcounter', 3.2, 0.5, 2.4, 0.7),
      A('washbasin', 6.0, 0.55, 0.8, 0.65),
      A('washbasin', 6.95, 0.55, 0.8, 0.65),
      Tx('SINK', 6.3, 1.3, 8, { fill: MID, stroke: MID }),
      /* cooking + cold */
      Box(4.5, 4.6, 1.7, 1.1, '#fee2e2', '#b91c1c', 3),
      Tx('COOKING RANGE', 4.4, 5.8, 8, { fill: '#b91c1c', stroke: '#b91c1c' }),
      A('refrigerator', 7.15, 4.5, 0.9, 1.4),
      Tx('FRIDGE', 7.1, 4.25, 8, { fill: '#0369a1', stroke: '#0369a1' }),
      /* prep + service */
      Box(2.2, 2.5, 2.3, 1.2, '#f8fafc', '#334155', 3),
      Tx('PREP TABLE', 2.4, 3.0, 9, { weight: 700 }),
      A('counter', 0.5, 4.6, 2.7, 0.8),
      Tx('SERVICE COUNTER', 0.5, 4.3, 8, { fill: '#b45309', stroke: '#b45309', weight: 700 }),
      Ac('wallshelf', 2.4, 5.6, 2.4, 0.5, 0),
      A('dustbin', 7.4, 5.5, 0.3, 0.3),
      Tx('KITCHEN — 8 × 6 m', 5.4, 2.6, 11, { fill: '#6366f1', stroke: '#6366f1', weight: 700 }),
      Tx('ENTRANCE', 4.3, 5.5, 9, { fill: MID, stroke: MID }),
    ];
    return { page, objects, name: 'Restaurant Kitchen — 8 × 6 m' };
  }

  /* ---- G+1: shop below + residence above (custom front) ---- */
  if (kind === 'gplus1') {
    const wm = 9, hm = 7.4;
    const page = { w: U(wm), h: U(hm + 2.6), bg: '#ffffff' };
    const bx = 1.0, bw = wm - 2, top = 1.6, ground = top + hm;
    const gTop = ground - 3.6;                 /* shop zone top */
    const objects = [
      { id: id(), type: 'line', x: U(bx - 0.7), y: U(ground), w: U(bw + 1.4), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(bx, top, bw, hm, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      /* parapet + coping */
      Box(bx - 0.25, top - 0.55, bw + 0.5, 0.55, '#e2e8f0', '#94a3b8', 2),
      Box(bx - 0.25, top - 0.68, bw + 0.5, 0.16, '#cbd5e1', '#94a3b8', 2),
      /* floor band between shop + residence */
      Box(bx, gTop, bw, 0.3, '#e2e8f0', '#94a3b8'),
      /* residence windows */
      A('window', bx + 1.0, top + 1.1, 1.7, 1.6, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, top + 1.1, 1.7, 1.6, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, top + 1.1, 1.7, 1.6, { tgrp: 'front', trole: 'glass' }),
      /* balcony over shop entrance */
      Box(bx + bw / 2 - 1.4, gTop - 0.9, 2.8, 0.18, '#e2e8f0', '#94a3b8'),
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: U(2.8), h: 0, rot: 0, stroke: '#64748b', fill: 'none', sw: 2.4 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      /* shop front: shutter + glazing + entrance */
      A('shutter', bx + 0.35, gTop + 1.0, 2.1, 2.4, { tgrp: 'front', trole: 'accent' }),
      A('glazing', bx + bw - 3.0, gTop + 1.0, 2.65, 2.4, { tgrp: 'front', trole: 'glass' }),
      A('entrance', bx + bw / 2 - 0.95, gTop + 0.7, 1.9, 2.7, { tgrp: 'front', trole: 'accent' }),
      A('canopy', bx + bw / 2 - 1.3, gTop + 0.4, 2.6, 0.42, { tgrp: 'front', trole: 'primary' }),
      A('fascia', bx - 0.3, gTop - 0.75, bw + 0.6, 0.8, { label: 'SHOPS + RESIDENCE', tgrp: 'front', trole: 'primary' }),
      A('signboard', bx + 0.4, top + 3.6, 2.4, 0.8, { label: 'G+1' }),
      A('dimension', bx, ground + 0.15, bw, 0.42),
      A('plant', 0.3, ground - 0.6, 0.5, 0.5),
      A('plant', wm - 0.8, ground - 0.6, 0.5, 0.5),
      Tx('SHOP + RESIDENCE — G+1 FRONT', 1.0, ground + 0.95, 13, { weight: 800, fill: '#1d4ed8' }),
      Tx('9 m front · shop below, home above · theme switchable', 1.0, ground + 1.3, 8, { fill: MID }),
    ];
    return { page, objects, name: 'G+1 Shop + Residence — Front' };
  }

  /* ---- mall kiosk front ---- */
  if (kind === 'kiosk') {
    const wm = 6, hm = 3.2;
    const page = { w: U(wm), h: U(hm + 2.4), bg: '#ffffff' };
    const bx = 0.8, bw = wm - 1.6, top = 1.7, ground = top + hm;
    const objects = [
      { id: id(), type: 'line', x: U(bx - 0.6), y: U(ground), w: U(bw + 1.2), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(bx, top, bw, hm, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      /* side ACP panels */
      A('acpcladding', bx + 0.1, top + 0.1, 0.55, hm - 0.2, { tgrp: 'front', trole: 'accent' }),
      A('acpcladding', bx + bw - 0.65, top + 0.1, 0.55, hm - 0.2, { tgrp: 'front', trole: 'accent' }),
      /* fascia + sign */
      A('fascia', bx - 0.2, top - 0.7, bw + 0.4, 0.75, { label: 'KIOSK', tgrp: 'front', trole: 'primary' }),
      A('signboard', bx + bw / 2 - 0.9, top - 1.5, 1.8, 0.75, { label: 'BRAND' }),
      /* counter + serving glass */
      A('counter', bx + 0.7, ground - 1.15, bw - 1.4, 1.0, { tgrp: 'front', trole: 'accent' }),
      A('glazing', bx + 0.7, top + 0.5, bw - 1.4, 1.1, { tgrp: 'front', trole: 'glass' }),
      A('entrance', bx + bw - 1.15, ground - 2.3, 0.85, 2.3, { tgrp: 'front', trole: 'accent' }),
      A('canopy', bx + 0.5, ground - 1.35, bw - 1.0, 0.3, { tgrp: 'front', trole: 'primary' }),
      A('dimension', bx, ground + 0.15, bw, 0.42),
      A('plant', 0.2, ground - 0.5, 0.45, 0.45),
      Tx('MALL KIOSK — FRONT', 0.8, ground + 0.9, 13, { weight: 800, fill: '#1d4ed8' }),
      Tx('6 m wide · counter + display · theme switchable', 0.8, ground + 1.25, 8, { fill: MID }),
    ];
    return { page, objects, name: 'Mall Kiosk — Front Elevation' };
  }

  /* ---- clinic front via shared frontElev ---- */
  if (kind === 'clinicfront') {
    return frontElev({
      name: 'Clinic + Pharmacy — Front Elevation', wm: 8, hm: 5.6,
      floors: 1, wn: 3, pil: true, acp: true, riser: true,
      band: '#0e7490', left: 'glazing', leftSign: 'CLINIC',
      right: 'glazing', rightSign: 'PHARMACY', ew: 2.1,
      brand: 'SHANTI CLINIC', logo: true, no: 'SHOP-4',
      title: 'CLINIC + PHARMACY —8 m FRONT',
      sub: '1-floor · teal ACP pilasters · theme switchable',
    });
  }

  /* ---- G+2: shop + two residential floors ---- */
  if (kind === 'gplus2') {
    const wm = 9, hm = 10.6;
    const page = { w: U(wm), h: U(hm + 2.6), bg: '#ffffff' };
    const bx = 1.0, bw = wm - 2, top = 1.6, ground = top + hm;
    const gTop = ground - 3.6;                  /* shop zone */
    const f2Top = top + 3.5;                    /* second-floor top */
    const objects = [
      { id: id(), type: 'line', x: U(bx - 0.7), y: U(ground), w: U(bw + 1.4), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(bx, top, bw, hm, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      /* parapet + coping */
      Box(bx - 0.25, top - 0.55, bw + 0.5, 0.55, '#e2e8f0', '#94a3b8', 2),
      Box(bx - 0.25, top - 0.68, bw + 0.5, 0.16, '#cbd5e1', '#94a3b8', 2),
      /* floor bands */
      Box(bx, gTop, bw, 0.3, '#e2e8f0', '#94a3b8'),
      Box(bx, f2Top, bw, 0.3, '#e2e8f0', '#94a3b8'),
      /* floor2 windows (top) */
      A('window', bx + 1.0, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      /* floor1 windows (middle) */
      A('window', bx + 1.0, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      /* balcony over shop */
      Box(bx + bw / 2 - 1.4, gTop - 0.9, 2.8, 0.18, '#e2e8f0', '#94a3b8'),
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: U(2.8), h: 0, rot: 0, stroke: '#64748b', fill: 'none', sw: 2.4 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      /* shop front */
      A('shutter', bx + 0.35, gTop + 1.0, 2.1, 2.4, { tgrp: 'front', trole: 'accent' }),
      A('glazing', bx + bw - 3.0, gTop + 1.0, 2.65, 2.4, { tgrp: 'front', trole: 'glass' }),
      A('entrance', bx + bw / 2 - 0.95, gTop + 0.7, 1.9, 2.7, { tgrp: 'front', trole: 'accent' }),
      A('canopy', bx + bw / 2 - 1.3, gTop + 0.4, 2.6, 0.42, { tgrp: 'front', trole: 'primary' }),
      A('fascia', bx - 0.3, gTop - 0.75, bw + 0.6, 0.8, { label: 'SHOPS + RESIDENCE', tgrp: 'front', trole: 'primary' }),
      A('signboard', bx + 0.4, top + 6.4, 2.4, 0.8, { label: 'G+2' }),
      A('dimension', bx, ground + 0.15, bw, 0.42),
      A('plant', 0.3, ground - 0.6, 0.5, 0.5),
      A('plant', wm - 0.8, ground - 0.6, 0.5, 0.5),
      Tx('SHOP + RESIDENCE — G+2 FRONT', 1.0, ground + 0.95, 13, { weight: 800, fill: '#1d4ed8' }),
      Tx('9 m front · shop +2 homes above · theme switchable', 1.0, ground + 1.3, 8, { fill: MID }),
    ];
    return { page, objects, name: 'G+2 Shop + Residence — Front' };
  }

  /* ---- G+3: shop + three residential floors ---- */
  if (kind === 'gplus3') {
    const wm = 9, hm = 14.1;
    const page = { w: U(wm), h: U(hm + 2.6), bg: '#ffffff' };
    const bx = 1.0, bw = wm - 2, top = 1.6, ground = top + hm;
    const gTop = ground - 3.6;                  /* shop zone */
    const f2Top = top + 3.5;                    /* floor2 top */
    const f3Top = top + 7.0;                    /* floor3 top */
    const objects = [
      { id: id(), type: 'line', x: U(bx - 0.7), y: U(ground), w: U(bw + 1.4), h: 0, rot: 0, stroke: '#0f172a', fill: 'none', sw: 4 },
      Object.assign(Box(bx, top, bw, hm, '#f8fafc', '#334155', 2), { tgrp: 'front', trole: 'wall' }),
      Box(bx - 0.25, top - 0.55, bw + 0.5, 0.55, '#e2e8f0', '#94a3b8', 2),
      Box(bx - 0.25, top - 0.68, bw + 0.5, 0.16, '#cbd5e1', '#94a3b8', 2),
      Box(bx, gTop, bw, 0.3, '#e2e8f0', '#94a3b8'),
      Box(bx, f2Top, bw, 0.3, '#e2e8f0', '#94a3b8'),
      Box(bx, f3Top, bw, 0.3, '#e2e8f0', '#94a3b8'),
      /* three window rows */
      A('window', bx + 1.0, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + 1.0, f3Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, f3Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, f3Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + 1.0, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw / 2 - 0.85, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      A('window', bx + bw - 2.7, f2Top + 0.95, 1.7, 1.5, { tgrp: 'front', trole: 'glass' }),
      /* balcony over shop */
      Box(bx + bw / 2 - 1.4, gTop - 0.9, 2.8, 0.18, '#e2e8f0', '#94a3b8'),
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: U(2.8), h: 0, rot: 0, stroke: '#64748b', fill: 'none', sw: 2.4 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 1.4), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 2 },
      { id: id(), type: 'line', x: U(bx + bw / 2 - 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      { id: id(), type: 'line', x: U(bx + bw / 2 + 0.7), y: U(gTop - 1.7), w: 0, h: U(0.8), rot: 0, stroke: '#64748b', fill: 'none', sw: 1.6 },
      /* shop front */
      A('shutter', bx + 0.35, gTop + 1.0, 2.1, 2.4, { tgrp: 'front', trole: 'accent' }),
      A('glazing', bx + bw - 3.0, gTop + 1.0, 2.65, 2.4, { tgrp: 'front', trole: 'glass' }),
      A('entrance', bx + bw / 2 - 0.95, gTop + 0.7, 1.9, 2.7, { tgrp: 'front', trole: 'accent' }),
      A('canopy', bx + bw / 2 - 1.3, gTop + 0.4, 2.6, 0.42, { tgrp: 'front', trole: 'primary' }),
      A('fascia', bx - 0.3, gTop - 0.75, bw + 0.6, 0.8, { label: 'SHOPS + RESIDENCE', tgrp: 'front', trole: 'primary' }),
      A('signboard', bx + 0.4, top + 9.9, 2.4, 0.8, { label: 'G+3' }),
      A('dimension', bx, ground + 0.15, bw, 0.42),
      A('plant', 0.3, ground - 0.6, 0.5, 0.5),
      A('plant', wm - 0.8, ground - 0.6, 0.5, 0.5),
      Tx('SHOP + RESIDENCE — G+3 FRONT', 1.0, ground + 0.95, 13, { weight: 800, fill: '#1d4ed8' }),
      Tx('9 m front · shop +3 homes above · theme switchable', 1.0, ground + 1.3, 8, { fill: MID }),
    ];
    return { page, objects, name: 'G+3 Shop + Residence — Front' };
  }

  /* blank */
  return {
    page: { w: U(12), h: U(8), bg: '#ffffff' },
    objects: [],
    name: 'Blank 12 × 8 m',
  };
}

const TEMPLATES = [
  { id: 'retail', name: 'Retail Shop (12×8 m)', desc: 'Floor plan with storage, racks & checkout', hi: 'रिटेल दुकान' },
  { id: 'clothing', name: 'Clothing Store (10×7 m)', desc: 'Racks, island display & cashier', hi: 'कपड़ों की दुकान' },
  { id: 'facade', name: 'Shop Front Elevation', desc: 'Fascia, cladding, glazing & signage', hi: 'दुकान का फ्रंट' },
  { id: 'restaurant', name: 'Restaurant / Café (10×7 m)', desc: 'Kitchen, dining tables, billing', hi: 'रेस्टोरेंट / कैफे' },
  { id: 'office', name: 'Office (10×7 m)', desc: 'Cabin, meeting room, open desks', hi: 'ऑफिस' },
  { id: 'pharmacy', name: 'Pharmacy (8×6 m)', desc: 'Shelves, OTC island, prescription counter', hi: 'दवाई की दुकान' },
  { id: 'grocery', name: 'Grocery / Kirana (10×7 m)', desc: 'Gondolas, fresh counter, billing', hi: 'किराना दुकान' },
  { id: 'salon', name: 'Salon / Parlor (8×6 m)', desc: 'Styling stations, wash area, reception', hi: 'सैलून / पार्लर' },
  { id: 'electronics', name: 'Electronics Shop (8×6 m)', desc: 'Display counters, islands, service desk', hi: 'इलेक्ट्रॉनिक्स दुकान' },
  { id: 'jewelry', name: 'Jewellery Showroom (8×6 m)', desc: 'Glass counters, islands, cashier', hi: 'ज्वेलरी शोरूम' },
  { id: 'dieline', name: 'Box Dieline', desc: 'Tuck carton net — cut & fold lines', hi: 'डायलाइन बॉक्स' },
  { id: 'labelsheet', name: 'Labels & Stickers', desc: 'Product labels, stickers, sleeve', hi: 'लेबल शीट' },
  { id: 'giftset', name: 'Gift Packaging Set', desc: 'Gift box, bag, mug, bottle', hi: 'गिफ्ट सेट' },
  { id: 'foodpack', name: 'Food To-Go Set', desc: 'Pizza box, meal box, cup, pouch', hi: 'फूड पैकेजिंग' },
  { id: 'productline', name: 'Product Lineup', desc: 'Bottle, can, cup, jar, tube, carton', hi: 'प्रोडक्ट लाइनअप' },
  { id: 'recce', name: 'Recce / Site Survey', desc: 'Dimensioned front elevation + measurement table + checklist', hi: 'साइट सर्वे' },
  { id: 'fabrication', name: 'Steel Fabrication Drawing', desc: 'Base plate + column detail, welds, dims, title block', hi: 'स्टील फैब्रिकेशन' },
  { id: 'electrical', name: 'Electrical Layout', desc: 'Lights, sockets, switches, cable routes + legend', hi: 'इलेक्ट्रिकल लेआउट' },
  { id: 'cutlist', name: 'Furniture Cut List', desc: 'Table plan + side elevation + dimensioned cut list', hi: 'फर्नीचर कट लिस्ट' },
  { id: 'gate', name: 'Sliding Gate Drawing', desc: 'MS gate elevation — bars, lock, wheels, sizes', hi: 'स्लाइडिंग गेट' },
  { id: 'hoarding', name: 'Flex Hoarding Mockup', desc: '8×4 ft board on wall — print + dimension notes', hi: 'फ्लेक्स होर्डिंग' },
  { id: 'tourexec', name: 'Store Tour (Design → Execution)', desc: 'Pitch board: Affinity design to installed mockup', hi: 'स्टोर टूर' },
  { id: 'hosp1', name: 'Hospital — Ground Floor (24×16 m)', desc: 'OPD ×3, reception, medical store, pharmacy, casualty', hi: 'हॉस्पिटल ग्राउंड फ्लोर' },
  { id: 'hosp2', name: 'Hospital — First Floor (24×16 m)', desc: 'Male/female wards (8 beds each), ICU, recovery', hi: 'हॉस्पिटल फर्स्ट फ्लोर' },
  { id: 'hosp3', name: 'Hospital — Second Floor (24×16 m)', desc: '2 operation theatres, sterile, admin, conference', hi: 'हॉस्पिटल सेकंड फ्लोर' },
  { id: 'hosp4', name: 'Hospital — Front Elevation (3 floors)', desc: 'Sign board + ACP cladding facade, fascia, glazing', hi: 'हॉस्पिटल फ्रंट' },
  { id: 'hotel1', name: 'Hotel — Ground Floor (24×16 m)', desc: 'Lobby + reception, restaurant, kitchen, front office', hi: 'होटल ग्राउंड फ्लोर' },
  { id: 'hotel2', name: 'Hotel — First Floor (24×16 m)', desc: '8 guest rooms (double/twin), stairs + lift core', hi: 'होटल फर्स्ट फ्लोर' },
  { id: 'hotel3', name: 'Hotel — Front Elevation (2 floors)', desc: 'Grand Hotel sign board, ACP, glass lobby', hi: 'होटल फ्रंट' },
  { id: 'school1', name: 'School — Ground Floor (24×16 m)', desc: 'Class ×2, principal, staff, assembly hall', hi: 'स्कूल ग्राउंड फ्लोर' },
  { id: 'school2', name: 'School — First Floor (24×16 m)', desc: 'Library, science + computer labs, class ×2', hi: 'स्कूल फर्स्ट फ्लोर' },
  { id: 'school3', name: 'School — Front Elevation', desc: 'School sign board, admissions glow, glazing', hi: 'स्कूल फ्रंट' },
  { id: 'bank1', name: 'Bank — Ground Floor (24×16 m)', desc: 'Vault, manager, cash counters ×4, waiting, ATM', hi: 'बैंक ग्राउंड फ्लोर' },
  { id: 'bank2', name: 'Bank — First Floor (24×16 m)', desc: 'Admin, departments, conference, records', hi: 'बैंक फर्स्ट फ्लोर' },
  { id: 'bank3', name: 'Bank — Front Elevation (2 floors)', desc: 'Bank sign board, security glazing, ACP', hi: 'बैंक फ्रंट' },
  { id: 'restfront', name: 'Restaurant — Front Elevation', desc: 'Branded fascia + dining glazing + glow board', hi: 'रेस्टोरेंट फ्रंट' },
  { id: 'salonfront', name: 'Salon — Front Elevation', desc: 'Salon sign + display glass + walk-ins glow', hi: 'सैलून फ्रंट' },
  { id: 'retailfront', name: 'Retail Showroom — Front Elevation', desc: 'Shutter + display glazing + sale glow', hi: 'रिटेल फ्रंट' },
  { id: 'groceryfront', name: 'Grocery Store — Front Elevation', desc: 'Shutter + 24×7 sign board front', hi: 'किराना फ्रंट' },
  { id: 'mobile1', name: 'Brand Mobile Store — Floor Plan (12×8 m)', desc: 'Demo tables, brand wall, accessory wall, billing + service', hi: 'मोबाइल स्टोर प्लान' },
  { id: 'mobile2', name: 'Mobile Store — Front Elevation', desc: 'Glass front, brand sign board + offers glow', hi: 'मोबाइल स्टोर फ्रंट' },
  { id: 'mobile3', name: 'Mobile Store — Front + Side Elevation', desc: '2-level elevation, front + side, 🎨 theme switchable', hi: 'मोबाइल फ्रंट + साइड' },
  { id: 'tailor', name: 'Tailor Shop (8×6 m)', desc: 'Cutting table, machines, fabric storage', hi: 'दर्ज़ी की दुकान' },
  { id: 'gym', name: 'Gym Layout (10×7 m)', desc: 'Cardio, weights, yoga, lockers', hi: 'जिम लेआउट' },
  { id: 'godown', name: 'Godown / Warehouse (12×8 m)', desc: 'Rack rows, loading lane, office cabin', hi: 'गोदाम / वेयरहाउस' },
  { id: 'coaching', name: 'Coaching Classes (10×7 m)', desc: 'Board, teacher desk, 12 student seats', hi: 'कोचिंग क्लास' },
  { id: 'kitchen', name: 'Restaurant Kitchen (8×6 m)', desc: 'Counters, sink, range, service pass', hi: 'रेस्टोरेंट रसोई' },
  { id: 'gplus1', name: 'G+1 Shop + Residence — Front', desc: 'Shop below, home above — theme switchable', hi: 'जी+1 दुकान + मकान' },
  { id: 'kiosk', name: 'Mall Kiosk — Front Elevation', desc: 'Counter + serving glass — theme switchable', hi: 'मॉल कियोस्क' },
  { id: 'clinicfront', name: 'Clinic + Pharmacy — Front', desc: 'Teal ACP pilasters — theme switchable', hi: 'क्लीनिक फ्रंट' },
  { id: 'gplus2', name: 'G+2 Shop + Residence — Front', desc: 'Shop + two floors — theme switchable', hi: 'जी+2 दुकान + मकान' },
  { id: 'gplus3', name: 'G+3 Shop + Residence — Front', desc: 'Shop + three floors — theme switchable', hi: 'जी+3 दुकान + मकान' },
  { id: 'blank', name: 'Blank Canvas', desc: 'Start from an empty 12×8 m page', hi: 'खाली पन्ना' },
];
