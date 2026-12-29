/* Fantastically Ordered Prompts and Where to Find Them? (Lu, Bartolo, Moore, Riedel, Stenetorp, ACL 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/prompt-order-acl2021.js"></script>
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
    TX(g, x + w + 10, y + 17, val.toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: the order gamble ---------- */
  step("Four shots, one template, twenty-four possible orders. The same examples can mean near-supervised accuracy or a coin flip.", "", function (g) {
    panel(g, 40, 110, 430, 300, "One prompt, four shots");
    var cols = [C.teal, C.red, C.blue, C.orange], i;
    for (i = 0; i < 4; i++) {
      S("rect", { x: 66 + i * 90, y: 156, width: 84, height: 40, rx: 6, fill: cols[i], opacity: 0.85 }, g);
      TX(g, 108 + i * 90, 181, "shot " + (i + 1), { "font-size": 13, fill: C.bg, "font-weight": 700, "text-anchor": "middle" });
    }
    TX(g, 66, 226, "order A", { "font-size": 13, fill: C.sub });
    var oa = [0, 1, 2, 3], ob = [3, 0, 1, 2];
    for (i = 0; i < 4; i++) {
      S("rect", { x: 140 + i * 70, y: 212, width: 62, height: 26, rx: 5, fill: cols[oa[i]], opacity: 0.7 }, g);
      S("rect", { x: 140 + i * 70, y: 252, width: 62, height: 26, rx: 5, fill: cols[ob[i]], opacity: 0.7 }, g);
    }
    TX(g, 66, 266, "order B", { "font-size": 13, fill: C.sub });
    TX(g, 66, 320, "4! = 24 possible orders", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 66, 348, "nobody had studied the order", { "font-size": 14, fill: C.sub });

    panel(g, 500, 110, 420, 300, "What the order buys (Figure 1)", C.teal);
    S("rect", { x: 522, y: 150, width: 376, height: 52, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 540, 172, "order A", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 540, 192, "over 85% accuracy - near supervised", { "font-size": 14, fill: C.ink });
    S("rect", { x: 522, y: 214, width: 376, height: 52, rx: 8, fill: C.bg, stroke: C.red }, g);
    TX(g, 540, 236, "order B", { "font-size": 14, "font-weight": 700, fill: C.red });
    TX(g, 540, 256, "around 50% - random guess", { "font-size": 14, fill: C.ink });
    bullets(g, 522, 300, [
      "the gap is as large as the template's",
      "it survives at GPT-3 175B",
      "more shots narrow it, never close it"
    ], C.sub, 14, 26);
    TX(g, 522, 388, "order is a hidden hyperparameter", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Same four examples, two orders: ~50% vs over 85% on SST-2.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: non-transferability ---------- */
  step("A permutation that shines on one model is a coin flip on another: permutation scores are uncorrelated across model sizes.", "", function (g) {
    panel(g, 40, 110, 520, 300, "One order, two models (Figure 4)");
    hbar(g, 330, 170, 150, 88.70, 100, C.teal, "GPT2-XL 1.5B");
    hbar(g, 330, 206, 150, 51.60, 100, C.red, "GPT2-Large 0.8B");
    bullets(g, 62, 262, [
      "same four shots, same permutation",
      "88.7% becomes 51.6% by swapping the model",
      "",
      "pairwise Spearman of permutation scores:",
      "0.05 between GPT-3 2.7B and 175B"
    ], C.sub, 14, 26);
    TX(g, 62, 388, "orders are model-private", { "font-size": 14, "font-weight": 700, fill: C.orange });

    panel(g, 580, 110, 340, 300, "Why that matters", C.purple);
    bullets(g, 600, 160, [
      "no cached order transfers",
      "a dev set would burn shots",
      "and still not transfer",
      "",
      "bad orders collapse:",
      "one label for all probes"
    ], C.sub, 14, 26);
    TX(g, 600, 330, "selection must be per model", { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "88.7% to 51.6% by swapping the model: good orders are model-private.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: probing set ---------- */
  step("The fix uses no new labels: the model is sampled under every ordering, and its own generations become the probes.", "", function (g) {
    panel(g, 40, 110, 260, 300, "1. Orderings");
    bullets(g, 62, 170, [
      "enumerate the n! orders",
      "(24 for 4-shot)",
      "",
      "template + order",
      "= one prompt c"
    ], C.sub, 14, 26);
    arrow(g, 302, 250, 328, 250, C.teal);
    panel(g, 330, 110, 280, 300, "2. Sample per ordering", C.blue);
    bullets(g, 352, 170, [
      "sample a completion",
      "temperature 2, 128-token cap",
      "block n-gram penalty",
      "stop at template EOS",
      "",
      "material shares the",
      "training distribution"
    ], C.sub, 14, 26);
    arrow(g, 612, 250, 638, 250, C.teal);
    panel(g, 640, 110, 280, 300, "3. Probing set D", C.teal);
    bullets(g, 662, 170, [
      "invert through template",
      "pool over all orderings",
      "",
      "generated labels dropped:",
      "no validity guarantee",
      "",
      "only the sentences matter"
    ], C.sub, 14, 26);
    TX(g, 662, 380, "zero new labels", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "The model interrogates itself: generations become probes, labels are thrown away.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 4: entropy scoring ---------- */
  step("Two entropy scores rank the orderings: GlobalE punishes label collapse, LocalE punishes over-confidence on every probe.", "", function (g) {
    panel(g, 40, 110, 430, 300, "GlobalE: the label mix (eq 3)");
    TX(g, 62, 168, "GlobalE = -Σ pᵥ log pᵥ   over probes", { "font-size": 16, "font-weight": 700, fill: C.ink });
    var bal = [46, 40, 36, 30], col = [70, 8, 6, 4], i;
    S("line", { x1: 70, y1: 330, x2: 440, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
    for (i = 0; i < 4; i++) {
      S("rect", { x: 90 + i * 30, y: 330 - bal[i], width: 22, height: bal[i], rx: 3, fill: C.teal, opacity: 0.85 }, g);
      S("rect", { x: 290 + i * 30, y: 330 - col[i], width: 22, height: col[i], rx: 3, fill: C.red, opacity: 0.85 }, g);
    }
    TX(g, 90, 356, "balanced: high entropy", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 290, 356, "collapsed: near 0", { "font-size": 13, "font-weight": 700, fill: C.red });
    TX(g, 62, 392, "bad orders predict one label", { "font-size": 14, "font-weight": 700, fill: C.orange });

    panel(g, 500, 110, 420, 300, "LocalE: per-probe doubt (eq 5)", C.purple);
    bullets(g, 522, 170, [
      "entropy of each probe's label",
      "distribution, averaged over D",
      "",
      "over-confident on every probe",
      "= poorly calibrated, uninformative",
      "",
      "both scores rank orderings;",
      "keep the top k = 4"
    ], C.sub, 14, 26);
    TX(g, 522, 388, "uncertainty is the signal", { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Entropy punishes certainty: collapsed or over-confident orders score low.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: the payoff ---------- */
  step("Ranking by entropy and ensembling the top four recovers most of the oracle, and beats burning half the shots on a dev split.", "", function (g) {
    panel(g, 40, 110, 560, 300, "SST-2, GPT-2 1.5B (Tables 2, 5)");
    hbar(g, 360, 170, 200, 66.80, 100, C.red, "random order");
    hbar(g, 360, 206, 200, 71.40, 100, C.orange, "dev-split");
    hbar(g, 360, 242, 200, 81.80, 100, C.blue, "GlobalE top-4");
    hbar(g, 360, 278, 200, 86.10, 100, C.teal, "oracle");
    bullets(g, 62, 330, [
      "probing beats the dev-split baseline at every size",
      "up to 30% relative gain; never hurts"
    ], C.sub, 14, 28);
    TX(g, 62, 388, "zero annotated labels used", { "font-size": 14, "font-weight": 700, fill: C.teal });

    panel(g, 620, 110, 300, 300, "Also verified", C.purple);
    bullets(g, 640, 160, [
      "4 templates: helps all",
      "(Table 3)",
      "",
      "more shots narrow the",
      "spread, never close it",
      "",
      "calibration: mean up,",
      "variance still high"
    ], C.sub, 14, 26);
    TX(g, 640, 388, "probing > held-out splits", { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "GlobalE top-4: 66.8 to 81.8 on SST-2 - and it beats a dev-split baseline.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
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
      headTx.textContent = ["Order is a hyperparameter", "Good orders stay private", "Probe the model, not the data", "Entropy scores the orders", "Top-4 wins with zero labels"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Fantastically Ordered Prompts and Where to Find Them? (Lu, Bartolo, Moore, Riedel, Stenetorp, ACL 2021)";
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