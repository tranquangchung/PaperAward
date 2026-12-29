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

  // ---- Scene 1: the problem - labels are expensive, pretext tasks lag ----
  step("Unsupervised features existed - but they lagged supervised by huge margins.",
       "Source: paper §1, Table 4 (ImageNet top-1, conv5)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Deep features need labels - and labels cost human hours per image.", 13, C.sub, 600, "middle"));
    flat.push(TX(g, 480, 146, "Early pretext tasks (context, colorization, jigsaw, GANs) fell far short of real labels.", 13, C.sub, 400, "middle"));
    // bar chart: ImageNet conv5 top-1
    flat.push(box(g, 60, 175, 380, 265, C.line));
    flat.push(TX(g, 80, 203, "ImageNet top-1, conv5 features (%)", 13, C.ink, 700));
    var bars = [
      { lab: "Random init", val: 12.0, col: C.red },
      { lab: "best prior unsup.", val: 35.2, col: C.orange },
      { lab: "ImageNet labels", val: 59.7, col: C.teal }
    ];
    bars.forEach(function (b, i) {
      var y = 225 + i * 62;
      flat.push(TX(g, 80, y + 12, b.lab, 12, C.sub));
      flat.push(S("rect", { x: 80, y: y + 20, width: b.val * 4.4, height: 20, rx: 4, fill: b.col }, g));
      flat.push(TX(g, 80 + b.val * 4.4 + 10, y + 35, String(b.val), 13, b.col, 700));
    });
    flat.push(TX(g, 250, 428, "a 24.5-point gap", 12, C.dim, 400, "middle"));
    // right column
    var grp = [box(g, 480, 175, 430, 150, C.gold)];
    grp.push(TX(g, 500, 205, "The question", 15, C.gold, 700));
    grp.push(TX(g, 500, 233, "Can a FREE training signal be simple enough to scale,", 13, C.ink));
    grp.push(TX(g, 500, 255, "yet rich enough to force genuinely semantic features?", 13, C.ink));
    grp.push(TX(g, 500, 285, "Prior recipes: predict color · reassemble jigsaw pieces ·", 12, C.dim));
    grp.push(TX(g, 500, 305, "guess context · fool a discriminator - all left a big gap.", 12, C.dim));
    flat = flat.concat(grp);
    flat.push(box(g, 480, 345, 430, 95, C.line));
    flat.push(TX(g, 500, 375, "This paper's answer: predict the image rotation.", 14, C.teal, 700));
    flat.push(TX(g, 500, 400, "The augmentation records the label - supervision is free,", 12, C.sub));
    flat.push(TX(g, 500, 420, "and solving it requires understanding the image.", 12, C.sub));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the pretext task - rotation is the label ----
  step("The pretext task: rotate an image, predict which rotation was applied.",
       "Source: paper §2, Fig 2", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Sample an angle y from {0, 90, 180, 270} degrees - the angle you picked IS the label.", 13, C.sub, 600, "middle"));
    var copies = [
      { x: 90,  lab: "X  (0 deg)",   dir: "up" },
      { x: 300, lab: "X_90 (90 deg)",  dir: "right" },
      { x: 510, lab: "X_180 (180 deg)", dir: "down" },
      { x: 720, lab: "X_270 (270 deg)", dir: "left" }
    ];
    copies.forEach(function (cd) {
      var y = 155, s = 130, cx = cd.x + s / 2, cy = y + s / 2;
      flat.push(box(g, cd.x, y, s, s, C.line));
      var ends = { up: [cx, cy - 34], right: [cx + 34, cy], down: [cx, cy + 34], left: [cx - 34, cy] };
      var e = ends[cd.dir];
      flat.push(arrowLine(g, cx, cy, e[0], e[1], C.teal));
      flat.push(S("circle", { cx: e[0], cy: e[1], r: 4, fill: C.teal }, g));
      flat.push(TX(g, cx, y + s + 22, cd.lab, 12, C.sub, 400, "middle"));
    });
    flat.push(arrowLine(g, 480, 330, 480, 360, C.dim));
    var grp = [box(g, 260, 360, 440, 60, C.blue)];
    grp.push(TX(g, 480, 385, "ConvNet F(.)  -  conv features + 4-way head", 14, C.blue, 700, "middle"));
    grp.push(TX(g, 480, 407, "outputs the probability F_y for each of the four rotations", 12, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    flat.push(box(g, 150, 440, 660, 44, C.gold));
    flat.push(TX(g, 480, 468, "loss = -log F_y(X_y)      cross-entropy with a free label", 15, C.gold, 700, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: why it works - the hidden curriculum ----
  step("Why it works: spotting the rotation requires object knowledge.",
       "Source: paper §2.2-2.3, Figs 3-4", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Objects in photos have a dominant orientation - so answering 'rotated how?'", 13, C.sub, 600, "middle"));
    flat.push(TX(g, 480, 146, "forces the network to learn exactly what semantic features encode.", 13, C.sub, 400, "middle"));
    var chain = [
      { x: 60,  col: C.blue,   name: "1. Find the object",  l: ["localize the salient regions", "before any orientation", "can even be judged"] },
      { x: 350, col: C.purple, name: "2. Type and pose",   l: ["recognize cat vs plane vs car", "and how each is usually", "depicted in photos"] },
      { x: 640, col: C.gold,   name: "3. Apply the prior", l: ["upside-down cat means a", "big rotation - the prior", "IS the feature knowledge"] }
    ];
    chain.forEach(function (cd) {
      var grp = [box(g, cd.x, 185, 260, 145, cd.col)];
      grp.push(TX(g, cd.x + 16, 213, cd.name, 15, cd.col, 700));
      cd.l.forEach(function (s, i) { grp.push(TX(g, cd.x + 16, 241 + i * 22, s, 12, C.ink)); });
      flat = flat.concat(grp);
    });
    flat.push(arrowLine(g, 322, 257, 348, 257, C.dim));
    flat.push(arrowLine(g, 612, 257, 638, 257, C.dim));
    flat.push(box(g, 160, 365, 640, 52, C.teal));
    flat.push(TX(g, 480, 397, "=> the pretext silently teaches objects, orientation and pose priors", 15, C.teal, 700, "middle"));
    flat.push(TX(g, 480, 448, "Evidence: attention maps light up on objects like a supervised model's (Fig 3);", 12, C.dim, 400, "middle"));
    flat.push(TX(g, 480, 468, "first-layer filters are oriented edges - with MORE variety than supervised (Fig 4).", 12, C.dim, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: the training recipe ----
  step("Two cheap recipes; the features - not the head - are the product.",
       "Source: paper §3.1-3.2, implementation details", function (g) {
    var flat = [];
    var cards = [
      { x: 50,  col: C.blue,   name: "CIFAR-10 recipe", l: ["NIN-style, 3-5 conv blocks", "SGD batch 128, lr 0.1 (drop 5x @ 30/60/80)", "100 epochs; 2nd conv block = best features"] },
      { x: 510, col: C.purple, name: "ImageNet recipe", l: ["AlexNet variant + batch norm", "SGD batch 192, lr 0.01 (drop 10x @ 10/20)", "30 epochs - about 2 days on ONE GPU"] }
    ];
    cards.forEach(function (cd) {
      var grp = [box(g, cd.x, 125, 400, 140, cd.col)];
      grp.push(TX(g, cd.x + 18, 155, cd.name, 15, cd.col, 700));
      cd.l.forEach(function (s, i) { grp.push(TX(g, cd.x + 18, 185 + i * 24, s, 12, C.ink)); });
      flat = flat.concat(grp);
    });
    var pipe = ["All 4 rotated copies per batch", "Predict the rotation", "Free-label cross-entropy", "SGD updates F"];
    pipe.forEach(function (s, i) {
      var x = 40 + i * 230;
      flat.push(box(g, x, 310, 190, 66, C.line));
      var words = s.split(" ");
      flat.push(TX(g, x + 95, 337, words.slice(0, Math.ceil(words.length / 2)).join(" "), 12, C.ink, 600, "middle"));
      flat.push(TX(g, x + 95, 357, words.slice(Math.ceil(words.length / 2)).join(" "), 12, C.ink, 400, "middle"));
      if (i < 3) flat.push(arrowLine(g, x + 192, 343, x + 228, 343, C.dim));
    });
    flat.push(box(g, 130, 415, 700, 50, C.gold));
    flat.push(TX(g, 480, 446, "Then: discard the rotation head, freeze conv blocks - features ship.", 15, C.gold, 700, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: results - close to supervised, far ahead of unsupervised ----
  step("Results: within ~2 points of supervised, 4-8 points ahead of unsupervised.",
       "Source: paper Tables 3, 4, 7", function (g) {
    var flat = [];
    function card(x, title, bars, note) {
      var grp = [box(g, x, 135, 280, 250, C.line)];
      grp.push(TX(g, x + 16, 163, title, 13, C.ink, 700));
      bars.forEach(function (b, i) {
        var y = 185 + i * 62;
        grp.push(TX(g, x + 16, y + 10, b[0], 11, C.sub));
        grp.push(S("rect", { x: x + 16, y: y + 16, width: b[1] * 1.7, height: 16, rx: 3, fill: b[2] }, g));
        grp.push(TX(g, x + 16 + b[1] * 1.7 + 8, y + 29, b[3], 11, b[2], 700));
      });
      grp.push(TX(g, x + 16, 375, note, 11, C.dim));
      return grp;
    }
    flat = flat.concat(card(40, "CIFAR-10 top-1 (%)", [
      ["Supervised NIN", 92.8, C.teal, "92.80"],
      ["RotNet + conv (ours)", 91.16, C.gold, "91.16"],
      ["Random init + conv", 72.5, C.dim, "72.50"]
    ], "gap: only 1.64 pts"));
    flat = flat.concat(card(340, "ImageNet top-1, conv5 (%)", [
      ["ImageNet labels", 59.7, C.teal, "59.7"],
      ["RotNet (ours)", 43.8, C.gold, "43.8"],
      ["best prior unsup.", 35.2, C.orange, "35.2"]
    ], "+8.6 pts over unsupervised"));
    flat = flat.concat(card(640, "VOC 2007 detection mAP (%)", [
      ["Supervised features", 56.8, C.teal, "56.8"],
      ["RotNet (ours)", 54.4, C.gold, "54.4"],
      ["Jigsaw (best prior)", 53.2, C.orange, "53.2"]
    ], "gap: only 2.4 pts"));
    flat.push(TX(g, 480, 425, "Wins every benchmark tested - and on semi-supervised CIFAR-10 it beats", 13, C.sub, 600, "middle"));
    flat.push(TX(g, 480, 447, "the supervised model whenever labels drop below 1000 per category (Fig 5b).", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("Headline: a free label, real semantics.",
       "Source: paper §4", function (g) {
    var flat = [];
    function tile(x, y, col, val, l1, l2) {
      var grp = [box(g, x, y, 420, 130, col)];
      grp.push(TX(g, x + 22, y + 44, val, 22, col, 800));
      grp.push(TX(g, x + 22, y + 76, l1, 13, C.sub));
      grp.push(TX(g, x + 22, y + 98, l2, 13, C.sub));
      return grp;
    }
    flat = flat.concat(tile(50, 125, C.gold, "Free labels", "the rotation angle is recorded by the augment", "train on ALL unlabeled images"));
    flat = flat.concat(tile(490, 125, C.teal, "-1.64 pts vs supervised", "CIFAR-10: 91.16 vs 92.80, same architecture", "VOC detection: 54.4 vs 56.8 mAP"));
    flat = flat.concat(tile(50, 280, C.blue, "+8.6 pts unsupervised SOTA", "ImageNet conv5: 43.8 vs 35.2 best prior", "wins on every benchmark tested"));
    flat = flat.concat(tile(490, 280, C.purple, "Pretext-task era", "with jigsaw: the template for SSL vision", "kin to SimCLR, MoCo, BYOL"));
    flat.push(TX(g, 480, 458, "arxiv.org/abs/1803.07728   ·   github.com/gidariss/FeatureLearningRotNet", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Self-supervised learning by predicting image rotations in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Self-Supervised Learning by Predicting Image Rotations", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Gidaris, Singh & Komodakis, ICLR 2018 - rotation prediction as a label-free pretext task", 15, C.sub);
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