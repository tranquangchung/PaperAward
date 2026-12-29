/* repa-iclr2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/debertav3-iclr2023.js.
 * Usage: <script src="assets/anim/repa-iclr2025.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: denoising does not build semantics ============ */
  step("Step 1 - The problem: a diffusion transformer trained only to denoise does not build semantic representations. After 7M iterations, probing SiT-XL/2 hidden states peaks near 60% while frozen DINOv2 reaches about 84%, and CKNNA alignment to DINOv2 stays far below reference encoder pairs. Training wastes millions of steps rediscovering structure a self-supervised encoder already has.",
    "vanilla SiT: weak features · 7M iters · slow convergence",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 380, height: 200, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 20, 154, head, { "font-size": 13.5, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 20, 178 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(60, "VANILLA SiT-XL/2 · 7M ITERS", C.orange, [
        "probe acc peaks ~60% at layer 20,",
        "far under DINOv2 (~84%) - the",
        "'semantic gap' of Figure 2a.",
        "CKNNA to DINOv2 stays below",
        "MoCov3-B / DINOv2-g references.",
        "Alignment grows slowly with",
        "scale and training."
      ]);
      card(520, "FROZEN DINOv2 · CLEAN IMAGES", C.teal, [
        "~84% linear-probe accuracy,",
        "understands every image from",
        "the first layer - it was never",
        "trained to denoise.",
        "The diffusion model could",
        "inherit this map for free,",
        "if denoising asked for it."
      ]);
      a.push(TX(g, 60, 360, "Can one cosine loss on early blocks teach the denoiser semantics - and cut 7M iterations to 400K?", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "vanilla probe peak (%)" },
        { x: 480, c: C.teal, label: "DINOv2 probe (%)" },
        { x: 760, c: C.red, label: "vanilla iters to FID 8.3" }
      ]);
      cnt.set(["60", "84", "7M"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the method: tap, project, cosine-match ============ */
  step("Step 2 - The fix (Eqs. 8-9): tap hidden states after block 8, project them with a 3-layer MLP, and maximize patch-wise cosine similarity with the frozen encoder's clean-image features y*. The total loss is L_velocity + 0.5 L_REPA; only early blocks receive the signal and teacher features are cached once per image.",
    "tap block 8 · 3-layer MLP · cosine match · lambda = 0.5",
    function (g) {
      var a = [];
      var arrow = arrowFn(a);
      var rows = [
        "blocks 1 - 4", "blocks 5 - 8   (tap)", "blocks 9 - 16", "blocks 17 - 24", "blocks 25 - 28"
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 120 + i * 52, hot = (i === 1);
        a.push(S("rect", { x: 100, y: y, width: 220, height: 38, rx: 7, fill: hot ? "rgba(45,212,167,0.12)" : "rgba(61,73,86,0.25)", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 1.6 : 1, opacity: 0 }, g));
        a.push(TX(g, 210, y + 24, rows[i], { "font-size": 14, fill: hot ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 100, 400, "Noisy latent x_t flows down the stack; the tap leaves early.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 560, y: 168, width: 130, height: 48, rx: 8, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 625, 188, "3-layer MLP", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 625, 206, "h_phi (SiLU)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 740, y: 168, width: 180, height: 48, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 830, 188, "frozen DINOv2", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 830, 206, "features y* = f(x*)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 740, y: 256, width: 180, height: 40, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 830, 281, "clean image x*", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      arrow(320, 191, 556, 191, C.teal, g);
      a.push(TX(g, 438, 180, "hidden states h_t", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      arrow(690, 192, 736, 192, C.orange, g);
      a.push(TX(g, 713, 160, "cos", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      arrow(830, 256, 830, 220, C.blue, g);
      a.push(TX(g, 560, 340, "L = L_velocity + 0.5 · L_REPA      (Eq. 9)", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 560, 366, "Teacher is frozen and cached: one extra loss,", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 560, 384, "no extra sampling or labels.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "tap depth (of 28 blocks)" },
        { x: 480, c: C.orange, label: "alignment weight lambda" },
        { x: 760, c: C.blue, label: "similarity (patch-wise)" }
      ]);
      cnt.set(["8", "0.5", "cosine"]);
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 3 — the training step: four equations ============ */
  step("Step 3 - The training step is ordinary diffusion training plus one term: interpolate x_t on the straight path (Eq. 1), regress velocity toward eps - x* (Eq. 4), then add the alignment loss weighted 0.5 (Eq. 9). Table 5 shows the weight saturates: FID 8.6 / 7.9 / 7.8 / 7.8 for lambda 0.25 / 0.5 / 0.75 / 1.0 at 400K iterations.",
    "Eq.1 interpolant · Eq.4 velocity · Eq.8 align · Eq.9 total",
    function (g) {
      var a = [];
      var eqs = [
        { y: 140, s: "x_t  =  (1 - t) · x*  +  t · ε          (Eq. 1)", c: C.sub },
        { y: 200, s: "L_velocity  =  ‖ v_θ(x_t, t) - (ε - x*) ‖²        (Eq. 4)", c: C.sub },
        { y: 260, s: "L_REPA  =  - mean cos( h_φ(h_t) , y* )   patch-wise   (Eq. 8)", c: C.sub },
        { y: 320, s: "L  =  L_velocity  +  0.5 · L_REPA                          (Eq. 9)", c: C.ink }
      ];
      a.push(S("rect", { x: 60, y: 292, width: 660, height: 44, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      for (var i = 0; i < eqs.length; i++) {
        a.push(TX(g, 80, eqs[i].y, eqs[i].s, { "font-size": 17, "font-weight": i === 3 ? 700 : 400, fill: eqs[i].c, opacity: 0 }));
      }
      var notes = ["ε ~ N(0, I),  t ~ U(0, 1),", "linear schedule alpha_t = 1 - t.", "Teacher frozen, features", "cached per clean image.", "AdamW, lr 1e-4, batch 256,", "8x H100, fp16 + grad clip."];
      for (var j = 0; j < notes.length; j++) {
        a.push(TX(g, 750, 140 + j * 26, notes[j], { "font-size": 13, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 80, 380, "Lambda sweep at 400K iters (Table 5): 0.25 -> 8.6,  0.5 -> 7.9,  0.75 -> 7.8,  1.0 -> 7.8.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "FID @ lambda 0.25" },
        { x: 480, c: C.teal, label: "FID @ lambda 0.5" },
        { x: 760, c: C.teal, label: "FID @ lambda 0.75" }
      ]);
      cnt.set(["8.6", "7.9", "7.8"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — why it works: the gap collapses ============ */
  step("Step 4 - Why it works: with REPA the probe gap collapses - layer-8 accuracy reaches 68.1% (71.1% at layer 16) versus a vanilla curve stuck far below DINOv2 - alignment rises sharply by layer 8 (Fig. 3b), the gap shrinks at t = 0, 0.25, 0.5 alike (Fig. 7), and PCA shows cat ears and eyes emerging in early layers (Fig. 38).",
    "gap shrinks · alignment by layer 8 · better FID AND probe at same iters",
    function (g) {
      var a = [];
      function X(l) { return 80 + (l - 4) * 18; }
      function Y(v) { return 360 - v * 2.4; }
      a.push(S("line", { x1: 80, y1: 360, x2: 440, y2: 360, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("line", { x1: 80, y1: 120, x2: 80, y2: 360, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      var ticks = [5, 10, 15, 20];
      for (var i = 0; i < ticks.length; i++) {
        a.push(TX(g, X(ticks[i]), 380, String(ticks[i]), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 84, 116, "probe acc %", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var van = [[4, 23], [8, 24], [12, 26], [16, 32], [20, 60], [24, 44]];
      var rep = [[6, 53], [8, 73], [12, 72], [16, 68], [20, 62], [24, 57]];
      function poly(pts, color) {
        var s = "";
        for (var i = 0; i < pts.length; i++) s += X(pts[i][0]) + "," + Math.round(Y(pts[i][1])) + " ";
        a.push(S("polyline", { points: s, fill: "none", stroke: color, "stroke-width": 2.2, opacity: 0 }, g));
        for (var j = 0; j < pts.length; j++) {
          a.push(S("circle", { cx: X(pts[j][0]), cy: Math.round(Y(pts[j][1])), r: 3, fill: color, opacity: 0 }, g));
        }
      }
      poly(van, C.blue);
      poly(rep, C.red);
      a.push(S("line", { x1: 80, y1: Math.round(Y(84)), x2: 440, y2: Math.round(Y(84)), stroke: C.grey, "stroke-width": 1.4, "stroke-dasharray": "6 6", opacity: 0 }, g));
      a.push(TX(g, 444, Math.round(Y(84)) + 4, "DINOv2 ~84", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 90, y1: 402, x2: 118, y2: 402, stroke: C.blue, "stroke-width": 2.2, opacity: 0 }, g));
      a.push(TX(g, 124, 406, "vanilla", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(S("line", { x1: 200, y1: 402, x2: 228, y2: 402, stroke: C.red, "stroke-width": 2.2, opacity: 0 }, g));
      a.push(TX(g, 234, 406, "REPA", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var bl = [
        "· alignment jumps by layer 8 (Fig 3b)",
        "· gap shrinks at t = 0, 0.25, 0.5 (Fig 7)",
        "· PCA: cat ears/eyes in early layers (Fig 38)",
        "· same iters -> better FID AND probe (Fig 3c)"
      ];
      for (var k = 0; k < bl.length; k++) {
        a.push(TX(g, 500, 184 + k * 32, bl[k], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.grey, label: "DINOv2 probe (%)" },
        { x: 480, c: C.red, label: "REPA probe @ layer 8 (%)" },
        { x: 760, c: C.red, label: "REPA probe @ layer 16 (%)" }
      ]);
      cnt.set(["84", "68.1", "71.1"]);
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 5 — the payoff scales: FID bars at 400K ============ */
  step("Step 5 - The payoff scales: at 400K iterations REPA cuts FID from 33.0 to 24.4 (SiT-B/2), 23.3 to 15.6 (DiT-L/2), 19.5 to 12.3 (DiT-XL/2) and 18.8 to 9.7 (SiT-L/2); the relative speedup grows with model size, and DiT-XL/2's FID 9.6 arrives at 850K instead of 7M - 17.5x faster.",
    "FID @400K iters, 256px, no CFG (Table 3)",
    function (g) {
      var a = [];
      var groups = [
        { cx: 170, name: "DiT-L/2", v: [23.3, 15.6] },
        { cx: 350, name: "DiT-XL/2", v: [19.5, 12.3] },
        { cx: 530, name: "SiT-B/2", v: [33.0, 24.4] },
        { cx: 710, name: "SiT-L/2", v: [18.8, 9.7] }
      ];
      a.push(TX(g, 80, 124, "FID (lower better)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 330, y: 114, width: 12, height: 12, fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 348, 124, "vanilla", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 420, y: 114, width: 12, height: 12, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 438, 124, "REPA", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      for (var i = 0; i < groups.length; i++) {
        var gp = groups[i];
        for (var b = 0; b < 2; b++) {
          var h = gp.v[b] * 7.5, x = gp.cx - 58 + b * 62, y = 380 - h;
          a.push(S("rect", { x: x, y: y, width: 54, height: h, rx: 3, fill: b ? C.teal : C.grey, opacity: 0 }, g));
          a.push(TX(g, x + 27, y - 6, String(gp.v[b]), { "font-size": 13, "font-weight": 700, fill: b ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        a.push(TX(g, gp.cx, 402, gp.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "speedup at FID 9.6 (DiT-XL/2)" },
        { x: 480, c: C.orange, label: "REPA iters" },
        { x: 760, c: C.grey, label: "vanilla iters" }
      ]);
      cnt.set(["17.5x", "850K", "7M"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline: ImageNet 512px with CFG ============ */
  step("Step 6 - Headline: at ImageNet 512px with CFG, SiT-XL/2+REPA reaches FID 1.80 at 800 epochs and 1.42 with the guidance interval - ahead of MDTv2 (1.58) and vanilla SiT-XL/2 at 1400 epochs (2.06). One cosine loss on early blocks makes diffusion transformer training easier than you thought.",
    "Table 4 · CFG w=1.35 · GI = guidance interval",
    function (g) {
      var a = [];
      var rows = [
        { name: "SiT-XL/2 (1400ep)", v: 2.06, lab: "2.06", c: C.grey },
        { name: "MDTv2-XL/2", v: 1.58, lab: "1.58", c: C.grey },
        { name: "SiT-XL/2 + REPA", v: 1.80, lab: "1.80", c: C.blue },
        { name: "SiT-XL/2 + REPA+GI", v: 1.42, lab: "1.42", c: C.teal }
      ];
      a.push(TX(g, 80, 124, "FID on ImageNet 512x512, classifier-free guidance w=1.35 (Table 4)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 50, len = rows[i].v * 280;
        a.push(TX(g, 290, y + 19, rows[i].name, { "font-size": 14, fill: rows[i].c === C.teal ? C.teal : C.sub, "text-anchor": "end", opacity: 0 }));
        a.push(S("rect", { x: 300, y: y, width: len, height: 26, rx: 4, fill: rows[i].c, opacity: 0 }, g));
        a.push(TX(g, 300 + len + 10, y + 19, rows[i].lab, { "font-size": 15, "font-weight": 800, fill: rows[i].c === C.teal ? C.teal : C.ink, opacity: 0 }));
      }
      a.push(TX(g, 80, 372, "REPA+GI at 800 epochs beats every vanilla diffusion model trained far longer;", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 392, "at 256px no-CFG the same recipe gives FID 7.9 at 400K vs 8.3 for vanilla at 7M.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "FID 512px CFG+GI (SOTA)" },
        { x: 480, c: C.orange, label: "faster convergence" },
        { x: 760, c: C.blue, label: "FID 256px no-CFG @400K" }
      ]);
      cnt.set(["1.42", "17.5x", "7.9"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "REPA: representation alignment for generation", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sihyun Yu, Sangkyung Kwak, Huiwon Jang et al. · ICLR 2025 (Oral)", { "font-size": 17, fill: C.sub });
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