// Deep Ensembles (Lakshminarayanan, Pritzel & Blundell — NeurIPS 2017).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "Deep ensembles: uncertainty by averaging nets";
  var SUBTITLE = "Lakshminarayanan, Pritzel & Blundell (NeurIPS 2017): average M nets; disagreement = uncertainty.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 3 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var p1 = [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)];
    var p2 = [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)];
    var hd = S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col }, g);
    return [ln, hd];
  }
  function fadeIn(parts, t, a, b) { var o = clamp((t - a) / (b - a), 0, 1); parts.forEach(function (n) { n.setAttribute("opacity", o); }); }

  // ── Scene 1 — One net is confidently wrong ───────────────────────────────
  step("A single network sees a NotMNIST letter and outputs a confident softmax — but it is wrong.",
    "A lone net's confidence is not calibrated: softmax says 0.95 even on inputs unlike training data.",
    function (g) {
      S("rect", { x: 70, y: 170, width: 130, height: 130, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 135, 262, "L", { "font-size": 72, "text-anchor": "middle", fill: C.sub, "font-weight": 700 });
      var inTx = TX(g, 135, 330, "input: NotMNIST “L”", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var a1 = arrow(g, 208, 235, 300, 235, C.blue, 3);
      S("rect", { x: 305, y: 195, width: 150, height: 80, rx: 10, fill: "#12233b", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 380, 228, "single net", { "font-size": 16, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      TX(g, 380, 250, "softmax head", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var a2 = arrow(g, 462, 235, 545, 235, C.blue, 3);
      var base = 380, vals = [0.95, 0.03, 0.02], labs = ["I", "L", "T"], cols = [C.red, C.dim, C.dim];
      var bars = [], vls = [];
      for (var i = 0; i < 3; i++) {
        bars.push(S("rect", { x: 565 + i * 74, y: base, width: 48, height: 0, rx: 3, fill: cols[i] }, g));
        vls.push(TX(g, 589 + i * 74, base - 8, String(vals[i]), { "font-size": 14, "text-anchor": "middle", fill: cols[i] === C.red ? C.red : C.sub }));
        TX(g, 589 + i * 74, base + 22, labs[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      var verdict = TX(g, 560, 140, "net says “I” with p = 0.95 — truth is “L”", { "font-size": 18, fill: C.red, "font-weight": 700 });
      var hl = TX(g, 70, 452, "One net does not know what it does not know.", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        fadeIn([inTx], t, 0, 0.15);
        a1.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.1) * 6, 0, 1)); });
        a2.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.25) * 6, 0, 1)); });
        for (var i = 0; i < 3; i++) {
          var p = ease(clamp((t - 0.3 - i * 0.08) * 4, 0, 1));
          var h = vals[i] * 190 * p;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", base - h);
          vls[i].setAttribute("opacity", p);
          vls[i].setAttribute("y", base - h - 8);
        }
        fadeIn([verdict], t, 0.65, 0.8);
        fadeIn([hl], t, 0.82, 0.95);
      } };
    });

  // ── Scene 2 — Train M nets, only seeds differ ────────────────────────────
  step("The recipe: train M = 5 identical-architecture nets with the Gaussian NLL loss; only random seeds differ.",
    "Proper scoring rule (NLL) as training criterion; optionally smooth with FGSM, ε = 1% of input range.",
    function (g) {
      var seeds = [11, 23, 37, 41, 53];
      var noise = [[0, 6, 3, 8, 4, 7, 2, 5, 3, 4, 2, 3], [2, 7, 4, 5, 8, 3, 6, 4, 5, 2, 4, 3], [1, 5, 7, 4, 6, 5, 3, 6, 4, 3, 3, 2], [3, 8, 5, 6, 4, 7, 5, 3, 4, 4, 2, 3], [0, 4, 6, 7, 5, 4, 6, 5, 3, 4, 3, 2]];
      var groups = [];
      for (var i = 0; i < 5; i++) {
        var x = 62 + i * 172, gg = S("g", {}, g);
        S("rect", { x: x, y: 158, width: 140, height: 62, rx: 8, fill: "#1b1626", stroke: C.purple, "stroke-width": 2 }, gg);
        TX(gg, x + 70, 184, "net " + (i + 1), { "font-size": 15, "text-anchor": "middle", fill: C.purple, "font-weight": 700 });
        TX(gg, x + 70, 204, "seed " + seeds[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        S("line", { x1: x + 6, y1: 250, x2: x + 6, y2: 372, stroke: C.line, "stroke-width": 1.5 }, gg);
        S("line", { x1: x + 6, y1: 372, x2: x + 136, y2: 372, stroke: C.line, "stroke-width": 1.5 }, gg);
        var pts = [];
        for (var k = 0; k < 12; k++) pts.push([x + 10 + k * 11.2, 262 + k * 9.4 + noise[i][k] * 1.6 - k * 0.9]);
        var poly = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, gg);
        TX(gg, x + 70, 396, "NLL loss ↓", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        groups.push({ g: gg, pts: pts, poly: poly });
      }
      var n1 = TX(g, 62, 440, "train each net with a proper scoring rule → calibrated probabilities", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 62, 466, "optional: FGSM adversarial training, ε = 1% of input range (2.55 for pixels 0–255)", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          fadeIn([groups[i].g], t, 0.08 + i * 0.06, 0.2 + i * 0.06);
          var p = ease(clamp((t - 0.25 - i * 0.05) * 2.2, 0, 1));
          var n = Math.max(2, Math.round(p * 12));
          var s = "";
          for (var k = 0; k < n; k++) s += groups[i].pts[k][0].toFixed(1) + "," + groups[i].pts[k][1].toFixed(1) + " ";
          groups[i].poly.setAttribute("points", s);
        }
        fadeIn([n1], t, 0.7, 0.82);
        fadeIn([n2], t, 0.82, 0.94);
      } };
    });
  // ── Scene 3 — Average the members; spread = uncertainty ─────────────────
  step("The ensemble prediction is the mean of the members; how much they disagree measures uncertainty.",
    "pE = mean of member predictions; disagreement = Σ KL(pm ‖ pE). Tight spread → trust it; wide spread → don't.",
    function (g) {
      function group(y, vals, note, resTx, resCol) {
        var gg = S("g", {}, g), bars = [];
        for (var i = 0; i < vals.length; i++) {
          bars.push(S("rect", { x: 80 + i * 44, y: y, width: 32, height: 0, rx: 3, fill: C.blue }, gg));
          bars[i].setAttribute("data-h", vals[i] * 96);
        }
        var a = arrow(gg, 310, y + 48, 385, y + 48, C.sub, 2.5);
        var res = TX(gg, 470, y + 56, resTx, { "font-size": 22, "font-weight": 800, fill: resCol, "text-anchor": "middle" });
        var nt = TX(gg, 80, y + 128, note, { "font-size": 14, fill: C.sub });
        return { g: gg, bars: bars, arrow: a, res: res, note: nt };
      }
      var gA = group(160, [0.95, 0.85, 0.75, 0.65, 0.80], "clear input — all nets agree", "pE = 0.80", C.teal);
      var gB = group(330, [0.90, 0.80, 0.50, 0.30, 0.20], "ambiguous input — nets disagree wildly", "pE = 0.54", C.orange);
      TX(g, 80, 152, "members' p(“dog”) per net", { "font-size": 13, fill: C.dim });
      TX(g, 80, 322, "members' p(“dog”) per net", { "font-size": 13, fill: C.dim });
      var f1 = TX(g, 560, 180, "pE(y|x) = (1/M) Σm pθm(y|x)", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var f2 = TX(g, 560, 224, "regression: μ* = mean of μm, σ*² from total variance", { "font-size": 14, fill: C.sub });
      var f3 = TX(g, 560, 262, "disagreement = Σm KL(pθm ‖ pE)", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var f4 = TX(g, 560, 300, "No architecture tricks — just M different seeds.", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        var gs = [gA, gB];
        for (var j = 0; j < 2; j++) {
          var y0 = 0.1 + j * 0.18;
          fadeIn([gs[j].g], t, y0, y0 + 0.1);
          for (var i = 0; i < 5; i++) {
            var p = ease(clamp((t - y0 - 0.05 - i * 0.03) * 5, 0, 1));
            var h = parseFloat(gs[j].bars[i].getAttribute("data-h")) * p;
            var yb = (j === 0 ? 160 : 330) + 96;
            gs[j].bars[i].setAttribute("y", yb - h);
            gs[j].bars[i].setAttribute("height", h);
          }
          gs[j].arrow.forEach(function (n) { n.setAttribute("opacity", clamp((t - y0 - 0.28) * 6, 0, 1)); });
          gs[j].res.setAttribute("opacity", ease(clamp((t - y0 - 0.32) * 5, 0, 1)));
          gs[j].note.setAttribute("opacity", ease(clamp((t - y0 - 0.38) * 5, 0, 1)));
        }
        fadeIn([f1], t, 0.45, 0.58);
        fadeIn([f2], t, 0.58, 0.68);
        fadeIn([f3], t, 0.68, 0.78);
        fadeIn([f4], t, 0.82, 0.94);
      } };
    });

  // ── Scene 4 — Unknown inputs: entropy rises, MC-dropout stays wrong ──────
  step("On inputs from unseen classes, ensemble entropy grows with M while MC-dropout stays confidently wrong.",
    "MNIST→NotMNIST (Fig. 6, read from the figure; not stated in the text): at confidence 0.9 the ensemble keeps higher accuracy than MC-dropout.",
    function (g) {
      S("rect", { x: 60, y: 150, width: 380, height: 260, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 370, x2: 420, y2: 370, stroke: C.line, "stroke-width": 1.5 }, g);
      var known = S("g", {}, g);
      var kb = [4, 90, 60, 18, 8, 4];
      for (var i = 0; i < kb.length; i++) S("rect", { x: 92 + i * 14, y: 370 - kb[i], width: 10, height: kb[i], fill: C.blue, opacity: 0.85 }, known);
      TX(known, 122, 396, "known (spike at 0)", { "font-size": 13, fill: C.blue });
      var unk = S("g", {}, g);
      var ub = [6, 14, 30, 58, 88, 120, 132, 104, 70, 38, 16];
      for (var j = 0; j < ub.length; j++) S("rect", { x: j * 14, y: 370 - ub[j], width: 10, height: ub[j], fill: C.red, opacity: 0.8 }, unk);
      var mTx = TX(g, 300, 180, "M = 1", { "font-size": 20, fill: C.red, "font-weight": 800 });
      TX(g, 60, 432, "unknown inputs (bottom row of Fig. 3): mass moves right as M grows", { "font-size": 13, fill: C.dim });
      S("rect", { x: 520, y: 150, width: 380, height: 260, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 545, y1: 385, x2: 880, y2: 385, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 545, y1: 385, x2: 545, y2: 175, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 545, 405, "τ = 0", { "font-size": 12, fill: C.dim });
      TX(g, 852, 405, "τ = 1", { "font-size": 12, fill: C.dim });
      TX(g, 528, 172, "acc", { "font-size": 12, fill: C.dim });
      var ensPts = [[545, 205], [610, 210], [675, 222], [740, 240], [805, 258], [870, 268]];
      var mcdPts = [[545, 205], [610, 214], [675, 232], [740, 262], [805, 300], [870, 340]];
      function drawCurve(pts, col) {
        var pl = S("polyline", { points: "", fill: "none", stroke: col, "stroke-width": 3 }, g);
        return { pl: pl, pts: pts };
      }
      var ens = drawCurve(ensPts, C.red), mcd = drawCurve(mcdPts, C.teal);
      var tau = S("line", { x1: 788, y1: 165, x2: 788, y2: 385, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5" }, g);
      var tauTx = TX(g, 782, 160, "τ = 0.9", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var eL = TX(g, 800, 250, "ensemble ~86%", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var mL = TX(g, 790, 330, "MC-dropout: lower accuracy", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var bot = TX(g, 60, 470, "Deep ensembles are significantly more robust on out-of-distribution inputs.", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        fadeIn([known], t, 0.08, 0.2);
        var p = ease(clamp((t - 0.15) * 1.6, 0, 1));
        unk.setAttribute("transform", "translate(" + (92 + p * 170) + ",0)");
        unk.setAttribute("opacity", clamp((t - 0.15) * 4, 0, 1));
        mTx.textContent = "M = " + (1 + Math.round(p * 4));
        mTx.setAttribute("opacity", clamp((t - 0.15) * 4, 0, 1));
        var cp = ease(clamp((t - 0.3) * 2.2, 0, 1));
        [ens, mcd].forEach(function (c) {
          var n = Math.max(2, Math.round(cp * c.pts.length)), s = "";
          for (var k = 0; k < n; k++) s += c.pts[k][0] + "," + c.pts[k][1] + " ";
          c.pl.setAttribute("points", s);
        });
        fadeIn([tau, tauTx], t, 0.72, 0.82);
        fadeIn([eL, mL], t, 0.78, 0.9);
        fadeIn([bot], t, 0.85, 0.97);
      } };
    });
  // ── Scene 5 — ImageNet: error AND uncertainty improve with M ─────────────
  step("ImageNet (Table 4): going from M = 1 to M = 10 improves top-1 error and negative log-likelihood together.",
    "Top-1 error 22.17 → 18.68 and NLL 0.959 → 0.789 (×10⁻³) — error and NLL improve at once.",
    function (g) {
      var Ms = [1, 2, 5, 10], top1 = [22.166, 20.462, 19.104, 18.675], nll = [0.959, 0.867, 0.809, 0.789];
      var base = 400, bars = [], t1l = [], dots = [], nl = [];
      S("line", { x1: 80, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var line = S("polyline", { points: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      for (var i = 0; i < 4; i++) {
        var x = 110 + i * 120;
        bars.push(S("rect", { x: x, y: base, width: 60, height: 0, rx: 3, fill: C.blue }, g));
        t1l.push(TX(g, x + 30, base - top1[i] * 7 - 10, top1[i].toFixed(2), { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
        TX(g, x + 30, base + 24, "M = " + Ms[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        var dy = base - nll[i] * 195;
        dots.push(S("circle", { cx: x + 30, cy: dy, r: 6, fill: C.orange }, g));
        nl.push(TX(g, x + 30, dy - 14, nll[i].toFixed(3), { "font-size": 13, "text-anchor": "middle", fill: C.orange }));
      }
      var leg1 = TX(g, 620, 190, "■ top-1 error (%) — bars", { "font-size": 15, fill: C.blue });
      var leg2 = TX(g, 620, 222, "● NLL ×10⁻³ — dots", { "font-size": 15, fill: C.orange });
      var leg3 = TX(g, 620, 268, "lower is better for both", { "font-size": 13, fill: C.dim });
      var drop = TX(g, 620, 316, "−3.49 top-1 pts", { "font-size": 22, fill: C.teal, "font-weight": 800 });
      var drop2 = TX(g, 620, 344, "and −0.170 ×10⁻³ NLL", { "font-size": 15, fill: C.sub });
      var hl = TX(g, 60, 468, "Same recipe, more members: top-1 error AND NLL both improve as M grows.", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var p = ease(clamp((t - 0.1 - i * 0.12) * 3, 0, 1));
          var h = top1[i] * 7 * p;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", base - h);
          t1l[i].setAttribute("opacity", p);
        }
        var lp = ease(clamp((t - 0.55) * 2.4, 0, 1));
        var s = "";
        for (var k = 0; k < 4; k++) {
          if (k / 3 <= lp + 0.01) {
            var x = 110 + k * 120 + 30, dy = base - nll[k] * 195;
            dots[k].setAttribute("opacity", clamp((lp - k / 3) * 6 + 0.2, 0, 1));
            nl[k].setAttribute("opacity", clamp((lp - k / 3) * 6, 0, 1));
            s += x + "," + dy + " ";
          }
        }
        line.setAttribute("points", s);
        fadeIn([leg1, leg2, leg3], t, 0.6, 0.75);
        fadeIn([drop, drop2], t, 0.75, 0.88);
        fadeIn([hl], t, 0.88, 1.0);
      } };
    });

  // ── Mount / control loop ──────────────────────────────────────────────────
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;font-family:system-ui,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      TX(g, 40, 118, st.caption, { "font-size": 17, fill: C.ink });
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    root.appendChild(bar);
    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "cursor:pointer;border:none;border-radius:8px;padding:7px 14px;color:#fff;background:" + cls + ";font-size:14px;";
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    btn("◀ Prev", "#3b82f6", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", "#2dd4bf", function () { playing = !playing; render(); });
    btn("Next ▶", "#3b82f6", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13px;margin-left:8px;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    if (qs.has("step")) { idx = clamp(parseInt(qs.get("step"), 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();