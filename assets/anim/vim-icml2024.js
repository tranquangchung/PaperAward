/* vim-icml2024.js — animation for "Vision Mamba: Efficient Visual Representation Learning with Bidirectional State Space Model"
   — Zhu et al. — ICML 2024 (arXiv 2401.09417).
   5 scenes: attention wall -> tokenization -> Vim block -> bidirectional selective scan -> headline.
   Engine from spectral-bias. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — the attention wall ================= */
  step("Step 1: Why not just use ViT? Self-attention gives every patch global context, but its cost has a 2M²D term: at 1248×1248 an image is 6084 tokens, DeiT-Ti needs 40 GB of memory at 1024 and runs out of memory at 1248. Vim keeps the global context and deletes the quadratic term: a selective state space scan costs O(M) — 2.8× faster and 86.8% less GPU memory at the same resolution.",
    "The wall is not attention itself — it is the quadratic cost",
    function (g) {
      TX(g, 60, 128, "THE TOKEN WALL", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: resolution ladder */
      var res = [["512×512", 1024], ["1024×1024", 4096], ["1248×1248", 6084]];
      var lg = [];
      res.forEach(function (r, i) {
        var y = 150 + i * 46;
        var lab = TX(g, 60, y + 14, r[0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
        var w = 20 + r[1] / 6084 * 180;
        var bar = S("rect", { x: 160, y: y, width: w, height: 18, rx: 4, fill: i === 2 ? C.red : C.grey }, g);
        var num = TX(g, 166 + w, y + 13.5, r[1] + " tokens", { "font-size": 11, fill: i === 2 ? C.red : C.sub });
        lg.push(lab, bar, num);
      });
      var note = TX(g, 60, 300, "one extra resolution step ⇒ many more tokens", { "font-size": 11, fill: C.dim });
      /* left-bottom: cost curves */
      var cg = S("g", {}, g);
      S("line", { x1: 60, y1: 440, x2: 330, y2: 440, stroke: C.line, "stroke-width": 1.4 }, cg);
      S("line", { x1: 60, y1: 440, x2: 60, y2: 330, stroke: C.line, "stroke-width": 1.4 }, cg);
      var quad = S("path", { d: "M 62 438 Q 170 430 330 340", stroke: C.red, "stroke-width": 2, fill: "none" }, cg);
      var lin = S("path", { d: "M 62 436 L 330 414", stroke: C.teal, "stroke-width": 2, fill: "none" }, cg);
      TX(cg, 170, 340, "attention: 4MD² + 2M²D", { "font-size": 10.5, fill: C.red });
      TX(cg, 120, 404, "SSM: linear in M", { "font-size": 10.5, fill: C.teal });
      TX(cg, 60, 456, "flops per layer, N = 16 fixed", { "font-size": 10, fill: C.dim });
      /* right: memory + speed bars at 1248 */
      TX(g, 430, 128, "AT 1248×1248 (6084 TOKENS)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var bx = 470, by = 420, bh = 250;
      var deit = S("rect", { x: bx, y: by - bh, width: 64, height: bh, rx: 5, fill: C.red }, g);
      var vim = S("rect", { x: bx + 110, y: by - bh * 0.132, width: 64, height: bh * 0.132, rx: 5, fill: C.teal }, g);
      S("line", { x1: bx - 20, y1: by, x2: bx + 230, y2: by, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, bx + 32, by - bh - 12, "DeiT: OOM", { "font-size": 12.5, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, bx + 142, by - bh * 0.132 - 12, "Vim: 11 GB", { "font-size": 12.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, bx + 32, by + 20, "DeiT-Ti", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, bx + 142, by + 20, "Vim-Ti", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, bx - 26, by - bh / 2, "GPU", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      TX(g, bx - 26, by - bh / 2 + 13, "memory", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      /* right-bottom: stats */
      var st = [];
      [["2.8×", "faster than DeiT", C.teal], ["−86.8%", "GPU memory saved", C.teal], ["0", "attention layers", C.blue]].forEach(function (s, i) {
        var x = 700 + (i % 2) * 118, y = 160 + Math.floor(i / 2) * 130;
        var card = S("g", {}, g);
        S("rect", { x: x, y: y, width: 108, height: 104, rx: 9, fill: "none", stroke: C.line, "stroke-width": 1.5 }, card);
        TX(card, x + 54, y + 46, s[0], { "font-size": 21, "font-weight": 800, fill: s[2], "text-anchor": "middle" });
        TX(card, x + 54, y + 70, s[1], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        st.push(card);
      });
      TX(g, 700, 415, "and accuracy still ≥ DeiT →", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      var all = lg.concat(st);
      return {
        update: function (t) {
          deit.setAttribute("height", bh * ease(clamp(t * 2.2, 0, 1)));
          deit.setAttribute("y", by - bh * ease(clamp(t * 2.2, 0, 1)));
          vim.setAttribute("height", bh * 0.132 * ease(clamp((t - 0.35) * 2.2, 0, 1)));
          vim.setAttribute("y", by - bh * 0.132 * ease(clamp((t - 0.35) * 2.2, 0, 1)));
          var q = ease(clamp((t - 0.3) * 2, 0, 1)), l = ease(clamp((t - 0.45) * 2, 0, 1));
          quad.setAttribute("opacity", q); lin.setAttribute("opacity", l);
          all.forEach(function (n, i) { n.setAttribute("opacity", ease(clamp((t - 0.05 * i) * 3, 0, 1))); });
        }
      };
    });

  /* ================= Scene 2 — tokenization ================= */
  step("Step 2: Tokenize like ViT, then patch the position back on. The image is split into 16×16 patches (a 224×224 image gives 196 of them), each patch flattened and linearly projected to width D. A learned position embedding E_pos is added to every token — the only source of spatial information, since the SSM cannot tell left from right — and one learnable class token is prepended. That sequence T⁰ is what the Vim encoder eats.",
    "T⁰ = [cls ; patches·W] + E_pos  (Eq. 4)",
    function (g) {
      TX(g, 60, 128, "IMAGE → TOKEN SEQUENCE", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* image grid */
      var ig = S("g", {}, g);
      var cols = ["#2dd4a7", "#5aa7f0", "#f5a623", "#c084fc"];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        S("rect", { x: 66 + c * 24, y: 160 + r * 24, width: 22, height: 22, rx: 3, fill: cols[(r + c) % 4], opacity: 0.75 }, ig);
      }
      S("rect", { x: 64, y: 158, width: 100, height: 100, rx: 4, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, ig);
      TX(ig, 114, 284, "input image t", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* patches */
      arrowHead(196, 208, "r", C.sub, g);
      var pg = S("g", {}, g);
      for (var i = 0; i < 9; i++) {
        S("rect", { x: 224 + (i % 3) * 20, y: 178 + Math.floor(i / 3) * 20, width: 17, height: 17, rx: 2, fill: "none", stroke: C.blue, "stroke-width": 1.3 }, pg);
      }
      TX(pg, 252, 252, "16×16 patches", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* projection */
      arrowHead(296, 208, "r", C.sub, g);
      var pr = S("rect", { x: 322, y: 182, width: 108, height: 52, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.6 }, g);
      TX(g, 376, 204, "flatten +", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 376, 220, "project W", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      /* token row */
      arrowHead(446, 208, "r", C.sub, g);
      var tok = [];
      var tg = S("g", {}, g);
      S("rect", { x: 470, y: 182, width: 46, height: 52, rx: 7, fill: C.orange, opacity: 0.9 }, tg);
      TX(tg, 493, 212, "cls", { "font-size": 12, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle" });
      for (var j = 0; j < 5; j++) {
        S("rect", { x: 524 + j * 46, y: 182, width: 40, height: 52, rx: 7, fill: "none", stroke: C.blue, "stroke-width": 1.4 }, tg);
        TX(tg, 544 + j * 46, 212, "t" + (j + 1), { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(tg, 764, 212, "…", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var pe = TX(tg, 610, 260, "+ E_pos (learned)", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* equation card */
      var eq = S("g", {}, g);
      S("rect", { x: 60, y: 320, width: 800, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, eq);
      TX(eq, 460, 348, "T⁰ = [ t_cls ; t¹_p W ; t²_p W ; … ; tᴶ_p W ]  +  E_pos", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(eq, 460, 372, "position embeddings are the ONLY spatial signal in the network — the scan itself is blind to order", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* notes right-bottom */
      var notes = [];
      ["196 tokens for 224×224 (patch 16×16)", "no 2-D structure kept — a flat 1-D sequence", "class token = the image's summary slot"].forEach(function (s, i) {
        notes.push(TX(g, 60, 412 + i * 18, "· " + s, { "font-size": 11.5, fill: C.dim }));
      });
      return {
        update: function (t) {
          ig.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          pg.setAttribute("opacity", ease(clamp((t - 0.2) * 3, 0, 1)));
          pr.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)));
          tg.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)));
          pe.setAttribute("opacity", ease(clamp((t - 0.65) * 3, 0, 1)));
          eq.setAttribute("opacity", ease(clamp((t - 0.7) * 3, 0, 1)));
        }
      };
    });
  /* ================= Scene 3 — inside a Vim block ================= */
  step("Step 3: One Vim block, stacked L = 24 times. Normalize the token stream, then split it into a value branch x and a gate branch z. The value branch passes through a 1-D conv + SiLU giving x', which feeds BOTH scans; per token the block projects step size D and the SSM matrices B, C (softplus keeps D positive - that is the selectivity). The forward scan produces y_f, the backward scan y_b; each output is gated by SiLU(z), the two are summed, projected by Linear_T and added back residually.",
    "one block = two scans + a gate + a residual",
    function (g) {
      TX(g, 60, 128, "THE VIM BLOCK  (stacked 24x)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var wire = S("g", {}, g);
      var inp = S("g", {}, g);
      S("rect", { x: 60, y: 246, width: 74, height: 44, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, inp);
      TX(inp, 97, 264, "T", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(inp, 97, 281, "l-1", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var norm = S("g", {}, g);
      S("rect", { x: 166, y: 250, width: 60, height: 36, rx: 7, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, norm);
      TX(norm, 196, 273, "Norm", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      arrowHead(150, 268, "r", C.sub, wire);
      /* split */
      S("path", { d: "M 226 268 L 250 268 L 250 200 L 268 200", stroke: C.line, "stroke-width": 1.4, fill: "none" }, wire);
      S("path", { d: "M 226 268 L 250 268 L 250 356 L 616 356", stroke: C.line, "stroke-width": 1.4, fill: "none" }, wire);
      TX(g, 254, 190, "x", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(g, 256, 376, "z", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      /* conv */
      var conv = S("g", {}, g);
      S("rect", { x: 272, y: 178, width: 100, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, conv);
      TX(conv, 322, 196, "Conv1d + SiLU", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(conv, 322, 212, "-> x'", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      TX(g, 382, 172, "x'", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      /* scans */
      var ssmFg = S("g", {}, g);
      var ssmF = S("rect", { x: 420, y: 172, width: 118, height: 56, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 2 }, ssmFg);
      TX(ssmFg, 479, 194, "Forward SSM", { "font-size": 11.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(ssmFg, 479, 212, "D, B, C per token", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      var ssmBg = S("g", {}, g);
      var ssmB = S("rect", { x: 420, y: 290, width: 118, height: 56, rx: 9, fill: "none", stroke: C.blue, "stroke-width": 2 }, ssmBg);
      TX(ssmBg, 479, 312, "Backward SSM", { "font-size": 11.5, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(ssmBg, 479, 330, "reversed order", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 372, y1: 192, x2: 416, y2: 192, stroke: C.teal, "stroke-width": 1.6 }, wire);
      arrowHead(416, 192, "r", C.teal, wire);
      S("path", { d: "M 372 208 L 396 208 L 396 318 L 416 318", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, wire);
      arrowHead(416, 318, "r", C.blue, wire);
      TX(g, 479, 154, "softplus -> D > 0 per token", { "font-size": 9.5, fill: C.orange, "text-anchor": "middle" });
      /* outputs to sum */
      S("line", { x1: 538, y1: 200, x2: 626, y2: 254, stroke: C.line, "stroke-width": 1.4 }, wire);
      S("line", { x1: 538, y1: 318, x2: 626, y2: 264, stroke: C.line, "stroke-width": 1.4 }, wire);
      TX(g, 566, 192, "y_f", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      TX(g, 566, 332, "y_b", { "font-size": 11, fill: C.blue, "font-weight": 700 });
      /* silu(z) */
      var silu = S("rect", { x: 620, y: 338, width: 80, height: 34, rx: 7, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 660, 359, "SiLU(z)", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      arrowHead(616, 356, "r", C.orange, wire);
      TX(g, 660, 392, "gates each scan", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      /* sum, linear, residual */
      var sum = S("circle", { cx: 640, cy: 259, r: 13, fill: "none", stroke: C.ink, "stroke-width": 1.6 }, g);
      TX(g, 640, 264, "+", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var linT = S("rect", { x: 688, y: 240, width: 86, height: 38, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 731, 263, "Linear_T", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 653, y1: 259, x2: 684, y2: 259, stroke: C.sub, "stroke-width": 1.4 }, wire);
      arrowHead(684, 259, "r", C.sub, wire);
      var res = S("circle", { cx: 836, cy: 259, r: 13, fill: "none", stroke: C.ink, "stroke-width": 1.6 }, g);
      TX(g, 836, 264, "+", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 774, y1: 259, x2: 819, y2: 259, stroke: C.sub, "stroke-width": 1.4 }, wire);
      arrowHead(819, 259, "r", C.sub, wire);
      S("path", { d: "M 97 290 L 97 396 L 836 396 L 836 276", stroke: C.grey, "stroke-width": 1.5, fill: "none" }, wire);
      arrowHead(836, 276, "u", C.grey, wire);
      TX(g, 460, 390, "residual", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      TX(g, 862, 264, "T_l", { "font-size": 13, "font-weight": 800, fill: C.ink });
      arrowHead(854, 259, "r", C.teal, wire);
      var cap = TX(g, 480, 436, "T_l = Linear_T(y_f + y_b) + T_{l-1}    with each scan output gated by SiLU(z)   (Algo. 1)", { "font-size": 12, fill: C.sub, "font-weight": 700, "text-anchor": "middle" });
      var all = [wire, inp, norm, conv, ssmFg, ssmBg, silu, sum, linT, res, cap];
      return {
        update: function (t) {
          all.forEach(function (n, i) { n.setAttribute("opacity", ease(clamp((t - 0.05 * i) * 2.6, 0, 1))); });
          ssmF.setAttribute("stroke-width", 2 + Math.sin(t * Math.PI) * 1.2);
          ssmB.setAttribute("stroke-width", 2 + Math.sin(t * Math.PI) * 1.2);
        }
      };
    });

  /* ================= Scene 4 — selective scan, both directions ================= */
  step("Step 4: The scan is selective: every patch token gets its own step size D (softplus keeps it positive). A big D writes the token hard into the running state h and lets older content decay; a small D carries the old state forward - the model chooses per token what to remember. Each block scans twice: forward left-to-right, then backward right-to-left, so every output token carries context from the entire image. Ablation (Table 4, Vim-Ti): the bidirectional SSM + Conv1d lifts ImageNet top-1 from 73.2 to 73.9 and ADE20K mIoU from 32.3 to 35.9.",
    "per-token D = selectivity · two passes = full-image context",
    function (g) {
      TX(g, 60, 126, "SELECTIVE SCAN, BOTH DIRECTIONS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var dvals = [0.3, 1.9, 0.4, 2.6, 0.5, 0.3, 1.4, 0.6];
      var chips = [], fwBars = [], bwBars = [];
      for (var i = 0; i < 8; i++) {
        var cx = 120 + i * 95;
        var ch = S("g", {}, g);
        S("rect", { x: cx, y: 146, width: 64, height: 40, rx: 7, fill: "none", stroke: C.grey, "stroke-width": 1.4 }, ch);
        TX(ch, cx + 32, 164, "p" + (i + 1), { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(ch, cx + 32, 180, "D " + dvals[i].toFixed(1), { "font-size": 9.5, fill: C.orange, "text-anchor": "middle" });
        chips.push(ch);
      }
      TX(g, 485, 210, "big D = rewrite state fast · small D = carry old state", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* forward pass */
      TX(g, 120, 240, "FORWARD SCAN", { "font-size": 11.5, "font-weight": 800, fill: C.teal });
      TX(g, 300, 240, "h_t = A h_{t-1} + B x_t", { "font-size": 11, fill: C.sub });
      S("line", { x1: 120, y1: 252, x2: 830, y2: 252, stroke: C.teal, "stroke-width": 1.6 }, g);
      arrowHead(830, 252, "r", C.teal, g);
      var fh = [10, 16, 14, 24, 18, 20, 28, 26];
      for (var j = 0; j < 8; j++) {
        fwBars.push(S("rect", { x: 134 + j * 95, y: 298 - fh[j], width: 36, height: fh[j], rx: 3, fill: C.teal, opacity: 0.85 }, g));
      }
      /* backward pass */
      TX(g, 120, 332, "BACKWARD SCAN", { "font-size": 11.5, "font-weight": 800, fill: C.blue });
      TX(g, 300, 332, "same block, tokens visited right-to-left", { "font-size": 11, fill: C.sub });
      S("line", { x1: 830, y1: 344, x2: 120, y2: 344, stroke: C.blue, "stroke-width": 1.6 }, g);
      arrowHead(120, 344, "l", C.blue, g);
      var bh = [22, 26, 18, 28, 14, 16, 20, 10];
      for (var k = 0; k < 8; k++) {
        bwBars.push(S("rect", { x: 134 + k * 95, y: 392 - bh[k], width: 36, height: bh[k], rx: 3, fill: C.blue, opacity: 0.85 }, g));
      }
      var card = S("rect", { x: 120, y: 406, width: 710, height: 40, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 475, 431, "every token sees the whole image:  ADE20K mIoU 32.3 -> 35.9 · ImageNet top-1 73.2 -> 73.9  (Table 4)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          chips.forEach(function (n, i2) { n.setAttribute("opacity", ease(clamp(t * 4 - i2 * 0.3, 0, 1))); });
          fwBars.forEach(function (n, i2) { n.setAttribute("opacity", 0.85 * ease(clamp((t - 0.15 - i2 * 0.05) * 5, 0, 1))); });
          bwBars.forEach(function (n, i2) { n.setAttribute("opacity", 0.85 * ease(clamp((t - 0.55 - (7 - i2) * 0.04) * 5, 0, 1))); });
        }
      };
    });

  /* ================= Scene 5 — headline ================= */
  step("Step 5: The headline. On ImageNet-1K, Vim-B reaches 81.9 top-1 - above DeiT-B (81.8) at similar size (98M vs 86M params), and 83.2 when fine-tuned at long resolution (Vim-B*). On the 1248x1248 batch-inference benchmark, Vim is 2.8x faster than DeiT and uses 86.8% less GPU memory - DeiT runs out of memory. Dense prediction transfers too: Vim-S matches UperNet + ResNet-101 on ADE20K (44.9 mIoU) with half the parameters, and Vim-Ti beats DeiT-Ti by +1.3 box AP on COCO. A pure state-space vision backbone: no attention anywhere, linear cost.",
    "Vim: attention-free, linear cost, DeiT-level accuracy",
    function (g) {
      TX(g, 60, 126, "HEADLINE RESULTS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      function card(x, w, big, bigCol, l1, l2) {
        var c = S("g", {}, g);
        S("rect", { x: x, y: 146, width: w, height: 108, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, c);
        TX(c, x + w / 2, 196, big, { "font-size": 30, "font-weight": 800, fill: bigCol, "text-anchor": "middle" });
        TX(c, x + w / 2, 220, l1, { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(c, x + w / 2, 240, l2, { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
        return c;
      }
      var c1 = card(60, 260, "81.9", C.teal, "Vim-B top-1, ImageNet-1K", "DeiT-B: 81.8 · Vim-B*: 83.2");
      var c2 = card(350, 260, "2.8x", C.orange, "faster @ 1248x1248 batch inference", "vs DeiT (Fig. 3)");
      var c3 = card(640, 260, "-86.8%", C.blue, "GPU memory @ 1248x1248", "DeiT: out of memory (Fig. 4)");
      TX(g, 60, 292, "DENSE PREDICTION TRANSFERS", { "font-size": 11, "font-weight": 800, fill: C.sub });
      var d1 = S("g", {}, g);
      S("rect", { x: 60, y: 304, width: 408, height: 62, rx: 9, fill: "none", stroke: C.line, "stroke-width": 1.4 }, d1);
      TX(d1, 80, 330, "ADE20K:  44.9 mIoU", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(d1, 80, 352, "Vim-S (46M) matches UperNet+R101 (86M) - Table 2", { "font-size": 10.5, fill: C.dim });
      var d2 = S("g", {}, g);
      S("rect", { x: 492, y: 304, width: 408, height: 62, rx: 9, fill: "none", stroke: C.line, "stroke-width": 1.4 }, d2);
      TX(d2, 512, 330, "COCO:  +1.3 box AP", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(d2, 512, 352, "Vim-Ti 45.7 vs DeiT-Ti 44.4 - Table 3", { "font-size": 10.5, fill: C.dim });
      var cl = S("g", {}, g);
      S("rect", { x: 60, y: 392, width: 840, height: 44, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, cl);
      TX(cl, 480, 420, "pure-SSM vision backbone - zero attention · linear cost · DeiT-level accuracy", { "font-size": 13.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.15) * 3, 0, 1)));
          c3.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          d1.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          d2.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          cl.setAttribute("opacity", ease(clamp((t - 0.7) * 3.4, 0, 1)));
        }
      };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Vision Mamba (Vim): A Bidirectional State Space Model for Vision", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhu et al. — ICML 2024 — attention-free vision backbone at linear cost", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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