/* Block Diffusion / BD3-LM (ICLR 2025 Oral) — Arriola et al. (Cornell; arXiv 2503.09573).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/itransformer-iclr2024.js.
 * Usage: <script src="assets/anim/blockdiffusion-iclr2025.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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

  /* ---------- scene 1: the problem — AR is slow, diffusion is rigid ---------- */
  step("AR writes one token per step; diffusion writes a fixed canvas",
    "Diffusion adds parallel generation — but no KV cache and no way past the trained length.",
    function (g) {
      var pL = panel(g, 45, 130, 425, 310, { title: "Autoregressive (AR)" });
      var words = ["the", "cat", "sat", "on", "mat", "yes", "no", "hi"];
      var ac = [], alab = [];
      for (var i = 0; i < 8; i++) {
        ac.push(S("rect", { x: 68 + i * 48, y: 200, width: 44, height: 40, rx: 6,
          fill: "rgba(90,167,240,0.14)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pL));
        alab.push(TX(pL, 90 + i * 48, 226, words[i], { "font-size": 14, fill: C.ink,
          "text-anchor": "middle", opacity: 0 }));
      }
      var aseq = sarr(pL, 90, 262, 418, 262, C.blue, 2.5);
      var aL = TX(pL, 258, 292, "one token per forward pass — L steps total", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var aok = TX(pL, 258, 330, "✓ KV cache   ✓ any length", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var pR = panel(g, 500, 130, 415, 310, { title: "Discrete diffusion" });
      var dcells = [], dlab = [];
      var dw = ["the", "[M]", "sat", "[M]", "[M]", "no", "[M]", "hi"];
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 4; c++) {
          var idx = r * 4 + c;
          var m = dw[idx] === "[M]";
          dcells.push(S("rect", { x: 528 + c * 92, y: 190 + r * 52, width: 86, height: 42, rx: 6,
            fill: m ? "rgba(244,88,122,0.12)" : "rgba(245,166,35,0.14)",
            stroke: m ? C.red : C.orange, "stroke-width": 1.5, opacity: 0 }, pR));
          dlab.push(TX(pR, 571 + c * 92, 217 + r * 52, dw[idx], { "font-size": 15,
            fill: m ? C.red : C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var dpar = TX(pR, 707, 316, "whole canvas denoised in parallel", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var dok = TX(pR, 707, 354, "✗ fixed length   ✗ no KV cache", { "font-size": 16, fill: C.red, "text-anchor": "middle" });
      var gap = TX(g, 480, 468, "this paper: keep diffusion's parallelism, get AR's flexibility", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) {
            var e = ease((t - 0.05 - i * 0.05) / 0.12);
            ac[i].setAttribute("opacity", e);
            alab[i].setAttribute("opacity", e);
          }
          aseq.grow(ease((t - 0.5) / 0.2));
          aok.setAttribute("opacity", ease((t - 0.55) / 0.2));
          for (var k = 0; k < 8; k++) {
            var e2 = ease((t - 0.2 - k * 0.03) / 0.15);
            dcells[k].setAttribute("opacity", e2);
            dlab[k].setAttribute("opacity", e2);
          }
          dok.setAttribute("opacity", ease((t - 0.6) / 0.2));
          gap.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  /* ---------- scene 2: the idea — split into blocks ---------- */
  step("Block diffusion: autoregressive between blocks, diffusion inside",
    "Block size L' is the knob: L'=1 is AR, L'=L is plain diffusion.",
    function (g) {
      var words = ["the", "cat", "sat", "on", "mat", "ran", "far", "away", "now", "yes", "no", "hi"];
      var cells = [], labs = [];
      for (var i = 0; i < 12; i++) {
        cells.push(S("rect", { x: 60 + i * 71, y: 180, width: 66, height: 46, rx: 6,
          fill: "rgba(39,49,61,0.5)", stroke: C.line, "stroke-width": 1.5 }, g));
        labs.push(TX(g, 93 + i * 71, 209, "[M]", { "font-size": 16, fill: C.dim, "text-anchor": "middle" }));
      }
      var divs = [];
      for (var d = 1; d < 3; d++) {
        divs.push(S("line", { x1: 56 + d * 285, y1: 168, x2: 56 + d * 285, y2: 240,
          stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      }
      var blab = [];
      var bcols = [C.blue, C.orange, C.teal];
      for (var b = 0; b < 3; b++) {
        blab.push(TX(g, 194 + b * 284, 158, "block " + (b + 1), { "font-size": 15,
          fill: bcols[b], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var eq = eqLine(g, 60, 320, [
        { t: "log p(x)  =  Σ" }, { t: "B", m: "sub" }, { t: "   log p(x" }, { t: "b", m: "sup" },
        { t: " | x" }, { t: "<b", m: "sub" }, { t: ")" }
      ], { "font-size": 20 });
      var note1 = TX(g, 60, 368, "blocks are generated left to right (like AR)…", { "font-size": 16, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 60, 398, "…and the tokens inside a block are unmasked in parallel (like diffusion).", { "font-size": 16, fill: C.sub, opacity: 0 });
      var Lprime = TX(g, 900, 158, "L' = 4", { "font-size": 18, fill: C.teal, "font-weight": 700, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          for (var d2 = 0; d2 < 2; d2++) divs[d2].setAttribute("opacity", ease((t - 0.05 - d2 * 0.05) / 0.15));
          for (var b2 = 0; b2 < 3; b2++) blab[b2].setAttribute("opacity", ease((t - 0.1 - b2 * 0.05) / 0.15));
          Lprime.setAttribute("opacity", ease((t - 0.15) / 0.2));
          eq.setAttribute("opacity", ease((t - 0.2) / 0.2));
          for (var b3 = 0; b3 < 3; b3++) {
            var fillE = ease((t - 0.3 - b3 * 0.18) / 0.12);
            for (var c = 0; c < 4; c++) {
              var i = b3 * 4 + c;
              cells[i].setAttribute("fill", "rgba(" + (b3 === 0 ? "90,167,240" : b3 === 1 ? "245,166,35" : "45,212,167") + "," + (0.14 * fillE).toFixed(2) + ")");
              cells[i].setAttribute("stroke", fillE > 0.5 ? bcols[b3] : C.line);
              labs[i].textContent = fillE > 0.5 ? words[i] : "[M]";
              labs[i].setAttribute("fill", fillE > 0.5 ? C.ink : C.dim);
            }
          }
          note1.setAttribute("opacity", ease((t - 0.35) / 0.2));
          note2.setAttribute("opacity", ease((t - 0.6) / 0.2));
        }
      };
    });

  /* ---------- scene 3: training — one pass, block-causal mask ---------- */
  step("Training: one forward pass computes every block's loss",
    "Noisy tokens attend to their own noisy block + all clean earlier blocks (Fig. 3).",
    function (g) {
      var pT = panel(g, 40, 120, 400, 330, { title: "x_noisy ⊕ x  (one pass)" });
      var topLab = TX(pT, 60, 168, "noisy blocks x_t", { "font-size": 14, fill: C.orange });
      var botLab = TX(pT, 60, 308, "clean blocks x", { "font-size": 14, fill: C.teal });
      var tcells = [], bcells = [];
      var tm = [[1, 0, 0, 1], [0, 1, 1, 0], [1, 1, 0, 0]];
      var tw = ["the", "[M]", "sat", "[M]", "mat", "[M]", "[M]", "ran", "[M]", "[M]", "far", "away"];
      for (var i = 0; i < 12; i++) {
        var b = Math.floor(i / 4), c = i % 4;
        var m = tm[b][c];
        tcells.push(S("rect", { x: 60 + c * 92, y: 180, width: 86, height: 40, rx: 5,
          fill: m ? "rgba(245,166,35,0.15)" : "rgba(39,49,61,0.5)",
          stroke: m ? C.orange : C.line, "stroke-width": 1.5 }, pT));
        TX(pT, 103 + c * 92, 206, tw[i], { "font-size": 14, fill: m ? C.orange : C.ink, "text-anchor": "middle" });
        bcells.push(S("rect", { x: 60 + c * 92, y: 320, width: 86, height: 40, rx: 5,
          fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1, opacity: 0 }, pT));
        TX(pT, 103 + c * 92, 346, ["the cat sat on", "mat [M] [M] ran", "[M][M] far away"][b].split(" ")[c] || "", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      }
      /* arrows: noisy block 3 reads clean blocks 1+2 */
      var a1 = sarr(pT, 300, 220, 150, 320, C.blue, 2.5);
      var a2 = sarr(pT, 340, 220, 240, 320, C.blue, 2.5);
      var a3 = sarr(pT, 110, 220, 110, 320, C.orange, 2);
      var maskNote = TX(pT, 240, 396, "block-causal mask: within-block + earlier-clean only", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ar = arrow(g, 450, 280, 60, C.teal);
      var pR = panel(g, 520, 120, 400, 330, { title: "Transformer  (12 layers, 110M)" });
      var mid = S("rect", { x: 560, y: 180, width: 320, height: 64, rx: 10, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, pR);
      TX(pR, 720, 210, "KV cache from clean pass", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(pR, 720, 232, "K,V for blocks 1…b−1  (Eq. 7)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var eq2 = eqLine(pR, 545, 300, [
        { t: "L" }, { t: "BD", m: "sub" }, { t: " =  Σ" }, { t: "b", m: "sub" },
        { t: " E" }, { t: "t", m: "sub" }, { t: "  [α′" }, { t: "t", m: "sub" },
        { t: "/(1−α" }, { t: "t", m: "sub" }, { t: ")] log p(x" }, { t: "b", m: "sup" },
        { t: " | x" }, { t: "t", m: "sub" }, { t: "b", m: "sup" }, { t: ", x" }, { t: "<b", m: "sub" }, { t: ")" }
      ], { "font-size": 17 });
      var eqNote = TX(pR, 720, 336, "weighted cross-entropy on masked tokens only (Eq. 8)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var varNote = TX(pR, 720, 396, "clip mask rates to U[β, ω] → lower variance", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < 12; k++) {
            bcells[k].setAttribute("opacity", ease((t - 0.05) / 0.2));
          }
          a3.grow(ease((t - 0.15) / 0.2));
          a1.grow(ease((t - 0.3) / 0.25));
          a2.grow(ease((t - 0.35) / 0.25));
          maskNote.setAttribute("opacity", ease((t - 0.5) / 0.2));
          ar.grow(ease((t - 0.4) / 0.2));
          eq2.setAttribute("opacity", ease((t - 0.5) / 0.2));
          eqNote.setAttribute("opacity", ease((t - 0.6) / 0.2));
          varNote.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });
  /* ---------- scene 4: sampling — block by block with KV cache ---------- */
  step("Sampling: denoise block 1, cache it, move on — forever",
    "Unmasked tokens are never remasked, so NFEs are bounded by the sequence length.",
    function (g) {
      var pL = panel(g, 40, 120, 560, 330, { title: "generation  (L' = 4)" });
      var rows = [];
      var state = [
        ["the", "cat", "sat", "on"],
        ["mat", "was", "here", "yes"],
        ["no", "more", "text", "[EOS]"]
      ];
      for (var b = 0; b < 3; b++) {
        var y = 170 + b * 84;
        rows.push(S("rect", { x: 60, y: y - 8, width: 420, height: 60, rx: 8,
          fill: "none", stroke: b === 0 ? C.teal : C.line, "stroke-width": 2,
          "stroke-dasharray": b === 2 ? "6 5" : "none", opacity: 0 }, pL));
        TX(pL, 545, y + 26, "block " + (b + 1), { "font-size": 14, fill: C.sub, "text-anchor": "end", opacity: 0 });
      }
      var cells = [], labs = [];
      for (var i = 0; i < 12; i++) {
        var b = Math.floor(i / 4), c = i % 4;
        cells.push(S("rect", { x: 72 + c * 98, y: 170 + b * 84, width: 92, height: 44, rx: 6,
          fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, pL));
        labs.push(TX(pL, 118 + c * 98, 198 + b * 84, "[M]", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      }
      var chip = S("rect", { x: 72, y: 400, width: 400, height: 0, rx: 0 }, pL);
      var chipTx = TX(pL, 272, 417, "KV cache grows: K,V of block 1 → reused for block 2", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var pR = panel(g, 630, 120, 290, 330, { title: "why it's cheap" });
      var lines = ["✓ KV cache like AR", "✓ parallel inside block", "✓ NFEs ≤ L tokens", "✓ any length: trained at", "   1024 → samples up to", "   9982 tokens (Table 6)", "✗ blocks are sequential", "   (small L' = AR-like)"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(pR, 655, 185 + j * 32, lines[j], { "font-size": 15,
          fill: lines[j].charAt(0) === "✓" ? C.teal : lines[j].charAt(0) === "✗" ? C.red : C.sub, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var b2 = 0; b2 < 3; b2++) rows[b2].setAttribute("opacity", ease((t - 0.02 - b2 * 0.02) / 0.1));
          var b3 = Math.floor(clamp((t - 0.15) / 0.55, 0, 1) * 3);
          for (var i = 0; i < 12; i++) {
            var b = Math.floor(i / 4);
            var e = ease((t - 0.05) / 0.1);
            cells[i].setAttribute("opacity", e);
            labs[i].setAttribute("opacity", e);
            var done = b < b3, active = b === b3;
            if (done) {
              cells[i].setAttribute("fill", "rgba(45,212,167,0.14)");
              cells[i].setAttribute("stroke", C.teal);
              labs[i].textContent = state[b][i % 4];
              labs[i].setAttribute("fill", C.ink);
            } else if (active) {
              var frac = clamp(((t - 0.15) / 0.55) * 3 - b, 0, 1);
              var lit = frac > 0.3 + 0.15 * (i % 4);
              cells[i].setAttribute("fill", lit ? "rgba(245,166,35,0.14)" : "rgba(244,88,122,0.10)");
              cells[i].setAttribute("stroke", lit ? C.orange : C.red);
              labs[i].textContent = lit ? state[b][i % 4] : "[M]";
              labs[i].setAttribute("fill", lit ? C.ink : C.red);
            }
          }
          chip.setAttribute("height", b3 > 0 ? Math.min(24, (b3) * 24) : 0);
          chip.setAttribute("fill", "rgba(90,167,240,0.12)");
          chip.setAttribute("stroke", C.blue);
          chip.setAttribute("stroke-width", 1.5);
          chipTx.setAttribute("opacity", b3 > 0 ? 1 : 0);
          for (var j = 0; j < lts.length; j++) {
            lts[j].setAttribute("opacity", ease((t - 0.3 - j * 0.07) / 0.15));
          }
        }
      };
    });

  /* ---------- scene 5: the clipped noise schedule ---------- */
  step("Clip the mask range — training variance collapses",
    "Optimal [β, ω] found by grid search minimizing NELBO variance every ~5K updates.",
    function (g) {
      var pT = panel(g, 60, 130, 840, 150, { title: "linear schedule:  mask rate 1−α" + "t" + "  ~  U[0, 1]" });
      S("rect", { x: 120, y: 190, width: 720, height: 34, rx: 8, fill: "#1b2530", stroke: C.line }, pT);
      S("rect", { x: 120, y: 190, width: 108, height: 34, rx: 8, fill: "rgba(244,88,122,0.25)" }, pT);
      S("rect", { x: 732, y: 190, width: 108, height: 34, rx: 8, fill: "rgba(244,88,122,0.25)" }, pT);
      TX(pT, 174, 212, "nearly clean", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(pT, 786, 212, "fully masked", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(pT, 480, 212, "useful gradients live here", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(pT, 120, 254, "0", { "font-size": 14, fill: C.dim });
      TX(pT, 840, 254, "1", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var pB = panel(g, 60, 300, 840, 150, { title: "clipped schedule:  mask rate  ~  U[β, ω]" });
      S("rect", { x: 120, y: 360, width: 720, height: 34, rx: 8, fill: "#1b2530", stroke: C.line }, pB);
      var band = S("rect", { x: 120, y: 360, width: 720, height: 34, rx: 8, fill: "rgba(45,212,167,0.30)", stroke: C.teal, "stroke-width": 2 }, pB);
      var bLab = TX(pB, 480, 383, "U[0.45, 0.95]", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var bB = TX(pB, 444, 424, "β", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var bW = TX(pB, 804, 424, "ω", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var varTx = TX(g, 480, 480, "", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease((t - 0.2) / 0.35);
          var x0 = 120 + 720 * 0.45 * e, x1 = 120 + 720 * 0.95 * e;
          band.setAttribute("x", x0);
          band.setAttribute("width", Math.max(2, x1 - x0));
          bLab.setAttribute("x", (x0 + x1) / 2);
          bB.setAttribute("x", x0);
          bW.setAttribute("x", x1);
          bB.setAttribute("opacity", e > 0.9 ? 1 : 0);
          bW.setAttribute("opacity", e > 0.9 ? 1 : 0);
          var v = ease((t - 0.6) / 0.3);
          var val = (1.52 - 1.41 * v).toFixed(2);
          varTx.textContent = "Var(NELBO):  1.52  →  " + val;
          varTx.setAttribute("opacity", v > 0.05 ? 1 : 0);
          varTx.setAttribute("fill", v > 0.95 ? C.teal : C.ink);
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Block Diffusion = new state of the art for diffusion LMs",
    "LM1B, 65B tokens: BD3-LM ≤28.23 vs MDLM ≤31.78 — up to 13% better (Table 3).",
    function (g) {
      var pL = panel(g, 50, 130, 560, 330, { title: "LM1B perplexity — NELBO upper bound (lower better)" });
      var data = [["D3PM", 82.34, C.dim], ["SEDD", 32.68, C.dim], ["MDLM", 31.78, C.dim], ["BD3-LM L'=4", 28.23, C.teal], ["AR (ref)", 22.83, C.blue]];
      var bars = [], vlab = [];
      for (var i = 0; i < data.length; i++) {
        TX(pL, 190, 190 + i * 56 + 22, data[i][0], { "font-size": 15,
          fill: data[i][2] === C.dim ? C.sub : C.ink, "text-anchor": "end",
          "font-weight": data[i][2] === C.teal ? 700 : 400 });
        bars.push(S("rect", { x: 200, y: 190 + i * 56, width: 2, height: 30, rx: 5,
          fill: data[i][2] === C.dim ? "#3a4552" : data[i][2],
          opacity: data[i][2] === C.teal ? 0.95 : 0.65 }, pL));
        vlab.push(TX(pL, 210, 211 + i * 56, "", { "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var pR = panel(g, 640, 130, 280, 330, { title: "…and it generates freely" });
      var lines = ["trained context: 1024", "sampled docs up to 9982 tokens", "vs SEDD's hard 1024 cap", "", "gen. PPL (GPT2-Large):", "BD3-LM 25.7 vs MDLM 46.8", "at 1K NFEs (Table 7)", "", "OpenWebText 524B tokens:", "≤20.73 vs MDLM ≤22.98"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(pR, 665, 180 + j * 26, lines[j], { "font-size": j === 1 ? 13 : 14,
          fill: j === 1 || j === 5 ? C.ink : C.sub, "font-weight": j === 1 || j === 5 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i = 0; i < data.length; i++) {
            var e = ease((t - 0.05 - i * 0.1) / 0.25);
            var w = (data[i][1] / 85) * 300 * e;
            bars[i].setAttribute("width", Math.max(2, w));
            vlab[i].setAttribute("x", 210 + w + 8);
            vlab[i].textContent = (i === 0 ? "≤ 82.34" : "≤ " + data[i][1].toFixed(2)).replace("≤ 28.23", "≤ 28.23");
            if (i === 4) vlab[i].textContent = "22.83";
            vlab[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          for (var j = 0; j < lts.length; j++) {
            lts[j].setAttribute("opacity", ease((t - 0.45 - j * 0.045) / 0.15));
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Block Diffusion: AR Between Blocks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Arriola et al., ICLR 2025 Oral — variable-length generation with KV caching and diffusion-SOTA perplexity", { "font-size": 16, fill: C.sub });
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
