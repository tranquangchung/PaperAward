/* thompson-linear-icml2013 — animated explainer for Agrawal, Goyal,
 * ICML 2013, "Thompson Sampling for Contextual Bandits with Linear Payoffs"
 * (arXiv 1209.3352).
 * Scenes: 1 the contextual bandit round; 2 the Gaussian posterior sample;
 * 3 the saturated/unsaturated dichotomy; 4 the two-lemma proof chain;
 * 5 headline — the regret bound from Theorem 1.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }
  function star(g, cx, cy, r, col) {
    var d = "";
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i === 0 ? "M" : "L") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return S("path", { d: d + "Z", fill: col, stroke: C.bg, "stroke-width": 1 }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: the contextual bandit round ---- */
  step("One round of the contextual bandit game",
    "Step 1 — every round, N arms show d-dim contexts; rewards have means bᵢᵀμ for one unknown μ",
    function (g) {
      var cards = S("g", { opacity: 0 }, g);
      var xs = [100, 380, 660];
      var names = ["arm 1", "arm 2", "arm 3"];
      var ctxs = ["context b₁(t)", "context b₂(t)", "context b₃(t)"];
      xs.forEach(function (x, i) { box(cards, x, 140, 220, 96, [names[i], ctxs[i]], C.line); });
      var means = S("g", { opacity: 0 }, g);
      var mu = [0.72, 0.85, 0.61];
      xs.forEach(function (x, i) {
        TX(means, x + 110, 272, "true mean  b" + "₁₂₃"[i] + "ᵀμ = " + mu[i],
          { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      });
      TX(means, 480, 122, "the adversary reveals the contexts — you never see μ",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var pick = S("g", { opacity: 0 }, g);
      S("rect", { x: 96, y: 136, width: 228, height: 104, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 3 }, pick);
      TX(pick, 210, 300, "played", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var rew = S("g", { opacity: 0 }, g);
      var arw = arrow(rew, 300, 246, 300, 330, C.teal);
      arw.setAttribute("opacity", 1);
      box(rew, 120, 334, 180, 52, ["reward r₁(t) = 0.68"], C.teal);
      TX(rew, 330, 366, "noisy observation of b₁ᵀμ", { "font-size": 14, fill: C.sub });
      var reg = S("g", { opacity: 0 }, g);
      TX(reg, 330, 400, "regret(t) = 0.85 − 0.72 = 0.13", { "font-size": 17, "font-weight": 700, fill: C.red });
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 330, 448, "E[rᵢ(t) | bᵢ(t)] = bᵢ(t)ᵀμ   ·   minimize Σₜ regret(t) over T rounds",
        { "font-size": 17, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          cards.setAttribute("opacity", fade(t, 0.04, 0.14).toFixed(3));
          means.setAttribute("opacity", fade(t, 0.16, 0.26).toFixed(3));
          pick.setAttribute("opacity", fade(t, 0.30, 0.40).toFixed(3));
          rew.setAttribute("opacity", fade(t, 0.44, 0.56).toFixed(3));
          reg.setAttribute("opacity", fade(t, 0.60, 0.70).toFixed(3));
          eq.setAttribute("opacity", fade(t, 0.76, 0.88).toFixed(3));
        }
      };
    });

  /* ---- scene 2: the Gaussian posterior sample ---- */
  step("One round of Thompson Sampling: sample, then argmax",
    "Step 2 — draw μ̃ from N(μ̂, vₜ²B⁻¹) and play the arm whose sampled score is largest",
    function (g) {
      var b1 = S("g", { opacity: 0 }, g);
      box(b1, 60, 140, 310, 74, ["B(t) = I_d + Σ b bᵀ", "gram matrix of played contexts"], C.line);
      var b2 = S("g", { opacity: 0 }, g);
      box(b2, 60, 234, 310, 74, ["μ̂(t) = B(t)⁻¹ Σ b r", "ridge estimate = posterior mean"], C.line);
      var b3 = S("g", { opacity: 0 }, g);
      box(b3, 60, 328, 310, 74, ["μ̃(t) ~ N(μ̂, vₜ² B(t)⁻¹)", "vₜ = R √(9d ln(t/δ))"], C.blue);
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 420, y1: 330, x2: 900, y2: 330, stroke: C.grey, "stroke-width": 2 }, ax);
      TX(ax, 908, 336, "θ", { "font-size": 16, fill: C.dim });
      var bell = S("g", { opacity: 0 }, g);
      var pts = [];
      for (var x = 470; x <= 830; x += 6) {
        pts.push([x, 330 - 150 * Math.exp(-((x - 650) * (x - 650)) / (2 * 68 * 68))]);
      }
      curve(bell, pts, C.blue, 3);
      S("line", { x1: 650, y1: 330, x2: 650, y2: 168, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, bell);
      TX(bell, 650, 358, "μ̂ (posterior mean)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var samp = S("g", { opacity: 0 }, g);
      var dot = S("circle", { cx: 782, cy: 253, r: 8, fill: C.teal }, samp);
      TX(samp, 782, 232, "sample μ̃", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("circle", { cx: 628, cy: 330, r: 5, fill: C.red }, samp);
      TX(samp, 598, 310, "μ", { "font-size": 15, fill: C.red });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 60, 432, "a(t) = argmaxᵢ bᵢ(t)ᵀ μ̃  —  play the arm the sample likes best",
        { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(bot, 60, 464, "one d-dim sample + one argmax per round — cheap even for infinitely many arms",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          b1.setAttribute("opacity", fade(t, 0.04, 0.13).toFixed(3));
          b2.setAttribute("opacity", fade(t, 0.15, 0.24).toFixed(3));
          b3.setAttribute("opacity", fade(t, 0.26, 0.36).toFixed(3));
          ax.setAttribute("opacity", fade(t, 0.38, 0.46).toFixed(3));
          bell.setAttribute("opacity", fade(t, 0.46, 0.58).toFixed(3));
          samp.setAttribute("opacity", fade(t, 0.62, 0.72).toFixed(3));
          bot.setAttribute("opacity", fade(t, 0.78, 0.90).toFixed(3));
          var wob = 6 * Math.sin(t * 22);
          dot.setAttribute("cy", (253 + wob).toFixed(1));
        }
      };
    });
  /* ---- scene 3: saturated vs unsaturated ---- */
  step("The proof's dichotomy: saturated vs unsaturated arms",
    "Step 3 — split arms by gap-to-uncertainty: Δᵢ(t) versus gₜ · sᵢ(t); each group is bounded differently",
    function (g) {
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 60, 140, "saturated  ⟺  Δᵢ(t) > gₜ · sᵢ(t)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(eq, 60, 170, "sᵢ(t) = √( bᵢ(t)ᵀ B(t)⁻¹ bᵢ(t) ) — uncertainty in the arm's current direction",
        { "font-size": 14, fill: C.sub });
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 300, x2: 860, y2: 300, stroke: C.grey, "stroke-width": 2 }, ax);
      TX(ax, 490, 336, "estimated mean rewards  bᵢ(t)ᵀ μ̂", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var arms = S("g", { opacity: 0 }, g);
      var defs = [
        { x: 220, hw: 26, col: C.red }, { x: 350, hw: 32, col: C.red },
        { x: 560, hw: 62, col: C.teal }, { x: 665, hw: 50, col: C.teal }
      ];
      defs.forEach(function (d) {
        S("line", { x1: d.x - d.hw, y1: 300, x2: d.x + d.hw, y2: 300, stroke: d.col, "stroke-width": 6, "stroke-linecap": "round" }, arms);
        S("circle", { cx: d.x - d.hw * 0.35, cy: 300, r: 5, fill: C.red }, arms);
      });
      var opt = S("g", { opacity: 0 }, g);
      star(opt, 790, 300, 12, C.teal);
      S("line", { x1: 790 - 34, y1: 300, x2: 790 + 34, y2: 300, stroke: C.teal, "stroke-width": 6, "stroke-linecap": "round" }, opt);
      TX(opt, 790, 336, "optimal arm a*(t)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(opt, 790, 356, "always unsaturated", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var grp = S("g", { opacity: 0 }, g);
      TX(grp, 130, 226, "saturated:", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(grp, 130, 250, "clearly known to be bad —", { "font-size": 14, fill: C.sub });
      TX(grp, 130, 270, "played only if a* sample undershoots", { "font-size": 14, fill: C.sub });
      TX(grp, 480, 226, "unsaturated:", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(grp, 480, 250, "keep probing — regret per play", { "font-size": 14, fill: C.sub });
      TX(grp, 480, 270, "is at most  gₜ · sₐ(t)", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 130, 420, "Why: each play adds only one rank-one term bᵢbᵢᵀ to B(t), so widths sᵢ(t)",
        { "font-size": 15, fill: C.sub });
      TX(note, 130, 446, "shrink slowly — the key sum Σₜ sᵢ(t) = O(√(Td ln T)), not O(T), drives the bound.",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          eq.setAttribute("opacity", fade(t, 0.05, 0.15).toFixed(3));
          ax.setAttribute("opacity", fade(t, 0.16, 0.24).toFixed(3));
          arms.setAttribute("opacity", fade(t, 0.26, 0.38).toFixed(3));
          opt.setAttribute("opacity", fade(t, 0.42, 0.52).toFixed(3));
          grp.setAttribute("opacity", fade(t, 0.56, 0.68).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.74, 0.86).toFixed(3));
        }
      };
    });

  /* ---- scene 4: the two-lemma proof chain ---- */
  step("How the bound is proved: two lemmas and one sum",
    "Step 4 — concentration + anti-concentration ⇒ saturated arms are rarely played; confidence widths sum to O(√(Td ln T))",
    function (g) {
      function pbox(par, x, y, w, h, col, title, lines) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 2 }, par);
        TX(par, x + 16, y + 28, title, { "font-size": 16, "font-weight": 700, fill: col });
        lines.forEach(function (ln, i) {
          TX(par, x + 16, y + 54 + i * 22, ln, { "font-size": 14, fill: C.sub });
        });
      }
      var l1 = S("g", { opacity: 0 }, g);
      pbox(l1, 70, 130, 380, 116, C.blue, "Lemma 1 — concentration",
        ["μ̂(t) and the samples μ̃(t) stay within", "ℓₜsᵢ and (√(4d ln t))vₜsᵢ of the truth —", "failure probability at most δ/t² and 1/t²"]);
      var l2 = S("g", { opacity: 0 }, g);
      pbox(l2, 510, 130, 380, 116, C.purple, "Lemma 2 — anti-concentration",
        ["Pr( θₐ*(t) > bₐ*ᵀμ | Fₜ₋₁ )  ≥  p", "p = 1/(4e√π) ≈ 0.073: the Gaussian", "sample spreads on both sides, for free"]);
      var a1 = S("g", { opacity: 0 }, g);
      var q1 = arrow(a1, 240, 252, 300, 298, C.blue); q1.setAttribute("opacity", 1);
      var q2 = arrow(a1, 620, 252, 460, 298, C.purple); q2.setAttribute("opacity", 1);
      var l3 = S("g", { opacity: 0 }, g);
      pbox(l3, 150, 302, 420, 110, C.orange, "Lemma 3 — saturated arms stay put",
        ["Pr( play an unsaturated arm | Fₜ₋₁ )  ≥  (p − εₜ)/t²", "with εₜ = 1/ln t — a sharp saturated arm can only win", "if the optimal arm's sample undershoots"]);
      var sm = S("g", { opacity: 0 }, g);
      pbox(sm, 610, 302, 290, 110, C.teal, "Key sum (Auer 2002)",
        ["Σₜ sₐ(t) =", "O( √(T d ln T) )", "— accumulated fuzz grows slowly"]);
      var a2 = S("g", { opacity: 0 }, g);
      var q3 = arrow(a2, 360, 416, 398, 440, C.orange); q3.setAttribute("opacity", 1);
      var q4 = arrow(a2, 750, 416, 562, 440, C.teal); q4.setAttribute("opacity", 1);
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 60, 458, "⇒  unsaturated regret telescopes through Σ s;  saturated regret is charged to rare events",
        { "font-size": 16, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          l1.setAttribute("opacity", fade(t, 0.05, 0.15).toFixed(3));
          l2.setAttribute("opacity", fade(t, 0.17, 0.27).toFixed(3));
          a1.setAttribute("opacity", fade(t, 0.30, 0.38).toFixed(3));
          l3.setAttribute("opacity", fade(t, 0.38, 0.48).toFixed(3));
          sm.setAttribute("opacity", fade(t, 0.52, 0.62).toFixed(3));
          a2.setAttribute("opacity", fade(t, 0.66, 0.74).toFixed(3));
          bot.setAttribute("opacity", fade(t, 0.76, 0.88).toFixed(3));
        }
      };
    });

  /* ---- scene 5: headline — the regret bound ---- */
  step("Headline: near-optimal regret for an 80-year-old heuristic",
    "Step 5 — Theorem 1: R(T) = Õ(d·√(dT)) or Õ(d√(T log N)) with probability 1−δ; a √d gap to the lower bound stays open",
    function (g) {
      function xf(T) { return 110 + (Math.log(T) / Math.log(200)) * 410; }
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 110, y1: 400, x2: 520, y2: 400, stroke: C.grey, "stroke-width": 2 }, ax);
      S("line", { x1: 110, y1: 150, x2: 110, y2: 400, stroke: C.grey, "stroke-width": 2 }, ax);
      TX(ax, 46, 160, "R(T)", { "font-size": 15, fill: C.sub });
      TX(ax, 530, 406, "T", { "font-size": 15, fill: C.sub });
      [1, 10, 50, 100, 200].forEach(function (T) {
        var x = xf(T);
        S("line", { x1: x, y1: 400, x2: x, y2: 406, stroke: C.grey, "stroke-width": 2 }, ax);
        TX(ax, x, 424, String(T), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      TX(ax, 300, 452, "log of rounds  T", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ptsL = [], ptsT = [];
      for (var i = 1; i <= 60; i++) {
        var T = Math.exp((i / 60) * Math.log(200));
        var r = Math.sqrt(T / 200);
        ptsL.push([xf(T), 400 - 100 * r]);
        ptsT.push([xf(T), 400 - 220 * r]);
      }
      var cL = S("g", { opacity: 0 }, g);
      var pl = curve(cL, ptsL, C.dim, 3);
      pl.setAttribute("stroke-dasharray", "7 6");
      var cT = S("g", { opacity: 0 }, g);
      curve(cT, ptsT, C.teal, 3.5);
      var br = S("g", { opacity: 0 }, g);
      var x100 = xf(100);
      S("line", { x1: x100, y1: 248, x2: x100, y2: 325, stroke: C.orange, "stroke-width": 2 }, br);
      S("line", { x1: x100 - 5, y1: 248, x2: x100 + 5, y2: 248, stroke: C.orange, "stroke-width": 2 }, br);
      S("line", { x1: x100 - 5, y1: 325, x2: x100 + 5, y2: 325, stroke: C.orange, "stroke-width": 2 }, br);
      TX(br, x100 + 12, 342, "√d gap (open)", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var stt = S("g", { opacity: 0 }, g);
      star(stt, 520, 180, 10, C.teal);
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 470, width: 26, height: 5, fill: C.dim }, lg);
      TX(lg, 154, 479, "lower bound Ω(d√T)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 360, y: 470, width: 26, height: 5, fill: C.teal }, lg);
      TX(lg, 394, 479, "Thompson Sampling  Õ(d·√(dT))", { "font-size": 14, fill: C.sub });
      var rc = S("g", { opacity: 0 }, g);
      TX(rc, 570, 170, "Theorem 1 — with prob. 1 − δ:", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(rc, 570, 206, "R(T) = Õ(d·√(d·T))", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(rc, 570, 234, "or   Õ(d √(T log N))", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(rc, 570, 260, "whichever is smaller", { "font-size": 14, fill: C.sub });
      TX(rc, 570, 300, "the first bound has no N —", { "font-size": 15, fill: C.sub });
      TX(rc, 570, 322, "it works for infinitely many arms", { "font-size": 15, fill: C.sub });
      TX(rc, 570, 362, "best regret bound achieved by any", { "font-size": 15, fill: C.sub });
      TX(rc, 570, 384, "computationally efficient algorithm", { "font-size": 15, fill: C.sub });
      TX(rc, 570, 406, "for this problem (2.4)", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.13).toFixed(3));
          cL.setAttribute("opacity", fade(t, 0.16, 0.28).toFixed(3));
          cT.setAttribute("opacity", fade(t, 0.30, 0.44).toFixed(3));
          br.setAttribute("opacity", fade(t, 0.48, 0.58).toFixed(3));
          stt.setAttribute("opacity", fade(t, 0.56, 0.64).toFixed(3));
          lg.setAttribute("opacity", fade(t, 0.64, 0.74).toFixed(3));
          rc.setAttribute("opacity", fade(t, 0.70, 0.86).toFixed(3));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Thompson Sampling, finally proven", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Agrawal, Goyal — ICML 2013 (arXiv 1209.3352)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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