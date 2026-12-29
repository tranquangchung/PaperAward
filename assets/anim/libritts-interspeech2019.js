/* LibriTTS: A Corpus Derived from LibriSpeech for Text-to-Speech (Interspeech 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/libritts-interspeech2019.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: an ASR corpus is not a TTS corpus ---------- */
  step("LibriSpeech was built for ASR, and three of its choices are poison for TTS: 16 kHz audio has no high-frequency content, cuts at 0.3 s silences destroy sentence prosody, and uppercased, unpunctuated text erases emphasis and pauses. Its 'clean' subsets can still be noisy.",
    "Five things wrong with LibriSpeech for TTS",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 380, 300, "For ASR: fine", C.teal);
      TX(g1, 80, 172, "982 h, 2,484 speakers", { "font-size": 15, fill: C.sub });
      TX(g1, 80, 202, "CC-BY 4.0 license", { "font-size": 15, fill: C.sub });
      TX(g1, 80, 232, "gender-balanced subsets", { "font-size": 15, fill: C.sub });
      TX(g1, 80, 274, "16 kHz is enough to", { "font-size": 13.5, fill: C.dim });
      TX(g1, 80, 296, "recognize words - the", { "font-size": 13.5, fill: C.dim });
      TX(g1, 80, 318, "ASR task throws away", { "font-size": 13.5, fill: C.dim });
      TX(g1, 80, 340, "timbre and bandwidth.", { "font-size": 13.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 480, 110, 420, 300, "For TTS: five problems", C.red);
      var bad = [
        "16 kHz audio; TTS needs 24-48 kHz",
        "cuts at silences > 0.3 s, not sentences",
        "uppercase text, punctuation removed",
        "paragraph positions discarded",
        "'clean' subsets still contain noise"
      ];
      bad.forEach(function (b, i) {
        TX(g2, 500, 172 + i * 44, (i + 1) + ".", { "font-size": 15, "font-weight": 700, fill: C.red });
        TX(g2, 522, 172 + i * 44, b, { "font-size": 14.5, fill: C.sub });
      });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.45));
      };
    });

  /* ---------- scene 2: the rebuild pipeline ---------- */
  step("So the authors go back to LibriSpeech's sources - LibriVox MP3 chapters and Gutenberg book texts - and rebuild: normalize text, match chapters to books with cloud ASR, force-align with a modified YouTube auto-sync (keep only zero-edit-distance sentences), then filter by length and WADA-SNR. The output is sentence-level 24 kHz clips.",
    "From audiobook sources to sentence-level clips",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      box(g1, 60, 130, 260, 62, "", C.ink, 14);
      TX(g1, 190, 156, "LibriVox MP3 chapters", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(g1, 190, 176, "+ Gutenberg book texts", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      box(g1, 380, 130, 240, 62, "", C.blue, 14);
      TX(g1, 500, 156, "split paragraphs /", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      TX(g1, 500, 176, "sentences + WFST norm.", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      box(g1, 680, 130, 220, 62, "", C.orange, 14);
      TX(g1, 790, 156, "Cloud STT transcription", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      TX(g1, 790, 176, "matched to book text", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      arrow(g1, 320, 161, 380, 161, C.dim);
      arrow(g1, 620, 161, 680, 161, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      box(g2, 680, 260, 220, 62, "", C.purple, 14);
      TX(g2, 790, 286, "auto-sync force-align", { "font-size": 13.5, fill: C.purple, "text-anchor": "middle" });
      TX(g2, 790, 306, "keep edit distance = 0", { "font-size": 13.5, fill: C.purple, "text-anchor": "middle" });
      arrow(g2, 790, 192, 790, 260, C.dim);
      box(g2, 380, 260, 240, 62, "", C.orange, 14);
      TX(g2, 500, 286, "filters: > 71 words,", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      TX(g2, 500, 306, "WADA-SNR < 20 / 0 dB", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      arrow(g2, 680, 291, 620, 291, C.dim);
      box(g2, 60, 260, 260, 62, "", C.teal, 14);
      TX(g2, 190, 286, "585.80 h @ 24 kHz,", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 190, 306, "2,456 speakers, sentences", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      arrow(g2, 380, 291, 320, 291, C.dim);

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 60, 392, "Both original and normalized text ship with every clip,", { "font-size": 14.5, fill: C.ink });
      TX(g3, 60, 416, "and neighbouring sentences stay reachable - the prosody", { "font-size": 14.5, fill: C.ink });
      TX(g3, 60, 440, "context LibriSpeech threw away.", { "font-size": 14.5, fill: C.ink });
      TX(g3, 60, 470, "Same speakers, same subset splits, same license.", { "font-size": 13.5, fill: C.dim });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.3));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 3: the filtering funnel (Table 3) ---------- */
  step("The strict rules cost a lot of audio. In train-clean-360, 262,107 candidate sentences shrink to 116,500: 78,058 fail alignment, 1,805 are too long, 65,718 fall under the 20 dB SNR floor. In train-other-500 the 0 dB floor removes almost nothing, so 205,044 of 332,816 survive.",
    "What the filters remove (Table 3)",
    function (g) {
      panel(g, 60, 110, 840, 300, "Sentences: original vs final", C.ink);
      var rows = [
        { n: "train-clean-360", orig: 262107, fin: 116500, cut: "-78,058 not aligned, -1,805 too long, -26 word-dur, -65,718 SNR" },
        { n: "train-other-500", orig: 332816, fin: 205044, cut: "-125,806 not aligned, -1,409 too long, -72 word-dur, -485 SNR" }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 176 + i * 114;
        TX(g, 80, y - 8, r.n, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var wo = r.orig / 332816 * 700, wf = r.fin / 332816 * 700;
        bars.push({ el: S("rect", { x: 80, y: y, width: 0, height: 26, rx: 6, fill: C.dim }, g), w: wo });
        bars.push({ el: S("rect", { x: 80, y: y + 32, width: 0, height: 26, rx: 6, fill: i === 0 ? C.teal : C.blue }, g), w: wf, to: true });
        bars[bars.length - 1].tx = TX(g, 80 + wf + 10, y + 51, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
        bars[bars.length - 1].v = r.fin.toLocaleString("en-US");
        bars[bars.length - 2].tx2 = TX(g, 80 + wo + 10, y + 19, "", { "font-size": 14, fill: C.sub });
        bars[bars.length - 2].v2 = r.orig.toLocaleString("en-US");
        TX(g, 80, y + 82, r.cut, { "font-size": 13, fill: C.red });
      });
      TX(g, 80, 396, "grey = original candidates, colored = final output; the red line lists every removed batch.", { "font-size": 13, fill: C.dim });
      return function (t) {
        for (var i = 0; i < bars.length; i++) {
          var tt = ease((t - 0.08 * i) / 0.4);
          bars[i].el.setAttribute("width", (bars[i].w * tt).toFixed(1));
          if (bars[i].tx) bars[i].tx.textContent = tt > 0.9 ? bars[i].v : "";
          if (bars[i].tx2) bars[i].tx2.textContent = tt > 0.9 ? bars[i].v2 : "";
        }
      };
    });
  /* ---------- scene 4: corpus statistics ---------- */
  step("What comes out is smaller but far denser: 585.80 hours - about 60% of LibriSpeech's 982 h - but every utterance is a sentence, resampled to 24 kHz, with original and normalized text. 1,185 female and 1,271 male speakers, median per-speaker audio duration ~900 s versus ~1,500 s in LibriSpeech.",
    "585.80 h of dense, sentence-level audio",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 400, 150, "Yield", C.teal);
      TX(g1, 80, 172, "585.80 h of 982 h", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g1, 80, 198, "7 subsets: 3 train, 2 dev, 2 test", { "font-size": 14, fill: C.sub });
      TX(g1, 80, 226, "60% kept, all at 24 kHz", { "font-size": 14, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 500, 110, 400, 150, "Speakers", C.blue);
      TX(g2, 520, 172, "2,456 total", { "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(g2, 520, 198, "1,185 female  /  1,271 male", { "font-size": 14, fill: C.sub });
      TX(g2, 520, 226, "same ids & subset splits as", { "font-size": 14, fill: C.dim });
      TX(g2, 520, 246, "LibriSpeech (train/dev/test)", { "font-size": 14, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      panel(g3, 60, 290, 840, 160, "Median audio duration per speaker", C.orange);
      var bw = 260;
      TX(g3, 100, 360, "LibriSpeech", { "font-size": 14.5, fill: C.dim });
      var barA = S("rect", { x: 240, y: 344, width: 0, height: 24, rx: 6, fill: C.dim }, g3);
      TX(g3, 240 + bw + 12, 361, "~1,500 s", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g3, 100, 408, "LibriTTS", { "font-size": 14.5, fill: C.orange });
      var barB = S("rect", { x: 240, y: 392, width: 0, height: 24, rx: 6, fill: C.orange }, g3);
      TX(g3, 240 + 150 + 12, 409, "~900 s", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g3, 560, 380, "fewer long paragraphs,", { "font-size": 13.5, fill: C.dim });
      TX(g3, 560, 400, "cleaner sentence units", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.2) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.45) / 0.35));
        var w = ease((t - 0.45) / 0.4);
        barA.setAttribute("width", (bw * w).toFixed(1));
        barB.setAttribute("width", (bw * (900 / 1500) * w).toFixed(1));
      };
    });

  /* ---------- scene 5: subjective quality (Table 4, speakers 19 & 5717) ---------- */
  step("MOS ratings tell the real story. Speaker 19: the same GMVAE-Tacotron model scores 4.39 on 24 kHz LibriTTS audio vs 4.03 on the same speaker's LibriSpeech audio - the gain comes from the corpus and the sampling rate, not the model. Speaker 5717 improves less (3.72 vs 3.63). Across six evaluation speakers, five scored above 4.0 MOS on LibriTTS.",
    "Same model, better audio: speaker 19",
    function (g) {
      panel(g, 60, 110, 840, 250, "Naturalness MOS (Table 4)", C.ink);
      var data = [
        { n: "LibriSpeech (16k)", a: 4.03, b: 3.63 },
        { n: "LibriTTS (16k)", a: 4.19, b: 3.55 },
        { n: "LibriTTS (24k)", a: 4.39, b: 3.72 },
        { n: "Natural", a: 4.57, b: 4.46 }
      ];
      var x0 = 240, sc = 130; /* 3.0 -> 0, 5.0 -> 260 */
      var bars = [], labs = [];
      data.forEach(function (d, i) {
        var y = 150 + i * 46;
        TX(g, 80, y + 16, d.n, { "font-size": 14, fill: i === 3 ? C.teal : C.sub });
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 18, rx: 5, fill: i === 3 ? C.teal : C.blue }, g), w: (d.a - 3) / 2 * sc });
        bars.push({ el: S("rect", { x: x0, y: y + 20, width: 0, height: 18, rx: 5, fill: i === 3 ? C.teal : C.purple }, g), w: (d.b - 3) / 2 * sc });
        labs.push({ el: TX(g, x0 + 8, y + 13, "", { "font-size": 12.5, "font-weight": 700, fill: i === 3 ? C.teal : C.blue }), v: d.a.toFixed(2), get: function () { return bars[i * 2].w; } });
        labs.push({ el: TX(g, x0 + 8, y + 33, "", { "font-size": 12.5, fill: i === 3 ? C.teal : C.purple }), v: d.b.toFixed(2), get: function () { return bars[i * 2 + 1].w; } });
      });
      TX(g, 80, 385, "blue = speaker 19, purple = speaker 5717; teal = natural speech. Naturalness rated 1-5.", { "font-size": 13, fill: C.dim });
      var gaps = S("g", { opacity: 0 }, g);
      TX(gaps, 640, 175, "16k→24k:", { "font-size": 13.5, fill: C.dim });
      TX(gaps, 640, 195, "female avg +0.175", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(gaps, 640, 218, "male avg +0.133", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(gaps, 640, 246, "LibriSpeech→", { "font-size": 13.5, fill: C.dim });
      TX(gaps, 640, 266, "LibriTTS 16k:", { "font-size": 13.5, fill: C.dim });
      TX(gaps, 640, 286, "female avg +0.15", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(gaps, 640, 309, "sp.5717  −0.03", { "font-size": 14, "font-weight": 700, fill: C.red });
      return function (t) {
        var w = ease(t / 0.55);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          labs[i].el.setAttribute("x", (x0 + full + 8).toFixed(1));
          labs[i].el.textContent = w > 0.85 ? labs[i].v : "";
        }
        gaps.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("LibriTTS: the same 982 hours of audiobooks, rebuilt for listening instead of recognition - 585.80 hours at 24 kHz, 2,456 speakers, sentence-level units with both original and normalized text, and measurable MOS gains from the better audio. The most-used TTS corpus from open audiobooks.",
    "Headline result",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 840, 220, "Why it matters", C.teal);
      TX(g1, 80, 172, "Bandwidth, prosody and punctuation restored for TTS", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 202, "Free CC-BY audio that is legal to train commercial TTS on", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 232, "Sentence units keep neighboring-sentence context reachable", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 272, "Downloadable at openslr.org/60", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "hours @ 24 kHz" },
        { x: 480, c: C.blue, label: "speakers" },
        { x: 780, c: C.orange, label: "of 6 eval speakers MOS > 4.0" }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        var w = ease((t - 0.3) / 0.55);
        cnt.hide(t > 0.12 ? 1 : 0);
        cnt.set([
          (585.8 * w).toFixed(1),
          Math.round(2456 * w).toLocaleString("en-US"),
          String(Math.round(5 * w))
        ]);
      };
    });

  /* ---------- mount ---------- */
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i;
    for (i = 0; i <= 90; i++) {
      var u = i / 90;
      var v = Math.sin(u * 22 + seed) * Math.sin(u * 7.3 + seed * 2) * 0.8 + Math.sin(u * 51 + seed * 3) * 0.2;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 + v * h / 2).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 2, opacity: 0.9 }, g);
  }

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["ASR corpus != TTS corpus", "Rebuilding from the sources", "The filtering funnel", "Dense, sentence-level audio", "Same model, better audio", "LibriTTS: rebuilt for TTS"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  LibriTTS: A Corpus Derived from LibriSpeech for Text-to-Speech (Zen et al., Interspeech 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();