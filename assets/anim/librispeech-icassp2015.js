/* LibriSpeech: an ASR corpus based on public domain audio books (Panayotov, Chen, Povey, Khudanpur - ICASSP 2015).
 * Two-stage forced alignment turns ~8000 public-domain audiobooks into 1000 h of labeled English speech;
 * a DNN trained on it beats a WSJ-trained system on matched data (5.66 vs 9.19 WER on WSJ eval'93).
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/librispeech-icassp2015.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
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

  /* deterministic squiggle that reads as a waveform */
  function wave(parent, x0, x1, yc, amp, color) {
    var d = "M" + x0 + "," + yc, x;
    for (x = x0 + 8; x <= x1; x += 8) {
      var y = yc + amp * Math.sin((x - x0) * 0.09) * Math.sin((x - x0) * 0.021 + 1.7)
              + amp * 0.35 * Math.sin(x * 0.63 + 0.4);
      d += " L" + x + "," + y.toFixed(1);
    }
    return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 1.4, opacity: 0.9 }, parent);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — labeled speech is the bottleneck ============ */
  step("ASR needs thousands of labeled hours, but commercial corpora like WSJ give ~82 licensed ones. LibriVox audiobooks and Gutenberg books are free.",
    "The bottleneck: 82 licensed hours vs thousands of free-but-unlabeled audiobook hours.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Speech data available in 2014:", { "font-size": 15, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 138, width: 51, height: 28, rx: 4, fill: "#3d232a", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 142, 157, "WSJ: 82 labeled hours (licensed, read speech)", { "font-size": 13, fill: C.ink }));
      els.push(S("rect", { x: 80, y: 182, width: 620, height: 28, rx: 4, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 142, 201, "LibriVox: ~8000 public-domain audiobooks + matching Gutenberg texts", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 80, 234, "(bars: 82 h vs the 1000 h this paper releases)", { "font-size": 12, fill: C.dim }));
      els.push(wave(g, 80, 880, 300, 26, C.teal));
      els.push(TX(g, 80, 262, "the audio exists - what is missing is exact timestamps and verbatim transcripts", { "font-size": 14, fill: C.sub }));
      for (k = 0; k < 3; k++) {
        els.push(TX(g, 160 + k * 300, 350, ["no labels", "no timings", "no transcripts"][k], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      }
      els.push(TX(g, 480, 392, "The text is already written: can software align the audio to the books for free?", { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "labeled hours in WSJ" },
        { x: 660, c: C.teal, label: "hours released by this paper" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["82 h", "1000 h"]);
        }
      };
    });

  /* ============ scene 2 — stage 1: decode, align, islands of confidence ============ */
  step("Stage 1: a rough VoxForge model decodes each chapter; Smith-Waterman keeps the largest matching region, and exact matches of 12+ phones become islands of confidence.",
    "Stage 1: rough decode, then islands of confidence - exact matches of 12+ phones.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "book text (reference):", { "font-size": 14, fill: C.sub }));
      var ref = "A FAMILY OF TEN CHILDREN   WILL ALWAYS   BE FOUND   ...";
      els.push(TX(g, 80, 150, ref, { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(S("rect", { x: 74, y: 132, width: 236, height: 26, rx: 4, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 560, 150, "island: exact match, >= 12 phones", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 80, 190, "stage-1 decode (hypothesis, rough):", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 218, "sil  A FAMILY OF TEN CHILDREN  WILL  #del  ALWAYS  b iy CALLED ...", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.orange }));
      els.push.apply(els, ARW(g, 192, 158, 192, 176, C.teal, false));
      els.push(wave(g, 80, 880, 272, 22, C.blue));
      els.push(TX(g, 80, 320, "Smith-Waterman local alignment keeps only the largest similar region;", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 344, "the rest of the chapter is thrown away - accuracy does not matter yet.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 380, "Segments: <= 35 s, split only at silences of >= 0.5 s that lie inside islands.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "min phones for an island" },
        { x: 660, c: C.blue, label: "max segment length" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["12", "35 s"]);
        }
      };
    });

  /* ============ scene 3 — stage 2: constrained decoding as a filter ============ */
  step("Stage 2 decodes against a per-segment grammar of transcript words plus a phone bigram: it may return to word x or x+1 only, so any deviation is rejected.",
    "Stage 2: a pushdown-style grammar accepts true speech and rejects reader errors.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "grammar for one segment (transcript words + phone bigram):", { "font-size": 14, fill: C.sub }));
      var words = ["A", "FAMILY", "OF", "TEN"], kx;
      for (kx = 0; kx < 4; kx++) {
        els.push(S("rect", { x: 90 + kx * 170, y: 140, width: 130, height: 40, rx: 5, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
        els.push(TX(g, 155 + kx * 170, 165, words[kx], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      for (kx = 0; kx < 4; kx++) {
        els.push.apply(els, ARW(g, 222 + kx * 170, 160, 256 + kx * 170, 160, C.teal, false));
        els.push.apply(els, ARW(g, 195 + kx * 170, 192, 115 + kx * 170, 192, C.teal, true));
      }
      els.push(TX(g, 90, 214, "solid: word accepted, advance   -   dashed: return to word x or x+1 (insertion, substitution, deletion)", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 80, y: 236, width: 800, height: 34, rx: 5, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 96, 258, "ACCEPT: audio matches transcript within the grammar (fMLLR speaker adaptation applied)", { "font-size": 13, fill: C.teal }));
      els.push(S("rect", { x: 80, y: 280, width: 800, height: 34, rx: 5, fill: "#3d232a", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 96, 302, "REJECT: reader swapped two words -> the grammar cannot reach that path -> segment dropped", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 80, 352, "The strict grammar turns alignment into a filter: whatever survives stage 2 is trusted training data.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 388, "False rejections exist (a 1-2 phone word absorbed into a silence reads as a deletion) and are accepted.", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "compute: 2 AWS boxes" },
        { x: 660, c: C.teal, label: "aligned audio (initial set)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["~65 h", "1200 h"]);
        }
      };
    });

  /* ============ scene 4 — rank speakers, split clean vs other ============ */
  step("A model trained only on WSJ recognizes the whole corpus; its WER against the reference ranks speakers - lower-WER half is clean, higher is other. Dev/test draw 20M+20F at random.",
    "An independent WSJ model ranks speakers: low WER = clean, high WER = other.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "speaker ranking by WER under a WSJ si-84 model:", { "font-size": 14, fill: C.sub }));
      var spk = [
        ["spk A", "4.1"], ["spk B", "5.0"], ["spk C", "6.3"],
        ["spk D", "11.8"], ["spk E", "16.2"], ["spk F", "21.7"]
      ];
      for (k = 0; k < 6; k++) {
        var clean = k < 3;
        els.push(S("rect", { x: 90, y: 140 + k * 42, width: 200, height: 34, rx: 5, fill: "#141b23", stroke: clean ? C.teal : C.red, opacity: 0 }, g));
        els.push(TX(g, 104, 162 + k * 42, spk[k][0], { "font-size": 14, "font-family": "ui-monospace,monospace", fill: C.ink }));
        els.push(TX(g, 262, 162 + k * 42, spk[k][1] + " % WER", { "font-size": 13, "text-anchor": "end", fill: clean ? C.teal : C.red }));
      }
      els.push.apply(els, ARW(g, 310, 212, 360, 212, C.teal, false));
      els.push(TX(g, 372, 200, "clean (lower WER)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 372, 222, "-> train-clean-100 / 360, dev-clean, test-clean", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 310, 340, 360, 340, C.red, false));
      els.push(TX(g, 372, 328, "other (higher WER)", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 372, 350, "-> train-other-500; dev/test-other from the 3rd quartile", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 90, 402, "dev/test-clean: 20 male + 20 female at random (~5 h 20 m each); clean train speakers capped at 25 min.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "hours in each dev/test set" },
        { x: 660, c: C.blue, label: "cap per clean train speaker" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["5 h 20 m", "25 min"]);
        }
      };
    });

  /* ============ scene 5 — leak-free language-model text ============ */
  step("Language models come from Gutenberg text: books too similar to test/dev are dropped (title 3-gram cosine over 0.7, or over 1% shared 5-grams), leaving ~14,500 books.",
    "LM text is filtered against test/dev books so no test material leaks into training.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Gutenberg text pool for the 3- and 4-gram language models:", { "font-size": 14, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 140, width: 800, height: 36, rx: 5, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 96, 163, "~22,000 candidate public-domain books", { "font-size": 14, fill: C.ink }));
      els.push.apply(els, ARW(g, 480, 178, 480, 204, C.orange, false));
      els.push(S("rect", { x: 80, y: 208, width: 800, height: 36, rx: 5, fill: "#3d232a", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 96, 231, "drop books with title cosine > 0.7 vs test/dev books, or > 1% shared 5-grams", { "font-size": 14, fill: C.red }));
      els.push.apply(els, ARW(g, 480, 246, 480, 272, C.teal, false));
      els.push(S("rect", { x: 80, y: 276, width: 800, height: 36, rx: 5, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 96, 299, "survivors: ~14,500 books - 803M tokens, 900K unique words", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 80, 348, "Why: a language model that memorized test text would inflate rescoring gains that no new data could reproduce.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 384, "Kneser-Ney smoothing; 3-gram perplexity 170 (4-gram ~150), OOV rate ~0.4%.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "books kept for LM training" },
        { x: 660, c: C.blue, label: "tokens in those books" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["14,500", "803M"]);
        }
      };
    });

  /* ============ scene 6 — the payoff: scale beats domain match ============ */
  step("The payoff: a DNN trained only on mismatched 960 h of LibriSpeech scores 5.66 WER on WSJ - beating the WSJ-trained SAT system (9.19) and nearly matching the WSJ-trained DNN (5.74).",
    "960 h of mismatched open data beat 82 h of matched licensed data.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "WER on WSJ eval'93 (open-vocabulary 60K):", { "font-size": 15, fill: C.sub }));
      var rows = [
        ["WSJ SAT (si-284, matched 82 h)", 9.19, C.red, "trained on WSJ itself"],
        ["WSJ DNN (si-284, matched 82 h)", 5.74, C.blue, "matched data, deeper model"],
        ["LibriSpeech DNN (960 h, mismatched)", 5.66, C.teal, "trained only on audiobooks"]
      ];
      for (k = 0; k < 3; k++) {
        var y = 156 + k * 76, hot = (k === 2);
        els.push(TX(g, 80, y + 20, rows[k][0], { "font-size": 15, "font-weight": hot ? 800 : 600, fill: hot ? C.ink : C.sub }));
        els.push(S("rect", { x: 80, y: y + 30, width: rows[k][1] * 62, height: 30, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 92 + rows[k][1] * 62, y + 52, rows[k][1].toFixed(2) + " %", { "font-size": 16, "font-weight": 800, fill: rows[k][2] }));
        els.push(TX(g, 660, y + 18, rows[k][3], { "font-size": 13, fill: C.dim }));
      }
      els.push(TX(g, 80, 392, "More open data beats closer domain match - the finding that made LibriSpeech the default English ASR benchmark.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "LibriSpeech DNN WER" },
        { x: 660, c: C.red, label: "WSJ SAT WER" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["5.66", "9.19"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LibriSpeech: 1000 hours from free audiobooks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Panayotov, Chen, Povey & Khudanpur (ICASSP 2015): forced alignment over LibriVox audio", { "font-size": 17, fill: C.sub });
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