/* synchformer-icassp2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/mm-dfn-icassp2022.js.
 * Usage: <script src="assets/anim/synchformer-icassp2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — sparse cues, the task ============ */
  step("Step 1 — Wild video carries sparse sync cues: a bark here, a racket hit there - not a continuous talking head. The task: predict the temporal offset between audio and video; 21 classes from -2 to +2 s in 0.2 s steps, and +/-0.2 s counts as correct.",
    "Dense cues: lip moves, instruments. Sparse cues: evidence appears only at isolated moments in wild video.",
    function (g) {
      var i, a = [];
      /* audio strip */
      a.push(S("rect", { x: 55, y: 116, width: 340, height: 100, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 70, 138, "AUDIO A  (mel spectrogram)", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        var cueA = (i === 4 || i === 9);
        a.push(S("rect", { x: 72 + i * 26, y: 152, width: 20, height: 46, rx: 3, fill: cueA ? C.teal : C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 72, 232, "sparse: a bark here, another hit there", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* video strip */
      a.push(S("rect", { x: 565, y: 116, width: 340, height: 100, rx: 8, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 580, 138, "VIDEO V  (25 fps frames)", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        var cueV = (i === 6);
        a.push(S("rect", { x: 582 + i * 26, y: 152, width: 20, height: 46, rx: 3, fill: cueV ? C.teal : C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 582, 232, "sparse: the racket hits the ball once", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 480, 172, "vs", { "font-size": 22, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* description lines */
      a.push(TX(g, 55, 262, "Dense cue: a talking head - every frame carries synchronization information.", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 288, "Sparse cue: open-domain video - sync evidence exists only at certain intervals.", { "font-size": 15, fill: C.ink, opacity: 0 }));
      /* task card */
      a.push(S("rect", { x: 55, y: 306, width: 850, height: 106, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 85, 334, "TASK", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 85, 360, "predict the offset between", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 85, 382, "audio and video streams", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 334, "CLASSES", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 370, 360, "21 offsets: -2 .. +2 s", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 382, "in 0.2 s steps", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 650, 334, "TOLERANCE", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 650, 360, "+/-1 class (+/-0.2 s)", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 650, 382, "counts as correct", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "segment length (stage 2)" },
        { x: 480, c: C.teal, label: "offset classes" },
        { x: 760, c: C.orange, label: "correct tolerance" }
      ]);
      cnt.set(["0.64 s", "21", "+/-0.2 s"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the pipeline (Fig. 1) ============ */
  step("Step 2 — The pipeline (Fig. 1): each 0.64 s segment goes to its own extractor - AST for audio, Motionformer for video. An AGG-token transformer collapses frequency/space into temporal tokens; a 3-layer, 8-head, d=768 sync module reads [CLS, a-tokens, SEP, v-tokens] and classifies the offset.",
    "AST (audio) + Motionformer (video) -> AGG-token aggregation -> 3-layer transformer -> 21-class softmax.",
    function (g) {
      var i, a = [];
      function box(x, y, w, h, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 26, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        if (sub) a.push(TX(g, x + w / 2, y + 46, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      function arrow(x1, y1, x2, y2, color, dashed) {
        var at = { stroke: color || C.line, "stroke-width": 2, opacity: 0 };
        if (dashed) at["stroke-dasharray"] = "5 4";
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: at.stroke, "stroke-width": at["stroke-width"], opacity: 0 }, g));
        if (dashed) g.lastChild.setAttribute("stroke-dasharray", "5 4");
        var ang = Math.atan2(y2 - y1, x2 - x1);
        var p = "M " + x2 + " " + y2 +
          " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
          " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z";
        a.push(S("path", { d: p, fill: color || C.line, opacity: 0 }, g));
      }
      /* audio lane */
      box(55, 128, 120, 56, "Audio A", "mel 128 ch", C.blue);
      for (i = 0; i < 4; i++) a.push(S("rect", { x: 196 + i * 26, y: 140, width: 20, height: 32, rx: 3, fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 235, 196, "0.64 s segments", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(175, 156, 192, 156, C.blue);
      arrow(302, 156, 330, 156, C.blue);
      box(330, 128, 160, 56, "Fa: AST", "audio extractor", C.blue);
      /* video lane */
      box(55, 238, 120, 56, "Video V", "RGB 224x224", C.teal);
      for (i = 0; i < 4; i++) a.push(S("rect", { x: 196 + i * 26, y: 250, width: 20, height: 32, rx: 3, fill: C.grey, opacity: 0 }, g));
      arrow(175, 266, 192, 266, C.teal);
      arrow(302, 266, 330, 266, C.teal);
      box(330, 238, 160, 56, "Fv: Motionformer", "visual extractor", C.teal);
      /* AGG */
      arrow(490, 156, 512, 190, C.blue);
      arrow(490, 266, 512, 232, C.teal);
      box(512, 172, 130, 78, "Ga / Gv", "AGG token,", C.purple);
      a.push(TX(g, 577, 236, "1-layer encoder", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* sync module */
      arrow(642, 211, 684, 211, C.purple);
      box(684, 172, 120, 78, "T", "3 layers · 8 heads", C.orange);
      a.push(TX(g, 744, 236, "d = 768", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* output */
      arrow(804, 211, 838, 211, C.orange);
      box(838, 172, 82, 78, "softmax", "21 classes", C.red);
      a.push(TX(g, 879, 236, "-2..+2 s", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* sequence note */
      a.push(TX(g, 480, 316, "input sequence:  [CLS, a1 ... aS, SEP, v1 ... vS]   ->   CLS head predicts the offset", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* dashed training note */
      a.push(S("rect", { x: 55, y: 330, width: 850, height: 76, rx: 10, fill: "rgba(245,166,35,0.05)", stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 80, 360, "Stage 2 trains only the AGG encoders + T (dashed paths in Fig. 1); the extractors are frozen.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 386, "Frozen extractors can be huge (214+22.6M params) and stage 2 trains on modest GPUs.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "segments per video (stage 1)" },
        { x: 480, c: C.orange, label: "T: layers / heads" },
        { x: 760, c: C.purple, label: "T: hidden dim" }
      ]);
      cnt.set(["14", "3 / 8", "768"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — Segment AVCLIP (Fig. 2) ============ */
  step("Step 3 — Segment AVCLIP (Eq. 4): InfoNCE over segment features. With B=2 videos and S=14 segments the pool is BS=28: same-interval audio-visual pairs are positives (pulled together), every other segment in the batch is a negative (pushed apart). Temperature tau is trainable; no offset labels needed.",
    "Stage 1 needs no offset labels - just which segments belong to the same video interval.",
    function (g) {
      var i, a = [];
      var hi = 3; /* highlighted segment index */
      a.push(TX(g, 55, 136, "audio segments", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 10; i++) {
        a.push(S("rect", { x: 190 + i * 72, y: 120, width: 58, height: 34, rx: 5, fill: i === hi ? C.teal : C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 55, 246, "video segments", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 10; i++) {
        a.push(S("rect", { x: 190 + i * 72, y: 230, width: 58, height: 34, rx: 5, fill: i === hi ? C.teal : C.grey, opacity: 0 }, g));
      }
      /* positive arrow between highlighted chips */
      var cx = 190 + hi * 72 + 29;
      a.push(S("line", { x1: cx, y1: 226, x2: cx, y2: 160, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("path", { d: "M " + cx + " 154 L " + (cx - 6) + " 166 L " + (cx + 6) + " 166 Z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, cx + 12, 196, "positive: same interval, same video", { "font-size": 13.5, fill: C.teal, opacity: 0 }));
      /* negative arrows: pushed apart, downward */
      for (i = 0; i < 10; i++) {
        if (i === hi) continue;
        var nx = 190 + i * 72 + 29;
        a.push(S("line", { x1: nx, y1: 268, x2: nx, y2: 282, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4 4", opacity: 0 }, g));
        a.push(S("path", { d: "M " + nx + " 288 L " + (nx - 5) + " 279 L " + (nx + 5) + " 279 Z", fill: C.red, opacity: 0 }, g));
      }
      a.push(TX(g, 55, 310, "negatives: every other segment in the batch (same video or not) is pushed apart", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      /* equation card */
      a.push(S("rect", { x: 55, y: 318, width: 850, height: 92, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 346, "features: time-average -> linear projection -> unit-normalize;  dot product / tau, tau trainable", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 372, "L(a->v) = -(1/BS) * sum_i log  exp(a_i . v_i / tau) / sum_j exp(a_i . v_j / tau)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 396, "total loss L = ( L(a->v) + L(v->a) ) / 2", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "videos per batch (B)" },
        { x: 480, c: C.teal, label: "segments per video (S)" },
        { x: 760, c: C.purple, label: "effective pool (BS)" }
      ]);
      cnt.set(["2", "14", "28"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — two-stage training + Table 2 ablation ============ */
  step("Step 4 — Two-stage training (Table 2): pre-train, then FREEZE. Unfrozen extractors overfit - 21.0 A@1 vs 43.7 frozen. Dropping Segment AVCLIP costs down to 8.4; dropping unimodal pre-training collapses to 5.3. Half-overlapped 0.64 s segments add the last points (40.1 -> 43.7).",
    "Stage 2 trains only the sync module; frozen extractors allow bigger batches and learning rates.",
    function (g) {
      var i, a = [];
      /* left: stage flow */
      a.push(S("rect", { x: 55, y: 122, width: 380, height: 66, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 148, "STAGE 1 - Segment AVCLIP", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 172, "InfoNCE pre-trains the extractors (no labels)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 245, y1: 188, x2: 245, y2: 216, stroke: C.line, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M 245 224 L 239 212 L 251 212 Z", fill: C.line, opacity: 0 }, g));
      a.push(TX(g, 262, 212, "freeze", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 55, y: 228, width: 380, height: 66, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 254, "STAGE 2 - sync module only", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 278, "cross-entropy, 16 videos x 14 half-overlapped segs", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 55, y: 316, width: 380, height: 88, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 75, 344, "Why freeze?", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 368, "trainable extractors overfit and perform poorly;", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 390, "frozen ones allow larger batches / learning rates.", { "font-size": 13, fill: C.sub, opacity: 0 }));
      /* right: Table 2 bars */
      a.push(TX(g, 480, 132, "VGGSound-Sparse A@1 (Table 2)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var rows = [
        { l: "full: pre-train + freeze + overlap", v: 43.7, c: C.teal },
        { l: "w/o segment overlap", v: 40.1, c: C.blue },
        { l: "extractors unfrozen", v: 21.0, c: C.orange },
        { l: "w/o Segment AVCLIP", v: 8.4, c: C.red },
        { l: "w/o unimodal pre-train", v: 5.3, c: C.red }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 152 + i * 46;
        a.push(TX(g, 480, y + 12, rows[i].l, { "font-size": 13, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 480, y: y + 20, width: rows[i].v / 50 * 380, height: 16, rx: 3, fill: rows[i].c, opacity: 0 }, g));
        a.push(TX(g, 480 + rows[i].v / 50 * 380 + 8, y + 33, String(rows[i].v), { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "A@1 full model" },
        { x: 480, c: C.orange, label: "A@1 unfrozen" },
        { x: 760, c: C.red, label: "A@1 no pre-training" }
      ]);
      cnt.set(["43.7", "21.0", "5.3"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — evidence attribution + synchronizability ============ */
  step("Step 5 — Diagnostics on the frozen backbone: evidence attribution masks 0.1 s chunks of one modality with distractor content and re-predicts - chunks scoring ~1 carry the cue (on a clip with -1.2 s offset, the score peaks at the audio impact ~3.15 s), ~0.5 chunks carry nothing. A binary synchronizability head reaches ROC AUC 0.83.",
    "Attribution masks 0.1 s chunks with distractors; synchronizability head: ROC AUC 0.83.",
    function (g) {
      var i, a = [];
      /* timeline of 0.1 s chunks */
      a.push(TX(g, 55, 136, "audio stream, 0.1 s chunks - masked one at a time with distractors", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      var hit = 13;
      for (i = 0; i < 20; i++) {
        a.push(S("rect", { x: 60 + i * 22, y: 150, width: 18, height: 40, rx: 2, fill: i === hit ? C.teal : C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 60 + hit * 22 + 9, 212, "impact ~3.15 s", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      /* attribution score bars */
      a.push(TX(g, 55, 252, "attribution score per chunk (K random masks, correct predictions only)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      var scores = [0.5, 0.5, 0.5, 0.5, 0.5, 1.0, 0.5, 0.5, 0.5, 0.5];
      for (i = 0; i < scores.length; i++) {
        var h = scores[i] * 90;
        a.push(S("rect", { x: 60 + i * 44, y: 366 - h, width: 30, height: h, rx: 2, fill: scores[i] === 1 ? C.teal : C.grey, opacity: 0 }, g));
      }
      a.push(S("line", { x1: 55, y1: 366, x2: 505, y2: 366, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 60 + 5 * 44 + 15, 262, "~1.0: essential", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 130, 282, "~0.5: no cue", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* synchronizability card */
      a.push(S("rect", { x: 560, y: 122, width: 345, height: 260, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 585, 152, "SYNCHRONIZABILITY", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 585, 182, "extra binary head on the frozen backbone,", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 585, 204, "trained with binary cross-entropy:", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 585, 234, "with p = 0.5 the offset sample equals the", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 585, 256, "full track duration -> streams cannot be", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 585, 278, "synchronized by construction.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 585, 316, "Predicts whether a clip is worth syncing:", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 585, 344, "ROC AUC 0.83 on VGGSound-Sparse", { "font-size": 14, "font-weight": 800, fill: C.purple, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "masked chunk size" },
        { x: 480, c: C.teal, label: "score at a true cue" },
        { x: 760, c: C.purple, label: "synchronizability ROC AUC" }
      ]);
      cnt.set(["0.1 s", "~1.0", "0.83"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline results (Table 1) ============ */
  step("Step 6 — Headline (Table 1): 86.5 / 99.6 A@1 on dense LRS3-FS beats SparseSync (80.8 / 96.9), and 43.7 / 60.2 on VGGSound-Sparse crushes the 26.7 / 44.3 baseline. Trained on AudioSet instead: 46.8 / 67.1 - the first sync model at that scale.",
    "A@1 / +/-1 class. Dense LRS3-FS 86.5 / 99.6; sparse VGGSound-Sparse 43.7 / 60.2; AudioSet 46.8 / 67.1.",
    function (g) {
      var i, a = [];
      /* left: sparse bars */
      a.push(TX(g, 55, 132, "VGGSound-Sparse A@1 (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var sp = [
        { l: "AVST", v: 14.1, c: C.grey },
        { l: "SparseSync", v: 26.7, c: C.grey },
        { l: "Synchformer", v: 43.7, c: C.teal },
        { l: "Synchformer + AudioSet", v: 46.8, c: C.orange }
      ];
      for (i = 0; i < sp.length; i++) {
        var y = 150 + i * 44;
        a.push(TX(g, 55, y + 14, sp[i].l, { "font-size": 13, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 235, y: y, width: sp[i].v / 50 * 250, height: 20, rx: 3, fill: sp[i].c, opacity: 0 }, g));
        a.push(TX(g, 235 + sp[i].v / 50 * 250 + 8, y + 15, String(sp[i].v), { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      /* right: dense bars (scale from 50) */
      a.push(TX(g, 540, 132, "LRS3-FS dense (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var dn = [
        { l: "A@1  SparseSync", v: 80.8, c: C.grey },
        { l: "A@1  Synchformer", v: 86.5, c: C.teal },
        { l: "+/-1  SparseSync", v: 96.9, c: C.grey },
        { l: "+/-1  Synchformer", v: 99.6, c: C.teal }
      ];
      for (i = 0; i < dn.length; i++) {
        var y2 = 150 + i * 44;
        a.push(TX(g, 540, y2 + 14, dn[i].l, { "font-size": 13, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 700, y: y2, width: (dn[i].v - 50) / 50 * 190, height: 20, rx: 3, fill: dn[i].c, opacity: 0 }, g));
        a.push(TX(g, 700 + (dn[i].v - 50) / 50 * 190 + 8, y2 + 15, String(dn[i].v), { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      /* bottom note */
      a.push(S("rect", { x: 55, y: 336, width: 850, height: 74, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 364, "First synchronization model trained on AudioSet (~1.6M videos): 46.8 / 67.1 A@1 on VGGSound-Sparse.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 390, "SparseSync needed 19.7k GPU-h on AudioSet for 35.3; Synchformer needs 4.2+4.4k for 46.8.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "best sparse A@1 (AudioSet)" },
        { x: 480, c: C.teal, label: "dense LRS3-FS A@1" },
        { x: 760, c: C.teal, label: "dense +/-1 class" }
      ]);
      cnt.set(["46.8", "86.5", "99.6"]);
      var fade = makeFader(a);
      return { update: fade };
    });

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
    TX(svg, 40, 54, "Synchformer: sync from sparse cues", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Iashin, Xie, Rahtu & Zisserman (Tampere / Oxford) · ICASSP 2024 | segment-AVCLIP pre-training", { "font-size": 17, fill: C.sub });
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