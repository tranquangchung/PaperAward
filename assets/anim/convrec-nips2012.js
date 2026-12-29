/* Convolutional-Recursive Deep Learning for 3D Object Classification (NIPS 2012) —
 * Socher, Huval, Bhat, Manning, Ng (Stanford).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/mvgrl-icml2020.js.
 * Usage: <script src="assets/anim/convrec-nips2012.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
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
  /* local phase helper: eased 0→1 as t sweeps a→b */
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ============ Scene 1: hand-crafted features were the bottleneck ============ */
  step("In 2012, 3D object recognition depended on hand-designed features chosen by experts.",
    "Scene 1 / 5 — why learned features?",
    function (g) {
      /* left: the old recipe */
      var pL = panel(g, 30, 110, 360, 250, { title: "The 2012 recipe", tcolor: C.sub });
      miniImg(g, 52, 150, 86, 66, "#182230", C.line, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "RGB", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      });
      miniImg(g, 52, 232, 86, 66, "#101a26", C.line, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "depth", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      });
      var aL = arrow(g, 146, 232, 52, C.dim, 2.5);
      var chips = ["Spin Images", "SIFT", "textons", "kernel descr.", "surface normals"];
      var chipEls = [];
      for (var i = 0; i < chips.length; i++) {
        var cw = chips[i].length * 8 + 14;
        var cy = 152 + i * 40;
        var grp = S("g", { opacity: 0 }, pL);
        S("rect", { x: 208, y: cy, width: cw, height: 28, rx: 14, fill: "#1a2432", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, 208 + cw / 2, cy + 19, chips[i], { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        chipEls.push(grp);
      }
      TX(pL, 210, 366 + 8 - 8, "", {});
      TX(g, 42, 386, "accuracy depends on which descriptors experts invent", { "font-size": 14, fill: C.dim });

      /* right: this paper */
      var pR = panel(g, 520, 110, 410, 250, { stroke: C.teal, title: "This paper: raw pixels", tcolor: C.teal });
      miniImg(g, 546, 150, 86, 66, "#182230", C.teal, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "RGB", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      });
      miniImg(g, 546, 232, 86, 66, "#101a26", C.teal, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "depth", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      });
      var aR = arrow(g, 640, 232, 62, C.teal, 3);
      var cnn = S("g", { opacity: 0 }, pR);
      S("rect", { x: 716, y: 186, width: 180, height: 76, rx: 10, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, cnn);
      TX(cnn, 806, 216, "one CNN layer", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(cnn, 806, 238, "k-means filters", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(cnn, 806, 254, "unsupervised", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      /* bottom: the stakes */
      var bot = S("g", { opacity: 0 }, g);
      panel(g, 225, 404, 510, 66, { stroke: C.line });
      TX(g, 480, 432, "Linear SVM on engineered features: 81.9%   vs   CNN-RNN: 86.8%",
        { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      TX(g, 480, 456, "raw-pixel features win with no 3D geometry at all",
        { "text-anchor": "middle", "font-size": 13, fill: C.teal });

      return {
        update: function (t) {
          var e1 = ph(t, 0, 0.25);
          aL.grow(e1);
          for (var i = 0; i < chipEls.length; i++)
            chipEls[i].setAttribute("opacity", ph(t, 0.15 + i * 0.06, 0.3 + i * 0.06));
          var e2 = ph(t, 0.45, 0.65);
          aR.grow(e2);
          cnn.setAttribute("opacity", ph(t, 0.55, 0.75));
          bot.setAttribute("opacity", ph(t, 0.75, 0.95));
        }
      };
    });
  /* ============ Scene 2: the whole pipeline ============ */
  step("One CNN layer per modality, then 128 random RNNs per modality, then one softmax.",
    "Scene 2 / 5 — pipeline",
    function (g) {
      /* inputs */
      var rIn = miniImg(g, 34, 150, 92, 70, "#182230", C.line, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "RGB", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      });
      var dIn = miniImg(g, 34, 250, 92, 70, "#101a26", C.line, function (gg, x, y, w, h) {
        TX(gg, x + w / 2, y + h / 2 + 5, "depth", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      });
      /* CNN boxes */
      var cnnG = S("g", { opacity: 0 }, g);
      S("rect", { x: 176, y: 158, width: 120, height: 54, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, cnnG);
      TX(cnnG, 236, 180, "CNN layer", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(cnnG, 236, 199, "K=128, 9×9", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      var cnnD = S("g", { opacity: 0 }, g);
      S("rect", { x: 176, y: 258, width: 120, height: 54, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, cnnD);
      TX(cnnD, 236, 280, "CNN layer", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(cnnD, 236, 299, "K=128, 9×9", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      var a1 = sarr(g, 126, 185, 172, 185, C.dim, 2.5);
      var a2 = sarr(g, 126, 285, 172, 285, C.dim, 2.5);
      /* pooled matrices: draw a small 27x27-ish grid glyph */
      function gridGlyph(parent, x, y, s, color) {
        var grp = S("g", {}, parent);
        for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
          var v = pr(r * 6 + c);
          S("rect", { x: x + c * s, y: y + r * s, width: s - 1, height: s - 1,
            fill: color, opacity: 0.15 + v * 0.7 }, grp);
        }
        return grp;
      }
      var poolG = S("g", { opacity: 0 }, g);
      var pg1 = gridGlyph(poolG, 348, 150, 9, C.blue);
      TX(poolG, 375, 224, "128×27×27", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var pg2 = gridGlyph(poolG, 348, 250, 9, C.blue);
      TX(poolG, 375, 324, "128×27×27", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(poolG, 375, 240, "pool 10 / stride 5", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var a3 = arrow(g, 300, 185, 40, C.dim, 2.5);
      var a4 = arrow(g, 300, 285, 40, C.dim, 2.5);
      /* random RNN forest: several tiny trees */
      var forest = S("g", { opacity: 0 }, g);
      function treeGlyph(parent, x, y, seed) {
        var grp = S("g", {}, parent);
        S("rect", { x: x, y: y + 26, width: 34, height: 8, rx: 2, fill: C.teal, opacity: 0.5 + pr(seed) * 0.4 }, grp);
        for (var i = 0; i < 3; i++) for (var j = 0; j <= i; j++) {
          var bx = x + 17 + (j - i / 2) * 11, by = y + 20 - i * 9;
          S("rect", { x: bx - 4, y: by - 4, width: 8, height: 8, rx: 2,
            fill: C.teal, opacity: 0.55 + pr(seed + i * 3 + j) * 0.4 }, grp);
        }
        return grp;
      }
      treeGlyph(forest, 442, 158, 1);
      treeGlyph(forest, 484, 158, 2);
      treeGlyph(forest, 526, 158, 3);
      TX(forest, 548, 210, "… ×128", { "font-size": 14, fill: C.sub });
      treeGlyph(forest, 442, 258, 4);
      treeGlyph(forest, 484, 258, 5);
      treeGlyph(forest, 526, 258, 6);
      TX(forest, 548, 310, "… ×128", { "font-size": 14, fill: C.sub });
      TX(forest, 490, 138, "random RNNs (fixed tree)", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      TX(forest, 490, 344, "random RNNs (fixed tree)", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      var a5 = arrow(g, 404, 185, 32, C.dim, 2.5);
      var a6 = arrow(g, 404, 285, 32, C.dim, 2.5);
      /* concat + softmax */
      var a7 = arrow(g, 600, 190, 96, C.dim, 2.5);
      var a8 = sarr(g, 600, 290, 692, 245, C.dim, 2.5);
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 196, width: 146, height: 66, rx: 10, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, out);
      TX(out, 773, 222, "concat → 32,768", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(out, 773, 244, "softmax, 51 classes", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(out, 755, 296, "only this part is trained", { "text-anchor": "end", "font-size": 12, fill: C.dim });
      var cls = S("g", { opacity: 0 }, g);
      S("rect", { x: 720, y: 320, width: 106, height: 34, rx: 17, fill: "#1a2432", stroke: C.teal, "stroke-width": 1.5 }, cls);
      TX(cls, 773, 342, "“coffee mug”", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      var a9 = arrow(g, 773, 266, 44, C.teal, 2.5);
      a9.g.setAttribute("transform", "rotate(90 773 266)");

      return {
        update: function (t) {
          a1.grow(ph(t, 0.05, 0.2)); a2.grow(ph(t, 0.05, 0.2));
          cnnG.setAttribute("opacity", ph(t, 0.12, 0.25));
          cnnD.setAttribute("opacity", ph(t, 0.12, 0.25));
          a3.grow(ph(t, 0.25, 0.4)); a4.grow(ph(t, 0.25, 0.4));
          poolG.setAttribute("opacity", ph(t, 0.3, 0.45));
          a5.grow(ph(t, 0.45, 0.58)); a6.grow(ph(t, 0.45, 0.58));
          forest.setAttribute("opacity", ph(t, 0.5, 0.65));
          a7.grow(ph(t, 0.62, 0.74)); a8.grow(ph(t, 0.62, 0.74));
          out.setAttribute("opacity", ph(t, 0.7, 0.84));
          a9.grow(ph(t, 0.8, 0.9));
          cls.setAttribute("opacity", ph(t, 0.85, 0.97));
        }
      };
    });

  /* ============ Scene 3: tied block merges climb a fixed tree ============ */
  step("Each RNN merges 3×3 blocks of columns with one shared random matrix, four levels deep.",
    "Scene 3 / 5 — recursive merges",
    function (g) {
      /* left: one merge, animated */
      var pL = panel(g, 30, 110, 330, 330, { title: "one merge = one matrix" });
      var B = 26; /* child cell size */
      var gx = 72, gy = 250;
      var cells = [];
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var cell = S("rect", { x: gx + c * B, y: gy + r * B, width: B - 3, height: B - 3, rx: 4,
          fill: "#1a2432", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pL);
        cells.push(cell);
      }
      TX(pL, 195, 352, "9 child vectors = one 3×3 block",
        { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var W = S("g", { opacity: 0 }, pL);
      S("rect", { x: 200, y: 176, width: 150, height: 40, rx: 8, fill: "#2a1f14", stroke: C.orange, "stroke-width": 2 }, W);
      TX(W, 275, 202, "W (random, tied)", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      var aw = sarr(pL, 275, 216, 263, 258, C.orange, 2.5);
      var ag = sarr(pL, 156, 289, 230, 289, C.blue, 2.5);
      var P = S("rect", { x: 236, y: 264, width: 50, height: 50, rx: 6,
        fill: "#12291f", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, pL);
      var eq = eqLine(pL, 84, 412, [
        { t: "p = tanh(W·[x" }, { t: "1" , m: "sub" }, { t: " … x" }, { t: "9" , m: "sup" }, { t: "])" }
      ], { "font-size": 18, fill: C.ink });
      eq.setAttribute("opacity", 0);

      /* right: the fixed balanced tree levels */
      var pR = panel(g, 390, 110, 380, 330, { title: "fixed balanced tree (per RNN, per modality)" });
      var levels = [[7, 27 + "×27 leaves"], [3, "9×9"], [3, "3×3"], [1, "1 vector"]];
      var lx = [450, 540, 630, 720], ly = 210;
      var lgrps = [], larrs = [];
      for (var L = 0; L < levels.length; L++) {
        var lg = S("g", { opacity: 0 }, pR);
        var n = levels[L][0];
        var sz = L === 0 ? 12 : (L === 1 ? 14 : 18);
        for (var q = 0; q < n; q++) {
          var yy = ly - (Math.min(n, 9) * (sz + 4)) / 2 + q * (sz + 4);
          S("rect", { x: lx[L] - sz / 2, y: yy, width: sz, height: sz, rx: 3,
            fill: L === 3 ? C.teal : C.blue, opacity: L === 3 ? 0.95 : 0.45 + pr(L * 9 + q) * 0.4 }, lg);
        }
        TX(lg, lx[L], ly + Math.min(n, 9) * (sz + 4) / 2 + 22, levels[L][1],
          { "text-anchor": "middle", "font-size": 13, fill: L === 3 ? C.teal : C.sub });
        lgrps.push(lg);
        if (L < 3) {
          var aa = sarr(pR, lx[L] + 16, ly, lx[L + 1] - 20, ly, C.dim, 2.5);
          larrs.push(aa);
        }
      }
      TX(pR, 580, 396, "same merge shape at every depth,",
        { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      TX(pR, 580, 416, "128 independent random trees",
        { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });

      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", ph(t, 0.02 + i * 0.015, 0.12 + i * 0.015));
          ag.grow(ph(t, 0.16, 0.28));
          W.setAttribute("opacity", ph(t, 0.2, 0.32));
          aw.grow(ph(t, 0.28, 0.4));
          P.setAttribute("opacity", ph(t, 0.34, 0.48));
          eq.setAttribute("opacity", ph(t, 0.42, 0.56));
          for (var L = 0; L < lgrps.length; L++)
            lgrps[L].setAttribute("opacity", ph(t, 0.5 + L * 0.09, 0.6 + L * 0.09));
          for (var k = 0; k < larrs.length; k++)
            larrs[k].grow(ph(t, 0.56 + k * 0.09, 0.66 + k * 0.09));
        }
      };
    });  /* ============ Scene 4: random weights win the ablations ============ */
  step("Random tied RNNs beat trained ones, accuracy levels off near 64 trees, and depth adds ~9 points.",
    "Scene 4 / 5 — ablations",
    function (g) {
      /* left: second-layer comparison, dev split RGB, expanded baseline */
      var pL = panel(g, 40, 110, 400, 340, { title: "2nd layer, dev split (RGB only)" });
      var rows = [
        ["tRNN trained", 78.10, C.sub],
        ["CNN", 78.65, C.sub],
        ["TNN untied", 79.67, C.sub],
        ["RNN* random", 80.15, C.teal]
      ];
      var lo = 78.10, ov = 80.15, gapv = ov - lo;
      var floor = lo - gapv * 2, ceil = ov + gapv * 0.3;
      var bx = 190, maxW = 210, y0 = 170, rh = 62;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var lbl = TX(pL, bx - 12, y0 + i * rh + 16, rows[i][0], { "text-anchor": "end", "font-size": 14, fill: rows[i][2] });
        var w = maxW * (rows[i][1] - floor) / (ceil - floor);
        var bar = S("rect", { x: bx, y: y0 + i * rh, width: 2, height: 24, rx: 4, fill: rows[i][2] === C.teal ? C.teal : "#3a4a5c" }, pL);
        var val = TX(pL, bx + w + 10, y0 + i * rh + 17, rows[i][1].toFixed(2), { "font-size": 14, fill: rows[i][2], opacity: 0 });
        bars.push({ bar: bar, val: val, w: w, lbl: lbl });
      }
      TX(pL, 40 + 200, y0 + 4 * rh + 26, "expanded baseline — bars start near 74, not 0",
        { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      /* top right: accuracy vs number of RNNs */
      var pR = panel(g, 480, 110, 440, 210, { title: "more random RNNs → better, then flat" });
      var ox = 540, oy = 290, cw = 340, ch = 130;
      S("line", { x1: ox, y1: oy, x2: ox + cw, y2: oy, stroke: C.line, "stroke-width": 2 }, pR);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - ch, stroke: C.line, "stroke-width": 2 }, pR);
      TX(pR, ox + cw, oy + 18, "number of RNNs", { "text-anchor": "end", "font-size": 12, fill: C.dim });
      TX(pR, ox + 6, oy - ch + 4, "acc %", { "font-size": 12, fill: C.dim });
      var clO = 74.0, clC = 80.6;
      function accAt(n) { return clO + (80.3 - clO) * (1 - Math.exp(-n / 26)); }
      var pts = [];
      for (var n = 1; n <= 128; n += 2) {
        var px = ox + (n / 128) * cw;
        var py = oy - ((accAt(n) - clO) / (clC - clO)) * ch;
        pts.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3,
        "stroke-dasharray": 900, "stroke-dashoffset": 900 }, pR);
      var mark = S("g", { opacity: 0 }, pR);
      var mx = ox + (64 / 128) * cw;
      S("line", { x1: mx, y1: oy, x2: mx, y2: oy - ch, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5" }, mark);
      TX(mark, mx + 10, oy - ch + 62, "levels off ≈ 64", { "font-size": 13, fill: C.orange });
      TX(mark, ox + cw - 4, oy + 34 - 0, "", {});

      /* bottom right: modality fusion */
      var pF = panel(g, 480, 340, 440, 110, { title: "two modalities beat one" });
      var c1 = S("g", { opacity: 0 }, pF);
      S("rect", { x: 520, y: 380, width: 118, height: 44, rx: 10, fill: "#1a2432", stroke: C.line, "stroke-width": 1.5 }, c1);
      TX(c1, 579, 400, "RGB", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(c1, 579, 417, "≈ 79% dev", { "text-anchor": "middle", "font-size": 13, fill: C.ink });
      var af = arrow(pF, 646, 402, 46, C.dim, 2.5);
      var c2 = S("g", { opacity: 0 }, pF);
      S("rect", { x: 700, y: 380, width: 190, height: 44, rx: 10, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, c2);
      TX(c2, 795, 400, "RGB + depth", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(c2, 795, 417, "≈ 88% dev", { "text-anchor": "middle", "font-size": 13, fill: C.ink });

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ph(t, 0.03 + i * 0.07, 0.16 + i * 0.07);
            bars[i].bar.setAttribute("width", Math.max(2, bars[i].w * e));
            bars[i].val.setAttribute("opacity", ph(t, 0.1 + i * 0.07, 0.2 + i * 0.07));
          }
          curve.setAttribute("stroke-dashoffset", 900 * (1 - ph(t, 0.3, 0.6)));
          mark.setAttribute("opacity", ph(t, 0.6, 0.72));
          c1.setAttribute("opacity", ph(t, 0.7, 0.82));
          af.grow(ph(t, 0.76, 0.88));
          c2.setAttribute("opacity", ph(t, 0.84, 0.96));
        }
      };
    });  /* ============ Scene 5: headline — Table 1 "Both" column ============ */
  step("On RGB-D both modalities, raw-pixel CNN-RNN reaches 86.8% — behind only surface-normal SP+HMP.",
    "Scene 5 / 5 — headline result (Table 1)",
    function (g) {
      var rows = [
        ["SP+HMP (normals)", 87.5, C.sub],
        ["CNN-RNN (raw px)", 86.8, C.teal],
        ["CKM", 86.4, C.sub],
        ["SVM (Bo et al.)", 86.2, C.sub],
        ["Kernel SVM", 83.9, C.sub],
        ["Linear SVM", 81.9, C.sub],
        ["Random Forest", 79.6, C.sub]
      ];
      var lo = 79.6, ov = 87.5, gapv = ov - lo;
      var floor = lo - gapv * 2, ceil = ov + gapv * 0.3;
      var bx = 320, maxW = 520, y0 = 122, rh = 44;
      var bars = [];
      TX(g, bx, y0 - 12, "accuracy on RGB + depth, 51-class Lai et al. test set (%)", { "font-size": 14, fill: C.dim });
      for (var i = 0; i < rows.length; i++) {
        var hot = rows[i][2] === C.teal;
        var lbl = TX(g, bx - 14, y0 + i * rh + 17, rows[i][0],
          { "text-anchor": "end", "font-size": 15, "font-weight": hot ? 700 : 400, fill: rows[i][2] });
        var w = maxW * (rows[i][1] - floor) / (ceil - floor);
        var bar = S("rect", { x: bx, y: y0 + i * rh, width: 2, height: 26, rx: 5,
          fill: hot ? C.teal : "#3a4a5c" }, g);
        var val = TX(g, bx + w + 12, y0 + i * rh + 19, rows[i][1].toFixed(1),
          { "font-size": 15, "font-weight": hot ? 700 : 400, fill: rows[i][2], opacity: 0 });
        bars.push({ bar: bar, val: val, w: w });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, y0 + 7 * rh + 22, "every other row uses hand-engineered sensors or descriptors; CNN-RNN uses raw pixels only",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(note, 480, y0 + 7 * rh + 44, "expanded baseline — bars start near 64, not 0",
        { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ph(t, 0.04 + i * 0.09, 0.2 + i * 0.09);
            bars[i].bar.setAttribute("width", Math.max(2, bars[i].w * e));
            bars[i].val.setAttribute("opacity", ph(t, 0.12 + i * 0.09, 0.24 + i * 0.09));
          }
          note.setAttribute("opacity", ph(t, 0.75, 0.92));
        }
      };
    });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Convolutional-Recursive Deep Learning for 3D Object Classification", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Socher et al. (NIPS 2012): one CNN layer plus random tied RNNs classify RGB-D objects from raw pixels", { "font-size": 16, fill: C.sub });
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