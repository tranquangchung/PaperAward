/* mirage-neurips2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mirage-neurips2023.js.js"></script>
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

  /* ============ scene 1 — smooth per-token baseline ============ */
  step("Step 1 — the baseline: per-token accuracy rises smoothly with model size.",
    "GPT-3 family 350M -> 175B; per-token cross-entropy follows a power law L(N) = (N/c)^a",
    function (g) {
      var i, xs = [137, 286, 471, 840], ys = [311, 270, 222, 174], lab = ["350M", "1.3B", "6.7B", "175B"], anim = [];
      S("line", { x1: 80, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var path = S("path", { d: "M137 311 L286 270 L471 222 L840 174", fill: "none", stroke: C.teal, "stroke-width": 2.6 }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      path.setAttribute("stroke-dashoffset", len);
      for (i = 0; i < 4; i++) {
        anim.push(S("circle", { cx: xs[i], cy: ys[i], r: 6, fill: C.teal, opacity: 0 }, g));
        anim.push(TX(g, xs[i], 402, lab[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 60, 150, "p(token)", { "font-size": 14, fill: C.dim });
      var ann = TX(g, 430, 150, "smooth in N — no jump anywhere (toy p: 0.60 -> 0.80)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "model sizes (log x)" },
        { x: 480, c: C.blue, label: "per-token accuracy" },
        { x: 760, c: C.orange, label: "underlying fit" }
      ]);
      return {
        update: function (t) {
          path.setAttribute("stroke-dashoffset", len * (1 - ease(clamp(t / 0.55, 0, 1))));
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.1) / 0.12, 0, 1));
          ann.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["4", "0.6 -> 0.8", "power law"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — exact match = p^L ============ */
  step("Step 2 — exact match demands every token: accuracy = per-token chance ^ L.",
    "a 2-digit answer needs both digits right; a 5-digit answer needs all five (toy p = 0.6)",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 124, "L = 2 (toy: both digits must be right)", { "font-size": 14, fill: C.dim }));
      a.push(S("rect", { x: 60, y: 140, width: 64, height: 36, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 92, 164, "0.6", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 140, 164, "×", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 152, y: 140, width: 64, height: 36, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 184, 164, "0.6", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 234, 164, "=", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 252, y: 140, width: 84, height: 36, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 294, 164, "0.36", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 214, "L = 5 (toy: all five digits must be right)", { "font-size": 14, fill: C.dim }));
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: 60 + i * 76, y: 230, width: 64, height: 36, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, 92 + i * 76, 254, "0.6", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
        if (i < 4) a.push(TX(g, 130 + i * 76, 254, "×", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 448, 254, "=", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 468, y: 230, width: 84, height: 36, rx: 6, fill: "rgba(244,88,122,0.12)", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 510, 254, "0.08", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 306, "at p = 0.8: 0.8^2 = 0.64 and 0.8^5 ≈ 0.33 (toy)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 348, "exact_match = p_token ^ L  —  every token must be correct", { "font-size": 17, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "L = 2 (toy)" },
        { x: 480, c: C.red, label: "L = 5 (toy)" },
        { x: 760, c: C.orange, label: "metric shape" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          cnt.set(t > 0.8 ? ["0.36", "0.08", "p ^ L"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — log y turns smooth into "jump" ============ */
  step("Step 3 — plot exact match on a log y-axis and the p^L curve reads as a jump.",
    "same smooth p(N) underneath; only the y-axis is logarithmic (toy p: 0.30 -> 0.85)",
    function (g) {
      var i, xs = [137, 286, 471, 840], lab = ["350M", "1.3B", "6.7B", "175B"], ticks = [[380, "0.001"], [300, "0.01"], [220, "0.1"], [140, "1"]], anim = [];
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: 80, y1: ticks[i][0], x2: 880, y2: ticks[i][0], stroke: C.line, "stroke-width": 0.7, opacity: 0.5 }, g);
        TX(g, 74, ticks[i][0] + 5, ticks[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      }
      legend(g, [{ c: C.red, label: "exact match, L = 5 (toy)" }, { c: C.blue, label: "exact match, L = 2 (toy)" }], 112);
      var p5 = S("path", { d: "M137 349 L286 279 L471 215 L840 168", fill: "none", stroke: C.red, "stroke-width": 2.6 }, g);
      var p2 = S("path", { d: "M137 224 L286 196 L471 170 L840 151", fill: "none", stroke: C.blue, "stroke-width": 2.2 }, g);
      var l5 = p5.getTotalLength(), l2 = p2.getTotalLength();
      p5.setAttribute("stroke-dasharray", l5); p5.setAttribute("stroke-dashoffset", l5);
      p2.setAttribute("stroke-dasharray", l2); p2.setAttribute("stroke-dashoffset", l2);
      for (i = 0; i < 4; i++) anim.push(TX(g, xs[i], 402, lab[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var ann = TX(g, 520, 320, "on log y: flat, flat, ... JUMP —", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ann2 = TX(g, 520, 342, "reads as a phase transition", { "font-size": 15, fill: C.orange, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "steepest curve" },
        { x: 480, c: C.orange, label: "y-axis" },
        { x: 760, c: C.blue, label: "model changed" }
      ]);
      return {
        update: function (t) {
          p5.setAttribute("stroke-dashoffset", l5 * (1 - ease(clamp((t - 0.1) / 0.5, 0, 1))));
          p2.setAttribute("stroke-dashoffset", l2 * (1 - ease(clamp((t - 0.25) / 0.5, 0, 1))));
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - 0.2 - i * 0.08) / 0.12, 0, 1));
          ann.setAttribute("opacity", clamp((t - 0.65) / 0.12, 0, 1));
          ann2.setAttribute("opacity", clamp((t - 0.72) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["L = 5", "log", "no"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — swap the metric, jump vanishes ============ */
  step("Step 4 — score the same outputs with a linear metric: token edit distance.",
    "per-token error simply falls (toy 0.4 -> 0.2): a straight smooth line, same model outputs",
    function (g) {
      var i, xsL = [100, 220, 340, 440], ysL = [273, 241, 219, 198], xsR = [560, 660, 760, 860], ysR = [188, 226, 255, 284], anim = [];
      S("line", { x1: 60, y1: 380, x2: 460, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 520, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 490, y1: 110, x2: 490, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 124, "exact match p^L — log y", { "font-size": 15, fill: C.red });
      TX(g, 520, 124, "token edit distance — linear", { "font-size": 15, fill: C.teal });
      var pL = S("path", { d: "M100 273 L220 241 L340 219 L440 198", fill: "none", stroke: C.red, "stroke-width": 2.6 }, g);
      var pR = S("path", { d: "M560 188 L660 226 L760 255 L860 284", fill: "none", stroke: C.teal, "stroke-width": 2.6 }, g);
      var ll = pL.getTotalLength(), lr = pR.getTotalLength();
      pL.setAttribute("stroke-dasharray", ll); pL.setAttribute("stroke-dashoffset", ll);
      pR.setAttribute("stroke-dasharray", lr); pR.setAttribute("stroke-dashoffset", lr);
      for (i = 0; i < 4; i++) {
        anim.push(S("circle", { cx: xsR[i], cy: ysR[i], r: 5, fill: C.teal, opacity: 0 }, g));
      }
      anim.push(TX(g, 260, 402, "small -> large models", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      anim.push(TX(g, 720, 402, "small -> large models", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 560, 160, "error falls smoothly all along", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "left: looks emergent" },
        { x: 480, c: C.teal, label: "per-token error (toy)" },
        { x: 760, c: C.orange, label: "emergence was" }
      ]);
      return {
        update: function (t) {
          pL.setAttribute("stroke-dashoffset", ll * (1 - ease(clamp(t / 0.5, 0, 1))));
          pR.setAttribute("stroke-dashoffset", lr * (1 - ease(clamp((t - 0.15) / 0.5, 0, 1))));
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.08) / 0.12, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["jump", "0.4 -> 0.2", "metric"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — change the metric: Brier score ============ */
  step("Step 5 — or change the metric itself: LaMDA's 'emergence' dies under Brier score.",
    "Multiple Choice Grade shows a jump; Brier score (proper scoring rule) shows smooth skill",
    function (g) {
      var i, xs = [137, 286, 471, 840], lab = ["350M", "1.3B", "6.7B", "175B"], anim = [];
      S("line", { x1: 80, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      legend(g, [{ c: C.red, label: "Multiple Choice Grade: 'emergence'" }, { c: C.teal, label: "Brier score: smooth decline" }], 112);
      var mc = S("path", { d: "M137 368 L286 366 L471 358 L840 248", fill: "none", stroke: C.red, "stroke-width": 2.6 }, g);
      var br = S("path", { d: "M137 176 L286 207 L471 236 L840 272", fill: "none", stroke: C.teal, "stroke-width": 2.6 }, g);
      var lm = mc.getTotalLength(), lb = br.getTotalLength();
      mc.setAttribute("stroke-dasharray", lm); mc.setAttribute("stroke-dashoffset", lm);
      br.setAttribute("stroke-dasharray", lb); br.setAttribute("stroke-dashoffset", lb);
      for (i = 0; i < 4; i++) anim.push(TX(g, xs[i], 402, lab[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var ann = TX(g, 520, 320, "flat, flat, flat, JUMP (toy)", { "font-size": 15, fill: C.red, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "metrics causing it" },
        { x: 480, c: C.blue, label: "BIG-Bench metrics" },
        { x: 760, c: C.orange, label: "of claimed emergence" }
      ]);
      return {
        update: function (t) {
          mc.setAttribute("stroke-dashoffset", lm * (1 - ease(clamp((t - 0.1) / 0.5, 0, 1))));
          br.setAttribute("stroke-dashoffset", lb * (1 - ease(clamp((t - 0.25) / 0.5, 0, 1))));
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - 0.2 - i * 0.08) / 0.12, 0, 1));
          ann.setAttribute("opacity", clamp((t - 0.65) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["2", "39", "> 92%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: BIG-Bench audit (headline result) ============ */
  step("Headline: a BIG-Bench meta-analysis finds emergence in at most 5 of 39 metrics.",
    "> 92% of it comes from 2 metrics (Multiple Choice Grade + Exact String Match)",
    function (g) {
      var i, r, c, teal = [3, 11, 19, 27, 35], cells = [];
      TX(g, 60, 132, "teal = metric where 'emergence' was claimed (5 of 39)", { "font-size": 14, fill: C.dim });
      for (r = 0; r < 3; r++) for (c = 0; c < 13; c++) {
        i = r * 13 + c;
        cells.push(S("rect", { x: 60 + c * 30, y: 150 + r * 30, width: 24, height: 24, rx: 4, fill: teal.indexOf(i) >= 0 ? C.teal : C.grey, opacity: 0 }, g));
      }
      TX(g, 500, 176, "<= 5 of 39 metrics show emergence", { "font-size": 17, fill: C.ink, opacity: 0 });
      TX(g, 500, 212, "4 of 39 with hand-annotated examples", { "font-size": 17, fill: C.ink, opacity: 0 });
      TX(g, 500, 248, "> 92% from 2 metrics", { "font-size": 17, fill: C.orange, opacity: 0 });
      var note = TX(g, 60, 290, "emergence is metric-specific, not model-specific (Figures 3, 5, 6)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "possible emergence" },
        { x: 480, c: C.blue, label: "hand-annotated" },
        { x: 760, c: C.orange, label: "from 2 metrics" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.08, 0, teal.indexOf(i) >= 0 ? 1 : 0.55));
          cnt.set(t > 0.85 ? ["5 / 39", "4 / 39", "> 92%"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Mirage: emergence lives in the metric", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Per-token skill grows smoothly; exact-match = p^L fakes a jump on log scales", { "font-size": 17, fill: C.sub });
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