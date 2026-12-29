// SuperGLUE (Wang et al. — NeurIPS 2019).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "SuperGLUE: the benchmark that stays hard";
  var SUBTITLE = "Wang et al. (NeurIPS 2019): 8 harder tasks — the best model still trails humans by ~20 points.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 3 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var p1 = [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)];
    var p2 = [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)];
    var hd = S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col }, g);
    return [ln, hd];
  }
  function fadeIn(parts, t, a, b) { var o = clamp((t - a) / (b - a), 0, 1); parts.forEach(function (n) { n.setAttribute("opacity", o); }); }

  // ── Scene 1 — GLUE was already saturated ─────────────────────────────────
  step("GLUE was saturated: the best system scored 88.4, above the 87.1 non-expert human estimate.",
    "On GLUE, machines surpassed non-expert humans by 1.3 points — limited headroom for research.",
    function (g) {
      var x0 = 250, sc = 6.0, bars = [], vals = [], subs = [];
      var rows = [
        { y: 205, lab: "Best GLUE system", v: 88.4, col: C.teal, sub: "Yang et al., 2019" },
        { y: 275, lab: "Non-expert human", v: 87.1, col: C.purple, sub: "Nangia & Bowman, 2019" }
      ];
      rows.forEach(function (r) {
        TX(g, 230, r.y + 24, r.lab, { "font-size": 16, "text-anchor": "end", fill: C.ink, "font-weight": 700 });
        bars.push(S("rect", { x: x0, y: r.y, width: 0, height: 32, rx: 4, fill: r.col }, g));
        vals.push(TX(g, x0 + 10, r.y + 23, String(r.v), { "font-size": 17, fill: r.col, "font-weight": 800 }));
        subs.push(TX(g, x0 + r.v * sc + 14, r.y + 43, r.sub, { "font-size": 13, fill: C.dim }));
      });
      TX(g, 60, 170, "GLUE single-number average", { "font-size": 14, fill: C.dim });
      var plus = TX(g, 250, 370, "+1.3 — machines above the yardstick", { "font-size": 21, fill: C.red, "font-weight": 800 });
      var note = TX(g, 250, 402, "and already above the human estimate on four GLUE tasks", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < 2; i++) {
          var p = ease(clamp((t - 0.08 - i * 0.14) * 3.2, 0, 1));
          var w = rows[i].v * sc * p;
          bars[i].setAttribute("width", w);
          vals[i].setAttribute("x", x0 + w + 10);
          vals[i].setAttribute("opacity", p);
          subs[i].setAttribute("opacity", clamp(p * 2 - 1, 0, 1));
        }
        fadeIn([plus], t, 0.62, 0.76);
        fadeIn([note], t, 0.78, 0.92);
      } };
    });

  // ── Scene 2 — From ~30 proposals to 8 tasks + 2 diagnostics ─────────────
  step("From ~30 community proposals, the authors kept 8 leaderboard tasks plus 2 diagnostics.",
    "Criteria: beyond SOTA, solvable by educated speakers, auto-evaluable, private test labels.",
    function (g) {
      var box = S("g", {}, g);
      S("rect", { x: 60, y: 210, width: 160, height: 110, rx: 10, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, box);
      TX(box, 140, 258, "~30", { "font-size": 34, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
      TX(box, 140, 288, "proposals", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ar = arrow(g, 232, 265, 288, 265, C.sub, 3);
      var labT = TX(g, 300, 178, "8 scored tasks", { "font-size": 14, fill: C.dim });
      var names = ["BoolQ", "CB", "COPA", "MultiRC", "ReCoRD", "RTE", "WiC", "WSC"];
      var chips = [];
      for (var i = 0; i < 8; i++) {
        var x = 300 + (i % 4) * 152, y = 192 + Math.floor(i / 4) * 64, cg = S("g", {}, g);
        S("rect", { x: x, y: y, width: 138, height: 52, rx: 8, fill: "#16202c", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, x + 69, y + 32, names[i], { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        chips.push(cg);
      }
      var labD = TX(g, 300, 350, "2 diagnostics (not scored)", { "font-size": 14, fill: C.dim });
      var d1 = S("g", {}, g), d2 = S("g", {}, g);
      S("rect", { x: 300, y: 362, width: 290, height: 52, rx: 8, fill: "#12233b", stroke: C.blue, "stroke-width": 1.5 }, d1);
      TX(d1, 445, 394, "AX-b · broad coverage · MCC", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      S("rect", { x: 610, y: 362, width: 290, height: 52, rx: 8, fill: "#12233b", stroke: C.blue, "stroke-width": 1.5 }, d2);
      TX(d2, 755, 394, "AX-g · Winogender · acc + GPS", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      var bot = TX(g, 60, 462, "nearly half the tasks have <1k training examples — data-starved on purpose", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        fadeIn([box], t, 0.02, 0.12);
        ar.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.1) * 8, 0, 1)); });
        fadeIn([labT], t, 0.12, 0.2);
        for (var i = 0; i < 8; i++) fadeIn([chips[i]], t, 0.16 + i * 0.045, 0.26 + i * 0.045);
        fadeIn([labD], t, 0.56, 0.64);
        fadeIn([d1], t, 0.6, 0.7);
        fadeIn([d2], t, 0.66, 0.76);
        fadeIn([bot], t, 0.82, 0.94);
      } };
    });

  // ── Scene 3 — The average scoreboard ─────────────────────────────────────
  step("The average scoreboard (Table 3): baselines cluster near 45; BERT jumps ~25 points.",
    "BERT lifts the average from 44.3 to 69.0; humans still lead BERT++ by nearly 20 points.",
    function (g) {
      var base = 420, sc = 2.9;
      var vals = [47.1, 44.3, 69.0, 71.5, 89.8];
      var cols = [C.dim, C.dim, C.blue, C.teal, C.purple];
      var labs = ["MostFreq.", "CBoW", "BERT", "BERT++", "Human"];
      S("line", { x1: 80, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vls = [];
      for (var i = 0; i < 5; i++) {
        var x = 110 + i * 150;
        bars.push(S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: cols[i] }, g));
        vls.push(TX(g, x + 45, base - 10, vals[i].toFixed(1), { "font-size": 16, "text-anchor": "middle", fill: cols[i] === C.dim ? C.sub : cols[i], "font-weight": 800 }));
        TX(g, x + 45, base + 26, labs[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      var note = TX(g, 80, 466, "using BERT adds ~25 points on the average: 44.3 → 69.0", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          var p = ease(clamp((t - 0.06 - i * 0.1) * 3, 0, 1));
          var h = vals[i] * sc * p;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", base - h);
          vls[i].setAttribute("y", base - h - 10);
          vls[i].setAttribute("opacity", p);
        }
        fadeIn([note], t, 0.78, 0.92);
      } };
    });

  step("Where BERT++ falls short: a 35-point gap on WSC; ~10 points on BoolQ, CB, RTE, WiC.",
    "Humans are perfect on WSC and COPA — gaps the authors expect to be hard to close.",
    function (g) {
      TX(g, 80, 172, "WSC — largest gap", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var x0 = 250, sc = 5.6;
      var rows = [
        { y: 190, lab: "BERT++", v: 64.3, col: C.teal },
        { y: 234, lab: "Human", v: 100.0, col: C.purple }
      ];
      var bars = [], vls = [];
      rows.forEach(function (r) {
        TX(g, 230, r.y + 21, r.lab, { "font-size": 15, "text-anchor": "end", fill: C.sub });
        bars.push(S("rect", { x: x0, y: r.y, width: 0, height: 32, rx: 5, fill: r.col }, g));
        vls.push(TX(g, x0 + 10, r.y + 21, r.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: r.col }));
      });
      var gap = TX(g, 80, 308, "a 35-point gap — the largest on the board", { "font-size": 16, "font-weight": 800, fill: C.red });
      TX(g, 80, 348, "smallest margins (~10 points each)", { "font-size": 15, fill: C.sub });
      var chips = [];
      ["BoolQ", "CB", "RTE", "WiC"].forEach(function (nm, i) {
        var cx = 80 + i * 200;
        var chip = S("g", {}, g);
        S("rect", { x: cx, y: 362, width: 180, height: 56, rx: 8, fill: "#16202c", stroke: C.line }, chip);
        TX(chip, cx + 90, 385, nm, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(chip, cx + 90, 407, "≈10 pts", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
        chips.push(chip);
      });
      var bot = TX(g, 80, 462, "humans hit 100 on WSC and COPA", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        rows.forEach(function (r, i) {
          var p = ease(clamp((t - 0.06 - i * 0.12) * 3, 0, 1));
          bars[i].setAttribute("width", r.v * sc * p);
          vls[i].setAttribute("x", x0 + r.v * sc * p + 10);
          vls[i].setAttribute("opacity", p);
        });
        fadeIn([gap], t, 0.5, 0.66);
        chips.forEach(function (ch, i) { fadeIn([ch], t, 0.62 + i * 0.06, 0.74 + i * 0.06); });
        fadeIn([bot], t, 0.9, 1.0);
      } };
    });

  step("Diagnostics expose the weak spot: on AX-g, models sit near the 50-point chance line.",
    "GPS near 50 = coin-flip on minimal pairs; AX-b MCC: 38.0 vs 77.0 for humans.",
    function (g) {
      S("rect", { x: 60, y: 150, width: 420, height: 280, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 80, 180, "AX-b · broad coverage · MCC", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var lBars = [], lVls = [];
      var lRows = [
        { y: 210, lab: "BERT", v: 23.0, col: C.blue },
        { y: 254, lab: "BERT++", v: 38.0, col: C.teal },
        { y: 298, lab: "Human", v: 77.0, col: C.purple }
      ];
      lRows.forEach(function (r) {
        TX(g, 195, r.y + 20, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        lBars.push(S("rect", { x: 210, y: r.y, width: 0, height: 30, rx: 4, fill: r.col }, g));
        lVls.push(TX(g, 220, r.y + 20, r.v.toFixed(1), { "font-size": 15, "font-weight": 800, fill: r.col }));
      });
      S("rect", { x: 500, y: 150, width: 420, height: 280, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 520, 180, "AX-g · Winogender · GPS", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rBars = [], rVls = [];
      var rRows = [
        { y: 210, lab: "BERT", v: 51.7, col: C.blue },
        { y: 254, lab: "BERT++", v: 51.4, col: C.teal },
        { y: 298, lab: "Human", v: 99.7, col: C.purple }
      ];
      rRows.forEach(function (r) {
        TX(g, 625, r.y + 20, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        rBars.push(S("rect", { x: 640, y: r.y, width: 0, height: 30, rx: 4, fill: r.col }, g));
        rVls.push(TX(g, 650, r.y + 20, r.v.toFixed(1), { "font-size": 15, "font-weight": 800, fill: r.col }));
      });
      var ch = S("line", { x1: 755, y1: 200, x2: 755, y2: 338, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var chTx = TX(g, 755, 358, "chance = 50", { "font-size": 13, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var bot = TX(g, 80, 462, "both BERT runs: GPS ≈ 51 — coin-flip on gender minimal pairs", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var p = ease(clamp((t - 0.06 - i * 0.1) * 3, 0, 1));
          lBars[i].setAttribute("width", lRows[i].v * 2.8 * p);
          lVls[i].setAttribute("x", 210 + lRows[i].v * 2.8 * p + 10);
          lVls[i].setAttribute("opacity", p);
          rBars[i].setAttribute("width", rRows[i].v * 2.3 * p);
          rVls[i].setAttribute("x", 640 + rRows[i].v * 2.3 * p + 10);
          rVls[i].setAttribute("opacity", p);
        }
        fadeIn([ch, chTx], t, 0.6, 0.76);
        fadeIn([bot], t, 0.84, 0.98);
      } };
    });

  step("Headline (Table 3): BERT++ averages 71.5 — humans, estimated at 89.8, stay nearly 20 ahead.",
    "A benchmark's job is to keep a gap worth chasing — SuperGLUE was built to stay hard.",
    function (g) {
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 190, width: 270, height: 170, rx: 12, fill: "#12233b", stroke: C.teal, "stroke-width": 1.5 }, lg);
      TX(lg, 275, 225, "BERT++", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var nL = TX(lg, 275, 305, "0.0", { "font-size": 56, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(lg, 275, 335, "average score", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var rg = S("g", { opacity: 0 }, g);
      S("rect", { x: 550, y: 190, width: 270, height: 170, rx: 12, fill: "#1b1626", stroke: C.purple, "stroke-width": 1.5 }, rg);
      TX(rg, 685, 225, "Human (est.)", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      var nR = TX(rg, 685, 305, "0.0", { "font-size": 56, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(rg, 685, 335, "estimated, Table 3", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var ar = arrow(g, 424, 275, 536, 275, C.red, 4);
      var gapTx = TX(g, 480, 245, "≈20 pts", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      var s1 = TX(g, 480, 410, "pretrained BERT adds ~25 points over the 44.3 baseline", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var s2 = TX(g, 480, 445, "the gap is the point — keep the benchmark hard", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      return { update: function (t) {
        var p = ease(clamp(t * 2.2, 0, 1));
        nL.textContent = (71.5 * p).toFixed(1);
        nR.textContent = (89.8 * p).toFixed(1);
        var r = ease(clamp((t - 0.08) * 2, 0, 1));
        lg.setAttribute("opacity", r);
        rg.setAttribute("opacity", r);
        lg.setAttribute("transform", "translate(0," + ((1 - r) * 20) + ")");
        rg.setAttribute("transform", "translate(0," + ((1 - r) * 20) + ")");
        fadeIn(ar, t, 0.5, 0.66);
        fadeIn([gapTx], t, 0.55, 0.72);
        fadeIn([s1], t, 0.7, 0.84);
        fadeIn([s2], t, 0.82, 0.96);
      } };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;font-family:system-ui,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      TX(g, 40, 118, st.caption, { "font-size": 17, fill: C.ink });
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    root.appendChild(bar);
    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "cursor:pointer;border:none;border-radius:8px;padding:7px 14px;color:#fff;background:" + cls + ";font-size:14px;";
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    btn("◀ Prev", "#3b82f6", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", "#2dd4bf", function () { playing = !playing; render(); });
    btn("Next ▶", "#3b82f6", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13px;margin-left:8px;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    if (qs.has("step")) { idx = clamp(parseInt(qs.get("step"), 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();