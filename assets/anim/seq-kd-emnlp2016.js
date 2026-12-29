/* SEQ-KD: STUDENTS TRAINED ON BEAM OUTPUTS - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }

  /* ---------- scene 1: the size-quality gap ---------- */
  step("NMT quality scales with model size - and deployment hates big models.",
    "The teacher is 2.6x too big to deploy; the trained-from-scratch student loses 3 BLEU.", function (g) {
    var tb = box(g, 40, 120, 420, 150, C.purple);
    txt(g, 60, 150, "TEACHER  4 x 1000 LSTM", { "font-size": 16, fill: C.purple, "font-weight": 700 });
    txt(g, 60, 178, "221m parameters", { "font-size": 15, fill: C.ink });
    txt(g, 60, 204, "BLEU: 17.7 greedy / 19.5 beam-5", { "font-size": 15, fill: C.ink });
    txt(g, 60, 230, "101.9 words/sec with beam on GPU", { "font-size": 14, fill: C.sub });
    txt(g, 60, 254, "does not fit on a smartphone", { "font-size": 14, fill: C.red });
    var sb = box(g, 520, 120, 400, 150, C.teal);
    txt(g, 540, 150, "STUDENT  2 x 500 LSTM", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    txt(g, 540, 178, "84m parameters", { "font-size": 15, fill: C.ink });
    txt(g, 540, 204, "BLEU: 14.7 greedy / 17.6 beam-5", { "font-size": 15, fill: C.ink });
    txt(g, 540, 230, "trained the same way, on the same data", { "font-size": 14, fill: C.sub });
    var gap = txt(g, 466, 190, "-2.9", { "font-size": 20, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
    var ga = arrow(g, 462, 200, 462, 226, C.red);
    var n1 = txt(g, 40, 320, "word-level distillation (Hinton-style soft targets) recovers only +0.7 greedy BLEU", { "font-size": 15, fill: C.ink });
    var n2 = txt(g, 40, 346, "so where does the missing knowledge live?", { "font-size": 15, fill: C.orange });
    var n3 = txt(g, 40, 372, "the paper's bet: in the teacher's preferences over WHOLE output sequences", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(tb, F(t, 0, 0.2)); O(sb, F(t, 0.15, 0.35));
      O(gap, F(t, 0.4, 0.55)); O(ga[0], F(t, 0.4, 0.55)); O(ga[1], F(t, 0.4, 0.55));
      O(n1, F(t, 0.55, 0.7)); O(n2, F(t, 0.7, 0.85)); O(n3, F(t, 0.82, 0.97));
    } };
  });

  /* ---------- scene 2: word-level KD ---------- */
  step("Word-level KD: at every gold position, match the teacher's full softmax.",
    "L = (1 - alpha) L_NLL + alpha L_KD with alpha = 0.5; temperature tau = 1 beat 1.5 and 2.", function (g) {
    txt(g, 40, 122, "GOLD TARGET:  E C D   (teacher forcing)", { "font-size": 13, fill: C.dim, "font-weight": 700 });
    var toks = ["E", "C", "D"], bx = 150;
    var cols = [];
    for (var i = 0; i < 3; i++) {
      var x = bx + i * 260;
      var c = box(g, x, 140, 190, 130, C.line);
      txt(g, x + 14, 164, "position " + (i + 1), { "font-size": 12.5, fill: C.dim });
      var td = [10, 34, 6], sd = [26, 18, 8];
      for (var k = 0; k < 3; k++) {
        var th = S("rect", { x: x + 22 + k * 30, y: 236 - td[k] * 1.6, width: 20, height: td[k] * 1.6, rx: 3, fill: C.orange }, g);
        var sh = S("rect", { x: x + 22 + k * 30, y: 236 - sd[k] * 1.6, width: 20, height: sd[k] * 1.6, rx: 3, fill: C.teal, opacity: 0.85 }, g);
        cols.push([th, sh]);
      }
      txt(g, x + 14, 256, "gold word: " + toks[i], { "font-size": 12.5, fill: C.sub });
    }
    txt(g, 415, 122, "orange = teacher q (soft, class similarity)", { "font-size": 13, fill: C.orange });
    txt(g, 725, 122, "teal = student p (pulled)", { "font-size": 13, fill: C.teal });
    var f1 = txt(g, 40, 320, "the target is no longer one-hot: q(y=k|x) spreads mass over the 50k-word vocabulary", { "font-size": 15, fill: C.ink });
    var f2 = txt(g, 40, 346, "transfers local word knowledge - real, but only +0.7 greedy / +0.1 beam BLEU (Table 1)", { "font-size": 15, fill: C.ink });
    var f3 = txt(g, 40, 372, "the sequence-level view is untouched: p(t|s) = prod_j p(t_j | s, t_<j) still sees one-hot gold", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < cols.length; i++) {
        O(cols[i][0], F(t, 0.05 + i * 0.04, 0.25 + i * 0.04));
        O(cols[i][1], F(t, 0.2 + i * 0.04, 0.4 + i * 0.04));
      }
      O(f1, F(t, 0.5, 0.65)); O(f2, F(t, 0.65, 0.8)); O(f3, F(t, 0.8, 0.95));
    } };
  });

  /* ---------- scene 3: the Seq-KD loop ---------- */
  step("Seq-KD: run the teacher's beam search over the TRAINING set; the student trains on the outputs.",
    "No soft targets, no new loss - just plain cross-entropy on (source, teacher output) pairs.", function (g) {
    var b1 = box(g, 40, 130, 180, 96, C.line);
    txt(g, 56, 158, "4M gold pairs", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    txt(g, 56, 182, "WMT'14 En-De", { "font-size": 13, fill: C.sub });
    txt(g, 56, 204, "sources only", { "font-size": 13, fill: C.sub });
    var b2 = box(g, 270, 130, 190, 96, C.purple);
    txt(g, 286, 158, "TEACHER", { "font-size": 14.5, fill: C.purple, "font-weight": 700 });
    txt(g, 286, 182, "4 x 1000, 221m", { "font-size": 13, fill: C.sub });
    txt(g, 286, 204, "free-running decode", { "font-size": 13, fill: C.sub });
    var b3 = box(g, 510, 130, 190, 96, C.orange);
    txt(g, 526, 158, "BEAM K=5", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    txt(g, 526, 182, "keep top output y-hat", { "font-size": 13, fill: C.sub });
    txt(g, 526, 204, "= mode of q(t|s)", { "font-size": 13, fill: C.sub });
    var b4 = box(g, 750, 130, 170, 96, C.teal);
    txt(g, 766, 158, "STUDENT", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    txt(g, 766, 182, "2 x 500, 84m", { "font-size": 13, fill: C.sub });
    txt(g, 766, 204, "plain CE on y-hat", { "font-size": 13, fill: C.sub });
    var a1 = arrow(g, 222, 178, 266, 178, C.gray);
    var a2 = arrow(g, 462, 178, 506, 178, C.gray);
    var a3 = arrow(g, 702, 178, 746, 178, C.gray);
    var loop = arrow(g, 835, 230, 835, 268, C.teal, "4 4");
    var loop2 = arrow(g, 835, 268, 130, 268, C.teal, "4 4");
    var loop3 = arrow(g, 130, 268, 130, 232, C.teal, "4 4");
    var bl = box(g, 200, 300, 560, 88, C.line);
    txt(g, 216, 326, "teacher beam for one sentence (letters = tokens, gold = E C D):", { "font-size": 13, fill: C.dim });
    txt(g, 216, 352, "A C F   <- top of beam, becomes the student's training target", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    txt(g, 216, 374, "E C E      E F E C      (rest of the beam is discarded)", { "font-size": 13.5, fill: C.sub });
    var r1 = txt(g, 40, 420, "2 x 500 student: 18.9 greedy / 19.0 beam  (+4.2 / +1.4 over baseline, Table 1)", { "font-size": 15, fill: C.ink });
    var r2 = txt(g, 40, 446, "beam-1 output already holds 1.3-2.3% of the teacher's mass; beam-5 holds 2.8-3.8%", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(b1, F(t, 0, 0.15)); O(a1[0], F(t, 0.1, 0.2)); O(a1[1], F(t, 0.1, 0.2));
      O(b2, F(t, 0.15, 0.3)); O(a2[0], F(t, 0.25, 0.35)); O(a2[1], F(t, 0.25, 0.35));
      O(b3, F(t, 0.3, 0.45)); O(a3[0], F(t, 0.4, 0.5)); O(a3[1], F(t, 0.4, 0.5));
      O(b4, F(t, 0.45, 0.6));
      var lv = F(t, 0.6, 0.75);
      O(loop[0], lv); O(loop[1], lv); O(loop2[0], lv); O(loop2[1], lv); O(loop3[0], lv); O(loop3[1], lv);
      O(bl, F(t, 0.55, 0.7)); O(r1, F(t, 0.75, 0.88)); O(r2, F(t, 0.85, 0.97));
    } };
  });

  /* ---------- scene 4: Seq-Inter ---------- */
  step("Seq-Inter: also keep the gold - fine-tune on the beam sentence closest to it.",
    "sim = smoothed sentence-level BLEU; K = 35; fine-tuning at 0.1x learning rate.", function (g) {
    var gold = "Room cancellation is free up to 15 days prior to arrival.";
    var picked = "Up to 15 days before arrival are free of charge";
    var top = "Up to 15 days prior to arrival, cancellation charges";
    var g1 = box(g, 40, 130, 880, 56, C.red);
    txt(g, 56, 154, "GOLD  y", { "font-size": 13, fill: C.red, "font-weight": 700 });
    txt(g, 56, 176, gold, { "font-size": 14.5, fill: C.ink });
    var g2 = box(g, 40, 206, 880, 56, C.purple);
    txt(g, 56, 230, "PICKED  y-tilde   <- highest smoothed BLEU on the 35-beam; the fine-tuning target", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    txt(g, 56, 252, picked, { "font-size": 14.5, fill: C.ink });
    var g3 = box(g, 40, 282, 880, 56, C.teal);
    txt(g, 56, 306, "BEAM TOP  y-hat   <- the Seq-KD target, but often FAR from gold", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 56, 328, top, { "font-size": 14.5, fill: C.ink });
    var w1 = txt(g, 40, 376, "why not train on both y and y-hat? doubles the data and pits two different targets against each other", { "font-size": 14, fill: C.sub });
    var w2 = txt(g, 40, 400, "y-tilde approximates the argmax of the mixture (1-alpha) D + alpha q(t|s): close to gold AND to the teacher", { "font-size": 14, fill: C.sub });
    var res = txt(g, 40, 434, "Seq-KD + Seq-Inter: 18.9 greedy / 19.3 beam. Fine-tuned TEACHER hits 19.6 greedy ~ 19.5 beam.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(g1, F(t, 0, 0.15)); O(g2, F(t, 0.2, 0.4)); O(g3, F(t, 0.45, 0.6));
      O(w1, F(t, 0.6, 0.72)); O(w2, F(t, 0.7, 0.82)); O(res, F(t, 0.82, 0.95));
    } };
  });

  /* ---------- scene 5: greedy decoding, 10x ---------- */
  step("The distilled student is peaked enough to skip beam search entirely.",
    "p(t = y-hat): probability mass on the greedy output - 0.9% baseline, 7.6% Seq-Inter, 16.9% Seq-KD.", function (g) {
    txt(g, 40, 130, "GPU words/sec (GTX Titan X, Table 2)", { "font-size": 14, fill: C.dim, "font-weight": 700 });
    var t1 = box(g, 240, 150, 68, 40, C.red);
    txt(g, 240, 176, "", {});
    var l1 = txt(g, 40, 176, "teacher, beam-5", { "font-size": 15, fill: C.ink });
    var v1 = txt(g, 320, 176, "101.9", { "font-size": 15, fill: C.red, "font-weight": 700 });
    var t2 = box(g, 240, 210, 700, 40, C.teal);
    var l2 = txt(g, 40, 236, "student, greedy", { "font-size": 15, fill: C.ink });
    var v2 = txt(g, 928, 236, "", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "end" });
    var mult = txt(g, 620, 176, "10x faster", { "font-size": 22, fill: C.teal, "font-weight": 800 });
    var s1 = txt(g, 40, 300, "same quality: 18.9 vs 19.5 BLEU with 2.6x fewer parameters", { "font-size": 15, fill: C.ink });
    var s2 = txt(g, 40, 326, "smartphone (Galaxy 6): student 8.8 words/s; the 4x1000 teacher will not load", { "font-size": 15, fill: C.ink });
    var s3 = txt(g, 40, 352, "and on the teacher side, fine-tuning + greedy alone reaches 19.6 BLEU", { "font-size": 15, fill: C.ink });
    var s4 = txt(g, 40, 392, "the catch: test perplexity rises 8.2 -> 22.7 while BLEU improves - likelihood is not translation quality", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.6));
      t2.setAttribute("width", 700 * e);
      v2.textContent = (1051.3 * e).toFixed(1);
      O(t1, F(t, 0, 0.2)); O(l1, F(t, 0, 0.2)); O(v1, F(t, 0.15, 0.3));
      O(t2, F(t, 0.2, 0.35)); O(l2, F(t, 0.2, 0.35)); O(v2, F(t, 0.3, 0.4));
      O(mult, F(t, 0.6, 0.75));
      O(s1, F(t, 0.7, 0.8)); O(s2, F(t, 0.78, 0.88)); O(s3, F(t, 0.85, 0.93)); O(s4, F(t, 0.9, 1.0));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("newstest2014 English-German: Seq-KD closes most of the teacher gap - in a 2.6x smaller model.",
    "Table 1, beam-5 BLEU; the axis is zoomed to 14-20 to show the gaps.", function (g) {
    txt(g, 40, 118, "BLEU (beam 5, En-De, axis zoomed 14-20)", { "font-size": 13.5, fill: C.dim });
    var names = ["baseline", "Word-KD", "Seq-KD", "Seq-KD+Inter", "teacher"];
    var vals = [17.6, 17.7, 19.0, 19.3, 19.5];
    var cols6 = [C.gray, C.blue, C.orange, C.teal, C.purple];
    var bars = [], vt = [];
    for (var i = 0; i < 5; i++) {
      var x = 80 + i * 175, h = (vals[i] - 14) / 6 * 250;
      var b = S("rect", { x: x, y: 400, width: 70, height: 0, fill: cols6[i], rx: 4 }, g);
      bars.push([b, h]);
      var v = TX(g, x + 35, 394, "", { "font-size": 14.5, fill: cols6[i] === C.gray ? C.sub : cols6[i], "text-anchor": "middle", "font-weight": 700 });
      vt.push([v, vals[i]]);
      txt(g, x + 35, 424, names[i], { "font-size": 13.5, fill: i === 4 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 3 ? 700 : 400 });
    }
    S("line", { x1: 40, y1: 400, x2: 920, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    var k1 = txt(g, 40, 458, "19.3 BLEU (+4.2 over the 17.6 baseline)   -   10x faster than the beam teacher", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    var pr = txt(g, 40, 484, "pruning stacks on top: 80% of weights removed -> 17m params for -0.4 BLEU (Table 3)", { "font-size": 13, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * e;
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 400 - hh);
        vt[i][0].textContent = vt[i][1].toFixed(1);
        O(vt[i][0], e > 0.95 ? 1 : 0);
        vt[i][0].setAttribute("y", 400 - hh - 8);
      }
      O(k1, F(t, 0.75, 0.9)); O(pr, F(t, 0.85, 1.0));
    } };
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
    TX(svg, 40, 54, "SEQ-KD: STUDENTS TRAINED ON BEAM OUTPUTS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim & Rush (EMNLP 2016): train the student on the teacher's beam output; greedy decoding runs 10x faster", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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