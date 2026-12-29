/* MuZero (Nature 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/muzero-nature2020.js"></script>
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

  /* ---------- palette (dark card, same family as the other pages) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8",
    panel: "#141b23"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — three learned functions: h, g, f ============ */
  step("MuZero learns three functions: h compresses the observation history into a latent state, g imagines one " +
       "step (reward + next latent state), f returns a policy and a value. No function ever predicts observations.",
    "The model predicts only reward, policy and value — value equivalence, not world fidelity",
    function (g) {
      var i;
      /* observations */
      TX(g, 130, 150, "observations", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var cells = [];
      for (i = 0; i < 4; i++) cells.push(box(g, 72 + i * 30, 165, 26, 34, "#1a2430", C.slate, 3));
      TX(g, 130, 222, "o\u2081 … o\u209c  (frames / board)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* h */
      var hb = box(g, 250, 158, 90, 50, "#12291f", C.teal, 8);
      TX(g, 295, 190, "h", { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var a1 = arrowLine(g, 202, 182, 244, 182, C.teal);
      /* latent state */
      var s0 = box(g, 400, 158, 80, 50, "#221c33", C.purple, 25);
      TX(g, 440, 190, "s\u2070", { "font-size": 22, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      var a2 = arrowLine(g, 346, 182, 394, 182, C.purple);
      TX(g, 440, 236, "latent state", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* g loop */
      var gb = box(g, 560, 130, 110, 54, "#2b2113", C.orange, 8);
      TX(g, 615, 155, "g", { "font-size": 24, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 615, 175, "dynamics", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a3 = arrowLine(g, 486, 172, 554, 156, C.orange);
      TX(g, 524, 148, "action a", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var a4 = arrowLine(g, 615, 124, 452, 152, C.orange); /* loop back */
      TX(g, 560, 104, "iterate: imagined trajectory", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
      var outs = [];
      var r1 = box(g, 742, 116, 130, 34, "#2b2113", C.orange, 6);
      TX(g, 807, 139, "r\u1d4f  reward", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var r2 = box(g, 742, 162, 130, 34, "#221c33", C.purple, 6);
      TX(g, 807, 185, "s\u1d4f  next state", { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var a5 = arrowLine(g, 676, 140, 736, 132, C.orange);
      var a6 = arrowLine(g, 676, 162, 736, 178, C.purple);
      /* f */
      var fb = box(g, 560, 240, 110, 54, "#122a33", C.blue, 8);
      TX(g, 615, 265, "f", { "font-size": 24, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 615, 285, "prediction", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a7 = arrowLine(g, 486, 196, 554, 254, C.blue);
      var p1 = box(g, 742, 232, 130, 34, "#122a33", C.blue, 6);
      TX(g, 807, 255, "p\u1d4f  policy", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var p2 = box(g, 742, 278, 130, 34, "#122a33", C.blue, 6);
      TX(g, 807, 301, "v\u1d4f  value", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var a8 = arrowLine(g, 676, 260, 736, 248, C.blue);
      var a9 = arrowLine(g, 676, 272, 736, 292, C.blue);
      /* punchline */
      TX(g, 480, 380, "The model never reconstructs the world —", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 410, "only what planning needs: reward, policy, value.", { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var all = [hb, s0, gb, fb, r1, r2, p1, p2];
      var lns = [a1, a2, a3, a4, a5, a6, a7, a8, a9];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.2 - i * 0.1, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.12, 0, 1));
        }
      };
    });

  /* ============ scene 2 — MCTS selection with the UCB rule ============ */
  step("Search is Monte-Carlo tree search over latent states. Each edge stores visits N, mean value Q, and a " +
       "policy prior P; selection picks the action maximizing a UCB bound (c\u2081 = 1.25, c\u2082 = 19652).",
    "UCB:  Q(s,a) + P(s,a) · √ΣN / (1 + N(s,a)) · (c₁ + log((ΣN + c₂ + 1)/c₂))",
    function (g) {
      var i;
      /* tree: root, 3 children, 2 grandchildren */
      var nodes = [
        { x: 480, y: 150, lab: "s\u2070", N: 800 },
        { x: 300, y: 260, lab: "a\u00b9\u2082", N: 350 },
        { x: 480, y: 260, lab: "a\u00b9\u2083", N: 400 },
        { x: 660, y: 260, lab: "a\u00b9\u209c", N: 50 },
        { x: 390, y: 370, lab: "s\u00b2", N: 0 },
        { x: 570, y: 370, lab: "s\u00b2", N: 0 }
      ];
      var edges = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5]];
      var lns = [], nds = [];
      for (i = 0; i < edges.length; i++) {
        var p = nodes[edges[i][0]], q = nodes[edges[i][1]];
        lns.push(arrowLine(g, p.x, p.y + 20, q.x, q.y - 20, C.line, 2));
      }
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var circ = S("circle", { cx: n.x, cy: n.y, r: 22, fill: C.panel, stroke: i === 0 ? C.teal : C.slate, "stroke-width": 2 }, g);
        var t1 = TX(g, n.x, n.y + 5, n.lab, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var t2 = TX(g, n.x, n.y + 42, "N=" + n.N, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        nds.push(circ, t1, t2);
      }
      /* Q values on the three main branches */
      var qs = [];
      qs.push(TX(g, 372, 202, "Q=0.42", { "font-size": 13, fill: C.orange }));
      qs.push(TX(g, 496, 212, "Q=0.58", { "font-size": 13, fill: C.gold, "font-weight": 700 }));
      qs.push(TX(g, 596, 202, "Q=0.31", { "font-size": 13, fill: C.orange }));
      /* highlighted chosen edge */
      var chg = arrowLine(g, 480, 128, 500, 236, C.gold, 3.5);
      TX(g, 700, 320, "prior P from f(s)", { "font-size": 13, fill: C.blue });
      TX(g, 700, 342, "values Q from search", { "font-size": 13, fill: C.gold });
      TX(g, 700, 364, "unbounded Atari values are", { "font-size": 13, fill: C.sub });
      TX(g, 700, 384, "min-max normalized (Eq 5)", { "font-size": 13, fill: C.sub });
      TX(g, 200, 420, "800 simulations per move in board games · 50 in Atari",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.6 - i * 0.15, 0, 1));
          for (i = 0; i < nds.length; i++) nds[i].setAttribute("opacity", clamp(e * 2.8 - i * 0.06, 0, 1));
          for (i = 0; i < qs.length; i++) qs[i].setAttribute("opacity", clamp(e * 3 - 0.4 - i * 0.1, 0, 1));
          reveal(chg, clamp(e * 2.4 - 1.1, 0, 1));
        }
      };
    });

  /* ============ scene 3 — expansion: one g call + one f call at the leaf ============ */
  step("At the leaf, the dynamics function is called exactly once to produce (r\u1d49, s\u1d49) and the prediction " +
       "function once to produce (p\u1d49, v\u1d49). One simulation therefore costs the same order as AlphaZero's expansion.",
    "Expansion: one g call → (rˡ, sˡ)  ·  one f call → (pˡ, vˡ)  — no call to the real environment",
    function (g) {
      var i;
      /* leaf node */
      var leaf = S("circle", { cx: 200, cy: 250, r: 26, fill: C.panel, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 200, 256, "s\u1d49\u207b\u00b9", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 200, 300, "leaf latent state", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* action in */
      TX(g, 200, 180, "action a\u1d49", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ain = arrowLine(g, 200, 190, 200, 218, C.slate);
      /* g call */
      var gb = box(g, 400, 150, 130, 56, "#2b2113", C.orange, 8);
      TX(g, 465, 176, "g(s\u1d49\u207b\u00b9, a\u1d49)", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 465, 197, "one dynamics call", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var og = box(g, 640, 150, 190, 56, "#1a1f14", C.gold, 8);
      TX(g, 735, 176, "(r\u1d49, s\u1d49)", { "font-size": 17, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 735, 197, "predicted reward, next state", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrowLine(g, 226, 236, 394, 186, C.orange);
      var a2 = arrowLine(g, 536, 178, 634, 178, C.gold);
      /* f call */
      var fb = box(g, 400, 290, 130, 56, "#122a33", C.blue, 8);
      TX(g, 465, 316, "f(s\u1d49)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 465, 337, "one prediction call", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var of = box(g, 640, 290, 190, 56, "#122a33", C.blue, 8);
      TX(g, 735, 316, "(p\u1d49, v\u1d49)", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 735, 337, "policy prior, leaf value", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a3 = arrowLine(g, 226, 266, 394, 310, C.blue);
      var a4 = arrowLine(g, 536, 318, 634, 318, C.blue);
      TX(g, 480, 420, "Everything the search needs comes from the learned model —",
        { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 448, "no game rules, no simulator, no real-environment call.",
        { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var all = [gb, og, fb, of], lns = [ain, a1, a2, a3, a4];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.2 - i * 0.12, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 4 — backup: returns flow back up the path ============ */
  step("After the leaf value v\u1d49 is obtained, returns are backed up along the visited path: each edge accumulates " +
       "G\u1d4f = Σ\u1d54 \u03b3\u1d54\u2212\u00b9 r\u1d54 + \u03b3\u2071\u207b\u1d4f v\u1d49, and N and Q are updated. Targets are search " +
       "statistics, never raw observations.",
    "Backup:  G\u1d4f = Σ\u1d54 γ\u1d54⁻¹ r\u1d54 + γˡ⁻ᵏ vˡ   — search targets, not observations",
    function (g) {
      var i;
      var nodes = [
        { x: 250, y: 160, lab: "s\u2070" },
        { x: 420, y: 250, lab: "s\u00b9" },
        { x: 590, y: 340, lab: "s\u00b2" },
        { x: 760, y: 420, lab: "s\u00b3" }
      ];
      var lns = [], nds = [], up = [];
      for (i = 0; i < 3; i++) {
        var p = nodes[i], q = nodes[i + 1];
        lns.push(arrowLine(g, p.x + 14, p.y + 14, q.x - 14, q.y - 14, C.line, 2));
        up.push(arrowLine(g, q.x - 20, q.y - 20, p.x + 20, p.y + 20, C.gold, 3));
      }
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var circ = S("circle", { cx: n.x, cy: n.y, r: 22, fill: C.panel, stroke: i === 3 ? C.gold : C.slate, "stroke-width": 2 }, g);
        var t1 = TX(g, n.x, n.y + 5, n.lab, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        nds.push(circ, t1);
      }
      var gs = [];
      var vals = ["G=0.61", "G=0.66", "G=0.78", "v=0.9"];
      var xs = [300, 470, 640, 800], ys = [140, 230, 320, 400];
      for (i = 0; i < 4; i++) {
        gs.push(TX(g, xs[i], ys[i], vals[i], { "font-size": 15, "font-weight": 700, fill: C.gold }));
      }
      TX(g, 200, 300, "γ = 0.997", { "font-size": 14, fill: C.sub });
      TX(g, 190, 322, "(board games)", { "font-size": 12.5, fill: C.dim });
      TX(g, 250, 470, "Each simulation updates only the visited path — N += 1, Q and G recompute, N(s) grows where search agrees.",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 3 - i * 0.2, 0, 1));
          for (i = 0; i < nds.length; i++) nds[i].setAttribute("opacity", clamp(e * 3.4 - i * 0.1, 0, 1));
          for (i = 0; i < up.length; i++) reveal(up[i], clamp(e * 2.2 - (2 - i) * 0.3, 0, 1));
          for (i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(e * 2.4 - 0.6 - i * 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 5 — act, then train: K=5 unrolled loss ============ */
  step("The action with most visits is played in the real environment; the state is discarded and everything repeats. " +
       "Training unrolls K = 5 latent steps and regresses prediction, value and reward targets against search " +
       "statistics with the loss of Eq 1 (with the reward horizon H).",
    "Loss:  ℓ(θ) = Σₜ (ℓₚ + ℓᵥ + ℓᵣ)   over K = 5 unrolled steps",
    function (g) {
      var i;
      /* left: act loop */
      var actb = box(g, 80, 140, 300, 130, C.panel, C.line, 8);
      TX(g, 230, 172, "Play most-visited action", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 230, 198, "in the real environment", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 230, 228, "then: discard the tree,", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 230, 248, "start the search again from h(o\u209c)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      /* right: train */
      var trb = box(g, 480, 140, 400, 130, C.panel, C.line, 8);
      TX(g, 680, 172, "Train the model on search statistics", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* 5 latent boxes */
      var lat = [];
      for (i = 0; i < 5; i++) {
        lat.push(box(g, 510 + i * 70, 196, 56, 30, "#221c33", C.purple, 5));
        TX(g, 538 + i * 70, 216, ["s\u2070", "s\u00b9", "s\u00b2", "s\u00b3", "s\u2074"][i], { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      }
      TX(g, 680, 250, "K = 5 · targets = π̄, ṽ, ū from search", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a0 = arrowLine(g, 386, 205, 474, 205, C.teal, 3);
      /* targets row */
      var tg = [];
      var labs = ["policy π̄ ← visit counts", "value ṽ ← backed-up returns", "reward ū ← g's predictions"];
      var cols = [C.blue, C.gold, C.orange];
      for (i = 0; i < 3; i++) {
        tg.push(TX(g, 480, 330 + i * 34, labs[i], { "font-size": 15.5, fill: cols[i], "font-weight": 700 }));
      }
      var bar = box(g, 80, 320, 330, 110, "#12291f", C.teal, 8);
      TX(g, 245, 352, "Atari: 1 M parallel environments,", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 245, 376, "batch size 3584, A3C-style actors", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 245, 404, "20 B frames ≈ 12 hours on one system", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 434, "Board games: 800 simulations per move reach AlphaZero-level play from self-play only.",
        { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(a0, clamp(e * 2.4 - 0.4, 0, 1));
          actb.setAttribute("opacity", clamp(e * 3, 0, 1));
          trb.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          for (i = 0; i < lat.length; i++) lat[i].setAttribute("opacity", clamp(e * 3 - 0.8 - i * 0.1, 0, 1));
          for (i = 0; i < tg.length; i++) tg[i].setAttribute("opacity", clamp(e * 2.6 - 1.2 - i * 0.15, 0, 1));
          bar.setAttribute("opacity", clamp(e * 2.6 - 0.8, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results: Table 1 ============ */
  step("Headline: on 57 Atari games MuZero scores a median normalized 2041.1% (4999.2% human-normalized) in 20 B " +
       "frames and ~12 hours — above R2D2 (1920.6%, 37.5 B frames, 5 days) and far above Ape-X (434.1%). Board games: " +
       "one algorithm reaches AlphaZero level in Go, chess and shogi without being taught the rules (Figure 2).",
    "Table 1, top group — median normalized score over 57 Atari games, full budget",
    function (g) {
      var i;
      TX(g, 60, 150, "Median normalized score (%), 57 Atari games", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "MuZero", val: 2041.1, col: C.teal, note: "20.0 B frames · 12 h · 1 M envs" },
        { name: "R2D2", val: 1920.6, col: C.slate, note: "37.5 B frames · 5 days" },
        { name: "Ape-X DQN", val: 434.1, col: C.dim, note: "22.8 B frames · 5 days" }
      ];
      var bars = [], labels = [];
      var x0 = 220, scale = 0.148; /* px per % point */
      for (i = 0; i < rows.length; i++) {
        var y = 185 + i * 62;
        labels.push(TX(g, x0 - 12, y + 21, rows[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "end" }));
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 30, rx: 4, fill: rows[i].col }, g));
        labels.push(TX(g, x0 + 12, y + 21, "", { "font-size": 15, "font-weight": 700, fill: C.ink }));
        labels.push(TX(g, x0, y + 47, rows[i].note, { "font-size": 12.5, fill: C.dim }));
      }
      var valTx = labels.filter(function (_, j) { return j % 3 === 1; });
      var tgt = [];
      for (i = 0; i < bars.length; i++) tgt.push(rows[i].val * scale);
      /* second panel: 200M-frame budget */
      box(g, 620, 130, 300, 260, C.panel, C.line, 8);
      TX(g, 640, 162, "Same game, 200 M frames", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 640, 192, "MuZero (Reanalyze): 731.1%", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 640, 216, "LASER: 431%", { "font-size": 13.5, fill: C.sub });
      TX(g, 640, 238, "Rainbow: 231.1%", { "font-size": 13.5, fill: C.sub });
      TX(g, 640, 260, "UNREAL: 250%", { "font-size": 13.5, fill: C.sub });
      TX(g, 640, 282, "IMPALA: 191.8%", { "font-size": 13.5, fill: C.sub });
      TX(g, 640, 316, "at the same 200 M-frame", { "font-size": 12.5, fill: C.dim });
      TX(g, 640, 334, "budget as every baseline", { "font-size": 12.5, fill: C.dim });
      /* board games strip */
      TX(g, 60, 400, "Go · chess · shogi", { "font-size": 16, "font-weight": 800, fill: C.gold });
      TX(g, 255, 400, "single algorithm, no game-specific rules — self-play Elo reaches AlphaZero level (Figure 2)",
        { "font-size": 14.5, fill: C.sub });
      TX(g, 60, 432, "Search scales the learned model: in Go it matches a perfect simulator's planning even with",
        { "font-size": 14, fill: C.dim });
      TX(g, 60, 454, "much longer searches than trained on (Figure 3 A); in Atari, gains plateau near 100 sims (Figure 3 B).",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var row = i, o = clamp(e * 3.2 - row * 0.3, 0, 1);
            bars[i].setAttribute("width", tgt[i] * o);
            var name = labels[row * 3], v = labels[row * 3 + 1], note = labels[row * 3 + 2];
            name.setAttribute("opacity", clamp(o * 1.6 - 0.6, 0, 1));
            v.textContent = Math.round(rows[row].val * o * 10) / 10 + "%";
            v.setAttribute("opacity", clamp(o * 1.6 - 0.6, 0, 1));
            note.setAttribute("opacity", clamp(o * 1.6 - 0.6, 0, 1));
            v.setAttribute("x", x0 + tgt[i] * o + 10);
          }
        }
      };
    });
  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MuZero: plan inside a learned model", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One algorithm masters Atari, Go, chess and shogi — searching in a latent model that never predicts observations.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();