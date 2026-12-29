/* Mixtral of Experts (arXiv 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mixtral-arxiv2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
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

  /* ============ scene 1 — one token, two experts ============ */
  step("Every token walks into a layer of 8 experts; one tiny router linear layer picks exactly 2 of them.",
    "Each token is scored by one router; the two best SwiGLU experts run, six stay idle.",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "mxArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      var mk2 = S("marker", { id: "mxArrowT", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.teal }, mk2);
      function box(x, y, w, h, l1, l2, color) {
        var grp = S("g", null, g);
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color, "stroke-width": 2 }, grp);
        grp._rect = r;
        TX(grp, x + w / 2, y + h / 2 - 5, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + w / 2, y + h / 2 + 16, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return grp;
      }
      var tok = box(50, 215, 110, 56, "token x", "4096-d state", C.blue);
      var router = box(230, 215, 130, 56, "router", "W_g  (4096 x 8)", C.orange);
      var out = box(770, 170, 170, 70, "y = sum g_i E_i(x)", "2 experts only", C.teal);
      var expBoxes = [], i;
      for (i = 0; i < 8; i++) {
        expBoxes.push(box(440 + (i % 2) * 170, 115 + Math.floor(i / 2) * 50, 120, 34, "expert " + i, "SwiGLU", C.line));
      }
      var inA = S("path", { d: "M160 243 L 222 243", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#mxArrow)" }, g);
      var rLines = [], oLines = [], wLabels = [], sel = [1, 6];
      for (i = 0; i < 8; i++) {
        var ex = 440 + (i % 2) * 170, ey = 115 + Math.floor(i / 2) * 50;
        rLines.push(S("path", { d: "M360 243 C 400 243 " + (ex - 30) + " " + (ey + 17) + " " + (ex - 4) + " " + (ey + 17), fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
        oLines.push(S("path", { d: "M" + (ex + 120) + " " + (ey + 17) + " C " + (ex + 150) + " " + (ey + 17) + " 760 " + (ey < 200 ? 185 : 225) + " 766 205", fill: "none", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      }
      for (i = 0; i < sel.length; i++) {
        wLabels.push(TX(g, sel[i] === 1 ? 745 : 655, sel[i] === 1 ? 162 : 258, sel[i] === 1 ? "g = 0.62" : "g = 0.38", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      }
      TX(g, 440, 104, "8 SwiGLU experts of dim 14336 (only 2 run per token)", { "font-size": 14, fill: C.dim });
      var dot = S("circle", { cx: 105, cy: 243, r: 6, fill: C.teal, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "experts active per token" },
        { x: 480, c: C.orange, label: "active parameters" },
        { x: 760, c: C.blue, label: "stored (sparse) parameters" }
      ]);
      return {
        update: function (t) {
          dot.setAttribute("opacity", clamp(t * 8, 0, 1));
          dot.setAttribute("cx", lerp(105, 355, ease(clamp((t - 0.05) / 0.2, 0, 1))));
          var e1 = ease(clamp((t - 0.25) / 0.3, 0, 1));
          for (var i = 0; i < 8; i++) rLines[i].setAttribute("opacity", clamp(e1 * 1.2 - i * 0.03, 0, 1));
          var e2 = ease(clamp((t - 0.55) / 0.25, 0, 1));
          for (var j = 0; j < 8; j++) {
            var isSel = sel.indexOf(j) >= 0;
            expBoxes[j]._rect.setAttribute("stroke", isSel ? C.teal : C.line);
            expBoxes[j]._rect.setAttribute("fill", isSel ? "#12312a" : "#131a22");
            expBoxes[j].setAttribute("opacity", isSel ? 1 : lerp(1, 0.35, e2));
            oLines[j].setAttribute("opacity", e2 * (isSel ? 1 : 0.5));
            oLines[j].setAttribute("stroke", isSel ? C.teal : C.line);
            oLines[j].setAttribute("stroke-dasharray", isSel ? "none" : "4 4");
          }
          for (var k = 0; k < wLabels.length; k++) wLabels[k].setAttribute("opacity", e2);
          out._rect.setAttribute("stroke-width", 2 + 2 * e2);
          ctr.set([String(Math.round(2 * ease(clamp((t - 0.55) / 0.25, 0, 1)))), "13B", "47B"]);
        }
      };
    });

  /* ============ scene 2 — sparse vs active ============ */
  step("The model stores 47B parameters but a token only computes through 13B — that is the whole trick.",
    "Inference compute scales with active parameters; memory scales with sparse parameters.",
    function (g) {
      var rows = [
        { y: 140, label: "Llama 2 70B (dense)", v: 70, c: C.blue, note: "70B = 70B" },
        { y: 205, label: "Mixtral — stored", v: 47, c: C.teal, note: "47B sparse" },
        { y: 270, label: "Mixtral — active", v: 13, c: C.orange, note: "13B active" }
      ];
      var bars = [], notes = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 24, rows[i].label, { "font-size": 16, "font-weight": 600, fill: C.ink });
        S("rect", { x: 300, y: rows[i].y, width: 560, height: 36, rx: 6, fill: "none", stroke: C.line }, g);
        bars.push(S("rect", { x: 300, y: rows[i].y, width: 0, height: 36, rx: 6, fill: rows[i].c, opacity: 0.85 }, g));
        notes.push(TX(g, 300 + rows[i].v * 8 + 12, rows[i].y + 24, rows[i].note, { "font-size": 15, fill: rows[i].c, opacity: 0 }));
      }
      var a1 = TX(g, 300, 355, "compute ∝ active parameters — memory ∝ sparse parameters", { "font-size": 16, fill: C.sub, opacity: 0 });
      var a2 = TX(g, 300, 385, "serves at ~13B dense cost with 47B-model capacity", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "Llama 2 70B dense" },
        { x: 480, c: C.teal, label: "Mixtral stored" },
        { x: 760, c: C.orange, label: "Mixtral active" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.22) / 0.3, 0, 1));
            bars[i].setAttribute("width", rows[i].v * 8 * e);
            notes[i].setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.22) / 0.2, 0, 1)));
          }
          a1.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          a2.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
          ctr.set(["70B", "47B", "13B"]);
        }
      };
    });

  /* ============ scene 3 — the router toy example ============ */
  step("A concrete token: 8 logits, keep the top 2 (experts 6 and 1), softmax them into gates 0.62 / 0.38.",
    "The six silenced experts get gate 0 and cost zero FLOPs for this token.",
    function (g) {
      var logits = [0.2, 2.1, -1.0, 1.8, 0.4, -0.3, 2.6, 1.1], sel = [1, 6], i;
      var bars = [], vLabs = [], base = 300, sc = 38;
      for (i = 0; i < 8; i++) {
        var h = logits[i] * sc, x = 70 + i * 72;
        var isSel = sel.indexOf(i) >= 0;
        bars.push(S("rect", { x: x, y: h > 0 ? base : base, width: 44, height: 0, rx: 4, fill: isSel ? C.teal : "#2a3542", stroke: isSel ? C.teal : C.line }, g));
        vLabs.push(TX(g, x + 22, h > 0 ? base - h - 8 : base - h + 20, (logits[i] > 0 ? "+" : "") + logits[i].toFixed(1), { "font-size": 14, fill: isSel ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 22, 376, "e" + i, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 50, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var silence = TX(g, 345, 130, "6 experts silenced: logit -> -inf, gate = 0", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var panel = S("rect", { x: 665, y: 120, width: 255, height: 230, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 685, 152, "softmax over top-2:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var pl = [
        "e^2.6 = 13.46,  e^2.1 = 8.17",
        "gates:  0.622  /  0.378",
        "experts 6 and 1 output 1.0, 0.5",
        "y = 0.62*1.0 + 0.38*0.5 = 0.81"
      ], plabs = [];
      for (i = 0; i < pl.length; i++) plabs.push(TX(g, 685, 186 + i * 30, pl[i], { "font-size": 14.5, fill: i === 3 ? C.teal : C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "top logit (expert 6)" },
        { x: 480, c: C.orange, label: "gate weights (e6 / e1)" },
        { x: 760, c: C.blue, label: "layer output y" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) {
            var e = ease(clamp((t - i * 0.05) / 0.25, 0, 1));
            var h = Math.abs(logits[i]) * sc;
            bars[i].setAttribute("height", h * e);
            bars[i].setAttribute("y", logits[i] > 0 ? base - h * e : base);
            vLabs[i].setAttribute("opacity", e);
          }
          silence.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          for (var k = 0; k < 4; k++) plabs[k].setAttribute("opacity", ease(clamp((t - 0.6 - k * 0.09) / 0.15, 0, 1)));
          ctr.set([(2.6 * ease(clamp((t - 0.3) / 0.25, 0, 1))).toFixed(1), (0.622 * ease(clamp((t - 0.7) / 0.2, 0, 1))).toFixed(2) + " / " + (0.378 * ease(clamp((t - 0.7) / 0.2, 0, 1))).toFixed(2), (0.811 * ease(clamp((t - 0.88) / 0.12, 0, 1))).toFixed(3)]);
        }
      };
    });

  /* ============ scene 4 — benchmarks vs Llama 2 70B ============ */
  step("Same pipeline, 13B active vs 70B dense: Mixtral wins MMLU, GSM8K, MBPP and HumanEval.",
    "Mixtral 8x7B vs Llama 2 70B — Table 2, re-evaluated with the authors' pipeline.",
    function (g) {
      legend(g, [{ c: C.teal, label: "Mixtral 8x7B (13B active)" }, { c: C.blue, label: "Llama 2 70B" }], 122);
      var groups = [
        { cx: 160, name: "MMLU", a: 70.6, b: 69.9 },
        { cx: 360, name: "GSM8K", a: 74.4, b: 69.6 },
        { cx: 560, name: "MBPP", a: 60.7, b: 49.8 },
        { cx: 760, name: "HumanEval", a: 40.2, b: 29.3 }
      ];
      var base = 385, sc = 3.2, bars = [], labs = [], i, j;
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i];
        TX(g, gr.cx, base + 22, gr.name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var vals = [[gr.cx - 46, gr.a, C.teal], [gr.cx + 6, gr.b, C.blue]];
        for (j = 0; j < 2; j++) {
          bars.push({ v: vals[j][1], g: i, rect: S("rect", { x: vals[j][0], y: base, width: 40, height: 0, rx: 4, fill: vals[j][2], opacity: 0.9 }, g) });
          labs.push(TX(g, vals[j][0] + 20, base - vals[j][1] * sc - 8, vals[j][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: vals[j][2], "text-anchor": "middle", opacity: 0 }));
        }
      }
      var ctr = makeCounters(g, [
        { x: 280, c: C.teal, label: "Mixtral active params" },
        { x: 680, c: C.blue, label: "Llama 2 70B params" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var e = ease(clamp((t - 0.05 - bars[i2].g * 0.14) / 0.3, 0, 1));
            var h = bars[i2].v * sc * e;
            bars[i2].rect.setAttribute("y", base - h);
            bars[i2].rect.setAttribute("height", h);
          }
          for (i2 = 0; i2 < labs.length; i2++) {
            labs[i2].setAttribute("opacity", ease(clamp((t - 0.3 - bars[i2].g * 0.14) / 0.15, 0, 1)));
          }
          ctr.set(["13B", "70B"]);
        }
      };
    });

  /* ============ scene 5 — routing locality ============ */
  step("What does the router learn? Not topics — consecutive tokens keep reusing the same experts.",
    "First-choice expert repeats per layer, ArXiv subset (Table 5); random level = 1/8 = 12.5%.",
    function (g) {
      var data = [{ x: 220, L: "0", v: 14.0 }, { x: 440, L: "15", v: 27.9 }, { x: 660, L: "31", v: 22.7 }];
      var base = 380, sc = 8, bars = [], labs = [], i;
      TX(g, 120, 130, "share of consecutive token pairs reusing the first expert (%)", { "font-size": 15, fill: C.sub });
      var a0 = TX(g, 880, 130, "syntax & locality, not topic", { "font-size": 15, fill: C.dim, "text-anchor": "end", opacity: 0 });
      for (i = 0; i < data.length; i++) {
        TX(g, data[i].x, base + 22, "layer " + data[i].L, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
        bars.push(S("rect", { x: data[i].x - 45, y: base, width: 90, height: 0, rx: 5, fill: i === 1 ? C.orange : C.teal, opacity: 0.9 }, g));
        labs.push(TX(g, data[i].x, base - data[i].v * sc - 10, data[i].v.toFixed(1) + "%", { "font-size": 16, "font-weight": 700, fill: i === 1 ? C.orange : C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var rnd = S("line", { x1: 120, y1: base - 12.5 * sc, x2: 860, y2: base - 12.5 * sc, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var rndTx = TX(g, 950, base - 12.5 * sc - 8, "random 12.5%", { "font-size": 14, fill: C.red, "text-anchor": "end", opacity: 0 });
      var a1 = TX(g, 880, 158, "layer 15 repeats 2.2x more than chance", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 280, c: C.orange, label: "peak repeat (layer 15)" },
        { x: 680, c: C.red, label: "random expectation" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var e = ease(clamp((t - 0.08 - i2 * 0.14) / 0.3, 0, 1));
            var h = data[i2].v * sc * e;
            bars[i2].setAttribute("y", base - h);
            bars[i2].setAttribute("height", h);
          }
          for (i2 = 0; i2 < labs.length; i2++) labs[i2].setAttribute("opacity", ease(clamp((t - 0.32 - i2 * 0.14) / 0.15, 0, 1)));
          rnd.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          rndTx.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
          a0.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          a1.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          ctr.set([(27.9 * ease(clamp((t - 0.36) / 0.25, 0, 1))).toFixed(1) + "%", "12.5%"]);
        }
      };
    });

  /* ============ scene 6 — headline: instruct model ============ */
  step("The instruct variant lands MT-Bench 8.30 and arena Elo 1121 — the best open-weights model of Dec 2023.",
    "SFT + DPO on top of the base model: MT-Bench 8.30, LMSys arena Elo 1121 (Table 3, Figure 6).",
    function (g) {
      TX(g, 92, 128, "MT-Bench (1-10)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var mt = [{ x: 92, v: 8.30, l: "Mixtral", c: C.teal }, { x: 182, v: 8.32, l: "GPT-3.5", c: C.blue }, { x: 272, v: 6.86, l: "Llama 2", c: C.dim }];
      var mb = 386, msc = 26, i;
      S("line", { x1: 60, y1: mb, x2: 360, y2: mb, stroke: C.line, "stroke-width": 1.5 }, g);
      var mBars = [], mLab = [];
      for (i = 0; i < mt.length; i++) {
        mBars.push(S("rect", { x: mt[i].x, y: mb, width: 56, height: 0, rx: 4, fill: mt[i].c, opacity: 0.9 }, g));
        mLab.push(TX(g, mt[i].x + 28, mb - mt[i].v * msc - 8, mt[i].v.toFixed(2), { "font-size": 14, "font-weight": 700, fill: mt[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(g, mt[i].x + 28, mb + 20, mt[i].l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 470, 128, "LMSys arena Elo (Dec 22, 2023)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var el = [{ x: 470, v: 1121, l: "Mixtral", c: C.teal }, { x: 545, v: 1117, l: "Claude-2.1", c: C.dim }, { x: 620, v: 1117, l: "GPT-3.5", c: C.dim }, { x: 695, v: 1111, l: "Gemini", c: C.dim }, { x: 770, v: 1077, l: "Llama-70b", c: C.dim }];
      S("line", { x1: 440, y1: mb, x2: 920, y2: mb, stroke: C.line, "stroke-width": 1.5 }, g);
      var eBars = [], eLab = [];
      for (i = 0; i < el.length; i++) {
        eBars.push(S("rect", { x: el[i].x, y: mb, width: 56, height: 0, rx: 4, fill: el[i].c, opacity: 0.9 }, g));
        eLab.push(TX(g, el[i].x + 28, mb - (el[i].v - 1060) * 2.6 - 8, String(el[i].v), { "font-size": 13.5, "font-weight": 700, fill: el[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(g, el[i].x + 28, mb + 20, el[i].l, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "MT-Bench (Mixtral-Instruct)" },
        { x: 500, c: C.teal, label: "arena Elo" },
        { x: 780, c: C.orange, label: "open-weights rank" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) {
            var e = ease(clamp((t - 0.05 - i2 * 0.07) / 0.3, 0, 1));
            var h = mt[i2].v * msc * e;
            mBars[i2].setAttribute("y", mb - h);
            mBars[i2].setAttribute("height", h);
          }
          for (i2 = 0; i2 < el.length; i2++) {
            var e2 = ease(clamp((t - 0.26 - i2 * 0.07) / 0.3, 0, 1));
            var h2 = (el[i2].v - 1060) * 2.6 * e2;
            eBars[i2].setAttribute("y", mb - h2);
            eBars[i2].setAttribute("height", h2);
          }
          for (i2 = 0; i2 < mLab.length; i2++) mLab[i2].setAttribute("opacity", ease(clamp((t - 0.3 - i2 * 0.07) / 0.15, 0, 1)));
          for (i2 = 0; i2 < eLab.length; i2++) eLab[i2].setAttribute("opacity", ease(clamp((t - 0.5 - i2 * 0.07) / 0.15, 0, 1)));
          ctr.set([(8.30 * ease(clamp((t - 0.5) / 0.25, 0, 1))).toFixed(2), String(Math.round(1060 + 61 * ease(clamp((t - 0.55) / 0.3, 0, 1)))), ease(clamp((t - 0.85) / 0.15, 0, 1)) > 0.5 ? "#1" : "-"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Mixtral of Experts: 8 experts, 2 active per token", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "47B stored, 13B active — top-2 routing across 8 SwiGLU experts matches Llama 2 70B.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();