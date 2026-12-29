/* Tent: Fully Test-Time Adaptation by Entropy Minimization (ICLR 2021) — Wang et al.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/tent-iclr2021.js"></script>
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

  /* ---------- scene 1: entropy predicts error ---------- */
  step("Sure predictions are right predictions",
    "Binned error on corrupted CIFAR-100-C rises with prediction entropy - certainty is free supervision.",
    function (g) {
      var pn = panel(g, 60, 110, 840, 340, { title: "Error vs prediction entropy, CIFAR-100-C (Figure 1)" });
      var errs = [18, 45, 56, 63, 69, 74, 79, 82, 86, 88];
      var base = 410, top = 150;
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, pn);
      [0, 50, 100].forEach(function (v) {
        var y = base - v * (base - top) / 100;
        S("line", { x1: 94, y1: y, x2: 100, y2: y, stroke: C.dim }, pn);
        TX(pn, 88, y + 5, String(v), { "text-anchor": "end", "font-size": 13, fill: C.dim });
      });
      TX(pn, 60, 285, "error (%)", { "font-size": 13, fill: C.dim, transform: "rotate(-90 60 285)" });
      var bars = [];
      errs.forEach(function (e, i) {
        var x = 120 + i * 76;
        var hMax = e * (base - top) / 100;
        var r = S("rect", { x: x, y: base, width: 48, height: 0, fill: i < 3 ? C.teal : C.red, rx: 3 }, pn);
        bars.push({ r: r, h: hMax });
        TX(pn, x + 24, base + 22, (i / 10).toFixed(1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      });
      TX(pn, 500, 448, "entropy of the prediction (0 = fully sure, 1 = uniform)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var note = TX(pn, 130, 185, "surest bin ≈ 18% error", { "font-size": 15, fill: C.teal, opacity: 0 });
      var note2 = TX(pn, 130, 210, "least sure ≈ 88%", { "font-size": 15, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease((t - 0.05 - i * 0.05) / 0.35);
            b.r.setAttribute("height", b.h * e);
            b.r.setAttribute("y", base - b.h * e);
          });
          note.setAttribute("opacity", ease((t - 0.7) / 0.2));
          note2.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  /* ---------- scene 2: the setting, four columns ---------- */
  step("Only the last column needs no labels or source",
    "Tent needs only the unlabeled target stream xt - no labels, no source data, no training change.",
    function (g) {
      var cols = [
        { t: "Fine-tuning", lines: ["needs xt", "needs yt (labels)"], tag: "labels", col: C.red },
        { t: "Domain adaptation", lines: ["needs xs, ys", "needs xt"], tag: "source data", col: C.orange },
        { t: "Test-time training", lines: ["needs xs, ys", "proxy task at train"], tag: "alters training", col: C.orange },
        { t: "Fully test-time", lines: ["needs xt only", "no labels, no source"], tag: "Tent lives here", col: C.teal }
      ];
      var apis = [];
      cols.forEach(function (c, i) {
        var x = 60 + i * 225;
        var last = i === 3;
        var pn = panel(g, x, 130, 205, 260, {
          title: c.t, stroke: last ? C.teal : C.line,
          fill: last ? "#12241f" : "#141b23", tcolor: last ? C.teal : C.ink
        });
        c.lines.forEach(function (ln, j) {
          TX(pn, x + 102, 210 + j * 34, ln, { "text-anchor": "middle", "font-size": 16, fill: last ? C.ink : C.sub });
        });
        var tag = S("g", { opacity: 0 }, pn);
        S("rect", { x: x + 22, y: 320, width: 161, height: 34, rx: 17, fill: c.col, opacity: 0.16 }, tag);
        TX(tag, x + 102, 342, c.tag, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: c.col });
        apis.push(tag);
      });
      TX(g, 480, 430, "what each adaptation setting is allowed to use at test time (Table 1)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          apis.forEach(function (tag, i) {
            tag.setAttribute("opacity", ease((t - 0.35 - i * 0.12) / 0.25));
          });
        }
      };
    });  /* ---------- scene 3: the loss is entropy, the batch is the referee ---------- */
  step("Entropy is the only loss; the batch blocks collapse",
    "Minimize H of the model's own predictions over a batch - a shared update stops one-class collapse.",
    function (g) {
      var pn = panel(g, 60, 110, 430, 340, { title: "The loss: prediction entropy" });
      eqLine(pn, 90, 190, [
        { t: "H(ŷ) = −Σ" }, { t: "c", m: "sub" }, { t: " p(ŷ" }, { t: "c", m: "sub" },
        { t: ") log p(ŷ" }, { t: "c", m: "sub" }, { t: ")" }
      ], { "font-size": 22 });
      TX(pn, 90, 230, "ŷ = softmax scores on one test point", { "font-size": 14, fill: C.sub });
      TX(pn, 90, 256, "H = 0 when fully sure, log C when uniform", { "font-size": 14, fill: C.sub });
      /* softmax trio: spread -> peaked */
      var trio = [];
      var heights = [[0.9, 0.7, 0.5], [0.15, 0.1, 0.75]];
      for (var c = 0; c < 3; c++) {
        var x = 130 + c * 90;
        var r = S("rect", { x: x, y: 300, width: 46, height: 0, fill: c === 2 ? C.teal : C.blue, rx: 3 }, pn);
        trio.push(r);
        TX(pn, x + 23, 420, "class " + (c + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      var hLab = TX(pn, 400, 300, "H high", { "font-size": 16, fill: C.red, opacity: 0 });
      var hLab2 = TX(pn, 400, 324, "H low", { "font-size": 16, fill: C.teal, opacity: 0 });
      /* right: batch shares the modulation */
      var pn2 = panel(g, 510, 110, 390, 340, { title: "Why no collapse: one shared update" });
      var pts = [];
      for (var i = 0; i < 4; i++) {
        var px = 575, py = 180 + i * 55;
        var ci = S("circle", { cx: px, cy: py, r: 16, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, pn2);
        TX(pn2, px, py + 5, "x" + (i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        pts.push(ci);
      }
      var mod = S("rect", { x: 700, y: 225, width: 150, height: 70, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2, opacity: 0 }, pn2);
      var modT = TX(pn2, 775, 255, "γ, β shared", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var modT2 = TX(pn2, 775, 279, "by every point", { "text-anchor": "middle", "font-size": 13, fill: C.sub, opacity: 0 });
      var arrows = [];
      for (var j = 0; j < 4; j++) {
        arrows.push(sarr(pn2, 593, 180 + j * 55, 698, 240 + j * 13, C.teal, 2));
      }
      var note = TX(pn2, 535, 385, "all mass on one class would", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(pn2, 535, 407, "raise H on the rest of batch", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note3 = TX(pn2, 535, 429, "=> joint batch keeps it honest", { "font-size": 15, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease((t - 0.15) / 0.3), e2 = ease((t - 0.55) / 0.3);
          trio.forEach(function (r, c) {
            var h0 = heights[0][c] * 90, h1 = heights[1][c] * 90;
            var h = lerp(h0, h1, e2);
            r.setAttribute("height", Math.max(2, h * e1));
            r.setAttribute("y", 400 - Math.max(2, h * e1));
          });
          hLab.setAttribute("opacity", e1 * (1 - e2));
          hLab2.setAttribute("opacity", e2);
          mod.setAttribute("opacity", ease((t - 0.3) / 0.2));
          modT.setAttribute("opacity", ease((t - 0.35) / 0.2));
          modT2.setAttribute("opacity", ease((t - 0.4) / 0.2));
          arrows.forEach(function (a, j) { a.grow(ease((t - 0.45 - j * 0.05) / 0.2)); });
          note.setAttribute("opacity", ease((t - 0.65) / 0.15));
          note2.setAttribute("opacity", ease((t - 0.72) / 0.15));
          note3.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 4: modulate the BN layers ---------- */
  step("Two lines of math inside every BN layer",
    "Statistics from the target batch (forward), scale and shift from entropy gradients (backward).",
    function (g) {
      var y = 210;
      var nodes = [
        { x: 90, t: "x", w: 50 },
        { x: 210, t: "− μ", w: 70 },
        { x: 350, t: "÷ σ", w: 70 },
        { x: 490, t: "× γ", w: 70 },
        { x: 630, t: "+ β", w: 70 },
        { x: 770, t: "x′", w: 50 }
      ];
      var ns = [];
      nodes.forEach(function (n, i) {
        var col = (i === 1 || i === 2) ? C.blue : (i === 3 || i === 4) ? C.teal : C.ink;
        var r = S("rect", { x: n.x, y: y - 28, width: n.w, height: 56, rx: 10, fill: "#141b23", stroke: col, "stroke-width": 2, opacity: 0 }, g);
        TX(g, n.x + n.w / 2, y + 7, n.t, { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: col, opacity: 0 });
        ns.push({ r: r, tx: g.childNodes[g.childNodes.length - 1] });
      });
      var ar = [];
      for (var i = 0; i < 5; i++) {
        ar.push(arrow(g, nodes[i].x + nodes[i].w + 4, y, nodes[i + 1].x - nodes[i].x - nodes[i].w - 12, C.sub, 2.5));
      }
      /* badges */
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 175, y: 260, width: 280, height: 60, rx: 10, fill: "#12202e", stroke: C.blue, "stroke-width": 1.5 }, b1);
      TX(b1, 315, 284, "normalization (forward pass)", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(b1, 315, 306, "μ ← E[x],  σ² ← E[(x−μ)²] on target", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 495, y: 260, width: 280, height: 60, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, b2);
      TX(b2, 635, 284, "transformation (backward pass)", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(b2, 635, 306, "γ ← γ − η ∂H/∂γ,  β ← β − η ∂H/β", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var cap = TX(g, 480, 380, "γ, β together are <1% of model parameters: the whole adaptation surface", { "text-anchor": "middle", "font-size": 15, fill: C.sub, opacity: 0 });
      var cap2 = TX(g, 480, 406, "same recipe on CNNs, SAN and MDEQ - no per-architecture tuning", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          ns.forEach(function (n, i) {
            var e = ease((t - 0.05 - i * 0.08) / 0.15);
            n.r.setAttribute("opacity", e);
            n.tx.setAttribute("opacity", e);
          });
          ar.forEach(function (a, i) { a.grow(ease((t - 0.12 - i * 0.08) / 0.12)); });
          b1.setAttribute("opacity", ease((t - 0.55) / 0.2));
          b2.setAttribute("opacity", ease((t - 0.68) / 0.2));
          cap.setAttribute("opacity", ease((t - 0.8) / 0.15));
          cap2.setAttribute("opacity", ease((t - 0.88) / 0.12));
        }
      };
    });  /* ---------- scene 5: the loop ---------- */
  step("One gradient per point, forever",
    "Online: the stream never stops. Offline: adapt in epochs on target, then infer. Cost ≈ inference.",
    function (g) {
      var boxes = [
        { x: 90, w: 230, t: "forward pass", l1: "re-estimate μ, σ", l2: "on the target batch" },
        { x: 380, w: 200, t: "entropy H(ŷ)", l1: "certainty of the", l2: "batch predictions" },
        { x: 640, w: 230, t: "backward pass", l1: "γ, β step downhill", l2: "on H (one gradient)" }
      ];
      var bs = [];
      boxes.forEach(function (b, i) {
        var pn = panel(g, b.x, 140, b.w, 96, { title: b.t, stroke: i === 2 ? C.teal : C.line });
        TX(pn, b.x + b.w / 2, 140 + 52, b.l1, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        TX(pn, b.x + b.w / 2, 140 + 74, b.l2, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        bs.push(pn);
      });
      var a1 = arrow(g, 324, 188, 52, C.sub, 2.5);
      var a2 = arrow(g, 584, 188, 52, C.sub, 2.5);
      /* loop back: C bottom -> down -> left -> up to A bottom */
      var l1 = sarr(g, 755, 240, 755, 320, C.teal, 2.5);
      var l2 = sarr(g, 755, 320, 205, 320, C.teal, 2.5);
      var l3 = sarr(g, 205, 320, 205, 244, C.teal, 2.5);
      var loopT = TX(g, 480, 348, "batch t+1 runs on the adapted model", { "text-anchor": "middle", "font-size": 15, fill: C.teal, opacity: 0 });
      var chips = [
        { x: 110, y: 395, t: "online: no termination - stream forever", c: C.teal },
        { x: 495, y: 395, t: "offline: epochs on target, then infer", c: C.blue },
        { x: 110, y: 435, t: "init: freeze θ, keep only γ, β; drop source μ, σ", c: C.orange },
        { x: 495, y: 435, t: "cost: one gradient per test point", c: C.teal }
      ];
      var cs = [];
      chips.forEach(function (ch, i) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: ch.x, y: ch.y - 20, width: 360, height: 30, rx: 15, fill: ch.c, opacity: 0.14 }, grp);
        TX(grp, ch.x + 180, ch.y, ch.t, { "text-anchor": "middle", "font-size": 14, fill: ch.c });
        cs.push(grp);
      });
      return {
        update: function (t) {
          bs.forEach(function (pn, i) { pn.setAttribute("opacity", ease((t - 0.05 - i * 0.12) / 0.2)); });
          a1.grow(ease((t - 0.2) / 0.15));
          a2.grow(ease((t - 0.32) / 0.15));
          l1.grow(ease((t - 0.45) / 0.1));
          l2.grow(ease((t - 0.55) / 0.2));
          l3.grow(ease((t - 0.75) / 0.1));
          loopT.setAttribute("opacity", ease((t - 0.8) / 0.15));
          cs.forEach(function (c, i) { c.setAttribute("opacity", ease((t - 0.5 - i * 0.1) / 0.2)); });
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("New state of the art, zero retraining",
    "ImageNet-C 44.0% vs 50.2% trained ANT; CIFAR-100-C 37.3% vs 45.0% TTT - target batches only.",
    function (g) {
      var pn = panel(g, 60, 110, 430, 340, { title: "ImageNet-C error (%) - lower better" });
      var vals = [
        { t: "source", v: 59.5, c: C.dim },
        { t: "ANT", v: 50.2, c: C.red },
        { t: "norm", v: 49.9, c: C.blue },
        { t: "tent", v: 44.0, c: C.teal },
        { t: "tent off", v: 42.3, c: C.teal }
      ];
      function yOf(v) { return 400 - (v - 38) * 8.6; }
      [40, 50, 60].forEach(function (v) {
        var y = yOf(v);
        S("line", { x1: 100, y1: y, x2: 470, y2: y, stroke: C.line, "stroke-width": 1 }, pn);
        TX(pn, 94, y + 5, String(v), { "text-anchor": "end", "font-size": 13, fill: C.dim });
      });
      var bars = [];
      vals.forEach(function (b, i) {
        var x = 115 + i * 72;
        var yTop = yOf(b.v), hgt = yOf(38) - yTop;
        var r = S("rect", { x: x, y: yOf(38), width: 46, height: 0, fill: b.c, rx: 3 }, pn);
        var lab = TX(pn, x + 23, yTop - 8, b.v.toFixed(1), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: b.c, opacity: 0 });
        TX(pn, x + 23, 424, b.t, { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        bars.push({ r: r, yTop: yTop, h: hgt, lab: lab });
      });
      var pn2 = panel(g, 510, 110, 390, 340, { title: "CIFAR-100-C error (%) - Table 2" });
      var rows = [
        { t: "source", v: 67.2, c: C.dim },
        { t: "TTT", v: 45.0, c: C.orange },
        { t: "BN norm", v: 42.6, c: C.blue },
        { t: "Tent", v: 37.3, c: C.teal }
      ];
      var hb = [];
      rows.forEach(function (b, i) {
        var y = 170 + i * 56;
        TX(pn2, 530, y + 16, b.t, { "font-size": 15, fill: C.sub });
        var w = (b.v - 30) * 4.6;
        var r = S("rect", { x: 640, y: y, width: 0, height: 24, rx: 4, fill: b.c }, pn2);
        var lab = TX(pn2, 640 + w + 8, y + 17, b.v.toFixed(1), { "font-size": 14, "font-weight": 700, fill: b.c, opacity: 0 });
        hb.push({ r: r, w: w, lab: lab, x: 640 });
      });
      var take = TX(g, 480, 470, "Trained SOTA (ANT) needs 1M+ images of noise; Tent needs one gradient per test point.", { "text-anchor": "middle", "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease((t - 0.05 - i * 0.09) / 0.3);
            b.r.setAttribute("height", b.h * e);
            b.r.setAttribute("y", 400 - b.h * e);
            b.lab.setAttribute("opacity", ease((t - 0.3 - i * 0.09) / 0.15));
          });
          hb.forEach(function (b, i) {
            var e = ease((t - 0.2 - i * 0.12) / 0.3);
            b.r.setAttribute("width", b.w * e);
            b.lab.setAttribute("opacity", ease((t - 0.45 - i * 0.12) / 0.15));
          });
          take.setAttribute("opacity", ease((t - 0.8) / 0.15));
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
    TX(svg, 40, 54, "Tent: Test-Time Adaptation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al.: a frozen model repairs itself on the test stream - entropy of its own predictions is the only loss", { "font-size": 16, fill: C.sub });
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