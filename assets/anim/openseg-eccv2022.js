/* Scaling Open-Vocabulary Image Segmentation with Image-Level Labels
   Ghiasi, Gu, Cui, Lin (Google Research) - ECCV 2022 - 5 scenes.
   All numbers from the paper (arxiv 2112.12143): Tables 1-10, Fig 5, Sec 3-4. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
// ---------- Scene 1: three representations, three fates ----------
step("One vector or one map per pixel - OpenSeg keeps N regions in between", "Figure 3: image representations z of ALIGN / LSeg / OpenSeg", function (g, t) {
  var y0 = 160, w = 270, h = 195;
  var xs = [40, 345, 650];
  card(g, xs[0], y0, w, h, C.dim, "ALIGN / CLIP", [
    "z in R^(1 x D): ONE vector",
    "trained on image-caption",
    "pairs - no pixel signal",
    "",
    "classifies fine, cannot",
    "localize: no 'where'"
  ]);
  card(g, xs[1], y0, w, h, C.orange, "LSeg (per-pixel)", [
    "z in R^(H x W x D): map",
    "every pixel aligned to text",
    "but needs class-specific",
    "masks -> vocabulary frozen",
    "at training categories",
    "(LSeg+: 134 class names)"
  ]);
  card(g, xs[2], y0, w, h, C.teal, "OpenSeg (regions)", [
    "z in R^(N x D), N = 128",
    "mask regions + pooled feats",
    "words grounded to regions",
    "-> captions alone supervise",
    "vocabulary is open:",
    "any text query at test time"
  ]);
  arrow(g, xs[0] + w + 2, y0 + h / 2, xs[1] - 2, y0 + h / 2, C.dim);
  arrow(g, xs[1] + w + 2, y0 + h / 2, xs[2] - 2, y0 + h / 2, C.dim);
  var badge = TX(g, xs[2] + w / 2, y0 + h + 40, "", { fill: C.teal, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
  TX(g, 480, y0 + h + 72, "The middle representation is what makes weak supervision possible:",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + h + 96, "a region can be matched to a word even when the concept's pixels are scattered.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return {
    update: function (tt) {
      badge.textContent = tt > 0.35 ? "N = 128 regions" : "";
      badge.setAttribute("opacity", tt > 0.35 ? 0.5 + 0.5 * Math.sin(tt * 6) : 0);
    }
  };
});

// ---------- Scene 2: masks before words - the proposal pipeline ----------
step("FPN features + 3 cross-attention rounds turn 128 queries into masks", "Section 3.1: s = Sigmoid(dot(q, F_s^PE)), N = 128, 640-dim features", function (g, t) {
  var y0 = 170, w = 168, h = 120;
  var xs = [30, 218, 406, 594, 782];
  var boxes = [
    { col: C.dim, title: "image 640x640", lines: ["multi-scale jitter", "[0.8, 1.2]"] },
    { col: C.blue, title: "backbone", lines: ["EfficientNet-B7", "(R101 small exps)"] },
    { col: C.blue, title: "FPN P2-P5", lines: ["640-dim levels,", "sum at P2 -> F"] },
    { col: C.teal, title: "x-attn, T = 3", lines: ["128 queries q", "attend to F_s+PE"] },
    { col: C.teal, title: "masks s", lines: ["128 x H x W,", "sigmoid,", "class-agnostic"] },
    { col: C.orange, title: "Dice loss", lines: ["match each label to", "its best proposal;", "surplus stays free"] }
  ];
  for (var i = 0; i < 6; i++) {
    (function (j) {
      var x = j < 5 ? xs[j] : 770;
      var y = j < 5 ? y0 : 360;
      var grp = S("g", null, g);
      card(grp, x, y, j === 5 ? 180 : w, j === 5 ? 100 : h, boxes[j].col, boxes[j].title, boxes[j].lines);
      grp.setAttribute("opacity", 0);
      if (j > 0 && j < 5) {
        var grpA = S("g", null, g);
        arrow(grpA, xs[j - 1] + w + 2, y0 + h / 2, xs[j] - 2, y0 + h / 2, C.dim);
        grpA.setAttribute("opacity", 0);
        boxes[j].arr = grpA;
      }
      if (j === 5) {
        var grpB = S("g", null, g);
        arrow(grpB, 866, y0 + h + 2, 860, 358, C.dim);
        grpB.setAttribute("opacity", 0);
        boxes[5].arr = grpB;
      }
      boxes[j].grp = grp;
    })(i);
  }
  TX(g, 45, 370, "L_S = (1/M) sum_j [ 1 - max_i Dice(s_i, s_j^l) ]",
     { fill: C.ink, "font-size": 17, "font-weight": 700 });
  TX(g, 45, 400, "labels carry no class names, and surplus proposals are never",
     { fill: C.sub, "font-size": 14 });
  TX(g, 45, 422, "penalized - they segment unlabeled regions for free.",
     { fill: C.sub, "font-size": 14 });
  var note = TX(g, 480, 150, "", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
  return {
    update: function (tt) {
      for (var j = 0; j < 6; j++) {
        var f = clamp(tt * 6 - j * 0.75, 0, 1);
        boxes[j].grp.setAttribute("opacity", f);
        if (boxes[j].arr) boxes[j].arr.setAttribute("opacity", f);
      }
      note.textContent = tt > 0.85 ? "proposals exist before any word" : "";
    }
  };
});

// ---------- Scene 3: grounding words to regions ----------
step("Every caption word must find its regions - the whole loss in one line", "Section 3.2: G = (1/K) sum_j sum_i sigma(g(z, w_j))_i * <z_i, w_j>", function (g, t) {
  TX(g, 60, 170, "caption:", { fill: C.sub, "font-size": 14 });
  var words = [
    { w: "a", keep: false }, { w: "bride", keep: true }, { w: "and", keep: false },
    { w: "groom", keep: true }, { w: "on", keep: false }, { w: "the", keep: false },
    { w: "beach", keep: true }
  ];
  var x = 140;
  var wtxts = [];
  for (var i = 0; i < words.length; i++) {
    var tx = TX(g, x, 170, words[i].w, { "font-size": 16, "font-weight": 600 });
    wtxts.push(tx);
    x += words[i].w.length * 10 + 22;
  }
  TX(g, 60, 212, "keep nouns + adjectives, each with prob kp = 0.5",
     { fill: C.sub, "font-size": 14 });
  TX(g, 60, 234, "-> frozen ALIGN BERT-Large -> w in R^(K x D)",
     { fill: C.sub, "font-size": 14 });
  TX(g, 60, 262, "z[n] = sum_ij s[n,i,j] * F_z[i,j]  (mask pooling: one vector per region)",
     { fill: C.sub, "font-size": 14 });
  var l1 = TX(g, 60, 318, "L = L_G + alpha * L_S", { fill: C.teal, "font-size": 22, "font-weight": 700 });
  TX(g, 60, 350, "L_G: batch-contrastive - each caption must retrieve its own image among all pairs.",
     { fill: C.sub, "font-size": 14 });
  TX(g, 60, 374, "alpha = 0 collapses: PC-59 42.1 -> 15.6 - Dice loss is critical.",
     { fill: C.red, "font-size": 14, "font-weight": 600 });
  var link = TX(g, 660, 212, "", { fill: C.teal, "font-size": 14, "font-weight": 700 });
  for (var r = 0; r < 3; r++) {
    card(g, 660, 240 + r * 52, 150, 40, C.teal, "region " + (r + 1), []);
  }
  TX(g, 660, 420, "each word picks its regions,", { fill: C.sub, "font-size": 13 });
  TX(g, 660, 438, "the rest stay silent", { fill: C.sub, "font-size": 13 });
  return {
    update: function (tt) {
      for (var j = 0; j < words.length; j++) {
        var keep = words[j].keep;
        var flick = keep ? (Math.floor(tt * 8 + j) % 2 === 0 ? 1 : 0.55) : 0.25;
        wtxts[j].setAttribute("fill", keep ? C.teal : C.dim);
        wtxts[j].setAttribute("opacity", flick);
      }
      link.textContent = tt > 0.4 ? "bride, groom, beach" : "";
      l1.setAttribute("opacity", tt > 0.15 ? 1 : 0.3);
    }
  };
});

// ---------- Scene 4: scale the data, not the annotation ----------
step("A Dice-only teacher pseudo-labels 652k caption-only images", "Section 3.3, MuST-style: COCO 118k -> COCO + Localized Narrative 652k", function (g, t) {
  card(g, 60, 165, 260, 130, C.blue, "COCO (118k imgs)", [
    "class-agnostic masks",
    "+ captions,",
    "human annotation"
  ]);
  card(g, 420, 165, 220, 130, C.orange, "teacher", [
    "trained with L_S only",
    "on COCO,",
    "never sees words"
  ]);
  card(g, 720, 165, 200, 130, C.teal, "Localized Narr.", [
    "652k caption imgs,",
    "no masks at all",
    "-> pseudo masks"
  ]);
  arrow(g, 322, 230, 418, 230, C.dim);
  arrow(g, 642, 230, 718, 230, C.dim);
  var x0 = 240, W = 480, y = 350, h = 26, MAX = 652;
  TX(g, x0 - 14, y + 18, "training images", { fill: C.sub, "font-size": 14, "text-anchor": "end" });
  var b = hbar(g, x0, y, W, h, C.teal, "", "");
  var vt = TX(g, x0 + 10, y + 18, "", { fill: C.ink, "font-size": 15, "font-weight": 700 });
  TX(g, 60, 415, "Average across 4 benchmarks: +2.5 mIoU and +4.8 Grounding mIoU from 5.5x more images,",
     { fill: C.sub, "font-size": 15 });
  TX(g, 60, 440, "zero new annotation - the vocabulary scales because supervision does not.",
     { fill: C.sub, "font-size": 15 });
  return {
    update: function (tt) {
      var f = clamp(tt * 1.4, 0, 1);
      b.set(f, true);
      var n = Math.round(118 + (652 - 118) * f);
      vt.textContent = n + "k images";
      vt.setAttribute("x", x0 + W * f * 0.62 + 10);
    }
  };
});

// ---------- Scene 5: headline - PASCAL VOC 2012 zero-shot ----------
step("Captions outscale pixels: +19.9 mIoU over LSeg on PASCAL-20, zero-shot", "VOC 2012 mean IoU, no fine-tuning (Table 2)", function (g, t) {
  var bars = [
    { label: "LSeg (R101)", val: 47.4, color: C.dim },
    { label: "GroupVit (ViT-S)", val: 52.3, color: C.dim },
    { label: "LSeg (ViT-L/16)", val: 52.3, color: C.dim },
    { label: "LSeg+ (R101, COCO)", val: 59.0, color: C.orange },
    { label: "OpenSeg (R101, +Loc.Narr.)", val: 63.8, color: C.teal },
    { label: "OpenSeg (eff-b7, +Loc.Narr.)", val: 70.2, color: C.teal },
    { label: "OpenSeg + prompt eng.", val: 72.2, color: C.teal }
  ];
  var x0 = 300, W = 400, y0 = 150, sp = 38, h = 16, SCALE = 80;
  var ups = [];
  for (var j = 0; j < bars.length; j++) {
    (function (jj) {
      var y = y0 + jj * sp;
      TX(g, x0 - 14, y + 12, bars[jj].label, { fill: C.sub, "font-size": 13, "text-anchor": "end" });
      var bb = hbar(g, x0, y, W, h, bars[jj].color, "", "");
      var vt = TX(g, 0, y + 12, "", { fill: bars[jj].color, "font-size": 13, "font-weight": "bold" });
      vt.setAttribute("opacity", 0);
      ups.push(function (tt) {
        var f = clamp(tt * 1.7 - jj * 0.05, 0, 1);
        bb.set(f * bars[jj].val / SCALE, f > 0.9);
        vt.textContent = bars[jj].val.toFixed(1);
        vt.setAttribute("x", x0 + W * bars[jj].val / SCALE * f + 8);
        vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
      });
    })(j);
  }
  TX(g, 480, y0 + bars.length * sp + 30, "72.2 vs 52.3 = +19.9 over LSeg ViT-L/16 - trained only on COCO + Localized Narrative captions,",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + bars.length * sp + 54, "no PASCAL masks, no PASCAL labels: the vocabulary came from text.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
  }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Scaling Open-Vocabulary Image Segmentation with Image-Level Labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ghiasi et al., ECCV 2022 — 128 mask regions grounded to caption words; image-level labels alone scale open-vocabulary segmentation.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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