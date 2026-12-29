/* LIAR: a fine-grained benchmark for fake news detection (Wang, ACL 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wang-liar-acl2017.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* token chip helper: rounded rect + label, returns {box, tx} */
  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }

  /* ============ scene 1 — the dataset: 12,836 labeled statements ============ */
  step("Before this paper, fake-news research had almost no data: 221 statements (Vlachos & Riedel) or 300 (Emergent). LIAR scrapes 12,836 short political statements from PolitiFact.com, each already fact-checked.",
    "PolitiFact.com · statements from ~2007–2016 · avg 17.9 tokens · train / dev / test = 10,269 / 1,284 / 1,283",
    function (g) {
      TX(g, 60, 128, "Fake-news datasets before LIAR:", { "font-size": 14, fill: C.sub });
      var prior = [
        { lab: "Vlachos & Riedel (sem. eval)", n: "221 statements", y: 150 },
        { lab: "Emergent (2016)", n: "300 statements", y: 182 }
      ];
      var i, pr = [];
      for (i = 0; i < prior.length; i++) {
        TX(g, 60, prior[i].y + 18, prior[i].lab, { "font-size": 14, fill: C.ink });
        pr.push(TX(g, 330, prior[i].y + 18, prior[i].n, { "font-size": 14, fill: C.red, "font-weight": 700 }));
      }
      var arrow = S("path", { d: "M 60 226 L 60 240 L 900 240 L 900 226", stroke: C.line, fill: "none", "stroke-width": 1.2 }, g);
      var liar = S("rect", { x: 60, y: 256, width: 840, height: 64, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
      var lt1 = TX(g, 80, 282, "LIAR (this paper) — 12,836 short statements, every one with a PolitiFact truth label", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      var lt2 = TX(g, 80, 306, "statement text + speaker metadata + context history, pulled from the public PolitiFact API", { "font-size": 13, fill: C.sub, opacity: 0 });
      var rowLab = TX(g, 60, 350, "Each row:", { "font-size": 14, fill: C.sub });
      var cells = [
        { lab: "\"…one short claim…\"", col: C.blue, x: 60, w: 200 },
        { lab: "state / party / subject", col: C.purple, x: 283, w: 210 },
        { lab: "speaker + prior statements", col: C.orange, x: 516, w: 230 },
        { lab: "label (6 tiers)", col: C.teal, x: 769, w: 130 }
      ];
      var cc = [];
      for (i = 0; i < cells.length; i++) {
        cc.push(chip(g, cells[i].x, 362, cells[i].w, 28, cells[i].lab, "#173049", cells[i].col, C.ink, 12));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "labeled statements" },
        { x: 480, c: C.teal, label: "avg tokens per statement" },
        { x: 764, c: C.blue, label: "label tiers (fine-grained)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2 - 0.6, 0, 1);
          liar.setAttribute("opacity", a);
          lt1.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          lt2.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          for (var ci = 0; ci < cc.length; ci++) cc[ci].box.setAttribute("opacity", clamp(e * 2.8 - 1.2 - ci * 0.15, 0, 1));
          ctr.hide(clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["12,836", "17.9", "6"]);
        }
      };
    });

  /* ============ scene 2 — six shades of false ============ */
  step("The twist: truth is not binary. PolitiFact's six-tier scale keeps the grays — a statement can be pants-fire, barely-true, or mostly-true. Agreement with re-annotators over 200 sampled reports: Cohen's kappa 0.82.",
    "1,050 pants-fire cases · 2,063–2,638 per other tier · merged: full-flop→false, half-flip→half-true, no-flip→true",
    function (g) {
      TX(g, 60, 130, "One statement can land anywhere on this scale:", { "font-size": 14, fill: C.sub });
      var tiers = [
        { lab: "pants-fire", fill: "#3d1522", stroke: C.red, txt: C.red },
        { lab: "false", fill: "#3a1c28", stroke: "#e8705f", txt: "#e8705f" },
        { lab: "barely-true", fill: "#33241d", stroke: C.orange, txt: C.orange },
        { lab: "half-true", fill: "#2b2a1a", stroke: C.yellow, txt: C.yellow },
        { lab: "mostly-true", fill: "#16301f", stroke: "#7ddc8a", txt: "#7ddc8a" },
        { lab: "true", fill: "#123328", stroke: C.teal, txt: C.teal }
      ];
      var x = 60, i, cs = [];
      for (i = 0; i < tiers.length; i++) {
        cs.push(chip(g, x, 150, 138, 46, tiers[i].lab, tiers[i].fill, tiers[i].stroke, tiers[i].txt, 14));
        if (i < 5) S("line", { x1: x + 138, y1: 173, x2: x + 146, y2: 173, stroke: C.line, "stroke-width": 2 }, g);
        x += 146;
      }
      TX(g, 60, 222, "pants-fire: 1,050 statements · every other tier: 2,063–2,638 (relatively well-balanced)", { "font-size": 13, fill: C.dim });
      var w1 = TX(g, 60, 246, "✕  binary true/false throws away exactly the interesting cases (\"half-true\" spin)", { "font-size": 15, fill: C.red, opacity: 0 });
      var w2 = TX(g, 60, 274, "✓  six ordered tiers = a harder, more informative classification task", { "font-size": 15, fill: C.teal, opacity: 0 });
      var stat = S("rect", { x: 60, y: 300, width: 840, height: 92, rx: 8, fill: "#1a1526", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g);
      var st1 = TX(g, 80, 328, "Quality control: 200 sampled reports re-labeled → Cohen's κ = 0.82", { "font-size": 14, fill: C.purple, "font-weight": 700, opacity: 0 });
      var st2 = TX(g, 80, 352, "Speakers: 5,687 Republican · 4,150 Democrat · 2,185 none-of-the-above rows", { "font-size": 13, fill: C.ink, opacity: 0 });
      var st3 = TX(g, 80, 374, "Top subjects: economy, health-care, taxes, federal-budget, education…", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "pants-fire statements" },
        { x: 480, c: C.purple, label: "Cohen's kappa (labels)" },
        { x: 764, c: C.teal, label: "label tiers" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var ci = 0; ci < cs.length; ci++) cs[ci].box.setAttribute("opacity", clamp(e * 2.2 - ci * 0.12, 0, 1));
          w1.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          w2.setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          a = clamp(e * 2 - 1.4, 0, 1);
          stat.setAttribute("opacity", a);
          st1.setAttribute("opacity", a);
          st2.setAttribute("opacity", clamp(e * 3.2 - 1.9, 0, 1));
          st3.setAttribute("opacity", clamp(e * 3.2 - 2.2, 0, 1));
          ctr.hide(clamp(e * 2 - 1.8, 0, 1));
          ctr.set(["1,050", "0.82", "6"]);
        }
      };
    });

  /* ============ scene 3 — text branch: CNN over word2vec embeddings ============ */
  step("Text branch: each statement becomes a sequence of 300-d word2vec embeddings (Google News vectors, fine-tuned), a CNN slides filters of size 2, 3 and 4 words across it, and max-pooling keeps the strongest signal per filter.",
    "Kim (2014) CNN · 300-d embeddings warm-started from word2vec · filters (2, 3, 4) × 128 each",
    function (g) {
      TX(g, 60, 126, "\"…the statement…\"  →  word embeddings (300-d, Google News word2vec):", { "font-size": 14, fill: C.sub });
      var toks = ["the", "state", "created", "jobs", "…"];
      var i, tc = [];
      for (i = 0; i < toks.length; i++) {
        tc.push(chip(g, 70 + i * 150, 140, 128, 28, toks[i], "#173049", C.blue, C.ink, 13));
      }
      /* embedding grid */
      var emb = S("rect", { x: 70, y: 188, width: 720, height: 30, rx: 4, fill: "#10233a", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g);
      var embTx = TX(g, 430, 208, "E ∈ ℝ^(seq × 300)  — one 300-d vector per token, warm-started", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      /* conv windows */
      var sizes = [
        { n: 2, lab: "filter 2 × 128 → one number per position", col: C.teal, y: 250 },
        { n: 3, lab: "filter 3 × 128 → one number per position", col: C.orange, y: 296 },
        { n: 4, lab: "filter 4 × 128 → one number per position", col: C.purple, y: 342 }
      ];
      var wins = [];
      for (i = 0; i < sizes.length; i++) {
        var w = sizes[i].n * 150 - 22;
        var wr = S("rect", { x: 70, y: sizes[i].y, width: w, height: 30, rx: 5, fill: "none", stroke: sizes[i].col, "stroke-width": 1.6, opacity: 0 }, g);
        var wt = TX(g, 84, sizes[i].y + 20, sizes[i].lab, { "font-size": 13, fill: sizes[i].col, opacity: 0 });
        wins.push({ r: wr, t: wt });
      }
      var poolTx = TX(g, 60, 400, "max-pooling over the whole sequence  →  text vector (128 × 3 numbers)", { "font-size": 15, fill: C.teal, "font-weight": 600, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "embedding dims (word2vec)" },
        { x: 480, c: C.teal, label: "filters per filter-size group" },
        { x: 764, c: C.orange, label: "filter sizes (words)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.4 - 0.5, 0, 1);
          emb.setAttribute("opacity", a); embTx.setAttribute("opacity", a);
          for (var wi = 0; wi < wins.length; wi++) {
            var wo = clamp(e * 3.4 - 1.0 - wi * 0.5, 0, 1);
            wins[wi].r.setAttribute("opacity", wo);
            wins[wi].t.setAttribute("opacity", wo);
          }
          poolTx.setAttribute("opacity", clamp(e * 3.4 - 2.2, 0, 1));
          ctr.hide(clamp(e * 2 - 1.7, 0, 1));
          ctr.set(["300", "128", "2·3·4"]);
        }
      };
    });

  /* ============ scene 4 — meta-data branch: who said it, where, about what ============ */
  step("Meta-data branch: a statement does not float free — its state, party, subject, speaker and history are embedded (randomly initialized, learned from scratch), run through conv filters of size 3 and 8, pooled, and read by a Bi-LSTM over the metadata sequence.",
    "random-init embeddings · conv filter sizes {3, 8} × 10 filters · max-pool → Bi-LSTM",
    function (g) {
      TX(g, 60, 126, "Meta-data streams attached to every statement:", { "font-size": 14, fill: C.sub });
      var streams = [
        { lab: "state", y: 150 }, { lab: "party", y: 180 }, { lab: "subject", y: 210 },
        { lab: "speaker", y: 240 }, { lab: "context + history", y: 270 }
      ];
      var i, sc = [];
      for (i = 0; i < streams.length; i++) {
        sc.push(chip(g, 70, streams[i].y, 190, 24, streams[i].lab, "#241a2e", C.purple, C.ink, 12));
      }
      var e1 = S("rect", { x: 310, y: 150, width: 250, height: 144, rx: 8, fill: "#1a1526", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g);
      var e1t1 = TX(g, 330, 180, "embeddings (random init)", { "font-size": 14, fill: C.purple, "font-weight": 700, opacity: 0 });
      var e1t2 = TX(g, 330, 204, "one-hot / categorical /", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e1t3 = TX(g, 330, 222, "continuous values → dense", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e1t4 = TX(g, 330, 240, "vectors, learned jointly", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e1t5 = TX(g, 330, 270, "conv: sizes {3, 8} × 10 filters", { "font-size": 13, fill: C.ink, opacity: 0 });
      var e1t6 = TX(g, 330, 288, "→ max-pooling", { "font-size": 13, fill: C.ink, opacity: 0 });
      var arr1 = S("path", { d: "M 270 222 L 300 222", stroke: C.line, "stroke-width": 2 }, g);
      var arr2 = S("path", { d: "M 570 222 L 610 222", stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var bl = S("rect", { x: 620, y: 180, width: 270, height: 84, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
      var blt1 = TX(g, 645, 210, "Bi-LSTM", { "font-size": 16, fill: C.teal, "font-weight": 800, opacity: 0 });
      var blt2 = TX(g, 645, 234, "reads the sequence of pooled", { "font-size": 12, fill: C.sub, opacity: 0 });
      var blt3 = TX(g, 645, 252, "meta-data tokens in order", { "font-size": 12, fill: C.sub, opacity: 0 });
      var why = TX(g, 60, 344, "Why? The same words mean different things from different speakers, states, and histories —",
        { "font-size": 15, fill: C.orange, opacity: 0 });
      var why2 = TX(g, 60, 366, "context is signal, not noise.",
        { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "meta-data streams" },
        { x: 480, c: C.purple, label: "conv filter sizes" },
        { x: 764, c: C.teal, label: "sequence model on meta-data" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2 - 0.5, 0, 1);
          e1.setAttribute("opacity", a);
          e1t1.setAttribute("opacity", a);
          e1t2.setAttribute("opacity", clamp(e * 3.2 - 1.1, 0, 1));
          e1t3.setAttribute("opacity", clamp(e * 3.2 - 1.3, 0, 1));
          e1t4.setAttribute("opacity", clamp(e * 3.2 - 1.5, 0, 1));
          e1t5.setAttribute("opacity", clamp(e * 3.2 - 1.8, 0, 1));
          e1t6.setAttribute("opacity", clamp(e * 3.2 - 2.0, 0, 1));
          a = clamp(e * 3.2 - 2.1, 0, 1);
          arr2.setAttribute("opacity", a);
          bl.setAttribute("opacity", a);
          blt1.setAttribute("opacity", a);
          blt2.setAttribute("opacity", clamp(e * 3.2 - 2.0, 0, 1));
          blt3.setAttribute("opacity", clamp(e * 3.2 - 2.2, 0, 1));
          why.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          why2.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
          ctr.hide(clamp(e * 2 - 1.7, 0, 1));
          ctr.set(["5", "{3, 8}", "Bi-LSTM"]);
        }
      };
    });

  /* ============ scene 5 — fusion: one vector, six answers ============ */
  step("Fusion: the text vector and the meta-data vector are concatenated, fed through a fully-connected layer, and a softmax turns the result into six probabilities — one per truthfulness tier. Trained with heavy dropout (0.5 and 0.8) for 5 epochs.",
    "concat → FC → softmax(6) · dropout keep 0.8 (text) / 0.5 (meta-data) · batch 64 · 5 epochs",
    function (g) {
      var tb = S("rect", { x: 90, y: 160, width: 230, height: 56, rx: 8, fill: "#10233a", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 205, 184, "text vector", { "font-size": 15, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 205, 204, "CNN max-pooled (scene 3)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var mb = S("rect", { x: 90, y: 240, width: 230, height: 56, rx: 8, fill: "#1a1526", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 205, 264, "meta-data vector", { "font-size": 15, fill: C.purple, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 205, 284, "conv-pool + Bi-LSTM (scene 4)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a1 = S("path", { d: "M 320 188 C 380 188, 380 220, 430 220", stroke: C.line, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var a2 = S("path", { d: "M 320 268 C 380 268, 380 236, 430 236", stroke: C.line, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var cat = chip(g, 430, 196, 130, 64, "concat", "#173049", C.teal, C.ink, 15);
      var a3 = S("path", { d: "M 560 228 L 610 228", stroke: C.line, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var fc = chip(g, 610, 196, 90, 64, "FC", "#173049", C.teal, C.ink, 15);
      var a4 = S("path", { d: "M 700 228 L 740 228", stroke: C.line, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var sm = chip(g, 740, 196, 160, 64, "softmax × 6", "#123328", C.teal, C.teal, 15);
      var outs = [
        { lab: "pants-fire", col: C.red }, { lab: "false", col: "#e8705f" },
        { lab: "barely-true", col: C.orange }, { lab: "half-true", col: C.yellow },
        { lab: "mostly-true", col: "#7ddc8a" }, { lab: "true", col: C.teal }
      ];
      var ob = [];
      for (var i = 0; i < outs.length; i++) {
        var or_ = S("rect", { x: 300 + i * 105, y: 330, width: 95, height: 26, rx: 4, fill: "#1c242e", stroke: outs[i].col, "stroke-width": 1.2, opacity: 0 }, g);
        var ot = TX(g, 347 + i * 105, 347, outs[i].lab, { "font-size": 11, fill: outs[i].col, "text-anchor": "middle", opacity: 0 });
        ob.push({ r: or_, t: ot });
      }
      var fan = S("path", { d: "M 820 260 L 820 300 L 347 300 L 347 328 M 820 300 L 872 328", stroke: C.line, "stroke-width": 1.2, fill: "none", opacity: 0 }, g);
      var note = TX(g, 60, 396, "Dropout everywhere: keep 0.8 in the text model, 0.5 in the meta-data model — small data, big regularizer.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "output classes" },
        { x: 480, c: C.orange, label: "training epochs" },
        { x: 764, c: C.blue, label: "batch size" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.6 - 0.6, 0, 1);
          a1.setAttribute("opacity", a); a2.setAttribute("opacity", a); a3.setAttribute("opacity", a); a4.setAttribute("opacity", a);
          for (var i = 0; i < ob.length; i++) {
            var o = clamp(e * 4 - 1.6 - i * 0.25, 0, 1);
            ob[i].r.setAttribute("opacity", o);
            ob[i].t.setAttribute("opacity", o);
          }
          fan.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
          ctr.hide(clamp(e * 2 - 1.9, 0, 1));
          ctr.set(["6", "5", "64"]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 2, six-class test accuracy ============ */
  step("The headline result (Table 2, test split): the best text-only model is the CNN at 0.270; adding all meta-data (Text+All) reaches 0.274 — every baseline, even Bi-LSTM, sits below. On a six-way scale, 27% is real signal, not luck.",
    "LIAR test set · accuracy (≈ macro-F on 6 classes) · Majority 0.208 · chance on 6 tiers ≈ 0.167",
    function (g) {
      TX(g, 60, 130, "LIAR test accuracy (Table 2, Valid./Test. → Test shown):", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "Majority class", v: 0.208, col: "#3a4654", y: 158 },
        { lab: "Bi-LSTM", v: 0.233, col: "#5b6b7d", y: 202 },
        { lab: "Log. regression", v: 0.247, col: "#7d8ea1", y: 246 },
        { lab: "SVM (LibShortText)", v: 0.255, col: "#93a5b8", y: 290 },
        { lab: "CNN (text only)", v: 0.270, col: C.blue, y: 334 },
        { lab: "Text + All meta-data", v: 0.274, col: C.teal, y: 378 }
      ];
      var x0 = 280, scale = 1900, i, rows = [];
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 20, bars[i].lab, { "font-size": 13, fill: C.ink });
        var b = S("rect", { x: x0, y: bars[i].y, width: 0.001, height: 26, rx: 3, fill: bars[i].col }, g);
        var t = TX(g, x0 + 8, bars[i].y + 18, "", { "font-size": 13, fill: C.bg, "font-weight": 700 });
        rows.push({ b: b, t: t, d: bars[i] });
      }
      var ch = S("line", { x1: x0 + 0.167 * scale, y1: 148, x2: x0 + 0.167 * scale, y2: 412, stroke: C.yellow, "stroke-width": 1.4, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var chTx = TX(g, x0 + 0.167 * scale + 8, 144, "chance ≈ 0.167 (1 of 6 tiers)", { "font-size": 12, fill: C.yellow, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best test accuracy (Text+All)" },
        { x: 480, c: C.blue, label: "best text-only (CNN)" },
        { x: 764, c: C.yellow, label: "chance (6 tiers)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var bi = 0; bi < rows.length; bi++) {
            var r = rows[bi], a = clamp(e * 2.4 - bi * 0.28, 0, 1);
            r.b.setAttribute("width", Math.max(0.001, r.d.v * scale * a));
            r.t.textContent = a > 0.7 ? r.d.v.toFixed(3) : "";
          }
          ch.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          chTx.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          ctr.hide(clamp(e * 2 - 1.7, 0, 1));
          ctr.set(["0.274", "0.270", "0.167"]);
        }
      };
    });

  /* ============ player ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Is that statement true? Six shades of false", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang, ACL 2017 — 12,836 PolitiFact statements and a hybrid CNN reach 27.4% test accuracy.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;";
    root.appendChild(ctl);
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var btns = [bPrev, bPlay, bNext];
    for (var bi = 0; bi < btns.length; bi++) { btns[bi].className = "pwa-btn"; ctl.appendChild(btns[bi]); }
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap;";
    ctl.appendChild(indTx);

    var style = document.createElement("style");
    style.textContent = ".pwa-ctl button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #2b3644;background:#161d26;color:#eef3f8;font-size:14px;cursor:pointer;font-family:inherit;}.pwa-ctl button:hover{background:#1d2733;}";
    root.appendChild(style);

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = new URLSearchParams(location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (qStep >= 1 && qStep <= STEPS.length) { idx = qStep - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();