/* Powerset multi-class cross entropy loss for neural speaker diarization (Interspeech 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/powerset-ce-interspeech2023.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: overlap is the hard part ---------- */
  step("In real conversations people talk over each other — and that is exactly where diarization systems fail. Multi-label EEND encodes activity as one sigmoid channel per speaker, so overlap happens by accident: two channels must cross the detection threshold at the same time. The threshold itself is a sensitive hyperparameter that must be re-tuned per domain.",
    "Where diarization breaks",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 440, 330, "A real conversation", C.orange);
      var lanes = [
        { n: "alice", c: C.orange, segs: [[140, 240], [300, 390]] },
        { n: "bob", c: C.blue, segs: [[220, 300], [300, 430]] },
        { n: "carol", c: C.red, segs: [[360, 470]] }
      ];
      lanes.forEach(function (L, i) {
        var y = 160 + i * 46;
        TX(g1, 80, y + 16, L.n, { "font-size": 13.5, fill: L.c });
        L.segs.forEach(function (sg) {
          S("rect", { x: sg[0], y: y, width: sg[1] - sg[0], height: 22, rx: 5, fill: L.c, opacity: 0.75 }, g1);
        });
      });
      var ov = S("g", { opacity: 0 }, g1);
      S("rect", { x: 296, y: 156, width: 98, height: 130, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, ov);
      TX(ov, 345, 318, "overlap", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g1, 80, 350, "Two speakers active at once — the", { "font-size": 14, fill: C.sub });
      TX(g1, 80, 372, "hardest frames in every benchmark", { "font-size": 14, fill: C.sub });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 110, 370, 330, "Why multi-label struggles", C.red);
      TX(g2, 550, 172, "Overlap is implicit:", { "font-size": 15, fill: C.ink });
      TX(g2, 550, 196, "two channels happen to be high", { "font-size": 15, fill: C.sub });
      TX(g2, 550, 236, "Decisions need a threshold θ ∈ [0,1]", { "font-size": 15, fill: C.ink });
      TX(g2, 550, 260, "— tuned carefully, sensitive to domain", { "font-size": 15, fill: C.sub });
      TX(g2, 550, 300, "Result: missed overlapping speech", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g2, 550, 324, "is the biggest error component", { "font-size": 15, fill: C.red });
      TX(g2, 550, 364, "Fix? Give overlap its own class.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        ov.setAttribute("opacity", ease((t - 0.35) / 0.3));
        g2.setAttribute("opacity", ease((t - 0.5) / 0.4));
      };
    });

  /* ---------- scene 2: multi-label + PIT ---------- */
  step("Multi-label EEND encodes a frame as Kmax binary values, one per speaker (here 3). Speaker order is arbitrary, so training is permutation-invariant: L = min over permutations of the binary cross entropy, matched with the Hungarian algorithm. At test time every channel output is compared to a detection threshold θ to decide who is 'active'.",
    "The 2019 formulation",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 560, 330, "Multi-label encoding (Kmax = 3 channels)", C.blue);
      var x0 = 150, cw = 24, ch = 26, T = 15;
      var rows = [
        { n: "s1", c: C.orange, act: [[0, 4], [5, 8]] },
        { n: "s2", c: C.blue, act: [[5, 10]] },
        { n: "s3", c: C.red, act: [[11, 14]] }
      ];
      function isActive(r, i) {
        for (var k = 0; k < r.act.length; k++) if (i >= r.act[k][0] && i <= r.act[k][1]) return true;
        return false;
      }
      rows.forEach(function (r, ri) {
        var y = 160 + ri * (ch + 12);
        TX(g1, 80, y + 18, r.n, { "font-size": 14, fill: r.c, "font-weight": 700 });
        for (var i = 0; i < T; i++) {
          S("rect", { x: x0 + i * cw, y: y, width: cw - 2, height: ch, rx: 3, fill: isActive(r, i) ? r.c : C.panel, stroke: C.line, opacity: isActive(r, i) ? 0.85 : 1 }, g1);
        }
      });
      var ov = S("g", { opacity: 0 }, g1);
      S("rect", { x: x0 + 5 * cw - 4, y: 154, width: 4 * cw + 4, height: 2 * (ch + 12) + ch - 10, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, ov);
      TX(ov, x0 + 7 * cw, 268, "overlap: 2 channels high at once", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      TX(g1, 80, 310, "y_t ∈ {0,1}^Kmax   •   final sigmoid squashes scores to [0,1]", { "font-size": 14, fill: C.sub });
      TX(g1, 80, 340, "loss:  L(y, ŷ) = min over perm(y) of  L_BCE(perm(y), ŷ)", { "font-size": 15, fill: C.ink });
      TX(g1, 80, 364, "(pairwise BCE + Hungarian algorithm finds the permutation)", { "font-size": 13, fill: C.dim });
      TX(g1, 80, 404, "test time:  ŷ > θ ?  active  —  θ must be tuned", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 650, 110, 250, 330, "The pain points", C.red);
      TX(g2, 670, 172, "1. threshold θ:", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 194, "sensitive, per-domain tuning", { "font-size": 13.5, fill: C.sub });
      TX(g2, 670, 234, "2. overlap learned", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 256, "only by accident —", { "font-size": 13.5, fill: C.sub });
      TX(g2, 670, 278, "most errors live there", { "font-size": 13.5, fill: C.sub });
      TX(g2, 670, 318, "3. whole-conversation", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 340, "EEND: data hungry, poor", { "font-size": 13.5, fill: C.sub });
      TX(g2, 670, 362, "scaling, Kmax ≈ 20", { "font-size": 13.5, fill: C.sub });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        ov.setAttribute("opacity", ease((t - 0.4) / 0.3));
        g2.setAttribute("opacity", ease((t - 0.55) / 0.4));
      };
    });

  /* ---------- scene 3: powerset encoding ---------- */
  step("Powerset encoding gives every frame exactly one of 7 mutually exclusive classes: silence, each single speaker, and each overlap pair {s1,s2}, {s1,s3}, {s2,s3}. The classification layer grows from 3 to 7 outputs, sigmoid becomes softmax, and the loss becomes ordinary cross-entropy. Overlap now has its own training signal — and the test-time threshold disappears into a plain argmax.",
    "The encoding change",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 560, 330, "Powerset encoding (Kpowerset = 7 classes)", C.teal);
      var x0 = 168, cw = 24, ch = 26, T = 15;
      var rows = [
        { n: "∅", c: C.dim, cls: function (i) { return !(i <= 10 && i >= 5 || i >= 11); } ? false : false, act: function (i) { return i > 4 && i < 15 && !(i >= 5 && i <= 8) && !(i >= 5 && i <= 10) && !(i >= 11 && i <= 14) && i > 10; } },
        { n: "{s1}", c: C.orange, act: function (i) { return i <= 4 || (i >= 5 && i <= 8); } },
        { n: "{s2}", c: C.blue, act: function (i) { return i >= 5 && i <= 10; } },
        { n: "{s3}", c: C.red, act: function (i) { return i >= 11 && i <= 14; } },
        { n: "{s1,s2}", c: C.teal, act: function (i) { return i >= 5 && i <= 8; } },
        { n: "{s1,s3}", c: C.purple, act: function () { return false; } },
        { n: "{s2,s3}", c: C.orange, act: function () { return false; } }
      ];
      var clsOf = function (i) {
        if (i <= 4) return 1;
        if (i <= 8) return 4;
        if (i <= 10) return 2;
        if (i <= 14) return 3;
        return 0;
      };
      var rowCols = [C.dim, C.orange, C.blue, C.red, C.teal, C.purple, C.dim];
      rows.forEach(function (r, ri) {
        var y = 152 + ri * (ch + 6);
        TX(g1, 80, y + 17, r.n, { "font-size": 12.5, fill: ri === 4 ? C.teal : C.sub, "font-weight": ri === 4 ? 700 : 400 });
        for (var i = 0; i < T; i++) {
          var on = clsOf(i) === ri;
          S("rect", { x: x0 + i * cw, y: y, width: cw - 2, height: ch, rx: 3, fill: on ? rowCols[ri] : C.panel, stroke: C.line, opacity: on ? 0.85 : 1 }, g1);
        }
      });
      TX(g1, 80, 396, "one exclusive class per frame — pairs get their own rows", { "font-size": 13.5, fill: C.sub });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 650, 110, 250, 330, "Three tiny changes", C.teal);
      TX(g2, 670, 172, "outputs 3 → 7", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 194, "sigmoid → softmax", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 216, "BCE → cross-entropy", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 262, "test time:", { "font-size": 14.5, fill: C.ink });
      TX(g2, 670, 286, "argmax — no θ,", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 670, 308, "no tuning", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 670, 352, "3+ overlaps ignored:", { "font-size": 13.5, fill: C.dim });
      TX(g2, 670, 374, "1.6% of compound frames", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.45) / 0.4));
      };
    });

  /* ---------- scene 4: why now — 5s chunks keep powerset tiny ---------- */
  step("Powerset was tried before (Du et al., EMNLP 2022) and failed to scale: whole conversations need Kmax = 16 speakers, which means 1 + 16 + 120 = 137 classes, most never seen in training. The best-of-both-worlds pipeline fixes this — diarize 5s chunks locally with Kmax = 3 (7 classes, all seen constantly) and let embeddings + clustering count the speakers globally.",
    "Class counts",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 560, 300, "Powerset classes vs speaker bound", C.orange);
      var x0 = 80, sc = 3.2, bars = [], labs = [];
      var rows = [
        { n: "Kmax = 16 (whole conversations)", v: 137, c: C.red, note: "most classes never seen" },
        { n: "Kmax = 3 (5s chunks — this paper)", v: 7, c: C.teal, note: "every class trained constantly" }
      ];
      rows.forEach(function (r, i) {
        var y = 168 + i * 80;
        TX(g1, 80, y + 12, r.n, { "font-size": 13.5, fill: C.sub });
        TX(g1, 80, y + 30, r.note, { "font-size": 12, fill: C.dim });
        bars.push({ el: S("rect", { x: x0, y: y + 40, width: 0, height: 22, rx: 5, fill: r.c }, g1), w: r.v * sc });
        labs.push({ el: TX(g1, x0 + 8, y + 56, "", { "font-size": 15, "font-weight": 800, fill: r.c }), v: String(r.v) });
      });
      TX(g1, 80, 340, "Kpowerset = C(K,0) + C(K,1) + C(K,2)  —  quadratic in K", { "font-size": 15, fill: C.ink });
      TX(g1, 80, 368, "3 → 7 classes: powerset is cheap.  16 → 137: hopeless.", { "font-size": 14, fill: C.sub });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 650, 110, 250, 300, "Why chunks are safe", C.teal);
      TX(g2, 670, 172, "99% of 5s chunks hold", { "font-size": 14, fill: C.ink });
      TX(g2, 670, 194, "< 3 speakers (9 datasets)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g2, 670, 234, "global speaker count is", { "font-size": 14, fill: C.ink });
      TX(g2, 670, 256, "estimated later by", { "font-size": 14, fill: C.ink });
      TX(g2, 670, 278, "clustering — not by", { "font-size": 14, fill: C.ink });
      TX(g2, 670, 300, "the network", { "font-size": 14, fill: C.ink });
      TX(g2, 670, 344, "Each conversation now", { "font-size": 13.5, fill: C.dim });
      TX(g2, 670, 366, "gives many training samples", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        var w = ease((t - 0.25) / 0.5);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          labs[i].el.setAttribute("x", (x0 + full + 8).toFixed(1));
          labs[i].el.textContent = w > 0.85 ? labs[i].v : "";
        }
        g2.setAttribute("opacity", ease((t - 0.55) / 0.4));
      };
    });

  /* ---------- scene 5: slots into the BoBW pipeline ---------- */
  step("Nothing else in the pipeline changes. Audio is sliced into 5s windows (500ms step); the segmentation model — SincNet + 4 bi-LSTMs, now with a 7-way softmax — marks local activity; ECAPA-TDNN embeddings are extracted only from single-speaker frames; agglomerative clustering with threshold δ stitches local speakers into global ones. Multi-label pipelines must tune θ and δ; powerset pipelines tune only δ.",
    "The pipeline",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      var steps = [
        { x: 50, w: 178, s: "5s chunk (500ms step)", c: C.sub },
        { x: 250, w: 190, s: "segmentation (7-way)", c: C.teal },
        { x: 480, w: 200, s: "ECAPA-TDNN embeddings", c: C.blue },
        { x: 720, w: 180, s: "clustering (δ)", c: C.purple }
      ];
      steps.forEach(function (st, i) {
        box(g1, st.x, 150, st.w, 64, st.s, st.c, 13.5);
        if (i < 3) arrow(g1, st.x + st.w + 6, 182, steps[i + 1].x - 8, 182, C.dim);
      });
      TX(g1, 250, 240, "← this paper: only the output layer + loss change", { "font-size": 13.5, fill: C.teal });
      TX(g1, 480, 264, "single-speaker frames only", { "font-size": 12.5, fill: C.dim });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 60, 280, 840, 160, "Hyperparameters to tune", C.orange);
      TX(g2, 90, 340, "Multi-label:", { "font-size": 15.5, fill: C.ink, "font-weight": 700 });
      TX(g2, 220, 340, "detection threshold θ  +  clustering threshold δ", { "font-size": 15.5, fill: C.sub });
      TX(g2, 90, 374, "Powerset:", { "font-size": 15.5, fill: C.ink, "font-weight": 700 });
      TX(g2, 220, 374, "clustering threshold δ only  —  argmax replaces θ", { "font-size": 15.5, fill: C.teal });
      TX(g2, 90, 412, "θ is the sensitive one; removing it buys most of the domain-mismatch robustness.", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.45) / 0.4));
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Across 9 benchmarks, powerset compound training beats multi-label everywhere on average: 23.5% vs 25.6% in-domain DER (8% relative), and 29.9% vs 33.8% on DIHARD III, which was never seen in training (11% relative). Error decomposition shows why: missed detection drops from 13.1% to 9.9% — the explicit overlap classes fix exactly the errors multi-label makes. State of the art on 6 of the 8 datasets as of Feb 2023.",
    "Headline result",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 840, 220, "Why it matters", C.teal);
      TX(g1, 80, 172, "Overlap becomes a class the model must learn, not an accident", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 202, "Argmax removes the detection threshold — one less tuning knob", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 232, "Same network: only the output layer (3→7) and the loss change", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 272, "Code: github.com/FrenchKrab/IS2023-powerset-diarization", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "in-domain avg DER % (vs 25.6)" },
        { x: 480, c: C.teal, label: "DIHARD III DER % (vs 33.8)" },
        { x: 760, c: C.teal, label: "missed detection % (vs 13.1)" }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        var w = ease((t - 0.3) / 0.55);
        cnt.hide(t > 0.12 ? 1 : 0);
        cnt.set([
          (23.5 * w).toFixed(1),
          (29.9 * w).toFixed(1),
          (9.9 * w).toFixed(1)
        ]);
      };
    });

  /* ---------- mount ---------- */
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i;
    for (i = 0; i <= 90; i++) {
      var u = i / 90;
      var v = Math.sin(u * 22 + seed) * Math.sin(u * 7.3 + seed * 2) * 0.8 + Math.sin(u * 51 + seed * 3) * 0.2;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 + v * h / 2).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 2, opacity: 0.9 }, g);
  }

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Overlap is the hard part", "Multi-label + PIT", "Powerset: one class per frame", "Why now: 5s chunks", "Slots into the pipeline", "Headline result"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Powerset multi-class cross entropy loss for neural speaker diarization (Plaquet & Bredin, Interspeech 2023)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();