// Frank-Wolfe: constrained optimization without projections (Jaggi, ICML 2013).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  // FT: rich text with sub/superscripts. toks = [[text, mode], ...] with mode "n"|"u"(sup)|"d"(sub).
  function FT(parent, x, y, toks, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 17 }; if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent); var base = parseFloat(a["font-size"]); var cur = 0;
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i]; var off = tk[1] === "u" ? -base * 0.32 : tk[1] === "d" ? base * 0.24 : 0;
      var tsp = S("tspan", { dy: off - cur }, t); if (tk[1] !== "n") tsp.setAttribute("font-size", base * 0.72);
      tsp.textContent = tk[0]; cur = off;
    }
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  var TITLE = "Frank–Wolfe: optimization without projections";
  var SUBTITLE = "Every step = one linear minimization over D: pick a vertex, walk toward it, read the gap — never project.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ── Scene 1 — Setup: projected gradient descent vs Frank–Wolfe ──────────────
  step("One LMO per step replaces the projection — iterates stay inside D.",
    "Frank–Wolfe never projects: each step walks from x toward a vertex s found by one LMO.",
    function (g) {
      var hex = [[120, 380], [150, 215], [275, 150], [405, 205], [415, 330], [285, 420]];
      var xs = 275, ys = 285;
      S("polygon", { points: hex.map(function (p) { return p.join(","); }).join(" "), fill: "#141b24", stroke: C.line, "stroke-width": 2 }, g);
      [[24], [45], [66]].forEach(function (rr) {
        S("ellipse", { cx: xs, cy: ys, rx: rr[0] * 1.6, ry: rr[0], fill: "none", stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      });
      S("circle", { cx: xs, cy: ys, r: 5, fill: C.ink }, g);
      TX(g, xs + 12, ys - 10, "x*", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var path = S("path", { d: "M190,330 L166,246 L215,207 L275,285", fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      var len = path.getTotalLength(); path.setAttribute("stroke-dasharray", len + " " + len); path.setAttribute("stroke-dashoffset", len);
      var walker = S("circle", { cx: 190, cy: 330, r: 7, fill: C.teal }, g);
      [[166, 246], [215, 207]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 4.5, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
        S("circle", { cx: p[0], cy: p[1], r: 1.8, fill: C.orange }, g);
      });
      TX(g, 118, 460, "D (convex set)", { "font-size": 16, fill: C.dim });
      TX(g, 118, 482, "contours of f", { "font-size": 14, fill: C.dim });
      // Box A: projected GD
      S("rect", { x: 490, y: 130, width: 430, height: 155, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 512, 162, "Projected gradient descent", { "font-size": 19, "font-weight": 700, fill: C.ink });
      S("line", { x1: 512, y1: 196, x2: 830, y2: 196, stroke: C.line }, g);
      TX(g, 512, 226, "step leaves D → project back onto D", { "font-size": 15 });
      TX(g, 512, 252, "projection can need a full SVD (trace norm)", { "font-size": 15, fill: C.dim });
      // Box B: Frank–Wolfe
      S("rect", { x: 490, y: 305, width: 430, height: 150, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      TX(g, 512, 337, "Frank–Wolfe", { "font-size": 19, "font-weight": 700, fill: C.teal });
      S("line", { x1: 512, y1: 355, x2: 830, y2: 355, stroke: "#1f4438" }, g);
      TX(g, 512, 383, "one LMO:  s = argmin over D  of  ⟨s, ∇f(x)⟩", { "font-size": 16, fill: C.ink });
      TX(g, 512, 409, "→ move toward vertex s. Never leaves D.", { "font-size": 15, fill: C.dim });
      TX(g, 512, 435, "iterates stay in D — no projection cost", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        var p = ease(t); path.setAttribute("stroke-dashoffset", len * (1 - p));
        var pt = path.getPointAtLength(len * p); walker.setAttribute("cx", pt.x); walker.setAttribute("cy", pt.y);
      } };
    });

  // ── Scene 2 — One step on the 2-simplex with exact numbers ─────────────────
  step("First step on the 3-simplex: pick the best vertex, move 2/3 of the way.",
    "γ = 2/(k+2) is exact line search on quadratics; x⁽²⁾ lands 2/3 of the way from e₂ to e₁.",
    function (g) {
      var E1 = [300, 140], E2 = [110, 430], E3 = [490, 430];
      S("polygon", { points: E1.join(",") + " " + E2.join(",") + " " + E3.join(","), fill: "#141b24", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 318, 132, "e₁ = (1,0,0)", { "font-size": 15, fill: C.dim });
      TX(g, 66, 456, "e₂ = (0,1,0)", { "font-size": 15, fill: C.dim });
      TX(g, 380, 456, "e₃ = (0,0,1)", { "font-size": 15, fill: C.dim });
      TX(g, 100, 126, "Δ₃ = {x ≥ 0, Σxᵢ = 1}", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 100, 152, "f(x) = ‖x‖₂²", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      // gradient arrow from E2 (∇f(x⁽¹⁾) = 2x⁽¹⁾ = (0,2,0) → toward +coord-2 = up-left-ish; draw up)
      var grad = S("line", { x1: E2[0], y1: E2[1], x2: E2[0], y2: E2[1] - 60, stroke: C.red, "stroke-width": 3.5 }, g);
      var gHead = S("polygon", { points: "0,0 0,0 0,0", fill: C.red }, g);
      TX(g, 122, 350, "∇f(x⁽¹⁾) = 2x⁽¹⁾ = (0, 2, 0)", { "font-size": 15, fill: C.red });
      S("circle", { cx: E2[0], cy: E2[1], r: 7, fill: C.blue }, g);
      FT(g, E2[0] + 14, E2[1] - 8, [["x", "n"], ["(1)", "u"], [" = e₂", "n"]], { "font-size": 16, fill: C.blue });
      // LMO score card
      S("rect", { x: 540, y: 120, width: 380, height: 180, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 562, 152, "LMO:  scores  ⟨s, ∇f(x⁽¹⁾)⟩", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 562, y1: 168, x2: 900, y2: 168, stroke: C.line }, g);
      var rows = [TX(g, 562, 198, "e₁ :  0   ← min", { "font-size": 16, fill: C.teal }),
                  TX(g, 562, 226, "e₂ :  2", { "font-size": 16 }),
                  TX(g, 562, 254, "e₃ :  0", { "font-size": 16 })];
      rows[0].setAttribute("opacity", 0);
      TX(g, 562, 284, "any minimizer works — pick e₁", { "font-size": 14, fill: C.dim });
      // step card
      S("rect", { x: 540, y: 320, width: 380, height: 140, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      FT(g, 562, 352, [["γ = 2/(k+2) = 2/3", "n"]], { "font-size": 17, "font-weight": 700, fill: C.teal });
      FT(g, 562, 384, [["x⁽²⁾ = (1−γ)·x⁽¹⁾ + γ·s", "n"]], { "font-size": 17, fill: C.ink });
      FT(g, 562, 416, [["f:  1 → 5/9", "n"], ["   (f* = 1/3)", "n"]], { "font-size": 17, fill: C.ink });
      var counter = TX(g, 562, 444, "f(x) = 1.000", { "font-size": 15, fill: C.dim });
      // slide: E2 → E1, point stops at 2/3
      var seg = S("line", { x1: E2[0], y1: E2[1], x2: E2[0], y2: E2[1], stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      var dot = S("circle", { cx: E2[0], cy: E2[1], r: 7, fill: C.teal }, g);
      var lab = FT(g, E2[0] + 14, E2[1] - 14, [["x", "n"], ["(2)", "u"]], { "font-size": 16, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        var tg = ease(clamp(t / 0.2, 0, 1));
        var gx = E2[0], gy = E2[1] - 60 * tg; grad.setAttribute("y2", gy);
        gHead.setAttribute("points", tg > 0.05 ? (gx + "," + (gy - 10) + " " + (gx - 6) + "," + gy + " " + (gx + 6) + "," + gy) : "0,0 0,0 0,0");
        rows[0].setAttribute("opacity", ease(clamp((t - 0.3) / 0.12, 0, 1)));
        var ts = ease(clamp((t - 0.5) / 0.35, 0, 1)); var frac = ts * (2 / 3);
        seg.setAttribute("x2", lerp(E2[0], E1[0], frac)); seg.setAttribute("y2", lerp(E2[1], E1[1], frac));
        dot.setAttribute("cx", lerp(E2[0], E1[0], frac)); dot.setAttribute("cy", lerp(E2[1], E1[1], frac));
        lab.setAttribute("x", lerp(E2[0], E1[0], frac) + 14); lab.setAttribute("y", lerp(E2[1], E1[1], frac) - 14);
        lab.setAttribute("opacity", ease(clamp((t - 0.6) / 0.1, 0, 1)));
        var tc = ease(clamp((t - 0.7) / 0.25, 0, 1));
        counter.textContent = "f(x) = " + lerp(1, 5 / 9, tc).toFixed(3);
      } };
    });

  // ── Scene 3 — Free certificate: the duality gap g(x) ───────────────────────
  step("The LMO also hands you a certificate: the duality gap g(x).",
    "g(x) upper-bounds the error and costs nothing extra: stop as soon as g(x) ≤ ε.",
    function (g) {
      // formula band
      S("rect", { x: 40, y: 110, width: 880, height: 95, rx: 12, fill: "#131a22", stroke: C.line }, g);
      FT(g, 64, 148, [["g(x) = max", "n"], ["s∈D", "d"], [" ⟨x − s, ∇f(x)⟩", "n"]], { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 64, 182, "f(x) − f(x*)  ≤  g(x)      — comes free from the LMO call; no f* needed", { "font-size": 16 });
      // left: bars at x⁽²⁾ = (2/3, 1/3, 0)
      var base = 430, sc = 180;
      var barE = S("rect", { x: 80, y: base, width: 70, height: 0, fill: C.blue }, g);
      var barG = S("rect", { x: 220, y: base, width: 70, height: 0, fill: C.orange }, g);
      S("line", { x1: 60, y1: base, x2: 340, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 66, 250, "at  x⁽²⁾ = (2/3, 1/3, 0):", { "font-size": 16, fill: C.ink });
      var labE = TX(g, 72, base - 12, "", { "font-size": 16, fill: C.blue });
      var labG = TX(g, 208, base - 12, "", { "font-size": 16, fill: C.orange });
      TX(g, 76, 456, "f − f*", { "font-size": 14, fill: C.dim });
      TX(g, 212, 456, "g(x⁽²⁾)", { "font-size": 14, fill: C.dim });
      TX(g, 60, 484, "max of ⟨x−s, ∇f⟩ hit at s = e₃:  8/9 + 2/9 = 10/9", { "font-size": 14, fill: C.dim });
      // right: Theorem 1 bound  2C_f/(k+2), C_f = 4
      var px = function (k) { return 480 + (k - 1) * (390 / 7); };
      var py = function (v) { return 440 - (v / 3) * 190; };
      S("line", { x1: 470, y1: 440, x2: 890, y2: 440, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 470, y1: 440, x2: 470, y2: 240, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 480, 232, "Theorem 1 bound:   f(x⁽ᵏ⁾) − f*  ≤  2C_f/(k+2),   C_f = 4", { "font-size": 15, fill: C.ink });
      TX(g, 884, 462, "k", { "font-size": 14, fill: C.dim });
      TX(g, 444, 246, "3", { "font-size": 12, fill: C.dim });
      for (var k = 1; k <= 8; k++) TX(g, px(k) - 4, 458, String(k), { "font-size": 12, fill: C.dim });
      var pts = []; for (var kk = 1; kk <= 8; kk++) pts.push(px(kk).toFixed(1) + "," + py(8 / (kk + 2)).toFixed(1));
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var clen = 900; curve.setAttribute("stroke-dasharray", clen + " " + clen); curve.setAttribute("stroke-dashoffset", clen);
      var eps = S("line", { x1: 470, y1: py(1), x2: 890, y2: py(1), stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 894, py(1) + 5, "ε", { "font-size": 15, fill: C.orange });
      var badge = TX(g, px(6) - 60, py(8 / 8) - 24, "bound ≤ ε by k = 6", { "font-size": 15, "font-weight": 700, fill: C.teal });
      badge.setAttribute("opacity", 0);
      return { update: function (t) {
        var te = ease(clamp(t / 0.25, 0, 1)), tg2 = ease(clamp((t - 0.15) / 0.25, 0, 1));
        var hE = (2 / 9) * sc * te, hG = (10 / 9) * sc * tg2;
        barE.setAttribute("height", hE); barE.setAttribute("y", base - hE);
        barG.setAttribute("height", hG); barG.setAttribute("y", base - hG);
        labE.textContent = hE > 4 ? "2/9 ≈ " + (2 / 9).toFixed(2) : ""; labE.setAttribute("y", base - hE - 10);
        labG.textContent = hG > 4 ? "10/9 ≈ " + (10 / 9).toFixed(2) : ""; labG.setAttribute("y", base - hG - 10);
        var tp = ease(clamp((t - 0.4) / 0.45, 0, 1));
        curve.setAttribute("stroke-dashoffset", clen * (1 - tp));
        badge.setAttribute("opacity", ease(clamp((t - 0.85) / 0.1, 0, 1)));
      } };
    });

  // ── Scene 4 — Sparse iterates, tight trade-off (Lemmas 3 & 4) ──────────────
  step("Iterates are sparse mixtures of atoms — and that sparsity is optimal.",
    "≤ k+1 atoms after k steps — and Ω(1/ε) atoms are unavoidable, so the trade-off is tight.",
    function (g) {
      // stacked bar: x⁽³⁾ = (1/3)e₁ + (1/6)e₂ + (1/2)e₃
      var bx = 60, by = 300, bh = 46, bw = 380;
      var w1 = bw / 3, w2 = bw / 6, w3 = bw / 2;
      var s1 = S("rect", { x: bx, y: by, width: 0, height: bh, fill: C.teal }, g);
      var s2 = S("rect", { x: bx + w1, y: by, width: 0, height: bh, fill: C.blue }, g);
      var s3 = S("rect", { x: bx + w1 + w2, y: by, width: 0, height: bh, fill: C.orange }, g);
      TX(g, bx, 268, "x⁽³⁾ = ⅓·e₁ + ⅙·e₂ + ½·e₃    |    f(x⁽³⁾) = 7/18 ≈ 0.389", { "font-size": 16, fill: C.ink });
      TX(g, bx, 152, "Each step's LMO adds ONE atom (a vertex):", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, bx, 182, "x⁽ᵏ⁾ = Σᵢ λᵢ·eᵢ  with at most k+1 nonzero λ", { "font-size": 15 });
      TX(g, bx, 208, "sparsity is structural — no L1 penalty needed", { "font-size": 15, fill: C.dim });
      var l1 = TX(g, bx + 40, by + 29, "⅓", { "font-size": 16, fill: "#04231c", "font-weight": 700 });
      var l2 = TX(g, bx + w1 + 16, by + 29, "⅙", { "font-size": 16, fill: "#04101f", "font-weight": 700 });
      var l3 = TX(g, bx + w1 + w2 + 74, by + 29, "½", { "font-size": 16, fill: "#231603", "font-weight": 700 });
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0); l3.setAttribute("opacity", 0);
      TX(g, bx, 380, "after k steps: at most k+1 atoms (vertices) in the mixture", { "font-size": 15 });
      // right card: Lemmas 3 & 4
      S("rect", { x: 490, y: 120, width: 430, height: 240, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 512, 152, "Lower bounds (why sparse is forced)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 512, y1: 168, x2: 900, y2: 168, stroke: C.line }, g);
      var r1 = TX(g, 512, 198, "Lemma 3: best k-sparse point has f = 1/k,", { "font-size": 15 });
      var r1b = TX(g, 512, 220, "so any iterate needs error ≥ 1/k − 1/n", { "font-size": 15 });
      var r2 = TX(g, 512, 252, "Lemma 4: if x uses ≤ k atoms (k < n),", { "font-size": 15 });
      var r2b = TX(g, 512, 274, "then  g(x) ≥ 2/k  — the gap stays large.", { "font-size": 15 });
      var r3 = FT(g, 512, 316, [["⇒ certifying  g ≤ ε  needs  Ω(1/ε)  atoms", "n"]], { "font-size": 16, fill: C.ink, "font-weight": 700 });
      r1.setAttribute("opacity", 0); r1b.setAttribute("opacity", 0);
      r2.setAttribute("opacity", 0); r2b.setAttribute("opacity", 0); r3.setAttribute("opacity", 0);
      var badge = S("rect", { x: 490, y: 390, width: 430, height: 74, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      var bt = TX(g, 512, 420, "FW reaches g ≤ ε with O(1/ε) atoms —", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var bt2 = TX(g, 512, 446, "matches the lower bound ⇒ trade-off is optimal", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      badge.setAttribute("opacity", 0); bt.setAttribute("opacity", 0); bt2.setAttribute("opacity", 0);
      return { update: function (t) {
        var p = ease(clamp(t / 0.4, 0, 1));
        s1.setAttribute("width", w1 * p); s2.setAttribute("width", w2 * p); s3.setAttribute("width", w3 * p);
        l1.setAttribute("opacity", ease(clamp((t - 0.15) / 0.1, 0, 1)));
        l2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.1, 0, 1)));
        l3.setAttribute("opacity", ease(clamp((t - 0.35) / 0.1, 0, 1)));
        r1.setAttribute("opacity", ease(clamp((t - 0.35) / 0.1, 0, 1))); r1b.setAttribute("opacity", ease(clamp((t - 0.42) / 0.1, 0, 1)));
        r2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.1, 0, 1))); r2b.setAttribute("opacity", ease(clamp((t - 0.57) / 0.1, 0, 1)));
        r3.setAttribute("opacity", ease(clamp((t - 0.66) / 0.12, 0, 1)));
        var tb = ease(clamp((t - 0.8) / 0.15, 0, 1));
        badge.setAttribute("opacity", tb); bt.setAttribute("opacity", tb); bt2.setAttribute("opacity", tb);
      } };
    });

  // ── Scene 5 — Headline results ─────────────────────────────────────────────
  step("Headline: O(1/k) and O(1/K) rates, affine-invariant, projection-free.",
    "Rates O(1/k), best-gap O(1/K) with β = 27/8 — all affine-invariant, projection-free.",
    function (g) {
      function panel(x, y, w, h, head, headFill) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line }, gp);
        TX(gp, x + 18, y + 32, head, { "font-size": 17, "font-weight": 700, fill: headFill || C.ink });
        S("line", { x1: x + 18, y1: y + 46, x2: x + w - 18, y2: y + 46, stroke: C.line }, gp);
        return gp;
      }
      var pA = panel(40, 120, 350, 240, "Guarantees (Thms 1–2)", C.teal);
      FT(pA, 58, 190, [["Thm 1:  f(x⁽ᵏ⁾) − f*  ≤  2C_f/(k+2)·(1+δ)", "n"]], { "font-size": 15, fill: C.sub });
      FT(pA, 58, 232, [["Thm 2:  some iterate has", "n"]], { "font-size": 15 });
      FT(pA, 58, 258, [["g(x) ≤ 2βC_f/(K+2)·(1+δ)", "n"]], { "font-size": 15, fill: C.ink });
      TX(pA, 58, 300, "β = 27/8 = 3.375", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(pA, 58, 330, "δ = LMO inexactness — inexact gradients OK", { "font-size": 13, fill: C.dim });
      var pB = panel(410, 120, 250, 240, "Shape-independent");
      TX(pB, 428, 190, "Rates unchanged by any", { "font-size": 15 });
      TX(pB, 428, 212, "affine re-parameterization", { "font-size": 15 });
      TX(pB, 428, 234, "of D — C_f is invariant,", { "font-size": 15 });
      TX(pB, 428, 256, "no condition number appears.", { "font-size": 15 });
      TX(pB, 428, 300, "Works for ANY bounded D", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(pB, 428, 322, "with a cheap LMO (Table 1).", { "font-size": 14, fill: C.dim });
      var pC = panel(680, 120, 240, 240, "Trace-norm ball");
      TX(pC, 698, 190, "FW:  Õ(N_f/ε¹·⁵) total", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(pC, 698, 216, "vs accelerated SVT:", { "font-size": 15 });
      TX(pC, 698, 242, "O(1/√ε) steps but each", { "font-size": 15 });
      TX(pC, 698, 264, "needs a FULL cubic SVD", { "font-size": 15, fill: C.red });
      TX(pC, 698, 300, "(projections are the cost)", { "font-size": 13, fill: C.dim });
      var strip = S("rect", { x: 40, y: 385, width: 880, height: 85, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      var st1 = TX(g, 480, 420, "Sparse iterates, free certificates, O(1/ε) optimality —", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var st2 = TX(g, 480, 450, "all without a single projection.", { "font-size": 18, "font-weight": 700, fill: C.teal });
      st1.setAttribute("text-anchor", "middle"); st2.setAttribute("text-anchor", "middle");
      st1.setAttribute("opacity", 0); st2.setAttribute("opacity", 0); strip.setAttribute("opacity", 0);
      pA.setAttribute("opacity", 0); pB.setAttribute("opacity", 0); pC.setAttribute("opacity", 0);
      return { update: function (t) {
        pA.setAttribute("opacity", ease(clamp(t / 0.12, 0, 1)));
        pB.setAttribute("opacity", ease(clamp((t - 0.15) / 0.12, 0, 1)));
        pC.setAttribute("opacity", ease(clamp((t - 0.3) / 0.12, 0, 1)));
        var ts = ease(clamp((t - 0.5) / 0.15, 0, 1));
        strip.setAttribute("opacity", ts); st1.setAttribute("opacity", ts); st2.setAttribute("opacity", ts);
      } };
    });

  // ── Mount / controls (shared boilerplate) ──────────────────────────────────
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); var api = st.build(g); return { g: g, api: api, caption: st.caption, footer: st.footer }; });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div"); bar.className = "pwa-ctl"; root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;"; bar.appendChild(capTx);
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;"; bar.appendChild(indTx);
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();