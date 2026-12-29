/* ht-demucs-icassp2023 — animated explainer for Rouard, Massa & Défossez 2023,
 * "Hybrid Transformers for Music Source Separation" (ICASSP 2023).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/high-level-features-icml2012.js.
 * Usage: <script src="assets/anim/ht-demucs-icassp2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* deterministic pseudo-waveform path, drawn only up to frac of its width */
  function wavePath(x0, x1, cy, amp, seed, frac) {
    var xEnd = x0 + (x1 - x0) * clamp(frac, 0, 1);
    var d = "M" + x0 + " " + cy, x;
    for (x = x0; x <= xEnd; x += 6) {
      var y = cy + Math.sin(x * 0.11 + seed) * amp * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.017 + seed * 3)));
      d += " L" + x + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — one mix in ============ */
  step("Scene 1: one mix in — a song is four stems summed together.",
    "One 44.1 kHz stereo mix = vocals + drums + bass + other summed — the task: undo that sum",
    function (g) {
      TX(g, 40, 122, "a finished song is the SUM of four stems — the model's job is to undo that sum",
        { "font-size": 16, fill: C.sub });
      var stems = [
        { lab: "vocals", c: C.orange, seed: 1.3 },
        { lab: "drums", c: C.teal, seed: 2.7 },
        { lab: "bass", c: C.blue, seed: 4.1 },
        { lab: "other", c: C.purple, seed: 5.9 }
      ];
      var strips = [], i;
      for (i = 0; i < 4; i++) {
        var y = 158 + i * 40;
        strips.push({
          lab: TX(g, 40, y + 5, stems[i].lab, { "font-size": 15, fill: stems[i].c, "font-weight": 700, opacity: 0 }),
          path: S("path", {
            d: wavePath(160, 620, y, 11, stems[i].seed, 1),
            fill: "none", stroke: stems[i].c, "stroke-width": 1.6, opacity: 0
          }, g)
        });
      }
      var eq = TX(g, 100, 360, "=", { "font-size": 30, fill: C.dim, opacity: 0 });
      TX(g, 40, 362, "mix", { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
      var mix = S("path", {
        d: wavePath(160, 900, 350, 20, 3.1, 0),
        fill: "none", stroke: C.ink, "stroke-width": 2.4, opacity: 0
      }, g);
      TX(g, 500, 396, "one waveform — four sounds stacked on top of each other",
        { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "stems summed into the mix" },
        { x: 480, c: C.blue, label: "sample rate (kHz)" },
        { x: 780, c: C.orange, label: "channels" }
      ]);
      var mixTx2 = TX(g, 40, 362, "mix", { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var rev = ease(clamp(t * 2.4, 0, 1));
          for (var i = 0; i < 4; i++) {
            var on = i < rev * 4;
            strips[i].path.setAttribute("opacity", on ? 1 : 0);
            strips[i].lab.setAttribute("opacity", on ? 1 : 0);
          }
          var m = ease(clamp((t - 0.45) * 2.2, 0, 1));
          mix.setAttribute("opacity", m > 0 ? 1 : 0);
          mix.setAttribute("d", wavePath(160, 900, 350, 20, 3.1, m));
          eq.setAttribute("opacity", m > 0.05 ? 1 : 0);
          mixTx2.setAttribute("opacity", m > 0.05 ? 1 : 0);
          ctr.set([String(Math.min(4, Math.ceil(rev * 4))),
            (44.1 * ease(clamp(t * 1.8, 0, 1))).toFixed(1),
            m > 0.5 ? "stereo" : "…"]);
        }
      };
    });

  /* ============ scene 2 — two views of the same audio ============ */
  step("Scene 2: two views of the same audio — waveform and spectrogram.",
    "Two encoders see the same song: raw waveform (1D conv) and STFT spectrogram (2D) — 12.2 s of context",
    function (g) {
      TX(g, 40, 118, "the same mix goes to TWO encoders — each keeps its own natural geometry",
        { "font-size": 16, fill: C.sub });
      S("rect", { x: 60, y: 210, width: 130, height: 110, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      S("path", { d: wavePath(70, 180, 265, 30, 3.1, 1), fill: "none", stroke: C.ink, "stroke-width": 1.8 }, g);
      TX(g, 125, 342, "one mix", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ar1 = S("path", { d: "M195 245 C 245 245 250 185 295 185", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ar2 = S("path", { d: "M195 285 C 245 285 250 326 295 326", fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      /* waveform view */
      S("rect", { x: 300, y: 140, width: 330, height: 90, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 465, 164, "waveform view — 1D", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var wline = S("path", { d: wavePath(315, 615, 198, 22, 2.2, 0), fill: "none", stroke: C.ink, "stroke-width": 1.5 }, g);
      TX(g, 300, 252, "raw samples · 1D convolutions", { "font-size": 14, fill: C.sub });
      /* spectrogram view */
      S("rect", { x: 300, y: 270, width: 330, height: 112, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 465, 292, "spectrogram view — 2D STFT", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var rnd = mulberry32(44100), cells = [], r, c;
      for (r = 0; r < 6; r++) for (c = 0; c < 22; c++) {
        var v = rnd();
        cells.push({
          rect: S("rect", { x: 312 + c * 14, y: 300 + r * 12, width: 12, height: 11, rx: 2, fill: C.blue, opacity: 0 }, g),
          v: v, r: r
        });
      }
      TX(g, 300, 400, "frequency (rows) × time (columns) · 2D convolutions", { "font-size": 14, fill: C.dim });
      TX(g, 680, 175, "why both?", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 680, 200, "waveform: exact phase & timing", { "font-size": 14, fill: C.sub });
      TX(g, 680, 222, "spectrogram: clean harmonic structure", { "font-size": 14, fill: C.sub });
      TX(g, 680, 258, "each stem lives better in one of the two —", { "font-size": 14, fill: C.dim });
      TX(g, 680, 278, "so the model keeps both.", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "views of the same mix" },
        { x: 480, c: C.blue, label: "training context (s)" },
        { x: 780, c: C.orange, label: "sample rate (kHz)" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp((t - 0.1) * 2.2, 0, 1));
          ar1.setAttribute("opacity", a); ar2.setAttribute("opacity", a);
          var w = ease(clamp((t - 0.3) * 2, 0, 1));
          wline.setAttribute("d", wavePath(315, 615, 198, 22, 2.2, w));
          var rows = ease(clamp((t - 0.35) * 2, 0, 1)) * 6;
          for (var i = 0; i < cells.length; i++) {
            cells[i].rect.setAttribute("opacity", cells[i].r < rows ? 0.15 + 0.75 * cells[i].v : 0);
          }
          ctr.set([a > 0.9 ? "2" : String(Math.ceil(a * 2)),
            (12.2 * ease(clamp(t * 1.7, 0, 1))).toFixed(1), "44.1"]);
        }
      };
    });

  /* ============ scene 3 — self-attention inside each view ============ */
  step("Scene 3: self-attention inside each view.",
    "Inside each view: self-attention over its own frames — depth 5, dim 384, 8 heads, interleaved with conv layers",
    function (g) {
      TX(g, 40, 118, "each encoder = U-Net conv layers + a depth-5 transformer: tokens attend to their OWN view",
        { "font-size": 16, fill: C.sub });
      function panel(px, title, col) {
        S("rect", { x: px, y: 150, width: 400, height: 190, rx: 12, fill: "#141b23", stroke: col, "stroke-width": 2 }, g);
        TX(g, px + 200, 180, title, { "font-size": 16, fill: col, "text-anchor": "middle", "font-weight": 700 });
        for (var i = 0; i < 9; i++) {
          S("circle", { cx: px + 40 + i * 40, cy: 280, r: 9, fill: col, opacity: 0.85 }, g);
        }
        TX(g, px + 200, 320, "tokens of one view", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      panel(60, "waveform encoder", C.teal);
      panel(500, "spectrogram encoder", C.blue);
      function mkArc(px, pair, col) {
        var x1 = px + 40 + pair[0] * 40, x2 = px + 40 + pair[1] * 40;
        var h = 26 + (pair[1] - pair[0]) * 9;
        return S("path", {
          d: "M" + x1 + " 272 Q " + ((x1 + x2) / 2) + " " + (272 - h) + " " + x2 + " 272",
          fill: "none", stroke: col, "stroke-width": 2, opacity: 0
        }, g);
      }
      var pairs = [[0, 4], [1, 7], [2, 5], [3, 8], [0, 8], [2, 6]], arcs = [], i;
      for (i = 0; i < pairs.length; i++) {
        arcs.push(mkArc(60, pairs[i], C.teal));
        arcs.push(mkArc(500, pairs[i], C.blue));
      }
      TX(g, 60, 380, "conv ↔ self-attention, repeated · Layer Scale ε = 1e-4 keeps training stable",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "transformer depth" },
        { x: 480, c: C.blue, label: "model dimension" },
        { x: 780, c: C.orange, label: "attention heads" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < arcs.length; i++) {
            var on = t > 0.15 + i * 0.05;
            arcs[i].setAttribute("opacity", on ? 0.45 + 0.45 * Math.abs(Math.sin(t * 9 + i)) : 0);
          }
          var pv = ease(clamp(t * 1.6, 0, 1));
          ctr.set([String(Math.min(5, Math.ceil(pv * 5))), String(Math.min(384, Math.round(384 * pv))),
            String(Math.min(8, Math.ceil(pv * 8)))]);
        }
      };
    });

  /* ============ scene 4 — cross-attention between the views ============ */
  step("Scene 4: cross-attention between the two views.",
    "Cross-attention: queries from one view, keys and values from the other — the two domains exchange information",
    function (g) {
      TX(g, 40, 118, "the missing link — queries from one view attend to keys/values of the OTHER view",
        { "font-size": 16, fill: C.sub });
      var L = [], R = [], i;
      for (i = 0; i < 8; i++) {
        L.push(S("circle", { cx: 220, cy: 155 + i * 32, r: 8, fill: C.teal }, g));
        R.push(S("circle", { cx: 740, cy: 155 + i * 32, r: 8, fill: C.blue }, g));
      }
      TX(g, 220, 405, "waveform tokens (time)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 740, 405, "spectrogram tokens (freq)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 480, 134, "cross-attention — every line: one query looking at one key",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rnd = mulberry32(90210), lines = [];
      var pairs = [[0, 3], [1, 6], [2, 1], [3, 7], [4, 2], [5, 5], [6, 0], [7, 4], [0, 7], [3, 2], [5, 1], [6, 6]];
      for (i = 0; i < pairs.length; i++) {
        lines.push(S("line", {
          x1: 230, y1: 155 + pairs[i][0] * 32, x2: 730, y2: 155 + pairs[i][1] * 32,
          stroke: C.purple, "stroke-width": 0.6 + 2.4 * rnd(), opacity: 0
        }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cross-domain encoder layers" },
        { x: 480, c: C.purple, label: "attention heads" },
        { x: 780, c: C.blue, label: "directions of attention" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < lines.length; i++) {
            var on = t > 0.12 + i * 0.055;
            lines[i].setAttribute("opacity", on ? 0.35 + 0.5 * Math.abs(Math.sin(t * 8 + i * 1.7)) : 0);
          }
          var pv = ease(clamp(t * 1.6, 0, 1));
          ctr.set([String(Math.min(5, Math.ceil(pv * 5))), String(Math.min(8, Math.ceil(pv * 8))),
            pv > 0.6 ? "2" : "1"]);
        }
      };
    });

  /* ============ scene 5 — sparse attention keeps 10% ============ */
  step("Scene 5: sparse attention keeps 10% of the scores.",
    "Sparse attention keeps only the top 10% of softmax scores (32 LSH rounds × 4 buckets) — 12.2 s of context now fits",
    function (g) {
      TX(g, 40, 118, "full attention is dense — so keep only the top 10% of scores and drop the rest",
        { "font-size": 16, fill: C.sub });
      var rnd = mulberry32(777), i, vals = [];
      for (i = 0; i < 128; i++) vals.push(rnd());
      var order = vals.map(function (v, idx) { return [v, idx]; })
        .sort(function (a, b) { return b[0] - a[0]; });
      var keep = {};
      for (i = 0; i < 13; i++) keep[order[i][1]] = true;
      var cells = [];
      for (var r = 0; r < 8; r++) for (var c = 0; c < 16; c++) {
        i = r * 16 + c;
        cells.push({
          rect: S("rect", {
            x: 80 + c * 50, y: 150 + r * 30, width: 44, height: 24, rx: 4,
            fill: keep[i] ? C.teal : C.grey, opacity: 0
          }, g),
          keep: !!keep[i], v: vals[i]
        });
      }
      TX(g, 80, 402, "teal = kept after softmax sparsification · grey = dropped — 90% of the scores vanish",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "scores kept" },
        { x: 480, c: C.blue, label: "LSH rounds (4 buckets each)" },
        { x: 780, c: C.teal, label: "training context (s)" }
      ]);
      return {
        update: function (t) {
          var show = ease(clamp(t * 2.2, 0, 1));
          var sp = ease(clamp((t - 0.35) * 1.7, 0, 1));
          for (var i = 0; i < cells.length; i++) {
            var cl = cells[i];
            var base = (i / cells.length) < show ? 1 : 0;
            cl.rect.setAttribute("opacity", base * (cl.keep ? 0.9 : 0.55 - 0.47 * sp));
          }
          ctr.set([Math.round(100 - 90 * sp) + "%", String(Math.round(32 * ease(clamp(t * 1.6, 0, 1)))),
            (12.2 * ease(clamp(t * 1.6, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ scene 6 — fine-tune per source ============ */
  step("Scene 6: fine-tune per source.",
    "After pretraining on 800 songs, each of the 4 sources gets its own fine-tune pass — 50 epochs at lr 1e-4",
    function (g) {
      TX(g, 40, 122, "pretraining mixes all sources — then each source gets a dedicated fine-tune",
        { "font-size": 16, fill: C.sub });
      var srcs = [
        { lab: "vocals", c: C.orange }, { lab: "drums", c: C.teal },
        { lab: "bass", c: C.blue }, { lab: "other", c: C.purple }
      ];
      var cards = [], i;
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 220, y = 160;
        S("rect", { x: x, y: y, width: 200, height: 170, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 100, y + 34, srcs[i].lab, { "font-size": 18, fill: srcs[i].c, "text-anchor": "middle", "font-weight": 700 });
        S("rect", { x: x + 20, y: y + 66, width: 160, height: 12, rx: 6, fill: C.grey }, g);
        var fill = S("rect", { x: x + 20, y: y + 66, width: 0, height: 12, rx: 6, fill: srcs[i].c }, g);
        var ep = TX(g, x + 100, y + 104, "0 / 50 epochs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        var chk = TX(g, x + 100, y + 146, "✓ fine-tuned", { "font-size": 16, fill: srcs[i].c, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        cards.push({ fill: fill, ep: ep, chk: chk, w: 160 });
      }
      TX(g, 40, 380, "no remixing, no repitching, no rescaling during fine-tune — grad clip L2 norm 5, weight decay 0.05",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "fine-tune epochs" },
        { x: 480, c: C.blue, label: "learning rate" },
        { x: 780, c: C.teal, label: "sources fine-tuned" }
      ]);
      return {
        update: function (t) {
          var done = 0;
          for (var i = 0; i < 4; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.13) * 2.1, 0, 1));
            cards[i].fill.setAttribute("width", cards[i].w * p);
            cards[i].ep.textContent = Math.round(50 * p) + " / 50 epochs";
            var fin = p >= 1;
            cards[i].chk.setAttribute("opacity", fin ? 1 : 0);
            if (fin) done++;
          }
          ctr.set([String(Math.round(50 * ease(clamp(t * 1.5, 0, 1)))), "1e-4", String(done)]);
        }
      };
    });

  /* ============ scene 7 — headline result ============ */
  step("Scene 7: headline — 9.20 dB SDR, best on MUSDB with extra data.",
    "MUSDB Test (All): Hybrid Demucs 8.34 → HT Demucs 8.80 → fine-tuned 9.00 → sparse fine-tuned 9.20 dB SDR",
    function (g) {
      TX(g, 40, 122, "MUSDB test — average SDR, all stems (Table 1)",
        { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var L = [
        { v: 8.34, lab: "Hybrid 800", c: C.grey }, { v: 8.80, lab: "HT Demucs", c: C.blue },
        { v: 9.00, lab: "+ fine-tune", c: C.purple }, { v: 9.20, lab: "sparse + fine-tune", c: C.teal }
      ];
      var base = 408, bars = [], i;
      for (i = 0; i < 4; i++) {
        var x = 70 + i * 108, h = (L[i].v - 7.8) * 110;
        bars.push({
          rect: S("rect", { x: x, y: base, width: 64, height: 0, rx: 4, fill: L[i].c }, g),
          tx: TX(g, x + 32, base, L[i].v.toFixed(2), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          h: h
        });
        TX(g, x + 32, base + 20, L[i].lab, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 500, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 560, 122, "final sparse model, per stem (dB)",
        { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var R = [
        { v: 10.83, lab: "drums", c: C.teal }, { v: 10.47, lab: "bass", c: C.blue },
        { v: 9.37, lab: "vocals", c: C.orange }, { v: 6.41, lab: "other", c: C.purple }
      ];
      var rbs = [];
      for (i = 0; i < 4; i++) {
        var rx = 560 + i * 92, rh = (R[i].v - 5) * 24;
        rbs.push({
          rect: S("rect", { x: rx, y: base, width: 56, height: 0, rx: 4, fill: R[i].c }, g),
          tx: TX(g, rx + 28, base, R[i].v.toFixed(2), { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          h: rh
        });
        TX(g, rx + 28, base + 20, R[i].lab, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 545, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 148, width: 350, height: 44, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, card);
      TX(card, 735, 176, "9.20 dB — best average on MUSDB with extra data",
        { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var gr = ease(clamp(t * 2 - i * 0.1, 0, 1));
            bars[i].rect.setAttribute("height", bars[i].h * gr);
            bars[i].rect.setAttribute("y", base - bars[i].h * gr);
            bars[i].tx.setAttribute("y", base - bars[i].h * gr - 8);
            bars[i].tx.setAttribute("opacity", gr > 0.95 ? 1 : 0);
          }
          for (var j = 0; j < rbs.length; j++) {
            var g2 = ease(clamp(t * 2 - 0.35 - j * 0.1, 0, 1));
            rbs[j].rect.setAttribute("height", rbs[j].h * g2);
            rbs[j].rect.setAttribute("y", base - rbs[j].h * g2);
            rbs[j].tx.setAttribute("y", base - rbs[j].h * g2 - 8);
            rbs[j].tx.setAttribute("opacity", g2 > 0.95 ? 1 : 0);
          }
          card.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HT Demucs — separating music in two domains", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hybrid Transformers for Music Source Separation · Meta AI · ICASSP 2023 — one mix in, four stems out",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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