/* The Berkeley Function Calling Leaderboard (BFCL) (ICML 2025) — Patil, Mao, Yan,
 * Ji, Suresh, Stoica, Gonzalez (UC Berkeley).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/mvgrl-icml2020.js.
 * Usage: <script src="assets/anim/bfcl-icml2025.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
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
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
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
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* local phase helper: eased 0→1 as t sweeps a→b */
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ================= Scene 1: why not just execute? ================= */
  step("Deterministic grading usually means running the code — too slow, flaky and risky at benchmark scale.",
    "Execution-based validation: accurate in principle, impractical in practice.",
    function (gr) {
      var A = panel(gr, 40, 104, 420, 150, { title: "One question, one schema" });
      TX(A, 62, 168, "Q: What is the weather in Paris right now?", { fill: C.ink });
      TX(A, 62, 198, "get_weather(city: str, unit: str)", { fill: C.blue, "font-family": "monospace" });
      TX(A, 62, 228, "the model must answer with a structured call");
      var B = panel(gr, 500, 104, 420, 150, { title: "Two candidate replies" });
      TX(B, 522, 168, "get_weather(city=\"Paris\", unit=\"F\")", { fill: C.teal, "font-family": "monospace" });
      TX(B, 522, 198, "get_weather(city=\"London\", unit=\"F\")", { fill: C.red, "font-family": "monospace" });
      TX(B, 522, 228, "both look fine — only one is correct", { fill: C.dim });
      var a1 = sarr(gr, 250, 258, 400, 330, C.line, 2.5);
      var a2 = sarr(gr, 710, 258, 560, 330, C.line, 2.5);
      var Cp = panel(gr, 140, 330, 680, 140, { title: "So how do you grade at scale?", tcolor: C.orange });
      var l1 = TX(Cp, 162, 394, "Execute the call in a sandbox and compare outputs?", { fill: C.sub });
      var l2 = TX(Cp, 162, 424, "Slow · flaky · unsafe — times 20 models, times thousands of questions", { fill: C.red });
      var l3 = TX(Cp, 162, 452, "BFCL's answer: compare the call's syntax tree instead (next step)", { fill: C.teal });
      l2.setAttribute("opacity", 0); l3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var eA = ph(t, 0.0, 0.22), eB = ph(t, 0.18, 0.4);
          A.setAttribute("opacity", eA); B.setAttribute("opacity", eB);
          a1.grow(ph(t, 0.4, 0.58)); a2.grow(ph(t, 0.4, 0.58));
          Cp.setAttribute("opacity", ph(t, 0.55, 0.75));
          l2.setAttribute("opacity", ph(t, 0.7, 0.85));
          l3.setAttribute("opacity", ph(t, 0.85, 1.0));
        }
      };
    });  /* ================= Scene 2: four regimes, one leaderboard ================= */
  step("BFCL spans four regimes: single-turn, crowd-sourced, multi-turn, and agentic.",
    "From one clean call to an agent juggling state, memory and databases.",
    function (gr) {
      function bigNum(p, x, y, str, color) {
        TX(p, x, y, str, { "font-size": 34, "font-weight": 800, fill: color, "text-anchor": "middle" });
      }
      var P1 = panel(gr, 40, 104, 425, 168, { title: "Single-Turn", tcolor: C.blue });
      TX(P1, 62, 170, "clean one-shot calls:", { fill: C.sub });
      TX(P1, 62, 200, "parallel function invocations", { fill: C.ink });
      TX(P1, 62, 228, "and multiple function candidates", { fill: C.ink });
      var P2 = panel(gr, 495, 104, 425, 168, { title: "Crowd-Sourced", tcolor: C.teal });
      bigNum(P2, 707, 182, "2,251", C.teal);
      TX(P2, 707, 216, "curated from 67,000+ real community", { "text-anchor": "middle", fill: C.sub });
      TX(P2, 707, 242, "function-calling queries", { "text-anchor": "middle", fill: C.sub });
      var P3 = panel(gr, 40, 292, 425, 168, { title: "Multi-Turn", tcolor: C.orange });
      bigNum(P3, 252, 368, "1,000", C.orange);
      TX(P3, 252, 400, "queries across 8 curated API suites;", { "text-anchor": "middle", fill: C.sub });
      TX(P3, 252, 426, "state keeps changing between turns", { "text-anchor": "middle", fill: C.sub });
      var P4 = panel(gr, 495, 292, 425, 168, { title: "Agentic", tcolor: C.red });
      TX(P4, 707, 362, "Web Search · Memory · SQL", { "font-size": 20, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(P4, 707, 396, "agents with real side effects and", { "text-anchor": "middle", fill: C.sub });
      TX(P4, 707, 422, "long-horizon context management", { "text-anchor": "middle", fill: C.sub });
      var foot = TX(gr, 480, 486, "One leaderboard, four tiers of difficulty — every model faces all of them.",
        { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      foot.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var ps = [P1, P2, P3, P4];
          for (var i = 0; i < ps.length; i++) ps[i].setAttribute("opacity", ph(t, 0.05 * i, 0.2 + 0.05 * i));
          foot.setAttribute("opacity", ph(t, 0.7, 0.9));
        }
      };
    });

  /* ================= Scene 3: the AST matcher ================= */
  step("The matcher parses the call into a syntax tree and checks names, values and types — no execution.",
    "AST sub-string matching as a proxy for execution; strongly correlated with real execution scores.",
    function (gr) {
      var A = panel(gr, 40, 104, 280, 180, { title: "Model output" });
      TX(A, 60, 170, "get_weather(city=", { fill: C.teal, "font-family": "monospace" });
      TX(A, 60, 196, "  \"Paris\", unit=\"F\")", { fill: C.teal, "font-family": "monospace" });
      TX(A, 60, 236, "parsed once,", { fill: C.dim });
      TX(A, 60, 258, "compared structurally", { fill: C.dim });
      var M = panel(gr, 360, 104, 280, 180, { title: "Parse to AST" });
      S("rect", { x: 460, y: 150, width: 80, height: 28, rx: 6, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, M);
      TX(M, 500, 169, "get_weather", { "font-size": 12, fill: C.blue, "text-anchor": "middle", "font-family": "monospace" });
      S("rect", { x: 392, y: 222, width: 66, height: 26, rx: 6, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, M);
      TX(M, 425, 240, "city", { "font-size": 12, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      S("rect", { x: 542, y: 222, width: 66, height: 26, rx: 6, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, M);
      TX(M, 575, 240, "unit", { "font-size": 12, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      var t1 = sarr(M, 486, 178, 432, 220, C.line, 2);
      var t2 = sarr(M, 514, 178, 568, 220, C.line, 2);
      var K = panel(gr, 680, 104, 240, 180, { title: "Checks" });
      var k1 = TX(K, 700, 168, "name = reference", { fill: C.teal });
      var k2 = TX(K, 700, 198, "values in valid set", { fill: C.teal });
      var k3 = TX(K, 700, 228, "types all valid", { fill: C.teal });
      var a1 = arrow(gr, 322, 194, 34, C.line, 2.5);
      var a2 = arrow(gr, 642, 194, 34, C.line, 2.5);
      var V = panel(gr, 40, 320, 880, 148, { title: "Verdict" });
      var ok = S("g", {}, V);
      S("rect", { x: 62, y: 356, width: 250, height: 44, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, ok);
      TX(ok, 187, 384, "AST match → correct", { fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      var chips = ["Function Mismatch", "Type Mismatch", "Values Mismatch"];
      var chipG = [];
      for (var i = 0; i < 3; i++) {
        var cx = 340 + i * 195;
        var cg = S("g", {}, V);
        S("rect", { x: cx, y: 356, width: 180, height: 44, rx: 8, fill: "#2a1520", stroke: C.red, "stroke-width": 1.5 }, cg);
        TX(cg, cx + 90, 384, chips[i], { fill: C.red, "text-anchor": "middle", "font-size": 14 });
        chipG.push(cg);
      }
      var note = TX(V, 62, 440, "Matching is instant, offline and deterministic — the leaderboard can re-score any model in minutes.",
        { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          A.setAttribute("opacity", ph(t, 0.0, 0.18));
          a1.grow(ph(t, 0.15, 0.3));
          M.setAttribute("opacity", ph(t, 0.25, 0.42));
          t1.grow(ph(t, 0.38, 0.5)); t2.grow(ph(t, 0.38, 0.5));
          a2.grow(ph(t, 0.5, 0.62));
          K.setAttribute("opacity", ph(t, 0.58, 0.7));
          k2.setAttribute("opacity", ph(t, 0.66, 0.76));
          k3.setAttribute("opacity", ph(t, 0.74, 0.84));
          V.setAttribute("opacity", ph(t, 0.7, 0.82));
          ok.setAttribute("opacity", ph(t, 0.78, 0.88));
          for (var i = 0; i < chipG.length; i++) chipG[i].setAttribute("opacity", ph(t, 0.82 + 0.04 * i, 0.9 + 0.04 * i));
          note.setAttribute("opacity", ph(t, 0.9, 1.0));
        }
      };
    });  /* ================= Scene 4: multi-turn, two checks ================= */
  step("Multi-turn conversations need two passes: the final environment state AND every response must match.",
    "Dual check: state-based and response-based correctness on the same trajectory.",
    function (gr) {
      function turn(x, y, w, label, sub) {
        var g = S("g", {}, gr);
        S("rect", { x: x, y: y, width: w, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 26, label, { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-family": "monospace" });
        TX(g, x + w / 2, y + 48, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        return g;
      }
      var T1 = turn(50, 108, 265, "T1 get_weather(city)", "user asks about Paris");
      var T2 = turn(348, 108, 265, "T2 switch unit to C", "state now holds a preference");
      var T3 = turn(646, 108, 265, "T3 compare with T1", "needs the earlier result");
      var a1 = arrow(gr, 317, 140, 28, C.line, 2.5);
      var a2 = arrow(gr, 615, 140, 28, C.line, 2.5);
      var b1 = sarr(gr, 182, 176, 220, 236, C.line, 2.5);
      var b2 = sarr(gr, 778, 176, 740, 236, C.line, 2.5);
      var b3 = sarr(gr, 480, 176, 480, 236, C.line, 2.5);
      var L = panel(gr, 60, 236, 390, 148, { title: "Check 1 · final environment state", tcolor: C.teal });
      TX(L, 82, 300, "run the trajectory for real;", { fill: C.sub });
      TX(L, 82, 326, "the final state must equal the", { fill: C.sub });
      TX(L, 82, 352, "reference state — no fuzzing", { fill: C.sub });
      var R = panel(gr, 510, 236, 390, 148, { title: "Check 2 · every response", tcolor: C.blue });
      TX(R, 532, 300, "the model's text replies are", { fill: C.sub });
      TX(R, 532, 326, "compared turn by turn against", { fill: C.sub });
      TX(R, 532, 352, "the reference answers", { fill: C.sub });
      var c1 = sarr(gr, 255, 388, 420, 432, C.line, 2.5);
      var c2 = sarr(gr, 705, 388, 540, 432, C.line, 2.5);
      var Vd = panel(gr, 230, 424, 500, 56, { rx: 12 });
      var vOk = TX(Vd, 252, 458, "both pass → correct", { fill: C.teal, "font-weight": 700 });
      var vNo = TX(Vd, 480, 458, "either fails → incorrect", { fill: C.red, "font-weight": 700 });
      vNo.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var ts = [T1, T2, T3];
          for (var i = 0; i < ts.length; i++) ts[i].setAttribute("opacity", ph(t, 0.04 * i, 0.16 + 0.04 * i));
          a1.grow(ph(t, 0.12, 0.22)); a2.grow(ph(t, 0.16, 0.26));
          b1.grow(ph(t, 0.26, 0.4)); b2.grow(ph(t, 0.26, 0.4)); b3.grow(ph(t, 0.26, 0.4));
          L.setAttribute("opacity", ph(t, 0.36, 0.5));
          R.setAttribute("opacity", ph(t, 0.46, 0.6));
          c1.grow(ph(t, 0.6, 0.72)); c2.grow(ph(t, 0.6, 0.72));
          Vd.setAttribute("opacity", ph(t, 0.68, 0.8));
          vOk.setAttribute("opacity", ph(t, 0.76, 0.86));
          vNo.setAttribute("opacity", ph(t, 0.86, 0.96));
        }
      };
    });

  /* ================= Scene 5: headline leaderboard ================= */
  step("Headline: GPT-4o leads overall AST accuracy at 66.4% — and agentic memory stays nearly unsolved.",
    "Table 1 (Overall AST accuracy) plus the gpt-4o agentic tail from the same table.",
    function (gr) {
      var rows = [
        ["gpt-4o", 66.4, C.teal], ["gpt-4o FC", 65.8, C.teal],
        ["gpt-4-turbo", 60.9, C.blue], ["o1", 59.1, C.blue],
        ["Qwen2.5-72B", 57.0, C.blue], ["Gemini-2.0", 55.5, C.blue],
        ["Claude-3.5", 53.8, C.blue]
      ];
      TX(gr, 70, 126, "Overall AST accuracy (%) — Table 1", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var baseY = 430, maxH = 270;
      var lo = 53.8, ov = 66.4, gapv = ov - lo;
      var floor = lo - gapv * 2, ceil = ov + gapv * 0.3;
      S("line", { x1: 60, y1: baseY, x2: 610, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, gr);
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var bx = 74 + i * 78, bw = 56;
        var v = rows[i][1];
        var h = maxH * (v - floor) / (ceil - floor);
        var rect = S("rect", { x: bx, y: baseY, width: bw, height: 0, rx: 4, fill: rows[i][2], opacity: 0.92 }, gr);
        var vl = TX(gr, bx + bw / 2, baseY - 8, v.toFixed(1), { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        vl.setAttribute("opacity", 0);
        TX(gr, bx + bw / 2, baseY + 22, rows[i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, vl: vl, h: h, baseY: baseY });
      }
      TX(gr, 70, 478, "expanded baseline (bars start at 28.6) to spread the real differences", { "font-size": 12, fill: C.dim });
      var P = panel(gr, 632, 104, 288, 340, { title: "Where agents still struggle", tcolor: C.orange });
      TX(P, 654, 168, "gpt-4o, agentic tier:", { fill: C.sub });
      TX(P, 654, 204, "SQL", { fill: C.ink });
      TX(P, 800, 204, "78.0", { fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(P, 654, 240, "Web Search", { fill: C.ink });
      TX(P, 800, 240, "64.0", { fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(P, 654, 284, "Memory", { fill: C.red, "font-weight": 700 });
      TX(P, 800, 284, "6.0", { fill: C.red, "text-anchor": "end", "font-weight": 800, "font-size": 20 });
      var note = TX(P, 654, 340, "short-term memory tracking is", { fill: C.dim });
      var note2 = TX(P, 654, 362, "the hardest agentic skill today", { fill: C.dim });
      note2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ph(t, 0.05 + 0.07 * i, 0.25 + 0.07 * i);
            var b = bars[i];
            b.rect.setAttribute("height", (b.h * e).toFixed(1));
            b.rect.setAttribute("y", (b.baseY - b.h * e).toFixed(1));
            b.vl.setAttribute("opacity", e);
            b.vl.setAttribute("y", (b.baseY - b.h * e - 8).toFixed(1));
          }
          P.setAttribute("opacity", ph(t, 0.62, 0.78));
          note.setAttribute("opacity", ph(t, 0.78, 0.9));
          note2.setAttribute("opacity", ph(t, 0.88, 1.0));
        }
      };
    });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "The Berkeley Function Calling Leaderboard (BFCL)", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Patil et al. (ICML 2025): four benchmark regimes, AST-match grading, and the headline leaderboard", { "font-size": 16, fill: C.sub });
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