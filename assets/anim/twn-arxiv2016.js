/* Ternary Weight Networks (arXiv 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/twn-arxiv2016.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the deployment wall ============ */
  step("1. The wall: 32 bits per weight won't fit the device.",
    "VGG-19 in float32 needs ~500 MB — binary saves 32× but loses magnitude; ternary keeps it, at 16×",
    function (g) {
      TX(g, 40, 132, "Same 3×3 filter, three precisions:", { "font-size": 16, fill: C.sub });
      var rows = [
        { name: "float32", bits: "32 bits", val: 1.0, col: C.blue, note: "every weight a full float — 500 MB VGG-19", t: "2^32 values" },
        { name: "binary", bits: "1 bit", val: 0.5, col: C.orange, note: "sign only — 512 templates, magnitude gone", t: "2^9 = 512 templates" },
        { name: "ternary", bits: "2 bits", val: 0.78, col: C.teal, note: "+1 / 0 / −1 — 19,683 templates, 16× smaller", t: "3^9 = 19,683 templates" }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 78;
        TX(g, 40, y + 26, rows[i].name, { "font-size": 17, "font-weight": 700, fill: rows[i].col });
        TX(g, 40, y + 48, rows[i].bits, { "font-size": 13, fill: C.dim });
        var bg = S("rect", { x: 180, y: y + 8, width: 600, height: 30, rx: 6, fill: "#151c25" }, g);
        var bar = S("rect", { x: 180, y: y + 8, width: 0, height: 30, rx: 6, fill: rows[i].col, opacity: 0.85 }, g);
        bars.push({ bar: bar, frac: rows[i].val });
        TX(g, 800, y + 30, rows[i].t, { "font-size": 14, fill: C.sub });
        TX(g, 180, y + 62, rows[i].note, { "font-size": 13, fill: C.dim });
      }
      var note = TX(g, 40, 412, "One extra level over binary = 38× more filter templates for the same 2–3 bits.",
        { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "bits in float32" },
        { x: 500, c: C.teal, label: "× smaller with TWN" },
        { x: 800, c: C.orange, label: "binary → ternary compression" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].bar.setAttribute("width", 600 * bars[i].frac * ease(clamp((t - 0.1 * i) / 0.4, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set(["32", "16×", "2 bits"]);
        }
      };
    });

  /* ============ scene 2 — thresholding a float filter ============ */
  step("2. Thresholding: big weights become ±1, small weights become 0.",
    "Cut at Δ* ≈ 0.75·E(|W|) — weights inside ±Δ are switched off; the zero is the feature",
    function (g) {
      var W = [0.9, 0.1, -0.7, 0.02, 1.2];
      var T = [1, 0, -1, 0, 1];
      var meanAbs = 0.584, DELTA = 0.438;
      var x0 = 130, x1 = 850, vmin = -1.6, vmax = 1.6;
      function X(v) { return x0 + (v - vmin) / (vmax - vmin) * (x1 - x0); }
      var axisY = 250;
      S("line", { x1: x0, y1: axisY, x2: x1, y2: axisY, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, x0 - 14, axisY + 5, "−1.6", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, x1 + 14, axisY + 5, "+1.6", { "font-size": 13, fill: C.dim });
      /* threshold lines */
      var ths = S("g", { opacity: 0 }, g);
      [-DELTA, DELTA].forEach(function (dv) {
        S("line", { x1: X(dv), y1: 150, x2: X(dv), y2: 300, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, ths);
      });
      TX(ths, X(DELTA) + 8, 146, "+Δ = 0.438", { "font-size": 14, fill: C.orange });
      TX(ths, X(-DELTA) - 8, 146, "−Δ", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      TX(g, 40, 122, "Float weights of one 5-tap filter:  W = [0.9, 0.1, −0.7, 0.02, 1.2]", { "font-size": 15, fill: C.sub });
      /* float dots */
      var dots = [], slots = [], i;
      for (i = 0; i < 5; i++) {
        dots.push(S("circle", { cx: X(W[i]), cy: axisY, r: 9, fill: C.blue }, g));
        /* nudge the two near-zero labels apart so they never collide */
        var dx = i === 1 ? 18 : i === 3 ? -18 : 0;
        TX(g, X(W[i]) + dx, axisY - 18, String(W[i]), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, X(W[i]) + dx, axisY + 28, "w" + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      /* ternary slots row */
      var rowY = 360;
      TX(g, 40, rowY - 18, "After thresholding  →  W̃ =", { "font-size": 15, fill: C.sub });
      var tcols = ["+1", "0", "−1", "0", "+1"];
      for (i = 0; i < 5; i++) {
        var col = T[i] === 1 ? C.teal : T[i] === -1 ? C.red : C.dim;
        slots.push(TX(g, X(W[i]), rowY, tcols[i], {
          "font-size": 24, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0
        }));
        if (T[i] === 0) {
          S("rect", { x: X(W[i]) - 16, y: rowY - 24, width: 32, height: 32, rx: 6, fill: "none", stroke: C.dim, "stroke-dasharray": "3 3", opacity: 0.9 }, g);
        }
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "weights → +1" },
        { x: 500, c: C.dim, label: "weights → 0 (off)" },
        { x: 780, c: C.red, label: "weights → −1" }
      ]);
      return {
        update: function (t) {
          ths.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          for (var i = 0; i < 5; i++) slots[i].setAttribute("opacity", ease(clamp((t - 0.45 - 0.06 * i) / 0.15, 0, 1)));
          ctr.set(["2", "2", "1"]);
        }
      };
    });
  /* ============ scene 3 — fitting the scale alpha ============ */
  step("3. Fitting the scale: one α per filter restores the lost magnitude.",
    "α = (W·W̃)/(W̃·W̃) — closed form, one dot product per filter (Algorithm 1)",
    function (g) {
      var W = [0.9, 0.1, -0.7, 0.02, 1.2];
      var T = [1, 0, -1, 0, 1];
      var A = 2.8 / 3; /* 0.933 */
      var i;
      TX(g, 40, 128, "Original |W| (blue) vs reconstruction |αW̃| (teal):", { "font-size": 16, fill: C.sub });
      var bx = 70, bw = 46, gap = 130, topY = 150, maxH = 190;
      function H(v) { return maxH * v / 1.3; }
      for (i = 0; i < 5; i++) {
        var x = bx + i * gap;
        /* original bar */
        S("rect", { x: x, y: topY + maxH - H(Math.abs(W[i])), width: bw, height: H(Math.abs(W[i])), rx: 4, fill: C.blue, opacity: 0.85 }, g);
        TX(g, x + bw / 2, topY + maxH - H(Math.abs(W[i])) - 8, String(W[i]), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        /* reconstruction bar */
        var r = Math.abs(A * T[i]);
        S("rect", { x: x + bw + 6, y: topY + maxH - H(r), width: bw, height: H(r), rx: 4, fill: C.teal, opacity: 0.85 }, g);
        TX(g, x + bw + 6 + bw / 2, topY + maxH - H(r) - 8, r.toFixed(2), { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        TX(g, x + bw, topY + maxH + 24, "w" + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: bx - 10, y1: topY + maxH, x2: bx + 4 * gap + 2 * bw + 16, y2: topY + maxH, stroke: C.line, "stroke-width": 2 }, g);
      /* formula card */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 376, width: 720, height: 26, rx: 6, fill: "#151c25" }, card);
      TX(card, 480, 394, "α = (W·W̃)/(W̃·W̃) = (0.9 + 0.7 + 1.2) / (1 + 1 + 1) = 2.8 / 3 ≈ 0.933", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "fitted α (one per filter)" },
        { x: 500, c: C.blue, label: "bits per weight" },
        { x: 790, c: C.orange, label: "multiplications to refit" }
      ]);
      ctr.set([A.toFixed(3), "2", "1 dot product"]);
      return {
        update: function (t) {
          card.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — multiply-free forward pass ============ */
  step("4. Multiply-free forward pass: fold α into the input, then add and subtract.",
    "Z = (αX) ⊕ W̃ — zero taps cost nothing; multiply-accumulate count stays at binary level",
    function (g) {
      TX(g, 40, 128, "One output of a 5-tap ternary layer:", { "font-size": 16, fill: C.sub });
      /* naive formula, struck through */
      var naive = TX(g, 60, 178, "z = w1·x1 + w2·x2 + w3·x3 + w4·x4 + w5·x5   (5 multiplies)", { "font-size": 17, fill: C.dim });
      var strike = S("line", { x1: 56, y1: 172, x2: 56, y2: 172, stroke: C.red, "stroke-width": 2 }, g);
      /* ternary row */
      var T = [1, 0, -1, 0, 1];
      var i;
      for (i = 0; i < 5; i++) {
        var x = 70 + i * 160;
        var col = T[i] === 1 ? C.teal : T[i] === -1 ? C.red : C.dim;
        S("rect", { x: x, y: 210, width: 120, height: 56, rx: 8, fill: "#151c25", stroke: col }, g);
        TX(g, x + 60, 236, "x" + (i + 1), { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 60, 258, T[i] === 0 ? "×0 — skip" : (T[i] === 1 ? "×α" : "−α"), { "font-size": 13, fill: col, "text-anchor": "middle" });
      }
      /* folded formula */
      var fold = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 300, width: 720, height: 40, rx: 8, fill: "#151c25", stroke: C.teal }, fold);
      TX(fold, 480, 326, "z = α·(x1 − x3 + x5)   —  2 adds, 1 subtract, 0 multiplies", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 366, "α was folded into the input activations; weights are only signs now.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "multiplies per output" },
        { x: 500, c: C.blue, label: "taps skipped (zeros)" },
        { x: 790, c: C.orange, label: "MAC ops vs binary net" }
      ]);
      return {
        update: function (t) {
          var s = ease(clamp((t - 0.2) / 0.2, 0, 1));
          strike.setAttribute("x2", 56 + 560 * s);
          fold.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          ctr.set(["0", "2", "unchanged"]);
        }
      };
    });

  /* ============ scene 5 — classification results ============ */
  step("5. Classification: within 0.3 points of full precision on CIFAR-10.",
    "CIFAR-10 top-1 accuracy (Table 2) — same VGG-7 backbone, only weight precision varies",
    function (g) {
      var rows = [
        { name: "Full precision", v: 92.88, c: C.blue },
        { name: "TWN (ternary)", v: 92.56, c: C.teal },
        { name: "BinaryConnect", v: 91.73, c: C.dim },
        { name: "BPWN (binary)", v: 90.18, c: C.orange },
        { name: "BinaryNet (BNN)", v: 89.85, c: C.dim },
        { name: "BWN", v: 83.0, c: C.dim }
      ];
      var i;
      var vx0 = 260, vx1 = 830, vmin = 78, vmax = 94;
      function X(v) { return vx0 + (v - vmin) / (vmax - vmin) * (vx1 - vx0); }
      for (i = 0; i < rows.length; i++) {
        var y = 138 + i * 44;
        TX(g, 244, y + 16, rows[i].name, { "font-size": 15, fill: rows[i].c === C.dim ? C.sub : rows[i].c, "text-anchor": "end" });
        S("rect", { x: vx0, y: y, width: vx1 - vx0, height: 22, rx: 4, fill: "#151c25" }, g);
        S("rect", { x: vx0, y: y, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.9 }, g)
          .setAttribute("data-w", X(rows[i].v) - vx0);
        var vl = TX(g, 0, y + 16, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        vl.setAttribute("data-x", X(rows[i].v) + 10);
        vl.setAttribute("data-v", rows[i].v);
      }
      var note = TX(g, 40, 402, "ImageNet tells the same story: TWN 61.80 vs binary 57.50 vs float 65.4 (top-1).", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "TWN gap to float (pts)" },
        { x: 500, c: C.orange, label: "TWN lead over BPWN (pts)" },
        { x: 790, c: C.blue, label: "bits per weight" }
      ]);
      var bars = g.querySelectorAll("rect[data-w]");
      var labs = g.querySelectorAll("text[data-x]");
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", bars[i].getAttribute("data-w") * ease(clamp((t - 0.08 * i) / 0.3, 0, 1)));
          }
          for (var j = 0; j < labs.length; j++) {
            var pr = ease(clamp((t - 0.08 * j - 0.15) / 0.3, 0, 1));
            labs[j].setAttribute("x", labs[j].getAttribute("data-x"));
            labs[j].textContent = (labs[j].getAttribute("data-v") * pr).toFixed(2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set(["0.32", "+2.38", "2"]);
        }
      };
    });

  /* ============ scene 6 — detection headline ============ */
  step("6. Headline: object detection on VOC — one extra level, 13.9 mAP points.",
    "PASCAL VOC mAP_50 (Table 3): BPWN 62.9 → TWN 76.8, closing most of the gap to full precision (86.7)",
    function (g) {
      var rows = [
        { name: "Full precision", v: 86.7, c: C.blue },
        { name: "TWN — ternary", v: 76.8, c: C.teal },
        { name: "BPWN — binary", v: 62.9, c: C.orange }
      ];
      var i;
      var vy = 330, scale = 1.75; /* 1 pt = 1.75 px, tallest bar ≈ 152 px */
      for (i = 0; i < rows.length; i++) {
        var x = 240 + i * 220;
        var h = rows[i].v * scale;
        S("rect", { x: x, y: vy, width: 120, height: 0, rx: 4, fill: rows[i].c, opacity: 0.9, "data-h": h }, g);
        TX(g, x + 60, vy + 26, rows[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var vl = TX(g, x + 60, vy - 10, "", { "font-size": 20, "font-weight": 800, fill: rows[i].c, "text-anchor": "middle" });
        vl.setAttribute("data-v", rows[i].v);
      }
      S("line", { x1: 200, y1: vy, x2: 860, y2: vy, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 40, 140, "PASCAL VOC, mAP_50 (%):", { "font-size": 16, fill: C.sub });
      var delta = S("g", { opacity: 0 }, g);
      S("rect", { x: 460, y: 130, width: 340, height: 34, rx: 8, fill: "#151c25", stroke: C.teal }, delta);
      TX(delta, 630, 153, "ternary − binary = +13.9 points", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var note = TX(g, 40, 398, "Why: 3^9 = 19,683 ternary filter templates vs 2^9 = 512 binary — zeros prune the noise, signs keep the signal.",
        { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "TWN mAP_50 (VOC)" },
        { x: 500, c: C.blue, label: "compression vs float32" },
        { x: 790, c: C.orange, label: "templates per 3×3 filter" }
      ]);
      var bars = g.querySelectorAll("rect[data-h]");
      var labs = g.querySelectorAll("text[data-v]");
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var hh = bars[i].getAttribute("data-h") * ease(clamp((t - 0.1 * i) / 0.3, 0, 1));
            bars[i].setAttribute("y", vy - hh);
            bars[i].setAttribute("height", hh);
          }
          for (var j = 0; j < labs.length; j++) {
            var pr = ease(clamp((t - 0.1 * j - 0.15) / 0.3, 0, 1));
            labs[j].textContent = (labs[j].getAttribute("data-v") * pr).toFixed(1);
            labs[j].setAttribute("y", vy - bars[j].getAttribute("data-h") * pr - 10);
          }
          delta.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctr.set(["76.8", "16×", "19,683"]);
        }
      };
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
    TX(svg, 40, 54, "How TWN compresses weights to +1 / 0 / −1", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ternary Weight Networks: threshold, rescale with one α — 16× smaller, multiply-free, near full-precision accuracy.",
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
