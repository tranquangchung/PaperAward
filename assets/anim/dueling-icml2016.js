/* Dueling Network Architectures (ICML 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dueling-icml2016.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fade helper: list of [element, appearTime] */
  function reveal(list, t) {
    for (var i = 0; i < list.length; i++)
      list[i][0].setAttribute("opacity", clamp((t - list[i][1]) * 8, 0, 1));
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

  /* ============ scene 1 — the corridor problem ============ */
  step("The corridor: 10 states, 5 actions — only one path reaches reward (Fig. 3a).",
    "Corridor (Fig. 3a) · TD(λ = 0) · squared Bellman error · ε-greedy, ε = 0.001",
    function (g) {
      var N = 12, cw = 62, gap = 5, x0 = 60, y = 190, i;
      TX(g, 60, 145, "star = start · red = reward · game ends on arrival — every other state's value comes only from bootstrapping",
        { "font-size": 16, fill: C.sub });
      var cells = [];
      for (i = 0; i < N; i++) {
        var isStart = i === 0, isGoal = i === N - 1;
        var cell = S("rect", {
          x: x0 + i * (cw + gap), y: y, width: cw, height: 40, rx: 5,
          fill: isGoal ? C.red : isStart ? "#232c37" : "#14313b", stroke: C.line, "stroke-width": 1
        }, g);
        cells.push(cell);
        if (isStart) TX(g, x0 + i * (cw + gap) + cw / 2, y + 27, "★", { "font-size": 18, fill: C.orange, "text-anchor": "middle" });
        if (isGoal) TX(g, x0 + i * (cw + gap) + cw / 2, y + 27, "R", { "font-size": 17, fill: "#0e1217", "text-anchor": "middle", "font-weight": 800 });
        if (i > 0 && i < N - 1) TX(g, x0 + i * (cw + gap) + cw / 2, y + 62, String(i), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      /* trail + agent */
      var tx0 = x0 + 15, tx1 = x0 + (N - 1) * (cw + gap) + cw / 2;
      var trail = S("line", { x1: tx0, y1: y + 20, x2: tx1, y2: y + 20, stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var L = trail.getTotalLength();
      trail.setAttribute("stroke-dasharray", L);
      var agent = S("circle", { cx: tx0, cy: y + 20, r: 8, fill: C.orange }, g);
      /* action chips */
      var acts = ["↑ up", "↓ down", "← left", "→ right", "— no-op"];
      for (i = 0; i < 5; i++) {
        S("rect", { x: 60 + i * 104, y: 300, width: 92, height: 34, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 60 + i * 104 + 46, 322, acts[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60 + 5 * 104 + 16, 322, "…same 5 actions from every state", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "corridors built" },
        { x: 480, c: C.teal, label: "actions tested" },
        { x: 780, c: C.blue, label: "TD(λ)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.8, 0, 1));
          trail.setAttribute("stroke-dashoffset", L * (1 - e));
          agent.setAttribute("cx", lerp(tx0, tx1, e));
          ctr.set([fmt(3), "5 / 10 / 20", "0"]);
        }
      };
    });

  /* ============ scene 2 — single-stream vs dueling ============ */
  step("Same trunk, two heads: dueling splits Q into state value V and advantages A (Fig. 1).",
    "Fig. 1 · Eq. (9): Q(s,a) = V(s) + [ A(s,a) − mean over actions of A(s,·) ]",
    function (g) {
      var els = []; /* [el, appearTime] */
      function box(x, y, w, h, label, fill, stroke, tc) {
        var at = els.length * 0.02;
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke, "stroke-width": 1.4, opacity: 0 }, g);
        var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: tc || C.ink, "text-anchor": "middle", opacity: 0 });
        els.push([r, at], [t, at]);
        return { r: r, t: t };
      }
      function line(x1, y1, x2, y2) {
        var at = els.length * 0.02;
        var p = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 1.4, opacity: 0 }, g);
        els.push([p, at]);
        return p;
      }
      /* --- single-stream panel (left) --- */
      TX(g, 250, 128, "single-stream Q-network", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      box(205, 140, 90, 30, "state s", "#1a222c", C.line);
      line(250, 170, 250, 188);
      box(180, 188, 140, 34, "shared trunk", "#1a222c", C.blue);
      var i;
      for (i = 0; i < 5; i++) {
        var cx = 250 + (i - 2) * 68;
        line(250, 222, cx, 258);
        box(cx - 29, 258, 58, 26, "Q(a" + (i + 1) + ")", "#232c37", C.line);
      }
      TX(g, 250, 322, "each head must learn its action's value alone —", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 344, "noisy when many actions share one state value", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* --- dueling panel (right) --- */
      TX(g, 710, 128, "dueling Q-network", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      box(665, 140, 90, 30, "state s", "#1a222c", C.line);
      line(710, 170, 710, 188);
      box(640, 188, 140, 34, "shared trunk", "#1a222c", C.blue);
      line(690, 222, 645, 256);
      box(600, 256, 80, 30, "V(s)", "#123f33", C.teal, C.teal);
      line(735, 222, 770, 250);
      for (i = 0; i < 5; i++) {
        var ay = 244 + i * 27;
        line(735, 222, 762, ay + 11);
        box(762, ay, 96, 22, "A(a" + (i + 1) + ")", "#3d2c12", C.orange, C.orange);
        line(810, ay + 11, 730, 352);
      }
      line(640, 271, 690, 352);
      var comb = box(640, 352, 140, 30, "combine (Eq. 9)", "#123f33", C.teal, C.teal);
      TX(g, 710, 420, "Q(s,a) = V(s) + [ A(s,a) − mean A ]   (Eq. 9)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          reveal(els, t * 1.5);
          comb.r.setAttribute("stroke-width", 1.4 + 1.6 * ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — mean-subtraction, toy numbers ============ */
  step("Toy: V = 10, A = [+2, +1, 0, 0, −0.5] → subtract mean A = +0.5 → Q = [11.5, 10.5, 9.5, 9.5, 9.0].",
    "Eq. (9) · mean A = +0.5 · Q keeps the shape of A, shifted down by the mean · toy numbers",
    function (g) {
      var A = [2, 1, 0, 0, -0.5], V = 10, meanA = 0.5;
      var Q = [], i;
      for (i = 0; i < 5; i++) Q.push(V + A[i] - meanA);
      var base = 300, upx = 45, pitch = 70;
      /* left panel: raw advantages */
      TX(g, 250, 135, "advantages  A(s,·)", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 60, y1: base, x2: 440, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, base + 20, "A = 0", { "font-size": 13, fill: C.dim });
      var abars = [], alab = [];
      for (i = 0; i < 5; i++) {
        var ax = 110 + i * pitch, h = Math.abs(A[i]) * upx;
        abars.push(S("rect", { x: ax - 22, y: base, width: 44, height: 0, rx: 3, fill: A[i] >= 0 ? C.orange : C.red, opacity: A[i] === 0 ? 0.35 : 1 }, g));
        alab.push(TX(g, ax, A[i] >= 0 ? base - h - 8 : base + h + 20, (A[i] > 0 ? "+" : "") + A[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var meanLine = S("line", { x1: 60, y1: base - meanA * upx, x2: 440, y2: base - meanA * upx, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "6 4", opacity: 0 }, g);
      var meanTx = TX(g, 440, base - meanA * upx - 8, "mean A = +0.5", { "font-size": 14, fill: C.orange, "text-anchor": "end", opacity: 0 });
      /* arrow */
      var arrow = S("path", { d: "M462 260 L500 260 M492 252 L502 260 L492 268", stroke: C.sub, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var arrowTx = TX(g, 481, 236, "− mean", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* right panel: Q bars from the V line */
      TX(g, 710, 135, "Q(s,a) = V + (A − mean A)", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var vline = S("line", { x1: 520, y1: base, x2: 900, y2: base, stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var vTx = TX(g, 520, base + 20, "V = 10", { "font-size": 14, fill: C.teal, opacity: 0 });
      var qbars = [], qlab = [];
      for (i = 0; i < 5; i++) {
        var qx = 570 + i * pitch, cA = A[i] - meanA, qh = Math.abs(cA) * upx;
        qbars.push(S("rect", { x: qx - 22, y: base, width: 44, height: 0, rx: 3, fill: cA >= 0 ? C.teal : C.red, opacity: cA === 0 ? 0.35 : 1 }, g));
        qlab.push(TX(g, qx, cA >= 0 ? base - qh - 8 : base + qh + 20, Q[i].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "mean of A" },
        { x: 480, c: C.teal, label: "V(s)  (toy)" },
        { x: 780, c: C.blue, label: "spread of Q  (max − min)" }
      ]);
      return {
        update: function (t) {
          var growA = ease(clamp(t / 0.35, 0, 1));
          var mv = ease(clamp((t - 0.35) / 0.15, 0, 1));
          var growQ = ease(clamp((t - 0.5) / 0.35, 0, 1));
          var labs = ease(clamp((t - 0.85) / 0.15, 0, 1));
          var i2, h;
          for (i2 = 0; i2 < 5; i2++) {
            h = Math.abs(A[i2]) * upx * growA;
            abars[i2].setAttribute("y", A[i2] >= 0 ? base - h : base);
            abars[i2].setAttribute("height", Math.max(h, A[i2] === 0 ? 3 : 0));
            alab[i2].setAttribute("y", A[i2] >= 0 ? base - Math.abs(A[i2]) * upx - 8 : base + Math.abs(A[i2]) * upx + 20);
            alab[i2].setAttribute("opacity", growA);
            h = Math.abs(A[i2] - meanA) * upx * growQ;
            qbars[i2].setAttribute("y", A[i2] - meanA >= 0 ? base - h : base);
            qbars[i2].setAttribute("height", Math.max(h, A[i2] === meanA ? 3 : 0));
            qlab[i2].setAttribute("y", A[i2] - meanA >= 0 ? base - Math.abs(A[i2] - meanA) * upx - 8 : base + Math.abs(A[i2] - meanA) * upx + 20);
            qlab[i2].setAttribute("opacity", growQ);
          }
          meanLine.setAttribute("opacity", mv); meanTx.setAttribute("opacity", mv);
          vline.setAttribute("opacity", growQ); vTx.setAttribute("opacity", growQ);
          arrow.setAttribute("opacity", mv); arrowTx.setAttribute("opacity", mv);
          ctr.set([mv > 0 ? "+0.5" : "—", growQ > 0 ? "10" : "—", growQ > 0.999 ? "2.5" : "—"]);
          void labs;
        }
      };
    });

  /* ============ scene 4 — non-identifiable, but Eq. 9 pins it down ============ */
  step("Eq. (7) Q = V + A cannot tell V from A — two splits give the same Q. Eq. (9) forces mean A = 0.",
    "Eq. (7): Q = V + A (any split fits) · Eq. (9): Q = V + (A − mean A) pins V and A · toy numbers",
    function (g) {
      var Q = [11.5, 10.5, 9.5, 9.5, 9.0], i;
      function chipRow(y, vLabel, vFill, aVals, at) {
        var els = [];
        var v = S("rect", { x: 70, y: y, width: 90, height: 26, rx: 6, fill: vFill, stroke: C.line, opacity: 0 }, g);
        var vt = TX(g, 115, y + 18, vLabel, { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        els.push([v, at], [vt, at]);
        for (i = 0; i < 5; i++) {
          var ax = 185 + i * 72;
          var c = S("rect", { x: ax, y: y, width: 64, height: 26, rx: 6, fill: "#3d2c12", stroke: C.orange, opacity: 0 }, g);
          var ct = TX(g, ax + 32, y + 18, (aVals[i] > 0 ? "+" : "") + aVals[i], { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
          els.push([c, at], [ct, at]);
        }
        return els;
      }
      function qRow(y, at) {
        var els = [];
        for (i = 0; i < 5; i++) {
          var qx = 585 + i * 66;
          var c = S("rect", { x: qx, y: y, width: 64, height: 26, rx: 6, fill: "#123f33", stroke: C.teal, opacity: 0 }, g);
          var ct = TX(g, qx + 32, y + 18, Q[i].toFixed(1), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
          els.push([c, at], [ct, at]);
        }
        return els;
      }
      var row1 = chipRow(140, "V = 10", "#123f33", [2, 1, 0, 0, -0.5], 0.0);
      var row1q = qRow(140, 0.05);
      var row2 = chipRow(210, "V = 8", "#1a222c", [3.5, 2.5, 1.5, 1.5, 1.0], 0.3);
      var row2q = qRow(210, 0.35);
      var ar1 = S("path", { d: "M555 153 L580 153 M573 146 L582 153 L573 160", stroke: C.dim, fill: "none", "stroke-width": 1.6, opacity: 0 }, g);
      var ar2 = S("path", { d: "M555 223 L580 223 M573 216 L582 223 L573 230", stroke: C.dim, fill: "none", "stroke-width": 1.6, opacity: 0 }, g);
      var eq7 = TX(g, 480, 116, "Eq. (7):  Q = V + A", { "font-size": 17, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var same = TX(g, 480, 274, "same Q — either split fits Eq. (7): V and A are NOT identifiable", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var check = TX(g, 936, 160, "✓", { "font-size": 24, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cross = TX(g, 936, 230, "✗", { "font-size": 24, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var eq9 = TX(g, 480, 330, "Eq. (9): mean-subtraction forces mean A = 0", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var verdict = TX(g, 480, 362, "top row: mean A = 0 ✓   ·   bottom row: mean A = +2 ✗ — only Eq. (9)'s split is the network's", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "mean A · top row" },
        { x: 480, c: C.red, label: "mean A · bottom row" },
        { x: 780, c: C.blue, label: "Q values (identical)" }
      ]);
      return {
        update: function (t) {
          reveal(row1.concat(row1q), t * 2.2);
          reveal(row2.concat(row2q), clamp((t - 0.3) * 2.2, 0, 1));
          ar1.setAttribute("opacity", clamp((t - 0.1) * 6, 0, 1));
          ar2.setAttribute("opacity", clamp((t - 0.4) * 6, 0, 1));
          var e = ease(clamp((t - 0.55) / 0.2, 0, 1));
          same.setAttribute("opacity", e);
          eq9.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          verdict.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
          check.setAttribute("opacity", ease(clamp((t - 0.82) / 0.12, 0, 1)));
          cross.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
          ctr.set([t > 0.2 ? "0" : "—", t > 0.45 ? "+2" : "—", t > 0.55 ? "same" : "—"]);
          void eq7;
        }
      };
    });

  /* ============ scene 5 — corridor: learning curves ============ */
  step("Corridor (Fig. 3b–d): policy-evaluation error over frames — Duel wins, and the gap grows with more actions.",
    "Fig. 3b–d · squared error vs true Qπ (log–log) · TD(λ = 0), Expected-SARSA target · curves schematic",
    function (g) {
      var panels = [
        { x: 70, acts: "5 actions", sep: 0.45 },
        { x: 365, acts: "10 actions", sep: 0.6 },
        { x: 660, acts: "20 actions", sep: 0.72 }
      ];
      var W = 235, H = 150, Y0 = 150;
      function curvePath(px, endY, seed) {
        /* deterministic decreasing curve on log-log: y = a * exp(-k x) + c, schematic */
        var d = "", n = 40, i2, x, y;
        for (i2 = 0; i2 <= n; i2++) {
          x = i2 / n;
          y = 0.85 * Math.exp(-3.2 * x) + 0.15;
          y = y * (1 - endY) + endY;
          y = y + 0.012 * Math.sin(seed + x * 14);
          d += (i2 === 0 ? "M" : "L") + (px + x * W).toFixed(1) + " " + (Y0 + H - y * H).toFixed(1);
        }
        return d;
      }
      var singles = [], duels = [], labels = [];
      panels.forEach(function (p, pi) {
        TX(g, p.x + W / 2, 128, p.acts, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: p.x, y1: Y0, x2: p.x, y2: Y0 + H, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: p.x, y1: Y0 + H, x2: p.x + W, y2: Y0 + H, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, p.x - 8, Y0 + 10, "error", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        TX(g, p.x + W, Y0 + H + 18, "frames", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        var s = S("path", { d: curvePath(p.x, 0.42 + pi * 0.05, 1 + pi), fill: "none", stroke: C.orange, "stroke-width": 2.4, opacity: 0 }, g);
        var d2 = S("path", { d: curvePath(p.x, 0.10 + (1 - p.sep) * 0.16, 5 + pi), fill: "none", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g);
        singles.push(s); duels.push(d2);
        var gapTx = TX(g, p.x + W - 60, Y0 + 40, "gap", { "font-size": 13, fill: C.sub, opacity: 0 });
        labels.push(gapTx);
      });
      /* legend */
      S("line", { x1: 330, y1: 356, x2: 366, y2: 356, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 374, 361, "Dueling", { "font-size": 15, fill: C.sub });
      S("line", { x1: 480, y1: 356, x2: 516, y2: 356, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, 524, 361, "Single (Q only)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "corridors" },
        { x: 480, c: C.orange, label: "action counts" },
        { x: 780, c: C.blue, label: "trend" }
      ]);
      return {
        update: function (t) {
          var i2;
          var draw = ease(clamp(t / 0.75, 0, 1));
          for (i2 = 0; i2 < 3; i2++) {
            singles[i2].setAttribute("opacity", clamp(t * 4, 0, 1));
            duels[i2].setAttribute("opacity", clamp((t - 0.15) * 4, 0, 1));
            labels[i2].setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
            var L = 400;
            singles[i2].setAttribute("stroke-dasharray", L);
            singles[i2].setAttribute("stroke-dashoffset", (L * (1 - draw)).toFixed(1));
            duels[i2].setAttribute("stroke-dasharray", L);
            duels[i2].setAttribute("stroke-dashoffset", (L * (1 - draw)).toFixed(1));
          }
          ctr.set(["3", "5 / 10 / 20", draw > 0.999 ? "Duel < Single" : "…"]);
        }
      };
    });

  /* ============ scene 6 — HEADLINE: Table 1 ============ */
  step("Table 1, 57 Atari games: Prior. Duel Clip reaches 591.9% of human — beats Single Clip (341.2%) on 43/57 games.",
    "Table 1 · 57 Atari games · mean score, % of human, 30 no-ops starts · bar length ∝ score",
    function (g) {
      var rows = [
        { n: "Prior. Duel Clip", v: 591.9, c: C.teal, hot: true },
        { n: "Prior. Single", v: 434.6, c: C.blue },
        { n: "Duel Clip", v: 373.1, c: C.teal },
        { n: "Single Clip", v: 341.2, c: C.blue },
        { n: "Single", v: 307.3, c: C.blue },
        { n: "Nature DQN", v: 227.9, c: C.dim }
      ];
      var x0 = 260, yTop = 130, rowH = 42, barH = 24, scale = 0.93;
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = yTop + i * rowH;
        TX(g, x0 - 14, y + 18, r.n, { "font-size": 16, fill: r.hot ? C.ink : C.sub, "text-anchor": "end", "font-weight": r.hot ? 700 : 400 });
        S("rect", { x: x0, y: y, width: 0, height: barH, rx: 4, fill: r.c, opacity: r.hot ? 0.95 : 0.65 }, g);
        bars.push({ el: g.lastChild, r: r, y: y });
        vals.push(TX(g, x0 + r.v * scale + 10, y + 18, r.v.toFixed(1) + "%", { "font-size": 15, fill: r.hot ? C.teal : C.sub, opacity: 0 }));
      });
      var hdr = TX(g, x0, 108, "mean score over 57 games, % of human (30 no-ops)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Prior. Duel Clip · mean %" },
        { x: 480, c: C.orange, label: "wins vs Single Clip" },
        { x: 780, c: C.blue, label: "human-level games" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var b = bars[i2];
            var w = ease(clamp((t - i2 * 0.09) / 0.4, 0, 1)) * b.r.v * scale;
            b.el.setAttribute("width", w.toFixed(1));
            vals[i2].setAttribute("opacity", clamp((t - i2 * 0.09 - 0.32) * 8, 0, 1));
          }
          ctr.set([
            t > 0.25 ? "591.9" : "—",
            t > 0.55 ? "75.4%" : "—",
            t > 0.8 ? "42/57" : "—"
          ]);
          void hdr;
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
    TX(svg, 40, 54, "How dueling splits value from advantage", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One trunk, two heads: learn V(s) and A(s,a), combine via mean-subtraction (Eq. 9).",
      { "font-size": 17, fill: C.sub });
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