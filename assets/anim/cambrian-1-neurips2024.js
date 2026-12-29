/* cambrian-1-neurips2024 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/sit-eccv2024.js.
 * Usage: <script src="assets/anim/cambrian-1-neurips2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* ramp: opacity/progress of an element starting at `a` with speed `sp`.
     AUDIT RULE: every ramp/fade below must satisfy (1 - start) * sp >= 1 so that
     at t = 1 (the ?step=N reduced-motion end state) opacity is exactly 1. */
  function ramp(t, a, sp) { return ease((t - a) * (sp || 4)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { "font-size": 15, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function hbar(parent, x, y, w, label, value, max, color) {
    var grp = S("g", {}, parent);
    TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 14, value.toFixed(2), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(2);
      }
    };
  }
  /* latent grid: rows x cols cells; cset(t) returns [r,g,b] per cell */
  function latentGrid(parent, x, y, cw, ch, gap, rows, cols, seed) {
    var rnd = mulberry32(seed);
    var base = [], cells = [];
    for (var i = 0; i < rows * cols; i++) {
      base.push([80 + rnd() * 150, 80 + rnd() * 150, 120 + rnd() * 135]);
      cells.push(S("rect", { x: x + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (ch + gap), width: cw, height: ch, rx: 3, fill: "rgb(100,100,120)" }, parent));
    }
    return {
      cells: cells, base: base,
      set: function (mix) { /* mix 0 = colorful, 1 = collapsed grey */
        for (var i = 0; i < cells.length; i++) {
          var b = base[i], m = clamp(mix, 0, 1);
          var r = lerp(b[0], 62, m), g = lerp(b[1], 68, m), bl = lerp(b[2], 76, m);
          cells[i].setAttribute("fill", "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(bl) + ")");
        }
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
var FOOT = "Cambrian-1 · Tong, Brown, Wu et al. (NYU) · NeurIPS 2024 oral";

/* ---- 1. language-bias audit ---- */
step("Each benchmark is scored 3 ways: vision ON, vision OFF, and random guessing.",
     "If the model does fine without pixels, the benchmark measures language priors, not vision.",
     function (g) {
       var defs = [
         { t: "Gap < 5%", c: C.teal, frac: 0.09,
           rows: ["SQA-I", "MMMU", "MathVista", "AI2D"],
           note: "text priors nearly solve these" },
         { t: "Gap ≈ 40%", c: C.orange, frac: 0.8,
           rows: ["TextVQA", "GQA"],
           note: "random beats vision-OFF by ~40" },
         { t: "Worse than random", c: C.red, frac: 0.0,
           rows: ["MMVP", "MME Perception"],
           note: "vision-OFF below random guessing" }
       ];
       var bars = [], fades = [];
       defs.forEach(function (d, i) {
         var x = 40 + i * 300;
         var grp = card(g, x, 130, 280, 330, d.t, d.c);
         fades.push(grp);
         d.rows.forEach(function (r, j) {
           TX(grp, x + 22, 205 + j * 32, r, { "font-size": 17, "font-weight": 700, fill: C.ink });
         });
         var by = 205 + d.rows.length * 32 + 20;
         S("rect", { x: x + 22, y: by, width: 236, height: 14, rx: 7, fill: C.grey, opacity: 0.5 }, grp);
         var fill = S("rect", { x: x + 22, y: by, width: 0, height: 14, rx: 7, fill: d.c }, grp);
         bars.push({ el: fill, w: Math.max(7, 236 * d.frac) });
         TX(grp, x + 22, by + 44, "vision-bias gap (pts, scale 50)", { "font-size": 13, fill: C.dim });
         TX(grp, x + 22, by + 86, d.note, { "font-size": 14, fill: C.sub });
       });
       return { update: function (t) {
         bars.forEach(function (b, i) {
           b.el.setAttribute("width", b.w * ease(ramp(t, 0.1 + i * 0.12, 4)));
         });
         fades.forEach(function (f, i) { f.setAttribute("opacity", ramp(t, i * 0.08, 4)); });
       } };
     });

/* ---- 2. CV-Bench + encoder study ---- */
step("Then fix the data problem: build CV-Bench and study 23 vision encoders under one recipe.",
     "CV-Bench: 2,638 hand-checked items, 3.5× RealWorldQA, 8.8× MMVP. Encoders: one setup.",
     function (g) {
       var left = card(g, 40, 125, 415, 340, "CV-Bench — vision you cannot guess", C.blue);
       var n = TX(left, 70, 215, "2,638", { "font-size": 52, "font-weight": 800, fill: C.blue });
       TX(left, 70, 248, "manually inspected examples", { "font-size": 15 });
       TX(left, 70, 305, "3.5× more than RealWorldQA", { "font-size": 18, fill: C.ink });
       TX(left, 70, 340, "8.8× more than MMVP", { "font-size": 18, fill: C.ink });
       TX(left, 70, 400, "every item genuinely requires pixels", { "font-size": 15, fill: C.dim });
       var right = card(g, 485, 125, 435, 340, "23 encoders, one recipe (Table 10)", C.purple);
       var bullets = [
         "Language-supervised (CLIP-style) leads overall",
         "ConvNeXt is built for high resolution:",
         "   best OCR & Chart and Vision-Centric scores",
         "DINOv2 is close on vision-centric tasks",
         "Unfreeze DINOv2 + 737K → 5M: gap narrows (Fig 7)"
       ];
       bullets.forEach(function (b, j) {
         TX(right, 510, 195 + j * 50, b, { "font-size": 14, fill: j === 4 ? C.teal : C.sub });
       });
       return { update: function (t) {
         n.setAttribute("opacity", ramp(t, 0.05, 4));
         right.setAttribute("opacity", ramp(t, 0.15, 4));
       } };
     });

/* ---- 3. SVA + Table 4 ---- */
step("SVA pools features from every encoder, then aggregates them with dynamic cross-attention.",
     "Table 4 (OCR & Chart): SVA 55.5 vs Concat 50.1, Resampler 27.1 — best in every category.",
     function (g) {
       var encs = ["CLIP", "SigLIP", "DINOv2", "ConvNeXt"];
       var xs = [];
       encs.forEach(function (e, i) {
         var x = 55 + i * 145;
         xs.push(x);
         S("rect", { x: x, y: 135, width: 120, height: 46, rx: 10,
           fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 1.5 }, g);
         TX(g, x + 60, 164, e, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
       });
       var flow = S("g", {}, g);
       xs.forEach(function (x) { arrow(flow, x + 120, 158, 655, 158, C.line); });
       S("rect", { x: 660, y: 128, width: 120, height: 60, rx: 10,
         fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5 }, flow);
       TX(flow, 720, 153, "SVA", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
       TX(flow, 720, 174, "576 tokens", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
       arrow(flow, 780, 158, 845, 158, C.teal);
       S("rect", { x: 850, y: 135, width: 70, height: 46, rx: 10,
         fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.5 }, flow);
       TX(flow, 885, 164, "LLM", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
       TX(g, 55, 262, "OCR & Chart score (Table 4)", { "font-size": 16, "font-weight": 800, fill: C.ink });
       var rows = [
         ["Concat", 50.1, C.grey],
         ["Resampler", 27.1, C.grey],
         ["SVA (no multi-agg)", 55.2, C.blue],
         ["SVA (full)", 55.5, C.teal]
       ];
       var hs = [];
       rows.forEach(function (r, i) {
         hs.push(hbar(g, 300, 292 + i * 52, 330, r[0], r[1], 60, r[2]));
       });
       return { update: function (t) {
         flow.setAttribute("opacity", ramp(t, 0.05, 4));
         hs.forEach(function (h) { h.__set(t); });
       } };
     });

/* ---- 4. data ablation (Table 8) ---- */
step("Data next: LLaVA-665K baseline → Cambrian-10M curated → Cambrian-7M, rebalanced.",
     "Table 8 — the 7M mix beats the 10M mix on average (55.9 vs 54.8); balance beats size.",
     function (g) {
       var left = card(g, 40, 125, 470, 340, "Average score over all benchmarks", C.orange);
       var rows = [
         ["LLaVA-665K", 40.7, C.grey],
         ["Cambrian-10M", 54.8, C.blue],
         ["Cambrian-7M", 55.9, C.teal]
       ];
       var hs = [];
       rows.forEach(function (r, i) {
         hs.push(hbar(left, 70, 200 + i * 90, 300, r[0], r[1], 70, r[2]));
       });
       var right = card(g, 545, 125, 375, 340, "Per category (10M → 7M)", C.purple);
       var lines = [
         "General: 68.7 → 69.6",
         "Knowledge: 51.6 → 52.6",
         "OCR & Chart: 47.3 → 47.3",
         "Vision-Centric: 51.4 → 54.1"
       ];
       lines.forEach(function (l, i) {
         TX(right, 570, 205 + i * 55, l, { "font-size": 17, fill: C.ink });
       });
       TX(right, 570, 430, "LLaVA-665K average: 40.7", { "font-size": 14, fill: C.dim });
       return { update: function (t) {
         hs.forEach(function (h) { h.__set(t); });
       } };
     });

/* ---- 5. headline: 576 vs 2,880 tokens ---- */
step("Head-to-head at 34B: Cambrian-1 uses 576 tokens, LLaVA-NeXT and Mini-Gemini use 2,880.",
     "34B: OCR & Chart 67.0 vs 62.5 · Vision-Centric 71.9 vs 67.7 · average 76.8 vs 76.0.",
     function (g) {
       var groups = [
         { t: "Average", vals: [76.8, 76.0, 76.2] },
         { t: "OCR & Chart", vals: [67.0, 62.5, 62.4] },
         { t: "Vision-Centric", vals: [71.9, 67.7, 68.1] }
       ];
       var names = ["Cambrian-1-34B · 576 tok", "LLaVA-NeXT-34B · 2880 tok", "Mini-Gemini-HD · 2880 tok"];
       var cols = [C.teal, C.grey, C.blue];
       var hs = [];
       groups.forEach(function (grp, c) {
         var x = 55 + c * 300;
         TX(g, x, 152, grp.t, { "font-size": 17, "font-weight": 800, fill: C.ink });
         grp.vals.forEach(function (v, r) {
           hs.push(hbar(g, x, 185 + r * 95, 200, names[r], v, 80, cols[r]));
         });
       });
       TX(g, 55, 470, "5× fewer visual tokens, higher scores where resolution matters (Table 9, Fig 13)",
          { "font-size": 15, fill: C.dim });
       return { update: function (t) {
         hs.forEach(function (h) { h.__set(t); });
       } };
     });

/* ---- 6. summary ---- */
step("5× fewer visual tokens, stronger vision — and a fully open recipe.",
     "Multi-encoder + SVA + curated data → best open-source MLLM of its size. NeurIPS 2024 oral.",
     function (g) {
       var tiles = [
         { big: "576 vs 2,880", cap: ["visual tokens at 34B —", "5× fewer, better OCR & Chart"], c: C.teal },
         { big: "71.3", cap: ["8B Vision-Centric,", "close to GPT-4V's 77.4"], c: C.blue },
         { big: "Open", cap: ["weights, data, code —", "a cookbook for MLLMs"], c: C.purple }
       ];
       var fades = [];
       tiles.forEach(function (tl, i) {
         var x = 40 + i * 300;
         var grp = card(g, x, 150, 280, 250, "Cambrian-1", tl.c);
         fades.push(grp);
         TX(grp, x + 140, 255, tl.big, { "font-size": 34, "font-weight": 800, fill: tl.c, "text-anchor": "middle" });
         tl.cap.forEach(function (l, j) {
           TX(grp, x + 140, 315 + j * 28, l, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
         });
       });
       return { update: function (t) {
         fades.forEach(function (f, i) { f.setAttribute("opacity", ramp(t, i * 0.12, 4)); });
       } };
     });  /* ---------- mount ---------- */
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
    TX(svg, 40, 54, "Cambrian-1: a vision-centric MLLM recipe", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Audit benchmarks, fuse encoders with SVA, curate data — 576 tokens beat 2,880 · NeurIPS 2024", { "font-size": 16, fill: C.sub });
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
