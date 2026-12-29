/* XLSR — Unsupervised Cross-lingual Representation Learning (Interspeech 2021).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/xlsr-interspeech2021.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15"];

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x, seed) {
    var u = x / 880 + (seed || 0);
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }
  function wavePath(g, x0, y0, w, h, seed) {
    var d = "", x;
    for (x = 0; x <= w; x += 3) {
      d += (x === 0 ? "M" : "L") + (x0 + x) + " " + (y0 - waveY(x * (880 / w), seed) * h).toFixed(1);
    }
    return S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — one encoder, 53 languages ============ */
  step("One encoder listens to audio in 53 languages — French, Russian, Tatar, Swedish…",
    "XLSR-53: 53 languages, ≈56,000 hours of unlabeled speech (CommonVoice + BABEL + MLS)",
    function (g) {
      var langs = [
        { name: "French", h: "353 h", seed: 0.3 },
        { name: "Russian", h: "55 h", seed: 1.7 },
        { name: "Tatar", h: "17 h", seed: 3.1 },
        { name: "Swedish", h: "3 h", seed: 4.9 }
      ];
      var tiles = [], i, w = 190, gap = 26, x0 = 48;
      for (i = 0; i < 4; i++) {
        var x = x0 + i * (w + gap);
        S("rect", { x: x, y: 122, width: w, height: 128, rx: 8, fill: "#121922", stroke: C.line }, g);
        var p = wavePath(g, x + 12, 202, w - 24, 24, langs[i].seed);
        TX(g, x + w / 2, 144, langs[i].name, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + w / 2, 240, langs[i].h + " unlabeled (CommonVoice)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        var ar = S("path", { d: "M" + (x + w / 2) + " 254 L" + (x + w / 2) + " 286 M" + (x + w / 2 - 6) + " 278 L" + (x + w / 2) + " 288 L" + (x + w / 2 + 6) + " 278", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
        tiles.push({ p: p, ar: ar, x: x });
      }
      var box = S("rect", { x: 200, y: 296, width: 560, height: 64, rx: 10, fill: "#152233", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 480, 322, "ONE shared encoder", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 480, 346, "CNN feature encoder + Transformer, same weights for every language", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "languages in pre-training" },
        { x: 480, c: C.teal, label: "unlabeled hours (XLSR-53)" },
        { x: 780, c: C.orange, label: "labelled hours needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var loc = clamp(e * 5 - i, 0, 1);
            tiles[i].p.setAttribute("opacity", loc);
            tiles[i].ar.setAttribute("opacity", clamp(e * 5 - 3.6 - i * 0.1, 0, 1));
          }
          box.setAttribute("opacity", clamp(e * 1.6 - 0.6, 0, 1));
          ctr.set([fmt(53), "~56k", "0"]);
        }
      };
    });

  /* ============ scene 2 — shared product-quantization codebooks ============ */
  step("Every frame, in any language, becomes units from ONE shared codebook.",
    "product quantization: G = 2 codebooks × V = 320 entries → 102,400 possible units, shared by ALL languages",
    function (g) {
      TX(g, 250, 130, "Swedish frames", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 250, 250, "French frames", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var rows = [160, 280], rects = [], r, i;
      var pat = [[0, 2, 4], [1, 3, 5], [2, 0, 3], [4, 1, 2]]; /* same unit pattern from both languages */
      for (r = 0; r < 2; r++)
        for (i = 0; i < 6; i++)
          rects.push(S("rect", { x: 100 + i * 52, y: rows[r], width: 40, height: 40, rx: 6, fill: C.teal, opacity: 0 }, g));
      /* codebook block */
      var cb = S("rect", { x: 452, y: 150, width: 150, height: 170, rx: 10, fill: "#152233", stroke: C.purple, "stroke-width": 1.6, opacity: 0 }, g);
      var cbLines = [];
      cbLines.push(TX(g, 527, 192, "shared", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      cbLines.push(TX(g, 527, 214, "codebooks", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      cbLines.push(TX(g, 527, 244, "G = 2 × V = 320", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      cbLines.push(TX(g, 527, 264, "= 102,400 units", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      cbLines.push(TX(g, 527, 296, "all 53 languages", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* arrows frames -> codebook -> units */
      var arrows = [], j;
      for (r = 0; r < 2; r++)
        for (i = 0; i < 6; i++)
          arrows.push(S("path", {
            d: "M" + (440) + " " + (rows[r] + 20) + " Q 452 " + (rows[r] + 20) + " 460 " + (235 - r * 10),
            stroke: C.line, fill: "none", "stroke-width": 1.4, opacity: 0
          }, g));
      /* units row */
      TX(g, 760, 130, "one unit palette", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var units = [];
      for (i = 0; i < 6; i++)
        units.push(S("rect", { x: 640 + i * 42, y: 215, width: 34, height: 34, rx: 6, fill: UNITS[pat[0][i % 3]], opacity: 0 }, g));
      var note1 = TX(g, 760, 296, "same colour for the same sound,", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 760, 316, "in Swedish and in French", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "possible units" },
        { x: 480, c: C.purple, label: "codebooks (G)" },
        { x: 780, c: C.blue, label: "entries each (V)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 12; i++) {
            rects[i].setAttribute("opacity", clamp(e * 6 - i * 0.4, 0, 1));
            rects[i].setAttribute("fill", clamp(e * 3 - 1.4, 0, 1) > 0 ? C.purple : C.teal);
          }
          var cbOn = clamp(e * 3 - 1, 0, 1);
          cb.setAttribute("opacity", cbOn);
          for (j = 0; j < cbLines.length; j++) cbLines[j].setAttribute("opacity", cbOn);
          for (j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp(e * 3 - 1.8 - j * 0.05, 0, 1));
          for (i = 0; i < 6; i++) {
            units[i].setAttribute("opacity", clamp(e * 3 - 1.9 - i * 0.12, 0, 1));
            units[i].setAttribute("fill", UNITS[pat[0][i % 3]]);
          }
          var nt = clamp(e * 3 - 2.4, 0, 1);
          note1.setAttribute("opacity", nt); note2.setAttribute("opacity", nt);
          ctr.set([fmt(102400), fmt(2), fmt(320)]);
        }
      };
    });

  /* ============ scene 3 — masked contrastive prediction ============ */
  step("Guess each hidden unit from 101 candidates: the true one + 100 distractors.",
    "M = 10 masked steps per update; contrastive loss picks the quantized true unit among K = 100 distractors",
    function (g) {
      var W = 25, pitch = 26, size = 22, x0 = (960 - W * pitch) / 2, y = 150, i;
      var r = mulberry32(7), masked = [], k;
      for (i = 0; i < W; i++) masked.push(r() < 0.4);
      var rects = [];
      for (i = 0; i < W; i++) {
        var rr = S("rect", { x: x0 + i * pitch, y: y, width: size, height: size, rx: 4, fill: masked[i] ? C.red : C.teal, opacity: 0 }, g);
        rects.push(rr);
      }
      TX(g, 480, 128, "Transformer sees the visible frames; ≈10 span-masked positions must be guessed", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* focus a masked frame near the middle */
      var focus = 12;
      for (i = 0; i < W; i++) if (masked[i] && Math.abs(i - 12) < Math.abs(focus - 12)) focus = i;
      rects[focus].setAttribute("stroke", C.ink); rects[focus].setAttribute("stroke-width", 2); rects[focus].setAttribute("stroke-dasharray", "4 3");
      TX(g, x0 + focus * pitch + size / 2, y + size + 24, "hidden frame", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      /* candidate bars: 1 true + 1 strong distractor + 98 zero (toy scores) */
      var N = 101, bp = 8.6, bw = 6, base = 360, hMax = 140;
      var TRUE_S = 37, DIST_S = 12;
      var bars = [];
      for (i = 0; i < N; i++) {
        var v = i === TRUE_S ? 0.9 : i === DIST_S ? 0.7 : 0.0;
        bars.push({
          el: S("rect", { x: 40 + i * bp, y: base, width: bw, height: 0, rx: 2, fill: i === TRUE_S ? C.teal : (i === DIST_S ? C.orange : "#3d4956") }, g),
          h: Math.max(8, v * hMax)
        });
      }
      S("line", { x1: 40, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var lab = TX(g, 40, base + 24, "true unit · 0.9    distractor · 0.7    98 others · 0.0  (toy similarity scores)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "masked positions (M)" },
        { x: 480, c: C.orange, label: "distractors (K)" },
        { x: 780, c: C.teal, label: "candidates per guess" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < W; i2++) rects[i2].setAttribute("opacity", clamp(e * 5 - i2 * 0.1, 0, 1));
          var grow = ease(clamp((t - 0.35) / 0.6, 0, 1));
          for (i2 = 0; i2 < N; i2++) {
            var h = bars[i2].h * grow;
            bars[i2].el.setAttribute("height", h);
            bars[i2].el.setAttribute("y", base - h);
          }
          lab.setAttribute("opacity", grow);
          ctr.set([fmt(10), fmt(100), fmt(101)]);
        }
      };
    });

  /* ============ scene 4 — language sampling p_l ∝ (n_l/N)^α ============ */
  step("Sampling p_l ∝ (n_l/N)^α with α = 0.5 gives rare languages a fair share of batches.",
    "α = 1: French (353 h) eats 44% of batches; α = 0.5: Swedish (3 h) gets a 6× share",
    function (g) {
      var langs = [
        { n: "fr", h: 353 }, { n: "es", h: 168 }, { n: "it", h: 90 }, { n: "ru", h: 55 },
        { n: "zh", h: 50 }, { n: "nl", h: 29 }, { n: "ky", h: 17 }, { n: "tt", h: 17 },
        { n: "tr", h: 11 }, { n: "sv", h: 3 }
      ];
      var base = 380, hMax = 180, maxH = 353;
      var groups = [
        { x0: 150, title: "α = 1  (true proportions)", color: C.blue },
        { x0: 590, title: "α = 0.5  (sqrt, boosted)", color: C.teal }
      ];
      var bars = [], i, gp, j;
      for (gp = 0; gp < 2; gp++) {
        groups[gp].t = TX(g, groups[gp].x0 + 5 * 34, 140, groups[gp].title, { "font-size": 16, fill: groups[gp].color, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        for (i = 0; i < 10; i++) {
          var w = Math.sqrt(langs[i].h / maxH);
          var v = gp === 0 ? langs[i].h / maxH : w;
          var x = groups[gp].x0 + i * 34;
          bars.push({
            el: S("rect", { x: x, y: base, width: 24, height: 0, rx: 3, fill: groups[gp].color, opacity: 0.9 }, g),
            h: Math.max(3, v * hMax),
            lab: TX(g, x + 12, base + 22, langs[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 })
          });
        }
        S("line", { x1: groups[gp].x0 - 10, y1: base, x2: groups[gp].x0 + 330, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      }
      var noteSv = TX(g, 700, 200, "sv: 0.4% → 2.3%", { "font-size": 16, fill: C.orange, "font-weight": 700, opacity: 0 });
      var noteFr = TX(g, 240, 200, "fr: 44.5% → 25.2%", { "font-size": 16, fill: C.orange, "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "languages (CommonVoice)" },
        { x: 480, c: C.teal, label: "α used in the best XLSR" },
        { x: 780, c: C.orange, label: "Swedish batch share ×" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (j = 0; j < bars.length; j++) {
            var loc = clamp(e * 4 - j * 0.08, 0, 1);
            var h = bars[j].h * ease(clamp((t - 0.25) / 0.7, 0, 1));
            bars[j].el.setAttribute("height", h);
            bars[j].el.setAttribute("y", base - h);
            bars[j].el.setAttribute("opacity", loc * 0.9);
            bars[j].lab.setAttribute("opacity", loc);
          }
          groups[0].t.setAttribute("opacity", e); groups[1].t.setAttribute("opacity", e);
          var nn = clamp(e * 2 - 1, 0, 1);
          noteFr.setAttribute("opacity", nn); noteSv.setAttribute("opacity", nn);
          ctr.set([fmt(10), "0.5", "×6"]);
        }
      };
    });

  /* ============ scene 5 — low-resource languages gain most ============ */
  step("With just 1 hour of fine-tuning per language, multilingual pre-training slashes PER.",
    "Swedish 63.6→20.7 · Turkish 44.0→11.2 · Kyrgyz 29.6→8.4 · Tatar 21.4→7.6 (CommonVoice PER)",
    function (g) {
      var data = [
        { n: "Swedish", m: 63.6, x: 20.7 }, { n: "Turkish", m: 44.0, x: 11.2 },
        { n: "Kyrgyz", m: 29.6, x: 8.4 }, { n: "Tatar", m: 21.4, x: 7.6 }
      ];
      var base = 368, hMax = 210, maxV = 63.6, i;
      var bars = [];
      for (i = 0; i < 4; i++) {
        var cx = 180 + i * 210;
        var mEl = S("rect", { x: cx - 52, y: base, width: 44, height: 0, rx: 4, fill: C.red }, g);
        var xEl = S("rect", { x: cx + 6, y: base, width: 44, height: 0, rx: 4, fill: C.teal }, g);
        bars.push({ mEl: mEl, xEl: xEl, mh: data[i].m / maxV * hMax, xh: data[i].x / maxV * hMax });
        TX(g, cx - 30, base + 20, data[i].n, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        var vm = TX(g, cx - 30, base - data[i].m / maxV * hMax - 8, data[i].m.toFixed(1), { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var vx = TX(g, cx + 28, base - data[i].x / maxV * hMax - 8, String(data[i].x), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        bars[i].vm = vm; bars[i].vx = vx;
      }
      S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var leg = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 122, width: 16, height: 16, rx: 3, fill: C.red }, leg);
      TX(leg, 684, 136, "XLSR-Mono (own audio only)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 660, y: 148, width: 16, height: 16, rx: 3, fill: C.teal }, leg);
      TX(leg, 684, 162, "XLSR-10, α = 0.5 (multilingual)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Swedish PER cut (relative)" },
        { x: 480, c: C.teal, label: "Kyrgyz PER cut (relative)" },
        { x: 780, c: C.orange, label: "fine-tune hours per language" }
      ]);
      return {
        update: function (t) {
          var grow = ease(clamp((t - 0.15) / 0.7, 0, 1));
          for (var i = 0; i < 4; i++) {
            var hm = bars[i].mh * grow, hx = bars[i].xh * ease(clamp((t - 0.45) / 0.5, 0, 1));
            bars[i].mEl.setAttribute("height", hm); bars[i].mEl.setAttribute("y", base - hm);
            bars[i].xEl.setAttribute("height", hx); bars[i].xEl.setAttribute("y", base - hx);
            bars[i].vm.setAttribute("opacity", grow); bars[i].vm.setAttribute("y", base - hm - 8);
            bars[i].vx.setAttribute("opacity", hx > 1 ? 1 : 0); bars[i].vx.setAttribute("y", base - hx - 8);
          }
          leg.setAttribute("opacity", clamp(ease(t) * 3 - 1, 0, 1));
          ctr.set(["−67%", "−72%", "1 h"]);
        }
      };
    });

  /* ============ scene 6 — headline: average CommonVoice PER ============ */
  step("Headline: 49% relative PER cut vs monolingual — and XLSR-53 reaches 7.6 average.",
    "CommonVoice 10-language average PER — 1 h labelled audio per language for fine-tuning",
    function (g) {
      var data = [
        { n: "m-CPC", v: 45.8, c: C.dim },
        { n: "XLSR-Mono", v: 26.7, c: C.red },
        { n: "XLSR-Eng", v: 17.9, c: C.orange },
        { n: "XLSR-10 α=1", v: 15.3, c: C.blue },
        { n: "XLSR-10 α=0.5", v: 13.6, c: C.teal },
        { n: "XLSR-53", v: 7.6, c: C.teal }
      ];
      var base = 368, hMax = 210, maxV = 45.8, bw = 96, pitch = 140, x0 = 80, i;
      var bars = [];
      S("line", { x1: 40, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < 6; i++) {
        var x = x0 + i * pitch;
        var el = S("rect", { x: x, y: base, width: bw, height: 0, rx: 5, fill: data[i].c }, g);
        var vv = TX(g, x + bw / 2, base - 12, String(data[i].v), { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
        bars.push({ el: el, vv: vv, h: data[i].v / maxV * hMax, x: x });
        TX(g, x + bw / 2, base + 20, data[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 128, "average phone error rate over 10 CommonVoice languages (lower is better)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var arrow = TX(g, 480, 176, "26.7 → 7.6  =  −72% vs. the monolingual baseline (XLSR-Monolingual avg)", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "monolingual avg PER" },
        { x: 480, c: C.teal, label: "XLSR-53 avg PER" },
        { x: 780, c: C.blue, label: "unlabelled hours used" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var loc = clamp(ease(t) * 7 - i, 0, 1);
            var h = bars[i].h * ease(clamp((t - 0.1 - i * 0.08) / 0.5, 0, 1));
            bars[i].el.setAttribute("height", h);
            bars[i].el.setAttribute("y", base - h);
            bars[i].vv.setAttribute("opacity", loc);
            bars[i].vv.setAttribute("y", base - h - 10);
          }
          arrow.setAttribute("opacity", clamp(ease(t) * 2 - 1, 0, 1));
          ctr.set(["26.7", "7.6", "~56k"]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "XLSR — cross-lingual speech pre-training", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "One model, 53 languages, a shared codebook · Interspeech 2021", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    /* control bar */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();