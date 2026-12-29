/* Learning Fair Representations (ICML 2013) — Zemel, Wu, Swersky, Pitassi, Dwork.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/blockdiffusion-iclr2025.js.
 * Usage: <script src="assets/anim/fair-representations-icml2013.js"></script>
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
  /* ---------- scene 1: pre-2013 fairness patched decisions ---------- */
  step("Before: fairness patched on top of decisions",
    "Data-massaging relabels data; regularizers penalize bias; awareness maps had a given distance, no unseen-x recipe.",
    function (g) {
      var pA = panel(g, 45, 120, 280, 230, { title: "Data-massaging (FNB)" });
      var la = ["relabel training examples", "Naive-Bayes ranks by P(y|x)", "flip labels to equalize rates", "", "fairness lives in the DATA —", "one model, one task"];
      var lta = [];
      for (var i = 0; i < la.length; i++) lta.push(TX(pA, 70, 180 + i * 27, la[i], { "font-size": 15,
        fill: i >= 4 ? C.red : C.sub, "font-weight": i >= 4 ? 700 : 400, opacity: 0 }));
      var pB = panel(g, 340, 120, 280, 230, { title: "Regularizer (RLR)" });
      var lb = ["logistic regression", "loss += penalty on bias", "tune its strength eta", "", "fairness lives in the LOSS —", "still one model, one task"];
      var ltb = [];
      for (var j = 0; j < lb.length; j++) ltb.push(TX(pB, 365, 180 + j * 27, lb[j], { "font-size": 15,
        fill: j >= 4 ? C.red : C.sub, "font-weight": j >= 4 ? 700 : 400, opacity: 0 }));
      var pC = panel(g, 635, 120, 280, 230, { title: "Awareness (Dwork 2011)" });
      var lc = ["nearby people, similar decisions", "distance metric GIVEN a priori", "no recipe for a new, unseen x", "", "fairness mapped — yet", "not learnable end-to-end"];
      var ltc = [];
      for (var k = 0; k < lc.length; k++) ltc.push(TX(pC, 660, 180 + k * 27, lc[k], { "font-size": 15,
        fill: k >= 4 ? C.red : C.sub, "font-weight": k >= 4 ? 700 : 400, opacity: 0 }));
      var pQ = panel(g, 45, 370, 870, 90, { title: null });
      var qt = TX(pQ, 480, 410, "This paper: move fairness to a LEARNED intermediate representation Z,", { "font-size": 19, fill: C.ink,
        "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var qt2 = TX(pQ, 480, 438, "an impartial party sanitizes X → Z; any vendor classifies from Z in black-box fashion.", { "font-size": 16,
        fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var n = 0; n < lta.length; n++) lta[n].setAttribute("opacity", ease((t - 0.03 - n * 0.05) / 0.1));
          for (var m = 0; m < ltb.length; m++) ltb[m].setAttribute("opacity", ease((t - 0.08 - m * 0.05) / 0.1));
          for (var q = 0; q < ltc.length; q++) ltc[q].setAttribute("opacity", ease((t - 0.13 - q * 0.05) / 0.1));
          qt.setAttribute("opacity", ease((t - 0.55) / 0.15));
          qt2.setAttribute("opacity", ease((t - 0.65) / 0.15));
        }
      };
    });

  /* ---------- scene 2: the softmax map to prototypes ---------- */
  step("The map: every person is a mixture of prototypes",
    "Eq. 2: P(Z = k | x) is softmax over −distance to K prototypes; the row M(n, ·) is the sanitized representation.",
    function (g) {
      var pX = panel(g, 45, 120, 400, 340, { title: "input space  X" });
      /* prototypes */
      var protos = [[150, 200], [320, 180], [240, 330]];
      var pv = [];
      for (var i = 0; i < 3; i++) {
        pv.push(S("circle", { cx: protos[i][0], cy: protos[i][1], r: 13, fill: "rgba(245,166,35,0.25)",
          stroke: C.orange, "stroke-width": 2, opacity: 0 }, pX));
        TX(pX, protos[i][0], protos[i][1] + 5, "v" + (i + 1), { "font-size": 14, fill: C.ink,
          "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      }
      var plab = TX(pX, 245, 440, "K prototype locations, learned", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* people dots */
      var ppl = [[90, 250, 1], [120, 300, 1], [200, 250, 0], [260, 220, 0], [330, 280, 1], [300, 400, 0], [170, 380, 1]];
      var dots = [];
      for (var j = 0; j < ppl.length; j++) {
        dots.push(S("circle", { cx: ppl[j][0], cy: ppl[j][1], r: 7,
          fill: ppl[j][2] ? C.red : C.blue, opacity: 0 }, pX));
      }
      var leg = TX(pX, 66, 172, "● protected   ● unprotected", { "font-size": 13, fill: C.sub, opacity: 0 });
      /* highlighted person + edges */
      var px = 205, py = 300;
      var star = S("circle", { cx: px, cy: py, r: 9, fill: C.teal, stroke: C.ink, "stroke-width": 1.5, opacity: 0 }, pX);
      var edges = [];
      for (var m2 = 0; m2 < 3; m2++) {
        edges.push(sarr(pX, px + 10, py - 4, protos[m2][0] - 12, protos[m2][1] + 6, C.teal, 2));
      }
      var xlab = TX(pX, px + 16, py + 26, "x", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      /* right: mixture bars + Eq 2 */
      var pM = panel(g, 470, 120, 230, 340, { title: "M(n, ·) recipe" });
      var bars = [], blabs = [];
      var wts = [0.7, 0.25, 0.05];
      for (var n2 = 0; n2 < 3; n2++) {
        bars.push(S("rect", { x: 505 + n2 * 62, y: 380, width: 40, height: 2, rx: 4, fill: C.teal, opacity: 0 }, pM));
        blabs.push(TX(pM, 525 + n2 * 62, 410, "v" + (n2 + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var mLab = TX(pM, 585, 170, "probabilities", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pE = panel(g, 720, 120, 195, 340, { title: "Eq. 2" });
      var e1 = eqLine(pE, 742, 190, [{ t: "P(Z = k | x) ∝" }], { "font-size": 16 });
      var e2 = eqLine(pE, 742, 226, [{ t: "exp( −d(x, v" }, { t: "k", m: "sub" }, { t: ") )" }], { "font-size": 16 });
      var eN = TX(pE, 742, 280, "d = learned weighted", { "font-size": 13, fill: C.sub, opacity: 0 });
      var eN2 = TX(pE, 742, 300, "distance (Eq. 12):", { "font-size": 13, fill: C.sub, opacity: 0 });
      var eN3 = TX(pE, 742, 320, "α+ for protected,", { "font-size": 13, fill: C.teal, opacity: 0 });
      var eN4 = TX(pE, 742, 340, "α− for unprotected", { "font-size": 13, fill: C.teal, opacity: 0 });
      var eW = TX(pE, 742, 385, "defined for ANY x —", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var eW2 = TX(pE, 742, 405, "unseen people map too", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 3; i2++) {
            pv[i2].setAttribute("opacity", ease((t - 0.02 - i2 * 0.05) / 0.12));
          }
          for (var j2 = 0; j2 < dots.length; j2++) dots[j2].setAttribute("opacity", ease((t - 0.1 - j2 * 0.03) / 0.1));
          leg.setAttribute("opacity", ease((t - 0.2) / 0.12));
          plab.setAttribute("opacity", ease((t - 0.22) / 0.12));
          star.setAttribute("opacity", ease((t - 0.3) / 0.12));
          xlab.setAttribute("opacity", ease((t - 0.32) / 0.12));
          for (var m3 = 0; m3 < 3; m3++) edges[m3].grow(ease((t - 0.34 - m3 * 0.05) / 0.12));
          for (var n3 = 0; n3 < 3; n3++) {
            var e = ease((t - 0.5 - n3 * 0.06) / 0.15);
            var h = wts[n3] * 220;
            bars[n3].setAttribute("opacity", e > 0 ? 1 : 0);
            bars[n3].setAttribute("height", Math.max(2, h * e));
            bars[n3].setAttribute("y", 380 - Math.max(2, h * e));
            blabs[n3].setAttribute("opacity", e);
          }
          mLab.setAttribute("opacity", ease((t - 0.62) / 0.12));
          for (var q = 0; q < 2; q++) {
            (q ? e2 : e1).setAttribute("opacity", ease((t - 0.42 - q * 0.08) / 0.12));
          }
          eN.setAttribute("opacity", ease((t - 0.6) / 0.12));
          eN2.setAttribute("opacity", ease((t - 0.64) / 0.12));
          eN3.setAttribute("opacity", ease((t - 0.68) / 0.12));
          eN4.setAttribute("opacity", ease((t - 0.72) / 0.12));
          eW.setAttribute("opacity", ease((t - 0.78) / 0.12));
          eW2.setAttribute("opacity", ease((t - 0.82) / 0.12));
        }
      };
    });

  /* ---------- scene 3: one loss, three jobs ---------- */
  step("One objective, three competing jobs",
    "Eq. 4: L = Az·Lz + Ax·Lx + Ay·Ly. Parity, reconstruction and log-loss are optimized jointly with L-BFGS.",
    function (g) {
      var boxes = [
        { x: 45, t: "Lz — parity (Eqs. 5–7)", c: C.teal, ls: ["mean M per prototype:", "equal across groups", "", "Lz → 0  ⇒  S unreadable", "from Z; small mutual", "information between S, Z"] },
        { x: 350, t: "Lx — reconstruct (Eqs. 8–9)", c: C.blue, ls: ["x̂ = Σk M(n,k)·vk", "squared error to x", "", "keeps all information", "EXCEPT protected-group", "membership"] },
        { x: 655, t: "Ly — predict (Eqs. 10–11)", c: C.orange, ls: ["ŷ = Σk M(n,k)·wk", "log-loss on labels", "wk in [0, 1]", "", "vendors read scores", "straight off the mixtures"] }
      ];
      var apis = [];
      for (var i = 0; i < 3; i++) {
        var b = boxes[i];
        var p = panel(g, b.x, 120, 260, 220, { title: b.t, tcolor: b.c });
        var lts = [];
        for (var j = 0; j < b.ls.length; j++) {
          lts.push(TX(p, b.x + 20, 180 + j * 26, b.ls[j], { "font-size": 15,
            fill: j === 3 ? b.c : C.sub, "font-weight": j === 3 ? 700 : 400, opacity: 0 }));
        }
        var a = sarr(g, b.x + 130, 345, 480, 385, b.c, 2.5);
        apis.push({ lts: lts, a: a });
      }
      var pL = panel(g, 240, 390, 480, 80, { title: null });
      var eq = eqLine(pL, 280, 435, [
        { t: "L  =  ", m: "" }, { t: "Az", m: "" }, { t: "·Lz", m: "sub" }, { t: " + ", m: "" },
        { t: "Ax", m: "" }, { t: "·Lx", m: "sub" }, { t: " + ", m: "" }, { t: "Ay", m: "" }, { t: "·Ly", m: "sub" }
      ], { "font-size": 22 });
      var eq2 = eqLine(pL, 280, 462, [
        { t: "Ax = 0.01 fixed;  Ay, Az grid-searched;  L-BFGS" }
      ], { "font-size": 13 });
      eq2.setAttribute("fill", C.dim);
      var pR = panel(g, 745, 390, 170, 80, { title: null });
      var r1 = TX(pR, 762, 420, "3 parameter sets:", { "font-size": 13, fill: C.sub, opacity: 0 });
      var r2 = TX(pR, 762, 440, "prototypes {vk},", { "font-size": 13, fill: C.sub, opacity: 0 });
      var r3 = TX(pR, 762, 458, "weights {wk}, dist. α", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 3; i2++) {
            var e0 = ease((t - 0.03 - i2 * 0.1) / 0.15);
            for (var j = 0; j < apis[i2].lts.length; j++) {
              apis[i2].lts[j].setAttribute("opacity", ease((t - 0.05 - i2 * 0.1 - j * 0.02) / 0.1));
            }
            apis[i2].a.grow(e0);
          }
          eq.setAttribute("opacity", ease((t - 0.45) / 0.15));
          eq2.setAttribute("opacity", ease((t - 0.55) / 0.15));
          r1.setAttribute("opacity", ease((t - 0.62) / 0.12));
          r2.setAttribute("opacity", ease((t - 0.68) / 0.12));
          r3.setAttribute("opacity", ease((t - 0.74) / 0.12));
        }
      };
    });

  /* ---------- scene 4: parity equalizes the mixtures ---------- */
  step("Statistical parity in action",
    "Lz equalizes each prototype's average assignment mass across groups — at train and test time.",
    function (g) {
      var pB = panel(g, 45, 120, 520, 340, { title: "average assignment mass per prototype" });
      /* axes */
      S("line", { x1: 110, y1: 400, x2: 530, y2: 400, stroke: C.line, "stroke-width": 1.5 }, pB);
      var before = [[0.55, 0.15], [0.3, 0.5], [0.15, 0.35]];  /* [protected, unprotected] per prototype */
      var grp = [["protected (S = 1)", C.red], ["unprotected (S = 0)", C.blue]];
      var bars = [], vlab = [];
      for (var k = 0; k < 3; k++) {
        for (var s = 0; s < 2; s++) {
          bars.push({ el: S("rect", { x: 150 + k * 140 + s * 46, y: 400, width: 38, height: 2, rx: 4,
            fill: grp[s][1], opacity: 0 }, pB), k: k, s: s });
        }
      }
      for (var k2 = 0; k2 < 3; k2++) {
        TX(pB, 150 + k2 * 140 + 42, 428, "prototype v" + (k2 + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 1 });
      }
      var legd = [];
      for (var s2 = 0; s2 < 2; s2++) {
        legd.push(S("rect", { x: 130 + s2 * 200, y: 165, width: 14, height: 14, rx: 3, fill: grp[s2][1], opacity: 0 }, pB));
        legd.push(TX(pB, 152 + s2 * 200, 177, grp[s2][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      var note = TX(pB, 130, 220, "unbalanced: Lz pays for every gap", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
      var note2 = TX(pB, 130, 248, "optimizer moves vk, α until bars match", { "font-size": 14, fill: C.sub, opacity: 0 });
      /* right panel: consequence chain */
      var pR = panel(g, 590, 120, 325, 340, { title: "why parity ⇒ fair decisions" });
      var chain = ["M+ = M−  per prototype (Eqs. 5–7)", "", "⇒ same average  Σk M·wk  per group", "⇒ same rate of positive decisions", "", "and  |P(S = 1 | Z = k) − P(S = 1)|", "stays small: Z forgets membership", "", "individual fairness too: one shared", "map ⇒ nearby inputs, nearby Z"];
      var lts = [];
      for (var m = 0; m < chain.length; m++) {
        lts.push(TX(pR, 612, 175 + m * 28, chain[m], { "font-size": 15,
          fill: m === 3 ? C.teal : m >= 5 ? C.ink : C.sub, "font-weight": m === 3 || m >= 5 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var n = 0; n < legd.length; n++) legd[n].setAttribute("opacity", ease((t - 0.03 - n * 0.03) / 0.1));
          var bal = ease((t - 0.45) / 0.25);  /* 0 = before, 1 = parity */
          for (var b = 0; b < bars.length; b++) {
            var bb = bars[b];
            var v0 = before[bb.k][bb.s];
            var avg = (before[bb.k][0] + before[bb.k][1]) / 2;
            var v = v0 + (avg - v0) * bal;
            var e = ease((t - 0.1 - bb.k * 0.06) / 0.12);
            var h = v * 340;
            bb.el.setAttribute("opacity", e > 0 ? 1 : 0);
            bb.el.setAttribute("height", Math.max(2, h * e));
            bb.el.setAttribute("y", 400 - Math.max(2, h * e));
          }
          note.setAttribute("opacity", ease((t - 0.25) / 0.12) * (1 - bal));
          note2.setAttribute("opacity", ease((t - 0.5) / 0.12));
          for (var m2 = 0; m2 < lts.length; m2++) lts[m2].setAttribute("opacity", ease((t - 0.55 - m2 * 0.035) / 0.1));
        }
      };
    });

  /* ---------- scene 5: audit — can S be recovered from Z? ---------- */
  step("Audit: the vendor tries to read S off Z",
    "Train a predictor for S from the representation: sAcc should stay near the 0.5 random-guessing lower bound.",
    function (g) {
      var pG = panel(g, 45, 120, 520, 300, { title: "predicting the sensitive attribute" });
      /* gauge line: upper bound (raw) ——— lower bound 0.5 */
      S("line", { x1: 100, y1: 250, x2: 520, y2: 250, stroke: C.line, "stroke-width": 2 }, pG);
      var up = S("circle", { cx: 480, cy: 250, r: 9, fill: C.red, opacity: 0 }, pG);
      var lo = S("circle", { cx: 140, cy: 250, r: 9, fill: C.teal, opacity: 0 }, pG);
      var upL = TX(pG, 480, 220, "raw X: predictable", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var loL = TX(pG, 140, 220, "0.5 = random guess", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var mid = S("circle", { cx: 480, cy: 250, r: 11, fill: C.orange, stroke: C.ink, "stroke-width": 1.5, opacity: 0 }, pG);
      var midL = TX(pG, 480, 300, "from Z: toward 0.5", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var sEq = TX(pG, 100, 350, "sAcc = 1 − (1/N) Σ |sn − ŝn|,   ŝ = Σk M(n,k)·uk  (Eqs. 16–17)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var sWhy = TX(pG, 100, 380, "trained to be HIGH — yet low sAcc is the goal", { "font-size": 14, fill: C.ink, "font-weight": 700, opacity: 0 });
      var pR = panel(g, 590, 120, 325, 300, { title: "other checks at test time" });
      var rl = ["decision-level yDiscrim: very low (Fig. 1),", "accuracy kept high (Fig. 1, read by eye)", "", "yNN consistency (Eq. 15): see Fig. 1", "bar charts; values not printed in text", "", "Adult max parity gap across", "prototypes: 0.0027 (Section 4.2)", "", "Figures 1-3 are bar charts,", "so the per-dataset ranking is read by eye"];
      var lts = [];
      for (var m = 0; m < rl.length; m++) {
        lts.push(TX(pR, 612, 170 + m * 24, rl[m], { "font-size": 14,
          fill: m === 6 ? C.teal : m === 3 ? C.ink : C.sub, "font-weight": m === 3 || m === 6 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          up.setAttribute("opacity", ease((t - 0.05) / 0.12));
          upL.setAttribute("opacity", ease((t - 0.08) / 0.12));
          lo.setAttribute("opacity", ease((t - 0.15) / 0.12));
          loL.setAttribute("opacity", ease((t - 0.18) / 0.12));
          var mv = ease((t - 0.3) / 0.3);
          mid.setAttribute("opacity", mv > 0 ? 1 : 0);
          mid.setAttribute("cx", 480 + (175 - 480) * mv);
          midL.setAttribute("opacity", ease((t - 0.45) / 0.12));
          sEq.setAttribute("opacity", ease((t - 0.55) / 0.12));
          sWhy.setAttribute("opacity", ease((t - 0.62) / 0.12));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.3 - n * 0.045) / 0.1));
        }
      };
    });

  /* ---------- scene 6: headline — fair by construction ---------- */
  step("Headline: fair by construction, reusable by anyone",
    "Sanitize once, classify many times: transfer to predicting Age lost < 7% accuracy while cutting bias > 97%.",
    function (g) {
      var pL = panel(g, 45, 120, 440, 340, { title: "transfer: predict Age from Z" });
      /* two metric rows: yAcc drops <7%, yDiscrim drops >97% */
      var rows = [
        { y: 190, lab: "accuracy  yAcc", v: 0.07, col: C.teal, txt: "drops < 7%" },
        { y: 280, lab: "discrimination  yDiscrim", v: 0.97, col: C.red, txt: "drops > 97%" }
      ];
      var els = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(pL, 70, r.y, r.lab, { "font-size": 15, fill: C.sub });
        els.push({ bg: S("rect", { x: 70, y: r.y + 10, width: 300, height: 22, rx: 6, fill: "rgba(102,115,127,0.25)", opacity: 0 }, pL),
          fg: S("rect", { x: 70, y: r.y + 10, width: 4, height: 22, rx: 6, fill: r.col, opacity: 0 }, pL),
          tx: TX(pL, 82, r.y + 26, r.txt, { "font-size": 14, fill: C.ink, "font-weight": 700, opacity: 0 }), r: r });
      }
      var note = TX(pL, 70, 360, "same sanitized space, a NEW task:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note2 = TX(pL, 70, 385, "Age removed from inputs — vendors", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note3 = TX(pL, 70, 408, "never see it in the raw records", { "font-size": 14, fill: C.sub, opacity: 0 });
      /* right: big takeaway */
      var big = TX(g, 730, 220, "Fair by", { "font-size": 46, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var big2 = TX(g, 730, 272, "construction", { "font-size": 46, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lines = ["parity enforced where info leaks:", "the representation, not the loss", "", "any classifier on Z inherits it", "statistical parity on decisions"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(g, 545, 330 + j * 26, lines[j], { "font-size": 15,
          fill: j === 0 || j === 3 ? C.ink : C.sub, "font-weight": j === 0 || j === 3 ? 700 : 400, "text-anchor": "middle", opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i2 = 0; i2 < els.length; i2++) {
            var e = els[i2];
            var gr = ease((t - 0.08 - i2 * 0.12) / 0.2);
            e.bg.setAttribute("opacity", gr > 0 ? 1 : 0);
            e.fg.setAttribute("opacity", gr > 0 ? 1 : 0);
            var w = e.r.v * 300;
            if (i2 === 0) w = 300 - w;  /* small drop = bar barely shrinks */
            e.fg.setAttribute("width", Math.max(4, 300 * (i2 === 0 ? 1 - 0.07 * gr : 1 - 0.97 * gr)));
            e.tx.setAttribute("opacity", ease((t - 0.25 - i2 * 0.12) / 0.12));
          }
          note.setAttribute("opacity", ease((t - 0.45) / 0.12));
          note2.setAttribute("opacity", ease((t - 0.5) / 0.12));
          note3.setAttribute("opacity", ease((t - 0.55) / 0.12));
          big.setAttribute("opacity", ease((t - 0.3) / 0.15));
          big2.setAttribute("opacity", ease((t - 0.38) / 0.15));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.5 - n * 0.05) / 0.1));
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
    TX(svg, 40, 54, "Fair Representations: Sanitize, Then Classify", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zemel, Wu, Swersky, Pitassi & Dwork — ICML 2013 — sanitize X into a fair, parity-satisfying representation Z", { "font-size": 16, fill: C.sub });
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
