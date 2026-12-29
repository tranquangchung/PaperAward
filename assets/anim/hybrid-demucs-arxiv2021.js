/* Hybrid Demucs (arXiv 2111.03600) — animated explainer.
 * Dual U-Net source separation: waveform + spectrogram branches summed at aligned layers.
 * Mount: PaperAnim.mount(containerEl). Deep-link: paper.html?...&?step=N
 * All numbers verified against arXiv:2111.03600 full text (MDX Workshop 2021).
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag), k;
    if (attrs) for (k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  function makeCounters(parent, items) {
    var vals = [], labs = [], i;
    for (i = 0; i < items.length; i++) {
      vals.push(TX(parent, items[i].x, 442, "0", { "font-size": 40, "font-weight": 800, fill: items[i].c, "text-anchor": "middle" }));
      labs.push(TX(parent, items[i].x, 468, items[i].label, { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
    }
    return { set: function (v) { for (var j = 0; j < vals.length; j++) vals[j].textContent = v[j]; } };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: one view is not enough — waveform vs spectrogram ---- */
  step("One view sees half the music",
    "MUSDB HQ SDR (Table 3): waveform-only Demucs v2 6.28 · spectrogram-only D3Net 6.01 · Hybrid 7.68",
    function (g) {
      var prng = mulberry32(7), i, j;
      /* left panel: waveform */
      S("rect", { x: 40, y: 116, width: 420, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 58, 142, "Time-domain view — phase, transients", { "font-size": 15, fill: C.ink });
      var wave = "", wx;
      for (i = 0; i <= 160; i++) {
        wx = 58 + i * 2.4;
        var wy = 200 + Math.sin(i * 0.22) * 34 * Math.exp(-((i - 80) * (i - 80)) / 9000) + (prng() - 0.5) * 10;
        wave += wx.toFixed(1) + "," + wy.toFixed(1) + " ";
      }
      S("polyline", { points: wave, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 58, 252, "raw 44.1 kHz samples — 5 encoder layers ÷4^5 = 1024", { "font-size": 13, fill: C.dim });
      /* right panel: spectrogram */
      S("rect", { x: 500, y: 116, width: 420, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 518, 142, "Time–frequency view — harmonics, texture", { "font-size": 15, fill: C.ink });
      var cells = [];
      for (i = 0; i < 26; i++) for (j = 0; j < 7; j++) {
        var op = 0.12 + prng() * 0.8 * Math.exp(-Math.abs(j - 1.6 * Math.sin(i * 0.2)) / 2.2);
        cells.push(S("rect", { x: 518 + i * 15, y: 156 + j * 13, width: 13, height: 11, rx: 2, fill: C.teal, opacity: op.toFixed(2) }, g));
      }
      TX(g, 518, 252, "STFT 4096 / 1024", { "font-size": 13, fill: C.dim });
      /* connecting question */
      var q = TX(g, 480, 300, "?", { "font-size": 42, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 328, "each alone leaves ~1 dB on the table", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* bars: 6.28 / 6.01 / 7.68 */
      var base = 432, bx = [180, 420, 660], bw = 96, vals = [6.28, 6.01, 7.68], cols = [C.dim, C.dim, C.teal],
          names = ["Demucs v2 (waveform)", "D3Net (spectrogram)", "Hybrid Demucs"], bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: bx[i], y: base, width: bw, height: 0.5, rx: 5, fill: cols[i] }, g));
        labs.push(TX(g, bx[i] + bw / 2, base + 24, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      }
      var endL = TX(g, bx[2] + bw / 2, base, "7.68", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.25, 0, 1)), h, k;
          for (k = 0; k < 3; k++) {
            h = (vals[k] - 4.6) * 68 * e;
            bars[k].setAttribute("height", Math.max(h, 0.5).toFixed(1));
            bars[k].setAttribute("y", (base - h).toFixed(1));
          }
          endL.setAttribute("y", (base - (vals[2] - 4.6) * 68 * e - 8).toFixed(1));
          q.setAttribute("opacity", (0.35 + 0.65 * Math.abs(Math.sin(t * 6))).toFixed(2));
        }
      };
    });

  /* ---- Scene 2: the dual U-Net — sum where dimensions align ---- */
  step("Two U-Nets, summed layer by layer",
    "Sum at aligned encoder layers → shared kernel-4 layer; spectral output goes through ISTFT and sums with the waveform output",
    function (g) {
      var i, boxes = [], sum = [], lines = [];
      TX(g, 60, 124, "Mix 44.1 kHz", { "font-size": 15, fill: C.ink });
      S("line", { x1: 60, y1: 132, x2: 190, y2: 132, stroke: C.line }, g);
      /* two encoder stacks */
      for (i = 0; i < 5; i++) {
        var y = 150 + i * 52, w = 150 - i * 18;
        boxes.push(S("rect", { x: 240 - w / 2, y: y, width: w, height: 34, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, g));
        TX(g, 240, y + 22, "T" + (i + 1) + "  (÷4 time)", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
        var zw = 150 - i * 18;
        boxes.push(S("rect", { x: 720 - zw / 2, y: y, width: zw, height: 34, rx: 6, fill: "#16202b", stroke: C.teal, "stroke-width": 1.5 }, g));
        TX(g, 720, y + 22, "Z" + (i + 1) + "  (÷4 freq)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        lines.push(S("line", { x1: 320, y1: y + 17, x2: 320, y2: y + 17, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g));
      }
      /* STFT entry */
      S("rect", { x: 620, y: 116, width: 200, height: 26, rx: 6, fill: "#131a22", stroke: C.line }, g);
      TX(g, 720, 134, "STFT w=4096 h=1024", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* sum marker between stacks */
      var sm = TX(g, 480, 310, "Σ", { "font-size": 44, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 336, "dims align → sum", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 356, "→ shared enc/dec layer (k=4)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* decoders + ISTFT */
      S("rect", { x: 150, y: 424, width: 180, height: 30, rx: 6, fill: "#131a22", stroke: C.blue }, g);
      TX(g, 240, 444, "Temporal decoder", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 480, y: 424, width: 180, height: 30, rx: 6, fill: "#131a22", stroke: C.teal }, g);
      TX(g, 570, 444, "Spectral dec → ISTFT", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var out = TX(g, 800, 444, "Σ → waveform loss", { "font-size": 14, fill: C.ink });
      S("line", { x1: 330, y1: 439, x2: 480, y2: 439, stroke: C.line }, g);
      S("line", { x1: 660, y1: 439, x2: 720, y2: 439, stroke: C.line }, g);
      return {
        update: function (t) {
          var e = clamp(t * 1.4, 0, 1), k;
          for (k = 0; k < 5; k++) {
            var lx = lerp(320, 440, e), rx = lerp(640, 520, e);
            lines[k].setAttribute("x1", lx.toFixed(1)); lines[k].setAttribute("x2", rx.toFixed(1));
            lines[k].setAttribute("opacity", (0.25 + 0.75 * e).toFixed(2));
          }
          sm.setAttribute("opacity", (0.2 + 0.8 * e).toFixed(2));
        }
      };
    });

  /* ---- Scene 3: compressed residual branches + local attention ---- */
  step("Inside each encoder layer: residual branches with local attention",
    "Layers 5–6 add a BiLSTM (frames of 200, stride 100) and 4-head local attention with a learned distance penalty β",
    function (g) {
      var i;
      /* layer diagram on the left */
      S("rect", { x: 40, y: 124, width: 380, height: 120, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 58, 150, "Encoder layer i", { "font-size": 14, fill: C.ink });
      S("rect", { x: 70, y: 170, width: 90, height: 44, rx: 6, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 115, 196, "conv k8 s4", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      var b1 = S("rect", { x: 190, y: 162, width: 100, height: 26, rx: 5, fill: "#16202b", stroke: C.orange }, g);
      TX(g, 240, 180, "dilation 1/2, ¼ ch", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
      var b2 = S("rect", { x: 190, y: 196, width: 100, height: 26, rx: 5, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 240, 214, "BiLSTM · attn (5–6)", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 316, y: 170, width: 88, height: 44, rx: 6, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 360, 188, "1×1 ×2 + GLU", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      TX(g, 360, 206, "LayerScale 1e−3", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 160, y1: 192, x2: 190, y2: 175, stroke: C.line }, g);
      S("line", { x1: 160, y1: 192, x2: 190, y2: 209, stroke: C.line }, g);
      S("line", { x1: 290, y1: 175, x2: 316, y2: 192, stroke: C.line }, g);
      S("line", { x1: 290, y1: 209, x2: 316, y2: 192, stroke: C.line }, g);
      TX(g, 58, 234, "LN + GELU; branches stay quiet at init", { "font-size": 12, fill: C.dim });
      /* local attention heat + decay curve on the right */
      TX(g, 500, 134, "Local attention: softmax(Q Kᵀ − Σ βₖ·k·|i−j|)", { "font-size": 15, fill: C.ink });
      var cells = [], prng = mulberry32(23), i2, j2, N = 16;
      for (i2 = 0; i2 < N; i2++) for (j2 = 0; j2 < N; j2++) {
        var d = Math.abs(i2 - j2);
        var op = Math.exp(-d * d / 14) * (0.75 + prng() * 0.25);
        cells.push(S("rect", { x: 500 + j2 * 22, y: 150 + i2 * 15, width: 20, height: 13, rx: 2, fill: C.blue, opacity: 0 }, g));
      }
      TX(g, 948, 300, "decay β learned", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      /* attention curve vs distance */
      var pts = [], dx;
      for (i2 = 0; i2 <= 60; i2++) {
        dx = i2 / 60 * 130;
        pts.push((700 + i2 * 1.6).toFixed(1) + "," + (430 - Math.exp(-i2 / 14) * 90).toFixed(1));
      }
      S("line", { x1: 700, y1: 430, x2: 810, y2: 430, stroke: C.line }, g);
      S("line", { x1: 700, y1: 430, x2: 700, y2: 330, stroke: C.line }, g);
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 700, 452, "distance |i−j|", { "font-size": 12, fill: C.dim });
      TX(g, 620, 330, "weight", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1)), k = 0, r, c2;
          for (r = 0; r < N; r++) for (c2 = 0; c2 < N; c2++) {
            var op = Math.exp(-(r - c2) * (r - c2) / 14) * (0.75 + ((k * 37) % 13) / 52);
            cells[k].setAttribute("opacity", (op * e).toFixed(2));
            k++;
          }
          b1.setAttribute("opacity", (0.3 + 0.7 * clamp(t * 2, 0, 1)).toFixed(2));
          b2.setAttribute("opacity", (0.3 + 0.7 * clamp(t * 2 - 0.4, 0, 1)).toFixed(2));
          var n = Math.floor(61 * e);
          curve.setAttribute("points", pts.slice(0, n).join(" "));
        }
      };
    });

  /* ---- Scene 4: stability tricks and the training ladder ---- */
  step("Stability first, then bag and fine-tune",
    "GroupNorm (4 groups) on innermost layers + SVD penalty + LayerScale 1e−3 · 600 epochs on 30 s samples · realistic remix ≤3 semitones, ≤15% tempo",
    function (g) {
      var i;
      var tricks = [
        ["GroupNorm · 4 groups", "only on innermost encoder/decoder layers 5–6", C.blue],
        ["SVD penalty", "randomized low-rank SVD (Halko et al.) keeps filters tame", C.teal],
        ["LayerScale 1e−3", "residual branches start near-quiet; net stays stable", C.orange]
      ];
      var chips = [];
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 40, y: 116 + i * 58, width: 400, height: 48, rx: 8, fill: "#131a22", stroke: tricks[i][2] }, cg);
        TX(cg, 58, 138 + i * 58, tricks[i][0], { "font-size": 15, "font-weight": 700, fill: tricks[i][2] });
        TX(cg, 58, 157 + i * 58, tricks[i][1], { "font-size": 12, fill: C.dim });
        chips.push(cg);
      }
      /* ladder: single model → fine-tune → bagging (Table 6, all-SDR) */
      var vals = [6.83, 7.11, 7.27], names = ["single model", "+ fine-tune", "+ bagging (4)"], bars = [], labs = [], base = 400, bx = [560, 700, 840], bw = 84;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: bx[i] - bw / 2, y: base, width: bw, height: 0.5, rx: 3, fill: i === 2 ? C.teal : "#3a4a5c" }, g));
        labs.push(S("rect", { x: 0, y: 0, width: 0, height: 0 }, g));
        TX(g, bx[i], base + 22, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 500, y1: base, x2: 920, y2: base, stroke: C.line }, g);
      var endL = TX(g, bx[2], base - 40, "7.27", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 560, 108, "All-SDR on MUSDB (Table 6)", { "font-size": 14, fill: C.sub });
      TX(g, 240, 442, "600", { "font-size": 40, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 240, 468, "epochs · 30 s samples", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e, k;
          for (k = 0; k < 3; k++) chips[k].setAttribute("opacity", clamp(t * 3 - k * 0.5, 0, 1).toFixed(2));
          e = ease(clamp(t * 1.4 - 0.3, 0, 1));
          for (k = 0; k < 3; k++) {
            var h = (vals[k] - 5.6) * 78 * e;
            bars[k].setAttribute("y", (base - h).toFixed(1));
            bars[k].setAttribute("height", Math.max(h, 0.5).toFixed(1));
          }
          endL.setAttribute("y", (base - (vals[2] - 5.6) * 78 * e - 8).toFixed(1));
          endL.setAttribute("opacity", e.toFixed(2));
        }
      };
    });

  /* ---- Scene 5: headline result — 1st at MDX 2021 ---- */
  step("Result: best at the 2021 MDX challenge",
    "MUSDB HQ all-SDR: Hybrid 7.68 vs KUIELAB* 7.47 vs Demucs v2 6.28 · Track A bag (MUSDB-only trained) 7.33 → 1st place",
    function (g) {
      var i;
      var vals = [7.68, 7.47, 6.28], names = ["Hybrid (S+W)", "KUIELAB*", "Demucs v2 (W)"], base = 380, bx = [190, 360, 530], bw = 96, bars = [], endL = [];
      TX(g, 40, 128, "MUSDB HQ SDR (Table 3)", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: bx[i] - bw / 2, y: base, width: bw, height: 0.5, rx: 4, fill: i === 0 ? C.teal : "#3a4a5c" }, g));
        endL.push(TX(g, bx[i], base - 10, vals[i].toFixed(2), { "font-size": 17, "font-weight": 700, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle" }));
        TX(g, bx[i], base + 24, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: base, x2: 640, y2: base, stroke: C.line }, g);
      var medal = TX(g, 760, 200, "1st", { "font-size": 60, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 760, 232, "MDX 2021 · Track A", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 760, 258, "bag 7.33 nSDR", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, label: "+dB vs Demucs v2 (MUSDB)", c: C.teal },
        { x: 480, label: "MOS bleeding, hybrid", c: C.blue },
        { x: 760, label: "MOS bleeding, Demucs v2", c: C.dim }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1)), k, h;
          for (k = 0; k < 3; k++) {
            h = (vals[k] - 4.6) * 68 * e;
            bars[k].setAttribute("y", (base - h).toFixed(1));
            bars[k].setAttribute("height", Math.max(h, 0.5).toFixed(1));
            endL[k].setAttribute("y", (base - h - 8).toFixed(1));
          }
          medal.setAttribute("opacity", (0.2 + 0.8 * ease(clamp(t * 2 - 0.5, 0, 1))).toFixed(2));
          var e2 = ease(clamp(t * 1.2, 0, 1));
          ctr.set(["+" + (1.4 * e2).toFixed(1), (3.04 * e2).toFixed(2), (2.37 * e2).toFixed(2)]);
        }
      };
    });

  /* ---- mount ---- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Hybrid Demucs: Two Views, One Separator", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Défossez · Facebook AI · MDX Workshop 2021 · waveform + spectrogram U-Nets summed layer by layer", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); var api = st.build(g); return { g: g, api: api, caption: st.caption, footer: st.footer }; });
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" + ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" + ".pwa-ctl button:hover{filter:brightness(1.15)}" + ".pwa-ctl button:active{transform:translateY(1px)}" + ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" + ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" + ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div"); bar.className = "pwa-ctl"; root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;"; bar.appendChild(capTx);
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;"; bar.appendChild(indTx);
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();