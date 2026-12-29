/* UTMOS — UTokyo-SaruLab System for VoiceMOS Challenge 2022 (Interspeech 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/utmos-interspeech2022.js"></script>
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

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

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

  /* ============ scene 1 — MOS is expensive: buy human ears ============ */
  step("Mean Opinion Score needs a crowd: 288 listeners graded thousands of synthetic utterances.",
    "VoiceMOS 2022 main track: 39,792 evaluations by 288 listeners over 175 systems — every model needs MOS labels",
    function (g) {
      S("line", { x1: 40, y1: 168, x2: 470, y2: 168, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 430; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (168 - waveY(x * 2) * 36).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 40, 126, "one synthetic utterance", { "font-size": 15, fill: C.dim });

      var names = ["Listener 1", "Listener 2", "Listener 3"], scores = [4.2, 3.1, 4.6];
      var dots = [], valTxs = [], i;
      for (i = 0; i < 3; i++) {
        S("line", { x1: 255, y1: 168, x2: 400, y2: 196 + i * 46, stroke: C.line, "stroke-width": 1 }, g);
        dots.push(S("circle", { cx: 412, cy: 196 + i * 46, r: 6, fill: C.blue, opacity: 0 }, g));
        TX(g, 428, 202 + i * 46, names[i], { "font-size": 15, fill: C.sub, opacity: 0 });
        valTxs.push(TX(g, 560, 202 + i * 46, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: 585, y1: 210, x2: 640, y2: 265, stroke: C.line, "stroke-width": 1 }, g);
      var avgTx = TX(g, 655, 272, "", { "font-size": 24, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 655, 300, "MOS = average opinion", { "font-size": 15, fill: C.dim, opacity: 0 });
      var avgLab = g.lastChild;

      TX(g, 40, 330, "…for every utterance, for every model, in every paper.", { "font-size": 16, fill: C.sub });
      TX(g, 40, 360, "UTMOS replaces the crowd with a network — then wins the challenge that measures it.", { "font-size": 16, fill: C.teal });

      var cnt = makeCounters(g, [
        { x: 180, c: C.blue, label: "listeners (main train)" },
        { x: 480, c: C.teal, label: "evaluations (main train)" },
        { x: 780, c: C.orange, label: "systems rated" }
      ]);
      var r = mulberry32(7), shown = [0, 0, 0];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 3; i++) {
            var a = clamp(e * 2.4 - i * 0.35, 0, 1);
            dots[i].setAttribute("opacity", a);
            valTxs[i].setAttribute("opacity", a);
            valTxs[i].textContent = a > 0.15 ? scores[i].toFixed(1) : "";
          }
          avgTx.setAttribute("opacity", clamp(e * 1.6 - 0.8, 0, 1));
          avgTx.textContent = e > 0.55 ? "MOS ≈ 4.0" : "";
          avgLab.setAttribute("opacity", clamp(e * 1.6 - 0.8, 0, 1));
          var c = ease((t - 0.55) / 0.45);
          shown = [Math.round(288 * c), Math.round(39792 * c), Math.round(175 * c)];
          cnt.set([String(shown[0]), shown[1].toLocaleString("en-US"), String(shown[2])]);
        }
      };
    });

  /* ============ scene 2 — strong learner: score every frame ============ */
  step("The strong learner feeds SSL frame features into a BLSTM and predicts a score for every frame.",
    "wav2vec2.0 base (Librispeech) → frame features → BLSTM + linear → frame scores; no averaging before the loss",
    function (g) {
      S("line", { x1: 40, y1: 150, x2: 920, y2: 150, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 880; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (150 - waveY(x) * 30).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 40, 116, "16 kHz waveform, volume-normalized", { "font-size": 15, fill: C.dim });

      var N = 22, cells = [], scoreTxs = [], i;
      for (i = 0; i < N; i++) {
        cells.push(S("rect", { x: 40 + i * 40, y: 196, width: 36, height: 30, rx: 4, fill: C.line, opacity: 0 }, g));
        scoreTxs.push(TX(g, 58 + i * 40, 252, "", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      }
      TX(g, 40, 178, "SSL frame features (fine-tuned) → BLSTM → ŷ(t)", { "font-size": 15, fill: C.sub });

      S("path", { d: "M480 272 L480 296 M474 290 L480 298 L486 290", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 500, 292, "average only at inference", { "font-size": 15, fill: C.sub });
      var avgBox = S("rect", { x: 40, y: 312, width: 420, height: 44, rx: 8, fill: "#14202b", stroke: C.teal, "stroke-width": 1.5 }, g);
      var avgTx = TX(g, 250, 340, "", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(g, 480, 332, "predicted MOS (scale 1–5)", { "font-size": 15, fill: C.dim });
      var tgtTx = TX(g, 480, 362, "target y = true MOS, extended to every frame", { "font-size": 15, fill: C.orange });
      tgtTx.setAttribute("opacity", 0);

      var trueScores = [3.4, 3.9, 3.1, 4.2, 3.6, 3.0, 4.0, 3.3, 4.4, 3.7, 3.2, 4.1, 3.5, 3.8, 3.0, 4.3, 3.6, 3.4, 3.9, 4.2, 3.1, 3.7];
      return {
        update: function (t) {
          var sweep = clamp(t * 1.25, 0, 1) * N;
          for (i = 0; i < N; i++) {
            var a = clamp(sweep - i, 0, 1);
            cells[i].setAttribute("opacity", 0.25 + 0.75 * a);
            cells[i].setAttribute("fill", a > 0.5 ? "#17423a" : C.line);
            cells[i].setAttribute("stroke", a > 0.5 ? C.teal : "none");
            cells[i].setAttribute("stroke-width", a > 0.5 ? 1 : 0);
            scoreTxs[i].setAttribute("opacity", a > 0.5 ? 1 : 0);
            if (a > 0.5) {
              var jitter = Math.sin(i * 2.7) * 0.12;
              scoreTxs[i].textContent = (trueScores[i] + jitter).toFixed(2);
            }
          }
          var done = clamp((t - 0.8) / 0.2, 0, 1);
          avgTx.textContent = done > 0.3 ? "ŷ = mean(ŷ(t)) ≈ 3.6" : "";
          tgtTx.setAttribute("opacity", done);
        }
      };
    });
  /* ============ scene 3 — the loss: clipped MSE + contrastive margin ============ */
  step("One loss, two jobs: clipped MSE fits the score, a hinge on score-difference pairs teaches ranking.",
    "L = β·L_reg + γ·L_con  with β = 1, γ = 0.5 — the contrastive term directly targets SRCC-style ranking",
    function (g) {
      /* left: clipped MSE strip */
      TX(g, 40, 122, "clipped MSE (regression)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 40, 148, "L_reg = 1(|y − ŷ| > τ) · (y − ŷ)²,  τ = 0.25", { "font-size": 16, fill: C.ink });
      var y0 = 230, xs = 40, cw = 36, bars = [], i;
      for (i = 0; i < 12; i++) bars.push(S("rect", { x: xs + i * cw, y: y0, width: 30, height: 0, rx: 3, fill: C.blue, opacity: 0 }, g));
      S("line", { x1: xs, y1: y0 + 100, x2: xs + 12 * cw, y2: y0 + 100, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 360, "residuals below τ are ignored", { "font-size": 15, fill: C.dim });
      TX(g, 40, 384, "— integer MOS labels are noisy;", { "font-size": 14, fill: C.dim });
      TX(g, 40, 404, "  no precision below 0.25 exists.", { "font-size": 14, fill: C.dim });
      var resid = [0.62, 0.18, 0.44, 0.09, 0.71, 0.31, 0.05, 0.55, 0.22, 0.48, 0.12, 0.66];

      /* right: contrastive hinge on a pair */
      TX(g, 520, 122, "contrastive hinge (ranking)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 520, 148, "L_con = max(0, |d − bd| − α),  α = 0.5", { "font-size": 16, fill: C.ink });
      TX(g, 520, 178, "d: true MOS gap, bd: predicted gap", { "font-size": 15, fill: C.sub });

      var pairG = S("g", { opacity: 0 }, g);
      TX(pairG, 520, 226, "utterance A (true 4.0)", { "font-size": 15, fill: C.sub });
      TX(pairG, 520, 252, "utterance B (true 2.0)", { "font-size": 15, fill: C.sub });
      S("line", { x1: 520, y1: 264, x2: 760, y2: 264, stroke: C.line, "stroke-width": 1 }, pairG);
      var goodTx = TX(pairG, 520, 296, "good:  bd = 1.5  → |2.0 − 1.5| = 0.5 ≤ α → loss 0", { "font-size": 15, fill: C.teal });
      var badTx = TX(pairG, 520, 326, "flip:  bd = −1.3 → |2.0 + 1.3| = 3.3 > α → loss 2.8", { "font-size": 15, fill: C.red });
      var pairNote = TX(g, 520, 360, "sign flips get penalized — exactly what SRCC punishes;", { "font-size": 14, fill: C.dim });
      var pairNote2 = TX(g, 520, 380, "summed over every in-batch pair (i ≠ j).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 12; i++) {
            var a = clamp(e * 1.5 - i * 0.05, 0, 1);
            var small = resid[i] <= 0.25;
            bars[i].setAttribute("opacity", a);
            bars[i].setAttribute("fill", small ? C.dim : C.blue);
            var h = small ? resid[i] * 90 : resid[i] * 130;
            bars[i].setAttribute("height", (h * a).toFixed(1));
            bars[i].setAttribute("y", (y0 + 100 - h * a).toFixed(1));
          }
          var pa = clamp(e * 2 - 0.9, 0, 1);
          pairG.setAttribute("opacity", pa);
          badTx.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          pairNote.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          pairNote2.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the supporting cast ============ */
  step("Three cheap add-ons fix the hard cases: listener IDs, phoneme content, and MOS-preserving augmentation.",
    "All three earn their keep on the OOD track, where only 136 labeled utterances exist",
    function (g) {
      var cols = [
        { x: 40, c: C.blue, t: "Listener IDs", l: [
          "each listener gets a 128-dim",
          "embedding, concat to SSL",
          "features;",
          "at inference: a learned",
          "“mean listener” embedding.",
          "",
          "Without it, OOD utterance MSE",
          "blows up 0.378 → 0.636."
        ] },
        { x: 350, c: C.orange, t: "Phoneme encoder", l: [
          "fine-tuned xls-r-53 ASR reads",
          "phonemes (no transcripts);",
          "DBSCAN over Levenshtein picks",
          "the median sequence as",
          "“reference”; a 3-layer BLSTM",
          "encodes it per frame.",
          "Helps most on synth speech."
        ] },
        { x: 660, c: C.teal, t: "Augmentation", l: [
          "MOS-preserving WavAugment:",
          "rate ±0.1, pitch ±300 cents.",
          "",
          "Multiplies the 136 OOD labels;",
          "its ablation is mixed per metric",
          "(OOD Sys MSE 0.248 full vs",
          "0.191 without) — kept for the",
          "final stack."
        ] }
      ];
      var groups = [], i, j;
      for (i = 0; i < cols.length; i++) {
        var col = cols[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: col.x, y: 116, width: 260, height: 270, rx: 10, fill: "#121820", stroke: col.c, "stroke-width": 1.5 }, gg);
        TX(gg, col.x + 20, 150, col.t, { "font-size": 18, "font-weight": 800, fill: col.c });
        for (j = 0; j < col.l.length; j++) {
          TX(gg, col.x + 20, 182 + j * 26, col.l[j], { "font-size": 14, fill: C.sub });
        }
        groups.push(gg);
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < groups.length; i++) {
            var a = clamp(e * 2.2 - i * 0.45, 0, 1);
            groups[i].setAttribute("opacity", a);
            groups[i].setAttribute("transform", "translate(0 " + ((1 - a) * 14).toFixed(1) + ")");
          }
        }
      };
    });

  // ── Scene 5: stacking — four stages, many extractors ──
  step(
    "Stacking: four stages of learners",
    "Stage 0 SSL extractors feed Stage 1 strong + weak learners; Stage 2 meta-learners; Stage 3 ridge.",
    function (g) {
      // Stage columns
      var stages = [
        { x: 40,  w: 170, t: "Stage 0", c: C.blue, l: ["4× wav2vec2", "2× HuBERT", "2× WavLM", "", "→ raw frames per", "system (SSL embeds)"] },
        { x: 270, w: 250, t: "Stage 1", c: C.teal, l: ["Strong learners: 17", "(SSL × frame scorer)", "Weak learners: 48", "(MOS-style features)", "OOD sets get 6 + 144", "(extra SSL backbones)"] },
        { x: 580, w: 160, t: "Stage 2", c: C.orange, l: ["Meta-learners", "stack the Stage-1", "outputs per system", "and per utterance"] },
        { x: 800, w: 120, t: "Stage 3", c: C.red, l: ["Ridge", "regression →", "final MOS"] }
      ];
      var boxes = [], i, j;
      for (i = 0; i < stages.length; i++) {
        var st = stages[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: st.x, y: 130, width: st.w, height: 230, rx: 10, fill: "#121820", stroke: st.c, "stroke-width": 1.5 }, gg);
        TX(gg, st.x + 16, 162, st.t, { "font-size": 18, "font-weight": 800, fill: st.c });
        for (j = 0; j < st.l.length; j++) {
          TX(gg, st.x + 16, 194 + j * 25, st.l[j], { "font-size": 14, fill: C.sub });
        }
        boxes.push(gg);
      }
      // Arrows between stages
      var arrows = [];
      var xs = [[210, 270], [520, 580], [740, 800]];
      for (i = 0; i < xs.length; i++) {
        var ar = S("g", { opacity: 0 }, g);
        S("line", { x1: xs[i][0] + 6, y1: 245, x2: xs[i][1] - 12, y2: 245, stroke: C.dim, "stroke-width": 2 }, ar);
        S("path", { d: "M" + (xs[i][1] - 12) + " 240 L" + (xs[i][1] - 2) + " 245 L" + (xs[i][1] - 12) + " 250 Z", fill: C.dim }, ar);
        arrows.push(ar);
      }
      TX(g, 40, 400, "Why stack?  No single learner wins everywhere — stacking lets the ridge stage weight", { "font-size": 15, fill: C.sub });
      TX(g, 40, 424, "each learner by its reliability, which is where the OOD robustness comes from.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < boxes.length; i++) {
            var a = clamp(e * 2.4 - i * 0.4, 0, 1);
            boxes[i].setAttribute("opacity", a);
          }
          for (i = 0; i < arrows.length; i++) {
            arrows[i].setAttribute("opacity", clamp(e * 2.4 - 0.4 - i * 0.4, 0, 1));
          }
        }
      };
    }
  );

  // ── Scene 6: headline results ──
  step(
    "Rank 1 on both tracks — in and out of domain",
    "Blind VoiceMOS 2022 challenge: UTMOS takes the top score on several metrics in both tracks.",
    function (g) {
      var rows = [
        { t: "Main track · utterance",  v: "0.165", m: "MSE ↓",   r: "Rank 1 / 24 systems" },
        { t: "Main track · system",     v: "0.090", m: "MSE ↓",   r: "Rank 1 / 24 systems" },
        { t: "OOD track · system",      v: "0.988", m: "SRCC ↑",  r: "Rank 1 / 18 systems" }
      ];
      var rowsG = [], i;
      for (i = 0; i < rows.length; i++) {
        var rw = rows[i], gg = S("g", { opacity: 0 }, g);
        var y = 140 + i * 82;
        S("rect", { x: 60, y: y, width: 840, height: 64, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1 }, gg);
        TX(gg, 84, y + 40, rw.t, { "font-size": 19, "font-weight": 700, fill: C.ink });
        TX(gg, 462, y + 40, rw.v, { "font-size": 30, "font-weight": 800, fill: C.teal });
        TX(gg, 590, y + 40, rw.m, { "font-size": 15, fill: C.dim });
        TX(gg, 680, y + 40, rw.r, { "font-size": 17, "font-weight": 700, fill: C.orange });
        rowsG.push(gg);
      }
      TX(g, 60, 394, "Trained once on in-domain data — still Rank 1 on unseen degradations (synthesis, vocoders…).", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "Main Utt MSE ↓" },
        { x: 500, c: C.teal, label: "Main Sys MSE ↓" },
        { x: 760, c: C.orange, label: "OOD Sys SRCC ↑" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rowsG.length; i++) {
            var a = clamp(e * 2.2 - i * 0.35, 0, 1);
            rowsG[i].setAttribute("opacity", a);
          }
          var c = ease(clamp((t - 0.45) / 0.5, 0, 1));
          cnt.set([(0.165 * c).toFixed(3), (0.090 * c).toFixed(3), (0.988 * c).toFixed(3)]);
        }
      };
    }
  );

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How UTMOS replaces listeners with a network", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frame-level SSL scoring + a contrastive ranking loss + four-stage stacking",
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
