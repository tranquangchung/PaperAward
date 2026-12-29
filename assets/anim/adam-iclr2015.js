/* How Adam keeps every step ≈ α — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/adam-iclr2015.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }


  /* ============ scene 1 — the toy gradient stream ============ */
  step("One weight sees gradients 1.0 → 0.5 → 0.25. Plain SGD shrinks its steps along with them.",
    "α = 0.001, β1 = 0.9, β2 = 0.999, ε = 1e−8 (paper defaults); gradients are toy numbers",
    function (g) {
      var G = [1.0, 0.5, 0.25], cx = [220, 480, 740], i;
      TX(g, 480, 124, "SGD takes Δ = −η·g — when the gradient falls 4×, the step falls with it",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var bars = [], labs = [], arrs = [], alabs = [], base = 292;
      for (i = 0; i < 3; i++) {
        var h = 104 * G[i];
        TX(g, cx[i], 158, "step " + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: cx[i] - 95, y1: base, x2: cx[i] + 95, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        bars.push(S("rect", { x: cx[i] - 30, y: base, width: 60, height: 0, rx: 4, fill: C.orange }, g));
        labs.push(TX(g, cx[i], base - h - 8, "g = " + G[i],
          { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        arrs.push(arrow(g, cx[i] - 90, 362, 130 * G[i], C.blue));
        alabs.push(TX(g, cx[i], 398, "SGD step ∝ g", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "learning rate α" },
        { x: 480, c: C.blue, label: "β1 (momentum decay)" },
        { x: 780, c: C.orange, label: "β2 (roughness decay)" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - k * 0.26) / 0.24, 0, 1));
            bars[k].setAttribute("height", 104 * G[k] * e);
            bars[k].setAttribute("y", base - 104 * G[k] * e);
            labs[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
            arrs[k].grow(e);
            alabs[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          ctr.set(["0.001", "0.9", "0.999"]);
        }
      };
    });

  /* ============ scene 2 — two running averages ============ */
  step("Adam keeps two running averages: of the gradient (m), and of its square (v).",
    "m ← 0.9·m + 0.1·g      v ← 0.999·v + 0.001·g²   — each gradient nudges the average 10% / 0.1%",
    function (g) {
      var mV = [0.1, 0.14, 0.151], vV = [0.001, 0.00125, 0.00131];
      var mL = ["0.1", "0.14", "0.151"], vL = ["0.001", "0.00125", "0.00131"];
      var base = 380, hMax = 170, bars = [], labs = [], i;
      function panel(x0, title, formula, color, vals, max, labels) {
        TX(g, x0 + 205, 142, title, { "font-size": 18, fill: color, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x0 + 205, 168, formula, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: x0 + 30, y1: base, x2: x0 + 380, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        for (var k = 0; k < 3; k++) {
          var h = hMax * vals[k] / max, bx = x0 + 75 + k * 110;
          bars.push({ el: S("rect", { x: bx, y: base, width: 56, height: 0, rx: 4, fill: color }, g), h: h });
          labs.push(TX(g, bx + 28, base - h - 10, labels[k],
            { "font-size": 15, fill: color, "text-anchor": "middle", opacity: 0 }));
          TX(g, bx + 28, base + 24, "t=" + (k + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        }
      }
      panel(40, "m — smoothed gradient", "an EMA with β1 = 0.9", C.blue, mV, 0.16, mL);
      panel(510, "v — smoothed gradient²", "an EMA with β2 = 0.999", C.orange, vV, 0.0014, vL);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "m after step 3" },
        { x: 480, c: C.orange, label: "v after step 3" },
        { x: 780, c: C.teal, label: "both start at" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 6; k++) {
            var e = ease(clamp((t * 6.6 - k) / 0.9, 0, 1));
            bars[k].el.setAttribute("height", bars[k].h * e);
            bars[k].el.setAttribute("y", base - bars[k].h * e);
            labs[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          ctr.set(["0.151", "0.00131", "0"]);
        }
      };
    });

  /* ============ scene 3 — bias correction ============ */
  step("But the averages start at 0 — early on they are badly too small. So divide by (1 − βᵗ).",
    "m̂ = m / (1 − β1ᵗ)      v̂ = v / (1 − β2ᵗ)   — at t = 1 that is exactly a ×10 and a ×1000 correction",
    function (g) {
      var mRaw = [0.1, 0.14, 0.151], mHat = [1.0, 0.74, 0.56];
      var cx = [200, 480, 760], base = 340, hMax = 175, i;
      var raw = [], hat = [], rawL = [], hatL = [];
      TX(g, 480, 126, "m̂ bars are the true scale of the gradient — raw m would be invisible here",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        TX(g, cx[i], 366, "t = " + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: cx[i] - 80, y1: base, x2: cx[i] + 80, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        var hr = hMax * mRaw[i], hh = hMax * mHat[i];
        raw.push(S("rect", { x: cx[i] - 58, y: base, width: 48, height: 0, rx: 4, fill: "#3d4956" }, g));
        rawL.push(TX(g, cx[i] - 34, base - hr - 8, String(mRaw[i]),
          { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        hat.push(S("rect", { x: cx[i] + 10, y: base, width: 48, height: 0, rx: 4, fill: C.teal }, g));
        hatL.push(TX(g, cx[i] + 34, base - hh - 8, "m̂ = " + mHat[i],
          { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      var x10 = TX(g, 288, 200, "×10", { "font-size": 20, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 480, 404, "same story for v: 0.001 → v̂ = 1.0, a ×1000 correction — so √v̂ ≈ 1 at the start",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "raw m at t = 1" },
        { x: 480, c: C.teal, label: "corrected m̂ at t = 1" },
        { x: 780, c: C.red, label: "correction at t = 1" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t * 4 - k) / 0.8, 0, 1));
            var hr = hMax * mRaw[k], hh = hMax * mHat[k];
            raw[k].setAttribute("height", hr * e);
            raw[k].setAttribute("y", base - hr * e);
            hat[k].setAttribute("height", hh * e);
            hat[k].setAttribute("y", base - hh * e);
            rawL[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
            hatL[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          x10.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
          ctr.set(["0.1", "1.0", "×10"]);
        }
      };
    });

  /* ============ scene 4 — the adaptive step ============ */
  step("The update divides by √v̂ — gradient magnitude cancels out, every step stays ≈ α.",
    "Δθ = −α · m̂ / (√v̂ + ε): with the toy gradients, the three steps are −0.001, −0.00093, −0.00084",
    function (g) {
      TX(g, 300, 132, "Δθ = −α · m̂ ⁄ (√v̂ + ε)",
        { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var G = [1.0, 0.5, 0.25], ratio = [1.0, 0.93, 0.84], stL = ["−0.001", "−0.00093", "−0.00084"];
      var cx = [140, 320, 500], arrs = [], labs = [], bars = [], i;
      for (i = 0; i < 3; i++) {
        var gh = 46 * G[i];
        bars.push(S("rect", { x: cx[i] - 21, y: 204 - gh, width: 42, height: gh, rx: 3, fill: C.orange, opacity: 0.45 }, g));
        TX(g, cx[i], 224, "g = " + G[i], { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        arrs.push(arrow(g, cx[i] - 85, 268, 170 * ratio[i], C.teal, 4));
        labs.push(TX(g, cx[i], 302, stL[i], { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 300, 348, "g fell 4× from step 1 to 3 — yet the steps barely moved",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 300, 376, "(toy numbers; α = 0.001 is the real default)",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* right: scale-invariance card */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 615, y: 118, width: 305, height: 252, rx: 12, fill: "#131a22", stroke: C.line }, card);
      TX(card, 767, 150, "scale invariance", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(card, 640, 190, "g", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var gh1 = [36, 18, 9], i2;
      for (i2 = 0; i2 < 3; i2++)
        S("rect", { x: 665 + i2 * 42, y: 226 - gh1[i2], width: 26, height: gh1[i2], rx: 3, fill: C.orange, opacity: 0.7 }, card);
      arrow(card, 645, 252, 235, C.teal, 3).grow(1);
      TX(card, 640, 296, "g ⁄ 4", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var gh2 = [9, 4.5, 2.5];
      for (i2 = 0; i2 < 3; i2++)
        S("rect", { x: 665 + i2 * 42, y: 332 - gh2[i2], width: 26, height: gh2[i2], rx: 2, fill: C.orange, opacity: 0.7 }, card);
      arrow(card, 645, 352, 235, C.teal, 3).grow(1);
      TX(g, 767, 396, "shrink every gradient 4× and m̂/√v̂ is unchanged",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "all three steps" },
        { x: 480, c: C.orange, label: "gradient change" },
        { x: 780, c: C.blue, label: "step change" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t * 3.4 - k) / 0.8, 0, 1));
            arrs[k].grow(e);
            labs[k].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          card.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
          ctr.set(["≈ α", "÷ 4", "≈ none"]);
        }
      };
    });

  /* ============ scene 5 — the toy numbers on one card ============ */
  step("Every toy number on one card.",
    "(toy numbers) — gradients and steps are toy; α = 0.001, β1 = 0.9, β2 = 0.999, ε = 1e−8 are the paper's defaults",
    function (g) {
      var cols = [80, 190, 310, 440, 570, 700, 850];
      var head = ["step", "g", "m", "v", "m̂", "v̂", "Δθ"];
      var rows = [
        ["1", "1.0", "0.1", "0.001", "1.0", "1.0", "−0.001"],
        ["2", "0.5", "0.14", "0.00125", "0.74", "0.62", "−0.00093"],
        ["3", "0.25", "0.151", "0.00131", "0.56", "0.44", "−0.00084"]
      ];
      var i, j;
      for (j = 0; j < 7; j++)
        TX(g, cols[j], 152, head[j], { "font-size": 16, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 55, y1: 166, x2: 905, y2: 166, stroke: C.line, "stroke-width": 1 }, g);
      var rowEls = [];
      for (i = 0; i < 3; i++) {
        var grp = S("g", { opacity: 0 }, g);
        for (j = 0; j < 7; j++)
          TX(grp, cols[j], 215 + i * 48, rows[i][j], {
            "font-size": 18, fill: j === 6 ? C.teal : C.ink, "text-anchor": "middle",
            "font-weight": j === 6 ? 700 : 400
          });
        S("line", { x1: 55, y1: 230 + i * 48, x2: 905, y2: 230 + i * 48, stroke: C.line, "stroke-width": 1, opacity: 0.5 }, grp);
        rowEls.push(grp);
      }
      TX(g, 480, 382, "Δθ = −α·m̂/(√v̂+ε): the gradient falls 4× while the step falls only 1.2×",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "gradient falls by" },
        { x: 480, c: C.teal, label: "step falls by" },
        { x: 780, c: C.blue, label: "because it uses" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++)
            rowEls[k].setAttribute("opacity", ease(clamp((t * 4.2 - k) / 0.9, 0, 1)));
          ctr.set(["4×", "1.2×", "m̂ / √v̂"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("Across the paper's experiments, Adam matches or beats every baseline.",
    "Figures 1–4: MNIST · IMDB bag-of-words · MNIST MLP · CIFAR-10 CNN · bias-correction ablation",
    function (g) {
      /* left: cost-vs-iteration curves (schematic of Figures 1-4) */
      TX(g, 265, 128, "MNIST MLP — training cost vs iterations",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 70, y1: 360, x2: 470, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 70, y1: 150, x2: 70, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 470, 384, "iterations →", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      TX(g, 76, 152, "cost ↓", { "font-size": 15, fill: C.dim });
      function curve(k, color) {
        var d = "", xi, y;
        for (xi = 0; xi <= 1.0001; xi += 0.02) {
          y = 165 + 185 * (1 - Math.exp(-k * xi));
          d += (xi === 0 ? "M" : "L") + (70 + xi * 395).toFixed(1) + " " + y.toFixed(1);
        }
        var p = S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3, "stroke-linecap": "round" }, g);
        var L = p.getTotalLength();
        p.setAttribute("stroke-dasharray", L);
        return p;
      }
      var pA = curve(7, C.teal), pS = curve(2.6, C.blue), pF = curve(0.75, C.red);
      /* legend under the right-hand rows (x=40 legend would hit the counters) */
      var lx = 520, li = [
        { c: C.teal, label: "Adam" }, { c: C.blue, label: "SGD" }, { c: C.red, label: "SFO, 5–10× slower" }
      ];
      for (var li2 = 0; li2 < li.length; li2++) {
        S("rect", { x: lx, y: 390, width: 13, height: 13, rx: 3, fill: li[li2].c }, g);
        TX(g, lx + 19, 401, li[li2].label, { "font-size": 15 });
        lx += 19 + li[li2].label.length * 7.6 + 26;
      }
      /* right: outcome rows */
      var items = [
        [C.teal, "MNIST MLP: faster than every baseline"],
        [C.blue, "IMDB sparse: matches Adagrad, far beats SGD"],
        [C.orange, "CIFAR-10 CNN: beats Adagrad, marginal gain over SGD"],
        [C.red, "Ablation: without bias correction, β2≈1 diverges"],
        [C.dim, "MNIST logistic: matches SGD-Nesterov"]
      ];
      var els = [], i;
      for (i = 0; i < items.length; i++) {
        var y = 165 + i * 50;
        els.push(S("rect", { x: 520, y: y - 13, width: 14, height: 14, rx: 3, fill: items[i][0], opacity: 0 }, g));
        els.push(TX(g, 546, y, items[i][1], { "font-size": 16, fill: C.ink, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "experiments" },
        { x: 480, c: C.orange, label: "datasets" },
        { x: 780, c: C.blue, label: "Adam vs baselines" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          pA.setAttribute("stroke-dashoffset", pA.getTotalLength() * (1 - clamp(e * 1.5, 0, 1)));
          pS.setAttribute("stroke-dashoffset", pS.getTotalLength() * (1 - clamp(e * 1.5 - 0.1, 0, 1)));
          pF.setAttribute("stroke-dashoffset", pF.getTotalLength() * (1 - clamp(e * 1.5 - 0.2, 0, 1)));
          for (var k = 0; k < items.length; k++) {
            var on = ease(clamp((t * 5 - k) / 0.8, 0, 1));
            els[k * 2].setAttribute("opacity", on);
            els[k * 2 + 1].setAttribute("opacity", on);
          }
          ctr.set(["5", "4", "win or tie"]);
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
    TX(svg, 40, 54, "How Adam keeps every step ≈ α", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two running averages, a bias correction, and one divide that makes step size ignore gradient scale.", { "font-size": 17, fill: C.sub });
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