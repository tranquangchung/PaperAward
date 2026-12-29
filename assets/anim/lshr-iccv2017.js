/* LSR: Low-shot Visual Recognition by Shrinking and Hallucinating Features (Hariharan, Girshick, ICCV 2017) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lshr-iccv2017.js"></script>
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
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- Scene 1: a deployed model meets a novel class ---------- */
  step("A deployed ImageNet model meets a brand-new category with a single photo - the classifier memorizes the one example.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Deployed recognition model");
    bullets(g, 62, 175, [
      "Trained on ImageNet: 1000 classes",
      "Shipped to users who meet NEW categories",
      "Novel classes arrive with very few examples",
      "n = 1, 2, 5, 10, or 20 images per class",
      "Fine-tuning is expensive and forgets old classes"
    ], C.sub, 15, 32);
    S("rect", { x: 66, y: 340, width: 170, height: 46, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 84, 368, "frozen features phi", { "font-size": 14, fill: C.sub });
    arrow(g, 242, 363, 272, 363);
    S("rect", { x: 276, y: 340, width: 150, height: 46, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 294, 368, "linear classifier", { "font-size": 14, fill: C.sub });

    panel(g, 490, 110, 430, 360, "One photo is not enough", C.red);
    /* one novel-class photo */
    S("rect", { x: 512, y: 165, width: 110, height: 84, rx: 8, fill: C.bg, stroke: C.line }, g);
    S("ellipse", { cx: 567, cy: 200, rx: 26, ry: 17, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("circle", { cx: 590, cy: 192, r: 5, fill: C.teal }, g);
    S("line", { x1: 541, y1: 205, x2: 522, y2: 186, stroke: C.teal, "stroke-width": 2 }, g);
    S("line", { x1: 530, y1: 228, x2: 604, y2: 228, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 524, 268, "novel class: 1 example", { "font-size": 14, fill: C.sub });
    arrow(g, 636, 205, 668, 205);
    bullets(g, 676, 180, [
      "\"A macaw is perched,", " side-on, on a branch\"",
      "pose and background", "memorized as identity"
    ], C.sub, 14, 24);
    TX(g, 512, 330, "Result (frozen ResNet-10, n=1):", { "font-size": 15, fill: C.ink });
    TX(g, 512, 368, "top-5 on novel classes:", { "font-size": 15, fill: C.sub });
    TX(g, 512, 412, "14.1%", { "font-size": 34, "font-weight": 800, fill: C.red });
    TX(g, 648, 412, "vs 32.8% with the full recipe", { "font-size": 15, fill: C.sub });
  });

  /* ---------- Scene 2: a benchmark that mimics deployment ---------- */
  step("The paper benchmarks deployment itself: train on 389 base classes, then absorb 611 novel classes from 1-20 examples each.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Phase 1: representation learning");
    S("rect", { x: 70, y: 165, width: 170, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 88, 186, "ImageNet1k", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 88, 206, "1000 classes", { "font-size": 13, fill: C.sub });
    arrow(g, 246, 191, 278, 191);
    S("rect", { x: 282, y: 165, width: 160, height: 52, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 296, 186, "389 base classes", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 296, 206, "abundant images", { "font-size": 13, fill: C.sub });
    bullets(g, 62, 258, [
      "Train the feature extractor phi on base classes only",
      "Then FREEZE phi - novel classes never touch it",
      "CV split: 193 base + 300 novel for tuning",
      "Final split: 196 base + 311 novel for results"
    ], C.sub, 15, 30);

    panel(g, 490, 110, 430, 360, "Phase 2: low-shot learning");
    S("rect", { x: 512, y: 165, width: 160, height: 52, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 526, 186, "611 novel classes", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 526, 206, "only n examples each", { "font-size": 13, fill: C.sub });
    bullets(g, 512, 252, [
      "n in {1, 2, 5, 10, 20} per novel class",
      "5 independent draws -> mean +/- std",
      "Fit a LINEAR classifier on novel examples",
      "Score novel-only AND base+novel together",
      "Deployment view: old classes must not regress"
    ], C.sub, 15, 30);
    /* n grid */
    var nx = [512, 560, 608, 656, 704];
    var nv = ["n=1", "n=2", "n=5", "n=10", "n=20"];
    for (var i = 0; i < 5; i++) {
      S("rect", { x: nx[i], y: 412, width: 42, height: 28, rx: 6, fill: C.bg, stroke: C.line }, g);
      TX(g, nx[i] + 6, 431, nv[i], { "font-size": 12, fill: C.sub });
    }
    TX(g, 762, 431, "x 5 trials", { "font-size": 13, fill: C.dim });
  });

  /* ---------- Scene 3: SGM - regularize what the features encode ---------- */
  step("SGM shrinks feature norms: it penalizes exactly what a data-starved classifier could encode, turning into an L2-style regularizer.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Small-set objective");
    TX(g, 62, 175, "L_S(phi, V) : linear V trained on", { "font-size": 15, fill: C.ink });
    TX(g, 62, 200, "the tiny set S (n examples/class)", { "font-size": 15, fill: C.ink });
    /* convex bowl */
    S("path", { d: "M 90 270 Q 255 465 420 270", fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    S("circle", { cx: 255, cy: 367, r: 6, fill: C.teal }, g);
    TX(g, 270, 360, "Good W: big-data optimum", { "font-size": 13, fill: C.teal });
    S("circle", { cx: 158, cy: 324, r: 6, fill: C.red }, g);
    TX(g, 62, 300, "Bad W: small-set optimum", { "font-size": 13, fill: C.red });
    TX(g, 288, 425, "SGM pulls argmin", { "font-size": 13, fill: C.sub });
    TX(g, 288, 443, "toward W", { "font-size": 13, fill: C.sub });

    panel(g, 490, 110, 430, 360, "Squared gradient magnitude", C.teal);
    TX(g, 512, 178, "grad of L_S at one point x:", { "font-size": 15, fill: C.ink });
    TX(g, 512, 214, "alpha * phi(x),   alpha in [0, 2]", { "font-size": 18, "font-weight": 700, fill: C.ink });
    TX(g, 512, 254, "SGM penalty over small set D_S:", { "font-size": 15, fill: C.ink });
    TX(g, 512, 290, "lambda * mean alpha * || phi(x) ||^2", { "font-size": 18, "font-weight": 700, fill: C.teal });
    bullets(g, 512, 330, [
      "Norm term dominates -> behaves like L2 on features",
      "Every encoded dimension must stay useful",
      "Total: L = L_cls + lambda * L_SGM (lambda cross-val)",
      "SGM at n=1: 23.1% vs 14.1% (L2: 29.1%)"
    ], C.sub, 15, 30);
  });  /* ---------- Scene 4: hallucinate examples from analogies ---------- */
  step("Analogy mining finds transformations shared across base classes; an MLP applies them to generate extra features for novel classes.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Mine analogies on base classes");
    TX(g, 62, 176, "z1 : z2  ::  x1 : ?", { "font-size": 22, "font-weight": 700, fill: C.ink });
    bullets(g, 62, 214, [
      "Cluster each base class's features into 100 centroids",
      "Quadruplets (c1a, c2a, c1b, c2b) with",
      "cos( c1a - c2a,  c1b - c2b ) > 0",
      "sky-bird : greenery-bird :: whole : cut fruit",
      "machine alone : machine operated by human"
    ], C.sub, 15, 28);
    /* two analogy rows schematic */
    var cy1 = 380, cy2 = 430;
    S("circle", { cx: 110, cy: cy1, r: 7, fill: C.teal }, g);
    arrow(g, 124, cy1, 176, cy1, C.teal);
    S("circle", { cx: 190, cy: cy1, r: 7, fill: C.teal }, g);
    TX(g, 210, cy1 + 5, "bird: sky  ->  bird: greenery", { "font-size": 13, fill: C.sub });
    S("circle", { cx: 110, cy: cy2, r: 7, fill: C.purple }, g);
    arrow(g, 124, cy2, 176, cy2, C.purple);
    S("circle", { cx: 190, cy: cy2, r: 7, fill: C.purple }, g);
    TX(g, 210, cy2 + 5, "same shift reused elsewhere", { "font-size": 13, fill: C.sub });

    panel(g, 490, 110, 430, 360, "Hallucinate features with MLP G");
    TX(g, 512, 176, "G([ c1a, c1b, c2b ])  ->  c2a", { "font-size": 18, "font-weight": 700, fill: C.ink });
    bullets(g, 512, 212, [
      "3-layer MLP, width 512, ReLU (features >= 0)",
      "Loss: MSE + cross-entropy vs frozen base classifier",
      "Novel class with n < k: hallucinate k - n features",
      "k = 20 (baseline) / k = 5 (SGM runs)",
      "Seed = real example + random centroid pair",
      "No pixels generated - feature space only"
    ], C.sub, 15, 29);
    /* generation funnel */
    S("rect", { x: 512, y: 408, width: 96, height: 30, rx: 6, fill: C.bg, stroke: C.line }, g);
    TX(g, 524, 428, "n real", { "font-size": 13, fill: C.sub });
    arrow(g, 614, 423, 646, 423);
    S("rect", { x: 652, y: 408, width: 130, height: 30, rx: 6, fill: C.bg, stroke: C.teal }, g);
    TX(g, 662, 428, "k = n + (k-n) fake", { "font-size": 12, fill: C.teal });
  });

  /* ---------- Scene 5: one-shot accuracy on novel classes ---------- */
  step("At n=1 on novel classes, shrinking plus hallucination more than doubles top-5 accuracy over the frozen baseline.", "", function (g) {
    panel(g, 40, 110, 880, 360, "Top-5 accuracy, novel classes, n=1  (frozen ResNet-10 features)");
    var x0 = 300, wM = 430, hi = 45;
    hb2(g, x0, 200, wM, 14.1, 0, hi, C.dim, "Baseline", "14.1");
    hb2(g, x0, 245, wM, 23.1, 0, hi, C.orange, "SGM", "23.1");
    hb2(g, x0, 290, wM, 29.1, 0, hi, C.purple, "L2 features", "29.1");
    hb2(g, x0, 335, wM, 32.8, 0, hi, C.teal, "SGM + generation", "32.8");
    hb2(g, x0, 380, wM, 41.3, 0, hi, C.blue, "Matching network", "41.3");
    TX(g, 62, 205, "+9 pts", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 62, 250, "from SGM alone", { "font-size": 13, fill: C.dim });
    TX(g, 62, 340, "+18.7 pts", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 62, 385, "SGM + hallucination", { "font-size": 13, fill: C.dim });
    TX(g, 62, 432, "Matching networks win but keep the whole training set in memory at test time.", { "font-size": 13, fill: C.sub });
    TX(g, 62, 454, "Top feature regularizers need 2x FEWER novel examples to match baseline accuracy.", { "font-size": 13, fill: C.sub });
  });

  /* ---------- Scene 6: same recipe holds at ResNet-50 ---------- */
  step("A stronger backbone does not change the recipe: at ResNet-50, SGM plus hallucination adds ~17 points on novel and ~10 on all classes.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Novel classes, n=1  (ResNet-50)");
    hb2(g, 250, 210, 150, 28.2, 0, 48, C.dim, "Baseline", "28.2");
    hb2(g, 250, 262, 150, 45.1, 0, 48, C.teal, "SGM + gen", "45.1");
    TX(g, 62, 340, "+16.9 top-5 points", { "font-size": 16, "font-weight": 700, fill: C.teal });
    bullets(g, 62, 380, [
      "Same frozen-feature + hallucination recipe",
      "Gains hold across n = 1, 2, 5, 10, 20",
      "Generation alone already hits 44.8% at n=1"
    ], C.sub, 14, 28);
    TX(g, 62, 170, "n=1, novel only:", { "font-size": 13, fill: C.dim });
    TX(g, 62, 195, "frozen features, linear classifier", { "font-size": 13, fill: C.dim });

    panel(g, 490, 110, 430, 360, "All classes (base + novel), n=1");
    hb2(g, 700, 210, 150, 54.1, 0, 70, C.dim, "Baseline", "54.1");
    hb2(g, 700, 262, 150, 63.6, 0, 70, C.teal, "SGM + gen", "63.6");
    TX(g, 512, 340, "+9.5 top-5 points", { "font-size": 16, "font-weight": 700, fill: C.teal });
    bullets(g, 512, 380, [
      "Novel-class gains cost nothing on base classes",
      "Fine-tuning on base+novel HURTS: 41.7% < 43.0%",
      "Deployment view: the deployed model improved"
    ], C.sub, 14, 28);
    TX(g, 512, 170, "n=1, evaluated over all 1000 classes:", { "font-size": 13, fill: C.dim });
    TX(g, 512, 195, "the number that matters in deployment", { "font-size": 13, fill: C.dim });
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
      headTx.textContent = ["A deployed model meets a novel class", "A benchmark that mimics deployment", "SGM: regularize what the features encode", "Hallucinate examples from analogies", "One-shot accuracy, novel classes", "Same recipe holds at ResNet-50"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  LSR (Hariharan & Girshick; ICCV 2017)";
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