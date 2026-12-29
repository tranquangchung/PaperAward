/* Rare words in NMT (Luong et al., ACL 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/luong-rarewords-acl2015.js"></script>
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

  /* ============ scene 1 — the problem: one unk erases rare words ============ */
  step("The problem: a 40K-word vocabulary plus a single <unk> symbol cannot say \"écotaxe\" or \"Pont-de-Buis\" — the model prints unk, or drops the word entirely.",
    "WMT'14 En→Fr · 40K target vocab · 1.33 unknown words per test sentence on average",
    function (g) {
      TX(g, 60, 132, "English source (rare names are red):", { "font-size": 14, fill: C.sub });
      var en = ["The", "ecotax", "portico", "in", "Pont-de-Buis", ",", "was", "taken", "down"];
      var enOov = [1, 4];
      var chips = [], i;
      for (i = 0; i < en.length; i++) {
        var w = Math.max(46, en[i].length * 8.6 + 16);
        var x = (i === 0) ? 60 : chips[i - 1]._x + chips[i - 1]._w + 8;
        var oov = enOov.indexOf(i) >= 0;
        chips.push(chip(g, x, 144, w, 30, en[i], oov ? "#3d1522" : "#173049", oov ? C.red : C.blue, oov ? C.red : C.ink, 13));
        chips[i]._x = x; chips[i]._w = w;
      }
      TX(g, 60, 208, "Gold French:", { "font-size": 14, fill: C.sub });
      TX(g, 60, 232, "Le portique écotaxe de Pont-de-Buis, …, a été démonté jeudi matin", { "font-size": 16, fill: C.teal, "font-weight": 600 });
      TX(g, 60, 268, "Baseline NMT output:", { "font-size": 14, fill: C.sub });
      var out = ["Le", "unk", "de", "unk", "à", "unk", ",", "…", "a", "été", "pris"];
      var ocx = 60, ochips = [];
      for (i = 0; i < out.length; i++) {
        var uw = Math.max(40, out[i].length * 8.6 + 14);
        var isU = out[i] === "unk";
        ochips.push(chip(g, ocx, 280, uw, 30, out[i], isU ? "#3d1522" : "#1c242e", isU ? C.red : C.line, isU ? C.red : C.sub, 13));
        ocx += uw + 8;
      }
      var w1 = TX(g, 60, 348, "✕  \"écotaxe\", \"Pont-de-Buis\" → one shared <unk>: every rare word looks identical", { "font-size": 15, fill: C.red, opacity: 0 });
      var w2 = TX(g, 60, 376, "✕  1.33 unknown words per test sentence — small-vocab NMT bleeds quality on names & jargon", { "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "target vocab (words)" },
        { x: 480, c: C.red, label: "distinct <unk> symbols" },
        { x: 764, c: C.orange, label: "avg unknown words / sentence" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.2 - 0.9, 0, 1);
          w1.setAttribute("opacity", a);
          w2.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          ctr.hide(clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["40K", "1", "1.33"]);
        }
      };
    });

  /* ============ scene 2 — a word-level dictionary built from alignment ============ */
  step("Fix, part 1: align source and target words with a statistical aligner; word pairs aligned more than 100 times become a translation dictionary used to repair unk tokens.",
    "Berkeley aligner · pair kept only if aligned > 100 times · unseen words → identity translation",
    function (g) {
      TX(g, 60, 132, "Word alignments across the corpus (English → French):", { "font-size": 14, fill: C.sub });
      var src = ["The", "ecotax", "portico", "Pont-de-Buis", "jeudi"];
      var tgt = ["Le", "portique", "écotaxe", "Pont-de-Buis", "jeudi"];
      var sx = 70, tx = 560, i, ys = 168, yt = 320;
      var sc = [], tc = [];
      for (i = 0; i < src.length; i++) {
        sc.push(chip(g, sx, ys + i * 28, 150, 22, src[i], "#173049", C.blue, C.ink, 12));
        tc.push(chip(g, tx, yt + i * 28, 170, 22, tgt[i], "#123328", C.teal, C.ink, 12));
      }
      var pairs = [[0, 0], [1, 2], [2, 1], [3, 3], [4, 4]];
      var arcs = [];
      for (i = 0; i < pairs.length; i++) {
        var y1 = ys + pairs[i][0] * 28 + 11, y2 = yt + pairs[i][1] * 28 + 11;
        var p = S("path", { d: "M" + (sx + 150) + " " + y1 + " C " + (sx + 240) + " " + y1 + ", " + (tx - 90) + " " + y2 + ", " + tx + " " + y2,
          stroke: C.purple, fill: "none", "stroke-width": 1.4, opacity: 0 }, g);
        arcs.push(p);
      }
      var dict = S("rect", { x: 300, y: 196, width: 360, height: 150, rx: 8, fill: "#1a1526", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g);
      var dt1 = TX(g, 320, 224, "Dictionary (post-processing)", { "font-size": 15, fill: C.purple, "font-weight": 700, opacity: 0 });
      var dt2 = TX(g, 320, 250, "ecotax → écotaxe      (aligned many times)", { "font-size": 13, fill: C.ink, opacity: 0 });
      var dt3 = TX(g, 320, 274, "Pont-de-Buis → Pont-de-Buis   (identity)", { "font-size": 13, fill: C.ink, opacity: 0 });
      var dt4 = TX(g, 320, 298, "rule: count > 100 → keep · else drop", { "font-size": 13, fill: C.dim, opacity: 0 });
      var dt5 = TX(g, 320, 322, "unk not in dict → copy the source word as-is", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "alignments needed per pair" },
        { x: 480, c: C.purple, label: "fallback for unseen pairs" },
        { x: 764, c: C.teal, label: "extra training data needed" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var ai = 0; ai < arcs.length; ai++) arcs[ai].setAttribute("opacity", clamp(e * 2.4 - ai * 0.25, 0, 1) * 0.9);
          a = clamp(e * 2 - 1.1, 0, 1);
          dict.setAttribute("opacity", a);
          dt1.setAttribute("opacity", a); dt2.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          dt3.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
          dt4.setAttribute("opacity", clamp(e * 2.4 - 2.1, 0, 1));
          dt5.setAttribute("opacity", clamp(e * 2.4 - 2.4, 0, 1));
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["> 100", "identity", "none"]);
        }
      };
    });

  /* ============ scene 3 — three ways to mark an unknown word ============ */
  step("Fix, part 2: instead of one shared unk, give the model targeted symbols — Copyable reuses the source unk, PosAll inserts a position token after every word, PosUnk marks only unknown words with their offset.",
    "Source words outside the 40K vocab → one universal <unk> · d ∈ {−7…7} or ∅ · PosUnk wins on trainability",
    function (g) {
      TX(g, 60, 128, "Target sentence: \"Le portique écotaxe de Pont-de-Buis …\"", { "font-size": 14, fill: C.sub });
      var rows = [
        { y: 152, lab: "Copyable (§3.1)", col: C.blue,
          toks: ["Le", "portique", "unk₁", "de", "unk₂", "…"],
          unk: [2, 4], note: "unk token copied from the aligned source word; same symbol for every rare word" },
        { y: 232, lab: "PosAll (§3.2)", col: C.orange,
          toks: ["Le", "p₀", "portique", "p₀", "unk", "p₀", "de", "p₀", "unk", "p₀", "…"],
          unk: [4, 8], note: "position token p_d after EVERY word (d = −7…7) — target stream doubles, 2× slower updates" },
        { y: 312, lab: "PosUnk (§3.3)", col: C.teal,
          toks: ["Le", "portique", "unk₊₁", "de", "unk₊₂", "…"],
          unk: [2, 4], note: "only unknown words get unk_{pos_d}: the offset says WHICH source word caused it" }
      ];
      var ri, ti, groups = [];
      for (ri = 0; ri < rows.length; ri++) {
        var r = rows[ri];
        TX(g, 60, r.y + 16, r.lab, { "font-size": 14, fill: r.col, "font-weight": 700 });
        var cx = 250, grp = [];
        for (ti = 0; ti < r.toks.length; ti++) {
          var isU = r.unk.indexOf(ti) >= 0;
          var w = Math.max(38, r.toks[ti].length * 9 + 14);
          grp.push(chip(g, cx, r.y, w, 26, r.toks[ti], isU ? "#3d1522" : "#1c242e", isU ? r.col : C.line, isU ? r.col : C.sub, 12));
          cx += w + 6;
        }
        groups.push(grp);
      }
      var notes = [];
      for (ri = 0; ri < rows.length; ri++) {
        notes.push(TX(g, 250, rows[ri].y + 44, rows[ri].note, { "font-size": 12, fill: C.dim, opacity: 0 }));
      }
      var t1 = TX(g, 60, 392, "PosUnk > PosAll: shorter sequences train easier, and the offset still points at the culprit source word.", { "font-size": 15, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "target-stream factor (PosAll)" },
        { x: 480, c: C.teal, label: "offsets d kept (PosUnk)" },
        { x: 764, c: C.blue, label: "source unk symbols" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var gi = 0; gi < groups.length; gi++) {
            for (var gi2 = 0; gi2 < groups[gi].length; gi2++) {
              var o = clamp(e * 3 - gi * 0.7 - gi2 * 0.05, 0, 1);
              groups[gi][gi2].box.setAttribute("opacity", o);
              groups[gi][gi2].tx.setAttribute("opacity", o);
            }
            notes[gi].setAttribute("opacity", clamp(e * 2.4 - gi * 0.6 - 1.2, 0, 1));
          }
          t1.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["2×", "15", "1"]);
        }
      };
    });

  /* ============ scene 4 — training a deep LSTM on the same data ============ */
  step("The models: deep LSTMs (1000 cells, 1000-d embeddings), source words reversed, trained on 12M WMT'14 pairs — the rare-word tricks ride on this exact recipe.",
    "SGD, fixed lr 0.7 · minibatch 128 · grad-norm cap 5 · 8 epochs · 10–14 days on an 8-GPU machine",
    function (g) {
      TX(g, 60, 132, "Encoder (deep LSTM, reversed source) → context vector → Decoder (deep LSTM)", { "font-size": 14, fill: C.sub });
      var i, cells = [];
      for (i = 0; i < 5; i++) {
        cells.push(S("rect", { x: 90, y: 158 + i * 34, width: 90, height: 26, rx: 4, fill: "#173049", stroke: C.blue, "stroke-width": 1.2 }, g));
        TX(g, 135, 175 + i * 34, "LSTM", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        if (i < 4) S("path", { d: "M135 " + (184 + i * 34) + " L135 " + (192 + i * 34), stroke: C.dim, "stroke-width": 1.4 }, g);
      }
      var ctx = S("rect", { x: 250, y: 200, width: 120, height: 34, rx: 6, fill: "#241a33", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 310, 222, "c (context)", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      S("path", { d: "M180 217 L250 217", stroke: C.dim, "stroke-width": 1.6, "marker-end": "" }, g);
      for (i = 0; i < 5; i++) {
        cells.push(S("rect", { x: 440, y: 158 + i * 34, width: 90, height: 26, rx: 4, fill: "#123328", stroke: C.teal, "stroke-width": 1.2 }, g));
        TX(g, 485, 175 + i * 34, "LSTM", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        if (i < 4) S("path", { d: "M485 " + (184 + i * 34) + " L485 " + (192 + i * 34), stroke: C.dim, "stroke-width": 1.4 }, g);
      }
      S("path", { d: "M370 217 L440 217", stroke: C.dim, "stroke-width": 1.6 }, g);
      var f1 = TX(g, 90, 360, "1000 cells · 1000-d embeddings · 4 or 6 layers · source reversed", { "font-size": 14, fill: C.ink, opacity: 0 });
      var f2 = TX(g, 90, 386, "SGD lr 0.7 · batch 128 · clip grad-norm 5 · halve lr every 0.5 epoch after 5", { "font-size": 14, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "parallel training pairs" },
        { x: 480, c: C.blue, label: "training words (Fr + En)" },
        { x: 764, c: C.teal, label: "throughput, depth-6 (words/s)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          f1.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          f2.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
          ctr.hide(clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["12M", "652M", "5.4K"]);
        }
      };
    });

  /* ============ scene 5 — decoding: unk_{pos_d} points at the culprit ============ */
  step("At decode time the model emits unk_{pos_d}: the target word at position j aligns to source position i = j − d, so the subscript names the English word that was unknown.",
    "d ∈ {−7…7} or ∅ · unaligned → p_∅ · the dictionary then looks up each marked position",
    function (g) {
      TX(g, 60, 132, "Source:  The  ecotax  portico  in  Pont-de-Buis  …   (positions 1…5)", { "font-size": 14, fill: C.sub });
      var srcw = ["The", "ecotax", "portico", "Pont-de-Buis"];
      var sx = 60, i, sc = [];
      for (i = 0; i < srcw.length; i++) {
        var w = Math.max(44, srcw[i].length * 8.4 + 16);
        sc.push(chip(g, sx, 146, w, 28, srcw[i], "#173049", C.blue, C.ink, 12));
        TX(g, sx + w / 2, 192, String(i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        sx += w + 10;
      }
      TX(g, 60, 236, "Decoder stream (PosUnk):", { "font-size": 14, fill: C.sub });
      var dts = [
        { tok: "Le", d: "—" }, { tok: "portique", d: "—" },
        { tok: "unk₊₁", d: "d = +1 → src word 2 (ecotax)" },
        { tok: "de", d: "—" },
        { tok: "unk₊₂", d: "d = +2 → src word 4 (Pont-de-Buis)" }
      ];
      var dx = 60, dc = [];
      for (i = 0; i < dts.length; i++) {
        var isU = dts[i].tok.indexOf("unk") === 0;
        var dw = Math.max(46, dts[i].tok.length * 9.4 + 16);
        dc.push(chip(g, dx, 250, dw, 28, dts[i].tok, isU ? "#3d1522" : "#1c242e", isU ? C.red : C.line, isU ? C.red : C.sub, 12));
        dx += dw + 10;
      }
      var notes5 = [
        TX(g, 60, 314, "unk₊₁ → aligned to source position 2 → dictionary says: copy \"ecotax\" (→ écotax)", { "font-size": 14, fill: C.teal, opacity: 0 }),
        TX(g, 60, 340, "unk₊₂ → aligned to source position 4 → dictionary says: identity \"Pont-de-Buis\"", { "font-size": 14, fill: C.teal, opacity: 0 }),
        TX(g, 60, 366, "No alignment → plain p_∅ offset; the post-processor never guesses blindly.", { "font-size": 14, fill: C.dim, opacity: 0 })
      ];
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "offset rule" },
        { x: 480, c: C.teal, label: "BLEU gain, 4-layer 40K" },
        { x: 764, c: C.teal, label: "BLEU gain, 8-model ensemble" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var ni = 0; ni < notes5.length; ni++) notes5[ni].setAttribute("opacity", clamp(e * 2.4 - 0.9 - ni * 0.4, 0, 1));
          ctr.hide(clamp(e * 2 - 1.4, 0, 1));
          ctr.set(["i = j − d", "+2.3", "+2.8"]);
        }
      };
    });

  /* ============ scene 6 — headline: 37.5 BLEU, a new WMT'14 record ============ */
  step("Result: PosUnk lifts the 8-model ensemble from 35.6 to 37.5 BLEU — the first neural MT to beat the best WMT'14 contest system; the OOV-heavy subset gains +4.8.",
    "newstest2014, tokenized BLEU · 4-layer 40K: 29.5→31.8 · 6-layer 80K 36M: 31.5→33.1 · ensemble 40K: 34.1→36.9",
    function (g) {
      TX(g, 60, 130, "newstest2014 · tokenized BLEU (Table 1)", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "4-layer 40K", base: 29.5, with: 31.8, y: 156 },
        { lab: "6-layer 40K", base: 30.4, with: 32.7, y: 204 },
        { lab: "Ensemble 8 · 40K", base: 34.1, with: 36.9, y: 252 },
        { lab: "Ensemble 8 · 80K", base: 35.6, with: 37.5, y: 300 }
      ];
      var x0 = 250, scale = 14, i, pairs = [];
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 20, bars[i].lab, { "font-size": 13, fill: C.ink });
        var b1 = S("rect", { x: x0, y: bars[i].y, width: 0.001, height: 14, rx: 2, fill: "#3a4654" }, g);
        var t1 = TX(g, x0 + 6, bars[i].y + 11, "", { "font-size": 11, fill: C.sub });
        var b2 = S("rect", { x: x0, y: bars[i].y + 17, width: 0.001, height: 14, rx: 2, fill: C.teal }, g);
        var t2 = TX(g, x0 + 6, bars[i].y + 28, "", { "font-size": 11, fill: "#052e22", "font-weight": 700 });
        pairs.push({ b1: b1, b2: b2, t1: t1, t2: t2, d: bars[i] });
      }
      var sota = S("line", { x1: x0 + 37.0 * scale, y1: 146, x2: x0 + 37.0 * scale, y2: 336, stroke: C.yellow, "stroke-width": 1.4, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var sotaTx = TX(g, 915, 140, "37.0–37.2 = best WMT'14 systems before this paper", { "font-size": 12, fill: C.yellow, "text-anchor": "end", opacity: 0 });
      var win = TX(g, 60, 384, "37.5 BLEU — record: first NMT to outperform the WMT'14 contest winner (phrase-based SOTA).", { "font-size": 15, fill: C.ink, "font-weight": 600, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ensemble 80K with PosUnk" },
        { x: 480, c: C.orange, label: "gain on OOV-heavy sentences" },
        { x: 764, c: C.yellow, label: "previous best (SOTA)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var bi = 0; bi < pairs.length; bi++) {
            var p = pairs[bi], a = clamp(e * 2.6 - bi * 0.35, 0, 1);
            p.b1.setAttribute("width", Math.max(0.001, p.d.base * scale * a));
            p.t1.textContent = a > 0.6 ? p.d.base.toFixed(1) : "";
            p.b2.setAttribute("width", Math.max(0.001, p.d.with * scale * a));
            p.t2.textContent = a > 0.6 ? p.d.with.toFixed(1) : "";
          }
          sota.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          sotaTx.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          win.setAttribute("opacity", clamp(e * 2.2 - 1.8, 0, 1));
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["37.5", "+4.8", "37.2"]);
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
    TX(svg, 40, 54, "Neural MT forgot rare words — these fixes recall them", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Luong et al., ACL 2015 — dictionary repair + position-aware unk tokens reach a record 37.5 BLEU.", { "font-size": 16, fill: C.sub });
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