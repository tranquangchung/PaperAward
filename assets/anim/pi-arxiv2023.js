/* Position Interpolation (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pi-arxiv2023.js"></script>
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

  /* ============ scene 1 — RoPE: position as rotation ============ */
  step("RoPE rotates the query and key vectors by their position m, so an attention score depends only on the gap s = m − n.",
    "Scores only see the gap s = m − n, never the absolute positions — that is what breaks far away.",
    function (g) {
      var cx = 210, cy = 265, r = 95;
      S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      S("circle", { cx: cx, cy: cy, r: 4, fill: C.dim }, g);
      TX(g, cx, cy + r + 34, "rotation angle = m · θ", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var vec = S("line", { x1: cx, y1: cy, x2: cx + r, y2: cy, stroke: C.teal, "stroke-width": 4 }, g);
      var tip = S("circle", { cx: cx + r, cy: cy, r: 6, fill: C.teal }, g);
      var mTx = TX(g, cx, cy - r - 26, "m = 0", { "font-size": 20, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      // right panel: relative-distance attention
      var bx = 470, by = 170;
      TX(g, bx, by - 40, "attention score of a pair", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function tokBox(x, label, pos) {
        var grp = S("g", null, g);
        S("rect", { x: x, y: by, width: 120, height: 62, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, grp);
        TX(grp, x + 60, by + 26, label, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        var p = TX(grp, x + 60, by + 48, pos, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
        return p;
      }
      var qPos = tokBox(bx, "query q", "m");
      var kPos = tokBox(bx + 210, "key k", "n");
      S("path", { d: "M" + (bx + 124) + " " + (by + 31) + " L" + (bx + 206) + " " + (by + 31), stroke: C.dim, "stroke-width": 2, fill: "none", "marker-end": "none" }, g);
      var sTx = TX(g, bx + 165, by - 12, "s = m − n", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var scoreBar = S("rect", { x: bx, y: by + 110, width: 4, height: 22, rx: 4, fill: C.teal }, g);
      var scoreTx = TX(g, bx + 170, by + 127, "a(s) = Re[ Σ hⱼ e^{isθⱼ} ]", { "font-size": 16, fill: C.sub });
      var trained = TX(g, bx, by + 170, "trained on relative distances s ∈ [0, 2048)", { "font-size": 16, fill: C.sub });
      var warn = TX(g, bx, by + 200, "far away (large s): the fitted curve is unconstrained…", { "font-size": 16, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "position index m" },
        { x: 560, c: C.orange, label: "gap s = m − n the score sees" },
        { x: 830, c: C.blue, label: "trained window L (LLaMA)" }
      ]);
      var M = 0, N = 0;
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.75, 0, 1));
          M = Math.round(lerp(0, 64, e));
          N = Math.max(0, M - 4);
          var ang = (M * 0.35) * Math.PI / 180 * 12;
          vec.setAttribute("x2", cx + r * Math.cos(ang));
          vec.setAttribute("y2", cy + r * Math.sin(ang));
          tip.setAttribute("cx", cx + r * Math.cos(ang));
          tip.setAttribute("cy", cy + r * Math.sin(ang));
          mTx.textContent = "m = " + M;
          qPos.textContent = "m = " + M;
          kPos.textContent = "n = " + N;
          sTx.textContent = "s = m − n = " + (M - N);
          scoreBar.setAttribute("width", 4 + 150 * (0.5 + 0.5 * Math.cos(ang * 0.4)));
          ctr.set([String(M), String(M - N), "2048"]);
          warn.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — extrapolation catastrophe (Fig 2) ============ */
  step("The fitted score curve stays inside [−1, 1] on trained positions — but beyond L = 2048 almost every learned curve shoots out of range.",
    "Extrapolation is unconstrained: attention scores explode past the trained window, ruining self-attention.",
    function (g) {
      var ox = 110, oy = 360, W = 760, H = 250; // x: s 0..9000, y: score -2..2
      S("line", { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: ox, y1: oy - H, x2: ox, y2: oy, stroke: C.line, "stroke-width": 2 }, g);
      function X(s) { return ox + (s / 9000) * W; }
      function Y(v) { return oy - ((v + 2) / 4) * H; }
      [1, 0, -1].forEach(function (v) {
        S("line", { x1: ox, y1: Y(v), x2: ox + W, y2: Y(v), stroke: C.line, "stroke-width": 1, "stroke-dasharray": v === 0 ? "none" : "3 5" }, g);
        TX(g, ox - 12, Y(v) + 5, String(v), { "font-size": 14, "text-anchor": "end", fill: C.dim });
      });
      [0, 2048, 4096, 6000, 8000].forEach(function (s) {
        TX(g, X(s), oy + 26, String(s), { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      });
      TX(g, ox + W / 2, oy + 52, "relative position s", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, ox - 60, oy - H / 2, "a(s)", { "font-size": 16, fill: C.sub, transform: "rotate(-90 " + (ox - 60) + " " + (oy - H / 2) + ")" });
      // trained region band [0, 2048]
      var band = S("rect", { x: X(0), y: oy - H, width: X(2048) - X(0), height: H, fill: C.teal, opacity: 0.07 }, g);
      var Lline = S("line", { x1: X(2048), y1: oy - H, x2: X(2048), y2: oy, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var Ltx = TX(g, X(2048) + 10, oy - H + 22, "L = 2048 (trained end)", { "font-size": 15, fill: C.orange, opacity: 0 });
      // fitted curve: bounded oscillation in [0,2048], runaway beyond
      var path = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var rng = mulberry32(7), pts = [];
      for (var s = 0; s <= 9000; s += 30) {
        var v;
        if (s <= 2048) v = 0.75 * Math.sin(s / 190) + 0.18 * Math.sin(s / 47) + (rng() - 0.5) * 0.1;
        else v = 0.9 * Math.sin(s / 190) * (1 + (s - 2048) / 1400) + (rng() - 0.5) * 0.2;
        v = clamp(v, -2, 2);
        pts.push([X(s), Y(v)]);
      }
      var outTx = TX(g, X(4700), Y(-1.7), "learned curves blow past ±1 here", { "font-size": 16, fill: C.red, opacity: 0 });
      var inTx = TX(g, X(180), oy - H + 48, "fitted on [0, L]", { "font-size": 15, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "score range inside trained region" },
        { x: 540, c: C.red, label: "score range in the runaway zone" },
        { x: 830, c: C.orange, label: "trained window L" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1));
          var n = Math.max(2, Math.floor(pts.length * e));
          var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
          for (var i = 1; i < n; i++) d += " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
          path.setAttribute("d", d);
          Lline.setAttribute("opacity", clamp(e * 2, 0, 1));
          Ltx.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          inTx.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          outTx.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
          var beyond = e > 0.35;
          ctr.set(["[−1, 1]", beyond ? "> 10²" : "—", "2048"]);
        }
      };
    });
  /* ============ scene 3 — Position Interpolation downscale (Fig 1) ============ */
  step("Instead of using unseen positions, PI linearly downscales the indices: m → mL/L′, forcing every token back into the trained range.",
    "One line of code: rescale position indices. No new weights, no architecture change — infrastructure is reused as-is.",
    function (g) {
      var ox = 110, W = 740; // axis 0..4096
      var ay = 250;
      S("line", { x1: ox, y1: ay, x2: ox + W, y2: ay, stroke: C.line, "stroke-width": 2 }, g);
      function X(m) { return ox + (m / 4096) * W; }
      [0, 1024, 2048, 3072, 4096].forEach(function (m) {
        S("line", { x1: X(m), y1: ay - 6, x2: X(m), y2: ay + 6, stroke: C.dim, "stroke-width": 2 }, g);
        TX(g, X(m), ay + 30, String(m), { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      });
      TX(g, ox + W / 2, ay + 58, "position index fed to RoPE", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      // target: extend to L' = 4096; trained range [0,2048]
      var Lline = S("line", { x1: X(2048), y1: ay - 120, x2: X(2048), y2: ay + 12, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, X(4096) + 4, ay - 132, "L′ = 4096", { "font-size": 15, "text-anchor": "end", fill: C.sub });
      TX(g, ox + W / 2, ay - 138, "input of length L′ = 4096 tokens", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      // dots: blue trained 0..2048, red unseen 2048..4096, they slide to green halved positions
      var dots = [], labels = [], i;
      for (i = 0; i < 40; i++) {
        var m = i * (4096 / 39);
        var trained = m <= 2048 + 1;
        dots.push(S("circle", { cx: X(m), cy: ay, r: 5, fill: trained ? C.blue : C.red }, g));
        if (i % 8 === 0) labels.push({ m: m, tx: TX(g, X(m), ay - 26, "", { "font-size": 13, "text-anchor": "middle", fill: C.dim }) });
      }
      var formula = TX(g, 480, 150, "f′(x, m) = f(x, mL/L′)  =  f(x, m/2)", { "font-size": 21, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var note = TX(g, 480, 185, "max relative distance shrinks from L′ = 4096 back to L = 2048", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "tokens with unseen indices" },
        { x: 560, c: C.teal, label: "downscale factor L/L′" },
        { x: 830, c: C.blue, label: "max index seen by RoPE" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.55, 0, 1));
          var moved = 0, unseen = 0;
          for (var i = 0; i < dots.length; i++) {
            var m = i * (4096 / 39);
            var trained = m <= 2048 + 1;
            var m2 = m / 2;
            dots[i].setAttribute("cx", X(lerp(m, m2, e)));
            dots[i].setAttribute("fill", e > 0.5 ? (trained ? C.blue : C.teal) : (trained ? C.blue : C.red));
            if (!trained) unseen++;
            if (e < 0.5 && !trained) moved++;
          }
          for (var j = 0; j < labels.length; j++) {
            var lb = labels[j];
            lb.tx.setAttribute("x", X(lerp(lb.m, lb.m / 2, e)));
            lb.tx.textContent = String(Math.round(lerp(lb.m, lb.m / 2, e)));
          }
          formula.setAttribute("opacity", clamp(e * 2.2, 0, 1));
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
          ctr.set([String(unseen), e > 0.05 ? "1/2" : "—", String(Math.round(lerp(4096, 2048, e)))]);
        }
      };
    });

  /* ============ scene 4 — Theorem 2.1: ~600x tighter bound ============ */
  step("Theory agrees: the interpolation error is bounded by d·max|hⱼ|/294.73, while the extrapolation bound is at least ~600× larger.",
    "Interpolation error ≈ d·max|hⱼ|/294.73 vs extrapolation ≥ 2d·max|hⱼ| — about a 600× gap.",
    function (g) {
      var bx = 280;
      TX(g, 90, 138, "extrapolation bound", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 90, 162, "2 · B(s) · max|hⱼ|,  B(s) ≥ d", { "font-size": 15, fill: C.sub });
      TX(g, 90, 292, "interpolation bound", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 90, 316, "≤ d · max|hⱼ| / 294.73", { "font-size": 15, fill: C.sub });
      var barE = S("rect", { x: bx, y: 178, width: 2, height: 40, rx: 6, fill: C.red }, g);
      // true ratio is ~1/590 — draw the interpolation bound as a sliver dot
      var dotI = S("circle", { cx: bx + 4, cy: 340, r: 4, fill: C.teal, opacity: 0 }, g);
      var track = S("rect", { x: bx, y: 333, width: 370, height: 14, rx: 7, fill: "none", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var iTx = TX(g, bx, 372, "", { "font-size": 15, "font-weight": 700, fill: C.teal });
      // ratio bracket
      var ratio = S("g", { opacity: 0 }, g);
      S("path", { d: "M690 198 L 720 198 L 720 340 L 690 340", fill: "none", stroke: C.orange, "stroke-width": 2 }, ratio);
      TX(ratio, 736, 260, "≈ 600×", { "font-size": 30, "font-weight": 800, fill: C.orange });
      TX(ratio, 736, 290, "tighter", { "font-size": 16, fill: C.orange });
      var dTx = TX(g, 90, 408, "d = d_model / n_head = 4096/32 = 128 (LLaMA 7B)   ·   2 · 294.73 ≈ 590 ≈ 600", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "interpolation bound factor" },
        { x: 540, c: C.red, label: "extrapolation bound factor" },
        { x: 800, c: C.orange, label: "gap in the LLaMA 7B setting" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.4, 0, 1));
          var e2 = ease(clamp((t - 0.3) / 0.4, 0, 1));
          var wE = lerp(2, 370, e1);
          barE.setAttribute("width", Math.max(2, wE));
          dotI.setAttribute("opacity", e2);
          track.setAttribute("opacity", e2);
          iTx.textContent = e2 > 0.3 ? "≈ d / 590 · max|hⱼ| — too small to draw at this scale" : "";
          iTx.setAttribute("x", bx);
          iTx.setAttribute("y", 372);
          ratio.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          dTx.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
          ctr.set([e2 > 0.5 ? "2d/590" : "—", e1 > 0.5 ? "≥ 2d" : "—", e2 > 0.9 ? "600×" : "—"]);
        }
      };
    });

  /* ============ scene 5 — 1000 steps of fine-tuning converge (Table 3) ============ */
  step("Only 1000 fine-tuning steps on the Pile: PG19 perplexity at a 16K window collapses from 112.13 to 6.83.",
    "Table 3: ppl 112.13 → 6.83 at 16K and 16.10 → 6.95 at 8K after 1000 steps — the model adapts fast.",
    function (g) {
      var oy = 380, maxV = 120;
      function bar(x, w, v, color) {
        var h = (v / maxV) * 240;
        return S("rect", { x: x, y: oy - h, width: w, height: h, rx: 6, fill: color }, g);
      }
      S("line", { x1: 120, y1: oy, x2: 840, y2: oy, stroke: C.line, "stroke-width": 2 }, g);
      // 16K group
      var b16a = bar(180, 90, 112.13, C.red), b16b = bar(300, 90, 6.83, C.teal);
      var l16a = TX(g, 225, 0, "112.13", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      var l16b = TX(g, 345, 0, "6.83", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 285, oy + 30, "16K window", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      // 8K group
      var b8a = bar(520, 90, 16.10, C.orange), b8b = bar(640, 90, 6.95, C.teal);
      var l8a = TX(g, 565, 0, "16.10", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var l8b = TX(g, 685, 0, "6.95", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 625, oy + 30, "8K window", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      TX(g, 180, 130, "PG19 perplexity (LLaMA 7B, PI):", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var t0 = TX(g, 500, 130, "step 0", { "font-size": 16, fill: C.dim });
      var t1 = TX(g, 640, 130, "step 1000", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      function placeV(label, b, vNow) {
        var h = (vNow / maxV) * 240;
        label.setAttribute("y", oy - h - 10);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "16K ppl after 1000 steps" },
        { x: 540, c: C.teal, label: "8K ppl after 1000 steps" },
        { x: 820, c: C.orange, label: "fine-tune steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.1) / 0.6, 0, 1));
          var steps = Math.round(lerp(0, 1000, e));
          var v16 = lerp(112.13, 6.83, e), v8 = lerp(16.10, 6.95, e);
          var h16 = (v16 / maxV) * 240, h8 = (v8 / maxV) * 240;
          var hEnd16 = (6.83 / maxV) * 240, hEnd8 = (6.95 / maxV) * 240;
          b16a.setAttribute("y", oy - h16); b16a.setAttribute("height", Math.max(2, h16));
          b16b.setAttribute("y", oy - hEnd16); b16b.setAttribute("height", Math.max(2, hEnd16));
          b16b.setAttribute("fill", C.teal);
          b16a.setAttribute("opacity", 1); b16b.setAttribute("opacity", e);
          b8a.setAttribute("y", oy - h8); b8a.setAttribute("height", Math.max(2, h8));
          b8b.setAttribute("y", oy - hEnd8); b8b.setAttribute("height", Math.max(2, hEnd8));
          b8b.setAttribute("opacity", e);
          l16a.setAttribute("y", oy - h16 - 10); l16a.textContent = v16.toFixed(2);
          l16b.setAttribute("y", oy - h16 - 34); l16b.textContent = "→ 6.83";
          l16b.setAttribute("opacity", e > 0.85 ? 1 : 0);
          l8a.setAttribute("y", oy - h8 - 10); l8a.textContent = v8.toFixed(2);
          l8b.setAttribute("y", oy - h8 - 34); l8b.textContent = "→ 6.95";
          l8b.setAttribute("opacity", e > 0.85 ? 1 : 0);
          t0.setAttribute("opacity", 1 - e); t1.setAttribute("opacity", e);
          ctr.set([v16.toFixed(2), v8.toFixed(2), String(steps)]);
        }
      };
    });

  /* ============ scene 6 — headline: 32768 in 200 steps ============ */
  step("Headline result: PI reaches an effective 32768-token passkey window in just 200 fine-tuning steps, while direct fine-tuning stalls at 2560.",
    "Table 4: PI hits k_max = 32768 in 200 steps; direct FT stalls at 2560 even after 10000 steps.",
    function (g) {
      var oy = 370;
      TX(g, 90, 140, "passkey retrieval: effective window k_max", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function hbar(y, w, color, lab, val) {
        var b = S("rect", { x: 90, y: y, width: 2, height: 34, rx: 6, fill: color }, g);
        var t = TX(g, 100, y + 23, lab, { "font-size": 15, fill: C.sub });
        var v = TX(g, 0, y + 23, val, { "font-size": 16, "font-weight": 700, fill: color });
        return { b: b, t: t, v: v };
      }
      var ft = hbar(170, 0, C.red, "direct fine-tune, 10000 steps", "");
      var pi = hbar(230, 0, C.teal, "Position Interpolation, 200 steps", "");
      var maxW = 560;
      TX(g, 90, 300, "PG19 perplexity at 32K (LLaMA 7B):", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var pBase = hbar(320, 0, C.orange, "base model", "");
      var pPi = hbar(372, 0, C.blue, "PI-extended", "");
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "direct FT k_max after 10k steps" },
        { x: 540, c: C.teal, label: "PI k_max after 200 steps" },
        { x: 820, c: C.blue, label: "PG19 ppl @32K, 7B (base → PI)" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.4, 0, 1));
          var e2 = ease(clamp((t - 0.35) / 0.4, 0, 1));
          var wFT = maxW * (2560 / 32768) * e1, wPI = maxW * e2;
          ft.b.setAttribute("width", Math.max(2, wFT));
          pi.b.setAttribute("width", Math.max(2, wPI));
          ft.v.setAttribute("x", 370);
          ft.v.textContent = e1 > 0.5 ? "2560" : "";
          pi.v.setAttribute("x", 90 + Math.max(2, wPI) + 12);
          pi.v.textContent = e2 > 0.5 ? "32768" : "";
          var wB = 400 * (7.20 / 8) * e2, wP = 400 * (6.77 / 8) * e2;
          pBase.b.setAttribute("width", Math.max(2, wB));
          pPi.b.setAttribute("width", Math.max(2, wP));
          pBase.v.setAttribute("x", 90 + Math.max(2, wB) + 12);
          pBase.v.textContent = e2 > 0.5 ? "7.20" : "";
          pPi.v.setAttribute("x", 90 + Math.max(2, wP) + 12);
          pPi.v.textContent = e2 > 0.5 ? "6.77" : "";
          ctr.set([e1 > 0.9 ? "2560" : "…", e2 > 0.9 ? "32768" : "…", e2 > 0.9 ? "7.20 → 6.77" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Position Interpolation: LLaMA → 32K context", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Downscale position indices into the trained range instead of extrapolating — a ~600× tighter bound.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();
