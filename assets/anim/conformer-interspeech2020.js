/* conformer-interspeech2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/conformer-interspeech2020.js.js"></script>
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

  /* ============ scene 1 — frame the sound ============ */
  step("Step 1 — Frame the sound: 80-dim filterbank frames every 10 ms; a 10 s clip becomes ~1000 frames — the tokens the Transformer reads.",
    "frames are the vocabulary here: no lexicon, no graphemes — just vectors on a time axis",
    function (g) {
      var i, r, a = [], wv = [], mel = [], dots = mulberry32(31);
      a.push(TX(g, 60, 124, "audio (10 s, 16 kHz)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 40; i++) wv.push(S("rect", { x: 60 + i * 7, y: 170 - (4 + dots() * 30), width: 4, height: 8 + dots() * 60, rx: 2, fill: C.orange, "fill-opacity": 0.75, opacity: 0 }, g));
      a.push(S("path", { d: "M 350 170 L 372 170 L 372 160 L 384 176 L 372 192 L 372 182 L 350 182 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 420, 124, "filterbank frames — 80 dims, 10 ms hop", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 8; r++) {
        for (i = 0; i < 24; i++) mel.push(S("rect", { x: 420 + i * 14, y: 140 + r * 14, width: 12, height: 12, rx: 2, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.65, opacity: 0 }, g));
      }
      a.push(TX(g, 420, 272, "shown: 24 of the 1000 frames", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 316, "10 s at 16 kHz → ~1000 frames, 80 dims each — every frame a token", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 356, "the Transformer will read this grid; the conv will sharpen it", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "filterbank dims" },
        { x: 480, c: C.orange, label: "hop" },
        { x: 760, c: C.blue, label: "frames per 10 s clip" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 40; i++) wv[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.006) / 0.06, 0, 1));
          for (i = 0; i < 192; i++) mel[i].setAttribute("opacity", clamp((t - 0.15 - Math.floor(i / 24) * 0.03 - (i % 24) * 0.004) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["80", "10 ms", "1000"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the Macaron block ============ */
  step("Step 2 — Process in a block: half-weight FFN, then attention, then gated depthwise conv, then half-weight FFN + norm — attention first.",
    "Macaron: every FFN is halved so attention and conv get equal footing; all four sublayers are residual",
    function (g) {
      var i, a = [], dots = mulberry32(37);
      a.push(TX(g, 60, 124, "toy frame (toy numbers)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var chips = [["frame", "[1.0, −2.0]", C.blue], ["+ ½·FFN", "+ 0.5·[0.8, −0.4]", C.teal], ["new frame", "[1.4, −2.2]", C.teal]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60, y: 146 + i * 74, width: 220, height: 50, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: chips[i][2], "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 76, 168 + i * 74, chips[i][0], { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(TX(g, 76, 188 + i * 74, chips[i][1], { "font-size": 16, fill: chips[i][2], opacity: 0 }));
        if (i < 2) a.push(S("path", { d: "M 170 " + (196 + i * 74) + " L 170 " + (214 + i * 74) + " L 178 " + (214 + i * 74) + " L 170 " + (224 + i * 74) + " L 162 " + (214 + i * 74) + " L 170 " + (214 + i * 74) + " Z", fill: C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 372, "1.0 + 0.4 = 1.4   −2.0 + (−0.2) = −2.2", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 404 168 L 404 333", stroke: C.grey, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      var rows = [
        ["½ FFN  (×0.5)", "expansion 4, Swish, pre-norm"],
        ["MHSa + rel. position", "relative position encoding"],
        ["gated depthwise conv, k=32", "pw×2→GLU→depthwise→BN+Swish"],
        ["½ FFN + LayerNorm", "pre-norm"]
      ];
      for (i = 0; i < 4; i++) {
        var y = 150 + i * 55;
        a.push(S("path", { d: "M 404 " + (y + 18) + " L 420 " + (y + 18), stroke: C.grey, "stroke-width": 2, fill: "none", opacity: 0 }, g));
        a.push(S("rect", { x: 420, y: y, width: 240, height: 36, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: i === 1 ? C.blue : i === 2 ? C.orange : C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 540, y + 23, rows[i][0], { "font-size": 15, fill: i === 1 ? C.blue : i === 2 ? C.orange : C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, 680, y + 23, rows[i][1], { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 420, 372, "attention first (blue), then conv (orange) — both see the same frame", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "Macaron FFN weight" },
        { x: 480, c: C.orange, label: "conv kernel (frames)" },
        { x: 760, c: C.blue, label: "sublayers / block" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0.5", "32", "4"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — attention far, conv near ============ */
  step("Step 3 — One frame looks at ALL ~1000 frames (attention), then a 32-frame kernel (~0.3 s) smooths it against its neighbors (conv).",
    "attention gives global context but blurs local sounds; conv the other way round — the block needs both",
    function (g) {
      var i, a = [], gc = [], cells = [], win = [], dots = mulberry32(41);
      a.push(TX(g, 60, 104, "attention: this frame scores every frame in the clip", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 48; i++) gc.push(S("rect", { x: 60 + i * 9, y: 140, width: 8, height: 14, rx: 2, fill: C.grey, "fill-opacity": 0.4, opacity: 0 }, g));
      a.push(S("rect", { x: 60 + 24 * 9, y: 136, width: 8, height: 22, rx: 2, fill: C.blue, opacity: 0 }, g));
      var arcs = [[2, 0], [12, 1], [36, 1], [46, 0]];
      for (i = 0; i < 4; i++) {
        var x0 = 64, x1 = 60 + arcs[i][0] * 9 + 4, mid = (x0 + x1) / 2, top = 136 - (16 + i * 7);
        a.push(S("path", { d: "M " + x0 + " 136 Q " + mid + " " + top + " " + x1 + " 136", stroke: C.blue, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
      }
      a.push(TX(g, 60, 178, "relative position encoding keeps the fan honest", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 216, "conv: kernel 32 frames (~0.3 s, real) — shown compressed to 16 cells", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 48; i++) cells.push(S("rect", { x: 60 + i * 9, y: 236, width: 8, height: 14, rx: 2, fill: C.orange, "fill-opacity": 0.25 + dots() * 0.6, opacity: 0 }, g));
      for (i = 0; i < 16; i++) win.push(S("rect", { x: 60 + (8 + i) * 9, y: 232, width: 8, height: 22, rx: 2, fill: "none", stroke: C.orange, "stroke-width": i === 0 || i === 15 ? 1.6 : 0.6, "stroke-opacity": i === 0 || i === 15 ? 1 : 0.35, opacity: 0 }, g));
      a.push(TX(g, 60, 282, "each channel is smoothed across its 32-frame window — local sound shapes survive", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 330, "16 cells stand in for 32 frames; the real kernel is 32 wide", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "frames attended per step" },
        { x: 480, c: C.orange, label: "conv kernel (frames)" },
        { x: 760, c: C.teal, label: "window span" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 48; i++) gc[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.004) / 0.06, 0, 1));
          for (i = 0; i < 48; i++) cells[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.006) / 0.06, 0, 1));
          for (i = 0; i < 16; i++) win[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.01) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["1000", "32", "0.3 s"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — stack 16 blocks + transducer ============ */
  step("Step 4 — Stack the block 16× (Conformer M, dim 256); a 1-layer LSTM decoder spells characters under RNN-T loss — no frame alignment needed.",
    "RNN-T aligns in hidden: training never needs frame-level labels, only audio-text pairs",
    function (g) {
      var i, a = [], toks = [], dots = mulberry32(43);
      a.push(TX(g, 60, 124, "Conformer M — 16 blocks, dim 256 (real config)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 16; i++) {
        var c = i % 4, r = Math.floor(i / 4);
        a.push(S("rect", { x: 60 + c * 82, y: 146 + r * 52, width: 70, height: 40, rx: 7, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 95 + c * 82, 171 + r * 52, "blk " + (i + 1), { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M 396 220 L 424 220 L 424 210 L 438 228 L 424 246 L 424 236 L 396 236 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 446, y: 196, width: 180, height: 64, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 536, 222, "1-layer LSTM", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 536, 244, "transducer decoder", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 634 228 L 662 228 L 662 218 L 676 236 L 662 254 L 662 244 L 634 244 Z", fill: C.grey, opacity: 0 }, g));
      var chs = ["⟨h⟩", "⟨i⟩", "…"];
      for (i = 0; i < 3; i++) {
        toks.push(S("rect", { x: 690 + i * 62, y: 208, width: 52, height: 40, rx: 7, fill: "rgba(192,132,252,0.10)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
        toks.push(TX(g, 716 + i * 62, 234, chs[i], { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("rect", { x: 446, y: 292, width: 296, height: 40, rx: 8, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 594, 317, "RNN-T loss — aligns in hidden", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      var sizes = [["S", "10.3M"], ["M", "30.7M"], ["L", "118.8M"]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60 + i * 130, y: 352, width: 118, height: 36, rx: 7, fill: sizes[i][0] === "M" ? "rgba(45,212,167,0.12)" : "rgba(61,73,86,0.4)", stroke: sizes[i][0] === "M" ? C.teal : C.grey, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 119 + i * 130, 376, sizes[i][0] + "  " + sizes[i][1], { "font-size": 14, fill: sizes[i][0] === "M" ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 460, 376, "size sweep inside fixed budgets", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "blocks stacked" },
        { x: 480, c: C.teal, label: "model dim (M)" },
        { x: 760, c: C.purple, label: "decoder LSTM layers" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.016) / 0.1, 0, 1));
          for (i = 0; i < 6; i++) toks[i].setAttribute("opacity", clamp((t - 0.5 - Math.floor(i / 2) * 0.06) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["16", "256", "1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — LibriSpeech results ============ */
  step("Step 5 — LibriSpeech WER: no LM, Conformer M (30.7M) wins on both sets vs the 139M Transformer Transducer; with LM it also beats it on other.",
    "Table 2 — test-other WER %, thin bar = no LM, solid = with shallow-fused LM",
    function (g) {
      var i, a = [], bars = [];
      var rows = [
        ["Transformer Transducer", 139, 5.6, 4.6],
        ["ContextNet (S)", 10.8, 7.0, 5.5],
        ["ContextNet (L)", 112.7, 4.6, 4.1],
        ["Conformer (S)", 10.3, 6.3, 5.0],
        ["Conformer (M)", 30.7, 5.0, 4.3],
        ["Conformer (L)", 118.8, 4.3, 3.9]
      ];
      var X = 330, SC = 42;
      for (i = 0; i < 6; i++) {
        var y = 136 + i * 40;
        var hot = i === 4;
        a.push(TX(g, 60, y + 14, rows[i][0], { "font-size": 14, fill: hot ? C.teal : C.sub, "font-weight": hot ? "bold" : "normal", opacity: 0 }));
        bars.push(S("rect", { x: X, y: y + 2, width: rows[i][2] * SC, height: 7, rx: 2, fill: C.grey, opacity: 0 }, g));
        bars.push(S("rect", { x: X, y: y + 12, width: rows[i][3] * SC, height: 12, rx: 3, fill: hot ? C.teal : C.blue, "fill-opacity": hot ? 1 : 0.7, opacity: 0 }, g));
        a.push(TX(g, X + rows[i][2] * SC + 8, y + 9, rows[i][2].toFixed(1), { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(TX(g, X + rows[i][3] * SC + 8, y + 22, rows[i][3].toFixed(1), { "font-size": 14, fill: hot ? C.teal : C.blue, opacity: 0 }));
        a.push(TX(g, 700, y + 16, rows[i][1] + "M", { "font-size": 14, fill: hot ? C.teal : C.dim, "text-anchor": "end", opacity: 0 }));
      }
      a.push(TX(g, 710, 130, "params", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 384, "no LM: 2.3/5.0 vs 2.4/5.6 — a 4.5× smaller model wins; with LM other: 4.3 vs 4.6", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "C(M) clean (LM)" },
        { x: 480, c: C.blue, label: "C(M) other (LM)" },
        { x: 760, c: C.orange, label: "C(M) params" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.014) / 0.1, 0, 1));
          for (i = 0; i < 12; i++) bars[i].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 2) * 0.05 - (i % 2) * 0.02) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["2.0", "4.3", "30.7"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Conformer: conv-augmented Transformer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attention reads the sentence, conv sharpens locally — 30M Conformer M beats 139M TT", { "font-size": 17, fill: C.sub });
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