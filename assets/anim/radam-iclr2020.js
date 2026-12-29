/* Rectified Adam (ICLR 2020) — Liu et al. (arXiv:1908.03265).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/radam-iclr2020.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* loss curve helper: polyline revealed left→right by ease(t) */
  function curve(g, x0, y0, w, yOf, fn, color, dash) {
    var N = 60, pts = [];
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      pts.push((x0 + u * w).toFixed(1) + "," + yOf(fn(u)).toFixed(1));
    }
    var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: color,
      "stroke-width": 3, "stroke-dasharray": dash || "" }, g);
    return {
      el: pl,
      show: function (e) {
        var n = Math.max(2, Math.ceil((N + 1) * clamp(e, 0, 1)));
        pl.setAttribute("points", pts.slice(0, n).join(" "));
      }
    };
  }

  /* ---------- scene 1: story — Adam stalls, warmup fixes it ---------- */
  step("Adam stalls at 10; warmup fixes it",
    "Fig 1, IWSLT'14 De-En Transformer: Adam stalls; warmup or RAdam drop below 3.",
    function (g) {
      panel(g, 60, 110, 840, 330, { title: "Training loss vs iteration (schematic of Fig. 1)" });
      var ax = S("g", {}, g);
      S("line", { x1: 120, y1: 400, x2: 872, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 120, y1: 158, x2: 120, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      function yOf(l) { return 400 - l * 22; }
      TX(ax, 98, yOf(10) + 5, "10", { "font-size": 13, "text-anchor": "end" });
      TX(ax, 98, yOf(5) + 5, "5", { "font-size": 13, "text-anchor": "end" });
      TX(ax, 98, yOf(0) + 5, "0", { "font-size": 13, "text-anchor": "end" });
      TX(ax, 128, 152, "loss", { "font-size": 13 });
      TX(ax, 496, 432, "iterations", { "font-size": 13, "text-anchor": "middle" });
      var cAdam = curve(g, 120, 400, 740, yOf,
        function (u) { return 10.6 - 1.1 * Math.pow(u, 0.6); }, C.red);
      var cWarm = curve(g, 120, 400, 740, yOf,
        function (u) { return 2.7 + 7.9 * Math.exp(-4.5 * u); }, C.blue);
      var cRadam = curve(g, 120, 400, 740, yOf,
        function (u) { return 2.5 + 8.0 * Math.exp(-5.2 * u); }, C.teal);
      /* legend in the empty bottom-right strip (curves end near y 345) */
      var lg = S("g", {}, g);
      var items = [[C.red, "Adam", 500], [C.blue, "Adam + warmup", 600], [C.teal, "RAdam", 770]];
      for (var i = 0; i < 3; i++) {
        S("line", { x1: items[i][2], y1: 372, x2: items[i][2] + 26, y2: 372, stroke: items[i][0], "stroke-width": 3 }, lg);
        TX(lg, items[i][2] + 32, 377, items[i][1], { "font-size": 14, fill: C.sub });
      }
      var tk = TX(g, 480, 470, "Warmup hides the problem in the first few updates; RAdam measures and removes it.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      tk.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t / 0.8);
          cAdam.show(e); cWarm.show(e); cRadam.show(e);
          tk.setAttribute("opacity", ease((t - 0.82) / 0.18));
        }
      };
    });

  /* ---------- scene 2: diagnosis — variance of ψ, two blunt fixes ---------- */
  step("Two fixes, one culprit: variance",
    "Adam-2k freezes ψ for 2000 iters; Adam-eps raises ε to 1e-4 — both repair the early collapse.",
    function (g) {
      panel(g, 60, 110, 420, 330, { title: "Adam's rate from one sample" });
      eqLine(g, 84, 172, [
        { t: "ψ = 1 / √(v" }, { t: "t", m: "sub" }, { t: ")" }
      ], { "font-size": 17 });
      TX(g, 84, 200, "t = 1: window holds a single gradient", { "font-size": 14 });
      TX(g, 84, 222, "→ ψ jumps around wildly", { "font-size": 14, fill: C.red });
      /* histogram: mass collapses to tiny |g| within 10 updates (Fig 2) */
      var hg = S("g", {}, g);
      var x0 = 88, bw = 26, gap = 8, base = 396;
      var bars = [];
      for (var i = 0; i < 10; i++) {
        bars.push({
          x0: x0 + i * (bw + gap),
          h0: 26 + 66 * pr(i + 3),
          x1: x0 + i * 9,
          h1: i === 0 ? 108 : (i === 1 ? 66 : (i === 2 ? 34 : 4))
        });
      }
      for (var i = 0; i < 10; i++) {
        var r = S("rect", { x: bars[i].x0, y: base, width: bw, height: 0, rx: 2,
          fill: i < 3 ? C.red : C.blue, opacity: 0.85 }, hg);
        bars[i].r = r;
      }
      S("line", { x1: 84, y1: base, x2: 460, y2: base, stroke: C.line, "stroke-width": 1.5 }, hg);
      var hlab = TX(g, 270, 424, "|g| histogram (Fig 2): mass collapses to tiny values",
        { "font-size": 13, "text-anchor": "middle" });
      hlab.setAttribute("opacity", 0);

      panel(g, 500, 110, 400, 330, { title: "Two blunt fixes" });
      var c1 = S("g", {}, g);
      S("rect", { x: 520, y: 158, width: 360, height: 76, rx: 8, fill: "#101720", stroke: C.line }, c1);
      TX(c1, 536, 184, "Adam-2k", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(c1, 536, 206, "freeze ψ except first 2000 iters:", { "font-size": 14 });
      TX(c1, 536, 226, "histogram recovers → damage is early", { "font-size": 14 });
      var c2 = S("g", {}, g);
      S("rect", { x: 520, y: 250, width: 360, height: 76, rx: 8, fill: "#101720", stroke: C.line }, c2);
      TX(c2, 536, 276, "Adam-eps", { "font-size": 15, "font-weight": 700, fill: C.blue });
      eqLine(c2, 536, 298, [
        { t: "ε: 10" }, { t: "−8", m: "sup" }, { t: " → 10" }, { t: "−4", m: "sup" },
        { t: " smooths ψ" }
      ], { "font-size": 14, fill: C.sub });
      TX(c2, 536, 320, "repairs the rate — but biases it", { "font-size": 14 });
      var cc = S("g", {}, g);
      var ar = sarr(g, 700, 336, 700, 368, C.teal);
      S("rect", { x: 520, y: 372, width: 360, height: 52, rx: 8, fill: "#12231e", stroke: C.teal }, cc);
      TX(cc, 700, 404, "both target Var[ψ] in the first steps",
        { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      c1.setAttribute("opacity", 0); c2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease((t - 0.25) / 0.5);
          for (var i = 0; i < 10; i++) {
            var b = bars[i];
            var h = lerp(b.h0, b.h1, e);
            var x = lerp(b.x0, b.x1, e);
            b.r.setAttribute("x", x);
            b.r.setAttribute("y", base - h);
            b.r.setAttribute("height", Math.max(2, h));
          }
          hlab.setAttribute("opacity", ease((t - 0.3) / 0.3));
          c1.setAttribute("opacity", ease((t - 0.5) / 0.15));
          c2.setAttribute("opacity", ease((t - 0.65) / 0.15));
          ar.grow(ease((t - 0.78) / 0.12));
          cc.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });  /* ---------- scene 3: theory — ρt ramp and the variance blow-up ---------- */
  step("The clock: ρt creeps up from 1",
    "β2 = 0.999 → ρ∞ = 1999, but ρ1 = 1: the first updates average only a handful of noisy gradients.",
    function (g) {
      panel(g, 60, 110, 560, 330, { title: "ρt: effective window of the second moment" });
      var ax = S("g", {}, g);
      S("line", { x1: 120, y1: 400, x2: 588, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 120, y1: 160, x2: 120, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      TX(ax, 108, 404, "1", { "font-size": 13, "text-anchor": "end" });
      TX(ax, 108, 200, "ρ∞ = 1999", { "font-size": 13, "text-anchor": "end" });
      TX(ax, 354, 432, "iteration t", { "font-size": 13, "text-anchor": "middle" });
      /* rho curve: slow start, saturates at rho_inf */
      function yOf(r) { return 400 - (r / 1999) * 220; }
      var cr = curve(g, 120, 400, 460, yOf,
        function (u) { return 1 + 1998 * Math.pow(u, 3); }, C.teal);
      /* danger line at rho = 4 */
      var y4 = yOf(4);
      var dl = S("line", { x1: 120, y1: y4, x2: 588, y2: y4, stroke: C.red,
        "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      var dlab = TX(g, 584, y4 - 8, "ρt ≤ 4: variance explodes",
        { "font-size": 13, fill: C.red, "text-anchor": "end" });
      dl.setAttribute("opacity", 0); dlab.setAttribute("opacity", 0);
      /* marker at rho = 500, label in the empty upper-left with a leader */
      var mk = S("g", {}, g);
      S("circle", { cx: 480, cy: yOf(500), r: 5, fill: C.orange }, mk);
      S("line", { x1: 452, y1: 240, x2: 474, y2: 336, stroke: C.orange,
        "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0.7 }, mk);
      var mlab = TX(g, 140, 232, "Var at ρt = 5 is >100× Var at ρt = 500",
        { "font-size": 13, fill: C.orange });
      mk.setAttribute("opacity", 0); mlab.setAttribute("opacity", 0);

      panel(g, 640, 110, 260, 330, { title: "First-order variance" });
      var f1 = S("g", {}, g);
      eqLine(f1, 660, 176, [
        { t: "Var[ψ] ≈ ρ" }, { t: "t", m: "sub" }
      ], { "font-size": 16 });
      S("line", { x1: 660, y1: 186, x2: 880, y2: 186, stroke: C.sub, "stroke-width": 1.5 }, f1);
      eqLine(f1, 660, 208, [
        { t: "2(ρ" }, { t: "t", m: "sub" }, { t: "−2)(ρ" }, { t: "t", m: "sub" }, { t: "−4)σ²" }
      ], { "font-size": 16 });
      var f2 = S("g", {}, g);
      TX(f2, 660, 250, "ρt → 4:  denominator → 0", { "font-size": 14, fill: C.red });
      TX(f2, 660, 274, "ρt → ρ∞: stable, minimal", { "font-size": 14, fill: C.teal });
      var f3 = S("g", {}, g);
      TX(f3, 660, 316, "So don't adapt while", { "font-size": 14 });
      TX(f3, 660, 338, "the window is too short —", { "font-size": 14 });
      TX(f3, 660, 360, "that is exactly RAdam's gate.", { "font-size": 14, fill: C.ink });
      f2.setAttribute("opacity", 0); f3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          cr.show(ease(t / 0.7));
          var e1 = ease((t - 0.5) / 0.15);
          dl.setAttribute("opacity", e1); dlab.setAttribute("opacity", e1);
          var e2 = ease((t - 0.68) / 0.15);
          mk.setAttribute("opacity", e2); mlab.setAttribute("opacity", e2);
          f2.setAttribute("opacity", ease((t - 0.6) / 0.15));
          f3.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  /* ---------- scene 4: algorithm — the variance gate ---------- */
  step("RAdam = Adam with a variance gate",
    "Algorithm 2: while ρt ≤ 4 use plain momentum; past it, rescale the rate by rt.",
    function (g) {
      panel(g, 60, 110, 840, 330);
      /* top box */
      var a = S("g", {}, g);
      S("rect", { x: 350, y: 146, width: 260, height: 44, rx: 8, fill: "#101720", stroke: C.line }, a);
      TX(a, 480, 174, "m̂t ,  l t ,  ρt  (as in Adam)",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      /* diamond */
      var d = S("g", {}, g);
      S("path", { d: "M480 226 L560 268 L480 310 L400 268 Z", fill: "#101720", stroke: C.orange, "stroke-width": 1.5 }, d);
      TX(d, 480, 274, "ρt > 4 ?", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var sA = sarr(g, 480, 190, 480, 222, C.sub);
      /* no branch (left) */
      var nl = S("g", {}, g);
      var sL = sarr(g, 400, 268, 300, 330, C.blue);
      S("rect", { x: 100, y: 336, width: 300, height: 58, rx: 8, fill: "#101720", stroke: C.blue }, nl);
      TX(nl, 250, 358, "plain bias-corrected momentum", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      eqLine(nl, 250, 382, [
        { t: "θ ← θ − α m̂" }, { t: "t", m: "sub" }
      ], { "font-size": 15, "text-anchor": "middle" });
      var nlbl = TX(g, 340, 246, "no", { "font-size": 14, fill: C.blue });
      /* yes branch (right) */
      var yr = S("g", {}, g);
      var sR = sarr(g, 560, 268, 660, 330, C.teal);
      S("rect", { x: 540, y: 336, width: 320, height: 58, rx: 8, fill: "#12231e", stroke: C.teal }, yr);
      TX(yr, 700, 358, "rectified adaptive step", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      eqLine(yr, 700, 382, [
        { t: "θ ← θ − α r" }, { t: "t", m: "sub" }, { t: " m̂" }, { t: "t", m: "sub" }, { t: " l" }, { t: "t", m: "sub" }
      ], { "font-size": 15, "text-anchor": "middle" });
      var ylbl = TX(g, 600, 246, "yes", { "font-size": 14, fill: C.teal });
      /* r_t formula under the yes box */
      var rf = S("g", {}, g);
      eqLine(rf, 540, 424, [
        { t: "r" }, { t: "t", m: "sub" }, { t: " = √[(ρ" }, { t: "t", m: "sub" }, { t: "−4)(ρ" }, { t: "t", m: "sub" },
        { t: "−2)ρ∞ / ((ρ∞−4)(ρ∞−2)ρ" }, { t: "t", m: "sub" }, { t: ")]" }
      ], { "font-size": 13, fill: C.sub });
      /* degeneracy note bottom-left */
      var dn = TX(g, 100, 424, "β2 ≤ 0.6  ⇒  ρ∞ ≤ 4:  RAdam = SGD + momentum",
        { "font-size": 13, fill: C.dim });
      nl.setAttribute("opacity", 0); yr.setAttribute("opacity", 0);
      rf.setAttribute("opacity", 0); dn.setAttribute("opacity", 0);
      return {
        update: function (t) {
          sA.grow(ease(t / 0.2));
          var eL = ease((t - 0.25) / 0.2);
          sL.grow(eL); nl.setAttribute("opacity", eL); nlbl.setAttribute("opacity", eL);
          var eR = ease((t - 0.45) / 0.2);
          sR.grow(eR); yr.setAttribute("opacity", eR); ylbl.setAttribute("opacity", eR);
          rf.setAttribute("opacity", ease((t - 0.62) / 0.15));
          dn.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });  /* ---------- scene 5: results — BLEU vs tuned warmup ---------- */
  step("RAdam matches tuned warmup on NMT",
    "Table 2: fairseq Transformer; Adam gets a 4000-update warmup, RAdam gets none.",
    function (g) {
      panel(g, 60, 110, 840, 330, { title: "NMT BLEU — Adam + warmup vs RAdam (Table 2)" });
      var ax = S("g", {}, g);
      S("line", { x1: 100, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      function yOf(b) { return 400 - (b - 26) * 26; }
      var groups = [
        { x: 190, name: "IWSLT'14 De-En", a: 34.66, r: 34.76 },
        { x: 450, name: "IWSLT'14 En-De", a: 28.56, r: 28.48 },
        { x: 710, name: "WMT'16 En-De", a: 27.03, r: 27.27 }
      ];
      var bars = [], labs = [];
      for (var i = 0; i < 3; i++) {
        var gr = groups[i];
        var bA = S("rect", { x: gr.x, y: 400, width: 66, height: 0, rx: 4, fill: C.blue }, g);
        var bR = S("rect", { x: gr.x + 80, y: 400, width: 66, height: 0, rx: 4, fill: C.teal }, g);
        bars.push([bA, bR]);
        var lA = TX(g, gr.x + 33, yOf(gr.a) - 8, gr.a.toFixed(2),
          { "font-size": 13, "text-anchor": "middle", fill: C.blue });
        var lR = TX(g, gr.x + 113, yOf(gr.r) - 8, gr.r.toFixed(2),
          { "font-size": 13, "text-anchor": "middle", fill: C.teal });
        labs.push([lA, lR]);
        TX(ax, gr.x + 73, 424, gr.name, { "font-size": 13, "text-anchor": "middle" });
      }
      var lg = S("g", {}, g);
      S("rect", { x: 640, y: 152, width: 14, height: 14, rx: 3, fill: C.blue }, lg);
      TX(lg, 660, 164, "Adam + warmup", { "font-size": 13, fill: C.sub });
      S("rect", { x: 790, y: 152, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
      TX(lg, 810, 164, "RAdam", { "font-size": 13, fill: C.sub });
      var tk = TX(g, 480, 470, "No warmup schedule needed — the variance gate does the same job.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      tk.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease((t - 0.15 - i * 0.15) / 0.3);
            var gr = groups[i];
            bars[i][0].setAttribute("height", Math.max(0, (400 - yOf(gr.a)) * e));
            bars[i][0].setAttribute("y", 400 - (400 - yOf(gr.a)) * e);
            bars[i][1].setAttribute("height", Math.max(0, (400 - yOf(gr.r)) * e));
            bars[i][1].setAttribute("y", 400 - (400 - yOf(gr.r)) * e);
            labs[i][0].setAttribute("opacity", e > 0.95 ? 1 : 0);
            labs[i][1].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          tk.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  /* ---------- scene 6: headline — robust across learning rates ---------- */
  step("Headline: robust without warmup",
    "RAdam wins Table 1 vision tasks and stays flat across learning rates 0.1 → 0.003.",
    function (g) {
      panel(g, 60, 110, 560, 330, { title: "CIFAR10 vs learning rate (Figs 6–7, schematic)" });
      var ax = S("g", {}, g);
      S("line", { x1: 120, y1: 410, x2: 588, y2: 410, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 120, y1: 200, x2: 120, y2: 410, stroke: C.line, "stroke-width": 1.5 }, ax);
      TX(ax, 108, 414, "86", { "font-size": 12, "text-anchor": "end" });
      TX(ax, 108, 312, "89", { "font-size": 12, "text-anchor": "end" });
      TX(ax, 108, 210, "92", { "font-size": 12, "text-anchor": "end" });
      TX(ax, 354, 434, "learning rate (log)", { "font-size": 13, "text-anchor": "middle" });
      TX(ax, 128, 196, "top-1 %", { "font-size": 13 });
      function yOf(acc) { return 410 - (acc - 86) * 34; }
      /* RAdam: overlapping teal curves, flat across lr */
      var curves = [];
      for (var k = 0; k < 3; k++) {
        curves.push(curve(g, 130, 410, 440, yOf,
          function (u) { return 91.3 + 0.12 * Math.sin(3.1 * u + k); },
          C.teal));
      }
      /* Adam + warmup: peak at mid lr, fall off at both ends */
      curves.push(curve(g, 130, 410, 440, yOf,
        function (u) { return 87.2 + 4.0 * Math.exp(-8 * (u - 0.55) * (u - 0.55)); },
        C.red, "6 5"));
      curves.push(curve(g, 130, 410, 440, yOf,
        function (u) { return 86.9 + 3.7 * Math.exp(-8 * (u - 0.45) * (u - 0.45)); },
        C.blue, "6 5"));
      var lg = S("g", {}, g);
      S("line", { x1: 150, y1: 176, x2: 176, y2: 176, stroke: C.teal, "stroke-width": 3 }, lg);
      TX(lg, 182, 181, "RAdam (0.1 → 0.003)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 380, y1: 176, x2: 406, y2: 176, stroke: C.red, "stroke-width": 3, "stroke-dasharray": "6 5" }, lg);
      TX(lg, 412, 181, "Adam / warmup", { "font-size": 13, fill: C.sub });

      panel(g, 640, 110, 260, 330, { title: "CIFAR10 top-1 (Table 1)" });
      var rows = [[91.51, "SGD", C.orange], [90.54, "Adam", C.red], [91.38, "RAdam", C.teal]];
      for (var i = 0; i < 3; i++) {
        var ry = 190 + i * 56;
        TX(g, 664, ry - 6, rows[i][1], { "font-size": 14, fill: C.sub });
        var w = (rows[i][0] - 88) * 48;
        var br = S("rect", { x: 664, y: ry, width: w, height: 20, rx: 4, fill: rows[i][2] }, g);
        TX(g, 664 + w + 8, ry + 15, rows[i][0].toFixed(2), { "font-size": 13, fill: rows[i][2] });
        br.setAttribute("data-w", w);
        rows[i].bar = br;
      }
      var tk = TX(g, 480, 470, "RAdam: Adam's speed without warmup — flat across lr and benchmarks.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      tk.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < curves.length; i++) {
            curves[i].show(ease((t - 0.1 - i * 0.08) / 0.4));
          }
          for (var j = 0; j < 3; j++) {
            var e = ease((t - 0.3 - j * 0.12) / 0.25);
            rows[j].bar.setAttribute("width", Math.max(2, rows[j].bar.getAttribute("data-w") * e));
          }
          tk.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Rectified Adam (RAdam)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al.: Adam's adaptive rate has exploding variance early — rectify it, skip warmup", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();