(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: the problem - a leaderboard nobody could trust ----
  step("By 2019, few-shot learning had a leaderboard problem.",
       "Source: paper §1 (Introduction)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Six methods claimed state-of-the-art - each with its own backbone, optimizer and tricks.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 190, C.line)];
    grp.push(TX(g, 80, 180, "The method zoo", 15, C.purple, 700));
    grp.push(TX(g, 80, 210, "MatchingNet · ProtoNet · RelationNet · MAML", 13, C.ink));
    grp.push(TX(g, 80, 238, "each paper: own splits, own episode budget,", 12, C.dim));
    grp.push(TX(g, 80, 258, "own augmentation, own backbone - nothing shared.", 12, C.dim));
    grp.push(TX(g, 80, 292, "Reported gains could not be compared.", 13, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 190, C.line)];
    grp.push(TX(g, 510, 180, "The benchmark", 15, C.blue, 700));
    grp.push(TX(g, 510, 210, "novel classes always come from the SAME", 13, C.ink));
    grp.push(TX(g, 510, 232, "dataset as the base classes.", 13, C.ink));
    grp.push(TX(g, 510, 262, "Base and novel share one domain - the realistic", 12, C.dim));
    grp.push(TX(g, 510, 282, "case (new domain + few labels) is never tested.", 12, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 60, 365, 410, 100, C.gold)];
    grp.push(TX(g, 80, 395, "The baseline was starved", 14, C.gold, 700));
    grp.push(TX(g, 80, 420, "Prior Baseline trained WITHOUT augmentation:", 12, C.sub));
    grp.push(TX(g, 80, 440, "5-shot reported at only 51.04% - severely underestimated.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 365, 410, 100, C.teal)];
    grp.push(TX(g, 510, 395, "This paper's answer", 14, C.teal, 700));
    grp.push(TX(g, 510, 420, "One testbed, six methods, identical everything -", 12, C.sub));
    grp.push(TX(g, 510, 440, "plus a new cross-domain setting. A reality check.", 12, C.sub));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the unified testbed ----
  step("One protocol for everyone - then verify the re-implementations.",
       "Source: paper §4.1, Table 1", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Every method re-trained under identical conditions; re-runs land within 2% of reported numbers.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 300, C.line)];
    grp.push(TX(g, 80, 180, "What is held fixed", 15, C.blue, 700));
    var chips = [
      "same splits: mini-ImageNet 64/16/20 · CUB 100/50/50",
      "same backbone: Conv-4 (84x84), 5-way episodes",
      "same optimizer: Adam, initial lr 1e-3",
      "same augmentation: crop · flip · color jitter",
      "same budget: 60k (1-shot) / 40k (5-shot) episodes",
      "same eval: 600 random episodes, mean accuracy"
    ];
    chips.forEach(function (s, i) {
      flat.push(TX(g, 80, 214 + i * 38, "·  " + s, 12, C.ink));
    });
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 300, C.line)];
    grp.push(TX(g, 510, 180, "The Baseline, finally fed fairly", 15, C.gold, 700));
    grp.push(TX(g, 510, 208, "5-shot accuracy on mini-ImageNet (%)", 12, C.sub));
    var bars = [
      { lab: "reported, no aug.", val: 51.04, col: C.dim },
      { lab: "ours, no aug.", val: 54.50, col: C.orange },
      { lab: "ours, + augment.", val: 62.53, col: C.teal }
    ];
    bars.forEach(function (b, i) {
      var y = 226 + i * 62;
      flat.push(TX(g, 510, y + 12, b.lab, 12, C.sub));
      flat.push(S("rect", { x: 510, y: y + 20, width: b.val * 4.3, height: 20, rx: 4, fill: b.col }, g));
      flat.push(TX(g, 510 + b.val * 4.3 + 10, y + 35, b.val.toFixed(2), 13, b.col, 700));
    });
    flat.push(TX(g, 510, 424, "Augmentation alone: +11.5 pts. The 'weak' baseline", 12, C.dim));
    flat.push(TX(g, 510, 442, "was underestimated - and MatchingNet even improved.", 12, C.dim));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: Baseline vs Baseline++ - one head change ----
  step("Baseline++: swap the linear head for a cosine-distance classifier.",
       "Source: paper §3.1-3.2, Fig 1, Table 2", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Same pre-train, same freeze, same fine-tune - only the classifier design changes.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 230, C.line)];
    grp.push(TX(g, 80, 180, "Baseline - linear head", 15, C.blue, 700));
    grp.push(TX(g, 80, 212, "ỹᵢ = σ( Wᵀ f(xᵢ) )", 15, C.ink, 700));
    grp.push(TX(g, 80, 244, "dot product per class, then softmax;", 12, C.dim));
    grp.push(TX(g, 80, 264, "W ∈ R^(d×c), one column per class.", 12, C.dim));
    grp.push(TX(g, 80, 300, "CUB 1-shot: 47.12%   ·   CUB 5-shot: 64.16%", 13, C.slate, 700));
    grp.push(TX(g, 80, 330, "no pressure on same-class features", 12, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 230, C.line)];
    grp.push(TX(g, 510, 180, "Baseline++ - cosine head", 15, C.teal, 700));
    grp.push(TX(g, 510, 212, "sᵢⱼ = f(xᵢ)ᵀwⱼ / (‖f(xᵢ)‖ ‖wⱼ‖)", 15, C.ink, 700));
    grp.push(TX(g, 510, 244, "angle-only score to each class vector wⱼ;", 12, C.dim));
    grp.push(TX(g, 510, 264, "wⱼ doubles as a learned prototype, + softmax.", 12, C.dim));
    grp.push(TX(g, 510, 300, "CUB 1-shot: 60.53%   ·   CUB 5-shot: 79.34%", 13, C.teal, 700));
    grp.push(TX(g, 510, 330, "training pulls a class toward one prototype", 12, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 130, 410, 700, 52, C.gold)];
    grp.push(TX(g, 480, 432, "+13.4 pts on CUB 1-shot from the head alone -", 14, C.gold, 700, "middle"));
    grp.push(TX(g, 480, 452, "competitive with meta-learning SOTA, no episodes needed.", 13, C.gold, 600, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: the meta-learners, four prediction designs ----
  step("The four meta-learners differ only in how they score a query.",
       "Source: paper §4.2 (baselines)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "All re-trained on the shared testbed; each predicts a 5-way label from k support examples.", 13, C.sub, 600, "middle"));
    var cards = [
      { x: 40, col: C.orange, name: "MatchingNet", l1: "weighted avg of cosines", l2: "between query and each", l3: "support example; no", l4: "fine-tuning of backbone.", r: "CUB 1-shot: 60.52" },
      { x: 272, col: C.blue, name: "ProtoNet", l1: "Euclidean distance", l2: "query → class mean of", l3: "support embeddings;", l4: "mean = prototype.", r: "CUB 1-shot: 50.46" },
      { x: 504, col: C.purple, name: "RelationNet", l1: "learned relation module", l2: "scores (f(x),support)", l3: "replaces L2; softmax", l4: "over relations.", r: "CUB 1-shot: 62.34" },
      { x: 736, col: C.red, name: "MAML", l1: "learns an init θ so one", l2: "gradient step per class", l3: "adapts fast (1st-order", l4: "approx. here).", r: "CUB 1-shot: 54.73" }
    ];
    cards.forEach(function (c) {
      flat.push(box(g, c.x, 152, 200, 240, C.line));
      flat.push(TX(g, c.x + 16, 182, c.name, 15, c.col, 700));
      flat.push(TX(g, c.x + 16, 212, c.l1, 11, C.ink));
      flat.push(TX(g, c.x + 16, 230, c.l2, 11, C.ink));
      flat.push(TX(g, c.x + 16, 248, c.l3, 11, C.ink));
      flat.push(TX(g, c.x + 16, 266, c.l4, 11, C.ink));
      flat.push(TX(g, c.x + 16, 300, c.r, 12, c.col, 700));
      flat.push(TX(g, c.x + 16, 322, "(Conv-4, Table 2)", 10, C.dim));
    });
    flat.push(box(g, 130, 418, 700, 50, C.teal));
    flat.push(TX(g, 480, 440, "Under the microscope, the spread is real but modest -", 14, C.teal, 700, "middle"));
    flat.push(TX(g, 480, 460, "62.34 (RelationNet) vs 47.12 (Baseline): 15.2 pts at the top, Conv-4.", 12, C.sub, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: three findings that changed the field ----
  step("Three findings: depth erases gaps, domain shift breaks meta-learning, adaptation is the fix.",
       "Source: paper Table A5, Table 3, §4.3-4.4", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 122, "Where method rankings break down - accuracy %, from the paper's tables.", 13, C.sub, 600, "middle"));
    // Card A: depth closes the gap
    flat.push(box(g, 40, 140, 280, 300, C.line));
    flat.push(TX(g, 58, 170, "Depth erases the gaps", 14, C.blue, 700));
    flat.push(TX(g, 58, 194, "CUB 1-shot spread, best vs worst:", 11, C.dim));
    var barsA = [
      { lab: "Conv-4", val: 15.2, col: C.red },
      { lab: "ResNet-34", val: 6.2, col: C.teal }
    ];
    barsA.forEach(function (b, i) {
      var y = 212 + i * 58;
      flat.push(TX(g, 58, y + 12, b.lab, 12, C.sub));
      flat.push(S("rect", { x: 58, y: y + 20, width: b.val * 11, height: 20, rx: 4, fill: b.col }, g));
      flat.push(TX(g, 58 + b.val * 11 + 10, y + 35, b.val.toFixed(1) + " pts", 12, b.col, 700));
    });
    flat.push(TX(g, 58, 350, "47.12→73.49 at Conv-4 vs", 11, C.dim));
    flat.push(TX(g, 58, 368, "67.28→73.49 at ResNet-34:", 11, C.dim));
    flat.push(TX(g, 58, 386, "strong backbones compress all", 11, C.dim));
    flat.push(TX(g, 58, 404, "methods toward ~70-73%.", 11, C.dim));
    // Card B: cross-domain
    flat.push(box(g, 340, 140, 280, 300, C.line));
    flat.push(TX(g, 358, 170, "Domain shift breaks meta", 14, C.orange, 700));
    flat.push(TX(g, 358, 194, "5-shot, pre-train mini → CUB:", 11, C.dim));
    var barsB = [
      { lab: "Baseline", val: 65.57, col: C.teal },
      { lab: "RelationNet", val: 57.71, col: C.orange },
      { lab: "MAML", val: 51.34, col: C.red }
    ];
    barsB.forEach(function (b, i) {
      var y = 212 + i * 58;
      flat.push(TX(g, 358, y + 12, b.lab, 12, C.sub));
      flat.push(S("rect", { x: 358, y: y + 20, width: b.val * 3.0, height: 20, rx: 4, fill: b.col }, g));
      flat.push(TX(g, 358 + b.val * 3.0 + 10, y + 35, b.val.toFixed(2), 12, b.col, 700));
    });
    flat.push(TX(g, 358, 404, "ResNet-18 fine-tune beats every", 11, C.dim));
    flat.push(TX(g, 358, 422, "meta-learner on a new domain.", 11, C.dim));
    // Card C: Baseline++ stays strong
    flat.push(box(g, 640, 140, 280, 300, C.line));
    flat.push(TX(g, 658, 170, "Simple baselines endure", 14, C.teal, 700));
    flat.push(TX(g, 658, 194, "mini-ImageNet 5-shot, ResNet-34:", 11, C.dim));
    var barsC = [
      { lab: "Baseline++", val: 76.16, col: C.teal },
      { lab: "ProtoNet", val: 74.65, col: C.blue },
      { lab: "MAML", val: 65.90, col: C.red }
    ];
    barsC.forEach(function (b, i) {
      var y = 212 + i * 58;
      flat.push(TX(g, 658, y + 12, b.lab, 12, C.sub));
      flat.push(S("rect", { x: 658, y: y + 20, width: b.val * 2.2, height: 20, rx: 4, fill: b.col }, g));
      flat.push(TX(g, 658 + b.val * 2.2 + 10, y + 35, b.val.toFixed(2), 12, b.col, 700));
    });
    flat.push(TX(g, 658, 404, "Baseline++ outlasts every meta-learner", 11, C.dim));
    flat.push(TX(g, 658, 422, "here; MAML 65.90, RelationNet 69.61.", 11, C.dim));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("The testbed survived - and it reshaped few-shot learning.",
       "Chen et al., ICLR 2019", function (g) {
    var tiles = [
      { x: 40, y: 120, col: C.gold, t: "One testbed", l1: "six methods, identical splits,", l2: "backbone, optimizer, augmentation", l3: "- reproductions within 2%" },
      { x: 500, y: 120, col: C.teal, t: "Baseline++ ≈ SOTA", l1: "cosine head, no episodes:", l2: "CUB 5-shot 79.34 · mini-ImageNet", l3: "5-shot 66.43 - matches the best" },
      { x: 40, y: 280, col: C.blue, t: "Depth erases gaps", l1: "CUB 1-shot spread 15.2 pts at", l2: "Conv-4 → 6.2 pts at ResNet-34:", l3: "much of the 'gain' was capacity" },
      { x: 500, y: 280, col: C.purple, t: "Shift breaks meta", l1: "mini-ImageNet → CUB, 5-shot:", l2: "fine-tuned Baseline 65.57 beats", l3: "RelationNet 57.71, MAML 51.34" }
    ];
    var flat = [];
    tiles.forEach(function (tl) {
      flat.push(box(g, tl.x, tl.y, 420, 140, tl.col));
      flat.push(TX(g, tl.x + 20, tl.y + 30, tl.t, 17, tl.col, 800));
      flat.push(TX(g, tl.x + 20, tl.y + 58, tl.l1, 12, C.sub));
      flat.push(TX(g, tl.x + 20, tl.y + 78, tl.l2, 12, C.sub));
      flat.push(TX(g, tl.x + 20, tl.y + 98, tl.l3, 12, C.sub));
    });
    flat.push(TX(g, 480, 468, "arxiv.org/abs/1904.04232  ·  github.com/wyharveychen/CloserLookFewShot", 14, C.slate, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var qs = new URLSearchParams(location.search);
    var forced = qs.get("step");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var idx = forced ? clamp(parseInt(forced, 10) - 1, 0, STEPS.length - 1) : 0;
    var autoplay = forced == null && !reduced;

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Animated explainer: A Closer Look at Few-shot Classification" });
    svg.setAttribute("style", "display:block;font-family:inherit;");
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "A Closer Look at Few-shot Classification", 22, C.ink, 800);
    TX(svg, 40, 84, "Chen, Liu, Kira, Wang & Huang - ICLR 2019: a unified testbed for few-shot classification", 13, C.sub, 500);
    var stage = S("g", null, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim, 500);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = '<div class="pwa-btns"><button class="pwa-btn" data-a="prev">Prev</button>' +
      '<button class="pwa-btn" data-a="play">Play</button>' +
      '<button class="pwa-btn" data-a="next">Next</button></div>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var st = document.createElement("style");
      st.id = "pwa-anim-css";
      st.textContent = ".pwa-ctl{display:flex;justify-content:flex-end;padding:8px 12px}" +
        ".pwa-btns{display:flex;gap:8px}.pwa-btn{background:#141b23;color:#9aa8b6;border:1px solid #27313d;" +
        "border-radius:6px;padding:5px 14px;font-size:13px;cursor:pointer}.pwa-btn:hover{color:#eef3f8;border-color:#3a4653}";
      document.head.appendChild(st);
    }

    var raf = null, t0 = 0, up = null;
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function show(i, animate) {
      idx = (i + STEPS.length) % STEPS.length;
      stop();
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      footerTx.textContent = STEPS[idx].footer;
      up = STEPS[idx].build(stage);
      if (animate && autoplay) {
        t0 = performance.now();
        var loop = function (now) {
          var t = clamp((now - t0) / DUR, 0, 1);
          if (up) up(t);
          if (t < 1) raf = requestAnimationFrame(loop);
          else raf = setTimeout(function () { raf = null; show(idx + 1, true); }, HOLD);
        };
        raf = requestAnimationFrame(loop);
      } else if (up) up(1);
    }
    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") show(idx - 1, false);
      else if (a === "next") show(idx + 1, false);
      else { autoplay = !autoplay; if (autoplay) show(idx, true); else stop(); }
    });
    show(idx, autoplay);
    el._pwaDestroy = function () {
      stop();
      if (raf && typeof raf === "number") clearTimeout(raf);
      while (svg.parentNode) svg.parentNode.removeChild(svg);
      while (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      el._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();