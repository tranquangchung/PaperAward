/* AST — Audio Spectrogram Transformer (Interspeech 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ast-interspeech2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- a deterministic "spectrogram-like" field ---------- */
  var SPEC = (function () {
    var r = mulberry32(2021), grid = [], R = 14, Cc = 55, rr, cc, v;
    for (rr = 0; rr < R; rr++) {
      var row = [];
      for (cc = 0; cc < Cc; cc++) {
        v = 0.45 + 0.35 * Math.sin(cc * 0.42 + rr * 0.9) + 0.25 * Math.sin(cc * 0.13 - rr * 0.3);
        v = clamp(v * 0.75 + r() * 0.35, 0, 1);
        row.push(v);
      }
      grid.push(row);
    }
    return { rows: R, cols: Cc, val: grid };
  })();
  /* dark → deep blue → teal → orange colormap */
  var STOPS = [[13, 20, 28], [22, 72, 98], [45, 212, 167], [245, 166, 35]];
  function melColor(v) {
    var x = clamp(v, 0, 1) * (STOPS.length - 1), i = Math.floor(x), f = x - i;
    if (i >= STOPS.length - 1) i = STOPS.length - 2;
    var a = STOPS[i], b = STOPS[i + 1];
    return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")";
  }
  function specGrid(parent, x0, y0, cw, ch) {
    var cells = [], rr, cc, rect;
    for (rr = 0; rr < SPEC.rows; rr++) {
      for (cc = 0; cc < SPEC.cols; cc++) {
        rect = S("rect", {
          x: x0 + cc * cw, y: y0 + rr * ch, width: cw + 0.6, height: ch + 0.6,
          fill: melColor(SPEC.val[rr][cc])
        }, parent);
        cells.push(rect);
      }
    }
    return cells;
  }
  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — waveform → 128 × 100t log-Mel spectrogram ============ */
  step("10 s of audio becomes a 128-bin log-Mel spectrogram, one frame every 10 ms.",
    "25 ms Hamming window every 10 ms → 128 × 100t features; at t = 10 s that is 128 × 1,000",
    function (g) {
      S("line", { x1: 40, y1: 170, x2: 920, y2: 170, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 880; x += 2) {
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + (170 - waveY(x) * 42).toFixed(1);
      }
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      TX(g, 40, 128, "waveform (16 kHz)", { "font-size": 15, fill: C.dim });
      S("path", { d: "M480 224 L480 244 M474 238 L480 246 L486 238", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 500, 240, "25 ms Hamming window, hop 10 ms", { "font-size": 15, fill: C.sub });
      var cells = specGrid(g, 40, 268, 16, 9);
      TX(g, 920, 262, "128 log-Mel bins ↑ (schematic)", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frequency bins" },
        { x: 480, c: C.orange, label: "hop size" },
        { x: 780, c: C.blue, label: "frames at t = 10 s" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * SPEC.rows * SPEC.cols);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < n ? 1 : 0.07);
          ctr.set(["128", "10 ms", fmt(Math.round(e * 1000))]);
        }
      };
    });

  /* ============ scene 2 — split into overlapping 16×16 patches ============ */
  step("Cut the spectrogram into 16×16 patches that overlap neighbours by 6.",
    "overlap 6 → stride 10 in time and frequency; the 10 s clip yields 1,212 patches (Table 5)",
    function (g) {
      var cells = specGrid(g, 40, 150, 16, 11);
      var winW = 16 * 16, winH = 12 * 11, xs = [40, 40 + 160, 40 + 320, 40 + 480], wins = [], i;
      for (i = 0; i < xs.length; i++) {
        wins.push(S("rect", {
          x: xs[i], y: 150 + (i % 2) * 22, width: winW, height: winH, rx: 3,
          fill: "rgba(45,212,167,0.10)", stroke: C.orange, "stroke-width": 2.5, opacity: 0
        }, g));
      }
      TX(g, 40, 330, "stride 10 = patch 16 − overlap 6, so no event is chopped between patches", { "font-size": 16, fill: C.sub });
      TX(g, 40, 358, "the sequence is not in temporal order — a positional embedding is added next", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "patch size (bins × frames)" },
        { x: 480, c: C.orange, label: "overlap" },
        { x: 780, c: C.blue, label: "patches in a 10 s clip" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < wins.length; i++)
            wins[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          ctr.set(["16×16", String(6), fmt(Math.min(1212, Math.round(e * 1212)))]);
        }
      };
    });

  /* ============ scene 3 — linear patch embedding + position + [CLS] ============ */
  step("One linear layer maps each flat patch to a 768-d vector; add position, prepend [CLS].",
    "16×16 = 256 values → linear projection → 768-d embedding + positional embedding + one [CLS] token",
    function (g) {
      var i;
      TX(g, 40, 140, "each 16×16 patch, flattened", { "font-size": 16, fill: C.sub });
      var patches = [];
      for (i = 0; i < 6; i++) {
        patches.push(S("rect", {
          x: 40 + i * 62, y: 156, width: 52, height: 52, rx: 4,
          fill: melColor(SPEC.val[2][i * 8 + 3]), stroke: C.line, "stroke-width": 1
        }, g));
      }
      TX(g, 40, 236, "…×1,212, each a flat 256-vector", { "font-size": 15, fill: C.dim });
      S("path", { d: "M450 182 L510 182 M502 176 L512 182 L502 188", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var box = S("rect", { x: 520, y: 152, width: 190, height: 60, rx: 8, fill: "#1a222c", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var boxL = TX(g, 615, 178, "linear projection", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var boxT = TX(g, 615, 200, "256 → 768", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var emb = [], embTx = [], posTx = [], y2 = 296;
      TX(g, 40, y2 - 14, "[CLS] + patch embeddings + positional embeddings, all 768-d", { "font-size": 15, fill: C.dim });
      for (i = 0; i < 8; i++) {
        var isCls = i === 0;
        emb.push(S("rect", {
          x: 40 + i * 56, y: y2, width: 46, height: 46, rx: 5,
          fill: isCls ? "#3a2f14" : "#12303a", stroke: isCls ? C.orange : C.teal, "stroke-width": 1.5, opacity: 0
        }, g));
        embTx.push(TX(g, 40 + i * 56 + 23, y2 + 29, isCls ? "[CLS]" : "p" + i, {
          "font-size": 15, fill: isCls ? C.orange : C.ink, "text-anchor": "middle", opacity: 0
        }));
        if (i > 0) posTx.push(TX(g, 40 + i * 56 + 23, y2 + 68, "+ pos", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "patch embedding dim" },
        { x: 480, c: C.orange, label: "layers per patch (just one Linear)" },
        { x: 780, c: C.blue, label: "tokens after prepending [CLS]" }
      ]);
      var fades = [box, boxL, boxT], k;
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < fades.length; k++) fades[k].setAttribute("opacity", clamp(e * 3, 0, 1));
          for (k = 0; k < emb.length; k++) {
            var on = clamp(e * 2.2 - 0.6 - k * 0.08, 0, 1);
            emb[k].setAttribute("opacity", on);
            embTx[k].setAttribute("opacity", on);
          }
          for (k = 0; k < posTx.length; k++)
            posTx[k].setAttribute("opacity", clamp(e * 2.2 - 0.75 - k * 0.08, 0, 1));
          ctr.set(["768", String(1), fmt(1213)]);
        }
      };
    });

  /* ============ scene 4 — an unmodified 12-layer Transformer encoder ============ */
  step("Twelve vanilla Transformer layers mix all patches — then [CLS] speaks.",
    "encoder only, no modification: 768-d, 12 layers, 12 heads; the [CLS] output feeds the classifier",
    function (g) {
      var i, y0 = 350, n = 9;
      var toks = [];
      for (i = 0; i < n; i++) {
        toks.push(S("rect", {
          x: 60 + i * 94, y: y0, width: 76, height: 40, rx: 6,
          fill: i === 0 ? "#3a2f14" : "#12303a", stroke: i === 0 ? C.orange : C.teal, "stroke-width": 1.5
        }, g));
        TX(g, 98 + i * 94, y0 + 26, i === 0 ? "[CLS]" : "p" + (i - 1), {
          "font-size": 15, fill: i === 0 ? C.orange : C.ink, "text-anchor": "middle"
        });
      }
      var layers = [];
      for (i = 0; i < 12; i++) {
        layers.push(S("rect", {
          x: 60, y: y0 - 40 - i * 18, width: 822, height: 13, rx: 4,
          fill: "#1a222c", stroke: C.line, "stroke-width": 1, opacity: 0
        }, g));
      }
      TX(g, 471, y0 - 40 - 11 * 18 - 14, "12 × [ self-attention + MLP ]  ·  768-d  ·  12 heads  ·  unmodified", {
        "font-size": 16, fill: C.sub, "text-anchor": "middle"
      });
      var arcs = [];
      for (i = 0; i < n - 1; i++) {
        arcs.push(S("path", {
          d: "M" + (98 + i * 94) + " " + (y0 - 6) + " Q" + (98 + (i + 0.5) * 94) + " " + (y0 - 34) + " " + (98 + (i + 1) * 94) + " " + (y0 - 6),
          fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0
        }, g));
      }
      TX(g, 40, y0 + 74, "every patch attends to every other patch — no convolution anywhere", { "font-size": 16, fill: C.sub });
      var clsOut = S("rect", { x: 380, y: 96, width: 200, height: 44, rx: 8, fill: "#3a2f14", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var clsTx = TX(g, 480, 124, "[CLS] → classifier", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "encoder layers" },
        { x: 480, c: C.orange, label: "attention heads" },
        { x: 780, c: C.blue, label: "convolutional layers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < layers.length; i2++) layers[i2].setAttribute("opacity", clamp(e * 14 - i2, 0, 1));
          for (i2 = 0; i2 < arcs.length; i2++) arcs[i2].setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          var pop = clamp((e - 0.75) / 0.25, 0, 1);
          clsOut.setAttribute("opacity", pop); clsTx.setAttribute("opacity", pop);
          ctr.set([String(12), String(12), String(0)]);
        }
      };
    });

  /* ============ scene 5 — 527 sigmoids, multi-label ============ */
  step("Not one softmax over classes: 527 independent sigmoids + binary cross-entropy.",
    "AudioSet has 527 classes; a clip can hold several at once — each logit gets its own sigmoid and BCE loss",
    function (g) {
      var i;
      var labels = ["Speech", "Music", "Dog", "Rain", "Thunder", "Bird", "Alarm", "…×527"];
      var scores = [0.93, 0.88, 0.61, 0.44, 0.12, 0.77, 0.05, 0.31];
      var bars = [];
      for (i = 0; i < labels.length; i++) {
        var y = 150 + i * 30;
        TX(g, 40, y + 15, labels[i], { "font-size": 15, fill: C.sub });
        var track = S("rect", { x: 200, y: y, width: 320, height: 20, rx: 4, fill: "#161d26", stroke: C.line, "stroke-width": 1 }, g);
        bars.push(S("rect", { x: 200, y: y, width: 0, height: 20, rx: 4, fill: scores[i] > 0.5 ? C.teal : C.dim, opacity: 0.9 }, g));
      }
      S("line", { x1: 360, y1: 146, x2: 360, y2: 150 + 7 * 30 + 8, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 360, 136, "threshold 0.5", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var sig = S("text", { x: 560, y: 190, "font-size": 26, fill: C.teal, "font-weight": 700 }, g);
      sig.textContent = "σ(x) = 1 / (1 + e⁻ˣ)";
      TX(g, 560, 226, "applied to each of 527 logits independently", { "font-size": 14, fill: C.sub });
      TX(g, 560, 258, "loss: binary cross-entropy per class", { "font-size": 14, fill: C.sub });
      TX(g, 560, 290, "(illustrative scores, not model output)", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "output classes" },
        { x: 480, c: C.orange, label: "softmaxes" },
        { x: 780, c: C.blue, label: "sigmoids" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), w;
          for (i = 0; i < bars.length; i++) {
            w = 320 * scores[i] * clamp(e * 2 - i * 0.08, 0, 1);
            bars[i].setAttribute("width", w.toFixed(1));
          }
          ctr.set([String(527), String(0), String(527)]);
        }
      };
    });

  /* ============ scene 6 — headline: AudioSet full-evaluation mAP ============ */
  step("On AudioSet full evaluation, one AST beats the best CNN ensembles — with far fewer runs.",
    "Table 1 · full evaluation, mAP · AST is a single model trained 5 epochs; PSLA-M is 10 models × 30 epochs",
    function (g) {
      var i;
      var data = [
        { name: "PSLA single", val: 0.444, models: "1 model", ep: 30, col: C.dim },
        { name: "PSLA Ens-M", val: 0.474, models: "10 models", ep: 30, col: C.sub },
        { name: "AST single", val: 0.459, models: "1 model", ep: 5, col: C.teal },
        { name: "AST Ens-M", val: 0.485, models: "6 models", ep: 5, col: C.orange }
      ];
      var x0 = 140, base = 400, maxH = 250, maxV = 0.55;
      var bars = [], vTxs = [];
      S("line", { x1: x0 - 20, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < data.length; i++) {
        var bx = x0 + 60 + i * 190, bw = 90;
        bars.push(S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: data[i].col }, g));
        vTxs.push(TX(g, bx + bw / 2, base - 10, data[i].val.toFixed(3), { "font-size": 22, fill: data[i].col, "text-anchor": "middle", "font-weight": 800 }));
        TX(g, bx + bw / 2, base + 26, data[i].name, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(g, bx + bw / 2, base + 48, data[i].models + " × " + data[i].ep + " ep", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var win = TX(g, 480, 470, "AST Ens-M: 0.485 mAP — best on AudioSet full eval (Table 1)",
        { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      win.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), h, p;
          for (i = 0; i < bars.length; i++) {
            p = clamp(e * 1.6 - i * 0.15, 0, 1);
            h = maxH * (data[i].val / maxV) * p;
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (base - h).toFixed(1));
            vTxs[i].setAttribute("y", (base - h - 10).toFixed(1));
          }
          win.setAttribute("opacity", clamp(e * 1.8 - 0.9, 0, 1));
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
    TX(svg, 40, 54, "How the Audio Spectrogram Transformer works", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ViT for audio, unmodified: overlapping 16×16 spectrogram patches, plain Transformer encoder, 527 sigmoids — pre-trained on ImageNet.",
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