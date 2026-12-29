/* Aya: instruction tuning in 101 languages — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/aya-acl2024.js"></script>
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

  step("The problem: instruction data is English-first — 73% of popular IFT datasets are primarily English.",
    "one square = 1 popular instruction dataset — red = English-first, blue = covers other languages",
    function (g) {
      var i, cells = [];
      var x0 = 300, sp = 25, sz = 19;
      for (i = 0; i < 100; i++) {
        var cx = x0 + (i % 10) * sp, cy = 150 + Math.floor(i / 10) * sp;
        var isEn = i < 73;
        cells.push(S("rect", { x: cx, y: cy, width: sz, height: sz, rx: 3, fill: isEn ? "rgba(244,88,122,0.55)" : "rgba(90,167,240,0.55)", opacity: 0 }, g));
      }
      TX(g, 120, 170, "73 red:", { "font-size": 15, "font-weight": 800, fill: C.red });
      TX(g, 120, 192, "English-first", { "font-size": 14, fill: C.sub });
      TX(g, 120, 212, "datasets —", { "font-size": 14, fill: C.sub });
      TX(g, 120, 232, "the rest of", { "font-size": 14, fill: C.sub });
      TX(g, 120, 252, "the world", { "font-size": 14, fill: C.sub });
      TX(g, 120, 282, "is left behind.", { "font-size": 14, fill: C.sub });
      var t2 = TX(g, 700, 200, "Aya targets 101 languages", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var t3 = TX(g, 700, 226, "51 of them low-resource", { "font-size": 14, fill: C.sub, opacity: 0 });
      var t4 = TX(g, 700, 252, "(NLLB long-tail list)", { "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, 700, 296, "instruction tuning =", { "font-size": 14, fill: C.dim });
      TX(g, 700, 316, "teaching a model to", { "font-size": 14, fill: C.dim });
      TX(g, 700, 336, "follow directions", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "datasets that are English-first" },
        { x: 480, c: C.teal, label: "languages Aya covers" },
        { x: 780, c: C.blue, label: "of them low-resource" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 100; i2++) {
            cells[i2].setAttribute("opacity", clamp((t * 1.4 - i2 / 100) / 0.15, 0, 1));
          }
          t2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          t3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          t4.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set([
            Math.round(73 * ease(clamp(t / 0.7, 0, 1))) + "%",
            String(Math.round(101 * ease(clamp((t - 0.5) / 0.25, 0, 1)))),
            String(Math.round(51 * ease(clamp((t - 0.6) / 0.25, 0, 1))))
          ]);
        }
      };
    });

  step("Six data sources, wildly different sizes — from 199.5K human notes to 168M xP3x examples.",
    "bar length = log10 of example count — tiny human data still punches far above its weight",
    function (g) {
      var srcs = [
        { lab: "xP3x", v: "168M", n: 168e6 },
        { lab: "Aya templates", v: "18.9M", n: 18.9e6 },
        { lab: "NLLB translations", v: "7.5M", n: 7.5e6 },
        { lab: "ShareGPT-Command", v: "6.8M", n: 6.8e6 },
        { lab: "provenance", v: "1.65M", n: 1.65e6 },
        { lab: "human notes", v: "199.5K", n: 199.5e3 }
      ];
      var i;
      for (i = 0; i < 6; i++) {
        var y = 152 + i * 42;
        TX(g, 240, y + 17, srcs[i].lab, { "text-anchor": "end", "font-size": 15, fill: C.sub });
        var lg = (Math.log(srcs[i].n) / Math.LN10 - 5.0) / (Math.log(168e6) / Math.LN10 - 5.0);
        var w = Math.max(10, lg * 320);
        var col = i === 5 ? C.teal : C.blue;
        var bar = S("rect", { x: 258, y: y, width: 0, height: 24, rx: 4, fill: col, opacity: 0.75 }, g);
        TX(g, 258 + w + 10, y + 17, srcs[i].v, { "font-size": 14, "font-weight": 700, fill: i === 5 ? C.teal : C.ink });
        srcs[i].bar = bar; srcs[i].w = w;
      }
      var note = TX(g, 700, 200, "human notes: native-written,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 700, 220, "diverse — only 199.5K", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note3 = TX(g, 700, 240, "xP3x: huge but repetitive", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "sources pooled together" },
        { x: 480, c: C.teal, label: "languages across all sources" },
        { x: 780, c: C.sub, label: "human-written examples" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 6; i2++) {
            var e = ease(clamp((t * 1.3 - i2 * 0.12) / 0.25, 0, 1));
            srcs[i2].bar.setAttribute("width", srcs[i2].w * e);
            srcs[i2].bar.setAttribute("opacity", 0.75 * (e > 0 ? 1 : 0));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note3.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set([
            "6",
            String(Math.round(101 * ease(clamp((t - 0.5) / 0.3, 0, 1)))),
            "199.5K"
          ]);
        }
      };
    });

  step("Rebalance: weight the sources to a 25M-sample budget so every language gets air time.",
    "the real recipe (Table 3): translation-heavy weights over a 25M-sample budget",
    function (g) {
      var segs = [
        { lab: "NLLB translations", pct: 47.5, c: C.blue },
        { lab: "ShareGPT-Command", pct: 22.5, c: C.teal },
        { lab: "xP3x", pct: 15, c: C.orange },
        { lab: "human", pct: 10, c: C.red },
        { lab: "provenance", pct: 3.5, c: C.sub },
        { lab: "templates", pct: 1.5, c: C.dim }
      ];
      var x0 = 60, W = 840, i;
      var acc = 0;
      var bars = [];
      for (i = 0; i < 6; i++) {
        var w = segs[i].pct / 100 * W;
        var r = S("rect", { x: x0 + acc, y: 160, width: 0, height: 44, rx: 3, fill: segs[i].c, opacity: 0.8 }, g);
        bars.push({ r: r, w: w, x: x0 + acc });
        acc += w;
      }
      TX(g, 60, 145, "25M training examples, split by source", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var leg = [];
      for (i = 0; i < 6; i++) {
        var lx = 90 + (i % 3) * 290, ly = 260 + Math.floor(i / 3) * 44;
        var lg2 = S("g", { opacity: 0 }, g);
        S("rect", { x: lx, y: ly - 12, width: 16, height: 16, rx: 3, fill: segs[i].c }, lg2);
        TX(lg2, lx + 26, ly + 1, segs[i].lab + " — " + segs[i].pct + "%", { "font-size": 14, fill: C.ink });
        leg.push(lg2);
      }
      var note = TX(g, 60, 372, "English drops to just 21.5% of the mix — coverage is the point", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "sample budget" },
        { x: 480, c: C.teal, label: "languages in the mix" },
        { x: 780, c: C.red, label: "English share of mixture" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 6; i2++) {
            var e = ease(clamp((t * 1.4 - i2 * 0.1) / 0.3, 0, 1));
            bars[i2].r.setAttribute("width", bars[i2].w * e);
          }
          for (i2 = 0; i2 < 6; i2++) {
            leg[i2].setAttribute("opacity", ease(clamp((t - 0.35 - i2 * 0.05) / 0.15, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set([
            Math.round(25 * ease(clamp(t / 0.5, 0, 1))) + "M",
            String(Math.round(101 * ease(clamp((t - 0.4) / 0.3, 0, 1)))),
            (21.5 * ease(clamp((t - 0.7) / 0.2, 0, 1))).toFixed(1) + "%"
          ]);
        }
      };
    });
  step("Prune, then fine-tune: remove 19.66% of English instances and 18.25% of multilingual ones (human annotations).",
    "within a fixed budget quality beats quantity — mT5 13B, Adafactor, lr 3e-4, batch 256",
    function (g) {
      var i, cells = [];
      for (i = 0; i < 40; i++) {
        var cx = 110 + (i % 10) * 26, cy = 160 + Math.floor(i / 10) * 30;
        var drop = i % 5 === 0; /* 8 of 40 = 20% ~ 19.66% */
        cells.push({ r: S("rect", { x: cx, y: cy, width: 20, height: 22, rx: 3, fill: drop ? "rgba(244,88,122,0.5)" : "rgba(90,167,240,0.5)", opacity: 0 }, g), drop: drop });
      }
      var pl = TX(g, 240, 320, "English-heavy examples: 19.66% pruned (≈ 8 of these 40)", { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 });
      var ar = arrow(g, 420, 215, 70, C.teal, 2.5);
      var tb = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 170, width: 340, height: 100, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, tb);
      TX(tb, 710, 200, "fine-tune mT5 13B", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(tb, 710, 226, "30,000 steps · batch 256 · Adafactor", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(tb, 710, 248, "lr 3e-4 · seq len 1024", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var prog = S("rect", { x: 540, y: 290, width: 0, height: 14, rx: 4, fill: C.teal, opacity: 0.8 }, g);
      var plab = TX(g, 710, 328, "training progress (toy)", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "English examples pruned" },
        { x: 480, c: C.teal, label: "fine-tuning steps" },
        { x: 780, c: C.blue, label: "examples per batch" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 40; i2++) {
            var c = cells[i2];
            var inn = clamp(t * 3 - i2 / 40, 0, 1);
            var out = c.drop ? ease(clamp((t - 0.35) / 0.25, 0, 1)) : 0;
            c.r.setAttribute("opacity", inn * (1 - 0.85 * out));
          }
          pl.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          ar.grow(ease(clamp((t - 0.55) / 0.15, 0, 1)));
          var e = ease(clamp((t - 0.65) / 0.3, 0, 1));
          tb.setAttribute("opacity", e > 0 ? 1 : 0);
          prog.setAttribute("width", 340 * ease(clamp((t - 0.7) / 0.3, 0, 1)));
          plab.setAttribute("opacity", t > 0.75 ? 1 : 0);
          ctr.set([
            (19.66 * ease(clamp((t - 0.35) / 0.3, 0, 1))).toFixed(2) + "%",
            String(Math.round(30000 * ease(clamp((t - 0.7) / 0.3, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "256"
          ]);
        }
      };
    });

  step("Evaluate everywhere: 99 languages, exams, translation, summarization, QA — judged by GPT-4 and humans.",
    "single-language benchmarks hide long-tail failures — Aya tests the whole tail",
    function (g) {
      var i, cells = [];
      var x0 = 250, sp = 23, sz = 17;
      for (i = 0; i < 99; i++) {
        var cx = x0 + (i % 11) * sp, cy = 148 + Math.floor(i / 11) * sp;
        cells.push(S("rect", { x: cx, y: cy, width: sz, height: sz, rx: 3, fill: "rgba(45,212,167,0.5)", opacity: 0 }, g));
      }
      TX(g, 90, 190, "99 languages", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 90, 214, "tested after tuning", { "font-size": 14, fill: C.sub });
      var tasks = ["MMLU exams", "FLORES X→En", "XLSum", "TydiQA"];
      var chips = [];
      for (i = 0; i < 4; i++) {
        var cx2 = 120 + i * 240;
        var ch = S("g", { opacity: 0 }, g);
        S("rect", { x: cx2 - 100, y: 360, width: 200, height: 30, rx: 15, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, ch);
        TX(ch, cx2, 380, tasks[i], { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        chips.push(ch);
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 560, 190, "plus GPT-4-judged and", { "font-size": 14, fill: C.sub });
      TX(note, 560, 212, "human win rates on", { "font-size": 14, fill: C.sub });
      TX(note, 560, 234, "generative tasks", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "languages evaluated" },
        { x: 480, c: C.blue, label: "languages in multilingual MMLU" },
        { x: 780, c: C.sub, label: "judges (GPT-4 + humans)" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 99; i2++) {
            cells[i2].setAttribute("opacity", clamp((t * 1.5 - i2 / 99) / 0.1, 0, 1));
          }
          for (i2 = 0; i2 < 4; i2++) {
            chips[i2].setAttribute("opacity", ease(clamp((t - 0.55 - i2 * 0.08) / 0.15, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          ctr.set([
            String(Math.round(99 * ease(clamp(t / 0.65, 0, 1)))),
            "26",
            "2"
          ]);
        }
      };
    });

  step("Result: Aya scores 37.3 on multilingual MMLU — +5.8 over mT0, +6.5 over mT0x.",
    "real numbers (results table): 87% GPT-4 win rate vs mT0 · X→En spBLEU 29.1 vs 20.2",
    function (g) {
      var rows = [
        { lab: "Okapi", v: 28.8, c: C.dim },
        { lab: "mT0 (46 langs)", v: 31.5, c: C.blue },
        { lab: "mT0x (101 langs)", v: 30.8, c: C.blue },
        { lab: "Aya (101 langs)", v: 37.3, c: C.teal }
      ];
      var i;
      for (i = 0; i < 4; i++) {
        var y = 158 + i * 58;
        TX(g, 250, y + 20, rows[i].lab, { "text-anchor": "end", "font-size": 15, "font-weight": i === 3 ? 800 : 400, fill: i === 3 ? C.ink : C.sub });
        var w = rows[i].v / 40 * 420;
        var bar = S("rect", { x: 268, y: y, width: 0, height: i === 3 ? 30 : 24, rx: 4, fill: rows[i].c, opacity: 0.85 }, g);
        var vl = TX(g, 268 + w + 10, y + 20, rows[i].v.toFixed(1), { "font-size": 15, "font-weight": 700, fill: rows[i].c, opacity: 0 });
        rows[i].bar = bar; rows[i].w = w; rows[i].vl = vl;
      }
      var bd = S("g", { opacity: 0 }, g);
      S("rect", { x: 760, y: 158, width: 150, height: 100, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, bd);
      TX(bd, 835, 196, "+5.8", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(bd, 835, 222, "MMLU pts vs mT0", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(bd, 835, 244, "13B beats bigger", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Aya MMLU avg (26 langs)" },
        { x: 480, c: C.teal, label: "X→En spBLEU (mT0x: 20.2)" },
        { x: 780, c: C.orange, label: "GPT-4 win rate vs mT0" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 4; i2++) {
            var e = ease(clamp((t * 1.4 - i2 * 0.15) / 0.3, 0, 1));
            rows[i2].bar.setAttribute("width", rows[i2].w * e);
            rows[i2].vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          bd.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([
            (37.3 * ease(clamp(t / 0.7, 0, 1))).toFixed(1),
            (29.1 * ease(clamp((t - 0.3) / 0.5, 0, 1))).toFixed(1),
            Math.round(87 * ease(clamp((t - 0.7) / 0.3, 0, 1))) + "%"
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
    TX(svg, 40, 54, "Aya: instruction tuning in 101 languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A rebalanced 25M-example mix over 101 languages lets 13B Aya beat larger multilingual rivals.", { "font-size": 17, fill: C.sub });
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