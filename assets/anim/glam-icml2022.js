/* GLaM: Efficient Scaling of Language Models with Mixture-of-Experts (ICML 2022)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/glam-icml2022.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — dense pays for everything, sparse pays for two ============ */
  step("A dense model runs every parameter on every token. GLaM holds 1.2T parameters but activates only 96.6B - 8% - per token.",
    "GLaM (64B/64E): 7x GPT-3's capacity, half the per-token FLOPs.",
    function (g) {
      heading(g, "Capacity is not compute");
      /* left panel: GPT-3 dense */
      TX(g, 250, 168, "GPT-3 (dense)", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 250, 192, "all 175B parameters run per token", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var b1 = hbar(g, 90, 235, 320, 26, C.red, "Parameters", "175B");
      var b2 = hbar(g, 90, 305, 320, 26, C.red, "Active per token", "175B (100%)");
      /* right panel: GLaM sparse */
      TX(g, 710, 168, "GLaM (mixture-of-experts)", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 710, 192, "1.2T total, but the gate picks 2 of 64", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var b3 = hbar(g, 550, 235, 320, 26, C.blue, "Parameters", "1.2T");
      /* active segment: 96.6B / 1.2T = 8.05% of the bar */
      TX(g, 550, 305 - 7, "Active per token", { "font-size": 15, fill: C.sub });
      S("rect", { x: 550, y: 305, width: 320, height: 26, rx: 5, fill: C.line }, g);
      var act = S("rect", { x: 550, y: 305, width: 2, height: 26, rx: 5, fill: C.teal }, g);
      var actVal = TX(g, 860, 305 + 18, "96.6B (8%)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      actVal.setAttribute("opacity", 0);
      /* takeaway */
      var tk = TX(g, 480, 420, "7x the capacity. 48.6% fewer FLOPs per token (180G vs 350G).",
        { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      tk.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          b1.set(clamp(e * 2, 0, 1), e > 0.45);
          b2.set(clamp(e * 2 - 0.5, 0, 1), e > 0.7);
          b3.set(clamp(e * 2 - 0.5, 0, 1), e > 0.7);
          var frac = clamp(e * 2 - 1, 0, 1);
          act.setAttribute("width", Math.max(2, 320 * 0.0805 * frac));
          actVal.setAttribute("opacity", frac > 0.9 ? 1 : 0);
          tk.setAttribute("opacity", frac > 0.9 ? 1 : 0);
        }
      };
    });

  /* ============ scene 2 — every other layer becomes a 64-expert MoE layer ============ */
  step("GLaM replaces the feed-forward network of every other Transformer layer with a mixture-of-experts layer of 64 experts.",
    "Expert = one independent feed-forward network. The attention blocks stay shared and dense.",
    function (g) {
      heading(g, "A Transformer layer gets 64 feed-forward experts");
      /* left: stack of layers */
      TX(g, 220, 165, "GLaM stack", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var layers = [];
      var names = ["Layer 63", "Layer 62", "Layer 61", "Layer 60"];
      for (var i = 0; i < 4; i++) {
        var y = 185 + i * 70;
        var isMoE = i % 2 === 0;
        var rect = S("rect", { x: 110, y: y, width: 220, height: 54, rx: 9, fill: C.line, stroke: isMoE ? C.teal : C.line, "stroke-width": isMoE ? 2 : 1 }, g);
        var t1 = TX(g, 220, y + 23, names[i], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var t2 = TX(g, 220, y + 43, isMoE ? "MoE: 64 experts" : "attention + GLU FFN", { "font-size": 13, fill: isMoE ? C.teal : C.dim, "text-anchor": "middle" });
        layers.push({ rect: rect, t2: t2, isMoE: isMoE });
      }
      /* right: 8x8 expert grid */
      TX(g, 680, 165, "One MoE layer = 64 experts", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var n = 8, cell = 30, ox = 680 - (n * cell) / 2, oy = 185;
      var cells = [];
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          var idx = r * n + c;
          var cellEl = S("rect", {
            x: ox + c * cell, y: oy + r * cell, width: cell - 4, height: cell - 4, rx: 6,
            fill: C.line, opacity: 0
          }, g);
          cells.push({ el: cellEl, idx: idx, d: idx / 64 });
        }
      }
      S("rect", { x: ox - 5, y: oy - 5, width: n * cell + 2, height: n * cell + 2, rx: 8, fill: "none", stroke: C.line }, g);
      var cnt = TX(g, 680, oy + n * cell + 28, "0 experts", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var note = TX(g, 680, oy + n * cell + 52, "each token uses 2 - so O(E^2) pathways", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < layers.length; i++) {
            if (layers[i].isMoE && e > 0.15 + i * 0.05) layers[i].rect.setAttribute("stroke", C.teal);
          }
          var shown = 0;
          for (var j = 0; j < cells.length; j++) {
            var on = e > 0.25 + cells[j].d * 0.6;
            cells[j].el.setAttribute("opacity", on ? 1 : 0);
            if (on) shown++;
          }
          cnt.textContent = shown + " / 64 experts";
          note.setAttribute("opacity", e > 0.9 ? 1 : 0);
        }
      };
    });

  /* ============ scene 3 — per-token routing on a real sentence ============ */
  step("Routing is per token: in 'roses are red violets are blue', the token 'violets' picks experts #7 and #41 with weights 0.6 and 0.4. The next token picks a different pair.",
    "64 experts give each layer 2,016 expert pairs - O(E^2) FFN combinations for the model.",
    function (g) {
      heading(g, "One token, two experts, weights renormalized");
      /* token strip */
      var toks = ["roses", "are", "red", "violets", "are", "blue"];
      var widths = [66, 48, 48, 72, 48, 54];
      var x = 120, hotX = 0;
      var strip = S("g", null, g);
      for (var i = 0; i < toks.length; i++) {
        var isHot = i === 3;
        S("rect", { x: x, y: 148, width: widths[i], height: 38, rx: 9, fill: isHot ? "#173a4d" : C.line, stroke: isHot ? C.blue : C.line, "stroke-width": isHot ? 2 : 1 }, strip);
        TX(strip, x + widths[i] / 2, 173, toks[i], { "font-size": 15, "font-weight": 700, fill: isHot ? C.blue : C.sub, "text-anchor": "middle" });
        if (isHot) hotX = x + widths[i] / 2;
        x += widths[i] + 14;
      }
      TX(g, 60, 173, "tokens:", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* down arrow from hot token to grid */
      var down = S("g", { opacity: 0 }, g);
      S("line", { x1: hotX, y1: 190, x2: hotX, y2: 228, stroke: C.blue, "stroke-width": 2 }, down);
      S("path", { d: "M " + hotX + " 238 L " + (hotX - 6) + " 226 L " + (hotX + 6) + " 226 Z", fill: C.blue }, down);
      /* expert grid 4x4 (16 shown of 64) */
      var grid = S("g", { opacity: 0 }, g);
      var gx = hotX - 118, gy = 242;
      S("rect", { x: gx - 14, y: gy - 14, width: 264, height: 196, rx: 10, fill: "#101722", stroke: C.line, "stroke-width": 1 }, grid);
      TX(grid, gx + 118, gy + 6, "gate scores 64 experts", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var hotCells = { 6: "#7  (0.6)", 13: "#41 (0.4)" };
      var cellEls = [];
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var idx = r * 4 + c;
          var cx = gx + c * 60, cy = gy + 20 + r * 40;
          var isHot = hotCells.hasOwnProperty(idx);
          var cel = S("g", null, grid);
          S("rect", { x: cx, y: cy, width: 52, height: 32, rx: 6, fill: isHot ? "#173a4d" : C.line, stroke: isHot ? C.blue : C.line, "stroke-width": isHot ? 2 : 1 }, cel);
          TX(cel, cx + 26, cy + 21, isHot ? hotCells[idx] : "idle", { "font-size": isHot ? 11 : 10, "font-weight": 700, fill: isHot ? C.blue : C.dim, "text-anchor": "middle" });
          cellEls.push({ el: cel, hot: isHot });
        }
      }
      /* output card */
      var out = S("g", { opacity: 0 }, g);
      S("line", { x1: gx + 254, y1: 330, x2: 640, y2: 330, stroke: C.teal, "stroke-width": 2 }, out);
      S("path", { d: "M 652 330 L 640 324 L 640 336 Z", fill: C.teal }, out);
      S("rect", { x: 660, y: 262, width: 250, height: 136, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, out);
      TX(out, 682, 292, "layer output", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(out, 682, 322, "y = 0.6 FFN7(x)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(out, 682, 348, "    + 0.4 FFN41(x)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(out, 682, 378, "the other 62 experts: no compute", { "font-size": 12, fill: C.sub });
      /* takeaway */
      var tk = S("g", { opacity: 0 }, g);
      S("circle", { cx: 52, cy: 452, r: 4, fill: C.orange }, tk);
      TX(tk, 66, 457, "per-token routing: the next 'are' lights up a different pair of experts", { "font-size": 15, fill: C.sub });
      TX(tk, 66, 481, "a load-balancing aux loss (coef 0.01) keeps tokens spread evenly over experts", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          down.setAttribute("opacity", clamp(e * 6, 0, 1));
          grid.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          for (var i = 0; i < cellEls.length; i++) {
            var ce = cellEls[i];
            ce.el.setAttribute("opacity", ce.hot ? 1 : clamp(e * 4 - 0.6 - i * 0.02, 0, 1) * 0.85 + 0.15);
          }
          out.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          tk.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 4 — load balancing ============ */
  step("Left: without a balancing loss, routing collapses onto a few experts while the rest sit idle. Right: the auxiliary loss L_aux (weight 0.01) spreads tokens evenly — and quality barely drops.",
    "L_aux = N·Σ f_i·P_i — near zero when tokens are spread evenly; GLaM holds 0.01 for 10K steps, then decays it.",
    function (g) {
      heading(g, "One auxiliary loss keeps all 64 experts busy");
      var base = 400, bw = 3, gap = 2, maxH = 165;
      function panel(px, title, col, heightFn) {
        TX(g, px + 160, 165, title, { "font-size": 17, "font-weight": 800, fill: col, "text-anchor": "middle" });
        var bars = [];
        for (var i = 0; i < 64; i++) {
          var rect = S("rect", { x: px + i * (bw + gap), y: base, width: bw, height: 0, rx: 1.5, fill: col }, g);
          bars.push({ rect: rect, h: heightFn(i), d: i / 64 });
        }
        S("line", { x1: px - 4, y1: base, x2: px + 64 * (bw + gap) - gap + 4, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        return bars;
      }
      /* left: collapse — three hot experts, long idle tail */
      var leftBars = panel(70, "No balancing loss", C.red, function (i) {
        var h = 10 + 125 * Math.exp(-Math.pow(i - 9, 2) / 5) + 95 * Math.exp(-Math.pow(i - 28, 2) / 4) + 55 * Math.exp(-Math.pow(i - 47, 2) / 7);
        return Math.min(maxH, h);
      });
      /* right: balanced */
      var rightBars = panel(520, "With L_aux (0.01)", C.teal, function (i) {
        return maxH * 0.72 + 28 * Math.sin(i * 2.399);
      });
      TX(g, 480, 440, "each bar = one expert, height = tokens it received", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      function grow(bars, e) {
        for (var j = 0; j < bars.length; j++) {
          var f = clamp(e * 1.6 - bars[j].d * 0.6, 0, 1);
          bars[j].rect.setAttribute("height", bars[j].h * f);
          bars[j].rect.setAttribute("y", base - bars[j].h * f);
        }
      }
      return {
        update: function (t) { grow(leftBars, ease(t)); grow(rightBars, ease(t)); }
      };
    });

  /* ============ scene 5 — sparse scales better than dense ============ */
  step("At matched compute per token the sparse model wins on all 8 NLG and 21 NLU tasks. And more experts keep helping: the 1.7B model improves from 1 expert to 256.",
    "Fig 3 (scaling vs effective FLOPs) - Fig 6 (1E to 256E sweep) - Fig 4 (advantage holds per TPU-year)",
    function (g) {
      heading(g, "Sparsity buys quality at every budget");
      /* left panel: MoE vs dense curves */
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 148, width: 400, height: 290, rx: 10, fill: "#101722", stroke: C.line, "stroke-width": 1 }, p1);
      TX(p1, 250, 176, "score vs compute per token", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 92, y1: 400, x2: 420, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, p1);
      S("line", { x1: 92, y1: 400, x2: 92, y2: 196, stroke: C.dim, "stroke-width": 1.5 }, p1);
      TX(p1, 256, 424, "effective FLOPs per token  ->", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var dense = S("path", { d: "M 102 390 C 200 374, 310 336, 410 276", fill: "none", stroke: C.orange, "stroke-width": 3 }, p1);
      var moe = S("path", { d: "M 102 378 C 200 344, 310 276, 410 206", fill: "none", stroke: C.teal, "stroke-width": 3 }, p1);
      var lbl = S("g", { opacity: 0 }, p1);
      TX(lbl, 322, 250, "MoE (GLaM)", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(lbl, 322, 300, "dense", { "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(lbl, 106, 214, "8 NLG + 21 NLU tasks:", { "font-size": 12, fill: C.dim });
      TX(lbl, 106, 232, "sparse wins at matched FLOPs", { "font-size": 12, fill: C.dim });
      /* right panel: expert sweep */
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 148, width: 410, height: 290, rx: 10, fill: "#101722", stroke: C.line, "stroke-width": 1 }, p2);
      TX(p2, 705, 176, "experts: 1E -> 256E (1.7B model)", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 542, y1: 400, x2: 880, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, p2);
      S("line", { x1: 542, y1: 400, x2: 542, y2: 196, stroke: C.dim, "stroke-width": 1.5 }, p2);
      var xs = [576, 646, 716, 786, 856];
      var ys = [382, 342, 306, 280, 260];
      var labs = ["1E", "4E", "16E", "64E", "256E"];
      var pts = [];
      for (var i = 0; i < xs.length; i++) pts.push(xs[i] + "," + ys[i]);
      var sweep = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, p2);
      var dots = [];
      for (var i = 0; i < xs.length; i++) {
        dots.push(S("circle", { cx: xs[i], cy: ys[i], r: 5, fill: C.blue, opacity: 0 }, p2));
        TX(p2, xs[i], 422, labs[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(p2, 711, 446, "number of experts per MoE layer  ->", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, p2);
      TX(note, 566, 216, "score keeps rising", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(note, 566, 236, "with more experts", { "font-size": 13, "font-weight": 700, fill: C.blue });
      /* takeaway */
      var tk = S("g", { opacity: 0 }, g);
      S("circle", { cx: 52, cy: 462, r: 4, fill: C.teal }, tk);
      TX(tk, 66, 467, "the advantage holds per TPU-year too - sparsity is not a parameter-count artifact", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 5, 0, 1));
          var pd = clamp(e * 2.2 - 0.3, 0, 1), pm = clamp(e * 2.2 - 0.6, 0, 1);
          dense.setAttribute("stroke-dasharray", "620"); dense.setAttribute("stroke-dashoffset", 620 * (1 - pd));
          moe.setAttribute("stroke-dasharray", "620"); moe.setAttribute("stroke-dashoffset", 620 * (1 - pm));
          lbl.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          p2.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          sweep.setAttribute("stroke-dasharray", "700"); sweep.setAttribute("stroke-dashoffset", 700 * (1 - clamp(e * 2.4 - 1.4, 0, 1)));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 6 - 2.4 - i * 0.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          tk.setAttribute("opacity", clamp(e * 2.4 - 1.9, 0, 1));
        }
      };
    });

  /* ============ scene 6 — Table 1: cheaper AND better ============ */
  step("Table 1: GLaM beats GPT-3 on all three prompting regimes while using 48.6% fewer FLOPs per token and 64.6% less training energy.",
    "Zero-shot +10.2%, one-shot +6.3%, few-shot +4.4% — averaged over 29 tasks.",
    function (g) {
      heading(g, "Table 1: half the cost, better accuracy");
      /* legend */
      S("rect", { x: 250, y: 138, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 272, 150, "GPT-3 (175B dense)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 500, y: 138, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 522, 150, "GLaM (64B/64E, 1.2T)", { "font-size": 15, fill: C.sub });
      var base = 412, maxH = 190;
      function group(cx, title, v1, v2, h1, h2) {
        TX(g, cx, 186, title, { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var b1 = S("rect", { x: cx - 78, y: base, width: 66, height: 0, rx: 5, fill: C.red }, g);
        var b2 = S("rect", { x: cx + 12, y: base, width: 66, height: 0, rx: 5, fill: C.teal }, g);
        var t1 = TX(g, cx - 45, base - h1 - 8, v1, { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
        var t2 = TX(g, cx + 45, base - h2 - 8, v2, { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        t1.setAttribute("opacity", 0); t2.setAttribute("opacity", 0);
        TX(g, cx - 45, base + 22, "GPT-3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        TX(g, cx + 45, base + 22, "GLaM", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return { b1: b1, b2: b2, t1: t1, t2: t2, h1: h1, h2: h2 };
      }
      var groups = [
        group(190, "FLOPs per token", "350G", "180G", maxH, maxH * 180 / 350),
        group(480, "Training energy (MWh)", "1,287", "456", maxH, maxH * 456 / 1287),
        group(770, "Zero-shot avg (29 tasks)", "56.9", "62.7", maxH * 56.9 / 65, maxH * 62.7 / 65)
      ];
      var tk = TX(g, 480, 468, "Same 29 tasks: GLaM wins on cost AND accuracy", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      tk.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < groups.length; i++) {
            var f = clamp(e * 1.8 - i * 0.25, 0, 1);
            var G = groups[i];
            G.b1.setAttribute("height", G.h1 * f);
            G.b1.setAttribute("y", base - G.h1 * f);
            G.b2.setAttribute("height", G.h2 * f);
            G.b2.setAttribute("y", base - G.h2 * f);
            G.t1.setAttribute("opacity", f > 0.95 ? 1 : 0);
            G.t2.setAttribute("opacity", f > 0.95 ? 1 : 0);
          }
          tk.setAttribute("opacity", e > 0.85 ? 1 : 0);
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
    TX(svg, 40, 54, "GLaM: 1.2T parameters, 96.6B active", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Du et al., ICML 2022 - 64 experts per MoE layer, top-2 routing, and a load-balancing loss.",
      { "font-size": 17, fill: C.sub });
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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