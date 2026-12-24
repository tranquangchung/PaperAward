/* Bahdanau 2015: the birth of attention — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/bahdanau-iclr2015.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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

  step("The bottleneck: one fixed vector must carry the entire source sentence.",
    "encoder-decoder of the time: every word of the source is squeezed into a single context vector c",
    function (g) {
      var words = ["The", "cat", "sat", "on", "mat."];
      var i;
      for (i = 0; i < 5; i++) {
        var x = 100 + i * 120;
        S("rect", { x: x, y: 150, width: 96, height: 44, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 48, 178, words[i], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      }
      var ar = [];
      for (i = 0; i < 5; i++) {
        ar.push(arrow(g, 148 + i * 120, 214, 62, C.dim, 2));
        ar[i].g.setAttribute("transform", "rotate(90 " + (148 + i * 120) + " 214)");
      }
      var cc = S("circle", { cx: 480, cy: 300, r: 34, fill: "rgba(244,88,122,0.25)", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 480, 307, "c", { "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: C.red });
      var ar2 = arrow(g, 530, 300, 90, C.red, 2.5);
      var dec = S("rect", { x: 650, y: 272, width: 190, height: 56, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 745, 306, "decoder emits words", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var note = TX(g, 480, 372, "one 2000-d vector for the WHOLE sentence — quality collapses on long inputs (Figure 2)", { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "source words" },
        { x: 480, c: C.red, label: "vectors to carry them all" },
        { x: 780, c: C.dim, label: "per-word lookups" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 5; i2++) {
            ar[i2].grow(ease(clamp((t - 0.15 - i2 * 0.06) / 0.2, 0, 1)));
          }
          ar2.grow(ease(clamp((t - 0.55) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set(["5", "1", "0"]);
        }
      };
    });

  step("Fix part 1: keep every source word — a bidirectional RNN annotates each one.",
    "forward RNN reads left→right, backward reads right→left — each annotation h_j sees the whole sentence",
    function (g) {
      var words = ["The", "cat", "sat", "on", "mat."];
      var i;
      for (i = 0; i < 5; i++) {
        var x = 100 + i * 150;
        S("rect", { x: x, y: 190, width: 110, height: 44, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 55, 218, words[i], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      }
      var af = arrow(g, 120, 160, 660, C.teal, 2.5);
      var ab = arrow(g, 760, 260, 640, C.blue, 2.5);
      ab.g.setAttribute("transform", "rotate(180 760 260)");
      TX(g, 450, 148, "forward RNN →", { "font-size": 14, fill: C.teal });
      TX(g, 450, 282, "← backward RNN", { "font-size": 14, fill: C.blue });
      var dots = [];
      for (i = 0; i < 5; i++) {
        var cx = 155 + i * 150;
        dots.push(S("circle", { cx: cx, cy: 330, r: 12, fill: "rgba(90,167,240,0.3)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        TX(g, cx, 366, "h" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 });
      }
      var note = TX(g, 480, 398, "each h_j = concat(fwd 1000 units, bwd 1000 units) — context-disambiguated word meanings", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "reading directions" },
        { x: 480, c: C.blue, label: "units per direction" },
        { x: 780, c: C.ink, label: "annotations kept" }
      ]);
      return {
        update: function (t) {
          af.grow(ease(clamp(t / 0.3, 0, 1)));
          ab.grow(ease(clamp((t - 0.1) / 0.3, 0, 1)));
          var i2;
          for (i2 = 0; i2 < 5; i2++) {
            var e = ease(clamp((t - 0.45 - i2 * 0.08) / 0.15, 0, 1));
            dots[i2].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctr.set(["2", "1000", "5"]);
        }
      };
    });

  step("Fix part 2: for each new target word, score every annotation against the decoder state.",
    "toy round: generating the French word \"chat\" — scores become weights (toy numbers)",
    function (g) {
      var words = ["The", "cat", "sat", "on", "mat."];
      var wts = [0.05, 0.70, 0.05, 0.05, 0.15];
      var i;
      var base = 350;
      var barsArr = [];
      for (i = 0; i < 5; i++) {
        var x = 100 + i * 150;
        S("rect", { x: x, y: 352, width: 110, height: 40, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 55, 378, words[i], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
        var h = wts[i] * 150;
        var bar = S("rect", { x: x + 27, y: base - h, width: 56, height: 0, rx: 4, fill: wts[i] > 0.5 ? C.teal : C.blue, opacity: 0.85 }, g);
        var lab = TX(g, x + 55, base - h - 10, wts[i].toFixed(2), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: wts[i] > 0.5 ? C.teal : C.sub, opacity: 0 });
        S("line", { x1: x, y1: base, x2: x + 110, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        barsArr.push({ b: bar, h: h, lab: lab });
      }
      TX(g, 480, 150, "e_ij = a(s, h_j): a small network scores every source word for the word being written", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var out = TX(g, 480, 186, "→ softmax → weights α: \"cat\" gets 0.70 — the model is looking at \"cat\" to say \"chat\"", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "weight on \"cat\" (toy)" },
        { x: 480, c: C.ink, label: "weights sum to…" },
        { x: 780, c: C.dim, label: "scores softmaxed" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 5; i2++) {
            var e = ease(clamp((t * 1.4 - i2 * 0.12) / 0.3, 0, 1));
            barsArr[i2].b.setAttribute("height", barsArr[i2].h * e);
            barsArr[i2].b.setAttribute("y", base - barsArr[i2].h * e);
            barsArr[i2].lab.setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          out.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set([
            (0.7 * ease(clamp(t / 0.7, 0, 1))).toFixed(2),
            "1.00",
            "5"
          ]);
        }
      };
    });
  step("Mix: the context is the weighted sum — and it is dominated by the word that matters.",
    "toy arithmetic: c = 0.05·(0.1,0.2) + 0.70·(0.8,0.6) + 0.05·(0.3,0.1) + 0.05·(0.0,0.4) + 0.15·(0.2,0.9)",
    function (g) {
      var rows = [
        { w: "The", v: "(0.1, 0.2)", wt: "0.05" },
        { w: "cat", v: "(0.8, 0.6)", wt: "0.70", hot: true },
        { w: "sat", v: "(0.3, 0.1)", wt: "0.05" },
        { w: "on", v: "(0.0, 0.4)", wt: "0.05" },
        { w: "mat", v: "(0.2, 0.9)", wt: "0.15" }
      ];
      var i;
      for (i = 0; i < 5; i++) {
        var y = 148 + i * 42;
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: 90, y: y, width: 520, height: 34, rx: 6, fill: rows[i].hot ? "rgba(45,212,167,0.14)" : "#131a22", stroke: rows[i].hot ? C.teal : C.line, "stroke-width": 1 }, r);
        TX(r, 110, y + 23, rows[i].w, { "font-size": 15, "font-weight": rows[i].hot ? 800 : 400, fill: rows[i].hot ? C.teal : C.ink });
        TX(r, 210, y + 23, "h = " + rows[i].v, { "font-size": 14, fill: C.sub });
        TX(r, 420, y + 23, "× weight " + rows[i].wt, { "font-size": 14, fill: rows[i].hot ? C.teal : C.dim });
        TX(r, 590, y + 23, rows[i].hot ? "← dominates" : "", { "font-size": 14, fill: C.teal });
        rows[i].r = r;
      }
      var cb = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 190, width: 200, height: 80, rx: 10, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 1.5 }, cb);
      TX(cb, 780, 222, "c = (0.61, 0.59)", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(cb, 780, 248, "weighted sum of all h", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var em = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 300, width: 160, height: 44, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, em);
      TX(em, 780, 328, "emit \"chat\"", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 350, 398, "check: 0.05·0.1 + 0.70·0.8 + 0.05·0.3 + 0.05·0.0 + 0.15·0.2 = 0.61  ✓ (toy numbers)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "weight pulled from \"cat\"" },
        { x: 480, c: C.orange, label: "context c_x (c_y = 0.59)" },
        { x: 780, c: C.teal, label: "word emitted next" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 5; i2++) {
            rows[i2].r.setAttribute("opacity", ease(clamp((t * 1.5 - i2 * 0.12) / 0.2, 0, 1)));
          }
          cb.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          em.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([
            "0.70",
            (0.61 * ease(clamp((t - 0.6) / 0.25, 0, 1))).toFixed(2),
            t > 0.8 ? "chat" : "…"
          ]);
        }
      };
    });

  step("Train everything jointly: translation error flows back through scores, weights, and both RNNs.",
    "no IBM-model EM, no NULL tokens, no monotonicity rule — alignment emerges as a byproduct",
    function (g) {
      TX(g, 480, 140, "one loss: did the decoder write the right French sentence?", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var boxes = [
        { x: 90, lab: "both RNNs", sub: "encoder + decoder" },
        { x: 340, lab: "weights α", sub: "softmax" },
        { x: 590, lab: "scores e", sub: "alignment MLP" },
        { x: 840, lab: "loss", sub: "translation error" }
      ];
      var i;
      for (i = 0; i < 4; i++) {
        S("rect", { x: boxes[i].x - 85, y: 180, width: 170, height: 64, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, boxes[i].x, 208, boxes[i].lab, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(g, boxes[i].x, 230, boxes[i].sub, { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      }
      var ars = [];
      for (i = 0; i < 3; i++) {
        var a = arrow(g, boxes[i + 1].x - 95, 212, 26, C.dim, 2);
        ars.push(a);
      }
      var back = arrow(g, 840, 280, 660, C.orange, 2.5);
      back.g.setAttribute("transform", "rotate(180 840 280)");
      var flow = TX(g, 480, 306, "gradients flow BACKWARD through everything", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var note = TX(g, 480, 356, "SGD + Adadelta · minibatch 80 · 348M words · ~5 days — the alignment matrix lights up on its own", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "minibatch size" },
        { x: 480, c: C.blue, label: "source words trained on" },
        { x: 780, c: C.orange, label: "training time" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) {
            ars[i2].grow(ease(clamp((t - 0.05 - i2 * 0.08) / 0.15, 0, 1)));
          }
          back.grow(ease(clamp((t - 0.4) / 0.3, 0, 1)));
          flow.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set(["80", "348M", "~5 days"]);
        }
      };
    });

  step("Result: WMT'14 En→Fr BLEU jumps 17.82 → 26.75 with no other change.",
    "real numbers (Table 1): attention alone adds +8.93 BLEU over the plain encoder-decoder",
    function (g) {
      var rows = [
        { lab: "RNNencdec-50", v: 17.82, c: C.dim },
        { lab: "RNNsearch-50", v: 26.75, c: C.teal },
        { lab: "RNNsearch-50*", v: 28.45, c: C.blue }
      ];
      var i;
      for (i = 0; i < 3; i++) {
        var y = 160 + i * 62;
        TX(g, 250, y + 22, rows[i].lab, { "text-anchor": "end", "font-size": 15, "font-weight": i === 1 ? 800 : 400, fill: i === 1 ? C.ink : C.sub });
        var w = (rows[i].v - 10) / 25 * 400;
        var bar = S("rect", { x: 268, y: y, width: 0, height: i === 1 ? 30 : 24, rx: 4, fill: rows[i].c, opacity: 0.85 }, g);
        var vl = TX(g, 268 + w + 10, y + 22, rows[i].v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: i === 1 ? C.teal : C.ink, opacity: 0 });
        rows[i].bar = bar; rows[i].w = w; rows[i].vl = vl;
      }
      var bd = S("g", { opacity: 0 }, g);
      S("rect", { x: 740, y: 160, width: 170, height: 92, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, bd);
      TX(bd, 825, 198, "+8.93", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(bd, 825, 224, "BLEU from attention", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(bd, 825, 244, "26.75 vs 17.82", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var note = TX(g, 480, 372, "* = trained longer; Moses phrase-based gets 33.30 — neural MT was catching up fast", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RNNsearch BLEU (all)" },
        { x: 480, c: C.teal, label: "gain over RNNencdec" },
        { x: 780, c: C.blue, label: "no-UNK BLEU (was 26.71)" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) {
            var e = ease(clamp((t * 1.4 - i2 * 0.15) / 0.3, 0, 1));
            rows[i2].bar.setAttribute("width", rows[i2].w * e);
            rows[i2].vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          bd.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctr.set([
            (26.75 * ease(clamp(t / 0.6, 0, 1))).toFixed(2),
            (8.93 * ease(clamp((t - 0.4) / 0.4, 0, 1))).toFixed(2),
            (34.16 * ease(clamp((t - 0.6) / 0.3, 0, 1))).toFixed(2)
          ]);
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
    TX(svg, 40, 54, "Bahdanau 2015: the birth of attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Stop squeezing a sentence into one vector — let every output word soft-search the source instead.", { "font-size": 17, fill: C.sub });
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