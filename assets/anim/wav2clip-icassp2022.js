/* Wav2CLIP (ICASSP 2022, arXiv 2110.11499) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wav2clip-icassp2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }

  /* ============ scene 1 — four ways to get audio features ============ */
  step("Supervised features need labels; OpenL3 also trains a vision model; Wav2CLIP distills a frozen CLIP teacher with audio only.",
    "Section 1: motivation.",
    function (g) {
      TX(g, 60, 132, "Four ways to get audio features", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 55, t: "Supervised from scratch", c: C.dim, ln: ["train on each task's", "own labels; weak on", "small datasets"], chip: "ESC-50 0.53 ACC", cc: C.red },
        { x: 288, t: "YamNet · AudioSet", c: C.blue, ln: ["strong features but", "100% human-labeled", "AudioSet pre-training"], chip: "costs human labels", cc: C.orange },
        { x: 521, t: "OpenL3 · AV contrast", c: C.blue, ln: ["audio-visual matching,", "no audio labels, but", "vision model trains too"], chip: "double training cost", cc: C.orange },
        { x: 754, t: "Wav2CLIP · frozen CLIP", c: C.teal, ln: ["CLIP image encoder", "frozen; audio-only", "student learns it all"], chip: "no audio labels", cc: C.teal }
      ];
      var nodes = [], chips = [], i, j;
      for (i = 0; i < 4; i++) {
        var cd = cards[i];
        var grp = [S("rect", { x: cd.x, y: 160, width: 195, height: 190, rx: 10, fill: "#131a22", stroke: cd.c === C.dim ? C.line : cd.c, "stroke-width": cd.c === C.teal ? 2 : 1.5, opacity: 0 }, g)];
        grp.push(TX(g, cd.x + 97, 192, cd.t, { "font-size": 13.5, "font-weight": 700, fill: cd.c === C.dim ? C.sub : cd.c, "text-anchor": "middle", opacity: 0 }));
        for (j = 0; j < 3; j++) grp.push(TX(g, cd.x + 97, 226 + j * 22, cd.ln[j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        nodes.push(grp);
        var chip = [S("rect", { x: cd.x + 15, y: 300, width: 165, height: 32, rx: 6, fill: "#0e1217", stroke: cd.cc, "stroke-width": 1.5, opacity: 0 }, g)];
        chip.push(TX(g, cd.x + 97, 321, cd.chip, { "font-size": 12.5, "font-weight": 700, fill: cd.cc, "text-anchor": "middle", opacity: 0 }));
        chips.push(chip);
      }
      var note = TX(g, 60, 395, "Wav2CLIP keeps the teacher fixed and trains only the student — no audio labels, no vision training.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.15) / 0.15, 0, 1));
            var grp = nodes[i], j;
            for (j = 0; j < grp.length; j++) grp[j].setAttribute("opacity", e);
            var e2 = ease(clamp((t - 0.13 - i * 0.15) / 0.12, 0, 1));
            for (j = 0; j < chips[i].length; j++) chips[i][j].setAttribute("opacity", e2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — two-stage pipeline ============ */
  step("Stage 1 distills frozen CLIP image embeddings through video audio; stage 2 freezes the audio encoder for every downstream head.",
    "Section 2 and Figure 1.",
    function (g) {
      TX(g, 60, 132, "Two stages, one frozen teacher", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var s1 = TX(g, 60, 162, "STAGE 1 · DISTILL (VGGSound, labels unused)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var s2 = TX(g, 600, 162, "STAGE 2 · FREEZE & REUSE", { "font-size": 12.5, "font-weight": 700, fill: C.blue, opacity: 0 });
      var ph = [[s1], [], [], []], i;
      var A = [[60, 180, "5 s video clip"], [60, 245, "150 frames @30fps"], [60, 310, "frozen CLIP image enc"], [60, 375, "mean pool → target"]];
      for (i = 0; i < 4; i++) { ph[0] = ph[0].concat(box(g, A[i][0], A[i][1], 180, 38, A[i][2], i === 2 ? C.blue : C.dim)); }
      ph[0] = ph[0].concat(arrow(g, 150, 218, 150, 241), arrow(g, 150, 283, 150, 306), arrow(g, 150, 348, 150, 371), arrow(g, 240, 203, 296, 260, C.dim));
      var B = [[300, 245, "audio → spectrogram"], [300, 310, "ResNet-18 audio enc"], [300, 375, "Audio embedding 512-d"]];
      for (i = 0; i < 3; i++) { ph[1] = ph[1].concat(box(g, B[i][0], B[i][1], 180, 38, B[i][2], i === 2 ? C.teal : C.dim)); }
      ph[1] = ph[1].concat(arrow(g, 390, 283, 390, 306), arrow(g, 390, 348, 390, 371));
      ph[2] = ph[2].concat(box(g, 300, 430, 180, 40, "CX Loss · MLPs f, g", C.teal, 13), arrow(g, 150, 413, 296, 445, C.teal), arrow(g, 390, 413, 390, 426, C.teal), arrow(g, 480, 445, 596, 203, C.blue));
      var E = [[600, 180, "frozen audio encoder"], [600, 250, "MLP · multi-class"], [600, 305, "BCE · multi-label"], [600, 360, "Transformer · caption"]];
      for (i = 0; i < 4; i++) { ph[3] = ph[3].concat(box(g, E[i][0], E[i][1], 200, i === 0 ? 38 : 34, E[i][2], i === 0 ? C.ink : C.sub, 13)); }
      ph[3] = ph[3].concat(arrow(g, 700, 218, 700, 246), arrow(g, 700, 284, 700, 301), arrow(g, 700, 339, 700, 356));
      ph[3].push(TX(g, 600, 428, "cosine to CLIP text → zero-shot tags", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) {
            var e = ease(clamp((t - 0.05 - k * 0.2) / 0.18, 0, 1));
            for (var j = 0; j < ph[k].length; j++) ph[k][j].setAttribute("opacity", e);
          }
          s2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — pre-training recipe + counters ============ */
  step("Pre-training corpus: ~200k VGGSound clips; each batch is a 5-s sample, 150 frames, a 512-d target and a 512-d audio embedding.",
    "Section 3: pre-training details.",
    function (g) {
      TX(g, 60, 132, "The pre-training recipe", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var lines = [
        "Corpus: VGGSound - ~200k 10-s YouTube clips, 16 kHz, 309 classes; labels never used.",
        "Per batch: random 5-s clips → 30 fps → 150 frames → frozen CLIP image embeddings.",
        "Targets: mean-pooled 512-d image vectors; student: spectrogram → ResNet-18 → 512-d.",
        "Optimizer: Adam, lr 0.001, reduce-on-plateau, early stopping; only student + f, g train."
      ];
      var ls = [], i;
      for (i = 0; i < 4; i++) ls.push(TX(g, 60, 174 + i * 34, lines[i], { "font-size": 14.5, fill: i === 3 ? C.sub : C.sub, opacity: 0 }));
      var emph = TX(g, 60, 330, "CLIP never sees gradients — the teacher is fixed.", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 140, label: "clips, labels unused", c: C.teal },
        { x: 380, label: "sample per batch", c: C.blue },
        { x: 620, label: "frames per clip", c: C.orange },
        { x: 850, label: "audio embedding dims", c: C.ink }
      ]);
      counters.set(["~200k", "5 s", "150", "512"]);
      counters.hide(0);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) ls[i].setAttribute("opacity", ease(clamp((t - 0.05 - i * 0.12) / 0.15, 0, 1)));
          emph.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          counters.hide(ease(clamp((t - 0.68) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the CX Loss ============ */
  step("CXLoss mirrors the contrastive term through trainable projections f and g; L pulls matched pairs together and batch negatives apart.",
    "Section 2: the CX Loss.",
    function (g) {
      TX(g, 60, 132, "One loss, two directions", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var eq = TX(g, 480, 190, "CXLoss = L(f(Image), Audio) + L(Image, g(Audio))", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var notes = [
        TX(g, 60, 236, "f, g: trainable MLP projections — the only capacity added around the frozen teacher.", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 60, 268, "L: contrastive loss — matched image/audio pairs pulled together, batch negatives pushed apart.", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 60, 300, "Gradient flows only into the audio ResNet and f, g; CLIP stays frozen.", { "font-size": 14, fill: C.dim, opacity: 0 })
      ];
      var panels = [];
      var defs = [
        { x: 60, t: "term 1 · L( f(Image), Audio )", n1: 110, n2: 185, n3: 350 },
        { x: 510, t: "term 2 · L( Image, g(Audio) )", n1: 560, n2: 635, n3: 800 }
      ];
      for (var d = 0; d < 2; d++) {
        var p = defs[d];
        var grp = [S("rect", { x: p.x, y: 330, width: 390, height: 100, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
        grp.push(TX(g, p.x + 20, 358, p.t, { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
        grp.push(S("path", { d: "M" + (p.n1 + 10) + " 400 L" + (p.n2 - 10) + " 400", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
        grp.push(S("circle", { cx: p.n1, cy: 400, r: 9, fill: C.teal, opacity: 0 }, g));
        grp.push(S("circle", { cx: p.n2, cy: 400, r: 9, fill: C.teal, opacity: 0 }, g));
        grp.push(TX(g, (p.n1 + p.n2) / 2, 426, "matched pair", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        grp.push(S("circle", { cx: p.n3, cy: 400, r: 9, fill: C.red, opacity: 0 }, g));
        grp.push(TX(g, p.n3, 426, "negatives", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        panels.push(grp);
      }
      return {
        update: function (t) {
          eq.setAttribute("opacity", ease(clamp((t - 0.05) / 0.15, 0, 1)));
          for (var i = 0; i < 3; i++) notes[i].setAttribute("opacity", ease(clamp((t - 0.2 - i * 0.1) / 0.15, 0, 1)));
          for (var d = 0; d < 2; d++) {
            var e = ease(clamp((t - 0.5 - d * 0.15) / 0.18, 0, 1));
            for (var j = 0; j < panels[d].length; j++) panels[d][j].setAttribute("opacity", e);
          }
        }
      };
    });

  /* ============ scene 5 — data efficiency (schematic of Figure 2) ============ */
  step("Figure 2: at ~10% of the labels, Wav2CLIP and YamNet already reach what full supervision needs 100% of the time.",
    "Figure 2, Section 4.2 — schematic, exact values in the paper.",
    function (g) {
      TX(g, 60, 132, "10% of the labels is enough", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var axes = [
        S("path", { d: "M120 380 L900 380", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g),
        S("path", { d: "M120 380 L120 160", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g),
        TX(g, 70, 160, "mAP", { "font-size": 13, fill: C.dim, opacity: 0 })
      ];
      var xt = [140, 250, 330, 420, 520, 660, 870], xl = ["1", "2", "5", "10", "20", "50", "100"], i;
      for (i = 0; i < 7; i++) axes.push(TX(g, xt[i], 402, xl[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      axes.push(TX(g, 510, 462, "percentage of training labels (%)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var curves = [];
      var cdefs = [
        { col: C.dim, dash: "5 5", pts: "140 368 L250 352 L330 330 L420 300 L520 262 L660 225 L870 195" },
        { col: C.orange, dash: "5 5", pts: "140 362 L250 340 L330 318 L420 295 L520 272 L660 250 L870 225" },
        { col: C.blue, dash: "", pts: "140 325 L250 285 L330 258 L420 238 L520 220 L660 206 L870 190" },
        { col: C.teal, dash: "", pts: "140 330 L250 290 L330 262 L420 240 L520 222 L660 208 L870 192" }
      ];
      for (i = 0; i < 4; i++) {
        curves.push(S("path", { d: "M" + cdefs[i].pts, stroke: cdefs[i].col, "stroke-width": 2, fill: "none", "stroke-dasharray": cdefs[i].dash || "none", opacity: 0 }, g));
      }
      var mark = [
        S("path", { d: "M420 380 L420 175", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4", fill: "none", opacity: 0 }, g),
        TX(g, 428, 170, "≈10%: matches full supervision", { "font-size": 12.5, "font-weight": 700, fill: C.orange, opacity: 0 })
      ];
      var legend = [];
      var ldefs = [[140, C.dim, "Supervise"], [300, C.orange, "OpenL3"], [460, C.blue, "YamNet"], [620, C.teal, "Wav2CLIP"]];
      for (i = 0; i < 4; i++) {
        legend.push(S("path", { d: "M" + ldefs[i][0] + " 430 L" + (ldefs[i][0] + 22) + " 430", stroke: ldefs[i][1], "stroke-width": 2.5, opacity: 0 }, g));
        legend.push(TX(g, ldefs[i][0] + 28, 434, ldefs[i][2], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      return {
        update: function (t) {
          var e0 = ease(clamp((t - 0.05) / 0.15, 0, 1));
          for (var i = 0; i < axes.length; i++) axes[i].setAttribute("opacity", e0);
          for (var c = 0; c < 4; c++) curves[c].setAttribute("opacity", ease(clamp((t - 0.18 - c * 0.1) / 0.15, 0, 1)));
          var e1 = ease(clamp((t - 0.62) / 0.15, 0, 1));
          for (var m = 0; m < 2; m++) mark[m].setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.72) / 0.15, 0, 1));
          for (var l = 0; l < legend.length; l++) legend[l].setAttribute("opacity", e2);
        }
      };
    });

  /* ============ scene 6 — headline Table 2 bars ============ */
  step("Table 2: frozen Wav2CLIP features match or beat YamNet on five of six sets; zero-shot tagging needs no training at all.",
    "Table 2, Section 4.1.",
    function (g) {
      TX(g, 60, 132, "Headline: Table 2", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var legend = [
        TX(g, 100, 158, "Supervise", { "font-size": 12.5, fill: C.sub }),
        TX(g, 210, 158, "YamNet", { "font-size": 12.5, fill: C.blue }),
        TX(g, 310, 158, "Wav2CLIP", { "font-size": 12.5, fill: C.teal })
      ];
      S("path", { d: "M80 380 L700 380", stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { name: "ESC-50 (ACC)", gx: 100, vals: [0.53, 0.8505, 0.8595] },
        { name: "TAU (ACC)", gx: 330, vals: [0.3827, 0.5667, 0.6302] },
        { name: "VGGSound (mAP)", gx: 560, vals: [0.4512, 0.4541, 0.4663] }
      ];
      var cols = [C.dim, C.blue, C.teal];
      var bars = [], i, j;
      for (i = 0; i < 3; i++) {
        TX(g, groups[i].gx + 60, 404, groups[i].name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        for (j = 0; j < 3; j++) {
          var h = groups[i].vals[j] * 240;
          var r = S("rect", { x: groups[i].gx + j * 42, y: 380, width: 36, height: 0.001, fill: cols[j], opacity: 0.9 }, g);
          var lb = TX(g, groups[i].gx + j * 42 + 18, 380 - h - 6, groups[i].vals[j].toFixed(4), { "font-size": 10.5, fill: cols[j] === C.dim ? C.sub : cols[j], "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, lb: lb, h: h, d: i * 0.05 + j * 0.03 });
        }
      }
      var checks = [
        TX(g, 700, 196, "beats YamNet on 5 of 6 sets", { "font-size": 13.5, fill: C.teal, opacity: 0 }),
        TX(g, 700, 226, "only FSD50K favors YamNet", { "font-size": 13.5, fill: C.teal, opacity: 0 }),
        TX(g, 700, 256, "zero-shot ESC-50 0.414, no training", { "font-size": 13.5, fill: C.orange, opacity: 0 })
      ];
      var notes = [
        TX(g, 700, 300, "CMR MRR 0.0566 / 0.0678", { "font-size": 12, fill: C.dim, opacity: 0 }),
        TX(g, 700, 322, "vs OpenL3 0.0171 / 0.0160", { "font-size": 12, fill: C.dim, opacity: 0 })
      ];
      TX(g, 700, 166, "What Table 2 shows", { "font-size": 14, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var h = b.h * ease(clamp((t - 0.08 - b.d) / 0.45, 0, 1));
            b.r.setAttribute("y", 380 - h);
            b.r.setAttribute("height", Math.max(h, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.5 - b.d) / 0.2, 0, 1)));
          }
          for (var c = 0; c < 3; c++) checks[c].setAttribute("opacity", ease(clamp((t - 0.6 - c * 0.08) / 0.15, 0, 1)));
          for (var n = 0; n < 2; n++) notes[n].setAttribute("opacity", ease(clamp((t - 0.82) / 0.15, 0, 1)));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Wav2CLIP: hearing what CLIP sees", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze CLIP's image encoder, distill its embeddings into an audio-only ResNet, then reuse it everywhere.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();
