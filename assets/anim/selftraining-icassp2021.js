/* Self-training & Pre-training are Complementary (ICASSP 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/selftraining-icassp2021.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  /* ============ scene 1 — the data budget ============ */
  step("The setup: 10 minutes of labeled speech vs 53.2k hours of unlabeled audio.",
    "10-min Librispeech subset (labels) · LV-60k = 53,200 h LibriVox unlabeled · ~7,000 languages",
    function (g) {
      TX(g, 60, 148, "labeled budget", { "font-size": 16, fill: C.sub });
      var b1 = S("rect", { x: 60, y: 158, width: 0, height: 24, rx: 4, fill: C.orange }, g);
      var l1 = TX(g, 82, 176, "10 minutes of transcripts", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      TX(g, 60, 222, "unlabeled pool", { "font-size": 16, fill: C.sub });
      var b2 = S("rect", { x: 60, y: 232, width: 0, height: 24, rx: 4, fill: C.teal }, g);
      var l2 = TX(g, 74, 250, "53,200 h of LibriVox audio — no transcripts", { "font-size": 15, fill: "#04231c", "font-weight": 700, opacity: 0 });
      TX(g, 60, 286, "bar lengths on a log scale — the true ratio is 319,200 : 1", { "font-size": 13, fill: C.dim });
      var cells = [], i;
      for (i = 0; i < 400; i++) {
        cells.push(S("rect", {
          x: 60 + (i % 40) * 9, y: 312 + Math.floor(i / 40) * 9, width: 5, height: 5, rx: 1,
          fill: C.slate, opacity: 0
        }, g));
      }
      TX(g, 452, 340, "~7,000 languages exist —", { "font-size": 15, fill: C.dim });
      TX(g, 452, 360, "most with no transcripts.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "minutes of labels" },
        { x: 480, c: C.teal, label: "hours unlabeled (LV-60k)" },
        { x: 780, c: C.blue, label: "languages, mostly untranscribed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          b1.setAttribute("width", 8 * e);
          l1.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          var e2 = ease(clamp((t - 0.25) / 0.4, 0, 1));
          b2.setAttribute("width", 760 * e2);
          l2.setAttribute("opacity", e2 > 0.85 ? 1 : 0);
          for (i2 = 0; i2 < 400; i2++) cells[i2].setAttribute("opacity", clamp(e2 * 900 - i2 * 2, 0, 0.85));
          ctr.set([e > 0.4 ? "10" : "—", e2 > 0.6 ? "53,200" : "—", e2 > 0.8 ? "~7,000" : "—"]);
        }
      };
    });

  /* ============ scene 2 — two routes over the same pool ============ */
  step("Two ways to exploit unlabeled audio — contrastive pre-training vs pseudo-labeling. Overlap, or stack?",
    "Pre-train: masked spans → pick the true unit among K=100 distractors · Pseudo-label: transcribe → retrain",
    function (g) {
      S("rect", { x: 50, y: 195, width: 150, height: 130, rx: 12, fill: "#1a222c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 125, 238, "unlabeled", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 125, 262, "53,200 h", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 125, 284, "LibriVox", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var A = S("g", { opacity: 0 }, g);
      S("path", { d: "M200 235 C 265 235 275 165 330 165", fill: "none", stroke: C.line, "stroke-width": 2 }, A);
      S("rect", { x: 330, y: 115, width: 400, height: 100, rx: 10, fill: "#1a222c", stroke: C.blue, "stroke-width": 2 }, A);
      TX(A, 348, 142, "Route 1 · contrastive pre-training", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      TX(A, 348, 164, "mask spans → predict true", { "font-size": 13, fill: C.sub });
      TX(A, 348, 182, "quantized unit among", { "font-size": 13, fill: C.sub });
      TX(A, 348, 202, "K = 100 distractors · 300M", { "font-size": 12, fill: C.dim });
      var bars = [], k;
      for (k = 0; k < 12; k++) {
        bars.push(S("rect", {
          x: 560 + k * 12, y: 150, width: 7, height: 14 + (k % 4) * 7, rx: 2,
          fill: (k === 5 || k === 6) ? C.slate : (k === 9 ? C.teal : C.blue), opacity: 0.75
        }, A));
      }
      TX(A, 560, 204, "masked ▨  target ✦", { "font-size": 11, fill: C.dim });

      var B = S("g", { opacity: 0 }, g);
      S("path", { d: "M200 285 C 265 285 275 355 330 355", fill: "none", stroke: C.line, "stroke-width": 2 }, B);
      S("rect", { x: 330, y: 305, width: 400, height: 100, rx: 10, fill: "#1a222c", stroke: C.orange, "stroke-width": 2 }, B);
      TX(B, 348, 332, "Route 2 · pseudo-labeling", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      TX(B, 348, 354, "transcribe unlabeled →", { "font-size": 13, fill: C.sub });
      TX(B, 348, 372, "synthetic text → retrain", { "font-size": 13, fill: C.sub });
      TX(B, 348, 392, "(one iteration, low cost)", { "font-size": 12, fill: C.dim });
      var chips = ["“calling all ships”", "“the sea was calm”"], c2;
      for (c2 = 0; c2 < 2; c2++) {
        S("rect", { x: 566, y: 330 + c2 * 30, width: 148, height: 24, rx: 6, fill: "#22303d", stroke: C.orange, "stroke-width": 1 }, B);
        TX(B, 576, 347 + c2 * 30, chips[c2], { "font-size": 12, fill: C.ink });
      }

      var Q = S("g", { opacity: 0 }, g);
      TX(Q, 830, 240, "?", { "font-size": 64, fill: C.violet, "text-anchor": "middle", "font-weight": 800 });
      TX(Q, 830, 282, "do the gains", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(Q, 830, 302, "overlap —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(Q, 830, 322, "or stack?", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var a = ease(clamp((t - 0.15) / 0.3, 0, 1));
          var b = ease(clamp((t - 0.45) / 0.3, 0, 1));
          var q = ease(clamp((t - 0.75) / 0.25, 0, 1));
          A.setAttribute("opacity", a);
          B.setAttribute("opacity", b);
          Q.setAttribute("opacity", q);
        }
      };
    });

  /* ============ scene 3 — the combined 4-stage pipeline ============ */
  step("The answer: run both. Pre-train, fine-tune, pseudo-label, retrain — the gains compose.",
    "1 pre-train unlabeled → 2 CTC fine-tune on 10 min → 3 pseudo-label unlabeled → 4 retrain on pseudo + real labels",
    function (g) {
      var boxes = [
        { t: "1 · Pre-train", inp: "input: 53,200 h unlabeled", ic: C.teal, s1: "wav2vec 2.0 Large", s2: "contrastive task", c: C.blue },
        { t: "2 · Fine-tune", inp: "input: 10 min labels", ic: C.orange, s1: "CTC + letter vocab", s2: "adapts to the language", c: C.orange },
        { t: "3 · Pseudo-label", inp: "input: 53,200 h unlabeled", ic: C.teal, s1: "beam 800 + 4-gram", s2: "→ 50-best → rescore", c: C.violet },
        { t: "4 · Retrain", inp: "input: pseudo + 10 min", ic: C.teal, s1: "train from scratch", s2: "or ctc fine-tune", c: C.teal }
      ];
      var grps = [], k;
      for (k = 0; k < 4; k++) {
        var bx = 50 + k * 225, bw = 195;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: 190, width: bw, height: 122, rx: 12, fill: "#1a222c", stroke: boxes[k].c, "stroke-width": 2 }, grp);
        TX(grp, bx + bw / 2, 214, boxes[k].inp, { "font-size": 11.5, fill: boxes[k].ic, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, bx + bw / 2, 244, boxes[k].t, { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, bx + bw / 2, 270, boxes[k].s1, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(grp, bx + bw / 2, 290, boxes[k].s2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (k < 3) {
          S("path", { d: "M" + (bx + bw) + " 251 L" + (bx + bw + 30) + " 251", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, grp);
          S("path", { d: "M" + (bx + bw + 24) + " 245 L" + (bx + bw + 32) + " 251 L" + (bx + bw + 24) + " 257 Z", fill: C.sub }, grp);
        }
        grps.push(grp);
      }
      TX(g, 50, 148, "One pipeline, two unlabeled-data tricks — pre-training (stage 1) and pseudo-labeling (stage 3).",
        { "font-size": 16, fill: C.sub });
      TX(g, 50, 356, "Teal inputs are the unlabeled audio; orange is the small labeled set.",
        { "font-size": 15, fill: C.dim });
      TX(g, 50, 384, "Result: ST beats pre-training alone at every labeled-data size, 10 min → 960 h (Table 1).",
        { "font-size": 15, fill: C.sub });
      /* pool strip: the same unlabeled audio is consumed twice */
      var pool = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 436, width: 860, height: 26, rx: 6, fill: "#12251f", stroke: C.teal, "stroke-width": 1.5 }, pool);
      TX(pool, 480, 454, "one unlabeled pool — 53,200 h — used twice: stage 1 pre-train · stage 3 pseudo-label",
        { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      S("path", { d: "M147 418 L147 436 M141 425 L147 417 L153 425", stroke: C.teal, "stroke-width": 2, fill: "none" }, pool);
      S("path", { d: "M597 418 L597 436 M591 425 L597 417 L603 425", stroke: C.teal, "stroke-width": 2, fill: "none" }, pool);
      return {
        update: function (t) {
          var e = ease(t), k2;
          for (k2 = 0; k2 < 4; k2++) {
            grps[k2].setAttribute("opacity", clamp(e * 5 - k2, 0, 1));
          }
          pool.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
        }
      };
    });

  /* ============ scene 4 — two-pass rescoring ============ */
  step("Making synthetic labels clean: beam-800 candidates are pruned to the 50-best, then the Transformer LM picks.",
    "Pass 1: beam 800 + 4-gram (PPL 150.3) → keep 50-best · Pass 2: Transformer LM rescore (PPL 49.2)",
    function (g) {
      var A = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 140, width: 260, height: 190, rx: 12, fill: "#1a222c", stroke: C.blue, "stroke-width": 2 }, A);
      TX(A, 185, 170, "Pass 1 · beam search", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(A, 185, 192, "model + Librispeech 4-gram", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(A, 185, 306, "800 candidates · PPL 150.3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cands = [], i;
      for (i = 0; i < 40; i++) {
        cands.push(S("rect", {
          x: 80 + i * 5.3, y: 210 + (i % 7) * 3, width: 2.6, height: 70 - (i % 7) * 6, rx: 1,
          fill: C.slate
        }, A));
      }
      var B = S("g", { opacity: 0 }, g);
      S("path", { d: "M315 235 L385 235", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, B);
      S("path", { d: "M379 229 L387 235 L379 241 Z", fill: C.sub }, B);
      S("rect", { x: 390, y: 185, width: 160, height: 100, rx: 12, fill: "#1a222c", stroke: C.violet, "stroke-width": 2 }, B);
      TX(B, 470, 215, "keep 50-best", { "font-size": 16, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(B, 470, 238, "prune the fan", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var keep = [], k;
      for (k = 0; k < 12; k++) {
        keep.push(S("rect", { x: 415 + k * 9.5, y: 252, width: 4, height: 20, rx: 1, fill: C.violet, opacity: 0.8 }, B));
      }
      var D = S("g", { opacity: 0 }, g);
      S("path", { d: "M550 235 L620 235", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, D);
      S("path", { d: "M614 229 L622 235 L614 241 Z", fill: C.sub }, D);
      S("rect", { x: 625, y: 140, width: 280, height: 190, rx: 12, fill: "#1a222c", stroke: C.teal, "stroke-width": 2 }, D);
      TX(D, 765, 170, "Pass 2 · LM rescoring", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(D, 765, 192, "Transformer LM, PPL 49.2", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 655, y: 212, width: 220, height: 64, rx: 8, fill: "#22303d", stroke: C.teal, "stroke-width": 1.5 }, D);
      TX(D, 765, 238, "“…the sea was calm…”", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-style": "italic" });
      TX(D, 765, 258, "one pseudo-label per clip", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(D, 765, 306, "cleanest wording wins", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 55, 372, "Label quality sets the retrained model's ceiling — a 3x better LM picks better text.",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "beam candidates (4-gram)" },
        { x: 480, c: C.violet, label: "kept for rescoring" },
        { x: 780, c: C.teal, label: "Transformer LM perplexity" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          A.setAttribute("opacity", clamp(e * 4, 0, 1));
          B.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          D.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          var fade = ease(clamp((t - 0.3) / 0.3, 0, 1));
          for (var i = 0; i < 40; i++) cands[i].setAttribute("opacity", 1 - fade * 0.75);
          for (var k = 0; k < 12; k++) keep[k].setAttribute("opacity", 0.25 + fade * 0.55);
          ctr.set([e > 0.3 ? "800" : "—", e > 0.55 ? "50" : "—", e > 0.8 ? "49.2" : "—"]);
        }
      };
    });

  /* ============ scene 5 — the LM gets distilled ============ */
  step("The bonus: pseudo-labels carry the labeling LM's knowledge — at inference the model needs no LM at all.",
    "Table 3 · test-other WER, 10 min labels, LV-60k: w2v2 −LM 38.7 → +ST (s2s) −LM 6.5 — an 83% relative reduction",
    function (g) {
      var data = [
        { name: "w2v2 + LM", v: 8.6, c: C.slate },
        { name: "w2v2 − LM", v: 38.7, c: C.red },
        { name: "+ST s2s − LM", v: 6.5, c: C.teal },
        { name: "+ST ctc − LM", v: 7.2, c: C.orange }
      ];
      var base = 340, sc = 200 / 38.7, bw = 110;
      var bars = [], labs = [], i;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < data.length; i++) {
        var x = 105 + i * 200;
        bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: data[i].c }, g));
        labs.push(TX(g, x + bw / 2, base - 12, "", { "font-size": 18, "font-weight": 800, fill: data[i].c, "text-anchor": "middle" }));
        TX(g, x + bw / 2, base + 26, data[i].name, {
          "font-size": 14, fill: i === 2 ? C.ink : C.dim, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400
        });
      }
      var ann = S("g", { opacity: 0 }, g);
      S("path", { d: "M360 124 C 445 86 535 110 568 300", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5" }, ann);
      TX(ann, 465, 106, "−83% relative", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 402, "The 4-gram/Transformer used to label is gone; its wording lives in the retrained acoustic model.",
        { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "w2v2 WER, no LM (test-other)" },
        { x: 480, c: C.teal, label: "+ST (s2s) WER, no LM" },
        { x: 780, c: C.blue, label: "relative reduction" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < data.length; i2++) {
            var on = clamp(e * 5 - i2, 0, 1);
            var h = data[i2].v * sc * on;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", base - h);
            labs[i2].setAttribute("opacity", on > 0.9 ? 1 : 0);
            labs[i2].textContent = data[i2].v;
            labs[i2].setAttribute("y", base - h - 10);
          }
          ann.setAttribute("opacity", clamp(e * 5 - 3.4, 0, 1));
          ctr.set([e > 0.4 ? "38.7" : "—", e > 0.65 ? "6.5" : "—", e > 0.85 ? "83%" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: 3.0 / 5.2 Librispeech test WER from 10 minutes of labels + 53.2k hours of unlabeled audio.",
    "Tables 1–2 · test clean/other: 10 min +ST (LV-60k) 3.0/5.2 · 960 h +ST s2s (LV-60k) 1.5/3.1",
    function (g) {
      var rows = [
        { label: "10 min · w2v2 (LV-60k)", v: 8.6, c: C.slate },
        { label: "10 min · + ST (LV-60k)", v: 5.2, c: C.teal },
        { label: "100 h · Noisy student (LS-860)", v: 8.6, c: C.slate },
        { label: "960 h · w2v2 (LV-60k)", v: 3.3, c: C.slate },
        { label: "960 h · + ST s2s (LV-60k)", v: 3.1, c: C.teal }
      ];
      var x0 = 360, sc = 440 / 8.6, y0 = 128, rh = 52, bh = 30;
      TX(g, 60, 108, "Librispeech test-other WER (lower is better)", { "font-size": 16, fill: C.sub });
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, x0 - 14, y + 21, rows[i].label, {
          "font-size": 14.5, fill: rows[i].c === C.teal ? C.ink : C.dim,
          "text-anchor": "end", "font-weight": rows[i].c === C.teal ? 700 : 400
        });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: bh, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, x0 + 10, y + 21, "", { "font-size": 16, "font-weight": 800, fill: rows[i].c === C.teal ? C.teal : C.sub }));
      }
      var badge = S("g", { opacity: 0 }, g);
      TX(badge, x0 + 5.2 * sc + 62, y0 + rh + 21, "test clean: 3.0", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 400, "960 h of labels a year earlier — from 10 minutes — and with no LM at inference.",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "test clean/other, 10 min labels" },
        { x: 480, c: C.orange, label: "minutes of labels" },
        { x: 780, c: C.blue, label: "hours of unlabeled audio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * 6 - i2, 0, 1);
            bars[i2].setAttribute("width", rows[i2].v * sc * on);
            vals[i2].setAttribute("opacity", on > 0.9 ? 1 : 0);
            vals[i2].textContent = rows[i2].v;
            vals[i2].setAttribute("x", x0 + rows[i2].v * sc * on + 10);
          }
          badge.setAttribute("opacity", clamp(e * 6 - 1.8, 0, 1));
          ctr.set([e > 0.85 ? "3.0/5.2" : "—", e > 0.4 ? "10" : "—", e > 0.6 ? "53,200" : "—"]);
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
    TX(svg, 40, 54, "How 10 minutes of labels became 960 hours", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pre-training and pseudo-labeling are complementary — run both on the same unlabeled audio.",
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