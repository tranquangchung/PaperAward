/* Vision-R1: Incentivizing Reasoning Capability in MLLMs (ICLR 2026) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vision-r1-iclr2026.js"></script>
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
  /* ---------- scene 1: RL alone fails ---------- */
  step("Vision-R1-Zero: RL alone cannot make an MLLM reason",
    "Direct GRPO on a base MLLM: answers get longer, accuracy does not improve",
    function (g) {
      function plot(x0, title, color) {
        S("rect", { x: x0, y: 130, width: 380, height: 240, rx: 8, fill: "#141b23", stroke: C.line }, g);
        TX(g, x0 + 190, 158, title, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: x0 + 40, y1: 330, x2: x0 + 350, y2: 330, stroke: C.sub, "stroke-width": 1.4 }, g);
        S("line", { x1: x0 + 40, y1: 175, x2: x0 + 40, y2: 330, stroke: C.sub, "stroke-width": 1.4 }, g);
        TX(g, x0 + 195, 352, "RL training steps", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      plot(60, "Avg CoT length (tokens)", C.orange);
      plot(520, "Avg accuracy (%)", C.teal);
      var lenPts = "560,318 615,300 670,286 725,262 780,240 835,214";
      var accPts = "100,296 155,288 210,300 265,290 320,304 375,294";
      S("polyline", { points: lenPts, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      S("polyline", { points: accPts, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var m1 = S("circle", { cx: 560, cy: 318, r: 5, fill: C.orange }, g);
      var m2 = S("circle", { cx: 100, cy: 296, r: 5, fill: C.teal }, g);
      TX(g, 700, 190, "keeps growing...", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-style": "italic" });
      TX(g, 240, 250, "flat", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-style": "italic" });
      TX(g, 60, 402, "format + result rewards, 1:1 · 10K multimodal math problems · GRPO", { "font-size": 14, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "Avg acc, Vision-R1-Zero" },
        { x: 660, c: C.orange, label: "avg tokens, still short chains" }
      ]);
      ct.set(["–", "–"]);
      function along(pts, t) {
        var p = pts.split(" ").map(function (s) { return s.split(",").map(Number); });
        var f = t * (p.length - 1), i = Math.min(Math.floor(f), p.length - 2), u = f - i;
        return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u];
      }
      return {
        update: function (t) {
          var a = along(lenPts, t), b = along(accPts, t);
          m1.setAttribute("cx", a[0]); m1.setAttribute("cy", a[1]);
          m2.setAttribute("cx", b[0]); m2.setAttribute("cy", b[1]);
          ct.set([Math.round(50.7 * Math.min(1, t * 1.6)) + "%", String(Math.round(1285 * Math.min(1, t * 1.6)))]);
        }
      };
    });
  /* ---------- scene 2: modality bridging ---------- */
  step("Modality bridging: turn pixels into CoT data, no humans",
    "MLLM exposes visual facts as text, DeepSeek-R1 writes reasoning, filter keeps 200K",
    function (g) {
      var boxes = [
        { x: 40, t: "image +", t2: "question", c: C.sub },
        { x: 230, t: "MLLM:", t2: "Pseudo-CoT", c: C.blue },
        { x: 420, t: "MLLM:", t2: "detailed description", c: C.blue },
        { x: 610, t: "DeepSeek-R1", t2: "human-like CoT", c: C.orange },
        { x: 800, t: "filter:", t2: "Vision-R1-cold", c: C.teal }
      ];
      var els = [];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i], gg = S("g", {}, g);
        S("rect", { x: b.x, y: 140, width: 150, height: 84, rx: 8, fill: "#182029", stroke: b.c, "stroke-width": 1.5 }, gg);
        TX(gg, b.x + 75, 175, b.t, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(gg, b.x + 75, 200, b.t2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (i < boxes.length - 1) {
          S("line", { x1: b.x + 154, y1: 182, x2: b.x + 186, y2: 182, stroke: C.sub, "stroke-width": 1.6 }, gg);
          S("polygon", { points: (b.x + 190) + ",182 " + (b.x + 178) + ",176 " + (b.x + 178) + ",188", fill: C.sub }, gg);
        }
        els.push(gg);
      }
      TX(g, 305, 250, "Pseudo-CoT tells the MLLM", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 305, 268, "which image facts matter", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 495, 250, "R1 sees rich text,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 495, 268, "no pixels", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 320, "Plain descriptions make R1 hallucinate; Pseudo-CoT-grounded ones reason correctly.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "cold samples, zero annotation" },
        { x: 660, c: C.orange, label: "\"Wait\" vs 2,300 in LLaVA-CoT" }
      ]);
      ct.set(["–", "–"]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var o = Math.max(0, Math.min(1, (t - i * 0.16) * 6));
            els[i].setAttribute("opacity", o);
          }
          ct.set([Math.round(200 * Math.max(0, Math.min(1, (t - 0.5) * 2))) + "K",
                 String(Math.round(585719 * Math.max(0, Math.min(1, (t - 0.6) * 2.2))))]);
        }
      };
    });
  /* ---------- scene 3: overthinking ---------- */
  step("Cold start works, but the model overthinks",
    "Correct answers cluster under 4K tokens; long chains are mostly wrong",
    function (g) {
      TX(g, 60, 130, "Vision-R1-CI on MathVista: where do correct answers live?", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var data = [
        { x: 150, lab: "0–4K", v: 75 },
        { x: 360, lab: "4K–8K", v: 11 },
        { x: 570, lab: "8K+", v: 7 }
      ];
      var base = 370, bars = [];
      S("line", { x1: 90, y1: base, x2: 720, y2: base, stroke: C.sub, "stroke-width": 1.4 }, g);
      for (var i = 0; i < data.length; i++) {
        var d = data[i];
        var hMax = d.v * 2.6;
        var r = S("rect", { x: d.x, y: base, width: 110, height: 0, rx: 4, fill: i === 0 ? C.teal : C.red, opacity: i === 0 ? 0.9 : 0.75 }, g);
        bars.push({ r: r, h: hMax });
        TX(g, d.x + 55, base + 24, "CoT length " + d.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        var t = TX(g, d.x + 55, base - hMax - 12, d.v + "%", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        t.setAttribute("opacity", 0);
        bars[i].t = t;
      }
      TX(g, 700, 180, "75% of correct", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 700, 200, "answers are short!", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "correct answers under 4K tokens" },
        { x: 660, c: C.red, label: "correct answers over 8K tokens" }
      ]);
      ct.set(["–", "–"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = Math.max(0, Math.min(1, (t - i * 0.15) * 2));
            bars[i].r.setAttribute("height", bars[i].h * f);
            bars[i].r.setAttribute("y", base - bars[i].h * f);
            bars[i].t.setAttribute("opacity", f);
            bars[i].t.setAttribute("y", base - bars[i].h * f - 12);
          }
          ct.set([Math.round(75 * Math.min(1, t * 1.8)) + "%", Math.round(7 * Math.min(1, t * 1.8)) + "%"]);
        }
      };
    });
  /* ---------- scene 4: PTST ---------- */
  step("PTST: short thinking first, then release the leash",
    "GRPO stage 1: 4K cap, 16 samples. Stage 2: 8K cap, 8 samples. Hard reward 1/0.",
    function (g) {
      function panel(x0, title, capLab, capY, n, colr, later) {
        S("rect", { x: x0, y: 120, width: 380, height: 250, rx: 8, fill: "#141b23", stroke: C.line }, g);
        TX(g, x0 + 190, 148, title, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        var cap = S("line", { x1: x0 + 20, y1: capY, x2: x0 + 360, y2: capY, stroke: C.orange, "stroke-width": 1.8, "stroke-dasharray": "6 5" }, g);
        TX(g, x0 + 356, capY - 8, capLab, { "font-size": 13, fill: C.orange, "text-anchor": "end" });
        var bars = [];
        var w = 320 / n;
        for (var i = 0; i < n; i++) {
          var bh = 40 + ((i * 37) % 5) * 14;
          var r = S("rect", { x: x0 + 30 + i * w, y: 340, width: Math.max(6, w - 8), height: 0, rx: 2, fill: colr }, g);
          bars.push({ r: r, h: Math.min(bh, 340 - capY - 10), t0: later ? 0.45 : 0.1, ok: (i * 5) % 3 !== 0 });
        }
        return { bars: bars, cap: cap };
      }
      var p1 = panel(60, "Stage 1: suppress", "cap 4K", 250, 16, C.blue, false);
      var p2 = panel(520, "Stage 2: release", "cap 8K", 190, 8, C.teal, true);
      S("line", { x1: 448, y1: 245, x2: 508, y2: 245, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "512,245 500,239 500,251", fill: C.sub }, g);
      TX(g, 60, 402, "reward = 1 only if format AND answer correct, else 0 — advantage from the group mean/std", { "font-size": 14, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 300, c: C.blue, label: "stage 1 length cap" },
        { x: 660, c: C.teal, label: "stage 2 cap, samples 16 → 8" }
      ]);
      ct.set(["4K", "–"]);
      return {
        update: function (t) {
          var all = p1.bars.concat(p2.bars);
          for (var i = 0; i < all.length; i++) {
            var b = all[i];
            var f = Math.max(0, Math.min(1, (t - b.t0) * 2.4));
            b.r.setAttribute("height", b.h * f);
            b.r.setAttribute("y", 340 - b.h * f);
            b.r.setAttribute("opacity", b.ok ? 0.95 : 0.35);
          }
          ct.set(["4K", "8K × " + Math.round(8 * Math.max(0, Math.min(1, (t - 0.5) * 2))) + ""]);
        }
      };
    });
  /* ---------- scene 5: ablation ---------- */
  step("Every piece is needed",
    "No cold start: 50.7. Overthink: 44.5. Fixed 16K: 47.7. Cold start + PTST: 55.4.",
    function (g) {
      TX(g, 60, 128, "Avg accuracy over MathVista + MathVerse + MM-Math (Table 3)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var data = [
        { x: 130, name: "R1-Zero", v: 50.7, len: "1285 tok", c: C.sub },
        { x: 320, name: "R1-CI", v: 44.5, len: "3566 tok", c: C.red },
        { x: 510, name: "R1-Long", v: 47.7, len: "3107 tok", c: C.sub },
        { x: 700, name: "Vision-R1", v: 55.4, len: "2057 tok", c: C.teal }
      ];
      var base = 370, bars = [];
      S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.sub, "stroke-width": 1.4 }, g);
      for (var i = 0; i < data.length; i++) {
        var d = data[i], h = (d.v - 40) * 9;
        var r = S("rect", { x: d.x, y: base, width: 110, height: 0, rx: 4, fill: d.c, opacity: i === 3 ? 0.95 : 0.6 }, g);
        bars.push({ r: r, h: h });
        var vt = TX(g, d.x + 55, base - h - 12, d.v + "%", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        vt.setAttribute("opacity", 0);
        bars[i].t = vt;
        TX(g, d.x + 55, base + 22, d.name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, d.x + 55, base + 40, d.len, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "avg acc, full Vision-R1" },
        { x: 660, c: C.orange, label: "avg tokens vs 3566 after cold start" }
      ]);
      ct.set(["–", "–"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = Math.max(0, Math.min(1, (t - i * 0.12) * 2));
            bars[i].r.setAttribute("height", bars[i].h * f);
            bars[i].r.setAttribute("y", base - bars[i].h * f);
            bars[i].t.setAttribute("opacity", f);
            bars[i].t.setAttribute("y", base - bars[i].h * f - 12);
          }
          var f = Math.min(1, t * 1.5);
          ct.set([Math.round(55.4 * f * 10) / 10 + "%", String(Math.round(2057 * f))]);
        }
      };
    });
  /* ---------- scene 6: headline ---------- */
  step("7B catches OpenAI O1 on multimodal math",
    "73.5% vs 73.9% MathVista; 32B and 72B reach 76.4% and 78.2% with more RL data",
    function (g) {
      TX(g, 60, 128, "MathVista accuracy (Table 1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var data = [
        { x: 90, name: "GPT-4o", v: 63.8, c: C.sub },
        { x: 230, name: "Qwen2.5-VL-7B", v: 68.1, c: C.sub },
        { x: 370, name: "OpenAI O1", v: 73.9, c: C.orange },
        { x: 510, name: "Vision-R1-7B", v: 73.5, c: C.teal },
        { x: 650, name: "Vision-R1-32B", v: 76.4, c: C.teal },
        { x: 790, name: "Vision-R1-72B", v: 78.2, c: C.teal }
      ];
      var base = 370, bars = [];
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.sub, "stroke-width": 1.4 }, g);
      for (var i = 0; i < data.length; i++) {
        var d = data[i], h = (d.v - 55) * 9;
        var r = S("rect", { x: d.x, y: base, width: 100, height: 0, rx: 4, fill: d.c, opacity: d.c === C.teal ? 0.95 : 0.6 }, g);
        bars.push({ r: r, h: h });
        var vt = TX(g, d.x + 50, base - h - 12, d.v + "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        vt.setAttribute("opacity", 0);
        bars[i].t = vt;
        TX(g, d.x + 50, base + 22, d.name, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 185, 162, "within 0.4% of O1,", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 185, 182, "at 1/10th the parameters", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "MathVista, Vision-R1-7B" },
        { x: 660, c: C.orange, label: "gap to OpenAI O1 (73.9)" }
      ]);
      ct.set(["–", "–"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = Math.max(0, Math.min(1, (t - i * 0.09) * 2));
            bars[i].r.setAttribute("height", bars[i].h * f);
            bars[i].r.setAttribute("y", base - bars[i].h * f);
            bars[i].t.setAttribute("opacity", f);
            bars[i].t.setAttribute("y", base - bars[i].h * f - 12);
          }
          var f = Math.min(1, t * 1.6);
          ct.set([Math.round(73.5 * f * 10) / 10 + "%", "−" + (0.4).toFixed(1) + "%"]);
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
TX(svg, 40, 54, "Vision-R1: Teaching an MLLM to Reason", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Huang et al. · ECNU + Xiaohongshu · ICLR 2026 · cold-start CoT data, then PTST-GRPO thinking schedule", { "font-size": 16, fill: C.sub });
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
