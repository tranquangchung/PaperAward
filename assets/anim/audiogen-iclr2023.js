/* AudioGen — Textually Guided Audio Generation (ICLR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/audiogen-iclr2023.js"></script>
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

  /* ============ scene 1 — waveform in, 2048 codes out ============ */
  step("First, a codec turns raw audio into discrete tokens: a conv stack down-samples ×32, a single 2048-entry VQ codebook snaps every vector to a code, and a mirrored decoder rebuilds the waveform.",
    "Conv encoder ×32 down-sample → one 2048-entry VQ codebook → transposed-conv decoder",
    function (g) {
      TX(g, 40, 130, "The audio representation model (left half of Fig. 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var boxes = [
        { x: 40, w: 130, t: "Waveform", s1: "16 kHz audio", s2: "raw samples", c: C.line, tc: C.sub },
        { x: 210, w: 180, t: "Conv encoder", s1: "C=32, strides 2·2·2·4", s2: "+ 2-layer LSTM", c: C.blue },
        { x: 430, w: 140, t: "VQ codebook", s1: "2048 codes × 128-d", s2: "nearest neighbor", c: C.orange },
        { x: 610, w: 170, t: "Decoder", s1: "mirrored transposed convs", s2: "×32 up-sample", c: C.teal },
        { x: 820, w: 100, t: "Rebuilt", s1: "waveform", s2: "16 kHz", c: C.ink }
      ];
      var bg = [], i;
      for (i = 0; i < boxes.length; i++) {
        var o = boxes[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: o.x, y: 158, width: o.w, height: 92, rx: 10, fill: "#121820", stroke: o.c, "stroke-width": 1.5 }, gg);
        TX(gg, o.x + o.w / 2, 190, o.t, { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: o.tc || o.c });
        TX(gg, o.x + o.w / 2, 214, o.s1, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        TX(gg, o.x + o.w / 2, 234, o.s2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        bg.push(gg);
      }
      var ar = S("g", { opacity: 0 }, g), pairs = [[172, 206], [392, 426], [572, 606], [782, 816]];
      for (i = 0; i < pairs.length; i++) {
        S("line", { x1: pairs[i][0], y1: 204, x2: pairs[i][1] - 8, y2: 204, stroke: C.line, "stroke-width": 2 }, ar);
        S("polygon", { points: (pairs[i][1] - 8) + ",198 " + pairs[i][1] + ",204 " + (pairs[i][1] - 8) + ",210", fill: C.sub }, ar);
      }
      TX(g, 40, 296, "A 5-second clip becomes ~2500 tokens — each code spans exactly 2 ms (500 tokens/s)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var cells = [], rnd = mulberry32(7), i2;
      for (i2 = 0; i2 < 20; i2++) {
        var pick = Math.floor(rnd() * 3);
        cells.push(S("rect", { x: 40 + i2 * 43, y: 314, width: 34, height: 34, rx: 6, fill: "#121820", stroke: [C.teal, C.orange, C.blue][pick], "stroke-width": 1.5, opacity: 0 }, g));
      }
      TX(g, 40, 384, "Trained with a GAN: time-domain L1 + multi-scale mel loss + MS-STFT adversarial loss + feature matching", { "font-size": 14, fill: C.sub });
      TX(g, 40, 412, "The discriminator sees 5 STFT scales [2048…128] — artifacts must vanish at every time-frequency scale", { "font-size": 14, fill: C.dim });
      var c1 = makeCounters(g, [
        { x: 220, c: C.teal, label: "×32 down-sampling" },
        { x: 520, c: C.orange, label: "2048 codebook entries" },
        { x: 800, c: C.blue, label: "500 tokens / second" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, j;
          for (i = 0; i < 5; i++) bg[i].setAttribute("opacity", clamp(e * 3 - i * 0.3, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          for (j = 0; j < 20; j++) cells[j].setAttribute("opacity", clamp(e * 2.2 - 0.6 - j * 0.045, 0, 1));
          var k = clamp(e * 1.6 - 0.6, 0, 1);
          c1.set(["×" + Math.round(32 * k), "" + Math.round(2048 * k), "" + Math.round(500 * k)]);
        }
      };
    });

  /* ============ scene 2 — T5 conditions the token LM ============ */
  step("Generation is plain language modeling: frozen T5 embeds the caption, a look-up table embeds audio tokens, the two are concatenated over time, and a GPT-style transformer predicts the next token with cross-attention into the text.",
    "Frozen T5 text + audio-token embeddings → concatenated → causal transformer with cross-attention",
    function (g) {
      TX(g, 40, 130, "The audio language model (right half of Fig. 1) — 285M base, 1B large", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cap = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 152, width: 250, height: 52, rx: 10, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, cap);
      TX(cap, 60, 176, '"a dog barking in the park"', { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(cap, 60, 196, "frozen T5 text encoder", { "font-size": 12, fill: C.dim });
      var tok = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 216, width: 250, height: 52, rx: 10, fill: "#121820", stroke: C.orange, "stroke-width": 1.5 }, tok);
      TX(tok, 60, 240, "audio tokens [c1, c2, …]", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(tok, 60, 260, "embedding look-up table", { "font-size": 12, fill: C.dim });
      var cat = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 290, width: 250, height: 40, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1.5 }, cat);
      TX(cat, 60, 315, "concat over time: [u ; v]", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var ar = S("g", { opacity: 0 }, g);
      var pairs = [[165, 148, 148, 152], [165, 268, 148, 290], [165, 330, 148, 352]];
      for (var i = 0; i < pairs.length; i++) {
        S("line", { x1: pairs[i][0], y1: pairs[i][1], x2: pairs[i][2], y2: pairs[i][3] - 6, stroke: C.line, "stroke-width": 2 }, ar);
        S("polygon", { points: (pairs[i][2] - 5) + "," + (pairs[i][3] - 10) + " " + pairs[i][2] + "," + pairs[i][3] + " " + (pairs[i][2] + 5) + "," + (pairs[i][3] - 10), fill: C.sub }, ar);
      }
      var blocks = S("g", { opacity: 0 }, g);
      for (var b = 0; b < 4; b++) {
        S("rect", { x: 360 + b * 140, y: 160, width: 120, height: 170, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, blocks);
        TX(blocks, 420 + b * 140, 196, "Block " + (b + 1), { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
        TX(blocks, 420 + b * 140, 224, "causal self-attn", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        TX(blocks, 420 + b * 140, 248, "16 heads", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        TX(blocks, 420 + b * 140, 286, "cross-attn → u", { "font-size": 12, "text-anchor": "middle", fill: C.blue });
      }
      var xar = S("g", { opacity: 0 }, g);
      S("path", { d: "M 290 310 C 320 310 330 250 356 250", stroke: C.blue, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4" }, xar);
      S("polygon", { points: "350,244 360,250 350,256", fill: C.blue }, xar);
      var outg = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 352, width: 560, height: 44, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1.5 }, outg);
      TX(outg, 380, 380, "→ next-token cross-entropy loss (Eq. 3) — top-p 0.25 sampling at inference", { "font-size": 14, fill: C.sub });
      var drop = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 416, width: 880, height: 52, rx: 10, fill: "#121820", stroke: C.red, "stroke-width": 1.5 }, drop);
      TX(drop, 60, 440, "10% of training samples drop the text → the same model learns the unconditional branch", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(drop, 60, 460, "that trick is what makes classifier-free guidance possible at sampling time", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          cap.setAttribute("opacity", clamp(e * 3, 0, 1));
          tok.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          cat.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2.6 - 0.9, 0, 1));
          blocks.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          xar.setAttribute("opacity", clamp(e * 2.2 - 1.3, 0, 1));
          outg.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          drop.setAttribute("opacity", clamp(e * 2 - 1.7, 0, 1));
        }
      };
    });

  /* ============ scene 3 — mixing augmentation ============ */
  step("Real captions describe single sounds, but the world mixes them. AudioGen composes its own training pairs: take two clips, mix at a random SNR between −5 and 5 dB, and concatenate their captions.",
    "Mix two clips at SNR ∈ [−5, 5] dB, join captions — unseen combinations become trainable",
    function (g) {
      TX(g, 40, 130, "Mixing augmentation: manufacture compositions the data never had", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var laneA = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 156, width: 380, height: 56, rx: 10, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, laneA);
      TX(laneA, 60, 180, "clip A — “dog bark”", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(laneA, 60, 200, "audio A", { "font-size": 12, fill: C.dim });
      var laneB = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 224, width: 380, height: 56, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, laneB);
      TX(laneB, 60, 248, "clip B — “rain falling”", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(laneB, 60, 268, "audio B", { "font-size": 12, fill: C.dim });
      var mix = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 176, width: 200, height: 80, rx: 10, fill: "#121820", stroke: C.orange, "stroke-width": 1.5 }, mix);
      TX(mix, 580, 210, "mixer", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
      TX(mix, 580, 234, "random offset · SNR ∈ [−5, 5]", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var ar = S("g", { opacity: 0 }, g), pairs = [[424, 176, 476], [424, 268, 476]];
      for (var i = 0; i < pairs.length; i++) {
        S("line", { x1: pairs[i][0], y1: pairs[i][1], x2: pairs[i][2] - 6, y2: 216, stroke: C.line, "stroke-width": 2 }, ar);
        S("polygon", { points: (pairs[i][2] - 10) + ",210 " + pairs[i][2] + ",216 " + (pairs[i][2] - 10) + ",222", fill: C.sub }, ar);
      }
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 290, width: 440, height: 56, rx: 10, fill: "#121820", stroke: C.ink, "stroke-width": 1.5 }, out);
      TX(out, 500, 314, "“dog barking with rain in the background”", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(out, 500, 334, "captions concatenated → one composed training pair", { "font-size": 12, fill: C.sub });
      var snr = S("g", { opacity: 0 }, g);
      var cards = [
        { x: 40, t: "SNR −5 dB", s: "rain dominates — dog barely audible" },
        { x: 340, t: "SNR 0 dB", s: "balanced mix" },
        { x: 640, t: "SNR +5 dB", s: "dog dominates, rain faint" }
      ];
      for (var c2 = 0; c2 < 3; c2++) {
        var cc = cards[c2];
        S("rect", { x: cc.x, y: 372, width: 280, height: 56, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1.5 }, snr);
        TX(snr, cc.x + 16, 396, cc.t, { "font-size": 14, "font-weight": 700, fill: C.teal });
        TX(snr, cc.x + 16, 416, cc.s, { "font-size": 12, fill: C.sub });
      }
      TX(g, 40, 462, "Result: REL climbs 63.23 → 66.01 (base) while KL stays at 2.09 — composition without losing single sounds (Table 1).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          laneA.setAttribute("opacity", clamp(e * 3, 0, 1));
          laneB.setAttribute("opacity", clamp(e * 3 - 0.3, 0, 1));
          mix.setAttribute("opacity", clamp(e * 2.6 - 0.5, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          out.setAttribute("opacity", clamp(e * 2.2 - 1.0, 0, 1));
          snr.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ scene 4 — classifier-free guidance ============ */
  step("At sampling time AudioGen mixes the conditional and unconditional log-probabilities with scale γ. Sweeping γ on the base model: FAD bottoms out at γ = 3, while KL keeps improving until about 4.",
    "γ·log p(token | text) + (1−γ)·log p(token) — γ = 3 minimizes FAD",
    function (g) {
      TX(g, 40, 130, "Classifier-free guidance: steer generation with one scalar", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 148, width: 460, height: 50, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, eq);
      TX(eq, 60, 178, "γ·log p(cond) + (1−γ)·log p(uncond)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var px = function (gv) { return 560 + (gv - 1) * 75; };
      var py = function (v) { return 420 - v * 55; };
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 560, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 2 }, ax);
      S("line", { x1: 560, y1: 420, x2: 560, y2: 160, stroke: C.line, "stroke-width": 2 }, ax);
      var gv, xs = [];
      for (gv = 1; gv <= 5; gv++) {
        TX(ax, px(gv), 444, "γ=" + gv, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        xs.push(px(gv));
      }
      TX(ax, 552, 168, "score", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      var fadPts = [], klPts = [], i;
      for (i = 0; i <= 16; i++) {
        var gv2 = 1 + i * 0.25;
        var fad = 3.13 + 0.35 * (gv2 - 3) * (gv2 - 3);
        var kl = 2.2 + 0.25 * (gv2 - 4) * (gv2 - 4);
        fadPts.push(px(gv2).toFixed(1) + "," + py(fad).toFixed(1));
        klPts.push(px(gv2).toFixed(1) + "," + py(kl).toFixed(1));
      }
      var curves = S("g", { opacity: 0 }, g);
      var fadLine = S("polyline", { points: fadPts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, curves);
      var klLine = S("polyline", { points: klPts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, curves);
      var mk = S("g", { opacity: 0 }, g);
      S("circle", { cx: px(3), cy: py(3.13), r: 6, fill: C.teal }, mk);
      S("line", { x1: px(3), y1: py(3.13) + 8, x2: px(3), y2: 336, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 4" }, mk);
      TX(mk, px(3), 352, "FAD 3.13 at γ = 3", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: px(4), y1: py(2.2) + 8, x2: px(4), y2: 372, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3 4" }, mk);
      TX(mk, px(4), 388, "KL bottoms near γ = 4", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var notes = S("g", { opacity: 0 }, g);
      TX(notes, 40, 250, "γ = 1 → plain conditional", { "font-size": 14, fill: C.sub });
      TX(notes, 40, 274, "γ = 3 → the paper's choice: best FAD,", { "font-size": 14, fill: C.sub });
      TX(notes, 40, 294, "still improving KL", { "font-size": 14, fill: C.sub });
      TX(notes, 40, 330, "γ > 3 starts trading audio", { "font-size": 14, fill: C.dim });
      TX(notes, 40, 350, "diversity for prompt fidelity", { "font-size": 14, fill: C.dim });
      TX(notes, 40, 396, "One model, two branches — no extra", { "font-size": 13, fill: C.dim });
      TX(notes, 40, 416, "guidance network needed (10% dropout,", { "font-size": 13, fill: C.dim });
      TX(notes, 40, 436, "see previous scene)", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          eq.setAttribute("opacity", clamp(e * 3, 0, 1));
          ax.setAttribute("opacity", clamp(e * 3 - 0.3, 0, 1));
          curves.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          var L = 340 * e;
          fadLine.setAttribute("stroke-dasharray", L + " 900");
          klLine.setAttribute("stroke-dasharray", L + " 900");
          mk.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          notes.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — multi-stream: speed vs quality ============ */
  step("One token per step is slow: ~2500 sequential calls for 5 s of audio. Splitting the VQ stream k ways lets each step emit k tokens — up to 5.1× faster on the base model — but FAD degrades from 3.13 toward 10.",
    "k parallel token streams: up to ×5.1 faster, FAD 3.13 → 9.68 (base, Table 2)",
    function (g) {
      TX(g, 40, 130, "Multi-stream VQ: trade fidelity for sampling speed (Table 2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { lab: "1 stream × 32", fad: 3.13, sp: 1.0 },
        { lab: "2 streams × 64", fad: 10.35, sp: 2.0 },
        { lab: "4 streams × 128", fad: 9.68, sp: 5.1 }
      ];
      TX(g, 60, 176, "FAD (lower is better)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 560, 176, "generation speedup", { "font-size": 14, "font-weight": 700, fill: C.blue });
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var y = 196 + i * 76;
        TX(g, 60, y + 16, rows[i].lab, { "font-size": 13, fill: C.sub });
        bars.push(S("rect", { x: 60, y: y + 24, width: 0, height: 26, rx: 5, fill: i === 0 ? C.teal : "#1d5f4e", stroke: C.teal, "stroke-width": 1 }, g));
        labs.push(TX(g, 60 + rows[i].fad * 32 + 8, y + 43, "", { "font-size": 14, "font-weight": 800, fill: C.teal }));
        TX(g, 560, y + 16, "×" + rows[i].sp.toFixed(1), { "font-size": 13, fill: C.sub });
        bars.push(S("rect", { x: 560, y: y + 24, width: 0, height: 26, rx: 5, fill: C.blue }, g));
        labs.push(TX(g, 0, y + 43, "", { "font-size": 14, "font-weight": 800, fill: C.blue }));
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 40, 448, "Codec quality is identical across streams (SI-SNR ≈ 4–5, ViSQOL ≈ 3.9) — only generation pays.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var wk = clamp(e * 2.2 - i * 0.25, 0, 1);
            bars[i * 2].setAttribute("width", rows[i].fad * 32 * wk);
            bars[i * 2 + 1].setAttribute("width", rows[i].sp * 60 * wk);
            labs[i * 2].textContent = rows[i].fad.toFixed(2);
            labs[i * 2].setAttribute("x", 60 + rows[i].fad * 32 * wk + 8);
            labs[i * 2 + 1].textContent = "×" + rows[i].sp.toFixed(1);
            labs[i * 2 + 1].setAttribute("x", 560 + rows[i].sp * 60 * wk + 8);
            labs[i * 2].setAttribute("opacity", wk);
            labs[i * 2 + 1].setAttribute("opacity", wk);
          }
          note.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: LM beats diffusion ============ */
  step("The headline: on AudioCaps, AudioGen-large (1B) reaches FAD 1.82 and KL 1.69 against DiffSound's 7.39 and 2.57 — and AudioGen-base at 285M already beats the 400M diffusion model on every metric.",
    "AudioGen-large: FAD 1.82 · KL 1.69 · OVL 71.85 — beats DiffSound on every metric",
    function (g) {
      TX(g, 40, 130, "AudioCaps text-to-audio: autoregressive LM vs diffusion (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var groups = [
        { x: 60, title: "OVL (%)", ref: 92.08, a: 65.68, b: 71.85, sc: 2.2, refLab: "real audio 92.08" },
        { x: 370, title: "FAD", ref: null, a: 7.39, b: 1.82, sc: 27 },
        { x: 680, title: "KL", ref: null, a: 2.57, b: 1.69, sc: 62 }
      ];
      var base = 400, i;
      for (i = 0; i < 3; i++) {
        var gr = groups[i];
        TX(g, gr.x + 105, 172, gr.title, { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
        S("line", { x1: gr.x, y1: base, x2: gr.x + 210, y2: base, stroke: C.line, "stroke-width": 2 }, g);
        if (gr.ref != null) {
          var ry = base - gr.ref * gr.sc;
          var rl = S("line", { x1: gr.x, y1: ry, x2: gr.x + 210, y2: ry, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
          rl.setAttribute("opacity", 0);
          var rt = TX(g, gr.x + 210, ry - 6, gr.refLab, { "font-size": 11, "text-anchor": "end", fill: C.dim });
          rt.setAttribute("opacity", 0);
          gr.rl = rl;
          gr.rt = rt;
        }
        gr.red = S("rect", { x: gr.x + 25, y: base, width: 62, height: 0, rx: 5, fill: C.red }, g);
        gr.la = TX(g, gr.x + 56, base - 8, "", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.red });
        gr.teal = S("rect", { x: gr.x + 123, y: base, width: 62, height: 0, rx: 5, fill: C.teal }, g);
        gr.lb = TX(g, gr.x + 154, base - 8, "", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
        TX(g, gr.x + 56, base + 22, "DiffSound", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        TX(g, gr.x + 154, base + 22, "AudioGen", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 40, 462, "Reference recordings hit OVL 92.08 — the gap is what generation still has to close.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var gr = groups[i], wk = clamp(e * 2 - i * 0.2, 0, 1);
            var ha = gr.a * gr.sc * wk, hb = gr.b * gr.sc * wk;
            gr.red.setAttribute("y", base - ha);
            gr.red.setAttribute("height", ha);
            gr.la.setAttribute("y", base - ha - 8);
            gr.la.textContent = gr.a;
            gr.teal.setAttribute("y", base - hb);
            gr.teal.setAttribute("height", hb);
            gr.lb.setAttribute("y", base - hb - 8);
            gr.lb.textContent = gr.b;
            if (gr.rl) {
              var ro = clamp(e * 3 - 2, 0, 1);
              gr.rl.setAttribute("opacity", ro);
              gr.rt.setAttribute("opacity", ro);
            }
          }
          note.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ---------- mount + player ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AudioGen: text-to-audio as language modeling", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "VQ audio tokens + a T5-conditioned transformer with classifier-free guidance", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var sg = S("g", null, svg);
      var api = s.build(sg);
      sg.style.display = "none";
      return { sg: sg, api: api, s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid #232c37;flex-wrap:wrap";
    root.appendChild(ctl);
    function btn(txt, cls) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.className = cls;
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav"), bPlay = btn("Pause", "pwa-play"), bNext = btn("Next ▶", "pwa-nav");
    bPrev.style.cssText = "min-height:44px";
    bNext.style.cssText = "min-height:44px";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:200px";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var st = parseInt(qs.get("step"), 10);
    if (st >= 1 && st <= scenes.length) { idx = st - 1; t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].sg.style.display = i === idx ? "" : "none";
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.s.footer;
      capTx.textContent = sc.s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();