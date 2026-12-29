/* One Billion Word Benchmark for Measuring Progress in Statistical Language Modeling (Interspeech 2014)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/onebillion-interspeech2014.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the benchmark pipeline ============ */
  step("The benchmark: a 2.9-billion-word WMT11 English crawl, normalized and de-duplicated down to 829M words, split into 100 shuffled partitions with a fixed 159,658-word test set.",
    "2.9B raw words → dedup → 829,250,940; vocabulary 793,471; test set = 159,658 words, 0.28% OOV",
    function (g) {
      var boxes = [
        ["WMT11 EN news crawl", "2.9B words", C.dim],
        ["normalize + de-duplicate", "829M words", C.blue],
        ["vocabulary, count ≥ 3", "793,471 types", C.violet],
        ["test set (2% of holdout)", "159,658 words", C.teal]
      ];
      var rects = [], vals = [], heads = [], arrows = [], i;
      for (i = 0; i < 4; i++) {
        var x = 45 + i * 225;
        rects.push(S("rect", {
          x: x, y: 165, width: 200, height: 118, rx: 10,
          fill: "#131a22", stroke: boxes[i][2], "stroke-width": 1.6, opacity: 0
        }, g));
        heads.push(TX(g, x + 100, 208, boxes[i][0], {
          "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0
        }));
        vals.push(TX(g, x + 100, 250, boxes[i][1], {
          "font-size": 22, "font-weight": 800, fill: boxes[i][2], "text-anchor": "middle", opacity: 0
        }));
        if (i < 3) {
          arrows.push(S("path", {
            d: "M" + (x + 206) + ",224 h30 m-8,-6 l8,6 l-8,6",
            stroke: C.dim, "stroke-width": 2, fill: "none", opacity: 0
          }, g));
        }
      }
      var n1 = TX(g, 45, 350, "Sentences are shuffled independently — document order is destroyed,", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 45, 374, "so the benchmark measures word prediction, not long-range discourse.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 45, 398, "100 partitions of ~8.3M words: models differ only in how they split the data.", { "font-size": 14, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "words after de-duplication" },
        { x: 480, c: C.violet, label: "vocabulary types" },
        { x: 790, c: C.teal, label: "test-set words" }
      ]);
      return {
        update: function (t) {
          var i, e;
          for (i = 0; i < 4; i++) {
            e = ease(clamp(t * 3.2 - i * 0.55, 0, 1));
            rects[i].setAttribute("opacity", e);
            heads[i].setAttribute("opacity", e);
            vals[i].setAttribute("opacity", e);
            if (arrows[i]) arrows[i].setAttribute("opacity", ease(clamp(t * 3.2 - i * 0.55 - 0.3, 0, 1)));
          }
          var en = ease(clamp((t - 0.62) * 3.4, 0, 1));
          n1.setAttribute("opacity", en);
          n2.setAttribute("opacity", en);
          n3.setAttribute("opacity", ease(clamp((t - 0.75) * 3.4, 0, 1)));
          ctr.set([
            t > 0.3 ? "829M" : "",
            t > 0.55 ? "793,471" : "",
            t > 0.8 ? "159,658" : ""
          ]);
        }
      };
    });

  /* ============ scene 2 — the model zoo, perplexity bars ============ */
  step("Eleven systems compete on the same test set (Table 1). N-gram models interpolate down to 67.6; the 1024-unit RNNLM reaches 51.3 — neural models win, but data scale drives it.",
    "Table 1: test-set perplexity, lower is better — RNNLM-1024 51.3, KN 67.6, Stupid Backoff 87.9, MaxEnt 107.1",
    function (g) {
      var rows = [
        ["RNNLM, 1024 hidden units", 51.3, C.teal],
        ["Interpolated KN 5-gram", 67.6, C.blue],
        ["Stupid Backoff 5-gram", 87.9, C.orange],
        ["HME 4-gram", 101.3, C.violet],
        ["Binary MaxEnt 5-gram", 107.1, C.red]
      ];
      var bars = [], valTx = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 128 + i * 46;
        TX(g, 255, y + 19, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 270, y: y, width: 0, height: 28, rx: 4, fill: rows[i][2], opacity: 0.9 }, g));
        valTx.push(TX(g, 280, y + 19, String(rows[i][1]), { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 388, "Table 1 — perplexity on the 159,658-word test set. Neural nets used 24 CPUs and up to 240 h of training;", { "font-size": 15, fill: C.dim });
      TX(g, 40, 410, "the 5-gram MaxEnt model was tuned on 5000 machines. Lower perplexity = better word prediction.", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best single model (RNNLM-1024)" },
        { x: 480, c: C.blue, label: "interpolated KN 5-gram" },
        { x: 780, c: C.red, label: "binary MaxEnt 5-gram" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - i * 0.1) * 2.4, 0, 1));
            var w = rows[i][1] * 4.4 * e;
            bars[i].setAttribute("width", w);
            valTx[i].setAttribute("x", 280 + w);
            valTx[i].setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          }
          ctr.set([
            t > 0.3 ? "51.3" : "",
            t > 0.55 ? "67.6" : "",
            t > 0.8 ? "107.1" : ""
          ]);
        }
      };
    });

  /* ============ scene 3 — data scale beats model tweaks ============ */
  step("The same interpolated KN 5-gram model, trained on 15M n-grams, scores 243.2. Trained on the full 1.1B n-grams of the benchmark, it drops to 67.6 — data scale is the story.",
    "Same KN 5-gram model: 15M n-grams → ppl 243.2, 1.1B n-grams → ppl 67.6 (Table 1)",
    function (g) {
      TX(g, 40, 128, "One model, two training sets — interpolated Kneser-Ney 5-gram (Table 1)", { "font-size": 16, fill: C.sub });

      var base = 340, maxH = 170, scale = maxH / 243.2;
      var bars = [
        { x: 220, v: 243.2, c: C.red, lab1: "trained on 15M n-grams", lab2: "0.03 B params, 3 h, 100 CPUs" },
        { x: 580, v: 67.6, c: C.teal, lab1: "trained on 1.1B n-grams", lab2: "1.76 B params, 3 h, 100 CPUs" }
      ];
      var rects = [], vTx = [], i;
      for (i = 0; i < 2; i++) {
        rects.push(S("rect", {
          x: bars[i].x, y: base, width: 120, height: 0, rx: 4,
          fill: bars[i].c, opacity: 0.9
        }, g));
        vTx.push(TX(g, bars[i].x + 60, base - 10, String(bars[i].v), {
          "font-size": 30, "font-weight": 800, fill: bars[i].c, "text-anchor": "middle", opacity: 0
        }));
        TX(g, bars[i].x + 60, base + 22, bars[i].lab1, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, bars[i].x + 60, base + 40, bars[i].lab2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 150, y1: base, x2: 810, y2: base, stroke: C.line, "stroke-width": 1 }, g);

      var note = TX(g, 40, 400, "RNNLM-1024 goes further: 20B params, 240 h, 24 CPUs → ppl 51.3 (Table 1)",
        { "font-size": 15, fill: C.orange, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "ppl, 15M n-grams" },
        { x: 480, c: C.teal, label: "ppl, 1.1B n-grams" },
        { x: 780, c: C.blue, label: "RNNLM-1024 parameters (billions)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp((t - i * 0.18) * 2.2, 0, 1));
            rects[i].setAttribute("height", bars[i].v * scale * e);
            rects[i].setAttribute("y", base - bars[i].v * scale * e);
            vTx[i].setAttribute("y", base - bars[i].v * scale * e - 10);
            vTx[i].setAttribute("opacity", clamp((e - 0.6) * 3, 0, 1));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          ctr.set([
            t > 0.3 ? "243.2" : "",
            t > 0.55 ? "67.6" : "",
            t > 0.8 ? "20" : ""
          ]);
        }
      };
    });

  /* ============ scene 4 — RNNLM + MaxEnt hybrid ============ */
  step("The best systems pair an RNNLM (recent-word history) with a MaxEnt model over a 9-word history plus a 15-word order-free bag. SGD anneals lr 0.05 → 0.001 in 10 iterations.",
    "Hybrid: RNNLM + MaxEnt (9-word history + 15-word bag); SGD lr 0.05→0.001, 10 iterations; 20–50× cost cut",
    function (g) {
      var ga = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 130, width: 390, height: 185, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.6 }, ga);
      TX(ga, 70, 168, "RNN language model", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(ga, 70, 204, "hidden state over the previous words", { "font-size": 15, fill: C.sub });
      TX(ga, 70, 230, "up to 1024 hidden units · 20B parameters", { "font-size": 15, fill: C.sub });
      TX(ga, 70, 256, "SGD on a single machine, 24 CPUs", { "font-size": 15, fill: C.sub });
      TX(ga, 70, 292, "512-unit version: 120 h · 1024-unit: 240 h", { "font-size": 14, fill: C.dim });

      var plus = TX(g, 480, 232, "+", { "font-size": 40, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var gb = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 130, width: 390, height: 185, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 1.6 }, gb);
      TX(gb, 540, 168, "MaxEnt model", { "font-size": 19, "font-weight": 800, fill: C.orange });
      TX(gb, 540, 204, "9-word history + previous 15 words", { "font-size": 15, fill: C.sub });
      TX(gb, 540, 230, "order-independent (bag-of-words) features", { "font-size": 15, fill: C.sub });
      TX(gb, 540, 256, "negative sampling rate 0.001", { "font-size": 15, fill: C.sub });
      TX(gb, 540, 292, "generation: 7.25 h on 500 machines", { "font-size": 14, fill: C.dim });

      var chips = ["CPU threads", "SIMD vectorization", "90% fewer output params", "MaxEnt runs ∥ to RNN"];
      var chipEls = [], i;
      for (i = 0; i < 4; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 40 + i * 225, y: 342, width: 205, height: 40, rx: 20, fill: "#131a22", stroke: C.line }, cg);
        TX(cg, 142 + i * 225, 367, chips[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        chipEls.push(cg);
      }
      var note = TX(g, 40, 408, "Speedups together cut training cost 20–50× — neural LMs become affordable at billion-word scale.",
        { "font-size": 14, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best RNN hidden units" },
        { x: 480, c: C.orange, label: "final SGD learning rate" },
        { x: 780, c: C.blue, label: "SGD iterations" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2.6, 0, 1));
          ga.setAttribute("opacity", e1);
          ga.setAttribute("transform", "translate(0," + (1 - e1) * 14 + ")");
          plus.setAttribute("opacity", ease(clamp((t - 0.15) * 3, 0, 1)));
          var e2 = ease(clamp((t - 0.25) * 2.6, 0, 1));
          gb.setAttribute("opacity", e2);
          gb.setAttribute("transform", "translate(0," + (1 - e2) * 14 + ")");
          for (var i = 0; i < 4; i++)
            chipEls[i].setAttribute("opacity", ease(clamp((t - 0.45 - i * 0.07) * 4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.72) * 3.4, 0, 1)));
          ctr.set([
            t > 0.35 ? "1024" : "",
            t > 0.6 ? "0.001" : "",
            t > 0.8 ? "10" : ""
          ]);
        }
      };
    });

  /* ============ scene 5 — interpolating the whole zoo ============ */
  step("Why stop at one model? Table 2 interpolates six systems with held-out-tuned weights. The RNN-1024 dominates at 0.61; Stupid Backoff still earns 0.20; the result: perplexity 43.8.",
    "Table 2 weights: RNN-1024 0.61, SBO 0.20, RNN-512 0.13, KN 0.06 (RNN-256, HME get 0) → ppl 43.8",
    function (g) {
      TX(g, 40, 128, "One interpolated model = weighted mixture of the whole zoo (weights tuned on held-out data)", { "font-size": 16, fill: C.sub });

      var segs = [
        { w: 0.06, c: C.blue, lab: "KN 0.06" },
        { w: 0.61, c: C.teal, lab: "RNN-1024 0.61" },
        { w: 0.13, c: C.violet, lab: "RNN-512 0.13" },
        { w: 0.20, c: C.orange, lab: "SBO 0.20" }
      ];
      var x = 50, total = 860, rects = [], labs = [], i;
      for (i = 0; i < segs.length; i++) {
        var w = segs[i].w * total;
        rects.push(S("rect", { x: x, y: 170, width: 0, height: 56, fill: segs[i].c, opacity: 0.9 }, g));
        labs.push(w > 90 ? TX(g, x + w / 2, 204, segs[i].lab, { "font-size": 15, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 }) : null);
        x += w;
      }

      var note1 = TX(g, 40, 280, "RNN-256 and HME receive weight 0 — the mixture prunes what the big RNN already covers.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 40, 306, "Each component contributes where it is still informative: cheap n-grams patch rare-word gaps.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note3 = TX(g, 40, 360, "Table 2: the interpolated model beats every single system on the same test set.", { "font-size": 15, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "interpolated perplexity" },
        { x: 480, c: C.teal, label: "weight on RNN-1024" },
        { x: 780, c: C.blue, label: "weight on KN 5-gram" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rects.length; i++) {
            var e = ease(clamp((t - i * 0.12) * 2.6, 0, 1));
            rects[i].setAttribute("width", segs[i].w * total * e);
            if (labs[i] && labs[i].tagName === "text") labs[i].setAttribute("opacity", clamp((e - 0.8) * 5, 0, 1));
          }
          note1.setAttribute("opacity", ease(clamp((t - 0.5) * 3.2, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.6) * 3.2, 0, 1)));
          note3.setAttribute("opacity", ease(clamp((t - 0.72) * 3.2, 0, 1)));
          ctr.set([
            t > 0.45 ? "43.8" : "",
            t > 0.7 ? "0.61" : "",
            t > 0.85 ? "0.06" : ""
          ]);
        }
      };
    });

  /* ============ scene 6 — headline: the benchmark's verdict ============ */
  step("The verdict of 2013: interpolating the zoo reaches 43.8 perplexity — a 35% drop below the strongest single n-gram system, worth about 10% fewer coding bits per word.",
    "Best combination 43.8 vs KN 67.6: ≈35% lower perplexity ≈ 10% fewer coding bits per word (Table 2)",
    function (g) {
      TX(g, 40, 128, "From the best single model to the benchmark record (Table 1 + Table 2)", { "font-size": 16, fill: C.sub });

      var oldV = TX(g, 240, 268, "67.6", { "font-size": 64, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      TX(g, 240, 300, "interpolated KN 5-gram", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var arrow = S("path", {
        d: "M360,248 h200 m-14,-10 l14,10 l-14,10",
        stroke: C.dim, "stroke-width": 3, fill: "none", opacity: 0
      }, g);
      var newV = TX(g, 700, 268, "43.8", { "font-size": 64, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 700, 300, "interpolated mixture (Table 2)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });

      var chips = ["best single model: RNNLM-1024 · 51.3", "≈ −35% perplexity vs KN 67.6", "≈ −10% coding bits per word"];
      var chipEls = [], i;
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60 + i * 300, y: 330, width: 280, height: 42, rx: 21, fill: "#131a22", stroke: C.line }, cg);
        TX(cg, 200 + i * 300, 356, chips[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        chipEls.push(cg);
      }
      var note = TX(g, 40, 405, "In bits: −log₂(perplexity) falls from 6.08 to 5.45 — the practical meaning of a 35% perplexity drop.",
        { "font-size": 14, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "record perplexity (combined)" },
        { x: 480, c: C.blue, label: "best single model (RNNLM-1024)" },
        { x: 780, c: C.orange, label: "perplexity drop vs KN 67.6" }
      ]);
      return {
        update: function (t) {
          oldV.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          arrow.setAttribute("opacity", ease(clamp((t - 0.2) * 3, 0, 1)));
          newV.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)));
          for (var i = 0; i < 3; i++)
            chipEls[i].setAttribute("opacity", ease(clamp((t - 0.5 - i * 0.08) * 4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 3.4, 0, 1)));
          ctr.set([
            t > 0.4 ? "43.8" : "",
            t > 0.65 ? "51.3" : "",
            t > 0.85 ? "−35%" : ""
          ]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "One Billion Word Benchmark",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "830M words, 11 models, one shared test set — the benchmark that standardized LM evaluation.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();