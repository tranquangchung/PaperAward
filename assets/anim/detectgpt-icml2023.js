/* ICML 2023 "DetectGPT: Zero-Shot Machine-Generated Text Detection using
 * Probability Curvature" (Mitchell, Lee, Khazatsky, Manning, Finn - Stanford).
 * Machine text sits on peaks of the generating model's log probability: T5
 * perturbations of it always score lower. The discrepancy = negative Hessian
 * trace curvature -> 0.81 -> 0.95 AUROC on GPT-NeoX fake news, zero-shot.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/detectgpt-icml2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — the curvature hypothesis ============ */
  step("The hypothesis (Fig 2): text sampled from a model sits near PEAKS of the model's log probability. Every semantic rewrite of a model sample scores lower - negative curvature. Human text was never tuned to this model's peaks, so rewrites score higher or lower about equally. The gap between log p(x) and the mean rewritten log p is the perturbation discrepancy d(x): large for machine text, ~0 for human text.",
    "Sec 4, Fig 2: Local Perturbation Discrepancy Gap Hypothesis",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "machine text: d large" },
        { x: 530, c: C.teal, label: "human text: d ~ 0" },
        { x: 800, c: C.orange, label: "T5 probes the peaks" }
      ]);
      ctr.set(["d >> 0", "d ~ 0", "k = 100"]);

      /* left panel: model text on a peak */
      els.push(TX(g, 60, 128, "MODEL sample x* sits on a peak", { "font-size": 16, "font-weight": 700, fill: C.red }));
      var curveL = S("path", {
        d: "M40,320 C110,300 150,180 240,175 C330,170 380,300 440,330",
        stroke: C.line, "stroke-width": 2, fill: "none"
      }, g);
      els.push(curveL);
      els.push(TX(g, 44, 152, "log p(x)", { "font-size": 12, fill: C.dim }));
      /* peak marker */
      els.push(S("circle", { cx: 240, cy: 175, r: 9, fill: C.red }, g));
      els.push(TX(g, 240, 152, "x*", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      /* perturbed points, all downhill */
      var ptsL = [[130, 262], [175, 218], [310, 212], [370, 292]];
      var i, pk;
      for (i = 0; i < ptsL.length; i++) {
        pk = S("circle", { cx: ptsL[i][0], cy: ptsL[i][1], r: 5, fill: C.red, opacity: 0.55 }, g);
        els.push(pk);
        els.push.apply(els, ARW(g, 240, 188, ptsL[i][0], ptsL[i][1] - 8, C.red, true));
      }
      els.push(TX(g, 60, 372, "every rewrite x~ scores LOWER  ->  d is large",
        { "font-size": 14, fill: C.sub }));

      /* right panel: human text, scattered */
      els.push(TX(g, 520, 128, "HUMAN text: peaks are not tuned to this model", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      var curveR = S("path", {
        d: "M500,250 C560,180 600,300 660,240 C700,200 720,190 750,205 C810,235 850,300 920,270",
        stroke: C.line, "stroke-width": 2, fill: "none"
      }, g);
      els.push(curveR);
      els.push(S("circle", { cx: 660, cy: 240, r: 9, fill: C.teal }, g));
      els.push(TX(g, 660, 268, "x", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      /* some up, some down */
      var ptsR = [[580, 165], [615, 200], [735, 150], [790, 285], [860, 255]];
      for (i = 0; i < ptsR.length; i++) {
        els.push(S("circle", { cx: ptsR[i][0], cy: ptsR[i][1], r: 5, fill: C.teal, opacity: 0.55 }, g));
      }
      els.push(TX(g, 520, 372, "rewrites go UP and DOWN  ->  gaps cancel: d ~ 0",
        { "font-size": 14, fill: C.sub }));

      /* bottom line: identity */
      els.push(TX(g, 480, 405, "d(x) approximates  -tr(Hessian of log p) / 2   -   a curvature probe, not a probability level",
        { "font-size": 14.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 }));

      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(0);
        }
      };
    });

  /* ============ scene 2 — the pipeline: perturb, score, compare ============ */
  step("The detector (Alg 1). Take the passage, make k=100 near-duplicates with T5: mask 2-word spans until 15% of words are masked, sample replacements at temperature 1. Score the original AND all rewrites with the suspect model. d_hat = log p(x) - mean(log p(x~)); divide by sqrt of the spread of the rewrite scores (+0.02 AUROC). Above threshold epsilon: model-generated. Nothing was trained - the suspect model is the detector.",
    "Sec 4, Alg 1: T5-3B mask-fill (15%, spans of 2), k = 100, temp 1",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "words masked by T5" },
        { x: 530, c: C.teal, label: "perturbations scored" },
        { x: 800, c: C.orange, label: "threshold near 0.1" }
      ]);
      ctr.set(["15%", "100", "~0.1"]);

      /* passage box */
      els.push(S("rect", { x: 40, y: 110, width: 260, height: 96, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 56, 136, "candidate passage x:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 56, 160, "\"Joe Biden recently made a [M] to", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 56, 180, "the White [M] that included his", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 56, 200, "pet German Shepherd...\"", { "font-size": 13.5, fill: C.sub }));

      /* T5 box */
      els.push.apply(els, ARW(g, 300, 158, 356, 158, C.blue));
      els.push(S("rect", { x: 356, y: 122, width: 130, height: 72, rx: 8, fill: "#12233a", stroke: C.blue }, g));
      els.push(TX(g, 421, 152, "T5 mask-fill", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 421, 174, "x1 .. x100", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));

      /* scoring box */
      els.push.apply(els, ARW(g, 486, 158, 542, 158, C.teal));
      els.push(S("rect", { x: 542, y: 110, width: 170, height: 96, rx: 8, fill: "#10241d", stroke: C.teal }, g));
      els.push(TX(g, 627, 138, "suspect model", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 627, 162, "log p(x)", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 627, 182, "log p(x~i),  i=1..100", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }));

      /* decision */
      els.push.apply(els, ARW(g, 712, 158, 768, 158, C.orange));
      els.push(S("rect", { x: 768, y: 110, width: 152, height: 96, rx: 8, fill: "#231a10", stroke: C.orange }, g));
      els.push(TX(g, 844, 138, "d_hat / sqrt(sig)", { "font-size": 14.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 844, 162, "> epsilon ?", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 844, 188, "yes: machine text", { "font-size": 13.5, fill: C.red, "text-anchor": "middle" }));

      /* formula band */
      els.push(TX(g, 480, 268, "d(x, p, q)  =  log p(x)  -  E over T5 rewrites of  log p(x~)", {
        "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      }));
      els.push(TX(g, 480, 298, "the gap between the original score and the mean rewrite score",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));

      /* why T5: manifold note */
      els.push(S("line", { x1: 120, y1: 330, x2: 840, y2: 330, stroke: C.line }, g));
      els.push(TX(g, 480, 358, "Random token flips would drop p(x~) for EVERY passage - signal destroyed.",
        { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 480, 382, "T5 keeps meaning, so the probe measures curvature ON the data manifold.",
        { "font-size": 14.5, fill: C.teal, "text-anchor": "middle" }));

      return {
        update: function (t) { stagger(els, t); },
      };
    });

  /* ============ scene 3 — the discrepancy distributions separate ============ */
  step("The hypothesis, measured (Fig 3 & 9). 500 XSum articles vs machine samples; 100 T5-3B perturbations each. Human discrepancies (blue) cluster near 0; model discrepancies (orange) shift right, past ~0.1. The separation holds across XSum, WritingPrompts, SQuAD, and PubMed - one threshold near 0.1 works when the domain is unknown a priori.",
    "Sec 5.3, Fig 3 & 9: discrepancy histograms, human vs model, four domains",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "shared threshold" },
        { x: 530, c: C.orange, label: "GPT-NeoX-20B news gain" },
        { x: 800, c: C.blue, label: "human articles" }
      ]);
      ctr.set(["0.1", "0.81->0.95", "500"]);

      els.push(TX(g, 60, 122, "perturbation discrepancy  d(x)   (blue = human, orange = model)",
        { "font-size": 15, "font-weight": 700, fill: C.ink }));

      /* axis */
      els.push(S("line", { x1: 80, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g));
      var ticks = [["0.0", 160], ["0.1", 360], ["0.2", 560], ["0.3", 760]];
      var i;
      for (i = 0; i < ticks.length; i++) {
        els.push(S("line", { x1: ticks[i][1], y1: 340, x2: ticks[i][1], y2: 346, stroke: C.dim }, g));
        els.push(TX(g, ticks[i][1], 364, ticks[i][0], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      }

      /* human bars (blue): peak ~x=200 (0.06) */
      var hH = [10, 34, 58, 78, 92, 84, 60, 34, 18, 8];
      var oH = [6, 16, 30, 48, 66, 82, 74, 52, 30, 14];
      var hb = [], ob = [];
      for (i = 0; i < hH.length; i++) {
        hb.push(S("rect", { x: 110 + i * 26, y: 340 - hH[i], width: 22, height: hH[i], fill: C.blue, opacity: 0.65 }, g));
        ob.push(S("rect", { x: 420 + i * 26, y: 340 - oH[i], width: 22, height: oH[i], fill: C.orange, opacity: 0.7 }, g));
      }
      els = els.concat(hb, ob);

      /* threshold line at 0.1 -> x=360 */
      els.push(S("line", { x1: 360, y1: 150, x2: 360, y2: 340, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, g));
      els.push(TX(g, 360, 140, "d ~ 0.1", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));

      /* labels */
      els.push(TX(g, 236, 396, "human XSum articles", { "font-size": 14, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 546, 396, "model samples (2.7B - 20B)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" }));

      return {
        update: function (t) { stagger(els, t); }
      };
    });

  /* ============ scene 4 — Table 1: curvature beats probability level ============ */
  step("Table 1, zero-shot baselines on XSum with GPT-2 (500 samples): average log probability 0.86, rank 0.79, log-rank 0.89, entropy 0.60 AUROC. DetectGPT: 0.99. It wins 14 of 15 model-dataset combinations across GPT-2 1.5B to GPT-NeoX 20B, averaging +0.06 AUROC over the strongest baseline (0.97 XSum, 0.92 SQuAD, 0.97 WritingPrompts).",
    "Sec 5.1, Table 1: AUROC, 5 zero-shot methods, 5 source models x 3 datasets",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "DetectGPT AUROC (XSum)" },
        { x: 530, c: C.orange, label: "best cells of 15" },
        { x: 800, c: C.blue, label: "gain over best baseline" }
      ]);
      ctr.set(["0.99", "14 / 15", "+0.06"]);

      els.push(TX(g, 300, 122, "AUROC - XSum, source = GPT-2 (Table 1)", {
        "font-size": 15, "font-weight": 700, fill: C.ink
      }));
      var rows = [
        { lab: "log p(x)", v: 0.86 },
        { lab: "Rank", v: 0.79 },
        { lab: "LogRank", v: 0.89 },
        { lab: "Entropy", v: 0.60 },
        { lab: "DetectGPT", v: 0.99 }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 300, 165 + i * 46, 560, rows[i], 560, i === 4 ? C.teal : C.blue));
      }
      /* scale note: bar for 1.0 would be 560 px; values fit */
      els.push(TX(g, 312, 396, "DetectGPT reads the local shape of log p(x); baselines read its level, rank, or spread.",
        { "font-size": 14, fill: C.sub }));

      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) bars[j].set(e);
        }
      };
    });

  /* ============ scene 5 — headline: fake news 0.81 -> 0.95 ============ */
  step("Headline: detecting fake news generated by the 20B GPT-NeoX jumps from 0.81 AUROC (strongest zero-shot baseline) to 0.95 with DetectGPT. It scales too: on 175B GPT-3 and Jurassic-2 Jumbo it averages 0.83 - on par with RoBERTa detectors trained on millions of samples, and far above probability thresholding (0.69). And it survives 24% human-style revision above 0.8 AUROC.",
    "Abstract + Tables 1-2 + Fig 5: the zero-shot curvature signal at scale",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "DetectGPT AUROC" },
        { x: 530, c: C.orange, label: "gain over baseline" },
        { x: 800, c: C.blue, label: "175B avg (GPT-3 + J2)" }
      ]);
      ctr.set(["0.95", "+0.14", "0.83"]);

      els.push(TX(g, 240, 122, "Fake news, source = GPT-NeoX 20B", {
        "font-size": 15, "font-weight": 700, fill: C.ink
      }));
      var bars = [
        barRow(g, 300, 175, 480, { lab: "best baseline", v: 0.81 }, 480, C.blue),
        barRow(g, 300, 225, 480, { lab: "DetectGPT", v: 0.95 }, 480, C.teal)
      ];
      els.push(TX(g, 560, 268, "+0.14 AUROC, zero training data", {
        "font-size": 16, "font-weight": 800, fill: C.orange
      }));

      /* right column: scale + robustness facts */
      var facts = [
        "175B models: 0.83 avg AUROC ~ supervised 0.82 (Table 2)",
        "24% of text replaced by hand -> still > 0.8 (Fig 5)",
        "German WMT16 + PubMed: supervised detectors fail, DetectGPT holds (Fig 4)"
      ];
      var i;
      for (i = 0; i < facts.length; i++) {
        els.push(TX(g, 24, 316 + i * 30, facts[i], { "font-size": 14.5, fill: C.sub }));
      }

      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) bars[j].set(e);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "DetectGPT: Machine-Generated Text via Curvature", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Mitchell et al. (ICML 2023) - T5 rewrites + suspect-model log probs: machine text sits on probability peaks", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();