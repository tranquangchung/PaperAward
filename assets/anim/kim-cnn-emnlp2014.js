  /* PaperAward animation - Convolutional Neural Networks for Sentence
     Classification (Yoon Kim, EMNLP 2014, arXiv 1408.5882) */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the whole model, left to right ---- */
  step("The full model: sentences become 300-d word2vec matrices; filters of width 3, 4 and 5 scan for n-grams; max-pooling keeps one strongest score per filter; the pooled vector goes through dropout to a softmax.",
    "300-d word2vec · widths 3/4/5 × 100 filters · one 300-d pooled vector feeds the classifier",
    function (g) {
      TX(g, 40, 128, "The whole model, left to right", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "one fixed recipe for every dataset · tuned once on SST-2 dev", { "font-size": 15, fill: C.sub });
      var st = [
        { t: "1 · sentence", lines: ["\u201cthe film was", "really great\u201d"], col: C.sub },
        { t: "2 · embedding", lines: ["n × 300 matrix", "word2vec vectors"], col: C.blue },
        { t: "3 · convolution", lines: ["h = 3, 4, 5", "100 filters each"], col: C.teal },
        { t: "4 · max-pool", lines: ["strongest match", "of each filter"], col: C.orange },
        { t: "5 · classify", lines: ["300-d vector z", "dropout → softmax"], col: C.red }
      ];
      var boxes = [];
      var w = 156, gap = 26, x0 = 38, y0 = 200, hgt = 170;
      for (var i = 0; i < st.length; i++) {
        var bx = x0 + i * (w + gap);
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: y0, width: w, height: hgt, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, grp);
        S("rect", { x: bx, y: y0, width: w, height: 5, rx: 2, fill: st[i].col }, grp);
        TX(grp, bx + w / 2, y0 + 36, st[i].t, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: bx + 18, y1: y0 + 52, x2: bx + w - 18, y2: y0 + 52, stroke: C.line }, grp);
        for (var j = 0; j < st[i].lines.length; j++) {
          TX(grp, bx + w / 2, y0 + 84 + j * 24, st[i].lines[j], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        }
        if (i < st.length - 1) {
          var ax = bx + w + 4;
          S("path", { d: "M" + ax + " " + (y0 + hgt / 2) + " l 16 0 m -6 -5 l 6 5 l -6 5", stroke: C.dim, "stroke-width": 2, fill: "none" }, grp);
        }
        boxes.push(grp);
      }
      var note = TX(g, 480, 420, "only the pooled 300-d vector reaches the classifier — no task-specific engineering", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            boxes[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.16, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp(t * 2.2 - 0.75, 0, 1)));
        }
      };
    });

  /* ---- Scene 2: one filter is an n-gram detector ---- */
  step("One filter is an n-gram detector: it slides over the sentence, scores every window with a dot product plus ReLU, and max-pooling keeps only the strongest score — one number per filter.",
    "100 filters per width, three widths → 300 feature maps → the 300-dim vector z",
    function (g) {
      TX(g, 40, 128, "A filter slides, scores, and keeps the max", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "width-3 filter over \u201cthe film was really great\u201d · c = ReLU(w · x + b)", { "font-size": 15, fill: C.sub });
      var words = ["the", "film", "was", "really", "great"];
      var cw = 92, cgap = 8, wx0 = 234, wy = 196;
      for (var i = 0; i < words.length; i++) {
        var cx = wx0 + i * (cw + cgap);
        S("rect", { x: cx, y: wy, width: cw, height: 52, rx: 8, fill: "#141a21", stroke: C.line }, g);
        TX(g, cx + cw / 2, wy + 32, words[i], { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      }
      var win = S("rect", { x: wx0 - 5, y: wy - 6, width: 3 * cw + 2 * cgap + 10, height: 64, rx: 10, fill: C.teal, "fill-opacity": 0.09, stroke: C.teal, "stroke-width": 2 }, g);
      var bars = [];
      var bhs = [58, 108, 80];
      for (var k = 0; k < 3; k++) {
        var bx = 300 + k * 120;
        var br = S("rect", { x: bx, y: 380, width: 44, height: 0, rx: 4, fill: k === 1 ? C.teal : C.blue }, g);
        var bl = TX(g, bx + 22, 398, "window " + (k + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push({ r: br, l: bl, h: bhs[k] });
      }
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 290, width: 240, height: 74, rx: 10, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, chip);
      TX(chip, 780, 320, "max-over-time", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(chip, 780, 344, "1 number per filter", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var arrow = S("path", { d: "M 560 350 C 610 350 610 327 652 327 m -8 -5 l 8 5 l -8 5", stroke: C.dim, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var note = TX(g, 480, 452, "×100 filters per width → 300 scores → pooled into z (300-dim)", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.5, 0, 1));
          var pos = tt * 2;
          win.setAttribute("x", wx0 - 5 + pos * (cw + cgap));
          for (var k = 0; k < bars.length; k++) {
            var pp = ease(clamp((pos - k + 1) * 1.6, 0, 1));
            bars[k].r.setAttribute("height", bars[k].h * pp);
            bars[k].r.setAttribute("y", 380 - bars[k].h * pp);
            bars[k].l.setAttribute("opacity", pp);
          }
          var pa = ease(clamp(t * 2 - 0.7, 0, 1));
          chip.setAttribute("opacity", pa);
          arrow.setAttribute("opacity", pa);
          note.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
        }
      };
    });

  /* ---- Scene 3: four variants, ablated ---- */
  step("Ablation on MR and MPQA: swapping random vectors for pretrained word2vec is worth about five points; fine-tuning them on the task adds a little more.",
    "accuracy % · CNN variants from Table 2 · pretrained vectors matter most",
    function (g) {
      TX(g, 40, 128, "Same CNN, four ways to get word vectors", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "random init loses ~5 points vs pretrained word2vec · fine-tuning adds +0.5 MR", { "font-size": 15, fill: C.sub });
      var legend = [
        { t: "rand", c: C.dim }, { t: "static", c: C.blue },
        { t: "non-static", c: C.teal }, { t: "multichannel", c: C.orange }
      ];
      var lx = 165;
      for (var i = 0; i < legend.length; i++) {
        S("rect", { x: lx, y: 180, width: 14, height: 14, rx: 3, fill: legend[i].c }, g);
        TX(g, lx + 20, 192, legend[i].t, { "font-size": 13.5, fill: C.sub });
        lx += legend[i].t.length * 8 + 66;
      }
      var base = 440, maxH = 232;
      var groups = [
        { name: "MR · movie reviews", x0: 150, vals: [76.1, 81.0, 81.5, 81.1] },
        { name: "MPQA · opinion polarity", x0: 560, vals: [83.4, 89.6, 89.5, 89.4] }
      ];
      var bars = [];
      for (var gi = 0; gi < groups.length; gi++) {
        var gr = groups[gi];
        TX(g, gr.x0 + 152, 468, gr.name, { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
        for (var bi = 0; bi < 4; bi++) {
          var bx = gr.x0 + bi * 70;
          var h = gr.vals[bi] / 100 * maxH;
          var col = [C.dim, C.blue, C.teal, C.orange][bi];
          var r = S("rect", { x: bx, y: base, width: 54, height: 0, rx: 4, fill: col }, g);
          var v = TX(g, bx + 27, base - 8, gr.vals[bi].toFixed(1), { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, v: v, h: h, d: gi * 0.08 + bi * 0.05 });
        }
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - 0.15 - bars[i].d) * 2.2, 0, 1));
            bars[i].r.setAttribute("height", bars[i].h * pp);
            bars[i].r.setAttribute("y", base - bars[i].h * pp);
            bars[i].v.setAttribute("y", base - bars[i].h * pp - 7);
            bars[i].v.setAttribute("opacity", pp);
          }
        }
      };
    });

  /* ---- Scene 4: fine-tuning changes what words mean ---- */
  step("After fine-tuning, the nearest neighbors of \u201cbad\u201d and \u201cgood\u201d become genuinely task-aware: \u201cbad\u201d stops being near \u201cgood\u201d, \u201cgood\u201d moves near \u201cnice\u201d, and \u201c!\u201d neighbors effusive praise.",
    "top-4 cosine neighbors, multichannel model on SST-2 · Table 3 and §4.2",
    function (g) {
      TX(g, 40, 128, "Fine-tuning changes what words mean", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "4 nearest neighbors by cosine similarity · Table 3", { "font-size": 15, fill: C.sub });
      var cards = [
        { x: 40, q: "\u201cbad\u201d", s: ["good", "terrible", "horrible", "lousy"], f: ["terrible", "horrible", "lousy", "stupid"], strike: 0, teal: -1 },
        { x: 500, q: "\u201cgood\u201d", s: ["great", "bad", "terrific", "decent"], f: ["nice", "decent", "solid", "terrific"], strike: 1, teal: 0 }
      ];
      var groups = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 185, width: 420, height: 235, rx: 12, fill: "#141a21", stroke: C.line }, grp);
        TX(grp, cd.x + 24, 218, "neighbors of " + cd.q, { "font-size": 16.5, "font-weight": 700, fill: C.ink });
        TX(grp, cd.x + 24, 250, "static word2vec", { "font-size": 12.5, fill: C.dim });
        for (var j = 0; j < 4; j++) {
          var sx = cd.x + 24 + j * 96;
          var isStrike = (j === cd.strike);
          S("rect", { x: sx, y: 260, width: 86, height: 30, rx: 6, fill: "#1a222c", stroke: isStrike ? C.red : C.line }, grp);
          TX(grp, sx + 43, 280, cd.s[j], { "font-size": 13, fill: isStrike ? C.red : C.sub, "text-anchor": "middle", "text-decoration": isStrike ? "line-through" : "none" });
        }
        TX(grp, cd.x + 24, 322, "fine-tuned", { "font-size": 12.5, fill: C.dim });
        for (var k = 0; k < 4; k++) {
          var fx = cd.x + 24 + k * 96;
          var isTeal = (k === cd.teal);
          S("rect", { x: fx, y: 332, width: 86, height: 30, rx: 6, fill: isTeal ? "#12352c" : "#1a222c", stroke: isTeal ? C.teal : C.line }, grp);
          TX(grp, fx + 43, 352, cd.f[k], { "font-size": 13, "font-weight": isTeal ? 700 : 400, fill: isTeal ? C.teal : C.ink, "text-anchor": "middle" });
        }
        groups.push(grp);
      }
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 440, width: 880, height: 52, rx: 10, fill: "#141a21", stroke: C.line }, strip);
      TX(strip, 60, 472, "fine-tuned \u201c!\u201d  →  2,500 · lush · beautiful · terrific", { "font-size": 14, fill: C.sub });
      TX(strip, 560, 472, "fine-tuned \u201c,\u201d  →  but · a · and", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease(clamp(t * 2.4 - i * 0.3, 0, 1)));
          }
          strip.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
        }
      };
    });

  /* ---- Scene 5: MR wall ---- */
  step("On MR the CNN tops the leaderboard: 81.5 beats every prior system, including the strong Sent-Parser; the randomly initialized CNN (76.1) is below most structured models there.",
    "test accuracy % · Table 2 · Sent-Parser was the strongest prior MR system",
    function (g) {
      TX(g, 40, 128, "MR: the CNN tops the leaderboard", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "test accuracy % · CNN vs six prior systems · Table 2", { "font-size": 15, fill: C.sub });
      var rows = [
        { n: "CNN non-static (ours)", v: 81.5, col: C.teal, ours: 1 },
        { n: "Sent-Parser", v: 79.5, col: C.blue },
        { n: "NBSVM", v: 79.4, col: C.blue },
        { n: "MNB", v: 79.0, col: C.blue },
        { n: "CCAE", v: 77.8, col: C.blue },
        { n: "RAE", v: 77.7, col: C.blue },
        { n: "Tree-CRF", v: 77.3, col: C.blue },
        { n: "CNN random init", v: 76.1, col: C.dim, ours: 1 }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var ry = 195 + i * 33;
        TX(g, 40, ry + 15, rows[i].n, { "font-size": 14.5, fill: rows[i].ours ? C.ink : C.sub });
        var bw = rows[i].v / 82 * 560;
        var br = S("rect", { x: 210, y: ry, width: 0, height: 21, rx: 4, fill: rows[i].col }, g);
        var vt = TX(g, 218, ry + 15.5, "", { "font-size": 13.5, "font-weight": 700, fill: rows[i].ours ? C.ink : C.sub });
        bars.push({ r: br, v: vt, w: bw, row: rows[i], d: i * 0.09 });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var pp = ease(clamp((t - 0.1 - b.d) * 2.4, 0, 1));
            b.r.setAttribute("width", b.w * pp);
            b.v.setAttribute("x", 218 + b.w * pp);
            b.v.textContent = b.row.v.toFixed(1);
            b.v.setAttribute("opacity", pp);
          }
        }
      };
    });

  /* ---- Scene 6: headline — 4 of 7 SOTA ---- */
  step("The headline: one fixed architecture reaches the best accuracy in Table 2 on four of seven datasets, while trailing the best prior system by 0.2 to 1.4 points on the other three.",
    "best CNN variant per dataset vs best prior method · Table 2 · ✓ = new state of the art",
    function (g) {
      TX(g, 40, 128, "Same recipe: state of the art on 4 of 7", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "best CNN variant vs best prior method per dataset · Table 2", { "font-size": 15, fill: C.sub });
      var chips = [
        { n: "MR", c: 81.5, p: 79.5, win: 1 },
        { n: "SST-1", c: 48.0, p: 48.7, win: 0 },
        { n: "SST-2", c: 88.1, p: 87.8, win: 1 },
        { n: "Subj", c: 93.4, p: 93.6, win: 0 },
        { n: "TREC", c: 93.6, p: 95.0, win: 0 },
        { n: "CR", c: 85.0, p: 82.7, win: 1 },
        { n: "MPQA", c: 89.6, p: 87.2, win: 1 }
      ];
      var cards = [];
      for (var i = 0; i < chips.length; i++) {
        var ch = chips[i];
        var row = i < 4 ? 0 : 1;
        var col = i < 4 ? i : i - 4;
        var x = row === 0 ? 40 + col * 225 : 150 + col * 225;
        var y = row === 0 ? 185 : 330;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 205, height: 128, rx: 12, fill: "#141a21", stroke: ch.win ? C.teal : C.line, "stroke-width": ch.win ? 1.8 : 1.2 }, grp);
        TX(grp, x + 16, y + 30, ch.n, { "font-size": 15, fill: C.sub });
        TX(grp, x + 16, y + 72, ch.c.toFixed(1), { "font-size": 30, "font-weight": 800, fill: ch.win ? C.teal : C.ink });
        TX(grp, x + 16, y + 100, "vs " + ch.p.toFixed(1), { "font-size": 13, fill: C.dim });
        TX(grp, x + 185, y + 34, ch.win ? "✓" : "✗", { "font-size": 20, "font-weight": 700, fill: ch.win ? C.teal : C.red, "text-anchor": "middle" });
        cards.push({ g: grp, d: i * 0.1 });
      }
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) {
            var pp = ease(clamp((t - 0.05 - cards[i].d) * 2.4, 0, 1));
            cards[i].g.setAttribute("opacity", pp);
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "Kim CNN: one filter recipe, 7 datasets", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yoon Kim (EMNLP 2014) · word2vec + CNN · 4 of 7 SOTA", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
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
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();