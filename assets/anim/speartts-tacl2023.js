/* Speak, Read and Prompt: High-Fidelity Text-to-Speech with Minimal Supervision (TACL 2023)
 * — Kharitonov, Vincent, Borsos, Marinier, Girgin, Pietquin, Sharifi, Tagliasacchi, Zeghidour. Google Research / DeepMind.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/speartts-tacl2023.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: the data problem ---------- */
  step("Conventional TTS buys quality with hours of transcribed speech; SPEAR-TTS asks for 15 minutes plus a mountain of unlabeled audio.",
    "Parallel data is the bottleneck - most of the world's languages do not have hours of transcribed speech to spare.",
    function (g) {
      var pL = panel(g, 40, 105, 420, 370, { title: "Conventional supervised TTS", tcolor: C.red });
      var pR = panel(g, 500, 105, 420, 370, { title: "SPEAR-TTS", tcolor: C.teal });
      function logw(h) { return 4 + 340 * Math.log(1 + h) / Math.log(60001); }
      function bar(p, x, y, wT, color, label, val) {
        TX(p, x, y - 8, label, { "font-size": 14, fill: C.sub });
        var r = S("rect", { x: x, y: y, width: 2, height: 26, rx: 4, fill: color }, p);
        var inside = wT > 60;
        var vt = TX(p, inside ? x + wT - 10 : x + wT + 10, y + 19, val,
          { "font-size": 14, "font-weight": 700, fill: inside ? "#0e1217" : C.ink,
            "text-anchor": inside ? "end" : "start", opacity: 0 });
        return { rect: r, val: vt, w: wT, x: x };
      }
      var b1 = bar(pL, 70, 175, logw(24), C.orange, "FastSpeech2-LR - transcribed", "24 h");
      var b2 = bar(pL, 70, 250, logw(600), C.red, "YourTTS - transcribed", "~600 h");
      var b3 = bar(pR, 530, 175, logw(60000), C.blue, "unlabeled audio (no transcripts)", "60,000 h");
      var b4 = bar(pR, 530, 250, logw(0.25), C.teal, "paired text-speech data", "15 min");
      var nL = TX(pL, 70, 310, "Bar length - log scale. Conventional quality", { "font-size": 14, fill: C.dim, opacity: 0 });
      var nL2 = TX(pL, 70, 332, "assumes dozens to hundreds of labeled hours -", { "font-size": 14, fill: C.dim, opacity: 0 });
      var nL3 = TX(pL, 70, 354, "a price most languages cannot pay.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var nR = TX(pR, 530, 310, "The huge corpus carries no transcripts at all;", { "font-size": 14, fill: C.dim, opacity: 0 });
      var nR2 = TX(pR, 530, 332, "only 15 minutes of one speaker are paired.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var nR3 = TX(pR, 530, 354, "A 3-second clip supplies the voice.", { "font-size": 14, fill: C.teal, opacity: 0 });
      return {
        update: function (e) {
          b1.rect.setAttribute("width", Math.max(2, b1.w * ease(clamp(e * 2.2, 0, 1))));
          b2.rect.setAttribute("width", Math.max(2, b2.w * ease(clamp(e * 2.2 - 0.25, 0, 1))));
          b3.rect.setAttribute("width", Math.max(2, b3.w * ease(clamp(e * 2.2 - 0.45, 0, 1))));
          b4.rect.setAttribute("width", Math.max(2, b4.w * ease(clamp(e * 2.2 - 0.7, 0, 1))));
          b1.val.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          b2.val.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          b3.val.setAttribute("opacity", clamp(e * 3 - 1.1, 0, 1));
          b4.val.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          var nn = clamp((e - 0.75) * 5, 0, 1);
          nL.setAttribute("opacity", nn); nL2.setAttribute("opacity", nn); nL3.setAttribute("opacity", nn);
          nR.setAttribute("opacity", nn); nR2.setAttribute("opacity", nn); nR3.setAttribute("opacity", nn);
        }
      };
    });

  /* ---------- scene 2: two levels of discrete speech ---------- */
  step("One second of speech becomes two token streams: 25 semantic tokens for what is said, 150 acoustic tokens for how it sounds.",
    "Semantic tokens are close to text; acoustic tokens are close to sound - both can be extracted from audio alone.",
    function (g) {
      var pA = panel(g, 40, 105, 880, 150, { title: "Semantic - what was said", tcolor: C.teal });
      var sqs = [];
      for (var i = 0; i < 25; i++) {
        sqs.push(S("rect", { x: 70 + i * 21, y: 160, width: 16, height: 20, rx: 3,
          fill: C.teal, opacity: 0.12 }, pA));
      }
      var aL1 = TX(pA, 640, 170, "25 tok/s - vocab 512", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var aL2 = TX(pA, 640, 192, "225 bit/s", { "font-size": 13, fill: C.sub, opacity: 0 });
      var aL3 = TX(pA, 70, 218, "w2v-BERT 7th layer + k-means, consecutive repeats removed", { "font-size": 13, fill: C.dim, opacity: 0 });
      var pB = panel(g, 40, 275, 880, 150, { title: "Acoustic - how it sounds", tcolor: C.orange });
      var tks = [];
      for (var j = 0; j < 55; j++) {
        tks.push(S("rect", { x: 70 + j * 14, y: 322, width: 9, height: 20, rx: 2,
          fill: C.orange, opacity: 0.1 }, pB));
      }
      var bL1 = TX(pB, 70, 372, "SoundStream 3x1024 residual VQ - 150 tok/s - 1500 bit/s", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var bL2 = TX(pB, 70, 396, "carries voice, prosody, and even the recording hiss of the corpus", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note = TX(g, 480, 470, "Same audio, two resolutions: a 6x gap that shapes the whole recipe.", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 25; i++) sqs[i].setAttribute("opacity", 0.12 + 0.88 * clamp(e * 6 - i * 0.02, 0, 1));
          aL1.setAttribute("opacity", clamp(e * 4 - 0.7, 0, 1));
          aL2.setAttribute("opacity", clamp(e * 4 - 0.8, 0, 1));
          aL3.setAttribute("opacity", clamp(e * 4 - 0.9, 0, 1));
          for (var j = 0; j < 55; j++) tks[j].setAttribute("opacity", 0.1 + 0.9 * clamp(e * 5 - 1 - j * 0.01, 0, 1));
          bL1.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1));
          bL2.setAttribute("opacity", clamp(e * 4 - 1.8, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.9) * 10, 0, 1));
        }
      };
    });

  /* ---------- scene 3: the pipeline ---------- */
  step("Text goes through S1 ('reading') into semantic tokens; S2 ('speaking') turns them into acoustic tokens; a frozen SoundStream decoder renders the waveform.",
    "Only the first stage ever touches transcripts - everything after the pivot is audio-to-audio translation.",
    function (g) {
      function node(x, y, w, name, sub, color) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: 70, rx: 9, fill: "#141b23", stroke: color, "stroke-width": 1.5 }, p);
        TX(p, x + w / 2, y + 28, name, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(p, x + w / 2, y + 50, sub, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        return p;
      }
      var n1 = node(45, 165, 125, "text", "phonemes", C.sub);
      var n2 = node(194, 165, 125, "S1 reading", "T5-Large", C.teal);
      var n3 = node(343, 165, 125, "semantic", "25 tok/s", C.teal);
      var n4 = node(492, 165, 125, "S2 speaking", "decoder", C.orange);
      var n5 = node(641, 165, 125, "acoustic", "150 tok/s", C.orange);
      var n6 = node(790, 165, 125, "SoundStream", "frozen dec", C.blue);
      var a1 = arrow(g, 172, 200, 20, C.dim, 2.5);
      var a2 = arrow(g, 321, 200, 20, C.teal, 2.5);
      var a3 = arrow(g, 470, 200, 20, C.dim, 2.5);
      var a4 = arrow(g, 619, 200, 20, C.orange, 2.5);
      var a5 = arrow(g, 768, 200, 20, C.dim, 2.5);
      var t1 = TX(g, 256, 275, "15 min of", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var t2 = TX(g, 256, 293, "paired data", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var t3 = TX(g, 554, 275, "60,000 h of", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var t4 = TX(g, 554, 293, "audio only", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var wave = S("path", { d: "M 795 285 l 8 -14 l 8 28 l 8 -28 l 8 28 l 8 -28 l 8 28 l 8 -14",
        fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var wt = TX(g, 852, 330, "waveform", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var note = TX(g, 480, 420, "Prompted mode prepends a 3-second clip: S2 continues its acoustic tokens instead of picking a random voice.",
        { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 448, "The prompt's voice is the anchor - no speaker embeddings anywhere.",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          var ns = [n1, n2, n3, n4, n5, n6];
          for (var i = 0; i < 6; i++) ns[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          var as = [a1, a2, a3, a4, a5];
          for (var k = 0; k < 5; k++) as[k].grow(clamp(e * 6 - k - 0.4, 0, 1));
          var tt = clamp((e - 0.6) * 4, 0, 1);
          t1.setAttribute("opacity", tt); t2.setAttribute("opacity", tt);
          t3.setAttribute("opacity", tt); t4.setAttribute("opacity", tt);
          wave.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          wt.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.75) * 5, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.85) * 5, 0, 1));
        }
      };
    });  /* ---------- scene 4: the supervision recipe + CER ---------- */
  step("Backtranslation turns one small parallel set into 551 hours of synthetic pairs; pretraining plus backtranslation cuts the 15-minute CER more than any other lever.",
    "From-scratch training is unintelligible at 15 minutes - the recipe, not the data volume, is doing the work.",
    function (g) {
      var pL = panel(g, 40, 105, 430, 370, { title: "The recipe for S1", tcolor: C.teal });
      var steps = [
        ["1", "Pretrain P - denoise tokens", "60,000 h audio only - drop 0.6"],
        ["2", "Backtranslate - decoder only", "semantic tokens back to text"],
        ["3", "Transcribe 551 h LibriTTS", "synthetic pairs, audio discarded"],
        ["4", "Finetune S1", "synthetic pairs + 15 min real"]
      ];
      var groups = [];
      for (var i = 0; i < 4; i++) {
        var y = 160 + i * 76;
        var gr = S("g", { opacity: 0 }, pL);
        S("circle", { cx: 75, cy: y + 12, r: 15, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, gr);
        TX(gr, 75, y + 17, steps[i][0], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        TX(gr, 102, y + 8, steps[i][1], { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(gr, 102, y + 30, steps[i][2], { "font-size": 13, fill: C.sub });
        if (i < 3) S("line", { x1: 75, y1: y + 30, x2: 75, y2: y + 58, stroke: C.line, "stroke-width": 2 }, gr);
        groups.push(gr);
      }
      var pR = panel(g, 510, 105, 410, 370, { title: "Character error rate - 15 minutes", tcolor: C.orange });
      function crow(y, label, val, wT, color) {
        TX(pR, 540, y - 6, label, { "font-size": 13, fill: C.sub });
        var r = S("rect", { x: 540, y: y, width: 2, height: 22, rx: 4, fill: color }, pR);
        var vt = TX(pR, 540 + Math.max(wT, 34) + 10, y + 16, val, { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
        return { rect: r, val: vt, w: wT };
      }
      var c1 = crow(175, "FastSpeech2-LR", "4.90", 4.90 / 5.2 * 260, C.red);
      var c2 = crow(235, "from scratch", "x  unintelligible", 2, C.dim);
      var c3 = crow(295, "backtranslation only", "2.88", 2.88 / 5.2 * 260, C.orange);
      var c4 = crow(355, "pretraining + backtranslation", "2.21", 2.21 / 5.2 * 260, C.teal);
      var c5 = crow(415, "reference ASR floor", "0.98", 0.98 / 5.2 * 260, C.dim);
      c2.val.setAttribute("fill", C.red);
      return {
        update: function (e) {
          for (var i = 0; i < 4; i++) groups[i].setAttribute("opacity", clamp(e * 5 - i * 0.8, 0, 1));
          var cs = [c1, c2, c3, c4, c5];
          for (var k = 0; k < 5; k++) {
            cs[k].rect.setAttribute("width", Math.max(2, cs[k].w * ease(clamp(e * 3 - 1 - k * 0.25, 0, 1))));
            cs[k].val.setAttribute("opacity", clamp(e * 3 - 1.3 - k * 0.25, 0, 1));
          }
        }
      };
    });

  /* ---------- scene 5: prompting the voice ---------- */
  step("At inference, a 3-second clip of the target speaker is prepended: S2 continues its acoustic tokens, so the voice - and the room tone - comes along.",
    "Voice control by in-context continuation, not speaker embeddings.",
    function (g) {
      var pT = panel(g, 40, 105, 880, 185, { title: "Prompt-aware input to S2", tcolor: C.orange });
      function blk(x, w, label, sub, fill, stroke, dash) {
        var b = S("g", { opacity: 0 }, pT);
        S("rect", { x: x, y: 150, width: w, height: 46, rx: 7, fill: fill, stroke: stroke,
          "stroke-width": 1.5, "stroke-dasharray": dash ? "6 4" : "none" }, b);
        TX(b, x + w / 2, 178, label, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        if (sub) TX(b, x + w / 2, 222, sub, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        return b;
      }
      var k1 = blk(70, 140, "sem(prompt)", "semantic", "rgba(45,212,167,0.15)", C.teal);
      var k2 = blk(222, 140, "sem(target)", "the text to speak", "rgba(45,212,167,0.15)", C.teal);
      var k3 = blk(374, 140, "ac(prompt)", "3-second voice clip", "rgba(245,166,35,0.15)", C.orange);
      var k4 = blk(526, 54, "SEP", "", "none", C.dim);
      var k5 = blk(610, 270, "acoustic(target) - generated", "", "rgba(90,167,240,0.10)", C.blue, true);
      var flow = sarr(pT, 588, 173, 604, 173, C.dim, 2.5);
      var tiles = [];
      function tile(x, big, lab1, lab2, color) {
        var t = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 320, width: 280, height: 130, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, t);
        TX(t, x + 140, 372, big, { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: color });
        TX(t, x + 140, 404, lab1, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(t, x + 140, 424, lab2, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        tiles.push(t);
      }
      tile(40, "92.4%", "same speaker label for prompt", "and generation (top-1)", C.teal);
      tile(340, "0.56 vs 0.58", "voice cosine vs VALL-E,", "with 240,000x less data", C.blue);
      tile(640, "4.75 vs 3.35", "prompted MOS vs VALL-E", "on 24 utterances", C.orange);
      return {
        update: function (e) {
          var ks = [k1, k2, k3, k4, k5];
          for (var i = 0; i < 5; i++) ks[i].setAttribute("opacity", clamp(e * 5 - i * 0.6, 0, 1));
          flow.grow(clamp(e * 5 - 2.6, 0, 1));
          for (var k = 0; k < 3; k++) tiles[k].setAttribute("opacity", clamp(e * 4 - 2.2 - k * 0.4, 0, 1));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The headline: 15 minutes of pairs, near-ground-truth quality, and any voice you can name in three seconds.",
    "SPEAR - Speak, Read and Prompt.",
    function (g) {
      var defs = [
        ["15 min", "paired data for", "intelligibility", C.teal],
        ["2.21%", "CER at 15 min -", "2.01% at 3 h", C.orange],
        ["4.96", "MOS - ground truth", "scores 4.92", C.blue],
        ["92.4%", "voice match from a", "3-second prompt", C.teal]
      ];
      var tiles = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225;
        var t = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 120, width: 205, height: 175, rx: 12, fill: "#141b23", stroke: defs[i][3], "stroke-width": 1.5 }, t);
        TX(t, x + 102, 190, defs[i][0], { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: defs[i][3] });
        TX(t, x + 102, 230, defs[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(t, x + 102, 250, defs[i][2], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        tiles.push(t);
      }
      var banner = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 340, width: 880, height: 90, rx: 12, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.5 }, banner);
      TX(banner, 480, 380, "Speech as two translations:", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(banner, 480, 410, "read the text, speak the tokens - and borrow any voice for three seconds.", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (e) {
          for (var i = 0; i < 4; i++) tiles[i].setAttribute("opacity", ease(clamp(e * 4 - i * 0.5, 0, 1)));
          banner.setAttribute("opacity", ease(clamp(e * 3 - 1.6, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Speak, Read and Prompt: High-Fidelity TTS - TACL 2023", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Kharitonov et al. — Google — TTS with 15 minutes of paired data and a 3-second voice prompt", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
