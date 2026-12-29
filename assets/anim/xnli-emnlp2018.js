/* XNLI (arXiv 1809.05053, EMNLP 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/xnli-emnlp2018.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("The gap: NLI was an English-only benchmark",
    "SNLI and MultiNLI measure one language; every other language had no large evaluation set",
    function (g) {
      function card(x, w, title, lines, color) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: w, height: 150, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.5 }, cg);
        TX(cg, x + 16, 158, title, { fill: C.ink, "font-size": 15, "font-weight": 700 });
        lines.forEach(function (ln, i) {
          TX(cg, x + 16, 186 + i * 24, ln, { fill: i === 2 ? C.red : C.sub, "font-size": 13 });
        });
        return cg;
      }
      var en = card(60, 390, "SNLI / MultiNLI (English)", ["570k / 433k labeled pairs", "crowd-built, genre-diverse", "English only - nothing else"], C.blue);
      var rest = card(510, 390, "The other 14 languages", ["French, Arabic, Swahili, Urdu, ...", "no large NLI data anywhere", "cross-lingual transfer untested"], C.red);
      var gap = S("g", { opacity: 0 }, g);
      TX(gap, 480, 200, "vs", { fill: C.dim, "font-size": 22, "font-weight": 700, "text-anchor": "middle" });
      var mid = S("g", { opacity: 0 }, g);
      S("rect", { x: 170, y: 310, width: 620, height: 76, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, mid);
      TX(mid, 190, 338, "Prior cross-lingual work: small sets or translation-only guesses", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(mid, 190, 364, "no shared benchmark to compare translation vs embedding alignment", { fill: C.orange, "font-size": 13 });
      var fix = TX(g, 480, 432, "XNLI: MultiNLI dev+test extended to 15 languages - 112,500 human-verified pairs", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          en.setAttribute("opacity", clamp(e * 3, 0, 1));
          rest.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          gap.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          mid.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          fix.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  step("Build the corpus: sample, crowd, validate, translate, check",
    "250 premises per genre; every pair re-validated before it is multiplied across languages",
    function (g) {
      var steps = [
        ["1 Sample", "250 premises", "per genre, 10 genres,", "no corpus overlap"],
        ["2 Crowd", "3 hypotheses", "one per label:", "entail/neutral/contra"],
        ["3 Validate", "4 relabelers", "93% 3-vote consensus,", "7% flagged '-'"],
        ["4 Translate", "premise + hypo", "translated separately,", "labels copied"],
        ["5 Check", "blind review", "85% EN / 83% FR", "match consensus"]
      ];
      var boxes = [];
      steps.forEach(function (b, i) {
        var x = 40 + i * 185;
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 165, width: 160, height: 120, rx: 8, fill: C.bg, stroke: i === 4 ? C.teal : C.line, "stroke-width": 1.5 }, bg);
        TX(bg, x + 14, 193, b[0], { fill: i === 4 ? C.teal : C.ink, "font-size": 14, "font-weight": 700 });
        TX(bg, x + 14, 217, b[1], { fill: C.sub, "font-size": 12, "font-weight": 700 });
        TX(bg, x + 14, 239, b[2], { fill: C.dim, "font-size": 11 });
        TX(bg, x + 14, 255, b[3], { fill: C.dim, "font-size": 11 });
        boxes.push(bg);
        if (i < 4) {
          var ar = S("g", { opacity: 0 }, g);
          S("line", { x1: x + 162, y1: 225, x2: x + 181, y2: 225, stroke: C.dim, "stroke-width": 1.5 }, ar);
          S("polygon", { points: (x + 181) + ",220 " + (x + 189) + ",225 " + (x + 181) + ",230", fill: C.dim }, ar);
          boxes.push(ar);
        }
      });
      var n1 = TX(g, 480, 360, "7,500 pairs per language x 15 languages = 112,500 annotated examples;", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 386, "translation by professionals (One Hour Translation), separate per sentence to", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      var n3 = TX(g, 480, 406, "avoid premise context leaking into the hypothesis.", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          boxes.forEach(function (bg, i) {
            bg.setAttribute("opacity", clamp(e * 5 - i * 0.4, 0, 1));
          });
          n1.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          n2.setAttribute("opacity", clamp(e * 3 - 2.1, 0, 1));
          n3.setAttribute("opacity", clamp(e * 3 - 2.5, 0, 1));
        }
      };
    });

  step("Three families of baselines on one benchmark",
    "translate the data, or align the encoders - XNLI measures which one wins",
    function (g) {
      function card(x, title, color, lines, tag) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: 270, height: 240, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.5 }, cg);
        TX(cg, x + 16, 160, title, { fill: color, "font-size": 14, "font-weight": 700 });
        lines.forEach(function (ln, i) {
          TX(cg, x + 16, 188 + i * 26, ln, { fill: C.sub, "font-size": 12 });
        });
        var tg = TX(cg, x + 16, 348, tag, { fill: C.ink, "font-size": 13, "font-weight": 700 });
        return cg;
      }
      var a = card(50, "TRANSLATE TRAIN", C.blue,
        ["train a BiLSTM-max classifier", "per language on translated", "XNLI train data", "no shared space needed"], "14 models, 1 per language");
      var b = card(345, "TRANSLATE TEST", C.teal,
        ["machine-translate each test", "pair into English, reuse the", "English-trained classifier", "one model for all languages"], "strongest: wins all 15");
      var c = card(640, "ALIGN EMBEDDINGS", C.violet,
        ["MUSE word map from 5,000", "pairs; X-CBOW and X-BiLSTM", "train target encoders to match", "the frozen English encoder"], "no test-time translation");
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 170, y: 400, width: 620, height: 62, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, win);
      TX(win, 190, 426, "Translation wins every language - by up to 6 points", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(win, 190, 450, "Swahili: 61.8 (translate test) vs 55.7 (aligned X-BiLSTM-max)", { fill: C.orange, "font-size": 13 });
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", clamp(e * 3, 0, 1));
          b.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          c.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          win.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });
  step("Align encoders: copy the English one, negatives included",
    "X-BiLSTM minimizes a distance loss against the frozen English encoder",
    function (g) {
      var f1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 180, y: 130, width: 600, height: 64, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 1.5 }, f1);
      TX(f1, 480, 170, "L_align(x, y) = sim(x, y) - λ ( sim(xc, y) + sim(x, yc) )", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
      var f2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 280, y: 214, width: 400, height: 52, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, f2);
      TX(f2, 480, 246, "sim(x, y) = - ||x - y||₂", { fill: C.sub, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
      var notes = [
        ["x, y = target-sentence encoders;  xc, yc = their English parallel sentences", C.sub],
        ["λ = 0.25: the negatives sharpen the map - dropping them costs 1.6 pts on Chinese", C.sub],
        ["a ranking loss fails: the frozen classifier needs absolute closeness, not order", C.orange],
        ["word init: MUSE orthogonal map from 5,000 parallel word pairs", C.dim]
      ];
      var ns = notes.map(function (n, i) {
        return TX(g, 120, 320 + i * 30, n[0], { fill: n[1], "font-size": 13, opacity: 0 });
      });
      return {
        update: function (t) {
          var e = ease(t);
          f1.setAttribute("opacity", clamp(e * 3, 0, 1));
          f2.setAttribute("opacity", clamp(e * 3 - 0.7, 0, 1));
          ns.forEach(function (n, i) {
            n.setAttribute("opacity", clamp(e * 3 - 1.2 - i * 0.4, 0, 1));
          });
        }
      };
    });

  step("Test accuracy: translate-test leads every language (Table 4)",
    "BiLSTM-max systems; EN sets the 73.7 ceiling, Swahili shows the widest translation gap",
    function (g) {
      var legend = S("g", { opacity: 0 }, g);
      [["TRANSLATE TEST", C.teal], ["X-BiLSTM-max", C.blue], ["X-CBOW", C.violet]].forEach(function (l, i) {
        var lx = 190 + i * 210;
        S("rect", { x: lx, y: 104, width: 14, height: 14, rx: 3, fill: l[1] }, legend);
        TX(legend, lx + 20, 116, l[0], { fill: C.sub, "font-size": 12 });
      });
      var rows = [
        ["EN", [73.7, 73.7, 64.5]],
        ["FR", [70.4, 67.7, 60.3]],
        ["SW", [61.8, 55.7, 50.4]],
        ["UR", [59.3, 58.4, 52.2]]
      ];
      var colors = [C.teal, C.blue, C.violet];
      var bars = [];
      rows.forEach(function (r, ri) {
        var y0 = 140 + ri * 74;
        TX(g, 60, y0 + 34, r[0], { fill: C.ink, "font-size": 15, "font-weight": 700 });
        r[1].forEach(function (v, bi) {
          var w = v * 6.2;
          var y = y0 + bi * 22;
          var bar = S("rect", { x: 150, y: y, width: 0, height: 16, rx: 3, fill: colors[bi], opacity: 0.9 }, g);
          var vt = TX(g, 150 + w + 8, y + 13, v.toFixed(1), { fill: C.sub, "font-size": 11.5, opacity: 0 });
          bars.push([bar, w, vt, ri * 3 + bi]);
        });
      });
      var note = TX(g, 480, 452, "widest gap where parallel data is scarcest: Swahili 61.8 vs 55.7 vs 50.4", { fill: C.orange, "font-size": 13, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          legend.setAttribute("opacity", clamp(e * 3, 0, 1));
          bars.forEach(function (b) {
            b[0].setAttribute("width", b[1] * clamp(e * 2.2 - b[3] * 0.12, 0, 1));
            b[2].setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          });
          note.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  step("Headline: one benchmark, fifteen languages",
    "XNLI test accuracy (%): English 73.7 is the ceiling; translating test data closes most of the gap",
    function (g) {
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "languages" },
        { x: 380, c: C.blue, label: "verified pairs" },
        { x: 600, c: C.violet, label: "EN accuracy" },
        { x: 810, c: C.orange, label: "Swahili (TEST)" }
      ]);
      counters.set(["15", "112,500", "73.7", "61.8"]);
      var langs = S("g", { opacity: 0 }, g);
      TX(langs, 480, 150, "The 15 languages of XNLI:", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(langs, 480, 180, "English  French  Spanish  German  Greek", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(langs, 480, 206, "Bulgarian  Russian  Turkish  Arabic  Vietnamese", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(langs, 480, 232, "Thai  Chinese  Hindi  Swahili  Urdu", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      var l1 = TX(g, 480, 300, "TRANSLATE TEST wins all 15 languages; its lever is MT quality (BLEU 45.8 ES to 21.3 SW);", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 480, 326, "aligned encoders trail by up to 6 points and stay ~3 below English overall;", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 480, 352, "XNLI became the standard cross-lingual NLI evaluation for 15 languages.", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l4 = TX(g, 480, 378, "Labels survive translation: blind review recovers 85% EN / 83% FR consensus.", { fill: C.teal, "font-size": 13, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          langs.setAttribute("opacity", clamp(e * 3, 0, 1));
          l1.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          l3.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          l4.setAttribute("opacity", clamp(e * 3 - 2.5, 0, 1));
        }
      };
    });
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
    TX(svg, 40, 54, "XNLI: NLI benchmarked in 15 languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "MultiNLI translated and revalidated into 15 languages; translating test data into English wins.",
      { "font-size": 17, fill: C.sub });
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