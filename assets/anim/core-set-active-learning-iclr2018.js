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

  // ---- Scene 1: batch active learning breaks uncertainty ----
  step("Batch active learning breaks uncertainty heuristics.",
       "Source: paper §1-2, Fig 4 (Oracle-Unc sometimes below Random)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "One added point changes nothing for a CNN - so queries come in batches of b.", 13, C.sub, 600, "middle"));
    flat.push(TX(g, 480, 146, "But a batch of 'most uncertain' points is correlated: they cluster in one region.", 13, C.sub, 400, "middle"));
    var bx = [
      { x: 40,  col: C.red,    name: "Heuristics fail",     l: ["entropy · BALD · VR · DBAL", "stop helping in batch mode", "(the paper's §2 study)"] },
      { x: 340, col: C.orange, name: "Correlated queries",  l: ["same model, same region", "a whole batch is redundant", "labels pile into one cluster"] },
      { x: 640, col: C.red,    name: "Oracle-Unc",          l: ["even with ALL labels visible", "to pick queries it clusters", "sometimes BELOW Random (Fig 4)"] }
    ];
    bx.forEach(function (cd) {
      var grp = [box(g, cd.x, 165, 280, 100, cd.col)];
      grp.push(TX(g, cd.x + 14, 191, cd.name, 15, cd.col, 700));
      cd.l.forEach(function (s, i) { grp.push(TX(g, cd.x + 14, 215 + i * 18, s, 12, C.ink)); });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 300, "The fix: stop chasing uncertainty - cover the feature space instead.", 15, C.gold, 700, "middle"));
    // panel A: uncertainty oracle clusters
    flat.push(box(g, 120, 320, 300, 115, C.line));
    var cA = [[200, 395], [215, 405], [205, 412], [225, 398], [210, 388], [232, 408], [196, 415], [220, 418], [240, 400], [208, 424]];
    var rA = [[320, 372], [345, 390], [362, 370], [330, 408], [372, 400], [350, 420], [315, 424], [382, 385], [340, 362], [366, 415], [300, 400], [388, 418], [325, 352], [378, 360], [305, 362]];
    cA.concat(rA).forEach(function (p, i) {
      flat.push(S("circle", { cx: p[0], cy: p[1], r: 3.5, fill: i < cA.length ? C.teal : C.dim }, g));
    });
    flat.push(TX(g, 270, 458, "Uncertainty oracle: teal = queried, they cluster", 12, C.sub, 400, "middle"));
    // panel B: core-set covers
    flat.push(box(g, 540, 320, 300, 115, C.line));
    var cB = [[585, 360], [640, 385], [700, 355], [755, 390], [610, 415], [675, 420], [735, 415], [790, 365], [590, 390], [760, 345], [655, 350], [800, 400]];
    var rB = [[620, 370], [668, 395], [715, 375], [770, 420], [600, 425], [745, 350], [688, 410], [810, 380]];
    cB.concat(rB).forEach(function (p, i) {
      flat.push(S("circle", { cx: p[0], cy: p[1], r: 3.5, fill: i < cB.length ? C.teal : C.dim }, g));
    });
    flat.push(TX(g, 690, 458, "Core-set: teal = queried, evenly covering", 12, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: core-set redefinition ----
  step("Redefinition: active learning = core-set selection.",
       "Source: paper §3, Eqs (1)-(4)", function (g) {
    var flat = [];
    flat.push(box(g, 100, 112, 760, 72, C.blue));
    flat.push(TX(g, 480, 143, "min over s1, |s1| ≤ b :   E [ l( x, y ; A of s0 ∪ s1 ) ]", 16, C.ink, 700, "middle"));
    flat.push(TX(g, 480, 170, "Eq (1) - retrain on the random pool s0 plus the new batch; minimize expected loss", 12, C.dim, 400, "middle"));
    flat.push(arrowLine(g, 480, 184, 480, 214, C.dim));
    flat.push(TX(g, 480, 242, "Population risk   ≤   generalization   +   training   +   core-set loss      (Eq 3)", 15, C.sub, 600, "middle"));
    var bx = [
      { x: 50,  col: C.slate, name: "Generalization error", l: ["well-studied for CNNs", "not controllable here"] },
      { x: 350, col: C.slate, name: "Training error",       l: ["≈ 0: CNNs fit the labels", "not the bottleneck"] },
      { x: 650, col: C.gold,  name: "Core-set loss",        l: ["avg loss on [n] − avg loss on s", "the only term AL controls"] }
    ];
    bx.forEach(function (cd) {
      var grp = [box(g, cd.x, 262, 280, 105, cd.col)];
      grp.push(TX(g, cd.x + 14, 290, cd.name, 15, cd.col, 700));
      cd.l.forEach(function (s, i) { grp.push(TX(g, cd.x + 14, 316 + i * 20, s, 12, C.ink)); });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 340, 320, "+", 16, C.dim, 700, "middle"));
    flat.push(TX(g, 640, 320, "+", 16, C.dim, 700, "middle"));
    flat.push(TX(g, 480, 415, "So minimize the core-set loss directly (Eq 4) - without ever seeing all the labels.", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
    };
  });

  // ---- Scene 3: Theorem 1 - the delta-cover bound ----
  step("Theorem 1: labels help only by shrinking the covering radius.",
       "Source: paper §3.2 (Theorem 1), Fig 1", function (g) {
    var flat = [];
    flat.push(box(g, 60, 118, 400, 310, C.line));
    var centers = [[160, 200], [320, 180], [240, 280], [150, 360], [340, 370]];
    centers.forEach(function (p) {
      flat.push(S("circle", { cx: p[0], cy: p[1], r: 58, fill: "none", stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0.7 }, g));
    });
    var dots = [[110, 165], [215, 150], [285, 210], [395, 160], [420, 240], [100, 260], [180, 240], [300, 300], [410, 320], [120, 330], [230, 350], [380, 300], [270, 400], [190, 400], [320, 410], [430, 390], [90, 400], [350, 240]];
    dots.forEach(function (p) {
      flat.push(S("circle", { cx: p[0], cy: p[1], r: 3, fill: C.dim }, g));
    });
    centers.forEach(function (p) {
      flat.push(S("circle", { cx: p[0], cy: p[1], r: 6, fill: C.teal }, g));
    });
    flat.push(TX(g, 260, 450, "teal: labeled centers + δ-balls · gray: unlabeled data", 12, C.sub, 400, "middle"));
    flat.push(TX(g, 505, 148, "Theorem 1 - if s is a δ-cover of the data", 15, C.ink, 700));
    flat.push(TX(g, 505, 174, "with zero training error, w.p. ≥ 1 − γ:", 13, C.sub));
    flat.push(TX(g, 505, 208, "| avg loss over [n]  −  avg loss over s |", 15, C.gold, 700));
    flat.push(TX(g, 505, 234, "≤  δ (λl + λµ L C)  +  √( L² log(1/γ) / 2n )", 15, C.gold, 700));
    flat.push(TX(g, 505, 274, "δ — covering radius of the labeled set s", 12.5, C.sub));
    flat.push(TX(g, 505, 298, "λl, λµ — Lipschitz constants of loss / posteriors", 12.5, C.sub));
    flat.push(TX(g, 505, 322, "L — bound on the loss · γ — failure probability", 12.5, C.sub));
    flat.push(TX(g, 505, 346, "n — dataset size · C — number of classes", 12.5, C.sub));
    flat.push(box(g, 505, 372, 400, 52, C.line));
    flat.push(TX(g, 705, 396, "The bound has NO dependence on |s|.", 13, C.ink, 700, "middle"));
    flat.push(TX(g, 705, 416, "A label helps only by shrinking δ.", 13, C.teal, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });
  // ---- Scene 4: the algorithm pipeline ----
  step("One round: features, greedy k-center, robust MIP, labels.",
       "Source: paper §4 (Algorithms 1-2), Table 1 (runtimes)", function (g) {
    var flat = [];
    function node(x, y, col, name, l1, l2) {
      var grp = [box(g, x, y, 270, 72, col)];
      grp.push(TX(g, x + 14, y + 26, name, 14, col, 700));
      grp.push(TX(g, x + 14, y + 48, l1, 12, C.ink));
      if (l2) grp.push(TX(g, x + 14, y + 64, l2, 12, C.dim));
      return grp;
    }
    flat = flat.concat(node(40, 130, C.blue, "1 · Train VGG-16", "from scratch on s0 ∪ s1", null));
    flat = flat.concat(node(345, 130, C.blue, "2 · FC features + Δ", "full distance matrix", "104.2 s"));
    flat = flat.concat(node(650, 130, C.teal, "3 · Greedy 2-OPT k-center", "farthest-point placement", "~2 s · 2-approximation"));
    var ar = [];
    ar.push(arrowLine(g, 310, 166, 345, 166, C.dim));
    ar.push(arrowLine(g, 615, 166, 650, 166, C.dim));
    ar.push(arrowLine(g, 785, 202, 335, 290, C.dim));
    flat = flat.concat(ar);
    flat = flat.concat(node(195, 290, C.purple, "4 · Robust MIP", "binary search on radius δ", "244.03 s total"));
    flat = flat.concat(node(500, 290, C.gold, "5 · Query labels for s1", "b = 5k points labeled", null));
    var ar2 = [arrowLine(g, 465, 326, 500, 326, C.dim)];
    flat = flat.concat(ar2);
    flat.push(box(g, 195, 398, 575, 52, C.line));
    flat.push(TX(g, 482, 420, "Robust: the MIP may leave Ξ = 10⁻⁴ · n ≈ 5 points uncovered -", 13, C.ink, 600, "middle"));
    flat.push(TX(g, 482, 440, "no single outlier can blow up the covering radius.", 13, C.ink, 400, "middle"));
    flat.push(TX(g, 480, 480, "Retrain from scratch, recompute features, repeat - full round ≈ 360 s on a desktop i7 (Table 1).", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      ar.forEach(function (ln, i) { reveal(ln, seg(t, 0.3 + i * 0.08, 0.55 + i * 0.08)); });
      ar2.forEach(function (ln, i) { reveal(ln, seg(t, 0.55 + i * 0.08, 0.8 + i * 0.08)); });
    };
  });

  // ---- Scene 5: results on three datasets ----
  step("Results: beats every baseline on CIFAR-10, CIFAR-100 and SVHN.",
       "Source: paper §5, Figs 3-4 (mean of 5 initializations, std-dev bars)", function (g) {
    var flat = [];
    function chart(x, y, name) {
      var grp = [box(g, x, y, 280, 215, C.line)];
      grp.push(TX(g, x + 140, y + 28, name, 16, C.ink, 700, "middle"));
      grp.push(TX(g, x + 140, y + 48, "accuracy vs labeled ratio", 11, C.dim, 400, "middle"));
      var ox = x + 40, oy = y + 165, w = 200, h = 95;
      grp.push(S("line", { x1: ox, y1: oy - h, x2: ox, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g));
      grp.push(S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g));
      function poly(pts, col, dash) {
        var s = pts.map(function (p) { return (ox + p[0] * w) + "," + (oy - p[1] * h); }).join(" ");
        var pl = S("polyline", { points: s, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
        if (dash) pl.setAttribute("stroke-dasharray", dash);
        return pl;
      }
      grp.push(poly([[0, 0.05], [0.3, 0.5], [0.6, 0.72], [1, 0.9]], C.teal, null));
      grp.push(poly([[0, 0.05], [0.3, 0.28], [0.6, 0.45], [1, 0.62]], C.dim, "5 4"));
      grp.push(S("line", { x1: ox, y1: y + 188, x2: ox + 18, y2: y + 188, stroke: C.teal, "stroke-width": 2.5 }, g));
      grp.push(TX(g, ox + 24, y + 192, "core-set", 11, C.sub));
      grp.push(S("line", { x1: ox + 100, y1: y + 188, x2: ox + 118, y2: y + 188, stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g));
      grp.push(TX(g, ox + 124, y + 192, "random", 11, C.sub));
      return grp;
    }
    flat = flat.concat(chart(40, 118, "CIFAR-10"));
    flat = flat.concat(chart(340, 118, "CIFAR-100"));
    flat = flat.concat(chart(640, 118, "SVHN"));
    flat.push(TX(g, 480, 375, "Oracle-Unc - which peeks at ALL labels - is sometimes below Random.", 14, C.gold, 600, "middle"));
    flat.push(TX(g, 480, 405, "Largest margins weakly-supervised (better features → better geometry).", 13, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 432, "MIP refine beats greedy 2-OPT: small but consistent gain (Fig 6).", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("Headline: coverage - not uncertainty - is the right batch signal.",
       "Source: paper §5-6", function (g) {
    var flat = [];
    function tile(x, y, col, val, l1, l2) {
      var grp = [box(g, x, y, 420, 130, col)];
      grp.push(TX(g, x + 22, y + 44, val, 22, col, 800));
      grp.push(TX(g, x + 22, y + 76, l1, 13, C.sub));
      grp.push(TX(g, x + 22, y + 98, l2, 13, C.sub));
      return grp;
    }
    flat = flat.concat(tile(50, 125, C.gold, "3 / 3 datasets won", "CIFAR-10 · CIFAR-100 · SVHN", "beats all baselines at every budget"));
    flat = flat.concat(tile(490, 125, C.teal, "δ, not uncertainty", "Theorem 1: the bound is |s|-free", "labels help only by shrinking δ"));
    flat = flat.concat(tile(50, 280, C.blue, "≈ 6 min / round", "b = 5k on a 50k-image pool (Table 1)", "distances 104 s · greedy 2 s · MIP 244 s"));
    flat = flat.concat(tile(490, 280, C.purple, "coverage > clusters", "t-SNE: queries cover the space evenly", "while uncertainty oracle piles up"));
    flat.push(TX(g, 480, 458, "arxiv.org/abs/1708.00489   ·   openreview.net/forum?id=H1aIuk-RW", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Active learning for CNNs as core-set selection in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Active Learning for CNNs: A Core-Set Approach", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Sener & Savarese, ICLR 2018 - batch active learning as covering the feature space", 15, C.sub);
    var stage = S("g", {}, svg);
    var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim);
    var scenes = STEPS.map(function (s) {
      var gg = S("g", {}, stage);
      var update = s.build(gg);
      return { step: s, g: gg, update: update };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    svg.parentNode.appendChild(ctl);
    var btns = document.createElement("div");
    btns.className = "pwa-btns";
    ctl.appendChild(btns);
    var idx = 0, raf = 0, t0 = 0, playing = false;
    function mkBtn(label, fn, dis) {
      var b = document.createElement("button");
      b.textContent = label;
      if (dis) b.disabled = true;
      b.addEventListener("click", fn);
      btns.appendChild(b);
      return b;
    }
    var prev = mkBtn("‹ Prev", function () { goto(idx - 1); });
    var play = mkBtn("Pause", function () { playing = !playing; play.textContent = playing ? "Pause" : "Play"; t0 = performance.now() - cur * DUR; if (playing) tick(); });
    var next = mkBtn("Next ›", function () { goto(idx + 1); });
    var cur = 0;
    function render(i) {
      scenes.forEach(function (s, j) {
        s.g.setAttribute("display", j === i ? "inline" : "none");
      });
      footerTx.textContent = scenes[i].step.footer;
      idx = i;
      prev.disabled = i === 0;
      next.disabled = i === scenes.length - 1;
    }
    function goto(i) {
      i = clamp(i, 0, scenes.length - 1);
      render(i);
      cur = 0;
      scenes[i].update(0);
    }
    function tick() {
      cancelAnimationFrame(raf);
      if (!playing) return;
      var el = performance.now() - t0;
      var i = Math.floor(el / (DUR + HOLD));
      if (i >= scenes.length) { playing = false; play.textContent = "Play"; render(scenes.length - 1); scenes[scenes.length - 1].update(1); return; }
      if (i !== idx) { render(i); cur = 0; }
      var local = (el - i * (DUR + HOLD)) / DUR;
      cur = local;
      scenes[i].update(clamp(local, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    var css = document.getElementById("pwa-anim-css");
    if (!css) {
      css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent = ".pwa-ctl{display:flex;gap:8px;justify-content:center;padding:8px}.pwa-ctl button{background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer}.pwa-ctl button:disabled{opacity:.4;cursor:default}";
      document.head.appendChild(css);
    }
    var q = new URLSearchParams(location.search);
    var qs = q.get("step");
    var start = qs == null ? 0 : clamp(parseInt(qs, 10) || 1, 1, scenes.length);
    if (qs == null) start = 1;
    start -= 1;
    render(start);
    scenes[start].update(1);
    cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (qs == null && !reduce) {
      playing = true;
      t0 = performance.now();
      tick();
    } else {
      play.textContent = "Play";
    }
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      btns.innerHTML = "";
    };
  }

  window.PaperAnim = { mount: mount };
})();