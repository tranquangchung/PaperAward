/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

// ---- Scene 1: blind to meters ----
step("The same 7B video model answers distance and direction questions at near-chance when it only sees frames - metric scale is simply not in the pixels it reads.", "", function (g) {
  var y0 = 440, sc = 3.0;
  var groups = [
    { x: 220, name: "Absolute distance", a: 14.0, b: 49.4 },
    { x: 500, name: "Room size", a: 24.2, b: 67.1 },
    { x: 780, name: "Relative direction", a: 42.4, b: 80.5 }
  ];
  S("line", { x1: 80, y1: y0, x2: 900, y2: y0, stroke: C.line }, g);
  for (var i = 0; i < groups.length; i++) {
    var gr = groups[i];
    var h1 = gr.a * sc, h2 = gr.b * sc;
    S("rect", { x: gr.x - 62, y: y0 - h1, width: 56, height: h1, rx: 4, fill: C.red, opacity: 0.8 }, g);
    S("rect", { x: gr.x + 6, y: y0 - h2, width: 56, height: h2, rx: 4, fill: C.teal }, g);
    TX(g, gr.x - 34, y0 - h1 - 10, gr.a.toFixed(1), { "font-size": 20, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, gr.x + 34, y0 - h2 - 10, gr.b.toFixed(1), { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, gr.x, y0 + 30, gr.name, { "font-size": 18, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g, 80, 136, "VSI-Bench subtask accuracy (%)", { "font-size": 19, "font-weight": 700, fill: C.ink });
  bullets(g, 80, 170, ["Same 7B backbone. The only difference:", "what tokens the model gets to see."], C.sub, 16, 24);
  S("rect", { x: 560, y: 118, width: 18, height: 18, rx: 4, fill: C.red, opacity: 0.8 }, g);
  TX(g, 586, 132, "LLaVA-NeXT-Video-7B (frames only)", { "font-size": 16, fill: C.sub });
  S("rect", { x: 560, y: 148, width: 18, height: 18, rx: 4, fill: C.teal }, g);
  TX(g, 586, 162, "VLM-3R-7B (frames + 3D tokens)", { "font-size": 16, fill: C.sub });
});

// ---- Scene 2: two frozen encoders, two token streams ----
step("Both encoders stay frozen: a CLIP-style visual encoder supplies appearance tokens, while CUT3R supplies metric 3D points and camera view tokens.", "", function (g) {
  panel(g, 40, 210, 140, 130, "Video frames", C.ink);
  TX(g, 110, 290, "resized to", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 110, 308, "432 x 432", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  panel(g, 230, 130, 220, 84, "Visual encoder", C.ink);
  TX(g, 340, 190, "frozen, CLIP-style", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  panel(g, 230, 330, 220, 96, "CUT3R encoder", C.ink);
  TX(g, 340, 396, "frozen - metric depth,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 340, 414, "camera pose", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 180, 250, 230, 190, C.dim);
  arrow(g, 180, 300, 230, 360, C.dim);
  panel(g, 490, 140, 200, 64, "Appearance tokens", C.blue);
  panel(g, 490, 330, 200, 96, "3D + view tokens", C.teal);
  TX(g, 590, 396, "metric point maps,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 590, 414, "where the camera was", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 450, 172, 490, 172, C.blue);
  arrow(g, 450, 378, 490, 378, C.teal);
  panel(g, 740, 220, 120, 110, "Concat", C.purple);
  TX(g, 800, 300, "one token", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 800, 318, "stream", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 690, 172, 770, 230, C.purple);
  arrow(g, 690, 378, 770, 320, C.purple);
  bullets(g, 60, 452, ["Nothing here is trained: geometry comes pre-built, frozen end to end."], C.sub, 15, 22);
});

// ---- Scene 3: one attention block injects geometry ----
step("A single cross-attention block lets every LLM hidden state query the 3D token stream, and a residual path adds the retrieved geometry back without touching language ability.", "", function (g) {
  panel(g, 50, 150, 230, 64, "LLM hidden states", C.orange);
  panel(g, 50, 340, 230, 64, "Fused 3D tokens", C.teal);
  panel(g, 330, 200, 270, 150, "Cross-attention", C.purple);
  TX(g, 465, 262, "every hidden state asks:", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g, 465, 284, "what do the 3D points", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g, 465, 306, "say about this?", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 280, 182, 330, 230, C.orange);
  TX(g, 292, 204, "queries", { "font-size": 13, fill: C.orange });
  arrow(g, 280, 372, 330, 320, C.teal);
  TX(g, 288, 356, "keys, values", { "font-size": 13, fill: C.teal });
  S("circle", { cx: 675, cy: 275, r: 24, fill: C.panel, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 675, 283, "+", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  arrow(g, 600, 275, 649, 275, C.purple);
  arrow(g, 699, 275, 750, 275, C.teal);
  panel(g, 750, 243, 160, 64, "Next layer", C.ink);
  bullets(g, 80, 440, ["Residual add keeps the language model intact -", "only a LoRA adapter (rank 128) is trained."], C.sub, 15, 22);
});// ---- Scene 4: 200K QA pairs, curated automatically ----
step("Training data is generated, not crawled: 3D scene graphs from ScanNet, ScanNet++ and ARKitScenes are turned into templated question-answer pairs automatically.", "", function (g) {
  var flow = [
    { x: 60, t: "3D scene graphs", s: "from reconstructed scenes" },
    { x: 370, t: "QA templates", s: "distance, size, direction..." },
    { x: 680, t: "200K+ QA pairs", s: "verified against geometry" }
  ];
  for (var i = 0; i < flow.length; i++) {
    var f = flow[i];
    panel(g, f.x, 130, 230, 84, f.t, i === 2 ? C.teal : C.ink);
    TX(g, f.x + 115, 190, f.s, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    if (i < 2) arrow(g, f.x + 230, 172, f.x + 310, 172, C.dim);
  }
  var cards = [
    { x: 60, n: "4,225", s: "route-planning items", d: "rendered in Habitat", c: C.orange },
    { x: 300, n: "3 sources", s: "ScanNet, ScanNet++,", d: "ARKitScenes", c: C.blue },
    { x: 540, n: "1 epoch", s: "LoRA rank 128,", d: "trained on H200", c: C.purple },
    { x: 780, n: "frozen", s: "encoders untouched", d: "only adapter trained", c: C.teal }
  ];
  for (var j = 0; j < cards.length; j++) {
    var cd = cards[j];
    S("rect", { x: cd.x, y: 260, width: 160, height: 130, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, cd.x + 80, 305, cd.n, { "font-size": 24, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
    TX(g, cd.x + 80, 333, cd.s, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, cd.x + 80, 351, cd.d, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  }
  bullets(g, 60, 440, ["Questions ask what frames alone cannot answer:", "how many meters, which direction, how far apart."], C.sub, 15, 22);
});

// ---- Scene 5: the temporal gap on VSTI-Bench ----
step("VSTI-Bench asks about camera motion over time - 138.6K questions. No existing model clears 43 percent; humans sit at 77.", "", function (g) {
  var y0 = 430, sc = 3.6;
  var bars = [
    { x: 140, v: 38.2, n1: "GPT-4o", n2: "", c: C.dim },
    { x: 300, v: 40.0, n1: "LLaVA-NeXT-Video", n2: "-7B", c: C.dim },
    { x: 460, v: 42.4, n1: "Gemini-2.5 Pro", n2: "", c: C.dim },
    { x: 630, v: 58.8, n1: "VLM-3R-7B", n2: "", c: C.teal },
    { x: 800, v: 77.0, n1: "Human", n2: "", c: C.blue }
  ];
  S("line", { x1: 60, y1: y0, x2: 910, y2: y0, stroke: C.line }, g);
  for (var i = 0; i < bars.length; i++) {
    var b = bars[i], h = b.v * sc;
    S("rect", { x: b.x - 40, y: y0 - h, width: 80, height: h, rx: 5, fill: b.c, opacity: b.c === C.dim ? 0.75 : 0.95 }, g);
    TX(g, b.x, y0 - h - 12, b.v.toFixed(1), { "font-size": 21, "font-weight": 700, fill: b.c === C.dim ? C.sub : b.c, "text-anchor": "middle" });
    TX(g, b.x, y0 + 28, b.n1, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    if (b.n2) TX(g, b.x, y0 + 48, b.n2, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g, 60, 136, "VSTI-Bench average accuracy (%)", { "font-size": 19, "font-weight": 700, fill: C.ink });
  TX(g, 60, 168, "138.6K camera-motion questions over video", { "font-size": 15, fill: C.sub });
});

// ---- Scene 6: headline - 60.9 tops VSI-Bench ----
step("On VSI-Bench the 7B model with 3D tokens reaches 60.9 average - above Gemini-2.5 Pro and nearly double GPT-4o, with 3D tokens alone worth 2.8 points in ablation.", "", function (g) {
  var y0 = 420, sc = 4.2;
  var bars = [
    { x: 115, v: 34.0, n1: "GPT-4o", n2: "", c: C.dim },
    { x: 250, v: 35.6, n1: "LLaVA-Video", n2: "-7B", c: C.dim },
    { x: 385, v: 47.3, n1: "VG-LLM-4B", n2: "", c: C.dim },
    { x: 520, v: 51.5, n1: "Gemini-2.5", n2: "Pro", c: C.dim },
    { x: 655, v: 57.7, n1: "ft LLaVA-Video", n2: "-7B", c: C.orange },
    { x: 810, v: 60.9, n1: "VLM-3R-7B", n2: "", c: C.teal }
  ];
  S("line", { x1: 55, y1: y0, x2: 915, y2: y0, stroke: C.line }, g);
  for (var i = 0; i < bars.length; i++) {
    var b = bars[i], h = b.v * sc;
    S("rect", { x: b.x - 42, y: y0 - h, width: 84, height: h, rx: 5, fill: b.c, opacity: b.c === C.dim ? 0.7 : 0.95 }, g);
    TX(g, b.x, y0 - h - 12, b.v.toFixed(1), { "font-size": 20, "font-weight": 800, fill: b.c === C.dim ? C.sub : b.c, "text-anchor": "middle" });
    TX(g, b.x, y0 + 28, b.n1, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    if (b.n2) TX(g, b.x, y0 + 46, b.n2, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g, 55, 132, "VSI-Bench average accuracy (%) - 7B class", { "font-size": 19, "font-weight": 700, fill: C.ink });
  TX(g, 55, 162, "Ablation: 60.9 full, 59.5 w/o spatial, 59.1 w/o view, 58.1 plain 2D-2D tokens", { "font-size": 14, fill: C.sub });
});  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Why video LMMs are blind to meters", "Two frozen encoders, two token streams", "One attention block injects geometry", "200K QA pairs, curated automatically", "The temporal gap on VSTI-Bench", "60.9 tops VSI-Bench"][cur];;
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  VLM-3R: Vision-Language Models Augmented with Instruction-Aligned 3D Reconstruction (Fan et al.; CVPR 2026)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();