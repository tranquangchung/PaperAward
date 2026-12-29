/* wenetspeech-icassp2022 — animated explainer for Zhang et al. ICASSP 2022,
 * "WenetSpeech: A 10000+ Hours Multi-domain Mandarin Corpus for Speech Recognition"
 * (arXiv 2110.03370).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/aasist-icassp2022.js.
 * Usage: <script src="assets/anim/wenetspeech-icassp2022.js"></script>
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
  function fade(t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }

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

  /* ============ scene 1 — the data gap ============ */
  step("Step 1: the gap. Public corpora top out near 1,000 hours (LibriSpeech in English, AIShell-2 in Mandarin), but industrial ASR runs on tens of thousands — WenetSpeech targets 10,000+.",
    "The gap: ~1,000-hour public corpora vs the tens of thousands of hours industrial ASR actually needs",
    function (g) {
      TX(g, 60, 140, "Public corpora are tiny next to industrial demand", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var defs = [
        { lab: "LibriSpeech (EN)", v: 1000, c: C.blue },
        { lab: "AIShell-2 (ZH)", v: 1000, c: C.blue },
        { lab: "WenetSpeech target", v: 10005, c: C.teal }
      ];
      var X0 = 280, bars = [], vals = [], i;
      TX(g, X0, 168, "hours of labeled speech", { "font-size": 14, fill: C.dim });
      for (i = 0; i < defs.length; i++) {
        var y = 186 + i * 52;
        TX(g, X0 - 12, y + 20, defs[i].lab, { "font-size": 14, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 28, rx: 6, fill: defs[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 21, "", { "font-size": 15, "font-weight": 700, fill: defs[i].c }));
      }

      /* demand bracket on the right */
      var dem = S("rect", { x: 745, y: 186, width: 175, height: 132, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 832, 216, "industry demand", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(g, 832, 244, "tens of", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 832, 264, "thousands of hours", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 832, 292, "for robust Mandarin ASR", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      var note = TX(g, 480, 425, "The recipe: harvest candidate speech from the open web, then verify labels end-to-end.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < defs.length; i++) {
            var q = ease(clamp(t * 2.2 - 0.15 - i * 0.18, 0, 1));
            bars[i].setAttribute("width", defs[i].v * 0.035 * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + defs[i].v * 0.035 * q + 10);
            vals[i].textContent = Math.round(defs[i].v * q).toLocaleString("en-US") + " h";
          }
          dem.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });
  /* ============ scene 2 — YouTube OCR pipeline ============ */
  step("Step 2: YouTube candidates come free from subtitles — a 5-stage OCR pipeline reads burned-in text off video frames and pairs it with 8-second audio cuts.",
    "YouTube pipeline: detect -> validate -> de-duplicate -> recognize text -> pair with 8-second audio segments",
    function (g) {
      TX(g, 60, 140, "Stage 1: read subtitles straight off YouTube video", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var boxes = [
        { t1: "Text", t2: "Detection", s: "find text regions" },
        { t1: "Subtitle", t2: "Validation", s: "drop ads & typos" },
        { t1: "Subtitle Change", t2: "Detection", s: "keep first frames" },
        { t1: "Text", t2: "Recognition", s: "read characters" },
        { t1: "Text/Audio", t2: "Pair", s: "8-second cuts" }
      ];
      var rects = [], i;
      for (i = 0; i < 5; i++) {
        var x = 40 + i * 180;
        rects.push(S("rect", { x: x, y: 175, width: 150, height: 96, rx: 10, fill: "none", stroke: i === 4 ? C.teal : C.blue, "stroke-width": 2 }, g));
        TX(g, x + 75, 205, boxes[i].t1, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, x + 75, 223, boxes[i].t2, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, x + 75, 250, boxes[i].s, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        if (i < 4) S("line", { x1: x + 154, y1: 223, x2: x + 176, y2: 223, stroke: C.line, "stroke-width": 2 }, g);
      }

      /* example: one frame, one subtitle line */
      var ex = S("rect", { x: 200, y: 305, width: 560, height: 76, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      S("rect", { x: 220, y: 318, width: 66, height: 44, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
      S("circle", { cx: 253, cy: 334, r: 7, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 220, y1: 354, x2: 286, y2: 354, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 305, 335, "frame at t = 8.0s carries subtitle", { "font-size": 13, fill: C.sub });
      TX(g, 305, 362, "\"bù wàng chū xīn\"", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var pairTx = TX(g, 470, 350, "\u2192  audio 8s + text", { "font-size": 14, fill: C.teal });

      var note = TX(g, 480, 425, "OCR checked on 5,000 hand-annotated subtitles: 98% accuracy \u2014 6,113 hours from YouTube.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < 5; i++) rects[i].setAttribute("opacity", ease(clamp(t * 2.4 - i * 0.12, 0, 1)));
          ex.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          pairTx.setAttribute("opacity", fade(t, 0.65, 0.8, 1, 1));
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 3 — podcasts via ASR ============ */
  step("Step 3: podcasts have no subtitles, so VAD cuts the audio into segments and an ASR system transcribes them — over 95% accuracy in most test scenarios.",
    "Podcast pipeline: VAD segments + ASR transcription (>95% accurate) produce the second source of candidates",
    function (g) {
      TX(g, 60, 140, "Stage 1b: podcasts \u2014 transcribe, don't OCR", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* waveform */
      var pts = [], i, x;
      for (i = 0; i <= 90; i++) {
        x = 62 + i * 3.4;
        pts.push(x + "," + (225 + Math.sin(i * 0.7) * 26 * (0.5 + 0.5 * Math.sin(i * 0.13))));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 215, 285, "podcast audio", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* VAD segments light up in sequence */
      var segs = [];
      for (i = 0; i < 4; i++) {
        segs.push(S("rect", { x: 70 + i * 76, y: 190, width: 68, height: 70, rx: 6, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 1.5 }, g));
      }
      var vadL = TX(g, 215, 180, "VAD cuts speech segments", { "font-size": 13, "text-anchor": "middle", fill: C.teal });

      /* ASR box */
      var asr = S("rect", { x: 420, y: 180, width: 190, height: 90, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 515, 212, "podcast ASR", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 515, 236, ">95% accuracy", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(g, 515, 256, "on podcast speech", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 380, y1: 225, x2: 416, y2: 225, stroke: C.line, "stroke-width": 2 }, g);

      /* pair card */
      var card = S("rect", { x: 680, y: 170, width: 230, height: 110, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 700, 200, "text-audio pair", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 700, 226, "audio segment", { "font-size": 13, fill: C.sub });
      TX(g, 700, 246, "+ transcript", { "font-size": 13, fill: C.sub });
      S("line", { x1: 614, y1: 225, x2: 676, y2: 225, stroke: C.line, "stroke-width": 2 }, g);

      var note = TX(g, 480, 425, "Two sources, one pool: 6,113 h YouTube + 3,892 h podcasts \u2014 every candidate still needs verification.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var q = ease(clamp(t * 3 - i * 0.15, 0, 1));
            segs[i].setAttribute("fill-opacity", q * 0.25);
            segs[i].setAttribute("opacity", q);
          }
          vadL.setAttribute("opacity", fade(t, 0.15, 0.3, 1, 1));
          asr.setAttribute("opacity", fade(t, 0.45, 0.6, 1, 1));
          card.setAttribute("opacity", fade(t, 0.65, 0.8, 1, 1));
          note.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });
  /* ============ scene 4 — alignment graph + confidence ============ */
  step("Step 4: labels are verified, not trusted \u2014 an ASR force-decodes along the alignment graph L, and the confidence c = 1 \u2212 D/L splits Strong (\u22650.95) from Weak (0.60\u20130.95) from Others.",
    "Verification: force-aligning a 4-syllable phrase \u2014 one dropped syllable gives c = 0.75, a Weak Label",
    function (g) {
      TX(g, 60, 140, "Stage 2: check every label with force alignment", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* state chain 0..4 */
      var sx = [90, 175, 260, 345, 430], i;
      var nodes = [];
      for (i = 0; i < 5; i++) {
        var c0 = S("circle", { cx: sx[i], cy: 200, r: 16, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
        TX(g, sx[i], 205, String(i), { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        nodes.push(c0);
      }
      /* emission arcs below, characters under them */
      var chars = ["bù", "wàng", "chū", "xīn"], arcsB = [], chT = [];
      for (i = 0; i < 4; i++) {
        var mx = (sx[i] + sx[i + 1]) / 2;
        arcsB.push(S("path", { d: "M " + (sx[i] + 10) + " 212 Q " + mx + " 252 " + (sx[i + 1] - 10) + " 212", fill: "none", stroke: C.teal, "stroke-width": 2 }, g));
        chT.push(TX(g, mx, 272, chars[i], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      }
      /* skip arc above: one syllable dropped in the hypothesis */
      var arcS = S("path", { d: "M 175 184 Q 260 112 345 184", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      var skL = TX(g, 352, 164, "syllable dropped", { "font-size": 12, fill: C.red });
      /* filler box */
      var fl = S("line", { x1: 260, y1: 216, x2: 260, y2: 296, stroke: C.grey, "stroke-width": 1.5 }, g);
      var fb = S("rect", { x: 230, y: 296, width: 60, height: 30, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 260, 316, "Filler", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var flL = TX(g, 260, 348, "silence / filler", { "font-size": 11, "text-anchor": "middle", fill: C.dim });

      /* confidence panel */
      TX(g, 560, 160, "end-to-end label check", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var f1 = TX(g, 560, 186, "ASR force-decodes the audio along graph L", { "font-size": 13, fill: C.dim });
      var fm = TX(g, 560, 232, "c = 1 \u2212 D / L", { "font-size": 27, "font-weight": 800, fill: C.teal });
      var f2 = TX(g, 560, 258, "D = edit distance(ref, hypothesis)", { "font-size": 13, fill: C.sub });
      var f3 = TX(g, 560, 278, "L = max length of the two", { "font-size": 13, fill: C.sub });
      var f4 = TX(g, 560, 306, "ref: 4 syllables, hyp: 3 \u2192 D=1, c=0.75", { "font-size": 13, fill: C.ink });

      /* gauge */
      var GX = 580, GW = 320;
      var zA = S("rect", { x: GX, y: 330, width: GW * 0.6, height: 20, rx: 4, fill: C.grey }, g);
      var zB = S("rect", { x: GX + GW * 0.6, y: 330, width: GW * 0.35, height: 20, fill: C.orange }, g);
      var zC = S("rect", { x: GX + GW * 0.95, y: 330, width: GW * 0.05, height: 20, rx: 4, fill: C.teal }, g);
      var t1 = TX(g, GX + GW * 0.6, 324, "0.60", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
      var t2 = TX(g, GX + GW * 0.95, 324, "0.95", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
      var zL1 = TX(g, GX + GW * 0.3, 372, "Others", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var zL2 = TX(g, GX + GW * 0.775, 372, "Weak Label", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
      var zL3 = TX(g, 918, 372, "Strong", { "font-size": 12, "text-anchor": "end", fill: C.teal });
      var mark = S("circle", { cx: GX + GW * 0.75, cy: 340, r: 7, fill: C.red, stroke: C.bg, "stroke-width": 2 }, g);
      var markL = TX(g, GX + GW * 0.75, 398, "c = 0.75", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red });

      var note = TX(g, 480, 432, "High confidence \u2192 Strong Label; middling \u2192 Weak Label; the rest are discarded.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < 5; i++) nodes[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.08, 0, 1)));
          for (i = 0; i < 4; i++) {
            arcsB[i].setAttribute("opacity", fade(t, 0.25 + i * 0.06, 0.4 + i * 0.06, 1, 1));
            chT[i].setAttribute("opacity", fade(t, 0.28 + i * 0.06, 0.43 + i * 0.06, 1, 1));
          }
          arcS.setAttribute("opacity", fade(t, 0.5, 0.62, 1, 1));
          skL.setAttribute("opacity", fade(t, 0.55, 0.67, 1, 1));
          fl.setAttribute("opacity", fade(t, 0.5, 0.6, 1, 1));
          fb.setAttribute("opacity", fade(t, 0.52, 0.62, 1, 1));
          flL.setAttribute("opacity", fade(t, 0.55, 0.65, 1, 1));
          f1.setAttribute("opacity", fade(t, 0.2, 0.32, 1, 1));
          fm.setAttribute("opacity", fade(t, 0.45, 0.6, 1, 1));
          f2.setAttribute("opacity", fade(t, 0.55, 0.67, 1, 1));
          f3.setAttribute("opacity", fade(t, 0.58, 0.7, 1, 1));
          f4.setAttribute("opacity", fade(t, 0.65, 0.77, 1, 1));
          var q = ease(clamp(t * 2 - 0.7, 0, 1));
          zA.setAttribute("opacity", q); zB.setAttribute("opacity", q); zC.setAttribute("opacity", q);
          t1.setAttribute("opacity", q); t2.setAttribute("opacity", q);
          zL1.setAttribute("opacity", q); zL2.setAttribute("opacity", q); zL3.setAttribute("opacity", q);
          mark.setAttribute("opacity", fade(t, 0.8, 0.92, 1, 1));
          markL.setAttribute("opacity", fade(t, 0.84, 0.96, 1, 1));
          note.setAttribute("opacity", fade(t, 0.88, 1, 1, 1));
        }
      };
    });
  /* ============ scene 5 — the confidence partition ============ */
  step("Step 5: confidence partitions 22,435 harvested hours \u2014 10,005 h Strong Label, 2,478 h Weak, 9,952 h Others \u2014 plus L/M/S subsets (10,005/1,000/100 h) for fair comparisons.",
    "22,435 h partitioned by label confidence; S/M/L subsets of 100 / 1,000 / 10,005 hours",
    function (g) {
      TX(g, 60, 140, "Stage 3: split the pool by confidence", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var GX = 80, GW = 800, TOT = 22435;
      var segs = [
        { w: 10005 / TOT * GW, c: C.teal, name: "Strong Label", hrs: "10,005 h", rng: "[0.95, 1.00]" },
        { w: 2478 / TOT * GW, c: C.orange, name: "Weak Label", hrs: "2,478 h", rng: "[0.60, 0.95)" },
        { w: 9952 / TOT * GW, c: C.grey, name: "Others", hrs: "9,952 h", rng: "discarded" }
      ];
      var rects = [], names = [], hrs = [], rngs = [], x = GX, i;
      for (i = 0; i < 3; i++) {
        rects.push(S("rect", { x: x, y: 185, width: 0, height: 46, rx: i === 2 ? 6 : 0, fill: segs[i].c }, g));
        var cx = x + segs[i].w / 2;
        names.push(TX(g, cx, 175, segs[i].name, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: i === 2 ? C.dim : segs[i].c }));
        hrs.push(TX(g, cx, 258, segs[i].hrs, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        rngs.push(TX(g, cx, 278, segs[i].rng, { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
        x += segs[i].w;
      }
      TX(g, 880, 175, "22,435 h total", { "font-size": 13, "text-anchor": "end", fill: C.sub });

      /* subsets */
      TX(g, 80, 320, "controlled-size subsets, same recipe:", { "font-size": 14, fill: C.sub });
      var subs = [
        { lab: "L subset", v: "10,005 h" }, { lab: "M subset", v: "1,000 h" }, { lab: "S subset", v: "100 h" }
      ];
      var sbox = [];
      for (i = 0; i < 3; i++) {
        var bx = 80 + i * 280;
        sbox.push(S("rect", { x: bx, y: 335, width: 240, height: 56, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g));
        TX(g, bx + 20, 358, subs[i].lab, { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, bx + 220, 358, subs[i].v, { "font-size": 14, "text-anchor": "end", fill: C.blue });
        TX(g, bx + 20, 380, i === 0 ? "the full corpus" : i === 1 ? "10x less data" : "100x less data", { "font-size": 12, fill: C.dim });
      }

      var note = TX(g, 480, 432, "Held-out tests: Dev 20 h, Test_Net 23 h, Test_Meeting 15 h (197 real meetings).",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < 3; i++) {
            var q = ease(clamp(t * 2.4 - i * 0.18, 0, 1));
            rects[i].setAttribute("width", segs[i].w * q);
            var o = fade(t, 0.12 + i * 0.18, 0.27 + i * 0.18, 1, 1);
            names[i].setAttribute("opacity", o);
            hrs[i].setAttribute("opacity", o);
            rngs[i].setAttribute("opacity", o);
          }
          for (i = 0; i < 3; i++) sbox[i].setAttribute("opacity", fade(t, 0.62 + i * 0.07, 0.76 + i * 0.07, 1, 1));
          note.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });

  /* ============ scene 6 — headline: Table 5 ============ */
  step("Step 6: headline \u2014 three open toolkits retrained on WenetSpeech reach MER 15.59 on Test_Meeting (WeNet) and 3.90 on AIShell-1 (ESPnet): open corpus, open toolkits, real gains.",
    "Table 5: WeNet 15.59 MER on Test_Meeting, ESPnet 3.90 on AIShell-1 \u2014 open corpus lifts open toolkits",
    function (g) {
      TX(g, 60, 140, "Headline \u2014 MER (%) on the two hardest test sets", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "lower is better (Table 5)", { "font-size": 13, fill: C.dim });

      var groups = [
        { name: "Test_Meeting (15 h)", y: 186, rows: [
          { lab: "Kaldi", v: 24.72, c: C.grey }, { lab: "ESPnet", v: 15.90, c: C.blue }, { lab: "WeNet", v: 15.59, c: C.teal }
        ] },
        { name: "AIShell-1", y: 306, rows: [
          { lab: "Kaldi", v: 5.41, c: C.grey }, { lab: "ESPnet", v: 3.90, c: C.blue }, { lab: "WeNet", v: 4.61, c: C.teal }
        ] }
      ];
      var X0 = 280, SC = 20;
      var bars = [], vals = [], labs = [], gL = [], i, k;
      for (i = 0; i < 2; i++) {
        gL.push(TX(g, X0, groups[i].y - 12, groups[i].name, { "font-size": 14, "font-weight": 700, fill: C.sub }));
        for (k = 0; k < 3; k++) {
          var d = groups[i].rows[k], y = groups[i].y + k * 34;
          labs.push(TX(g, X0 - 12, y + 17, d.lab, { "font-size": 13, "text-anchor": "end" }));
          bars.push(S("rect", { x: X0, y: y, width: 0, height: 24, rx: 6, fill: d.c }, g));
          vals.push(TX(g, X0 + 10, y + 17, "", { "font-size": 13, "font-weight": 700, fill: d.c === C.grey ? C.sub : d.c }));
        }
      }
      var counters = makeCounters(g, [
        { x: 250, c: C.teal, label: "WeNet Test_Meeting MER %" },
        { x: 710, c: C.blue, label: "best AIShell-1 MER % (ESPnet)" }
      ]);

      return {
        update: function (t) {
          for (i = 0; i < 2; i++) gL[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.1, 0, 1)));
          for (i = 0; i < 6; i++) {
            var q = ease(clamp(t * 1.8 - 0.1 - i * 0.09, 0, 1));
            var v = groups[Math.floor(i / 3)].rows[i % 3].v;
            bars[i].setAttribute("width", v * SC * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + v * SC * q + 10);
            vals[i].textContent = (v * q).toFixed(2);
            labs[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.08, 0, 1)));
          }
          var p = ease(clamp(t * 1.6 - 0.55, 0, 1));
          if (p > 0) counters.set([(15.59 * p).toFixed(2), (3.9 * p).toFixed(2)]);
          counters.hide(clamp(p * 2, 0, 1));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WenetSpeech: 10,000 Hours from the Web", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al., ICASSP 2022 \u2014 harvesting 10,005 hours of Mandarin from YouTube and podcasts.",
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
    var bPrev = btn("\u25C0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25B6", "pwa-nav", "Next step");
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