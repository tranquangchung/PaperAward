/* mT5 (NAACL 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mt5-naacl2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* fade-in helper: reveal children grouped by phase */
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var e = ease((t - it.at) / 0.25);
      if (e < 0) e = 0;
      it.els.forEach(function (n) { n.setAttribute("opacity", e); });
      if (it.on) it.on(e);
    }
  }

  /* ---------- step 1: one text-to-text model for every task ---------- */
  step("One interface for everything: mT5 inherits T5's text-to-text framing. Classification, QA, even translation become 'generate the target string' - one architecture, one loss, no task-specific heads.",
    "T5 recipe applied to 101 languages instead of English.",
    function (g) {
      panel(g, 40, 110, 400, 360, "Every task = string to string", C.teal);
      var rows = [
        { task: "XNLI", inp: "Do these sentences mean the same?", out: "yes / no" },
        { task: "XQuAD", inp: "Answer the question: ...", out: "the answer span, as text" },
        { task: "Translation", inp: "Translate to French: ...", out: "the French sentence" },
        { task: "NER", inp: "Identify entities: ...", out: "the entity mentions" }
      ];
      var items = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 74;
        var els = [];
        els.push(box(g, 60, y, 110, 52, r.task, C.blue, 14));
        els.push(TX(g, 185, y + 22, r.inp, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, 185, y + 42, "target: " + r.out, { "font-size": 12.5, fill: C.teal }));
        items.push({ at: 0.05 + i * 0.18, els: els });
      });
      panel(g, 480, 110, 440, 360, "Why it matters here", C.purple);
      var notes = [
        "No per-language output head: the same checkpoint",
        "can be pointed at any of the 40 XTREME languages.",
        "",
        "Zero-shot transfer = fine-tune on English targets,",
        "generate in the test language.",
        "",
        "Cost: predictions are free text, so they can be",
        "illegal spans - or accidentally English (step 7)."
      ];
      var nels = [];
      notes.forEach(function (s, i) {
        if (!s) return;
        nels.push(TX(g, 500, 170 + i * 32, s, { "font-size": 14.5, fill: i >= 6 ? C.orange : C.sub }));
      });
      items.push({ at: 0.6, els: nels });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 2: building mC4 from Common Crawl ---------- */
  step("mC4: the whole of Common Crawl, aggressively filtered. cld3 language ID at 70%+ confidence, a line-length filter (3 lines of 200+ chars), exact dedup, bad-word removal - out come 101 languages, 6.6B pages, 6.3T tokens.",
    "The line-length filter alone is worth +2 XNLI zero-shot points.",
    function (g) {
      panel(g, 40, 110, 560, 360, "The mC4 pipeline", C.teal);
      var stages = [
        { s: "Common Crawl: all monthly scrapes", c: C.dim },
        { s: "cld3 language ID, keep confidence >= 70%", c: C.blue },
        { s: "line-length filter: >= 3 lines of >= 200 chars", c: C.teal },
        { s: "remove exact duplicates", c: C.teal },
        { s: "remove bad words (LDNOOBW list)", c: C.teal },
        { s: "keep languages with >= 10K pages", c: C.blue }
      ];
      var items = [];
      stages.forEach(function (st, i) {
        var y = 155 + i * 48;
        var els = [box(g, 70, y, 500, 38, st.s, st.c, 14)];
        if (i < stages.length - 1) els.push(arrow(g, 320, y + 38, 320, y + 48, C.dim));
        items.push({ at: 0.05 + i * 0.12, els: els });
      });
      panel(g, 640, 110, 280, 360, "The yield", C.orange);
      var stats = [
        { k: "101", v: "languages (107 minus 6 script variants)" },
        { k: "6.6B", v: "pages kept" },
        { k: "6.3T", v: "tokens of raw text" },
        { k: "0", v: "parallel sentences, Wikipedia, or LM filtering" }
      ];
      var sels = [];
      stats.forEach(function (st, i) {
        var y = 175 + i * 70;
        sels.push(TX(g, 665, y, st.k, { "font-size": 26, "font-weight": 800, fill: C.orange }));
        sels.push(TX(g, 665, y + 22, st.v, { "font-size": 12.5, fill: C.sub }));
      });
      items.push({ at: 0.75, els: sels });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 3: language sampling temperature ---------- */
  step("Common Crawl is brutally imbalanced, so mT5 samples each example's language with p(L) proportional to |L|^alpha. Alpha is the dial: 0.7 starves Swahili (75.4 to 70.6 XNLI); 0.3 is the sweet spot for 101 languages.",
    "alpha = 0.3 in pretraining; alpha = 0.1 (near-uniform) inside domain-preserving training.",
    function (g) {
      panel(g, 40, 110, 520, 360, "Training mass: proportional vs alpha = 0.3", C.teal);
      var langs = [
        { n: "English", pages: 100 }, { n: "Russian", pages: 28 },
        { n: "Hindi", pages: 18 }, { n: "Arabic", pages: 15 },
        { n: "Vietnamese", pages: 9 }, { n: "Swahili", pages: 0.6 },
        { n: "Yoruba", pages: 0.3 }
      ];
      var x0 = 70, y0 = 400, maxH = 210;
      var gAxis = S("line", { x1: x0 - 10, y1: y0, x2: x0 + 470, y2: y0, stroke: C.line }, g);
      var bars = [];
      langs.forEach(function (L, i) {
        var bx = x0 + i * 66;
        var h1 = Math.max(4, maxH * Math.log(1 + L.pages) / Math.log(101));
        var b1 = S("rect", { x: bx, y: y0 - h1, width: 26, height: h1, fill: C.dim, opacity: 0 }, g);
        var h2 = Math.max(4, maxH * Math.pow(Math.log(1 + L.pages) / Math.log(101), 0.3 * 2.2));
        var b2 = S("rect", { x: bx + 30, y: y0 - h2, width: 26, height: h2, fill: C.teal, opacity: 0 }, g);
        var lb = TX(g, bx + 28, y0 + 20, L.n, { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        bars.push({ b1: b1, b2: b2, lb: lb, h1: h1, h2: h2, y0: y0 });
      });
      var leg = [
        TX(g, 70, 150, "gray: share of raw pages (alpha = 1)", { "font-size": 13, fill: C.dim, opacity: 0 }),
        TX(g, 70, 170, "teal: share of training examples (alpha = 0.3)", { "font-size": 13, fill: C.teal, opacity: 0 })
      ];
      panel(g, 600, 110, 320, 360, "The ablation decides", C.purple);
      var notes = [
        "alpha = 0.7: Russian 81.5 -> 82.8 (up),",
        "Swahili 75.4 -> 70.6 (down), avg worse.",
        "",
        "alpha = 0.2: Urdu 73.5 -> 73.9, hurt elsewhere.",
        "",
        "alpha = 0.3: best 101-language average.",
        "(81.1 XNLI zero-shot for mT5-Large)."
      ];
      var nels = [];
      notes.forEach(function (s, i) {
        if (!s) return;
        nels.push(TX(g, 620, 175 + i * 30, s, { "font-size": 13.5, fill: i === 5 ? C.teal : C.sub }));
      });
      return {
        update: function (t) {
          leg.forEach(function (n) { n.setAttribute("opacity", ease(t / 0.2)); });
          bars.forEach(function (b, i) {
            var e = ease((t - 0.1 - i * 0.08) / 0.3);
            b.b1.setAttribute("opacity", e * 0.9);
            b.lb.setAttribute("opacity", e);
            var grow = ease((t - 0.35 - i * 0.08) / 0.3);
            b.b2.setAttribute("opacity", grow);
            b.b2.setAttribute("height", b.h2 * grow);
            b.b2.setAttribute("y", b.y0 - b.h2 * grow);
          });
          fade([{ at: 0.7, els: nels }], t);
        }
      };
    });

  /* ---------- step 4: span corruption ---------- */
  step("The one objective: span corruption. ~15% of tokens start random contiguous spans (avg length 3) replaced by sentinel tokens; the model generates the masked spans back. One 250K SentencePiece vocab with byte fallback covers all 101 scripts.",
    "1M steps x batch 1024 x length 1024 = ~1T tokens, one sixth of XLM-R's budget.",
    function (g) {
      panel(g, 40, 110, 880, 210, "Span corruption, one example", C.teal);
      var toks = ["Công", "ty", "Abbank", "tại", "Thành", "phố", "Hồ", "Chí", "Minh", "cho", "biết"];
      var masked = [2, 5, 6];
      var x = 70, y = 175;
      var items = [];
      toks.forEach(function (tok, i) {
        var w = 16 + tok.length * 9;
        var isM = masked.indexOf(i) >= 0;
        var els = [box(g, x, y, w, 40, isM ? "extra_id_" + masked.indexOf(i) : tok, isM ? C.orange : C.blue, 13)];
        items.push({ at: 0.05 + i * 0.045, els: els });
        x += w + 8;
      });
      var lbl1 = TX(g, 70, 245, "input: corrupted text (sentinels replace the masked spans)", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var tg = [
        box(g, 70, 268, 120, 36, "extra_id_0", C.orange, 13),
        box(g, 200, 268, 120, 36, "extra_id_1", C.orange, 13),
        box(g, 330, 268, 120, 36, "extra_id_2", C.orange, 13),
        TX(g, 470, 291, "target: the masked spans, generated as text", { "font-size": 13.5, fill: C.teal, opacity: 0 })
      ];
      items.push({ at: 0.6, els: [lbl1] });
      items.push({ at: 0.75, els: tg.slice(0, 3) });
      var lbl2 = { at: 0.85, els: [tg[3]] };
      panel(g, 40, 340, 420, 130, "Why length 3?", C.purple);
      var p1 = [
        TX(g, 60, 395, "The 250K multilingual vocab packs more", { "font-size": 13.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 415, "characters per token than English T5's 32K,", { "font-size": 13.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 435, "so 3 tokens still hide a real chunk of text.", { "font-size": 13.5, fill: C.sub, opacity: 0 })
      ];
      panel(g, 500, 340, 420, 130, "Same loss everywhere", C.purple);
      var p2 = [
        TX(g, 520, 395, "Pretraining and fine-tuning use one objective:", { "font-size": 13.5, fill: C.sub, opacity: 0 }),
        TX(g, 520, 415, "cross-entropy on the target string only -", { "font-size": 13.5, fill: C.sub, opacity: 0 }),
        TX(g, 520, 435, "which is what makes zero-shot transfer work.", { "font-size": 13.5, fill: C.teal, opacity: 0 })
      ];
      return {
        update: function (t) {
          fade(items, t);
          fade([lbl2].concat(p1.map(function (n, i) { return { at: 0.5 + i * 0.05, els: [n] }; })).concat(p2.map(function (n, i) { return { at: 0.6 + i * 0.05, els: [n] }; })), t);
        }
      };
    });

  /* ---------- step 5: the size ladder ---------- */
  step("Capacity is the lever. Every doubling from Small (300M) to XXL (13B) raises XTREME accuracy, and on SQuAD the gap to English-only T5 shrinks to nothing - XL mT5 (94.5/88.9) nearly ties T5 (95.0/88.5) while speaking 101 languages.",
    "mT5-Small already beats mBERT on most tasks.",
    function (g) {
      panel(g, 40, 110, 520, 360, "Zero-shot XNLI vs size", C.teal);
      var sizes = [
        { n: "Small", p: "300M", acc: 67.5 }, { n: "Base", p: "580M", acc: 75.4 },
        { n: "Large", p: "1.2B", acc: 81.1 }, { n: "XL", p: "3.7B", acc: 82.9 },
        { n: "XXL", p: "13B", acc: 85.0 }
      ];
      var x0 = 80, y0 = 420, maxH = 230, items = [];
      S("line", { x1: x0 - 10, y1: y0, x2: x0 + 450, y2: y0, stroke: C.line }, g);
      var mb = S("line", { x1: x0 - 10, y1: y0 - maxH * (65.4 - 55) / 35, x2: x0 + 450, y2: y0 - maxH * (65.4 - 55) / 35, stroke: C.red, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var lbl = TX(g, x0 + 300, y0 - maxH * (65.4 - 55) / 35 - 8, "mBERT 65.4", { "font-size": 12.5, fill: C.red, opacity: 0 });
      items.push({ at: 0.05, els: [mb, lbl] });
      var bars = [];
      sizes.forEach(function (s, i) {
        var bx = x0 + i * 90;
        var h = maxH * (s.acc - 55) / 35;
        var b = S("rect", { x: bx, y: y0, width: 52, height: 0, fill: i === 4 ? C.orange : C.teal, opacity: 0.9 }, g);
        var v = TX(g, bx + 26, y0 - h - 10, String(s.acc), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var n1 = TX(g, bx + 26, y0 + 20, s.n, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var n2 = TX(g, bx + 26, y0 + 38, s.p, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push({ b: b, h: h, y0: y0, v: v, n1: n1, n2: n2 });
        items.push({ at: 0.12 + i * 0.1, els: [n1, n2] });
      });
      panel(g, 600, 110, 320, 360, "SQuAD: mT5 catches T5", C.purple);
      var sq = [
        ["Small", "87.2", "84.7"], ["Base", "92.1", "89.6"], ["Large", "93.8", "93.0"],
        ["XL", "95.0", "94.5"], ["XXL", "96.2", "95.6"]
      ];
      var sqEls = [
        TX(g, 620, 170, "F1 on SQuAD (T5 vs mT5)", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }),
        TX(g, 620, 192, "size    T5      mT5", { "font-size": 12.5, fill: C.dim, opacity: 0 })
      ];
      sq.forEach(function (r, i) {
        var gap = parseFloat(r[2]) - parseFloat(r[1]);
        sqEls.push(TX(g, 620, 216 + i * 26, r[0].padEnd(6) + r[1].padEnd(9) + r[2] + "   (" + (gap >= 0 ? "+" : "") + gap.toFixed(1) + ")", { "font-size": 12.5, fill: gap > -1 ? C.teal : C.sub, opacity: 0 }));
      });
      sqEls.push(TX(g, 620, 370, "The multilingual tax vanishes", { "font-size": 13.5, fill: C.orange, opacity: 0 }));
      sqEls.push(TX(g, 620, 390, "by Large - a capacity threshold", { "font-size": 13, fill: C.sub, opacity: 0 }));
      sqEls.push(TX(g, 620, 410, "for holding 101 languages.", { "font-size": 13, fill: C.sub, opacity: 0 }));
      items.push({ at: 0.62, els: sqEls });
      return {
        update: function (t) {
          fade(items, t);
          bars.forEach(function (b, i) {
            var e = ease((t - 0.12 - i * 0.1) / 0.25);
            b.b.setAttribute("height", b.h * e);
            b.b.setAttribute("y", b.y0 - b.h * e);
            b.v.setAttribute("opacity", e);
            b.v.setAttribute("y", b.y0 - b.h * e - 10);
          });
        }
      };
    });

  /* ---------- step 6: three XTREME settings ---------- */
  step("Three settings, one winner. Zero-shot (English targets only), translate-train (English + machine translations), multitask (all in-language data) - mT5-XXL sets state of the art in every one, against XLM-R, VECO, and FILTER.",
    "Translate-train: 87.8 XNLI, 91.5 PAWS-X, 85.2/71.3 NER, 82.8/68.8 MLQA.",
    function (g) {
      panel(g, 40, 110, 880, 230, "XTREME zero-shot, avg (higher = better)", C.teal);
      var tasks = [
        { n: "XNLI", mt5: 85.0, xr: 79.2 }, { n: "PAWS-X", mt5: 90.0, xr: 86.4 },
        { n: "WikiAnn", mt5: 69.2, xr: 65.4 }, { n: "NER", mt5: 82.5, xr: 76.6 },
        { n: "XQuAD", mt5: 76.0, xr: 71.6 }, { n: "MLQA", mt5: 80.8, xr: 65.1 }
      ];
      var x0 = 80, y0 = 300, maxH = 150, items = [];
      S("line", { x1: x0 - 10, y1: y0, x2: x0 + 800, y2: y0, stroke: C.line }, g);
      var bars = [];
      tasks.forEach(function (tk, i) {
        var bx = x0 + i * 138;
        var h1 = maxH * (tk.mt5 - 50) / 45, h2 = maxH * (tk.xr - 50) / 45;
        var b1 = S("rect", { x: bx, y: y0, width: 44, height: 0, fill: C.teal }, g);
        var b2 = S("rect", { x: bx + 50, y: y0, width: 44, height: 0, fill: C.dim }, g);
        var v1 = TX(g, bx + 22, y0 - h1 - 8, String(tk.mt5), { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var lb = TX(g, bx + 47, y0 + 22, tk.n, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        bars.push({ b1: b1, b2: b2, h1: h1, h2: h2, v1: v1 });
        items.push({ at: 0.08 + i * 0.07, els: [lb] });
      });
      var leg = [
        TX(g, 620, 145, "teal: mT5-XXL   gray: XLM-R", { "font-size": 13, fill: C.sub, opacity: 0 })
      ];
      items.push({ at: 0.05, els: leg });
      panel(g, 40, 360, 430, 110, "Translate-train adds translations", C.blue);
      var t1 = [
        TX(g, 60, 410, "mT5-XXL beats FILTER + ST and VECO on every task:", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 60, 432, "87.8 XNLI, 91.5 PAWS-X, 76.9/58.3 XQuAD (SOTA all).", { "font-size": 13, fill: C.teal, opacity: 0 })
      ];
      panel(g, 490, 360, 430, 110, "Multitask adds in-language data", C.blue);
      var t2 = [
        TX(g, 510, 410, "91.2 WikiAnn, 88.5/79.1 TyDi QA GoldP - state of the art", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 510, 432, "on every classification and QA task; NER near-SOTA (69.2 vs 70.1).", { "font-size": 13, fill: C.teal, opacity: 0 })
      ];
      items.push({ at: 0.6, els: t1 });
      items.push({ at: 0.7, els: t2 });
      return {
        update: function (t) {
          fade(items, t);
          bars.forEach(function (b, i) {
            var e = ease((t - 0.08 - i * 0.07) / 0.25);
            b.b1.setAttribute("height", b.h1 * e);
            b.b1.setAttribute("y", y0 - b.h1 * e);
            b.b2.setAttribute("height", b.h2 * e);
            b.b2.setAttribute("y", y0 - b.h2 * e);
            b.v1.setAttribute("opacity", e);
            b.v1.setAttribute("y", y0 - b.h1 * e - 8);
          });
        }
      };
    });

  /* ---------- step 7: accidental translation and DPT ---------- */
  step("The generative leak: fine-tuned only on English, mT5 sometimes answers non-English questions IN ENGLISH - even mid-word ('chlorопласт'). The fix is tiny: mix 1% unsupervised mC4 examples (alpha 0.1) back into fine-tuning. Illegal rates drop >70% relative.",
    "Domain-preserving training keeps the text-to-text interface - no constrained decoding needed.",
    function (g) {
      panel(g, 40, 110, 430, 220, "The problem: accidental translation", C.red);
      var probs = [
        { q: "Vietnamese question:", a: "'Công ty Abbank cho biết...?'", out: "six years", bad: true },
        { q: "Russian question:", a: "'найдите phần trả lời...'", out: "chlorопласт", bad: true },
        { q: "Same models + DPT:", a: "answer stays in-language", out: "correct", bad: false }
      ];
      var items = [];
      probs.forEach(function (p, i) {
        var y = 150 + i * 58;
        var els = [
          TX(g, 60, y, p.q, { "font-size": 13, fill: C.sub }),
          TX(g, 60, y + 20, "  -> " + p.out, { "font-size": 15, "font-weight": 700, fill: p.bad ? C.red : C.teal })
        ];
        items.push({ at: 0.05 + i * 0.2, els: els });
      });
      items.push({ at: 0.6, els: [TX(g, 60, 315, "Spanish 'seis años' -> 'six years'; Russian 'хлоропласт' -> 'chlorопласт'", { "font-size": 11.5, fill: C.dim })] });
      panel(g, 500, 110, 420, 220, "The fix: domain-preserving training", C.teal);
      var fix = [
        TX(g, 520, 155, "During fine-tuning, interleave unsupervised mC4", { "font-size": 13.5, fill: C.sub }),
        TX(g, 520, 177, "span-corruption examples at a 1 : 100 ratio:", { "font-size": 13.5, fill: C.sub }),
        TX(g, 520, 205, "- strip sentinel tokens from pretraining targets", { "font-size": 13.5, fill: C.sub }),
        TX(g, 520, 227, "- drop alpha to 0.1 (near-uniform over 101 languages)", { "font-size": 13.5, fill: C.teal }),
        TX(g, 520, 255, "All languages stay equally likely to be output,", { "font-size": 13.5, fill: C.sub }),
        TX(g, 520, 277, "so English never becomes the default answer.", { "font-size": 13.5, fill: C.sub })
      ];
      items.push({ at: 0.35, els: fix });
      panel(g, 40, 350, 880, 120, "Result (XQuAD zero-shot, illegal-prediction rate)", C.purple);
      var sizes = ["Small", "Base", "Large", "XL", "XXL"];
      var before = [16, 13, 4.5, 3.5, 2.5], after = [4, 3.5, 3.5, 3, 2];
      var rb = [], x0 = 90;
      sizes.forEach(function (s, i) {
        var bx = x0 + i * 170;
        var hb = 60 * before[i] / 16, ha = 60 * after[i] / 16;
        rb.push(S("rect", { x: bx, y: 430 - hb, width: 40, height: hb, fill: C.red, opacity: 0 }, g));
        rb.push(S("rect", { x: bx + 46, y: 430 - ha, width: 40, height: ha, fill: C.teal, opacity: 0 }, g));
        items.push({ at: 0.55 + i * 0.06, els: [TX(g, bx + 43, 448, s, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" })] });
      });
      var leg2 = [
        TX(g, 700, 385, "red: baseline   teal: + DPT", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 700, 407, ">70% relative cut on Small/Base", { "font-size": 13, fill: C.teal, opacity: 0 })
      ];
      items.push({ at: 0.55, els: leg2 });
      return {
        update: function (t) {
          fade(items, t);
          var e = ease((t - 0.55) / 0.35);
          for (var i = 0; i < rb.length; i += 2) {
            rb[i].setAttribute("opacity", e); rb[i + 1].setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "mT5: one simple recipe, 101 languages, scaled to 13B", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Filtered Common Crawl + language-sampling temperature + span corruption beats every specialized multilingual model on XTREME", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();