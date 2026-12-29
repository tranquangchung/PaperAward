/* p0-arxiv2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/p0-arxiv2024.js"></script>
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

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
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

  /* ============ scene 1 - the problem ============ */
  step("Robot policies were trained per task and never generalized. Actions are continuous high-rate vectors — token discretization blurs precision — and no single dataset covers all robots. π0 copies the LLM recipe instead.",
        "The problem · why robot learning needed a foundation model", function (g) {
      var a = [], arrow = arrowFn(a);
      var cards = [
        ["PER-TASK POLICIES", C.red, ["Robot policies were trained", "per task on small datasets —", "every new task, robot or", "instruction meant starting over."]],
        ["ACTIONS ARE CONTINUOUS", C.red, ["Text tokens are discrete; robot", "commands are precise high-rate", "vectors. Token discretization", "blurs precision, caps speed."]],
        ["DATA IS SCATTERED", C.red, ["No single dataset covers many", "robots — states and actions have", "different shapes across 7+", "embodiments."]]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 310;
        S("rect", { x: x, y: 122, width: 260, height: 168, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 16, 152, cards[i][0], { "font-size": 13, "font-weight": 800, fill: cards[i][1], opacity: 0 });
        for (var j = 0; j < 4; j++) {
          TX(g, x + 16, 184 + j * 24, cards[i][2][j], { "font-size": 12.5, fill: C.sub, opacity: 0 });
        }
        arrow(x + 130, 290, x + 130, 332, C.dim, g);
      }
      S("rect", { x: 40, y: 340, width: 880, height: 66, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 368, "π0 copies the LLM recipe:", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 392, "pre-train on 10,000+ hours of mixed robot data  →  post-train 5–100 h per task  →  one 3.3B model", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 442, "Zero-shot on 68 tasks across 7 embodiments, follows language, fine-tunes to dexterity — laundry folding to bussing tables.", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - architecture ============ */
  step("π0 = PaliGemma (3B VLM) + a 300M action expert, 3.3B total. Images, language and proprioceptive state feed the VLM; the expert shares attention blockwise and turns noise into an H = 50 action chunk.",
        "Architecture · VLM + action expert (Figure 3)", function (g) {
      var a = [], arrow = arrowFn(a);
      var ins = [["3 camera images", 150], ["language command", 212], ["proprio state (18-d)", 274]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 50, y: ins[i][1], width: 170, height: 44, rx: 9, fill: "#1d2833", stroke: C.line, opacity: 0 }, g);
        TX(g, 135, ins[i][1] + 27, ins[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        arrow(220, ins[i][1] + 22, 288, 172 + i * 60, C.dim, g);
      }
      S("rect", { x: 296, y: 140, width: 270, height: 190, rx: 12, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, opacity: 0 }, g);
      TX(g, 431, 172, "PALIGEMMA VLM · 3B", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 431, 200, "width 2048 · depth 18", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 431, 222, "18 heads · sees images +", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 431, 240, "language + state tokens", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 431, 274, "pre-trained on web-scale V/L data", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(566, 232, 634, 232, C.purple, g);
      S("rect", { x: 642, y: 158, width: 180, height: 150, rx: 12, fill: C.purple, "fill-opacity": 0.14, stroke: C.purple, opacity: 0 }, g);
      TX(g, 732, 190, "ACTION EXPERT", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 732, 212, "300M params", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 732, 232, "width 1024 · flow", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 732, 250, "matching weights", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(822, 232, 852, 232, C.teal, g);
      S("rect", { x: 860, y: 176, width: 60, height: 112, rx: 8, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, opacity: 0 }, g);
      TX(g, 890, 226, "H=50", { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 890, 244, "chunk", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 296, y: 360, width: 526, height: 58, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 559, 384, "Blockwise attention mask:", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 559, 404, "the expert sees the VLM's tokens — the VLM never sees actions", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 40, 452, "Every robot's state and action is zero-padded to 18 dims, so one set of weights spans all 7 embodiments.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - flow matching ============ */
  step("Training: mix true chunk A with Gaussian noise ε at level τ, regress the constant velocity A − ε. Sampling: start from noise, take 10 Euler steps along the learned field — a clean 50-step chunk in 27 ms.",
        "Flow matching · noise → action in straight lines", function (g) {
      var a = [], arrow = arrowFn(a);
      TX(g, 480, 136, "Aτ = τ·A + (1−τ)·ε      target velocity  u = A − ε      loss = MSE(vθ(Aτ, o), u)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 600, opacity: 0 });
      for (var i = 0; i < 14; i++) {
        var px = 96 + (i % 5) * 16 + (i > 8 ? 8 : 0), py = 258 + ((i * 37) % 5) * 15;
        S("circle", { cx: px, cy: py, r: 2.5, fill: C.grey, opacity: 0 }, g);
      }
      TX(g, 128, 344, "Gaussian noise ε", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var cl = [[620, 214, "valid chunk 1"], [620, 306, "valid chunk 2"]];
      for (var c = 0; c < 2; c++) {
        for (var k = 0; k < 3; k++) {
          S("line", { x1: 180, y1: 280, x2: cl[c][0], y2: cl[c][1] + (k - 1) * 10, stroke: C.teal, "stroke-width": 1, "stroke-opacity": 0.25, opacity: 0 }, g);
        }
        for (var m = 0; m < 4; m++) {
          S("circle", { cx: cl[c][0] + 8 + m * 11, cy: cl[c][1] + ((m * 13) % 3 - 1) * 9, r: 3, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g);
        }
        TX(g, cl[c][0] + 26, cl[c][1] - 18, cl[c][2], { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      }
      S("line", { x1: 210, y1: 280, x2: 560, y2: 260, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      arrow(560, 260, 596, 254, C.orange, g);
      for (var t = 0; t <= 10; t++) {
        var fx = 210 + t * 35, fy = 280 - t * 2;
        S("circle", { cx: fx, cy: fy, r: 3.5, fill: C.orange, opacity: 0 }, g);
      }
      TX(g, 386, 322, "10 Euler integration steps", { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 210, 356, "τ = 0 (pure noise)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 596, 356, "τ = 1 (clean chunk)", { "font-size": 11.5, "text-anchor": "end", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 388, width: 880, height: 62, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 412, "Straight paths are the point: one denoising direction per step, so 10 steps beat hundreds — and the field is multimodal.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 434, "Different noise draws land on different valid actions — no averaging between modes.", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - data ============ */
  step("The pre-training mixture is measured in timesteps: 10,000+ hours over 7 robot configurations and 68 tasks. 903M timesteps are Physical Intelligence's own; open-source OXE, Bridge v2 and DROID add 9.1%.",
        "Data · 10,000+ hours, 7 embodiments, 68 tasks", function (g) {
      var a = [], arrow = arrowFn(a);
      TX(g, 40, 140, "TRAINING MIXTURE", { "font-size": 12, "font-weight": 800, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 156, width: 806, height: 54, rx: 8, fill: C.teal, "fill-opacity": 0.22, stroke: C.teal, opacity: 0 }, g);
      S("rect", { x: 846, y: 156, width: 74, height: 54, rx: 8, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue, opacity: 0 }, g);
      TX(g, 443, 182, "own datasets — 903M timesteps", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 443, 200, "797M dual-arm  +  106M single-arm", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 883, 188, "9.1%", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 883, 232, "OXE · Bridge v2 · DROID", { "font-size": 11.5, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var rows = [
        ["10,000+ hours · 7 robot configurations · 68 tasks", C.ink],
        ["Every robot's state/action zero-padded to 18 dims → one policy, all embodiments", C.sub],
        ["Mixture weight w ∝ n^0.43 of each task-robot pair's timestep count —", C.sub],
        ["big collections still help, but laundry-fold-scale data stops dominating", C.dim],
        ["β-sampling concentrates training on noisy timesteps: the hard part for robots", C.sub]
      ];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 40, 288 + i * 30, rows[i][0], { "font-size": 13.5, fill: rows[i][1], opacity: 0 });
      }
      S("rect", { x: 40, y: 428, width: 880, height: 44, rx: 10, fill: C.orange, "fill-opacity": 0.1, stroke: C.orange, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 455, "700k pre-training steps on the full mixture — then 5–100 h of curated data per task at post-training", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - Table I timing ============ */
  step("Table I: per-inference breakdown on an RTX 4090 — 14 ms image encoding, 32 ms observation forward pass, 27 ms for the 10 flow steps, 13 ms latency. Total: 73 ms on-board, 86 ms over Wi-Fi.",
        "Speed · Table I, RTX 4090", function (g) {
      var rows = [
        ["Image encoder", 14, C.blue],
        ["Observation forward (VLM + expert)", 32, C.purple],
        ["×10 action flow steps", 27, C.purple],
        ["Additional inference latency", 13, C.blue]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 56;
        TX(g, 40, y + 16, rows[i][0], { "font-size": 13, fill: C.sub, opacity: 0 });
        S("rect", { x: 340, y: y, width: rows[i][1] * 9, height: 22, rx: 5, fill: rows[i][2], "fill-opacity": 0.55, opacity: 0 }, g);
        TX(g, 340 + rows[i][1] * 9 + 10, y + 16, rows[i][1] + " ms", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      }
      S("line", { x1: 40, y1: 372, x2: 920, y2: 372, stroke: C.line, opacity: 0 }, g);
      TX(g, 40, 406, "TOTAL  73 ms on-board", { "font-size": 20, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 380, 406, "86 ms off-board (Wi-Fi)", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 40, 440, "A 50 Hz robot re-plans every 0.5 s — 73 ms per chunk fits with room to spare; 20 Hz robots every 0.8 s.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline results ============ */
  step("Post-training turns π0 into a dexterous worker: fine-tuning beats scratch-trained policies by up to 2×, 1 hour of data already beats baselines on Tupperware-in-microwave, and out of the box it handles 68 tasks.",
        "Results · fine-tuned dexterity (Figure 11)", function (g) {
      var tasks = ["Laundry folding (fetch → hamper → fold)", "Bussing / clearing tables", "Tupperware into microwave", "Eggs into carton", "Assembling boxes", "Stacking bowls"];
      TX(g, 40, 140, "FINE-TUNED TASKS (5–100 h EACH)", { "font-size": 12, "font-weight": 800, fill: C.dim, opacity: 0 });
      for (var i = 0; i < tasks.length; i++) {
        var y = 158 + i * 40;
        S("rect", { x: 40, y: y, width: 430, height: 32, rx: 8, fill: "#1d2833", stroke: C.line, opacity: 0 }, g);
        TX(g, 56, y + 21, tasks[i], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      var facts = [
        ["up to 2×", "vs. same-size policies trained from scratch", C.teal],
        ["1 h", "of fine-tuning data already beats baselines on Tupperware", C.blue],
        ["68 tasks", "out of the box across 7 embodiments, flat or VLM language", C.purple]
      ];
      for (var j = 0; j < 3; j++) {
        var fy = 158 + j * 84;
        S("rect", { x: 500, y: fy, width: 420, height: 70, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 518, fy + 30, facts[j][0], { "font-size": 21, "font-weight": 800, fill: facts[j][2], opacity: 0 });
        TX(g, 518, fy + 52, facts[j][1], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 424, width: 880, height: 52, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 456, "π0 — one 3.3B flow-matching VLA: noise → clean 50-step chunk in 10 steps · 73 ms · up to 50 Hz", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "π0: A Vision-Language-Action Flow Model for General Robot Control", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kevin Black, Noah Brown, Danny Driess, et al. · Physical Intelligence · arXiv 2024", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();