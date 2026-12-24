/* assets/anim/biggen-naacl2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/biggen-naacl2025.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ============ scene 1 — 9 capabilities, 77 tasks, 765 instances ============ */
  step("Step 1: BigGen Bench spans 9 capabilities, 77 tasks, 765 instances — one ability score can hide weak spots.",
    "each dot is one test instance; color marks its capability",
    function (g) {
      var cols = 51, sz = 10, pitch = 14, x0 = 123, y0 = 138, i, dots = [];
      var hues = [C.teal, C.blue, C.orange, C.red, "#8b7cf6"];
      for (i = 0; i < 765; i++) {
        dots.push(S("rect", {
          x: x0 + (i % cols) * pitch, y: y0 + Math.floor(i / cols) * pitch,
          width: sz, height: sz, rx: 2, fill: hues[i % 5], opacity: 0.85
        }, g));
      }
      var chips = ["reasoning", "safety", "tool use", "multilingual", "+5 more"];
      var chipG = [];
      var cx = 123;
      for (i = 0; i < chips.length; i++) {
        var w = chips[i].length * 9 + 28;
        chipG.push(S("rect", { x: cx, y: 372, width: w, height: 28, rx: 8, fill: "#1b2530", stroke: C.line }, g));
        chipG.push(TX(g, cx + w / 2, 391, chips[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        cx += w + 14;
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "capabilities" },
        { x: 480, c: C.blue, label: "tasks" },
        { x: 780, c: C.orange, label: "instances" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 766);
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", i < n ? 0.85 : 0);
          for (i = 0; i < chipG.length; i += 2) chipG[i].setAttribute("opacity", e > 0.85 ? 1 : 0), chipG[i + 1].setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.3 ? "9" : "—", e > 0.6 ? "77" : "—", e > 0.95 ? "765" : String(Math.min(765, n))]);
        }
      };
    });

  /* ============ scene 2 — a rubric per instance ============ */
  step("Step 2: every instance ships its own rubric criteria — not generic “helpfulness”.",
    "toy instance: a grounding task whose rubric asks about citation and outside facts",
    function (g) {
      S("rect", { x: 60, y: 120, width: 520, height: 268, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 80, 152, "instance (grounding task)", { "font-size": 15, fill: C.dim });
      TX(g, 80, 186, "“Answer using only the provided document.”", { "font-size": 16, fill: C.ink });
      TX(g, 80, 226, "its rubric:", { "font-size": 15, fill: C.sub });
      var crit = [
        TX(g, 80, 262, "✓  answer cites the document", { "font-size": 16, fill: C.teal }),
        TX(g, 80, 296, "✓  no outside facts added", { "font-size": 16, fill: C.teal }),
        TX(g, 80, 330, "✓  stays within document scope", { "font-size": 16, fill: C.teal })
      ];
      S("rect", { x: 620, y: 120, width: 280, height: 268, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 760, 168, "generic “helpfulness”?", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var strike = S("path", { d: "M640 162 L880 162", stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 760, 226, "per-instance", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 760, 256, "criteria", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 760, 300, "765 × custom", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 760, 330, "(real design)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "criteria on this instance (toy)" },
        { x: 480, c: C.blue, label: "instances w/ own rubric" },
        { x: 780, c: C.red, label: "generic rubrics" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < crit.length; i++) crit[i].setAttribute("opacity", e > 0.2 + i * 0.2 ? 1 : 0);
          strike.setAttribute("opacity", e > 0.5 ? 1 : 0);
          ctr.set([e > 0.8 ? "3" : "—", e > 0.4 ? "765" : "—", "0"]);
        }
      };
    });

  /* ============ scene 3 — 103 LMs answer free-form ============ */
  step("Step 3: 103 response LMs (1B–141B open, plus proprietary) answer every instance in free form.",
    "open generation — quality that multiple-choice tests cannot see",
    function (g) {
      S("rect", { x: 60, y: 116, width: 420, height: 64, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 80, 146, "prompt:", { "font-size": 15, fill: C.dim });
      TX(g, 80, 168, "answer using only the document…", { "font-size": 16, fill: C.ink });
      var rows = [
        { m: "open LM · 1B", y: 210 },
        { m: "open LM · 40B", y: 272 },
        { m: "proprietary LM", y: 334 }
      ];
      var i, arrows = [];
      for (i = 0; i < rows.length; i++) {
        var y = rows[i].y;
        S("rect", { x: 60, y: y, width: 200, height: 44, rx: 9, fill: "#16202b", stroke: C.line }, g);
        TX(g, 160, y + 28, rows[i].m, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        arrows.push(S("path", { d: "M260 " + (y + 22) + " L310 " + (y + 22), stroke: C.blue, "stroke-width": 2 }, g));
        S("rect", { x: 320, y: y - 4, width: 400, height: 52, rx: 9, fill: "#1b2530", stroke: C.line }, g);
        S("path", { d: "M336 " + (y + 14) + " q 20 -8 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0.8 }, g);
        S("path", { d: "M336 " + (y + 34) + " q 24 -6 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0", stroke: "#3d4956", "stroke-width": 2, fill: "none" }, g);
      }
      TX(g, 800, 250, "free-form", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 800, 274, "text,", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 800, 298, "not MCQ", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "response LMs" },
        { x: 480, c: C.teal, label: "open sizes (B)" },
        { x: 780, c: C.red, label: "multiple-choice options" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", e > 0.2 + i * 0.2 ? 1 : 0);
          ctr.set([e > 0.5 ? "103" : "—", e > 0.7 ? "1-141B" : "—", "0"]);
        }
      };
    });

  /* ============ scene 4 — LM judge scores against the rubric ============ */
  step("Step 4: an evaluator LM reads response + rubric and gives a 1–5 Likert score per criterion, plus feedback.",
    "toy scores: cites document 4, no hallucinated facts 2 → instance ≈ 3.0",
    function (g) {
      var rows = [
        { c: "cites the document", v: 4, col: C.teal },
        { c: "no hallucinated facts", v: 2, col: C.orange }
      ];
      var i, dotsG = [];
      for (i = 0; i < rows.length; i++) {
        var y = 170 + i * 76;
        TX(g, 60, y + 8, rows[i].c, { "font-size": 17, fill: C.ink });
        for (var k = 1; k <= 5; k++) {
          dotsG.push(S("circle", {
            cx: 400 + (k - 1) * 40, cy: y, r: 13,
            fill: k <= rows[i].v ? rows[i].col : "#232c36",
            stroke: C.line
          }, g));
          TX(g, 400 + (k - 1) * 40, y + 5, String(k), { "font-size": 14, fill: k <= rows[i].v ? "#0e1217" : C.dim, "text-anchor": "middle" });
        }
      }
      TX(g, 60, 330, "written feedback accompanies every score", { "font-size": 15, fill: C.dim });
      S("rect", { x: 660, y: 140, width: 240, height: 190, rx: 10, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 780, 176, "instance score", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 780, 240, "3.0", { "font-size": 52, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 780, 272, "(toy numbers)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 780, 304, "mean of criterion scores", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cites document (toy)" },
        { x: 480, c: C.orange, label: "no outside facts (toy)" },
        { x: 780, c: C.teal, label: "instance score (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = Math.floor(e * 11);
          for (i = 0; i < dotsG.length; i++) dotsG[i].setAttribute("opacity", i < k ? 1 : 0.25);
          ctr.set([e > 0.4 ? "4" : "—", e > 0.7 ? "2" : "—", e > 0.95 ? "3.0" : "—"]);
        }
      };
    });

  /* ============ scene 5 — jury of 5, validated on 3,236 human ratings ============ */
  step("Step 5: a 5-evaluator jury beats any single judge — r = 0.627 against 3,236 human ratings.",
    "evaluator chips show toy Likert votes; scatter is the real human-vs-jury agreement",
    function (g) {
      var votes = [4, 3, 4, 4, 3], i;
      for (i = 0; i < 5; i++) {
        var y = 130 + i * 52;
        S("rect", { x: 60, y: y, width: 220, height: 40, rx: 9, fill: "#1b2530", stroke: C.line }, g);
        TX(g, 80, y + 26, "evaluator " + (i + 1), { "font-size": 15, fill: C.sub });
        S("circle", { cx: 310, cy: y + 20, r: 16, fill: "#16202b", stroke: C.teal }, g);
        TX(g, 310, y + 26, String(votes[i]), { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      }
      S("path", { d: "M340 250 C 380 250 380 250 420 250", stroke: C.blue, "stroke-width": 2 }, g);
      S("rect", { x: 420, y: 210, width: 180, height: 80, rx: 10, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 510, 244, "jury: 4", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 510, 272, "(toy vote)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* scatter: human vs jury */
      S("path", { d: "M660 130 l0 220 l240 0", fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 780, 374, "LM jury score →", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 652, 240, "human", { "font-size": 14, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 652 240)" });
      S("path", { d: "M672 338 L888 142", stroke: C.teal, "stroke-width": 2, opacity: 0.7 }, g);
      var r = mulberry32(7), pts = [];
      for (i = 0; i < 34; i++) {
        var u = r(), vv = r();
        pts.push(S("circle", {
          cx: 672 + u * 216, cy: clamp(340 - u * 190 + (vv - 0.5) * 40, 138, 342),
          r: 4, fill: C.blue, opacity: 0.8
        }, g));
      }
      TX(g, 780, 122, "3,236 human ratings", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "human ratings" },
        { x: 480, c: C.teal, label: "evaluators in jury" },
        { x: 780, c: C.teal, label: "jury Pearson (real)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 35);
          for (i = 0; i < pts.length; i++) pts[i].setAttribute("opacity", i < n ? 0.8 : 0);
          ctr.set([e > 0.3 ? "3236" : "—", e > 0.6 ? "5" : "—", e > 0.95 ? "0.627" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline: evaluator agreement (Table 3) ============ */
  step("Headline (Table 3): the 5-LM majority-vote jury reaches 0.627 — above every single evaluator.",
    "Pearson correlation with 3,236 human ratings over 765 inputs",
    function (g) {
      var rows = [
        { m: "Prometheus-2 8x7B", v: 0.471, c: "#3d4956" },
        { m: "Prometheus-2-BGB (open)", v: 0.577, c: "#3d4956" },
        { m: "Claude-3-Opus", v: 0.578, c: C.blue },
        { m: "GPT-4-1106", v: 0.597, c: C.blue },
        { m: "GPT-4-Turbo", v: 0.623, c: C.blue },
        { m: "jury (5 evaluators)", v: 0.627, c: C.teal }
      ];
      var X0 = 330, W = 520, v0 = 0.4, v1 = 0.65, i, bars = [], y = 118;
      S("path", { d: "M" + X0 + " 108 l0 268", stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 19, rows[i].m, { "font-size": 15, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c });
        bars.push(S("rect", { x: X0, y: y + 4, width: 0, height: 22, rx: 5, fill: rows[i].c }, g));
        TX(g, X0 + (rows[i].v - v0) / (v1 - v0) * W + 12, y + 20, rows[i].v.toFixed(3), { "font-size": 15, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c, "font-weight": 700 });
        y += 44;
      }
      for (i = 0; i <= 5; i++) {
        var tv = v0 + i * (v1 - v0) / 5, tx = X0 + i * W / 5;
        S("path", { d: "M" + tx + " 376 l0 6", stroke: C.line, "stroke-width": 2 }, g);
        TX(g, tx, 400, tv.toFixed(2), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "5-LM jury (real)" },
        { x: 480, c: C.blue, label: "GPT-4-Turbo (real)" },
        { x: 780, c: C.blue, label: "human ratings" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++)
            bars[i].setAttribute("width", (rows[i].v - v0) / (v1 - v0) * W * clamp(e * 1.7 - i * 0.12, 0, 1));
          ctr.set([e > 0.5 ? "0.627" : "—", e > 0.75 ? "0.623" : "—", e > 0.95 ? "3236" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "BIGGEN BENCH: Rubrics + LM Judges", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "765 instances, each with its own rubric; a 5-LM jury matches humans at r = 0.627", { "font-size": 17, fill: C.sub });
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