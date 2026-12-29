/* Multimodal Compact Bilinear Pooling — animated explainer.
 * Akira Fukui, Dong Huk Park, Daylen Yang, Anna Rohrbach, Trevor Darrell, Marcus Rohrbach — EMNLP 2016.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/mcb-emnlp2016.js.
 * Usage: <script src="assets/anim/mcb-emnlp2016.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: the outer product is too big ---- */
  step(
    "Step 1: bilinear fusion multiplies every image feature with every question feature: a 2048 x 2048 outer product. The learned readout W would need about 12.5 billion parameters. Impossible - so MCB compresses it.",
    "Step 1 of 6 — why not just use the outer product?",
    function (g) {
      var vecs = S("g", { opacity: 0 }, g);
      TX(vecs, 60, 130, "image x", { "font-size": 16, "font-weight": 700, fill: C.blue });
      for (var i = 0; i < 12; i++) S("rect", { x: 60 + i * 10, y: 142, width: 8, height: 40, rx: 2, fill: C.blue, opacity: 0.4 + 0.5 * ((i * 7) % 5) / 5 }, vecs);
      TX(vecs, 60, 210, "question q", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (var j = 0; j < 12; j++) S("rect", { x: 60 + j * 10, y: 222, width: 8, height: 40, rx: 2, fill: C.teal, opacity: 0.4 + 0.5 * ((j * 5) % 5) / 5 }, vecs);
      ARR(vecs, 200, 162, 260, 162, C.dim, 2.5);
      ARR(vecs, 200, 242, 260, 242, C.dim, 2.5);
      TX(vecs, 268, 190, "outer product", { "font-size": 15, fill: C.sub });
      TX(vecs, 268, 212, "x_i * q_j  for all i, j", { "font-size": 14, fill: C.dim });

      var grid = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++)
        S("rect", { x: 380 + c * 17, y: 130 + r * 17, width: 15, height: 15, rx: 2, fill: (r + c) % 3 ? C.grey : C.orange, opacity: 0.5 + 0.5 * ((r * c) % 4) / 4 }, grid);
      TX(grid, 570, 150, "2048 x 2048 entries", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(grid, 570, 178, "4 million per image-question pair", { "font-size": 14, fill: C.dim });
      TX(grid, 570, 206, "W would hold:", { "font-size": 15, fill: C.sub });
      TX(grid, 570, 234, "~12.5 billion parameters", { "font-size": 18, fill: C.red, "font-weight": 800 });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 380, 840, 56, C.line);
      TX(note, 480, 414, "Bilinear pooling is the most expressive fusion - but only in theory.", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          vecs.setAttribute("opacity", ph(t, 0, 0.25));
          grid.setAttribute("opacity", ph(t, 0.3, 0.6));
          note.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 2: Count Sketch compresses each vector ---- */
  step(
    "Step 2: Count Sketch. Two random tables - hash h and signs s - are drawn once and FROZEN. Each element v_i is added into bucket h[i] with sign s[i], shrinking 2048 numbers to a d-dimensional sketch.",
    "Step 2 of 6 — Count Sketch: compress with frozen hashes",
    function (g) {
      var inn = S("g", { opacity: 0 }, g);
      CARD(inn, 50, 120, 300, 190, C.line);
      TX(inn, 70, 152, "input v (2048-D)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(inn, 70, 184, "v[3] = +0.7", { "font-size": 15, fill: C.blue });
      TX(inn, 70, 212, "v[9] = -1.2", { "font-size": 15, fill: C.blue });
      TX(inn, 70, 240, "v[17] = +0.4", { "font-size": 15, fill: C.blue });
      TX(inn, 70, 268, "... 2045 more", { "font-size": 14, fill: C.dim });
      ARR(inn, 350, 215, 420, 215, C.dim, 2.5);

      var tbl = S("g", { opacity: 0 }, g);
      CARD(tbl, 420, 120, 240, 190, C.line);
      TX(tbl, 440, 152, "frozen tables", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(tbl, 440, 184, "h = [7, 2, ...]  buckets", { "font-size": 15, fill: C.ink });
      TX(tbl, 440, 212, "s = [-1, +1, ...]  signs", { "font-size": 15, fill: C.ink });
      TX(tbl, 440, 248, "same tables for every", { "font-size": 14, fill: C.dim });
      TX(tbl, 440, 270, "image and question", { "font-size": 14, fill: C.dim });

      var out = S("g", { opacity: 0 }, g);
      CARD(out, 700, 120, 210, 190, C.line);
      TX(out, 720, 152, "sketch y (d-D)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(out, 720, 184, "y[h[3]] += s[3]*v[3]", { "font-size": 14, fill: C.sub });
      TX(out, 720, 212, "y[h[9]] += s[9]*v[9]", { "font-size": 14, fill: C.sub });
      TX(out, 720, 240, "collisions average out", { "font-size": 14, fill: C.dim });
      TX(out, 720, 268, "d = 16,000 for VQA", { "font-size": 14, fill: C.dim });
      ARR(out, 660, 215, 700, 215, C.dim, 2.5);

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 350, 860, 60, C.line);
      TX(note, 480, 378, "Frozen tables are the trick: the same projection must be applied to x and q,", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 480, 400, "otherwise their sketches could never be compared.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          inn.setAttribute("opacity", ph(t, 0, 0.22));
          tbl.setAttribute("opacity", ph(t, 0.26, 0.48));
          out.setAttribute("opacity", ph(t, 0.52, 0.74));
          note.setAttribute("opacity", ph(t, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 3: convolution theorem does the heavy lifting ---- */
  step(
    "Step 3: the key identity - the sketch of the outer product equals the CONVOLUTION of the two sketches. And by the convolution theorem, convolution equals element-wise product in FFT space: two FFTs, one multiply, one inverse FFT.",
    "Step 3 of 6 — convolve the sketches, not the matrix",
    function (g) {
      var id = S("g", { opacity: 0 }, g);
      CARD(id, 140, 115, 680, 66, C.line);
      TX(id, 480, 155, "Psi(x ⊗ q) = Psi(x) * Psi(q)", { "font-size": 21, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      TX(id, 480, 174, "outer product never formed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var pipe = S("g", { opacity: 0 }, g);
      function box(x, label, sub, col) {
        CARD(pipe, x, 230, 185, 84, C.line);
        TX(pipe, x + 92, 262, label, { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle" });
        TX(pipe, x + 92, 290, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      box(60, "FFT(y1)", "frequency space", C.blue);
      box(285, "element-wise x", "one slot at a time", C.teal);
      box(510, "inverse FFT", "back to d-D", C.purple);
      ARR(pipe, 245, 272, 285, 272, C.dim, 2.5);
      ARR(pipe, 470, 272, 510, 272, C.dim, 2.5);

      var cost = S("g", { opacity: 0 }, g);
      CARD(cost, 60, 350, 410, 90, C.line);
      TX(cost, 80, 382, "direct outer product:", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(cost, 80, 408, "2048 x 2048 = 4.2M slots, 12.5B params", { "font-size": 14, fill: C.sub });
      CARD(cost, 510, 350, 390, 90, C.line);
      TX(cost, 530, 382, "MCB:", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(cost, 530, 408, "O(d log d) - one element-wise multiply", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          id.setAttribute("opacity", ph(t, 0, 0.25));
          pipe.setAttribute("opacity", ph(t, 0.3, 0.62));
          cost.setAttribute("opacity", ph(t, 0.7, 0.94));
        }
      };
    }
  );

  /* ---- Scene 4: MCB inside the VQA model ---- */
  step(
    "Step 4: MCB is the fusion engine of the whole VQA model - used twice. Once per spatial grid location to compute attention weights, and once more to fuse the attended image features with the question before classification.",
    "Step 4 of 6 — MCB powers attention and fusion",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      CARD(left, 50, 120, 190, 62, C.line);
      TX(left, 145, 146, "image 448x448", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(left, 145, 168, "ResNet-152 pool5", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      CARD(left, 50, 220, 190, 62, C.line);
      TX(left, 145, 246, "question", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(left, 145, 268, "LSTM 1024 -> 2048-D", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      ARR(left, 240, 151, 300, 200, C.dim, 2.5);
      ARR(left, 240, 251, 300, 236, C.dim, 2.5);

      var mcb1 = S("g", { opacity: 0 }, g);
      CARD(mcb1, 300, 190, 180, 56, C.orange);
      TX(mcb1, 390, 213, "MCB (attention)", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(mcb1, 390, 233, "per grid location", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      ARR(mcb1, 480, 218, 540, 218, C.dim, 2.5);
      CARD(mcb1, 540, 190, 170, 56, C.line);
      TX(mcb1, 625, 213, "conv + softmax", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(mcb1, 625, 233, "spatial weights", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var mcb2 = S("g", { opacity: 0 }, g);
      ARR(mcb1, 625, 246, 625, 300, C.dim, 2.5);
      CARD(mcb2, 540, 300, 170, 56, C.orange);
      TX(mcb2, 625, 323, "MCB (fusion)", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(mcb2, 625, 343, "attended x question", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      ARR(mcb2, 625, 356, 625, 400, C.dim, 2.5);

      var fin = S("g", { opacity: 0 }, g);
      CARD(fin, 500, 400, 250, 56, C.line);
      TX(fin, 625, 423, "FC 4096 + ReLU", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(fin, 625, 443, "softmax over 3000 answers", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 330, 380, 96, C.line);
      TX(note, 70, 362, "Attention adds +2.67 points:", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(note, 70, 390, "62.50% with MCB + attention", { "font-size": 14, fill: C.sub });
      TX(note, 70, 412, "vs 59.83% without (VQA test-dev)", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          left.setAttribute("opacity", ph(t, 0, 0.2));
          mcb1.setAttribute("opacity", ph(t, 0.24, 0.46));
          mcb2.setAttribute("opacity", ph(t, 0.5, 0.7));
          fin.setAttribute("opacity", ph(t, 0.66, 0.84));
          note.setAttribute("opacity", ph(t, 0.84, 0.98));
        }
      };
    }
  );

  /* ---- Scene 5: results ---- */
  step(
    "Step 5: the numbers. On VQA test-dev, MCB beats every non-bilinear pooling (59.83 vs 58.57 element-wise product). The 7-model attention ensemble tops Visual7W; MCB also sets grounding records with fewer parameters.",
    "Step 5 of 6 — 2016 records across three tasks",
    function (g) {
      var rows = [
        { name: "Element-wise Sum", val: 56.50, col: C.grey },
        { name: "Concatenation", val: 57.49, col: C.grey },
        { name: "Element-wise Product", val: 58.57, col: C.blue },
        { name: "MCB (d=16K)", val: 59.83, col: C.teal },
        { name: "MCB + Attention", val: 62.50, col: C.orange }
      ];
      var bars = [];
      var head = S("g", {}, g);
      TX(head, 60, 132, "VQA test-dev accuracy (%)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      rows.forEach(function (r, i) {
        var y = 160 + i * 52;
        TX(g, 60, y + 22, r.name, { "font-size": 15, fill: C.sub });
        var bar = BAR(g, 300, y, 380, 30, r.col);
        var v = TX(g, 300, y + 22, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
        bars.push({ bar: bar, v: v, val: r.val, y: y });
      });
      var right = S("g", { opacity: 0 }, g);
      CARD(right, 720, 150, 190, 240, C.line);
      TX(right, 738, 180, "also state of the art", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(right, 738, 212, "Visual7W ensemble:", { "font-size": 13, fill: C.dim });
      TX(right, 738, 232, "66.7% dev / 66.5% std", { "font-size": 14, fill: C.teal });
      TX(right, 738, 264, "Grounding (IoU>50%):", { "font-size": 13, fill: C.dim });
      TX(right, 738, 284, "48.69% Flickr30k", { "font-size": 14, fill: C.teal });
      TX(right, 738, 304, "28.91% ReferItGame", { "font-size": 14, fill: C.teal });
      TX(right, 738, 336, "with fewer parameters", { "font-size": 13, fill: C.orange });
      TX(right, 738, 356, "than the baselines", { "font-size": 13, fill: C.orange });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 448, 850, 40, C.line);
      TX(note, 485, 473, "Not just parameters: FC+FC (46M) scores 57.10 vs MCB (48M) at 59.83.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ph(t, 0.08 + i * 0.09, 0.3 + i * 0.09);
            bars[i].bar.set(f);
            bars[i].v.textContent = f > 0.6 ? bars[i].val.toFixed(2) : "";
            bars[i].v.setAttribute("x", 300 + 380 * ((bars[i].val - 50) / 15) + 8);
          }
          right.setAttribute("opacity", ph(t, 0.62, 0.78));
          note.setAttribute("opacity", ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 6: takeaway ---- */
  step(
    "Takeaway: bilinear pooling's expressiveness survives compression. Count Sketch + FFT turn an impossible 12.5B-parameter matrix into a 16,000-D feature - and set 2016 records on VQA, Visual7W, and grounding.",
    "Step 6 of 6 — compress first, interact later",
    function (g) {
      var big = S("g", { opacity: 0 }, g);
      CARD(big, 60, 130, 400, 110, C.red);
      TX(big, 260, 168, "outer product", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(big, 260, 196, "2048 x 2048  -  12.5B params", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(big, 260, 222, "impossible", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      ARR(big, 470, 185, 530, 185, C.dim, 3);

      var sml = S("g", { opacity: 0 }, g);
      CARD(sml, 530, 130, 370, 110, C.teal);
      TX(sml, 715, 168, "MCB feature", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(sml, 715, 196, "16,000-D  -  ~48M params total", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(sml, 715, 222, "record results, 2016", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });

      var pts = S("g", { opacity: 0 }, g);
      var lines = [
        "1. Sketch both vectors with frozen hash and sign tables",
        "2. Multiply slot-by-slot in FFT space (convolution theorem)",
        "3. Use the compact feature wherever bilinear fusion is needed"
      ];
      lines.forEach(function (s, i) {
        TX(pts, 120, 300 + i * 34, s, { "font-size": 17, fill: C.sub });
      });
      return {
        update: function (t) {
          big.setAttribute("opacity", ph(t, 0, 0.25));
          sml.setAttribute("opacity", ph(t, 0.3, 0.58));
          pts.setAttribute("opacity", ph(t, 0.66, 0.92));
        }
      };
    }
  );  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MCB: multiply features without the matrix", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sketch both vectors with frozen hashes, then multiply in FFT space: bilinear fusion at 16,000 dims.", { "font-size": 17, fill: C.sub });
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