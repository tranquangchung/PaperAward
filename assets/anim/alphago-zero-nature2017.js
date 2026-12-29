/* AlphaGo Zero (Nature 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/alphago-zero-nature2017.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, e) { return a + (b - a) * e; }

  /* ---------- palette (dark card, same family as the other pages) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8",
    panel: "#141b23"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — tabula rasa: random weights ============ */
  step("AlphaGo Zero starts as tabula rasa: random weights, no human games, no hand-coded Go features. " +
       "The only prior knowledge in the whole system is the rules of the game.",
    "No human data · no features · only the rules",
    function (g) {
      var i, j;
      /* mini board */
      var bx = 90, by = 170, bs = 44;
      TX(g, bx + 2 * bs, 140, "raw board s\u209c", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (i = 0; i <= 4; i++) {
        S("line", { x1: bx, y1: by + i * bs, x2: bx + 4 * bs, y2: by + i * bs, stroke: C.line, "stroke-width": 1.2 }, g);
        S("line", { x1: bx + i * bs, y1: by, x2: bx + i * bs, y2: by + 4 * bs, stroke: C.line, "stroke-width": 1.2 }, g);
      }
      S("circle", { cx: bx + bs, cy: by + bs, r: 12, fill: C.ink }, g);
      S("circle", { cx: bx + 3 * bs, cy: by + 2 * bs, r: 12, fill: "#0e1217", stroke: C.ink, "stroke-width": 2 }, g);
      S("circle", { cx: bx + 2 * bs, cy: by + 4 * bs, r: 12, fill: C.ink }, g);
      TX(g, bx + 2 * bs, by + 4 * bs + 44, "17 input planes (last 8 moves)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* network box */
      var nb = box(g, 320, 210, 150, 90, "#12291f", C.teal, 10);
      TX(g, 395, 250, "f\u03b8", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 395, 278, "random weights \u03b8\u2080", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var ab = arrowLine(g, bx + 4 * bs + 12, 255, 314, 255, C.teal);
      /* noisy flat policy bars */
      TX(g, 640, 150, "policy over moves  p", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var bars = [];
      for (i = 0; i < 6; i++) bars.push(box(g, 560 + i * 30, 300, 22, 40, "#22303f", C.slate, 3));
      var aa = arrowLine(g, 476, 255, 540, 255, C.blue);
      TX(g, 640, 345, "flat + noisy: the network knows nothing yet", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 640, 400, "conv 3\u00d73 \u00d7256 + batch norm + ReLU, then 19 or 39 residual blocks",
        { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var w = t * 30;
          for (var k = 0; k < bars.length; k++) {
            var h = 34 + 10 * Math.sin(w + k * 1.7);
            bars[k].setAttribute("height", h);
            bars[k].setAttribute("y", 300 - h);
          }
          reveal(ab, ease(t * 2)); reveal(aa, ease(t * 2 - 0.5));
          nb.setAttribute("fill", "#12291f");
        }
      };
    });

  /* ============ scene 2 — MCTS with PUCT ============ */
  step("Each move runs ~1,600 MCTS simulations. Selection maximizes Q(s,a) + U(s,a): the backed-up value plus an " +
       "exploration bonus favoring moves the network likes but the search has barely visited.",
    "PUCT: value estimate + optimistic exploration bonus",
    function (g) {
      var i;
      var root = { x: 300, y: 170 }, kids = [{ x: 190, y: 290 }, { x: 300, y: 320 }, { x: 420, y: 290 }];
      var leaf = { x: 420, y: 400 };
      TX(g, 300, 128, "position s", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* edges */
      var edges = [];
      edges.push(arrowLine(g, root.x, root.y + 14, kids[0].x, kids[0].y - 14, C.slate));
      edges.push(arrowLine(g, root.x, root.y + 14, kids[1].x, kids[1].y - 14, C.slate));
      edges.push(arrowLine(g, root.x, root.y + 14, kids[2].x, kids[2].y - 14, C.teal));
      var edgeLeaf = arrowLine(g, kids[2].x, kids[2].y + 14, leaf.x, leaf.y - 14, C.teal);
      /* edge labels */
      TX(g, 226, 232, "N=8", { "font-size": 12.5, fill: C.dim });
      TX(g, 296, 240, "N=8", { "font-size": 12.5, fill: C.dim });
      TX(g, 372, 226, "N=2", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      /* nodes */
      S("circle", { cx: root.x, cy: root.y, r: 14, fill: "#1a2430", stroke: C.ink, "stroke-width": 2 }, g);
      for (i = 0; i < 3; i++) S("circle", { cx: kids[i].x, cy: kids[i].y, r: 14, fill: "#1a2430", stroke: i === 2 ? C.teal : C.slate, "stroke-width": 2 }, g);
      var leafC = S("circle", { cx: leaf.x, cy: leaf.y, r: 10, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, leaf.x, leaf.y + 42, "new leaf: expand + evaluate once", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      /* Q labels */
      TX(g, 166, 296, "Q\u0304=-0.1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 300, 350, "Q\u0304=+0.2", { "font-size": 12, fill: C.dim });
      TX(g, 470, 296, "Q\u0304=+0.4, N=2", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      /* PUCT formula panel */
      var fp = box(g, 580, 170, 320, 150, C.panel, C.line, 10);
      TX(g, 600, 205, "select by", { "font-size": 14, fill: C.sub });
      TX(g, 600, 235, "max\u2090  Q(s,a) + U(s,a)", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 600, 272, "U = c_puct \u00b7 P(s,a) \u00b7 \u221a(\u03a3 N(s,b)) / (1 + N(s,a))",
        { "font-size": 14.5, fill: C.gold });
      TX(g, 600, 302, "likes the network, under-visited by the search", { "font-size": 12.5, fill: C.dim });
      /* simulation counter */
      var simTx = TX(g, 600, 366, "simulations: 0 / 1600", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 600, 394, "each simulation ends at one new leaf evaluated by f\u03b8", { "font-size": 12.5, fill: C.dim });
      /* root noise note */
      TX(g, 60, 468, "root priors mixed with Dirichlet noise (\u03b5=0.25) \u2192 every game opens differently",
        { "font-size": 12.5, fill: C.purple });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 3; k++) reveal(edges[k], clamp(e * 3 - k * 0.5, 0, 1));
          reveal(edgeLeaf, clamp(e * 3 - 1.5, 0, 1));
          leafC.setAttribute("r", 6 + 8 * clamp(e * 2 - 1, 0, 1));
          simTx.textContent = "simulations: " + Math.floor(1600 * e) + " / 1600";
        }
      };
    });

  /* ============ scene 3 — the net predicts (p, v) ============ */
  step("The search evaluates each new leaf with one network call: f\u03b8(s\u2032) returns policy priors P(s\u2032,\u00b7) and a value V(s\u2032) — " +
       "under a random one of the 8 board symmetries (rotations / reflections).",
    "One call per simulation: priors P + value V — no rollouts",
    function (g) {
      var i;
      /* board planes in */
      TX(g, 130, 150, "position s\u2032", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (i = 0; i < 4; i++) box(g, 90 + i * 22, 170, 18, 26, "#1a2430", C.slate, 2);
      var aSym = arrowLine(g, 200, 182, 264, 200, C.purple);
      TX(g, 232, 158, "\u00d7 random dihedral", { "font-size": 12, fill: C.purple, "text-anchor": "middle" });
      /* trunk */
      var trunk = box(g, 270, 175, 210, 110, "#221c33", C.purple, 10);
      TX(g, 375, 215, "conv trunk", { "font-size": 19, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 375, 242, "39 residual blocks", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 375, 262, "shared by both heads", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* policy head */
      var ph = box(g, 560, 150, 150, 56, "#122a33", C.blue, 8);
      TX(g, 635, 174, "policy head", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 635, 195, "P(s\u2032,\u00b7) softmax", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var ap = arrowLine(g, 486, 200, 554, 178, C.blue);
      /* value head */
      var vh = box(g, 560, 240, 150, 56, "#2b2113", C.orange, 8);
      TX(g, 635, 264, "value head", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 635, 285, "V(s\u2032) \u2208 [\u22121, +1]", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var av = arrowLine(g, 486, 250, 554, 266, C.orange);
      /* policy bars out */
      var bars = [];
      var hs = [0.9, 0.5, 0.3, 0.15];
      for (i = 0; i < 4; i++) bars.push(box(g, 760 + i * 34, 220 - hs[i] * 70, 24, hs[i] * 70, i === 0 ? C.blue : "#22303f", C.slate, 3));
      S("line", { x1: 752, y1: 220, x2: 906, y2: 220, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 828, 245, "priors over moves", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* value gauge */
      var gTrack = box(g, 760, 285, 150, 14, "#1a2430", C.line, 7);
      var gFill = box(g, 760, 285, 0, 14, C.orange, null, 7);
      TX(g, 762, 275, "V:  \u22121", { "font-size": 12, fill: C.dim });
      TX(g, 906, 275, "+1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var vTx = TX(g, 835, 330, "", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 500, 420, "The value is NOT a random rollout result — it is the network's own estimate of winning.",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(aSym, clamp(e * 3, 0, 1));
          reveal(ap, clamp(e * 3 - 0.7, 0, 1));
          reveal(av, clamp(e * 3 - 0.7, 0, 1));
          trunk.setAttribute("fill", "#221c33");
          var vf = 0.62 * clamp(e * 1.4 - 0.4, 0, 1);
          gFill.setAttribute("width", 150 * vf);
          vTx.textContent = "V \u2248 " + (vf * 2 - 1).toFixed(2);
        }
      };
    });

  /* ============ scene 4 — backup + training on (π, z) ============ */
  step("Games run to the end and the rules decide the winner z = \u00b11. Visit counts become the policy target " +
       "\u03c0 \u221d N\u1d35\u1d38\u02e2, and the network is trained to match both — the search's own statistics are the labels.",
    "Labels come from search, not from humans",
    function (g) {
      /* top: game ends */
      var gp = box(g, 60, 140, 250, 62, "#122a1f", C.teal, 8);
      TX(g, 185, 166, "game ends", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 185, 190, "winner by rules \u2192 z = \u00b11", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* target boxes: z on top, policy below */
      var tv = box(g, 380, 140, 230, 56, "#2b2113", C.orange, 8);
      TX(g, 495, 164, "z \u2208 {\u22121, +1}", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 495, 186, "value target from the rules", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var tp = box(g, 380, 226, 230, 82, "#221c33", C.purple, 8);
      TX(g, 495, 256, "\u03c0 \u221d N(s,\u00b7)\u1d35/\u03c4", { "font-size": 17, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 495, 282, "policy target from visit counts", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 495, 300, "(\u03c4 = 1 \u2192 1/30, annealed)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 316, 168, 374, 162, C.teal);
      var a2 = arrowLine(g, 316, 188, 374, 258, C.teal);
      /* loss box */
      var lp = box(g, 60, 316, 380, 96, C.panel, C.gold, 10);
      TX(g, 250, 351, "l = (z \u2212 v)\u00b2 \u2212 \u03c0\u1d40 log p + c\u2016\u03b8\u2016\u00b2", { "font-size": 19, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(g, 250, 381, "value MSE  +  policy cross-entropy  +  L2", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 402, "replayed buffer, batches of 2,048 positions", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a3 = arrowLine(g, 376, 272, 444, 332, C.purple);
      /* net + gradient */
      var nb = box(g, 620, 320, 140, 80, "#12291f", C.teal, 10);
      TX(g, 690, 355, "f\u03b8", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 690, 382, "SGD update", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var ag = arrowLine(g, 620, 366, 448, 362, C.red, 2.5);
      TX(g, 540, 396, "\u2207\u03b8", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 452, "the improved net then drives the NEXT round of self-play — the loop repeats for millions of games",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(a1, clamp(e * 3, 0, 1));
          reveal(a2, clamp(e * 3 - 0.4, 0, 1));
          reveal(a3, clamp(e * 3 - 0.8, 0, 1));
          reveal(ag, clamp(e * 2.4 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — Elo learning curves ============ */
  step("Against the supervised-learning baseline (human moves only) AlphaGo Zero climbs past the AlphaGo Lee level in 36 hours " +
       "and keeps improving for 40 days — the curve never dips, because self-play has no fixed human style to forget.",
    "36 h to Lee level · smooth all the way up",
    function (g) {
      var i;
      var ox = 140, oy = 430, pw = 700, ph = 280;
      /* axes */
      S("line", { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: C.slate, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: C.slate, "stroke-width": 1.5 }, g);
      TX(g, ox + pw / 2, oy + 34, "self-play time", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, oy - ph / 2, "Elo", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* SL curve: fast start, plateau */
      var slPts = [], azPts = [];
      for (i = 0; i <= 40; i++) {
        var u = i / 40;
        slPts.push([ox + u * pw, oy - (0.42 + 0.28 * (1 - Math.exp(-u * 7))) * ph]);
        azPts.push([ox + u * pw, oy - (0.05 + 0.85 * (1 / (1 + Math.exp(-(u - 0.42) * 9)))) * ph]);
      }
      function pathOf(pts) {
        var d = "M " + pts[0][0] + " " + pts[0][1];
        for (var k = 1; k < pts.length; k++) d += " L " + pts[k][0] + " " + pts[k][1];
        return d;
      }
      var slLn = S("path", { d: pathOf(slPts), stroke: C.slate, "stroke-width": 2.5, fill: "none" }, g);
      var azLn = S("path", { d: pathOf(azPts), stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      slLn.__len = slLn.getTotalLength(); azLn.__len = azLn.getTotalLength();
      /* Lee line */
      var ly = oy - 0.52 * ph;
      var ll = S("line", { x1: ox, y1: ly, x2: ox + pw, y2: ly, stroke: C.gold, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
      TX(g, ox + pw + 8, ly + 4, "Lee", { "font-size": 13, fill: C.gold, "font-weight": 700 });
      /* crossing marker ~36h */
      var mx = ox + 0.36 * pw, my = ly;
      var mk = S("circle", { cx: mx, cy: my, r: 6, fill: C.gold, stroke: "#0e1217", "stroke-width": 2 }, g);
      var mkt = TX(g, mx + 14, my - 14, "passes Lee @ 36 h", { "font-size": 13, "font-weight": 700, fill: C.gold });
      /* labels */
      TX(g, ox + 24, oy - 24, "SL (human moves only)", { "font-size": 13.5, fill: C.slate, "font-weight": 700 });
      TX(g, ox + 24, oy - ph + 22, "AlphaGo Zero (self-play only)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(g, ox + pw - 10, oy - 16, "no plateau · no forgetting", { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(slLn, clamp(e * 2, 0, 1));
          reveal(azLn, clamp(e * 2 - 0.3, 0, 1));
          var m = clamp(e * 2.4 - 1.7, 0, 1);
          mk.setAttribute("r", 6 * m);
          mkt.setAttribute("opacity", m);
        }
      };
    });

  /* ============ scene 6 — headline: tournament bars ============ */
  step("In 40 days of self-play on a single machine, AlphaGo Zero beat AlphaGo Master 89\u201311 and AlphaGo Lee 100\u20130 — " +
       "with zero human knowledge beyond the rules. Search + a neural net, self-fed, is enough.",
    "One machine · 40 days · no human data",
    function (g) {
      var i;
      var rows = [
        ["AlphaGo Zero", 5185, C.teal],
        ["AlphaGo Master", 4858, C.blue],
        ["AlphaGo Lee", 3739, C.slate],
        ["AlphaGo Fan", 3144, C.dim],
        ["raw net (no search)", 3055, C.dim]
      ];
      var maxE = 5400, bx = 300, bw = 520, by0 = 160, rh = 52;
      TX(g, 40, 128, "Elo tournament (self-play, 400 games each)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y = by0 + i * rh;
        TX(g, bx - 14, y + 24, rows[i][0], { "font-size": 14.5, fill: i === 0 ? C.ink : C.sub, "font-weight": i === 0 ? 800 : 400, "text-anchor": "end" });
        bars.push(box(g, bx, y, 0, 30, rows[i][2], null, 4));
        bars[i].__w = rows[i][1] / maxE * bw;
        bars[i].__y = y;
        vals.push(TX(g, bx + 10, y + 22, "", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      }
      var scores = [
        ["89\u201311", "vs Master"],
        ["100\u20130", "vs Lee"],
        ["Elo 5,185", "final rating"]
      ];
      for (i = 0; i < 3; i++) {
        var sx = 90 + i * 300;
        var sp = box(g, sx, 430, 260, 56, C.panel, i === 0 ? C.teal : C.line, 10);
        TX(g, sx + 130, 456, scores[i][0], { "font-size": 20, "font-weight": 800, fill: i === 0 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, sx + 130, 476, scores[i][1] + " \u00b7 100-game match", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp(t * 1.6 - k * 0.12, 0, 1));
            bars[k].setAttribute("width", bars[k].__w * e);
            vals[k].setAttribute("x", bx + bars[k].__w * e + 10);
            vals[k].textContent = e > 0.05 ? String(rows[k][1]) : "";
          }
        }
      };
    });

  /* ---------- mount: controls + player ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AlphaGo Zero: learning Go from nothing", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Silver et al., Nature 2017 — the self-play loop, from random weights to 89\u201311 over Master", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    root.appendChild(svg);

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      g.__api = s.build(g);
      g.__cap = s.caption;
      g.__foot = s.footer;
      return g;
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border:none;border-radius:9px;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#fff}.pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = label;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;line-height:1.45;color:#c6d0da;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { var n = parseInt(q, 10); if (n >= 1 && n <= scenes.length) { idx = n - 1; t = 1; playing = false; } }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    var DUR = 2600, HOLD = 500;
    function render() {
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === idx ? "" : "none");
      var sc = scenes[idx];
      sc.__api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.__foot;
      capTx.textContent = sc.__cap;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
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
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.textContent = ""; };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();