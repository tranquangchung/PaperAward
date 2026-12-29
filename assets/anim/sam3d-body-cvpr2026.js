/* SAM 3D Body: One Photo to a Full 3D Rig — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/sam3d-body-cvpr2026.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function arrow(g, x0, y0, x1, y1, color) {
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", x0); l.setAttribute("y1", y0);
  l.setAttribute("x2", x1); l.setAttribute("y2", y1);
  l.setAttribute("stroke", color); l.setAttribute("stroke-width", "1.5");
  l.setAttribute("marker-end", "url(#arrowhead)");
  g.appendChild(l); return l;
}
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: why old HMR breaks in the wild", "benchmarks look fine until the photo gets hard", function (g) {
  const els = [];
  els.push([box(g, 50, 100, 380, 210, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 240, 126, "clean benchmark photos", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([box(g, 130, 145, 90, 130, "#242c38", C.teal), 0.15]);
  els.push([TX(g, 175, 215, "frontal pose", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.2]);
  els.push([box(g, 260, 145, 90, 130, "#242c38", C.teal), 0.22]);
  els.push([TX(g, 305, 215, "plain clothing", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.26]);
  els.push([TX(g, 240, 292, "HMR2.0, CameraHMR look competitive", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.32]);
  els.push([box(g, 470, 100, 380, 210, "#1d242e", C.red), 0.4]);
  els.push([TX(g, 660, 126, "real-world photos", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.44]);
  els.push([chip(g, 495, 150, 160, "inverted bodies", C.orange), 0.5]);
  els.push([chip(g, 495, 186, 160, "severe truncation", C.orange), 0.54]);
  els.push([chip(g, 495, 222, 160, "crowds, occlusion", C.orange), 0.58]);
  els.push([chip(g, 665, 150, 160, "extreme viewpoints", C.orange), 0.62]);
  els.push([chip(g, 665, 186, 160, "hands out of frame", C.orange), 0.66]);
  els.push([chip(g, 665, 222, 160, "crossed, bent limbs", C.orange), 0.7]);
  els.push([TX(g, 660, 292, "baseline meshes bend, sink, miss limbs", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.76]);
  els.push([chip(g, 210, 350, 480, "inverted body: 46.1 vs 78.2 Avg-PCK (3DB) - Table 5", C.teal), 0.85]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: one shared encoder, two specialist decoders", "the photo is read once, then split into body and hand jobs", function (g) {
  const els = [];
  els.push([box(g, 40, 120, 130, 170, "#242c38", C.line), 0.05]);
  els.push([TX(g, 105, 150, "input photo", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.1]);
  els.push([box(g, 60, 165, 45, 100, "#1d242e", C.teal), 0.14]);
  els.push([TX(g, 82, 220, "body", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.17]);
  els.push([box(g, 115, 230, 35, 35, "#1d242e", C.orange), 0.2]);
  els.push([TX(g, 132, 252, "hand", {"text-anchor": "middle", fill: C.orange, "font-size": 9}), 0.22]);
  els.push([arrow(g, 170, 205, 215, 205, C.blue), 0.28]);
  els.push([box(g, 215, 150, 150, 110, "#16202b", C.blue), 0.32]);
  els.push([TX(g, 290, 180, "shared encoder", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.36]);
  els.push([TX(g, 290, 202, "DINOv3 ViT", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.4]);
  els.push([TX(g, 290, 220, "512 x 512 crop", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.44]);
  els.push([chip(g, 215, 280, 150, "mask + position", C.sub), 0.48]);
  els.push([arrow(g, 365, 175, 420, 150, C.teal), 0.54]);
  els.push([arrow(g, 365, 235, 420, 260, C.orange), 0.56]);
  els.push([box(g, 420, 115, 170, 75, "#1d242e", C.teal), 0.6]);
  els.push([TX(g, 505, 142, "body decoder", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.64]);
  els.push([TX(g, 505, 162, "cross-attention, full pose", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.68]);
  els.push([box(g, 420, 225, 170, 75, "#1d242e", C.orange), 0.7]);
  els.push([TX(g, 505, 252, "hand decoder", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.74]);
  els.push([TX(g, 505, 272, "finger-level detail", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.78]);
  els.push([arrow(g, 590, 150, 645, 200, C.teal), 0.82]);
  els.push([arrow(g, 590, 262, 645, 215, C.orange), 0.84]);
  els.push([box(g, 645, 165, 210, 90, "#16202b", C.blue), 0.88]);
  els.push([TX(g, 750, 192, "one MHR rig", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.9]);
  els.push([TX(g, 750, 212, "pose + shape + skeleton", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.92]);
  els.push([TX(g, 750, 230, "camera (MoGe-2 FOV)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.94]);
  els.push([chip(g, 250, 370, 400, "595 dense keypoints replace SMPL fitting - Eq 3-6", C.teal), 0.97]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: a VLM data engine mines the hard 7 million", "not more data - harder, rarer data", function (g) {
  const els = [];
  els.push([box(g, 40, 130, 150, 120, "#242c38", C.line), 0.05]);
  els.push([TX(g, 115, 160, "huge image pool", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([TX(g, 115, 182, "SA-1B + internal", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.14]);
  els.push([TX(g, 115, 200, "hard poses rare", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.18]);
  els.push([TX(g, 115, 218, "in web corpora", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.22]);
  els.push([arrow(g, 190, 190, 240, 190, C.blue), 0.28]);
  els.push([box(g, 240, 130, 150, 120, "#16202b", C.blue), 0.32]);
  els.push([TX(g, 315, 160, "VLM mining", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.36]);
  els.push([TX(g, 315, 182, "picks occlusion,", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.4]);
  els.push([TX(g, 315, 200, "extreme scale,", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.44]);
  els.push([TX(g, 315, 218, "odd camera angles", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.48]);
  els.push([arrow(g, 390, 190, 440, 190, C.teal), 0.52]);
  els.push([box(g, 440, 110, 160, 70, "#1d242e", C.teal), 0.56]);
  els.push([TX(g, 520, 135, "dense keypoints", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.6]);
  els.push([TX(g, 520, 155, "595 points per person", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.64]);
  els.push([arrow(g, 520, 180, 520, 205, C.teal), 0.68]);
  els.push([box(g, 440, 205, 160, 70, "#1d242e", C.teal), 0.72]);
  els.push([TX(g, 520, 230, "mesh + multiview fit", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.76]);
  els.push([TX(g, 520, 250, "clean MHR supervision", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.8]);
  els.push([arrow(g, 600, 240, 650, 240, C.orange), 0.84]);
  els.push([box(g, 650, 190, 210, 100, "#241d18", C.orange), 0.88]);
  els.push([TX(g, 755, 220, "7M labeled images", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.9]);
  els.push([TX(g, 755, 242, "24 2D + 28 3D categories", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.92]);
  els.push([TX(g, 755, 260, "5 new sets, 38.6K images", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.94]);
  els.push([chip(g, 220, 350, 460, "failures rewrite the mining prompt - model improves the data", C.blue), 0.97]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: promptable inference - point and fix", "optional 2D keypoint prompts rescue hard images", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 240, 150, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 180, 150, "no prompts", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([TX(g, 180, 185, "COCO PCK", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.15]);
  els.push([TX(g, 180, 220, "86.7", {"text-anchor": "middle", fill: C.ink, "font-size": 22}), 0.18]);
  els.push([arrow(g, 300, 195, 340, 195, C.blue), 0.25]);
  els.push([box(g, 340, 120, 240, 150, "#1d242e", C.blue), 0.3]);
  els.push([TX(g, 460, 150, "+ 1 keypoint prompt", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.35]);
  els.push([TX(g, 460, 185, "COCO PCK", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.4]);
  els.push([TX(g, 460, 220, "90.2", {"text-anchor": "middle", fill: C.blue, "font-size": 22}), 0.43]);
  els.push([arrow(g, 580, 195, 620, 195, C.teal), 0.5]);
  els.push([box(g, 620, 120, 240, 150, "#1d242e", C.teal), 0.55]);
  els.push([TX(g, 740, 150, "+ 2 keypoint prompts", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.6]);
  els.push([TX(g, 740, 185, "COCO PCK", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.65]);
  els.push([TX(g, 740, 220, "93.0", {"text-anchor": "middle", fill: C.teal, "font-size": 22}), 0.68]);
  els.push([chip(g, 60, 310, 370, "noisy prompts still help: noise 0.01 gives 90.2", C.sub), 0.75]);
  els.push([chip(g, 450, 310, 410, "EMDB MPJPE 63.3 to 60.1 to 58.9 with prompts", C.sub), 0.79]);
  els.push([TX(g, 450, 390, "SAM-style idea: prompts are optional, never required", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.85]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: headline - people prefer it 5 to 1, always", "win rate of 3DB against six prior methods (Fig 8, 80 stimuli)", function (g) {
  const els = [];
  const rows = [
    ["HMR2.0b", 96.2], ["CameraHMR", 95.0], ["NLF", 83.8],
    ["PromptHMR", 97.5], ["SMPLer-X", 98.8], ["SMPLest-X", 100.0]
  ];
  for (let i = 0; i < rows.length; i++) {
    const y = 110 + i * 34;
    els.push([TX(g, 300, y + 15, rows[i][0], {"text-anchor": "end", fill: C.ink, "font-size": 12}), 0.05 + i * 0.08]);
    els.push([box(g, 320, y, 480, 20, "#161d26", C.line), 0.07 + i * 0.08]);
    const w = Math.round(480 * rows[i][1] / 100);
    els.push([box(g, 320, y, w, 20, i === 2 ? C.orange : C.teal, i === 2 ? C.orange : C.teal), 0.12 + i * 0.08]);
    els.push([TX(g, 320 + w + 8, y + 15, rows[i][1].toFixed(1) + " pct", {fill: C.sub, "font-size": 11}), 0.16 + i * 0.08]);
  }
  els.push([chip(g, 190, 340, 520, "7,800 participants, over 20,000 responses - 5:1 overall", C.blue), 0.68]);
  els.push([chip(g, 190, 376, 520, "3DPW PA-MPJPE 33.2 - best published, Table 2", C.teal), 0.74]);
  els.push([chip(g, 190, 412, 520, "EMDB 38.5 MPJPE - leads every benchmark", C.teal), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SAM 3D Body: One Photo to a Full 3D Rig", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Promptable full-body mesh recovery - CVPR 2026", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();