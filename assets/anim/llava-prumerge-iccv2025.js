/* LLaVA-PruMerge: Adaptive Token Reduction
   Shang, Cai, Xu, Lee & Yan - ICCV 2025 - 6 scenes.
   All numbers from the paper (arxiv 2403.15388): Sec 1-4, Figs 1-5, Tables 1-7. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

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
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  // ---- Scene 1: the problem - 576 tokens per image, quadratic cost ----
  step(
    "LLaVA-1.5 prefixes every question with 576 visual tokens; attention cost grows quadratically with them.",
    "Sec. 1 - LLaVA-1.5 / Video-LLaVA",
    function (g) {
      TX(g, 480, 118, "576 visual tokens per image become the LLM prefix", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var cells = [];
      for (var r = 0; r < 24; r++) {
        for (var c = 0; c < 24; c++) {
          cells.push(S("rect", { x: 70 + c * 10, y: 140 + r * 10, width: 8, height: 8, fill: C.blue, opacity: 0 }, g));
        }
      }
      TX(g, 190, 402, "24 x 24 = 576 patches", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var boxes = [];
      var bnames = ["Vision Encoder (CLIP-ViT)", "Projector W", "LLM fθ"];
      for (var i = 0; i < 3; i++) {
        var by = 150 + i * 80;
        boxes.push(S("rect", { x: 560, y: by, width: 300, height: 48, rx: 8, fill: i === 2 ? C.teal : C.blue, opacity: 0 }, g));
        var t = TX(g, 710, by + 30, bnames[i], { "text-anchor": "middle", fill: C.bg, "font-size": 15, "font-weight": "bold", opacity: 0 });
        boxes.push(t);
        if (i < 2) boxes.push(S("line", { x1: 710, y1: by + 48, x2: 710, y2: by + 80, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g));
      }
      var arw = TX(g, 520, 258, "576", { "text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": "bold", opacity: 0 });
      boxes.push(arw);
      var vline = TX(g, 710, 402, "Video-LLaVA: 8 frames x 16 x 16 = 2048 tokens per clip", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var m1 = TX(g, 480, 442, "Transformer attention is quadratic in prefix length -", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 466, "one image already prefills in 88.6 ms / 9.3 TB FLOPs (7B, FP16).", { "text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var k = 0; k < 24; k++) {
            var o = clamp((tt - 0.02 - k * 0.022) * 6, 0, 1) * 0.8;
            for (var c = k; c < 576; c += 24) cells[c].setAttribute("opacity", o);
          }
          var b = clamp((tt - 0.55) * 3, 0, 1);
          for (var j = 0; j < boxes.length; j++) boxes[j].setAttribute("opacity", b);
          m1.setAttribute("opacity", clamp((tt - 0.72) * 5, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.85) * 5, 0, 1));
        }
      };
    }
  );

  // ---- Scene 2: the observation - class attention is sparse ----
  step(
    "But the [cls] token's attention over patches is spike-and-silence: most patches score near zero (Fig. 3a).",
    "Sec. 3.2 - Fig. 3(a)",
    function (g) {
      TX(g, 480, 118, "log class-attention over 576 patches: a few spikes, silence elsewhere", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      S("line", { x1: 80, y1: 380, x2: 890, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 140, x2: 80, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 400, "0", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(g, 880, 400, "576 visual tokens", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(g, 40, 260, "log a[cls]", { fill: C.dim, "font-size": 12, transform: "rotate(-90 40 260)", "text-anchor": "middle" });
      var seed = 11;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      var bars = [];
      for (var i = 0; i < 64; i++) {
        var h = rnd() < 0.18 ? 120 + rnd() * 120 : 3 + rnd() * 10;
        bars.push(S("rect", { x: 88 + i * 12.4, y: 380 - h, width: 8, height: h, fill: C.blue, opacity: 0 }, g));
      }
      var fence = S("line", { x1: 80, y1: 270, x2: 890, y2: 270, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var flabBg = S("rect", { x: 690, y: 249, width: 202, height: 19, rx: 4, fill: C.bg, opacity: 0 }, g);
      var flab = TX(g, 886, 262, "upper fence  Q3 + 1.5 x IQR", { "text-anchor": "end", fill: C.orange, "font-size": 13, "font-weight": "bold", opacity: 0 });
      var m1 = TX(g, 480, 440, "most spatial tokens sit near zero against [cls];", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 464, "the spikes above the fence are where the information lives.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var k = 0; k < 64; k++) bars[k].setAttribute("opacity", clamp((tt - 0.05 - k * 0.008) * 6, 0, 1) * 0.85);
          var f = clamp((tt - 0.70) * 4, 0, 1);
          fence.setAttribute("opacity", f);
          flabBg.setAttribute("opacity", f);
          flab.setAttribute("opacity", f);
          m1.setAttribute("opacity", clamp((tt - 0.82) * 5, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.90) * 5, 0, 1));
        }
      };
    }
  );

  // ---- Scene 3: step 1 - keep the outliers ----
  step(
    "Step 1 (AITS): keep patches above the IQR fence - a count that adapts per image and per task.",
    "Sec. 3.2 - Eq. 3.2",
    function (g) {
      TX(g, 480, 118, "selective attention: selected tokens a[i] > Q3 + 1.5 x IQR", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var cells = [];
      for (var r = 0; r < 24; r++) {
        for (var c = 0; c < 24; c++) {
          cells.push(S("rect", { x: 80 + c * 9, y: 140 + r * 9, width: 7, height: 7, fill: C.blue, opacity: 0.18 }, g));
        }
      }
      var seed = 23;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      var seen = {}, reds = [];
      for (var n = 0; n < 40; n++) {
        var c2 = 8 + Math.floor(rnd() * 9), r2 = 8 + Math.floor(rnd() * 10), key = c2 + "," + r2;
        if (seen[key]) continue;
        seen[key] = 1;
        reds.push(S("rect", { x: 80 + c2 * 9, y: 140 + r2 * 9, width: 7, height: 7, fill: C.red, opacity: 0 }, g));
      }
      TX(g, 188, 380, "text regions keep more tokens", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      var tasks = [["TextVQA / MME", 40], ["POPE", 35], ["SQA", 16]];
      var chips = [];
      for (var t = 0; t < 3; t++) {
        var cy = 170 + t * 70;
        chips.push(TX(g, 560, cy, tasks[t][0], { fill: C.ink, "font-size": 16, "font-weight": "bold", opacity: 0 }));
        chips.push(S("rect", { x: 560, y: cy + 10, width: tasks[t][1] * 5, height: 14, rx: 4, fill: C.teal, opacity: 0 }, g));
        chips.push(TX(g, 560 + tasks[t][1] * 5 + 10, cy + 22, tasks[t][1] + " tokens", { fill: C.sub, "font-size": 14, opacity: 0 }));
      }
      var m1 = TX(g, 480, 440, "40 tokens on TextVQA/MME, 35 on POPE, 16 on SQA -", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 464, "dense, text-heavy images simply keep more of their spikes.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var k = 0; k < reds.length; k++) reds[k].setAttribute("opacity", clamp((tt - 0.15 - k * 0.012) * 5, 0, 1));
          for (var j = 0; j < chips.length; j++) {
            chips[j].setAttribute("opacity", clamp((tt - 0.68 - Math.floor(j / 3) * 0.08) * 4, 0, 1));
          }
          m1.setAttribute("opacity", clamp((tt - 0.85) * 5, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.92) * 6, 0, 1));
        }
      };
    }
  );

  // ---- Scene 4: steps 2-3 - cluster and weighted merge ----
  step(
    "Steps 2-3: k-nearest-neighbor clusters around each seed; every cluster collapses to one attention-weighted center.",
    "Sec. 3.3 - Eq. 4",
    function (g) {
      TX(g, 480, 118, "Sim(y_i, y_j) = k_i . k_j^T  ->  cluster, then weighted center", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var blobs = [
        { cx: 210, cy: 210, col: C.teal },
        { cx: 210, cy: 360, col: C.orange },
        { cx: 380, cy: 285, col: C.blue }
      ];
      var groups = [];
      for (var b = 0; b < 3; b++) {
        var bl = blobs[b];
        var e = S("ellipse", { cx: bl.cx, cy: bl.cy, rx: 78, ry: 62, fill: bl.col, opacity: 0, stroke: bl.col, "stroke-width": 1.5 }, g);
        var seedR = S("rect", { x: bl.cx - 9, y: bl.cy - 9, width: 18, height: 18, fill: C.red, transform: "rotate(45 " + bl.cx + " " + bl.cy + ")", opacity: 0 }, g);
        var mem = [];
        for (var m = 0; m < 5; m++) {
          var ang = m * 1.256 + b;
          var mx = bl.cx + Math.cos(ang) * 52, my = bl.cy + Math.sin(ang) * 40;
          mem.push(S("rect", { x: mx - 5, y: my - 5, width: 10, height: 10, fill: bl.col, opacity: 0, stroke: C.bg, "stroke-width": 1 }, g));
          mem.push(S("line", { x1: mx, y1: my, x2: bl.cx, y2: bl.cy, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, g));
        }
        groups.push([e, seedR].concat(mem));
      }
      TX(g, 210, 438, "seeds (red) = selected tokens", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      var card = S("rect", { x: 500, y: 160, width: 380, height: 120, rx: 10, fill: C.teal, opacity: 0.10, stroke: C.line, "stroke-width": 1.5 }, g);
      var eq = TX(g, 690, 205, "y_c' = ( sum a[i] y_i ) / ( sum a[i] )", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": "bold", opacity: 0 });
      var eq2 = TX(g, 690, 240, "members of cluster c, weighted by their", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var eq3 = TX(g, 690, 260, "own class-attention score a[i]", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var stackA = [], stackB = [];
      for (var s = 0; s < 24; s++) stackA.push(S("rect", { x: 540 + s * 6, y: 330, width: 5, height: 60, fill: C.dim, opacity: 0 }, g));
      for (var s2 = 0; s2 < 4; s2++) stackB.push(S("rect", { x: 800 + s2 * 10, y: 330, width: 8, height: 60, fill: C.teal, opacity: 0 }, g));
      TX(g, 612, 412, "n = 576 tokens", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(g, 816, 412, "m tokens", { "text-anchor": "middle", fill: C.teal, "font-size": 13 });
      var arr = S("line", { x1: 660, y1: 360, x2: 780, y2: 360, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var m1 = TX(g, 480, 464, "deleted patches are not lost: they live on inside their cluster center.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var b2 = 0; b2 < 3; b2++) {
            var o = clamp((tt - 0.08 - b2 * 0.14) * 3, 0, 1);
            for (var j = 0; j < groups[b2].length; j++) {
              groups[b2][j].setAttribute("opacity", o * (j < 2 ? 0.55 : 0.8));
            }
          }
          var c1 = clamp((tt - 0.60) * 3, 0, 1);
          eq.setAttribute("opacity", c1);
          eq2.setAttribute("opacity", c1);
          eq3.setAttribute("opacity", c1);
          var sa = clamp((tt - 0.75) * 4, 0, 1);
          for (var k = 0; k < stackA.length; k++) stackA[k].setAttribute("opacity", sa * 0.8);
          for (var k2 = 0; k2 < stackB.length; k2++) stackB[k2].setAttribute("opacity", sa);
          arr.setAttribute("opacity", sa);
          m1.setAttribute("opacity", clamp((tt - 0.88) * 6, 0, 1));
        }
      };
    }
  );

  // ---- Scene 5: efficiency payoff (Table 2) ----
  step(
    "What it buys on a Tesla V100: prefill FLOPs and time fall about ten times, with no retraining.",
    "Table 2 - 7B, FP16",
    function (g) {
      TX(g, 480, 118, "PruMerge at 5.5% of tokens: ~10x cheaper prefill", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var rows = [
        ["FLOPs (TB)", 9.3, 0.91, "9.3 -> 0.91"],
        ["Prefill (ms)", 88.6, 15.3, "88.6 -> 15.3"],
        ["Storing mem (GB)", 23.3, 13.7, "23.3 -> 13.7"]
      ];
      var grays = [], teals = [], vals = [];
      for (var i = 0; i < 3; i++) {
        var y = 170 + i * 90;
        TX(g, 70, y + 22, rows[i][0], { fill: C.ink, "font-size": 15, "font-weight": "bold" });
        grays.push(S("rect", { x: 260, y: y, width: 0, height: 26, rx: 5, fill: C.dim, opacity: 0.85 }, g));
        teals.push(S("rect", { x: 260, y: y + 30, width: 0, height: 26, rx: 5, fill: C.teal, opacity: 0.9 }, g));
        vals.push(TX(g, 260 + rows[i][1] * 3.2 + 12, y + 22, String(rows[i][1]), { fill: C.sub, "font-size": 13, opacity: 0 }));
        vals.push(TX(g, 260 + rows[i][2] * 3.2 + 12, y + 52, String(rows[i][2]), { fill: C.teal, "font-size": 13, "font-weight": "bold", opacity: 0 }));
      }
      var m1 = TX(g, 480, 452, "activation memory 4.60 -> 0.28 GB; INT4: 2.3 -> 0.28 TB FLOPs.", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 476, "same frozen LLaVA-1.5 - only the prefix shrank.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var k = 0; k < 3; k++) {
            var g1 = clamp((tt - 0.05 - k * 0.16) * 2.4, 0, 1);
            var g2 = clamp((tt - 0.15 - k * 0.16) * 2.4, 0, 1);
            var w1 = g1 > 0 ? Math.max(g1 * rows[k][1] * 3.2, 8) : 0;
            var w2 = g2 > 0 ? Math.max(g2 * rows[k][2] * 3.2, 8) : 0;
            grays[k].setAttribute("width", w1);
            teals[k].setAttribute("width", w2);
            vals[k * 2].setAttribute("opacity", clamp((tt - 0.25 - k * 0.16) * 3, 0, 1));
            vals[k * 2 + 1].setAttribute("opacity", clamp((tt - 0.32 - k * 0.16) * 3, 0, 1));
          }
          m1.setAttribute("opacity", clamp((tt - 0.70) * 4, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.84) * 5, 0, 1));
        }
      };
    }
  );

  // ---- Scene 6: headline result ----
  step(
    "Headline: 5.5% of the visual tokens, near-identical benchmark scores - and it transfers to video, training-free.",
    "Tables 1 & 3 - conclusion",
    function (g) {
      TX(g, 480, 118, "PruMerge keeps 5.5% of tokens (PruMerge+ 25.0%) - and the scores hold", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var cards = [
        ["tokens kept", "5.5%", "avg over 6 tasks (7B)"],
        ["prefill, 7B FP16", "88.6 -> 15.3 ms", "V100, roofline estimate"],
        ["VQAv2 / MME, 7B", "76.8 / 1462.4", "vs 78.5 / 1510.7 full tokens"]
      ];
      var els = [];
      for (var i = 0; i < 3; i++) {
        var cx = 70 + i * 290;
        els.push(S("rect", { x: cx, y: 150, width: 270, height: 150, rx: 10, fill: C.teal, opacity: 0.10, stroke: C.line, "stroke-width": 1.5 }, g));
        els.push(TX(g, cx + 135, 182, cards[i][0], { "text-anchor": "middle", fill: C.sub, "font-size": 14, opacity: 0 }));
        els.push(TX(g, cx + 135, 226, cards[i][1], { "text-anchor": "middle", fill: C.teal, "font-size": 26, "font-weight": "bold", opacity: 0 }));
        els.push(TX(g, cx + 135, 268, cards[i][2], { "text-anchor": "middle", fill: C.dim, "font-size": 12, opacity: 0 }));
      }
      var m1 = TX(g, 480, 360, "and on video, training-free: Video-LLaVA ActivityNet-QA 45.3 -> 48.3,", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 384, "MSVD-QA 70.7 -> 71.1 with only 12.5-25% of 2048 tokens.", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m3 = TX(g, 480, 430, "sparse [cls] attention + key-similarity merging = cheap, faithful vision.", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var i = 0; i < 3; i++) {
            var o = clamp((tt - 0.08 - i * 0.20) * 3, 0, 1);
            for (var j = 0; j < 4; j++) {
              var el = els[i * 4 + j];
              el.setAttribute("opacity", j === 0 ? o * 0.10 : o);
            }
          }
          m1.setAttribute("opacity", clamp((tt - 0.68) * 4, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.78) * 4, 0, 1));
          m3.setAttribute("opacity", clamp((tt - 0.88) * 6, 0, 1));
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LLaVA-PruMerge: Adaptive Token Reduction", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shang, Cai, Xu, Lee & Yan, ICCV 2025 — prune + merge tokens by [cls]-attention; 576 become ~32.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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