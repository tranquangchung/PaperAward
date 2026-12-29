/* JSCC of Text (ICASSP 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* ---------- scene 1: the whole link ---------- */
  step("Sentence in, 400 bits through a lossy channel, meaning out",
    "Farsad, Rao, Goldsmith · ICASSP 2018 · trained on Europarl", function (g) {
    var boxes = [
      ["sentence", "the car stopped", C.ink],
      ["2×BLSTM", "2 stacks × 256", C.blue],
      ["binarize β", "→ ±1, ℓ = 400", C.orange],
      ["erasure", "dropout(b, 0.05)", C.red],
      ["2×LSTM", "512 units + beam", C.teal]
    ];
    var i, bx;
    for (i = 0; i < 5; i++) {
      bx = 20 + i * 180;
      S("rect", { x: bx, y: 140, width: 150, height: 64, rx: 10, fill: "#141b23", stroke: boxes[i][2], "stroke-width": 1.5 }, g);
      TX(g, bx + 75, 166, boxes[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx + 75, 188, boxes[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      if (i < 4) TX(g, bx + 158, 178, "→", { "font-size": 18, fill: C.dim });
    }
    TX(g, 815, 236, "RX: the automobile stopped", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var dot = S("circle", { cx: 20, cy: 172, r: 5, fill: C.teal }, g);
    var cnt = makeCounters(g, [
      { x: 180, c: C.blue, label: "GloVe dims" },
      { x: 450, c: C.orange, label: "bits per sentence" },
      { x: 720, c: C.red, label: "erasure p_d" }
    ]);
    cnt.set(["200", "400", "0.05"]);
    return {
      update: function (t) { dot.setAttribute("cx", String(lerp(20, 880, ease(t)))); }
    };
  });

  /* ---------- scene 2: stochastic binarizer ---------- */
  step("Stochastic binarizer: round to ±1, biased toward the nearer sign",
    "Eq. 6-7: β(x) = x + Zx with P(Zx = 1-x) = (1+x)/2", function (g) {
    TX(g, 120, 128, "P(β(x) = +1) = (1 + x) / 2", { "font-size": 16, fill: C.ink });
    TX(g, 120, 154, "E[β(x)] = x, so gradients pass through unchanged", { "font-size": 13, fill: C.dim });
    S("line", { x1: 120, y1: 210, x2: 780, y2: 210, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 112, 214, "-1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    TX(g, 450, 228, "0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, 788, 214, "+1", { "font-size": 12, fill: C.dim });
    var vals = [
      { v: -0.6, col: C.red, res: "rounds to -1 (flip 0.80)" },
      { v: 0.3, col: C.orange, res: "rounds to +1 (flip 0.35)" },
      { v: 0.8, col: C.teal, res: "rounds to +1 (flip 0.10)" }
    ];
    var stems = [], res = [], j, X, stem, lab, rl;
    for (j = 0; j < 3; j++) {
      X = 450 + vals[j].v * 330;
      stem = S("line", { x1: X, y1: 210, x2: X, y2: 210 - vals[j].v * 90, stroke: vals[j].col, "stroke-width": 3 }, g);
      S("circle", { cx: X, cy: 210 - vals[j].v * 90, r: 5, fill: vals[j].col }, g);
      lab = TX(g, X, vals[j].v >= 0 ? 210 - vals[j].v * 90 - 12 : 210 - vals[j].v * 90 + 22,
        "x = " + vals[j].v.toFixed(1), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      rl = TX(g, X - 80, 300 + j * 34, vals[j].res, { "font-size": 13, fill: vals[j].col, opacity: 0 });
      stems.push(stem); res.push(rl);
    }
    var cnt = makeCounters(g, [
      { x: 250, c: C.red, label: "flip prob, x = -0.6" },
      { x: 450, c: C.orange, label: "flip prob, x = 0.3" },
      { x: 650, c: C.teal, label: "flip prob, x = 0.8" }
    ]);
    cnt.set(["0.80", "0.35", "0.10"]);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.6, 0, 1)), j2;
        for (j2 = 0; j2 < 3; j2++) {
          stems[j2].setAttribute("y2", String(210 - vals[j2].v * 90 * e));
          res[j2].setAttribute("opacity", String(clamp((t - 0.45 - j2 * 0.12) * 6, 0, 1)));
        }
      }
    };
  });

  /* ---------- scene 3: erasure channel ---------- */
  step("Erasure channel = dropout: each bit vanishes with probability p_d",
    "Eq. 8: o = dropout(b, p_d); erased positions are read as 0", function (g) {
    var rnd = mulberry32(7), i, X;
    var bits = [], j;
    for (i = 0; i < 40; i++) bits.push(rnd() < 0.5 ? -1 : 1);
    var drop = [5, 17, 29, 36];
    TX(g, 40, 176, "b", { "font-size": 15, fill: C.ink });
    TX(g, 40, 266, "o", { "font-size": 15, fill: C.ink });
    for (i = 0; i < 40; i++) {
      X = 70 + i * 19;
      S("rect", { x: X, y: 150, width: 14, height: 24, rx: 3, fill: bits[i] > 0 ? C.teal : C.red, opacity: 0.85 }, g);
      j = drop.indexOf(i);
      var sq = S("rect", { x: X, y: 240, width: 14, height: 24, rx: 3, fill: j >= 0 ? C.dim : (bits[i] > 0 ? C.teal : C.red), opacity: j >= 0 ? 0 : 0.85 }, g);
      if (j >= 0) { sq._d = j; }
      TX(g, X + 7, 288, bits[i] > 0 ? "+1" : "-1", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 70, 330, "4 of 40 shown for clarity; at p_d = 0.05 about 20 of 400 bits vanish", { "font-size": 13, fill: C.sub });
    TX(g, 70, 356, "the receiver knows exactly which positions hold 0", { "font-size": 13, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 200, c: C.ink, label: "bits sent" },
      { x: 450, c: C.red, label: "dropped at p_d = 0.05" },
      { x: 700, c: C.teal, label: "bits arrive" }
    ]);
    cnt.set(["400", "≈20", "380"]);
    return {
      update: function (t) {
        var kids = g.querySelectorAll("rect"), k;
        for (k = 0; k < kids.length; k++) {
          if (kids[k]._d != null) kids[k].setAttribute("opacity", String(clamp((t - 0.25 - kids[k]._d * 0.15) * 8, 0, 1) * 0.9));
        }
      }
    };
  });

  /* ---------- scene 4: decoder ---------- */
  step("Decoder: bits seed LSTM memory; feedback anneals from truth to self",
    "Eq. 9-11: the code becomes h0 and c0 of the decoder stack", function (g) {
    var i, X;
    for (i = 0; i < 10; i++) {
      S("rect", { x: 50 + i * 16, y: 140, width: 12, height: 22, rx: 2, fill: i % 3 === 2 ? C.dim : C.teal, opacity: i % 3 === 2 ? 0.9 : 0.8 }, g);
    }
    TX(g, 50, 186, "o (received bits)", { "font-size": 12, fill: C.dim });
    TX(g, 250, 152, "→", { "font-size": 18, fill: C.dim });
    S("rect", { x: 280, y: 122, width: 190, height: 40, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 375, 147, "h0 = tanh(W h' + a)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 280, y: 178, width: 190, height: 40, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 375, 203, "c0 = W c' + a", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 168, "→", { "font-size": 18, fill: C.dim });
    S("rect", { x: 510, y: 122, width: 150, height: 96, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 585, 160, "2×LSTM", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 585, 182, "512 units", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 585, 240, "<sos> in, words out →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var words = ["the", "automobile", "stopped"];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 700, y: 128 + i * 34, width: 130, height: 26, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
      TX(g, 765, 146 + i * 34, words[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    }
    TX(g, 672, 168, "→", { "font-size": 18, fill: C.dim });
    /* scheduled sampling mini-plot */
    S("line", { x1: 90, y1: 396, x2: 330, y2: 396, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 90, y1: 300, x2: 90, y2: 396, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 84, 306, "1", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    TX(g, 84, 399, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    TX(g, 96, 292, "P(feed true previous word)", { "font-size": 12, fill: C.sub });
    var curve = S("polyline", { points: "90,302 150,318 210,352 270,382 330,394", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    TX(g, 210, 412, "training progress →", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 480, c: C.blue, label: "decoder layers" },
      { x: 640, c: C.teal, label: "units per layer" },
      { x: 800, c: C.orange, label: "truth-feedback anneal" }
    ]);
    cnt.set(["2", "512", "1→0"]);
    return {
      update: function (t) {
        var e = ease(t);
        var pts = [], i2;
        for (i2 = 0; i2 <= 4; i2++) {
          var px = 90 + i2 * 60, py = 302 + i2 * i2 * 4.6 + i2 * 12 * e;
          pts.push(px + "," + Math.min(py, 394));
        }
        curve.setAttribute("points", pts.join(" "));
      }
    };
  });

  /* ---------- scene 5: semantic clusters ---------- */
  step("Codes cluster by meaning (Fig. 2d): synonyms stay close",
    "MDS map of Hamming distances between learned 400-bit codes", function (g) {
    S("rect", { x: 70, y: 120, width: 540, height: 270, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
    var xt = [-20, 0, 20, 40], yt = [-20, -10, 0, 10], i;
    for (i = 0; i < 4; i++) {
      TX(g, 70 + (xt[i] + 20) * 9, 406, String(xt[i]), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 62, 390 - (yt[i] + 20) * 7.3 + 4, String(yt[i]), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    }
    legend(g, [
      { c: C.ink, label: "car set" },
      { c: C.red, label: "girl set" },
      { c: C.teal, label: "politicians set" }
    ], 100, 70);
    function PX(u) { return 70 + (u + 20) * 9; }
    function PY(v) { return 390 - (v + 20) * 7.3; }
    var groups = [
      { col: C.ink, shape: "c", pts: [[-17, 6, "A vehicle is approaching"], [-18, -2, "An automobile is arriving"], [-8, -4.5, "The car is coming"], [-16, -11, "A car will drive by"]] },
      { col: C.red, shape: "t", pts: [[18, -1, "The woman said that to him"], [10, -5, "The girl told him that"], [13, -14, "The girl declared it to him"], [7, -19, "A female person uttered it"]] },
      { col: C.teal, shape: "s", pts: [[-1, 16, "Politicians have voted"], [2, 15, "Politicians have elected"], [12, 10, "few politicians decided"], [28, 11, "the politicians have chosen"]] }
    ];
    var gEls = [], gi, pi, pt, sh;
    for (gi = 0; gi < 3; gi++) {
      var grp = S("g", { opacity: 0 }, g);
      gEls.push(grp);
      for (pi = 0; pi < groups[gi].pts.length; pi++) {
        pt = groups[gi].pts[pi];
        sh = S("g", {}, grp);
        if (groups[gi].shape === "c") S("circle", { cx: PX(pt[0]), cy: PY(pt[1]), r: 4, fill: groups[gi].col }, sh);
        else if (groups[gi].shape === "t") S("path", { d: "M" + PX(pt[0]) + "," + (PY(pt[1]) - 5) + " l5,9 l-10,0 z", fill: groups[gi].col }, sh);
        else S("rect", { x: PX(pt[0]) - 4, y: PY(pt[1]) - 4, width: 8, height: 8, fill: groups[gi].col }, sh);
        var ly = PY(pt[1]) + 4;
        if (gi === 2 && pi === 0) ly = PY(pt[1]) - 10;
        if (pt[1] < -17) ly = PY(pt[1]) - 8;
        TX(sh, PX(pt[0]) + 9, ly, pt[2], { "font-size": 11, fill: C.sub });
      }
    }
    var cnt = makeCounters(g, [
      { x: 220, c: C.ink, label: "synonym clusters" },
      { x: 480, c: C.sub, label: "sentences mapped" },
      { x: 740, c: C.teal, label: "bits per code" }
    ]);
    cnt.set(["3", "12", "400"]);
    return {
      update: function (t) {
        for (var i2 = 0; i2 < 3; i2++) gEls[i2].setAttribute("opacity", String(clamp((t - 0.12 - i2 * 0.25) * 5, 0, 1)));
      }
    };
  });

  /* ---------- scene 6: headline result ---------- */
  step("At 400 bits the learned link wins once sentences pass 20 words",
    "Fig. 2c: WER vs sentence length at 400 bits, p_d = 0.05", function (g) {
    var i;
    S("line", { x1: 90, y1: 380, x2: 600, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 90, y1: 120, x2: 90, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
    for (i = 0; i <= 5; i++) {
      var w = i * 0.1, Y = 380 - w * 520;
      S("line", { x1: 84, y1: Y, x2: 90, y2: Y, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 78, Y + 4, w.toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    }
    for (i = 5; i <= 30; i += 5) {
      var X = 90 + (i - 5) * 20;
      S("line", { x1: X, y1: 380, x2: X, y2: 386, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, X, 400, String(i), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 95, 112, "word error rate", { "font-size": 12, fill: C.sub });
    legend(g, [
      { c: C.ink, label: "bit5" },
      { c: C.red, label: "huffman" },
      { c: C.blue, label: "gzip" },
      { c: C.teal, label: "DeepNN" }
    ], 108, 330);
    S("line", { x1: 390, y1: 130, x2: 390, y2: 380, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    TX(g, 398, 148, "bits turn scarce", { "font-size": 12, fill: C.dim });
    function PX(len) { return 90 + (len - 5) * 20; }
    function PY(wer) { return 380 - wer * 520; }
    var curves = [
      { c: C.ink, dash: "2 5", pts: [[5, 0.01], [10, 0.02], [15, 0.05], [17, 0.10], [20, 0.20], [25, 0.38], [30, 0.52]] },
      { c: C.red, dash: "7 4", pts: [[5, 0.01], [10, 0.015], [15, 0.03], [17, 0.06], [20, 0.12], [25, 0.28], [30, 0.43]] },
      { c: C.blue, dash: "10 4 2 4", pts: [[5, 0.008], [10, 0.01], [15, 0.015], [17, 0.03], [20, 0.06], [25, 0.22], [30, 0.37]] },
      { c: C.teal, dash: null, pts: [[5, 0.005], [10, 0.005], [15, 0.01], [17, 0.015], [20, 0.02], [25, 0.09], [30, 0.16]] }
    ];
    var pls = [], ci;
    for (ci = 0; ci < 4; ci++) {
      var str = [], k;
      for (k = 0; k < curves[ci].pts.length; k++) str.push(PX(curves[ci].pts[k][0]) + "," + PY(curves[ci].pts[k][1]));
      var at = { points: str.join(" "), fill: "none", stroke: curves[ci].c, "stroke-width": 2.5, opacity: 0 };
      if (curves[ci].dash) at["stroke-dasharray"] = curves[ci].dash;
      pls.push(S("polyline", at, g));
    }
    var cnt = makeCounters(g, [
      { x: 200, c: C.ink, label: "bits per sentence" },
      { x: 450, c: C.red, label: "erasure prob" },
      { x: 700, c: C.teal, label: "words: learned link wins beyond" }
    ]);
    cnt.set(["400", "0.05", "20"]);
    return {
      update: function (t) {
        for (var i2 = 0; i2 < 4; i2++) pls[i2].setAttribute("opacity", String(clamp((t - 0.08 - i2 * 0.18) * 5, 0, 1)));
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
    TX(svg, 40, 54, "JSCC of Text: Bits to Meaning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Farsad, Rao & Goldsmith · ICASSP 2018 · an RNN link that trades exact words for preserved meaning",
      { "font-size": 16, fill: C.sub });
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