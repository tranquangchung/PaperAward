/* wav2vec 2.0 (NeurIPS 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wav2vec2-neurips2020.js"></script>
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

  /* ---------- the one-second clip we animate (deterministic) ---------- */
  var NF = 49;                       /* frames per second (paper) */
  var P_START = 0.065, SPAN = 10;    /* masking hyper-parameters (paper) */

  var MASK = (function () {          /* span starts sampled at p = 0.065 */
    var r = mulberry32(28), starts = [], i;
    for (i = 0; i < NF; i++) if (r() < P_START) starts.push(i);
    var masked = [], s, j;
    for (i = 0; i < NF; i++) masked.push(false);
    for (s = 0; s < starts.length; s++)
      for (j = starts[s]; j < Math.min(NF, starts[s] + SPAN); j++) masked[j] = true;
    var nMasked = 0;
    for (i = 0; i < NF; i++) if (masked[i]) nMasked++;
    return { starts: starts, masked: masked, pct: Math.round(100 * nMasked / NF) };
  })();

  var UNITS_ROW = (function () {     /* invented units: short runs of one colour */
    var r = mulberry32(11477), out = [], cur = -1, prev = -1, run = 0, i;
    for (i = 0; i < NF; i++) {
      if (run <= 0) {
        run = 2 + Math.floor(r() * 4);
        do { cur = Math.floor(r() * UNITS.length); } while (cur === prev);
        prev = cur;
      }
      out.push(UNITS[cur]); run--;
    }
    return out;
  })();

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

  /* ---------- shared pieces ---------- */
  function squaresRow(parent, y, size, pitch, x0) {
    var out = [], i, x;
    for (i = 0; i < NF; i++) {
      x = x0 + i * pitch;
      out.push(S("rect", { x: x, y: y, width: size, height: size, rx: 3, fill: C.teal }, parent));
    }
    return out;
  }
  function paintMasked(rects, upto) { /* colour frames 0..upto-1 by MASK */
    for (var i = 0; i < NF; i++)
      rects[i].setAttribute("fill", i < upto && MASK.masked[i] ? C.red : C.teal);
  }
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

  /* ============ scene 1 — waveform ============ */
  step("1 second of audio = 16,000 samples.",
    "1 s × 16,000 samples/s = 16,000 samples per second of audio",
    function (g) {
      S("line", { x1: 40, y1: 240, x2: 920, y2: 240, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x, y;
      for (x = 0; x <= 880; x += 2) {
        y = 240 - waveY(x) * 95;
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + y.toFixed(1);
      }
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      TX(g, 40, 372, "0 s", { "font-size": 15, fill: C.dim });
      TX(g, 920, 372, "1 s", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "samples per second" },
        { x: 480, c: C.teal, label: "seconds drawn so far" },
        { x: 780, c: C.blue, label: "sampling rate" }
      ]);
      return {
        update: function (t) {
          path.setAttribute("stroke-dashoffset", len * (1 - ease(t)));
          /* facts show final values; only the drawn-seconds counter is progressive */
          ctr.set([fmt(16000), (ease(t)).toFixed(1) + " s", "16 kHz"]);
        }
      };
    });

  /* ============ scene 2 — CNN collapses to 49 frames ============ */
  step("The CNN compresses it into 49 frames, ≈20 ms each.",
    "7 temporal conv blocks → 49 frames per second (≈20 ms stride)",
    function (g) {
      var d = "", x, i;
      for (x = 0; x <= 880; x += 4) {
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + (185 - waveY(x) * 32).toFixed(1);
      }
      var wave = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.9 }, g);
      TX(g, 480, 150, "CNN feature encoder", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M480 216 L480 234 M474 228 L480 236 L486 228", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var rects = squaresRow(g, 292, 15, 18, 40);
      for (i = 0; i < NF; i++) rects[i].setAttribute("opacity", 0);
      S("line", { x1: 40, y1: 324, x2: 40 + 4 * 18 + 15, y2: 324, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 40, 348, "≈20 ms each", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "frames per second" },
        { x: 480, c: C.teal, label: "per frame" },
        { x: 780, c: C.blue, label: "conv blocks" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          wave.setAttribute("opacity", 0.9 - 0.55 * e);
          for (i = 0; i < NF; i++) {
            var on = clamp(e * NF - i, 0, 1);
            rects[i].setAttribute("opacity", on);
            var sc = 0.6 + 0.4 * on;
            rects[i].setAttribute("transform",
              "translate(" + (40 + i * 18 + 7.5) * (1 - sc) + " " + (299.5) * (1 - sc) + ") scale(" + sc + ")");
          }
          ctr.set([fmt(49), "≈20 ms", fmt(7)]);
        }
      };
    });

  /* ============ scene 3 — span masking ============ */
  step("Hide ≈49% of frames, in spans that start with p = 0.065 (span 10).",
    "spans of M = 10 start with p = 0.065 → ≈49% of frames masked on average",
    function (g) {
      legend(g, [{ c: C.teal, label: "visible frame" }, { c: C.red, label: "masked — the model must guess it" }], 122);
      var rects = squaresRow(g, 200, 15, 18, 40);
      var ticks = [], s, i;
      for (i = 0; i < MASK.starts.length; i++) {
        s = MASK.starts[i];
        ticks.push(S("path", {
          d: "M" + (40 + s * 18 + 7.5) + " 230 l-5 8 h10 z", fill: C.red, opacity: 0
        }, g));
      }
      TX(g, 40, 282, "each span ≈ 10 frames here; on longer clips the mean span is 14.7 ≈ 299 ms",
        { "font-size": 15, fill: C.dim });
      TX(g, 40, 310, "spans may overlap — a frame is hidden if any of the 10 frames before it started a span",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "of frames masked so far" },
        { x: 480, c: C.orange, label: "span starts drawn" },
        { x: 780, c: C.teal, label: "frames per span" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), nSpans = MASK.starts.length;
          var shown = e * nSpans, k, s, j, upto = 0;
          for (k = 0; k < nSpans; k++) {
            var local = clamp(shown - k, 0, 1);
            ticks[k].setAttribute("opacity", local > 0 ? 1 : 0);
            for (j = MASK.starts[k]; j < Math.min(NF, MASK.starts[k] + SPAN); j++)
              if (local > (j - MASK.starts[k]) / SPAN) upto = Math.max(upto, j + 1);
          }
          paintMasked(rects, upto);
          var nMasked = 0;
          for (i = 0; i < upto; i++) if (MASK.masked[i]) nMasked++;
          ctr.set([Math.round(100 * nMasked / NF) + "%", fmt(Math.min(nSpans, Math.floor(shown + 0.0001)) || (shown > 0 ? 1 : 0)), String(SPAN)]);
        }
      };
    });

  /* ============ scene 4 — quantizer gives every frame a unit ============ */
  step("The quantizer gives every original frame a speech unit — up to 102,400 of them.",
    "product quantization: G = 2 codebooks × V = 320 entries → up to 102,400 units",
    function (g) {
      legend(g, UNITS.map(function (c, i) { return { c: c, label: "unit " + (i + 1) }; }), 122);
      TX(g, 40, 168, "frames (masked ones stay hidden from the Transformer)", { "font-size": 15, fill: C.dim });
      var frames = squaresRow(g, 178, 15, 18, 40);
      paintMasked(frames, NF);
      var units = [], i;
      for (i = 0; i < NF; i++)
        units.push(S("rect", { x: 40 + i * 18, y: 266, width: 15, height: 15, rx: 3, fill: UNITS_ROW[i], opacity: 0 }, g));
      TX(g, 40, 252, "speech units (the palette is invented — colours are ours, not phonemes)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "possible units" },
        { x: 480, c: C.teal, label: "codebooks (G)" },
        { x: 780, c: C.blue, label: "entries each (V)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < NF; i++) units[i].setAttribute("opacity", clamp(e * NF - i, 0, 1));
          ctr.set([fmt(102400), fmt(2), fmt(320)]);
        }
      };
    });

  /* ============ scene 5 — Transformer guesses a hidden frame ============ */
  step("The Transformer guesses a hidden frame from its visible neighbours.",
    "c_t = Transformer(all visible frames) → one guess for the hidden q_t",
    function (g) {
      var W = 25, pitch = 26, size = 22, x0 = (960 - W * pitch) / 2, y = 290, FOC = 12;
      /* focus: masked frame nearest the middle of the clip */
      var focus = 24, best = 1e9, i;
      for (i = 0; i < NF; i++) if (MASK.masked[i] && Math.abs(i - 24) < best) { best = Math.abs(i - 24); focus = i; }
      var rects = [], xi, isMask;
      for (i = 0; i < W; i++) {
        var idx = focus - FOC + i;
        isMask = idx >= 0 && idx < NF && MASK.masked[idx];
        xi = x0 + i * pitch;
        var r = S("rect", {
          x: xi, y: y, width: size, height: size, rx: 4,
          fill: isMask ? C.red : C.teal, opacity: idx < 0 || idx >= NF ? 0.25 : 1
        }, g);
        if (i === FOC) r.setAttribute("stroke", C.ink), r.setAttribute("stroke-width", 2), r.setAttribute("stroke-dasharray", "4 3");
        rects.push(r);
      }
      TX(g, 480, 140, "the context network reads every visible frame, left and right", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var arrows = [], k;
      for (k = 0; k < W; k++) {
        if (k === FOC) continue;
        var idx2 = focus - FOC + k;
        if (idx2 < 0 || idx2 >= NF || MASK.masked[idx2]) continue;
        var ax = x0 + k * pitch + size / 2;
        var tx2 = x0 + FOC * pitch + size / 2;
        var p = S("path", {
          d: "M" + ax + " " + (y - 6) + " Q" + ((ax + tx2) / 2) + " " + (y - 70 - Math.abs(ax - tx2) * 0.18) + " " + tx2 + " " + (y - 4),
          fill: "none", stroke: C.orange, "stroke-width": 1.6
        }, g);
        arrows.push(p);
      }
      TX(g, x0 + FOC * pitch + size / 2, y + size + 26, "hidden frame → 1 guess", { "font-size": 16, fill: C.red, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "hidden frame guessed" },
        { x: 480, c: C.teal, label: "Transformer blocks (Base)" },
        { x: 780, c: C.blue, label: "model dim (Base)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < arrows.length; k++) {
            var L = arrows[k].getTotalLength();
            arrows[k].setAttribute("stroke-dasharray", L);
            arrows[k].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.4 - k * 0.04, 0, 1)));
          }
          ctr.set([fmt(e >= 0.999 ? 1 : 0), fmt(12), fmt(768)]);
        }
      };
    });

  /* ============ scene 6 — pick the true unit from 101 ============ */
  step("Pick the true unit from 101 candidates (toy scores 0.9 / 0.7 / 0.0).",
    "p(true) = e⁹ / (e⁹ + e⁷ + 99·e⁰) ≈ 0.87,  loss = −ln 0.87 ≈ 0.14  (κ = 0.1; scores are toy)",
    function (g) {
      var N = 101, pitch = 8.7, bw = 6, base = 352, hMax = 185;
      var TRUE_SLOT = 37, DIST_SLOT = 12;
      var bars = [], slot, vals = [], i;
      for (i = 0; i < N; i++) { vals.push(i === TRUE_SLOT ? 0.9 : i === DIST_SLOT ? 0.7 : 0.0); }
      /* final order: true first, then the 0.7 distractor, then the rest in place */
      var order = [];
      for (i = 0; i < N; i++) if (i !== TRUE_SLOT && i !== DIST_SLOT) order.push(i);
      order.unshift(DIST_SLOT); order.unshift(TRUE_SLOT);
      var rank = {}; for (i = 0; i < N; i++) rank[order[i]] = i;
      for (i = 0; i < N; i++) {
        bars.push({
          el: S("rect", { x: 40 + i * pitch, y: base, width: bw, height: 0, rx: 2, fill: i === TRUE_SLOT ? C.teal : (i === DIST_SLOT ? C.orange : "#3d4956") }, g),
          x0: 40 + i * pitch, x1: 40 + rank[i] * pitch,
          h: Math.max(8, vals[i] * hMax), isTrue: i === TRUE_SLOT
        });
      }
      S("line", { x1: 40, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var labTrue = TX(g, 0, 0, "true unit · 0.9", { "font-size": 15, fill: C.teal, opacity: 0 });
      var labDist = TX(g, 0, 0, "distractor · 0.7", { "font-size": 15, fill: C.orange, opacity: 0 });
      var labZero = TX(g, 480, 380, "99 distractors · 0.0   (toy numbers)", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "p(true)" },
        { x: 480, c: C.red, label: "loss  −ln p(true)" },
        { x: 780, c: C.orange, label: "candidates" }
      ]);
      return {
        update: function (t) {
          var grow = ease(clamp(t / 0.5, 0, 1));
          var move = ease(clamp((t - 0.55) / 0.4, 0, 1));
          var i2, b, x, h;
          for (i2 = 0; i2 < N; i2++) {
            b = bars[i2];
            h = b.h * grow;
            x = lerp(b.x0, b.x1, move);
            b.el.setAttribute("x", x);
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", base - h);
          }
          var tb = bars[TRUE_SLOT], db = bars[DIST_SLOT];
          labTrue.setAttribute("x", parseFloat(tb.el.getAttribute("x")) - 4);
          labTrue.setAttribute("y", base - tb.h * grow - 8);
          labTrue.setAttribute("opacity", move);
          labDist.setAttribute("x", parseFloat(db.el.getAttribute("x")) + 10);
          labDist.setAttribute("y", base - db.h * grow - 8);
          labDist.setAttribute("opacity", move);
          labZero.setAttribute("opacity", move);
          ctr.set([move > 0 ? "≈0.87" : "—", move > 0 ? "≈" + (-Math.log(0.87)).toFixed(2) : "—", fmt(101)]);
        }
      };
    });

  /* ============ scene 7 — fine-tune on 10 minutes ============ */
  step("Fine-tune with only 10 minutes of labels → 4.8% WER on test-clean.",
    "CTC fine-tune on 10 min of labels → 4.8 / 8.2 WER (clean / other), vs 16.3 / 25.2 before",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 260; x += 4) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (260 - waveY(x * 3.4) * 40).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.8 }, g);
      TX(g, 40, 322, "10 minutes of labelled speech", { "font-size": 15, fill: C.dim });
      S("path", { d: "M320 260 L360 260 M352 254 L362 260 L352 266", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var tiles = [], i, CH = "the quick brown fox|";
      for (i = 0; i < 20; i++) {
        tiles.push(S("rect", { x: 380 + i * 26, y: 246, width: 22, height: 26, rx: 3, fill: "#1a222c", stroke: C.line, opacity: 0 }, g));
        var t2 = TX(g, 380 + i * 26 + 11, 265, CH[i], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
        tiles.push(t2);
      }
      TX(g, 380, 322, "…then CTC spells the transcript, character by character", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "WER · test-clean" },
        { x: 480, c: C.orange, label: "minutes of labels (48 recordings)" },
        { x: 780, c: C.blue, label: "WER · test-other" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < tiles.length; i2 += 2) {
            var on = clamp(e * 22 - i2 / 2, 0, 1);
            tiles[i2].setAttribute("opacity", on);
            tiles[i2 + 1].setAttribute("opacity", on);
          }
          ctr.set(["4.8%", fmt(10), "8.2%"]);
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
    TX(svg, 40, 54, "How wav2vec 2.0 learns to hear", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unlabeled audio only: hide half the frames, guess each hidden unit from 101 choices, then fine-tune.",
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