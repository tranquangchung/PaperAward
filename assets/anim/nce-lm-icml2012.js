/* NCE for neural LMs (Mnih & Teh, ICML 2012, arXiv 1206.6426)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nce-lm-icml2012.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 - the softmax bottleneck ============ */
  step("Scene 1: maximum-likelihood softmax scores all 10,000 words for every single update - that is the bottleneck.",
    "Eq. 1 & Eq. 4: the gradient sums over the whole vocabulary; the 300D NNLM takes 21 h on PTB (Table 1).",
    function (g) {
      var title = TX(g, 480, 126, "One update = score every word in the vocabulary", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctx = box(g, 60, 165, 220, 66, "context: the cat sat on the", C.blue, 13);
      var ctxs = TX(g, 170, 254, "hidden vector q (Eq. 2)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* vocabulary strip: 120 tiny squares = 10,000 words */
      var cells = [], r, c;
      for (r = 0; r < 4; r++) {
        for (c = 0; c < 30; c++) {
          cells.push(S("rect", {
            x: 330 + c * 19, y: 150 + r * 20, width: 15, height: 14, rx: 2,
            fill: "#131a22", stroke: C.line, "stroke-width": 1, opacity: 0
          }, g));
        }
      }
      var vlab = TX(g, 615, 254, "10,000-word vocabulary (PTB): every word gets a score s_w (Eq. 3)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 284, 198, 324, 198, C.sub);
      var denom = box(g, 330, 280, 545, 52, "softmax denominator: sum of exp scores over ALL V words (Eq. 1)", C.orange, 13.5);
      var note = TX(g, 480, 368, "The gradient (Eq. 4) therefore touches every word - the cost per update is O(V·d).", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 300, c: C.orange, label: "words scored per update (V)" },
        { x: 660, c: C.dim, label: "PTB training time, ML (Table 1)" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.08, 0, 1)));
          show([ctx, ctxs], ease(clamp((t - 0.05) / 0.1, 0, 1)));
          show(a1, ease(clamp((t - 0.14) / 0.06, 0, 1)));
          for (var i = 0; i < cells.length; i++) {
            var e = ease(clamp((t - 0.18 - i * 0.0022) / 0.08, 0, 1));
            cells[i].setAttribute("opacity", e * 0.9);
            cells[i].setAttribute("stroke", e > 0.9 ? C.blue : C.line);
          }
          show(vlab, ease(clamp((t - 0.48) / 0.08, 0, 1)));
          show(denom, ease(clamp((t - 0.56) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.68) / 0.1, 0, 1)));
          var ce = ease(clamp((t - 0.74) / 0.2, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([String(Math.round(10000 * ce)).replace(/\B(?=(\d{3})+(?!\d))/g, ","), (21 * ce).toFixed(1) + " h"]);
        }
      };
    });

  /* ============ scene 2 - importance sampling blows up ============ */
  step("Scene 2: plain importance sampling fixes the cost but the weights q_hat/q are unbounded - training diverged almost everywhere.",
    "Sec. 3-4: importance-sampling weights can explode; NCE uses a posterior that always lies in [0,1].",
    function (g) {
      var title = TX(g, 480, 122, "Importance sampling: cheap, but one bad sample breaks training", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var band = S("rect", { x: 100, y: 140, width: 760, height: 60, rx: 8, fill: C.teal, opacity: 0 }, g);
      var bandT = TX(g, 480, 166, "NCE: the same words get weights P(D=1|w) in [0,1] (Eq. 7, Eq. 13)", { "font-size": 14.5, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var bandT2 = TX(g, 480, 188, "bounded by construction - no divergence", { "font-size": 12.5, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var base = 380, x0 = 130, bw = 46, gap = 40;
      var vals = [0.08, 0.12, 0.1, 1.0, 0.09, 0.13, 0.11, 0.08];
      var bars = [], i;
      for (i = 0; i < vals.length; i++) {
        bars.push(S("rect", {
          x: x0 + i * (bw + gap), y: base, width: bw, height: 0, rx: 3,
          fill: i === 3 ? C.red : C.blue, opacity: 0
        }, g));
      }
      var axis = S("line", { x1: x0 - 24, y1: base, x2: 856, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var alab = TX(g, 480, 404, "noise samples -> gradient weight q_hat(w) / q(w)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var spike = TX(g, 444, 240, "one unlikely sample:", { "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0 });
      var spike2 = TX(g, 444, 260, "weight -> infinity", { "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0 });
      var div = TX(g, 480, 436, "Table 3 setup: importance-sampling runs diverged virtually everywhere.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.08, 0, 1)));
          show([axis, alab], ease(clamp((t - 0.06) / 0.08, 0, 1)));
          var shown = [];
          for (i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.12 - i * 0.03) / 0.1, 0, 1));
            var big = i === 3 ? ease(clamp((t - 0.42) / 0.14, 0, 1)) : 0;
            var h = (10 + vals[i] * 60 + big * 90) * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            shown[i] = e > 0;
            bars[i].setAttribute("opacity", shown[i] ? 0.9 : 0);
          }
          show([spike, spike2], ease(clamp((t - 0.5) / 0.1, 0, 1)));
          show(div, ease(clamp((t - 0.56) / 0.08, 0, 1)));
          var be = ease(clamp((t - 0.66) / 0.12, 0, 1));
          band.setAttribute("opacity", be * 0.85);
          show([bandT, bandT2], be);
          for (i = 0; i < bars.length; i++) {
            bars[i].setAttribute("opacity", shown[i] ? 0.9 - 0.55 * be : 0);
          }
        }
      };
    });

  /* ============ scene 3 - NCE as real-vs-noise classification ============ */
  step("Scene 3: NCE asks one question per word - did this sample come from the data, or from noise?",
    "Eq. 7: P(D=1|w) = q_w/(q_w + k*nu_w); each update pairs one real word with k=25 noise words.",
    function (g) {
      var title = TX(g, 480, 122, "One real word vs k noise words - a binary classification", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var real = box(g, 390, 142, 180, 52, "real next word (D=1)", C.teal, 14);
      var dots = [], i;
      for (i = 0; i < 25; i++) {
        dots.push(S("circle", { cx: 148 + i * 27.6, cy: 252, r: 7, fill: C.red, opacity: 0 }, g));
      }
      var dlab = TX(g, 480, 282, "k = 25 noise words sampled from nu (D=0)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var eq = TX(g, 480, 330, "P(D=1 | w, theta)  =  q_w / (q_w + k * nu_w)      (Eq. 7)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var mix = TX(g, 480, 366, "training mixes data 1/(k+1) and noise k/(k+1) - only k+1 words are touched per update", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 340, c: C.teal, label: "real words per update" },
        { x: 620, c: C.red, label: "noise words per update" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.08, 0, 1)));
          show(real, ease(clamp((t - 0.06) / 0.1, 0, 1)));
          for (i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", ease(clamp((t - 0.16 - i * 0.012) / 0.08, 0, 1)) * 0.9);
          }
          show(dlab, ease(clamp((t - 0.5) / 0.08, 0, 1)));
          show(eq, ease(clamp((t - 0.58) / 0.1, 0, 1)));
          show(mix, ease(clamp((t - 0.7) / 0.1, 0, 1)));
          var ce = ease(clamp((t - 0.76) / 0.2, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([String(Math.max(1, Math.round(ce))), String(Math.round(25 * ce))]);
        }
      };
    });
  /* ============ scene 4 - the bounded update ============ */
  step("Scene 4: real words are pushed up, noise words down - and every weight stays in [0,1].",
    "Eq. 13: per-sample weights in [0,1]; Eq. 12: as k goes to infinity the NCE update equals the full ML gradient.",
    function (g) {
      var title = TX(g, 480, 122, "The NCE update: push the real word up, push noise down", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* left panel: real word up */
      var pl = box(g, 70, 142, 390, 176, "", C.teal, 12);
      var plt = TX(g, 265, 170, "real word w", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var upBar = S("rect", { x: 243, y: 290, width: 44, height: 0, rx: 3, fill: C.teal, "fill-opacity": 0.3, opacity: 0 }, g);
      var upA = arrow(g, 265, 290, 265, 200, C.teal);
      var pln = TX(g, 265, 304, "weight (1 - P(D=1|w)) in [0,1]", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* right panel: noise down */
      var pr = box(g, 500, 142, 390, 176, "", C.red, 12);
      var prt = TX(g, 695, 170, "noise words w_k", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var dn = [], i;
      for (i = 0; i < 5; i++) {
        dn.push(arrow(g, 560 + i * 68, 210, 560 + i * 68, 285, C.red));
      }
      var prn = TX(g, 695, 304, "each noise weight P(D=1|w_k) in [0,1] (Eq. 13)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var lim = TX(g, 480, 366, "k -> infinity: the sampled update becomes exactly the ML gradient (Eq. 12)", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 400, "no weight can ever explode - the update is stable at any learning rate", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.08, 0, 1)));
          show(pl, ease(clamp((t - 0.06) / 0.08, 0, 1)));
          show([plt, upA], ease(clamp((t - 0.12) / 0.08, 0, 1)));
          var be = ease(clamp((t - 0.2) / 0.16, 0, 1));
          upBar.setAttribute("height", 88 * be);
          upBar.setAttribute("y", 290 - 88 * be);
          upBar.setAttribute("opacity", be > 0 ? 0.9 : 0);
          show(pln, ease(clamp((t - 0.32) / 0.08, 0, 1)));
          show(pr, ease(clamp((t - 0.4) / 0.08, 0, 1)));
          show(prt, ease(clamp((t - 0.46) / 0.08, 0, 1)));
          for (i = 0; i < dn.length; i++) {
            show(dn[i], ease(clamp((t - 0.5 - i * 0.03) / 0.08, 0, 1)));
          }
          show(prn, ease(clamp((t - 0.66) / 0.08, 0, 1)));
          show(lim, ease(clamp((t - 0.74) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 - noise choice: unigram beats uniform ============ */
  step("Scene 5: unigram noise spends samples on frequent words and beats uniform noise at every k - and beats full ML too.",
    "Table 2: PTB perplexity; k=100 unigram reaches 159.1 vs ML's 163.5, while uniform noise needs 173.2.",
    function (g) {
      var title = TX(g, 480, 118, "Noise distribution matters: unigram vs uniform (Table 2)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var base = 380, scale = 1.35;
      function yOf(v) { return base - (v - 140) * scale; }
      var ks = [1, 5, 25, 100];
      var uni = [192.5, 172.6, 163.1, 159.1];
      var unf = [291.0, 233.7, 195.1, 173.2];
      var centers = [180, 380, 580, 780], bw = 56, gap = 12, i;
      var bU = [], bF = [], labs = [];
      for (i = 0; i < 4; i++) {
        bU.push(S("rect", { x: centers[i] - bw - gap / 2, y: base, width: bw, height: 0, rx: 3, fill: C.teal, opacity: 0 }, g));
        bF.push(S("rect", { x: centers[i] + gap / 2, y: base, width: bw, height: 0, rx: 3, fill: C.dim, opacity: 0 }, g));
        labs.push(TX(g, centers[i], base + 24, "k = " + ks[i], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var vals = [];
      for (i = 0; i < 4; i++) {
        var yU = i === 3 ? yOf(uni[i]) + 16 : yOf(uni[i]) - 7;
        var yF = i === 3 ? yOf(unf[i]) + 16 : yOf(unf[i]) - 7;
        vals.push(TX(g, centers[i] - bw / 2 - gap / 2, yU, "", { "font-size": 12, "font-weight": 700, fill: i === 3 ? "#0e1217" : C.teal, "text-anchor": "middle", opacity: 0 }));
        vals.push(TX(g, centers[i] + bw / 2 + gap / 2, yF, "", { "font-size": 12, "font-weight": 700, fill: i === 3 ? C.ink : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var axis = S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var mlY = yOf(163.5);
      var ml = S("line", { x1: 80, y1: mlY, x2: 880, y2: mlY, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var mlT = TX(g, 695, mlY - 8, "ML: 163.5", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var legU = TX(g, 120, 148, "unigram noise", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var legF = TX(g, 260, 148, "uniform noise", { "font-size": 13, "font-weight": 700, fill: C.dim, opacity: 0 });
      var swU = S("rect", { x: 98, y: 138, width: 14, height: 11, rx: 2, fill: C.teal, opacity: 0 }, g);
      var swF = S("rect", { x: 238, y: 138, width: 14, height: 11, rx: 2, fill: C.dim, opacity: 0 }, g);
      var ctrs = makeCounters(g, [
        { x: 320, c: C.teal, label: "NCE PPL, k=100 unigram" },
        { x: 640, c: C.orange, label: "full-softmax ML PPL (Table 1)" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.06, 0, 1)));
          show([axis, legU, legF, swU, swF], ease(clamp((t - 0.05) / 0.06, 0, 1)));
          show(ml, ease(clamp((t - 0.1) / 0.06, 0, 1)));
          show(mlT, ease(clamp((t - 0.14) / 0.06, 0, 1)));
          for (i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.18 - i * 0.09) / 0.1, 0, 1));
            var hU = (uni[i] - 140) * scale * e, hF = (unf[i] - 140) * scale * e;
            bU[i].setAttribute("height", hU); bU[i].setAttribute("y", base - hU);
            bF[i].setAttribute("height", hF); bF[i].setAttribute("y", base - hF);
            bU[i].setAttribute("opacity", e > 0 ? 0.9 : 0);
            bF[i].setAttribute("opacity", e > 0 ? 0.75 : 0);
            show(labs[i], e);
            vals[i * 2].textContent = String(uni[i]);
            vals[i * 2 + 1].textContent = String(unf[i]);
            show(vals[i * 2], e); show(vals[i * 2 + 1], e);
          }
          var ce = ease(clamp((t - 0.62) / 0.24, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(140 + 19.1 * ce).toFixed(1), (140 + 23.5 * ce).toFixed(1)]);
        }
      };
    });

  /* ============ scene 6 - headline ============ */
  step("Scene 6: 14x faster training and a record 54.7% on MSR SCC - noise sampling made neural language models practical.",
    "Table 1: 21 h -> 1.5 h on PTB; Table 3: best LBL 10x300D sets a new record 54.7% on MSR SCC.",
    function (g) {
      var title = TX(g, 480, 126, "Same objective, far cheaper: speed up without giving up quality", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* left: speed */
      var pl = box(g, 70, 146, 390, 168, "", C.blue, 12);
      var plt = TX(g, 265, 172, "PTB training time (Table 1)", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var bML = S("rect", { x: 110, y: 196, width: 0, height: 26, rx: 4, fill: C.dim, opacity: 0 }, g);
      var tML = TX(g, 110, 214, "ML  21.0 h", { "font-size": 12.5, "font-weight": 700, fill: C.sub, opacity: 0 });
      var bNC = S("rect", { x: 110, y: 240, width: 0, height: 26, rx: 4, fill: C.teal, opacity: 0 }, g);
      var tNC = TX(g, 110, 258, "NCE  1.5 h", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var pln = TX(g, 265, 296, "14x faster at equal-or-better perplexity", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* right: SCC */
      var pr = box(g, 500, 146, 390, 168, "", C.orange, 12);
      var prt = TX(g, 695, 172, "MSR SCC % correct (Table 3)", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var rows = [["LBL 10x300D", 54.7, C.teal], ["LBL 10x2 200D", 49.8, C.dim], ["LSA", 49.0, C.dim], ["4-gram", 39.1, C.dim]];
      var rB = [], rT = [], i;
      for (i = 0; i < 4; i++) {
        rB.push(S("rect", { x: 640, y: 188 + i * 24, width: 0, height: 15, rx: 3, fill: rows[i][2], opacity: 0 }, g));
        rT.push(TX(g, 632, 200 + i * 24, rows[i][0], { "font-size": 11.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
      }
      var rV = TX(g, 760, 296, "record: 54.7%", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var big = TX(g, 480, 366, "Noise sampling turned an intractable softmax into cheap classification.", { "font-size": 16.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 300, c: C.teal, label: "faster training on PTB" },
        { x: 660, c: C.orange, label: "record MSR SCC accuracy" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(title, ease(clamp(t / 0.07, 0, 1)));
          show([pl, plt], ease(clamp((t - 0.05) / 0.08, 0, 1)));
          var e1 = ease(clamp((t - 0.12) / 0.12, 0, 1));
          bML.setAttribute("width", 300 * e1); bML.setAttribute("opacity", e1 > 0 ? 0.85 : 0);
          show(tML, e1);
          var e2 = ease(clamp((t - 0.24) / 0.12, 0, 1));
          bNC.setAttribute("width", Math.max(0.001, 21.4 * e2)); bNC.setAttribute("opacity", e2 > 0 ? 0.95 : 0);
          tNC.setAttribute("x", 110 + Math.max(12, 21.4 * e2) + 8);
          show(tNC, e2);
          show(pln, ease(clamp((t - 0.36) / 0.08, 0, 1)));
          show([pr, prt], ease(clamp((t - 0.42) / 0.08, 0, 1)));
          for (i = 0; i < 4; i++) {
            var e3 = ease(clamp((t - 0.48 - i * 0.05) / 0.09, 0, 1));
            rB[i].setAttribute("width", rows[i][1] * 2.9 * e3);
            rB[i].setAttribute("opacity", e3 > 0 ? 0.9 : 0);
            show(rT[i], e3);
          }
          show(rV, ease(clamp((t - 0.72) / 0.08, 0, 1)));
          show(big, ease(clamp((t - 0.8) / 0.1, 0, 1)));
          var ce = ease(clamp((t - 0.84) / 0.16, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(1 + 13 * ce).toFixed(0) + "x", (54.7 * ce).toFixed(1) + "%"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "NCE for neural language models animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    TX(svg, 40, 54, "NCE: neural LMs without the softmax bottleneck", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mnih & Teh, ICML 2012 - separate real next words from noise and train in hours, not a day.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i2) { return s.build(groups[i2]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("display", i3 === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();
