/* LAION-CLAP (ICASSP 2023, arXiv 2211.06687) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/laion-clap-icassp2023.js"></script>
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

  /* ============ scene 1 — four gaps in prior audio-text work ============ */
  step("Prior audio-text models are trained on relatively small datasets; LAION-CLAP adds 633K pairs, feature fusion for long audio, and caption rewriting.",
    "Section 1: motivation.",
    function (g) {
      TX(g, 60, 132, "Why another CLAP?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 55, t: "Pairs are scarce", c: C.dim, ln: ["AudioCaps 52.9K,", "Clotho 5.9K; web-scale", "pairs never tapped"], chip: "≤53K training pairs", cc: C.red },
        { x: 288, t: "Encoders untested", c: C.blue, ln: ["prior CLAP variants fix", "audio + text encoders;", "no systematic sweep"], chip: "no encoder ablation", cc: C.orange },
        { x: 521, t: "Fixed 10 s window", c: C.blue, ln: ["long audio is cut or", "resampled to 10 s;", "local detail is lost"], chip: "10 s hard cap", cc: C.orange },
        { x: 754, t: "Retrieval-only eval", c: C.teal, ln: ["scores focus on", "retrieval; zero-shot", "classification untested"], chip: "ZS unexplored", cc: C.teal }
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
      var note = TX(g, 60, 395, "LAION-CLAP answers all four: 633K pairs, an encoder sweep, length-aware fusion, zero-shot eval.", { "font-size": 14, fill: C.sub, opacity: 0 });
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

  /* ============ scene 2 — training pipeline ============ */
  step("Mel spectrograms through HTSAT and captions through RoBERTa meet in a symmetric InfoNCE loss; K2C rewrites AudioSet labels into captions.",
    "Section 3 and Figure 1.",
    function (g) {
      TX(g, 60, 132, "Training pipeline", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ph = [[], [], [], []], i;
      var A = [[60, 165, "mel spectrogram 64 × 1024"], [60, 235, "HTSAT audio encoder"], [60, 305, "2-layer MLP → 512-d"]];
      for (i = 0; i < 3; i++) { ph[0] = ph[0].concat(box(g, A[i][0], A[i][1], 230, 40, A[i][2], i === 1 ? C.blue : C.dim)); }
      ph[0] = ph[0].concat(arrow(g, 175, 205, 175, 231), arrow(g, 175, 275, 175, 301));
      var B = [[670, 165, "caption ≤ 77 tokens"], [670, 235, "RoBERTa text encoder"], [670, 305, "2-layer MLP → 512-d"]];
      for (i = 0; i < 3; i++) { ph[1] = ph[1].concat(box(g, B[i][0], B[i][1], 230, 40, B[i][2], i === 1 ? C.blue : C.dim)); }
      ph[1] = ph[1].concat(arrow(g, 785, 205, 785, 231), arrow(g, 785, 275, 785, 301));
      ph[2] = ph[2].concat(box(g, 370, 235, 220, 40, "Symmetric InfoNCE (eq 3)", C.teal, 13),
        arrow(g, 294, 320, 366, 268, C.teal), arrow(g, 666, 320, 594, 268, C.teal));
      var K = box(g, 340, 390, 280, 44, "K2C: AudioSet labels → T5 → de-bias", C.orange, 12.5);
      ph[3] = ph[3].concat(K, arrow(g, 626, 400, 776, 350, C.orange));
      var note = TX(g, 60, 466, "Pretrained encoders train end-to-end; each batch caption is raw or K2C-rewritten.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) {
            var e = ease(clamp((t - 0.05 - k * 0.2) / 0.18, 0, 1));
            for (var j = 0; j < ph[k].length; j++) ph[k][j].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
        }
      };
    });
  /* ============ scene 3 — length-aware fusion + corpus stats ============ */
  step("Short clips repeat and pad to 10 s; longer ones are downsampled to a 10 s global view plus three 10 s local slices, then AFF learns the blend α.",
    "Section 3.3, Equation 4, Figure 3.",
    function (g) {
      TX(g, 60, 132, "One representation for any length", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var panels = [], i, j;
      var defs = [
        { x: 60, t: "T ≤ 10 s", c: C.dim, ln: ["repeat clip to fill 10 s;", "e.g. 3 s → 9 s audio", "+ 1 s zeros"] },
        { x: 350, t: "T > 10 s", c: C.blue, ln: ["global: downsample whole clip;", "local: front / middle / back", "thirds, 2D-conv merges them"] },
        { x: 640, t: "AFF fusion (eq 4)", c: C.teal, ln: ["α weights global vs local;", "one fixed-computation", "10 s representation"] }
      ];
      for (i = 0; i < 3; i++) {
        var d = defs[i];
        var grp = [S("rect", { x: d.x, y: 160, width: 260, height: 170, rx: 10, fill: "#131a22", stroke: d.c === C.dim ? C.line : d.c, "stroke-width": d.c === C.teal ? 2 : 1.5, opacity: 0 }, g)];
        grp.push(TX(g, d.x + 130, 192, d.t, { "font-size": 14, "font-weight": 700, fill: d.c === C.dim ? C.sub : d.c, "text-anchor": "middle", opacity: 0 }));
        for (j = 0; j < 3; j++) grp.push(TX(g, d.x + 130, 232 + j * 26, d.ln[j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        panels.push(grp);
      }
      var arrows = [arrow(g, 324, 245, 346, 245), arrow(g, 614, 245, 636, 245, C.teal)];
      var counters = makeCounters(g, [
        { x: 140, label: "training pairs", c: C.teal },
        { x: 380, label: "audio hours", c: C.blue },
        { x: 620, label: "mixed-license sources", c: C.orange },
        { x: 850, label: "shared embedding dims", c: C.ink }
      ]);
      counters.set(["633,526", "4,325", "8", "512"]);
      counters.hide(0);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.13) / 0.15, 0, 1));
            for (var j = 0; j < panels[i].length; j++) panels[i][j].setAttribute("opacity", e);
          }
          for (i = 0; i < 2; i++) arrows[i].forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.2 + i * 0.13) / 0.12, 0, 1))); });
          counters.hide(ease(clamp((t - 0.55) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the two key equations ============ */
  step("Equation 3 makes every batch a retrieval problem in both directions; equation 4 lets AFF learn how much global context each clip gets.",
    "Equations 3 and 4.",
    function (g) {
      TX(g, 60, 132, "Two equations carry the model", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var eq3 = TX(g, 480, 186, "L = ½·[ L(a→t) + L(t→a) ],   L(a→t) = −log exp(sim(aᵢ,tᵢ)/τ) / Σⱼ exp(sim(aᵢ,tⱼ)/τ)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var notes = [
        TX(g, 60, 228, "N = batch size; sim = dot product of the 512-d embeddings; τ = learnable temperature; the other N−1 items are negatives.", { "font-size": 13.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 258, "X_fusion = α · X_global + (1−α) · X_local,  with α = AFF(X_global, X_local)  — a learned blend for long audio.", { "font-size": 13.5, fill: C.sub, opacity: 0 })
      ];
      var panels = [];
      var p1 = [S("rect", { x: 60, y: 300, width: 390, height: 130, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p1.push(TX(g, 80, 330, "eq 3 · one batch, two retrievals", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      p1.push(S("path", { d: "M120 390 L200 390", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      p1.push(S("circle", { cx: 120, cy: 390, r: 9, fill: C.teal, opacity: 0 }, g));
      p1.push(S("circle", { cx: 200, cy: 390, r: 9, fill: C.teal, opacity: 0 }, g));
      p1.push(TX(g, 160, 416, "matched pair", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      p1.push(S("circle", { cx: 320, cy: 390, r: 9, fill: C.red, opacity: 0 }, g));
      p1.push(S("circle", { cx: 380, cy: 390, r: 9, fill: C.red, opacity: 0 }, g));
      p1.push(TX(g, 350, 416, "negatives", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      panels.push(p1);
      var p2 = [S("rect", { x: 510, y: 300, width: 390, height: 130, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p2.push(TX(g, 530, 330, "eq 4 · AFF blend", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 }));
      p2.push(S("rect", { x: 540, y: 356, width: 110, height: 26, rx: 5, fill: "#0e1217", stroke: C.blue, opacity: 0 }, g));
      p2.push(TX(g, 595, 374, "X_global", { "font-size": 12, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      p2.push(S("rect", { x: 540, y: 392, width: 110, height: 26, rx: 5, fill: "#0e1217", stroke: C.blue, opacity: 0 }, g));
      p2.push(TX(g, 595, 410, "X_local ×3", { "font-size": 12, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      p2.push(S("circle", { cx: 710, cy: 390, r: 16, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
      p2.push(TX(g, 710, 395, "α", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      p2.push(S("path", { d: "M654 369 L694 385 M654 405 L694 395", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g));
      p2.push(S("path", { d: "M728 390 L806 390", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      p2.push(S("path", { d: "M798 385 L806 390 L798 395", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      p2.push(TX(g, 848, 395, "fused", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      panels.push(p2);
      return {
        update: function (t) {
          eq3.setAttribute("opacity", ease(clamp((t - 0.05) / 0.15, 0, 1)));
          for (var i = 0; i < 2; i++) notes[i].setAttribute("opacity", ease(clamp((t - 0.18 - i * 0.1) / 0.15, 0, 1)));
          for (var d = 0; d < 2; d++) {
            var e = ease(clamp((t - 0.42 - d * 0.15) / 0.18, 0, 1));
            for (var j = 0; j < panels[d].length; j++) panels[d][j].setAttribute("opacity", e);
          }
        }
      };
    });
  /* ============ scene 5 — retrieval scaling (Table 3) ============ */
  step("Table 3: adding the 633K-pair set barely moves AudioCaps R@10 but lifts Clotho R@10 from 43.9 to 55.4 with fusion.",
    "Table 3, Section 4.2.",
    function (g) {
      TX(g, 60, 132, "Scaling the training set (R@10)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var legend = [
        TX(g, 620, 158, "AudioCaps", { "font-size": 12.5, fill: C.blue }),
        TX(g, 740, 158, "Clotho", { "font-size": 12.5, fill: C.teal })
      ];
      S("path", { d: "M90 380 L900 380", stroke: C.line, "stroke-width": 1.5 }, g);
      S("path", { d: "M90 380 L90 170", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 176, "R@10", { "font-size": 12.5, fill: C.dim });
      var groups = [
        { name: "AC + CL", vals: [83.2, 43.9] },
        { name: "+ LA. 630K", vals: [81.2, 52.3] },
        { name: "+ fusion", vals: [82.5, 55.4] },
        { name: "+ K2C + fus.", vals: [83.7, 54.4] }
      ];
      var cols = [C.blue, C.teal];
      var bars = [], i, j;
      for (i = 0; i < 4; i++) {
        TX(g, 150 + i * 200, 404, groups[i].name, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        for (j = 0; j < 2; j++) {
          var h = groups[i].vals[j] * 2.2;
          var r = S("rect", { x: 108 + i * 200 + j * 46, y: 380, width: 38, height: 0.001, fill: cols[j], opacity: 0.9 }, g);
          var lb = TX(g, 108 + i * 200 + j * 46 + 19, 380 - h - 6, groups[i].vals[j].toFixed(1), { "font-size": 11, fill: cols[j], "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, lb: lb, h: h, d: i * 0.06 + j * 0.03 });
        }
      }
      var note = TX(g, 90, 440, "Clotho T→A R@10: 43.9 → 52.3 with LAION-Audio-630K, → 55.4 with fusion; AudioCaps stays ≈83.", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var h = b.h * ease(clamp((t - 0.08 - b.d) / 0.45, 0, 1));
            b.r.setAttribute("y", 380 - h);
            b.r.setAttribute("height", Math.max(h, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.5 - b.d) / 0.2, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline Table 4 zero-shot bars ============ */
  step("Table 4: zero-shot top-1 accuracy jumps from Wav2CLIP to CLAP, and K2C caption rewriting lifts VGGSound zero-shot from 29.1 to 46.2.",
    "Table 4, Section 4.3.",
    function (g) {
      TX(g, 60, 132, "Headline: zero-shot classification", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var legend = [
        TX(g, 90, 158, "Wav2CLIP", { "font-size": 12.5, fill: C.dim }),
        TX(g, 195, 158, "CLAP", { "font-size": 12.5, fill: C.blue }),
        TX(g, 265, 158, "CLAP + K2C", { "font-size": 12.5, fill: C.teal })
      ];
      S("path", { d: "M70 380 L690 380", stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { name: "ESC-50 ZS", gx: 90, vals: [41.4, 89.1, 91.0] },
        { name: "US8K ZS", gx: 310, vals: [40.4, 73.2, 77.0] },
        { name: "VGGSound ZS", gx: 530, vals: [10.0, 29.1, 46.2] }
      ];
      var cols = [C.dim, C.blue, C.teal];
      var bars = [], i, j;
      for (i = 0; i < 3; i++) {
        TX(g, groups[i].gx + 70, 404, groups[i].name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        for (j = 0; j < 3; j++) {
          var h = groups[i].vals[j] * 2.0;
          var r = S("rect", { x: groups[i].gx + j * 44, y: 380, width: 36, height: 0.001, fill: cols[j], opacity: 0.9 }, g);
          var lb = TX(g, groups[i].gx + j * 44 + 18, 380 - h - 6, groups[i].vals[j].toFixed(1), { "font-size": 10.5, fill: cols[j] === C.dim ? C.sub : cols[j], "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, lb: lb, h: h, d: i * 0.05 + j * 0.03 });
        }
      }
      TX(g, 720, 172, "What Table 4 shows", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var checks = [
        TX(g, 720, 204, "ESC-50 ZS: 41.4 → 91.0", { "font-size": 13, fill: C.teal, opacity: 0 }),
        TX(g, 720, 232, "US8K ZS: 40.4 → 77.0", { "font-size": 13, fill: C.teal, opacity: 0 }),
        TX(g, 720, 260, "VGGSound ZS: 10.0 → 46.2", { "font-size": 13, fill: C.teal, opacity: 0 }),
        TX(g, 720, 296, "K2C captions add the lift;", { "font-size": 12.5, fill: C.dim, opacity: 0 }),
        TX(g, 720, 318, "no task training at all.", { "font-size": 12.5, fill: C.dim, opacity: 0 })
      ];
      var note = TX(g, 70, 440, "top-1 accuracy, zero-shot; supervised VGGSound 75.4 and FSD50K 64.9 also lead (Table 4).", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var h = b.h * ease(clamp((t - 0.08 - b.d) / 0.45, 0, 1));
            b.r.setAttribute("y", 380 - h);
            b.r.setAttribute("height", Math.max(h, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.5 - b.d) / 0.2, 0, 1)));
          }
          for (var c = 0; c < 5; c++) checks[c].setAttribute("opacity", ease(clamp((t - 0.6 - c * 0.06) / 0.15, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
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
    TX(svg, 40, 54, "LAION-CLAP: audio meets text at scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "633K pairs, an encoder sweep, length-aware fusion and K2C captions — CLIP-style training for sound.", { "font-size": 17, fill: C.sub });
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