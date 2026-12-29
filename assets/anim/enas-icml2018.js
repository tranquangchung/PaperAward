/* ENAS (ICML 2018, arXiv 1802.03268) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/enas-icml2018.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function node(g, x, y, r, label, col) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x, y + 5, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    return [c, t];
  }
  function edge(g, x1, y1, x2, y2, col, w, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 1.5, "stroke-dasharray": dash || "none", opacity: 0 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — the cost problem ============ */
  step("Classic NAS trains every candidate architecture from scratch to score it. Zoph & Le spent 800 GPUs for 21–28 days per search.",
    "Table 2: NAS on CIFAR-10 — 800 GPUs × 21–28 days of search.",
    function (g) {
      TX(g, 60, 116, "Classic NAS: every candidate = a full training run", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var row = [], i;
      for (i = 0; i < 5; i++) {
        row.push(box(g, 80 + i * 130, 150, 108, 64, "architecture " + (i + 1), C.dim, 12));
        row.push(TX(g, 80 + i * 130 + 54, 234, "train from scratch", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var dots = TX(g, 770, 190, "…", { "font-size": 26, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var big = TX(g, 480, 310, "800 GPUs", { "font-size": 44, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var big2 = TX(g, 480, 356, "× 21–28 days", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 410, "Each sampled child must be fully trained, validated, then scored.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 436, "That is tens of thousands of GPU-days for one architecture search.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.35, 0, 1));
          show([row, dots], s1);
          show([big], ease(clamp((t - 0.4) / 0.2, 0, 1)));
          show([big2], ease(clamp((t - 0.55) / 0.2, 0, 1)));
          show(note, ease(clamp((t - 0.7) / 0.15, 0, 1)));
          show(note2, ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — one shared DAG ============ */
  step("ENAS keeps one over-arching network: every subgraph of it is a valid candidate, and all children share the same weights ω.",
    "Figure 2 idea: an over-arching DAG — pruning edges gives a child architecture.",
    function (g) {
      TX(g, 60, 116, "One over-arching DAG holds every candidate", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* DAG: two input nodes, three hidden, one output */
      var px = [[160, 300], [160, 380], [320, 250], [320, 340], [320, 430], [500, 340]];
      var pl = ["h¹", "h⁰", "h¹", "h²", "h¹", "h⁴"];
      var allEdges = [[0, 2], [0, 3], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5], [0, 4], [2, 3]];
      var nds = [], i;
      var eds = [];
      for (i = 0; i < allEdges.length; i++) {
        eds.push(edge(g, px[allEdges[i][0]][0], px[allEdges[i][0]][1], px[allEdges[i][1]][0], px[allEdges[i][1]][1], C.dim, 1.4));
      }
      for (i = 0; i < px.length; i++) nds.push(node(g, px[i][0], px[i][1], 16, pl[i], C.blue));
      var pruned = [8, 9]; /* indices into allEdges: the edges the sampled child drops */
      var cap = TX(g, 60, 470, "full space = all 10 edges · teal = one sampled child · red dashed = dropped", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var t1 = TX(g, 700, 200, "child 1", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 700, 300, "child 2", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var t3 = TX(g, 700, 400, "child 3", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var sub = [
        TX(g, 700, 222, "avg-pool → sep-conv → id", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
        TX(g, 700, 322, "conv 3×3 → id → conv 5×5", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
        TX(g, 700, 422, "identity only + skip", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 })
      ];
      var wsh = TX(g, 700, 470, "all children reuse the SAME ω", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.3, 0, 1));
          show([nds, eds], s1);
          /* at t~0.45: teal = kept edges of the sampled child, red dashed = dropped */
          var e2 = ease(clamp((t - 0.4) / 0.25, 0, 1));
          for (var k = 0; k < eds.length; k++) {
            if (pruned.indexOf(k) !== -1) {
              eds[k].setAttribute("stroke", C.red);
              eds[k].setAttribute("stroke-dasharray", "5 4");
            } else {
              eds[k].setAttribute("stroke", C.teal);
            }
          }
          show(cap, e2);
          show([t1, sub[0]], ease(clamp((t - 0.5) / 0.15, 0, 1)));
          show([t2, sub[1]], ease(clamp((t - 0.62) / 0.15, 0, 1)));
          show([t3, sub[2]], ease(clamp((t - 0.74) / 0.15, 0, 1)));
          show(wsh, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — controller samples a child ============ */
  step("An LSTM controller (π, params θ) samples one child per round: for each node pair it picks an edge type and an operation.",
    "Figure 3 idea: each cell state h is an average of selected operations.",
    function (g) {
      TX(g, 60, 116, "The controller draws the next architecture", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ctl = box(g, 80, 170, 170, 90, "Controller LSTM\nθ, 100 units", C.orange, 13);
      var samp = arrow(g, 260, 215, 370, 215, C.orange);
      var sl = TX(g, 315, 200, "sample child", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* mini DAG child */
      var cx = [[430, 160], [430, 270], [590, 160], [590, 270]];
      var cl = ["hⁱ", "hᵒ", "hⁱ", "hᵒ"];
      var cnd = [], i;
      for (i = 0; i < 4; i++) cnd.push(node(g, cx[i][0], cx[i][1], 15, cl[i], C.teal));
      var ce = [
        edge(g, 430, 160, 590, 160, C.teal, 1.6),
        edge(g, 430, 270, 590, 270, C.teal, 1.6),
        edge(g, 430, 160, 590, 270, C.teal, 1.6, "4 3"),
        edge(g, 430, 270, 590, 160, C.teal, 1.6, "4 3")
      ];
      var ops = TX(g, 590, 330, "ops: conv 3×3 · sep-conv · avg-pool · id", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var eq = TX(g, 590, 358, "hᵗ = ⅓ (avg-pool(hᵗ⁻²) + sep-conv(hᵗ⁻¹) + id(hᵗ⁻¹))", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eqnote = TX(g, 590, 382, "= the paper's example cell: output averages three ops", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var space = TX(g, 175, 330, "each draw = one architecture", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var train = box(g, 430, 430, 320, 56, "train this child → reward R", C.blue, 13.5);
      var trA = arrow(g, 510, 400, 510, 424, C.dim);
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.25, 0, 1));
          show([ctl, samp, sl], s1);
          show([cnd, ce], ease(clamp((t - 0.3) / 0.25, 0, 1)));
          show([ops, eq, eqnote], ease(clamp((t - 0.45) / 0.25, 0, 1)));
          show(space, ease(clamp((t - 0.35) / 0.2, 0, 1)));
          show([train, trA], ease(clamp((t - 0.78) / 0.22, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — alternating optimization ============ */
  step("Two phases alternate: SGD on the shared weights ω, then 2,000 REINFORCE steps on the controller θ using one validation-minibatch reward.",
    "Equation 1: ∇θ J(θ) = E[ R · ∇θ log p(child; θ) ] — reward-weighted policy gradient.",
    function (g) {
      TX(g, 60, 116, "Alternating optimization of ω and θ", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ph1 = box(g, 110, 160, 300, 96, "Phase 1 — shared weights ω\nSGD on sampled children\n(minibatch 128, fixed θ)", C.blue, 13.5);
      var ph2 = box(g, 550, 160, 300, 96, "Phase 2 — controller θ\nREINFORCE, 2,000 steps\n(reward = val. minibatch loss)", C.orange, 13.5);
      var a1 = arrow(g, 410, 195, 545, 195, C.dim);
      var a2 = arrow(g, 545, 225, 410, 225, C.dim);
      var l1 = TX(g, 478, 180, "child + R", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 478, 250, "better sampling", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var eqb = box(g, 240, 310, 480, 74, "∇θ J(θ) = E R [ (1/B) Σᵦ Σₘ (R(m,ω) − b) ∇θ log π(m;θ) ]", C.teal, 13);
      var eqn = TX(g, 480, 412, "REINFORCE with a baseline b and batch B of sampled children", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var loop = TX(g, 480, 456, "…repeat: ω improves every child, θ improves the sampler…", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.25, 0, 1));
          show(ph1, s1);
          show([a1, l1], ease(clamp((t - 0.25) / 0.15, 0, 1)));
          show(ph2, ease(clamp((t - 0.35) / 0.25, 0, 1)));
          show([a2, l2], ease(clamp((t - 0.6) / 0.15, 0, 1)));
          show(eqb, ease(clamp((t - 0.68) / 0.2, 0, 1)));
          show(eqn, ease(clamp((t - 0.8) / 0.12, 0, 1)));
          show(loop, ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — search-space sizes ============ */
  step("The spaces are astronomical: 10¹⁵ recurrent models, 1.6×10²⁹ convnets — ENAS scores them all inside one shared DAG.",
    "Sections 3–5: search-space sizes for PTB and CIFAR-10.",
    function (g) {
      TX(g, 60, 116, "How big is the space?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var defs = [
        { x: 200, v: "10¹⁵", lab: "recurrent models (PTB)", c: C.blue, h: 120 },
        { x: 480, v: "1.6×10²⁹", lab: "convnets (CIFAR macro)", c: C.orange, h: 200 },
        { x: 760, v: "1.3×10¹¹", lab: "ENAS micro cells", c: C.teal, h: 90 }
      ];
      var base = 400, bars = [], vls = [], labs = [], i;
      for (i = 0; i < defs.length; i++) {
        bars.push(S("rect", { x: defs[i].x - 55, y: base, width: 110, height: 0, rx: 6, fill: defs[i].c, opacity: 0 }, g));
        vls.push(TX(g, defs[i].x, base - defs[i].h - 14, defs[i].v, { "font-size": 26, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, defs[i].x, base + 30, defs[i].lab, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 480, 470, "Counting valid graphs is the point — ENAS never enumerates; it samples and shares weights.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.55, 0, 1));
          for (i = 0; i < defs.length; i++) {
            var h = defs[i].h * s1;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("opacity", 1);
            vls[i].setAttribute("y", base - h - 14);
          }
          show(vls, s1);
          show(labs, ease(clamp((t - 0.2) / 0.3, 0, 1)));
          show(note, ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — ablations ============ */
  step("Remove the controller and both tasks collapse: random cells hit 81.2 PPL (vs 55.8); CIFAR error doubles 4.23% → 8.92%.",
    "Tables 1–2: random-architecture and controller-disabled ablations.",
    function (g) {
      TX(g, 60, 116, "Ablations: the controller does the work", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left: PTB bars */
      var pt = TX(g, 240, 152, "PTB test PPL (lower better)", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var b1 = S("rect", { x: 150, y: 400, width: 80, height: 0, rx: 5, fill: C.red, opacity: 0 }, g);
      var b2 = S("rect", { x: 260, y: 400, width: 80, height: 0, rx: 5, fill: C.teal, opacity: 0 }, g);
      var v1 = TX(g, 190, 0, "81.2", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var v2 = TX(g, 300, 0, "55.8", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var n1 = TX(g, 190, 428, "random cell", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 300, 428, "ENAS cell", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* right: CIFAR bars */
      var ct = TX(g, 680, 152, "CIFAR-10 macro error % (lower better)", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var b3 = S("rect", { x: 570, y: 400, width: 80, height: 0, rx: 5, fill: C.red, opacity: 0 }, g);
      var b4 = S("rect", { x: 680, y: 400, width: 80, height: 0, rx: 5, fill: C.orange, opacity: 0 }, g);
      var b5 = S("rect", { x: 790, y: 400, width: 80, height: 0, rx: 5, fill: C.blue, opacity: 0 }, g);
      var v3 = TX(g, 610, 0, "8.92", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var v4 = TX(g, 720, 0, "5.49", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var v5 = TX(g, 830, 0, "4.23", { "font-size": 20, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var n3 = TX(g, 610, 428, "no controller", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n4 = TX(g, 720, 428, "MC ensemble 250", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n5 = TX(g, 830, 428, "learned π", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 100, y1: 400, x2: 400, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 520, y1: 400, x2: 900, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      function grow(bar, val, top, txt, e) {
        var h = (top - val) / top * 220 * e;
        bar.setAttribute("height", h);
        bar.setAttribute("y", 400 - h);
        bar.setAttribute("opacity", 1);
        txt.setAttribute("y", 400 - h - 10);
      }
      return {
        update: function (t) {
          var s0 = ease(clamp(t / 0.15, 0, 1));
          show([pt, ct, n1, n2, n3, n4, n5], s0);
          var s1 = ease(clamp((t - 0.2) / 0.4, 0, 1));
          grow(b1, 81.2, 100, v1, s1); show(v1, s1);
          grow(b2, 55.8, 100, v2, s1); show(v2, s1);
          var s2 = ease(clamp((t - 0.55) / 0.4, 0, 1));
          grow(b3, 8.92, 10, v3, s2); show(v3, s2);
          grow(b4, 5.49, 10, v4, s2); show(v4, s2);
          grow(b5, 4.23, 10, v5, s2); show(v5, s2);
        }
      };
    });

  /* ============ scene 7 — headline result ============ */
  step("Result: ENAS beats NAS-quality architectures on both tasks — 55.8 PPL on PTB, 4.23% CIFAR error — with one GPU instead of 800.",
    "Tables 1–2: quality at 1/1000th of the search compute.",
    function (g) {
      TX(g, 60, 116, "Better models, a thousand times cheaper search", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* PTB */
      var t1 = TX(g, 240, 152, "PTB test perplexity", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var p1 = S("rect", { x: 150, y: 400, width: 80, height: 0, rx: 5, fill: C.red, opacity: 0 }, g);
      var p2 = S("rect", { x: 260, y: 400, width: 80, height: 0, rx: 5, fill: C.teal, opacity: 0 }, g);
      var w1 = TX(g, 190, 0, "62.4", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var w2 = TX(g, 300, 0, "55.8", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 190, 428, "NAS (54M params)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 300, 428, "ENAS (24M params)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* CIFAR */
      var t2 = TX(g, 680, 152, "CIFAR-10 test error %", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var q1 = S("rect", { x: 570, y: 400, width: 80, height: 0, rx: 5, fill: C.red, opacity: 0 }, g);
      var q2 = S("rect", { x: 680, y: 400, width: 80, height: 0, rx: 5, fill: C.teal, opacity: 0 }, g);
      var w3 = TX(g, 610, 0, "4.47", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var w4 = TX(g, 720, 0, "4.23", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 610, 428, "NAS · 800 GPUs · 21–28 d", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l4 = TX(g, 720, 428, "ENAS · 1 GPU · 0.32 d", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 100, y1: 400, x2: 400, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 520, y1: 400, x2: 800, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var hero = TX(g, 480, 472, "> 1,000× fewer GPU-hours at equal-or-better accuracy", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      function grow(bar, val, top, txt, e) {
        var h = (top - val) / top * 210 * e;
        bar.setAttribute("height", h);
        bar.setAttribute("y", 400 - h);
        bar.setAttribute("opacity", 1);
        txt.setAttribute("y", 400 - h - 10);
      }
      return {
        update: function (t) {
          var s0 = ease(clamp(t / 0.15, 0, 1));
          show([t1, t2, l1, l2, l3, l4], s0);
          var s1 = ease(clamp((t - 0.18) / 0.35, 0, 1));
          grow(p1, 62.4, 70, w1, s1); show(w1, s1);
          grow(p2, 55.8, 70, w2, s1); show(w2, s1);
          var s2 = ease(clamp((t - 0.5) / 0.35, 0, 1));
          grow(q1, 4.47, 5, w3, s2); show(w3, s2);
          grow(q2, 4.23, 5, w4, s2); show(w4, s2);
          show(hero, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- engine boilerplate ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ENAS: architecture search that shares its weights", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One over-arching DAG + an LSTM controller: every candidate costs one partial training pass.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();