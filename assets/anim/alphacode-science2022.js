/* alphacode-science2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/alphacode-science2022.js"></script>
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

  /* ============ scene 1 - the problem: Backspace ============ */
  step("The task looks like a puzzle: type s, press Backspace to delete the last typed character — can the result be t? AlphaCode must turn this statement into a full program.",
        "Figure 2 · Backspace problem & public example tests", function (g) {
      S("rect", { x: 40, y: 116, width: 470, height: 290, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "PROBLEM STATEMENT — “BACKSPACE” (CODEFORCES, RATING 1500)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 176, "Type the string s character by character.", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 200, "Instead of a character you may press Backspace —", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 224, "it deletes the last character typed (nothing if", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 248, "the string is empty). Can you obtain t?", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 288, "Paper example: s = “abcbd”, Backspace instead of", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 308, "the 1st and 4th characters → “bd”.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 348, "The full statement goes to the model verbatim;", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 60, 368, "hidden tests decide the verdict.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 530, y: 116, width: 390, height: 290, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 550, 144, "PUBLIC EXAMPLE TESTS", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var ex = [["s = ababa", "t = ba", "YES", C.teal], ["s = ababa", "t = bb", "NO", C.red],
                ["s = aaa", "t = aaaa", "NO", C.red], ["s = aababa", "t = ababa", "YES", C.teal]];
      for (var i = 0; i < 4; i++) {
        var y = 180 + i * 52;
        TX(g, 550, y, ex[i][0] + "    " + ex[i][1], { "font-size": 14, fill: C.ink, opacity: 0 });
        TX(g, 898, y, ex[i][2], { "font-size": 15, "font-weight": 800, fill: ex[i][3], "text-anchor": "end", opacity: 0 });
      }
      TX(g, 550, 388, "A solver must reason about which letters to skip.", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 426, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 454, "AlphaCode writes the entire program from the statement alone — then hidden tests grade it.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - pipeline ============ */
  step("Pipeline: pre-train on GitHub, fine-tune on CodeContests with GOLD and tempering, then sample up to a million programs per problem.",
        "Method · pre-training → fine-tuning → sampling", function (g) {
      var a = [], arrow = arrowFn(a);
      var boxes = [
        ["PRE-TRAIN", C.teal, ["GitHub snapshot", "≤ 2021-07-14", "715.1 GB of code", "12 languages", "CE + MLM losses"]],
        ["FINE-TUNE", C.blue, ["CodeContests", "tempering T = 0.2", "value conditioning", "GOLD gradient", "tags & ratings in prompt"]],
        ["SAMPLE", C.purple, ["up to 1M programs", "per problem", "½ Python · ½ C++", "random metadata", "T′ = 0.25 / 0.12"]],
        ["FILTER", C.orange, ["run example tests", "~99% fail & drop", "~10% of problems", "have zero survivors", ""]],
        ["CLUSTER + SUBMIT", C.ink, ["group by outputs on", "50 generated inputs", "largest clusters first", "submit up to 10", ""]]
      ];
      for (var i = 0; i < 5; i++) {
        var x = 40 + i * 178;
        S("rect", { x: x, y: 140, width: 162, height: 176, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 12, 168, boxes[i][0], { "font-size": 12.5, "font-weight": 800, fill: boxes[i][1], opacity: 0 });
        for (var j = 0; j < boxes[i][2].length; j++) {
          if (boxes[i][2][j]) TX(g, x + 12, 196 + j * 22, boxes[i][2][j], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        }
        if (i < 4) arrow(x + 162, 228, x + 178, 228, C.dim, g);
      }
      S("rect", { x: 40, y: 352, width: 880, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 378, "Models scale from 300M to 41B parameters (asymmetric encoder–decoder Transformer).", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 400, "Best Codeforces system: 41B + 9B ensemble.", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - sampling funnel ============ */
  step("Compute buys accuracy: a million samples per problem, only about 1% pass the example tests, and clustering turns the survivors into 10 submissions.",
        "Sampling & filtering · ~99% of samples removed", function (g) {
      var a = [], arrow = arrowFn(a);
      S("rect", { x: 180, y: 132, width: 600, height: 68, rx: 10, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 160, "1,000,000 sampled programs", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 184, "half Python · half C++ · random problem metadata", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(480, 200, 480, 236, C.orange, g);
      TX(g, 500, 224, "example tests · ~99% removed", { "font-size": 12.5, fill: C.orange, opacity: 0 });
      S("rect", { x: 280, y: 238, width: 400, height: 60, rx: 10, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 264, "≈ 1% survive — pass every example test", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 286, "a generated-test-input model writes new cases to probe them", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(480, 298, 480, 334, C.purple, g);
      TX(g, 500, 322, "cluster by output behavior", { "font-size": 12.5, fill: C.purple, opacity: 0 });
      S("rect", { x: 360, y: 336, width: 240, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 370, "10 submissions", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 430, "~10% of problems end with zero passing samples — no submission at all.", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - scaling curves ============ */
  step("Scaling samples keeps paying: with 41B + clustering, 10@1M rises from 21.0% (1k samples) to 34.2% (1M) — the 9B model trails at every budget.",
        "Table 5 · CodeContests validation · 10@k vs samples", function (g) {
      var px = [140, 360, 580, 800];
      function py(p) { return 420 - (p - 15) / 21 * 270; }
      S("line", { x1: 120, y1: 150, x2: 120, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      S("line", { x1: 120, y1: 420, x2: 840, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var ticks = [15, 20, 25, 30, 35];
      for (var i = 0; i < ticks.length; i++) {
        S("line", { x1: 120, y1: py(ticks[i]), x2: 840, y2: py(ticks[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5", opacity: 0 }, g);
        TX(g, 112, py(ticks[i]) + 4, ticks[i] + "%", { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 });
      }
      var xl = ["1k", "10k", "100k", "1M"];
      for (i = 0; i < 4; i++) TX(g, px[i], 444, xl[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 468, "samples per problem (log scale)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var big = [21.0, 26.2, 31.8, 34.2], small = [16.9, 22.6, 27.1, 30.1];
      var d1 = "", d2 = "";
      for (i = 0; i < 4; i++) {
        d1 += (i ? " L " : "M ") + px[i] + " " + py(big[i]);
        d2 += (i ? " L " : "M ") + px[i] + " " + py(small[i]);
      }
      S("path", { d: d2, fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      S("path", { d: d1, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      for (i = 0; i < 4; i++) {
        S("circle", { cx: px[i], cy: py(big[i]), r: 5, fill: C.teal, opacity: 0 }, g);
        TX(g, px[i], py(big[i]) - 12, big[i].toFixed(1) + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        S("circle", { cx: px[i], cy: py(small[i]), r: 4, fill: C.dim, opacity: 0 }, g);
        TX(g, px[i], py(small[i]) + 18, small[i].toFixed(1) + "%", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("line", { x1: 600, y1: 128, x2: 632, y2: 128, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 640, 133, "41B + clustering", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("line", { x1: 780, y1: 128, x2: 812, y2: 128, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      TX(g, 820, 133, "9B", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - build-up ablation ============ */
  step("Every enhancement compounds (1B model, 10@100K): 15.2% with none → 24.1% with clustering. Rows are cumulative — each adds one technique.",
        "Table 8 · cumulative ablation · 10@100K", function (g) {
      var vals = [15.2, 17.0, 18.7, 19.3, 20.2, 21.5, 24.1];
      var labs = ["None", "+ MLM", "+ Tempering", "+ Tags", "+ Value", "+ GOLD", "+ Clustering"];
      for (var i = 0; i < 7; i++) {
        var x = 100 + i * 112, h = vals[i] / 26 * 260;
        var col = i === 0 ? C.grey : i === 6 ? C.teal : C.blue;
        S("rect", { x: x, y: 420 - h, width: 88, height: h, rx: 4, fill: col, "fill-opacity": i === 0 ? 0.8 : 0.85, opacity: 0 }, g);
        TX(g, x + 44, 420 - h - 8, vals[i].toFixed(1) + "%", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: i === 6 ? C.teal : C.ink, opacity: 0 });
        TX(g, x + 44, 442, labs[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 80, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      TX(g, 480, 468, "Cumulative: each row adds one technique on top of all rows above it.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline: live Codeforces ============ */
  step("Live verdict: in 10 Codeforces contests (Dec 2021) AlphaCode's estimated percentile averaged 54.3% — rating 1238, better than 72% of participants.",
        "Table 4 · live contests · estimated percentiles", function (g) {
      var est = [44.3, 46.3, 66.1, 62.4, 73.9, 52.2, 47.3, 63.3, 66.2, 20.9];
      var ids = ["1591", "1608", "1613", "1615", "1617", "1618", "1619", "1620", "1622", "1623"];
      function py(p) { return 410 - p / 80 * 250; }
      var ticks = [0, 20, 40, 60, 80];
      for (var i = 0; i < ticks.length; i++) {
        S("line", { x1: 76, y1: py(ticks[i]), x2: 848, y2: py(ticks[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": ticks[i] ? "3 5" : null, opacity: 0 }, g);
        TX(g, 68, py(ticks[i]) + 4, ticks[i] + "%", { "font-size": 10.5, "text-anchor": "end", fill: C.dim, opacity: 0 });
      }
      for (i = 0; i < 10; i++) {
        var x = 76 + i * 78, h = est[i] / 80 * 250;
        S("rect", { x: x, y: py(est[i]), width: 62, height: h, rx: 4, fill: C.teal, "fill-opacity": 0.75, opacity: 0 }, g);
        var near = Math.abs(py(est[i]) - py(54.3)) < 14;
        TX(g, x + 31, near ? py(est[i]) + 18 : py(est[i]) - 6, est[i].toFixed(1) + "%", { "font-size": 10.5, "font-weight": 700, "text-anchor": "middle", fill: near ? "#0e1217" : C.ink, opacity: 0 });
        TX(g, x + 31, 430, ids[i], { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("line", { x1: 76, y1: py(54.3), x2: 848, y2: py(54.3), stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "8 6", opacity: 0 }, g);
      TX(g, 80, py(54.3) - 8, "avg 54.3%", { "font-size": 12.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      S("rect", { x: 40, y: 444, width: 880, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 470, "Estimated rating 1238 · better than 72% of Codeforces users · first system to reach this competitive level.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Competition-Level Code Generation with AlphaCode", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yujia Li, David Choi, Junyoung Chung, et al. · DeepMind · Science 2022", { "font-size": 17, fill: C.sub });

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