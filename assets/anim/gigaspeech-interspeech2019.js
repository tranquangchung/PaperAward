/* GigaSpeech: An Evolving, Multi-domain ASR Corpus with 10,000 Hours of
 * Transcribed Audio (Chen et al. - Interspeech 2021). English ASR benchmarks
 * were saturated; GigaSpeech collects 40,000h of audiobook/podcast/YouTube
 * audio and a forced-alignment + leaky-graph validation pipeline distills
 * 10,000 verified hours in five subsets. All numbers from the paper:
 * Sections 2-4, Tables 1, 3-5, Figures 2-4.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/gigaspeech-interspeech2019.js"></script>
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

  /* ============ scene 1 — saturated benchmarks ============ */
  step("English ASR had a data problem, not a model problem. Wall Street Journal (80h, ~20 years old) sat at 2.32% WER, Switchboard/Fisher at 5.5%, and LibriSpeech - the popular choice - reached 1.9% on test-clean with just 1,000 hours of read speech. New techniques could no longer be told apart on benchmarks that were already solved.",
    "Benchmarks saturated: no headroom left to measure progress.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "Wall Street Journal", d1: "80h narrated news, ~20 yrs old", d2: "2.32% WER on eval92", c: C.red },
        { x: 365, t: "Switchboard / Fisher", d1: "262h + 1,698h phone speech", d2: "5.5% WER on Hub5'00", c: C.orange },
        { x: 670, t: "LibriSpeech", d1: "1,000h read audiobooks", d2: "1.9% WER test-clean", c: C.orange }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 130, width: 230, height: 190, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 18, 162, cd.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 18, 196, cd.d1, { "font-size": 13, fill: C.sub }));
        els.push(TX(g, cd.x + 18, 222, cd.d2, { "font-size": 13.5, "font-weight": 700, fill: cd.c }));
        els.push(TX(g, cd.x + 18, 258, "solved - no headroom", { "font-size": 12.5, fill: C.dim }));
      }
      els.push(TX(g, 60, 356, "TED-LIUM 3: 452h. People's Speech: 87,000h but 59 languages,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "mostly audiobook. SPGISpeech: 5,000h of earnings calls.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "WER left on WSJ eval92" },
        { x: 705, c: C.orange, label: "hours in LibriSpeech" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["2.32%", "1,000h"]);
        }
      };
    });

  /* ============ scene 2 — collect 40,000h ============ */
  step("Stage 1: collect. 24 topic categories (arts, science, sports...) seed podcast and YouTube selection - YouTube videos must ship human closed captions - while audiobooks come unfiltered. Result: ~40,000 hours mixing read speech and spontaneous speech across topics, the acoustic diversity the old corpora lacked.",
    "40,000 hours collected from three very different worlds.",
    function (g) {
      var els = [], i;
      var rows = [
        { t: "Audiobook", h: 2655, c: C.blue },
        { t: "Podcast", h: 3499, c: C.orange },
        { t: "YouTube", h: 3846, c: C.teal }
      ];
      els.push(TX(g, 60, 128, "XL subset composition (hours; full pool is ~40,000h)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 160 + i * 62;
        els.push(TX(g, 60, y + 22, r.t, { "font-size": 15, fill: C.sub }));
        els.push(S("rect", { x: 220, y: y, width: Math.round(r.h * 0.14), height: 30, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, 232 + Math.round(r.h * 0.14), y + 21, r.h.toLocaleString("en-US") + "h", { "font-size": 14, "font-weight": 700, fill: r.c }));
      }
      els.push(TX(g, 60, 356, "Read speech (audiobooks) + spontaneous speech (podcasts, YouTube)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "24 categories: arts, business, science, sports, health, kids...", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "hours in the XL subset" },
        { x: 705, c: C.blue, label: "topic categories used as seeds" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["10,000h", "24"]);
        }
      };
    });

  /* ============ scene 3 — six-stage pipeline ============ */
  step("The reusable part: six stages. Normalize text (YouTube caption timestamps are unreliable, so lines get spliced). Forced-align in two passes - a close-domain model seeds ~3,000h, an in-domain model aligns everything - with Smith-Waterman handling silence and punctuation. Segment at silences >1s and punctuation pauses >0.2s. Validate. Publish.",
    "Collect, normalize, align, segment, validate, publish.",
    function (g) {
      var els = [], i;
      var boxes = [
        { x: 60, y: 130, t: "1 Collect", d: "40,000h web audio" },
        { x: 365, y: 130, t: "2 Normalize", d: "case, numbers, dates" },
        { x: 670, y: 130, t: "3 Align", d: "2-pass Kaldi + SW" },
        { x: 670, y: 262, t: "4 Segment", d: "silence / punctuation" },
        { x: 365, y: 262, t: "5 Validate", d: "leaky graph decode" },
        { x: 60, y: 262, t: "6 Publish", d: "XS..XL + DEV/TEST" }
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        els.push(S("rect", { x: b.x, y: b.y, width: 230, height: 76, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, b.x + 16, b.y + 30, b.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, b.x + 16, b.y + 56, b.d, { "font-size": 13, fill: C.sub }));
      }
      els.push.apply(els, ARW(g, 290, 168, 363, 168, C.teal, false));
      els.push.apply(els, ARW(g, 595, 168, 668, 168, C.teal, false));
      els.push.apply(els, ARW(g, 785, 206, 785, 260, C.teal, false));
      els.push.apply(els, ARW(g, 670, 300, 597, 300, C.teal, false));
      els.push.apply(els, ARW(g, 365, 300, 292, 300, C.teal, false));
      els.push(TX(g, 60, 372, "Boundary silence truncated to 0.15s; segments >=20s dropped; punctuation kept as words.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.blue, label: "hours aligned in-domain (~3,000h seed)" },
        { x: 705, c: C.teal, label: "Opus 32 kbps: 8x smaller, ~free" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["3,000h", "8x"]);
        }
      };
    });

  /* ============ scene 4 — leaky alignment graph ============ */
  step("Stage 5's key idea: a leaky n-gram alignment graph. The bold path is ordinary forced alignment, but dotted arcs let the token leak from order-3 down to order-0 into a null state, wrapped by a garbage loop over the top 1,000 unigrams - and arcs back to the path. The decoder can now insert, delete or substitute against the reference, exposing what humans got wrong.",
    "Leak out, wander the garbage loop, come back - errors become visible.",
    function (g) {
      var els = [], i;
      var words = ["<s>", "A", "B", "C", "D", "E"];
      for (i = 0; i < words.length; i++) {
        var x = 120 + i * 120, y = 150;
        els.push(S("circle", { cx: x, cy: y, r: 21, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
        els.push(TX(g, x, y + 5, words[i], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        if (i > 0) els.push.apply(els, ARW(g, x - 99, y, x - 23, y, C.teal, false));
      }
      els.push(TX(g, 120, 112, "order 0..3 forced-alignment path", { "font-size": 13, fill: C.dim }));
      for (i = 0; i < words.length; i++) {
        els.push.apply(els, ARW(g, 120 + i * 120, 173, 300, 292, C.dim, true));
      }
      els.push(S("circle", { cx: 300, cy: 305, r: 24, fill: "#141b23", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 300, 310, "null", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(S("rect", { x: 420, y: 268, width: 250, height: 74, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 436, 294, "Garbage loop", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 436, 318, "top 1,000 unigram words", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 324, 305, 418, 305, C.orange, true));
      els.push.apply(els, ARW(g, 545, 268, 316, 172, C.orange, true));
      els.push(S("rect", { x: 700, y: 268, width: 200, height: 74, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 716, 294, "Filler loop", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 716, 318, "UM, AH, YOU KNOW...", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.orange, label: "unigrams in the garbage loop" },
        { x: 705, c: C.red, label: "insert / delete / substitute allowed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["1,000", "3 ops"]);
        }
      };
    });

  /* ============ scene 5 — filter or repair ============ */
  step("Validation decode scores every segment against its transcript. Above the WER cap the segment dies: 4% for XL podcast/YouTube, 0% for audiobooks and all smaller subsets. But throwing away every filler-heavy utterance would gut the corpus's diversity, so for XL a filler loop and disfluency detector rewrite the reference instead - dropped UM or repeated 'it's it's' count as correct.",
    "Drop the bad, repair the natural - never discard diversity blindly.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 122, width: 390, height: 216, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "WER cap: filter", { "font-size": 14.5, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 186, "- XL podcast / YouTube: cap 4%", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 210, "- audiobooks + XS/S/M/L: cap 0%", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 234, "- caught: a missed word YOU,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 256, "  a typo WILL#G (Figure 3)", { "font-size": 13.5, fill: C.sub }));
      els.push(S("rect", { x: 510, y: 122, width: 390, height: 216, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 530, 152, "Reference rewriting: repair", { "font-size": 14.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 530, 186, "- fillers ignored: AH, UH, UM,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 208, "  YOU KNOW, I MEAN...", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 232, "- disfluency: \"It's it's it's a", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 254, "  great thing!\" detected & fixed", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 282, "(XL only - keeps natural speech)", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 60, 366, "Segmentation quality checked on human-labeled DEV:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 388, "working point = 10,000h validated with max WER under 4%.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "WER cap: audiobooks + small subsets" },
        { x: 705, c: C.teal, label: "WER cap: XL podcast / YouTube" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["0%", "4%"]);
        }
      };
    });

  /* ============ scene 6 — headline: data scales the baseline ============ */
  step("Does the corpus work? Kaldi TEST WER falls monotonically with data: 22.14% at 250h (S), 17.53% at 1,000h (M), 16.28% at 2,500h (L), 14.84% at 10,000h (XL). Toolkit baselines on XL: ESPnet Conformer 10.80%, Pika RNN-T 12.30%, Athena 12.70%. GigaSpeech restored headroom - and became a standard benchmark.",
    "22.14 -> 14.84: ten times the data, four points of WER.",
    function (g) {
      var els = [], i;
      var rows = [
        { t: "S  (250h)", v: 22.14, c: C.red },
        { t: "M  (1,000h)", v: 17.53, c: C.orange },
        { t: "L  (2,500h)", v: 16.28, c: C.orange },
        { t: "XL (10,000h)", v: 14.84, c: C.teal }
      ];
      var x0 = 320, scale = 24;
      els.push(TX(g, x0, 128, "Kaldi TEST WER (%) by training subset", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 148 + i * 48;
        els.push(TX(g, 60, y + 21, r.t, { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: x0, y: y, width: Math.round(r.v * scale), height: 28, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, x0 + Math.round(r.v * scale) + 10, y + 20, r.v.toFixed(2), { "font-size": 14, "font-weight": 700, fill: r.c }));
      }
      els.push(TX(g, 60, 356, "XL baselines: ESPnet Conformer 10.80 | Pika RNN-T 12.30 | Athena 12.70", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 380, "Opus-compressed training audio costs only 0.1-0.2% WER.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "TEST WER at 250h (S subset)" },
        { x: 705, c: C.teal, label: "TEST WER at 10,000h (XL subset)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["22.14", "14.84"]);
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
    TX(svg, 40, 54, "10,000 Hours of Verified Speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al. (Interspeech 2021): GigaSpeech - 40,000h of web audio, distilled into a benchmark ASR corpus", { "font-size": 16, fill: C.sub });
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