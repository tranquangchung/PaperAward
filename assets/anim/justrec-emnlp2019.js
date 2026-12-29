/* Justifying Recommendations using Distantly-Labeled Reviews and Fine-Grained Aspects (Ni, Li, McAuley — EMNLP-IJCNLP 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/justrec-emnlp2019.js"></script>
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
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fade-list helper: items [[el, t0, t1], ...] -> update(t) */
  function fades(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it[0].setAttribute("opacity", clamp((t - it[1]) / (it[2] - it[1]), 0, 1));
      }
    };
  }

  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "marker-end": "url(#mArr)" }, parent);
  }
  function box(parent, x, y, w, h, label, sub, stroke) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23", stroke: stroke || C.line, "stroke-width": 1.4 }, g);
    TX(g, x + w / 2, y + 24, label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    return g;
  }

  /* ============ scene 1 — the problem: reviews are too much, tips too little ============ */
  step("To justify a recommendation, show the WHY — a short, concrete, decision-helpful sentence. Full reviews are verbose and off-topic (“I have been coming here for years…”); tips are too brief (“Great coffee!”). And there is no ground-truth corpus of justifications to train on.",
    "task: justification = short · concrete · helpful · the missing data is the real blocker",
    function (g) {
      var items = [];
      var rev = S("g", {}, g);
      S("rect", { x: 60, y: 118, width: 400, height: 92, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.3 }, rev);
      TX(rev, 76, 142, "full review — too much:", { "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(rev, 76, 164, "“I have been coming here for years and", { "font-size": 13, fill: C.ink });
      TX(rev, 76, 184, "their cold brew is my favorite…”", { "font-size": 13, fill: C.ink });
      TX(rev, 76, 202, "97 words · mostly personal story", { "font-size": 12, fill: C.dim });
      items.push([rev, 0.0, 0.15]);
      var tip = S("g", {}, g);
      S("rect", { x: 60, y: 226, width: 400, height: 72, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.3 }, tip);
      TX(tip, 76, 250, "short tip — too little:", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(tip, 76, 272, "“Great coffee!”", { "font-size": 13, fill: C.ink });
      TX(tip, 76, 290, "2 words · no concrete reason", { "font-size": 12, fill: C.dim });
      items.push([tip, 0.15, 0.3]);
      var just = S("g", {}, g);
      S("rect", { x: 60, y: 314, width: 400, height: 76, rx: 10, fill: "#0f1a16", stroke: C.teal, "stroke-width": 1.4 }, just);
      TX(just, 76, 338, "justification — the sweet spot:", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(just, 76, 360, "“Their cold brew is rich and smooth.”", { "font-size": 13.5, fill: C.ink });
      TX(just, 76, 380, "short · concrete · helps the decision", { "font-size": 12, fill: C.dim });
      items.push([just, 0.3, 0.45]);
      var a1 = arrow(g, 466, 164, 516, 340, C.dim); items.push([a1, 0.3, 0.45]);
      var a2 = arrow(g, 466, 262, 516, 350, C.dim); items.push([a2, 0.3, 0.45]);
      var gap = S("g", {}, g);
      S("rect", { x: 522, y: 314, width: 398, height: 150, rx: 10, fill: "#1a1016", stroke: C.red, "stroke-width": 1.4 }, gap);
      TX(gap, 542, 344, "The blocker: no training data", { "font-size": 15.5, "font-weight": 800, fill: C.red });
      TX(gap, 542, 372, "No corpus pairs (user, item) with a written", { "font-size": 13, fill: C.sub });
      TX(gap, 542, 392, "justification. Humans never write “because…”", { "font-size": 13, fill: C.sub });
      TX(gap, 542, 412, "fields next to ratings. This paper builds", { "font-size": 13, fill: C.sub });
      TX(gap, 542, 432, "one: mine reviews + distantly label them.", { "font-size": 13, fill: C.sub });
      items.push([gap, 0.45, 0.7]);
      var note = S("g", {}, g);
      TX(note, 522, 500, "Yelp + Amazon Clothing · 2 experts · one BERT filter", { "font-size": 13, fill: C.dim });
      items.push([note, 0.7, 0.9]);
      return { update: fades(items) };
    });

  /* ============ scene 2 — distantly labeled data pipeline ============ */
  step("The data pipeline: split reviews into EDU segments, drop first-/third-person and over-long/short ones, then two experts label 1,000 segments through iterative alignment (Cohen's κ = 0.927). Only 24.8% pass as good justifications — fine-tuned BERT [CLS] reaches F1 = 0.80 (vs 0.675 LSTM) and distantly labels millions.",
    "Table 2 · 1,000 gold segments · κ = 0.927 · BERT F1 0.80 → distant supervision at scale",
    function (g) {
      var items = [];
      var pipe = [
        ["reviews / tips", "split into EDU segments", C.blue],
        ["pronoun filter", "drop I / we / he / she …", C.blue],
        ["length filter", "too long / too short → out", C.blue],
        ["expert labels", "2 experts · κ = 0.927", C.yellow],
        ["BERT filter", "[CLS] + linear head", C.purple],
        ["distant labels", "label millions of EDUs", C.teal]
      ];
      for (var i = 0; i < pipe.length; i++) {
        var y = 122 + i * 58;
        var b = box(g, 60, y, 230, 48, pipe[i][0], pipe[i][1], pipe[i][2]);
        var txs = b.querySelectorAll("text");
        items.push([b, 0.0 + i * 0.12, 0.1 + i * 0.12]);
        if (i > 0) {
          var ar = arrow(g, 175, y - 10, 175, y - 2, C.dim);
          items.push([ar, 0.06 + i * 0.12, 0.16 + i * 0.12]);
        }
        void txs;
      }
      var keep = S("g", {}, g);
      S("rect", { x: 350, y: 122, width: 270, height: 118, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, keep);
      TX(keep, 366, 150, "of the filtered segments are", { "font-size": 13, fill: C.sub });
      TX(keep, 366, 182, "24.8% good justifications", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(keep, 366, 208, "(per expert round)", { "font-size": 12.5, fill: C.dim });
      TX(keep, 366, 228, "1,000 + 600 more labeled", { "font-size": 12.5, fill: C.dim });
      items.push([keep, 0.3, 0.45]);
      var tb = S("g", {}, g);
      TX(tb, 650, 140, "segment classifier — F1", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var rows = [["LSTM-MaxPool", 0.675], ["CNN", 0.644], ["BOW-Xgboost", 0.559], ["BERT  ←", 0.800, C.teal]];
      for (var j = 0; j < rows.length; j++) {
        var y2 = 156 + j * 46;
        TX(tb, 650, y2 + 20, rows[j][0], { "font-size": 13, fill: rows[j][2] || C.sub });
        S("rect", { x: 782, y: y2 + 6, width: rows[j][1] * 150, height: 18, rx: 3, fill: rows[j][2] || C.dim }, tb);
        TX(tb, 782 + rows[j][1] * 150 + 8, y2 + 20, rows[j][1].toFixed(3), { "font-size": 12.5, "font-weight": 700, fill: rows[j][2] || C.sub });
        items.push([tb, 0.45 + j * 0.1, 0.6 + j * 0.1]);
      }
      void rows;
      var note = S("g", {}, g);
      TX(note, 350, 300, "BERT beats every classic baseline (Table 2):", { "font-size": 13.5, fill: C.sub });
      TX(note, 350, 324, "after 3 epochs of fine-tuning, 80/10/10 split.", { "font-size": 13.5, fill: C.sub });
      TX(note, 350, 348, "Aspect tags come free: a sentiment lexicon", { "font-size": 13.5, fill: C.sub });
      TX(note, 350, 368, "(Zhang et al. 2014) + plural matching; the", { "font-size": 13.5, fill: C.sub });
      TX(note, 350, 388, "Yelp-trained aspect classifier transfers to", { "font-size": 13.5, fill: C.sub });
      TX(note, 350, 408, "Amazon Clothing with zero labels.", { "font-size": 13.5, fill: C.sub });
      items.push([note, 0.7, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 3 — AP-Ref2Seq: plan the aspects first ============ */
  step("Generator 1 — AP-Ref2Seq (Fig 1): a seq2seq that first PLANS which aspects to cover. It encodes the 5 nearest neighbor reviews + the target user/item, picks K = 30 aspects by attention, fuses them into the decoder state, then writes the justification word by word.",
    "Figure 1 · hidden = embedding 256 · l_r = 5 references · K = 30 aspects · beam 10",
    function (g) {
      var items = [];
      var refs = S("g", {}, g);
      S("rect", { x: 60, y: 116, width: 240, height: 120, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.3 }, refs);
      TX(refs, 76, 140, "5 neighbor reviews", { "font-size": 13.5, "font-weight": 700, fill: C.blue });
      TX(refs, 76, 162, "r₁ … r₅ (most similar", { "font-size": 12.5, fill: C.sub });
      TX(refs, 76, 180, "users/items' writing)", { "font-size": 12.5, fill: C.sub });
      TX(refs, 76, 202, "h₀ = eʷ(lₛ) + eⁱ(lₛ)", { "font-size": 12.5, fill: C.dim });
      TX(refs, 76, 222, "word + item embeddings", { "font-size": 12.5, fill: C.dim });
      items.push([refs, 0.0, 0.15]);
      var asp = S("g", {}, g);
      S("rect", { x: 60, y: 258, width: 240, height: 108, rx: 10, fill: "#141b23", stroke: C.yellow, "stroke-width": 1.3 }, asp);
      TX(asp, 76, 282, "K = 30 aspects", { "font-size": 13.5, "font-weight": 700, fill: C.yellow });
      TX(asp, 76, 304, "attention over the", { "font-size": 12.5, fill: C.sub });
      TX(asp, 76, 322, "references → which", { "font-size": 12.5, fill: C.sub });
      TX(asp, 76, 340, "attributes to mention", { "font-size": 12.5, fill: C.sub });
      TX(asp, 76, 358, "“service”, “price”, …", { "font-size": 12.5, fill: C.dim });
      items.push([asp, 0.15, 0.3]);
      var enc = S("g", {}, g);
      S("rect", { x: 356, y: 150, width: 190, height: 120, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 1.4 }, enc);
      TX(enc, 451, 180, "Bi-GRU encoder", { "font-size": 14.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(enc, 451, 204, "reads references +", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(enc, 451, 222, "target embedding;", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(enc, 451, 244, "aspect attention per", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(enc, 451, 260, "layer a¹ᵤ, a¹ᵢ, a²", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      items.push([enc, 0.25, 0.4]);
      var dec = S("g", {}, g);
      S("rect", { x: 600, y: 150, width: 190, height: 120, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, dec);
      TX(dec, 695, 180, "GRU decoder", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(dec, 695, 204, "state fused with the", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(dec, 695, 222, "aspect vectors before", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(dec, 695, 244, "predicting each token:", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(dec, 695, 262, "p(wₜ) = tanh(…)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      items.push([dec, 0.35, 0.5]);
      var a1 = arrow(g, 306, 190, 350, 200, C.blue); items.push([a1, 0.25, 0.4]);
      var a2 = arrow(g, 306, 300, 350, 250, C.yellow); items.push([a2, 0.3, 0.45]);
      var a3 = arrow(g, 552, 210, 594, 210, C.purple); items.push([a3, 0.4, 0.55]);
      var out = S("g", {}, g);
      S("rect", { x: 600, y: 310, width: 320, height: 86, rx: 10, fill: "#0f1a16", stroke: C.teal, "stroke-width": 1.4 }, out);
      TX(out, 616, 338, "“the staff are extremely friendly", { "font-size": 14, fill: C.ink });
      TX(out, 616, 360, "and the pastries are delicious”", { "font-size": 14, fill: C.ink });
      TX(out, 616, 384, "beam search, 10 beams · ≤ 20 epochs", { "font-size": 12, fill: C.dim });
      items.push([out, 0.5, 0.65]);
      var a4 = arrow(g, 695, 276, 695, 304, C.teal); items.push([a4, 0.5, 0.65]);
      var note = S("g", {}, g);
      TX(note, 60, 430, "Same reference-based seq2seq as Ref2Seq, but the decoder cannot forget WHICH", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 452, "aspects it planned: aspect attention is re-injected at every decoding step.", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 480, "Adam, lr 2e-4 · dropout 0.5 encoder / 0.2 decoder", { "font-size": 12.5, fill: C.dim });
      items.push([note, 0.65, 0.9]);
      return { update: fades(items) };
    });

  /* ============ scene 4 — ACMLM: mask the aspects instead ============ */
  step("Generator 2 — ACMLM (Fig 2): instead of a from-scratch seq2seq, fill masked slots in a BERT. Aspects get [MASK] with probability 30% (other tokens 15%), the aspect encoder shares WordPiece embeddings, and loss is computed only on masked tokens. Iterative decoding refills the masks round after round.",
    "Figure 2 · Bert-base · aspect mask 30% vs token 15% · max len 30 · Adam lr 2e-5",
    function (g) {
      var items = [];
      var sent = S("g", {}, g);
      S("rect", { x: 60, y: 118, width: 560, height: 60, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, sent);
      TX(sent, 78, 142, "input sentence:", { "font-size": 12.5, fill: C.dim });
      var toks = ["the", "[MASK]", "is", "extremely", "friendly", "[MASK]", "and", "persona##ble"];
      var aspTok = [1, 5];
      var tx0 = 78;
      for (var i = 0; i < toks.length; i++) {
        var isA = aspTok.indexOf(i) >= 0;
        var w = 8 + toks[i].length * 8.2;
        var x = tx0;
        S("rect", { x: x, y: 150, width: w, height: 22, rx: 4, fill: isA ? "#2a1f0a" : "#101820", stroke: isA ? C.yellow : C.line, "stroke-width": 1.1 }, sent);
        TX(sent, x + w / 2, 165, toks[i], { "font-size": 12, fill: isA ? C.yellow : C.ink, "text-anchor": "middle", "font-weight": isA ? 700 : 400 });
        tx0 += w + 6;
      }
      items.push([sent, 0.0, 0.15]);
      var m1 = S("g", {}, g);
      S("rect", { x: 60, y: 200, width: 270, height: 96, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.3 }, m1);
      TX(m1, 76, 226, "aspect tokens → [MASK]", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(m1, 76, 250, "p = 0.30 per aspect", { "font-size": 13, fill: C.ink });
      TX(m1, 76, 274, "all other tokens: p = 0.15", { "font-size": 13, fill: C.sub });
      items.push([m1, 0.15, 0.3]);
      var m2 = S("g", {}, g);
      S("rect", { x: 350, y: 198, width: 270, height: 102, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 1.3 }, m2);
      TX(m2, 366, 224, "aspect encoder", { "font-size": 13.5, "font-weight": 700, fill: C.purple });
      TX(m2, 366, 248, "attends over the", { "font-size": 13, fill: C.sub });
      TX(m2, 366, 266, "reference reviews;", { "font-size": 13, fill: C.sub });
      TX(m2, 366, 286, "shares WordPiece embeddings", { "font-size": 12, fill: C.dim });
      items.push([m2, 0.25, 0.4]);
      var m3 = S("g", {}, g);
      S("rect", { x: 60, y: 318, width: 560, height: 66, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.3 }, m3);
      TX(m3, 76, 344, "BERT: loss ONLY on masked tokens — a plain", { "font-size": 13.5, fill: C.ink });
      TX(m3, 76, 366, "denoising objective, no seq2seq pre-training needed.", { "font-size": 13.5, fill: C.ink });
      items.push([m3, 0.4, 0.55]);
      var iter = S("g", {}, g);
      TX(iter, 650, 140, "iterative decoding", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(iter, 650, 166, "“universe [MASK] is extremely", { "font-size": 12.5, fill: C.dim });
      TX(iter, 650, 184, "friendly and persona##ble”", { "font-size": 12.5, fill: C.dim });
      var rounds = [
        ["iter 5", "“the [MASK] is extremely…”"],
        ["iter 15", "“the staff are extremely…”"],
        ["iter 20", "“the staff are extra kind…”"]
      ];
      for (var j = 0; j < rounds.length; j++) {
        var y = 210 + j * 66;
        var b = box(g, 650, y, 270, 56, rounds[j][0], rounds[j][1], C.teal);
        items.push([b, 0.55 + j * 0.12, 0.68 + j * 0.12]);
        if (j < 2) {
          var ar = arrow(g, 785, y + 60, 785, y + 66, C.dim);
          items.push([ar, 0.6 + j * 0.12, 0.72 + j * 0.12]);
        }
      }
      var note = S("g", {}, g);
      TX(note, 650, 430, "Table 4 example: each pass re-masks and", { "font-size": 12.5, fill: C.dim });
      TX(note, 650, 450, "refills, sharpening the sentence.", { "font-size": 12.5, fill: C.dim });
      items.push([note, 0.8, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 5 — aspect control: change the plan, change the text ============ */
  step("The payoff of planning (Table 9): ask AP-Ref2Seq for different aspects of the SAME business and the justification follows. Yelp: dining → “the dining room is nice”, pastry → “the pastries were pretty good”, chicken → “the chicken fried rice is the best”. Amazon: leather → “comfortable leather sneakers.”",
    "Table 9 · controllable generation · same user+item, different aspect request → different reason",
    function (g) {
      var items = [];
      var hd = TX(g, 60, 132, "Yelp — same café, three requests", { "font-size": 15.5, "font-weight": 700, fill: C.ink });
      items.push([hd, 0.0, 0.1]);
      var yelp = [
        ["ask: dining", "“the dining room is nice”"],
        ["ask: pastry", "“the pastries were pretty good”"],
        ["ask: chicken", "“the chicken fried rice is the best”"]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 148 + i * 56;
        var row = S("g", {}, g);
        chip(row, 60, y, 130, 40, yelp[i][0], "#141b23", C.yellow, C.yellow, 13);
        S("rect", { x: 210, y: y, width: 300, height: 40, rx: 7, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, row);
        TX(row, 226, y + 25, yelp[i][1], { "font-size": 13.5, fill: C.ink });
        items.push([row, 0.05 + i * 0.12, 0.17 + i * 0.12]);
      }
      var hd2 = TX(g, 560, 132, "Amazon Clothing — same sneakers", { "font-size": 15.5, "font-weight": 700, fill: C.ink });
      items.push([hd2, 0.05, 0.15]);
      var amz = [
        ["ask: price", "“design is nice, good price”"],
        ["ask: leather", "“comfortable leather sneakers”"],
        ["ask: walking", "“sturdy, great city walking shoes”"]
      ];
      for (var j = 0; j < 3; j++) {
        var y2 = 148 + j * 56;
        var row2 = S("g", {}, g);
        chip(row2, 560, y2, 130, 40, amz[j][0], "#141b23", C.yellow, C.yellow, 13);
        S("rect", { x: 710, y: y2, width: 210, height: 40, rx: 7, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, row2);
        TX(row2, 724, y2 + 25, amz[j][1], { "font-size": 12.5, fill: C.ink });
        items.push([row2, 0.1 + j * 0.12, 0.22 + j * 0.12]);
      }
      var note = S("g", {}, g);
      TX(note, 60, 350, "Baseline seq2seq (Ref2Seq) has no such knob — it writes whatever the", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 372, "references suggest. Aspect planning turns justification into a", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 394, "controllable task: pick the attributes, get the sentence.", { "font-size": 13.5, fill: C.sub });
      items.push([note, 0.5, 0.75]);
      var gt = S("g", {}, g);
      S("rect", { x: 60, y: 420, width: 860, height: 62, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.3 }, gt);
      TX(gt, 78, 446, "Ground-truth reviews for scale (Table 8): “The burger was good.” · “Room was very clean", { "font-size": 13, fill: C.dim });
      TX(gt, 78, 466, "comfortable.” — generated justifications land in the same terse, concrete register.", { "font-size": 13, fill: C.dim });
      items.push([gt, 0.7, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 6 — headline: human eval (Table 7) + BLEU-4 (Table 6) ============ */
  step("Humans rate Ref2Seq (Top-k) justifications most relevant (R = 3.95 vs 3.02 for real reviews); aspect planning doubles BLEU-4 on Amazon (12.500 vs 5.670).",
    "Table 7 · R 3.95 relevance · Table 6 · AP-Ref2Seq BLEU-4 12.500 on Amazon Clothing",
    function (g) {
      var items = [], bars = [], labs = [];
      var AX = 250, SC = 62;
      var h1 = TX(g, 60, 130, "Human relevance, Yelp (Table 7)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      items.push([h1, 0.0, 0.08]);
      var rows = [
        { name: "Ref2Seq (Top-k)", v: 3.95, col: C.teal },
        { name: "Ref2Seq", v: 3.87, col: C.blue },
        { name: "Ref2Seq (Tip)", v: 3.25, col: C.purple },
        { name: "Ref2Seq (Review)", v: 3.02, col: C.purple },
        { name: "ACMLM", v: 3.23, col: C.orange }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 146 + i * 42;
        var nm = TX(g, 60, y + 20, r.name, { "font-size": 13, "font-weight": 600, fill: C.ink });
        items.push([nm, 0.05 + i * 0.1, 0.15 + i * 0.1]);
        var rect = S("rect", { x: AX, y: y, width: 0, height: 24, rx: 3, fill: r.col }, g);
        var lab = TX(g, AX, y + 17, r.v.toFixed(2), { "font-size": 12.5, "font-weight": 700, fill: r.col });
        bars.push({ el: rect, v: r.v, y: y });
        labs.push({ el: lab, v: r.v, y: y + 17 });
        items.push([rect, 0.1 + i * 0.1, 0.3 + i * 0.1]);
      }
      var ax = S("line", { x1: AX, y1: 140, x2: AX, y2: 362, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([ax, 0.0, 0.08]);
      var axl = TX(g, AX, 380, "relevance 1-5", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      items.push([axl, 0.0, 0.08]);
      var AX2 = 690, SC2 = 14;
      var h2 = TX(g, 560, 130, "BLEU-4, Amazon Clothing (Table 6)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      items.push([h2, 0.1, 0.18]);
      var rows2 = [
        { name: "AP-Ref2Seq", v: 12.500, col: C.teal },
        { name: "Ref2Seq", v: 5.670, col: C.blue },
        { name: "LexRank", v: 2.250, col: C.purple },
        { name: "Ref2Seq (Top-k)", v: 2.130, col: C.purple },
        { name: "Item-Rand", v: 0.680, col: C.dim }
      ];
      for (var j = 0; j < rows2.length; j++) {
        var r2 = rows2[j], y2 = 146 + j * 42;
        var nm2 = TX(g, 560, y2 + 20, r2.name, { "font-size": 13, "font-weight": 600, fill: C.ink });
        items.push([nm2, 0.15 + j * 0.1, 0.25 + j * 0.1]);
        var rect2 = S("rect", { x: AX2, y: y2, width: 0, height: 24, rx: 3, fill: r2.col }, g);
        var lab2 = TX(g, AX2, y2 + 17, r2.v.toFixed(3), { "font-size": 12.5, "font-weight": 700, fill: r2.col });
        bars.push({ el: rect2, v: r2.v, y: y2, ax: AX2, sc: SC2 });
        labs.push({ el: lab2, v: r2.v, y: y2 + 17, ax: AX2, sc: SC2 });
        items.push([rect2, 0.2 + j * 0.1, 0.4 + j * 0.1]);
      }
      var ax2 = S("line", { x1: AX2, y1: 140, x2: AX2, y2: 362, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([ax2, 0.1, 0.18]);
      var head = S("g", {}, g);
      S("rect", { x: 60, y: 406, width: 860, height: 78, rx: 10, fill: "#0f1a16", stroke: C.teal, "stroke-width": 1.5 }, head);
      TX(head, 490, 438, "Headline: generated justifications beat real human reviews for relevance (3.95 vs 3.02),", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(head, 490, 466, "and aspect planning doubles BLEU-4 on Amazon (12.500 vs 5.670).", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      items.push([head, 0.75, 0.95]);
      return {
        update: function (t) {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            it[0].setAttribute("opacity", clamp((t - it[1]) / (it[2] - it[1]), 0, 1));
          }
          var p = ease(clamp((t - 0.1) / 0.7, 0, 1));
          for (i = 0; i < bars.length; i++) {
            var b = bars[i];
            var axx = b.ax || AX, sc = b.sc || SC;
            var w = b.v * sc * p;
            b.el.setAttribute("width", w);
            var L = labs[i];
            var lax = (L.ax !== undefined) ? L.ax : AX;
            L.el.setAttribute("x", lax + w + 8);
            L.el.setAttribute("text-anchor", "start");
            L.el.setAttribute("opacity", p);
            void sc;
          }
        }
      };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Justifying recommendations", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Distantly-labeled reviews + fine-grained aspects teach a model WHY it recommends.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gg = S("g", { display: "none" }, svg);
      var api = st.build(gg);
      return { st: st, g: gg, api: api };
    });
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "mArr", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L8,4 L0,8 z", fill: C.dim }, mk);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("cssText", "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;");
    var btnCss = "background:#1b2230;color:#c6d0da;border:1px solid #2a3542;border-radius:8px;padding:5px 12px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev"; bPrev.setAttribute("cssText", btnCss);
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.setAttribute("cssText", btnCss);
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶"; bNext.setAttribute("cssText", btnCss);
    var capTx = document.createElement("span");
    capTx.setAttribute("cssText", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:200px;");
    var indTx = document.createElement("span");
    indTx.setAttribute("cssText", "font-size:13px;color:#66737f;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(svg); root.appendChild(ctl); el.appendChild(root);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 1, playing = false, last = 0, holdLeft = 0;
    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (t < 1) { t += dt / DUR; if (t > 1) { t = 1; holdLeft = HOLD; } }
        else if (holdLeft > 0) { holdLeft -= dt; if (holdLeft <= 0 && idx < scenes.length - 1) { idx++; t = 0; } else if (holdLeft <= 0) { playing = false; } }
        else { idx = (idx + 1) % scenes.length; t = 0; }
        render();
      }
      requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; if (playing && t >= 1) { t = 0; holdLeft = 0; } last = 0; render(); };
    if (el._pwaDestroy) el._pwaDestroy();
    el._pwaDestroy = function () { playing = false; };
    render();
    requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();