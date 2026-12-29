/* assets/anim/metricgan-plus-interspeech2021.js - animated explainer for
   MetricGAN+: An Improved Version of MetricGAN for Speech Enhancement
   (Interspeech 2021, Fu et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/metricgan-plus-interspeech2021.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* local helpers for this paper's scenes */
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }
  function spec(g, x, y, tint) {
    /* a small fake spectrogram: 6x5 grid of cells */
    var shades = { noisy: ["#243240", "#2c3e50", "#33475c", "#1d2933"], mask: ["#123c33", "#155245", "#1a6b58", "#0f2f29"], clean: ["#173453", "#1c4269", "#225181", "#122a42"] };
    var pal = shades[tint];
    var i, j;
    for (i = 0; i < 6; i++) {
      for (j = 0; j < 5; j++) {
        S("rect", { x: x + i * 15, y: y + j * 14, width: 15, height: 14, fill: pal[(i * 7 + j * 3 + tint.length) % 4] }, g);
      }
    }
    S("rect", { x: x, y: y, width: 90, height: 70, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, label, sub, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#1a222c", stroke: col || C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + (sub ? 24 : h / 2 + 5), label, { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    if (sub) TX(g, x + w / 2, y + 42, sub, { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
  }

  /* ================= scene 1 — masks and the MSE mismatch ================= */
  step(
    "Mask-based enhancers multiply a learned mask by the noisy spectrogram. Training with MSE chases spectral accuracy, but the metric everyone cares about - PESQ - measures perceived quality. The two targets do not agree.",
    "MSE optimizes spectral distance; listeners optimize quality",
    function (g) {
      TX(g, 480, 122, "Mask-based enhancement:  enhanced = mask x noisy spectrogram", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      spec(g, 140, 150, "noisy");
      spec(g, 405, 150, "mask");
      spec(g, 670, 150, "clean");
      TX(g, 372, 192, "x", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      TX(g, 637, 192, "=", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      TX(g, 185, 243, "noisy |X(t,f)|", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 450, 243, "mask M(t,f)", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal });
      TX(g, 715, 243, "enhanced speech", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue });
      TX(g, 380, 272, "PESQ, VoiceBank-DEMAND", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var rows = [["noisy", 1.97, C.gray], ["MSE-trained BLSTM", 2.71, C.blue]];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 286 + i * 36;
        TX(g, 200, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 210, y, rows[i][1] * 110, 18, rows[i][2]);
        TX(g, 210 + rows[i][1] * 110 + 10, y + 14, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] === C.gray ? C.sub : rows[i][2] });
      }
      TX(g, 745, 296, "PESQ itself is black-box:", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 745, 318, "no useful gradient", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 372, "The gap between spectral accuracy and perceptual quality is what this paper attacks", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.gray, label: "noisy PESQ" },
        { x: 480, c: C.blue, label: "MSE-trained BLSTM" },
        { x: 760, c: C.orange, label: "target metric" }
      ]);
      ctr.set(["1.97", "2.71", "PESQ"]);
    }
  );

  /* ================= scene 2 — the MetricGAN loop ================= */
  step(
    "MetricGAN replaces MSE with a Quality-Net D trained to mimic the metric Q' (Eq. 1), then trains the generator against the frozen D by pushing its predicted score toward 1 (Eq. 2). D and G are alternately updated, like a GAN whose discriminator is a metric surrogate.",
    "D learns to be PESQ; G learns to please D",
    function (g) {
      TX(g, 170, 118, "Training D", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 100, 152, "clean pair (y, y)", { "font-size": 13, fill: C.sub });
      TX(g, 100, 196, "enhanced pair (G(x), y)", { "font-size": 13, fill: C.sub });
      arrow(g, 262, 148, 396, 168, C.teal);
      arrow(g, 290, 192, 396, 186, C.blue);
      box(g, 400, 145, 150, 60, "Quality-Net D", "CNN, 1-Lipschitz");
      arrow(g, 550, 172, 606, 172, C.teal);
      TX(g, 612, 141, "true score Q'", { "font-size": 13, fill: C.sub });
      TX(g, 612, 182, "predicted score", { "font-size": 13, fill: C.sub });
      arrow(g, 632, 148, 632, 164, C.orange);
      TX(g, 612, 208, "(D - Q')^2  -  Eq. (1)", { "font-size": 12, fill: C.orange });
      S("line", { x1: 60, y1: 228, x2: 900, y2: 228, stroke: C.line, "stroke-dasharray": "4 6" }, g);
      TX(g, 170, 254, "Training G", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 100, 300, "noisy x", { "font-size": 13, fill: C.sub });
      arrow(g, 152, 296, 200, 296, C.teal);
      box(g, 204, 270, 140, 52, "G (BLSTM)", "mask estimator");
      TX(g, 374, 284, "(G(x), y)", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      arrow(g, 348, 296, 398, 296, C.teal);
      box(g, 402, 270, 136, 52, "D frozen", null, C.purple);
      arrow(g, 542, 296, 592, 296, C.purple);
      TX(g, 598, 300, "score", { "font-size": 13, fill: C.sub });
      TX(g, 598, 336, "(D(G(x),y) - 1)^2  -  Eq. (2)", { "font-size": 12, fill: C.orange });
      TX(g, 300, 372, "alternately updated", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 372, "D is a smooth stand-in for PESQ", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "clean-pair score Q'(y,y)" },
        { x: 480, c: C.orange, label: "desired score s" },
        { x: 760, c: C.blue, label: "D constraint" }
      ]);
      ctr.set(["1", "1", "1-Lipschitz"]);
    }
  );

  /* ================= scene 3 — fixes 1 and 2 ================= */
  step(
    "Fix 1 adds noisy pairs to D's loss so the surrogate sees the full score range (Eq. 3). Fix 2 stores each epoch's 100 enhanced outputs with their scores in a replay buffer and replays 20% into D, stopping it from forgetting old outputs: PESQ climbs from 2.82 (no buffer) to 3.05.",
    "Faithful surrogate: noisy pairs in, history replayed",
    function (g) {
      TX(g, 250, 140, "Fix 1: noisy pairs join D's loss", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var chips = [["clean pair (y, y)", C.line], ["enhanced (G(x), y)", C.line], ["noisy (x, y)   <- new", C.orange]];
      var i, y;
      for (i = 0; i < 3; i++) {
        y = 160 + i * 44;
        S("rect", { x: 105, y: y, width: 170, height: 34, rx: 7, fill: "#1a222c", stroke: chips[i][1], "stroke-width": 1.5 }, g);
        TX(g, 190, y + 22, chips[i][0], { "font-size": 12, "text-anchor": "middle", fill: i === 2 ? C.orange : C.sub });
        arrow(g, 280, y + 17, 326, 205 + i * 15, C.teal);
      }
      box(g, 330, 190, 120, 60, "Quality-Net D", "Eq. (3)");
      TX(g, 250, 300, "L_D = MSE(clean) + MSE(enhanced)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 250, 322, "        + MSE(noisy)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 250, 350, "D now sees the full score range", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 140, "Fix 2: experience replay buffer", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(g, 700, 168, "PESQ vs history_portion (Table 2)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var rows = [["0 (no buffer)", 2.82, C.gray], ["0.1", 3.02, C.blue], ["0.2 (chosen)", 3.05, C.teal]];
      for (i = 0; i < 3; i++) {
        y = 186 + i * 46;
        TX(g, 620, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 630, y, (rows[i][1] - 2.7) * 260 + 30, 18, rows[i][2]);
        TX(g, 630 + (rows[i][1] - 2.7) * 260 + 40, y + 14, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] === C.gray ? C.sub : rows[i][2] });
      }
      TX(g, 700, 340, "100 samples stored per epoch; D replays 20%", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 360, "only 0, 0.1 and 0.2 tested", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PESQ gain from buffer" },
        { x: 480, c: C.orange, label: "history_portion" },
        { x: 760, c: C.blue, label: "samples per epoch" }
      ]);
      ctr.set(["+0.23", "0.2", "100"]);
    }
  );

  /* ================= scene 4 — learnable sigmoid ================= */
  step(
    "Fix 3: magnitudes do not add (|X| != |Y| + |N|), so ideal masks can exceed 1. The output layer becomes y = beta/(1+e^(-alpha x)) with beta = 1.2 and one learnable alpha per frequency bin. Learned alphas hover near 0.5-0.7 (linear-like, gradients flow) but exceed 2 on high bins (binary-like).",
    "Each frequency bin picks its own mask curve",
    function (g) {
      TX(g, 270, 148, "y = 1.2 / (1 + e^(-alpha x))", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 110, y1: 330, x2: 430, y2: 330, stroke: C.line }, g);
      S("line", { x1: 270, y1: 155, x2: 270, y2: 330, stroke: C.line, "stroke-dasharray": "3 5" }, g);
      S("line", { x1: 110, y1: 164, x2: 430, y2: 164, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      TX(g, 436, 168, "beta = 1.2", { "font-size": 11, fill: C.orange });
      TX(g, 110, 348, "-8", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 270, 348, "0", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 430, 348, "+8", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      var curves = [[0.5, C.teal], [1, C.blue], [3, C.red]];
      var c, i, t, val, pts;
      for (c = 0; c < curves.length; c++) {
        pts = [];
        for (i = 0; i <= 64; i++) {
          t = -8 + 16 * i / 64;
          val = 1.2 / (1 + Math.exp(-curves[c][0] * t));
          pts.push((110 + 320 * i / 64).toFixed(1) + "," + (330 - 180 * val / 1.3).toFixed(1));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: curves[c][1], "stroke-width": 2.5 }, g);
      }
      TX(g, 110, 372, "a = 0.5 linear-like", { "font-size": 12, fill: C.teal });
      TX(g, 252, 372, "a = 1 standard", { "font-size": 12, fill: C.blue });
      TX(g, 382, 372, "a = 3 binary-like", { "font-size": 12, fill: C.red });
      TX(g, 725, 148, "learned alpha per bin (Fig. 3)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 560, y1: 340, x2: 890, y2: 340, stroke: C.line }, g);
      TX(g, 560, 358, "0", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 725, 358, "128", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 890, 358, "257", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 545, 250, "alpha", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      pts = [];
      for (i = 0; i <= 257; i += 3) {
        val = 0.55 + 0.12 * Math.sin(i * 0.7) + 0.06 * Math.sin(i * 2.3);
        if (i > 226) val = 2.0 + 1.4 * Math.abs(Math.sin(i * 1.7));
        pts.push((560 + 330 * i / 257).toFixed(1) + "," + (340 - 45 * val).toFixed(1));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 640, 292, "linear-like: alpha ~ 0.5-0.7", { "font-size": 12, fill: C.teal });
      TX(g, 885, 170, "binary-like", { "font-size": 12, "text-anchor": "end", fill: C.red });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "scale beta (fixed)" },
        { x: 480, c: C.teal, label: "alpha, most bins" },
        { x: 760, c: C.red, label: "alpha, high bins" }
      ]);
      ctr.set(["1.2", "~0.6", "up to 3.5"]);
    }
  );

  /* ================= scene 5 — ablation staircase ================= */
  step(
    "The Table 1 ablation stacks the fixes: MetricGAN 2.86, plus dropping input normalization 2.95, plus noisy pairs 3.02, plus the 0.2 replay buffer 3.05, plus the learnable sigmoid 3.15 - all with the same BLSTM generator.",
    "2.86 -> 3.15 PESQ without touching the architecture",
    function (g) {
      TX(g, 480, 122, "Ablation: each row adds one fix (Table 1)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var rows = [
        ["MetricGAN", 2.86, C.blue],
        ["- input norm", 2.95, C.blue],
        ["+ noisy pairs", 3.02, C.blue],
        ["+ buffer 0.2", 3.05, C.blue],
        ["+ learnable sigmoid", 3.15, C.teal]
      ];
      var i, y, w;
      for (i = 0; i < 5; i++) {
        y = 150 + i * 44;
        TX(g, 255, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: i === 4 ? C.teal : C.sub });
        w = (rows[i][1] - 2.7) * 320 + 25;
        hbar(g, 267, y, w, 18, rows[i][2]);
        TX(g, 267 + w + 10, y + 14, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 480, 372, "PESQ, VoiceBank-DEMAND - same generator throughout", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "final PESQ" },
        { x: 480, c: C.orange, label: "vs MetricGAN" },
        { x: 760, c: C.blue, label: "vs MSE training" }
      ]);
      ctr.set(["3.15", "+0.29", "+0.44"]);
    }
  );

  /* ================= scene 6 — headline ================= */
  step(
    "On VoiceBank-DEMAND, MetricGAN+'s 3.15 PESQ beats DEMUCS (3.07), T-GSA (3.06), HiFi-GAN (2.94) and MSE-trained BLSTM (2.71) - a plain BLSTM with the right training loop. Its CBAK (3.16) trails because the 0.05 mask floor leaves residual noise.",
    "PESQ 3.15: state of the art with a plain BLSTM (Table 3)",
    function (g) {
      TX(g, 480, 122, "PESQ on VoiceBank-DEMAND (Table 3)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var rows = [
        ["BLSTM (MSE)", 2.71, C.blue],
        ["MetricGAN", 2.86, C.purple],
        ["HiFi-GAN", 2.94, C.blue],
        ["T-GSA", 3.06, C.blue],
        ["DEMUCS", 3.07, C.blue],
        ["MetricGAN+", 3.15, C.teal]
      ];
      var i, y, w;
      for (i = 0; i < 6; i++) {
        y = 138 + i * 38;
        TX(g, 225, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: i === 5 ? C.teal : C.sub, "font-weight": i === 5 ? 700 : 400 });
        w = (rows[i][1] - 2.6) * 330 + 22;
        hbar(g, 237, y, w, 17, rows[i][2]);
        TX(g, 237 + w + 10, y + 13, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 480, 372, "attention (T-GSA) and phase-aware (HiFi-GAN) models fall to a well-trained BLSTM", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best PESQ" },
        { x: 480, c: C.orange, label: "vs MSE (2.71)" },
        { x: 760, c: C.sub, label: "CBAK (mask floor 0.05)" }
      ]);
      ctr.set(["3.15", "+0.44", "3.16"]);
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
    TX(svg, 40, 54, "METRICGAN+: TRAINING THE LOOP THAT OPTIMIZES PESQ", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three fixes to the Quality-Net loop lift VoiceBank-DEMAND PESQ from 2.86 to 3.15, ahead of DEMUCS", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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