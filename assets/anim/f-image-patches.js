/* Images as patches (ViT tokens) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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



  /* ============ scene 1 — patchify: cut the image into squares ============ */
  step("An 8×8 image with patch size P = 4 slices into 4 non-overlapping squares — stride = P.",
    "real ViT-B does this for a living: 224×224 with P = 16 gives 196 patches",
    function (g) {
      TX(g, 40, 118, "Left: the 8×8 image. Right: the 4 tokens the network will read.", { "font-size": 16 });
      var gx = 70, gy = 150, cell = 22;
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var fill = r < 4 ? "#16324f" : "#173f2b";
          if (r < 2 && c >= 5 && c <= 6) fill = "#f5a623";
          if (r >= 5 && r <= 6 && c >= 5 && c <= 6) fill = "#f4587a";
          S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell, height: cell, fill: fill, stroke: "#0e1217", "stroke-width": 1 }, g);
        }
      }
      var borders = [
        { x: 70, y: 150, col: C.teal, lab: "p1 sky" },
        { x: 158, y: 150, col: C.orange, lab: "p2 sun" },
        { x: 70, y: 238, col: C.blue, lab: "p3 grass" },
        { x: 158, y: 238, col: C.purple, lab: "p4 flower" }
      ];
      var bGroups = borders.map(function (b) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: b.y, width: 88, height: 88, fill: "none", stroke: b.col, "stroke-width": 3 }, gp);
        return gp;
      });
      TX(g, 70, 352, "8×8 px image", { "font-size": 13, fill: C.dim });
      var arrow = S("path", { d: "M 266 238 L 316 238 L 308 231 M 316 238 L 308 245", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var chips = [];
      borders.forEach(function (b, i) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 340, y: 156 + i * 46, width: 240, height: 38, rx: 8, fill: "#141b22", stroke: b.col, "stroke-width": 2 }, gp);
        TX(gp, 356, 180 + i * 46, b.lab + "  →  token " + (i + 1), { "font-size": 14, "font-weight": 700, fill: b.col });
        chips.push(gp);
      });
      var note = TX(g, 40, 392, "N = (8·8)/4² = 4 patches — nothing overlaps; a Conv2d with kernel = stride = P slices the same way.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "N patches", c: C.teal, x: 260 },
        { label: "P px sides", c: C.orange, x: 500 },
        { label: "numbers per patch", c: C.blue, x: 740 }
      ]);
      cnt.set(["4", "4", "48"]);
      return {
        update: function (t) {
          bGroups.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t * 1.6 - 0.15 - i * 0.12) * 3, 0, 1)).toFixed(2));
          });
          arrow.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          chips.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.6 - i * 0.07) * 4, 0, 1)).toFixed(2));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — patch embedding: flatten + linear ============ */
  step("Each patch: flatten 4×4×3 = 48 numbers, multiply by one learned matrix — that product is the patch embedding.",
    "identical to Conv2d with kernel = stride = P: one 'conv step' per patch",
    function (g) {
      TX(g, 40, 118, "Patch p2 (the sun square) travels: flatten → linear map → token vector.", { "font-size": 16 });
      var px = 60, py = 160, pc = 26;
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var fill = (r < 2 && c < 2) ? "#f5a623" : "#16324f";
          S("rect", { x: px + c * pc, y: py + r * pc, width: pc, height: pc, fill: fill, stroke: C.orange, "stroke-width": 1 }, g);
        }
      }
      TX(g, 60, 292, "4×4 patch × 3 channels", { "font-size": 13, fill: C.dim });
      var a1 = S("path", { d: "M 178 212 L 226 212 L 218 205 M 226 212 L 218 219", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var flat = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 170, width: 180, height: 92, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, flat);
      TX(flat, 254, 192, "vec(x₂):", { "font-size": 12, fill: C.sub });
      TX(flat, 254, 212, "0.31, 0.28, 0.90,", { "font-size": 12, fill: C.ink });
      TX(flat, 254, 230, "… , 0.42, 0.17, 0.05", { "font-size": 12, fill: C.ink });
      TX(flat, 254, 248, "(48 numbers)", { "font-size": 12, fill: C.dim });
      var a2 = S("path", { d: "M 424 212 L 462 212 L 454 205 M 462 212 L 454 219", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var lin = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 182, width: 130, height: 60, rx: 8, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, lin);
      TX(lin, 535, 206, "z₂ = W_p x₂", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      TX(lin, 535, 228, "+ b_p", { "font-size": 14, "text-anchor": "middle", fill: C.purple });
      var a3 = S("path", { d: "M 604 212 L 642 212 L 634 205 M 642 212 L 634 219", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var tok = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 176, width: 250, height: 72, rx: 8, fill: "#10231d", stroke: C.teal, "stroke-width": 2 }, tok);
      TX(tok, 775, 202, "token z₂  (width D)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(tok, 775, 228, "(0.12, −0.40, 0.03, …)", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      var note = TX(g, 40, 392, "Flatten then project is exactly a convolution whose kernel equals its stride — one matrix, one multiply.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "flattened numbers", c: C.blue, x: 260 },
        { label: "learned matrix", c: C.purple, x: 500 },
        { label: "width D (ViT-B)", c: C.teal, x: 740 }
      ]);
      cnt.set(["48", "1×", "768"]);
      return {
        update: function (t) {
          a1.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)).toFixed(2));
          flat.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          a2.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)).toFixed(2));
          lin.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
          a3.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)).toFixed(2));
          tok.setAttribute("opacity", ease(clamp((t - 0.82) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.9) * 6, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — assemble the sentence, run the encoder ============ */
  step("Prepend a learnable [CLS], add a position vector to every token — now a plain Transformer encoder can read the image.",
    "same block shape as a BERT-style encoder: pre-LayerNorm, residuals, 12 deep in ViT-B",
    function (g) {
      TX(g, 40, 118, "The sequence is 5 words long: [CLS] + 4 patch tokens, each wearing an +E_pos tag.", { "font-size": 16 });
      var toks = [
        { lab: "[CLS]", col: C.purple },
        { lab: "p1 sky", col: C.blue },
        { lab: "p2 sun", col: C.orange },
        { lab: "p3 grass", col: C.teal },
        { lab: "p4 flower", col: C.red }
      ];
      var groups = [];
      toks.forEach(function (tk, i) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 50 + i * 170, y: 160, width: 150, height: 44, rx: 8, fill: "#141b22", stroke: tk.col, "stroke-width": 2 }, gp);
        TX(gp, 125 + i * 170, 187, tk.lab, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: tk.col });
        TX(gp, 125 + i * 170, 228, "+ E_pos", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        groups.push(gp);
      });
      var aDown = S("path", { d: "M 370 238 L 370 250 L 363 243 M 370 250 L 377 243", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 256, width: 560, height: 88, rx: 10, fill: "#141b22", stroke: C.sub, "stroke-width": 2 }, enc);
      TX(enc, 370, 282, "12× encoder block (ViT-B)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(enc, 370, 306, "z′ = z + MSA(LN(z))", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      TX(enc, 370, 328, "z_out = z′ + FFN(LN(z′))", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      var cls = S("g", { opacity: 0 }, g);
      S("path", { d: "M 654 300 L 692 300 L 684 293 M 692 300 L 684 307", stroke: C.sub, "stroke-width": 2, fill: "none" }, cls);
      S("rect", { x: 700, y: 268, width: 200, height: 64, rx: 10, fill: "#10231d", stroke: C.teal, "stroke-width": 2 }, cls);
      TX(cls, 800, 294, "read [CLS] → head", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(cls, 800, 318, "class: “sun”", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      var note = TX(g, 40, 392, "One sequence, one model — the text-side machine verbatim; no convolutions after patching.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "tokens", c: C.purple, x: 260 },
        { label: "encoder blocks", c: C.sub, x: 500 },
        { label: "classifier reads", c: C.teal, x: 740 }
      ]);
      cnt.set(["5", "12", "[CLS]"]);
      return {
        update: function (t) {
          groups.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t * 1.8 - i * 0.08) * 3, 0, 1)).toFixed(2));
          });
          aDown.setAttribute("opacity", ease(clamp((t - 0.4) * 4, 0, 1)).toFixed(2));
          enc.setAttribute("opacity", ease(clamp((t - 0.5) * 3.5, 0, 1)).toFixed(2));
          cls.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.88) * 6, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — layer-1 attention: everyone sees everyone ============ */
  step("First-layer attention: each row shows where one token spends its reading. The sun row sums to 1.0 over ALL tokens.",
    "softmax across the whole sequence — 25 pairs, one layer, fully global",
    function (g) {
      TX(g, 40, 118, "Weights from layer 1 (toy): rows = query token, columns = what it reads.", { "font-size": 16 });
      var names = ["CLS", "sky", "sun", "grass", "flower"];
      var M = [
        [0.30, 0.10, 0.40, 0.10, 0.10],
        [0.20, 0.35, 0.15, 0.20, 0.10],
        [0.15, 0.15, 0.45, 0.15, 0.10],
        [0.15, 0.10, 0.15, 0.40, 0.20],
        [0.10, 0.10, 0.15, 0.25, 0.40]
      ];
      var x0 = 210, y0 = 158, cw = 64, ch = 40;
      names.forEach(function (n, c) {
        TX(g, x0 + c * cw + 29, 150, n, { "font-size": 12, "text-anchor": "middle", fill: c === 2 ? C.orange : C.dim, "font-weight": c === 2 ? 700 : 400 });
      });
      names.forEach(function (n, r) {
        TX(g, x0 - 12, y0 + r * ch + 24, n, { "font-size": 12, "text-anchor": "end", fill: r === 2 ? C.orange : r === 0 ? C.purple : C.dim, "font-weight": (r === 0 || r === 2) ? 700 : 400 });
      });
      var cells = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          var v = M[r][c];
          var gp = S("g", { opacity: 0 }, g);
          S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw - 6, height: ch - 6, rx: 4, fill: C.teal, opacity: (0.08 + v * 1.5).toFixed(2) }, gp);
          TX(gp, x0 + c * cw + 29, y0 + r * ch + 24, v.toFixed(2), { "font-size": 12, "text-anchor": "middle", fill: v > 0.25 ? "#06231b" : C.ink, "font-weight": v >= 0.4 ? 800 : 400 });
          cells.push({ gp: gp, i: r * 5 + c });
        }
      }
      var colHl = S("rect", { x: x0 + 2 * cw - 3, y: y0 - 3, width: cw + 3, height: 5 * ch + 3, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var co = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 160, width: 320, height: 88, rx: 10, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, co);
      TX(co, 596, 186, "row “sun”:", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(co, 596, 210, "self 0.45 · sky 0.15 · grass 0.15", { "font-size": 13, fill: C.ink });
      TX(co, 596, 232, "sums to 1.0 across all 5 tokens", { "font-size": 12, fill: C.dim });
      var co2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 262, width: 320, height: 88, rx: 10, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, co);
      TX(co2, 596, 288, "row [CLS]:", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(co2, 596, 312, "sun 0.40 · sky 0.10 · rest 0.10", { "font-size": 13, fill: C.ink });
      TX(co2, 596, 334, "→ the label gets built from the sun", { "font-size": 12, fill: C.dim });
      var note = TX(g, 40, 392, "No receptive field grows: in ONE layer even the flower patch can read the sun. Cost: N² pairs per head.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "pairs per head", c: C.teal, x: 260 },
        { label: "layers to go global", c: C.orange, x: 500 },
        { label: "sun self-weight", c: C.blue, x: 740 }
      ]);
      cnt.set(["25", "1", "0.45"]);
      return {
        update: function (t) {
          cells.forEach(function (cell) {
            var stag = (cell.i % 5) * 0.05 + Math.floor(cell.i / 5) * 0.08;
            cell.gp.setAttribute("opacity", ease(clamp((t * 1.5 - 0.1 - stag) * 3, 0, 1)).toFixed(2));
          });
          colHl.setAttribute("opacity", (ease(clamp((t - 0.6) * 4, 0, 1)) * 0.9).toFixed(2));
          co.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          co2.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.9) * 6, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Images as patches (ViT tokens)", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "Cut the image into 4x4 squares, embed each — the image becomes a sentence of visual words.", { "font-size": 14, fill: C.sub });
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
