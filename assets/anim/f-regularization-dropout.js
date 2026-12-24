/* Regularization, weight decay & dropout — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-regularization-dropout.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  /* ============ scene 1 — overfitting vs generalization ============ */
  step("Overfitting: the model memorizes noise. Regularization keeps it smooth.",
    "toy: 8 noisy points — the wiggly curve nails every one, the smooth curve ignores the noise",
    function (g) {
      var base = [[140, 300], [240, 258], [340, 234], [440, 230], [540, 252], [640, 292], [740, 330], [840, 352]];
      var noise = [0, -38, 26, -22, 42, -30, 16, -26], i;
      var pts = base.map(function (p, k) { return [p[0], p[1] + noise[k]]; });
      S("line", { x1: 100, y1: 390, x2: 890, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 100, y1: 130, x2: 100, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 96, 122, "y", { "font-size": 15, fill: C.dim });
      TX(g, 894, 396, "x", { "font-size": 15, fill: C.dim });
      function path(arr) {
        return "M" + arr.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
      }
      var smooth = S("path", { d: path(base), fill: "none", stroke: C.teal, "stroke-width": 4, "stroke-linecap": "round", opacity: 0 }, g);
      var wig = S("path", { d: path(pts), fill: "none", stroke: C.red, "stroke-width": 3, "stroke-linecap": "round", "stroke-dasharray": "2600", opacity: 0 }, g);
      var dots = pts.map(function (p) {
        return S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.orange, opacity: 0 }, g);
      });
      var l1 = TX(g, 560, 170, "wiggly curve: memorizes every point", { "font-size": 17, fill: C.red, opacity: 0 });
      var l2 = TX(g, 430, 300, "smooth curve: learns the trend", { "font-size": 17, fill: C.teal, opacity: 0 });
      TX(g, 140, 160, "(toy data — noise is random scatter around a trend)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "noisy data points" },
        { x: 480, c: C.red, label: "memorizing curve" },
        { x: 780, c: C.teal, label: "generalizing curve" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.3, 0, 1));
          wig.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          wig.setAttribute("stroke-dashoffset", 2600 * (1 - clamp(e * 2 - 0.6, 0, 1)));
          smooth.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          l1.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["8", e > 0.6 ? "fit = perfect" : "…", e > 0.9 ? "gap small" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the dropout mask ============ */
  step("Training: each step drops random units and scales the survivors by 1/p.",
    "toy: p = 0.5, mask [1,0,1,1,0] — dropped units are dead for this step, survivors contribute double",
    function (g) {
      function row(y, mask, label, scaleLabels) {
        var xs = [], i;
        TX(g, 120, y - 52, label, { "font-size": 18, "font-weight": 700, fill: C.ink });
        for (i = 0; i < 5; i++) xs.push(200 + i * 130);
        var els = [];
        for (i = 0; i < 5; i++) {
          var kept = mask[i] === 1;
          var col = kept ? C.teal : C.grey;
          S("circle", { cx: xs[i], cy: y, r: 34, fill: "#1a222c", stroke: col, "stroke-width": 3 }, g);
          var t1 = TX(g, xs[i], y + 6, kept ? "u" + (i + 1) : "✕", {
            "font-size": 20, "font-weight": 700, fill: kept ? C.ink : C.red, "text-anchor": "middle"
          });
          if (scaleLabels && kept) {
            TX(g, xs[i], y + 62, "×2", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
          }
          if (scaleLabels && !kept) {
            TX(g, xs[i], y + 62, "off", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
          }
          els.push(t1);
        }
        /* output node */
        S("circle", { cx: 800, cy: y, r: 34, fill: "#1a222c", stroke: C.blue, "stroke-width": 3 }, g);
        TX(g, 800, y + 6, "y", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        for (i = 0; i < 5; i++) {
          S("line", {
            x1: xs[i] + 34, y1: y, x2: 766, y2: y,
            stroke: mask[i] === 1 ? C.teal : C.line, "stroke-width": mask[i] === 1 ? 2.5 : 1,
            "stroke-dasharray": mask[i] === 1 ? "none" : "4 6"
          }, g);
        }
        return els;
      }
      row(210, [1, 0, 1, 1, 0], "training step — random mask", true);
      row(350, [1, 1, 1, 1, 1], "test time — every unit fires, no scaling", false);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "units kept (of 5)" },
        { x: 480, c: C.red, label: "units dropped" },
        { x: 780, c: C.orange, label: "survivor scale" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "3" : "…", e > 0.35 ? "2" : "…", e > 0.5 ? "1/p = 2" : "…"]);
        }
      };
    });

  /* ============ scene 3 — the toy computation ============ */
  step("Same toy numbers: every mask gives a different y — but the average matches test time.",
    "w = [0.5, −1.0, 2.0], z = [1, 2, 3]; mask [1,0,1] → y = 1 + 0 + 12 = 13; mean of 8 masks = 4.5",
    function (g) {
      var contrib = [
        { name: "u1 kept", v: 1.0, c: C.teal },
        { name: "u2 dropped", v: 0, c: C.grey },
        { name: "u3 kept", v: 12.0, c: C.teal }
      ], x0 = 150, base = 360, bw = 64, gap = 40, i;
      TX(g, 90, 150, "mask [1,0,1], scaled by 1/p = 2:", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var bx = x0 + i * (bw + gap);
        bars.push(S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: contrib[i].c }, g));
        labs.push(TX(g, bx + bw / 2, base - 10, contrib[i].v.toFixed(0), {
          "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0
        }));
        TX(g, bx + bw / 2, base + 26, contrib[i].name, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: x0 - 20, y1: base, x2: x0 + 3 * (bw + gap), y2: base, stroke: C.line, "stroke-width": 1 }, g);
      /* right: all 8 masks */
      var masks = [["000", 0], ["001", 12], ["010", -4], ["011", 8], ["100", 1], ["101", 13], ["110", -3], ["111", 9]];
      TX(g, 560, 150, "all 8 masks → y:", { "font-size": 16, fill: C.sub });
      var rows = [];
      for (i = 0; i < 8; i++) {
        var col = i < 4 ? 0 : 1, rr = i % 4;
        rows.push(TX(g, 560 + col * 190, 182 + rr * 30, "m=" + masks[i][0] + "   y=" + masks[i][1], {
          "font-size": 16, "font-family": "monospace", fill: masks[i][1] === 13 ? C.teal : C.sub, opacity: 0
        }));
      }
      var avg = TX(g, 655, 340, "average = 4.5  =  full y", { "font-size": 21, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 560, 372, "train expectation = test behaviour ✓", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "this mask's y" },
        { x: 480, c: C.orange, label: "average over masks" },
        { x: 780, c: C.blue, label: "full y (no dropout)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3.4 - i2, 0, 1);
            bars[i2].setAttribute("height", contrib[i2].v / 12 * 170 * on);
            bars[i2].setAttribute("y", base - contrib[i2].v / 12 * 170 * on);
            labs[i2].setAttribute("opacity", on > 0.7 ? 1 : 0);
          }
          for (i2 = 0; i2 < 8; i2++) rows[i2].setAttribute("opacity", clamp(e * 2.4 - 0.8 - i2 * 0.08, 0, 1));
          avg.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.5 ? "13" : "…", e > 0.8 ? "4.5" : "…", e > 0.9 ? "4.5" : "…"]);
        }
      };
    });

  /* ============ scene 4 — weight decay ============ */
  step("Weight decay: even with zero loss gradient, weights shrink every step.",
    "toy: w₀ = 1.0, η = 0.1, λ = 0.5 → each step multiplies w by (1 − ηλ) = 0.95",
    function (g) {
      var vals = [1.0, 0.95, 0.9025, 0.8574], base = 380, i;
      TX(g, 120, 150, "w ← w − η(∇L + λw);  here ∇L = 0, so w ← w × 0.95", { "font-size": 17, "font-family": "monospace", fill: C.sub });
      TX(g, 120, 180, "the model is pushed toward small, simple weights", { "font-size": 16, fill: C.dim });
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        var bx = 180 + i * 180;
        bars.push(S("rect", { x: bx, y: base, width: 90, height: 0, rx: 6, fill: i === 0 ? C.blue : C.purple }, g));
        labs.push(TX(g, bx + 45, base - 12, vals[i].toFixed(3), {
          "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0
        }));
        TX(g, bx + 45, base + 24, "step " + i, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 140, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var arrow = TX(g, 640, 250, "→ smaller weights = simpler model", { "font-size": 17, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "starting weight" },
        { x: 480, c: C.purple, label: "weight after 3 steps" },
        { x: 780, c: C.orange, label: "shrink factor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 3.2 - i2, 0, 1);
            bars[i2].setAttribute("height", vals[i2] * 170 * on);
            bars[i2].setAttribute("y", base - vals[i2] * 170 * on);
            labs[i2].setAttribute("opacity", on > 0.7 ? 1 : 0);
          }
          arrow.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set(["1.000", e > 0.8 ? "0.857" : "…", "×0.95"]);
        }
      };
    });

  /* ============ scene 5 — the big picture ============ */
  step("Dropout trains many sub-networks at once; test time runs the whole ensemble.",
    "each step a different random subset of units fires — no neuron can become a specialist",
    function (g) {
      function rowOf(y, mask, label, color) {
        TX(g, 110, y + 26, label, { "font-size": 16, fill: C.sub });
        for (var i = 0; i < 6; i++) {
          var on = mask[i] === 1;
          S("rect", {
            x: 280 + i * 70, y: y, width: 46, height: 46, rx: 8,
            fill: on ? color : "#1a222c", stroke: on ? color : C.line, "stroke-width": 2
          }, g);
          if (!on) TX(g, 303 + i * 70, y + 30, "✕", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
        }
      }
      rowOf(150, [1, 0, 1, 1, 0, 1], "train step 1", C.teal);
      rowOf(215, [0, 1, 1, 0, 1, 1], "train step 2", C.teal);
      rowOf(280, [1, 1, 0, 1, 1, 0], "train step 3", C.teal);
      rowOf(360, [1, 1, 1, 1, 1, 1], "test time", C.blue);
      TX(g, 760, 176, "different units", { "font-size": 16, fill: C.dim });
      TX(g, 760, 200, "each step —", { "font-size": 16, fill: C.dim });
      TX(g, 760, 224, "an ensemble", { "font-size": 16, fill: C.dim });
      TX(g, 760, 248, "in training", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "sub-networks trained" },
        { x: 480, c: C.blue, label: "units at test time" },
        { x: 780, c: C.orange, label: "expectation stays" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "many" : "…", e > 0.7 ? "6 / 6" : "…", e > 0.85 ? "4.5 ✓" : "…"]);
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
    TX(svg, 40, 54, "How regularization keeps models honest", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dropout zeroes random units; weight decay shrinks weights — both fight overfitting.", { "font-size": 17, fill: C.sub });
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