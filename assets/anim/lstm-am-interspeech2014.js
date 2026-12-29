/* LSTM Acoustic Modeling (Interspeech 2014) — animated explainer.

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
  /* ---------- scene 1: the problem ---------- */
  step("DNNs see a fixed window; LSTMP carries context in a state",
    "Google Voice Search · 3M utterances (~1900 h) · 40-d log-filterbank every 10 ms", function (g) {
    var i, x;
    for (i = 0; i < 24; i++) {
      S("circle", { cx: 80 + i * 34, cy: 150, r: 5, fill: i >= 8 && i <= 10 ? C.orange : C.dim }, g);
    }
    S("rect", { x: 342, y: 122, width: 100, height: 56, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    TX(g, 392, 112, "DNN: fixed window", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 100, y1: 216, x2: 806, y2: 216, stroke: C.teal, "stroke-width": 2 }, g);
    S("path", { d: "M 806 216 l -10 -5 l 0 10 z", fill: C.teal }, g);
    TX(g, 450, 240, "LSTM state carries context across every frame", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var cards = [
      ["3M utterances", "~1900 hours of speech"],
      ["14247 CD states", "softmax the net must feed"],
      ["85M DNN baseline", "11.3% WER, weeks to train"]
    ];
    for (i = 0; i < 3; i++) {
      x = 90 + i * 270;
      S("rect", { x: x, y: 280, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x + 120, 306, cards[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + 120, 328, cards[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { x: 220, c: C.blue, label: "hours of speech" },
      { x: 480, c: C.orange, label: "output states" },
      { x: 740, c: C.sub, label: "DNN parameters" }
    ]);
    cnt.set(["1900", "14247", "85M"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 2: memory block ---------- */
  step("One memory block: three gates decide what to remember",
    "Additive cell update keeps gradients alive over long spans of speech", function (g) {
    S("line", { x1: 60, y1: 250, x2: 150, y2: 250, stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 60, 236, "x_t", { "font-size": 13, fill: C.sub });
    S("circle", { cx: 180, cy: 250, r: 22, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 180, 255, "g", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 202, y1: 250, x2: 300, y2: 250, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("circle", { cx: 330, cy: 250, r: 30, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 330, 246, "cell", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 330, 262, "c_t", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 360, y1: 250, x2: 440, y2: 250, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("circle", { cx: 470, cy: 250, r: 22, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 470, 255, "h", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 492, y1: 250, x2: 560, y2: 250, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("circle", { cx: 590, cy: 250, r: 22, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 590, 255, "o_t", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    S("line", { x1: 612, y1: 250, x2: 700, y2: 250, stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 710, 255, "m_t", { "font-size": 13, fill: C.ink });
    S("circle", { cx: 260, cy: 150, r: 20, fill: "#141b23", stroke: C.red, "stroke-width": 1.5 }, g);
    TX(g, 260, 155, "i_t", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
    S("circle", { cx: 260, cy: 350, r: 20, fill: "#141b23", stroke: C.red, "stroke-width": 1.5 }, g);
    TX(g, 260, 355, "f_t", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
    S("line", { x1: 278, y1: 162, x2: 312, y2: 226, stroke: C.red, "stroke-width": 1.2 }, g);
    S("line", { x1: 278, y1: 338, x2: 312, y2: 274, stroke: C.red, "stroke-width": 1.2 }, g);
    S("line", { x1: 356, y1: 222, x2: 574, y2: 232, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
    TX(g, 465, 208, "peephole: gates see c_t", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 260, 122, "write", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 260, 392, "forget", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 330, "c_t = f_t ⊙ c_{t-1} + i_t ⊙ g(...)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 356, "m_t = o_t ⊙ h(c_t)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.red, label: "gates" },
      { x: 480, c: C.teal, label: "memory cell" },
      { x: 720, c: C.orange, label: "output mask" }
    ]);
    cnt.set(["3", "1", "o_t"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 3: LSTMP projection ---------- */
  step("Project 2048 cells to 512: recurrence and output shrink",
    "The rerouted blue loop is the only change from a textbook LSTM block", function (g) {
    S("rect", { x: 100, y: 150, width: 80, height: 150, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 140, 218, "2048", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 140, 240, "cells", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 180, y1: 225, x2: 268, y2: 225, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("rect", { x: 270, y: 195, width: 60, height: 60, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 300, 220, "r", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 300, 240, "512", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    S("path", { d: "M 270 210 C 220 160 160 140 140 148", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    S("path", { d: "M 140 148 l 12 -2 l -4 10 z", fill: C.blue }, g);
    TX(g, 205, 132, "recurrence r_{t-1}", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 330, y1: 225, x2: 420, y2: 225, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("rect", { x: 422, y: 195, width: 90, height: 60, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 467, 220, "softmax", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    TX(g, 467, 240, "y_t", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    var lines = [
      "recurrent: 4·n_c·n_r = 4·2048·512 = 4.2M   (standard: 4·2048² = 16.8M)",
      "output: n_r·n_o = 512·14247 = 7.3M   (standard: 2048·14247 = 29.2M)",
      "saving factor n_c/n_r = 4 while the memory stays 2048 cells"
    ];
    for (var i = 0; i < 3; i++) {
      TX(g, 480, 320 + i * 26, lines[i], { "font-size": 13, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "memory cells" },
      { x: 480, c: C.blue, label: "projection units" },
      { x: 720, c: C.orange, label: "recurrence saving" }
    ]);
    cnt.set(["2048", "512", "4×"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 4: distributed ASGD ---------- */
  step("500 machines, 3 threads each, one sharded parameter server",
    "Truncated backprop through 20 frames; gradients flow asynchronously", function (g) {
    var r, c2, i;
    for (r = 0; r < 4; r++) {
      for (c2 = 0; c2 < 5; c2++) {
        i = r * 5 + c2;
        S("rect", { x: 70 + c2 * 78, y: 120 + r * 58, width: 62, height: 42, rx: 5, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 101 + c2 * 78, 138 + r * 58, "m" + i, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        TX(g, 101 + c2 * 78, 154 + r * 58, "3 thr", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      }
    }
    TX(g, 264, 108, "500 machines total", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    for (i = 0; i < 3; i++) {
      S("rect", { x: 620, y: 122 + i * 62, width: 180, height: 48, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 710, 142 + i * 62, "shard " + i, { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      TX(g, 710, 160 + i * 62, "weights of L" + (i + 1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 710, 108, "parameter server (sharded)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 470, y1: 205, x2: 612, y2: 150, stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
    S("line", { x1: 470, y1: 235, x2: 612, y2: 300, stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
    TX(g, 545, 350, "async SGD · lr 5e-06 → 1e-05 exp decay · grads clipped to [-50, 50]", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 545, 376, "minibatch = 3 utterances × 4 subsequences × 20 frames = 240 frames", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "machines" },
      { x: 480, c: C.orange, label: "threads each" },
      { x: 720, c: C.teal, label: "frames per update" }
    ]);
    cnt.set(["500", "3", "240"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 5: Table 1 ---------- */
  step("Table 1: projection + depth beat raw cell count",
    "WER on 22.5k held-out test utterances · rows are LSTM/LSTMP configs", function (g) {
    var rows = [
      ["750 cells · 1L LSTM", 12.4, C.dim],
      ["600 cells · 2L LSTM", 11.3, C.sub],
      ["840 cells · 5L LSTM", 10.9, C.blue],
      ["2048+512 · 2L LSTMP", 10.8, C.teal],
      ["800+512 · 2L LSTMP", 10.7, C.orange]
    ];
    var i, y, w;
    for (i = 0; i < rows.length; i++) {
      y = 118 + i * 40;
      TX(g, 60, y + 14, rows[i][0], { "font-size": 12, fill: C.sub });
      w = (rows[i][1] - 10) * 90;
      S("rect", { x: 280, y: y, width: w, height: 20, rx: 4, fill: rows[i][2] }, g);
      TX(g, 292 + w, y + 15, rows[i][1] + "%", { "font-size": 13, "font-weight": 800, fill: C.ink });
    }
    S("rect", { x: 620, y: 110, width: 290, height: 190, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 765, 134, "The overfit trap", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 765, 156, "6000 cells + 800 hidden, 1 layer", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 660, y: 170, width: 150, height: 18, rx: 4, fill: C.red }, g);
    TX(g, 818, 184, "train 74.9%", { "font-size": 11, fill: C.red });
    S("rect", { x: 660, y: 196, width: 135, height: 18, rx: 4, fill: C.teal }, g);
    TX(g, 803, 210, "dev 67.3%", { "font-size": 11, fill: C.teal });
    TX(g, 765, 240, "36M params fit the training set", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 765, 258, "but generalize worse than 13M", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 765, 284, "small + deep + projected wins", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.dim, label: "1-layer baseline WER" },
      { x: 480, c: C.teal, label: "13M LSTMP WER" },
      { x: 720, c: C.orange, label: "train-vs-dev gap (36M)" }
    ]);
    cnt.set(["12.4%", "10.7%", "7.6 pts"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 6: headline ---------- */
  step("13M LSTMP: 10.7% WER in 48 h vs 85M DNN in weeks",
    "Same accuracy, a fraction of the parameters, and days instead of weeks", function (g) {
    S("rect", { x: 70, y: 112, width: 380, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 260, 140, "LSTMP 13M · 2 layers", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 260, 186, "10.7% WER", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 260, 216, "48 hours on 500 machines", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 260, 240, "1900 h · 3M utterances", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 510, y: 112, width: 380, height: 150, rx: 10, fill: "#141b23", stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 700, 140, "DNN 85M · 5 layers", { "font-size": 15, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 186, "11.3% WER", { "font-size": 30, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 216, "weeks of training", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 700, 240, "fixed 22-frame window", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, 120, 300, "Scale the RNN with data:", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var pts = [[380, 340, "48 h → 10.9%"], [560, 320, "100 h → 10.7%"], [740, 300, "200 h → 10.5%"]];
    S("line", { x1: 360, y1: 348, x2: 770, y2: 292, stroke: C.blue, "stroke-width": 2 }, g);
    var i, p;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      S("circle", { cx: p[0], cy: p[1], r: 5, fill: C.blue }, g);
      TX(g, p[0], p[1] - 14, p[2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "LSTMP WER" },
      { x: 480, c: C.orange, label: "parameters" },
      { x: 720, c: C.blue, label: "training time" }
    ]);
    cnt.set(["10.7%", "13M", "48 h"]);
    return { update: function (t) { return {}; } };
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
    TX(svg, 40, 54, "LSTMP: Small Recurrence, Big Memory", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sak, Senior & Beaufays · Interspeech 2014 · a projection layer that made LSTMs train at scale",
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