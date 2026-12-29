/* Learning to Simulate Complex Physics with Graph Networks (ICML 2020)
 * — Sanchez-Gonzalez, Godwin, Pfaff, Ying, Leskovec & Battaglia.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/fair-representations-icml2013.js.
 * Usage: <script src="assets/anim/gns-icml2020.js"></script>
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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
  /* ---------- scene 1: particles as a graph ---------- */
  step("Matter as particles: the water column on the left is the same scene as the graph on the right.",
    "particles = nodes; neighboring pairs = edges", function (g) {
      var pL = panel(g, 40, 110, 420, 330, { title: "Water dam-break (rendered)" });
      var pR = panel(g, 500, 110, 420, 330, { title: "The same scene as a graph" });
      S("rect", { x: 90, y: 160, width: 210, height: 210, fill: "none", stroke: C.line }, pL);
      S("rect", { x: 550, y: 160, width: 210, height: 210, fill: "none", stroke: C.line }, pR);
      var dots = [];
      for (var i = 0; i < 6; i++) for (var j = 0; j < 5; j++) dots.push([115 + j * 16, 345 - i * 16]);
      dots.push([230, 300], [250, 275], [265, 250], [255, 225], [275, 205], [240, 250]);
      var nL = [], nR = [], eR = [];
      var pos = dots.map(function (d) { return [d[0], d[1]]; });
      var posR = dots.map(function (d) { return [d[0] + 460, d[1]]; });
      for (var a = 0; a < pos.length; a++) {
        nL.push(S("circle", { cx: pos[a][0], cy: pos[a][1], r: 4.5, fill: C.blue, opacity: 0 }, pL));
      }
      for (var b = 0; b < pos.length; b++) {
        for (var c = b + 1; c < pos.length; c++) {
          var dx = pos[b][0] - pos[c][0], dy = pos[b][1] - pos[c][1];
          if (dx * dx + dy * dy < 20 * 20) {
            eR.push(S("line", { x1: posR[b][0], y1: posR[b][1], x2: posR[c][0], y2: posR[c][1],
              stroke: C.dim, "stroke-width": 1, opacity: 0 }, pR));
          }
        }
      }
      for (var d2 = 0; d2 < posR.length; d2++) {
        nR.push(S("circle", { cx: posR[d2][0], cy: posR[d2][1], r: 5, fill: C.teal, opacity: 0 }, pR));
      }
      var lblL = TX(pL, 245, 405, "node = position + 5 past velocities + material",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var lblR = TX(pR, 705, 405, "edges within connectivity radius R",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var mid = arrow(g, 462, 275, 36, C.teal, 3);
      mid.g.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var n = 0; n < nL.length; n++) nL[n].setAttribute("opacity", ease((t - 0.05 - n * 0.008) / 0.12));
          mid.grow(ease((t - 0.45) / 0.12));
          mid.g.setAttribute("opacity", ease((t - 0.45) / 0.12));
          for (var e = 0; e < eR.length; e++) eR[e].setAttribute("opacity", 0.6 * ease((t - 0.55 - e * 0.006) / 0.12));
          for (var m = 0; m < nR.length; m++) nR[m].setAttribute("opacity", ease((t - 0.55 - m * 0.008) / 0.12));
          lblL.setAttribute("opacity", ease((t - 0.3) / 0.15));
          lblR.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 2: encode - process - decode ---------- */
  step("One learned step: encode the particles, pass messages, decode accelerations, integrate.",
    "dθ = ENCODER + PROCESSOR + DECODER, wrapped around a fixed Euler update", function (g) {
      var pE = panel(g, 40, 120, 260, 230, { title: "ENCODER", tcolor: C.blue });
      var linesE = ["one node per particle", "edges within radius R", "relative displacements", "128-d latent vectors"];
      var gE = linesE.map(function (s, i) {
        return TX(pE, 60, 170 + i * 34, s, { "font-size": 14, fill: C.sub, opacity: 0 });
      });
      var pP = panel(g, 350, 120, 260, 230, { title: "PROCESSOR", tcolor: C.teal });
      var linesP = ["M = 10 GN rounds", "unshared parameters", "neighbors exchange messages", "G(m+1) = GN(Gm)"];
      var gP = linesP.map(function (s, i) {
        return TX(pP, 370, 170 + i * 34, s, { "font-size": 14, fill: C.sub, opacity: 0 });
      });
      var pD = panel(g, 660, 120, 260, 230, { title: "DECODER", tcolor: C.orange });
      var linesD = ["read the final graph", "y_i per particle", "semantics: acceleration"];
      var gD = linesD.map(function (s, i) {
        return TX(pD, 680, 170 + i * 34, s, { "font-size": 14, fill: C.sub, opacity: 0 });
      });
      var a1 = arrow(g, 302, 235, 44, C.teal, 3);
      var a2 = arrow(g, 612, 235, 44, C.teal, 3);
      var pU = panel(g, 350, 385, 260, 80, { title: "Update (fixed)" });
      TX(pU, 480, 430, "Euler: v += a·dt,  p += v·dt", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var loop = S("path", { d: "M 790 355 L 790 425 L 615 425", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var loop2 = S("path", { d: "M 350 425 L 170 425 L 170 355", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var hd = S("path", { d: "M 170 350 l -5 9 l 10 0 z", fill: C.dim, opacity: 0 }, g);
      var eq = eqLine(g, 480, 485, [{ t: "y" }, { t: "i", m: "sub" }, { t: " = δ" }, { t: "v", m: "sub" }, { t: "(v" }, { t: "i", m: "sub" }, { t: "M", m: "sup" }, { t: ")" }], { "text-anchor": "middle", "font-size": 20 });
      eq.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < gE.length; i++) gE[i].setAttribute("opacity", ease((t - 0.05 - i * 0.07) / 0.12));
          a1.grow(ease((t - 0.3) / 0.12));
          for (var j = 0; j < gP.length; j++) gP[j].setAttribute("opacity", ease((t - 0.35 - j * 0.07) / 0.12));
          a2.grow(ease((t - 0.62) / 0.12));
          for (var k = 0; k < gD.length; k++) gD[k].setAttribute("opacity", ease((t - 0.68 - k * 0.07) / 0.12));
          loop.setAttribute("opacity", ease((t - 0.85) / 0.15));
          loop2.setAttribute("opacity", ease((t - 0.88) / 0.15));
          hd.setAttribute("opacity", ease((t - 0.95) / 0.1));
          eq.setAttribute("opacity", ease((t - 0.9) / 0.15));
        }
      };
    });

  /* ---------- scene 3: one message-passing round ---------- */
  step("One round: every node aggregates its neighbors; ten rounds let splashes travel.",
    "messages hop outward each round; 10 rounds, unshared weights", function (g) {
      var pA = panel(g, 40, 120, 420, 300, { title: "Before round m" });
      var pB = panel(g, 500, 120, 420, 300, { title: "After round m" });
      var center = [250, 260], centerR = [710, 260];
      var nbrs = [[170, 190], [330, 190], [160, 300], [330, 320], [250, 160], [250, 350]];
      var nbrsR = nbrs.map(function (p) { return [p[0] + 460, p[1]]; });
      var edgesA = [], edgesB = [];
      for (var i = 0; i < nbrs.length; i++) {
        edgesA.push(S("line", { x1: nbrs[i][0], y1: nbrs[i][1], x2: center[0], y2: center[1], stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, pA));
        edgesB.push(S("line", { x1: nbrsR[i][0], y1: nbrsR[i][1], x2: centerR[0], y2: centerR[1], stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, pB));
      }
      var dotsA = nbrs.map(function (p) { return S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.blue, opacity: 0 }, pA); });
      var dotsB = nbrsR.map(function (p) { return S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.blue, opacity: 0 }, pB); });
      var cA = S("circle", { cx: center[0], cy: center[1], r: 9, fill: C.ink, opacity: 0 }, pA);
      var cB = S("circle", { cx: centerR[0], cy: centerR[1], r: 12, fill: C.teal, opacity: 0 }, pB);
      var msgs = [];
      for (var j = 0; j < nbrs.length; j++) {
        msgs.push(S("circle", { cx: (nbrs[j][0] + center[0]) / 2, cy: (nbrs[j][1] + center[1]) / 2, r: 4, fill: C.orange, opacity: 0 }, pA));
      }
      var note = TX(g, 480, 445, "each round = one graph-network block GN with its own MLPs",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var eq = eqLine(g, 480, 478, [{ t: "G" }, { t: "m+1", m: "sup" }, { t: " = GN" }, { t: "m+1", m: "sub" }, { t: "(G" }, { t: "m", m: "sup" }, { t: ")" }], { "text-anchor": "middle", "font-size": 20 });
      eq.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < edgesA.length; i++) {
            edgesA[i].setAttribute("opacity", ease((t - 0.05 - i * 0.04) / 0.1));
            edgesB[i].setAttribute("opacity", 0.9 * ease((t - 0.5 - i * 0.04) / 0.1));
          }
          for (var d = 0; d < dotsA.length; d++) {
            dotsA[d].setAttribute("opacity", ease((t - 0.02) / 0.1));
            dotsB[d].setAttribute("opacity", ease((t - 0.45) / 0.1));
          }
          cA.setAttribute("opacity", ease((t - 0.02) / 0.1));
          cB.setAttribute("opacity", ease((t - 0.45) / 0.1));
          for (var m2 = 0; m2 < msgs.length; m2++) {
            msgs[m2].setAttribute("opacity", ease((t - 0.2 - m2 * 0.05) / 0.1));
          }
          note.setAttribute("opacity", ease((t - 0.75) / 0.15));
          eq.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  /* ---------- scene 4: the rollout loop ---------- */
  step("The trained network runs the whole simulation: predict the change, integrate, repeat — the learned updater replaces the solver.",
    "same encoder–processor–decoder fires every timestep; here it rolls 800 steps", function (g) {
      var pL = panel(g, 40, 110, 380, 330, { title: "Dam-break, rolled forward" });
      S("rect", { x: 70, y: 160, width: 300, height: 240, fill: "none", stroke: C.line }, pL);
      var col = S("rect", { x: 80, y: 210, width: 90, height: 190, fill: C.blue, opacity: 0.7 }, pL);
      var pud = S("rect", { x: 80, y: 380, width: 60, height: 20, fill: C.blue, opacity: 0.7 }, pL);
      var tick = TX(pL, 230, 432, "t = 0 / 800", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var boxA = panel(g, 470, 140, 150, 64, {});
      var eqA = eqLine(g, 545, 180, [{ t: "state  X" }, { t: "t", m: "sup" }], { "text-anchor": "middle", "font-size": 20 });
      var boxB = panel(g, 700, 140, 210, 64, {});
      TX(boxB, 805, 165, "graph network predicts", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var eqB = eqLine(g, 805, 192, [{ t: "Δ" }, { t: "θ", m: "sub" }], { "text-anchor": "middle", "font-size": 18 });
      var boxC = panel(g, 565, 300, 300, 64, {});
      TX(boxC, 715, 325, "Euler integration", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var eqC = eqLine(g, 715, 352, [{ t: "X" }, { t: "t+1", m: "sup" }, { t: " = Update(X" }, { t: "t", m: "sub" },
        { t: ", d" }, { t: "θ", m: "sub" }, { t: ")" }], { "text-anchor": "middle", "font-size": 17 });
      var a1 = sarr(g, 622, 172, 696, 172, C.teal, 3);
      var a2 = sarr(g, 805, 206, 745, 298, C.teal, 3);
      var a3 = sarr(g, 563, 332, 545, 206, C.dim, 3);
      TX(g, 660, 196, "forward pass", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var fb = TX(g, 535, 275, "feed the new state back", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 });
      boxA.setAttribute("opacity", 0); eqA.setAttribute("opacity", 0);
      boxB.setAttribute("opacity", 0); eqB.setAttribute("opacity", 0);
      boxC.setAttribute("opacity", 0); eqC.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          var h = 190 - 160 * e;
          col.setAttribute("height", h);
          col.setAttribute("y", 400 - h);
          col.setAttribute("opacity", 0.7 * (1 - e));
          var ph = 8 + 16 * e;
          pud.setAttribute("height", ph);
          pud.setAttribute("y", 400 - ph);
          pud.setAttribute("width", 60 + 240 * e);
          tick.textContent = "t = " + Math.round(t * 800) + " / 800";
          var eA = ease(clamp(t * 3, 0, 1));
          boxA.setAttribute("opacity", eA); eqA.setAttribute("opacity", eA);
          a1.grow(clamp(t * 3 - 0.4, 0, 1));
          var eB = ease(clamp(t * 3 - 0.8, 0, 1));
          boxB.setAttribute("opacity", eB); eqB.setAttribute("opacity", eB);
          a2.grow(clamp(t * 3 - 1.2, 0, 1));
          var eC = ease(clamp(t * 3 - 1.6, 0, 1));
          boxC.setAttribute("opacity", eC); eqC.setAttribute("opacity", eC);
          a3.grow(clamp(t * 3 - 2.0, 0, 1));
          fb.setAttribute("opacity", ease(clamp(t * 3 - 2.2, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: Table 1 rollout errors ---------- */
  step("One architecture, twelve systems — rollout error stays small everywhere, from goop to 3D water.",
    "Table 1, selected rows: rollout MSE (×10⁻³) — lower is better", function (g) {
      panel(g, 40, 105, 880, 370, { title: "Rollout MSE (×10⁻³) — lower is better" });
      S("line", { x1: 90, y1: 420, x2: 890, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { n: "MULTIMATERIAL", v: 16.9, s: "16.9", c: C.blue },
        { n: "WATERRAMPS", v: 11.6, s: "11.6", c: C.teal },
        { n: "WATER-3D", v: 10.1, s: "10.1", c: C.teal },
        { n: "BOXBATH", v: 4.2, s: "4.2", c: C.orange },
        { n: "GOOP-3D", v: 0.618, s: "0.618", c: C.red },
        { n: "SAND-3D", v: 0.554, s: "0.554", c: C.orange }
      ];
      var bars = [], vals = [], labs = [];
      var slot = 800 / 6;
      for (var i = 0; i < data.length; i++) {
        var cx = 90 + slot * i + slot / 2;
        bars.push(S("rect", { x: cx - 32, y: 420, width: 64, height: 0, fill: data[i].c, opacity: 0.85 }, g));
        vals.push(TX(g, cx, 408, data[i].s, { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, cx, 444, data[i].n, { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i = 0; i < data.length; i++) {
            var e = ease(clamp(t * 2 - i * 0.12, 0, 1));
            var h = data[i].v * 16 * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 420 - h);
            vals[i].setAttribute("y", 420 - h - 8);
            vals[i].setAttribute("opacity", ease(clamp(t * 2.5 - i * 0.15 - 0.7, 0, 1)));
            labs[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.1, 0, 1)));
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Takeaway: one graph-network simulator for water, goop, sand and mixtures — learned from one-step transitions alone.",
    "Learning to Simulate Complex Physics with Graph Networks — ICML 2020", function (g) {
      var head = TX(g, 480, 165, "Physics, learned by message-passing.",
        { "font-size": 34, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eq = eqLine(g, 480, 245, [{ t: "X" }, { t: "t+1", m: "sup" }, { t: " = Update(X" }, { t: "t", m: "sub" },
        { t: ", d" }, { t: "θ", m: "sub" }, { t: ")" }], { "text-anchor": "middle", "font-size": 26 });
      eq.setAttribute("opacity", 0);
      var chips = [
        { x: 83, w: 150, t: "one architecture" },
        { x: 249, w: 250, t: "water · goop · sand · mixtures" },
        { x: 515, w: 170, t: "85k particles at test" },
        { x: 701, w: 160, t: "5000-step rollouts" }
      ];
      var chipG = [];
      for (var i = 0; i < chips.length; i++) {
        var cp = panel(g, chips[i].x, 300, chips[i].w, 44, { rx: 22, stroke: C.teal, fill: "#12201c" });
        TX(cp, chips[i].x + chips[i].w / 2, 327, chips[i].t, { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
        cp.setAttribute("opacity", 0);
        chipG.push(cp);
      }
      var sub = TX(g, 480, 415, "Unrolled for 5000 steps — 8× longer than training — in a domain 32× larger with 85k particles.",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          head.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          eq.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
          for (var i = 0; i < chipG.length; i++) {
            chipG[i].setAttribute("opacity", ease(clamp(t * 3 - 1.0 - i * 0.25, 0, 1)));
          }
          sub.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
        }
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Learning to Simulate Complex Physics with Graph Networks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Sanchez-Gonzalez, Godwin, Pfaff, Ying, Leskovec & Battaglia — ICML 2020 — one graph network for water, goop and sand", { "font-size": 14, fill: C.sub });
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
