/* neural-depparser-emnlp2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/neural-depparser-emnlp2014.js"></script>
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

  /* ============ scene 1: configuration and moves ============ */
  step("A parse is a sequence of moves over a stack and a buffer", "Chen & Manning 2014 · Fig. 1 + Sec. 2", function (g) {
    TX(g, 60, 130, "Configuration", { "font-size": 16, fill: C.sub, opacity: 0 });
    S("rect", { x: 60, y: 146, width: 380, height: 62, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 76, 168, "stack (top at right)", { "font-size": 12, fill: C.dim, opacity: 0 });
    var st = ["ROOT", "has_VBZ", "good_JJ"];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 80 + i * 116, y: 176, width: 104, height: 24, rx: 4, fill: i === 2 ? C.teal : C.grey, opacity: 0 }, g);
      TX(g, 132 + i * 116, 193, st[i], { "font-size": 13, fill: i === 2 ? C.bg : C.ink, "text-anchor": "middle", opacity: 0 });
    }
    S("rect", { x: 480, y: 146, width: 240, height: 62, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 496, 168, "buffer", { "font-size": 12, fill: C.dim, opacity: 0 });
    var bf = ["control_NN", "..."];
    for (var j = 0; j < 2; j++) {
      S("rect", { x: 496 + j * 108, y: 176, width: 96, height: 24, rx: 4, fill: C.grey, opacity: 0 }, g);
      TX(g, 544 + j * 108, 193, bf[j], { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    }
    TX(g, 60, 250, "Three legal moves", { "font-size": 16, fill: C.sub, opacity: 0 });
    var mv = [["SHIFT", C.teal], ["LEFT-ARC (nsubj)", C.grey], ["RIGHT-ARC (dobj)", C.grey]];
    for (var k = 0; k < 3; k++) {
      S("rect", { x: 60 + k * 290, y: 266, width: 260, height: 44, rx: 8, fill: mv[k][1], opacity: 0 }, g);
      TX(g, 190 + k * 290, 293, mv[k][0], { "font-size": 15, fill: k === 0 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": k === 0 ? 700 : 400, opacity: 0 });
    }
    TX(g, 60, 344, "The classifier scores the feasible moves and picks one; here SHIFT is the oracle move.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 372, "Arc-standard system, projective trees only (>99% of PTB and CTB).", { "font-size": 14, fill: C.dim, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 2: sparse to dense ============ */
  step("Dense embeddings replace millions of sparse indicator features", "Chen & Manning 2014 · Sec. 1 + Sec. 3", function (g) {
    TX(g, 60, 130, "Before: sparse indicator features", { "font-size": 16, fill: C.red, opacity: 0 });
    S("rect", { x: 60, y: 146, width: 330, height: 150, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 76, 172, "w1=has & w2=good & pos=VBZ ...", { "font-size": 13, fill: C.sub, opacity: 0 });
    TX(g, 76, 196, "hand-designed templates", { "font-size": 13, fill: C.sub, opacity: 0 });
    TX(g, 76, 220, "millions of weights", { "font-size": 13, fill: C.sub, opacity: 0 });
    TX(g, 76, 244, "most estimated from few examples", { "font-size": 13, fill: C.dim, opacity: 0 });
    TX(g, 76, 272, "99% of runtime = feature extraction", { "font-size": 13, fill: C.dim, opacity: 0 });
    S("line", { x1: 410, y1: 220, x2: 470, y2: 220, stroke: C.teal, opacity: 0 }, g);
    S("path", { d: "M 470 220 L 458 214 L 458 226 Z", fill: C.teal, opacity: 0 }, g);
    TX(g, 416, 206, "replace", { "font-size": 13, fill: C.teal, opacity: 0 });
    TX(g, 490, 130, "After: dense vectors, d = 50", { "font-size": 16, fill: C.teal, opacity: 0 });
    S("rect", { x: 490, y: 146, width: 410, height: 150, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    var rows = [["words (18)", C.red], ["POS tags (18)", C.blue], ["arc labels (12)", C.orange]];
    for (var r = 0; r < 3; r++) {
      var y = 172 + r * 40;
      TX(g, 506, y + 5, rows[r][0], { "font-size": 13, fill: C.sub, opacity: 0 });
      for (var c = 0; c < 10; c++) {
        S("circle", { cx: 640 + c * 24, cy: y, r: 8, fill: rows[r][1], opacity: 0 }, g);
      }
      TX(g, 884, y + 5, "...", { "font-size": 13, fill: C.dim, opacity: 0 });
    }
    TX(g, 490, 330, "x = [x^w ; x^t ; x^l]  -  similar words share nearby vectors,", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 490, 354, "so statistics learned from one word transfer to similar ones.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 400, "200 learned dense features beat millions of sparse ones.", { "font-size": 16, fill: C.teal, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 3: architecture ============ */
  step("One hidden layer with cube activation scores every move", "Chen & Manning 2014 · Fig. 2 + Fig. 3", function (g) {
    S("rect", { x: 60, y: 170, width: 150, height: 120, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 135, 200, "input", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    TX(g, 135, 226, "[x^w, x^t, x^l]", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(g, 135, 252, "48 embeddings", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    S("line", { x1: 210, y1: 230, x2: 260, y2: 230, stroke: C.dim, opacity: 0 }, g);
    S("path", { d: "M 260 230 L 248 224 L 248 236 Z", fill: C.dim, opacity: 0 }, g);
    S("rect", { x: 260, y: 150, width: 250, height: 160, rx: 8, fill: "none", stroke: C.teal, opacity: 0 }, g);
    TX(g, 385, 178, "hidden layer, h = 200", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    TX(g, 385, 204, "h = (W1 x + b1)^3", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var pts = "";
    for (var i = 0; i <= 20; i++) {
      var x = -1 + i * 0.1;
      pts += (320 + (x + 1) * 90) + "," + (258 - x * x * x * 26) + " ";
    }
    S("polyline", { points: pts, fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
    TX(g, 385, 302, "cube: third-order interactions", { "font-size": 12, fill: C.purple, "text-anchor": "middle", opacity: 0 });
    S("line", { x1: 510, y1: 230, x2: 560, y2: 230, stroke: C.dim, opacity: 0 }, g);
    S("path", { d: "M 560 230 L 548 224 L 548 236 Z", fill: C.dim, opacity: 0 }, g);
    S("rect", { x: 560, y: 170, width: 170, height: 120, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    TX(g, 645, 200, "softmax", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    TX(g, 645, 226, "p = softmax(W2 h)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(g, 645, 252, "one score per move", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    S("line", { x1: 730, y1: 230, x2: 780, y2: 230, stroke: C.teal, opacity: 0 }, g);
    S("path", { d: "M 780 230 L 768 224 L 768 236 Z", fill: C.teal, opacity: 0 }, g);
    S("rect", { x: 780, y: 190, width: 120, height: 80, rx: 8, fill: C.teal, opacity: 0 }, g);
    TX(g, 840, 224, "argmax", { "font-size": 14, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    TX(g, 840, 248, "SHIFT", { "font-size": 14, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    TX(g, 60, 360, "t = argmax over feasible transitions of W2(t, .) h(c): greedy, no search, no backtracking.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 388, "Cube beats tanh / sigmoid / identity by 0.8-1.2 UAS (Fig. 3, Fig. 4 left).", { "font-size": 14, fill: C.dim, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 4: accuracy and speed bars ============ */
  step("Test UAS ties the best parser; speed leaves everyone behind", "Chen & Manning 2014 · Table 4 (PTB + CoNLL)", function (g) {
    var rows = [["standard", 89.7, "51/s"], ["eager", 89.9, "63/s"], ["Malt:eager", 90.1, "535/s"], ["MSTParser", 92.0, "12/s"], ["ours", 92.0, "1013/s"]];
    TX(g, 60, 126, "test UAS (bar height from 87)", { "font-size": 14, fill: C.dim, opacity: 0 });
    for (var i = 0; i < 5; i++) {
      var x = 110 + i * 160;
      var hgt = (rows[i][1] - 87) * 40;
      S("rect", { x: x, y: 360 - hgt, width: 84, height: hgt, fill: i === 4 ? C.teal : C.grey, opacity: 0 }, g);
      TX(g, x + 42, 352 - hgt, rows[i][1].toFixed(1), { "font-size": 14, fill: i === 4 ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, x + 42, 382, rows[i][0], { "font-size": 13, fill: i === 4 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, x + 42, 404, rows[i][2], { "font-size": 13, fill: i === 4 ? C.orange : C.dim, "text-anchor": "middle", opacity: 0 });
    }
    S("line", { x1: 80, y1: 360, x2: 900, y2: 360, stroke: C.line, opacity: 0 }, g);
    TX(g, 60, 440, "Same accuracy as MSTParser (92.0) at 1013 vs 12 sentences per second.", { "font-size": 16, fill: C.ink, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 5: headline ============ */
  step("A 200-unit network that parsed as well and 85x faster", "Chen & Manning 2014 · Tables 4-6, Sec. 5", function (g) {
    TX(g, 480, 170, "92.0 UAS / 90.7 LAS", { "font-size": 44, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
    TX(g, 480, 200, "test, PTB + CoNLL dependencies", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    TX(g, 480, 260, "1013 sentences / second", { "font-size": 34, fill: C.orange, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
    TX(g, 480, 288, "about 85x MSTParser, about 20x the transition baselines", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    S("line", { x1: 200, y1: 316, x2: 760, y2: 316, stroke: C.line, opacity: 0 }, g);
    TX(g, 480, 350, "cube +0.8-1.2 UAS   ·   pre-trained words +0.7 (EN) / +1.7 (ZH)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(g, 480, 378, "POS embeddings +1.7 (EN) / about +10% relative (ZH)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(g, 480, 420, "Chinese: 83.9 / 82.4 test UAS / LAS at 936 sent/s - beats every baseline.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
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
    TX(svg, 40, 54, "A Fast and Accurate Dependency Parser using Neural Networks", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Danqi Chen, Christopher D. Manning · Stanford · EMNLP 2014", { "font-size": 17, fill: C.sub });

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