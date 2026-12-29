/* MoCo (CVPR 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/moco-cvpr2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — contrastive dictionary look-up (InfoNCE) ============ */
  step("Dictionary look-up: the query must retrieve its positive among K = 65,536 queued keys.",
    "InfoNCE, Eqn (1): τ = 0.07; toy cosines 0.50 / 0.30 / 0.10 → p₊ = 0.943, loss = 0.059",
    function (g) {
      /* query */
      S("rect", { x: 80, y: 235, width: 92, height: 92, rx: 10, fill: "#173049", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 126, 214, "query q", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 126, 352, "view A of an image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* keys */
      var keys = [
        { y: 150, lab: "k₊  (view B)", col: C.teal, fill: "#123c31" },
        { y: 238, lab: "k₁", col: C.dim, fill: "#1a222c" },
        { y: 312, lab: "k₂", col: C.dim, fill: "#1a222c" }
      ];
      var arrows = [];
      keys.forEach(function (k, i) {
        arrows.push(S("line", { x1: 176, y1: 281, x2: 316, y2: k.y + 26, stroke: k.col, "stroke-width": 2, opacity: 0 }, g));
        S("rect", { x: 320, y: k.y, width: 118, height: 52, rx: 8, fill: k.fill, stroke: k.col, "stroke-width": 1.5 }, g);
        TX(g, 330, k.y + 32, k.lab, { "font-size": 16, fill: k.col === C.dim ? C.sub : C.teal });
      });
      TX(g, 330, 396, "…  plus K − 1 more", { "font-size": 15, fill: C.dim });
      TX(g, 330, 420, "keys from the queue", { "font-size": 15, fill: C.dim });
      /* softmax bars */
      var base = 388, maxH = 190;
      var ps = [
        { x: 560, p: 0.943, lab: "k₊", col: C.teal, v: "0.943" },
        { x: 668, p: 0.054, lab: "k₁", col: C.dim, v: "0.054" },
        { x: 776, p: 0.003, lab: "k₂", col: C.dim, v: "0.003" }
      ];
      TX(g, 700, 148, "softmax over K + 1 candidates", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 520, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = ps.map(function (b) {
        var h = Math.max(3, maxH * b.p);
        return {
          r: S("rect", { x: b.x, y: base, width: 64, height: 0, rx: 4, fill: b.col, opacity: b.col === C.dim ? 0.7 : 1 }, g),
          h: h,
          v: TX(g, b.x + 32, b.col === C.dim ? base - 12 : base - Math.max(3, maxH * b.p) - 10, b.v, { "font-size": 17, "font-weight": 800, fill: b.col === C.dim ? C.sub : C.teal, "text-anchor": "middle", opacity: 0 }),
          cx: b.x + 32
        };
      });
      ps.forEach(function (b, i) { TX(g, b.x + 32, base + 24, b.lab, { "font-size": 15, fill: C.dim, "text-anchor": "middle" }); });
      /* equations */
      TX(g, 80, 448, "logit = cos(q, k) / τ ,  τ = 0.07 :   0.50 → 7.14 ,  0.30 → 4.29 ,  0.10 → 1.43", { "font-size": 16, fill: C.sub, "font-family": "ui-monospace,monospace" });
      var loss = TX(g, 80, 478, "loss = −log p₊ = −log(0.943) = 0.059", { "font-size": 17, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,monospace", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(e * 3 - i, 0, 1) * 0.9);
          bars.forEach(function (b, bi) {
            var on = clamp(e * 2.4 - bi * 0.4, 0, 1);
            b.r.setAttribute("height", b.h * on);
            b.r.setAttribute("y", base - b.h * on);
            b.v.setAttribute("opacity", clamp(on * 1.4 - 0.4, 0, 1));
          });
          loss.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the FIFO queue ============ */
  step("The FIFO queue: 256 fresh keys in, 256 oldest out — every single step.",
    "K = 65,536 keys, only 256 change per step: huge AND fresh — full turnover in 256 steps",
    function (g) {
      TX(g, 80, 148, "dictionary keys  (queue)", { "font-size": 16, fill: C.sub });
      var N = 27, cell = 26, gap = 4, x0 = 80, y0 = 170;
      var cells = [];
      for (var i = 0; i < N; i++)
        cells.push(S("rect", { x: x0 + i * (cell + gap), y: y0, width: cell, height: cell, rx: 3, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, g));
      /* enqueue / dequeue arrows */
      S("path", { d: "M 858 130 L 858 162 M 850 152 L 858 164 L 866 152", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 846, 120, "256 new keys in", { "font-size": 15, fill: C.teal, "text-anchor": "end" });
      S("path", { d: "M 92 162 L 92 130 M 84 140 L 92 128 L 100 140", fill: "none", stroke: C.dim, "stroke-width": 2.5 }, g);
      TX(g, 104, 120, "256 oldest out", { "font-size": 15, fill: C.dim });
      /* big K counter */
      var bigK = TX(g, 80, 320, "65,536", { "font-size": 64, "font-weight": 800, fill: C.ink });
      TX(g, 80, 352, "keys stored  (128-D each)", { "font-size": 16, fill: C.dim });
      var stepsTx = TX(g, 80, 410, "", { "font-size": 20, "font-weight": 700, fill: C.teal, "font-family": "ui-monospace,monospace" });
      TX(g, 80, 440, "steps elapsed — K never grows, the queue only turns over", { "font-size": 15, fill: C.dim });
      TX(g, 560, 320, "0.4%", { "font-size": 40, "font-weight": 800, fill: C.teal });
      TX(g, 560, 352, "of the dictionary refreshed per step", { "font-size": 15, fill: C.dim });
      TX(g, 560, 410, "256 / 65,536 = 0.39% — yet every key is at most", { "font-size": 15, fill: C.sub });
      TX(g, 560, 434, "256 steps old, so nothing is stale.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var off = Math.floor(ease(t) * 13) * 2 % N;
          for (var i = 0; i < N; i++) {
            var age = (N - 1 - i + off) % N;
            var fill = age < 3 ? C.teal : age < 6 ? "#1c5a49" : "#1a222c";
            cells[i].setAttribute("fill", fill);
          }
          stepsTx.textContent = "steps elapsed: " + fmt(Math.round(ease(t) * 260));
        }
      };
    });

  /* ============ scene 3 — momentum encoder ============ */
  step("Momentum encoder: the key network moves 1000× slower, so old keys stay comparable.",
    "θ_k ← m·θ_k + (1−m)·θ_q with m = 0.999: after 1000 steps, old weights keep ≈ 0.368 ≈ e⁻¹",
    function (g) {
      /* chart box */
      S("rect", { x: 70, y: 140, width: 420, height: 250, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 86, 166, "weight trajectory over training", { "font-size": 14, fill: C.dim });
      var X0 = 95, X1 = 465, Yc = 275;
      var jag = [0, -34, 18, -28, 24, -40, 12, -22, 28, -36, 16, -26];
      var qPts = [], kPts = [], kv = 0;
      jag.forEach(function (v, i) {
        var x = X0 + i / 11 * (X1 - X0);
        qPts.push([x, Yc + v]);
        kv = 0.72 * kv + 0.28 * v;
        kPts.push([x, Yc + kv]);
      });
      function path(pts, col) {
        var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
        var p = S("path", { d: d, fill: "none", stroke: col, "stroke-width": 3, "stroke-linejoin": "round" }, g);
        p.__len = p.getTotalLength ? 0 : 0;
        return p;
      }
      var pQ = path(qPts, C.blue), pK = path(kPts, C.teal);
      var lenQ = 900, lenK = 900;
      try { lenQ = pQ.getTotalLength(); lenK = pK.getTotalLength(); } catch (e) { /* headless */ }
      pQ.setAttribute("stroke-dasharray", lenQ); pK.setAttribute("stroke-dasharray", lenK);
      TX(g, 95, 414, "blue: query encoder θ_q — full jump every step", { "font-size": 14, fill: C.blue });
      TX(g, 95, 438, "teal: key encoder θ_k — drifts, never jumps", { "font-size": 14, fill: C.teal });
      /* right column */
      TX(g, 540, 170, "θ_k ← 0.999·θ_k + 0.001·θ_q", { "font-size": 21, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,monospace" });
      TX(g, 540, 210, "After 1000 steps the old weights still hold:", { "font-size": 16, fill: C.sub });
      var bigM = TX(g, 540, 272, "", { "font-size": 38, "font-weight": 800, fill: C.teal });
      TX(g, 540, 306, "≈ e⁻¹   (half-life ≈ 693 steps)", { "font-size": 16, fill: C.dim });
      TX(g, 540, 360, "All 65,536 queued keys were produced by encoders", { "font-size": 16, fill: C.sub });
      TX(g, 540, 386, "that still look like the current one — so the", { "font-size": 16, fill: C.sub });
      TX(g, 540, 412, "dictionary stays consistent.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          pQ.setAttribute("stroke-dashoffset", lenQ * (1 - clamp(e * 1.6, 0, 1)));
          pK.setAttribute("stroke-dashoffset", lenK * (1 - clamp(e * 1.6 - 0.15, 0, 1)));
          bigM.textContent = "0.999¹⁰⁰⁰ ≈ " + lerp(1, 0.368, e).toFixed(3);
        }
      };
    });

  /* ============ scene 4 — why not end-to-end, why not a memory bank ============ */
  step("Two rejected designs: end-to-end caps the dictionary at the batch; a memory bank goes stale.",
    "End-to-end: K ≤ batch (1024 max). Frozen memory bank: 58.0% vs MoCo 60.6% linear eval",
    function (g) {
      /* panel 1 — end-to-end */
      S("rect", { x: 60, y: 130, width: 380, height: 330, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 164, "END-TO-END (SimCLR-style)", { "font-size": 16, "font-weight": 800, fill: C.orange });
      var batch = [];
      for (var i = 0; i < 6; i++)
        batch.push(S("rect", { x: 84 + i * 44, y: 190, width: 34, height: 34, rx: 5, fill: "#1a222c", stroke: C.dim, "stroke-width": 1 }, g));
      TX(g, 84, 252, "negatives = the batch's own keys:", { "font-size": 15, fill: C.sub });
      var bigBatch = TX(g, 84, 320, "", { "font-size": 44, "font-weight": 800, fill: C.orange });
      TX(g, 84, 350, "max batch on 64 GPUs (memory wall)", { "font-size": 14, fill: C.dim });
      TX(g, 84, 392, "K = 65,536 would need 65,536 × 8 =", { "font-size": 15, fill: C.sub });
      TX(g, 84, 416, "a batch of 65,536 images per step.", { "font-size": 15, fill: C.sub });
      /* panel 2 — memory bank vs MoCo */
      S("rect", { x: 470, y: 130, width: 430, height: 330, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 490, 164, "MEMORY BANK vs MOC", { "font-size": 16, "font-weight": 800, fill: C.orange });
      var base = 400, maxH = 170, scale = 62;
      function bar(bx, val, col, lab) {
        var h = maxH * val / scale;
        var r = S("rect", { x: bx, y: base, width: 92, height: 0, rx: 5, fill: col }, g);
        var v = TX(g, bx + 46, base - 12, "", { "font-size": 24, "font-weight": 800, fill: col, "text-anchor": "middle" });
        TX(g, bx + 46, base + 26, lab, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        return { r: r, h: h, v: v, val: val };
      }
      S("line", { x1: 500, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var b1 = bar(540, 58.0, C.orange, "memory bank (stale)");
      var b2 = bar(720, 60.6, C.teal, "MoCo (fresh keys)");
      TX(g, 490, 216, "Frozen keys drift away from the", { "font-size": 15, fill: C.sub });
      TX(g, 490, 240, "encoder that keeps updating:", { "font-size": 15, fill: C.sub });
      TX(g, 490, 264, "linear-eval top-1 on ImageNet", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bigBatch.textContent = "≤ " + fmt(lerp(65, 1024, clamp(e * 1.6, 0, 1)));
          batch.forEach(function (rc, bi) {
            rc.setAttribute("stroke", bi < Math.round(lerp(1, 6, clamp(e * 1.6, 0, 1))) ? C.orange : C.dim);
          });
          [b1, b2].forEach(function (b, bi) {
            var on = clamp(e * 2 - bi * 0.5, 0, 1);
            b.r.setAttribute("height", b.h * on);
            b.r.setAttribute("y", base - b.h * on);
            b.v.setAttribute("y", base - b.h * on - 12);
            b.v.textContent = (b.val * on).toFixed(1);
          });
        }
      };
    });

  /* ---------- SCENE 5 · momentum ablation (K = 4096) ---------- */
  step("Momentum ablation (K = 4096): no momentum fails outright; 0.999 is the sweet spot.",
    "Sec. 3.3 ablation at K = 4096: m = 0 diverges; m = 0.999 wins — faster than 0.9, keys not yet stale at 0.9999",
    function (g) {
      var base = 430, xs = [130, 290, 450, 610, 770], w = 96;
      TX(g, 480, 150, "ImageNet linear evaluation (%)", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var ms = [
        { m: "m = 0", val: 0, lab: "fail ✗", col: C.red },
        { m: "m = 0.9", val: 55.2, col: "#3f7fc4" },
        { m: "m = 0.99", val: 57.8, col: "#3f7fc4" },
        { m: "m = 0.999", val: 59.0, col: C.teal },
        { m: "m = 0.9999", val: 58.9, col: "#3f7fc4" }
      ];
      var bars = [];
      ms.forEach(function (d, i) {
        var x = xs[i], h = 0;
        if (d.val > 0) {
          h = (d.val - 50) * 11;
          var r = S("rect", { x: x, y: base, width: w, height: 0, rx: 4, fill: d.col, opacity: d.col === C.teal ? 1 : 0.75 }, g);
          var v = TX(g, x + w / 2, base - h - 12, d.val.toFixed(1), { "font-size": 21, "font-weight": 800, fill: d.col === C.teal ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 });
          var ch = d.col === C.teal ? TX(g, x + w / 2, base - h - 40, "chosen", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }) : null;
          bars.push({ r: r, v: v, h: h, base: base, val: d.val, ch: ch });
        } else {
          var f = TX(g, x + w / 2, base - 40, "✗", { "font-size": 44, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
          var fl = TX(g, x + w / 2, base - 14, "collapse", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
          bars.push({ f: f, fl: fl });
        }
        TX(g, x + w / 2, base + 28, d.m, { "font-size": 17, "font-weight": d.col === C.teal ? 800 : 400, fill: d.col === C.teal ? C.teal : C.sub, "text-anchor": "middle" });
      });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var on = ease(clamp(t * 1.7 - i * 0.13, 0, 1));
            if (b.r) {
              b.r.setAttribute("height", (b.h * on).toFixed(1));
              b.r.setAttribute("y", (b.base - b.h * on).toFixed(1));
              b.v.setAttribute("opacity", on.toFixed(2));
              b.v.textContent = (50 + (b.val - 50) * on).toFixed(1);
              if (b.ch) b.ch.setAttribute("opacity", clamp(on * 1.2 - 0.2, 0, 1).toFixed(2));
            } else if (b.f) {
              b.f.setAttribute("opacity", on.toFixed(2));
              b.fl.setAttribute("opacity", on.toFixed(2));
            }
          });
        }
      };
    });

  /* ---------- SCENE 6 · headline results ---------- */
  step("Headline: MoCo R50 hits 60.6% linear eval; wider variants reach 68.6%.",
    "Table 1, ImageNet linear evaluation: MoCo R50 60.6% → R50w4× 68.6% with 375M parameters",
    function (g) {
      var base = 430, xs = [120, 320, 520, 720], w = 130;
      TX(g, 480, 150, "ImageNet linear evaluation accuracy (%)", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var data = [
        { lab: "MoCo R50", p: "24M", val: 60.6, col: "#3f7fc4" },
        { lab: "MoCo RX50", p: "46M", val: 63.9, col: "#3f7fc4" },
        { lab: "MoCo R50w2×", p: "94M", val: 65.4, col: "#3f7fc4" },
        { lab: "MoCo R50w4×", p: "375M", val: 68.6, col: C.teal }
      ];
      var bars = [];
      data.forEach(function (d, i) {
        var x = xs[i];
        var h = (d.val - 50) * 7.6;
        var r = S("rect", { x: x, y: base, width: w, height: 0, rx: 5, fill: d.col, opacity: d.col === C.teal ? 1 : 0.75 }, g);
        var v = TX(g, x + w / 2, base - h - 12, d.val.toFixed(1), { "font-size": 25, "font-weight": 800, fill: d.col === C.teal ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 });
        bars.push({ r: r, v: v, h: h, base: base, val: d.val });
        TX(g, x + w / 2, base + 30, d.lab, { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + w / 2, base + 54, d.p + " params", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var on = ease(clamp(t * 1.6 - i * 0.16, 0, 1));
            b.r.setAttribute("height", (b.h * on).toFixed(1));
            b.r.setAttribute("y", (b.base - b.h * on).toFixed(1));
            b.v.setAttribute("opacity", on.toFixed(2));
            b.v.textContent = (50 + (b.val - 50) * on).toFixed(1);
          });
        }
      };
    });

  /* ---------- mount / controls ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How MoCo learns without labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 65,536-key queue + a momentum encoder make contrast a dictionary look-up — 60.6% linear eval.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var stTag = document.createElement("style");
    stTag.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.12)}" +
      ".pwa-ctl button:active{filter:brightness(.92)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #5aa7f0;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stTag);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = label; b.title = title || "";
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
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
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; last = null; render(); });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();