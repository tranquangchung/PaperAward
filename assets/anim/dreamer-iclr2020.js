/* Dreamer: Dream to Control (ICLR 2020, arXiv 1912.01603) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dreamer-iclr2020.js"></script>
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

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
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
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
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

  /* ============ scene 1 — three ways to use a world model ============ */
  step("Model-free RL burns 100M steps; online planners stay shortsighted; Dreamer trains inside imagination.",
    "Appendix G: average scores over the 20 tasks — Dreamer 823, D4PG 786, PlaNet 332.",
    function (g) {
      TX(g, 60, 116, "Three ways to learn from a world model", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function card(x, col, head, sub, big, bigCol, note) {
        var b = box(g, x, 160, 230, 230, "", col);
        var h = TX(g, x + 115, 205, head, { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var s1 = TX(g, x + 115, 233, sub, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var bg = TX(g, x + 115, 300, big, { "font-size": 34, "font-weight": 800, fill: bigCol, "text-anchor": "middle", opacity: 0 });
        var nt = TX(g, x + 115, 330, note, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        return [b, h, s1, bg, nt];
      }
      var c1 = card(90, C.blue, "Model-free RL", "D4PG · A3C", "786", C.blue, "after 10⁸ env steps");
      var c2 = card(365, C.orange, "Online planning", "PlaNet", "332", C.orange, "dreams too short-sighted");
      var c3 = card(640, C.teal, "Latent imagination", "Dreamer", "823", C.teal, "after 5×10⁶ env steps");
      var note = TX(g, 480, 438, "Same 20 tasks, 5 seeds — Dreamer wins with 20× fewer environment steps.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(c1, ease(clamp(t / 0.28, 0, 1)));
          show(c2, ease(clamp((t - 0.26) / 0.28, 0, 1)));
          show(c3, ease(clamp((t - 0.52) / 0.28, 0, 1)));
          show(note, ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — the learned world model ============ */
  step("The world model is fit by reconstructing images and predicting rewards, with a KL term keeping imagination honest.",
    "Equation 10 — the ELBO that trains representation, transition, observation, and reward models.",
    function (g) {
      TX(g, 60, 116, "A simulator learned from experience", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var img = S("rect", { x: 80, y: 228, width: 76, height: 56, rx: 6, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var imgT = TX(g, 118, 260, "oₜ", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var imgL = TX(g, 118, 306, "image", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var enc = box(g, 216, 230, 112, 52, "encoder ε", C.blue);
      var sn = node(g, 420, 256, 20, "sₜ", C.teal);
      var dec = box(g, 540, 158, 112, 52, "decoder", C.dim);
      var rec = S("rect", { x: 716, y: 160, width: 76, height: 48, rx: 6, fill: "#131a22", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var recT = TX(g, 754, 190, "ôₜ", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var rn = node(g, 545, 330, 18, "r", C.orange);
      var rnL = TX(g, 545, 372, "reward model", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var e1 = arrow(g, 156, 256, 212, 256, C.dim);
      var e2 = arrow(g, 328, 256, 396, 256, C.dim);
      var e3 = arrow(g, 438, 240, 536, 190, C.dim);
      var e4 = arrow(g, 652, 184, 712, 184, C.dim);
      var e5 = arrow(g, 430, 274, 528, 322, C.dim);
      var kl = TX(g, 285, 350, "KL term: the dream state must match", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var kl2 = TX(g, 285, 372, "the state built from the real image", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 432, "Train on replay: reconstruct images + predict rewards − β·KL (Eq. 10).", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var eA = ease(clamp(t / 0.3, 0, 1));
          show([img, imgT, imgL, enc, e1, e2, sn], eA);
          show([dec, rec, recT, e3, e4], ease(clamp((t - 0.3) / 0.28, 0, 1)));
          show([rn, rnL, e5], ease(clamp((t - 0.44) / 0.24, 0, 1)));
          show([kl, kl2], ease(clamp((t - 0.62) / 0.22, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — latent imagination ============ */
  step("Roll the transition model forward in latent space — no pixels, no search, thousands of branches in parallel.",
    "Section 3: trajectories branch off real dataset states and run for H=15 imagined steps.",
    function (g) {
      TX(g, 60, 116, "Dreaming: rollouts without pixels", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var xs = [160, 300, 440, 580, 720], i;
      var hs = [], ar = [], chips = [], cl = [];
      for (i = 0; i < xs.length; i++) hs.push(node(g, xs[i], 280, 16, "h" + (i + 1), C.teal));
      for (i = 0; i < xs.length - 1; i++) ar.push(arrow(g, xs[i] + 18, 280, xs[i + 1] - 20, 280, C.teal));
      for (i = 0; i < xs.length - 1; i++) {
        chips.push(S("rect", { x: xs[i] + 48, y: 204, width: 44, height: 26, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
        cl.push(TX(g, xs[i] + 70, 222, "a" + (i + 1), { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
      var aL = TX(g, 440, 190, "actions sampled from the actor q(a|s)", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var hEnd = edge(g, 786, 250, 786, 310, C.dim, 1.5, "5 4");
      var hT = TX(g, 840, 285, "H=15", { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n1 = TX(g, 480, 366, "Imagined states only — no images decoded, thousands of branches per GPU batch.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 396, "PlaNet: sample thousands of plans every step — slow.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n3 = TX(g, 480, 420, "Dreamer: the actor is one network pass — fast.", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < hs.length; i++) {
            show(hs[i], ease(clamp((t - i * 0.09) / 0.16, 0, 1)));
          }
          for (i = 0; i < ar.length; i++) show(ar[i], ease(clamp((t - i * 0.09 - 0.04) / 0.14, 0, 1)));
          show([aL], ease(clamp(t / 0.25, 0, 1)));
          for (i = 0; i < chips.length; i++) show([chips[i], cl[i]], ease(clamp((t - 0.3 - i * 0.07) / 0.14, 0, 1)));
          show([hEnd, hT], ease(clamp((t - 0.7) / 0.15, 0, 1)));
          show([n1, n2, n3], ease(clamp((t - 0.78) / 0.22, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — lambda-target ============ */
  step("V_λ blends short imagined returns with the critic's bootstrap — sparse rewards become learnable.",
    "Equations 4–6 — the three value targets; Dreamer trains on the λ-blend.",
    function (g) {
      TX(g, 60, 116, "Reward arrives after the dream ends", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var dr = S("rect", { x: 140, y: 150, width: 520, height: 90, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var drT = TX(g, 400, 140, "dream · H = 15 steps", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var d0 = S("circle", { cx: 240, cy: 200, r: 6, fill: C.dim, opacity: 0 }, g);
      var d1 = S("circle", { cx: 330, cy: 200, r: 6, fill: C.dim, opacity: 0 }, g);
      var d2 = S("circle", { cx: 420, cy: 200, r: 7, fill: C.red, opacity: 0 }, g);
      var r0 = TX(g, 240, 180, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var r1 = TX(g, 330, 180, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 420, 180, "+1", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var conn = edge(g, 660, 195, 706, 195, C.dim, 1.5, "5 4");
      var star = node(g, 742, 195, 22, "★", C.orange);
      var stT = TX(g, 742, 250, "critic v(sₜ₊H) = 80", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var rows = [
        { lab: "V_R  — sum to horizon", col: C.red, frac: 0.0, y: 306, val: "0.0" },
        { lab: "V_N  — 1-step boot", col: C.orange, frac: 0.92, y: 344, val: "0.92" },
        { lab: "V_λ  — blend", col: C.teal, frac: 0.82, y: 382, val: "0.82" }
      ];
      var bars = [], labs = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        labs.push(TX(g, 320, rows[i].y + 5, rows[i].lab, { "font-size": 13.5, fill: rows[i].col, "text-anchor": "end", opacity: 0 }));
        vals.push(TX(g, 660, rows[i].y + 5, rows[i].val, { "font-size": 13.5, "font-weight": 700, fill: rows[i].col, "text-anchor": "start", opacity: 0 }));
        bars.push(S("rect", { x: 336, y: rows[i].y - 8, width: 0, height: 16, rx: 4, fill: rows[i].col, opacity: 0 }, g));
      }
      var note = TX(g, 480, 448, "The critic prices what the 15-step dream never sees — sparse rewards still flow back.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([dr, drT, d0, d1, d2, r0, r1, r2], ease(clamp(t / 0.3, 0, 1)));
          show([conn, star, stT], ease(clamp((t - 0.3) / 0.25, 0, 1)));
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - 0.55 - i * 0.12) / 0.18, 0, 1));
            show([labs[i], vals[i]], e);
            bars[i].setAttribute("opacity", e);
            bars[i].setAttribute("width", rows[i].frac * 300 * e);
          }
          show(note, ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — gradients through the dream ============ */
  step("Actor and critic update inside the dream: gradients backprop through every imagined transition.",
    "Equations 7–8 — reparameterized sampling makes the whole dream differentiable.",
    function (g) {
      TX(g, 60, 116, "Gradients flow backward through the dream", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var xs = [200, 380, 560, 740], i;
      var hs = [], fw = [];
      for (i = 0; i < xs.length; i++) hs.push(node(g, xs[i], 300, 15, "s", C.teal));
      for (i = 0; i < xs.length - 1; i++) fw.push(arrow(g, xs[i] + 17, 300, xs[i + 1] - 19, 300, C.dim));
      var sw = node(g, 838, 300, 20, "ΣV", C.orange);
      var eW = arrow(g, 757, 300, 816, 300, C.dim);
      var bw = arrow(g, 800, 224, 160, 224, C.red);
      var bt = TX(g, 480, 206, "∇ of Σ V_λ — analytic, straight through sampled actions", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var bsub = TX(g, 480, 244, "(Eq. 7 actor · reparameterization trick)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 300, 386, "actor φ ascends value", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 640, 386, "critic ψ regresses V_λ targets (Eq. 8)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 442, "No sampling noise in the gradient: the critic + actor train on one differentiable dream.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < hs.length; i++) show(hs[i], ease(clamp((t - i * 0.08) / 0.15, 0, 1)));
          for (i = 0; i < fw.length; i++) show(fw[i], ease(clamp((t - i * 0.08 - 0.04) / 0.14, 0, 1)));
          show([eW, sw], ease(clamp(t / 0.3, 0, 1)));
          show([bw, bt, bsub], ease(clamp((t - 0.4) / 0.3, 0, 1)));
          show([l1, l2], ease(clamp((t - 0.72) / 0.18, 0, 1)));
          show(note, ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Dreamer reaches 823 average with 20× fewer steps than the best model-free agent.",
    "Figure 6 / Appendix G — averages over 5 seeds, 20 visual control tasks.",
    function (g) {
      TX(g, 60, 116, "20× fewer environment steps (Figure 6)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 130, 150, "Average score over 20 tasks", { "font-size": 13.5, fill: C.dim });
      var base = 410;
      var bars = [
        { x: 250, v: 823, c: C.teal, lab: "Dreamer", note: "5×10⁶ steps" },
        { x: 356, v: 786, c: C.blue, lab: "D4PG", note: "10⁸ steps" },
        { x: 462, v: 332, c: C.orange, lab: "PlaNet", note: "5×10⁶ steps" }
      ];
      var rects = [], vts = [], lbs = [], nts = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: base, width: 56, height: 0, rx: 4, fill: b.c, opacity: 0 }, g));
        vts.push(TX(g, b.x + 28, base - 10, "", { "font-size": 18, "font-weight": 800, fill: b.c, "text-anchor": "middle", opacity: 0 }));
        lbs.push(TX(g, b.x + 28, base + 26, b.lab, { "font-size": 14, "font-weight": 700, fill: b.c, "text-anchor": "middle", opacity: 0 }));
        nts.push(TX(g, b.x + 28, base + 46, b.note, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var ax = edge(g, 150, base, 560, base, C.line, 1.5);
      var cnt = makeCounters(g, [
        { x: 660, c: C.teal, label: "Dreamer @ 5×10⁶" },
        { x: 840, c: C.blue, label: "D4PG @ 10⁸" }
      ]);
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.2, 0, 1)));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.15 - i * 0.14) / 0.25, 0, 1));
            var h = (bars[i].v / 850) * 215 * e;
            rects[i].setAttribute("opacity", e);
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
            vts[i].setAttribute("opacity", e);
            vts[i].textContent = bars[i].v;
            vts[i].setAttribute("y", base - h - 10);
            show([lbs[i], nts[i]], e);
          }
          var v = ease(clamp((t - 0.7) / 0.2, 0, 1));
          cnt.hide(v);
          if (v > 0) cnt.set([Math.round(823 * ease(clamp((t - 0.7) / 0.25, 0, 1))), Math.round(786 * ease(clamp((t - 0.78) / 0.22, 0, 1)))]);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "Dreamer animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    var title = TX(svg, 40, 54, "Dreamer: learning to behave by dreaming", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Model-based RL — fit a world model, then train the policy inside imagined rollouts.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i) { return s.build(groups[i]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i = 0; i < groups.length; i++) groups[i].setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();