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

  /* ============ Scene 1: why LM attention fails ============ */
  step("Why not prune by attention inside the LM?", "Finding 1: attention shift (Fig. 2)", function (g) {
    // image strip (left)
    var img = S("rect", { x: 70, y: 130, width: 150, height: 260, rx: 6, fill: "#16202b", stroke: C.line }, g);
    var rows = 8;
    for (var i = 0; i < rows; i++) {
      var col = i < 3 ? C.grey : (i < 6 ? C.blue : C.teal);
      S("rect", { x: 82, y: 142 + i * 30, width: 126, height: 22, rx: 3, fill: col, opacity: i < 3 ? 0.55 : (i < 6 ? 0.75 : 1) }, g);
    }
    TX(g, 145, 415, "image patches", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 145, 118, "top of image = small indices", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    // question tokens (right)
    TX(g, 380, 118, "later text tokens (question)", { "font-size": 12, fill: C.dim });
    for (var j = 0; j < 3; j++) {
      card(g, 380 + j * 82, 140, 72, 44, C.grey);
      TX(g, 416 + j * 82, 167, "text", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    }

    // biased arrows from last text token to bottom patches (toy illustration)
    S("path", { d: "M 390 185 C 330 300, 290 360, 232 383", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0.9 }, g);
    arrowHead(232, 383, "l", C.red, g);
    S("path", { d: "M 390 185 C 340 290, 300 340, 232 355", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0.55 }, g);
    arrowHead(232, 355, "l", C.red, g);
    TX(g, 470, 250, "RoPE decay:", { "font-size": 13, fill: C.red });
    TX(g, 470, 268, "nearby patches win", { "font-size": 13, fill: C.red });

    // consequence card
    card(g, 640, 130, 250, 200, C.orange);
    TX(g, 660, 162, "CONSEQUENCE", { "font-size": 13, fill: C.orange });
    TX(g, 660, 190, "FastV keeps LOWER image", { "font-size": 13.5, fill: C.ink });
    TX(g, 660, 210, "patches, drops important", { "font-size": 13.5, fill: C.ink });
    TX(g, 660, 230, "ones near the top.", { "font-size": 13.5, fill: C.ink });
    TX(g, 660, 262, "Bias exists from LM layer 1,", { "font-size": 12.5, fill: C.sub });
    TX(g, 660, 280, "stronger in shallow layers.", { "font-size": 12.5, fill: C.sub });
    TX(g, 660, 308, "Toy drawing of Fig. 2 mechanism.", { "font-size": 11.5, fill: C.dim });

    strip(g, 462, "Selection frequency tracks attention - but position, not content, tilts it.", C.orange);
  });

  /* ============ Scene 2: dispersion ============ */
  step("Even fixing position leaves flat scores", "Finding 2: attention dispersion (Fig. 3)", function (g) {
    // left: spiky [CLS] distribution (toy curves)
    card(g, 70, 120, 390, 290, C.teal);
    TX(g, 90, 150, "[CLS] ATTENTION (visual encoder)", { "font-size": 13, fill: C.teal });
    var bx = 100, by = 360, bw = 330, bh = 160;
    S("line", { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: bx, y1: by, x2: bx, y2: by - bh, stroke: C.line, "stroke-width": 1.5 }, g);
    var spikes = [10, 14, 20, 60, 120, 150, 90, 40, 150, 130, 55, 30, 18, 12, 9, 8, 11, 7, 6, 8];
    for (var i = 0; i < spikes.length; i++) {
      S("rect", { x: bx + 6 + i * 16, y: by - spikes[i], width: 11, height: spikes[i], fill: C.teal, opacity: 0.85 }, g);
    }
    TX(g, bx + bw / 2, by + 22, "patch index", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 90, 404, "A few sharp peaks: a clear winner set emerges.", { "font-size": 12.5, fill: C.sub });

    // right: flat last-attention distribution
    card(g, 500, 120, 390, 290, C.red);
    TX(g, 520, 150, "LAST ATTENTION (inside LM)", { "font-size": 13, fill: C.red });
    var bx2 = 530, by2 = 360, bw2 = 330;
    S("line", { x1: bx2, y1: by2, x2: bx2 + bw2, y2: by2, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: bx2, y1: by2, x2: bx2, y2: by2 - bh, stroke: C.line, "stroke-width": 1.5 }, g);
    for (var k = 0; k < 20; k++) {
      var h2 = 55 + ((k * 37) % 23);
      S("rect", { x: bx2 + 6 + k * 16, y: by2 - h2, width: 11, height: h2, fill: C.red, opacity: 0.7 }, g);
    }
    TX(g, bx2 + bw2 / 2, by2 + 22, "patch index", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 520, 404, "High entropy, low peak: no token stands out.", { "font-size": 12.5, fill: C.sub });

    TX(g, 480, 270, "vs", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "Removing RoPE decay helps, but pruning by flat scores can still lose to random.", C.red);
  });  /* ============ Scene 3: method - important + diverse ============ */
  step("VisPruner: score with the encoder, keep important + diverse", "Method (Fig. 4), training-free", function (g) {
    // patch grid
    var cols = 8, rows = 4, px = 80, py = 140, pw = 34, gap = 6;
    var imp = [5, 6, 13, 21], div = [0, 9, 18, 27, 30];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var idx = r * cols + c;
        var col = C.grey, op = 0.5;
        if (imp.indexOf(idx) >= 0) { col = C.teal; op = 1; }
        else if (div.indexOf(idx) >= 0) { col = C.purple; op = 1; }
        S("rect", { x: px + c * (pw + gap), y: py + r * (pw + gap), width: pw, height: pw, rx: 4, fill: col, opacity: op }, g);
      }
    }
    TX(g, px + 165, py - 12, "visual patches scored by [CLS] attention", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

    // legend + arrows
    S("rect", { x: 500, y: 130, width: 14, height: 14, fill: C.teal }, g);
    TX(g, 522, 142, "important: attention a >= tau (top of budget)", { "font-size": 12.5, fill: C.ink });
    S("rect", { x: 500, y: 158, width: 14, height: 14, fill: C.purple }, g);
    TX(g, 522, 170, "diverse: dedup by cosine similarity", { "font-size": 12.5, fill: C.ink });
    S("rect", { x: 500, y: 186, width: 14, height: 14, fill: C.grey, opacity: 0.5 }, g);
    TX(g, 522, 198, "dropped", { "font-size": 12.5, fill: C.sub });

    // two cards
    card(g, 500, 226, 200, 160, C.teal);
    TX(g, 518, 254, "STEP 1  IMPORTANT", { "font-size": 12.5, fill: C.teal });
    TX(g, 518, 280, "tau = (1-R*r)-th", { "font-size": 12.5, fill: C.ink });
    TX(g, 518, 298, "percentile of a_v", { "font-size": 12.5, fill: C.ink });
    TX(g, 518, 326, "keeps R*r of budget;", { "font-size": 12, fill: C.sub });
    TX(g, 518, 344, "catches foreground", { "font-size": 12, fill: C.sub });
    TX(g, 518, 362, "objects the question needs", { "font-size": 12, fill: C.sub });

    card(g, 716, 226, 174, 160, C.purple);
    TX(g, 732, 254, "STEP 2  DIVERSE", { "font-size": 12.5, fill: C.purple });
    TX(g, 732, 280, "pair up remaining", { "font-size": 12.5, fill: C.ink });
    TX(g, 732, 298, "tokens, drop the", { "font-size": 12.5, fill: C.ink });
    TX(g, 732, 316, "most similar each pass", { "font-size": 12.5, fill: C.ink });
    TX(g, 732, 344, "fills R*(1-r);", { "font-size": 12, fill: C.sub });
    TX(g, 732, 362, "covers background too", { "font-size": 12, fill: C.sub });

    // bottom note
    TX(g, 80, 430, "Merge -> sort by original patch order -> project -> frozen LM. Pruning happens BEFORE the LM.", { "font-size": 13, fill: C.ink });

    strip(g, 462, "Two complementary sets: attention picks salience, similarity picks coverage.", C.teal);
  });

  /* ============ Scene 4: efficiency ============ */
  step("Pruning before the LM is faster for real", "Table 5: LLaVA-NeXT-7B, POPE, one A100-80GB", function (g) {
    card(g, 70, 110, 480, 300, C.line);
    TX(g, 90, 140, "CUDA LATENCY (ms) - lower is better", { "font-size": 13, fill: C.sub });
    var rows = [
      ["no pruning (2880 tok)", 313, C.grey, "313"],
      ["FastV (640 tok)", 148, C.red, "148"],
      ["VisPruner (640 tok)", 117, C.teal, "117"],
      ["FastV (160 tok)", 112, C.red, "112"],
      ["VisPruner (160 tok)", 78, C.teal, "78"]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 175 + i * 44;
      TX(g, 90, y + 4, rows[i][0], { "font-size": 12.5, fill: C.ink });
      hbar(g, 260, y, 230, rows[i][1] / 320, rows[i][2], rows[i][3]);
    }

    card(g, 590, 110, 300, 140, C.orange);
    TX(g, 610, 140, "4x LATENCY CUT", { "font-size": 13, fill: C.orange });
    TX(g, 610, 170, "313 ms -> 78 ms at 160", { "font-size": 13.5, fill: C.ink });
    TX(g, 610, 190, "tokens; FLOPs 43.6T -> 3.8T;", { "font-size": 13.5, fill: C.ink });
    TX(g, 610, 210, "less GPU memory than FastV", { "font-size": 13.5, fill: C.ink });
    TX(g, 610, 234, "at the same budget (14.7 vs 16.9 GB).", { "font-size": 12.5, fill: C.sub });

    card(g, 590, 270, 300, 140, C.blue);
    TX(g, 610, 300, "FLASHATTENTION OK", { "font-size": 13, fill: C.blue });
    TX(g, 610, 328, "Tokens are gone before the LM,", { "font-size": 12.5, fill: C.ink });
    TX(g, 610, 346, "so fused kernels still work.", { "font-size": 12.5, fill: C.ink });
    TX(g, 610, 372, "FastV reads attention inside the LM -", { "font-size": 12, fill: C.sub });
    TX(g, 610, 390, "incompatible with FlashAttention.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Abstract claim: 91% FLOPs and 75% latency off LLaVA-1.5-7B, no training.", C.blue);
  });

  /* ============ Scene 5: headline results ============ */
  step("Headline: keep 91.5% of accuracy at 94.4% pruning", "Tables 1, 3, 4", function (g) {
    // left: LLaVA-1.5-7B retention bars
    card(g, 70, 110, 460, 300, C.line);
    TX(g, 90, 140, "REL. PERFORMANCE, LLaVA-1.5-7B (%)", { "font-size": 13, fill: C.sub });
    var rows = [
      ["FastV, 32 tok", 64.1, C.red, "64.1"],
      ["SparseVLM, 32 tok", 77.9, C.grey, "77.9"],
      ["VisionZip, 32 tok", 89.0, C.grey, "89.0"],
      ["VisPruner, 32 tok", 91.5, C.teal, "91.5"]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 170 + i * 46;
      TX(g, 90, y + 4, rows[i][0], { "font-size": 12.5, fill: C.ink });
      hbar(g, 268, y, 200, (rows[i][1] - 50) / 50, rows[i][2], rows[i][3]);
    }
    TX(g, 90, 366, "At 64 tokens: 96.6% vs SparseVLM 86.4% (+10.2 pts).", { "font-size": 12.5, fill: C.ink });
    TX(g, 90, 388, "Upper bound = all 576 tokens (Acc. 63.1).", { "font-size": 12, fill: C.sub });

    // right: generalization mini-table
    card(g, 570, 110, 320, 192, C.line);
    TX(g, 590, 140, "OTHER ARCHITECTURES (Rel. %)", { "font-size": 13, fill: C.sub });
    TX(g, 590, 170, "Qwen-VL-7B   -50%:  94.9 -> 96.4", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 194, "InternVL-13B -75%:  96.1 -> 97.9", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 218, "CogVLM-17B   -90%:  80.2 -> 91.0", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 248, "(FastV -> VisPruner; Table 4)", { "font-size": 11.5, fill: C.dim });
    TX(g, 590, 272, "Video-LLaVA: 95.1% kept at -88.9%,", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 290, "90.3% at -94.4% (Table 3).", { "font-size": 12.5, fill: C.ink });

    card(g, 570, 314, 320, 104, C.purple);
    TX(g, 590, 344, "ABLATION (Fig. 5, 64 tok)", { "font-size": 13, fill: C.purple });
    TX(g, 590, 370, "important tokens: +5.0 TextVQA,", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 388, "+1.5 POPE over random; diverse adds", { "font-size": 12.5, fill: C.ink });
    TX(g, 590, 406, "+2.3 and +3.6 more.", { "font-size": 12.5, fill: C.ink });

    strip(g, 462, "Visual cues + diversity: the pruning signal was the bottleneck all along.", C.teal);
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
    TX(svg, 40, 54, "Beyond Text-Visual Attention: Token Pruning in VLMs", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. — PKU, ByteDance — ICCV 2025 — prune VLM visual tokens with encoder attention", { "font-size": 17, fill: C.sub });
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