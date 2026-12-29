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

// Scene 1: the problem + the bet
step("Why editing a real photo was hard", "Imagic's answer: edit the text embedding, not the pixels.", function (g) {
  panel(g, 60, 80, 400, 210, "existing routes all fail", C.red);
  bullets(g, 80, 130, [
    "SDEdit: add noise, re-denoise -",
    "identity and details erode; no big pose changes",
    "DDIB: DDIM-invert the real image -",
    "inversion of photos behaves poorly",
    "Text2LIVE: tune cross-attention -",
    "still cannot apply strong semantic edits"
  ], C.sub, 14, 26);
  panel(g, 500, 80, 400, 210, "Imagic's bet", C.teal);
  bullets(g, 520, 130, [
    "a text-to-image model maps text embeddings",
    "to images - so find the embedding of this",
    "photo, then move it toward the target prompt",
    "",
    "one real image, free-form text,",
    "no masks, no paired data, no retraining"
  ], C.sub, 14, 26);
  S("rect", { x: 60, y: 320, width: 840, height: 64, rx: 10, fill: C.panel }, g);
  TX(g, 480, 346, "input: one photo of a dog  +  target text \"A sitting dog\"", { fill: C.ink, "font-size": 16, "text-anchor": "middle" });
  TX(g, 480, 372, "output: the same dog, sitting - background, breed, and lighting kept", { fill: C.teal, "font-size": 16, "text-anchor": "middle" });
});

// Scene 2: the three-stage recipe
step("The recipe: three stages", "Everything after stage 1 is just continuing pre-training.", function (g) {
  function box(x, w, t1, t2, col) {
    S("rect", { x: x, y: 110, width: w, height: 120, rx: 10, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, 150, t1, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + w / 2, 182, t2, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  box(60, 250, "1  optimize e", "model frozen, ~100-1000 steps", C.blue);
  arrow(g, 315, 170, 345, 170, C.line);
  box(350, 250, "2  fine-tune model", "e_opt fixed, 1500 steps", C.purple);
  arrow(g, 605, 170, 635, 170, C.line);
  box(640, 260, "3  interpolate + generate", "e_bar = eta*e_tgt+(1-eta)*e_opt", C.teal);
  TX(g, 480, 280, "stage 1 finds  e_opt  (an embedding that regenerates this photo)", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 306, "stage 2 makes the model reproduce the photo EXACTLY at e_opt", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 332, "stage 3 is a straight line in embedding space - one dial, eta", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  S("rect", { x: 60, y: 370, width: 840, height: 58, rx: 10, fill: C.panel }, g);
  TX(g, 480, 394, "cost per image: ~8 min on 2 TPUv4 chips (Imagen) or ~7 min on 1 A100 (Stable Diffusion)", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 416, "same recipe, both backbones - the formulation is model-agnostic", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 3: one loss, two knobs
step("One loss, two knobs", "Equation 2 is just pre-training's own objective, aimed at one image.", function (g) {
  TX(g, 480, 130, "L(x, e, theta) = E || eps - f_theta(x_t, t, e) ||^2", { fill: C.ink, "font-size": 24, "font-weight": 700, "text-anchor": "middle" });
  TX(g, 480, 160, "x_t is built from the INPUT IMAGE (Eq. 1), not from noise", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  function card(x, col, t1, l1, l2) {
    S("rect", { x: x, y: 195, width: 265, height: 150, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 230, t1, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 266, l1, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(g, x + 132, 290, l2, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  card(75, C.blue, "gradient on e", "theta frozen; 100 steps (lr 1e-3)", "or 1000 steps (SD, lr 2e-3)");
  card(348, C.purple, "gradient on theta", "e_opt frozen; 1500 steps", "the model memorizes the photo");
  card(620, C.teal, "stop early on purpose", "keep e_opt near e_tgt", "so interpolation stays meaningful");
  S("rect", { x: 60, y: 375, width: 840, height: 55, rx: 10, fill: C.panel }, g);
  TX(g, 480, 398, "stage 1 fits the embedding to the photo; stage 2 fits the weights to the photo.", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 420, "Both are the same denoising loss - only the variable receiving the gradient changes.", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
});// Scene 4: the eta dial
step("The edit is one dial", "eta trades input fidelity against edit strength (Fig. 9).", function (g) {
  var x0 = 180, w = 600, y = 200;
  S("rect", { x: x0, y: y, width: w, height: 16, rx: 8, fill: C.line }, g);
  var bx = x0 + w * 0.6, bw = w * 0.2;
  S("rect", { x: bx, y: y - 6, width: bw, height: 28, rx: 8, fill: C.teal, opacity: 0.55 }, g);
  [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (v) {
    var xx = x0 + w * v;
    S("line", { x1: xx, y1: y + 22, x2: xx, y2: y + 30, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, xx, y + 50, v.toFixed(1), { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  });
  TX(g, x0, 160, "eta = 0: the original photo", { fill: C.blue, "font-size": 15 });
  TX(g, x0 + w, 160, "eta = 1: a fresh \"A sitting dog\"", { fill: C.purple, "font-size": 15, "text-anchor": "end" });
  TX(g, bx + bw / 2, y - 18, "sweet spot 0.6 - 0.8", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  bullets(g, 180, 300, [
    "below 0.4: outputs are almost identical to the input",
    "in [0.6, 0.8]: CLIP text alignment rises while fidelity holds",
    "beyond: stronger edits, and the input starts to be lost"
  ], C.sub, 14, 26);
  S("rect", { x: 60, y: 400, width: 840, height: 55, rx: 10, fill: C.panel }, g);
  TX(g, 480, 422, "averaged over 150 image-text pairs; fine-tuning is what makes eta = 0 replay the input", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 443, "without it (Fig. 7, top row) reconstruction fails and details vanish as eta grows", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 5: the evidence
step("How well does it work?", "A benchmark and 9213 human judgments say: very.", function (g) {
  TX(g, 60, 110, "TEdBench user study - 2AFC, Amazon Mechanical Turk", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  function pref(y, lab, v, col) {
    var x0 = 340, wMax = 380;
    TX(g, 320, y + 17, lab, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
    var w = wMax * v / 100;
    S("rect", { x: x0, y: y, width: w, height: 24, rx: 5, fill: col, opacity: 0.8 }, g);
    TX(g, x0 + w + 10, y + 17, v + "%", { fill: C.ink, "font-size": 14, "font-weight": 700 });
  }
  pref(130, "vs SDEdit", 71, C.blue);
  pref(170, "vs DDIB", 84, C.blue);
  pref(210, "vs Text2LIVE", 92, C.blue);
  TX(g, 60, 252, "Imagic preference rates read off Fig. 8 (paper text: \"more than 70%\" vs all baselines); bar lengths show approximate rates.", { fill: C.dim, "font-size": 12 });
  function stat(x, big, small, col) {
    S("rect", { x: x, y: 290, width: 265, height: 96, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 330, big, { fill: col, "font-size": 24, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 362, small, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  stat(75, "9213", "user-study answers", C.ink);
  stat(348, "> 70%", "preference vs every baseline", C.teal);
  stat(620, "2 backbones", "Imagen and Stable Diffusion", C.purple);
  S("rect", { x: 60, y: 410, width: 840, height: 50, rx: 10, fill: C.panel }, g);
  TX(g, 480, 432, "ablations: fine-tuning is essential (Fig. 7);", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 452, "more than 100 embedding-optimization steps add little value (Fig. 14)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 6: headline
step("A vector is the editing interface", "No masks. No inversion. No pixel-space tricks.", function (g) {
  function stat(x, big, small, col) {
    S("rect", { x: x, y: 110, width: 265, height: 100, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 152, big, { fill: col, "font-size": 26, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 186, small, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  stat(75, "> 70%", "human preference vs 3 baselines", C.teal);
  stat(348, "3 stages", "optimize, fine-tune, interpolate", C.blue);
  stat(620, "~7 min", "per image on one A100", C.purple);
  bullets(g, 120, 260, [
    "the text embedding became an editing interface:",
    "find the vector of the photo, walk it toward the prompt",
    "fine-tuning the model at e_opt keeps the walk faithful",
    "TEdBench showed editing quality needs human judgment",
    "the recipe reproduced on Imagen and Stable Diffusion alike"
  ], C.sub, 15, 28);
  S("rect", { x: 60, y: 415, width: 840, height: 55, rx: 10, fill: C.panel }, g);
  TX(g, 480, 437, "Imagic: edit one real image by moving a vector -", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 459, "\"A sitting dog\" turns your dog into a sitting dog, still your dog.", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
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
      headTx.textContent = ["The editing problem: text prompts, real photos", "Imagic in three stages", "One objective, two gradients", "The edit is one dial: eta", "How well does it work?", "A vector is the editing interface"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Imagic: Text-Based Real Image Editing with Diffusion Models (Kawar et al.; CVPR 2022)";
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