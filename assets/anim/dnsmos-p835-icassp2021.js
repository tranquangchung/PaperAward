/* DNSMOS P.835 (ICASSP 2021, arXiv 2110.01763) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dnsmos-p835-icassp2021.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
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

  /* ============ scene 1 — why a new metric is needed ============ */
  step("Listening tests are the gold standard but never scale; intrusive metrics need a clean reference; DNSMOS P.835 reads the degraded clip alone.",
    "Introduction and Section 2: why P.835 needed a non-intrusive predictor.",
    function (g) {
      TX(g, 60, 132, "Gold standard = listeners; cheap metrics need a reference", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 176, "Subjective P.835 (gold standard)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 60, y: 190, width: 250, height: 86, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var dots = [], i;
      for (i = 0; i < 8; i++) dots.push(S("circle", { cx: 84 + i * 24, cy: 214, r: 6, fill: C.blue, opacity: 0.85 }, g));
      TX(g, 72, 246, "dozens of listeners per clip", { "font-size": 13, fill: C.sub });
      TX(g, 72, 264, "weeks per run, expensive", { "font-size": 13, fill: C.red });
      TX(g, 355, 176, "Intrusive metrics", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 355, y: 190, width: 250, height: 86, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 372, y: 202, width: 76, height: 24, rx: 5, fill: "none", stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 410, 218, "clean ref", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 478, y: 202, width: 76, height: 24, rx: 5, fill: "none", stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 516, 218, "degraded", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M450 214 L474 214 M468 209 L474 214 L468 219", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 372, 250, "PESQ · POLQA · SDR need both", { "font-size": 13, fill: C.sub });
      TX(g, 372, 268, "poor on suppression artifacts", { "font-size": 13, fill: C.red });
      TX(g, 650, 176, "Non-intrusive (this paper)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      S("rect", { x: 650, y: 190, width: 250, height: 86, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      S("rect", { x: 666, y: 202, width: 76, height: 24, rx: 5, fill: "none", stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 704, 218, "degraded", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M744 214 L786 214 M780 209 L786 214 L780 219", stroke: C.teal, "stroke-width": 1.5, fill: "none" }, g);
      S("rect", { x: 788, y: 202, width: 96, height: 24, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 836, 218, "DNSMOS P.835", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
      TX(g, 666, 250, "degraded clip only", { "font-size": 13, fill: C.sub });
      TX(g, 666, 268, "outputs SIG · BAK · OVRL", { "font-size": 13, fill: C.teal });
      var l1 = TX(g, 60, 330, "Earlier DNSMOS (P.808): one overall score, 300 h of labels.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 60, 358, "This paper: three P.835 axes from 75 h of real ratings.", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var l3 = TX(g, 60, 386, "P.563 exists but is narrowband and weakly correlated.", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.1) / 0.2, 0, 1));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", e1 * 0.85);
          l1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.45) / 0.2, 0, 1));
          l2.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.75) / 0.2, 0, 1));
          l3.setAttribute("opacity", e3);
        }
      };
    });

  /* ============ scene 2 — three axes, skewed labels ============ */
  step("P.835 asks three scores; the training labels are skewed — BAK piles up at 5, SIG and OVRL peak mid-scale.",
    "Section 3 and Figure 1: distribution of the training set.",
    function (g) {
      TX(g, 60, 132, "Three P.835 axes; the labels are far from uniform", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var panels = [
        { x: 70, name: "MOS SIG", note: "peak 3–3.5, thin tails — the hard axis", color: C.orange,
          bins: [1000, 1400, 1900, 2400, 3200, 7200, 6500, 3600, 6800, 5200] },
        { x: 360, name: "MOS BAK", note: "piles up near 5 — noise is the easy axis", color: C.blue,
          bins: [200, 400, 800, 1200, 1800, 2000, 4100, 4100, 2800, 14600] },
        { x: 650, name: "MOS OVRL", note: "mid-scale peak, like SIG", color: C.teal,
          bins: [1000, 1900, 2700, 3300, 4400, 8400, 6400, 2900, 4700, 2700] }
      ];
      var bars = [], labs = [], p;
      for (p = 0; p < panels.length; p++) {
        var P = panels[p];
        TX(g, P.x, 176, P.name, { "font-size": 14, "font-weight": 700, fill: C.sub });
        S("line", { x1: P.x - 6, y1: 312, x2: P.x + 266, y2: 312, stroke: C.line, "stroke-width": 1.5 }, g);
        var mx = Math.max.apply(null, P.bins);
        for (var b = 0; b < P.bins.length; b++) {
          bars.push({ n: S("rect", { x: P.x + b * 26, y: 310, width: 22, height: 0, fill: P.color, opacity: 0.8 }, g), h: P.bins[b] / mx * 100, d: p * 0.06 + b * 0.012 });
        }
        labs.push(TX(g, P.x + 130, 336, P.note, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var n1 = TX(g, 60, 386, "SIG and OVRL concentrate between 3 and 4; BAK is skewed toward MOS >> 4.", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var n2 = TX(g, 60, 414, "That skew is why SIG ends up the weakest prediction (PCC 0.94 vs 0.98).", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].d) / 0.25, 0, 1));
            bars[i].n.setAttribute("height", bars[i].h * e);
            bars[i].n.setAttribute("y", 310 - bars[i].h * e);
            bars[i].n.setAttribute("opacity", e * 0.8);
          }
          var e1 = ease(clamp((t - 0.7) / 0.15, 0, 1));
          for (var j = 0; j < labs.length; j++) labs[j].setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.8) / 0.12, 0, 1));
          n1.setAttribute("opacity", e2); n2.setAttribute("opacity", e2);
        }
      };
    });

  /* ============ scene 3 — the label set ============ */
  step("Labels: ~30,000 clips of degraded speech rated by crowds, processed by ~40 suppressors; the unseen test adds 850 clips from 17 models.",
    "Sections 3 and 5.1: DNS Challenge V3 labels and the unseen test set.",
    function (g) {
      TX(g, 60, 132, "Where the ground truth comes from", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var boxes = [
        { x: 60, w: 150, t: "noisy speech", c: C.dim },
        { x: 250, w: 170, t: "~40 suppressors", c: C.orange },
        { x: 460, w: 150, t: "degraded clips", c: C.dim },
        { x: 650, w: 250, t: "crowdsourced P.835", c: C.teal }
      ];
      var bs = [], i;
      for (i = 0; i < boxes.length; i++) {
        var B = boxes[i];
        bs.push(S("rect", { x: B.x, y: 180, width: B.w, height: 44, rx: 8, fill: "#131a22", stroke: B.c, "stroke-width": 1.5, opacity: 0 }, g));
        bs.push(TX(g, B.x + B.w / 2, 207, B.t, { "font-size": 14, "font-weight": 700, fill: B.c === C.dim ? C.sub : B.c, "text-anchor": "middle", opacity: 0 }));
      }
      var ar = [];
      for (i = 0; i < 3; i++) {
        var ax = [210, 420, 610][i];
        ar.push(S("path", { d: "M" + ax + " 202 L" + (ax + 36) + " 202 M" + (ax + 28) + " 197 L" + (ax + 36) + " 202 L" + (ax + 28) + " 207", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g));
      }
      var q1 = TX(g, 60, 268, "100+ noise types; varied SNR and target levels", { "font-size": 14, fill: C.sub, opacity: 0 });
      var q2 = TX(g, 60, 294, "anchored runs: best suppressor + noisy original + intermediates", { "font-size": 14, fill: C.sub, opacity: 0 });
      var q3 = TX(g, 60, 320, "N ≈ 5 ratings per clip; some clips rated in several runs", { "font-size": 14, fill: C.dim, opacity: 0 });
      var q4 = TX(g, 60, 352, "Unseen test: 850 clips × 17 Microsoft-internal suppressors", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 140, label: "clips rated 1–5", c: C.teal },
        { x: 380, label: "hours of audio", c: C.blue },
        { x: 620, label: "suppressors in labels", c: C.orange },
        { x: 840, label: "unseen test clips", c: C.ink }
      ]);
      counters.set(["30,000", "75", "~40", "850"]);
      counters.hide(0);
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.05) / 0.15, 0, 1));
          for (var i = 0; i < 4; i++) { bs[i * 2].setAttribute("opacity", e1); bs[i * 2 + 1].setAttribute("opacity", e1); }
          for (var j = 0; j < ar.length; j++) ar[j].setAttribute("opacity", ease(clamp((t - 0.2 - j * 0.06) / 0.1, 0, 1)));
          var e2 = ease(clamp((t - 0.4) / 0.15, 0, 1));
          q1.setAttribute("opacity", e2); q2.setAttribute("opacity", e2); q3.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.6) / 0.15, 0, 1));
          q4.setAttribute("opacity", e3);
          counters.hide(ease(clamp((t - 0.7) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the model ============ */
  step("The model is small on purpose: log-power spectrogram in, conv stack, global max pool, dense head; no normalization anywhere.",
    "Section 4 and Table 2: features and prediction model.",
    function (g) {
      TX(g, 60, 132, "A small CNN on a 900 × 161 log-power spectrogram", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var spec = S("rect", { x: 60, y: 170, width: 120, height: 90, rx: 4, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var grid = [], i, j;
      for (i = 1; i < 8; i++) grid.push(S("line", { x1: 60 + i * 15, y1: 170, x2: 60 + i * 15, y2: 260, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      for (j = 1; j < 6; j++) grid.push(S("line", { x1: 60, y1: 170 + j * 15, x2: 180, y2: 170 + j * 15, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      var sl = TX(g, 60, 284, "900 × 161 log-power spectrogram (dB)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var a1 = S("path", { d: "M190 215 L206 215 M200 210 L206 215 L200 220", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var convs = [], cl = [], cn = ["128", "64", "64", "32"];
      for (i = 0; i < 4; i++) {
        convs.push(S("rect", { x: 210 + i * 80, y: 180, width: 64, height: 70, rx: 6, fill: "#131a22", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
        cl.push(TX(g, 242 + i * 80, 268, "conv " + cn[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var poolm = TX(g, 442, 168, "↓pool · drop .3", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a2 = S("path", { d: "M514 215 L556 215 M550 210 L556 215 L550 220", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var gpool = S("rect", { x: 560, y: 180, width: 100, height: 70, rx: 6, fill: "#131a22", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g);
      var gt1 = TX(g, 610, 206, "global", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gt2 = TX(g, 610, 222, "max pool", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gt3 = TX(g, 610, 240, "1 × 64", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var a3 = S("path", { d: "M660 215 L676 215 M670 210 L676 215 L670 220", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var dense = S("rect", { x: 680, y: 180, width: 80, height: 70, rx: 6, fill: "#131a22", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g);
      var dt1 = TX(g, 720, 208, "dense", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var dt2 = TX(g, 720, 224, "128→64", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a4 = S("path", { d: "M760 215 L786 215 M780 210 L786 215 L780 220", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var heads = [], ht = ["SIG", "BAK", "OVRL"];
      for (i = 0; i < 3; i++) {
        heads.push(S("rect", { x: 790, y: 166 + i * 32, width: 110, height: 26, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
        heads.push(TX(g, 845, 184 + i * 32, ht[i], { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      var sigonly = TX(g, 790, 282, "2nd model: SIG-only head", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var n1 = TX(g, 60, 336, "No batch norm, no feature norm: humans rate quiet clips lower — keep level info.", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var n2 = TX(g, 60, 364, "Adam · MSE · batch 32 until loss saturates; CNN+LSTM tried, this one best & simplest.", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.02) / 0.15, 0, 1));
          spec.setAttribute("opacity", e1); sl.setAttribute("opacity", e1);
          for (var i = 0; i < grid.length; i++) grid[i].setAttribute("opacity", e1);
          a1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.2) / 0.2, 0, 1));
          for (var j = 0; j < 4; j++) {
            convs[j].setAttribute("opacity", ease(clamp((t - 0.2 - j * 0.04) / 0.1, 0, 1)));
            cl[j].setAttribute("opacity", ease(clamp((t - 0.2 - j * 0.04) / 0.1, 0, 1)));
          }
          poolm.setAttribute("opacity", e2);
          a2.setAttribute("opacity", ease(clamp((t - 0.4) / 0.1, 0, 1)));
          var e3 = ease(clamp((t - 0.45) / 0.15, 0, 1));
          gpool.setAttribute("opacity", e3); gt1.setAttribute("opacity", e3); gt2.setAttribute("opacity", e3); gt3.setAttribute("opacity", e3);
          a3.setAttribute("opacity", e3);
          dense.setAttribute("opacity", e3); dt1.setAttribute("opacity", e3); dt2.setAttribute("opacity", e3);
          a4.setAttribute("opacity", ease(clamp((t - 0.6) / 0.1, 0, 1)));
          var e4 = ease(clamp((t - 0.65) / 0.15, 0, 1));
          for (var k = 0; k < heads.length; k++) heads[k].setAttribute("opacity", e4);
          sigonly.setAttribute("opacity", ease(clamp((t - 0.75) / 0.1, 0, 1)));
          var e5 = ease(clamp((t - 0.8) / 0.15, 0, 1));
          n1.setAttribute("opacity", e5); n2.setAttribute("opacity", e5);
        }
      };
    });

  /* ============ scene 5 — per-clip vs per-model ============ */
  step("Per-clip human ratings are noisy; averaging per suppressor cancels the noise and exposes true quality — so the metric is judged by ranking.",
    "Section 5.2: cross-run repeatability 0.7–0.8 per clip, >0.9 per condition.",
    function (g) {
      TX(g, 60, 132, "Per-clip ratings are noisy; per-model averages are not", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ax = [];
      ax.push(S("line", { x1: 80, y1: 330, x2: 440, y2: 330, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      ax.push(S("line", { x1: 80, y1: 170, x2: 80, y2: 330, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      ax.push(S("line", { x1: 90, y1: 320, x2: 430, y2: 180, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      ax.push(S("line", { x1: 540, y1: 330, x2: 900, y2: 330, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      ax.push(S("line", { x1: 540, y1: 170, x2: 540, y2: 330, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      ax.push(S("line", { x1: 550, y1: 320, x2: 890, y2: 180, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      var t1 = TX(g, 80, 164, "per clip (N=30 ratings)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 });
      var t2 = TX(g, 540, 164, "per suppressor model", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 });
      var Ld = [[110, 300], [140, 318], [165, 282], [195, 296], [225, 262], [250, 288], [280, 246], [310, 270], [335, 232], [365, 254], [395, 214], [420, 236]];
      var Rd = [[575, 306], [610, 296], [645, 278], [680, 268], [715, 250], [750, 240], [785, 222], [820, 210], [855, 196]];
      var ld = [], rd = [], i;
      for (i = 0; i < Ld.length; i++) ld.push(S("circle", { cx: Ld[i][0], cy: Ld[i][1], r: 4, fill: i % 2 ? C.orange : C.red, opacity: 0 }, g));
      for (i = 0; i < Rd.length; i++) rd.push(S("circle", { cx: Rd[i][0], cy: Rd[i][1], r: 4, fill: C.teal, opacity: 0 }, g));
      var q1 = TX(g, 80, 362, "PCC 0.71–0.83; two runs on one clip: 0.7–0.8", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var q2 = TX(g, 540, 362, "PCC 0.94–0.98 — listener noise averages out", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var b1 = TX(g, 60, 410, "SRCC 0.95–0.99: the metric keeps the human ordering of suppressors", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var b2 = TX(g, 60, 436, "Judge metrics by ranking, not per-clip error.", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e0 = ease(clamp((t - 0.02) / 0.18, 0, 1));
          for (var i = 0; i < ax.length; i++) ax[i].setAttribute("opacity", e0);
          t1.setAttribute("opacity", e0); t2.setAttribute("opacity", e0);
          for (var j = 0; j < ld.length; j++) ld[j].setAttribute("opacity", ease(clamp((t - 0.25 - j * 0.025) / 0.08, 0, 1)));
          for (var k = 0; k < rd.length; k++) rd[k].setAttribute("opacity", ease(clamp((t - 0.3 - k * 0.03) / 0.08, 0, 1)));
          q1.setAttribute("opacity", ease(clamp((t - 0.65) / 0.1, 0, 1)));
          q2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.1, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.8) / 0.1, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.88) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline result (Table 3) ============ */
  step("Result: model-level PCC 0.94–0.98 and SRCC 0.95–0.99 with humans on unseen suppressors; per-clip is honest but weaker.",
    "Table 3: model and clip level correlation with human ratings.",
    function (g) {
      TX(g, 60, 132, "Table 3: agreement with human ratings on unseen suppressors", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var base = S("line", { x1: 70, y1: 380, x2: 530, y2: 380, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var lg = [];
      lg.push(S("rect", { x: 90, y: 154, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g));
      lg.push(TX(g, 110, 166, "model-level PCC", { "font-size": 13, fill: C.sub, opacity: 0 }));
      lg.push(S("rect", { x: 300, y: 154, width: 14, height: 14, rx: 3, fill: C.orange, opacity: 0 }, g));
      lg.push(TX(g, 320, 166, "clip-level PCC", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var G = [
        { gx: 90, lab: "SIG", m: 0.94, c: 0.71 },
        { gx: 250, lab: "BAK", m: 0.98, c: 0.83 },
        { gx: 410, lab: "OVRL", m: 0.98, c: 0.82 }
      ];
      var bars = [], vls = [], axs = [], i;
      for (i = 0; i < 3; i++) {
        var gr = G[i];
        bars.push(S("rect", { x: gr.gx, y: 380, width: 48, height: 0, fill: C.teal, opacity: 0.9 }, g));
        bars.push(S("rect", { x: gr.gx + 56, y: 380, width: 48, height: 0, fill: C.orange, opacity: 0.9 }, g));
        vls.push(TX(g, gr.gx + 24, 380 - 200 * gr.m - 6, gr.m.toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        vls.push(TX(g, gr.gx + 80, 380 - 200 * gr.c - 6, gr.c.toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        axs.push(TX(g, gr.gx + 52, 400, gr.lab, { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var ok = [
        TX(g, 600, 190, "✓ SIG — PCC 0.94 · SRCC 0.95", { "font-size": 14, fill: C.ink, opacity: 0 }),
        TX(g, 600, 220, "✓ BAK — PCC 0.98 · SRCC 0.99", { "font-size": 14, fill: C.ink, opacity: 0 }),
        TX(g, 600, 250, "✓ OVRL — PCC 0.98 · SRCC 0.98", { "font-size": 14, fill: C.ink, opacity: 0 })
      ];
      var note = TX(g, 600, 290, "850 unseen clips × 17 internal models", { "font-size": 13, fill: C.dim, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 200, label: "SIG model PCC", c: C.teal },
        { x: 480, label: "BAK model PCC", c: C.blue },
        { x: 740, label: "BAK model SRCC", c: C.orange }
      ]);
      counters.set(["0.94", "0.98", "0.99"]);
      counters.hide(0);
      return {
        update: function (t) {
          var e0 = ease(clamp((t - 0.02) / 0.15, 0, 1));
          base.setAttribute("opacity", e0);
          for (var i = 0; i < lg.length; i++) lg[i].setAttribute("opacity", e0);
          for (var j = 0; j < 3; j++) {
            var em = ease(clamp((t - 0.15 - j * 0.08) / 0.2, 0, 1));
            var ec = ease(clamp((t - 0.25 - j * 0.08) / 0.2, 0, 1));
            var hm = 200 * G[j].m * em, hc = 200 * G[j].c * ec;
            bars[j * 2].setAttribute("height", hm); bars[j * 2].setAttribute("y", 380 - hm);
            bars[j * 2 + 1].setAttribute("height", hc); bars[j * 2 + 1].setAttribute("y", 380 - hc);
            var ev = ease(clamp((t - 0.35 - j * 0.08) / 0.1, 0, 1));
            vls[j * 2].setAttribute("opacity", ev); vls[j * 2 + 1].setAttribute("opacity", ev);
            axs[j].setAttribute("opacity", e0);
          }
          for (var k = 0; k < ok.length; k++) ok[k].setAttribute("opacity", ease(clamp((t - 0.6 - k * 0.07) / 0.1, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.82) / 0.1, 0, 1)));
          counters.hide(ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DNSMOS P.835: quality without listeners", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A small CNN predicts the three ITU-T P.835 human scores from the degraded clip alone.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();