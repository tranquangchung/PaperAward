/* rdt-1b-iclr2025.js — animation for "RDT-1B: a Diffusion Foundation Model for
   Bimanual Manipulation" — Liu et al. — ICLR 2025 (arXiv 2410.07864).
   5 scenes: the problem -> unified action space -> framework -> diffusion + fixes
   -> headline results. Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — one instruction, many correct actions ================= */
  step("Step 1: Bimanual tasks need two coordinated arms — holding a cup while scrubbing, pouring water, folding shorts. Worse, for one instruction MANY action sequences are correct (use the left hand OR the right). A regressor averages the modes and produces an impossible move. RDT's answer: model the whole distribution p(a | instruction, observation) with a diffusion model.",
    "The problem: two arms + multimodal actions = regression fails",
    function (g) {
      TX(g, 40, 124, "One instruction. Two arms. Many correct answers.", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left card: real tasks */
      S("rect", { x: 46, y: 148, width: 396, height: 218, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 62, 176, "REAL BIMANUAL TASKS (ALOHA DUAL ARM)", { "font-size": 13, "font-weight": 800, fill: C.blue });
      var tasks = ["wash a cup — one hand holds, one scrubs", "pour water into a glass", "fold shorts with both hands", "hand objects between the two hands", "walk + stabilize a robot dog"];
      for (var i = 0; i < tasks.length; i++) TX(g, 62, 208 + i * 30, "•  " + tasks[i], { "font-size": 13.5, fill: C.ink });
      /* right card: multimodality */
      S("rect", { x: 466, y: 148, width: 448, height: 218, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 482, 176, "WHY REGRESSION FAILS: MULTIMODALITY", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 482, 206, "instruction: “pick up the cup”", { "font-size": 13.5, fill: C.sub });
      TX(g, 482, 238, "mode A: reach with the RIGHT hand  ✓", { "font-size": 13.5, fill: C.teal });
      TX(g, 482, 266, "mode B: reach with the LEFT hand   ✓", { "font-size": 13.5, fill: C.teal });
      TX(g, 482, 300, "average of A and B → arms cross, nothing grasped ✗", { "font-size": 13.5, fill: C.red });
      TX(g, 482, 330, "a deterministic policy collapses to that average", { "font-size": 13, fill: C.sub });
      /* banner */
      S("rect", { x: 46, y: 388, width: 868, height: 54, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 66, 410, "RDT-1B: keep the distribution.", { "font-size": 13.5, "font-weight": 800, fill: C.teal });
      TX(g, 66, 432, "A 1.2B diffusion transformer samples an action chunk from p(a | ℓ, o) — every mode reachable, none averaged away.", { "font-size": 13.5, fill: C.ink });
      return { update: function () { } };
    });

  /* ================= Scene 2 — unified action space ================= */
  step("Step 2: To train one model on 46 different robot datasets, every robot's physical quantities are transcribed into ONE 128-D layout: indices 0–9 right arm joint positions, 10–14 right gripper, 15–24 right arm velocities, 30–32 right end-effector position, 33–38 its 6D pose… and the mirrored slots for the left arm. Each robot fills its slots and pads the rest, so the network learns shared physics instead of one embodiment's quirks.",
    "A common notation: 128 physical slots, every robot padded into it",
    function (g) {
      TX(g, 40, 124, "One 128-D action space for every robot", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* slot bar */
      var slots = [
        { w: 150, c: C.teal, t: "0–9", s: "R arm joint positions" },
        { w: 110, c: C.blue, t: "10–14", s: "R gripper joints" },
        { w: 130, c: C.teal, t: "15–24", s: "R arm velocities" },
        { w: 110, c: C.blue, t: "25–29", s: "R gripper velocities" },
        { w: 150, c: C.purple, t: "30–38", s: "R EEF position + 6D pose" },
        { w: 110, c: C.orange, t: "39–41", s: "R EEF velocities" }
      ];
      var x = 46, y = 150, h = 58;
      for (var i = 0; i < slots.length; i++) {
        var sl = slots[i];
        S("rect", { x: x, y: y, width: sl.w - 6, height: h, rx: 6, fill: sl.c, opacity: 0.22, stroke: sl.c, "stroke-width": 1.2 }, g);
        TX(g, x + 8, y + 20, sl.t, { "font-size": 12, "font-weight": 700, fill: C.ink });
        TX(g, x + 8, y + 40, sl.s, { "font-size": 10.5, fill: C.sub });
        x += sl.w;
      }
      /* rest padding */
      S("rect", { x: x, y: y, width: 914 - x, height: h, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, g);
      TX(g, x + 10, y + 24, "… + left arm", { "font-size": 11, fill: C.dim });
      TX(g, x + 10, y + 44, "padded to 128", { "font-size": 11, fill: C.dim });
      /* robots mapping in */
      var rob = [
        { y: 248, n: "single-arm end-effector robot", c: C.blue, fill: "fills EEF position + pose slots, pads the rest" },
        { y: 292, n: "dual-arm joint robot (ALOHA)", c: C.teal, fill: "joint positions + velocities + grippers" },
        { y: 336, n: "end-effector + wheels robot", c: C.orange, fill: "EEF + velocity slots" }
      ];
      for (var j = 0; j < rob.length; j++) {
        var r = rob[j];
        TX(g, 46, r.y + 18, r.n, { "font-size": 13, "font-weight": 700, fill: r.c });
        arrowHead(340, r.y + 13, "r", r.c, g);
        TX(g, 356, r.y + 18, r.fill, { "font-size": 13, fill: C.ink });
      }
      /* banner */
      S("rect", { x: 46, y: 384, width: 868, height: 58, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 66, 408, "Result: 46 datasets · 1M+ trajectories · 21 TB · many embodiments — one model.", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 66, 430, "Slots keep physical meaning, so the transformer learns shared manipulation physics, not robot-specific quirks.", { "font-size": 13, fill: C.sub });
      return { update: function () { } };
    });
  /* ================= Scene 3 — framework ================= */
  step("Step 3: Three input streams. Two cameras per wrist plus an exterior view (2 timesteps) go through a FROZEN SigLIP vision encoder; the language instruction goes through a FROZEN T5-XXL; robot proprioception, the noisy action chunk, control frequency and diffusion step go through MLPs with Fourier features for their fast, high-frequency changes. All tokens meet in a 1.2B-parameter DiT-style transformer that outputs the denoised action chunk.",
    "Frozen encoders + a 1.2B diffusion transformer in the middle",
    function (g) {
      TX(g, 40, 124, "The RDT framework: three streams into one transformer", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* three source cards */
      function src(x, y, w, h, color, title, lines) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color, "stroke-width": 1.4 }, g);
        TX(g, x + 12, y + 22, title, { "font-size": 12.5, "font-weight": 800, fill: color });
        for (var i = 0; i < lines.length; i++) TX(g, x + 12, y + 44 + i * 20, lines[i], { "font-size": 12, fill: C.ink });
      }
      src(46, 150, 250, 96, C.blue, "CAMERAS  (T = 2 steps)", ["exterior · right wrist · left wrist"]);
      src(46, 262, 250, 96, C.purple, "LANGUAGE INSTRUCTION", ["human text, GPT-4-rewritten"]);
      src(46, 374, 250, 96, C.orange, "ROBOT STATE  (low-D)", ["proprioception · noisy action chunk", "control frequency · diffusion step k"]);
      /* encoders */
      function enc(x, y, color, title, sub) {
        S("rect", { x: x, y: y, width: 230, height: 66, rx: 9, fill: color, opacity: 0.14, stroke: color, "stroke-width": 1.4 }, g);
        TX(g, x + 12, y + 26, title, { "font-size": 13, "font-weight": 800, fill: C.ink });
        TX(g, x + 12, y + 48, sub, { "font-size": 11.5, fill: C.sub });
      }
      enc(330, 165, C.blue, "SigLIP  (FROZEN)", "stochastic masking across views");
      enc(330, 277, C.purple, "T5-XXL  (FROZEN)", "text tokens");
      enc(330, 389, C.orange, "MLP + Fourier features", "captures high-frequency motion");
      arrowHead(304, 198, "r", C.blue, g); arrowHead(304, 310, "r", C.purple, g); arrowHead(304, 422, "r", C.orange, g);
      /* transformer */
      S("rect", { x: 600, y: 150, width: 200, height: 320, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 616, 180, "DiT-BACKBONE", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(g, 616, 204, "1.2B params", { "font-size": 13, fill: C.ink });
      var mod = ["QKNorm + RMSNorm", "MLP decoder", "Alternating Cond. Inject."];
      for (var i = 0; i < mod.length; i++) TX(g, 616, 238 + i * 26, "• " + mod[i], { "font-size": 12, fill: C.sub });
      TX(g, 616, 336, "image tokens ≫ text tokens —", { "font-size": 11, fill: C.dim });
      TX(g, 616, 354, "ACI alternates the two so the", { "font-size": 11, fill: C.dim });
      TX(g, 616, 372, "instruction is never drowned out", { "font-size": 11, fill: C.dim });
      arrowHead(568, 200, "r", C.blue, g); arrowHead(568, 310, "r", C.purple, g); arrowHead(568, 422, "r", C.orange, g);
      /* output */
      S("rect", { x: 824, y: 250, width: 90, height: 120, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 836, 280, "action", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 836, 300, "chunk", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 836, 326, "128-D", { "font-size": 11.5, fill: C.sub });
      arrowHead(808, 310, "r", C.teal, g);
      TX(g, 40, 486, "Freezing SigLIP + T5-XXL saves GPU memory; masking stops over-reliance on exterior views.", { "font-size": 12, fill: C.dim });
      return { update: function () { } };
    });

  /* ================= Scene 4 — diffusion loop + three fixes ================= */
  step("Step 4: Sampling starts from pure Gaussian noise and DPM-Solver++ removes noise in 5 steps — 100 training steps distilled into 5 sample steps — giving action chunks at 6 Hz while the robot executes at 381 Hz on an RTX 4090. Three architecture fixes earn their place in ablations: QKNorm+RMSNorm stop loss spikes (otherwise training explodes); the nonlinear MLP decoder lifts dexterity success 12 → 32; alternating condition injection lifts instruction following 12.5 → 62.5.",
    "Denoise in 5 steps — and three fixes the ablations demand",
    function (g) {
      TX(g, 40, 124, "Noise → 5 steps → action chunk. Three fixes, each measured.", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* diffusion strip */
      var y0 = 170, x0 = 60, sp = 148;
      for (var i = 0; i <= 5; i++) {
        var r = 16 - i * 1.6;
        var col = i === 0 ? C.red : (i === 5 ? C.teal : C.grey);
        S("circle", { cx: x0 + i * sp, cy: y0, r: Math.max(r, 5), fill: col, opacity: i === 0 || i === 5 ? 0.85 : 0.45 }, g);
        /* noise dots on noisy circles */
        if (i < 3) {
          for (var d = 0; d < 6; d++) {
            var a = d * 1.05 + i;
            S("circle", { cx: x0 + i * sp + Math.cos(a) * (r + 8), cy: y0 + Math.sin(a) * (r + 8), r: 2, fill: C.dim }, g);
          }
        }
        if (i === 5) {
          S("rect", { x: x0 + i * sp - 30, y: y0 - 14, width: 60, height: 28, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, g);
        }
        TX(g, x0 + i * sp - 14, y0 + 46, i === 0 ? "noise aᴷ" : (i === 5 ? "clean chunk" : "step " + i), { "font-size": 11.5, fill: i === 0 ? C.red : (i === 5 ? C.teal : C.sub) });
        if (i < 5) arrowHead(x0 + i * sp + 30, y0, "r", C.dim, g);
      }
      TX(g, 60, 262, "training: 100-step DDPM schedule · sampling: DPM-Solver++ 5 steps · chunks at 6 Hz, execution 381 Hz (RTX 4090, 24 GB)", { "font-size": 12.5, fill: C.sub });
      /* three fixes with mini bars */
      var fixes = [
        { n: "QKNorm + RMSNorm", w: "stable loss; spikes → explosion without", a: "RDT", b: "w/o", va: 1, vb: 1, lab: "no spikes", lab2: "loss spikes ×2" },
        { n: "MLP decoder (nonlinear)", w: "dexterity success %", a: "RDT", b: "linear", va: 32, vb: 12, lab: "32", lab2: "12" },
        { n: "Alternating Cond. Injection", w: "instruction-following success %", a: "RDT", b: "w/o ACI", va: 62.5, vb: 12.5, lab: "62.5", lab2: "12.5" }
      ];
      for (var f = 0; f < fixes.length; f++) {
        var fy = 296 + f * 62, fx = fixes[f];
        TX(g, 46, fy + 14, fx.n, { "font-size": 13.5, "font-weight": 700, fill: C.ink });
        TX(g, 46, fy + 34, fx.w, { "font-size": 11.5, fill: C.dim });
        var bw = 380, scale = f === 0 ? 1 : 1;
        var wA = f === 0 ? 90 : bw * fx.va / 100 * 0.62;
        var wB = f === 0 ? 150 : bw * fx.vb / 100 * 0.62;
        S("rect", { x: 400, y: fy + 2, width: wA, height: 14, rx: 4, fill: C.teal, opacity: 0.9 }, g);
        TX(g, 400 + wA + 8, fy + 14, fx.lab, { "font-size": 12, "font-weight": 700, fill: C.teal });
        S("rect", { x: 400, y: fy + 22, width: wB, height: 14, rx: 4, fill: C.red, opacity: 0.85 }, g);
        TX(g, 400 + wB + 8, fy + 34, fx.lab2, { "font-size": 12, "font-weight": 700, fill: C.red });
        TX(g, 740, fy + 14, "RDT", { "font-size": 11, fill: C.teal });
        TX(g, 740, fy + 34, fx.b, { "font-size": 11, fill: C.red });
      }
      return { update: function (t) { } };
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: Across seven real-robot tasks — unseen objects, unseen scenes, instruction following, 5-shot and 1-shot skills, dexterity — RDT-1B succeeds 68.2% of the time, versus 12.2% for ACT, 1.7% for OpenVLA and 1.6% for Octo. Ablations show no single ingredient suffices: remove diffusion modeling, shrink the model, or drop pre-training and success collapses (Table 2).",
    "68.2% average success — 5.6× the next-best policy",
    function (g) {
      TX(g, 40, 124, "Seven real-robot tasks, average success rate", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var rows = [
        { n: "RDT-1B (ours)", v: 68.2, c: C.teal },
        { n: "ACT", v: 12.2, c: C.grey },
        { n: "OpenVLA", v: 1.7, c: C.grey },
        { n: "Octo", v: 1.6, c: C.grey }
      ];
      var bx = 240, bw = 620, by = 156, rh = 44;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 46, by + i * rh + 26, r.n, { "font-size": 14, "font-weight": 700, fill: r.c === C.grey ? C.sub : C.ink });
        S("rect", { x: bx, y: by + i * rh, width: bw, height: 30, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
        S("rect", { x: bx + 2, y: by + i * rh + 2, width: Math.max(bw * r.v / 100, 3), height: 26, rx: 4, fill: r.c, opacity: r.c === C.grey ? 0.7 : 0.95 }, g);
        TX(g, bx + bw * r.v / 100 + 14, by + i * rh + 22, r.v.toFixed(1) + "%", { "font-size": 14, "font-weight": 800, fill: r.c === C.grey ? C.sub : C.teal });
      }
      /* ablation mini-table */
      S("rect", { x: 46, y: 348, width: 868, height: 76, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 66, 372, "ABLATION (Table 2, success %): every ingredient matters.", { "font-size": 13, "font-weight": 800, fill: C.purple });
      TX(g, 66, 396, "unseen objects 50 · regression head 12.5 · no pre-training (scratch) 0 on unseen objects", { "font-size": 12.5, fill: C.ink });
      TX(g, 66, 414, "small model 37.5 · full RDT 50 — scale + diffusion + 1M-trajectory pre-training all contribute", { "font-size": 12.5, fill: C.ink });
      TX(g, 40, 470, "Also: 5-shot skills from 5 demos · 1-shot from a single demo · unseen rooms, objects, distractors", { "font-size": 12.5, fill: C.dim });
      return { update: function () { } };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RDT-1B: A Diffusion Foundation Model for Robot Manipulation", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al. — ICLR 2025 — 1.2B diffusion transformer pretrained on 1M+ bimanual demos, 46 robots", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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