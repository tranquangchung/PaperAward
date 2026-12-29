/* zero-shot-cross-modal-neurips2013 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/social-circles-neurips2012.js.
 * Usage: <script src="assets/anim/zero-shot-cross-modal-neurips2013.js"></script>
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

  /* ============ scene 1 - the pipeline (Figure 1) ============ */
  step("A test image is mapped into a word space learned from text. Seen classes form blobs there; an unseen cat or truck lands near its own word vector anyway.",
    "Cross-modal zero-shot: text-learned word space + manifold check", function (g) {
      var a = [], arrow = arrowFn(a);
      /* test image */
      a.push(S("rect", { x: 70, y: 190, width: 130, height: 110, rx: 10, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 135, 240, "test image x", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 135, 264, "12,800-d features", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* mapping network */
      a.push(S("rect", { x: 268, y: 205, width: 132, height: 80, rx: 10, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue, opacity: 0 }, g));
      TX(g, 334, 238, "mapping θ", { "font-size": 15, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 334, 260, "two-layer NN", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(205, 245, 262, 245, C.sub, g);
      /* word space panel */
      a.push(S("rect", { x: 452, y: 112, width: 462, height: 328, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 683, 138, "semantic word space (50-d)", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* seen blobs */
      function seenBlob(cx, cy, label, col) {
        a.push(S("ellipse", { cx: cx, cy: cy, rx: 52, ry: 36, fill: col, "fill-opacity": 0.16, opacity: 0 }, g));
        TX(g, cx, cy - 46, label, { "font-size": 14, "text-anchor": "middle", fill: col, opacity: 0 });
      }
      seenBlob(560, 210, "dog", C.blue);
      seenBlob(760, 228, "car", C.blue);
      seenBlob(860, 300, "plane", C.blue);
      seenBlob(660, 310, "deer", C.blue);
      /* unseen: red points near unseen word vectors */
      a.push(S("circle", { cx: 800, cy: 380, r: 6, fill: C.red, opacity: 0 }, g));
      TX(g, 828, 385, "w_cat", { "font-size": 13, fill: C.red, opacity: 0 });
      a.push(S("circle", { cx: 560, cy: 390, r: 6, fill: C.red, opacity: 0 }, g));
      TX(g, 572, 395, "w_truck", { "font-size": 13, fill: C.red, opacity: 0 });
      TX(g, 690, 420, "cat & truck: unseen — zero training images", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      arrow(404, 245, 448, 245, C.sub, g);
      /* banner */
      a.push(S("rect", { x: 150, y: 456, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 476, "Map → check seen manifold → route novel images to word vectors", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - grounding the mapping (eq. 1) ============ */
  step("Training is one regression: every image of a seen class is pulled onto its class-name word vector. That is all that grounds the text space visually.",
    "Eq. (1): minimize squared distance to word vectors", function (g) {
      var a = [], arrow = arrowFn(a);
      /* equation */
      TX(g, 480, 140, "J(θ) = Σ_{y∈Yₛ} Σ_{x∈Xᵧ} ‖ wᵧ − θ⁽²⁾ tanh(θ⁽¹⁾ x) ‖²", { "font-size": 21, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 168, "θ⁽¹⁾ ∈ ℝ^(h×12,800) features→hidden   ·   θ⁽²⁾ ∈ ℝ^(50×h) hidden→word space", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* image cluster */
      var pts = [[190, 300], [220, 270], [245, 320], [200, 350], [255, 280]];
      TX(g, 220, 250, "images of 'dog'", { "font-size": 14, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var i;
      for (i = 0; i < pts.length; i++) a.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: C.blue, opacity: 0 }, g));
      /* word vector target */
      a.push(S("rect", { x: 668, y: 302, width: 14, height: 14, fill: C.orange, transform: "rotate(45 675 309)", opacity: 0 }, g));
      TX(g, 675, 348, "w_dog (from text)", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      for (i = 0; i < 3; i++) arrow(pts[i][0] + 12, pts[i][1] + 2, 660, 305 + i * 6, C.orange, g);
      TX(g, 460, 290, "train: pull together", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 456, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 476, "After training, image space and text space share one geometry", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - novelty: Gaussian vs LoOP ============ */
  step("Now the gate: is the image on the seen manifold? A Gaussian density test is liberal; LoOP — a normalized local-outlier probability — is the conservative winner.",
    "Two novelty detectors · k = 20 neighbors, λ = 3", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left panel: Gaussian threshold */
      a.push(S("rect", { x: 70, y: 120, width: 380, height: 250, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 260, 148, "Gaussian threshold (liberal)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("ellipse", { cx: 230, cy: 250, rx: 100, ry: 62, fill: C.blue, "fill-opacity": 0.14, opacity: 0 }, g));
      a.push(S("ellipse", { cx: 230, cy: 250, rx: 128, ry: 82, fill: "none", stroke: C.red, "stroke-dasharray": "6 5", opacity: 0 }, g));
      TX(g, 230, 352, "density below Tᵧ? → unseen", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 372, 172, "seen blob", { "font-size": 12, fill: C.blue, opacity: 0 });
      TX(g, 360, 300, "threshold", { "font-size": 12, fill: C.red, opacity: 0 });
      /* right panel: LoOP */
      a.push(S("rect", { x: 510, y: 120, width: 380, height: 250, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 700, 148, "LoOP (conservative)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 700, 196, "lof(f) = pdist(f, C(f)) ⁄ meanₚ pdist(f, C(q)) − 1", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 700, 232, "LoOP(f) = max(0, erf( lof(f) ⁄ Z(Fₛ) ))", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 700, 270, "C(f): the k = 20 nearest seen points", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 700, 296, "Z(Fₛ): typical lof of training points", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 700, 336, "→ calibrated probability in [0, 1]", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 400, width: 660, height: 56, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 424, "Avg accuracy over seen + unseen images (MNIST, cat & truck hidden):", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 446, "Gaussian 0.58667   vs   LoOP 0.6557", { "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - joint prediction (routing) ============ */
  step("One formula unifies the pipeline: the class posterior sums over the visibility variable — seen images go to a softmax, unseen images to their nearest word vector.",
    "p(y|x) marginalizes over V ∈ {seen, unseen}", function (g) {
      var a = [], arrow = arrowFn(a);
      TX(g, 480, 132, "p(y | x) = Σ_{V∈{s,u}} P(y | V, ·) · P(V | x, ·)", { "font-size": 19, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* test image */
      a.push(S("rect", { x: 415, y: 160, width: 130, height: 52, rx: 10, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 480, 192, "image x", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* decision */
      arrow(480, 214, 480, 246, C.sub, g);
      a.push(S("polygon", { points: "480,250 610,300 480,350 350,300", fill: C.line, "fill-opacity": 0.6, stroke: C.line, opacity: 0 }, g));
      TX(g, 480, 296, "on the seen", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 316, "manifold?", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* seen branch */
      arrow(352, 306, 232, 340, C.blue, g);
      TX(g, 280, 306, "V = seen", { "font-size": 13, fill: C.blue, opacity: 0 });
      a.push(S("rect", { x: 80, y: 348, width: 290, height: 92, rx: 10, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, opacity: 0 }, g));
      TX(g, 225, 378, "softmax over original features", { "font-size": 14, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 225, 404, "dog · car · plane · deer · ship …", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* unseen branch */
      arrow(608, 306, 728, 340, C.red, g);
      TX(g, 640, 306, "V = unseen", { "font-size": 13, fill: C.red, opacity: 0 });
      a.push(S("rect", { x: 590, y: 348, width: 290, height: 92, rx: 10, fill: C.red, "fill-opacity": 0.12, stroke: C.red, opacity: 0 }, g));
      TX(g, 735, 378, "nearest zero-shot word vector", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 735, 404, "… or 'cat' — never seen in training", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 250, y: 458, width: 460, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 478, "Two questions: 'known class?' then 'which class?'", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - results: zero-shot pair accuracy (Figure 3) ============ */
  step("Zero-shot accuracy follows semantic distance: confusable pairs like cat–dog stall near 0.50, while distant pairs like cat–truck reach 0.91 — chance is 0.10.",
    "MNIST · LoOP · 10 classes, one withheld pair at a time", function (g) {
      var a = [], arrow = arrowFn(a);
      var pairs = [
        ["cat–dog", 0.50, C.red, ".50"], ["plane–auto", 0.645, C.orange, ".645"], ["auto–deer", 0.76, C.orange, ".76"],
        ["deer–ship", 0.83, C.teal, ".83"], ["cat–truck", 0.91, C.teal, ".91"]
      ];
      var baseY = 400, topY = 150, maxV = 1.0, x0 = 150, bw = 96, gap = 42;
      /* axes */
      a.push(S("line", { x1: 120, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      /* chance line 0.10 */
      var cy = baseY - (0.10 / maxV) * (baseY - topY);
      a.push(S("line", { x1: 120, y1: cy, x2: 900, y2: cy, stroke: C.dim, "stroke-dasharray": "5 5", opacity: 0 }, g));
      TX(g, 892, cy - 8, "chance 0.10", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 });
      var i;
      for (i = 0; i < pairs.length; i++) {
        var h = (pairs[i][1] / maxV) * (baseY - topY);
        var x = x0 + i * (bw + gap);
        a.push(S("rect", { x: x, y: baseY - h, width: bw, height: h, rx: 4, fill: pairs[i][2], "fill-opacity": 0.75, opacity: 0 }, g));
        TX(g, x + bw / 2, baseY - h - 10, pairs[i][3], { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + bw / 2, baseY + 24, pairs[i][0].split("–")[0], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + bw / 2, baseY + 42, "vs " + pairs[i][0].split("–")[1], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 510, 466, "closer word vectors → harder zero-shot call", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("The takeaway: ground images in a text space, then the unseen class announces itself as a stranger — 0.91 for cat–truck, and novelty false positives fall 78% → 12%.",
    "Headline numbers · Socher et al., NeurIPS 2013 · 1,600+ citations", function (g) {
      var a = [], arrow = arrowFn(a);
      function card(x, y, w, big, bigCol, l1, l2) {
        a.push(S("rect", { x: x, y: y, width: w, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, x + w / 2, y + 52, big, { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: bigCol, opacity: 0 });
        TX(g, x + w / 2, y + 80, l1, { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + w / 2, y + 100, l2, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      card(90, 130, 370, "0.91", C.teal, "cat–truck zero-shot accuracy", "confusable cat–dog stalls at ≈0.50");
      card(500, 130, 370, "74.25%", C.blue, "Bayesian vs 45.25% attribute-based", "novelty-model comparison (Section 6.4)");
      card(90, 268, 370, "78% → 12%", C.orange, "false-positive rate of outlier flagging", "image space vs semantic word space");
      card(500, 268, 370, "52.7%", C.purple, "CIFAR-100, 6 zero-shot classes", "two-layer mapping vs 42.2% one-layer");
      /* banner */
      a.push(S("rect", { x: 150, y: 418, width: 660, height: 56, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 442, "Text-learned word vectors are the bridge: images and class names", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "share one space, so new classes need no images — only a name.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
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
    TX(svg, 40, 54, "Zero-Shot Learning Through Cross-Modal Transfer", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Socher, Ganjoo, Sridhar, Bastani, Manning, Ng · Stanford · NeurIPS 2013", { "font-size": 17, fill: C.sub });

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