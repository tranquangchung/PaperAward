/* Multi-Way, Multilingual Neural Machine Translation with a Shared Attention Mechanism (NAACL 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/multiway-naacl2016.js"></script>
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
  /* ---------- scene 1: ten isolated pairs ---------- */
  step("Ten translation directions, ten isolated models",
    "WMT'15 setup (Table 1): every directed pair anchored on English",
    function (g) {
      TX(g, 60, 132, "THE TASK", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var t1 = TX(g, 60, 158, "Translate English with 5 languages - and back. 10 directed pairs:", { "font-size": 13, fill: C.ink, opacity: 0 }, g);
      var pairs = [["En→Fr", "38.85m"], ["En→Cs", "12.12m"], ["En→De", "4.15m"], ["En→Ru", "2.32m"], ["En→Fi", "2.03m"],
                   ["Fr→En", "38.85m"], ["Cs→En", "12.12m"], ["De→En", "4.15m"], ["Ru→En", "2.32m"], ["Fi→En", "2.03m"]];
      var chips = [], x = 60, y = 174;
      for (var i = 0; i < pairs.length; i++) {
        if (x + 148 > 900) { x = 60; y += 36; }
        var hi = pairs[i][0].indexOf("Fi") >= 0;
        chips.push(S("rect", { x: x, y: y, width: 136, height: 28, rx: 6, fill: "none", stroke: hi ? C.orange : C.line, opacity: 0 }, g));
        chips.push(TX(g, x + 10, y + 19, pairs[i][0] + "  " + pairs[i][1], { "font-size": 12, fill: hi ? C.orange : C.ink, "font-family": "monospace", opacity: 0 }, g));
        x += 150;
      }
      var u = TX(g, 60, 254, "sizes = sentence pairs (Table 1); the Finnish pairs are tiny: 2.03m", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      var hdr = TX(g, 60, 296, "THE NAIVE WAY", { "font-size": 13, fill: C.red, "font-weight": 700, opacity: 0 }, g);
      var n1 = TX(g, 60, 322, "train one seq2seq model per pair: 10 independent models, nothing shared", { "font-size": 12.5, fill: C.ink, opacity: 0 }, g);
      var n2 = TX(g, 60, 348, "each model carries its own attention block", { "font-size": 12.5, fill: C.ink, opacity: 0 }, g);
      var mono = S("rect", { x: 60, y: 362, width: 560, height: 32, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var mt = TX(g, 74, 383, "attention params:  L pairs  →  O(L²) growth, no transfer", { "font-size": 13, fill: C.orange, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g);
      var n3 = TX(g, 60, 424, "small pairs get no help: at 100k sentences En-Fi stalls", { "font-size": 12.5, fill: C.ink, opacity: 0 }, g);
      var n4 = TX(g, 60, 450, "at 2.03m pairs (Finnish), single models are already weak", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      return { update: function (t) {
        t1.setAttribute("opacity", clamp(t * 5, 0, 1));
        for (var i = 0; i < chips.length; i++) {
          var o = clamp((t - 0.06 - i * 0.02) * 5, 0, 1);
          chips[i].setAttribute("opacity", o);
        }
        u.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        hdr.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.46) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.52) * 4, 0, 1));
        mono.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        mt.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        n3.setAttribute("opacity", clamp((t - 0.74) * 4, 0, 1));
        n4.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
      } };
    });

  /* ---------- scene 2: towers + adapters ---------- */
  step("Every language keeps its own towers",
    "Section 3: one encoder per source language, one decoder per language, adapters bridge them",
    function (g) {
      TX(g, 60, 128, "ENCODERS - bidirectional GRUs, 1,000 units per direction", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      var langs = ["En", "Fr", "Cs", "De", "Ru", "Fi"];
      var enc = [], x = 60;
      for (var i = 0; i < langs.length; i++) {
        enc.push(S("rect", { x: x, y: 142, width: 128, height: 46, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
        enc.push(TX(g, x + 12, 162, "Encoder " + langs[i], { "font-size": 12.5, fill: C.ink, "font-weight": 700, opacity: 0 }, g));
        enc.push(TX(g, x + 12, 180, "h = [→h ; ←−h]", { "font-size": 11, fill: C.sub, "font-family": "monospace", opacity: 0 }, g));
        x += 146;
      }
      var bar = S("rect", { x: 60, y: 250, width: 840, height: 52, rx: 10, fill: "#12202b", stroke: C.blue, opacity: 0 }, g);
      var bl = TX(g, 80, 272, "ADAPTERS  →  ONE 1,200-D SHARED SPACE", { "font-size": 13.5, fill: C.blue, "font-weight": 700, opacity: 0 }, g);
      var bs = TX(g, 80, 292, "h̃ⁿ = φ(Wₙ·[→hₜ ; ←−hₜ] + bₙ)     z̃ᵐ = φ(zᵐₜ₋₁ , E[ỹₜ₋₁])", { "font-size": 12, fill: C.sub, "font-family": "monospace", opacity: 0 }, g);
      var arrows = [];
      for (var j = 0; j < langs.length; j++) {
        var ax = 124 + j * 146;
        arrows.push(S("line", { x1: ax, y1: 188, x2: ax, y2: 250, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        arrows.push(S("line", { x1: ax, y1: 302, x2: ax, y2: 334, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      }
      S("rect", { x: 56, y: 338, width: 500, height: 16, fill: "#0e1217" }, g);
      TX(g, 60, 350, "DECODERS - 1,000 GRUs + shared φ_init for the first state", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      var dec = [], dx = 60;
      for (var k = 0; k < langs.length; k++) {
        dec.push(S("rect", { x: dx, y: 356, width: 128, height: 40, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
        dec.push(TX(g, dx + 12, 381, "Decoder " + langs[k], { "font-size": 12.5, fill: C.ink, "font-weight": 700, opacity: 0 }, g));
        dx += 146;
      }
      var f1 = TX(g, 60, 432, "620-d embeddings feed every tower; each language can even differ in size", { "font-size": 12, fill: C.ink, opacity: 0 }, g);
      var f2 = TX(g, 60, 458, "adapters are the only per-language part of attention - towers stay local", { "font-size": 12, fill: C.sub, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < enc.length; i++) enc[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.012) * 5, 0, 1));
        bar.setAttribute("opacity", clamp((t - 0.28) * 4, 0, 1));
        bl.setAttribute("opacity", clamp((t - 0.32) * 4, 0, 1));
        bs.setAttribute("opacity", clamp((t - 0.38) * 4, 0, 1));
        for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp((t - 0.5 - j * 0.01) * 5, 0, 1));
        for (var k = 0; k < dec.length; k++) dec[k].setAttribute("opacity", clamp((t - 0.6 - k * 0.012) * 5, 0, 1));
        f1.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
        f2.setAttribute("opacity", clamp((t - 0.82) * 4, 0, 1));
      } };
    });

  /* ---------- scene 3: one shared scorer ---------- */
  step("One attention scorer serves all ten pairs",
    "Eq 2 + Sec 4: the same f_score weights score every (encoder n, decoder m) step",
    function (g) {
      TX(g, 60, 130, "WHAT IS SHARED: the scoring function - not the towers", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var inA = S("rect", { x: 60, y: 170, width: 250, height: 64, rx: 10, fill: "#141b23", stroke: C.teal, opacity: 0 }, g);
      var inAt = TX(g, 76, 196, "encoder n state", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }, g);
      var inAs = TX(g, 76, 220, "h̃ⁿₜ  (already adapted)", { "font-size": 12, fill: C.sub, "font-family": "monospace", opacity: 0 }, g);
      var inB = S("rect", { x: 60, y: 262, width: 250, height: 64, rx: 10, fill: "#141b23", stroke: C.teal, opacity: 0 }, g);
      var inBt = TX(g, 76, 288, "decoder m state + last word", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }, g);
      var inBs = TX(g, 76, 312, "z̃ᵐₜ₋₁ ,  E[ỹₘₜ₋₁]", { "font-size": 12, fill: C.sub, "font-family": "monospace", opacity: 0 }, g);
      var ln1 = S("line", { x1: 310, y1: 202, x2: 556, y2: 240, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var ln2 = S("line", { x1: 310, y1: 294, x2: 556, y2: 262, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var core = S("rect", { x: 560, y: 196, width: 300, height: 88, rx: 12, fill: "#12202b", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var coret = TX(g, 584, 228, "f_score", { "font-size": 17, fill: C.blue, "font-weight": 700, "font-family": "monospace", opacity: 0 }, g);
      var cores = TX(g, 584, 252, "ONE function, all 10 pairs", { "font-size": 12.5, fill: C.ink, opacity: 0 }, g);
      var cores2 = TX(g, 584, 272, "En→Fr scored exactly like Ru→En", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      var eq1 = TX(g, 60, 372, "eᵐⁿₜ,ᵢ = f_score(h̃ⁿₜ, z̃ᵐₜ₋₁, ỹᵐₜ₋₁)      α = softmaxᵢ eᵐⁿₜ,ᵢ", { "font-size": 13.5, fill: C.ink, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g);
      var eq2 = TX(g, 60, 400, "cᵐⁿₜ = Σᵢ αᵐⁿₜ,ᵢ hⁿᵢ   → shared f_adp → decoder m", { "font-size": 13.5, fill: C.ink, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g);
      var n1 = TX(g, 60, 442, "attention cost grows with LANGUAGES, not pairs: O(L), not O(L²)", { "font-size": 12.5, fill: C.orange, "font-weight": 700, opacity: 0 }, g);
      return { update: function (t) {
        inA.setAttribute("opacity", clamp(t * 5, 0, 1));
        inAt.setAttribute("opacity", clamp((t - 0.04) * 5, 0, 1));
        inAs.setAttribute("opacity", clamp((t - 0.08) * 5, 0, 1));
        inB.setAttribute("opacity", clamp((t - 0.14) * 5, 0, 1));
        inBt.setAttribute("opacity", clamp((t - 0.18) * 5, 0, 1));
        inBs.setAttribute("opacity", clamp((t - 0.22) * 5, 0, 1));
        ln1.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        ln2.setAttribute("opacity", clamp((t - 0.32) * 4, 0, 1));
        core.setAttribute("opacity", clamp((t - 0.36) * 4, 0, 1));
        coret.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        cores.setAttribute("opacity", clamp((t - 0.46) * 4, 0, 1));
        cores2.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
        eq1.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        eq2.setAttribute("opacity", clamp((t - 0.68) * 4, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
      } };
    });

  /* ---------- scene 4: training cycles the pairs ---------- */
  step("Training: one big model, cycled over pairs",
    "Section 3: every step trains one direction; the cycle repeats (Adam, lr 2e-4)",
    function (g) {
      TX(g, 60, 130, "ONE EPOCH = TRAINING CYCLE OVER ALL DIRECTIONS", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var boxes = ["Fi ⇆ En", "De ⇆ En", "Fr ⇆ En", "Cs ⇆ En", "Ru ⇆ En"];
      var bx = [], x = 70;
      for (var i = 0; i < boxes.length; i++) {
        bx.push(S("rect", { x: x, y: 160, width: 140, height: 52, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        bx.push(TX(g, x + 22, 192, boxes[i], { "font-size": 14, fill: C.ink, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        if (i < boxes.length - 1) bx.push(S("line", { x1: x + 140, y1: 186, x2: x + 166, y2: 186, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
        x += 166;
      }
      var loop = TX(g, 70, 240, "↺  repeat - the shared f_score / φ_init / f_adp keep their weights", { "font-size": 12, fill: C.sub, opacity: 0 }, g);
      var hl = S("rect", { x: 70, y: 160, width: 140, height: 52, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var rows = [
        ["objective", "L(θ) = (1/L) Σₗ Lˢ(Dₗ)(θ)   - average loss over all directions"],
        ["optimizer", "Adam, lr 2e-4    batch 80 sentences    ≤ 50 symbols"],
        ["stability", "gradient-norm clip 1    early stop on dev BLEU"],
        ["scale-out", "split across GPUs; shared attention duplicated per GPU"]
      ];
      var rr = [], y = 286;
      for (var j = 0; j < rows.length; j++) {
        rr.push(TX(g, 70, y, rows[j][0], { "font-size": 12.5, fill: C.blue, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        rr.push(TX(g, 210, y, rows[j][1], { "font-size": 12.5, fill: C.ink, "font-family": "monospace", opacity: 0 }, g));
        y += 30;
      }
      var note = TX(g, 70, 424, "no target-language token needed: the decoder pair you pick IS the language", { "font-size": 12, fill: C.orange, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < bx.length; i++) bx[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.015) * 5, 0, 1));
        loop.setAttribute("opacity", clamp((t - 0.24) * 4, 0, 1));
        hl.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        if (t > 0.3) {
          var phase = (t - 0.3) / 0.7 * 5;
          var idx = Math.min(4, Math.floor(phase));
          var frac = clamp((phase - idx - 0.7) * 5, 0, 1);
          hl.setAttribute("x", 70 + Math.min(4, idx + frac) * 166);
        }
        for (var j = 0; j < rr.length; j++) rr[j].setAttribute("opacity", clamp((t - 0.34 - j * 0.05) * 4, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.84) * 4, 0, 1));
      } };
    });

  /* ---------- scene 5: low-resource results ---------- */
  step("Small corpora: sharing is the whole story",
    "Table 2 (test BLEU): Multi-way vs a single-pair model at equal, tiny data budgets",
    function (g) {
      TX(g, 60, 130, "TEST BLEU  -  SINGLE (dim)  vs  MULTI-WAY (teal)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var groups = [
        { name: "En→Fi   100k sentences", s: 3.96, m: 5.17 },
        { name: "En→Fi   800k sentences", s: 9.96, m: 12.73 },
        { name: "De→En   210k sentences", s: 13.20, m: 16.26 }
      ];
      var bars = [], labs = [], y = 168;
      for (var i = 0; i < groups.length; i++) {
        var gg = groups[i];
        labs.push(TX(g, 60, y + 4, gg.name, { "font-size": 13, fill: C.ink, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        bars.push({ el: S("rect", { x: 320, y: y - 10, width: 0, height: 20, rx: 4, fill: "none", stroke: C.dim, opacity: 0 }, g), w: gg.s * 26, t0: 0.08 + i * 0.1 });
        bars.push({ el: S("rect", { x: 320, y: y + 14, width: 0, height: 20, rx: 4, fill: C.teal, opacity: 0 }, g), w: gg.m * 26, t0: 0.12 + i * 0.1 });
        labs.push(TX(g, 320 + gg.s * 26 + 8, y + 5, gg.s.toFixed(2), { "font-size": 12, fill: C.sub, "font-family": "monospace", opacity: 0 }, g));
        labs.push(TX(g, 320 + gg.m * 26 + 8, y + 29, gg.m.toFixed(2), { "font-size": 12, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        y += 78;
      }
      var n1 = TX(g, 60, 412, "not the data trick: Single+DF (duplicated sentences) scores 3.99 - barely above Single's 3.96", { "font-size": 12.5, fill: C.ink, opacity: 0 }, g);
      var n2 = TX(g, 60, 440, "the gain comes from training on all ten directions at once", { "font-size": 12.5, fill: C.orange, "font-weight": 700, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < labs.length; i++) labs[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.02) * 4, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          var b = bars[j];
          b.el.setAttribute("opacity", clamp((t - b.t0) * 4, 0, 1));
          b.el.setAttribute("width", b.w * clamp((t - b.t0) * 3, 0, 1));
        }
        n1.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("At full scale: better BLEU and likelihood, half the parameters",
    "Table 3: WMT'15 test set - single-pair models vs the multi-way model",
    function (g) {
      TX(g, 60, 130, "TEST BLEU, FOREIGN → ENGLISH   (Single → Multi-way)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rows = [["Fr→En", "27.94", "28.06"], ["Cs→En", "20.32", "20.57"], ["De→En", "24.00", "24.20"], ["Ru→En", "22.44", "23.44"], ["Fi→En", "12.24", "12.61"]];
      var rr = [], y = 168;
      for (var i = 0; i < rows.length; i++) {
        rr.push(TX(g, 70, y, rows[i][0], { "font-size": 14, fill: C.ink, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        rr.push(TX(g, 200, y, rows[i][1], { "font-size": 14, fill: C.sub, "font-family": "monospace", opacity: 0 }, g));
        rr.push(TX(g, 280, y, "→", { "font-size": 14, fill: C.dim, "font-family": "monospace", opacity: 0 }, g));
        rr.push(TX(g, 320, y, rows[i][2], { "font-size": 14, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g));
        y += 32;
      }
      var panel = S("rect", { x: 560, y: 156, width: 340, height: 150, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var p1 = TX(g, 580, 186, "avg log-probability:", { "font-size": 12.5, fill: C.sub, opacity: 0 }, g);
      var p2 = TX(g, 580, 210, "better on 7 of 10 test directions", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 }, g);
      var p3 = TX(g, 580, 240, "Fi→En   −88.66 → −71.26", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", opacity: 0 }, g);
      var p4 = TX(g, 580, 264, "Ru→En   −60.65 → −54.49", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", opacity: 0 }, g);
      var banner = S("rect", { x: 60, y: 372, width: 840, height: 76, rx: 12, fill: "#12202b", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var b1 = TX(g, 84, 404, "ONE shared attention  →  ~HALF the parameters of 10 separate models", { "font-size": 15.5, fill: C.blue, "font-weight": 700, opacity: 0 }, g);
      var b2 = TX(g, 84, 432, "and parameters grow O(L) with languages, not O(L²) with pairs", { "font-size": 12.5, fill: C.sub, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < rr.length; i++) rr[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.012) * 5, 0, 1));
        panel.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        p1.setAttribute("opacity", clamp((t - 0.44) * 4, 0, 1));
        p2.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        p3.setAttribute("opacity", clamp((t - 0.56) * 4, 0, 1));
        p4.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        banner.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        b1.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
        b2.setAttribute("opacity", clamp((t - 0.82) * 4, 0, 1));
      } };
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
TX(svg, 40, 54, "Multi-Way, Multilingual Neural Machine Translation with a Shared Attention Mechanism", { "font-size": 21, fill: C.ink });
    TX(svg, 40, 84, "Firat, Cho & Bengio - NAACL 2016 - one shared attention for ten WMT'15 pairs, O(L) parameters", { "font-size": 15, fill: C.sub });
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
