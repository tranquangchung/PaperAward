/* Interspeech 2025 URGENT Speech Enhancement Challenge (Saijo et al. -
 * Interspeech 2025). A universal SE benchmark: seven distortions (up to five
 * per sample), seven sampling rates 8-48 kHz, six languages, two data-scale
 * tracks (2.5k vs 60k h), 14 metrics in 5 categories, Friedman-style ranking.
 * 32 submissions. Findings: discriminative T1 won blind tests; generative T13
 * won subjective MOS but hallucinated across languages; noisy-data scaling
 * stalled. All numbers from the paper: Sections 3-4, Tables 1-3.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/urgentse-interspeech2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — why universal SE needs a benchmark ============ */
  step("Speech enhancement had matured on matched tasks: one distortion - usually noise - one language, one sampling rate. But real recordings stack damage, and generative models widened the goal to bandwidth extension, packet loss and wind. No benchmark measured distortion, language and sampling rate coverage at once. URGENT 2025 built one.",
    "Three gaps that a universal benchmark had to close.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "1. SE studied narrowly", d1: "usually one distortion:", d2: "one language, fixed rate", d3: "real audio stacks damage", c: C.red, a: "matched train and test" },
        { x: 365, t: "2. Ambitions widened", d1: "generative models now", d2: "target BWE, packet loss,", d3: "wind and distortion stacks", c: C.orange, a: "beyond plain denoising" },
        { x: 670, t: "3. Narrow setups", d1: "most SE systems assume", d2: "a fixed sampling rate", d3: "and one distortion type", c: C.blue, a: "URGENT 2025 widens the test" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 130, width: 230, height: 190, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 16, 162, cd.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 16, 196, cd.d1, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 220, cd.d2, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 244, cd.d3, { "font-size": 12, fill: C.dim }));
        els.push(TX(g, cd.x + 16, 282, cd.a, { "font-size": 12, fill: cd.c }));
      }
      els.push(TX(g, 60, 356, "Speech enhancement had matured on matched tasks - noise in, noise out,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "English, 16 kHz. The community needed a benchmark as broad as real audio.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.orange, label: "distortion types covered" },
        { x: 705, c: C.teal, label: "languages in the blind test" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["7", "6"]);
        }
      };
    });

  /* ============ scene 2 — the universal task pipeline ============ */
  step("The task is formalized as x-hat = SE(F(x)): a distortion model degrades clean speech with up to five of seven distortion types - noise, reverberation, clipping, bandwidth limitation, codec loss, packet loss, wind - across seven sampling rates from 8 to 48 kHz. Participants submit any SE model; a 14-metric panel in five categories plus Friedman-style rank aggregation decides the leaderboard.",
    "Degrade, enhance, measure: the challenge loop.",
    function (g) {
      var els = [], i;
      var boxes = [
        { x: 50, w: 140, t: "Clean speech", s: "x", c: C.teal },
        { x: 250, w: 200, t: "Distortion model F", s: "up to 5 of 7 types", c: C.red },
        { x: 510, w: 170, t: "SE model", s: "D / G / D+G", c: C.orange },
        { x: 740, w: 140, t: "Enhanced", s: "x-hat", c: C.teal }
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        els.push(S("rect", { x: b.x, y: 140, width: b.w, height: 64, rx: 8, fill: "#141b23", stroke: b.c, opacity: 0 }, g));
        els.push(TX(g, b.x + b.w / 2, 167, b.t, { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, b.x + b.w / 2, 190, b.s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push.apply(els, ARW(g, 192, 172, 246, 172, C.sub));
      els.push.apply(els, ARW(g, 452, 172, 506, 172, C.sub));
      els.push.apply(els, ARW(g, 682, 172, 736, 172, C.sub));
      els.push(TX(g, 350, 232, "sampling rates: 8 / 16 / 22.05 / 24 / 32 / 44.1 / 48 kHz", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 280, y: 258, width: 400, height: 58, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 480, 282, "Evaluation: 14 metrics in 5 categories", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 304, "rank per metric -> average in category -> final order", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 810, 206, 620, 256, C.blue, true));
      els.push(TX(g, 64, 356, "The seven distortions (any up to five at once):", { "font-size": 13, fill: C.dim }));
      var chips = ["noise", "reverb", "clipping", "bandwidth", "codec", "packet loss", "wind"];
      for (i = 0; i < chips.length; i++) {
        var cx = 64 + i * 120;
        els.push(S("rect", { x: cx, y: 366, width: 112, height: 30, rx: 15, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cx + 56, 386, chips[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }));
      }
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "max distortions per sample" },
        { x: 705, c: C.blue, label: "submissions evaluated (22 + 10)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["5", "32"]);
        }
      };
    });

  /* ============ scene 3 — two tracks and the blind test ============ */
  step("Track 1 fixed the training data at about 2.5k hours from listed corpora. Track 2 opened the door to about 60k hours - mostly MLS-HQ (48,600 h) and Common Voice 19 (9,500 h) - but that extra data contains noisy speech, and DNSMOS filtering alone was imperfect, so noisy leftovers were kept on purpose. Both tracks faced the same blind test: 900 samples, 150 per language, half real recordings, half simulated with unseen neural codecs (Encodec, DAC).",
    "Data scale is the built-in experiment; the blind test measures generalization.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 64, 146, "Two tracks isolate data scale (training speech hours):", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 64, 196, "Track 1", { "font-size": 14, fill: C.sub }));
      els.push(S("rect", { x: 160, y: 176, width: 23, height: 30, rx: 4, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 196, 197, "≈2.5k h  (fixed, filtered corpora)", { "font-size": 13.5, fill: C.teal }));
      els.push(TX(g, 64, 256, "Track 2", { "font-size": 14, fill: C.sub }));
      els.push(S("rect", { x: 160, y: 236, width: 560, height: 30, rx: 4, fill: C.orange, opacity: 0 }, g));
      els.push(TX(g, 732, 257, "≈60k h", { "font-size": 13.5, fill: C.orange }));
      els.push(TX(g, 64, 306, "Track 2 adds MLS-HQ (48,600 h) and Common Voice 19 (9,500 h): more data,", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 64, 328, "but it contains noisy speech - kept on purpose, since DNSMOS filtering misses some damage.", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 64, 360, "Blind test: 900 samples, 150 per language, half real recordings, half simulated", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 64, 382, "with unseen neural codecs (Encodec, DAC). Validation: 1,000 noisy samples.", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "validation samples (official)" },
        { x: 705, c: C.orange, label: "blind samples, 6 languages x 150" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["1,000", "900"]);
        }
      };
    });

  /* ============ scene 4 — language dependency of generative SE ============ */
  step("Character accuracy of a downstream ASR (CAcc) exposes language dependency. The discriminative T1 stays near 75% on Chinese and on unseen Japanese. The purely generative latent-diffusion model T13 collapses to 20.1% on Chinese and 36.8% on unseen Japanese - its outputs even sound like English or European languages at low SNR. Yet T13 still ranked #1 on DNSMOS: non-intrusive quality metrics cannot see hallucinated content.",
    "Generative SE is language-dependent; quality metrics stay blind.",
    function (g) {
      var els = [], i;
      var base = 396, sc = 3.0;
      var groups = [
        { name: "Chinese", cx: 430, bars: [
          { x: 360, v: 75.3, c: C.teal, lab: "75.3" },
          { x: 436, v: 20.1, c: C.red, lab: "20.1" }
        ] },
        { name: "Japanese (unseen)", cx: 690, bars: [
          { x: 620, v: 75.1, c: C.teal, lab: "75.1" },
          { x: 696, v: 36.8, c: C.red, lab: "36.8" }
        ] }
      ];
      els.push(TX(g, 320, 146, "CAcc (%) per language - T1 discriminative vs T13 generative:", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i], j, b, h;
        for (j = 0; j < gr.bars.length; j++) {
          b = gr.bars[j];
          h = b.v * sc;
          els.push(S("rect", { x: b.x, y: base - h, width: 64, height: h, rx: 3, fill: b.c, opacity: 0 }, g));
          els.push(TX(g, b.x + 32, base - h - 8, b.lab, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        }
        els.push(TX(g, gr.cx, 418, gr.name, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 320, y1: base, x2: 790, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 60, y: 172, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 82, 184, "T1 - discriminative, 102M", { "font-size": 12.5, fill: C.sub }));
      els.push(S("rect", { x: 60, y: 200, width: 14, height: 14, rx: 3, fill: C.red, opacity: 0 }, g));
      els.push(TX(g, 82, 212, "T13 - generative (latent diffusion)", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 60, 258, "T13 still ranked #1 on DNSMOS -", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 278, "non-intrusive metrics cannot see", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 298, "hallucinated spoken content.", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 340, "CAcc gap on Chinese:", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 60, 366, "55.2 points", { "font-size": 19, "font-weight": 800, fill: C.red }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 5 — blind-test leaderboard ============ */
  step("On the blind test, the ranking score - a Friedman-style average of per-metric ranks across five categories - put the purely discriminative, 102M-parameter sub-band RNN T1 first with 2.97. Hybrid D+G systems T2 (4.37) and T3 (4.47) followed; the 8.5M baseline T10 scored 9.63. Generative T13 landed at 12.53 despite topping DNSMOS and subjective MOS, and the noisy input T22 sat at 20.50.",
    "Ranking score over 14 metrics: discriminative T1 wins the blind test.",
    function (g) {
      var els = [], i;
      var rows = [
        { lab: "T1  · D · 102M", v: 2.97, c: C.teal, lb: "2.97" },
        { lab: "T2  · D+G", v: 4.37, c: C.blue, lb: "4.37" },
        { lab: "T3  · D+G", v: 4.47, c: C.blue, lb: "4.47" },
        { lab: "T10 · baseline · 8.5M", v: 9.63, c: C.dim, lb: "9.63" },
        { lab: "T13 · G (latent diffusion)", v: 12.53, c: C.orange, lb: "12.53" },
        { lab: "T22 · noisy input", v: 20.50, c: C.red, lb: "20.50" }
      ];
      var sc = 25.4, x0 = 280;
      els.push(TX(g, 64, 140, "Blind-test ranking score (average of 14-metric ranks; lower is better):", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 156 + i * 40, w = r.v * sc;
        els.push(TX(g, 64, y + 17, r.lab, { "font-size": 13, fill: i === 0 ? C.teal : C.sub, "font-weight": i === 0 ? 700 : 400 }));
        els.push(S("rect", { x: x0, y: y, width: w, height: 24, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, x0 + w + 10, y + 17, r.lb, { "font-size": 13.5, "font-weight": 700, fill: C.ink }));
      }
      els.push(TX(g, 64, 406, "Most systems beating the baseline were hybrids (D + adversarial or generative losses); the winner was pure discriminative - scaled up.", { "font-size": 12.5, fill: C.dim }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 6 — three headline findings ============ */
  step("Three findings shape post-challenge SE work. First, generative enhancement is language-dependent: T13 hallucinates at low SNR and its unseen-Japanese outputs sound English or European, while its DNSMOS and MOS scores stay top-ranked. Second, scaling training data stalls when the extra hours contain noisy speech: no Track 2 system beat Track 1's best. Third, quality metrics and content metrics disagree - the panel needs both.",
    "Discriminative wins, generative hallucinates, noisy-data scaling stalls.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "1. Hallucination", d1: "T13 CAcc: 20.1% Chinese,", d2: "36.8% unseen Japanese;", d3: "invents content at low SNR", c: C.red, a: "DNSMOS + MOS still rank 1" },
        { x: 365, t: "2. Scaling stalls", d1: "Track 2 (60k h): no system", d2: "beat Track 1's best T1", d3: "(SDR 12.66, CAcc 79.80)", c: C.orange, a: "more noisy data != better SE" },
        { x: 670, t: "3. Metrics disagree", d1: "T13: MOS 3.69, rank 1,", d2: "but SDR -12.28 dB and", d3: "CAcc 67.87%, rank 21", c: C.blue, a: "pair quality + content checks" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 130, width: 230, height: 190, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 16, 162, cd.t, { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 16, 196, cd.d1, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 220, cd.d2, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 244, cd.d3, { "font-size": 12, fill: C.dim }));
        els.push(TX(g, cd.x + 16, 282, cd.a, { "font-size": 11.5, fill: cd.c }));
      }
      els.push(TX(g, 60, 356, "Takeaway: evaluate generative enhancement with downstream content checks", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "(like CAcc) beside non-intrusive quality scores - neither family sees everything.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "T13 CAcc on Chinese (%)" },
        { x: 705, c: C.teal, label: "T1 SDR on blind test (dB)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["20.1", "12.66"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "URGENT 2025: Universal SE Benchmark", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Saijo et al. (Interspeech 2025): 7 distortions, 6 languages, 14 metrics - and three uncomfortable findings", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();