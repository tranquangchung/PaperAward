/* How NOT To Evaluate Your Dialogue System (Liu, Lowe, Serban, Noseworthy, Charlin, Pineau — EMNLP 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dialogue-eval-emnlp2016.js"></script>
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

  /* ============ scene 1 — one-to-many diversity breaks word overlap ============ */
  step("One golden reply per context cannot capture response diversity. '@user makes sense. thanks!' is rated 4-5 by humans, yet shares zero bigrams with the golden reply — BLEU-2 = 0.",
    "Table 1 + Fig 2 examples · many valid answers, one reference · errors go BOTH ways",
    function (g) {
      var items = [];
      var ctx = S("g", {}, g);
      S("rect", { x: 60, y: 116, width: 400, height: 66, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.3 }, ctx);
      TX(ctx, 76, 140, "user: “dearest! question. how many thousands of", { "font-size": 13.5, fill: C.ink });
      TX(ctx, 76, 160, "people can panaad occupy?”", { "font-size": 13.5, fill: C.ink });
      items.push([ctx, 0.0, 0.15]);
      var gold = S("g", {}, g);
      S("rect", { x: 60, y: 200, width: 400, height: 50, rx: 10, fill: "#141b23", stroke: C.yellow, "stroke-width": 1.3 }, gold);
      TX(gold, 76, 222, "golden reply: “…thats why they choose", { "font-size": 13.5, fill: C.ink });
      TX(gold, 76, 240, "rizal i think.”", { "font-size": 13.5, fill: C.ink });
      items.push([gold, 0.15, 0.3]);
      var prop = S("g", {}, g);
      S("rect", { x: 60, y: 262, width: 400, height: 50, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3 }, prop);
      TX(prop, 76, 284, "candidate: “@user makes sense. thanks!”", { "font-size": 13.5, fill: C.ink });
      TX(prop, 76, 302, "a perfectly valid acknowledgement", { "font-size": 12.5, fill: C.dim });
      items.push([prop, 0.3, 0.45]);
      var ov = S("g", {}, g);
      arrow(g, 466, 225, 516, 388, C.dim);
      arrow(g, 466, 287, 516, 388, C.dim);
      S("rect", { x: 522, y: 352, width: 180, height: 74, rx: 10, fill: "#1a1016", stroke: C.red, "stroke-width": 1.4 }, ov);
      TX(ov, 612, 378, "BLEU-2 = 0.000", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(ov, 612, 402, "zero shared bigrams", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      items.push([ov, 0.45, 0.6]);
      var hu = S("g", {}, g);
      S("rect", { x: 722, y: 352, width: 180, height: 74, rx: 10, fill: "#0f1a16", stroke: C.teal, "stroke-width": 1.4 }, hu);
      TX(hu, 812, 378, "Human: 4–5 / 5", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(hu, 812, 402, "“makes sense” + thanks", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      items.push([hu, 0.6, 0.75]);
      var rev = S("g", {}, g);
      TX(rev, 60, 352, "And the reverse:", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      TX(rev, 60, 376, "“i know, i'm just so happy for you!!”  scores HIGH on", { "font-size": 13, fill: C.sub });
      TX(rev, 60, 396, "embedding metrics for a sad context; humans rate it poor.", { "font-size": 13, fill: C.sub });
      TX(rev, 60, 416, "Both error directions live in every corpus.", { "font-size": 13, fill: C.dim });
      items.push([rev, 0.75, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 2 — two families of metrics + the gold standard ============ */
  step("Eight automatic metrics from two families: word-overlap (BLEU-1..4, METEOR, ROUGE-L) counts shared surface tokens; embedding metrics (Greedy Matching, Embedding Average, Vector Extrema) take cosine similarity over word2vec vectors. Human adequacy ratings are the yardstick.",
    "word-overlap vs embedding · word2vec trained on NON-overlapping corpora · gold standard = adequacy 1-5",
    function (g) {
      var items = [];
      var src = box(g, 60, 200, 190, 90, "context c + reply r̂", "vs golden reply r", C.line);
      items.push([src, 0.0, 0.15]);
      var w = box(g, 380, 118, 300, 92, "Word-overlap metrics", "BLEU-1..4 · METEOR · ROUGE-L", C.blue);
      TX(g, 396, 190, "count shared tokens / n-grams / LCS", { "font-size": 12, fill: C.dim });
      items.push([w, 0.15, 0.3]);
      var e = box(g, 380, 236, 300, 92, "Embedding metrics", "GM · EA · VE (word2vec)", C.purple);
      TX(g, 396, 308, "cosine similarity of word vectors", { "font-size": 12, fill: C.dim });
      items.push([e, 0.3, 0.45]);
      var h = box(g, 380, 354, 300, 92, "Human raters — adequacy 1-5", "the gold standard", C.teal);
      items.push([h, 0.6, 0.75]);
      var a1 = arrow(g, 256, 224, 374, 168, C.blue); items.push([a1, 0.15, 0.3]);
      var a2 = arrow(g, 256, 248, 374, 280, C.purple); items.push([a2, 0.3, 0.45]);
      var a3 = arrow(g, 256, 268, 374, 396, C.teal); items.push([a3, 0.6, 0.75]);
      var cmp = S("g", {}, g);
      arrow(g, 686, 164, 748, 386, C.dim);
      arrow(g, 686, 282, 748, 386, C.dim);
      S("rect", { x: 754, y: 352, width: 160, height: 74, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, cmp);
      TX(cmp, 834, 378, "correlation", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cmp, 834, 400, "Spearman ρ, Pearson r", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      items.push([cmp, 0.75, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 3 — five generators, two corpora (Table 2) ============ */
  step("The same 20 test contexts are fed to five response generators: TF-IDF baselines, a neural Dual Encoder (retrieval), an LSTM and an HRED (generative). Scores shown = EA embedding-metric correlation with humans (Table 2). The LSTM collapses on Twitter chitchat (0.130).",
    "Table 2 · identical contexts stress-test every generator · retrieval ≠ generation quality",
    function (g) {
      var items = [];
      var h1 = TX(g, 265, 128, "Twitter chitchat", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var h2 = TX(g, 705, 128, "Ubuntu tech support", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      items.push([h1, 0.0, 0.1], [h2, 0.0, 0.1]);
      var rows = [
        ["R-TFIDF", "0.536", "0.483", C.line],
        ["C-TFIDF", "0.571", "0.531", C.line],
        ["DE · retrieval", "0.650", "0.597", C.blue],
        ["LSTM · generative", "0.130", "0.593", C.purple],
        ["HRED · generative", "0.580", "0.599", C.purple]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 148 + i * 52;
        var row = S("g", {}, g);
        S("rect", { x: 60, y: y, width: 410, height: 44, rx: 7, fill: "#141b23", stroke: rows[i][3], "stroke-width": 1.2 }, row);
        TX(row, 76, y + 27, rows[i][0], { "font-size": 14, "font-weight": 600, fill: C.ink });
        TX(row, 452, y + 27, "EA " + rows[i][1], {
          "font-size": 14, "font-weight": 700,
          fill: rows[i][1] === "0.130" ? C.red : C.sub, "text-anchor": "end"
        });
        S("rect", { x: 500, y: y, width: 410, height: 44, rx: 7, fill: "#141b23", stroke: rows[i][3], "stroke-width": 1.2 }, row);
        TX(row, 894, y + 27, "EA " + rows[i][2], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
        items.push([row, 0.1 + i * 0.14, 0.22 + i * 0.14]);
      }
      var note = S("g", {}, g);
      TX(note, 60, 452, "Retrieval (DE) is the best generator on both corpora; word2vec was trained on non-overlapping data (footnote 4).", { "font-size": 13, fill: C.dim });
      items.push([note, 0.8, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 4 — human protocol ============ */
  step("Human ground truth: 25 volunteers rate adequacy 1-5 only (4 of 5 responses are human-written, so fluency cannot be judged). 23 raters pass the Cohen's κ > 0.2 screen (median κ ≈ 0.55) and answer 100 questions per dataset: 20 contexts × 5 candidate replies.",
    "adequacy only · 23 kept raters · split-half human agreement ρ ≈ 0.95 = metric ceiling",
    function (g) {
      var items = [];
      var r1 = box(g, 60, 122, 270, 96, "25 volunteers → 23 kept", "Cohen's κ > 0.2 screen · median κ ≈ 0.55", C.teal);
      items.push([r1, 0.0, 0.15]);
      var r2 = box(g, 355, 122, 270, 96, "100 questions / rater", "20 contexts × 5 responses · per dataset", C.blue);
      items.push([r2, 0.15, 0.3]);
      var r3 = box(g, 650, 122, 260, 96, "Scale 1-5, adequacy only", "1 = inappropriate … 5 = very appropriate", C.yellow);
      items.push([r3, 0.3, 0.45]);
      var leg = S("g", {}, g);
      var srcs = [
        ["random test utterance", C.line, C.sub],
        ["TF-IDF reply", C.blue, C.ink],
        ["DE reply", C.teal, C.ink],
        ["HRED reply", C.purple, C.ink],
        ["human-written reply", C.yellow, C.ink]
      ];
      for (var i = 0; i < srcs.length; i++) {
        chip(leg, 60, 258 + i * 34, 250, 26, srcs[i][0], "#141b23", srcs[i][1], srcs[i][2], 12.5);
      }
      items.push([leg, 0.45, 0.65]);
      var note = S("g", {}, g);
      TX(note, 360, 272, "Each question shows one context + 5 replies", { "font-size": 13.5, fill: C.sub });
      TX(note, 360, 296, "from the five sources at left (shuffled).", { "font-size": 13.5, fill: C.sub });
      TX(note, 360, 330, "Why adequacy only: 4/5 responses were human-written,", { "font-size": 13, fill: C.dim });
      TX(note, 360, 350, "so there is nothing un-fluent to detect; on Twitter,", { "font-size": 13, fill: C.dim });
      TX(note, 360, 370, "informativeness matters less than fit.", { "font-size": 13, fill: C.dim });
      items.push([note, 0.65, 0.9]);
      return { update: fades(items) };
    });

  /* ============ scene 5 — correlation bars (Table 3) ============ */
  step("Spearman ρ with human ratings (Table 3). BLEU-2 is the best automatic metric on Twitter chitchat (0.3576) — still weak — and is noise on Ubuntu (0.038). Embedding Average even goes NEGATIVE on Ubuntu. Two humans rating the same dialogues agree at ρ ≈ 0.95: that is the ceiling every metric chases.",
    "Table 3 · 0.36 best on Twitter · 0.04 on Ubuntu · human ceiling 0.95",
    function (g) {
      var items = [], bars = [], labs = [];
      var AX = 300, SC = 560;
      var legT = chip(g, 690, 112, 105, 26, "Twitter", "#141b23", C.blue, C.ink, 12.5);
      var legU = chip(g, 805, 112, 105, 26, "Ubuntu", "#141b23", C.orange, C.ink, 12.5);
      items.push([legT.box, 0.0, 0.08], [legT.tx, 0.0, 0.08], [legU.box, 0.0, 0.08], [legU.tx, 0.0, 0.08]);
      var zero = S("line", { x1: AX, y1: 138, x2: AX, y2: 420, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([zero, 0.0, 0.08]);
      var zlab = TX(g, AX, 438, "ρ = 0", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      items.push([zlab, 0.0, 0.08]);
      var rows = [
        { name: "BLEU-2  (best automatic)", tw: 0.3576, ub: 0.0382, y: 158, col: C.blue },
        { name: "Embedding Average", tw: 0.2259, ub: -0.1387, y: 248, col: C.purple },
        { name: "Human vs human (split-half)", tw: 0.9476, ub: 0.9550, y: 338, col: C.teal }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var nm = TX(g, 60, r.y + 20, r.name, { "font-size": 14, "font-weight": 700, fill: C.ink });
        items.push([nm, 0.05 + i * 0.2, 0.13 + i * 0.2]);
        var vals = [[r.tw, C.blue, r.y], [r.ub, C.orange, r.y + 30]];
        for (var j = 0; j < 2; j++) {
          var rect = S("rect", { x: AX, y: vals[j][2], width: 0, height: 22, rx: 3, fill: vals[j][1] }, g);
          var v = vals[j][0];
          var lab = TX(g, 0, vals[j][2] + 16, (v < 0 ? "" : "") + v.toFixed(4), {
            "font-size": 13, "font-weight": 700, fill: vals[j][1]
          });
          bars.push({ el: rect, v: v, y: vals[j][2] });
          labs.push({ el: lab, v: v, y: vals[j][2] + 16 });
          items.push([rect, 0.1 + i * 0.2 + j * 0.05, 0.35 + i * 0.2 + j * 0.05]);
        }
      }
      var ceil = TX(g, 60, 476, "Two humans agree at ρ ≈ 0.95 — the ceiling. No automatic metric gets close on either corpus.", { "font-size": 13, fill: C.dim });
      items.push([ceil, 0.75, 0.95]);
      return {
        update: function (t) {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            it[0].setAttribute("opacity", clamp((t - it[1]) / (it[2] - it[1]), 0, 1));
          }
          var p = ease(clamp((t - 0.1) / 0.65, 0, 1));
          for (i = 0; i < bars.length; i++) {
            var b = bars[i], w = Math.abs(b.v) * SC * p;
            b.el.setAttribute("width", w);
            b.el.setAttribute("x", b.v < 0 ? AX - w : AX);
            var L = labs[i];
            L.el.setAttribute("x", b.v < 0 ? AX - w - 8 : AX + w + 8);
            L.el.setAttribute("text-anchor", b.v < 0 ? "end" : "start");
            L.el.setAttribute("opacity", p);
          }
        }
      };
    });

  /* ============ scene 6 — the verdict ============ */
  step("The verdict: never trust a metric without human validation on YOUR data. Keep BLEU-2, retire BLEU-3/4 (smoothing just rescales noise), and treat embedding metrics as a topicality check — not adequacy.",
    "best automatic ρ: 0.36 Twitter · 0.04 Ubuntu · human ceiling 0.95 · recommend BLEU N=2",
    function (g) {
      var items = [];
      var cards = [
        ["1 · Validate first", "Correlate each metric with human\nadequacy ratings on YOUR data\nbefore using it to compare\nsystems.", C.teal],
        ["2 · BLEU N = 2", "BLEU-3/4 are ≤1e-9 for nearly\nevery pair; smoothing turns them\ninto a noisy rescaling of\nBLEU-2.", C.blue],
        ["3 · Embeddings ≠ adequacy", "EA / GM / VE measure topical\noverlap, not response quality —\nand training them may be as hard\nas the dialogue problem.", C.purple]
      ];
      for (var i = 0; i < cards.length; i++) {
        var x = 60 + i * 295;
        var c = S("g", {}, g);
        S("rect", { x: x, y: 130, width: 275, height: 150, rx: 10, fill: "#141b23", stroke: cards[i][2], "stroke-width": 1.5 }, c);
        TX(c, x + 18, 160, cards[i][0], { "font-size": 15.5, "font-weight": 800, fill: cards[i][2] });
        var lines = cards[i][1].split("\n");
        for (var li = 0; li < lines.length; li++) {
          TX(c, x + 18, 186 + li * 20, lines[li], { "font-size": 13, fill: C.sub });
        }
        items.push([c, 0.05 + i * 0.2, 0.2 + i * 0.2]);
      }
      var head = S("g", {}, g);
      S("rect", { x: 60, y: 320, width: 860, height: 84, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, head);
      TX(head, 490, 356, "Headline: best automatic metric reaches ρ = 0.3576 on Twitter chitchat —", { "font-size": 16.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(head, 490, 384, "and 0.0382 on technical Ubuntu. Humans still sit at 0.95.", { "font-size": 16.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      items.push([head, 0.65, 0.9]);
      return { update: fades(items) };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How NOT to evaluate a dialogue system", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Eight automatic metrics, two corpora, 23 human raters — and a verdict on what to keep.", { "font-size": 16, fill: C.sub });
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