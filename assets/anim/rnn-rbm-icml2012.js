/* RNN-RBM (ICML 2012) — Boulanger-Lewandowski, Bengio & Vincent (Université de Montréal; arXiv 1206.6392).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/rnn-rbm-icml2012.js"></script>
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
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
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

  /* ---------- scene 1: the problem — 88 keys at once ---------- */
  step("Problem: one step emits many values at once",
    "Each piano-roll column is an 88-bit vector: which keys sound together (polyphony 0-15, mean 3.9)",
    function (g) {
      var p = panel(g, 50, 110, 440, 340, { title: "Piano roll of polyphonic music" });
      var x0 = 95, y0 = 155, cw = 24, ch = 21, rows = 12, cols = 14;
      var cellMap = {};
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var rc = S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw - 3, height: ch - 3, rx: 2,
            fill: "#1a232e", stroke: C.line, "stroke-width": 1 }, p);
          cellMap[r + "," + c] = rc;
        }
      }
      TX(p, x0 + (cols * cw) / 2, y0 + rows * ch + 26, "time  →",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, 530, 160, "One time step = one binary vector v(t):", { "font-size": 17, fill: C.ink });
      var lines = [];
      lines.push(TX(g, 530, 190, "88 piano keys, each on or off", { "font-size": 17, fill: C.ink }));
      lines.push(eqLine(g, 530, 240, [{ t: "A softmax head would need " }, { t: "2" }, { t: "88", m: "sup" }, { t: " outputs" }], { "font-size": 17 }));
      lines.push(TX(g, 530, 290, "A chord lights up several keys", { "font-size": 17, fill: C.ink }));
      lines.push(TX(g, 530, 320, "at the same time — simultaneity", { "font-size": 17, fill: C.ink }));
      lines.push(TX(g, 530, 370, "Frame-level transcription must", { "font-size": 17, fill: C.ink }));
      lines.push(TX(g, 530, 400, "decide all 88 keys per frame", { "font-size": 17, fill: C.ink }));

      var chords = [
        { c: 2, rs: [4, 6, 8] },
        { c: 5, rs: [3, 5, 8, 10] },
        { c: 8, rs: [4, 6, 8] },
        { c: 11, rs: [2, 5, 7, 11] }
      ];
      return {
        update: function (t) {
          chords.forEach(function (ch, i) {
            var on = t > 0.08 + i * 0.13;
            ch.rs.forEach(function (r) {
              cellMap[r + "," + ch.c].setAttribute("fill", on ? C.teal : "#1a232e");
            });
          });
          lines.forEach(function (n, i) {
            n.setAttribute("opacity", clamp((t - 0.18 - i * 0.11) / 0.08, 0, 1));
          });
        }
      };
    });  /* ---------- scene 2: RBM simultaneity ---------- */
  step("An RBM knows which keys sound together",
    "Block Gibbs alternates h | v and v | h; the RBM models simultaneity inside a single step",
    function (g) {
      var p = panel(g, 50, 110, 400, 340, { title: "One RBM = one simultaneity model" });
      var vx = 130, hx = 350, i, j;
      var vRings = [], hRings = [], vNodes = [], hNodes = [];
      for (i = 0; i < 6; i++) {
        vRings.push(S("circle", { cx: vx, cy: 170 + i * 42, r: 18, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, p));
        vNodes.push(S("circle", { cx: vx, cy: 170 + i * 42, r: 12, fill: "#1a232e", stroke: C.blue, "stroke-width": 2 }, p));
      }
      for (i = 0; i < 5; i++) {
        hRings.push(S("circle", { cx: hx, cy: 191 + i * 42, r: 18, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, p));
        hNodes.push(S("circle", { cx: hx, cy: 191 + i * 42, r: 12, fill: "#1a232e", stroke: C.orange, "stroke-width": 2 }, p));
      }
      for (i = 0; i < 6; i++) {
        for (j = 0; j < 5; j++) {
          var x1 = vx + 12, y1 = 170 + i * 42, x2 = hx - 12, y2 = 191 + j * 42;
          var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
          var ox = -dy / L * 3, oy = dx / L * 3;
          S("line", { x1: x1 + ox, y1: y1 + oy, x2: x2 + ox, y2: y2 + oy, stroke: C.line, "stroke-width": 1.5 }, p);
          S("line", { x1: x1 - ox, y1: y1 - oy, x2: x2 - ox, y2: y2 - oy, stroke: C.line, "stroke-width": 1.5 }, p);
        }
      }
      TX(p, vx, 432, "v(t): keys", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(p, hx, 432, "h(t): hidden", { "text-anchor": "middle", "font-size": 14, fill: C.dim });

      var q = panel(g, 490, 110, 420, 340, { title: "Sampling draws whole chords" });
      TX(q, 520, 162, "Block Gibbs:  sample h | v,", { "font-size": 17, fill: C.ink });
      TX(q, 520, 190, "then v | h, repeat", { "font-size": 17, fill: C.ink });
      var cells1 = [], cells2 = [];
      var lit1 = [2, 4, 6, 9], lit2 = [1, 5, 7, 10];
      TX(q, 520, 232, "mean-field sample 1", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 12; i++) {
        cells1.push(S("rect", { x: 520 + i * 28, y: 242, width: 25, height: 18, rx: 2, fill: "#1a232e", stroke: C.line, "stroke-width": 1 }, q));
      }
      TX(q, 520, 302, "mean-field sample 2", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 12; i++) {
        cells2.push(S("rect", { x: 520 + i * 28, y: 312, width: 25, height: 18, rx: 2, fill: "#1a232e", stroke: C.line, "stroke-width": 1 }, q));
      }
      TX(q, 520, 372, "Each sample is a plausible chord;", { "font-size": 16, fill: C.sub });
      TX(q, 520, 398, "the RBM never looks at time —", { "font-size": 16, fill: C.sub });
      TX(q, 520, 424, "that job goes to the RNN.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var vPhase = t < 0.45;
          var eIn = ease(clamp(t / 0.1, 0, 1));
          vRings.forEach(function (n) { n.setAttribute("opacity", vPhase ? eIn : 0); });
          hRings.forEach(function (n) { n.setAttribute("opacity", !vPhase ? ease(clamp((t - 0.45) / 0.1, 0, 1)) : 0); });
          cells1.forEach(function (rc, k) { rc.setAttribute("fill", lit1.indexOf(k) >= 0 && t > 0.55 ? C.blue : "#1a232e"); });
          cells2.forEach(function (rc, k) { rc.setAttribute("fill", lit2.indexOf(k) >= 0 && t > 0.72 ? C.orange : "#1a232e"); });
        }
      };
    });

  /* ---------- scene 3: RNN-RBM architecture ---------- */
  step("The RNN's memory sets the RBM's biases",
    "Eq. 11: h(t) = sigma(W2 v(t) + W3 h(t-1) + b)   |   eqs. 8-9: biases linear in h(t-1)",
    function (g) {
      var p = panel(g, 240, 105, 480, 180, { title: "RBM stage: chord v(t) at time t" });
      var vxs = [300, 380, 460, 540, 620], hxs = [340, 420, 500, 580];
      vxs.forEach(function (x) { S("circle", { cx: x, cy: 160, r: 11, fill: "#1a232e", stroke: C.blue, "stroke-width": 2 }, p); });
      hxs.forEach(function (x) { S("circle", { cx: x, cy: 240, r: 11, fill: "#1a232e", stroke: C.orange, "stroke-width": 2 }, p); });
      vxs.forEach(function (x1) {
        hxs.forEach(function (x2) {
          var y1 = 160, y2 = 240;
          var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
          var ox = -dy / L * 2.5, oy = dx / L * 2.5;
          S("line", { x1: x1 + ox, y1: y1 + oy, x2: x2 + ox, y2: y2 + oy, stroke: C.line, "stroke-width": 1.5 }, p);
          S("line", { x1: x1 - ox, y1: y1 - oy, x2: x2 - ox, y2: y2 - oy, stroke: C.line, "stroke-width": 1.5 }, p);
        });
      });
      TX(p, 262, 165, "v(t)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(p, 262, 245, "h(t)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });

      /* legend, right of the RBM panel */
      TX(g, 745, 130, "double lines:", { "font-size": 14, fill: C.dim });
      TX(g, 745, 150, "stochastic RBM", { "font-size": 14, fill: C.dim });
      TX(g, 745, 185, "single arrows:", { "font-size": 14, fill: C.dim });
      TX(g, 745, 205, "deterministic", { "font-size": 14, fill: C.dim });

      /* bias equations, left of the RBM panel */
      var bl = [];
      bl.push(eqLine(g, 60, 330, [{ t: "b" }, { t: "h", m: "sub" }, { t: "(t) = b" }, { t: "h", m: "sub" }, { t: " + W' ĥ(t-1)" }], { "font-size": 16 }));
      bl.push(eqLine(g, 60, 362, [{ t: "b" }, { t: "v", m: "sub" }, { t: "(t) = b" }, { t: "v", m: "sub" }, { t: " + W'' ĥ(t-1)" }], { "font-size": 16 }));

      /* RNN row */
      var rg = S("g", {}, g);
      var rx = [300, 440, 580];
      rx.forEach(function (x, i) {
        S("circle", { cx: x, cy: 415, r: 14, fill: "#1a232e", stroke: C.teal, "stroke-width": 2.5 }, rg);
        TX(rg, x, 450, i === 0 ? "ĥ(t-1)" : (i === 1 ? "ĥ(t)" : "ĥ(t+1)"),
          { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      });
      var a1 = arrow(rg, 316, 415, 108, C.teal, 2.5);
      var a2 = arrow(rg, 456, 415, 108, C.teal, 2.5);
      eqLine(rg, 300, 480, [{ t: "ĥ(t) = sigma(W" }, { t: "2", m: "sub" }, { t: " v(t) + W" }, { t: "3", m: "sub" }, { t: " ĥ(t-1) + b)" }], { "font-size": 16 });

      /* arrow from h(t-1) up to the RBM biases */
      var biasArr = sarr(g, 300, 398, 300, 290, C.teal, 2.5);
      var blab = TX(g, 314, 348, "sets the biases", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          p.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          rg.setAttribute("opacity", ease(clamp((t - 0.25) / 0.2, 0, 1)));
          var eArr = ease(clamp((t - 0.45) / 0.15, 0, 1));
          a1.grow(eArr); a2.grow(eArr);
          var eBias = ease(clamp((t - 0.6) / 0.2, 0, 1));
          biasArr.grow(eBias);
          bl.forEach(function (n) { n.setAttribute("opacity", eBias); });
          blab.setAttribute("opacity", eBias);
        }
      };
    });  /* ---------- scene 4: training loop ---------- */
  step("Training: CD negatives plus backprop through time",
    "k-step block Gibbs makes negatives v*; CD (eq. 6) trains the RBM, BPTT (eq. 19) the RNN",
    function (g) {
      function box(x, y, num, title, d1, d2) {
        var bp = panel(g, x, y, 260, 95, {});
        TX(bp, x + 18, y + 32, num, { "font-size": 20, "font-weight": 800, fill: C.teal });
        TX(bp, x + 46, y + 32, title, { "font-size": 17, "font-weight": 700, fill: C.ink });
        TX(bp, x + 18, y + 60, d1, { "font-size": 14, fill: C.sub });
        TX(bp, x + 18, y + 80, d2, { "font-size": 14, fill: C.sub });
        return bp;
      }
      var bp1 = box(50, 125, "1", "Pretrain", "RBM + RNN, layer-wise", "cross-entropy init (eq. 12)");
      var bp2 = box(350, 125, "2", "Data phase", "block Gibbs sampling", "on the real chord v(t)");
      var bp3 = box(650, 125, "3", "Negative phase", "k Gibbs steps from v(0)", "produce negatives v*");
      var bp4 = box(650, 295, "4", "CD gradient", "data averages minus", "model averages (eq. 6)");
      var bp5 = box(300, 295, "5", "BPTT", "gradient flows back in", "time to RNN weights (eq. 19)");
      var a12 = arrow(g, 312, 172, 36, C.sub, 2.5);
      var a23 = arrow(g, 612, 172, 36, C.sub, 2.5);
      var a34 = sarr(g, 780, 222, 780, 293, C.sub, 2.5);
      var a45 = sarr(g, 648, 342, 562, 342, C.sub, 2.5);
      var loop = sarr(g, 298, 340, 185, 224, C.dim, 2.5);
      TX(g, 80, 300, "repeat until", { "font-size": 14, fill: C.dim });
      TX(g, 80, 320, "convergence", { "font-size": 14, fill: C.dim });
      var take = TX(g, 50, 445, "Pretraining first is critical: the slow CD loop rarely escapes bad basins otherwise.",
        { "font-size": 16, fill: C.teal });
      var items = [bp1, bp2, bp3, bp4, bp5];
      var arrows = [a12, a23, a34, a45, loop];
      return {
        update: function (t) {
          items.forEach(function (n, i) {
            n.setAttribute("opacity", clamp((t - i * 0.12) / 0.08, 0, 1));
          });
          arrows.forEach(function (a, i) {
            a.grow(clamp((t - 0.1 - i * 0.12) / 0.1, 0, 1));
          });
          take.setAttribute("opacity", clamp((t - 0.75) / 0.1, 0, 1));
        }
      };
    });

  /* ---------- scene 5: headline result ---------- */
  step("Result: best ACC on all four datasets",
    "ACC %: 28.92 / 75.40 / 34.02 / 33.12 — RNN-RBM beats the plain RNN on every dataset",
    function (g) {
      var names = ["Piano-midi", "Nottingham", "MuseData", "JSB chorales"];
      var rnn = [19.33, 62.93, 23.25, 28.46];
      var ours = [28.92, 75.40, 34.02, 33.12];
      var base = 415, scale = 3.0;
      var centers = [170, 370, 570, 770];
      S("rect", { x: 700, y: 118, width: 16, height: 16, rx: 3, fill: "#3d4c5c" }, g);
      TX(g, 724, 131, "RNN", { "font-size": 15, fill: C.sub });
      S("rect", { x: 790, y: 118, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 814, 131, "RNN-RBM", { "font-size": 15, fill: C.ink });
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line }, g);
      var bars = [], labs = [];
      centers.forEach(function (cx, i) {
        bars.push({ rect: S("rect", { x: cx - 58, y: base, width: 52, height: 0, fill: "#3d4c5c", rx: 3 }, g), h: rnn[i] * scale });
        bars.push({ rect: S("rect", { x: cx + 6, y: base, width: 52, height: 0, fill: C.teal, rx: 3 }, g), h: ours[i] * scale });
        labs.push(TX(g, cx - 32, base - rnn[i] * scale - 8, rnn[i].toFixed(2),
          { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
        labs.push(TX(g, cx + 32, base - ours[i] * scale - 8, ours[i].toFixed(2),
          { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
        TX(g, cx, base + 24, names[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      });
      var take = TX(g, 50, 470, "RNN-RBM: best accuracy on all four datasets; RNN-NADE (HF) has the best LL (Table 1)",
        { "font-size": 16, fill: C.teal });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease(clamp((t - 0.06 - Math.floor(i / 2) * 0.15) / 0.25, 0, 1));
            var h = b.h * e;
            b.rect.setAttribute("y", base - h);
            b.rect.setAttribute("height", h);
          });
          labs.forEach(function (n, i) {
            n.setAttribute("opacity", clamp((t - 0.26 - Math.floor(i / 2) * 0.15) / 0.08, 0, 1));
          });
          take.setAttribute("opacity", clamp((t - 0.7) / 0.1, 0, 1));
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
    TX(svg, 40, 54, "RNN-RBM: Polyphonic Music (ICML 2012)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "An RNN sets the biases of an RBM: temporal memory + a tractable joint over chords", { "font-size": 16, fill: C.sub });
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