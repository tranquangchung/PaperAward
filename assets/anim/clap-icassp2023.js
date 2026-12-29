/* CLAP — Learning Audio Concepts From Natural Language Supervision (ICASSP 2023).
 * CNN14 audio tower + BERT text tower, symmetric contrastive loss on 128k caption
 * pairs; zero-shot classification by cosine similarity to typed class names.
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/clap-icassp2023.js"></script>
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

  /* small waveform inside a box (x, y, w, h) */
  function wavePath(x, y, w, h) {
    var pts = [], i, n = 44;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var env = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
      var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 + Math.sin(u * 233 + 4.1) * 0.25;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 - v * env * (h / 2 - 3)).toFixed(1));
    }
    return pts.join(" ");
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

  /* ============ scene 1 — fixed labels vs typed classes ============ */
  step("Old models predict only the classes they were trained on. CLAP predicts whatever class you type.",
    "Fig. 1 right: zero-shot linear classification = cosine similarity between audio and class-text embeddings.",
    function (g) {
      var els = [];
      els.push(TX(g, 240, 122, "Supervised classifier (old way)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 120, y: 140, width: 240, height: 44, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 240, 167, "audio model, 5 fixed outputs", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var fixed = ["dog", "rain", "siren", "bird", "car"], k;
      for (k = 0; k < 5; k++) {
        els.push(S("circle", { cx: 148 + k * 46, cy: 226, r: 16, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 148 + k * 46, 230, fixed[k], { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      }
      els.push(S("rect", { x: 120, y: 262, width: 240, height: 34, rx: 6, fill: "#231218", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 240, 284, "new class = retrain everything", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));

      els.push(TX(g, 700, 122, "CLAP (this paper)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(560, 140, 120, 40), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("circle", { cx: 720, cy: 160, r: 7, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 742, 165, "audio embedding", { "font-size": 12, fill: C.sub, opacity: 0 }));
      var cls = [["dog barking", 0.14], ["rain falling", 0.86], ["siren wailing", 0.11], ["typed by user: '...' ", 0.30]], j;
      for (j = 0; j < 4; j++) {
        var y = 200 + j * 30, win = j === 1;
        els.push(S("rect", { x: 560, y: y - 6, width: 170, height: 26, rx: 13, fill: win ? "#12211d" : "#141b23", stroke: win ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, 645, y + 11, cls[j][0], { "font-size": 12, "text-anchor": "middle", fill: win ? C.teal : C.sub, opacity: 0 }));
        els.push(S("rect", { x: 745, y: y, width: 120 * cls[j][1], height: 14, rx: 3, fill: win ? C.teal : C.dim, opacity: 0 }, g));
      }
      els.push(TX(g, 700, 330, "argmax cosine similarity wins - no training", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "classes the old model can never say" },
        { x: 700, c: C.teal, label: "training steps at test time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["any", "0"]);
        }
      };
    });

  /* ============ scene 2 — two towers, one space ============ */
  step("Training: a CNN14 audio tower and a BERT text tower are projected into one 1024-d space.",
    "Eq. 1-2: X^a = f_a(X_a), X^t = f_t(X_t); E = L(X). CNN14: 80.8M params, BERT base: 110M.",
    function (g) {
      var els = [];
      els.push(TX(g, 150, 122, "audio side", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(60, 134, 180, 36), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      var mel = [], i, j;
      for (i = 0; i < 4; i++) for (j = 0; j < 8; j++) mel.push(S("rect", { x: 76 + j * 19, y: 182 + i * 13, width: 16, height: 10, fill: j % 3 === i % 3 ? C.teal : C.blue, "fill-opacity": 0.25 + 0.15 * ((i + j) % 3), opacity: 0 }, g));
      els = els.concat(mel);
      els.push(TX(g, 150, 240, "log-Mel 64 bins, 5 s", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 70, y: 252, width: 160, height: 40, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 150, 269, "CNN14 (PANNs)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 150, 285, "pretrained on 2M AudioSet clips", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 92, y: 306, width: 116, height: 28, rx: 14, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 150, 325, "E_a  (N x 1024)", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));

      els.push(TX(g, 430, 122, "text side", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 330, y: 134, width: 200, height: 34, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 430, 156, "'a dog barking loudly'", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(S("rect", { x: 350, y: 182, width: 160, height: 40, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 430, 199, "BERT base uncased", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 430, 215, "[CLS] of final layer, 768-d", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 372, y: 236, width: 116, height: 28, rx: 14, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 430, 255, "E_t  (N x 1024)", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));

      els.push(S("line", { x1: 208, y1: 320, x2: 574, y2: 306, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("line", { x1: 488, y1: 250, x2: 574, y2: 244, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 580, y: 150, width: 320, height: 200, rx: 8, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 740, 176, "similarity matrix C (Eq. 3)", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var m, n;
      for (m = 0; m < 4; m++) for (n = 0; n < 4; n++) {
        els.push(S("rect", { x: 660 + n * 42, y: 196 + m * 34, width: 36, height: 28, rx: 4, fill: m === n ? C.teal : "#0b0f14", "fill-opacity": m === n ? 0.5 : 1, stroke: m === n ? C.teal : C.line, opacity: 0 }, g));
      }
      els.push(TX(g, 740, 340, "diagonal = correct pairs, rest = negatives", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "audio-text training pairs" },
        { x: 560, c: C.orange, label: "unique audios behind them" },
        { x: 820, c: C.blue, label: "joint space dimension d" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(128010 * e).toFixed(0), (90947 * e).toFixed(0), (1024 * e).toFixed(0)]);
        }
      };
    });

  /* ============ scene 3 — the similarity matrix: negatives for free ============ */
  step("In a batch of N=4 the matrix has 4 correct pairs on the diagonal and 12 wrong ones off-diagonal.",
    "Eq. 4-5: symmetric cross-entropy; tau learnable (init 0.007), logits clipped at 100.",
    function (g) {
      var els = [];
      els.push(TX(g, 300, 122, "C = tau * (E_t E_a^T),  N = 4", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var labs = [["a1", "c1"], ["a2", "c2"], ["a3", "c3"], ["a4", "c4"]], i, j;
      for (i = 0; i < 4; i++) {
        els.push(TX(g, 214, 168 + i * 44, labs[i][0], { "font-size": 12, "text-anchor": "end", fill: C.teal, opacity: 0 }));
        els.push(TX(g, 238 + i * 44, 152, labs[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      }
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        var diag = i === j;
        els.push(S("rect", { x: 238 + j * 44, y: 160 + i * 44, width: 38, height: 38, rx: 5, fill: diag ? C.teal : C.red, "fill-opacity": diag ? 0.45 : 0.14, stroke: diag ? C.teal : C.red, "stroke-opacity": diag ? 1 : 0.5, opacity: 0 }, g));
        els.push(TX(g, 257 + j * 44, 184 + i * 44, diag ? "ok" : "x", { "font-size": 11, "text-anchor": "middle", "font-family": "monospace", fill: diag ? C.teal : C.red, opacity: 0 }));
      }
      els.push(TX(g, 300, 366, "rows = audios, columns = captions", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(S("rect", { x: 560, y: 140, width: 340, height: 40, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 730, 165, "4 correct pairs (diagonal)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 560, y: 192, width: 340, height: 40, rx: 8, fill: "#231218", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 730, 217, "12 negatives (off-diagonal)", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 730, 262, "every caption in the batch rejects", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 730, 282, "every other audio - negatives are free", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(S("rect", { x: 560, y: 300, width: 340, height: 56, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 730, 322, "L = 0.5 * (l_text(C) + l_audio(C))", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", "font-family": "monospace", fill: C.ink, opacity: 0 }));
      els.push(TX(g, 730, 342, "retrieve in both directions at once", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "correct pairs per batch" },
        { x: 560, c: C.red, label: "free negatives per batch" },
        { x: 820, c: C.blue, label: "tau init" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["4", "12", "0.007"]);
        }
      };
    });

  /* ============ scene 4 — zero-shot: type a class ============ */
  step("At test time nothing is trained: embed the audio, embed each typed class, take argmax cosine.",
    "Sec. 2.2: template 'This is a sound of [class]'; softmax for multiclass, sigmoid for multilabel.",
    function (g) {
      var els = [];
      els.push(TX(g, 170, 122, "test audio", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(70, 134, 200, 40), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("circle", { cx: 170, cy: 200, r: 8, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 170, 228, "frozen audio tower + projection", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 500, 122, "typed class labels", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 380, y: 134, width: 240, height: 30, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 500, 154, "'This is a sound of {}'", { "font-size": 12, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));
      var chips = [["dog barking", 0.35], ["rain falling", 0.92], ["siren wailing", 0.28]], j;
      for (j = 0; j < 3; j++) {
        var y = 182 + j * 44, win = j === 1;
        els.push(S("rect", { x: 400, y: y, width: 200, height: 30, rx: 15, fill: win ? "#12211d" : "#141b23", stroke: win ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, 500, y + 20, chips[j][0], { "font-size": 12, "text-anchor": "middle", fill: win ? C.teal : C.sub, opacity: 0 }));
        els.push(S("line", { x1: 178, y1: 200, x2: 396, y2: y + 15, stroke: win ? C.teal : C.line, "stroke-width": win ? 2 : 1, opacity: 0 }, g));
        els.push(S("rect", { x: 620, y: y + 8, width: 220 * chips[j][1], height: 14, rx: 3, fill: win ? C.teal : C.dim, opacity: 0 }, g));
        els.push(TX(g, 850, y + 20, win ? "argmax" : "", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 }));
      }
      els.push(TX(g, 730, 330, "cosine similarity in the joint space", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 300, y: 352, width: 360, height: 40, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 377, "prediction = 'rain falling', zero training", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "ESC50 zero-shot acc" },
        { x: 560, c: C.orange, label: "human-level accuracy" },
        { x: 840, c: C.teal, label: "downstream tasks evaluated" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(0.826 * e).toFixed(3), (0.81 * e).toFixed(2), (16 * e).toFixed(0)]);
        }
      };
    });

  /* ============ scene 5 — ablations: freezing, prompts, batch size ============ */
  step("Three levers: unfreeze both towers, pick the right prompt, and keep batches large.",
    "Table 2-3 and Fig. 2: avg ZS 0.2809 -> 0.3265; ESC50 0.786 -> 0.826; batch 768 dips.",
    function (g) {
      var els = [];
      els.push(TX(g, 180, 122, "Freeze (avg ZS)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var fz = [["fr/fr", 0.2809], ["un/fr", 0.2818], ["fr/un", 0.3109], ["un/un", 0.3265]], i;
      var bars = [];
      for (i = 0; i < 4; i++) {
        var h = (fz[i][1] - 0.26) * 2000;
        els.push(S("line", { x1: 60, y1: 360, x2: 300, y2: 360, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
        bars.push(S("rect", { x: 80 + i * 56, y: 360, width: 40, height: 0, rx: 3, fill: i === 3 ? C.teal : C.blue, opacity: 0 }, g));
        els.push(bars[bars.length - 1]);
        els.push(TX(g, 100 + i * 56, 378, fz[i][0], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
        els.push(TX(g, 100 + i * 56, 360 - h - 8, fz[i][1].toFixed(4), { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      }
      els.push(TX(g, 180, 398, "un = unfrozen; text side matters more", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 480, 122, "Prompt (ESC50 acc)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var pr = [["i can hear", 0.786], ["audio of", 0.8005], ["[label]", 0.812], ["this is", 0.8135], ["sound of", 0.826]], j;
      var pbars = [], pvals = [];
      for (j = 0; j < 5; j++) {
        var ry = 150 + j * 42;
        els.push(S("line", { x1: 432, y1: 144, x2: 432, y2: 352, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
        els.push(TX(g, 424, ry + 16, pr[j][0], { "font-size": 10, "text-anchor": "end", fill: C.dim, opacity: 0 }));
        pbars.push(S("rect", { x: 432, y: ry, width: 0, height: 24, rx: 4, fill: j === 4 ? C.teal : C.orange, opacity: 0 }, g));
        els.push(pbars[pbars.length - 1]);
        pvals.push(TX(g, 440, ry + 16, pr[j][1].toFixed(3), { "font-size": 10, fill: C.sub, opacity: 0 }));
        els.push(pvals[pvals.length - 1]);
      }
      els.push(TX(g, 500, 380, "same model, wording alone: +4 pts", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 780, 122, "Batch size (Fig. 2)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var bs = [32, 64, 128, 256, 768], bv = [0.28, 0.30, 0.318, 0.337, 0.312], pts = [];
      for (j = 0; j < 5; j++) pts.push((680 + j * 45) + "," + (300 - (bv[j] - 0.27) * 2000).toFixed(0));
      els.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      for (j = 0; j < 5; j++) {
        els.push(S("circle", { cx: 680 + j * 45, cy: 300 - (bv[j] - 0.27) * 2000, r: 4, fill: j === 3 ? C.teal : C.blue, opacity: 0 }, g));
        els.push(TX(g, 680 + j * 45, 318, String(bs[j]), { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(TX(g, 780, 344, "more negatives help - until 768 dips", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "best avg ZS (both unfrozen)" },
        { x: 560, c: C.orange, label: "best prompt on ESC50" },
        { x: 840, c: C.blue, label: "sweet-spot batch size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, e2 = clamp(e * 1.2 - 0.15, 0, 1);
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          for (kk = 0; kk < 4; kk++) {
            var hh = (fz[kk][1] - 0.26) * 2000 * e2;
            bars[kk].setAttribute("height", hh.toFixed(1));
            bars[kk].setAttribute("y", (360 - hh).toFixed(1));
          }
          for (kk = 0; kk < 5; kk++) {
            var wq = (pr[kk][1] - 0.76) * 2400 * e2;
            pbars[kk].setAttribute("width", wq.toFixed(1));
            pvals[kk].setAttribute("x", (440 + wq).toFixed(1));
          }
          ctr.set([(0.3265 * e2).toFixed(4), (0.826 * e2).toFixed(3), (256 * e2).toFixed(0)]);
        }
      };
    });

  /* ============ scene 6 — headline: zero-shot beats zero-shot baselines ============ */
  step("Headline: zero-shot CLAP passes the human level on ESC50 with no labels at all.",
    "Table 1: FSD50K mAP 0.0302 (Wav2CLIP) -> 0.3024 (CLAP); 5 supervised SoTA on top.",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 126, "ESC50 zero-shot accuracy (higher is better)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 480, 168, "FSD50K mAP: Wav2CLIP 0.0302 -> CLAP 0.3024 - and 1.0 on GTZAN music-vs-speech.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var data = [
        ["Random", 0.02, C.dim, "chance"],
        ["AudioCLIP", 0.694, C.blue, "distills CLIP"],
        ["Human", 0.81, C.orange, "heard once"],
        ["CLAP (ZS)", 0.826, C.teal, "no labels, no training"]
      ], i;
      for (i = 0; i < 4; i++) {
        var h = data[i][1] * 260;
        els.push(S("rect", { x: 120 + i * 190, y: 420 - h, width: 120, height: h, rx: 4, fill: data[i][2], "fill-opacity": i === 3 ? 1 : 0.75, opacity: 0 }, g));
        els.push(TX(g, 180 + i * 190, 420 - h - 10, data[i][1].toFixed(3), { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: data[i][2], opacity: 0 }));
        els.push(TX(g, 180 + i * 190, 442, data[i][0], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
        els.push(TX(g, 180 + i * 190, 460, data[i][3], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(S("line", { x1: 100, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    el.style.position = "relative";

    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "CLAP: audio and text meet in one space", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CNN14 + BERT with a symmetric contrastive loss on 128k caption pairs - then classify by typing.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, update: function (t) { api.update(t); }, st: st };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    var btnCss = "background:#141b23;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;padding:0 8px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var state = { idx: 0, t: 0, playing: true, last: 0, raf: 0 };
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
    if (qStep > 0) { state.idx = clamp(qStep - 1, 0, scenes.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.t = 1; state.playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === state.idx ? "inline" : "none");
      scenes[state.idx].update(clamp(state.t, 0, 1));
      footerTx.textContent = scenes[state.idx].st.footer;
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last; state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    prevB.addEventListener("click", function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); });
    nextB.addEventListener("click", function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); });
    playB.addEventListener("click", function () { state.playing = !state.playing; render(); });
    state.raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(state.raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();