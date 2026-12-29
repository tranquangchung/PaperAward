/* PaperAward animation — Learning Phrase Representations using RNN Encoder-Decoder,
   id: rnnencdec-emnlp2014. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("The phrase table's top target for a long source phrase comes from corpus counts; the RNN prefers the short, literal translation.",
    "Table 2: counts favor long corpus continuations; the RNN scores short, literal targets.",
    function (g) {
      head(g, "Counting Fails on Rare Phrases");
      var src = chip(g, 300, 148, 360, 40, "Source: 'for the first time'", C.orange);
      var left = S("g", {}, g);
      S("rect", { x: 40, y: 212, width: 430, height: 148, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, left);
      TX(left, 60, 242, "Phrase table (counts)", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(left, 60, 270, "top targets:", { "font-size": 14, fill: C.sub });
      TX(left, 60, 294, "'été donnés pour la première fois'", { "font-size": 14, fill: C.ink });
      TX(left, 60, 316, "'été commémorée pour la première fois'", { "font-size": 13, fill: C.dim });
      TX(left, 60, 342, "long continuations, frequent in corpus", { "font-size": 13, fill: C.dim });
      var right = S("g", {}, g);
      S("rect", { x: 490, y: 212, width: 430, height: 148, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, right);
      TX(right, 510, 242, "RNN Encoder-Decoder", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(right, 510, 270, "top target:", { "font-size": 14, fill: C.sub });
      TX(right, 510, 294, "'pour la première fois'", { "font-size": 14, fill: C.ink });
      TX(right, 510, 316, "trained without any frequencies", { "font-size": 13, fill: C.dim });
      TX(right, 510, 342, "scores linguistic plausibility", { "font-size": 13, fill: C.dim });
      var a1 = arrow(g, 380, 188, 250, 208, C.red);
      var a2 = arrow(g, 580, 188, 710, 208, C.teal);
      var bot = S("g", {}, g);
      S("rect", { x: 40, y: 384, width: 880, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, bot);
      TX(bot, 60, 414, "Fig 3: most phrase pairs agree (along the diagonal); outliers below it are pairs the counts", { "font-size": 15 });
      TX(bot, 60, 438, "rate low but the model rates high - e.g. ', as well as' -> [, ainsi que]", { "font-size": 15 });
      return {
        update: function (t) {
          src.setAttribute("opacity", ease(t / 0.2));
          left.setAttribute("opacity", ease((t - 0.2) / 0.2));
          a1.setAttribute("opacity", ease((t - 0.2) / 0.2));
          right.setAttribute("opacity", ease((t - 0.45) / 0.2));
          a2.setAttribute("opacity", ease((t - 0.45) / 0.2));
          bot.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("The encoder reads the source left to right into one 1000-d vector c; the decoder expands c into the target, one symbol at a time.",
    "Fig 1: source length T and target length T' may differ - only c must be fixed-size.",
    function (g) {
      head(g, "Encode, Compress, Decode");
      var enc = S("g", {}, g);
      S("rect", { x: 40, y: 170, width: 400, height: 150, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, enc);
      TX(enc, 56, 198, "RNN encoder", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var xs = [110, 210, 310];
      var labels = ["x(1)", "x(2)", "x(T)"];
      for (var i = 0; i < 3; i++) {
        S("circle", { cx: xs[i], cy: 262, r: 14, fill: "none", stroke: C.ink, "stroke-width": 2 }, enc);
        TX(enc, xs[i], 300, labels[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        arrow(enc, xs[i], 290, xs[i], 280, C.dim);
        if (i < 2) arrow(enc, xs[i] + 16, 262, xs[i + 1] - 18, 262, C.sub);
      }
      var cvec = S("g", {}, g);
      S("circle", { cx: 490, cy: 262, r: 22, fill: "none", stroke: C.purple, "stroke-width": 3 }, cvec);
      TX(cvec, 490, 268, "c", { "font-size": 18, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(cvec, 490, 306, "one 1000-d vector", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var dec = S("g", {}, g);
      S("rect", { x: 540, y: 170, width: 380, height: 150, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, dec);
      TX(dec, 556, 198, "RNN decoder", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var ys = [620, 720, 820];
      var ylabels = ["y(1)", "y(2)", "y(T')"];
      for (var j = 0; j < 3; j++) {
        S("circle", { cx: ys[j], cy: 262, r: 14, fill: "none", stroke: C.ink, "stroke-width": 2 }, dec);
        TX(dec, ys[j], 232, ylabels[j], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        arrow(dec, ys[j], 244, ys[j], 248, C.dim);
        if (j < 2) arrow(dec, ys[j] + 16, 262, ys[j + 1] - 18, 262, C.sub);
      }
      var ae1 = arrow(g, 444, 262, 464, 262, C.purple);
      var ae2 = arrow(g, 516, 262, 596, 262, C.purple);
      var note = S("g", {}, g);
      TX(note, 40, 366, "Joint training:  max conditional log-likelihood of target given source (Eq. 4)", { "font-size": 15, fill: C.ink });
      TX(note, 40, 392, "After training, p(y|x) is a score - or the model generates a whole target sequence.", { "font-size": 14, fill: C.sub });
      var note2 = TX(g, 40, 436, "Gradients flow through the decoder recursion and back into c: the summary is shaped by what the decoder needs.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          enc.setAttribute("opacity", ease(t / 0.25));
          ae1.setAttribute("opacity", ease((t - 0.2) / 0.15));
          cvec.setAttribute("opacity", ease((t - 0.3) / 0.2));
          ae2.setAttribute("opacity", ease((t - 0.45) / 0.15));
          dec.setAttribute("opacity", ease((t - 0.5) / 0.25));
          note.setAttribute("opacity", ease((t - 0.72) / 0.15));
          note2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });
  step("The update gate z blends memory with a new candidate; the reset gate r decides whether history shapes that candidate.",
    "Figs 2, Eqs. 5-8: two sigmoids per unit - the GRU, named independently the same year.",
    function (g) {
      head(g, "The Gated Unit: a Future GRU");
      var u = S("g", {}, g);
      S("rect", { x: 40, y: 170, width: 460, height: 210, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, u);
      S("circle", { cx: 130, cy: 300, r: 20, fill: "none", stroke: C.ink, "stroke-width": 2 }, u);
      TX(u, 130, 306, "h", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      S("circle", { cx: 130, cy: 210, r: 5, fill: C.orange }, u);
      TX(u, 148, 205, "z: keep old memory?", { "font-size": 13, fill: C.orange });
      S("line", { x1: 130, y1: 215, x2: 130, y2: 278, stroke: C.orange, "stroke-width": 2 }, u);
      S("circle", { cx: 240, cy: 300, r: 5, fill: C.red }, u);
      TX(u, 240, 336, "r: use history?", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      arrow(u, 152, 300, 232, 300, C.sub);
      S("rect", { x: 320, y: 278, width: 64, height: 44, rx: 6, fill: "none", stroke: C.ink, "stroke-width": 2 }, u);
      TX(u, 352, 306, "h~", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      arrow(u, 248, 300, 316, 300, C.sub);
      arrow(u, 460, 300, 388, 300, C.sub);
      TX(u, 424, 292, "x", { "font-size": 14, fill: C.sub });
      S("line", { x1: 352, y1: 276, x2: 352, y2: 210, stroke: C.dim, "stroke-width": 2 }, u);
      S("line", { x1: 352, y1: 210, x2: 135, y2: 210, stroke: C.dim, "stroke-width": 2 }, u);
      arrow(u, 135, 210, 132, 210, C.dim);
      S("line", { x1: 130, y1: 322, x2: 130, y2: 350, stroke: C.dim, "stroke-width": 2 }, u);
      S("line", { x1: 130, y1: 350, x2: 238, y2: 350, stroke: C.dim, "stroke-width": 2 }, u);
      arrow(u, 238, 350, 240, 308, C.dim);
      TX(u, 60, 210, "Fig 2", { "font-size": 13, fill: C.dim });
      var eqs = S("g", {}, g);
      var rows = [
        ["z = sigmoid(Wz x + Uz h)", "update gate: how much memory survives", C.orange],
        ["r = sigmoid(Wr x + Ur h)", "reset gate: is past context consulted?", C.red],
        ["h = z h_prev + (1 - z) h~", "blend memory with the candidate", C.teal]
      ];
      for (var i = 0; i < 3; i++) {
        var y0 = 170 + i * 72;
        S("rect", { x: 540, y: y0, width: 380, height: 60, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, eqs);
        TX(eqs, 560, y0 + 26, rows[i][0], { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
        TX(eqs, 560, y0 + 48, rows[i][1], { "font-size": 13, fill: C.sub });
      }
      var note = TX(g, 540, 420, "LSTM: 4 gates + memory cell. This unit: 2 gates - the paper found plain tanh without gating gave no meaningful result.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          u.setAttribute("opacity", ease(t / 0.35));
          eqs.setAttribute("opacity", ease((t - 0.35) / 0.3));
          note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });

  step("Each phrase pair's log-probability enters the SMT log-linear model as one feature; MERT decides how much to trust it.",
    "Table 1: test BLEU 33.30 -> 33.87 (+RNN) -> 34.64 (+CSLM): neural features add up.",
    function (g) {
      head(g, "One Feature in a Log-Linear Decoder");
      var pipe = S("g", {}, g);
      var chips = ["phrase pairs", "RNN score", "log-linear model", "MERT tuning", "BLEU"];
      var px = 40;
      for (var i = 0; i < chips.length; i++) {
        var wch = chips[i].length * 9 + 36;
        chip(pipe, px, 152, wch, 40, chips[i], i === 1 ? C.teal : C.sub);
        if (i < chips.length - 1) arrow(pipe, px + wch + 2, 172, px + wch + 22, 172, C.dim);
        px += wch + 26;
      }
      var tbl = S("g", {}, g);
      S("rect", { x: 40, y: 226, width: 430, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, tbl);
      TX(tbl, 60, 256, "WMT'14 En->Fr, test BLEU", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(tbl, 60, 292, "Baseline (Moses)", { "font-size": 14, fill: C.sub });
      TX(tbl, 430, 292, "33.30", { "font-size": 14, "text-anchor": "end", fill: C.ink });
      TX(tbl, 60, 322, "+ RNN phrase scores", { "font-size": 14, fill: C.sub });
      TX(tbl, 430, 322, "33.87", { "font-size": 14, "text-anchor": "end", fill: C.teal });
      TX(tbl, 60, 352, "+ CSLM + RNN", { "font-size": 14, fill: C.sub });
      TX(tbl, 430, 352, "34.64", { "font-size": 14, "text-anchor": "end", fill: C.teal });
      TX(tbl, 60, 392, "two neural features, complementary gains", { "font-size": 12, fill: C.dim });
      var feat = S("g", {}, g);
      S("rect", { x: 500, y: 226, width: 420, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, feat);
      TX(feat, 520, 256, "log p(f|e) = sum w_n f_n(f,e) + log Z(e)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var flist = ["translation model probs", "language model", "word penalty", "RNN score  log p(y|x)"];
      for (var j = 0; j < flist.length; j++) {
        var hot = j === 3;
        TX(feat, 530, 292 + j * 28, (hot ? ">  " : "   ") + flist[j], { "font-size": 14, fill: hot ? C.teal : C.sub, "font-weight": hot ? 700 : 400 });
      }
      var note = TX(g, 40, 452, "The RNN never decodes the final sentence - it only rates pairs, so Moses search is untouched.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          pipe.setAttribute("opacity", ease(t / 0.3));
          tbl.setAttribute("opacity", ease((t - 0.3) / 0.25));
          feat.setAttribute("opacity", ease((t - 0.55) / 0.25));
          note.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  step("A fixed vector, two gates, and one scoring trick became the blueprint for sequence-to-sequence learning.",
    "The paper's encoder-decoder diagram; the gated unit is later called the GRU (external name).",
    function (g) {
      head(g, "Seq2seq Was Born Here");
      var b1 = S("g", {}, g);
      S("rect", { x: 40, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, b1);
      TX(b1, 60, 186, "Test BLEU", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(b1, 60, 224, "33.30 -> 34.64", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(b1, 60, 252, "+RNN, +CSLM on WMT'14", { "font-size": 13, fill: C.sub });
      TX(b1, 60, 272, "with a phrase-table feature", { "font-size": 13, fill: C.dim });
      var b2 = S("g", {}, g);
      S("rect", { x: 340, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, b2);
      TX(b2, 360, 186, "Two gates -> GRU", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(b2, 360, 224, "reset + update", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(b2, 360, 252, "still standard where LSTMs run", { "font-size": 13, fill: C.sub });
      TX(b2, 360, 272, "later named GRU (external)", { "font-size": 13, fill: C.dim });
      var b3 = S("g", {}, g);
      S("rect", { x: 640, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, b3);
      TX(b3, 660, 186, "One vector c", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(b3, 660, 224, "bottleneck", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(b3, 660, 252, "attention (not in this paper) lets the decoder", { "font-size": 13, fill: C.sub });
      TX(b3, 660, 272, "look at all encoder states", { "font-size": 13, fill: C.dim });
      var rec = S("g", {}, g);
      S("rect", { x: 40, y: 316, width: 880, height: 66, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, rec);
      TX(rec, 60, 344, "Recipe:  ENCODE to c   ->   DECODE conditioned on c   ->   SCORE pairs as SMT features", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rec, 60, 368, "joint max-likelihood training made the whole thing one differentiable model", { "font-size": 13, fill: C.sub });
      var line = TX(g, 40, 424, "Read it next for the fix: Bahdanau, Cho & Bengio, 'Neural Machine Translation by Jointly Learning to Align and Translate'.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          b1.setAttribute("opacity", ease(t / 0.25));
          b2.setAttribute("opacity", ease((t - 0.25) / 0.25));
          b3.setAttribute("opacity", ease((t - 0.5) / 0.25));
          rec.setAttribute("opacity", ease((t - 0.75) / 0.15));
          line.setAttribute("opacity", ease((t - 0.88) / 0.12));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RNN Encoder-Decoder: Seq2seq's Origin", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One vector bridges two sequences; two gates decide what memory survives.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();