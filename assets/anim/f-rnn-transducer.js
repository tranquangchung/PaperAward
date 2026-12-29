/* RNN-Transducer - animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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



  /* SCENES */

  /* Scene 1 — the joint lattice: frames × labels, monotonic paths only */
  step("The joint lattice — 15 cells, each asking: emit the next label, or just advance the frame?",
    "frames run left to right, labels run bottom to top — a valid path never goes backwards",
    function (g) {
      TX(g, 40, 118, "T = 4 frames × K = 2 labels → 15 joint cells. Teal cells = one valid monotonic path emitting “a b”.", { "font-size": 16, fill: C.sub });
      var CX = function (u) { return 200 + u * 150; };
      var CY = function (v) { return 332 - v * 80; };
      /* column + row labels */
      TX(g, CX(0), 146, "start", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      for (var u = 1; u <= 4; u++) TX(g, CX(u), 146, "frame " + u, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var rowLab = ["∅", "a", "b"];
      for (var v = 0; v <= 2; v++) TX(g, 158, CY(v) + 6, rowLab[v], { "font-size": 17, "font-weight": 800, "text-anchor": "end", fill: C.sub });
      /* all 15 cells */
      var cells = [];
      for (var uu = 0; uu <= 4; uu++) {
        for (var vv = 0; vv <= 2; vv++) {
          var cc = S("rect", { x: CX(uu) - 28, y: CY(vv) - 20, width: 56, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
          cells.push(cc);
        }
      }
      /* highlighted monotonic path */
      var P = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1], [4, 2]];
      var hi = [];
      P.forEach(function (p, i) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: CX(p[0]) - 28, y: CY(p[1]) - 20, width: 56, height: 40, rx: 8, fill: "#0e2b23", stroke: C.teal, "stroke-width": 2.5 }, gp);
        hi.push(gp);
        if (i > 0) {
          var q = P[i - 1], dx = p[0] - q[0], dy = p[1] - q[1];
          if (dy > 0) TX(gp, CX(p[0]) + 36, CY(p[1]) - 24, "emit “" + rowLab[p[1]] + "”", { "font-size": 12, "font-weight": 700, fill: C.teal });
          var ln, hd;
          if (dx > 0) {
            ln = S("line", { x1: CX(q[0]) + 30, y1: CY(q[1]), x2: CX(p[0]) - 38, y2: CY(p[1]), stroke: C.teal, "stroke-width": 2 }, gp);
            hd = S("path", { d: "M " + (CX(p[0]) - 38) + " " + (CY(p[1]) - 5) + " L " + (CX(p[0]) - 30) + " " + CY(p[1]) + " L " + (CX(p[0]) - 38) + " " + (CY(p[1]) + 5) + " Z", fill: C.teal }, gp);
          } else {
            ln = S("line", { x1: CX(q[0]), y1: CY(q[1]) - 22, x2: CX(p[0]), y2: CY(p[1]) + 30, stroke: C.teal, "stroke-width": 2 }, gp);
            hd = S("path", { d: "M " + (CX(p[0]) - 5) + " " + (CY(p[1]) + 30) + " L " + CX(p[0]) + " " + (CY(p[1]) + 22) + " L " + (CX(p[0]) + 5) + " " + (CY(p[1]) + 30) + " Z", fill: C.teal }, gp);
          }
        }
      });
      var note = TX(g, 60, 396, "Labels only ever appear on up-moves: “a” after frame 2, “b” after frame 4 → output “a b”.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "audio frames T", c: C.blue, x: 260 },
        { label: "labels K", c: C.purple, x: 500 },
        { label: "moves on path", c: C.teal, x: 740 }
      ]);
      cnt.set(["4", "2", "6"]);
      return {
        update: function (t) {
          cells.forEach(function (c) { c.setAttribute("opacity", (ease(clamp(t * 4, 0, 1)) * 0.9).toFixed(2)); });
          hi.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t - 0.22 - i * 0.09) * 4, 0, 1)).toFixed(2)); });
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    }
  );

  /* Scene 2 — inside one joint cell: encoder meets predictor, softmax decides */
  step("Inside one cell: the encoder frame and the predictor history meet in a joint layer.",
    "the joint network outputs a distribution over {next label} ∪ {blank}",
    function (g) {
      TX(g, 40, 118, "Cell (frame 1, after ∅): two hidden vectors, one ReLU layer, one softmax over labels + blank.", { "font-size": 16, fill: C.sub });
      var in1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 168, width: 250, height: 58, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, in1);
      TX(in1, 185, 192, "encoder", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      TX(in1, 185, 212, "h_enc — features of frame 1", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      var in2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 262, width: 250, height: 58, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 2 }, in2);
      TX(in2, 185, 286, "predictor", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      TX(in2, 185, 306, "h_pred — labels so far: ∅", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      var jt = S("g", { opacity: 0 }, g);
      S("line", { x1: 312, y1: 197, x2: 352, y2: 226, stroke: C.line, "stroke-width": 2 }, jt);
      S("line", { x1: 312, y1: 291, x2: 352, y2: 262, stroke: C.line, "stroke-width": 2 }, jt);
      S("rect", { x: 358, y: 208, width: 222, height: 74, rx: 10, fill: "#241a10", stroke: C.orange, "stroke-width": 2 }, jt);
      TX(jt, 469, 236, "joint layer", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
      TX(jt, 469, 260, "a = ReLU(Wₐh_enc + Wₚh_pred + b)", { "font-size": 12, "text-anchor": "middle", fill: C.ink });
      var smLab = TX(g, 624, 156, "softmax  g(y | u, v)", { "font-size": 13, "font-weight": 700, fill: C.purple, opacity: 0 });
      var bars = [
        { y: 172, lab: "b", p: 0.6, col: C.teal },
        { y: 224, lab: "∅", p: 0.3, col: C.blue },
        { y: 276, lab: "a", p: 0.1, col: C.dim }
      ];
      var barEls = [];
      bars.forEach(function (b) {
        var gp = S("g", { opacity: 0 }, g);
        TX(gp, 614, b.y + 16, b.lab, { "font-size": 16, "font-weight": 800, "text-anchor": "end", fill: b.col });
        var r = S("rect", { x: 624, y: b.y, width: 0, height: 22, rx: 5, fill: b.col, opacity: 0.85 }, gp);
        var vt = TX(gp, 632, b.y + 16, b.p.toFixed(1), { "font-size": 13, "font-weight": 700, fill: C.ink });
        barEls.push({ gp: gp, r: r, vt: vt, b: b });
      });
      var note = TX(g, 60, 396, "Blank wins here — most frames emit nothing. The cell just keeps listening.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "P(b | frame 1)", c: C.teal, x: 260 },
        { label: "P(∅ | frame 1)", c: C.blue, x: 500 },
        { label: "P(a | frame 1)", c: C.dim, x: 740 }
      ]);
      cnt.set(["0.6", "0.3", "0.1"]);
      return {
        update: function (t) {
          in1.setAttribute("opacity", ease(clamp(t * 4, 0, 1)).toFixed(2));
          in2.setAttribute("opacity", ease(clamp((t - 0.08) * 4, 0, 1)).toFixed(2));
          jt.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)).toFixed(2));
          smLab.setAttribute("opacity", ease(clamp((t - 0.32) * 4, 0, 1)).toFixed(2));
          barEls.forEach(function (be, i) {
            var lt = ease(clamp((t - 0.42 - i * 0.1) * 4, 0, 1));
            be.gp.setAttribute("opacity", lt.toFixed(2));
            be.r.setAttribute("opacity", "0.85");
            be.r.setAttribute("width", (be.b.p * 360 * lt).toFixed(1));
            be.vt.setAttribute("opacity", lt.toFixed(2));
            be.vt.setAttribute("x", (632 + be.b.p * 360 * lt).toFixed(1));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.82) * 5, 0, 1)).toFixed(2));
        }
      };
    }
  );

  /* Scene 3 — training: the forward algorithm sums the valid paths */
  step("Training on target “a b” over 3 frames: probability = sum of the only valid paths.",
    "the forward recursion computes this sum in 3 × 3 cell operations, not by enumerating paths",
    function (g) {
      TX(g, 40, 118, "Frame emissions f₁={a:.5,∅:.4,b:.1}, f₂={b:.6,∅:.3,a:.1}, f₃={∅:.8,a:.1,b:.1}.", { "font-size": 15, fill: C.sub });
      var cards = [
        { x: 60, seq: "a · b · ∅", prod: "= 0.5 × 0.6 × 0.8", val: "= 0.24", col: C.teal },
        { x: 355, seq: "a · ∅ · b", prod: "= 0.5 × 0.3 × 0.1", val: "= 0.015", col: C.blue },
        { x: 650, seq: "∅ · a · b", prod: "= 0.4 × 0.1 × 0.1", val: "= 0.004", col: C.purple }
      ];
      var cardEls = [];
      cards.forEach(function (cd) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 164, width: 250, height: 104, rx: 10, fill: "#141b23", stroke: cd.col, "stroke-width": 2 }, gp);
        TX(gp, cd.x + 125, 198, cd.seq, { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: cd.col });
        TX(gp, cd.x + 125, 222, cd.prod, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(gp, cd.x + 125, 252, cd.val, { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
        cardEls.push(gp);
      });
      var sums = S("g", { opacity: 0 }, g);
      [[185, 400], [485, 480], [785, 560]].forEach(function (pr) {
        S("line", { x1: pr[0], y1: 272, x2: pr[1], y2: 304, stroke: C.line, "stroke-width": 2 }, sums);
      });
      S("rect", { x: 230, y: 308, width: 500, height: 46, rx: 10, fill: "#1c1526", stroke: C.purple, "stroke-width": 2 }, sums);
      TX(sums, 480, 338, "F(3, 2)  =  0.24 + 0.015 + 0.004  =  0.259", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      var loss = TX(g, 480, 386, "loss  =  −ln F(3, 2)  =  −ln 0.259  =  1.35", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "best path P(a·b·∅)", c: C.teal, x: 260 },
        { label: "P(target “a b”)", c: C.purple, x: 500 },
        { label: "loss  =  −ln P", c: C.orange, x: 740 }
      ]);
      cnt.set(["0.24", "0.259", "1.35"]);
      return {
        update: function (t) {
          cardEls.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t - 0.04 - i * 0.12) * 4, 0, 1)).toFixed(2)); });
          sums.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)).toFixed(2));
          loss.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
        }
      };
    }
  );

  /* Scene 4 — streaming decode: argmax per frame, collapse blanks and repeats */
  step("Inference is local: each frame emits its best guess; blanks and repeats vanish.",
    "no CTC-style peak search, no waiting for the full utterance — text streams out",
    function (g) {
      TX(g, 40, 118, "Greedy streaming over 5 frames: take the argmax, drop ∅, collapse repeated labels.", { "font-size": 16, fill: C.sub });
      var chips = [
        { lab: "a", col: C.teal }, { lab: "b", col: C.blue }, { lab: "∅", col: C.dim },
        { lab: "∅", col: C.dim }, { lab: "b", col: C.blue }
      ];
      var chipEls = [];
      chips.forEach(function (ch, i) {
        var gp = S("g", { opacity: 0 }, g);
        var x = 70 + i * 168;
        S("rect", { x: x, y: 170, width: 120, height: 70, rx: 10, fill: "#141b23", stroke: ch.col, "stroke-width": 2 }, gp);
        TX(gp, x + 60, 194, "frame " + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        TX(gp, x + 60, 226, ch.lab, { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: ch.col });
        chipEls.push(gp);
      });
      var flow = S("g", { opacity: 0 }, g);
      S("line", { x1: 480, y1: 246, x2: 480, y2: 288, stroke: C.line, "stroke-width": 2 }, flow);
      S("path", { d: "M 475 288 L 480 296 L 485 288 Z", fill: C.line }, flow);
      TX(flow, 496, 274, "drop ∅ · merge repeats", { "font-size": 13, fill: C.sub });
      S("rect", { x: 330, y: 300, width: 300, height: 58, rx: 10, fill: "#0e2b23", stroke: C.teal, "stroke-width": 2.5 }, flow);
      TX(flow, 480, 337, "output:  a b", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var note = TX(g, 60, 396, "The first “a” is out after a single frame — decoding never looks ahead.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "frames seen", c: C.blue, x: 260 },
        { label: "labels emitted", c: C.teal, x: 500 },
        { label: "frames to first label", c: C.orange, x: 740 }
      ]);
      cnt.set(["5", "2", "1"]);
      return {
        update: function (t) {
          chipEls.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t - 0.05 - i * 0.08) * 4, 0, 1)).toFixed(2)); });
          flow.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.84) * 5, 0, 1)).toFixed(2));
        }
      };
    }
  );

  /* MORE */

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
    TX(svg, 40, 54, "RNN-Transducer: emit as you listen", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A lattice of frames and labels sums every monotonic path — one token per frame, streamed live.", { "font-size": 17, fill: C.sub });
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
