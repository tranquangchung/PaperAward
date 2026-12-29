/* Fisher Vector (ECCV 2010) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fisher-kernel-eccv2010.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — image → descriptors ============ */
  step("One image becomes hundreds of local patches: dense 32×32 SIFT patches every 16 px, five scales, each reduced to a 64-d PCA descriptor.",
    "Perronnin, Sánchez & Mensink, Improving the Fisher Kernel — ECCV 2010, Koenderink Prize 2020",
    function (g) {
      TX(g, 40, 120, "1 · One image", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 134, width: 250, height: 180, rx: 8, fill: C.line, opacity: 0.45 }, g);
      var rnd = mulberry32(7), i, p;
      for (i = 0; i < 60; i++) {
        p = S("rect", {
          x: 46 + rnd() * 232, y: 140 + rnd() * 162,
          width: 12, height: 12, rx: 1, fill: "none",
          stroke: i % 3 === 0 ? C.teal : C.orange, "stroke-width": 1.1, opacity: 0
        }, g);
        p._d = rnd();
      }
      TX(g, 40, 340, "dense SIFT: 32×32 px, step 16, five scales", { "font-size": 13, fill: C.dim });
      TX(g, 306, 218, "→", { "font-size": 30, fill: C.sub });

      TX(g, 350, 120, "2 · PCA to 64 dims", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 350, y: 134, width: 220, height: 60, rx: 8, fill: C.line, opacity: 0.5 }, g);
      TX(g, 368, 160, "descriptor x ∈ R^64", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 368, 182, "one per patch → T vectors per image", { "font-size": 13, fill: C.sub });
      var dots = [], rnd2 = mulberry32(21);
      for (i = 0; i < 40; i++) {
        dots.push(S("circle", { cx: 362 + rnd2() * 196, cy: 226 + rnd2() * 52, r: 2.6, fill: C.blue, opacity: 0 }, g));
        dots[i]._d = rnd2();
      }
      TX(g, 350, 306, "every downstream step is linear in T —", { "font-size": 13, fill: C.dim });
      TX(g, 350, 326, "that is what buys scalability", { "font-size": 13, fill: C.dim });
      TX(g, 586, 218, "→", { "font-size": 30, fill: C.sub });

      TX(g, 630, 120, "3 · A shared background", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 630, y: 134, width: 290, height: 100, rx: 8, fill: C.line, opacity: 0.5 }, g);
      TX(g, 648, 162, "GMM u_λ, K = 256 components,", { "font-size": 15, fill: C.ink });
      TX(g, 648, 184, "fitted by maximum likelihood (EM)", { "font-size": 15, fill: C.ink });
      TX(g, 648, 210, "on ~1M descriptors from many images", { "font-size": 13, fill: C.dim });
      TX(g, 630, 268, "The Fisher vector measures how a patch", { "font-size": 13, fill: C.dim });
      TX(g, 630, 288, "distribution deviates from this background.", { "font-size": 13, fill: C.dim });
      TX(g, 630, 322, "Gaussian per component, diagonal", { "font-size": 13, fill: C.dim });
      TX(g, 630, 342, "covariance → cheap per-dimension updates", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "patch grid step (px)" },
        { x: 480, c: C.teal, label: "PCA descriptor dims" },
        { x: 800, c: C.blue, label: "GMM components K" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          /* patches and dots are revealed in creation order via _d */
          var all = g.childNodes;
          for (i = 0; i < all.length; i++) {
            var n = all[i];
            if (n.tagName === "rect" && n._d != null) {
              n.setAttribute("opacity", e > 0.1 + n._d * 0.55 ? 0.85 : 0);
            } else if (n.tagName === "circle" && n._d != null) {
              n.setAttribute("opacity", e > 0.35 + n._d * 0.4 ? 0.8 : 0);
            }
          }
          ctr.set(["16", "64", e > 0.7 ? "256" : "…"]);
        }
      };
    });

  /* ============ scene 2 — soft assignment, background cancels ============ */
  step("Soft assignment γ replaces the hard nearest-word vote — and because the GMM is fitted by ML, the background part of an image cancels out of the gradient.",
    "∇λ E(x~u_λ) log u_λ(x) ≈ 0 at the ML optimum · so G ≈ ω · ∇λ Eq log u_λ(x)",
    function (g) {
      var x0 = 60, x1 = 900, base = 300;
      S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 - 34, base + 5, "x", { "font-size": 16, fill: C.dim, "font-style": "italic" });
      /* three background gaussians */
      var mus = [260, 480, 700], i, j, k;
      for (j = 0; j < 3; j++) {
        var pts = [];
        for (k = 0; k <= 60; k++) {
          var xx = lerp(x0 + 10 + j * 280, x0 + 250 + j * 280, k / 60);
          var yy = base - 120 * Math.exp(-Math.pow((xx - mus[j]) / 70, 2));
          pts.push(xx.toFixed(1) + "," + yy.toFixed(1));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: j === 1 ? C.teal : C.blue, "stroke-width": 2.2, opacity: 0.85 }, g);
        TX(g, mus[j], base - 132, j === 1 ? "component i: mean μᵢ, std σᵢ" : "component " + (j + 1), {
          "font-size": 14, fill: j === 1 ? C.teal : C.sub, "text-anchor": "middle"
        });
      }
      /* descriptor patches */
      var rnd = mulberry32(33), parts = [];
      for (i = 0; i < 46; i++) {
        var cx = x0 + 30 + rnd() * 810;
        var near = cx < 380 ? 0 : cx < 600 ? 1 : 2;
        if (rnd() < 0.25) near = Math.floor(rnd() * 3);
        parts.push({ x: cx, y: base - 18 - rnd() * 100, g: near, d: rnd() });
      }
      var dots = parts.map(function (p) {
        var c = S("circle", {
          cx: p.x, cy: p.y, r: 4, fill: p.g === 1 ? C.teal : p.g === 2 ? C.orange : C.blue, opacity: 0
        }, g);
        return c;
      });
      TX(g, 60, 110, "γₜ(i) = wᵢ uᵢ(xₜ) / Σⱼ wⱼ uⱼ(xₜ)", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 140, "every patch votes for every component, weighted by how well it fits — no hard decisions", { "font-size": 14, fill: C.sub });
      TX(g, 60, 372, "Background images (pure u_λ) contribute ≈ nothing: the ML-fitted background gradient vanishes,", { "font-size": 14, fill: C.dim });
      TX(g, 60, 392, "so the signature encodes deviation from the background, not the background itself.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "responsibilities per patch" },
        { x: 560, c: C.blue, label: "background gradient at ML fit" },
        { x: 840, c: C.orange, label: "hard votes (BoVW)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", e > 0.15 + parts[i].d * 0.5 ? 0.9 : 0);
          }
          ctr.set([
            e > 0.5 ? "K of them" : "…",
            e > 0.75 ? "≈ 0" : "…",
            e > 0.85 ? "1" : "…"
          ]);
        }
      };
    });

  /* ============ scene 3 — two gradient channels ============ */
  step("Two gradient channels per Gaussian — mean and variance — are averaged over the image and concatenated: 2KD = 32,768 dimensions.",
    "Gμ,i = (1/T√wᵢ) Σₜ γₜ(i)(xₜ−μᵢ)/σᵢ · Gσ,i = (1/T√(2wᵢ)) Σₜ γₜ(i)[(xₜ−μᵢ)²/σᵢ² − 1]",
    function (g) {
      var rnd = mulberry32(5), i;
      TX(g, 60, 116, "mean channel · Gμ — where patches sit vs each mean", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var barsMu = [], barsSd = [];
      for (i = 0; i < 48; i++) {
        var h1 = 12 + rnd() * 78;
        barsMu.push(S("rect", { x: 60 + i * 9, y: 210, width: 6, height: 0, rx: 1, fill: C.teal, opacity: 0.9 }, g));
        barsMu[i]._h = h1; barsMu[i]._d = rnd();
        var h2 = 8 + rnd() * 55;
        barsSd.push(S("rect", { x: 60 + i * 9, y: 210, width: 6, height: 0, rx: 1, fill: C.blue, opacity: 0.9 }, g));
        barsSd[i]._h = h2; barsSd[i]._d = rnd();
      }
      TX(g, 60, 226, "K = 256 columns × D = 64 dims", { "font-size": 13, fill: C.dim });

      TX(g, 60, 246, "variance channel · Gσ — how spread out the assignments are", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      /* second row of bars for sd channel: reuse by translating */
      for (i = 0; i < 48; i++) {
        barsSd[i].setAttribute("y", "210");
        barsSd[i].setAttribute("transform", "translate(0, 108)");
      }
      TX(g, 60, 344, "K = 256 columns × D = 64 dims", { "font-size": 13, fill: C.dim });

      /* concat arrow + vector */
      TX(g, 520, 300, "concat →", { "font-size": 17, fill: C.sub });
      var vcells = [];
      for (i = 0; i < 26; i++) {
        vcells.push(S("rect", {
          x: 620 + i * 10, y: 262 + (i % 2) * 26, width: 0, height: 20, rx: 2,
          fill: i < 13 ? C.teal : C.blue, opacity: 0.85
        }, g));
      }
      TX(g, 620, 344, "2KD = 2·256·64 = 32,768 dims", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 384, "K = 512 doubles the cost for “a few decimals” of accuracy — 256 is the sweet spot (§5.3).", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "mean-gradient dims KD" },
        { x: 520, c: C.blue, label: "variance-gradient dims KD" },
        { x: 790, c: C.orange, label: "final signature dims 2KD" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          var em = clamp(e * 2.2, 0, 1);
          for (i = 0; i < barsMu.length; i++) {
            var hm = barsMu[i]._h * ease(clamp(em * 1.4 - barsMu[i]._d * 0.4, 0, 1));
            barsMu[i].setAttribute("height", hm.toFixed(1));
            barsMu[i].setAttribute("y", (210 - hm).toFixed(1));
            var hs = barsSd[i]._h * ease(clamp(em * 1.4 - barsSd[i]._d * 0.4, 0, 1));
            barsSd[i].setAttribute("height", hs.toFixed(1));
            barsSd[i].setAttribute("y", (210 - hs).toFixed(1));
          }
          var ew = clamp(e * 2 - 0.5, 0, 1);
          var wmax = 260 / 26;
          for (i = 0; i < vcells.length; i++) {
            vcells[i].setAttribute("width", (wmax * 0.9 * ease(clamp(ew * 1.3 - (i / 26) * 0.3, 0, 1))).toFixed(1));
          }
          ctr.set([
            String(Math.round(16384 * em)),
            String(Math.round(16384 * em)),
            e > 0.9 ? "32,768" : String(Math.round(32768 * clamp(e * 2 - 0.5, 0, 1)))
          ]);
        }
      };
    });

  /* ============ scene 4 — the three fixes ============ */
  step("Three fixes, each measurable: power normalization un-sparsifies peaky coordinates, L2 normalization cancels the background fraction ω, and a spatial pyramid re-adds coarse geometry.",
    "Fig. 1 & Table 1 · VOC 2007 test AP, SIFT only: 47.9 → 54.2 (power) → 55.3 (+L2) → 58.3 (all three)",
    function (g) {
      /* panel A — power normalization */
      TX(g, 50, 112, "A · Power norm  sign(z)|z|^0.5", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 50, 134, "K=256 coords without it: one spike, rest ≈ 0", { "font-size": 13, fill: C.dim });
      var baseA = 300, barsA = [], i, k;
      for (i = 0; i < 36; i++) {
        barsA.push(S("rect", {
          x: 52 + i * 7.4, y: baseA, width: 5.6, height: 0, rx: 1, fill: C.teal, opacity: 0.9
        }, g));
      }
      S("line", { x1: 46, y1: baseA, x2: 320, y2: baseA, stroke: C.line, "stroke-width": 1.5 }, g);
      var noteA = TX(g, 50, 330, "", { "font-size": 13, fill: C.dim });
      TX(g, 50, 356, "α = 0.5 → dot products become informative again", { "font-size": 13, fill: C.dim });

      /* panel B — L2 normalization */
      TX(g, 380, 112, "B · L2 norm  G / ‖G‖₂", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 380, 134, "cancels ω, the background fraction", { "font-size": 13, fill: C.dim });
      S("rect", { x: 380, y: 180, width: 230, height: 26, rx: 4, fill: C.orange, opacity: 0.9 }, g);
      var normBar = S("rect", { x: 380, y: 180, width: 230, height: 26, rx: 4, fill: C.teal, opacity: 0.9 }, g);
      S("line", { x1: 460, y1: 172, x2: 460, y2: 214, stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 466, 168, "unit norm", { "font-size": 13, fill: C.sub });
      TX(g, 380, 248, "small object in cluttered scene: ‖G‖ big →", { "font-size": 13, fill: C.dim });
      TX(g, 380, 268, "dividing removes the penalty (+3.9 AP)", { "font-size": 13, fill: C.dim });
      TX(g, 380, 310, "order matters: power norm BEFORE L2", { "font-size": 13, fill: C.dim });

      /* panel C — spatial pyramid */
      TX(g, 670, 112, "C · Spatial pyramid", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 670, 134, "8 regions per image, each re-normalized", { "font-size": 13, fill: C.dim });
      S("rect", { x: 670, y: 152, width: 250, height: 150, rx: 6, fill: C.line, opacity: 0.4 }, g);
      var regs = [], j;
      function regRect(x, y, w, h, d) {
        regs.push(S("rect", {
          x: x, y: y, width: w, height: h, rx: 3, fill: "none",
          stroke: C.blue, "stroke-width": 1.6, opacity: 0
        }, g));
        regs[regs.length - 1]._d = d;
      }
      regRect(674, 156, 242, 142, 0);                    /* whole */
      regRect(674, 156, 242, 46, 1);                     /* bands */
      regRect(674, 204, 242, 46, 2);
      regRect(674, 252, 242, 46, 3);
      regRect(674, 156, 119, 69, 4);                     /* quadrants */
      regRect(797, 156, 119, 69, 5);
      regRect(674, 227, 119, 71, 6);
      regRect(797, 227, 119, 71, 7);
      var regTx = TX(g, 670, 330, "", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 670, 356, "concat 8 signatures → coarse geometry,", { "font-size": 13, fill: C.dim });
      TX(g, 670, 376, "no detection machinery (+2.4 AP)", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "power-norm exponent α" },
        { x: 480, c: C.orange, label: "AP gain, power norm alone" },
        { x: 800, c: C.blue, label: "pyramid regions per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          var ep = ease(clamp(e * 1.6, 0, 1));
          for (i = 0; i < barsA.length; i++) {
            var d = i - 17.5;
            var spike = 150 * Math.exp(-d * d / 1.4);
            var bell = 62 * Math.exp(-d * d / 110);
            var h = lerp(spike, bell, ep);
            barsA[i].setAttribute("height", h.toFixed(1));
            barsA[i].setAttribute("y", (baseA - h).toFixed(1));
            barsA[i].setAttribute("fill", ep > 0.6 ? C.teal : C.red);
          }
          noteA.textContent = ep > 0.85 ? "Fig. 1(d): the spike spreads into a bell" : "Fig. 1(c): 256 Gaussians, no power norm";
          var en = ease(clamp(e * 1.8 - 0.3, 0, 1));
          normBar.setAttribute("width", String(lerp(230, 80, en)));
          var ec = ease(clamp(e * 1.8 - 0.7, 0, 1));
          var shown = Math.floor(ec * 8.99);
          for (i = 0; i < regs.length; i++) regs[i].setAttribute("opacity", i < shown ? 0.95 : 0);
          regTx.textContent = shown > 0 ? shown + " / 8 regions outlined" : "";
          ctr.set([
            "α = 0.5",
            e > 0.5 ? "+6.3" : "…",
            e > 0.85 ? "8" : String(shown)
          ]);
        }
      };
    });

  /* ============ scene 5 — headline result ============ */
  step("Headline: the three fixes lift the Fisher vector from 47.9 to 60.3 AP on VOC 2007 — close to the best multi-channel systems with a plain linear SVM, trained in under a day on one CPU.",
    "Tables 1–4 · IFK 60.3 vs best-of-VOC07 59.4 · CalTech-256 47.9% @ n=60 · <1 day on one CPU for the whole system",
    function (g) {
      var data = [
        { lab: "baseline FK", v: 47.9, c: C.dim },
        { lab: "+power", v: 54.2, c: C.teal },
        { lab: "+L2", v: 51.8, c: C.blue },
        { lab: "all three", v: 58.3, c: C.orange },
        { lab: "+color", v: 60.3, c: C.teal }
      ];
      var base = 380, hmax = 215, i, bars = [], labs = [], vals = [];
      TX(g, 60, 112, "VOC 2007 test AP — the ablation, step by step", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 60, y1: base, x2: 660, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      /* reference line: best of VOC07 */
      var yref = base - 59.4 / 65 * hmax;
      S("line", { x1: 60, y1: yref, x2: 660, y2: yref, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "6 5", opacity: 0.8 }, g);
      TX(g, 64, yref - 8, "best of VOC07: 59.4", { "font-size": 13, fill: C.red });
      for (i = 0; i < data.length; i++) {
        var bx = 78 + i * 116;
        bars.push(S("rect", { x: bx, y: base, width: 84, height: 0, rx: 4, fill: data[i].c, opacity: 0.9 }, g));
        vals.push(TX(g, bx + 42, base - 10, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        labs.push(TX(g, bx + 42, base + 20, data[i].lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      }
      /* right column */
      var rx = 700;
      TX(g, rx, 150, "Why it matters:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, rx, 178, "60.3 AP ≥ best-of-VOC07 (59.4)", { "font-size": 14, fill: C.sub });
      TX(g, rx, 200, "with SIFT(+color) only and a", { "font-size": 13, fill: C.dim });
      TX(g, rx, 220, "linear classifier — no kernels,", { "font-size": 13, fill: C.dim });
      TX(g, rx, 240, "no detection machinery.", { "font-size": 13, fill: C.dim });
      TX(g, rx, 272, "CalTech-256: 34.7 → 47.9% as", { "font-size": 14, fill: C.sub });
      TX(g, rx, 292, "n_train goes 15 → 60 (Table 3).", { "font-size": 14, fill: C.sub });
      TX(g, rx, 324, "350K Flickr images trained in", { "font-size": 14, fill: C.sub });
      TX(g, rx, 344, "< 1 day on one CPU (Table 4).", { "font-size": 14, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 170, c: C.orange, label: "AP, SIFT only" },
        { x: 430, c: C.teal, label: "AP, SIFT + color" },
        { x: 690, c: C.blue, label: "test time per image" },
        { x: 880, c: C.red, label: "AP gain over baseline" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var h = data[i].v / 65 * hmax * ease(clamp(e * 1.6 - i * 0.12, 0, 1));
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (base - h).toFixed(1));
            vals[i].setAttribute("y", (base - h - 10).toFixed(1));
            vals[i].textContent = h > 8 ? String(data[i].v) : "";
          }
          ctr.set([
            e > 0.6 ? "58.3" : "…",
            e > 0.85 ? "60.3" : "…",
            e > 0.9 ? "190 ms" : "…",
            e > 0.9 ? "+10.4" : "…"
          ]);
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
    TX(svg, 40, 54, "Fisher vector: a scalable image signature", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Improving the Fisher Kernel for Large-Scale Image Classification — Perronnin, Sánchez & Mensink · ECCV 2010",
      { "font-size": 15, fill: C.sub });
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