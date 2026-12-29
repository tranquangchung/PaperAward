/* VALL-E 2: Neural Codec Language Models are Human Parity Zero-Shot TTS (Chen et al., arXiv 2024, arXiv 2406.05370)
   6 scenes: WER robustness, grouped codes, repetition-aware sampling, subjective parity, VCTK, headline. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* S1 — why VALL-E decoding fails; WER evidence */
  step("VALL-E's samplers fail on hard sentences: random sampling drifts, small top-p loops. Grouped codes + RAS cut WER from 2.3 to 1.5 on LibriSpeech 3s prefixes.",
    "Source: Table 1, single sampling. WER of ground-truth audio shown as the reference line.",
    function (g) {
      heading(g, "Robustness: WER before and after the decoding fix");
      TX(g, 70, 150, "3s prefix as prompt (single sampling)", { "font-size": 13, fill: C.dim });
      var w1 = hbar(g, 70, 170, 280, 20, C.red, "VALL-E 1", "2.3");
      var w2 = hbar(g, 70, 204, 280, 20, C.teal, "VALL-E 2 x1", "1.6");
      var w3 = hbar(g, 70, 238, 280, 20, C.teal, "VALL-E 2 x2", "1.5");
      var w4 = hbar(g, 70, 272, 280, 20, C.sub, "GroundTruth", "1.6");
      TX(g, 70, 316, "reference utterance as prompt", { "font-size": 13, fill: C.dim });
      var r1 = hbar(g, 70, 332, 280, 20, C.red, "VALL-E 1", "3.1");
      var r2 = hbar(g, 70, 366, 280, 20, C.teal, "VALL-E 2 x1", "1.5");
      var r3 = hbar(g, 70, 400, 280, 20, C.teal, "VALL-E 2 x2", "1.5");
      var r4 = hbar(g, 70, 434, 280, 20, C.sub, "GroundTruth", "1.6");
      card(g, 470, 160, 440, 120, C.orange, "Why VALL-E's decoding fails", [
        "random sampling: drifts into silence or repeats",
        "nucleus with small top-p: can loop forever",
        "grouped codes divide AR length by G"
      ]);
      card(g, 470, 300, 440, 100, C.teal, "Human parity claim", [
        "first system above ground truth on WER,",
        "DNSMOS, SMOS and CMOS (Fig 1)"
      ]);
      return {
        update: function (tt) {
          w1.set(2.3 / 3.5 * Math.min(1, tt / 0.2), tt > 0.05);
          w2.set(1.6 / 3.5 * Math.min(1, (tt - 0.1) / 0.2), tt > 0.15);
          w3.set(1.5 / 3.5 * Math.min(1, (tt - 0.2) / 0.2), tt > 0.25);
          w4.set(1.6 / 3.5 * Math.min(1, (tt - 0.3) / 0.2), tt > 0.35);
          r1.set(3.1 / 3.5 * Math.min(1, (tt - 0.45) / 0.15), tt > 0.5);
          r2.set(1.5 / 3.5 * Math.min(1, (tt - 0.55) / 0.15), tt > 0.6);
          r3.set(1.5 / 3.5 * Math.min(1, (tt - 0.65) / 0.15), tt > 0.7);
          r4.set(1.6 / 3.5 * Math.min(1, (tt - 0.75) / 0.15), tt > 0.8);
        }
      };
    });

  /* S2 — grouped code modeling */
  step("Grouped code modeling: frames are bundled into groups of G, so one AR step emits G first-codes — integer speedup, and SIM cost is small up to x4.",
    "Source: Sec 3.1 and Table 1. EnCodec gives 8 codes per frame at 6 kbit/s over 24 kHz audio.",
    function (g) {
      heading(g, "Group the frames, shorten the AR sequence");
      for (var i = 0; i < 12; i++) {
        S("rect", { x: 70 + i * 32, y: 180, width: 28, height: 28, fill: "#1a232c", stroke: C.line }, g);
        TX(g, 84 + i * 32, 199, "c" + i, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      S("rect", { x: 65, y: 174, width: 131, height: 40, fill: "none", stroke: C.teal, "stroke-width": 1.5, rx: 4 }, g);
      S("rect", { x: 196, y: 174, width: 128, height: 40, fill: "none", stroke: C.blue, "stroke-width": 1.5, rx: 4 }, g);
      S("rect", { x: 324, y: 174, width: 130, height: 40, fill: "none", stroke: C.orange, "stroke-width": 1.5, rx: 4 }, g);
      TX(g, 130, 236, "group 1 (G frames)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      TX(g, 260, 236, "group 2", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      TX(g, 389, 236, "group 3", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(g, 70, 266, "3 AR steps instead of 12 — within a group, codes are", { "font-size": 12, fill: C.sub });
      TX(g, 70, 286, "predicted non-autoregressively", { "font-size": 12, fill: C.sub });
      TX(g, 70, 312, "group embedding: eg_t = e^c_{tG:(t+1)G} · W_g  (Eq 7)", { "font-size": 13, fill: C.ink });
      card(g, 70, 340, 420, 110, C.blue, "What grouping buys", [
        "AR sequence length divided by G: integer speedup",
        "eases long-context modeling on long utterances",
        "clip leading silence codes so T is a multiple of G"
      ]);
      TX(g, 560, 150, "SIM (3s, single sampling, Table 1)", { "font-size": 13, fill: C.dim });
      var s1 = hbar(g, 560, 170, 250, 20, C.teal, "GS x1", "0.782");
      var s2 = hbar(g, 560, 208, 250, 20, C.teal, "GS x2", "0.777");
      var s3 = hbar(g, 560, 246, 250, 20, C.blue, "GS x4", "0.773");
      var s4 = hbar(g, 560, 284, 250, 20, C.orange, "GS x8", "0.766");
      card(g, 560, 340, 330, 110, C.orange, "Trade-off", [
        "SIM falls slowly: 0.782 → 0.766 from x1 to x8",
        "but WER worsens past x2: 1.5 → 1.8 → 2.5"
      ]);
      return {
        update: function (tt) {
          s1.set((0.782 - 0.75) / 0.05 * Math.min(1, tt / 0.25), tt > 0.05);
          s2.set((0.777 - 0.75) / 0.05 * Math.min(1, (tt - 0.15) / 0.25), tt > 0.2);
          s3.set((0.773 - 0.75) / 0.05 * Math.min(1, (tt - 0.3) / 0.25), tt > 0.35);
          s4.set((0.766 - 0.75) / 0.05 * Math.min(1, (tt - 0.45) / 0.25), tt > 0.5);
        }
      };
    });

  /* S3 — repetition-aware sampling loop */
  step("Repetition-aware sampling: nucleus-sample each code, count repeats over a K=10 window, and redraw randomly whenever the ratio exceeds 0.1.",
    "Source: Algorithm 1 and Sec 4.1. K = 10, tr = 0.1, top-p v swept 0.0 to 0.8 in steps of 0.1.",
    function (g) {
      heading(g, "The RAS decoding loop (Algorithm 1)");
      node(g, 170, 190, 38, "nucleus sample", C.blue);
      node(g, 360, 190, 38, "r over K = 10", C.blue);
      node(g, 550, 190, 34, "r > 0.1 ?", C.orange);
      node(g, 790, 190, 34, "emit code", C.teal);
      var rg = S("g", null, g);
      node(rg, 550, 320, 38, "random redraw", C.red);
      arrow(g, 208, 190, 322, 190, C.line);
      arrow(g, 398, 190, 516, 190, C.line);
      arrow(g, 584, 190, 756, 190, C.teal);
      arrow(rg, 550, 252, 550, 282, C.red);
      arrow(rg, 512, 320, 196, 222, C.red);
      TX(rg, 562, 272, "yes", { "font-size": 12, fill: C.red });
      TX(g, 640, 180, "no", { "font-size": 12, fill: C.teal });
      TX(g, 230, 330, "redraw from the same distribution", { "font-size": 12, fill: C.sub });
      card(g, 70, 400, 400, 90, C.blue, "Parameters (Sec 4.1)", [
        "window K = 10, threshold tr = 0.1",
        "top-p v swept 0.0 → 0.8 in 0.1 steps"
      ]);
      card(g, 500, 400, 400, 90, C.teal, "Why it works", [
        "nucleus: stable prosody; redraw: loop escape",
        "extra sampling cost is negligible vs inference"
      ]);
      return {
        update: function (tt) {
          var on = (tt * 6) % 2 < 1;
          rg.style.opacity = on ? "1" : "0.35";
        }
      };
    });

  /* S4 — subjective parity */
  step("Subjective parity on LibriSpeech: 40 speakers rate VALL-E 2 x1 SMOS 4.61 vs ground truth 4.13 and CMOS +0.033 vs 0.00 — more similar, at least as natural.",
    "Source: Table 2, reference-utterance prompts. SMOS 1-5 similarity; CMOS -3..+3 naturalness vs ground truth.",
    function (g) {
      heading(g, "Listening tests: similarity and naturalness vs the recording");
      TX(g, 70, 150, "SMOS (higher = closer to prompt speaker)", { "font-size": 13, fill: C.dim });
      var m1 = hbar(g, 70, 170, 280, 20, C.sub, "GroundTruth", "4.13");
      var m2 = hbar(g, 70, 208, 280, 20, C.red, "VALL-E 1", "4.45");
      var m3 = hbar(g, 70, 246, 280, 20, C.teal, "VALL-E 2 x1", "4.61");
      var m4 = hbar(g, 70, 284, 280, 20, C.blue, "VALL-E 2 x2", "4.51");
      TX(g, 70, 326, "CMOS (relative to ground truth)", { "font-size": 13, fill: C.dim });
      var c1 = hbar(g, 70, 342, 280, 20, C.sub, "GroundTruth", "0.00");
      var c2 = hbar(g, 70, 380, 280, 20, C.red, "VALL-E 1", "-0.268");
      var c3 = hbar(g, 70, 418, 280, 20, C.teal, "VALL-E 2 x1", "+0.033");
      var c4 = hbar(g, 70, 456, 280, 20, C.blue, "VALL-E 2 x2", "-0.167");
      card(g, 470, 160, 440, 120, C.teal, "Above ground truth", [
        "SMOS 4.61 vs 4.13 for the recording",
        "CMOS +0.033 vs 0.00: at least as natural"
      ]);
      card(g, 470, 300, 440, 120, C.blue, "VALL-E 1 was close but not enough", [
        "SMOS 4.45 already high,",
        "but CMOS -0.268: audibly less natural"
      ]);
      return {
        update: function (tt) {
          m1.set(4.13 / 5 * Math.min(1, tt / 0.15), tt > 0.05);
          m2.set(4.45 / 5 * Math.min(1, (tt - 0.1) / 0.15), tt > 0.15);
          m3.set(4.61 / 5 * Math.min(1, (tt - 0.2) / 0.15), tt > 0.25);
          m4.set(4.51 / 5 * Math.min(1, (tt - 0.3) / 0.15), tt > 0.35);
          c1.set(0.5 / 1.0 * Math.min(1, (tt - 0.45) / 0.15), tt > 0.5);
          c2.set((0.5 - 0.268) / 1.0 * Math.min(1, (tt - 0.55) / 0.15), tt > 0.6);
          c3.set((0.5 + 0.033) / 1.0 * Math.min(1, (tt - 0.65) / 0.15), tt > 0.7);
          c4.set((0.5 - 0.167) / 1.0 * Math.min(1, (tt - 0.75) / 0.15), tt > 0.8);
        }
      };
    });

  /* S5 — VCTK robustness */
  step("On accented VCTK the RAS gain is even bigger in relative terms: WER drops 2.4 to 0.9 at 3s prompts and 5.8 to 3.3 at 10s prompts versus VALL-E 1.",
    "Source: Table 4, single sampling. VCTK: 108 speakers, 48 kHz, prompts of 3/5/10 s.",
    function (g) {
      heading(g, "VCTK: robustness across accents and prompt lengths");
      TX(g, 70, 150, "WER, 3s prompt (single sampling)", { "font-size": 13, fill: C.dim });
      var v1 = hbar(g, 70, 170, 280, 20, C.red, "VALL-E 1", "2.4");
      var v2 = hbar(g, 70, 204, 280, 20, C.teal, "VALL-E 2 x1", "0.9");
      var v3 = hbar(g, 70, 238, 280, 20, C.teal, "VALL-E 2 x2", "1.5");
      var v4 = hbar(g, 70, 272, 280, 20, C.sub, "GroundTruth", "0.3");
      TX(g, 70, 316, "WER, 10s prompt", { "font-size": 13, fill: C.dim });
      var t1 = hbar(g, 70, 332, 280, 20, C.red, "VALL-E 1", "5.8");
      var t2 = hbar(g, 70, 366, 280, 20, C.teal, "VALL-E 2 x1", "3.3");
      var t3 = hbar(g, 70, 400, 280, 20, C.teal, "VALL-E 2 x2", "2.3");
      var t4 = hbar(g, 70, 434, 280, 20, C.sub, "GroundTruth", "0.3");
      card(g, 470, 160, 440, 120, C.orange, "Accents are harder", [
        "best VCTK SIM 0.558 vs 0.782 on LibriSpeech",
        "108 speakers with a wide range of accents"
      ]);
      card(g, 470, 300, 440, 120, C.blue, "RAS stabilizes VCTK too", [
        "3s: WER 2.4 → 0.9 from VALL-E 1 to VALL-E 2 x1",
        "10s: WER 5.8 → 3.3"
      ]);
      return {
        update: function (tt) {
          v1.set(2.4 / 6 * Math.min(1, tt / 0.15), tt > 0.05);
          v2.set(0.9 / 6 * Math.min(1, (tt - 0.1) / 0.15), tt > 0.15);
          v3.set(1.5 / 6 * Math.min(1, (tt - 0.2) / 0.15), tt > 0.25);
          v4.set(0.3 / 6 * Math.min(1, (tt - 0.3) / 0.15), tt > 0.35);
          t1.set(5.8 / 6 * Math.min(1, (tt - 0.45) / 0.15), tt > 0.5);
          t2.set(3.3 / 6 * Math.min(1, (tt - 0.55) / 0.15), tt > 0.6);
          t3.set(2.3 / 6 * Math.min(1, (tt - 0.65) / 0.15), tt > 0.7);
          t4.set(0.3 / 6 * Math.min(1, (tt - 0.75) / 0.15), tt > 0.8);
        }
      };
    });

  /* S6 — headline */
  step("Headline: VALL-E 2 x2 matches or beats ground truth on WER 1.5 vs 1.6 and DNSMOS 3.966 vs 3.891, while x1 tops SMOS 4.61 vs 4.13 — human parity.",
    "Source: Tables 1-2, single sampling, LibriSpeech test-clean. Ground truth = the real recordings themselves.",
    function (g) {
      heading(g, "Human parity: synthesis versus the real recordings");
      TX(g, 90, 150, "WER, 3s prefix (lower better)", { "font-size": 13, fill: C.dim });
      var h1 = hbar(g, 90, 170, 290, 24, C.teal, "VALL-E 2 x2", "1.5");
      var h2 = hbar(g, 90, 210, 290, 24, C.sub, "GroundTruth", "1.6");
      TX(g, 90, 252, "DNSMOS (higher better)", { "font-size": 13, fill: C.dim });
      var r1 = hbar(g, 90, 272, 290, 24, C.teal, "VALL-E 2 x2", "3.966");
      var r2 = hbar(g, 90, 312, 290, 24, C.sub, "GroundTruth", "3.891");
      TX(g, 90, 354, "SMOS, subjective (higher better)", { "font-size": 13, fill: C.dim });
      var v1 = hbar(g, 90, 374, 290, 24, C.teal, "VALL-E 2 x1", "4.61");
      var v2 = hbar(g, 90, 414, 290, 24, C.sub, "GroundTruth", "4.13");
      card(g, 470, 160, 440, 100, C.teal, "Cheaper, steadier loop", [
        "RAS adds negligible decoding latency",
        "grouping cuts AR steps by G"
      ]);
      card(g, 470, 280, 440, 100, C.orange, "Stability sweep (Fig 4)", [
        "with RAS: WER flat across top-p 0-0.8",
        "without RAS: loops and blowups"
      ]);
      card(g, 470, 400, 440, 90, C.blue, "The milestone", [
        "first zero-shot TTS above ground truth",
        "on WER, DNSMOS, SMOS and CMOS"
      ]);
      return {
        update: function (tt) {
          h1.set(1.5 / 2 * Math.min(1, tt / 0.15), tt > 0.05);
          h2.set(1.6 / 2 * Math.min(1, (tt - 0.1) / 0.15), tt > 0.15);
          r1.set((3.966 - 3.5) / 0.6 * Math.min(1, (tt - 0.3) / 0.15), tt > 0.35);
          r2.set((3.891 - 3.5) / 0.6 * Math.min(1, (tt - 0.4) / 0.15), tt > 0.45);
          v1.set(4.61 / 5 * Math.min(1, (tt - 0.6) / 0.15), tt > 0.65);
          v2.set(4.13 / 5 * Math.min(1, (tt - 0.7) / 0.15), tt > 0.75);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VALL-E 2: Human Parity Zero-Shot TTS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al., arXiv 2024 — grouped codes + repetition-aware sampling reach human parity.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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