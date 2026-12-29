/* E2 TTS — Embarrassingly Easy Fully Non-Autoregressive Zero-Shot TTS (SLT 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/e2tts-slt2024.js"></script>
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

  /* ============ scene 1 — the old pipeline vs one model ============ */
  step("Classical zero-shot TTS stacks G2P, a duration model and an alignment search. E2 TTS deletes all three.",
    "No phonemes · no durations · no alignment · no autoregression — one Transformer infills the mel",
    function (g) {
      TX(g, 40, 132, "The usual zero-shot stack", { "font-size": 17, "font-weight": 700, fill: C.red });
      var old = [
        { x: 40, t: "Phonemizer (G2P)", s: "characters → phonemes" },
        { x: 260, t: "Duration model", s: "how long each unit lasts" },
        { x: 480, t: "Alignment search", s: "frame ↔ unit assignment" }
      ];
      var og = [], i;
      for (i = 0; i < old.length; i++) {
        var o = old[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: o.x, y: 150, width: 200, height: 76, rx: 10, fill: "#121820", stroke: C.red, "stroke-width": 1.5 }, gg);
        TX(gg, o.x + 16, 182, o.t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(gg, o.x + 16, 208, o.s, { "font-size": 13, fill: C.sub });
        TX(gg, o.x + 178, 172, "✗", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
        og.push(gg);
      }
      var line = S("g", { opacity: 0 }, g);
      S("line", { x1: 40, y1: 252, x2: 660, y2: 252, stroke: C.red, "stroke-width": 2 }, line);
      var thrown = TX(g, 690, 195, "→ thrown out", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });

      var eG = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 292, width: 880, height: 84, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, eG);
      TX(eG, 64, 326, "E2 TTS: one flow-matching Transformer", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(eG, 64, 356, "raw characters + filler tokens padded to the mel's frame count; the model infills masked spectrograms.", { "font-size": 14, fill: C.sub });
      var note = TX(g, 40, 404, "Embarrassingly easy: nothing to align, nothing to predict sequentially — the whole utterance is generated in parallel.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) og[i].setAttribute("opacity", clamp(e * 3 - i * 0.4, 0, 1));
          var la = clamp(e * 3 - 1.2, 0, 1);
          line.setAttribute("opacity", la);
          thrown.setAttribute("opacity", la);
          eG.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ scene 2 — filler tokens replace duration modeling ============ */
  step("Training pads the raw character sequence with content-free ⟨F⟩ tokens until it has one token per mel frame.",
    "Eq. 1: ŷ = (c₁…c_M, ⟨F⟩…⟨F⟩) with length exactly T — the alignment problem disappears into padding",
    function (g) {
      TX(g, 40, 132, "Utterance: “hi”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "2 characters, 94 mel frames at 10.7 ms hop → pad with 92 fillers", { "font-size": 14, fill: C.sub });

      /* mel frame strip (top row) */
      var melG = S("g", { opacity: 0 }, g);
      TX(melG, 40, 196, "mel frames", { "font-size": 13, fill: C.dim });
      var i, N = 40;
      for (i = 0; i < N; i++) {
        S("rect", { x: 130 + i * 19, y: 182, width: 16, height: 20, rx: 2, fill: C.teal, opacity: 0.55 }, melG);
      }
      TX(g, 130 + N * 19 + 8, 197, "× 94", { "font-size": 13, fill: C.dim });

      /* token strip (bottom row): 2 chars + fillers */
      var tokG = S("g", { opacity: 0 }, g);
      TX(tokG, 40, 246, "tokens", { "font-size": 13, fill: C.dim });
      var chars = ["h", "i"];
      for (i = 0; i < N; i++) {
        var isChar = i < 2;
        S("rect", { x: 130 + i * 19, y: 232, width: 16, height: 20, rx: 2,
          fill: isChar ? C.blue : "#1c242e", stroke: isChar ? "none" : C.line, "stroke-width": 1 }, tokG);
        if (isChar) TX(tokG, 130 + i * 19 + 8, 247, chars[i], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" });
      }
      TX(g, 130 + 2 * 19 + 6, 272, "…92 × ⟨F⟩…", { "font-size": 13, fill: C.sub });

      /* connective braces: 1 token per frame */
      var linkG = S("g", { opacity: 0 }, g);
      for (i = 0; i < 14; i++) {
        S("line", { x1: 138 + i * 57, y1: 204, x2: 138 + i * 57, y2: 230, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3 3" }, linkG);
      }
      TX(g, 560, 272, "one token per frame", { "font-size": 13, fill: C.orange });

      var note = TX(g, 40, 300, "No G2P, no duration predictor, no monotonic alignment search — padding absorbs the slack.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var note2 = TX(g, 40, 330, "Fillers carry no content; the model just needs the sequence layout to match the target.", { "font-size": 15, fill: C.sub });
      note2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          melG.setAttribute("opacity", clamp(e * 3, 0, 1));
          tokG.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          linkG.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 3 — masked infilling training ============ */
  step("One training step: mask 70–100% of mel frames, then regress the flow-matching vector field on what is left.",
    "Mask is temporal and shared across all 100 mel dims — long contiguous stretches force voice continuation",
    function (g) {
      TX(g, 40, 130, "Mel spectrogram, 8 of many frames shown — teal survives the mask, dark is masked out", { "font-size": 15, fill: C.sub });

      /* grid 8 cols x 6 rows */
      var rnd = mulberry32(7), cells = [], r, c;
      var gridG = S("g", { opacity: 0 }, g);
      for (r = 0; r < 6; r++) {
        for (c = 0; c < 8; c++) {
          var keep = rnd() < 0.3;
          var rect = S("rect", { x: 60 + c * 44, y: 150 + r * 40, width: 38, height: 34, rx: 4,
            fill: keep ? C.teal : "#161d26", stroke: C.line, "stroke-width": 1, opacity: keep ? 0.75 : 1 }, gridG);
          cells.push({ n: rect, keep: keep });
        }
      }
      TX(g, 60, 412, "mask keeps 0–30% of frames", { "font-size": 14, fill: C.dim });

      var stepsG = [
        { x: 460, t: "1 · Sample mask", s: "temporal, one draw per frame" },
        { x: 460, t: "2 · Build OT path", s: "x = t·x₁ + (1−(1−σₘᵢₙ)t)·ε" },
        { x: 460, t: "3 · Predict v", s: "24-layer Transformer + U-Net skips" },
        { x: 460, t: "4 · LCFM loss", s: "regress v toward uₜ = x₁ − (1−σₘᵢₙ)x" }
      ];
      var sg = [], i;
      for (i = 0; i < stepsG.length; i++) {
        var st = stepsG[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: st.x, y: 150 + i * 66, width: 460, height: 54, rx: 10, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, gg);
        TX(gg, st.x + 18, 174 + i * 66, st.t, { "font-size": 15, "font-weight": 700, fill: C.blue });
        TX(gg, st.x + 190, 174 + i * 66, st.s, { "font-size": 13, fill: C.sub });
        sg.push(gg);
      }
      var note = TX(g, 40, 440, "20% of batches drop the conditioning → classifier-free guidance at inference. Mask never cuts a word (word boundaries from MFA).", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          gridG.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (i = 0; i < cells.length; i++) {
            cells[i].n.setAttribute("opacity", cells[i].keep ? (0.4 + 0.5 * ease(clamp(t * 2 - 0.3, 0, 1))) : 1);
          }
          for (i = 0; i < sg.length; i++) sg[i].setAttribute("opacity", clamp(e * 2.6 - 0.4 - i * 0.45, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the straight optimal-transport path ============ */
  step("Flow matching sends noise to speech along a straight line — so 32 solver steps are enough.",
    "p_t(x|x₁) = N(x | t·x₁, (1−(1−σₘᵢₙ)t)²I) — straight OT paths make the vector field nearly constant",
    function (g) {
      var ax = 90, bx = 860, cy = 260;
      var pathG = S("g", { opacity: 0 }, g);
      S("line", { x1: ax, y1: cy, x2: bx, y2: cy, stroke: C.line, "stroke-width": 2 }, pathG);
      TX(g, ax - 20, cy + 80, "t = 0: Gaussian noise ε", { "font-size": 14, fill: C.red });
      TX(g, bx - 160, cy + 80, "t = 1: mel spectrogram x₁", { "font-size": 14, fill: C.teal });

      /* noisy blob vs clean mel */
      var blobG = S("g", { opacity: 0 }, g);
      var j, rnd2 = mulberry32(3);
      for (j = 0; j < 26; j++) {
        S("circle", { cx: ax + (rnd2() - 0.5) * 60, cy: cy + (rnd2() - 0.5) * 90, r: 2.2, fill: C.red, opacity: 0.7 }, blobG);
      }
      for (j = 0; j < 7; j++) {
        S("rect", { x: bx - 46, y: cy - 60 + j * 17, width: 60 + (j % 3) * 14, height: 10, rx: 3, fill: C.teal, opacity: 0.7 }, blobG);
      }

      var dot = S("circle", { cx: ax, cy: cy, r: 9, fill: C.orange, stroke: "#0e1217", "stroke-width": 2, opacity: 0 }, g);
      var trail = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 40, 140, "The learned vector field vₜ(x) points along this line — the model only has to say where on it you are.", { "font-size": 15, fill: C.sub });
      var note = TX(g, 40, 400, "Curvier paths (typical diffusion) need many more solver steps; straightness is why NFE = 32 works.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          pathG.setAttribute("opacity", clamp(e * 3, 0, 1));
          blobG.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          var p = ease(clamp((t - 0.25) / 0.65, 0, 1));
          dot.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          dot.setAttribute("cx", (ax + (bx - 20 - ax) * p).toFixed(1));
          trail.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          trail.setAttribute("d", "M" + ax + " " + cy + " L" + (ax + (bx - 20 - ax) * p).toFixed(1) + " " + cy);
          note.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — inference assembly ============ */
  step("At inference, the sequence is prompt-audio mels + text + fillers + noise; 32 ODE steps fill the rest.",
    "Inpaint the masked region next to the prompt — same timbre, no speaker encoder needed",
    function (g) {
      /* three input boxes stacked on the left */
      var ins = [
        { y: 130, t: "y_aud ; y_text", s: "94 frames of prompt audio + characters", c: C.teal },
        { y: 210, t: "; ⟨F⟩ ; ⟨F⟩ …", s: "fillers pad the text up to 92 frames", c: C.blue },
        { y: 290, t: "; z_gen  (noise)", s: "468 frames of Gaussian noise", c: C.red }
      ];
      var ig = [], i;
      for (i = 0; i < ins.length; i++) {
        var o = ins[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: 40, y: o.y, width: 300, height: 64, rx: 10, fill: "#121820", stroke: o.c, "stroke-width": 1.5 }, gg);
        TX(gg, 58, o.y + 27, o.t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(gg, 58, o.y + 50, o.s, { "font-size": 13, fill: C.sub });
        ig.push(gg);
      }
      /* arrows */
      var arG = S("g", { opacity: 0 }, g);
      S("line", { x1: 348, y1: 240, x2: 392, y2: 240, stroke: C.line, "stroke-width": 2 }, arG);
      S("polygon", { points: "392,234 404,240 392,246", fill: C.sub }, arG);

      /* model box */
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 410, y: 180, width: 180, height: 120, rx: 12, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, mg);
      TX(mg, 500, 226, "E2 TTS", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(mg, 500, 252, "24-layer Transformer", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(mg, 500, 274, "midpoint ODE · NFE 32", { "font-size": 13, "text-anchor": "middle", fill: C.sub });

      /* output chain */
      var og2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 598, y1: 240, x2: 634, y2: 240, stroke: C.line, "stroke-width": 2 }, og2);
      S("polygon", { points: "634,234 646,240 634,246", fill: C.sub }, og2);
      S("rect", { x: 652, y: 198, width: 120, height: 84, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1.5 }, og2);
      TX(og2, 712, 228, "mel", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(og2, 712, 252, "5 s request → 562", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(og2, 712, 270, "frames total", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 780, y1: 240, x2: 806, y2: 240, stroke: C.line, "stroke-width": 2 }, og2);
      S("polygon", { points: "806,234 818,240 806,246", fill: C.sub }, og2);
      S("rect", { x: 824, y: 198, width: 96, height: 84, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, og2);
      TX(og2, 872, 232, "BigVGAN", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(og2, 872, 252, "vocoder", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(og2, 872, 270, "→ 24 kHz wave", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      var note = TX(g, 40, 390, "Prompt frames are kept; only the noise frames become speech. CFG scale 1.0 — plain conditional generation is enough.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var note2 = TX(g, 40, 418, "5 s of audio requested from 94 prompt frames + 468 generated frames — all produced in parallel, not token by token.", { "font-size": 14, fill: C.dim });
      note2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) ig[i].setAttribute("opacity", clamp(e * 3 - i * 0.35, 0, 1));
          arG.setAttribute("opacity", clamp(e * 2.4 - 0.8, 0, 1));
          mg.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          og2.setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Result: on the E2 TTS test suite, E2 TTS matches or beats the ground-truth reference — and VALL-E trails badly.",
    "E2 TTS: lower WER than the human-recorded reference AND higher speaker similarity on the paper's test set",
    function (g) {
      TX(g, 40, 132, "LibriSpeech test-clean · zero-shot · Table 1 (WER ↓ / SIM-o ↑)", { "font-size": 15, fill: C.sub });
      var rows = [
        { rank: "1", name: "E2 TTS (P2)", wer: "1.9", sim: "0.708", best: true },
        { rank: "—", name: "Ground-truth audio", wer: "2.0", sim: "0.695", best: false },
        { rank: "2", name: "NaturalSpeech 3", wer: "2.6", sim: "0.632", best: false },
        { rank: "3", name: "VB† (diffusion)", wer: "2.2", sim: "0.667", best: false },
        { rank: "4", name: "VALL-E", wer: "4.9", sim: "0.500", best: false }
      ];
      var rg = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], gg = S("g", { opacity: 0 }, g);
        var y = 160 + i * 44;
        S("rect", { x: 40, y: y, width: 880, height: 36, rx: 8, fill: r.best ? "#12241f" : "#121820", stroke: r.best ? C.teal : C.line, "stroke-width": r.best ? 1.5 : 1 }, gg);
        TX(gg, 62, y + 25, r.rank, { "font-size": 14, "font-weight": 700, fill: r.best ? C.teal : C.dim });
        TX(gg, 110, y + 25, r.name, { "font-size": 16, "font-weight": r.best ? 700 : 400, fill: C.ink });
        TX(gg, 560, y + 25, r.wer + " %", { "font-size": 17, "font-weight": 700, fill: C.blue });
        TX(gg, 700, y + 25, r.sim, { "font-size": 17, "font-weight": 700, fill: C.teal });
        rg.push(gg);
      }
      TX(g, 560, 400, "WER ↓", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 400, "SIM-o ↑", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "WER beats the reference (1.9 vs 2.0 %)" },
        { x: 620, c: C.blue, label: "SIM-o beats the reference (0.708 vs 0.695)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rg.length; i++) rg[i].setAttribute("opacity", clamp(e * 3 - i * 0.35, 0, 1));
          var c = clamp(e * 2 - 1.3, 0, 1);
          cnt.set([c > 0.5 ? "1.9%" : "", c > 0.5 ? "0.708" : ""]);
        }
      };
    });

  /* ============ mount / player ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How E2 TTS speaks from filler tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zero-shot TTS with one flow-matching Transformer — no G2P, no durations, no alignment",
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