/* assets/anim/ecapa-tdnn-interspeech2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/ecapa-tdnn-interspeech2020.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function wave(g, x, y, w, h, col) {
    var d = "", n = 26, i;
    for (i = 0; i <= n; i++) {
      var pxx = x + w * i / n;
      var pyy = y + h / 2 + Math.sin(i * 2.7) * h * 0.35 * (0.35 + ((i * 37) % 13) / 13);
      d += (i ? " L" : "M") + pxx.toFixed(1) + " " + pyy.toFixed(1);
    }
    return S("path", { d: d, stroke: col, "stroke-width": 1.5, fill: "none" }, g);
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }

  /* ============ scene 1 — the task: who spoke? ============ */
  step("Step 1: speaker verification — is this the same voice? Two clips become 200 MFCC frames each (2 s at a 10 ms shift), the network emits a 192-dim embedding per clip.",
    "one threshold on the cosine of two embeddings decides same / different speaker",
    function (g) {
      var clips = [["clip A · Alice", 140, C.teal], ["clip B · Alice", 236, C.teal]];
      for (var i = 0; i < 2; i++) {
        S("rect", { x: 60, y: clips[i][1], width: 180, height: 62, rx: 8, fill: "#1b2530", stroke: C.line }, g);
        TX(g, 72, clips[i][1] + 18, clips[i][0], { "font-size": 14, fill: clips[i][2], "font-weight": 700 });
        wave(g, 72, clips[i][1] + 26, 156, 26, clips[i][2]);
      }
      arrow(g, 246, 176, 280, 196, C.ink);
      arrow(g, 246, 262, 280, 216, C.ink);
      var gm = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 14; c++) {
        S("rect", { x: 286 + c * 10, y: 158 + r * 12, width: 8, height: 9, fill: ((r * 7 + c * 5) % 11) > 4 ? C.blue : "#232c36", opacity: 0.8 }, gm);
      }
      S("rect", { x: 282, y: 154, width: 146, height: 78, fill: "none", stroke: C.line }, gm);
      TX(gm, 355, 252, "MFCC · 80-dim", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gm, 355, 270, "2 s → 200 frames", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 434, 205, 468, 205, C.ink);
      S("rect", { x: 472, y: 168, width: 172, height: 80, rx: 10, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 558, 200, "ECAPA-TDNN", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 558, 224, "6.2M params", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 650, 205, 684, 205, C.ink);
      var ge = S("g", { opacity: 0 }, g);
      S("rect", { x: 688, y: 180, width: 92, height: 16, rx: 3, fill: C.teal }, ge);
      S("rect", { x: 688, y: 204, width: 92, height: 16, rx: 3, fill: C.teal, opacity: 0.6 }, ge);
      TX(ge, 734, 244, "192-dim", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 788, 205, 818, 205, C.ink);
      var gsc = S("g", { opacity: 0 }, g);
      S("rect", { x: 822, y: 160, width: 98, height: 90, rx: 10, fill: "#16202b", stroke: C.teal }, gsc);
      TX(gsc, 871, 202, "0.90", { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
      TX(gsc, 871, 230, "same ✓", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 340, "two clips of Alice → cosine ≈ 0.90; Alice vs Bob ≈ 0.2 (toy numbers)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "MFCC dims per frame" },
        { x: 480, c: C.orange, label: "frames in a 2-s clip" },
        { x: 780, c: C.teal, label: "embedding dims" }
      ]);
      return {
        update: function (t) {
          gm.setAttribute("opacity", clamp((t - 0.15) / 0.2, 0, 1));
          ge.setAttribute("opacity", clamp((t - 0.5) / 0.2, 0, 1));
          gsc.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
          ctr.set([t > 0.25 ? "80" : "—", t > 0.4 ? "200" : "—", t > 0.65 ? "192" : "—"]);
        }
      };
    });

  /* ============ scene 2 — multi-scale SE-Res2Net-BN ============ */
  step("Step 2: identity lives at several time scales, so each block splits channels into parallel branches — dilated convs at short (phone) and long (phrase) contexts — and mixes them with one 1×1 conv.",
    "a plain TDNN sees one fixed window; ECAPA sees phone-, syllable- and phrase-sized patterns at once",
    function (g) {
      wave(g, 60, 140, 840, 40, C.blue);
      var br = [[100, 260, "short · phone"], [320, 580, "medium · syllable"], [640, 890, "long · phrase"]];
      var cols = [C.dim, C.sub, C.ink];
      for (var i = 0; i < 3; i++) {
        S("path", { d: "M" + br[i][0] + " 190 L" + br[i][0] + " 198 L" + br[i][1] + " 198 L" + br[i][1] + " 190", stroke: cols[i], "stroke-width": 2, fill: "none" }, g);
        TX(g, (br[i][0] + br[i][1]) / 2, 220, br[i][2], { "font-size": 14, fill: cols[i], "text-anchor": "middle" });
      }
      TX(g, 60, 254, "SE-Res2Net-BN block — channels split across scales, then merged:", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      S("rect", { x: 60, y: 292, width: 96, height: 52, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 108, 314, "1024", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
      TX(g, 108, 334, "channels", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var bs = [[260, 24, "scale 1 · 3×3"], [290, 34, "scale 2 · dilated"], [330, 46, "scale 3 · wider ctx"]];
      for (i = 0; i < 3; i++) {
        arrow(g, 160, 318, 206, bs[i][0] + bs[i][1] / 2, C.ink);
        S("rect", { x: 210, y: bs[i][0], width: 160, height: bs[i][1], rx: 6, fill: "#1b2530", stroke: [C.dim, C.blue, C.teal][i], "stroke-width": 1.5 }, g);
        TX(g, 290, bs[i][0] + bs[i][1] / 2 + 5, bs[i][2], { "font-size": 14, fill: [C.sub, C.blue, C.teal][i], "text-anchor": "middle" });
        arrow(g, 374, bs[i][0] + bs[i][1] / 2, 428, 318, C.ink);
      }
      S("rect", { x: 432, y: 290, width: 148, height: 56, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 506, 314, "1×1 conv", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 506, 334, "mixes scales", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 584, 318, 628, 318, C.ink);
      var gse = S("g", { opacity: 0 }, g);
      S("rect", { x: 632, y: 290, width: 130, height: 56, rx: 8, fill: "#173a30", stroke: C.teal }, gse);
      TX(gse, 697, 314, "SE gate", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gse, 697, 334, "per channel", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 766, 318, 810, 318, C.ink);
      TX(g, 858, 324, "next", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 60, 400, "BatchNorm after every conv; the block output feeds the next block — stacked, not one-shot", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "parallel scales per block" },
        { x: 480, c: C.ink, label: "channels in the widest layer" },
        { x: 780, c: C.blue, label: "1×1 mixing layer" }
      ]);
      return {
        update: function (t) {
          gse.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
          ctr.set([t > 0.35 ? "3" : "—", t > 0.55 ? "1024" : "—", "1"]);
        }
      };
    });

  /* ============ scene 3 — channel attention + SE gating ============ */
  step("Step 3: not every filter carries speaker information. Each conv output gets learned channel-dependent attention (128-d bottleneck, softmax over time), and an SE block scales every channel by one sigmoid gate.",
    "remove the SE block and EER rises from 1.01% to 1.27% (paper: SE gives 20.5% relative) — the single biggest ablation hit",
    function (g) {
      TX(g, 60, 136, "channels × time — brighter = more speaker info", { "font-size": 14, fill: C.sub });
      var info = [0.9, 0.15, 0.7, 0.1, 0.85, 0.3, 0.65, 0.2];
      var fills = ["#f5a623", "#2a3340", "#c98a1e", "#232c36", "#f5a623", "#4a4438", "#b07a1c", "#2a3340"];
      for (var r = 0; r < 8; r++) {
        TX(g, 40, 162 + r * 26, "c" + (r + 1), { "font-size": 14, fill: C.dim });
        for (var c = 0; c < 18; c++) {
          var on = ((r * 13 + c * 7) % 10) < info[r] * 10;
          S("rect", { x: 66 + c * 20, y: 148 + r * 26, width: 17, height: 18, fill: on ? fills[r] : "#232c36", opacity: on ? 0.85 : 1 }, g);
        }
      }
      TX(g, 60, 366, "noisy channels get dimmed before pooling — attention is learned per channel over all 200 frames", { "font-size": 14, fill: C.dim });
      var gx = S("g", { opacity: 0 }, g);
      TX(gx, 560, 136, "squeeze-excitation: one scalar per channel", { "font-size": 14, fill: C.sub });
      var steps3 = [["channels x[t]", "global summary over time"], ["squeeze", "one scalar per channel"], ["FC 1024→128→1024", "learn which channels matter"], ["sigmoid gate", "scale each channel 0..1"]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 560, y: 150 + i * 54, width: 340, height: 42, rx: 8, fill: i === 3 ? "#173a30" : "#1b2530", stroke: i === 3 ? C.teal : C.line }, gx);
        TX(gx, 576, 168 + i * 54, steps3[i][0], { "font-size": 14, fill: i === 3 ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
        TX(gx, 576, 186 + i * 54, steps3[i][1], { "font-size": 14, fill: C.dim });
        if (i < 3) arrow(gx, 730, 192 + i * 54, 730, 204 + i * 54, C.ink);
      }
      var gRed = S("g", { opacity: 0 }, g);
      TX(gRed, 560, 388, "ablation: drop SE → −20.5% relative EER", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "dim attention bottleneck" },
        { x: 480, c: C.teal, label: "scalars per channel (SE)" },
        { x: 780, c: C.red, label: "% rel. EER hit without SE" }
      ]);
      return {
        update: function (t) {
          gx.setAttribute("opacity", clamp((t - 0.25) / 0.2, 0, 1));
          gRed.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          ctr.set([t > 0.3 ? "128" : "—", t > 0.5 ? "1" : "—", t > 0.75 ? "−20.5" : "—"]);
        }
      };
    });

  /* ============ scene 4 — attentive statistics pooling (toy) ============ */
  step("Step 4: attentive pooling. Instead of averaging all frames, each channel learns its own softmax over the 200 frames — silence and noise get weight ≈ 0. Toy: 8 of the 200 frames.",
    "stats = Σ w[t]·x[t] per channel — 1024 stats × 2 scales = 2048 numbers → one 192-dim embedding",
    function (g) {
      TX(g, 60, 134, "stats_c = Σ_t  w_c[t] · x[t, c]      (toy weights on 8 frames)", { "font-size": 15, fill: C.sub, "font-family": "monospace" });
      var tags = ["sil", "voice", "voice", "sil", "voice", "noise", "voice", "sil"];
      var w = [0.02, 0.35, 0.28, 0.01, 0.19, 0.05, 0.07, 0.03];
      var y0 = 300, hmax = 130;
      S("line", { x1: 70, y1: y0, x2: 890, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
      var bars = [], labs = [];
      for (var i = 0; i < 8; i++) {
        var x = 90 + i * 100;
        var hot = w[i] >= 0.15;
        var bar = S("rect", { x: x, y: y0, width: 56, height: 0, fill: hot ? C.teal : "#3d4956" }, g);
        var lab = TX(g, x + 28, y0 - 8, w[i].toFixed(2), { "font-size": 14, fill: hot ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 });
        S("rect", { x: x, y: 148, width: 56, height: 34, rx: 6, fill: "#1b2530", stroke: hot ? C.teal : C.line }, g);
        TX(g, x + 28, 164, "t" + (i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 28, 178, tags[i], { "font-size": 14, fill: hot ? C.teal : C.dim, "text-anchor": "middle" });
        arrow(g, x + 28, 190, x + 28, 214, C.dim);
        bars.push({ bar: bar, a: 0.15 + i * 0.09 });
        labs.push({ lab: lab, a: 0.22 + i * 0.09 });
      }
      var chips = [["Σ over time → 1024 stats", 80], ["concat 2 scales → 2048", 360], ["BN + Linear → 192-dim", 650]];
      var gc = S("g", { opacity: 0 }, g);
      for (var j = 0; j < 3; j++) {
        S("rect", { x: chips[j][1], y: 336, width: 250, height: 40, rx: 8, fill: j === 2 ? "#173a30" : "#1b2530", stroke: j === 2 ? C.teal : C.line }, gc);
        TX(gc, chips[j][1] + 125, 361, chips[j][0], { "font-size": 15, fill: j === 2 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (j < 2) arrow(gc, chips[j][1] + 254, 356, chips[j + 1][1] - 6, 356, C.ink);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "channels pooled" },
        { x: 480, c: C.orange, label: "stats after 2-scale concat" },
        { x: 780, c: C.teal, label: "final embedding dims" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.12, 0, 1));
            var hh = w[i] * hmax * e;
            bars[i].bar.setAttribute("height", hh);
            bars[i].bar.setAttribute("y", y0 - hh);
            labs[i].lab.setAttribute("opacity", clamp((t - labs[i].a) / 0.08, 0, 1));
            labs[i].lab.setAttribute("y", y0 - w[i] * hmax - 8);
          }
          gc.setAttribute("opacity", clamp((t - 0.85) / 0.15, 0, 1));
          ctr.set([t > 0.7 ? "1024" : "—", t > 0.8 ? "2048" : "—", t > 0.9 ? "192" : "—"]);
        }
      };
    });

  /* ============ scene 5 — scoring: cosine vs threshold ============ */
  step("Step 5: two 192-dim embeddings, one cosine. Same speaker → the points land close (≈ 0.9); different speakers → far (≈ 0.2). A single threshold decides. (toy numbers)",
    "no big classifier at test time — the network is trained with angular-margin softmax, then just compared",
    function (g) {
      S("rect", { x: 60, y: 120, width: 400, height: 250, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 80, 148, "embedding space (toy)", { "font-size": 14, fill: C.dim });
      var aPts = [[170, 295], [196, 308], [186, 278]];
      var bPts = [[372, 196], [398, 214], [360, 224]];
      for (var i = 0; i < 3; i++) {
        S("circle", { cx: aPts[i][0], cy: aPts[i][1], r: 7, fill: C.teal }, g);
        S("circle", { cx: bPts[i][0], cy: bPts[i][1], r: 7, fill: C.red }, g);
      }
      TX(g, 186, 340, "Alice · 3 clips", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 382, 170, "Bob · 3 clips", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var gl1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 186, y1: 290, x2: 188, y2: 282, stroke: C.teal, "stroke-width": 2 }, gl1);
      S("line", { x1: 186, y1: 290, x2: 210, y2: 250, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4" }, gl1);
      arrow(gl1, 200, 286, 366, 228, C.red, "5 5");
      TX(gl1, 300, 236, "cos ≈ 0.2", { "font-size": 14, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      TX(gl1, 84, 234, "within Alice:", { "font-size": 14, fill: C.sub });
      TX(gl1, 84, 252, "cos ≈ 0.9", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 520, y: 120, width: 380, height: 250, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 540, 148, "score = cosine(emb_A, emb_B)", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
      var TX0 = 560, TW = 300, TY = 260;
      S("line", { x1: TX0, y1: TY, x2: TX0 + TW, y2: TY, stroke: C.line, "stroke-width": 6 }, g);
      var thr = TX0 + TW * 0.3;
      S("line", { x1: thr, y1: TY - 14, x2: thr, y2: TY + 14, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, thr, TY + 26, "threshold", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, TX0, TY + 34, "0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, TX0 + TW, TY + 34, "1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, (TX0 + thr) / 2, TY + 56, "different ✗", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, (thr + TX0 + TW) / 2, TY + 56, "same ✓", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var gd = S("g", { opacity: 0 }, g);
      S("circle", { cx: TX0 + TW * 0.2, cy: TY, r: 8, fill: C.red }, gd);
      TX(g, TX0 + TW * 0.2, TY - 18, "0.2", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var gs = S("g", { opacity: 0 }, g);
      S("circle", { cx: TX0 + TW * 0.9, cy: TY, r: 8, fill: C.teal }, gs);
      TX(gs, TX0 + TW * 0.9, TY - 18, "0.9", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 398, "threshold value is a toy; what matters: one clean margin separates the two populations", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cosine · same speaker" },
        { x: 480, c: C.red, label: "cosine · different speaker" },
        { x: 780, c: C.orange, label: "decisions needed at test" }
      ]);
      return {
        update: function (t) {
          gl1.setAttribute("opacity", clamp((t - 0.2) / 0.2, 0, 1));
          gd.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
          gs.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          ctr.set([t > 0.65 ? "0.90" : "—", t > 0.6 ? "0.20" : "—", "1"]);
        }
      };
    });

  /* ============ scene 6 — results: Table 1 ============ */
  step("Step 6: Table 1 — EER (%), lower is better. ECAPA-TDNN with 6.2M params beats the 23.9M-parameter ResNet34 on every test set, and ECAPA-1024 tops all four.",
    "VoxCeleb1-O / 1-E / 1-H and VoxSRC 2019 — the 1024-channel version: 0.87% EER on VoxCeleb1-O",
    function (g) {
      var rows = [
        ["E-TDNN", "6.8M", 1.49, 1.81, 0],
        ["ResNet34", "23.9M", 1.19, 1.57, 0],
        ["ECAPA-TDNN", "6.2M", 1.01, 1.32, 1],
        ["ECAPA-TDNN-1024", "14.7M", 0.87, 1.22, 1]
      ];
      legend(g, [{ c: C.teal, label: "EER on VoxCeleb1-O" }, { c: C.blue, label: "EER on VoxSRC 2019" }], 128);
      var X0 = 330, W = 340, VMAX = 2.0, SC = W / VMAX;
      var bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 158 + i * 56;
        TX(g, 250, y + 20, rows[i][0], { "font-size": 15, fill: rows[i][4] ? C.ink : C.sub, "text-anchor": "end", "font-weight": rows[i][4] ? 700 : 400 });
        TX(g, 250, y + 38, rows[i][1] + " params", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
        var b1 = S("rect", { x: X0, y: y + 4, width: 0, height: 16, fill: rows[i][4] ? C.teal : "#3d4956" }, g);
        var b2 = S("rect", { x: X0, y: y + 24, width: 0, height: 16, fill: rows[i][4] ? C.blue : "#3d4956" }, g);
        var l1 = TX(g, X0 + rows[i][2] * SC + 10, y + 18, rows[i][2].toFixed(2), { "font-size": 14, fill: rows[i][4] ? C.teal : C.sub, opacity: 0, "font-weight": rows[i][4] ? 700 : 400 });
        var l2 = TX(g, X0 + rows[i][3] * SC + 10, y + 38, rows[i][3].toFixed(2), { "font-size": 14, fill: rows[i][4] ? C.blue : C.sub, opacity: 0, "font-weight": rows[i][4] ? 700 : 400 });
        bars.push({ b1: b1, b2: b2, v1: rows[i][2], v2: rows[i][3], a: 0.12 + i * 0.14 });
        labs.push({ l1: l1, l2: l2, a: 0.2 + i * 0.14 });
      }
      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 480, 390, "ECAPA-TDNN: 6.2M params beat ResNet34 (23.9M) — 3.9× smaller, better on all 4 sets", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best EER, VoxCeleb1-O (%)" },
        { x: 480, c: C.ink, label: "ECAPA-TDNN params" },
        { x: 780, c: C.orange, label: "test sets in Table 1" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.15, 0, 1));
            bars[i].b1.setAttribute("width", bars[i].v1 * SC * e);
            bars[i].b2.setAttribute("width", bars[i].v2 * SC * e);
            labs[i].l1.setAttribute("opacity", clamp((t - labs[i].a) / 0.1, 0, 1));
            labs[i].l2.setAttribute("opacity", clamp((t - labs[i].a) / 0.1, 0, 1));
          }
          gn.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
          ctr.set([t > 0.75 ? "0.87" : "—", t > 0.5 ? "6.2M" : "—", "4"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "ECAPA-TDNN: A Tiny TDNN That Beats ResNets", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "channel attention · SE-Res2Net-BN · attentive pooling — 6.2M params beat 23.9M ResNet34", { "font-size": 17, fill: C.sub });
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