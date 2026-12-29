/* social-circles-neurips2012 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fedrep-icml2021.js.
 * Usage: <script src="assets/anim/social-circles-neurips2012.js"></script>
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

  /* ============ scene 1 - the task: ego-network with circles (Figure 1) ============ */
  step("Your friends form circles — family, college, work — that overlap and nest. Recover them from the friend network alone.",
    "Task: unsupervised clustering on one ego-network; the ego is not a node", function (g) {
      var a = [], arrow = arrowFn(a);
      function blob(cx, cy, rx, ry, col, op) {
        a.push(S("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: col, "fill-opacity": 0.16, opacity: 0 }, g));
      }
      function node(x, y, col, r) {
        a.push(S("circle", { cx: x, cy: y, r: r || 5, fill: col, opacity: 0 }, g));
      }
      function edge(x1, y1, x2, y2, col) {
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.2, opacity: 0 }, g));
      }
      blob(330, 245, 155, 112, C.blue, 0.16);
      blob(565, 225, 165, 105, C.orange, 0.15);
      blob(795, 330, 105, 80, C.teal, 0.16);
      TX(g, 330, 158, "college friends", { "font-size": 15, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 585, 145, "work friends", { "font-size": 15, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 795, 262, "family", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var coll = [[250,230],[310,195],[370,235],[290,285],[360,300],[420,260]];
      var work = [[520,180],[590,170],[650,210],[560,250],[630,270],[700,230]];
      var fam = [[760,310],[820,300],[790,360],[850,350]];
      var i;
      for (i = 0; i < coll.length; i++) { node(coll[i][0], coll[i][1], C.blue); edge(coll[i][0], coll[i][1], coll[(i + 1) % coll.length][0], coll[(i + 1) % coll.length][1], C.blue); }
      for (i = 0; i < work.length; i++) { node(work[i][0], work[i][1], C.orange); edge(work[i][0], work[i][1], work[(i + 2) % work.length][0], work[(i + 2) % work.length][1], C.orange); }
      for (i = 0; i < fam.length; i++) { node(fam[i][0], fam[i][1], C.teal); edge(fam[i][0], fam[i][1], fam[(i + 1) % fam.length][0], fam[(i + 1) % fam.length][1], C.teal); }
      /* shared member between college and work (overlap) */
      node(445, 245, C.ink, 6);
      edge(420, 260, 445, 245, C.sub); edge(445, 245, 520, 180, C.sub); edge(445, 245, 420, 260, C.sub);
      TX(g, 445, 215, "in both", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* ego */
      a.push(S("circle", { cx: 480, cy: 435, r: 8, fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g));
      TX(g, 500, 440, "ego (the user)", { "font-size": 13, fill: C.ink, opacity: 0 });
      edge(475, 428, 310, 195, C.dim); edge(480, 427, 590, 170, C.dim); edge(487, 428, 790, 360, C.dim);
      /* banner */
      a.push(S("rect", { x: 160, y: 458, width: 640, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 478, "Facebook ground truth: ~25% of circles nested · 50% overlap · 25% disjoint", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - the model: one equation (eq. 1) ============ */
  step("One equation decides every friendship: shared circles boost a link, missing circles penalize it. Each circle k has its own similarity weights θk.",
    "Latent circles → edge probability, eq. (1)", function (g) {
      var a = [], arrow = arrowFn(a);
      /* two friends */
      a.push(S("circle", { cx: 320, cy: 190, r: 14, fill: C.blue, opacity: 0 }, g));
      TX(g, 320, 160, "x", { "font-size": 18, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("circle", { cx: 640, cy: 190, r: 14, fill: C.blue, opacity: 0 }, g));
      TX(g, 640, 160, "y", { "font-size": 18, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 334, y1: 190, x2: 626, y2: 190, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g));
      TX(g, 480, 178, "edge?", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* boost card */
      a.push(S("rect", { x: 150, y: 240, width: 300, height: 110, rx: 10, fill: C.line, opacity: 0 }, g));
      TX(g, 300, 268, "circles containing BOTH", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 300, 300, "+ ⟨φ(x,y), θ₁⟩ + ⟨φ(x,y), θ₂⟩ …", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 300, 328, "features they share, weighted per circle", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* penalty card */
      a.push(S("rect", { x: 510, y: 240, width: 300, height: 110, rx: 10, fill: C.line, opacity: 0 }, g));
      TX(g, 660, 268, "circles containing NEITHER", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 660, 300, "− α₁⟨φ(x,y), θ₁⟩ − α₂⟨…⟩ …", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 660, 328, "α trades off the two effects", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(300, 240, 420, 205, C.teal, g);
      arrow(660, 240, 540, 205, C.red, g);
      /* equation banner */
      a.push(S("rect", { x: 120, y: 385, width: 720, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 480, 411, "p((x,y) ∈ E)  ∝  exp( Σ circles∋x,y ⟨φ, θₖ⟩ − Σ others αₖ⟨φ, θₖ⟩ )", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 436, "θₖ = which profile similarities made circle k form — one circle may be 'same school', another 'same town'", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - features from profile trees (Figure 2) ============ */
  step("Profiles are trees. Comparing two trees gives a binary 'do we differ?' vector — fine-grained, or compressed to shared categories.",
    "Feature construction, eqs. (10)–(14)", function (g) {
      var a = [];
      function tnode(x, y, w, txt, col) {
        a.push(S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: col, opacity: 0 }, g));
        TX(g, x + w / 2, y + 16, txt, { "font-size": 12, "text-anchor": "middle", fill: C.bg, "font-weight": 700, opacity: 0 });
      }
      TX(g, 150, 125, "user x", { "font-size": 14, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 150, 285, "user y", { "font-size": 14, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      tnode(60, 150, 90, "first name", C.blue); tnode(60, 182, 90, "work", C.blue); tnode(60, 214, 90, "education", C.blue);
      tnode(200, 150, 130, "Cryptanalyst", C.blue); tnode(200, 182, 100, "GC&CS", C.blue); tnode(200, 214, 120, "Cambridge", C.blue);
      tnode(60, 310, 90, "first name", C.purple); tnode(60, 342, 90, "work", C.purple); tnode(60, 374, 90, "education", C.purple);
      tnode(200, 310, 130, "Cryptanalyst", C.purple); tnode(200, 342, 100, "Royal Navy", C.purple); tnode(200, 374, 120, "Princeton", C.purple);
      /* difference strip */
      TX(g, 470, 125, "σ(x,y): differ at each leaf?", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var bits = [["first name", "1"], ["work:company", "1"], ["work:position", "0"], ["edu:name", "1"], ["edu:type", "0"]];
      var i;
      for (i = 0; i < bits.length; i++) {
        a.push(S("rect", { x: 400, y: 140 + i * 30, width: 150, height: 24, rx: 5, fill: C.line, opacity: 0 }, g));
        TX(g, 412, 157 + i * 30, bits[i][0], { "font-size": 12.5, fill: C.sub, opacity: 0 });
        TX(g, 535, 157 + i * 30, bits[i][1], { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: bits[i][1] === "1" ? C.red : C.teal, opacity: 0 });
      }
      TX(g, 470, 315, "edge feature", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 400, y: 328, width: 150, height: 28, rx: 6, fill: C.line, opacity: 0 }, g));
      TX(g, 475, 347, "φ = (1; −σ)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* compressed note */
      a.push(S("rect", { x: 610, y: 140, width: 270, height: 216, rx: 10, fill: C.line, opacity: 0 }, g));
      TX(g, 745, 170, "compressed σ′", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 745, 198, "sum bits per category:", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 745, 226, "keeps 'same work', drops 'which'", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 745, 266, "4,122 dims  →  26 / 6 / 2", { "font-size": 16, "text-anchor": "middle", "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 745, 292, "(Facebook / Google+ / Twitter)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 745, 330, "constant '1' ⇒ connectivity alone", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 745, 348, "can predict membership", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - learning: QPBO + gradient ascent + BIC ============ */
  step("Learning alternates two exact-ish steps: memberships via pseudo-boolean optimization (QPBO), weights via sparse gradient ascent. BIC even picks how many circles.",
    "Coordinate ascent, eqs. (4)–(9)", function (g) {
      var a = [], arrow = arrowFn(a);
      function box(x, y, w, h, title, lines, col) {
        a.push(S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.line, stroke: col, "stroke-width": 1.5, opacity: 0 }, g));
        TX(g, x + w / 2, y + 28, title, { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: col, opacity: 0 });
        var i;
        for (i = 0; i < lines.length; i++) TX(g, x + w / 2, y + 54 + i * 20, lines[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      box(90, 140, 320, 118, "Membership step", ["each circle Cₖ in random order:", "pairwise 0/1 energy → QPBO solver"], C.blue);
      box(550, 140, 320, 118, "Parameter step", ["gradient ascent on θ (concave)", "+ ℓ₁ penalty ⇒ sparse, readable"], C.orange);
      arrow(410, 180, 550, 180, C.sub, g);
      arrow(550, 220, 410, 220, C.sub, g);
      TX(g, 480, 168, "fix Θ", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 240, "fix C", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 300, "repeat until memberships stop changing", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      box(230, 330, 500, 100, "How many circles?  K by BIC", ["BIC(K) ≃ −2·log-likelihood + |Θ_K|·log|E|", "fit for each K, keep the minimum — no supervision"], C.teal);
      arrow(480, 330, 480, 306, C.teal, g);
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - results: 1−BER bars (Figure 3) ============ */
  step("Against hand-labeled circles: the model beats or matches the best baseline everywhere, with a 43% BER gain on Facebook. Random circles would score 0.5.",
    "Accuracy = 1 − Balanced Error Rate, Figure 3", function (g) {
      var a = [];
      var Y0 = 420, H = 250, vmin = 0.5, vmax = 0.9;
      function py(v) { return Y0 - (v - vmin) / (vmax - vmin) * H; }
      var i;
      a.push(S("line", { x1: 120, y1: Y0, x2: 900, y2: Y0, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      [0.5, 0.6, 0.7, 0.8, 0.9].forEach(function (v) {
        a.push(S("line", { x1: 120, y1: py(v), x2: 900, y2: py(v), stroke: C.line, "stroke-width": 0.6, opacity: 0 }, g));
        TX(g, 112, py(v) + 4, v.toFixed(1), { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 });
      });
      var groups = [
        { name: "Facebook", cx: 260, base: 0.77, ours: 0.84, gain: "+43%" },
        { name: "Google+", cx: 500, base: 0.72, ours: 0.72, gain: "+26%" },
        { name: "Twitter", cx: 740, base: 0.70, ours: 0.70, gain: "+16%" }
      ];
      for (i = 0; i < groups.length; i++) {
        var G = groups[i], bw = 46;
        a.push(S("rect", { x: G.cx - bw - 6, y: py(G.base), width: bw, height: Y0 - py(G.base), fill: C.grey, opacity: 0 }, g));
        a.push(S("rect", { x: G.cx + 6, y: py(G.ours), width: bw, height: Y0 - py(G.ours), fill: C.teal, opacity: 0 }, g));
        TX(g, G.cx - bw / 2 - 6, py(G.base) - 8, G.base.toFixed(2), { "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-weight": 700, opacity: 0 });
        TX(g, G.cx + bw / 2 + 6, py(G.ours) - 8, G.ours.toFixed(2), { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 800, opacity: 0 });
        TX(g, G.cx, Y0 + 24, G.name, { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, G.cx, Y0 + 46, "BER gain vs nearest: " + G.gain, { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      }
      a.push(S("rect", { x: 150, y: 478, width: 20, height: 12, fill: C.grey, opacity: 0 }, g));
      TX(g, 178, 489, "best baseline (block-LDA)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 390, y: 478, width: 20, height: 12, fill: C.teal, opacity: 0 }, g));
      TX(g, 418, 489, "ours (φ₁ features)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 620, 489, "F1: 0.59 / 0.38 / 0.34", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline ============ */
  step("Takeaway: hard multi-membership plus network plus profiles recovers overlapping, nested circles — and explains why each formed.",
    "McAuley & Leskovec, NeurIPS 2012", function (g) {
      var a = [];
      function card(x, big, label, col) {
        a.push(S("rect", { x: x, y: 150, width: 260, height: 190, rx: 12, fill: C.line, opacity: 0 }, g));
        TX(g, x + 130, 235, big, { "font-size": 44, "font-weight": 800, "text-anchor": "middle", fill: col, opacity: 0 });
        var lines = label.split("\n"), i;
        for (i = 0; i < lines.length; i++) TX(g, x + 130, 280 + i * 20, lines[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      card(60, "0.84", "Facebook accuracy (1−BER)\nbest baseline: 0.77\nsignificant at 1% level", C.teal);
      card(350, "5,541", "hand-labeled circles across\n1,143 ego-networks · 3 platforms\n(SNAP benchmark dataset)", C.blue);
      card(640, "8", "baselines compared:\nSBMs, Block-LDA, clustering,\nembeddings, multi-assign…", C.orange);
      a.push(S("rect", { x: 120, y: 380, width: 720, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 480, 404, "Hard multi-membership + network + profile features", { "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 480, 426, "⇒ overlapping, nested circles that explain themselves", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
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
    TX(svg, 40, 54, "Learning to Discover Social Circles in Ego Networks", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "McAuley, Leskovec · Stanford · NeurIPS 2012", { "font-size": 17, fill: C.sub });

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
