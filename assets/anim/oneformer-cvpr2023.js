/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: three tasks, three trainings ============ */
  step("One architecture, but still three models", "Sec. 1 — panoptic architectures must be trained per task", function (g) {
    var cols = S("g", {}, g), fact = S("g", {}, g);
    var defs = [
      [40, "Semantic SOTA", C.red, "its own model, its own run"],
      [345, "Instance SOTA", C.purple, "its own model, its own run"],
      [650, "Panoptic SOTA", C.teal, "its own model, its own run"]
    ];
    for (var i = 0; i < defs.length; i++) {
      var x = defs[i][0];
      card(cols, x, 100, 270, 120, defs[i][2]);
      TX(cols, x + 135, 138, defs[i][1], { "font-size": 17, "font-weight": 800, fill: defs[i][2], "text-anchor": "middle" });
      TX(cols, x + 135, 168, "Mask2Former-style model", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(cols, x + 135, 194, defs[i][3], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    }
    card(fact, 40, 260, 880, 96, C.line);
    TX(fact, 60, 292, "Mask2Former on ADE20K: 160K iterations for EACH task,", { "font-size": 15, fill: C.ink });
    TX(fact, 60, 318, "so 3 × 160K = 480K iterations — and three weight sets to host.", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(fact, 60, 342, "Same architecture across tasks: only “semi-universal”.", { "font-size": 13, fill: C.dim });
    strip(fact, 396, "Goal (Fig. 1c): train ONCE, get SOTA on all three tasks with a single model.", C.line);
    return { update: function (t) {
      cols.setAttribute("opacity", clamp(t / 0.35, 0, 1));
      fact.setAttribute("opacity", clamp((t - 0.4) / 0.35, 0, 1));
    } };
  });

  /* ============ Scene 2: task token ============ */
  step("A task token conditions the whole model", "Sec. 3.1 — task-conditioned joint training", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g), c = S("g", {}, g);
    blob(a, 95, 150, 52, 38, 0, C.blue);
    TX(a, 95, 155, "image", { "font-size": 13, "font-weight": 800, fill: "#0b1526", "text-anchor": "middle" });
    card(a, 180, 116, 250, 66, C.teal);
    TX(a, 196, 143, "“the task is {task}”", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(a, 196, 168, "tokenize → MLP → 1-D token", { "font-size": 12, fill: C.sub });
    S("line", { x1: 438, y1: 149, x2: 500, y2: 149, stroke: C.teal, "stroke-width": 2 }, a);
    arrowHead(508, 149, "r", C.teal, a);
    blob(a, 570, 149, 52, 36, 0, C.teal);
    TX(a, 570, 154, "Qtask", { "font-size": 14, "font-weight": 800, fill: "#08221b", "text-anchor": "middle" });
    TX(a, 660, 130, "guides every object", { "font-size": 13, fill: C.sub });
    TX(a, 660, 150, "query — model is", { "font-size": 13, fill: C.sub });
    TX(a, 660, 170, "task-dynamic", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var chips = [180, 380, 580];
    var names = ["panoptic", "instance", "semantic"];
    var cols2 = [C.teal, C.purple, C.red];
    for (var i = 0; i < 3; i++) {
      card(b, chips[i], 236, 180, 44, cols2[i]);
      TX(b, chips[i] + 90, 263, names[i], { "font-size": 14, "font-weight": 700, fill: cols2[i], "text-anchor": "middle" });
    }
    TX(b, 480, 226, "task sampled uniformly, p = 1/3, per image", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    card(c, 40, 310, 880, 88, C.line);
    TX(c, 60, 340, "All supervision comes from ONE panoptic annotation set:", { "font-size": 14, fill: C.sub });
    TX(c, 60, 366, "semantic = one amorphous mask per class · instance = non-overlapping masks of things", { "font-size": 13, fill: C.ink });
    TX(c, 60, 388, "panoptic = amorphous stuff masks + thing masks (task-specific GTs derived per task)", { "font-size": 13, fill: C.ink });
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.3, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.35) / 0.3, 0, 1));
      c.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
    } };
  });

  /* ============ Scene 3: queries and the text list ============ */
  step("N task-conditioned queries vs a list of texts", "Sec. 3.1 + 3.2 — Fig. 3 query-text pairing", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g);
    card(a, 40, 96, 420, 150, C.purple);
    TX(a, 60, 124, "Object queries Q (N total)", { "font-size": 15, "font-weight": 800, fill: C.purple });
    TX(a, 60, 150, "N − 1 copies of Qtask updated by a", { "font-size": 13, fill: C.sub });
    TX(a, 60, 170, "2-layer transformer on flattened 1/4-scale features,", { "font-size": 13, fill: C.sub });
    TX(a, 60, 190, "then Qtask is concatenated back → N queries", { "font-size": 13, fill: C.sub });
    TX(a, 60, 220, "decoder decodes masks + classes (K+1 space)", { "font-size": 12, fill: C.dim });
    card(a, 490, 96, 430, 150, C.teal);
    TX(a, 510, 124, "Text list Tpad (Ntext entries)", { "font-size": 15, "font-weight": 800, fill: C.teal });
    TX(a, 510, 150, "one “a photo with a {CLS}” per binary mask", { "font-size": 13, fill: C.sub });
    TX(a, 510, 170, "in the task-specific GT (cars, persons, road, …),", { "font-size": 13, fill: C.sub });
    TX(a, 510, 190, "padded with “a/an {task} photo” = no-object", { "font-size": 13, fill: C.sub });
    TX(a, 510, 220, "text mapper: 6-layer encoder + Nctx context → Qtext", { "font-size": 12, fill: C.dim });
    card(b, 40, 280, 880, 96, C.line);
    TX(b, 60, 310, "Same image, three tasks → three different GT mask counts:", { "font-size": 14, fill: C.sub });
    TX(b, 60, 336, "panoptic: 5 cars, 2 persons, 1 rider, 1 road, …   ·   instance: things only   ·   semantic: 1 mask per class", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(b, 60, 360, "queries are matched against the text list of the SAMPLED task only", { "font-size": 13, fill: C.dim });
    strip(b, 416, "Contrast below (Fig. 3): instance GT drops all stuff; semantic GT merges the 5 cars into 1 “car” mask.", C.line);
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.4, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.45) / 0.35, 0, 1));
    } };
  });  /* ============ Scene 4: query-text contrastive loss ============ */
  step("Query-text contrastive loss learns task distinction", "Eq. (1) — InfoNCE with learnable temperature, both directions", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g), c = S("g", {}, g);
    card(a, 40, 100, 420, 120, C.teal);
    TX(a, 60, 130, "PULL: matched pairs together", { "font-size": 15, "font-weight": 800, fill: C.teal });
    TX(a, 60, 158, "query for a car  ↔  “a photo with a car”", { "font-size": 14, fill: C.ink });
    TX(a, 60, 184, "similarity / τ, τ learnable", { "font-size": 13, fill: C.sub });
    card(a, 500, 100, 420, 120, C.red);
    TX(a, 520, 130, "PUSH: mismatched pairs apart", { "font-size": 15, "font-weight": 800, fill: C.red });
    TX(a, 520, 158, "query for a car  ↔  “a photo with a road”", { "font-size": 14, fill: C.ink });
    TX(a, 520, 184, "softmax over Ntext candidates, both directions", { "font-size": 13, fill: C.sub });
    card(b, 40, 250, 880, 100, C.line);
    TX(b, 60, 280, "Effects the paper shows: clearer inter-task and inter-class separation,", { "font-size": 14, fill: C.sub });
    TX(b, 60, 304, "fewer category mispredictions (Fig. 5), and it is what lets ONE model", { "font-size": 14, fill: C.sub });
    TX(b, 60, 328, "serve three tasks — classification-only loss collapses them (Tab. 5).", { "font-size": 14, "font-weight": 700, fill: C.orange });
    card(c, 40, 378, 880, 60, C.blue);
    TX(c, 60, 414, "Text mapper is training-only: dropped at inference → no extra parameters at test time.", { "font-size": 14, "font-weight": 700, fill: C.blue });
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.3, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.35) / 0.3, 0, 1));
      c.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
    } };
  });

  /* ============ Scene 5: ablations ============ */
  step("Without the pieces, universal training breaks", "Tables 4-5 — Cityscapes val, PQ, Swin-L, 90K iters", function (g) {
    var gph = S("g", {}, g);
    var rows = [
      ["OneFormer (all pieces)", 67.2, C.teal, ""],
      ["− task-guided query init", 65.8, C.purple, "−1.4 PQ"],
      ["− task token", 66.5, C.purple, "−0.7 PQ"],
      ["− text context (Nctx)", 62.7, C.orange, "−4.5 PQ"],
      ["− contrastive loss (classification)", 66.4, C.orange, "−0.8 PQ"],
      ["no text supervision at all", 58.8, C.red, "−8.4 PQ"]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 108 + i * 52;
      TX(gph, 40, y + 14, rows[i][0], { "font-size": 14, fill: C.ink });
      hbar(gph, 360, y, 400, rows[i][1] / 70, rows[i][2], rows[i][1].toFixed(1));
      if (rows[i][3]) TX(gph, 790, y + 14, rows[i][3], { "font-size": 13, "font-weight": 700, fill: rows[i][2] });
    }
    strip(gph, 452, "Drop the contrastive loss and PQ falls 67.2 → 58.8: joint training without it is worse than any single-task model.", C.line);
    return { update: function (t) {
      gph.setAttribute("opacity", clamp(t / 0.4, 0, 1));
    } };
  });

  /* ============ Scene 6: headline ============ */
  step("Train once beats three trained models", "Tabs. 1-3 — one model, one run, SOTA on all three tasks", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g), c = S("g", {}, g);
    card(a, 40, 100, 430, 176, C.teal);
    TX(a, 60, 130, "ADE20K val — PQ / AP", { "font-size": 15, "font-weight": 800, fill: C.teal });
    TX(a, 60, 162, "OneFormer (Swin-L): 49.8 / 35.9", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(a, 60, 190, "vs Mask2Former, 3 models: 48.7 / 34.2", { "font-size": 14, fill: C.sub });
    TX(a, 60, 216, "and with 160K iters, not 3 × 160K = 480K", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(a, 60, 246, "ConvNeXt-L: 50.0 / 36.2 — new SOTA with same size", { "font-size": 13, fill: C.dim });
    card(b, 500, 100, 420, 82, C.blue);
    TX(b, 520, 128, "Cityscapes: 67.2 PQ / 45.6 AP", { "font-size": 15, "font-weight": 800, fill: C.blue });
    TX(b, 520, 154, "+0.6 PQ, +1.9 AP over trained Mask2Former", { "font-size": 13, fill: C.sub });
    card(b, 500, 196, 420, 80, C.purple);
    TX(b, 520, 224, "COCO val2017: 57.9 PQ", { "font-size": 15, "font-weight": 800, fill: C.purple });
    TX(b, 520, 250, "on par with per-task Mask2Former (+0.1 PQ)", { "font-size": 13, fill: C.sub });
    card(c, 40, 306, 880, 88, C.line);
    TX(c, 60, 336, "One training run, one model, one panoptic dataset —", { "font-size": 15, fill: C.ink });
    TX(c, 60, 362, "state of the art on semantic, instance AND panoptic segmentation.", { "font-size": 15, "font-weight": 800, fill: C.teal });
    TX(c, 60, 384, "DiNAT-L and ConvNeXt backbones push the numbers even further.", { "font-size": 13, fill: C.dim });
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.3, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.3) / 0.3, 0, 1));
      c.setAttribute("opacity", clamp((t - 0.65) / 0.3, 0, 1));
    } };
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "OneFormer: One Transformer to Rule Universal Image Segmentation", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jain, Li, Chiu, Hassani, Orlov, Shi — CVPR 2023 — train once for semantic, instance and panoptic", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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