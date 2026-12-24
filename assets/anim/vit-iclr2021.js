/* assets/anim/vit-iclr2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vit-iclr2021.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function catDoodle(g, cx, cy) {
    S("polygon", { points: (cx - 34) + "," + (cy - 26) + " " + (cx - 40) + "," + (cy - 58) + " " + (cx - 10) + "," + (cy - 42), fill: "#3d4956" }, g);
    S("polygon", { points: (cx + 34) + "," + (cy - 26) + " " + (cx + 40) + "," + (cy - 58) + " " + (cx + 10) + "," + (cy - 42), fill: "#3d4956" }, g);
    S("circle", { cx: cx, cy: cy, r: 42, fill: "#4a5866" }, g);
    S("circle", { cx: cx - 15, cy: cy - 8, r: 5, fill: "#0e1217" }, g);
    S("circle", { cx: cx + 15, cy: cy - 8, r: 5, fill: "#0e1217" }, g);
    S("path", { d: "M" + (cx - 6) + " " + (cy + 10) + " L" + cx + " " + (cy + 16) + " L" + (cx + 6) + " " + (cy + 10), stroke: "#0e1217", "stroke-width": 2, fill: "none" }, g);
  }

  /* ============ scene 1 — the whole model ============ */
  step("Step 1: the whole model. A 224×224 photo is cut into 196 patches, each flattened and projected into a 768-dim token. A [CLS] token is prepended and 12 vanilla Transformer layers read the 197-token 'sentence'.",
    "no convolutions, no pooling — attention does all the mixing",
    function (g) {
      S("rect", { x: 60, y: 140, width: 160, height: 160, rx: 8, fill: "#16202b", stroke: C.line }, g);
      catDoodle(g, 140, 225);
      for (var i = 1; i < 7; i++) {
        S("line", { x1: 60 + i * 160 / 7, y1: 140, x2: 60 + i * 160 / 7, y2: 300, stroke: C.teal, "stroke-width": 1, opacity: 0.5 }, g);
        S("line", { x1: 60, y1: 140 + i * 160 / 7, x2: 220, y2: 140 + i * 160 / 7, stroke: C.teal, "stroke-width": 1, opacity: 0.5 }, g);
      }
      TX(g, 140, 326, "one photo · 224×224", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 228, 220, 256, 220, C.ink);
      var toks = [];
      for (var j = 0; j < 8; j++) {
        toks.push(S("rect", { x: 262 + j * 24, y: 200, width: 20, height: 20, rx: 3, fill: j === 0 ? C.teal : "#1b2530", stroke: j === 0 ? C.teal : C.line }, g));
      }
      TX(g, 356, 248, "[CLS] + 196 patches", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 458, 220, 486, 220, C.ink);
      S("rect", { x: 490, y: 158, width: 204, height: 124, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 592, 190, "Transformer", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 592, 214, "encoder × 12", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 592, 240, "attention + MLP", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 592, 262, "same blocks as text", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 700, 220, 728, 220, C.ink);
      S("rect", { x: 732, y: 168, width: 168, height: 104, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 816, 196, "CLS state → head", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 816, 230, "cat · 0.97", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 816, 254, "(toy numbers)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 372, "each patch: 16·16·3 = 768 numbers → one shared linear projection → 768 dims (ViT-Base)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "patches per image" },
        { x: 480, c: C.teal, label: "token dims (ViT-B)" },
        { x: 780, c: C.orange, label: "encoder layers" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < toks.length; i++) {
            toks[i].setAttribute("opacity", clamp((t - 0.06 * i) / 0.1, 0, 1));
          }
          ctr.set([t > 0.2 ? "196" : "—", t > 0.45 ? "768" : "—", t > 0.7 ? "12" : "—"]);
        }
      };
    });

  /* ============ scene 2 — patchify ============ */
  step("Step 2: patchify. 224 = 14 × 16, so the photo splits into a 14×14 grid — 196 patches. Each 16×16×3 patch is flattened to 768 numbers and pushed through one shared learnable matrix.",
    "the only 'vision' step — everything downstream is generic sequence modeling",
    function (g) {
      var X = 60, Y = 130, SZ = 260, n = 14, sp = SZ / n;
      S("rect", { x: X, y: Y, width: SZ, height: SZ, rx: 4, fill: "#16202b", stroke: C.line }, g);
      catDoodle(g, X + SZ / 2, Y + SZ / 2 + 8);
      var gl = [];
      for (var i = 1; i < n; i++) {
        gl.push(S("line", { x1: X + i * sp, y1: Y, x2: X + i * sp, y2: Y + SZ, stroke: C.teal, "stroke-width": 1 }, g));
        gl.push(S("line", { x1: X, y1: Y + i * sp, x2: X + SZ, y2: Y + i * sp, stroke: C.teal, "stroke-width": 1 }, g));
      }
      var hl = S("rect", { x: X + 5 * sp, y: Y + 3 * sp, width: sp, height: sp, fill: C.orange, opacity: 0 }, g);
      TX(g, X + SZ + 14, Y + 3 * sp + sp / 2 + 5, "← one 16×16 patch", { "font-size": 14, fill: C.orange });
      var rows = [
        ["224 px  =  14 × 16 px  →  14×14 grid", C.ink],
        ["each patch:  16·16·3 = 768 numbers", C.sub],
        ["flatten → shared linear matrix → D = 768", C.sub],
        ["(ViT-Base config — real numbers, not toy)", C.dim]
      ];
      var rEls = [];
      for (var r = 0; r < rows.length; r++) {
        rEls.push(TX(g, 520, 164 + r * 40, rows[r][0], { "font-size": 16, fill: rows[r][1], "font-family": "monospace" }));
      }
      TX(g, 520, 320, "224 ÷ 16 = 14  →  14 × 14 = 196 tokens", { "font-size": 15, fill: C.sub });
      S("rect", { x: 520, y: 336, width: 372, height: 48, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 706, 366, "196 tokens × 768 dims enter the encoder", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "14 × 14 grid" },
        { x: 480, c: C.orange, label: "numbers per patch" },
        { x: 780, c: C.teal, label: "tokens per image" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < gl.length; i++) {
            gl[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.08, 0, 1) * 0.55);
          }
          hl.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1) * 0.85);
          for (var r = 0; r < rEls.length; r++) {
            rEls[r].setAttribute("opacity", clamp((t - 0.15 - r * 0.12) / 0.1, 0, 1));
          }
          ctr.set([t > 0.2 ? "196" : "—", t > 0.45 ? "768" : "—", t > 0.7 ? "196" : "—"]);
        }
      };
    });

  /* ============ scene 3 — tokens, positions, encoder ============ */
  step("Step 3: the token sentence. Prepend a learnable [CLS] token, add learnable 1-D position embeddings, then run 12 layers — each is multi-head self-attention (every patch sees every patch) plus a per-token MLP.",
    "attention alone cannot see order — E_pos supplies it",
    function (g) {
      var NT = 24, toks = [];
      for (var i = 0; i < NT; i++) {
        var hot = (i === 5 || i === 11 || i === 17);
        toks.push(S("rect", {
          x: 66 + i * 35, y: 138, width: 22, height: 24, rx: 3,
          fill: i === 0 ? C.teal : (hot ? "#1d3a5c" : "#1b2530"),
          stroke: i === 0 ? C.teal : (hot ? C.blue : C.line)
        }, g));
      }
      TX(g, 77, 182, "[CLS]", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 66, 200, "… 23 more patch tokens …", { "font-size": 13, fill: C.dim });
      var pos = [];
      for (var p = 0; p < NT; p++) {
        pos.push(S("line", { x1: 77 + p * 35, y1: 212, x2: 77 + p * 35, y2: 220, stroke: C.orange, "stroke-width": 2 }, g));
      }
      TX(g, 920, 220, "+ E_pos", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      TX(g, 480, 250, "z₀ = [class; x₁E; …; x₁₉₆E] + E_pos      (197 × 768)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      S("rect", { x: 60, y: 274, width: 400, height: 96, rx: 8, fill: "#1b2530", stroke: C.teal }, g);
      TX(g, 84, 300, "multi-head self-attention", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var dots = [];
      for (var d = 0; d < 5; d++) dots.push(S("circle", { cx: 104 + d * 78, cy: 330, r: 6, fill: C.blue }, g));
      var arcs = [];
      var pairs = [[0, 2], [1, 3], [2, 4], [0, 4]];
      for (var a = 0; a < pairs.length; a++) {
        var x1 = 104 + pairs[a][0] * 78, x2 = 104 + pairs[a][1] * 78;
        arcs.push(S("path", { d: "M" + x1 + " 330 Q" + ((x1 + x2) / 2) + " " + (330 - 26 - a * 6) + " " + x2 + " 330", stroke: C.teal, "stroke-width": 1.5, fill: "none" }, g));
      }
      arrow(g, 468, 322, 496, 322, C.ink);
      S("rect", { x: 500, y: 274, width: 196, height: 96, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
      TX(g, 598, 300, "MLP per token", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 598, 328, "768 → 3072 → 768", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 598, 352, "same weights on all tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 724, y: 274, width: 176, height: 96, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 812, 310, "× 12 layers", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 812, 340, "residual + LayerNorm", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 396, "after layer 12, the CLS state is the image representation → linear head", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "tokens in the sentence" },
        { x: 480, c: C.orange, label: "identical layers" },
        { x: 780, c: C.blue, label: "MLP hidden size" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < toks.length; i++) {
            toks[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.1, 0, 1));
          }
          for (var p = 0; p < pos.length; p++) {
            pos[p].setAttribute("opacity", clamp((t - 0.45 - p * 0.008) / 0.08, 0, 1));
          }
          for (var a = 0; a < arcs.length; a++) {
            arcs[a].setAttribute("opacity", clamp((t - 0.6 - a * 0.06) / 0.1, 0, 1));
          }
          ctr.set([t > 0.2 ? "197" : "—", t > 0.5 ? "12" : "—", t > 0.75 ? "3072" : "—"]);
        }
      };
    });

  /* ============ scene 4 — data scale flips it ============ */
  step("Step 4: the bottleneck is data, not architecture. Trained only on ImageNet-1k, ViT overfits and loses to ResNets. Pre-train on ImageNet-21k or JFT-300M and the picture flips: ViT-L/16 beats BiT-L.",
    "weak inductive bias is not a flaw — it is room for data",
    function (g) {
      var rows = [
        ["ImageNet-1k", 62.8, "#3d4956", "1.3M", "ViT overfits → loses to ResNets"],
        ["ImageNet-21k", 269.2, C.blue, "14M", "ViT-L/16 → 85.30 ImageNet"],
        ["JFT-300M", 535.4, C.teal, "300M", "ViT-L/16 → 87.76, beats BiT-L (87.54)"]
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 158 + i * 66;
        TX(g, 250, y + 19, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
        var b = S("rect", { x: 270, y: y, width: 0, height: 28, rx: 4, fill: rows[i][2] }, g);
        var v = TX(g, 282 + rows[i][1], y + 20, rows[i][3], { "font-size": 16, fill: C.ink, "font-weight": 700 });
        var an = TX(g, 270, y + 48, rows[i][4], { "font-size": 14, fill: i === 2 ? C.teal : C.dim });
        bars.push({ b: b, v: v, an: an, w: rows[i][1], a: 0.1 + i * 0.25 });
      }
      TX(g, 270, 128, "pre-training images (bar length ∝ log₁₀ count)", { "font-size": 14, fill: C.dim });
      TX(g, 480, 386, "batch 4096, MLP head pre-training — 300M images supply the priors CNNs get for free", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "ImageNet-1k images" },
        { x: 480, c: C.blue, label: "ImageNet-21k images" },
        { x: 780, c: C.teal, label: "JFT images" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.18, 0, 1));
            bars[i].b.setAttribute("width", bars[i].w * e);
            bars[i].v.setAttribute("opacity", clamp((t - bars[i].a - 0.12) / 0.08, 0, 1));
            bars[i].an.setAttribute("opacity", clamp((t - bars[i].a - 0.16) / 0.1, 0, 1));
          }
          ctr.set([t > 0.3 ? "1.3M" : "—", t > 0.55 ? "14M" : "—", t > 0.8 ? "300M" : "—"]);
        }
      };
    });

  /* ============ scene 5 — scale + fine-tune ============ */
  step("Step 5: scale depth, not width, and shrink the patches. ViT-H/14 uses 32 layers, 632M params and 14×14 patches (256 tokens). Fine-tuning swaps in a zero-init linear head and 384 px inputs with interpolated positions.",
    "compute — more than parameters — predicts how well a model transfers",
    function (g) {
      TX(g, 480, 128, "grow depth over width", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var cards = [
        { x: 70, w: 200, h: 100, t: "ViT-B/16", s: ["86M params · 12 layers", "patch 16 → 196 tokens"], col: "#3d4956" },
        { x: 310, w: 230, h: 140, t: "ViT-L/16", s: ["307M params · 24 layers", "patch 16 → 196 tokens"], col: C.blue },
        { x: 580, w: 260, h: 180, t: "ViT-H/14", s: ["632M params · 32 layers", "patch 14 → 256 tokens", "tops ReaL at 90.72%"], col: C.teal }
      ];
      var cs = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], y = 340 - c.h;
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: c.x, y: y, width: c.w, height: c.h, rx: 8, fill: "#1b2530", stroke: c.col, "stroke-width": i === 2 ? 2 : 1 }, gp);
        TX(gp, c.x + c.w / 2, y + 30, c.t, { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        for (var k = 0; k < c.s.length; k++) {
          TX(gp, c.x + c.w / 2, y + 58 + k * 26, c.s[k], { "font-size": 14, fill: k === 2 ? c.col : C.sub, "text-anchor": "middle", "font-weight": k === 2 ? 700 : 400 });
        }
        cs.push({ gp: gp, a: 0.1 + i * 0.22 });
      }
      S("rect", { x: 60, y: 356, width: 840, height: 46, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 480, 385, "fine-tune: zero-init linear head · 384 px (interpolate E_pos) · SGD momentum 0.9", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ViT-H/14 parameters" },
        { x: 480, c: C.blue, label: "ViT-H/14 layers" },
        { x: 780, c: C.orange, label: "tokens with 14×14 patches" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < cs.length; i++) {
            cs[i].gp.setAttribute("opacity", clamp((t - cs[i].a) / 0.15, 0, 1));
          }
          ctr.set([t > 0.3 ? "632M" : "—", t > 0.5 ? "32" : "—", t > 0.7 ? "256" : "—"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("Step 6: the headline. ViT-L/16 pre-trained on JFT hits 87.76 ImageNet top-1 — above BiT-L's 87.54 — using 0.68k vs 9.9k TPUv3-core-days. ViT-H/14 pushes to 88.55 and tops ReaL at 90.72%.",
    "Table 2 — fine-tuned transfer accuracy (%); compute is pre-training TPUv3-core-days",
    function (g) {
      TX(g, 270, 116, "ImageNet top-1 % (axis from 84)", { "font-size": 14, fill: C.dim });
      TX(g, 896, 116, "pre-train compute", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var rows = [
        ["BiT-L (ResNet152x4)", 87.54, "9.9k", "#3d4956"],
        ["Noisy Student", 88.40, "12.3k", "#3d4956"],
        ["ViT-L/16 · IN-21k", 85.30, "0.23k", "#3d4956"],
        ["ViT-L/16 · JFT", 87.76, "0.68k", C.teal],
        ["ViT-H/14 · JFT", 88.55, "2.5k", C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 132 + i * 46;
        TX(g, 250, y + 15, rows[i][0], { "font-size": 14, fill: i > 2 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i > 2 ? 700 : 400 });
        var w = (rows[i][1] - 84) * 100;
        var b = S("rect", { x: 270, y: y, width: 0, height: 20, rx: 3, fill: rows[i][3] }, g);
        var v = TX(g, 280 + w, y + 16, rows[i][1].toFixed(2), { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var cd = TX(g, 896, y + 16, rows[i][2], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        bars.push({ b: b, v: v, cd: cd, w: w, a: 0.08 + i * 0.13 });
      }
      var note = TX(g, 480, 380, "ViT-L/16 (JFT) beats BiT-L with 14.6× less compute — 0.68k vs 9.9k core-days", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best ImageNet top-1 (%)" },
        { x: 480, c: C.blue, label: "ViT-H/14 on ReaL (%)" },
        { x: 780, c: C.orange, label: "less pre-train compute (×)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.15, 0, 1));
            bars[i].b.setAttribute("width", bars[i].w * e);
            bars[i].v.setAttribute("opacity", clamp((t - bars[i].a - 0.1) / 0.08, 0, 1));
            bars[i].cd.setAttribute("opacity", clamp((t - bars[i].a - 0.12) / 0.1, 0, 1));
          }
          note.setAttribute("opacity", clamp((t - 0.78) / 0.12, 0, 1));
          ctr.set([t > 0.35 ? "88.55" : "—", t > 0.6 ? "90.72" : "—", t > 0.85 ? "14.6×" : "—"]);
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
    TX(svg, 40, 54, "ViT: An Image Is Worth 16x16 Words", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "16x16 patches as tokens · vanilla Transformer · JFT-300M pre-training beats CNNs", { "font-size": 17, fill: C.sub });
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