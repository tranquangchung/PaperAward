/* decomposable-attn-emnlp2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/decomposable-attn-emnlp2016.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1: the NLI task ============ */
  step("NLI: decide if the hypothesis follows from the premise", "Parikh et al. 2016 · SNLI (570K pairs)", function (g) {
    TX(g, 60, 130, "Premise", { "font-size": 15, fill: C.sub, opacity: 0 });
    S("rect", { x: 60, y: 142, width: 840, height: 52, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 80, 174, "Two kids are standing in the ocean hugging each other.", { "font-size": 16, fill: C.ink, opacity: 0 });
    TX(g, 60, 226, "Hypothesis", { "font-size": 15, fill: C.sub, opacity: 0 });
    S("rect", { x: 60, y: 238, width: 840, height: 52, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 80, 270, "Two kids enjoy their day at the beach.", { "font-size": 16, fill: C.ink, opacity: 0 });
    var labs = [["ENTAILMENT", C.grey], ["NEUTRAL", C.teal], ["CONTRADICTION", C.grey]];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 60 + i * 290, y: 322, width: 260, height: 46, rx: 8, fill: labs[i][1], opacity: 0 }, g);
      TX(g, 190 + i * 290, 351, labs[i][0], { "font-size": 15, fill: i === 1 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": i === 1 ? 700 : 400, opacity: 0 });
    }
    TX(g, 60, 404, "Gold label: NEUTRAL - the kids may enjoy the beach, but the premise does not say so (Table 3, ex. A).", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 432, "2016 recipe: deep LSTM / CNN encoders over each sentence, 1.9M-15M parameters, sequential computation.", { "font-size": 14, fill: C.dim, opacity: 0 });
    TX(g, 60, 456, "This paper: align words, compare pairs, sum - a few hundred thousand parameters, fully parallel.", { "font-size": 14, fill: C.teal, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 2: attend ============ */
  step("Attend: score every pair with a decomposed dot product", "Parikh et al. 2016 · Sec. 3.1, Eq. 1-2", function (g) {
    TX(g, 60, 128, "e_ij := F(a_i) · F(b_j)   -   transform each word once, dot per pair", { "font-size": 16, fill: C.ink, opacity: 0 });
    var pw = ["Two", "kids", "ocean", "hugging"];
    var hw = ["Two", "kids", "day", "beach"];
    for (var c = 0; c < 4; c++) {
      S("rect", { x: 330 + c * 110, y: 148, width: 100, height: 30, rx: 4, fill: C.grey, opacity: 0 }, g);
      TX(g, 380 + c * 110, 168, hw[c], { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    }
    var match = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]];
    for (var r = 0; r < 4; r++) {
      TX(g, 310, 216 + r * 52, pw[r], { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 });
      for (var c2 = 0; c2 < 4; c2++) {
        S("rect", { x: 330 + c2 * 110, y: 200 + r * 52, width: 100, height: 44, rx: 4, fill: match[r][c2] ? C.teal : C.line, opacity: 0 }, g);
      }
    }
    TX(g, 330, 424, "Bright cells: soft alignments (Two-Two, kids-kids, ocean-beach).", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 60, 452, "Softmax over j gives beta_i, a blended subphrase of the hypothesis; over i gives alpha_j.", { "font-size": 14, fill: C.ink, opacity: 0 });
    TX(g, 60, 476, "Only l_a + l_b applications of F instead of l_a x l_b - the decomposition that makes it parallel.", { "font-size": 14, fill: C.teal, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 3: compare and aggregate ============ */
  step("Compare each aligned pair, then sum per sentence", "Parikh et al. 2016 · Sec. 3.2-3.3, Eq. 3-5", function (g) {
    var pairs = [["Two", "Two"], ["kids", "kids"], ["ocean", "beach"]];
    for (var i = 0; i < 3; i++) {
      var y = 150 + i * 62;
      TX(g, 70, y + 20, pairs[i][0], { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 150, y + 20, "+", { "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, 175, y + 20, pairs[i][1], { "font-size": 14, fill: C.sub, opacity: 0 });
      S("path", { d: "M 260 " + (y + 14) + " L 300 " + (y + 14) + " L 290 " + (y + 8) + " M 300 " + (y + 14) + " L 290 " + (y + 20), stroke: C.teal, fill: "none", opacity: 0 }, g);
      S("rect", { x: 310, y: y, width: 64, height: 30, rx: 6, fill: C.grey, opacity: 0 }, g);
      TX(g, 342, y + 20, "G", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      S("path", { d: "M 380 " + (y + 14) + " L 420 " + (y + 14) + " L 410 " + (y + 8) + " M 420 " + (y + 14) + " L 410 " + (y + 20), stroke: C.teal, fill: "none", opacity: 0 }, g);
      S("rect", { x: 430, y: y, width: 60, height: 30, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g);
      TX(g, 460, y + 20, "v1," + (i + 1), { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    }
    TX(g, 514, 240, "Σ", { "font-size": 30, fill: C.orange, opacity: 0 });
    S("path", { d: "M 494 227 L 508 227 L 500 222 M 508 227 L 500 232", stroke: C.orange, fill: "none", opacity: 0 }, g);
    S("rect", { x: 570, y: 186, width: 56, height: 34, rx: 6, fill: C.grey, opacity: 0 }, g);
    TX(g, 598, 208, "v1", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(g, 70, 350, "Same for the hypothesis side: v2_j = G([b_j, alpha_j]), summed into v2.", { "font-size": 14, fill: C.sub, opacity: 0 });
    S("rect", { x: 570, y: 250, width: 56, height: 34, rx: 6, fill: C.grey, opacity: 0 }, g);
    TX(g, 598, 272, "v2", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    S("path", { d: "M 630 203 L 680 226 M 630 267 L 680 244", stroke: C.line, fill: "none", opacity: 0 }, g);
    S("rect", { x: 690, y: 206, width: 64, height: 44, rx: 8, fill: C.purple, opacity: 0 }, g);
    TX(g, 722, 234, "H", { "font-size": 18, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    S("path", { d: "M 760 228 L 800 228 L 790 222 M 800 228 L 790 234", stroke: C.teal, fill: "none", opacity: 0 }, g);
    S("rect", { x: 810, y: 206, width: 90, height: 44, rx: 8, fill: C.teal, opacity: 0 }, g);
    TX(g, 855, 233, "NEUTRAL", { "font-size": 14, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    TX(g, 70, 400, "y-hat = H([v1, v2]); prediction = argmax over the three class scores.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 70, 428, "Sums are order-free: the label reads the multiset of pairwise comparisons.", { "font-size": 14, fill: C.dim, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 4: parallelism ============ */
  step("Same cost as an LSTM, but every position runs at once", "Parikh et al. 2016 · Sec. 4", function (g) {
    TX(g, 60, 130, "LSTM encoder: word t waits for word t-1", { "font-size": 16, fill: C.red, opacity: 0 });
    for (var i = 0; i < 6; i++) {
      S("circle", { cx: 100 + i * 90, cy: 190, r: 20, fill: C.grey, opacity: 0 }, g);
      TX(g, 100 + i * 90, 196, "w" + (i + 1), { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      if (i < 5) {
        S("path", { d: "M " + (124 + i * 90) + " 190 L " + (156 + i * 90) + " 190 L " + (148 + i * 90) + " 184 M " + (156 + i * 90) + " 190 L " + (148 + i * 90) + " 196", stroke: C.red, fill: "none", opacity: 0 }, g);
      }
    }
    TX(g, 60, 250, "sequential in l - one chain, l steps of latency", { "font-size": 13, fill: C.dim, opacity: 0 });
    TX(g, 60, 300, "Decomposable attention: all words transformed and compared together", { "font-size": 16, fill: C.teal, opacity: 0 });
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 6; c++) {
        S("rect", { x: 80 + c * 90, y: 320 + r * 40, width: 60, height: 26, rx: 4, fill: r === 1 ? C.teal : C.line, opacity: 0 }, g);
      }
    }
    TX(g, 640, 372, "parallel over l", { "font-size": 14, fill: C.teal, opacity: 0 });
    TX(g, 60, 462, "Cost O(l·d² + l²·d) = O(l·d²) when l < d (SNLI: l < 80, d = 200-300) - same as a plain LSTM.", { "font-size": 15, fill: C.ink, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 5: results ============ */
  step("SNLI test accuracy: state of the art with 582K parameters", "Parikh et al. 2016 · Table 1", function (g) {
    var bars = [["LSTM", 80.6, C.grey], ["SPINN-PI", 83.2, C.grey], ["mLSTM", 86.1, C.grey], ["LSTMN", 86.3, C.grey], ["DA", 86.3, C.blue], ["DA+intra", 86.8, C.teal]];
    var base = 470;
    for (var i = 0; i < 6; i++) {
      var h = (bars[i][1] - 78) * 26;
      var x = 90 + i * 140;
      S("rect", { x: x, y: base - h, width: 88, height: h, rx: 4, fill: bars[i][2], opacity: 0 }, g);
      TX(g, x + 44, base - h - 10, bars[i][1].toFixed(1), { "font-size": 15, fill: i === 5 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": i === 5 ? 700 : 400, opacity: 0 });
      TX(g, x + 44, base + 22, bars[i][0], { "font-size": 13, fill: i >= 4 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
    }
    S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, opacity: 0 }, g);
    TX(g, 60, 150, "Test accuracy (%) on SNLI; parameters exclude embeddings.", { "font-size": 15, fill: C.sub, opacity: 0 });
    TX(g, 60, 180, "DA vanilla 382K, DA+intra 582K vs 3.4M for LSTMN and 15.0M for the GRU encoders.", { "font-size": 14, fill: C.dim, opacity: 0 });
    TX(g, 60, 214, "86.8% - state of the art in 2016, with almost an order of magnitude fewer parameters.", { "font-size": 17, fill: C.teal, "font-weight": 700, opacity: 0 });
    return { update: fadeAll(g) };
  });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "A Decomposable Attention Model for Natural Language Inference", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ankur P. Parikh, Oscar Täckström, Dipanjan Das, Jakob Uszkoreit · Google · EMNLP 2016", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();