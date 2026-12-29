/* phi-1 "Textbooks Are All You Need" (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/phi1-arxiv2023.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
(function () {
  "use strict";

  /* ---- Scene 1: scale up, score stuck ---- */
  step("Code models kept getting bigger, yet 15.5B StarCoder reached only 33.6% on HumanEval.",
    "HumanEval pass@1, self-reported numbers (Table 1)",
    function (g) {
      var base = 380, sc = 6.4;
      var defs = [
        { x: 200, v: 14.0, lab: "SantaCoder 1.1B", c: C.blue },
        { x: 450, v: 30.5, lab: "Replit-Fin. 2.7B", c: C.blue },
        { x: 700, v: 33.6, lab: "StarCoder 15.5B", c: C.orange }
      ];
      TX(g, 40, 112, "HumanEval pass@1 (%)", { "font-size": 15, fill: C.dim });
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], labs = [], vals = [];
      defs.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 45, y: base, width: 90, height: 0, fill: d.c, rx: 4 }, g));
        vals.push(TX(g, d.x, base - 12, d.v.toFixed(1), { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var note = TX(g, 40, 140, "14x more parameters and 4x more tokens buy only +19.6 points.", { "font-size": 16, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 170, c: C.ink, label: "largest model (StarCoder)" },
        { x: 480, c: C.ink, label: "its training tokens" },
        { x: 790, c: C.orange, label: "its HumanEval pass@1" }
      ]);
      return {
        update: function (t) {
          defs.forEach(function (d, i) {
            var e = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
            bars[i].setAttribute("height", d.v * sc * e);
            bars[i].setAttribute("y", base - d.v * sc * e);
            vals[i].setAttribute("opacity", e); vals[i].setAttribute("y", base - d.v * sc * e - 10);
            labs[i].setAttribute("opacity", e);
          });
          note.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          cnt.set(["15.5B", "1T", "33.6%"]);
        }
      };
    });

  /* ---- Scene 2: GPT-4 filtered curriculum ---- */
  step("Step 1-4: rate 100k web files with GPT-4, train a quality classifier, keep only textbook-like code.",
    "Same 350M model, fewer steps - filtered data wins (Sec. 2)",
    function (g) {
      function box(x, y, w, h, l1, l2, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 5), l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(g, x + w / 2, y + h / 2 + 16, l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 2 }, g);
        S("polygon", { points: (x2 - 6) + "," + (y2 - 5) + " " + (x2 + 6) + "," + (y2 - 5) + " " + x2 + "," + (y2 + 2), fill: C.dim }, g);
      }
      var b1 = S("g", { opacity: 0 }, g), b2 = S("g", { opacity: 0 }, g), b3 = S("g", { opacity: 0 }, g);
      box(40, 120, 250, 62, "The Stack + StackOverflow", "Python, 35B+ tokens", C.line);
      box(350, 120, 250, 62, "GPT-4 educational-value", "labels on ~100k files", C.orange);
      box(660, 120, 260, 62, "quality classifier", "keeps ~6B instructive tokens", C.teal);
      arrow(290, 151, 348, 151); arrow(600, 151, 658, 151);
      var base = 372, sc = 9;
      var bars = [
        S("rect", { x: 150, y: base, width: 90, height: 0, fill: C.blue, rx: 4 }, g),
        S("rect", { x: 300, y: base, width: 90, height: 0, fill: C.teal, rx: 4 }, g)
      ];
      S("line", { x1: 100, y1: base, x2: 460, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var v1 = TX(g, 195, base - 12, "12.19", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var v2 = TX(g, 345, base - 12, "17.68", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 195, base + 24, "unfiltered", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 345, base + 24, "filtered", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 100, 205, "HumanEval pass@1 (%):", { "font-size": 15, fill: C.dim });
      var side = TX(g, 520, 250, "Filtering beats more training:", { "font-size": 15, fill: C.sub, opacity: 0 });
      var side2 = TX(g, 520, 274, "filtered 350M reaches 17.68% at 36k steps;", { "font-size": 15, fill: C.sub, opacity: 0 });
      var side3 = TX(g, 520, 298, "unfiltered saturates at 12.19% after 96k.", { "font-size": 15, fill: C.sub, opacity: 0 });
      arrow(790, 182, 790, 226);
      var cnt = makeCounters(g, [
        { x: 170, c: C.ink, label: "tokens kept from 35B+" },
        { x: 480, c: C.ink, label: "GPT-4 quality labels" },
        { x: 790, c: C.teal, label: "filtered 350M HumanEval" }
      ]);
      return {
        update: function (t) {
          b1.setAttribute("opacity", clamp(t * 4, 0, 1));
          b2.setAttribute("opacity", clamp(t * 4 - 0.5, 0, 1));
          b3.setAttribute("opacity", clamp(t * 4 - 1, 0, 1));
          var e = ease(clamp(t * 2 - 1.1, 0, 1));
          bars[0].setAttribute("height", 12.19 * sc * e); bars[0].setAttribute("y", base - 12.19 * sc * e);
          bars[1].setAttribute("height", 17.68 * sc * e); bars[1].setAttribute("y", base - 17.68 * sc * e);
          v1.setAttribute("opacity", e); v1.setAttribute("y", base - 12.19 * sc * e - 8);
          v2.setAttribute("opacity", e); v2.setAttribute("y", base - 17.68 * sc * e - 8);
          var o = clamp(t * 3 - 1.6, 0, 1);
          side.setAttribute("opacity", o); side2.setAttribute("opacity", o); side3.setAttribute("opacity", o);
          cnt.set(["6B", "100k", "17.7%"]);
        }
      };
    });

  /* ---- Scene 3: textbook then exercises ---- */
  step("Steps 5-8: GPT-3.5 writes textbooks and exercises; <7B tokens pretrain, 180M tokens finetune.",
    "The curriculum: explain first, then drill (Fig. 2.1)",
    function (g) {
      function box(x, y, w, h, l1, l2, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 5), l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(g, x + w / 2, y + h / 2 + 16, l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 2 }, g);
        S("polygon", { points: (x2 - 6) + "," + (y2 - 5) + " " + (x2 + 6) + "," + (y2 - 5) + " " + x2 + "," + (y2 + 2), fill: C.dim }, g);
      }
      var b1 = S("g", { opacity: 0 }, g), b2 = S("g", { opacity: 0 }, g), b3 = S("g", { opacity: 0 }, g);
      box(40, 108, 220, 56, "CodeTextbook", "filtered web + GPT-3.5", C.teal);
      arrow(260, 136, 318, 136);
      box(320, 108, 220, 56, "pretrain phi-1-base", "8x A100, under 4 days", C.blue);
      arrow(540, 136, 598, 136);
      box(600, 108, 220, 56, "CodeExercises", "180M tok, 6,000 steps", C.orange);
      var base = 372, sc = 3.5;
      var groups = [
        { x: 330, lab: "phi-1-base", v: 29, c: C.blue },
        { x: 630, lab: "phi-1", v: 51, c: C.teal }
      ];
      var bars = [], vals = [];
      groups.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 55, y: base, width: 110, height: 0, fill: d.c, rx: 4 }, g));
        vals.push({ n: TX(g, d.x, base - 10, d.v, { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }), d: d.v });
        TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: d.lab === "phi-1" ? C.teal : C.sub, "text-anchor": "middle", "font-weight": d.lab === "phi-1" ? 800 : 400 });
      });
      S("line", { x1: 200, y1: base, x2: 760, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 200, 200, "HumanEval pass@1 (%):", { "font-size": 15, fill: C.dim });
      var note = TX(g, 710, 210, "the drill matters:", { "font-size": 15, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 710, 232, "exercises add +22 points.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, label: "textbook tokens" },
        { x: 480, c: C.orange, label: "exercise tokens" },
        { x: 790, c: C.teal, label: "phi-1 HumanEval %" }
      ]);
      return {
        update: function (t) {
          b1.setAttribute("opacity", clamp(t * 3, 0, 1));
          b2.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          b3.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          var e1 = ease(clamp(t * 2.4 - 0.9, 0, 1));
          var e2 = ease(clamp(t * 2.4 - 1.5, 0, 1));
          bars[0].setAttribute("height", 29 * sc * e1); bars[0].setAttribute("y", base - 29 * sc * e1);
          bars[1].setAttribute("height", 51 * sc * e2); bars[1].setAttribute("y", base - 51 * sc * e2);
          vals[0].n.setAttribute("opacity", e1); vals[0].n.setAttribute("y", base - 29 * sc * e1 - 8);
          vals[1].n.setAttribute("opacity", e2); vals[1].n.setAttribute("y", base - 51 * sc * e2 - 8);
          var o = clamp(t * 3 - 1.8, 0, 1);
          note.setAttribute("opacity", o); note2.setAttribute("opacity", o);
          cnt.set(["<7B", "180M", "51%"]);
        }
      };
    });

  /* ---- Scene 4: not memorization ---- */
  step("Step 9 audit: on 50 brand-new, LLM-graded problems phi-1 still matches StarCoder - no leak needed.",
    "LLM-graded Understanding scores on new problems (Table 2)",
    function (g) {
      var base = 380, sc = 4.6;
      var groups = [
        { x: 260, lab: "StarCoder 15.5B", a: 51, b: 34 },
        { x: 560, lab: "phi-1 1.3B", a: 52, b: 51 }
      ];
      legend(g, [{ c: C.orange, label: "new problems" }, { c: C.blue, label: "HumanEval" }], 112, 260);
      var bars = [], vals = [];
      groups.forEach(function (d) {
        [["a", C.orange], ["b", C.blue]].forEach(function (p, i) {
          bars.push(S("rect", { x: d.x - 80 + i * 85, y: base, width: 70, height: 0, fill: p[1], rx: 4 }, g));
          vals.push({ n: TX(g, d.x - 80 + i * 85 + 35, base - 10, d[p[0]], { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }), d: d[p[0]] });
        });
        TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 660, 180, "these problems were designed", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 660, 202, "outside the training distribution", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note3 = TX(g, 660, 224, "- contamination cannot explain them.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 170, c: C.ink, label: "brand-new problems" },
        { x: 480, c: C.orange, label: "phi-1 graded score" },
        { x: 790, c: C.blue, label: "StarCoder graded score" }
      ]);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var d = vals[i].d;
            var e = ease(clamp(t * 2 - (i % 4) * 0.12, 0, 1));
            b.setAttribute("height", d * sc * e); b.setAttribute("y", base - d * sc * e);
            vals[i].n.setAttribute("opacity", e); vals[i].n.setAttribute("y", base - d * sc * e - 8);
          });
          var o = clamp(t * 3 - 1, 0, 1);
          note.setAttribute("opacity", o); note2.setAttribute("opacity", o); note3.setAttribute("opacity", o);
          cnt.set(["50", "52%", "51%"]);
        }
      };
    });

  /* ---- Scene 5: headline ---- */
  step("Result: 1.3B parameters on <7B textbook tokens beat StarCoder (12x larger) on both code benchmarks.",
    "Self-reported pass@1, one generation per problem (Table 1)",
    function (g) {
      var base = 380, sc = 4.6;
      legend(g, [{ c: C.teal, label: "HumanEval" }, { c: C.blue, label: "MBPP" }], 130, 100);
      var groups = [
        { x: 220, lab: "SantaCoder", a: 14.0, b: 35.0 },
        { x: 470, lab: "StarCoder", a: 33.6, b: 52.7 },
        { x: 720, lab: "phi-1", a: 50.6, b: 55.5 }
      ];
      var bars = [], vals = [];
      groups.forEach(function (d) {
        [["a", C.teal], ["b", C.blue]].forEach(function (p, i) {
          bars.push(S("rect", { x: d.x - 75 + i * 80, y: base, width: 66, height: 0, fill: p[1], rx: 4 }, g));
          vals.push({ n: TX(g, d.x - 75 + i * 80 + 33, base - 10, d[p[0]].toFixed(1), { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }), d: d[p[0]] });
        });
        TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: d.lab === "phi-1" ? C.teal : C.sub, "text-anchor": "middle", "font-weight": d.lab === "phi-1" ? 800 : 400 });
      });
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var cnt = makeCounters(g, [
        { x: 170, c: C.ink, label: "phi-1 parameters" },
        { x: 480, c: C.ink, label: "textbook-quality tokens" },
        { x: 790, c: C.teal, label: "HumanEval pass@1" }
      ]);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var d = vals[i].d;
            var e = ease(clamp(t * 1.8 - (i % 6) * 0.1, 0, 1));
            b.setAttribute("height", d * sc * e); b.setAttribute("y", base - d * sc * e);
            vals[i].n.setAttribute("opacity", e); vals[i].n.setAttribute("y", base - d * sc * e - 8);
          });
          cnt.set(["1.3B", "<7B", "50.6%"]);
        }
      };
    });
})();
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
    TX(svg, 40, 54, "phi-1: textbooks beat scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Suriya Gunasekar et al., Microsoft Research, arXiv 2023 · a 1.3B code model on <7B textbook-quality tokens",
      { "font-size": 16, fill: C.sub });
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