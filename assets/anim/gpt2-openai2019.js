/* GPT-2 — OpenAI Tech Report 2019 (Radford, Wu, Child, Luan, Amodei, Sutskever).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dust3r-cvpr2024.js.
 * Usage: <script src="assets/anim/gpt2-openai2019.js"></script>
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z", fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }  /* ================= Scene 1 — the old way: one model per task ================= */
  step("Supervised NLP: one model + dataset per task",
       "GPT-2 reframes every task as one text stream — next-token prediction alone can cover them.",
       function (g) {
    var tasks = [
      { t: "Machine translation", s: "needs parallel corpora" },
      { t: "Question answering", s: "needs labeled questions" },
      { t: "Summarization", s: "needs (article, summary) pairs" }
    ];
    var boxes = [], i;
    for (i = 0; i < 3; i++) {
      var b = panel(g, 60, 130 + i * 90, 250, 78);
      TX(b, 185, 130 + i * 90 + 33, tasks[i].t, { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(b, 185, 130 + i * 90 + 58, tasks[i].s, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      boxes.push(b);
    }
    TX(g, 185, 114, "the traditional recipe", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    var arrs = [];
    for (i = 0; i < 3; i++) arrs.push(sarr(g, 320, 169 + i * 90, 560, 250 + i * 10, C.line, 2.5));
    var lm = panel(g, 570, 165, 330, 175, { stroke: C.blue, fill: "#131c28" });
    TX(lm, 735, 200, "one transformer LM", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
    TX(lm, 735, 240, "p(sₙ | s₁ … sₙ₋₁)", { "font-size": 22, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(lm, 735, 275, "trained on nothing but", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    TX(lm, 735, 297, "predicting the next token", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var band = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 402, width: 840, height: 50, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 1.5 }, band);
    TX(band, 480, 433, "a task is just text:  (translate, input, output)  →  one sequence", { "font-size": 16, "text-anchor": "middle", fill: C.teal });
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 3; i++) boxes[i].setAttribute("opacity", ease((t - i * 0.08) / 0.2));
        for (i = 0; i < 3; i++) arrs[i].grow(ease((t - 0.3 - i * 0.08) / 0.22));
        lm.setAttribute("opacity", ease((t - 0.55) / 0.22));
        band.setAttribute("opacity", ease((t - 0.78) / 0.2));
      }
    };
  });

  /* ================= Scene 2 — WebText: crowd-filtered web text ================= */
  step("Data: WebText — crowd-filtered web text",
       "45M links from Reddit posts with >= 3 karma, cleaned and stripped of Wikipedia: 8M+ docs, 40 GB.",
       function (g) {
    var stations = [
      { t: "Reddit posts", l: ["karma ≥ 3 votes", "(quality signal)"] },
      { t: "45M links", l: ["outbound URLs", "created pre-Dec 2017"] },
      { t: "Extract text", l: ["dedupe, clean", "Dragnet + Newspaper"] },
      { t: "Drop Wikipedia", l: ["no leakage from", "common eval sets"] },
      { t: "WebText", l: ["8M+ documents", "≈ 40 GB of text"], hot: true }
    ];
    var bw = 150, gap = 26, x0 = 54, y0 = 160, bh = 108, i;
    var cards = [], ar = [];
    for (i = 0; i < 5; i++) {
      var st = stations[i];
      var c = panel(g, x0 + i * (bw + gap), y0, bw, bh,
        st.hot ? { stroke: C.teal, fill: "#12241e" } : null);
      TX(c, x0 + i * (bw + gap) + bw / 2, y0 + 30, st.t,
        { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: st.hot ? C.teal : C.ink });
      TX(c, x0 + i * (bw + gap) + bw / 2, y0 + 58, st.l[0], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(c, x0 + i * (bw + gap) + bw / 2, y0 + 80, st.l[1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      cards.push(c);
      if (i < 4) ar.push(arrow(g, x0 + (i + 1) * bw + i * gap + 2, y0 + bh / 2, gap - 5, C.orange, 2.5));
    }
    var note = TX(g, 480, 340, "a quality heuristic, not curation — the crowd decides what is worth reading",
      { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var stats = S("g", { opacity: 0 }, g);
    var sv = [["40 GB", "of raw text"], ["8M+", "documents"], ["45M", "karma-filtered links"]];
    for (i = 0; i < 3; i++) {
      var sx = 210 + i * 270;
      TX(stats, sx, 410, sv[i][0], { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
      TX(stats, sx, 438, sv[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 5; i++) cards[i].setAttribute("opacity", ease((t - i * 0.12) / 0.16));
        for (i = 0; i < 4; i++) ar[i].grow(ease((t - 0.14 - i * 0.12) / 0.1));
        note.setAttribute("opacity", ease((t - 0.62) / 0.18));
        stats.setAttribute("opacity", ease((t - 0.72) / 0.24));
      }
    };
  });  /* ================= Scene 3 — byte-level BPE ================= */
  step("Tokenizer: byte-level BPE from 256 raw bytes",
       "Merges blocked across character categories: 50,257 tokens; any string is encodable, so <UNK> vanishes.",
       function (g) {
    var b1 = ["t", "h", "e", "␣", "c", "a", "t"];
    var cw = 46, cg = 8, x0 = 190, y1 = 150, i;
    var cells1 = [];
    for (i = 0; i < 7; i++) {
      var cell = S("g", {}, g);
      S("rect", { x: x0 + i * (cw + cg), y: y1, width: cw, height: 42, rx: 7, fill: "#182230", stroke: C.line, "stroke-width": 1.5 }, cell);
      TX(cell, x0 + i * (cw + cg) + cw / 2, y1 + 27, b1[i], { "font-size": 19, "text-anchor": "middle", fill: C.ink });
      cells1.push(cell);
    }
    TX(g, 160, y1 + 27, "raw bytes:", { "font-size": 14, "text-anchor": "end", fill: C.dim });
    var br = S("g", { opacity: 0 }, g);
    function bracket(xa, xb, label) {
      S("path", { d: "M" + xa + " " + (y1 + 52) + " h" + (xb - xa), stroke: C.orange, "stroke-width": 2.5, fill: "none" }, br);
      TX(br, (xa + xb) / 2, y1 + 74, label, { "font-size": 14, "text-anchor": "middle", fill: C.orange });
    }
    bracket(x0 + cw / 2, x0 + cw + cg + cw / 2, "th");
    bracket(x0 + 4 * (cw + cg) + cw / 2, x0 + 6 * (cw + cg) + cw / 2, "cat");
    var down = sarr(g, 480, y1 + 96, 480, y1 + 130, C.teal, 2.5);
    var b2 = ["th", "e", "␣", "cat"];
    var w2 = [52, 42, 42, 62], x2 = 300, y2 = y1 + 140;
    var cells2 = [];
    for (i = 0; i < 4; i++) {
      var cell2 = S("g", { opacity: 0 }, g);
      S("rect", { x: x2, y: y2, width: w2[i], height: 42, rx: 7, fill: "#12241e", stroke: C.teal, "stroke-width": 1.5 }, cell2);
      TX(cell2, x2 + w2[i] / 2, y2 + 27, b2[i], { "font-size": 19, "text-anchor": "middle", fill: C.teal });
      cells2.push(cell2);
      x2 += w2[i] + cg;
    }
    var side = S("g", { opacity: 0 }, g);
    TX(side, 640, 180, "why bytes?", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(side, 640, 208, "base vocab = 256 raw bytes", { "font-size": 14, fill: C.sub });
    TX(side, 640, 232, "merges blocked across", { "font-size": 14, fill: C.sub });
    TX(side, 640, 254, "character categories →", { "font-size": 14, fill: C.sub });
    TX(side, 640, 276, "'dog.' and 'dog?' don't", { "font-size": 14, fill: C.dim });
    TX(side, 640, 298, "waste vocabulary slots", { "font-size": 14, fill: C.dim });
    var bot = S("g", { opacity: 0 }, g);
    TX(bot, 480, 380, "50,257 tokens after merging", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
    TX(bot, 480, 412, "every possible string is encodable — <UNK> appeared 26 times in 40B training bytes",
      { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 7; i++) cells1[i].setAttribute("opacity", ease((t - i * 0.05) / 0.16));
        br.setAttribute("opacity", ease((t - 0.4) / 0.18));
        down.grow(ease((t - 0.52) / 0.16));
        for (i = 0; i < 4; i++) cells2[i].setAttribute("opacity", ease((t - 0.58 - i * 0.05) / 0.15));
        side.setAttribute("opacity", ease((t - 0.66) / 0.2));
        bot.setAttribute("opacity", ease((t - 0.78) / 0.2));
      }
    };
  });

  /* ================= Scene 4 — scaling the transformer ================= */
  step("Model: four transformer sizes, up to 1.5B params",
       "117M → 1542M params, stabilized tweaks inside — and every size still underfits WebText.",
       function (g) {
    var sizes = [
      { p: "117M", d: "12 layers · w 768" },
      { p: "345M", d: "24 layers · w 1024" },
      { p: "762M", d: "36 layers · w 1280" },
      { p: "1542M", d: "48 layers · w 1600" }
    ];
    var base = 400, maxH = 240, bw = 84, gap = 46, x0 = 90, i;
    var bars = [], vals = [], labs = [];
    for (i = 0; i < 4; i++) {
      var h = Math.max(30, (parseInt(sizes[i].p, 10) / 1542) * maxH);
      var bx = x0 + i * (bw + gap);
      bars.push(S("rect", { x: bx, y: base, width: bw, height: 0, rx: 6, fill: i === 3 ? C.teal : "#3b5878", opacity: 0.95 }, g));
      vals.push(TX(g, bx + bw / 2, base - 10, sizes[i].p, { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink, opacity: 0 }));
      labs.push(TX(g, bx + bw / 2, base + 26, sizes[i].d, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      bars[i]._h = h;
    }
    S("line", { x1: x0 - 20, y1: base, x2: x0 + 4 * (bw + gap) + 10, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var side = panel(g, 630, 140, 270, 262, { title: "stability tweaks" });
    var tweaks = ["LN → input of each block", "+ one extra LN at end",
      "residual weights init ÷ √N", "context 512 → 1024"];
    for (i = 0; i < 4; i++) {
      TX(side, 652, 190 + i * 52, "·  " + tweaks[i], { "font-size": 14.5, fill: C.sub });
    }
    var bot = S("g", { opacity: 0 }, g);
    TX(bot, 350, 462, "all four still underfit WebText — held-out perplexity kept improving",
      { "font-size": 15.5, "text-anchor": "middle", fill: C.orange });
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 4; i++) {
          var e = ease((t - 0.08 - i * 0.1) / 0.24);
          bars[i].setAttribute("height", bars[i]._h * e);
          bars[i].setAttribute("y", base - bars[i]._h * e);
          vals[i].setAttribute("opacity", e);
          vals[i].setAttribute("y", base - bars[i]._h * e - 10);
          labs[i].setAttribute("opacity", ease((t - 0.16 - i * 0.1) / 0.18));
        }
        bot.setAttribute("opacity", ease((t - 0.68) / 0.24));
      }
    };
  });  /* ================= Scene 5 — zero-shot via prompts ================= */
  step("Zero-shot: tasks as prompts, no fine-tuning",
       "CoQA gets 'A:', summarization gets 'TL;DR:', translation gets worked pairs — the LM just continues.",
       function (g) {
    var MONO = { "font-family": "ui-monospace, Menlo, monospace" };
    var cards = [
      { title: "CoQA · question answering",
        lines: [["the sky outside was a bright, clear blue… (illustrative, not from the paper)", C.sub],
                ["Q: What color is the sky?", C.ink],
                ["A:", C.orange]],
        cont: " Blue.", col: C.teal, note: "conversation history in, answer out" },
      { title: "Summarization",
        lines: [["(news article, hundreds of tokens)", C.sub],
                ["TL;DR:", C.orange]],
        cont: " …first 3 sentences…", col: C.teal, note: "top-k sampling, k = 2" },
      { title: "Translation · En → Fr",
        lines: [["The cat sits = Le chat s'assied (illustrative)", C.sub],
                ["Good morning =", C.orange]],
        cont: " Bonjour.", col: C.teal, note: "worked pairs teach the format" }
    ];
    var cw = 272, ch = 236, y0 = 148, x0 = 52, gap = 22, groups = [], i;
    for (i = 0; i < 3; i++) {
      var cx = x0 + i * (cw + gap);
      var grp = S("g", {}, g);
      panel(grp, cx, y0, cw, ch);
      TX(grp, cx + cw / 2, y0 + 30, cards[i].title, { "font-size": 15.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var ly = y0 + 62, ln = cards[i].lines;
      for (var j = 0; j < ln.length; j++) {
        var a = {};
        for (var k in MONO) a[k] = MONO[k];
        a["font-size"] = ln[j][0].length > 30 ? 11.5 : 13.5;
        a.fill = ln[j][1];
        var cut = ln[j][0];
        if (cut.length > 36) cut = cut.slice(0, 34) + "…";
        TX(grp, cx + 16, ly + j * 26, cut, a);
      }
      var cy = ly + (ln.length - 1) * 26;
      var lastLine = ln[ln.length - 1][0];
      var lw = Math.min(lastLine.length, 36);
      var cont = TX(grp, cx + 16 + lw * 8.2 + 6, cy, cards[i].cont,
        { "font-size": 13.5, fill: cards[i].col, "font-weight": 700, opacity: 0 });
      TX(grp, cx + cw / 2, y0 + ch - 18, cards[i].note, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      groups.push({ grp: grp, cont: cont });
    }
    var head = TX(g, 480, 442, "0 gradient steps on any task — the prompt is the 'fine-tuning'",
      { "font-size": 16.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 3; i++) groups[i].grp.setAttribute("opacity", ease((t - i * 0.12) / 0.2));
        for (i = 0; i < 3; i++) {
          var e = ease((t - 0.5 - i * 0.1) / 0.18);
          groups[i].cont.setAttribute("opacity", e);
        }
        head.setAttribute("opacity", ease((t - 0.78) / 0.2));
      }
    };
  });

  /* ================= Scene 6 — headline: Table 3 ================= */
  step("Headline: zero-shot GPT-2 beats supervised SOTA",
       "Table 3 — LAMBADA PPL 99.8 → 8.63, PTB 46.54 → 35.76, WikiText-103 18.3 → 17.48, with zero task labels.",
       function (g) {
    var rows = [
      { name: "WikiText-103  PPL", prev: 18.3, g2: 17.48 },
      { name: "Penn Treebank  PPL", prev: 46.54, g2: 35.76 },
      { name: "LAMBADA  PPL", prev: 99.8, g2: 8.63 }
    ];
    var bx = 320, maxW = 295, y0 = 170, rh = 92, i;
    var pBars = [], gBars = [], pVals = [], gVals = [];
    for (i = 0; i < 3; i++) {
      var ry = y0 + i * rh;
      TX(g, 60, ry + 14, rows[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 60, ry + 36, "supervised SOTA", { "font-size": 12.5, fill: C.dim });
      pBars.push(S("rect", { x: bx, y: ry + 22, width: 0, height: 17, rx: 5, fill: "#3b5878" }, g));
      pVals.push(TX(g, bx + maxW + 10, ry + 36, String(rows[i].prev), { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      TX(g, 60, ry + 62, "GPT-2 1.5B  (zero-shot)", { "font-size": 12.5, fill: C.teal });
      gBars.push(S("rect", { x: bx, y: ry + 50, width: 0, height: 17, rx: 5, fill: C.teal }, g));
      gVals.push(TX(g, bx + (rows[i].g2 / rows[i].prev) * maxW + 10, ry + 64, String(rows[i].g2),
        { "font-size": 14.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
    }
    var badge = panel(g, 745, 165, 160, 150, { stroke: C.orange, fill: "#201a10" });
    TX(badge, 825, 200, "7 of 8", { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
    TX(badge, 825, 228, "LM benchmarks:", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(badge, 825, 248, "new state of the art", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(badge, 825, 282, "zero task labels", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var memo = S("g", { opacity: 0 }, g);
    TX(memo, 480, 440, "not memorization: test sets share only 3.2% of 8-grams with WebText on average",
      { "font-size": 15.5, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        var i;
        for (i = 0; i < 3; i++) {
          var e1 = ease((t - 0.05 - i * 0.16) / 0.18);
          pBars[i].setAttribute("width", maxW * e1);
          pVals[i].setAttribute("opacity", e1);
          var e2 = ease((t - 0.15 - i * 0.16) / 0.18);
          gBars[i].setAttribute("width", (rows[i].g2 / rows[i].prev) * maxW * e2);
          gVals[i].setAttribute("opacity", e2);
        }
        memo.setAttribute("opacity", ease((t - 0.66) / 0.2));
        badge.setAttribute("opacity", ease((t - 0.55) / 0.22));
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GPT-2 (OpenAI 2019)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Language modeling alone teaches a 1.5B model to do tasks it was never fine-tuned on", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();