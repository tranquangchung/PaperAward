/* JEPA — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-jepa.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* ============ scene 1 — mask half the image ============ */
  step("First, hide half the picture.",
    "toy: an 8×4 patch grid — left half is the visible context, right half is masked",
    function (g) {
      var rnd = mulberry32(7), cols = 8, rows = 4, cw = 42, x0 = 90, y0 = 150, i, j;
      var greens = ["#173a2e", "#1c4636", "#215240", "#266049"];
      for (i = 0; i < cols; i++) {
        for (j = 0; j < rows; j++) {
          var x = x0 + i * cw, y = y0 + j * cw, vis = i < 4;
          if (vis) S("rect", { x: x, y: y, width: cw - 3, height: cw - 3, rx: 4, fill: greens[Math.floor(rnd() * 4)], stroke: "#0e1217", "stroke-width": 1 }, g);
          else S("rect", { x: x, y: y, width: cw - 3, height: cw - 3, rx: 4, fill: "#131920", stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
          if (!vis) TX(g, x + 20, y + 28, "?", { "font-size": 17, fill: C.dim, "text-anchor": "middle" });
        }
      }
      TX(g, x0 + 82, y0 + rows * cw + 30, "context  (visible)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, x0 + 253, y0 + rows * cw + 30, "target  (masked)", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 520, 180, "JEPA never repaints the hidden half.", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 520, 210, "It hides it and predicts a *vector* that", { "font-size": 16, fill: C.sub });
      TX(g, 520, 234, "summarizes what belongs there — here,", { "font-size": 16, fill: C.sub });
      TX(g, 520, 258, "the idea “grayscale lawn” becomes", { "font-size": 16, fill: C.sub });
      TX(g, 520, 282, "a point in embedding space.", { "font-size": 16, fill: C.sub });
      TX(g, 520, 322, "No pixels are ever regenerated,", { "font-size": 16, fill: C.dim });
      TX(g, 520, 346, "so the model can’t burn capacity on", { "font-size": 16, fill: C.dim });
      TX(g, 520, 370, "leaf-level noise it cannot know.", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "visible cells" },
        { x: 480, c: C.orange, label: "masked cells" },
        { x: 780, c: C.blue, label: "pixels regenerated" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([fmt(Math.round(16 * clamp(e * 2, 0, 1))), fmt(Math.round(16 * clamp(e * 2 - 0.8, 0, 1))), "0"]);
        }
      };
    });

  /* ============ scene 2 — the architecture ============ */
  step("Two encoders and a small predictor — the loss lives between two vectors.",
    "y = E_θ⁺(full image), detached · ŷ = P_φ(E_θ(visible patch)) — gradients reach θ and φ only",
    function (g) {
      function box(x, y, w, h, title, sub, colr) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#1a222c", stroke: colr || C.line, "stroke-width": 1.6 }, g);
        TX(g, x + w / 2, y + 24, title, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (sub) TX(g, x + w / 2, y + 45, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2, dash) {
        S("path", {
          d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: C.grey, "stroke-width": 2,
          fill: "none", "marker-end": "url(#jepaArrow)" + (dash ? "" : ""), "stroke-dasharray": dash ? "5 5" : ""
        }, g);
      }
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "jepaArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.grey }, mk);
      /* top path — target */
      box(44, 140, 170, 60, "full image", "lawn, whole", C.grey);
      box(254, 140, 220, 60, "target encoder  θ⁺", "EMA copy · gradients stopped", C.orange);
      box(700, 140, 200, 60, "y = [0.8, −0.3]", "the hidden half’s embedding", C.blue);
      arrow(214, 170, 250, 170); arrow(474, 170, 696, 170);
      /* bottom path — context */
      box(44, 320, 170, 60, "visible patch", "left half only", C.grey);
      box(254, 320, 190, 60, "context encoder  θ", "trained", C.teal);
      box(484, 320, 150, 60, "predictor  φ", "maps z_ctx → target space", C.purple);
      box(674, 320, 226, 60, "ŷ = [0.6, −0.1]", "prediction, same space as y", C.teal);
      arrow(214, 350, 250, 350); arrow(444, 350, 480, 350); arrow(634, 350, 670, 350);
      /* comparison node */
      S("path", { d: "M800 200 L840 240 L800 280 L760 240 Z", fill: "#1a222c", stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 800, 245, "L₁", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 800, y1: 200, x2: 800, y2: 168, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, g);
      S("line", { x1: 787, y1: 320, x2: 797, y2: 278, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, g);
      TX(g, 560, 240, "θ⁺ ← 0.999·θ⁺ + 0.001·θ", { "font-size": 15, fill: C.dim });
      TX(g, 560, 264, "after every optimizer step", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "modules trained (θ, φ)" },
        { x: 480, c: C.orange, label: "gradients into θ⁺" },
        { x: 780, c: C.red, label: "loss compares" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([fmt(2), "0", e > 0.6 ? "2 vectors" : "…"]);
        }
      };
    });

  /* ============ scene 3 — L1 loss in latent space ============ */
  step("Score the guess: add up the gaps, one coordinate at a time.",
    "L = ‖ŷ − sg[y]‖₁ = |0.8 − 0.6| + |−0.3 − (−0.1)| = 0.2 + 0.2 = 0.4",
    function (g) {
      var zx = 480, sc = 240, rows = [
        { y: 190, lab: "dim 1", a: 0.8, b: 0.6, col: C.blue },
        { y: 290, lab: "dim 2", a: -0.3, b: -0.1, col: C.purple }
      ], i;
      S("line", { x1: zx, y1: 150, x2: zx, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, zx, 400, "0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, zx + sc, 400, "+1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, zx - sc, 400, "−1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var bars = [], labs = [], dls = [];
      for (i = 0; i < 2; i++) {
        var r = rows[i], bw = Math.abs(r.a) * sc, dw = Math.abs(r.b) * sc;
        TX(g, 240, r.y + 34, r.lab, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: r.a >= 0 ? zx : zx - bw, y: r.y, width: bw, height: 22, rx: 4, fill: r.col, opacity: 0 }, g));
        bars.push(S("rect", { x: r.b >= 0 ? zx : zx - dw, y: r.y + 28, width: dw, height: 22, rx: 4, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, zx + (r.a >= 0 ? bw : -bw) + (r.a >= 0 ? 10 : -10), r.y + 16, "y  " + r.a.toFixed(1), { "font-size": 15, fill: r.col, opacity: 0, "text-anchor": r.a >= 0 ? "start" : "end" }));
        labs.push(TX(g, zx + (r.b >= 0 ? dw : -dw) + (r.b >= 0 ? 10 : -10), r.y + 44, "ŷ  " + r.b.toFixed(1), { "font-size": 15, fill: C.teal, opacity: 0, "text-anchor": r.b >= 0 ? "start" : "end" }));
        var ex = zx + (r.a >= 0 ? bw : -bw);
        dls.push(TX(g, ex + (r.a >= 0 ? 60 : -60), r.y + 32, "Δ = " + Math.abs(r.a - r.b).toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0, "text-anchor": r.a >= 0 ? "start" : "end" }));
      }
      TX(g, 240, 150, "", {});
      legend(g, [{ c: C.blue, label: "target y (actual)" }, { c: C.teal, label: "prediction ŷ" }], 130);
      var sumTx = TX(g, 760, 350, "L = 0.4", { "font-size": 26, "font-weight": 800, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "gap, dim 1" },
        { x: 480, c: C.purple, label: "gap, dim 2" },
        { x: 780, c: C.red, label: "total L1 loss" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var on = clamp(e * 3 - i2 * 0.4, 0, 1);
            bars[i2].setAttribute("opacity", on);
          }
          for (i2 = 0; i2 < labs.length; i2++) labs[i2].setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          for (i2 = 0; i2 < dls.length; i2++) dls[i2].setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          var so = clamp(e * 3 - 2.2, 0, 1);
          sumTx.setAttribute("opacity", so);
          ctr.set([e > 0.4 ? "0.2" : "…", e > 0.7 ? "0.2" : "…", so > 0.8 ? "0.40" : "…"]);
        }
      };
    });

  /* ============ scene 4 — why not pixels ============ */
  step("Why not pixels? Pixels are ambiguous; embeddings are not.",
    "toy: the masked half could be any of these futures — in embedding space there is one target and one distance",
    function (g) {
      TX(g, 60, 128, "Predict pixels?", { "font-size": 21, "font-weight": 800, fill: C.orange });
      var px = [70, 195, 320], i, k, cols = ["#1c4636", "#215240", "#266049"];
      var groups = [];
      for (i = 0; i < 3; i++) {
        var grp = [];
        grp.push(S("rect", { x: px[i], y: 165, width: 105, height: 105, rx: 6, fill: "#16382c", stroke: C.line, "stroke-width": 1.5 }, g));
        var rnd = mulberry32(31 + i * 17);
        for (k = 0; k < 42; k++) {
          grp.push(S("circle", { cx: px[i] + 8 + rnd() * 89, cy: 173 + rnd() * 89, r: 2 + rnd() * 3.5, fill: cols[Math.floor(rnd() * 3)] }, g));
        }
        grp.push(TX(g, px[i] + 52, 296, "future " + "ABC".charAt(i), { "font-size": 15, "text-anchor": "middle" }));
        groups.push(grp);
      }
      var lt1 = TX(g, 60, 338, "Each future looks fine alone, but only one really happens —", {});
      var lt2 = TX(g, 60, 362, "a pixel-level guess averages them into blur.", {});
      S("line", { x1: 480, y1: 112, x2: 480, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 530, 128, "Predict the embedding?", { "font-size": 21, "font-weight": 800, fill: C.teal });
      var ox = 730, oy = 300, sc = 115;
      S("line", { x1: ox - 170, y1: oy, x2: ox + 180, y2: oy, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy + 130, x2: ox, y2: oy - 150, stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, ox - 10, oy + 22, "0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var dotY = S("circle", { cx: ox + 0.8 * sc, cy: oy + 0.3 * sc, r: 8, fill: C.blue }, g);
      var dotP = S("circle", { cx: ox + 0.6 * sc, cy: oy + 0.1 * sc, r: 8, fill: C.teal }, g);
      var conn = S("line", { x1: ox + 0.6 * sc, y1: oy + 0.1 * sc, x2: ox + 0.8 * sc, y2: oy + 0.3 * sc, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var lab1 = TX(g, ox + 0.8 * sc + 16, oy + 0.3 * sc + 5, "y", { fill: C.blue, "font-size": 17, "font-weight": 700 });
      var lab2 = TX(g, ox + 0.6 * sc - 16, oy + 0.1 * sc + 5, "ŷ", { fill: C.teal, "font-size": 17, "font-weight": 700, "text-anchor": "end" });
      var labG = TX(g, ox + 0.8 * sc + 16, oy - 8, "L₁ gap = 0.4", { fill: C.red, "font-size": 15 });
      TX(g, 530, 440, "one target · one distance · nothing to average", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = clamp(t, 0, 1), i, j;
          for (i = 0; i < groups.length; i++) {
            var o = clamp(e * 4 - i, 0, 1);
            for (j = 0; j < groups[i].length; j++) groups[i][j].setAttribute("opacity", o);
          }
          var lo = clamp(e * 3 - 1.6, 0, 1);
          lt1.setAttribute("opacity", lo);
          lt2.setAttribute("opacity", lo);
          dotY.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          lab1.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          dotP.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          lab2.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          conn.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          labG.setAttribute("opacity", clamp(e * 3 - 2.3, 0, 1));
        }
      };
    });

  /* ============ scene 5 — EMA chase ============ */
  step("An EMA copy keeps the target honest.",
    "toy: θ sits at 1.0; each step θ⁺ closes 0.1% of the gap — it always lags, so it can never collapse",
    function (g) {
      legend(g, [{ c: C.blue, label: "θ — context encoder (moves fast)" }, { c: C.orange, label: "θ⁺ — target encoder (EMA copy)" }], 118);
      TX(g, 480, 172, "θ⁺ ← 0.999 · θ⁺ + 0.001 · θ", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var ax0 = 140, ax1 = 820, ay = 300, v, tx;
      S("line", { x1: ax0, y1: ay, x2: ax1, y2: ay, stroke: C.sub, "stroke-width": 2 }, g);
      for (v = 0; v <= 1.001; v += 0.25) {
        tx = ax0 + (ax1 - ax0) * v;
        S("line", { x1: tx, y1: ay - 6, x2: tx, y2: ay + 6, stroke: C.sub, "stroke-width": 2 }, g);
        TX(g, tx, ay + 32, String(v), { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      }
      S("circle", { cx: ax1, cy: ay, r: 9, fill: C.blue }, g);
      TX(g, ax1, ay - 20, "θ", { "font-size": 22, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      var dot = S("circle", { cx: ax0, cy: ay, r: 9, fill: C.orange }, g);
      var dotTx = TX(g, ax0, ay - 20, "θ⁺", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var gapL = S("line", { x1: ax0 + 16, y1: ay, x2: ax1 - 16, y2: ay, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var gapT = TX(g, (ax0 + ax1) / 2, ay - 14, "gap", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 384, "the target lags on purpose — that lag is what prevents collapse", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "steps k" },
        { x: 480, c: C.orange, label: "θ⁺ position" },
        { x: 760, c: C.red, label: "gap to θ" }
      ]);
      return {
        update: function (t) {
          var e = clamp(t, 0, 1);
          var k = Math.round(2000 * e);
          var p = 1 - Math.pow(0.999, k);
          var cx = ax0 + (ax1 - ax0) * p;
          dot.setAttribute("cx", cx);
          dotTx.setAttribute("x", cx);
          var vis = (ax1 - cx) > 46 ? 1 : 0;
          gapL.setAttribute("x1", cx + 16);
          gapL.setAttribute("opacity", vis);
          gapT.setAttribute("x", (cx + ax1) / 2);
          gapT.setAttribute("opacity", vis);
          ctr.set([String(k), p.toFixed(3), (1 - p).toFixed(3)]);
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
    TX(svg, 40, 54, "How JEPA learns — predict embeddings, not pixels", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hide half the picture, predict the embedding — an EMA copy keeps the target honest.", { "font-size": 17, fill: C.sub });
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