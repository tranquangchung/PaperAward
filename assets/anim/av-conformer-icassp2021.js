/* av-conformer-icassp2021 — animated explainer for Ma, Petridis & Pantic, ICASSP 2021,
 * "End-to-End Audio-Visual Speech Recognition with Conformers" (arXiv 2102.06657).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/wenetspeech-icassp2022.js.
 * Usage: <script src="assets/anim/av-conformer-icassp2021.js"></script>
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

  /* ============ scene 1 — why look at the mouth ============ */
  step("Step 1: microphones drown in noise, mouths do not. Audio alone degrades fast in babble; the visual stream is noise-immune, so combining both wins more as noise rises.",
    "The motivation: babble destroys audio but never the lip movements — AVSR keeps a clean signal channel for free",
    function (g) {
      TX(g, 60, 140, "Two channels into the same sentence", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* audio card */
      var ac = S("rect", { x: 60, y: 170, width: 380, height: 150, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 80, 200, "AUDIO", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var pts = [], i, x;
      for (i = 0; i <= 80; i++) {
        x = 82 + i * 4.2;
        var noise = Math.sin(i * 1.9) * 10 + Math.sin(i * 0.53) * 14 + Math.sin(i * 3.7) * 6;
        pts.push(x + "," + (258 + noise));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 250, 300, "babble at -5 dB drowns it", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* visual card */
      var vc = S("rect", { x: 520, y: 170, width: 380, height: 150, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 540, 200, "VISION", { "font-size": 14, "font-weight": 700, fill: C.purple });
      S("circle", { cx: 610, cy: 250, r: 34, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      S("ellipse", { cx: 610, cy: 262, rx: 12, ry: 7, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, g);
      var talk = TX(g, 610, 305, "mouth shapes keep moving", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 245, "96x96 mouth crop,", { "font-size": 13, fill: C.sub });
      TX(g, 700, 263, "25 frames / second", { "font-size": 13, fill: C.sub });

      var mid = S("g", {}, g);
      S("line", { x1: 444, y1: 245, x2: 516, y2: 245, stroke: C.teal, "stroke-width": 2 }, mid);
      TX(mid, 480, 232, "+", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal });

      var note = TX(g, 480, 380, "Clean speech: audio 4.3% WER, audio-visual 4.2% — nearly tied.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var note2 = TX(g, 480, 408, "Loud speech: the gap explodes, because only the lips are still clean.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          ac.setAttribute("opacity", ease(clamp(t * 2.2, 0, 1)));
          vc.setAttribute("opacity", ease(clamp(t * 2.2 - 0.2, 0, 1)));
          talk.setAttribute("opacity", fade(t, 0.35, 0.5, 1, 1));
          mid.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          note.setAttribute("opacity", fade(t, 0.7, 0.82, 1, 1));
          note2.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });

  /* ============ scene 2 — two raw front-ends ============ */
  step("Step 2: no hand-crafted features. A 1D ResNet-18 eats the raw waveform (80-sample first filter); a 3D ResNet-18 eats stacks of 96x96 mouth crops (5x7x7 first conv). Both output 25 frames per second.",
    "Front-ends: 3.85M params (waveform), 11.18M (pixels) — both trained by backprop",
    function (g) {
      TX(g, 60, 140, "Stage 1: learn the features yourself", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* audio lane */
      var pts = [], i, x;
      for (i = 0; i <= 60; i++) {
        x = 62 + i * 2.6;
        pts.push(x + "," + (200 + Math.sin(i * 0.9) * 16 * (0.4 + 0.6 * Math.sin(i * 0.2))));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 140, 236, "raw waveform", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var af = S("rect", { x: 240, y: 172, width: 250, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 365, 198, "1D ResNet-18", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 365, 220, "first filter 80 samples (5 ms)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 222, y1: 204, x2: 236, y2: 204, stroke: C.line, "stroke-width": 2 }, g);
      var af2 = S("rect", { x: 540, y: 172, width: 170, height: 64, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 625, 198, "25 fps features", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 625, 220, "stride 4, then 2", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 494, y1: 204, x2: 536, y2: 204, stroke: C.line, "stroke-width": 2 }, g);

      /* visual lane: three stacked crops */
      for (i = 0; i < 3; i++) {
        S("rect", { x: 70 + i * 10, y: 300 + i * 8, width: 62, height: 52, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
        S("ellipse", { cx: 101 + i * 10, cy: 326 + i * 8, rx: 11, ry: 6, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      }
      TX(g, 140, 392, "96x96 mouth crops, 5 frames in", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var vf = S("rect", { x: 240, y: 300, width: 250, height: 64, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 365, 326, "3D ResNet-18", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 365, 348, "first conv 5x7x7 over time", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 216, y1: 332, x2: 236, y2: 332, stroke: C.line, "stroke-width": 2 }, g);
      var vf2 = S("rect", { x: 540, y: 300, width: 170, height: 64, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 625, 326, "25 fps features", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 625, 348, "match the audio rate", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 494, y1: 332, x2: 536, y2: 332, stroke: C.line, "stroke-width": 2 }, g);

      var note = TX(g, 800, 268, "gradients reach the pixels", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var note2 = TX(g, 800, 288, "and the waveform", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          af.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          af2.setAttribute("opacity", fade(t, 0.25, 0.4, 1, 1));
          vf.setAttribute("opacity", ease(clamp(t * 2.4 - 0.25, 0, 1)));
          vf2.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          note.setAttribute("opacity", fade(t, 0.75, 0.88, 1, 1));
          note2.setAttribute("opacity", fade(t, 0.82, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 3 — conformer block ============ */
  step("Step 3: each stream gets 12 Conformer blocks — feed-forward, self-attention (global), a convolution module with kernel-31 depth-wise conv (local), feed-forward. Attention reads the sentence; convolutions read the visemes.",
    "Conformer block: FF -> MHSA -> Conv (GLU + depthwise k=31) -> FF, dk=256, dff=2048 — global and local at once",
    function (g) {
      TX(g, 60, 140, "Stage 2: a Conformer block per timestep", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var mods = [
        { t1: "Feed-Forward", t2: "2048 -> ReLU -> 256", c: C.blue },
        { t1: "Multi-Head Self-Attn", t2: "global context, 8 heads", c: C.teal },
        { t1: "Convolution Module", t2: "GLU + depthwise kernel 31", c: C.orange },
        { t1: "Feed-Forward", t2: "2048 -> ReLU -> 256", c: C.blue }
      ];
      var rects = [], i;
      for (i = 0; i < 4; i++) {
        var y = 165 + i * 62;
        rects.push(S("rect", { x: 120, y: y, width: 300, height: 50, rx: 10, fill: "none", stroke: mods[i].c, "stroke-width": 2 }, g));
        TX(g, 270, y + 21, mods[i].t1, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, 270, y + 40, mods[i].t2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        if (i < 3) S("line", { x1: 270, y1: y + 50, x2: 270, y2: y + 62, stroke: C.line, "stroke-width": 2 }, g);
      }
      TX(g, 270, 428, "x 12 blocks, per stream", { "font-size": 14, "text-anchor": "middle", fill: C.sub });

      /* side annotations */
      var a1 = TX(g, 500, 240, "attention: which frames", { "font-size": 13, fill: C.teal });
      var a2 = TX(g, 500, 258, "belong together, far apart", { "font-size": 13, fill: C.teal });
      var a3 = TX(g, 500, 302, "convolution: local mouth", { "font-size": 13, fill: C.orange });
      var a4 = TX(g, 500, 320, "movement, a few frames wide", { "font-size": 13, fill: C.orange });
      S("line", { x1: 424, y1: 250, x2: 492, y2: 250, stroke: C.teal, "stroke-width": 1.5 }, g);
      S("line", { x1: 424, y1: 312, x2: 492, y2: 312, stroke: C.orange, "stroke-width": 1.5 }, g);

      var note = TX(g, 700, 400, "Swapping LSTM encoder/decoder for this:", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var note2 = TX(g, 700, 420, "Conformer + transformer worth 3.8 WER pts", { "font-size": 13, "text-anchor": "middle", fill: C.ink });

      return {
        update: function (t) {
          for (i = 0; i < 4; i++) rects[i].setAttribute("opacity", ease(clamp(t * 2.6 - i * 0.14, 0, 1)));
          a1.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          a2.setAttribute("opacity", fade(t, 0.36, 0.5, 1, 1));
          a3.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          a4.setAttribute("opacity", fade(t, 0.56, 0.7, 1, 1));
          note.setAttribute("opacity", fade(t, 0.78, 0.9, 1, 1));
          note2.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });
  /* ============ scene 4 — fusion + hybrid loss ============ */
  step("Step 4: fuse late, train hybrid. The two encoded streams are concatenated and squeezed by an MLP; one joint loss mixes CTC (monotonic alignment) with attention (word order), and both train every module from raw input.",
    "Fusion: concat -> MLP (4x256, BN, ReLU, 256); loss: L = a*log pCTC + (1-a)*log pCE — one joint training run",
    function (g) {
      TX(g, 60, 140, "Stage 3: merge the streams, one loss", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var as = S("rect", { x: 60, y: 168, width: 190, height: 36, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 155, 191, "audio embeddings", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      var vs = S("rect", { x: 60, y: 228, width: 190, height: 36, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 155, 251, "visual embeddings", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      S("line", { x1: 254, y1: 186, x2: 296, y2: 216, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 254, y1: 246, x2: 296, y2: 216, stroke: C.line, "stroke-width": 2 }, g);

      var mlp = S("rect", { x: 300, y: 172, width: 200, height: 88, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 400, 200, "Fusion MLP", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 400, 222, "concat -> 4x256 -> BN", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 400, 240, "-> ReLU -> 256", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 504, y1: 216, x2: 546, y2: 216, stroke: C.line, "stroke-width": 2 }, g);

      var fs = S("rect", { x: 550, y: 198, width: 130, height: 36, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 615, 221, "fused emb", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      S("line", { x1: 684, y1: 208, x2: 726, y2: 186, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 684, y1: 224, x2: 726, y2: 250, stroke: C.line, "stroke-width": 2 }, g);

      var ctc = S("rect", { x: 730, y: 158, width: 180, height: 56, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 820, 180, "CTC head", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 820, 200, "per frame, monotonic", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var dec = S("rect", { x: 730, y: 228, width: 180, height: 68, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 820, 250, "Transformer decoder", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 820, 268, "6 blocks, masked,", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 820, 284, "cross-attn on fused emb", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      var eq = TX(g, 480, 350, "L = a * log pCTC(y|x) + (1 - a) * log pCE(y|x)",
        { "font-size": 22, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var note = TX(g, 480, 385, "CTC pins the alignment; attention learns word order. Both gradients train front-ends, encoders and fusion together.",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          as.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          vs.setAttribute("opacity", ease(clamp(t * 2.4 - 0.1, 0, 1)));
          mlp.setAttribute("opacity", ease(clamp(t * 2.4 - 0.22, 0, 1)));
          fs.setAttribute("opacity", fade(t, 0.38, 0.52, 1, 1));
          ctc.setAttribute("opacity", fade(t, 0.5, 0.64, 1, 1));
          dec.setAttribute("opacity", fade(t, 0.58, 0.72, 1, 1));
          eq.setAttribute("opacity", fade(t, 0.72, 0.85, 1, 1));
          note.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });

  /* ============ scene 5 — ablation waterfall ============ */
  step("Step 5: the ablation on LRS2 lip reading. Each change stacks: end-to-end training alone is worth 12.6 WER points, more than any other single ingredient.",
    "Table 2: 63.5 -> 50.9 (end-to-end) -> 46.2 (LRW init) -> 42.4 (Conformer) -> 37.9 (transformer LM)",
    function (g) {
      TX(g, 60, 140, "Ablation, LRS2 visual-only WER (lower is better)", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var rows = [
        { lab: "Baseline (two-stage)", v: 63.5, c: C.grey, d: "" },
        { lab: "+ End-to-end training", v: 50.9, c: C.blue, d: "-12.6" },
        { lab: "+ LRW pre-training", v: 46.2, c: C.blue, d: "-4.7" },
        { lab: "+ Conformer encoder", v: 42.4, c: C.teal, d: "-3.8" },
        { lab: "+ Transformer LM", v: 37.9, c: C.teal, d: "-4.5" }
      ];
      var X0 = 280, SC = 7.0;
      var bars = [], vals = [], ds = [], i;
      for (i = 0; i < 5; i++) {
        var y = 168 + i * 48;
        TX(g, X0 - 12, y + 20, rows[i].lab, { "font-size": 14, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 30, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 21, "", { "font-size": 15, "font-weight": 700, fill: rows[i].c === C.grey ? C.sub : rows[i].c }));
        if (rows[i].d) ds.push(TX(g, X0 + rows[i].v * SC + 52, y + 21, rows[i].d, { "font-size": 14, "font-weight": 700, fill: C.red }));
      }

      var note = TX(g, 480, 425, "Frozen features cost 12.6 points before architecture even matters.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < 5; i++) {
            var q = ease(clamp(t * 1.9 - 0.08 - i * 0.14, 0, 1));
            bars[i].setAttribute("width", rows[i].v * SC * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + rows[i].v * SC * q + 10);
            vals[i].textContent = (rows[i].v * q).toFixed(1);
            if (rows[i].d) ds[i < 1 ? 0 : i - 1].setAttribute("opacity", q);
          }
          note.setAttribute("opacity", fade(t, 0.82, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 6 — headline: WER vs noise ============ */
  step("Step 6: headline. Under rising babble the audio curve collapses while lip reading stays flat - so audio-visual wins more and more as noise grows, and on LRS3 the same recipe reaches 2.3% WER on 52x less data than RNN-T.",
    "Fig. 2 + Table 4: raw audio ties log-Mel clean, beats it by up to 7.5 pts at -5 dB; LRS3 AV WER 2.3% with 52x less data",
    function (g) {
      TX(g, 60, 140, "WER vs babble noise on LRS2 (schematic of Fig. 2)", { "font-size": 18, "font-weight": 700, fill: C.ink });

      /* legend */
      var leg = [
        { t: "V (visual-only)", c: C.blue, dash: "" },
        { t: "A (audio)", c: C.orange, dash: "" },
        { t: "AV (audio-visual)", c: C.teal, dash: "" },
        { t: "log-Mel fbank", c: C.purple, dash: "6 4" }
      ];
      var lx = 120, i;
      for (i = 0; i < 4; i++) {
        S("line", { x1: lx, y1: 168, x2: lx + 30, y2: 168, stroke: leg[i].c, "stroke-width": 2.5, "stroke-dasharray": leg[i].dash }, g);
        TX(g, lx + 38, 173, leg[i].t, { "font-size": 12, fill: C.sub });
        lx += 38 + leg[i].t.length * 7 + 26;
      }

      /* plot frame */
      var X0 = 120, X1 = 880, YB = 380, YT = 185;
      S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: YT - 5, x2: X0, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      var grid = [10, 20, 30, 40];
      for (i = 0; i < 4; i++) {
        var gy = YB - grid[i] * ((YB - YT) / 40);
        S("line", { x1: X0, y1: gy, x2: X1, y2: gy, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, X0 - 8, gy + 4, String(grid[i]), { "font-size": 11, "text-anchor": "end", fill: C.dim });
      }
      var snrs = [-5, 0, 5, 10, 15, 20];
      for (i = 0; i < 6; i++) {
        TX(g, X0 + i * 152, 400, String(snrs[i]), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, X1 + 4, 418, "SNR", { "font-size": 12, fill: C.dim });

      function yOf(w) { return YB - w * ((YB - YT) / 40); }
      var series = [
        { v: [38, 38, 38, 38, 38, 38], c: C.blue, dash: "" },
        { v: [29, 10.5, 8, 6.5, 5.2, 4.3], c: C.orange, dash: "" },
        { v: [16.5, 7.5, 6, 5, 4.5, 4.2], c: C.teal, dash: "" },
        { v: [37, 11.5, 8.8, 6.8, 5.3, 4.6], c: C.purple, dash: "6 4" }
      ];
      var clip = S("clipPath", { id: "avc-clip" }, S("defs", {}, g));
      var clipR = S("rect", { x: X0 - 4, y: YT - 10, width: 0, height: YB - YT + 20 }, clip);
      var lines = [];
      for (i = 0; i < 4; i++) {
        var ptsStr = "";
        for (var k = 0; k < 6; k++) ptsStr += (X0 + k * 152) + "," + yOf(series[i].v[k]) + " ";
        lines.push(S("polyline", {
          points: ptsStr.trim(), fill: "none", stroke: series[i].c,
          "stroke-width": 2.5, "stroke-dasharray": series[i].dash, "clip-path": "url(#avc-clip)"
        }, g));
      }

      var counters = makeCounters(g, [
        { x: 250, c: C.teal, label: "LRS3 audio-visual WER %" },
        { x: 710, c: C.blue, label: "x less training data than RNN-T" }
      ]);

      return {
        update: function (t) {
          var q = ease(clamp(t * 1.5, 0, 1));
          clipR.setAttribute("width", (X1 - X0 + 8) * q);
          var p = ease(clamp(t * 1.6 - 0.6, 0, 1));
          if (p > 0) counters.set([(2.3 * p).toFixed(1), String(Math.round(52 * p))]);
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
    TX(svg, 40, 54, "AVSR with Conformers: Lips + Ears", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ma, Petridis & Pantic, ICASSP 2021 \u2014 end-to-end AVSR from raw pixels and raw waveforms.",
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