/* Speaker Embeddings - animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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



  step("Frames pool to 6 numbers; a linear layer maps them to the unit vector ê = (0.85, 0.47, −0.24).",
    "statistics pooling fixes the variable length — mean and std per channel",
    function (g) {
      TX(g, 40, 118, "Frames pool to 6 numbers; a linear layer maps them to the unit vector ê = (0.85, 0.47, −0.24).", { "font-size": 16 });
      var chips = [];
      var fvals = ["f₁ · (1.0, 0.5, −0.2)", "f₂ · (0.8, 0.7, −0.1)", "f₃ · (1.2, 0.4, 0.0)", "f₄ · (0.6, 0.9, 0.1)"];
      fvals.forEach(function (f, i) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: 150 + i * 44, width: 196, height: 36, rx: 7, fill: "#141b22", stroke: C.blue, "stroke-width": 1.6 }, gp);
        TX(gp, 158, 173 + i * 44, f, { "font-size": 12.5, "text-anchor": "middle", fill: C.ink });
        chips.push(gp);
      });
      var a1 = S("line", { x1: 260, y1: 230, x2: 284, y2: 230, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
      var h1 = S("path", { d: "M 284 225 L 292 230 L 284 235 Z", fill: C.sub, opacity: 0 }, g);
      var pool = S("g", { opacity: 0 }, g);
      S("rect", { x: 296, y: 180, width: 210, height: 100, rx: 10, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, pool);
      TX(pool, 401, 206, "statistics pooling", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      TX(pool, 401, 232, "μ = (0.90, 0.63, −0.05)", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink });
      TX(pool, 401, 256, "σ = (0.22, 0.19, 0.11)", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink });
      var a2 = S("line", { x1: 510, y1: 230, x2: 534, y2: 230, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
      var h2 = S("path", { d: "M 534 225 L 542 230 L 534 235 Z", fill: C.sub, opacity: 0 }, g);
      var emb = S("g", { opacity: 0 }, g);
      S("rect", { x: 546, y: 180, width: 254, height: 100, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, emb);
      TX(emb, 673, 206, "e = W₂[μ;σ] + b₂", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
      TX(emb, 673, 230, "ê = e / ‖e‖₂", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
      TX(emb, 673, 258, "ê = (0.85, 0.47, −0.24)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var note = TX(g, 40, 396, "Any length T works: pooling always hands the next layer the same 2C numbers.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "frames pooled", c: C.blue, x: 260 },
        { label: "μ+σ numbers", c: C.purple, x: 500 },
        { label: "‖ê‖₂ unit norm", c: C.teal, x: 740 }
      ]);
      cnt.set(["4 (any T)", "6 = 2C", "1.0"]);
      return {
        update: function (t) {
          chips.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t * 2.5 - i * 0.08) * 3, 0, 1)).toFixed(2));
          });
          a1.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          h1.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          pool.setAttribute("opacity", ease(clamp((t - 0.35) * 4, 0, 1)).toFixed(2));
          a2.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          h2.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          emb.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.84) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  step("In embedding space, verification is geometry: same voice lands at a small angle.",
    "after L2 normalization the cosine of that angle is the whole score",
    function (g) {
      TX(g, 40, 118, "Verification is geometry: same voice lands at a small angle, impostors far away.", { "font-size": 16 });
      var O = [260, 280];
      var e1 = [460, 240], e2 = [450, 210], e3 = [170, 140];
      var v1 = S("g", { opacity: 0 }, g);
      S("line", { x1: O[0], y1: O[1], x2: e1[0], y2: e1[1], stroke: C.teal, "stroke-width": 2.5 }, v1);
      S("circle", { cx: e1[0], cy: e1[1], r: 6, fill: C.teal }, v1);
      var v2 = S("g", { opacity: 0 }, g);
      S("line", { x1: O[0], y1: O[1], x2: e2[0], y2: e2[1], stroke: C.teal, "stroke-width": 2.5 }, v2);
      S("circle", { cx: e2[0], cy: e2[1], r: 6, fill: C.teal }, v2);
      var v3 = S("g", { opacity: 0 }, g);
      S("line", { x1: O[0], y1: O[1], x2: e3[0], y2: e3[1], stroke: C.red, "stroke-width": 2.5 }, v3);
      S("circle", { cx: e3[0], cy: e3[1], r: 6, fill: C.red }, v3);
      var clus = S("g", { opacity: 0 }, g);
      [[468, 252], [452, 224], [478, 230], [438, 196], [444, 236]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 3.5, fill: C.teal, opacity: 0.65 }, clus);
      });
      [[188, 124], [154, 150], [194, 154], [148, 168], [176, 170]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 3.5, fill: C.red, opacity: 0.55 }, clus);
      });
      S("circle", { cx: O[0], cy: O[1], r: 4, fill: C.sub }, g);
      var arc12 = S("path", { d: "M 318.8 268.2 A 60 60 0 0 0 316.3 259.3", fill: "none", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g);
      var lab12 = TX(g, 296, 238, "θ ≈ 10°", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var arc13 = S("path", { d: "M 343.3 263.3 A 85 85 0 0 0 214 208.5", fill: "none", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
      var lab13 = TX(g, 288, 186, "θ = 111°", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 472, 248, "Alice · utt 1", { "font-size": 13, fill: C.ink });
      TX(g, 462, 202, "Alice · utt 2", { "font-size": 13, fill: C.ink });
      TX(g, 60, 190, "Bob (impostor)", { "font-size": 13, "text-anchor": "start", fill: C.ink });
      var s12 = TX(g, 348, 292, "cos = 0.98 ✓ accept", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var s13 = TX(g, 196, 220, "cos = −0.36 ✗ reject", { "font-size": 13.5, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 });
      var note = TX(g, 40, 396, "After normalization, length carries nothing — the angle between voices is the whole score.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "same-speaker cos", c: C.teal, x: 260 },
        { label: "impostor cos", c: C.red, x: 500 },
        { label: "angle to Bob", c: C.orange, x: 740 }
      ]);
      cnt.set(["0.98", "−0.36", "111°"]);
      return {
        update: function (t) {
          [v1, v2, v3].forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t * 2.5 - i * 0.1) * 3, 0, 1)).toFixed(2));
          });
          clus.setAttribute("opacity", ease(clamp((t - 0.35) * 4, 0, 1)).toFixed(2));
          arc12.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)).toFixed(2));
          lab12.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          arc13.setAttribute("opacity", ease(clamp((t - 0.58) * 4, 0, 1)).toFixed(2));
          lab13.setAttribute("opacity", ease(clamp((t - 0.63) * 4, 0, 1)).toFixed(2));
          s12.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          s13.setAttribute("opacity", ease(clamp((t - 0.74) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  step("Twelve toy trials as a histogram; slide τ and watch which errors grow.",
    "lower τ: more impostors pass (FAR rises) but fewer speakers get locked out (FRR falls)",
    function (g) {
      TX(g, 40, 118, "Twelve toy trials; slide τ and watch which errors grow.", { "font-size": 16 });
      var same = [0.44, 0.51, 0.62, 0.74, 0.81, 0.93];
      var imp = [0.12, 0.21, 0.29, 0.38, 0.47, 0.55];
      var tBins = [0, 0, 0, 1, 1, 1, 1, 1, 1];
      var rBins = [1, 1, 1, 1, 1, 1, 0, 0, 0];
      var bars = [];
      for (var i = 0; i < 9; i++) {
        var gp = S("g", { opacity: 0 }, g);
        var x = 96 + i * 70;
        if (tBins[i]) S("rect", { x: x, y: 330 - tBins[i] * 46, width: 60, height: tBins[i] * 46, fill: C.teal, opacity: 0.8 }, gp);
        if (rBins[i]) S("rect", { x: x, y: 330 - (tBins[i] + rBins[i]) * 46, width: 60, height: rBins[i] * 46, fill: C.red, opacity: 0.8 }, gp);
        bars.push(gp);
      }
      S("line", { x1: 90, y1: 330, x2: 800, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (v, i) {
        TX(g, 96 + (i * 2) * 70, 348, v.toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      });
      TX(g, 790, 348, "1.0", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var lg = S("g", {}, g);
      S("rect", { x: 620, y: 108, width: 13, height: 13, fill: C.teal, opacity: 0.85 }, lg);
      TX(lg, 639, 119, "same speaker", { "font-size": 13, fill: C.sub });
      S("rect", { x: 745, y: 108, width: 13, height: 13, fill: C.red, opacity: 0.85 }, lg);
      TX(lg, 764, 119, "impostor", { "font-size": 13, fill: C.sub });
      var thr = S("g", { opacity: 0 }, g);
      S("line", { x1: 376, y1: 140, x2: 376, y2: 340, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, thr);
      var thrLab = TX(thr, 376, 132, "τ = 0.50", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var note = TX(g, 40, 396, "At τ = 0.5 the errors balance: FRR = FAR = 1/6 ≈ 0.17 — the crossing that defines EER.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "FRR — speakers locked out", c: C.red, x: 260 },
        { label: "FAR — impostors accepted", c: C.orange, x: 500 },
        { label: "threshold τ", c: C.teal, x: 740 }
      ]);
      cnt.set(["0.50", "0.17", "0.50"]);
      function tauAt(t) { return 0.65 - 0.15 * ease(clamp((t - 0.1) / 0.5, 0, 1)); }
      return {
        update: function (t) {
          bars.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t * 3 - i * 0.06) * 3, 0, 1)).toFixed(2));
          });
          var tau = tauAt(t);
          var frr = same.filter(function (s) { return s <= tau; }).length / 6;
          var far = imp.filter(function (s) { return s > tau; }).length / 6;
          var x = 96 + Math.max(tau - 0.1, 0) * 700;
          thr.setAttribute("transform", "translate(" + (x - 376).toFixed(1) + ",0)");
          thr.setAttribute("opacity", ease(clamp((t - 0.15) * 4, 0, 1)).toFixed(2));
          thrLab.textContent = "τ = " + tau.toFixed(2);
          cnt.set([frr.toFixed(2), far.toFixed(2), tau.toFixed(2)]);
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  step("The EER: the threshold where false accepts and false rejects cross.",
    "one number summarizes how well the embeddings separate speakers",
    function (g) {
      TX(g, 40, 118, "Sweep τ from 1 to 0: FRR falls, FAR rises — the crossing is the EER.", { "font-size": 16 });
      function X(tau) { return 150 + tau * 640; }
      function Y(v) { return 360 - v * 190; }
      S("line", { x1: 150, y1: 360, x2: 820, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 150, y1: 360, x2: 150, y2: 160, stroke: C.line, "stroke-width": 1.5 }, g);
      [[0, "0"], [0.25, "0.25"], [0.5, "0.5"], [0.75, "0.75"], [1, "1.0"]].forEach(function (p) {
        TX(g, X(p[0]), 376, p[1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      });
      [[0, "0"], [0.5, "0.5"], [1, "1.0"]].forEach(function (p) {
        TX(g, 140, Y(p[0]) + 4, p[1], { "font-size": 12, "text-anchor": "end", fill: C.dim });
      });
      TX(g, 830, 364, "τ", { "font-size": 13, fill: C.dim });
      TX(g, 150, 148, "rate", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var frrPts = [[0, 0], [0.44, 1 / 6], [0.51, 2 / 6], [0.62, 3 / 6], [0.74, 4 / 6], [0.81, 5 / 6], [0.93, 1], [1, 1]];
      var farPts = [[0, 1], [0.12, 1], [0.21, 5 / 6], [0.29, 4 / 6], [0.38, 3 / 6], [0.47, 2 / 6], [0.55, 1 / 6], [1, 0]];
      var frr = S("polyline", {
        points: frrPts.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" "),
        fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0
      }, g);
      var far = S("polyline", {
        points: farPts.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" "),
        fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0
      }, g);
      var l1 = TX(g, 610, 220, "— FRR(τ)", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      var l2 = TX(g, 368, 238, "— FAR(τ)", { "font-size": 13.5, "font-weight": 700, fill: C.red });
      var dot = S("circle", { cx: X(0.5), cy: Y(1 / 6), r: 6, fill: C.orange, opacity: 0 }, g);
      var dl = TX(g, 490, 316, "EER = 1/6 ≈ 0.17  @  τ = 0.5", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      var note = TX(g, 40, 396, "Where you sit on these curves is a product decision: assistants live near EER; banks demand tiny FAR.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "EER", c: C.orange, x: 260 },
        { label: "threshold at EER", c: C.teal, x: 500 },
        { label: "scored trials", c: C.blue, x: 740 }
      ]);
      cnt.set(["0.17", "0.50", "12"]);
      return {
        update: function (t) {
          frr.setAttribute("opacity", ease(clamp((t - 0.05) * 3, 0, 1)).toFixed(2));
          far.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          dot.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          dl.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Speaker embeddings: one voice, one vector", {"font-size": 33, fill: C.ink, "font-weight": 700});
    TX(svg, 40, 84, "Pool frames into a single embedding, then verify by the angle between two voices.", {"font-size": 17, fill: C.sub});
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
