/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  // ---- Scene 1: the problem — sensor depth has holes where geometry is hardest
  step("Step 1 — The problem", "RGB-D cameras fail on specular, transparent, texture-less surfaces", function (svg) {
    var g1 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 60, y: 120, width: 300, height: 225, rx: 8, fill: "#1b2530", stroke: C.line }, g1);
    TX(g1, 210, 112, "RGB frame (always whole)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g1, 210, 225, "hallway", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g1, 210, 250, "glass door · steel cup", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var g2 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 420, y: 120, width: 300, height: 225, rx: 8, fill: "#12202c", stroke: C.line }, g2);
    TX(g2, 570, 112, "sensor depth", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var holes = [[455, 145, 70, 45], [560, 150, 90, 60], [470, 230, 60, 55], [580, 240, 80, 60], [445, 300, 100, 30]];
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      S("rect", { x: h[0], y: h[1], width: h[2], height: h[3], rx: 4, fill: C.bg, stroke: C.red, "stroke-dasharray": "4 3", opacity: 0.9 }, g2);
    }
    TX(g2, 570, 218, "no return", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
    TX(g2, 570, 320, "specular floor, glass, steel", { "font-size": 11, fill: C.red, "text-anchor": "middle", opacity: 0.85 });
    var g3 = S("g", { opacity: 0 }, svg);
    arrow(g3, 370, 232, 412, 232, C.dim, "5 4");
    TX(g3, 480, 392, "Clean RGB-D pairs are scarce, so completion models never learn these failure modes.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) { fade([g1, g2, g3], t); } };
  });

  // ---- Scene 2: the idea — sensor holes are natural masks
  step("Step 2 — The idea", "Treat naturally missing depth as masks (MAE, retargeted from pixels to depth)", function (svg) {
    var g1 = S("g", { opacity: 0 }, svg);
    var gx = 90, gy = 130, ps = 42;
    var masked = [2, 3, 8, 9, 14, 15, 20, 21, 16, 10];
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 6; c++) {
        var i = r * 6 + c, isM = masked.indexOf(i) >= 0;
        var px = gx + c * (ps + 6), py = gy + r * (ps + 6);
        S("rect", { x: px, y: py, width: ps, height: ps, rx: 5, fill: isM ? C.bg : "#173042", stroke: isM ? C.red : C.teal }, g1);
        TX(g1, px + ps / 2, py + ps / 2 + 4, isM ? "?" : "d", { "font-size": 12, "text-anchor": "middle", fill: isM ? C.red : C.teal });
      }
    }
    TX(g1, 268, 108, "depth patches", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var g2 = S("g", { opacity: 0 }, svg);
    var rx = 470;
    S("rect", { x: rx, y: 130, width: 400, height: 88, rx: 8, fill: "#151b23", stroke: C.line }, g2);
    TX(g2, rx + 16, 158, "Mask ALL depth → monocular estimation", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g2, rx + 16, 182, "ViT must infer geometry from RGB context alone", { "font-size": 12.5, fill: C.sub });
    TX(g2, rx + 16, 202, "Mask ratio 100%", { "font-size": 12, fill: C.dim });
    var g3 = S("g", { opacity: 0 }, svg);
    S("rect", { x: rx, y: 236, width: 400, height: 106, rx: 8, fill: "#151b23", stroke: C.line }, g3);
    TX(g3, rx + 16, 264, "Mask only corrupted → depth completion", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    TX(g3, rx + 16, 288, "Missing patches always masked; mixed patches", { "font-size": 12.5, fill: C.sub });
    TX(g3, rx + 16, 306, "masked with p = 0.75; top-up to 60-90%", { "font-size": 12.5, fill: C.sub });
    var g4 = S("g", { opacity: 0 }, svg);
    TX(g4, 480, 392, "One masking knob unifies two tasks — no extra heads, no extra pretraining.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) { fade([g1, g2, g3, g4], t); } };
  });

  // ---- Scene 3: architecture — joint tokens, ViT-L, ConvStack
  step("Step 3 — Architecture", "ViT-L/14 (DINOv2-init) over joint tokens; ConvStack decoder from MoGe", function (svg) {
    var g1 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 56, y: 140, width: 130, height: 60, rx: 8, fill: "#173042", stroke: C.teal }, g1);
    TX(g1, 121, 164, "RGB tokens", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g1, 121, 184, "all patches, 14x14", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var g2 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 56, y: 220, width: 130, height: 60, rx: 8, fill: "#241a26", stroke: C.violet }, g2);
    TX(g2, 121, 244, "surviving depth", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g2, 121, 264, "60-90% masked", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var g3 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 246, y: 170, width: 190, height: 110, rx: 8, fill: "#152238", stroke: C.blue }, g3);
    TX(g3, 341, 208, "ViT-L · 24 blocks", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g3, 341, 230, "+ [cls], modality tag 1/2", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g3, 341, 250, "shared 2D positional emb", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g3, 192, 170, 240, 200, C.teal);
    arrow(g3, 192, 250, 240, 240, C.violet);
    var g4 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 496, y: 170, width: 190, height: 110, rx: 8, fill: "#231d15", stroke: C.orange }, g4);
    TX(g4, 591, 200, "ConvStack decoder", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g4, 591, 222, "depth tokens dropped, [cls]", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g4, 591, 240, "broadcast; neck to 16x", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g4, 591, 260, "final layer only", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    var g5 = S("g", { opacity: 0 }, svg);
    S("rect", { x: 746, y: 185, width: 160, height: 80, rx: 8, fill: "#12271f", stroke: C.teal }, g5);
    TX(g5, 826, 215, "dense metric", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g5, 826, 235, "depth map", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    arrow(g5, 442, 225, 490, 225, C.blue);
    var g6 = S("g", { opacity: 0 }, svg);
    arrow(g6, 692, 225, 740, 225, C.orange);
    TX(g6, 480, 392, "L1 loss on valid-GT pixels only — holes never contribute gradient.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) { fade([g1, g2, g3, g4, g5, g6], t); } };
  });

  // ---- Scene 4: scale of the recipe
  step("Step 4 — The recipe at scale", "Automated curation: ~10M RGB-D pairs, 250k iterations, 128 GPUs", function (svg) {
    var g1 = S("g", { opacity: 0 }, svg);
    var rows = [
      { k: "real captures", v: "~2.1M", col: C.teal, w: 0.21 },
      { k: "simulated", v: "~1.0M", col: C.blue, w: 0.10 },
      { k: "open sources + released 3M pairs", v: "to ~10M total", col: C.violet, w: 0.62 }
    ];
    var bars = [], y = 140;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      TX(g1, 80, y + 18, r.k, { "font-size": 13.5, fill: C.sub });
      var rect = S("rect", { x: 80, y: y + 26, width: 8, height: 18, rx: 4, fill: r.col, opacity: 0.85 }, g1);
      var lab = TX(g1, 100, y + 40, r.v, { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      bars.push([rect, lab, 420 * r.w]);
      y += 68;
    }
    var g2 = S("g", { opacity: 0 }, svg);
    var facts = ["batch 1024 = 128 GPUs x 8", "AdamW · clip 1.0 · BF16", "LR 1e-5 encoder / 1e-4 decoder", "250k iters · ~7.5 days"];
    for (var j = 0; j < facts.length; j++) {
      S("rect", { x: 560, y: 138 + j * 52, width: 340, height: 40, rx: 7, fill: "#151b23", stroke: C.line }, g2);
      TX(g2, 576, 163 + j * 52, facts[j], { "font-size": 13, fill: C.ink });
    }
    var g3 = S("g", { opacity: 0 }, svg);
    TX(g3, 480, 392, "Curation is the bottleneck-breaker: sensor logs + simulation, filtered automatically.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return {
      update: function (t) {
        fade([g1, g2, g3], t);
        for (var i = 0; i < bars.length; i++) {
          var e = ease(clamp((t - 0.15 - i * 0.12) / 0.5, 0, 1));
          bars[i][0].setAttribute("width", Math.max(bars[i][2] * e, 8));
          bars[i][1].setAttribute("x", 92 + bars[i][2] * e);
          bars[i][1].setAttribute("opacity", e > 0.8 ? 1 : 0);
        }
      }
    };
  });

  // ---- Scene 5: completion results — RMSE bars by difficulty
  step("Step 5 — Depth completion wins", "RMSE (lower better) under extreme block-wise masking, indoor benchmarks", function (svg) {
    var g1 = S("g", { opacity: 0 }, svg);
    var data = [
      { n: "iBims-1", v: 0.345, col: C.teal },
      { n: "NYUv2", v: 0.181, col: C.blue },
      { n: "DIODE-Indoor", v: 0.221, col: C.violet }
    ];
    var maxV = 0.4, bx = 150, bw = 560, bars = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i], yy = 128 + i * 70;
      TX(g1, 140, yy + 21, d.n, { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
      var rect = S("rect", { x: bx, y: yy, width: 2, height: 28, rx: 5, fill: d.col, opacity: 0.9 }, g1);
      var lab = TX(g1, bx + 12, yy + 20, d.v.toFixed(3), { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
      bars.push([rect, lab, (d.v / maxV) * bw]);
    }
    S("line", { x1: bx, y1: 120, x2: bx, y2: 336, stroke: C.line }, g1);
    var note = S("g", { opacity: 0 }, svg);
    S("rect", { x: 150, y: 348, width: 640, height: 64, rx: 8, fill: "#151b23", stroke: C.line }, note);
    TX(note, 168, 373, "Even at EXTREME masking, indoor RMSE stays >40% below the best", { "font-size": 13, fill: C.ink });
    TX(note, 168, 395, "competitor (PromptDA/PriorDA). ETH3D: -47% indoor, -38% outdoor.", { "font-size": 13, fill: C.ink });
    var tag = S("g", { opacity: 0 }, svg);
    TX(tag, 480, 436, "Table 2 — Ours vs OMNI-DC, PromptDA, PriorDA; beats top-tier RGB-D cameras.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (t) {
        fade([g1, note, tag], t);
        for (var i = 0; i < bars.length; i++) {
          var e = ease(clamp((t - 0.1 - i * 0.1) / 0.5, 0, 1));
          bars[i][0].setAttribute("width", Math.max(bars[i][2] * e, 2));
          bars[i][1].setAttribute("x", bx + bars[i][2] * e + 10);
          bars[i][1].setAttribute("opacity", e > 0.85 ? 1 : 0);
        }
      }
    };
  });

  // ---- Scene 6: headline — one model, four wins (cards parented to a faded group)
  step("Headline — one pretraining, four wins", "LingBot-Depth (ECCV 2026)", function (svg) {
    var cards = [
      { big: "0.044", sub: "NYUv2 REL vs 0.056 (DINOv2)", note: "better monocular prior", col: C.teal, src: "Table 3" },
      { big: "0.27", sub: "HAMMER EPE vs 0.46 vanilla", note: "better stereo prior", col: C.blue, src: "Fig 10" },
      { big: "10/20", sub: "transparent box grasped;", note: "raw depth: ungraspable", col: C.orange, src: "Table 4" },
      { big: "-47%", sub: "ETH3D indoor RMSE cut", note: "vs best baseline", col: C.violet, src: "Table 2b" }
    ];
    var cw = 200, gap = 20, x0 = (960 - (4 * cw + 3 * gap)) / 2, cg = [];
    for (var i = 0; i < cards.length; i++) {
      var cd = cards[i], x = x0 + i * (cw + gap);
      var card = S("g", { opacity: 0 }, svg);
      S("rect", { x: x, y: 150, width: cw, height: 170, rx: 10, fill: "#151b23", stroke: cd.col, "stroke-width": 1.5 }, card);
      TX(card, x + cw / 2, 210, cd.big, { "font-size": 30, "font-weight": 800, fill: cd.col, "text-anchor": "middle" });
      TX(card, x + cw / 2, 248, cd.sub, { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(card, x + cw / 2, 268, cd.note, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(card, x + cw / 2, 300, cd.src, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      cg.push(card);
    }
    var tag = S("g", { opacity: 0 }, svg);
    TX(tag, 480, 380, "Code, checkpoints, and 3M RGB-D pairs released — sensor holes are a signal, not a bug.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", "font-style": "italic" });
    cg.push(tag);
    return { update: function (t) { fade(cg, t); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LingBot-Depth: Masked Depth Modeling (ECCV 2026)", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sensor holes become the training mask - metric depth beats RGB-D cameras", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
