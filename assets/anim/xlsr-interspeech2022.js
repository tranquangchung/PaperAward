/* XLS-R (Interspeech 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/xlsr-interspeech2022.js"></script>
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

  /* speech-like waveform (deterministic) */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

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

  /* the unlabeled pool: name, hours (K), languages */
  var POOL = [
    { name: "VoxPopuli", h: 372, langs: 23 },
    { name: "MLS", h: 50, langs: 8 },
    { name: "Common Voice", h: 7, langs: 60 },
    { name: "VoxLingua107", h: 6.6, langs: 107 },
    { name: "BABEL", h: 1, langs: 17 }
  ];
  var POOL_TOTAL = 436.6;

  /* ============ scene 1 — three axes at once ============ */
  step("One recipe, scaled on three axes: 436K hours, 128 languages, up to 2B parameters.",
    "pool = VoxPopuli 372K h + MLS 50K + Common Voice 7K + VoxLingua107 6.6K + BABEL 1K",
    function (g) {
      TX(g, 40, 128, "The unlabeled pool — bar width ∝ √hours", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [], i;
      var sq = [];
      for (i = 0; i < POOL.length; i++) sq.push(Math.sqrt(POOL[i].h));
      var sqSum = 0;
      for (i = 0; i < sq.length; i++) sqSum += sq[i];
      for (i = 0; i < POOL.length; i++) {
        var y = 152 + i * 46;
        TX(g, 40, y + 17, POOL[i].name, { "font-size": 15, fill: C.sub });
        var wMax = 250 * sq[i] / sqSum;
        rows.push({
          bar: S("rect", { x: 178, y: y, width: 0, height: 24, rx: 4, fill: i === 0 ? C.blue : C.teal, opacity: 0.9 }, g),
          w: wMax,
          val: TX(g, 186, y + 17, "", { "font-size": 14, fill: C.ink })
        });
      }
      TX(g, 40, 392, "√ scale shown — on a linear scale only VoxPopuli would be visible", { "font-size": 14, fill: C.dim });

      S("line", { x1: 560, y1: 116, x2: 560, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 600, 128, "Same objective, three sizes", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var models = [
        { tag: "0.3B", p: "317M", layers: "24 layers", h: 70 },
        { tag: "1B", p: "965M", layers: "48 layers", h: 121 },
        { tag: "2B", p: "2.16B", layers: "48 layers", h: 182 }
      ];
      var mBars = [];
      for (i = 0; i < models.length; i++) {
        var cx = 640 + i * 100;
        mBars.push({
          rect: S("rect", { x: cx - 28, y: 360, width: 56, height: 0, rx: 4, fill: [C.blue, C.teal, C.orange][i] }, g),
          m: models[i], cx: cx
        });
        TX(g, cx, 360 - models[i].h - 8, models[i].p, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cx, 380, models[i].tag, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cx, 398, models[i].layers, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "unlabeled hours" },
        { x: 480, c: C.teal, label: "languages" },
        { x: 780, c: C.blue, label: "largest model — params" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var r = clamp(e * 1.6 - i2 * 0.12, 0, 1);
            rows[i2].bar.setAttribute("width", rows[i2].w * r);
            rows[i2].val.setAttribute("x", 186 + rows[i2].w * r + 8);
            rows[i2].val.textContent = r > 0.5 ? POOL[i2].h + "K h · " + POOL[i2].langs + " langs" : "";
          }
          for (i2 = 0; i2 < mBars.length; i2++) {
            var m = clamp(e * 1.5 - 0.3 - i2 * 0.2, 0, 1);
            mBars[i2].rect.setAttribute("height", mBars[i2].m.h * m);
            mBars[i2].rect.setAttribute("y", 360 - mBars[i2].m.h * m);
          }
          ctr.set([fmtH(436 * e), Math.round(128 * e) + "", (2.16 * ease(clamp(e * 1.5 - 0.5, 0, 1))).toFixed(2) + "B"]);
        }
      };
      function fmtH(v) { return v >= 100 ? Math.round(v) + "K" : v.toFixed(0) + "K"; }
    });

  /* ============ scene 2 — sqrt sampling lifts the tail ============ */
  step("Draw languages with p ∝ √share, so the long tail is not drowned out.",
    "α = 0.5: BABEL goes from 0.2% of raw hours to ≈3% of training draws — a 13× lift",
    function (g) {
      TX(g, 40, 128, "p(l) ∝ (n(l) / N)^0.5      —      α = 0.5, applied per language and per corpus",
        { "font-size": 18, fill: C.ink, "font-weight": 700 });
      legend(g, [
        { c: C.blue, label: "share of raw hours" },
        { c: C.teal, label: "share of training draws" }
      ], 158);
      var raw = [85.2, 11.5, 1.6, 1.5, 0.23];
      var samp = [59.2, 21.7, 8.1, 7.9, 3.1];
      var rows = [], i;
      for (i = 0; i < POOL.length; i++) {
        var y = 196 + i * 42;
        TX(g, 40, y + 12, POOL[i].name, { "font-size": 15, fill: C.sub });
        rows.push({
          raw: S("rect", { x: 190, y: y, width: raw[i] * 3.6, height: 9, rx: 3, fill: C.blue, opacity: 0.75 }, g),
          samp: S("rect", { x: 190, y: y + 13, width: 0, height: 9, rx: 3, fill: C.teal }, g),
          rawW: raw[i] * 3.6, sampW: samp[i] * 3.6,
          rv: TX(g, 190 + raw[i] * 3.6 + 8, y + 9, raw[i] + "%", { "font-size": 13, fill: C.dim }),
          sv: TX(g, 190, y + 22 + 13, "", { "font-size": 13, fill: C.teal })
        });
      }
      var callout = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 330, width: 300, height: 78, rx: 10, fill: "#131a22", stroke: C.line }, callout);
      TX(callout, 640, 358, "The tail survives:", { "font-size": 15, fill: C.sub });
      TX(callout, 640, 386, "BABEL 0.2% → 3.1% of draws", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "corpora balanced" },
        { x: 480, c: C.teal, label: "languages covered" },
        { x: 780, c: C.blue, label: "tail lift (BABEL)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var r = clamp(e * 1.4 - i2 * 0.08, 0, 1);
            rows[i2].samp.setAttribute("width", rows[i2].sampW * r);
            rows[i2].sv.setAttribute("x", 190 + rows[i2].sampW * r + 8);
            rows[i2].sv.setAttribute("y", 196 + i2 * 42 + 22 + 13);
            rows[i2].sv.textContent = r > 0.6 ? samp[i2] + "%" : "";
          }
          callout.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["5", "128", (13 * ease(clamp(e * 1.5 - 0.5, 0, 1))).toFixed(0) + "×"]);
        }
      };
    });
  /* ============ scene 3 — the retrieval game, 128 languages ============ */
  step("Same objective as wav2vec 2.0: hide spans, match each hole to its true code among 100 decoys.",
    "contrastive loss over K = 100 sampled negatives; audio cropped to 320K samples (20 s); larger models use 800K–1M samples per GPU",
    function (g) {
      var NF = 20, i;
      TX(g, 40, 128, "Any of the 128 languages, one game:", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* frame row with masked spans */
      var r = mulberry32(7), masked = [], starts = [];
      for (i = 0; i < NF; i++) masked.push(false);
      for (i = 0; i < NF; i++) if (r() < 0.15) { starts.push(i); for (var j = i; j < Math.min(NF, i + 5); j++) masked[j] = true; }
      var rects = [];
      for (i = 0; i < NF; i++)
        rects.push(S("rect", { x: 40 + i * 15, y: 156, width: 12, height: 12, rx: 3, fill: C.teal }, g));
      TX(g, 40, 196, "raw audio → 25 ms frames", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 236, width: 380, height: 52, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 56, 258, "CNN feature encoder → Transformer", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 56, 278, "context cₜ at every masked frame", { "font-size": 13, fill: C.dim });
      S("path", { d: "M230 288 L230 304 M224 298 L230 306 L236 298", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      S("rect", { x: 40, y: 306, width: 380, height: 52, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 56, 328, "Gumbel-softmax quantizer", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 56, 348, "discrete unit codes qₜ — the targets", { "font-size": 13, fill: C.dim });
      /* context arrow into the game */
      S("path", { d: "M340 162 L420 162 M412 156 L422 162 L412 168", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 430, 156, "Transformer context  cₜ", { "font-size": 15, fill: C.ink });
      TX(g, 430, 178, "must find the true quantized code  qₜ", { "font-size": 15, fill: C.sub });
      /* decoy grid: 10x10 */
      var dots = [], trueIdx = 3 * 10 + 7;
      for (i = 0; i < 100; i++) {
        var cx = 460 + (i % 10) * 24, cy = 210 + Math.floor(i / 10) * 19;
        dots.push(S("circle", { cx: cx, cy: cy, r: 5, fill: C.dim, opacity: 0.55 }, g));
      }
      var hero = S("circle", { cx: 460 + (trueIdx % 10) * 24, cy: 210 + Math.floor(trueIdx / 10) * 19, r: 8, fill: C.teal, opacity: 0 }, g);
      TX(g, 730, 236, "100 candidates:", { "font-size": 15, fill: C.sub });
      TX(g, 730, 260, "99 decoys  +  1 true code", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 730, 292, "score = softmax(sim(cₜ, q))", { "font-size": 14, fill: C.dim });
      TX(g, 730, 314, "→ InfoNCE loss (Eq. 1)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "languages, one objective" },
        { x: 480, c: C.teal, label: "decoy candidates K" },
        { x: 780, c: C.blue, label: "pretraining updates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < NF; i2++) {
            var on = clamp(e * NF * 1.3 - i2, 0, 1);
            rects[i2].setAttribute("opacity", 0.25 + 0.75 * on);
            rects[i2].setAttribute("fill", masked[i2] && on > 0.6 ? C.red : C.teal);
          }
          var hp = clamp(e * 2 - 1, 0, 1);
          hero.setAttribute("opacity", hp);
          hero.setAttribute("r", 8 + 3 * Math.sin(hp * Math.PI));
          ctr.set(["128", "100", Math.round(1 * ease(clamp(e * 1.4 - 0.4, 0, 1)) * 10) / 10 + "M"]);
        }
      };
    });

  /* ============ scene 4 — capacity converts data into BLEU ============ */
  step("More capacity keeps converting the pool: 13.2 → 19.3 → 22.1 avg BLEU, X→En.",
    "CoVoST-2 X→En, 21 directions (Table 3): low-resource directions gain the most",
    function (g) {
      TX(g, 40, 128, "CoVoST-2 X→En · average BLEU by resource group", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var groups = ["high", "mid", "low", "Avg (21)"];
      var data = [
        [30.6, 34.3, 36.1],
        [18.9, 25.5, 27.7],
        [5.1, 11.7, 15.1],
        [13.2, 19.3, 22.1]
      ];
      var baseY = 378, sc = 200 / 40;
      var bars = [], i2, j;
      for (j = 0; j < 4; j++) {
        var gx = 70 + j * 220;
        TX(g, gx + 76, 398, groups[j], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        for (i2 = 0; i2 < 3; i2++) {
          var h = data[j][i2] * sc;
          bars.push({
            rect: S("rect", { x: gx + i2 * 52, y: baseY, width: 40, height: 0, rx: 4, fill: [C.blue, C.teal, C.orange][i2] }, g),
            h: h,
            val: TX(g, gx + i2 * 52 + 20, baseY - 8, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
            v: data[j][i2]
          });
        }
      }
      legend(g, [
        { c: C.blue, label: "0.3B" }, { c: C.teal, label: "1B" }, { c: C.orange, label: "2B" }
      ], 156, 560);
      var note = TX(g, 560, 200, "prior best X→En: 14.7 BLEU\n(+7.4 for XLS-R 2B)", { "font-size": 15, fill: C.dim });
      note.setAttribute("opacity", 0);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "0.3B avg BLEU" },
        { x: 480, c: C.teal, label: "1B avg BLEU" },
        { x: 780, c: C.blue, label: "2B avg BLEU" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < bars.length; k++) {
            var b = clamp(e * 1.5 - (k % 12) * 0.03, 0, 1);
            bars[k].rect.setAttribute("height", bars[k].h * b);
            bars[k].rect.setAttribute("y", baseY - bars[k].h * b);
            bars[k].val.setAttribute("y", baseY - bars[k].h * b - 8);
            bars[k].val.textContent = b > 0.7 ? bars[k].v.toFixed(1) : "";
          }
          note.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set([(13.2 * ease(clamp(e * 1.6 - 0.1, 0, 1))).toFixed(1),
                   (19.3 * ease(clamp(e * 1.6 - 0.3, 0, 1))).toFixed(1),
                   (22.1 * ease(clamp(e * 1.6 - 0.5, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ scene 5 — headline: new state of the art ============ */
  step("XLS-R: new state of the art on speech translation (2B) and strong results across spoken-language tasks (1B, 0.3B).",
    "+7.4 BLEU X→En (2B) · VoxPopuli WER 10.6 (1B) · CV PER 4.9 (2B) · LID 5.7% (0.3B)",
    function (g) {
      var tiles = [
        { big: "+7.4", unit: "BLEU", lab: "CoVoST-2 X→En avg", det: "14.7 → 22.1 vs prior best", c: C.orange },
        { big: "10.6", unit: "WER", lab: "VoxPopuli avg (14 langs)", det: "prior pretrained: 15.3", c: C.teal },
        { big: "4.9", unit: "PER", lab: "Common Voice, 1 h labels", det: "XLSR-53: 7.6", c: C.blue },
        { big: "5.7", unit: "% err", lab: "Language ID, 33 langs", det: "prior best: 6.7%", c: C.red }
      ];
      var cards = [], i;
      for (i = 0; i < 4; i++) {
        var x = 40 + (i % 2) * 450, y = 130 + Math.floor(i / 2) * 140;
        var card = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 420, height: 118, rx: 12, fill: "#131a22", stroke: C.line }, card);
        S("rect", { x: x, y: y, width: 6, height: 118, rx: 3, fill: tiles[i].c }, card);
        TX(card, x + 28, y + 52, tiles[i].big, { "font-size": 42, "font-weight": 800, fill: tiles[i].c });
        TX(card, x + 36 + tiles[i].big.length * 26, y + 52, tiles[i].unit, { "font-size": 18, fill: C.sub });
        TX(card, x + 28, y + 80, tiles[i].lab, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(card, x + 28, y + 102, tiles[i].det, { "font-size": 14, fill: C.dim });
        cards.push(card);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "BLEU gain, X→En" },
        { x: 480, c: C.teal, label: "VoxPopuli WER" },
        { x: 780, c: C.blue, label: "languages served" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var o = clamp(e * 1.8 - i2 * 0.25, 0, 1);
            cards[i2].setAttribute("opacity", o);
            cards[i2].setAttribute("transform", "translate(0 " + (1 - o) * 14 + ")");
          }
          ctr.set(["+" + (7.4 * ease(clamp(e * 1.6 - 0.2, 0, 1))).toFixed(1),
                   (15.3 - 4.7 * ease(clamp(e * 1.6 - 0.4, 0, 1))).toFixed(1),
                   Math.round(128 * ease(clamp(e * 1.5 - 0.3, 0, 1))) + ""]);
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
    TX(svg, 40, 54, "How XLS-R teaches one model 128 languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One recipe at scale: 436K unlabeled hours in 128 languages, up to 2B parameters.",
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
