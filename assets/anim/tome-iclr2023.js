/* ToMe: Token Merging — Your ViT But Faster (ICLR 2023) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tome-iclr2023.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: merge vs prune ---------- */
  step("Pruning deletes tokens; ToMe folds similar ones together",
    "Table 2, ViT-L/16 MAE r=8: merging keeps ~5 more points of accuracy",
    function (g) {
      function grid(x0, y0, mode) {
        var i, j;
        for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
          var x = x0 + j * 18, y = y0 + i * 18;
          if (mode === "prune") {
            var dead = [[0,1],[1,4],[2,2],[3,5],[4,0],[4,3],[5,4],[5,1]].some(function (p) { return p[0] === i && p[1] === j; });
            S("rect", { x: x, y: y, width: 18, height: 18, fill: dead ? "rgba(244,88,122,0.10)" : "#182029", stroke: dead ? C.red : C.line, "stroke-width": 1 }, g);
            if (dead) S("path", { d: "M" + (x + 4) + "," + (y + 4) + " L" + (x + 14) + "," + (y + 14) + " M" + (x + 14) + "," + (y + 4) + " L" + (x + 4) + "," + (y + 14), stroke: C.red, "stroke-width": 1.4 }, g);
          } else {
            var pair = [0, 2, 4].some(function (c) { return j === c || j === c + 1; }) && i % 2 === 0;
            S("rect", { x: x, y: y, width: 18, height: 18, fill: pair ? "rgba(45,212,167,0.22)" : "#182029", stroke: pair && j % 2 === 0 ? C.teal : C.line, "stroke-width": 1 }, g);
          }
        }
      }
      grid(70, 140, "prune");
      grid(560, 140, "merge");
      TX(g, 70, 265, "prune: 8 tokens are gone,", { "font-size": 14 });
      TX(g, 70, 285, "and whatever they held is lost", { "font-size": 14 });
      TX(g, 560, 265, "merge: 8 similar tokens become 4,", { "font-size": 14 });
      TX(g, 560, 285, "each keeping its neighbours' mean", { "font-size": 14 });
      TX(g, 320, 180, "vs", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
      TX(g, 70, 330, "same token budget, different failure:", { "font-size": 13, fill: C.dim });
      TX(g, 70, 350, "deletion hurts; bad merges hurt", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.red, label: "pruning top-1 (Table 2)" },
        { x: 710, c: C.teal, label: "ToMe top-1 (Table 2)" }
      ]);
      ct.set(["79.2", "84.25"]);
      return { update: function () {} };
    });

  /* ---------- scene 2: block placement ---------- */
  step("ToMe sits between attention and MLP, inside every block",
    "Attention still sees all tokens; the MLP and next block get fewer",
    function (g) {
      function box(x, y, w, t1, t2, col) {
        S("rect", { x: x, y: y, width: w, height: 46, rx: 8, fill: "#182029", stroke: col || C.sub, "stroke-width": 1.4 }, g);
        TX(g, x + w / 2, y + 20, t1, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + w / 2, y + 38, t2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      function arr(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.sub, "stroke-width": 1.8 }, g);
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 10 * ux - 5 * uy) + "," + (y2 - 10 * uy + 5 * ux) + " " + (x2 - 10 * ux + 5 * uy) + "," + (y2 - 10 * uy - 5 * ux), fill: C.sub }, g);
      }
      box(60, 120, 70, "x", "N tokens");
      box(170, 120, 130, "Attention", "all N tokens", C.blue);
      box(340, 120, 120, "ToMe", "merge r pairs", C.teal);
      box(500, 120, 110, "MLP", "N - r tokens");
      box(640, 120, 86, "y", "to next block");
      arr(130, 143, 166, 143); arr(300, 143, 336, 143); arr(460, 143, 496, 143); arr(610, 143, 636, 143);
      S("path", { d: "M95,120 L95,96 L235,96 L235,116", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      S("path", { d: "M555,120 L555,96 L685,96 L685,116", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 165, 112, "skip", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(g, 620, 112, "skip", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      var i, dots1 = [], dots2 = [];
      for (i = 0; i < 16; i++) dots1.push(S("circle", { cx: 70 + i * 16, cy: 230, r: 6, fill: C.blue, opacity: 0.85 }, g));
      for (i = 0; i < 12; i++) dots2.push(S("circle", { cx: 70 + i * 16, cy: 280, r: 6, fill: C.teal, opacity: 0.9 }, g));
      TX(g, 340, 235, "after attention: N tokens", { "font-size": 13, fill: C.dim });
      TX(g, 300, 285, "after merge: N - r", { "font-size": 13, fill: C.dim });
      S("path", { d: "M150,230 L150,258 L110,258 L110,272", fill: "none", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 60, 330, "the module is a drop-in: same shapes in and out,", { "font-size": 13, fill: C.dim });
      TX(g, 60, 350, "just fewer tokens handed to the MLP and the next block", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.blue, label: "tokens into attention" },
        { x: 710, c: C.teal, label: "tokens into MLP" }
      ]);
      ct.set(["N", "N - r"]);
      return { update: function (t) {
        var k = Math.floor(t * 12);
        for (var i = 0; i < 12; i++) dots2[i].setAttribute("opacity", i < k ? 1 : 0.25);
      } };
    });

  /* ---------- scene 3: bipartite matching ---------- */
  step("Bipartite soft matching: five parallel steps",
    "One edge per A token, keep top r, merge connected pairs (Fig. 1c)",
    function (g) {
      var i, A = [], B = [], edges = [];
      for (i = 0; i < 8; i++) {
        A.push(S("circle", { cx: 180, cy: 130 + i * 32, r: 11, fill: "rgba(244,88,122,0.35)", stroke: C.red, "stroke-width": 1.4 }, g));
        B.push(S("circle", { cx: 520, cy: 130 + i * 32, r: 11, fill: "rgba(90,167,240,0.30)", stroke: C.blue, "stroke-width": 1.4 }, g));
      }
      TX(g, 180, 105, "set A", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, 520, 105, "set B", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      var pairs = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]];
      for (i = 0; i < 8; i++) {
        edges.push(S("line", { x1: 191, y1: 130 + pairs[i][0] * 32, x2: 509, y2: 130 + pairs[i][1] * 32, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g));
      }
      var kept = [1, 3, 6];
      TX(g, 640, 150, "1  split tokens", { "font-size": 13, fill: C.ink });
      TX(g, 640, 172, "     into A / B", { "font-size": 13, fill: C.dim });
      TX(g, 640, 200, "2  one edge from", { "font-size": 13, fill: C.ink });
      TX(g, 640, 222, "     each A token", { "font-size": 13, fill: C.dim });
      TX(g, 640, 250, "3  keep top r", { "font-size": 13, fill: C.teal });
      TX(g, 640, 272, "4  merge pairs,", { "font-size": 13, fill: C.ink });
      TX(g, 640, 294, "     size += 1", { "font-size": 13, fill: C.dim });
      TX(g, 640, 322, "5  concat A' + B'", { "font-size": 13, fill: C.ink });
      var M = [];
      for (i = 0; i < 3; i++) M.push(S("circle", { cx: 350, cy: 162 + i * 64, r: 14, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      var mtxt = TX(g, 350, 100, "", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "edges kept (r)" },
        { x: 710, c: C.blue, label: "tokens after merge" }
      ]);
      ct.set(["3", "16 → 13"]);
      return { update: function (t) {
        var ph = t * 5, i;
        for (i = 0; i < 8; i++) {
          var on = ph > 1 + i * 0.05 ? 0.55 : 0;
          edges[i].setAttribute("opacity", on);
          if (ph > 2.4) {
            var keep = kept.some(function (k) { return k === i; });
            edges[i].setAttribute("stroke", keep ? C.teal : C.line);
            edges[i].setAttribute("opacity", keep ? 0.95 : 0.15);
            edges[i].setAttribute("stroke-width", keep ? 2.4 : 1.2);
          }
        }
        var mo = ph > 3.4 ? 1 : 0;
        for (i = 0; i < 3; i++) M[i].setAttribute("opacity", mo);
        mtxt.setAttribute("opacity", mo);
        mtxt.textContent = ph > 3.4 ? "16 tokens → 13" : "";
      } };
    });

  /* ---------- scene 4: keys and sizes ---------- */
  step("Similarity from head-averaged keys; sizes keep merges honest",
    "Cosine beat dot product; log s fixes supervised models",
    function (g) {
      var vecs = [[0, C.teal, "k1"], [12, C.teal, "k2"], [85, C.blue, "k3"], [112, C.blue, "k4"]];
      var ox = 150, oy = 260;
      S("line", { x1: ox - 20, y1: oy, x2: ox + 130, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy + 20, x2: ox, y2: oy - 130, stroke: C.line, "stroke-width": 1 }, g);
      for (var i = 0; i < 4; i++) {
        var a = vecs[i][0] * Math.PI / 180, L = 95;
        var x2 = ox + L * Math.cos(a), y2 = oy - L * Math.sin(a);
        S("line", { x1: ox, y1: oy, x2: x2, y2: y2, stroke: vecs[i][1], "stroke-width": 2.2 }, g);
        TX(g, x2 + 8, y2, vecs[i][2], { "font-size": 13, fill: vecs[i][1] });
      }
      TX(g, ox - 40, oy + 45, "keys as directions", { "font-size": 13, fill: C.dim });
      TX(g, 300, 150, "cos(k1, k2) = 0.99", { "font-size": 15, fill: C.teal });
      TX(g, 300, 175, "cos(k1, k3) = 0.09", { "font-size": 15, fill: C.blue });
      TX(g, 300, 210, "merge only the", { "font-size": 13, fill: C.dim });
      TX(g, 300, 230, "high-cosine pairs", { "font-size": 13, fill: C.dim });
      S("rect", { x: 620, y: 250, width: 50, height: 50, fill: "rgba(154,168,182,0.25)", stroke: C.sub, "stroke-width": 1.6 }, g);
      S("rect", { x: 700, y: 200, width: 50, height: 100, fill: "rgba(45,212,167,0.45)", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 645, 320, "s = 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 725, 190, "s = 2 after merge", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 770, 240, "log s = 0.69", { "font-size": 14, fill: C.ink });
      TX(g, 770, 262, "added to every", { "font-size": 12, fill: C.dim });
      TX(g, 770, 280, "attention logit", { "font-size": 12, fill: C.dim });
      TX(g, 60, 360, "a merged token speaks with the voice of every original it absorbed", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "best cosine kept" },
        { x: 710, c: C.orange, label: "size bias on logits" }
      ]);
      ct.set(["0.99", "log 2"]);
      return { update: function () {} };
    });

  /* ---------- scene 5: schedules ---------- */
  step("Two schedules spend the same budget rL differently",
    "Constant: x per layer. Decreasing: 2x to 0; wins at higher speed",
    function (g) {
      var i, x0 = 80, x1 = 460, y0 = 330, y1 = 130;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, x0 - 10, y0 + 20, "layer 1", { "font-size": 12, fill: C.dim });
      TX(g, x1 - 50, y0 + 20, "layer L", { "font-size": 12, fill: C.dim });
      S("line", { x1: x0, y1: 220, x2: x1, y2: 220, stroke: C.teal, "stroke-width": 2.6 }, g);
      var pts = [];
      for (i = 0; i <= 24; i++) pts.push((x0 + (x1 - x0) * i / 24) + "," + (140 + (320 - 140) * i / 24));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.6 }, g);
      TX(g, x0 + 10, 205, "constant  rx→  : x per layer", { "font-size": 14, fill: C.teal });
      TX(g, 285, 150, "decreasing  rx↘ : 2x → 0", { "font-size": 14, fill: C.orange });
      TX(g, 520, 150, "both remove rL tokens", { "font-size": 14, fill: C.ink });
      TX(g, 520, 175, "in total (ViT-L, r = 8:", { "font-size": 13, fill: C.dim });
      TX(g, 520, 195, "24 layers → 98% gone)", { "font-size": 13, fill: C.dim });
      TX(g, 520, 235, "constant: near-optimal", { "font-size": 13, fill: C.teal });
      TX(g, 520, 255, "up to ~3x (Fig. 2)", { "font-size": 13, fill: C.dim });
      TX(g, 520, 285, "decreasing: more speed,", { "font-size": 13, fill: C.orange });
      TX(g, 520, 305, "needs training to hold acc", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "merges per layer (constant)" },
        { x: 710, c: C.orange, label: "total merges removed" }
      ]);
      ct.set(["r = 8", "rL = 192"]);
      return { update: function () {} };
    });

  /* ---------- scene 6: headline ---------- */
  step("Off-the-shelf: double the speed for almost nothing",
    "Table 3: ViT-L 85.7→85.1 and ViT-H 86.9→86.5 at 2× im/s",
    function (g) {
      var bars = [
        ["ViT-L MAE", 85.7, "93 im/s", C.sub],
        ["ToMe r8→", 85.1, "183 im/s", C.teal],
        ["ViT-H MAE", 86.9, "35 im/s", C.sub],
        ["ToMe r7→", 86.5, "63 im/s", C.teal]
      ];
      var base = 370;
      for (var i = 0; i < 4; i++) {
        var x = 120 + i * 130, h = (bars[i][1] - 80) * 16;
        S("rect", { x: x, y: base - h, width: 76, height: h, rx: 4, fill: bars[i][3] === C.teal ? "rgba(45,212,167,0.45)" : "rgba(154,168,182,0.25)", stroke: bars[i][3], "stroke-width": 1.6 }, g);
        TX(g, x + 38, base - h - 10, bars[i][1].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 38, base + 22, bars[i][0], { "font-size": 13, fill: bars[i][3], "text-anchor": "middle" });
        TX(g, x + 38, base + 40, bars[i][2], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 120, 130, "ImageNet-1k top-1 vs V100 throughput (fp32, off-the-shelf)", { "font-size": 14, fill: C.ink });
      TX(g, 640, 150, "video: 7.3 → 16.3", { "font-size": 14, fill: C.teal });
      TX(g, 640, 172, "clips/s, training 263 → 136 h", { "font-size": 12, fill: C.dim });
      TX(g, 640, 210, "audio: 103 → 136", { "font-size": 14, fill: C.teal });
      TX(g, 640, 232, "samples/s for 0.4 mAP", { "font-size": 12, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "throughput multiplier" },
        { x: 710, c: C.orange, label: "ViT-L top-1 cost" }
      ]);
      ct.set(["2.0×", "-0.6"]);
      return { update: function () {} };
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
TX(svg, 40, 54, "ToMe: Token Merging, Your ViT But Faster", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Bolya et al. · Georgia Tech + Meta AI · ICLR 2023 · merge similar tokens, 2x the speed", { "font-size": 16, fill: C.sub });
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
