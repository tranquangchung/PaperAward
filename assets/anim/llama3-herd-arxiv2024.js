/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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

  /* ============ scene 1 - the herd: what got published ============ */
  step("Meta released the 8B, 70B, and 405B models and a long report on how they were built: scaling laws, data filters, and training decisions.",
       "Sec 1–2 · General Overview", function (g) {
      var stats = [["405B", "parameters (flagship)", C.teal], ["15.6T", "pre-training tokens", C.blue], ["3.8×10²⁵", "FLOPs of compute", C.purple], ["16K", "H100 GPUs (of 24K)", C.orange]];
      for (var i = 0; i < 4; i++) {
        var bx = 40 + i * 222;
        S("rect", { x: bx, y: 118, width: 202, height: 84, rx: 10, fill: "#151c24", stroke: stats[i][2], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, bx + 101, 152, stats[i][0], { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: stats[i][2], opacity: 0 });
        TX(g, bx + 101, 180, stats[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 222, width: 560, height: 128, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 252, "Architecture — deliberately conventional", { "font-size": 14.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 60, 280, "Dense decoder-only Transformer (no MoE — chosen for stability)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 302, "126 layers · dim 16,384 · 128 heads · only 8 KV heads (GQA)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 324, "SwiGLU · RoPE θ=500,000 · vocab 128,256 (3.94 chars/token)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 620, y: 222, width: 300, height: 128, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 770, 252, "The herd", { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 770, 282, "8B · 70B · 405B", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 770, 306, "base + instruct models", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 770, 328, "+ Llama Guard 3", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 372, width: 880, height: 46, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 401, "Published: scaling laws, data filters, LR recipe, 4D parallelism, and a 54-day reliability log.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - scaling laws pick the size ============ */
  step("Before spending the budget, IsoFLOPs proxies (40M–16B params, 6×10¹⁸–10²² FLOPs) traced loss-vs-tokens parabolas; their minimums follow a power law that extrapolates to the flagship.",
       "Sec 5 · Figs 2–3", function (g) {
      var ar = arrowFn([]);
      S("line", { x1: 80, y1: 140, x2: 80, y2: 370, stroke: C.line, opacity: 0 }, g);
      S("line", { x1: 80, y1: 370, x2: 450, y2: 370, stroke: C.line, opacity: 0 }, g);
      TX(g, 62, 150, "loss", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 300, 392, "training tokens →", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var parab = [["M 100 170 Q 170 340 240 170", 170, 255, "6×10¹⁸", C.blue], ["M 160 175 Q 260 335 360 175", 260, 250, "10²⁰", C.purple], ["M 240 185 Q 340 325 440 185", 340, 250, "10²²", C.orange]];
      for (var i = 0; i < 3; i++) {
        S("path", { d: parab[i][0], fill: "none", stroke: parab[i][4], "stroke-width": 2, opacity: 0 }, g);
        S("circle", { cx: parab[i][1], cy: parab[i][2], r: 5, fill: parab[i][4], opacity: 0 }, g);
        TX(g, parab[i][1], parab[i][2] + 22, parab[i][3], { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: parab[i][4], opacity: 0 });
      }
      TX(g, 265, 130, "IsoFLOPs curves — each minimum = compute-optimal", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(455, 250, 545, 285, C.dim, g);
      S("line", { x1: 560, y1: 340, x2: 850, y2: 175, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var pts = [[600, 318], [670, 279], [740, 240], [810, 201]];
      for (var j = 0; j < 4; j++) S("circle", { cx: pts[j][0], cy: pts[j][1], r: 4.5, fill: C.teal, opacity: 0 }, g);
      TX(g, 705, 152, "N⋆(C) = A·Cᵅ", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 705, 372, "(α, A) = (0.53, 0.29) — fit on the proxy minimums", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("line", { x1: 850, y1: 175, x2: 895, y2: 150, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      S("rect", { x: 545, y: 392, width: 390, height: 42, rx: 8, fill: C.orange, "fill-opacity": 0.13, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 740, 418, "→ at 3.8×10²⁵ FLOPs: predicts 402B / 16.55T tokens", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 480, 462, "Minimums are flat near the bottom — so Meta shipped 405B params on 15.6T tokens.", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - data: curate 15.6T tokens ============ */
  step("The corpus is web text run through three dedup levels, heuristic filters, and learned quality classifiers — then a data mix picked by proxy models, with annealing as the quality probe.",
       "Sec 3 · Pre-Training Data", function (g) {
      var ar = arrowFn([]);
      var funnel = [["raw web crawl", C.dim], ["dedup: URL · MinHash docs · lines (>6 per 30M docs)", C.blue], ["heuristics: n-gram duplication · dirty words · KL divergence", C.purple], ["classifiers: fastText wiki-referenced + DistilRoberta quality", C.orange], ["remove PII & adult content · strip markdown", C.teal]];
      for (var i = 0; i < 5; i++) {
        var by = 118 + i * 64;
        S("rect", { x: 40, y: by, width: 430, height: 48, rx: 8, fill: "#151c24", stroke: funnel[i][1], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, 255, by + 29, funnel[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 4) ar(255, by + 50, 255, by + 62, C.dim, g);
      }
      TX(g, 700, 130, "Final mix — ~15.6T tokens", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var mix = [["general knowledge", 50, C.teal], ["math & reasoning", 25, C.blue], ["code", 17, C.purple], ["multilingual", 8, C.orange]];
      for (var j = 0; j < 4; j++) {
        var my = 158 + j * 56;
        TX(g, 560, my + 17, mix[j][0], { "font-size": 12, fill: C.sub, "text-anchor": "end", opacity: 0 });
        var w = mix[j][1] / 50 * 250;
        S("rect", { x: 575, y: my, width: w, height: 26, rx: 5, fill: mix[j][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, 575 + w + 10, my + 18, mix[j][1] + "%", { "font-size": 13, "font-weight": 800, fill: mix[j][2], opacity: 0 });
      }
      S("rect", { x: 530, y: 392, width: 390, height: 62, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 725, 414, "Annealing probe: upscaled high-quality code/math", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 725, 436, "8B: GSM8K +24.0% · MATH +6.4%  (405B: negligible)", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 255, 468, "Mix chosen by training small proxies on candidate mixes and extrapolating.", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - infrastructure: 4D parallelism on 16K H100s ============ */
  step("One model spans up to 16,384 H100s: every GPU gets a 4-index address [TP, CP, PP, DP]. The run held 38–43% MFU through 466 interruptions in 54 days.",
       "Sec 6 · Fig 5 · Table 5", function (g) {
      var ar = arrowFn([]);
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var id = r * 4 + c;
          var fill = "#1a232e", stroke = C.line;
          if (id === 0) { fill = C.teal; stroke = C.teal; }
          if (id === 1) stroke = C.blue;
          if (id === 2) stroke = C.purple;
          if (id === 4) stroke = C.orange;
          if (id === 8) stroke = C.red;
          S("rect", { x: 60 + c * 56, y: 130 + r * 56, width: 44, height: 44, rx: 6, fill: fill, "fill-opacity": id === 0 ? 0.9 : 1, stroke: stroke, "stroke-width": id === 0 ? 0 : 2, opacity: 0 }, g);
          TX(g, 82 + c * 56, 157 + r * 56, "G" + id, { "font-size": 11, "text-anchor": "middle", fill: id === 0 ? "#0e1217" : C.sub, opacity: 0 });
        }
      }
      ar(108, 152, 154, 152, C.blue, g);
      TX(g, 60, 374, "GPU0's partners:  G1 = TP · G2 = CP · G4 = PP · G8 = DP (FSDP)", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 396, "Each parallelism dimension forms its own communication group — 4D parallelism.", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var rows = [["MFU (BF16)", "38–43%  —  43% at 8K GPUs, 41% at 16K", C.teal], ["Interruptions, 54-day snapshot", "466 = 47 planned + 419 unexpected", C.orange], ["Cause of unexpected stops", "~78% confirmed / suspected hardware", C.red], ["Handling", "automated restarts — no manual fixes", C.blue]];
      for (var i = 0; i < 4; i++) {
        var ry = 130 + i * 66;
        S("rect", { x: 480, y: ry, width: 440, height: 52, rx: 8, fill: "#151c24", stroke: rows[i][2], "stroke-opacity": 0.45, opacity: 0 }, g);
        TX(g, 500, ry + 21, rows[i][0], { "font-size": 11.5, fill: C.dim, opacity: 0 });
        TX(g, 500, ry + 41, rows[i][1], { "font-size": 13, "font-weight": 700, fill: rows[i][2], opacity: 0 });
      }
      S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 452, "Up to 16,384 of 24,000 available H100s — 700W TDP, 80GB HBM3 each.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - recipe & post-training: simple on purpose ============ */
  step("The pre-training recipe is mundane on purpose — cosine LR, ramped batches, six context extensions to 128K. Post-training repeats one simple loop six times.",
       "Sec 7–8 · Fig 7", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 118, width: 400, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 148, "Pre-training recipe (405B)", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 });
      var rec = ["AdamW · peak LR 8×10⁻⁵ · 8,000-step warmup", "cosine decay → 8×10⁻⁷ over 1,200,000 steps", "batch ramp: 4M → 8M → 16M tokens", "context: 8K → 128K in 6 increments (~800B tokens)", "gates: short-context recovery + perfect", "needle-in-a-haystack at every step", "last 40M tokens annealed · checkpoints averaged"];
      for (var i = 0; i < 7; i++) TX(g, 60, 180 + i * 26, "· " + rec[i], { "font-size": 12, fill: C.sub, opacity: 0 });
      var loop = [["best checkpoint", C.teal], ["rejection sampling  K=10–30 / prompt", C.blue], ["reward model ranks outputs", C.purple], ["SFT on the winners", C.orange], ["DPO on human preferences", C.red]];
      for (var j = 0; j < 5; j++) {
        var ly = 122 + j * 58;
        S("rect", { x: 520, y: ly, width: 400, height: 44, rx: 8, fill: "#151c24", stroke: loop[j][1], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, 720, ly + 27, loop[j][0], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: loop[j][1], opacity: 0 });
        if (j < 4) ar(720, ly + 46, 720, ly + 56, C.dim, g);
      }
      S("path", { d: "M 920 144 Q 950 260 922 388", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      ar(924, 380, 926, 150, C.teal, g);
      TX(g, 720, 412, "× 6 rounds — each with fresh annotations + synthetic data", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 452, "Chose simple and stable over complex RL — PagedAttention gave >2× sampling throughput.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("The 405B lands at GPT-4 class: best GSM8K in Table 2, within ~3 points of the top on MMLU, and on par with GPT-4 in blind human evaluation — as an open model.",
       "Table 2 · Fig 17", function (g) {
      var groups = [["MMLU (5-shot)", 84, 7, [["Claude 3.5 Sonnet", 89.9, C.purple], ["GPT-4o", 89.1, C.blue], ["Llama 3 405B", 87.3, C.teal], ["GPT-4 (0125)", 85.1, C.dim]]],
                    ["GSM8K", 93, 5, [["Llama 3 405B", 96.8, C.teal], ["Claude 3.5 Sonnet", 96.4, C.purple], ["GPT-4o", 96.1, C.blue], ["GPT-4 (0125)", 94.2, C.dim]]]];
      for (var k = 0; k < 2; k++) {
        var gx = 40 + k * 460;
        TX(g, gx + 200, 128, groups[k][0] + "  (Table 2)", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        for (var i = 0; i < 4; i++) {
          var by = 148 + i * 56;
          var row = groups[k][3][i];
          var w = (row[1] - groups[k][1]) / groups[k][2] * 250;
          S("rect", { x: gx + 130, y: by, width: Math.max(24, w), height: 30, rx: 6, fill: row[2], "fill-opacity": row[2] === C.teal ? 0.85 : 0.5, opacity: 0 }, g);
          TX(g, gx + 122, by + 20, row[0], { "font-size": 11.5, fill: row[2] === C.dim ? C.dim : C.sub, "text-anchor": "end", opacity: 0 });
          TX(g, gx + 130 + Math.max(24, w) + 10, by + 20, String(row[1]), { "font-size": 13, "font-weight": 800, fill: row[2], opacity: 0 });
        }
      }
      S("rect", { x: 40, y: 380, width: 880, height: 40, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 405, "Human eval (Fig 17): ≈ GPT-4 (0125) overall · beats it on multiturn reasoning & coding · trails on multilingual · mixed vs GPT-4o / Claude.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 458, "The best-performing openly available model, per the paper.", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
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
    TX(svg, 40, 54, "The Llama 3 Herd of Models", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Llama Team, AI @ Meta · arXiv 2407.21783 · July 2024", { "font-size": 17, fill: C.sub });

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