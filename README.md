# 🧩 LayoutBuddy

<p align="center"><img src="logo.png" width="150" alt="LayoutBuddy logo"></p>

**A super-simple, free & open-source 2D layout designer — so easy, kids can use it.**
रिटेल शॉप, फ़्लोर प्लान, फ़ैसाड, साइनबोर्ड, रैक, काउंटर — सब कुछ कुछ ही क्लिक में।

Design clean, beautiful 2D layouts straight in your browser: floor plans, retail shop layouts, facade/cladding elevations, signage execution drawings, counter backwalls, rack & island displays, **packaging dielines & label sheets** — with a minimal toolset and a built-in item library.

> **No install. No account. No build step.** Open `index.html` and start drawing.
> कोई इंस्टॉल नहीं, कोई अकाउंट नहीं — बस `index.html` खोलो और बनाओ।

---

## ✨ Features / खूबियाँ

| | |
|---|---|
| 🖱️ **Minimal tools** | Select, Box, Circle, Wall, Text, Hand — 6 buttons, zero confusion. |
| 📦 **105+ ready-made items** | Racks, gondolas, shelves, counters, checkout + backwall, islands, mannequins, storefronts, glazing, fascia, cladding, shutters, signboards, banners, standees, lightboxes, wall art, plants, fitting rooms, desks, chairs, sofas, dining tables… |
| 📣 **Advertising & branding** | Billboards, glow signs, LED boards, flex frames, roll-up standees, acrylic letters, wall murals, tent cards, shelf talkers, backdrops, flag banners, brand marks… |
| 📐 **Fabrication & planning** | Auto-measure dimension lines (live m labels), cut lines, bend lines, drill holes, section & level marks (±0.00), angles, C-channels, box sections, perforated sheets, LED routes, cables… |
| 📦 **Packaging & dielines** | Tuck-end carton dielines with fold/glue guides, mailer boxes, gift & pizza boxes, sleeves, pouches, sachets, paper bags, bottles, cans, cups, jars, tubes, mugs, meal boxes, labels, sticker sheets, books, tees… |
| 🎬 **Mockup & Store Tour** | Design-window (Affinity-style), approved-artwork stamp, print & material roll, installed storefront, **sign board, ACP cladding, standee, arch gate** mockups — plus a ready **Store Tour: Design → Execution** pitch-board template (every mockup layer exploded into separate editable objects) and a standalone [`store-tour-deck.html`](store-tour-deck.html) presentation. |
| 🗂 **Layers panel** | Right panel me har object alag layer: click = select, double-click name = rename, 👁 hide/show, ▲▼ order — Affinity-style list, canvas aur export dono me hidden chhup jata hai. |
| 🚀 **18 templates** | Retail (12×8), Clothing (10×7), Facade, Restaurant (10×7), Office (10×7), Pharmacy (8×6), Grocery (10×7), Salon (8×6), Electronics (8×6), Jewellery (8×6), Dieline, Label sheet, Gift set, Food pack, Product line, **Recce / Site Survey** (dimensioned elevation + measurement table), **Store Tour (Design→Execution)**, Blank. |
| ✍️ **Edit text inline** | Double-click any text or sign label and type. Hindi, English — anything. |
| 📐 **Real-world units** | Pick **m · ft · in · mm** from the top bar — every position, size, badge, dimension line and label switches instantly. Adaptive professional grid (0.25 / 0.5 / 2 m tiers + centre cross) with 0.5 m snap keeps layouts clean. |
| ↔️ **Align & arrange** | Smart guides — drag near another object and a pink line snaps it into perfect alignment. Left/centre/right/top/middle/bottom align (1 object → aligns to page), layer order, centre-on-page. |
| 🔍 **Bottom zoom bar** | Floating pill at the bottom: `− 100% + · ⛶ Fit · 100%` with live cursor coordinates — canvas up top stays clear. |
| 🖥️ **Full-width canvas** | ◧ ◨ buttons (top bar) hide the side panels for maximum working space. |
| ↩️ **Undo anything** | Full undo/redo history. Kids can't break it. |
| 📤 **Export** | **PNG** (crisp image) · **SVG** (vector, opens in Illustrator/Inkscape) · **JSON** project save/load. |
| 📱 **Works everywhere** | Desktop, tablet or phone — responsive drawers, touch drawing, pinch-to-zoom, any modern browser (Chrome, Firefox, Safari, Edge). 100% offline. |
| 🎨 **Clean by default** | Minimal line-art style — your layouts look tidy from the first click. |

---

## 🏃 Quick Start / शुरुआत

**Option 1 — easiest (for everyone):**
Double-click `index.html`. That's it. ✅

**Option 2 — local server (for developers):**

```bash
git clone https://github.com/<your-username>/layoutbuddy.git
cd layoutbuddy
python3 -m http.server 8000
# open http://localhost:8000
```

**Option 3 — GitHub Pages (free hosting):**

Push this folder to a GitHub repo → *Settings → Pages → Deploy from branch* → `main` / root.
Your tool is live at `https://<your-username>.github.io/layoutbuddy/` 🎉

---

## 📦 GitHub ZIP upload & 🖥️ Dedicated Server

**ZIP se seedha GitHub par (git ke bina):**

1. GitHub → **New repository** → naam `layoutbuddy` → **Public** → *Create repository*
2. Repo page → **Add file → Upload files** → `LayoutBuddy-github.zip` kholein, saari files drag karo → **Commit changes**
3. *Settings → Pages → Deploy from branch* → `main` / root → aapka software live 🎉

**(Ya) poora git history ke saath:** zip ke bajaye is folder se push karo —
`git remote add origin https://github.com/<you>/layoutbuddy.git && git push -u origin main`

**Dedicated server / VPS (nginx ya Apache):** zero build, zero dependencies — sirf static files, koi Node/PHP/DB nahi:

```bash
scp -r ./* user@your-server:/var/www/layoutbuddy/
```

```nginx
server {
  listen 80;
  server_name design.example.com;
  root /var/www/layoutbuddy;
  index index.html;
  location / { try_files $uri $uri/ =404; }
}
```

Apache ho ya koi bhi static host — `index.html` root me rakhdo, bas. Ek zip = **poora open-source 2D layout software**: editor, 105+ items, 18 templates, PNG/SVG/JSON exports — fully editable SVG output jo Illustrator / Inkscape / Affinity me khulta hai. MIT ✅

---

## 🎯 How to use / उपयोग कैसे करें

**English**

1. **Pick an item** — click it in the left list (drops in the middle) or **drag** it exactly where you want.
2. **Move** by dragging · **resize** with the white corner dots · **rotate** with the orange dot on top.
3. **Double-click** any text or sign to edit it. More options appear in the right panel (position, size, colour, label, layer).
4. Hold **Shift** while drawing for straight lines / perfect squares.
5. Made a mistake? **Ctrl+Z**. Happy with it? **⬇ PNG** or **⬇ SVG**.
6. Objects snap into place — drag near another edge and a **pink smart guide** lines them up. Need more room? **◧ ◨** hide the side panels.
7. Sizes in your unit — choose **m / ft / in / mm** at the top; phones get the same tool with pinch-zoom and slide-in panels.

**हिंदी**

1. **आइटम चुनें** — बाएँ सूची में क्लिक करें या खींचकर पेज पर छोड़ें।
2. **खींचकर** जगह बदलें · कोने के सफ़ेद बिंदुओं से साइज़ · ऊपर के नारंगी बिंदु से घुमाएँ।
3. किसी भी टेक्स्ट या साइन पर **डबल-क्लिक** करके बदलें। दाएँ पैनल में रंग, साइज़, लेबल सब मिलेगा।
4. सीधी रेखा चाहिए तो ड्रॉ करते समय **Shift** दबाएँ।
5. ग़लती हो तो **Ctrl+Z**। पसंद आने पर **⬇ PNG** में सेव करें।
6. ऑब्जेक्ट अपने आप एलाइन होते हैं — किनारे के पास खींचें, **गुलाबी स्मार्ट गाइड** लाइन मिला देगी। जगह चाहिए? **◧ ◨** साइड पैनल छुपा दें।
7. साइज़ अपनी इकाई में — ऊपर **m / ft / in / mm** चुनें; फ़ोन पर भी वही टूल, **पिंच-ज़ूम** और स्लाइड-इन पैनल के साथ।

---

## ⌨️ Shortcuts

| Key | Action |
|---|---|
| `V` `R` `C` `L` `T` `H` | Select · Box · Circle · Wall · Text · Hand |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Undo / Redo |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | Copy · Cut · Paste |
| `Ctrl+D` / `Ctrl+A` | Duplicate / Select all |
| `Del` / `←↑→↓` | Delete / nudge (hold `Shift` = big step) |
| `Ctrl+S` / `Ctrl+0` | Save project / fit page |
| `+` / `-` / `F` | Zoom in / zoom out / fit page (bottom bar) |
| `◧` `◨` (top bar) | Hide side panels — full-width canvas |
| `Ctrl+G` | Toggle grid |
| `Esc` | Cancel drawing / deselect |
| Mouse wheel / `Space`+drag | Zoom / pan |
| Two fingers (touch) | Pinch to zoom · drag to pan |
| `Shift` while drawing | Straight lines & squares |
| `?` | Open help |

---

## 🗂 Project structure

```
layoutbuddy/
├── index.html            # the whole app (open it directly)
├── logo.png              # brand mark (favicon + UI logo)
├── store-tour-deck.html  # standalone Design → Execution presentation deck
├── css/
│   └── style.css         # UI styles
├── js/
│   ├── assets.js         # item library (105+ SVG drawings) + 18 templates
│   └── app.js            # editor: canvas, tools, undo, export
├── LICENSE               # MIT
└── README.md
```

**Tech:** plain HTML + CSS + vanilla JavaScript. Zero dependencies, zero build tools, ~4 000 lines total. Easy to read, easy to hack.

---

## 🗺️ Roadmap / आगे की योजना

- [ ] Multi-page projects
- [ ] Group / ungroup objects
- [ ] Dimension lines with arrows
- [ ] More item packs (grocery, pharmacy, restaurant, showroom…)
- [ ] Import SVG assets
- [ ] Collaborative editing
- [x] Mobile-optimised touch gestures (pinch zoom, overlay drawers)

Contributions welcome — see below.

---

## 🤝 Contributing / योगदान

1. Fork the repo
2. Create your feature branch: `git checkout -b feature/amazing-thing`
3. Commit: `git commit -m "Add amazing thing"`
4. Open a Pull Request

**Ideas that fit the mission:** more ready-made items, new templates, accessibility, translations (हिंदी UI strings!), tiny UX wins. Please keep it **dependency-free** — that's the whole point.

---

## 📄 License

[MIT](LICENSE) © LayoutBuddy contributors — free for personal & commercial use.

---

Made with ♥ for shop owners, designers, students — and kids. 🧒✏️
