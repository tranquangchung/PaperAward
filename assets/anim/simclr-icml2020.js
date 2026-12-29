/* assets/anim/simclr-icml2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/simclr-icml2020.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  var uid = 0;
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  /* tiny landscape image; cfg: sky sun mtn mtn2 sx flip zoom */
  function drawImg(g, x, y, w, h, cfg) {
    var id = "sc" + (uid++);
    var cp = S("clipPath", { id: id }, g);
    S("rect", { x: x, y: y, width: w, height: h }, cp);
    var inner = S("g", { "clip-path": "url(#" + id + ")" }, g);
    if (cfg.zoom) inner = S("g", {
      transform: "translate(" + (x + w / 2) + " " + (y + h / 2) + ") scale(" + cfg.zoom + ") translate(" + (-(x + w / 2)) + " " + (-(y + h / 2)) + ")"
    }, inner);
    var sx = cfg.flip ? 1 - cfg.sx : cfg.sx;
    S("rect", { x: x, y: y, width: w, height: h, fill: cfg.sky }, inner);
    S("circle", { cx: x + w * sx, cy: y + h * 0.28, r: w * 0.09, fill: cfg.sun }, inner);
    var m = function (v) { return cfg.flip ? w - v : v; };
    S("polygon", { points: x + "," + (y + h) + " " + (x + m(0.38 * w)) + "," + (y + 0.32 * h) + " " + (x + m(0.78 * w)) + "," + (y + h), fill: cfg.mtn }, inner);
    S("polygon", { points: (x + m(0.55 * w)) + "," + (y + h) + " " + (x + m(0.82 * w)) + "," + (y + 0.55 * h) + " " + (x + w) + "," + (y + h), fill: cfg.mtn2 }, inner);
    S("rect", { x: x, y: y, width: w, height: h, fill: "none", stroke: C.line, rx: 6 }, g);
  }
  var IMG0 = { sky: "#2b4a6f", sun: "#f5a623", mtn: "#2f6d5a", mtn2: "#245548", sx: 0.78 };
  var IMG1 = { sky: "#5b3a6e", sun: "#f4587a", mtn: "#7a3b52", mtn2: "#5f2f43", sx: 0.78, flip: true };
  var IMG2 = { sky: "#3a5a40", sun: "#facc15", mtn: "#1d4e5f", mtn2: "#16404e", sx: 0.78, zoom: 1.35 };

  /* ============ scene 1 — two augmented views of one image ============ */
  step("Step 1: each image goes through a random augmentation pipeline twice — two views of the same content.",
    "the augmentation composition IS the task: views share content, differ in low-level statistics",
    function (g) {
      TX(g, 145, 160, "one image", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      drawImg(g, 70, 180, 150, 110, IMG0);
      S("rect", { x: 280, y: 175, width: 180, height: 110, rx: 10, fill: "#1b2530", stroke: C.teal }, g);
      TX(g, 370, 207, "random aug", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 370, 235, "crop · flip", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 370, 255, "color · blur", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 370, 277, "×2, independent", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 224, 232, 274, 232, C.ink);
      arrow(g, 464, 210, 534, 186, C.ink);
      arrow(g, 464, 258, 534, 316, C.ink);
      drawImg(g, 540, 125, 150, 110, IMG1);
      TX(g, 615, 256, "view 1 — flipped, colors shifted", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      drawImg(g, 540, 275, 150, 110, IMG2);
      TX(g, 615, 402, "view 2 — cropped, color-jittered", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "independent draws per image" },
        { x: 480, c: C.teal, label: "augmentation types" },
        { x: 780, c: C.blue, label: "batch size (paper)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "×2" : "—", e > 0.45 ? "4" : "—", e > 0.7 ? "8192" : "—"]);
        }
      };
    });

  /* ============ scene 2 — encoder + projection head ============ */
  step("Step 2: ResNet-50 maps each view to h; a small 2-layer MLP maps h to a 128-d z where the loss lives.",
    "the head absorbs instance-level detail — the features h before it transfer better",
    function (g) {
      function row(y, img, tag) {
        drawImg(g, 60, y, 110, 50, img);
        TX(g, 115, y + 70, tag, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        arrow(g, 176, y + 25, 224, y + 25, C.ink);
        S("rect", { x: 230, y: y - 15, width: 190, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
        TX(g, 325, y + 20, "ResNet-50", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 325, y + 44, "standard encoder", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        arrow(g, 426, y + 25, 458, y + 25, C.teal);
        TX(g, 478, y + 20, "h", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 478, y + 42, "2048-d", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        arrow(g, 500, y + 25, 538, y + 25, C.ink);
        S("rect", { x: 544, y: y - 15, width: 190, height: 80, rx: 10, fill: "#16202b", stroke: C.orange }, g);
        TX(g, 639, y + 20, "MLP head", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 639, y + 44, "2 layers, 128-d out", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        arrow(g, 740, y + 25, 772, y + 25, C.orange);
        TX(g, 800, y + 20, "z", { "font-size": 18, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 800, y + 42, "128-d · ℓ2-normed", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      row(140, IMG1, "view 1");
      row(255, IMG2, "view 2");
      TX(g, 60, 372, "loss is applied on z only; at transfer time the head is dropped", { "font-size": 15, fill: C.sub });
      TX(g, 60, 396, "features h transfer better than z by over 10% on downstream tasks", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "h dims (encoder out)" },
        { x: 480, c: C.orange, label: "z dims (loss space)" },
        { x: 780, c: C.ink, label: "h beats z at transfer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "2048" : "—", e > 0.5 ? "128" : "—", e > 0.75 ? "+10%" : "—"]);
        }
      };
    });

  /* ============ scene 3 — cosine similarity matrix (toy N=2) ============ */
  step("Step 3: toy batch of 2 images → 4 views. Every z is normalized; each cell is a cosine similarity (toy values).",
    "partner views are the only positives; everything else in the batch is a negative",
    function (g) {
      var zs = ["z1", "z2", "z3", "z4"];
      var S4 = [
        [null, 0.9, 0.2, 0.1],
        [0.9, null, 0.3, 0.2],
        [0.2, 0.3, null, 0.8],
        [0.1, 0.2, 0.8, null]
      ];
      var pos = [[0, 1], [1, 0], [2, 3], [3, 2]];
      var x0 = 130, y0 = 150, cs = 62, i, k;
      for (i = 0; i < 4; i++) {
        TX(g, x0 - 14, y0 + i * cs + 38, zs[i], { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-family": "monospace" });
        TX(g, x0 + i * cs + cs / 2, y0 - 12, zs[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      }
      var cells = [];
      for (i = 0; i < 4; i++) for (k = 0; k < 4; k++) {
        var isPos = false;
        for (var q = 0; q < 4; q++) if (pos[q][0] === i && pos[q][1] === k) isPos = true;
        var diag = i === k;
        S("rect", { x: x0 + k * cs, y: y0 + i * cs, width: cs - 4, height: cs - 4, rx: 6,
          fill: diag ? "#10151b" : (isPos ? "#173a30" : "#16202b"),
          stroke: isPos ? C.teal : C.line }, g);
        if (diag) TX(g, x0 + k * cs + cs / 2 - 2, y0 + i * cs + 38, "×", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
        else cells.push(TX(g, x0 + k * cs + cs / 2 - 2, y0 + i * cs + 37, String(S4[i][k]),
          { "font-size": 15, fill: isPos ? C.teal : C.sub, "text-anchor": "middle", "font-weight": isPos ? 700 : 400 }));
      }
      S("rect", { x: 450, y: 150, width: 450, height: 210, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 675, 186, "every z is ℓ2-normalized", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 675, 218, "sim = cosine, divided by τ (0.5 here)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      TX(g, 675, 250, "teal cells = the positive partner", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 675, 282, "batch 8192 → 16,382 negatives per view", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 675, 320, "no memory bank — negatives are free from the batch", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "views in toy batch (2N)" },
        { x: 480, c: C.teal, label: "negatives per view (toy)" },
        { x: 780, c: C.blue, label: "negatives at batch 8192" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", e * 14 > i ? 1 : 0);
          ctr.set([e > 0.2 ? "4" : "—", e > 0.5 ? "2" : "—", e > 0.75 ? "16382" : "—"]);
        }
      };
    });

  /* ============ scene 4 — NT-Xent toy arithmetic ============ */
  step("Step 4: NT-Xent for view z1 (toy values): softmax over e^(sim/τ). The partner must win the competition.",
    "small τ sharpens the competition — gradients focus on hard negatives, not easy ones",
    function (g) {
      S("rect", { x: 60, y: 130, width: 260, height: 170, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 190, 164, "NT-Xent for z1 (toy)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var l1 = TX(g, 190, 208, "ℓ = −log(0.69)", { "font-size": 18, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      var l2 = TX(g, 190, 258, "≈ 0.37", { "font-size": 34, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 190, 286, "(toy numbers)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        ["partner z2 · sim 0.9", 6.05, 0.69, C.teal],
        ["neg z3 · sim 0.2", 1.49, 0.17, "#3d4956"],
        ["neg z4 · sim 0.1", 1.22, 0.14, "#3d4956"]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 360, 152 + i * 60, rows[i][0], { "font-size": 14, fill: rows[i][3] === C.teal ? C.teal : C.sub, "font-family": "monospace" });
        bars.push(S("rect", { x: 360, y: 160 + i * 60, width: 0, height: 26, rx: 5, fill: rows[i][3] }, g));
        vals.push(TX(g, 370, 178 + i * 60, "", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      }
      S("rect", { x: 60, y: 330, width: 400, height: 52, rx: 10, fill: "#173a30", stroke: C.teal }, g);
      TX(g, 260, 352, "τ = 0.5 → loss 0.37", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 260, 372, "positive keeps 69% of the mass", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 490, y: 330, width: 410, height: 52, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 695, 352, "τ = 1 → loss 0.67 (same sims)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 695, 372, "gradients spread over easy negatives", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "positive share (toy)" },
        { x: 480, c: C.orange, label: "loss at τ = 0.5 (toy)" },
        { x: 780, c: C.blue, label: "τ (a tested value)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp((e - 0.1 - i * 0.15) * 3, 0, 1);
            bars[i].setAttribute("width", rows[i][1] * 68 * f);
            vals[i].setAttribute("x", 372 + rows[i][1] * 68 * f);
            vals[i].textContent = f > 0.9 ? Math.round(rows[i][1] * 100) / 100 + " · " + Math.round(rows[i][2] * 100) + "%" : "";
          }
          l1.setAttribute("opacity", e > 0.5 ? 1 : 0);
          l2.setAttribute("opacity", e > 0.7 ? 1 : 0);
          ctr.set([e > 0.3 ? "0.69" : "—", e > 0.7 ? "0.37" : "—", "0.5"]);
        }
      };
    });

  /* ============ scene 5 — train with LARS, keep h ============ */
  step("Step 5: train with LARS (lr 4.8, weight decay 1e-6, warmup + cosine) at huge batches; at transfer, drop the head.",
    "only h goes to a linear classifier — linear evaluation on ImageNet",
    function (g) {
      S("rect", { x: 60, y: 140, width: 200, height: 56, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 160, 164, "batch", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 160, 186, "4096 – 8192", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      arrow(g, 266, 168, 314, 168, C.ink);
      S("rect", { x: 320, y: 128, width: 220, height: 80, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 430, 162, "NT-Xent loss", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 430, 190, "2N views, in-batch negatives", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M430 212 L430 240 L160 240 L160 200", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 6" }, g);
      arrow(g, 160, 212, 160, 202, C.blue);
      TX(g, 300, 264, "LARS: lr 4.8 · wd 1e-6 · warmup + cosine decay", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      arrow(g, 546, 168, 594, 168, C.ink);
      TX(g, 570, 152, "done", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 600, y: 140, width: 90, height: 56, rx: 10, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 645, 175, "h", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      arrow(g, 696, 168, 744, 168, C.ink);
      S("rect", { x: 750, y: 128, width: 150, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 825, 162, "linear eval", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 825, 188, "ImageNet", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 320, "the MLP head is dropped — it absorbed instance-level detail", { "font-size": 15, fill: C.sub });
      TX(g, 60, 348, "larger batches and longer schedules help contrastive learning most", { "font-size": 15, fill: C.sub });
      TX(g, 60, 376, "bigger encoder: ResNet-50 → 4× width keeps compounding gains", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "LARS learning rate" },
        { x: 480, c: C.teal, label: "max batch size" },
        { x: 780, c: C.ink, label: "what transfers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "4.8" : "—", e > 0.5 ? "8192" : "—", e > 0.75 ? "h" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline results (Table 6, linear eval) ============ */
  step("Step 6 (Table 6): linear evaluation on ImageNet — SimCLR reaches the supervised ResNet-50 accuracy of 76.5%.",
    "same encoder family as the supervised baseline; only the pretraining recipe differs",
    function (g) {
      var rows = [
        ["MoCo · R50", 60.6, "#3d4956"],
        ["CPC v2 · R50", 63.8, "#3d4956"],
        ["CMC · R50 2× (188M)", 68.4, "#3d4956"],
        ["SimCLR · R50", 69.3, C.blue],
        ["SimCLR · R50 2× (94M)", 74.2, C.blue],
        ["SimCLR · R50 4× (375M)", 76.5, C.teal]
      ];
      var X0 = 330, W = 520, v0 = 55, v1 = 80;
      function X(v) { return X0 + (v - v0) / (v1 - v0) * W; }
      var i, k;
      for (k = 0; k <= 5; k++) {
        S("path", { d: "M" + X(55 + k * 5) + " 352 l0 6", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X(55 + k * 5), 374, String(55 + k * 5), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      S("path", { d: "M" + X(76.5) + " 108 L" + X(76.5) + " 352", stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "4 5", opacity: 0.7 }, g);
      TX(g, X(76.5) - 8, 112, "supervised R50 = 76.5", { "font-size": 14, fill: C.ink, "text-anchor": "end" });
      var bars = [], vals = [];
      for (i = 0; i < 6; i++) {
        TX(g, 60, 128 + i * 44 + 12, rows[i][0], { "font-size": 14, fill: rows[i][2] === C.teal ? C.teal : C.sub });
        bars.push(S("rect", { x: X0, y: 128 + i * 44, width: 0, height: 16, rx: 4, fill: rows[i][2] }, g));
        vals.push(TX(g, 0, 128 + i * 44 + 13, "", { "font-size": 14, fill: rows[i][2] === C.teal ? C.teal : C.sub, "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "top-1, SimCLR R50 4×" },
        { x: 480, c: C.blue, label: "top-5" },
        { x: 780, c: C.ink, label: "params (4× encoder)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 6; i++) {
            var f = clamp((e - i * 0.1) * 2.2, 0, 1);
            var w = (X(rows[i][1]) - X0) * f;
            bars[i].setAttribute("width", w);
            if (i === 5) {
              vals[i].setAttribute("x", X0 + w - 10);
              vals[i].setAttribute("text-anchor", "end");
              vals[i].setAttribute("fill", "#0e1217");
            } else {
              vals[i].setAttribute("x", X0 + w + 8);
            }
            vals[i].textContent = f > 0.9 ? rows[i][1] + "%" : "";
          }
          ctr.set([e > 0.3 ? "76.5%" : "—", e > 0.55 ? "93.2%" : "—", e > 0.8 ? "375M" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "SIMCLR: TWO VIEWS, ONE IMAGE", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two augmented views of the same image are positives; the rest of the batch are negatives", { "font-size": 17, fill: C.sub });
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