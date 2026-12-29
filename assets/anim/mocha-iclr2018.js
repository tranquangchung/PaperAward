/* Monotonic Chunkwise Attention (arXiv 1712.05382, ICLR 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mocha-iclr2018.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — three ways to read the memory (Figure 1) ============ */
  step("Soft attention pools the whole input; hard monotonic attention commits to one entry per step. MoChA keeps the online scan but softens a tiny chunk at the stop point.",
    "Figure 1: soft = all nodes shaded; monotonic = one black stop per row; MoChA = soft-avg the dotted chunk",
    function (g) {
      var panels = [];
      function grid(p, shades, marks, chunkBoxes, title, note) {
        var q = S("g", {}, p);
        box(q, 0, 0, 288, 258, C.line, null);
        TX(q, 16, 26, title, { "font-size": 14, fill: C.ink, "font-weight": 700 });
        var x0 = 22, y0 = 62, dx = 34, dy = 34;
        for (var r = 0; r < 4; r++) {
          for (var c = 0; c < 7; c++) {
            var fill = shades[r][c], stroke = C.dim, sw = 1;
            var m = marks[r][c];
            if (m === "stop") { fill = C.ink; }
            if (m === "skip") { fill = "#eef1f4"; stroke = C.red; sw = 1.4; }
            if (m === "end") { fill = shades[r][c] === "#eef1f4" ? "#eef1f4" : shades[r][c]; stroke = C.ink; sw = 2.4; }
            S("circle", { cx: x0 + c * dx, cy: y0 + r * dy, r: 10, fill: fill, stroke: stroke, "stroke-width": sw }, q);
            if (m === "skip") { TX(q, x0 + c * dx, y0 + r * dy + 4, "\u00D7", { "font-size": 12, fill: C.red, "text-anchor": "middle", "font-weight": 700 }); }
          }
          chunkBoxes[r].forEach(function (cb) {
            S("rect", { x: x0 + cb[0] * dx - 14, y: y0 + r * dy - 14, width: (cb[1] - cb[0]) * dx + 28, height: 28, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4,3" }, q);
          });
        }
        TX(q, 144, 216, "\u2190 memory h (input) \u2192", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        TX(q, 16, 240, note, { "font-size": 11.5, fill: C.sub });
        return q;
      }
      function shadesAll(v) { var rows = []; for (var r = 0; r < 4; r++) { var row = []; for (var c = 0; c < 7; c++) { row.push(((r * 7 + c) % 5 === 0) ? v : "#eef1f4"); } rows.push(row); } return rows; }
      var qA = grid(S("g", { transform: "translate(40,108)" }, g), shadesAll("#9aa7b4"),
        [[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],
        [[],[],[],[]], "(a) Soft attention", "every entry, every step \u2014 O(TU), offline");
      var marksM = [["skip","stop",0,0,0,0,0],[0,"skip","skip","stop",0,0,0],[0,0,"skip","skip","stop",0,0],[0,0,0,"skip","skip","stop",0]];
      var shadesM = [[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]];
      var qB = grid(S("g", { transform: "translate(352,108)" }, g), shadesM, marksM,
        [[],[],[],[]], "(b) Hard monotonic", "one entry per step \u2014 online, linear, hard");
      var shC = [["#c9d2db","#b3bfca",0,0,0,0,0],[0,0,"#c9d2db","#9fb0be",0,0,0],[0,0,0,0,"#c9d2db","#8ea1b2",0],[0,0,0,0,0,"#c9d2db","#7d93a6"]];
      var mkC = [[0,"end",0,0,0,0,0],[0,0,0,"end",0,0,0],[0,0,0,0,0,"end",0],[0,0,0,0,0,0,"end"]];
      var qC = grid(S("g", { transform: "translate(664,108)" }, g), shC, mkC,
        [[[0,1]],[[2,3]],[[4,5]],[[5,6]]], "(c) MoChA (w = 2)", "scan picks endpoint; soft-avg the chunk");
      panels = [qA, qB, qC];
      return {
        update: function (t) {
          panels.forEach(function (q, i) { q.setAttribute("opacity", clamp(ease(t) * 3 - i * 0.5, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — the monotonic scan (eqs 9-12) ============ */
  step("Each memory entry flips an independent Bernoulli coin p = sigma(Energy): the scan keeps walking while it loses, and stops at the first win. First stop wins — everything after is skipped.",
    "Eqs. 9\u201312: cumprod(1\u2212p) \u00D7 cumsum gives every stop weight in parallel \u2014 no loops, O(T)",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      box(q1, 40, 112, 460, 248, C.line, null);
      TX(q1, 56, 138, "One output step i: the scan", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var ps = [0.05, 0.31, 0.12, 0.83, 0.66, 0.41];
      for (var j = 0; j < 6; j++) {
        var x = 74 + j * 70;
        var stop = (j === 3);
        box(q1, x, 162, 56, 40, stop ? C.teal : C.blue, null);
        TX(q1, x + 28, 186, "h" + (j + 1), { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(q1, x + 28, 222, "p = " + ps[j].toFixed(2), { "font-size": 11, fill: stop ? C.teal : C.dim, "text-anchor": "middle", "font-weight": stop ? 700 : 400 });
        if (j < 5) { TX(q1, x + 63, 186, stop ? "" : "\u2192", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); }
      }
      TX(q1, 74 + 3 * 70 + 28, 152, "STOP  t_i = 4", { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 56, 252, "\u201Ckeep going\u201D with prob 1\u2212p at each entry; stop at the first p \u2265 0.5.", { "font-size": 11.5, fill: C.sub });
      TX(q1, 56, 274, "Never stops \u21D2 context is the zero vector (end of utterance).", { "font-size": 11.5, fill: C.dim });
      TX(q1, 56, 306, "Weakness: exactly ONE memory entry per output step.", { "font-size": 12, fill: C.red });
      TX(q1, 56, 328, "and strict monotonicity forbids any reordering.", { "font-size": 11.5, fill: C.dim });
      box(q2, 520, 112, 400, 248, C.line, null);
      TX(q2, 536, 138, "Differentiable via expected weights", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(q2, 536, 172, "\u03B1_{i,j} = p_{i,j} \u00B7 \u03A0_{l<j}(1 \u2212 p_{i,l})", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
      TX(q2, 536, 196, "+ mass carried from the previous step", { "font-size": 11, fill: C.dim });
      TX(q2, 536, 228, "Parallel form (eq. 12):", { "font-size": 12, fill: C.sub });
      TX(q2, 536, 250, "q = cumprod(1\u2212p) \u2299 cumsum(\u03B1\u2032\u208B\u1D62 / cumprod(1\u2212p))", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(q2, 536, 282, "Prefix products \u201Cscan survived so far\u201D,", { "font-size": 11.5, fill: C.sub });
      TX(q2, 536, 302, "prefix sums \u201Cmass deposited so far\u201D.", { "font-size": 11.5, fill: C.sub });
      TX(q2, 536, 330, "Training samples stops with Gumbel noise.", { "font-size": 11.5, fill: C.dim });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.6, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.7, 0, 1));
        }
      };
    });

  /* ============ scene 3 — one MoChA decoding step (Algorithm 1) ============ */
  step("At test time the scan resumes where it left off, stops at the first p \u2265 0.5, and the context vector becomes a softmax-weighted average of just the last w entries — here w = 2.",
    "Algorithm 1: chunk = entries v\u2026t_i with v = t_i \u2212 w + 1; cost O(max(T,U)) overall, constant factor w",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      box(q1, 40, 112, 500, 248, C.line, null);
      TX(q1, 56, 138, "Output step i, resuming from t_{i\u22121} = 3", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var cells = [
        { lab: "h4", kind: "skip" }, { lab: "h5", kind: "chunk" }, { lab: "h6", kind: "end" },
        { lab: "h7", kind: "skip" }, { lab: "h8", kind: "skip" }
      ];
      for (var j = 0; j < cells.length; j++) {
        var x = 66 + j * 92, c = cells[j];
        var fill = c.kind === "chunk" ? "#c9d2db" : (c.kind === "end" ? "#8ea1b2" : "#232b34");
        var strk = c.kind === "skip" ? C.red : (c.kind === "end" ? C.ink : C.blue);
        S("rect", { x: x, y: 170, width: 76, height: 44, rx: 8, fill: fill, stroke: strk, "stroke-width": 1.6 }, q1);
        TX(q1, x + 38, 196, c.lab, { "font-size": 12.5, fill: c.kind === "skip" ? C.ink : "#131a22", "font-weight": 700, "text-anchor": "middle" });
        var wts = { 1: "0.30", 2: "0.70" };
        if (wts[j]) { TX(q1, x + 38, 232, "\u03B1 = " + wts[j], { "font-size": 11, fill: C.orange, "font-weight": 700, "text-anchor": "middle" }); }
      }
      S("rect", { x: 66 + 92 - 8, y: 162, width: 92 * 2 + 16 - 8, height: 60, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.8, "stroke-dasharray": "5,4" }, q1);
      TX(q1, 66 + 92 + 92, 156, "chunk (w = 2): v = t_i \u2212 1 = 5 \u2026 t_i = 6", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M120,244 C200,286 320,286 420,244", fill: "none", stroke: C.orange, "stroke-width": 1.6 }, q1);
      TX(q1, 270, 296, "softmax of chunk energies u \u2192 weighted average", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(q1, 56, 326, "w = 1 \u21D2 hard monotonic attention exactly. Never stopped \u21D2 c_i = 0.", { "font-size": 12, fill: C.red });
      box(q2, 560, 112, 360, 248, C.line, null);
      TX(q2, 576, 138, "Why a chunk helps", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(q2, 576, 170, "One entry per step throws away the", { "font-size": 12, fill: C.sub });
      TX(q2, 576, 190, "boundary context a token straddles.", { "font-size": 12, fill: C.sub });
      TX(q2, 576, 222, "w tokens of soft averaging recover it:", { "font-size": 12, fill: C.sub });
      TX(q2, 576, 252, "WSJ WER 17.4% \u2192 13.9%", { "font-size": 17, fill: C.teal, "font-weight": 800 });
      TX(q2, 576, 278, "(best of 8 trials; offline soft attention: 14.2%)", { "font-size": 11, fill: C.dim });
      TX(q2, 576, 310, "Only ~1% more parameters:", { "font-size": 11.5, fill: C.sub });
      TX(q2, 576, 330, "the second energy function ChunkEnergy.", { "font-size": 11.5, fill: C.sub });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.6, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.7, 0, 1));
        }
      };
    });

  /* ============ scene 4 — training trick + speed (Figure 3) ============ */
  step("Training can't use sampled stops — no gradient. Instead it moves the whole probability mass: every output step takes a soft weighted average, with chunk weights β tracked by a running sum that costs one number per entry.",
    "Figure 3: MoChA decode time stays flat while soft attention grows — ~25s vs ~2–3.5s at T=U=100",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      box(q1, 40, 112, 430, 250, C.line, null);
      TX(q1, 56, 138, "Training: expected weights β (eqs. 17–19)", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      var rows = ["β_{i,j} = α′ ⋆ MovingSum(u / α′, w)", "  — “what fraction of chunk v…j gets averaged”", "",
        "MovingSum(v, w)_j = MovingSum(v, w)_{j−1}", "        + v_j − v_{j−w}", "",
        "one running window per entry — O(T), no chunk loop"];
      for (var r = 0; r < rows.length; r++) {
        if (rows[r]) { TX(q1, 56, 170 + r * 24, rows[r], { "font-size": 12, fill: r === 0 || r === 3 ? C.blue : C.sub, "font-weight": (r === 0 || r === 3) ? 700 : 400 }); }
      }
      TX(q1, 56, 344, "At test time the discrete scan replaces this relaxation.", { "font-size": 11.5, fill: C.dim });
      box(q2, 490, 112, 430, 250, C.line, null);
      TX(q2, 506, 138, "Decode time on the synthetic benchmark", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(q2, 506, 164, "lengths T = U = 100", { "font-size": 11.5, fill: C.dim });
      var bx = 540, by = 336, scale = 5.4;
      var bars = [["Soft", 25, C.red], ["MoChA w=1", 3.5, C.teal], ["MoChA w=8", 2.0, C.blue]];
      for (var b = 0; b < bars.length; b++) {
        var h = bars[b][1] * scale;
        S("rect", { x: bx + b * 128, y: by - h, width: 62, height: h, rx: 4, fill: bars[b][2] }, q2);
        TX(q2, bx + b * 128 + 31, by - h - 8, "~" + bars[b][1] + "s", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(q2, bx + b * 128 + 31, by + 20, bars[b][0], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: bx - 16, y1: by, x2: bx + 128 * 2 + 72, y2: by, stroke: C.ink, "stroke-width": 1.4 }, q2);
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.6, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.7, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline results (Tables 1 & 2) ============ */
  step("WSJ: MoChA reaches 13.9% best-of-8 WER — matching offline soft attention while streaming. CNN/DM summarization (no monotonic alignment): soft attention leads at 39.11 ROUGE-1; MoChA (35.46) lands between soft and hard monotonic (31.14).",
    "Table 1 (WSJ) & Table 2 (CNN/DM): online attention, offline-grade quality, ~7\u00D7 faster decoding",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      box(q1, 40, 112, 470, 250, C.line, null);
      TX(q1, 56, 138, "WSJ test WER (%) — Table 1", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      var bars = [["CTC", 33.4, "#c8ced4"], ["Mono.", 17.4, "#9fb0be"], ["Soft", 14.2, "#5b93c9"], ["MoChA", 13.9, "#1c9e8f"]];
      var by = 330, scale = 4.6;
      for (var b = 0; b < bars.length; b++) {
        var h = bars[b][1] * scale, x = 84 + b * 100;
        S("rect", { x: x, y: by - h, width: 62, height: h, rx: 4, fill: bars[b][2] }, q1);
        TX(q1, x + 31, by - h - 8, String(bars[b][1]), { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(q1, x + 31, by + 20, bars[b][0], { "font-size": 11.5, fill: b === 3 ? C.teal : C.sub, "font-weight": b === 3 ? 700 : 400, "text-anchor": "middle" });
      }
      S("line", { x1: 68, y1: by, x2: 84 + 3 * 100 + 72, y2: by, stroke: C.ink, "stroke-width": 1.4 }, q1);
      box(q2, 530, 112, 390, 250, C.line, null);
      TX(q2, 546, 138, "CNN/DM summarization — Table 2", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      var rows2 = [["Soft", "39.11", "15.76"], ["Hard Mono.", "31.14", "11.16"], ["MoChA w=8", "35.46", "13.55"]];
      TX(q2, 566, 176, "model", { "font-size": 11.5, fill: C.dim, "font-weight": 700 });
      TX(q2, 740, 176, "ROUGE-1", { "font-size": 11.5, fill: C.dim, "font-weight": 700, "text-anchor": "middle" });
      TX(q2, 860, 176, "ROUGE-2", { "font-size": 11.5, fill: C.dim, "font-weight": 700, "text-anchor": "middle" });
      for (var r = 0; r < 3; r++) {
        TX(q2, 566, 206 + r * 26, rows2[r][0], { "font-size": 12.5, fill: C.sub });
        TX(q2, 740, 206 + r * 26, rows2[r][1], { "font-size": 12.5, fill: r === 2 ? C.teal : C.ink, "font-weight": r === 2 ? 700 : 400, "text-anchor": "middle" });
        TX(q2, 860, 206 + r * 26, rows2[r][2], { "font-size": 12.5, fill: r === 2 ? C.teal : C.ink, "font-weight": r === 2 ? 700 : 400, "text-anchor": "middle" });
      }
      TX(q2, 546, 300, "Soft attention wins on quality; monotonic on", { "font-size": 11.5, fill: C.dim });
      TX(q2, 546, 318, "speed. MoChA keeps most of both — one model.", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(q2, [
        { x: 590, c: C.teal, label: "WSJ best-of-8 WER" },
        { x: 800, c: C.blue, label: "CNN/DM ROUGE-1" }
      ]);
      ctr.set(["13.9", "35.46"]);
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.6, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.7, 0, 1));
        }
      };
    });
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
    TX(svg, 40, 54, "MoChA: online attention, offline-grade quality", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Monotonic scan + soft chunk: streaming WER 13.9% WSJ (best of 8 trials).",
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
