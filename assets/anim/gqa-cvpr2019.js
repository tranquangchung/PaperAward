/* gqa-cvpr2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/gqa-cvpr2019.js"></script>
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

  /* ============ scene 1 - the problem: answer priors ============ */
  step("Old VQA sets are biased: most tomatoes are red, so models score well by guessing priors instead of looking.",
        "Section 1 · Figure 1", function (g) {
      var base = 330;
      var bars = [["red", 170, C.red], ["green", 26, C.teal], ["blue", 14, C.blue], ["brown", 10, C.orange], ["other", 12, C.grey]];
      TX(g, 60, 128, "COLOR-QUESTION ANSWER DISTRIBUTION (SHAPES, NOT EXACT %)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var i = 0; i < bars.length; i++) {
        var x = 70 + i * 66, h = bars[i][1];
        S("rect", { x: x, y: base - h, width: 44, height: h, rx: 3, fill: bars[i][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, x + 22, base + 18, bars[i][0], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 60, y1: base, x2: 420, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 114, 148, "head dominates", { "font-size": 12.5, "font-weight": 700, fill: C.red, opacity: 0 });
      S("rect", { x: 480, y: 130, width: 440, height: 88, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 500, 160, "Guess, don't look", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 500, 186, "answer priors alone inflate accuracy,", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 500, 204, "so benchmarks overstate real understanding", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 480, y: 234, width: 440, height: 88, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 500, 264, "No structure annotations", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 500, 290, "plain question text hides which skill failed", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 500, 308, "and why - failure modes stay invisible", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 380, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 408, "GQA's fix: programs for every question, balanced answers, metrics beyond accuracy.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 452, "113K images · 22M questions · visualreasoning.net", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the four-stage pipeline ============ */
  step("Four stages: normalize scene graphs, run the question engine, balance answers by rejection sampling, then evaluate.",
        "Section 3 · Figure 2", function (g) {
      var ar = arrowFn([]);
      var stages = [
        ["Scene graphs", "113K images", C.blue],
        ["Normalize", "2690 classes, pruned edges", C.teal],
        ["Question engine", "524 patterns · 117 groups", C.teal],
        ["Balance answers", "rejection sampling", C.purple],
        ["Evaluate", "new metrics suite", C.orange]
      ];
      for (var i = 0; i < stages.length; i++) {
        var x = 44 + i * 178;
        S("rect", { x: x, y: 160, width: 158, height: 76, rx: 9, fill: "#151c24", stroke: stages[i][2], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, x + 79, 190, stages[i][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: stages[i][2], opacity: 0 });
        TX(g, x + 79, 214, stages[i][1], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 4) ar(x + 158, 198, x + 178, 198, C.dim, g);
      }
      S("rect", { x: 44, y: 268, width: 876, height: 64, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 294, "Every question carries a functional program:", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 60, 318, "select table → filter white → relate apple-on → query color", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 372, width: 880, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 400, "22M questions → 70/10/10/10 splits, every question of an image kept together.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 480, 444, "Programs enable balancing, type diagnosis, entailments and grounding checks.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - the question engine ============ */
  step("The engine walks scene graphs: objects and relations fill templates, decoys create hard negatives, references add steps.",
        "Section 3.2 · Figure 3", function (g) {
      var ar = arrowFn([]);
      S("circle", { cx: 110, cy: 170, r: 26, fill: C.blue, "fill-opacity": 0.85, opacity: 0 }, g);
      TX(g, 110, 175, "girl", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217", opacity: 0 });
      S("circle", { cx: 110, cy: 270, r: 26, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g);
      TX(g, 110, 275, "cake", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217", opacity: 0 });
      S("line", { x1: 110, y1: 196, x2: 110, y2: 244, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 122, 225, "eating", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("circle", { cx: 110, cy: 360, r: 26, fill: C.grey, opacity: 0 });
      TX(g, 110, 358, "ice", { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 110, 372, "cream", { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 158, 330, "decoy", { "font-size": 11.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 158, 348, "plausible, never near-synonym", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 240, y: 150, width: 330, height: 66, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 256, 176, "Is the <subject> <rel> <decoy>?", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 256, 200, "instantiated with optional phrases and alternates", { "font-size": 11, fill: C.dim, opacity: 0 });
      ar(210, 180, 240, 180, C.dim, g);
      S("rect", { x: 240, y: 250, width: 330, height: 84, rx: 9, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 256, 278, "\"Is the girl eating ice cream?\"", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 256, 300, "she is in fact eating a cake → answer: no", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 256, 320, "a negative question only decoys can create", { "font-size": 11, fill: C.dim, opacity: 0 });
      S("rect", { x: 610, y: 150, width: 310, height: 184, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 630, 182, "Compositional references", { "font-size": 14, "font-weight": 700, fill: C.purple, opacity: 0 });
      TX(g, 630, 210, "\"the animal wearing the red coat\",", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 630, 230, "\"in front of the window\" nest into slots,", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 630, 250, "so templates grow multi-step questions", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 630, 282, "direct refs only when detectors", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 630, 300, "confirm the object is unique", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 610, y: 352, width: 310, height: 60, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 630, 378, "524 patterns · 117 groups", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 630, 400, "1878 answers · 250 seeds + 274 from VQA 1.0", { "font-size": 11, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - balancing the answers ============ */
  step("Rejection sampling moves answer mass from head to tail under ratio bounds: real tendencies kept, guesses deflated.",
        "Section 3.4 · Figure 5", function (g) {
      var ar = arrowFn([]);
      var b1 = 300;
      var before = [[8, 150, C.red], [5, 26, C.teal], [4, 20, C.blue], [3, 16, C.orange], [2, 13, C.purple], [1, 10, C.grey]];
      var after = [[8, 96, C.red], [5, 60, C.teal], [4, 48, C.blue], [3, 40, C.orange], [2, 34, C.purple], [1, 28, C.grey]];
      TX(g, 60, 128, "BEFORE (BIASED)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var i = 0; i < before.length; i++) {
        S("rect", { x: 62 + i * 30, y: b1 - before[i][1], width: 22, height: before[i][1], fill: before[i][2], "fill-opacity": 0.75, opacity: 0 }, g);
      }
      TX(g, 300, 128, "AFTER (SMOOTHED)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var j = 0; j < after.length; j++) {
        S("rect", { x: 302 + j * 30, y: b1 - after[j][1], width: 22, height: after[j][1], fill: after[j][2], "fill-opacity": 0.75, opacity: 0 }, g);
      }
      S("line", { x1: 50, y1: b1, x2: 250, y2: b1, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("line", { x1: 290, y1: b1, x2: 500, y2: b1, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      ar(256, 200, 292, 200, C.teal, g);
      TX(g, 274, 188, "head→tail", { "font-size": 10.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 540, y: 130, width: 380, height: 84, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 560, 158, "Entropy of answers +72%", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 560, 184, "applied at global and local granularity", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 560, 202, "over question groups (type / subject+type)", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 540, y: 228, width: 380, height: 84, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 560, 256, "Ratio bounds keep the ranking", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 560, 282, "min/max ratios on consecutive answers:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 560, 300, "real-world tendencies survive, tunably", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 360, width: 880, height: 44, rx: 8, fill: C.purple, "fill-opacity": 0.12, stroke: C.purple, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 388, "Like a well-designed exam: the educated-guess strategy stops paying.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 480, 432, "Group priors confirm it: Global Prior reaches only 28.93% accuracy on GQA.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline: humans vs models ============ */
  step("On the GQA test set MAC reaches 54.06% while humans hit 89.3% - and consistency exposes contradictions accuracy hides.",
        "Table 1 · Section 4", function (g) {
      var base = 380;
      var vals = [["Prior", 28.93, C.grey], ["LSTM", 41.07, C.grey], ["C+L", 46.55, C.grey], ["BottomUp", 49.74, C.blue], ["MAC", 54.06, C.blue], ["Humans", 89.3, C.teal]];
      TX(g, 60, 122, "TEST-SET ACCURACY (%)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var i = 0; i < vals.length; i++) {
        var h = Math.round(vals[i][1] / 89.3 * 200);
        var x = 60 + i * 62;
        S("rect", { x: x, y: base - h, width: 44, height: h, rx: 3, fill: vals[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, x + 22, base - h - 8, String(vals[i][1]), { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: vals[i][2], opacity: 0 });
        TX(g, x + 22, base + 18, vals[i][0], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 50, y1: base, x2: 460, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var tiles = [["89.3%", "human accuracy", C.teal], ["81.59%", "MAC consistency", C.blue], ["82.24%", "MAC grounding", C.purple]];
      for (var k = 0; k < tiles.length; k++) {
        var y = 120 + k * 84;
        S("rect", { x: 520, y: y, width: 400, height: 70, rx: 10, fill: "#151c24", stroke: tiles[k][2], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, 544, y + 44, tiles[k][0], { "font-size": 24, "font-weight": 800, fill: tiles[k][2], opacity: 0 });
        TX(g, 700, y + 42, tiles[k][1], { "font-size": 13, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 424, width: 880, height: 42, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 451, "Humans are consistent 98.4% of the time; MAC contradicts itself on ~1 in 5 entailed questions.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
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
    TX(svg, 40, 54, "GQA: A New Dataset for Real-World Visual Reasoning", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Drew A. Hudson, Christopher D. Manning · Stanford · CVPR 2019", { "font-size": 17, fill: C.sub });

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