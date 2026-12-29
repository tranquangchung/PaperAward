/* vla-jepa-eccv2026 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/vla-jepa-eccv2026.js"></script>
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

  /* ============ scene 1 - the problem: pixel-tethered latent actions ============ */
  step("Latent-action pretraining learns pixel noise, not dynamics: appearance bias, nuisance motion, and future-frame leakage.",
        "Section 1 · four failure modes", function (g) {
      S("rect", { x: 40, y: 116, width: 420, height: 210, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 144, "WHAT PIXEL OBJECTIVES LEARN", { "font-size": 12, "font-weight": 700, fill: C.red, opacity: 0 });
      var bad = ["texture, illumination, background clutter", "camera motion stronger than interaction", "future frames leaked into the learner", "multi-stage pipelines to patch the mess"];
      for (var i = 0; i < 4; i++) TX(g, 60, 178 + i * 34, "✕  " + bad[i], { "font-size": 14, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 116, width: 420, height: 210, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 144, "WHAT CONTROL ACTUALLY NEEDS", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      var good = ["how the state evolves under interaction", "object positions and contact changes", "the controllable degrees of freedom", "action-relevant transition semantics"];
      for (var j = 0; j < 4; j++) TX(g, 520, 178 + j * 34, "✓  " + good[j], { "font-size": 14, fill: C.ink, opacity: 0 });
      S("rect", { x: 40, y: 350, width: 880, height: 46, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 379, "Result: the latent action becomes a delta-frame encoder of nuisance motion — predictive, but not action-centric.", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 480, 434, "For a robot, 'action' is not a compact descriptor of pixel differences — it is how the state will evolve.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - architecture: leakage-free state prediction ============ */
  step("VLA-JEPA: the VLM sees only the present; a frozen V-JEPA2 encoder turns future frames into alignment targets.",
        "Figure 1 · model architecture", function (g) {
      var ar = arrowFn([]);
      /* three inputs */
      var ins = [["I (now) · view 1", 160], ["I (now) + instruction", 480], ["I (future) · view 1", 800]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: ins[i][1] - 85, y: 420, width: 170, height: 40, rx: 20, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, ins[i][1], 445, ins[i][0], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      /* encoders / VLA */
      S("rect", { x: 75, y: 320, width: 170, height: 58, rx: 8, fill: "#151c24", stroke: C.blue, opacity: 0 }, g);
      TX(g, 160, 344, "V-JEPA2 encoder", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 160, 364, "frozen · target states", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 380, y: 320, width: 200, height: 58, rx: 8, fill: "#151c24", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 480, 344, "VLM  (Qwen3-VL-2B)", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 364, "⟨latent⟩ ⟨action⟩ tokens", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 700, y: 320, width: 200, height: 58, rx: 8, fill: "#151c24", stroke: C.blue, opacity: 0 }, g);
      TX(g, 800, 344, "V-JEPA2 encoder", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 800, 364, "frozen · encodes future", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(160, 420, 160, 382, C.line, g);
      ar(480, 420, 480, 382, C.teal, g);
      ar(800, 420, 800, 382, C.line, g);
      /* latent action -> world model -> predicted state */
      S("rect", { x: 330, y: 220, width: 300, height: 54, rx: 8, fill: "#151c24", stroke: C.purple, opacity: 0 }, g);
      TX(g, 480, 242, "Latent world model", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 480, 262, "predicts ŝ (future latent state)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(480, 320, 480, 278, C.purple, g);
      TX(g, 500, 302, "latent action", { "font-size": 11.5, fill: C.purple, opacity: 0 });
      ar(160, 320, 330, 258, C.blue, g);
      TX(g, 196, 288, "states s", { "font-size": 11.5, fill: C.blue, opacity: 0 });
      /* alignment loss */
      S("rect", { x: 700, y: 220, width: 200, height: 54, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, opacity: 0 }, g);
      TX(g, 800, 242, "Alignment loss L", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 800, 262, "match ŝ to target state", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(800, 320, 800, 278, C.blue, g);
      ar(630, 247, 696, 247, C.red, g);
      TX(g, 480, 150, "Future frames enter ONLY through the frozen target encoder — never as VLM input.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - why no leakage matters ============ */
  step("With future frames in the input, the latent action just copies the future; VLA-JEPA forbids that shortcut by design.",
        "Section 1 · failure mode 3", function (g) {
      var ar = arrowFn([]);
      /* row A: leaking pipeline */
      TX(g, 60, 140, "PRIOR PIPELINES — future context influences the learner", { "font-size": 12, "font-weight": 700, fill: C.red, opacity: 0 });
      S("rect", { x: 60, y: 156, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 120, 183, "now", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 214, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.red, opacity: 0 }, g);
      TX(g, 120, 241, "future", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 280, y: 170, width: 170, height: 74, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 365, 200, "student", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 365, 220, "encodes 'action'", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(180, 178, 276, 196, C.line, g);
      ar(180, 236, 276, 218, C.red, g);
      TX(g, 470, 200, "✕  shortcut: the latent action", { "font-size": 13, fill: C.red, opacity: 0 });
      TX(g, 470, 222, "encodes the future itself —", { "font-size": 13, fill: C.red, opacity: 0 });
      TX(g, 470, 244, "semantically empty for control.", { "font-size": 13, fill: C.red, opacity: 0 });
      /* row B: VLA-JEPA */
      TX(g, 60, 300, "VLA-JEPA — strict input discipline", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 60, y: 316, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 120, 343, "now", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 374, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 120, 401, "future", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 280, y: 330, width: 170, height: 74, rx: 8, fill: "#151c24", stroke: C.teal, opacity: 0 }, g);
      TX(g, 365, 360, "VLM student", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 365, 380, "sees 'now' only", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(180, 338, 276, 356, C.teal, g);
      S("rect", { x: 540, y: 374, width: 150, height: 44, rx: 8, fill: "#151c24", stroke: C.blue, opacity: 0 }, g);
      TX(g, 615, 401, "target encoder", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("line", { x1: 180, y1: 396, x2: 240, y2: 396, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 240, y1: 396, x2: 240, y2: 440, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      S("line", { x1: 240, y1: 440, x2: 615, y2: 440, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      ar(615, 440, 615, 422, C.blue, g);
      TX(g, 300, 432, "targets only (dashed)", { "font-size": 11, fill: C.dim, opacity: 0 });
      TX(g, 720, 360, "✓  latent action must", { "font-size": 13, fill: C.teal, opacity: 0 });
      TX(g, 720, 382, "explain the transition —", { "font-size": 13, fill: C.teal, opacity: 0 });
      TX(g, 720, 404, "robust to camera & clutter.", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - time-causal attention ============ */
  step("Attention is bidirectional inside one step but causal across steps: a latent token never peeks at a later step.",
        "Section 3 · attention mask", function (g) {
      var steps = [160, 460], kinds = ["latent", "state"];
      for (var s = 0; s < 2; s++) {
        S("rect", { x: steps[s] - 110, y: 150, width: 220, height: 190, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, steps[s], 180, "time step t" + (s === 0 ? "0" : "1"), { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        for (var k = 0; k < 2; k++) {
          var col = k === 0 ? C.purple : C.blue;
          S("rect", { x: steps[s] - 88, y: 190 + k * 82, width: 176, height: 44, rx: 8, fill: col, "fill-opacity": 0.14, stroke: col, opacity: 0 }, g);
          TX(g, steps[s], 217 + k * 82, "⟨" + kinds[k] + "⟩ tokens (×" + (k === 0 ? "3" : "256") + ")", { "font-size": 12.5, "text-anchor": "middle", fill: col, opacity: 0 });
        }
      }
      /* bidirectional within step */
      var ar = arrowFn([]);
      ar(steps[0] - 40, 268, steps[0] - 40, 238, C.teal, g);
      ar(steps[0] + 40, 238, steps[0] + 40, 268, C.teal, g);
      TX(g, steps[0], 360, "bidirectional within the step", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* causal across steps */
      ar(steps[0] + 110, 212, steps[1] - 114, 212, C.line, g);
      ar(steps[0] + 110, 294, steps[1] - 114, 294, C.line, g);
      ar(steps[1] - 110, 253, steps[0] + 114, 253, C.red, g);
      TX(g, 310, 244, "✕", { "font-size": 18, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 310, 140, "causal across steps", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 130, y: 396, width: 700, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 424, "Each step attends only to itself + its past — the future is masked out of every prediction.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - two-stage recipe ============ */
  step("Stage I pretrains latent world modeling on 220K human videos; Stage II adds 76K robot trajectories plus tiny demos.",
        "Section 4 · training recipe", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 130, width: 420, height: 210, rx: 10, fill: "#151c24", stroke: C.purple, opacity: 0 }, g);
      TX(g, 60, 160, "STAGE I · human-video pretraining", { "font-size": 12, "font-weight": 700, fill: C.purple, opacity: 0 });
      TX(g, 60, 192, "SSv2 — 220K human videos", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var r1 = ["alignment loss only: L = β·L_WM", "latent actions from present frames", "no action labels needed", "50K iters · 8×A100"];
      for (var i = 0; i < 4; i++) TX(g, 60, 224 + i * 28, "· " + r1[i], { "font-size": 13, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 130, width: 420, height: 210, rx: 10, fill: "#151c24", stroke: C.teal, opacity: 0 }, g);
      TX(g, 520, 160, "STAGE II · robot finetuning", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 520, 192, "DROID 76K + ~2K LIBERO demos", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var r2 = ["adds action head (DiT-B, flow matching)", "L = L_FM + β·L_WM — world model kept", "120K steps sim · 20K real", "delta EE position + axis-angle"];
      for (var j = 0; j < 4; j++) TX(g, 520, 224 + j * 28, "· " + r2[j], { "font-size": 13, fill: C.sub, opacity: 0 });
      ar(460, 235, 496, 235, C.line, g);
      S("rect", { x: 40, y: 368, width: 880, height: 46, rx: 8, fill: C.blue, "fill-opacity": 0.1, stroke: C.blue, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 397, "Flow matching: a_t = (1−t)·ε + t·a₀:H — the head learns the velocity field toward the action chunk.", { "font-size": 13.5, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline results ============ */
  step("Best LIBERO average, +15 points of robustness, and the only real-world policy that re-grasps after a failed pick.",
        "Tables 1–4 · Figure 4", function (g) {
      var tiles = [
        ["97.2", "LIBERO avg (T=8)", "vs 96.1 without human video", C.teal],
        ["78.1", "LIBERO-Plus robustness", "vs 62.9 without human video", C.teal],
        ["0.70", "real-world in-domain", "π0 0.57 · π0.5 0.37", C.blue],
        ["0.47", "real-world layout OOD", "π0 0.37 · π0.5 0.27", C.blue]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225;
        S("rect", { x: x, y: 140, width: 205, height: 150, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 102, 200, tiles[i][0], { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][3], opacity: 0 });
        TX(g, x + 102, 232, tiles[i][1], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 102, 258, tiles[i][2], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 40, y: 320, width: 880, height: 52, rx: 8, fill: C.purple, "fill-opacity": 0.1, stroke: C.purple, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 342, "Human video teaches dynamics, not pixels: latent world modeling transfers to control.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 480, 362, "VLA-JEPA is the only model that re-grasps after failure (Fig. 4) — emergent recovery from latent dynamics.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 412, "Ablations: T=8 horizon optimal · human video removes appearance & nuisance-motion bias.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "VLA-JEPA: Enhancing Vision-Language-Action Model with Latent World Model", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jingwen Sun, Wenyao Zhang, Zekun Qi, et al. · USTC / SJTU / Tsinghua · ECCV 2026", { "font-size": 17, fill: C.sub });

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