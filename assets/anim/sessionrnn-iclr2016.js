/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sessionrnn-iclr2016.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- shared fade helper ---- */
function fadeN(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the anonymous-session problem ---- */
step("Scene 1 - An anonymous visitor has no profile - only a session of clicks. Factorization models have nothing to factor, and item-to-item methods look at just the last click. Task: after every click, rank all 37,483 items so the next click lands high.",
  "Hidasi et al. 2016 (ICLR, arXiv 1511.06939): session-based recommendation",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 60, y: 130, width: 240, height: 110, rx: 8, fill: "#1b2430", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, g1);
    TX(g1, 180, 162, "user profile", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 180, 188, "none - anonymous visit", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 180, 212, "matrix factorization:", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(g1, 180, 230, "nothing to factor", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g2 = S("g", {}, g);
    S("rect", { x: 350, y: 130, width: 550, height: 110, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 625, 156, "the session so far", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var items = [["red shirt", 380], ["blue jeans", 510], ["belt", 640], ["?", 770]];
    var i;
    for (i = 0; i < items.length; i++) {
      var q = items[i][1] === 770;
      S("rect", { x: items[i][1], y: 172, width: 110, height: 40, rx: 6, fill: q ? "#12271f" : "#232f3d", stroke: q ? C.teal : C.slate, "stroke-width": q ? 2 : 1, "stroke-dasharray": q ? "5 4" : "none" }, g2);
      TX(g2, items[i][1] + 55, 197, items[i][0], { "font-size": 13.5, "text-anchor": "middle", fill: q ? C.teal : C.ink, "font-weight": q ? 700 : 400 });
    }
    var g3 = S("g", {}, g);
    S("rect", { x: 60, y: 290, width: 400, height: 96, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 260, 318, "item-to-item baselines", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 260, 342, "look at the LAST click only:", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g3, 260, 362, "belt -> jeans, shirts, ...", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    S("rect", { x: 500, y: 290, width: 400, height: 96, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g3);
    TX(g3, 700, 318, "this paper: keep ALL of it", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 700, 342, "a recurrent net summarizes the", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g3, 700, 362, "whole click sequence in one state", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    var g4 = S("g", {}, g);
    TX(g4, 480, 430, "after every click, rank the whole catalog - the true next item should land in the top 20", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 480, 460, "RSC15: 7,966,257 train sessions, 31,637,239 clicks, 37,483 items", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: whole-session state vs last item ---- */
step("Scene 2 - Two ways to read a session. Item-KNN matches the last item's session vector. The GRU folds every click into one hidden state h_t, so the belt after a shirt and jeans still knows this is a casual-outfit buyer.",
  "Eq. 1: h_t = g(W x_t + U h_{t-1}) - one state rolled forward click by click",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 120, 150, "item-KNN:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var it = [["shirt", 220, 0.25], ["jeans", 360, 0.25], ["belt", 500, 1.0], ["hat", 640, 0.25]];
    var i;
    for (i = 0; i < it.length; i++) {
      var op = it[i][2];
      var bx = S("rect", { x: it[i][1], y: 128, width: 110, height: 38, rx: 6, fill: "#232f3d", stroke: op === 1 ? C.teal : C.slate, "stroke-width": op === 1 ? 2 : 1 }, g1);
      var tx = TX(g1, it[i][1] + 55, 152, it[i][0], { "font-size": 13.5, "text-anchor": "middle", fill: op === 1 ? C.ink : C.dim });
      bx.setAttribute("opacity", op); tx.setAttribute("opacity", op);
    }
    TX(g1, 810, 152, "<- only this is read", { "font-size": 13, fill: C.teal });
    var g2 = S("g", {}, g);
    TX(g2, 120, 250, "GRU state:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var cells = S("g", {}, g2);
    for (i = 0; i < 4; i++) {
      S("rect", { x: 220 + i * 150, y: 226, width: 90, height: 44, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, cells);
      TX(cells, 265 + i * 150, 253, "GRU", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      if (i < 3) {
        S("line", { x1: 310 + i * 150, y1: 248, x2: 370 + i * 150, y2: 248, stroke: C.violet, "stroke-width": 2 }, cells);
      }
    }
    var hs = [["h1", 330], ["h2", 480], ["h3", 630], ["h4", 780]];
    for (i = 0; i < hs.length; i++) {
      TX(cells, hs[i][1], 210, hs[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.violet });
    }
    TX(g2, 480, 310, "every click updates ONE state vector - shirt + jeans + belt = casual-outfit buyer", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    var g3 = S("g", {}, g);
    S("rect", { x: 140, y: 360, width: 680, height: 88, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 480, 386, "then a feedforward layer scores ALL items from that one state", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var sc = [["denim skirt", 0.9, C.teal], ["belt", 0.7, C.teal], ["men's suit", 0.2, C.slate]];
    for (i = 0; i < sc.length; i++) {
      TX(g3, 200, 412 + i * 16, sc[i][0], { "font-size": 12.5, fill: C.ink });
      S("rect", { x: 330, y: 402 + i * 16, width: 300 * sc[i][1], height: 10, rx: 2, fill: sc[i][2] }, g3);
    }
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: the gated GRU cell ---- */
step("Scene 3 - The cell has two gates. The update gate z_t blends old and candidate state, h_t = (1-z)h + z*ĥ. The reset gate r_t decides how much of the past enters the candidate ĥ = tanh(Wx + U(r⊙h)). Both are learned per dimension.",
  "Eqs. 2-5: gates are sigmoids of the click and the previous state - long-term memory plus sudden-change reaction",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 100, 130, "update gate", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g1, 240, 130, "z_t = σ(W_z x_t + U_z h_{t-1})", { "font-size": 15, fill: C.violet });
    var track = S("rect", { x: 100, y: 150, width: 700, height: 14, rx: 7, fill: "#232f3d" }, g1);
    var knob = S("circle", { cx: 450, cy: 157, r: 11, fill: C.violet }, g1);
    TX(g1, 90, 162, "0 keep old", { "font-size": 12.5, "text-anchor": "end", fill: C.dim });
    TX(g1, 810, 162, "1 take candidate", { "font-size": 12.5, fill: C.dim });
    var blend = S("g", {}, g1);
    TX(blend, 100, 205, "h_t =", { "font-size": 16, fill: C.ink, "font-weight": 700 });
    var oldBar = S("rect", { x: 170, y: 192, width: 300, height: 18, rx: 4, fill: C.blue }, blend);
    var newBar = S("rect", { x: 470, y: 192, width: 330, height: 18, rx: 4, fill: C.teal }, blend);
    TX(blend, 320, 205, "(1-z) h_{t-1}", { "font-size": 13, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 });
    TX(blend, 635, 205, "z · ĥ_t", { "font-size": 13, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 });
    var g2 = S("g", {}, g);
    TX(g2, 100, 270, "reset gate", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g2, 240, 270, "r_t = σ(W_r x_t + U_r h_{t-1})", { "font-size": 15, fill: C.orange });
    var hIn = S("rect", { x: 130, y: 295, width: 150, height: 40, rx: 6, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g2);
    TX(g2, 205, 320, "h_{t-1}", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    var gateBox = S("rect", { x: 340, y: 300, width: 60, height: 30, rx: 6, fill: "#2b1f14", stroke: C.orange, "stroke-width": 2 }, g2);
    TX(g2, 370, 320, "⊙ r", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    S("line", { x1: 280, y1: 315, x2: 338, y2: 315, stroke: C.sub, "stroke-width": 2 }, g2);
    var xin = S("rect", { x: 130, y: 360, width: 150, height: 40, rx: 6, fill: "#1b2430", stroke: C.teal, "stroke-width": 2 }, g2);
    TX(g2, 205, 385, "x_t (1-of-N)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
    var cand = S("rect", { x: 470, y: 320, width: 380, height: 60, rx: 6, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g2);
    TX(g2, 660, 345, "ĥ_t = tanh(W x_t + U (r ⊙ h))", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 660, 367, "r near 0 -> candidate ignores the past", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    S("line", { x1: 400, y1: 315, x2: 468, y2: 340, stroke: C.sub, "stroke-width": 2 }, g2);
    S("line", { x1: 280, y1: 380, x2: 468, y2: 360, stroke: C.sub, "stroke-width": 2 }, g2);
    var g3 = S("g", {}, g);
    TX(g3, 480, 450, "keep the session story - or start fresh when the browse suddenly switches category", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 480, 478, "classic RNN and LSTM units both performed worse than GRU in the experiments", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var z = 0.5 + 0.45 * Math.sin(t * Math.PI * 2 - 1.2);
        var zx = 100 + 700 * clamp((z + 1) / 2, 0.02, 0.98);
        knob.setAttribute("cx", zx);
        var share = clamp((z + 1) / 2, 0, 1);
        oldBar.setAttribute("width", Math.max(6, 630 * (1 - share)));
        newBar.setAttribute("x", 170 + 630 * (1 - share));
        newBar.setAttribute("width", Math.max(6, 630 * share));
        fadeN([g1], clamp(t / 0.4, 0, 1));
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 4: session-parallel mini-batches ---- */
step("Scene 4 - Sessions have different lengths, so batches would be ragged. The fix: a mini-batch holds the t-th event of X sessions. When a session ends, its slot is refilled from a queue and the hidden state resets - constant shape, no padding, full GPU use.",
  "Section 3.1.1: the trick that made session-level RNN training practical on GPUs",
  function (g) {
    var g1 = S("g", {}, g);
    var sess = [["S1", 5, 150], ["S2", 3, 210], ["S3", 6, 270], ["S4", 2, 330], ["S5", 3, 390]];
    TX(g1, 120, 128, "sessions", { "font-size": 14, fill: C.sub, "font-weight": 700 });
    var i, j;
    for (i = 0; i < sess.length; i++) {
      TX(g1, 60, sess[i][2] + 20, sess[i][0], { "font-size": 13, fill: C.ink, "font-weight": 700 });
      for (j = 0; j < sess[i][1]; j++) {
        S("rect", { x: 100 + j * 34, y: sess[i][2], width: 30, height: 26, rx: 4, fill: "#232f3d", stroke: C.slate }, g1);
      }
    }
    var g2 = S("g", {}, g);
    S("line", { x1: 320, y1: 270, x2: 400, y2: 270, stroke: C.orange, "stroke-width": 3 }, g2);
    S("line", { x1: 385, y1: 260, x2: 400, y2: 270, stroke: C.orange, "stroke-width": 3 }, g2);
    S("line", { x1: 385, y1: 280, x2: 400, y2: 270, stroke: C.orange, "stroke-width": 3 }, g2);
    var g3 = S("g", {}, g);
    TX(g3, 470, 128, "mini-batches = one time step each", { "font-size": 14, fill: C.sub, "font-weight": 700 });
    var cols = [520, 610, 700];
    var colNames = ["t=1", "t=2", "t=3"];
    for (i = 0; i < cols.length; i++) {
      TX(g3, cols[i] + 35, 152, colNames[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: cols[i], y: 160, width: 70, height: 200, rx: 6, fill: "#1b2430", stroke: C.line }, g3);
      var rowsN = 5;
      for (j = 0; j < rowsN; j++) {
        var empty = (i === 2 && j >= 3) || (i === 1 && j >= 4);
        if (!empty) {
          S("rect", { x: cols[i] + 8, y: 172 + j * 36, width: 54, height: 26, rx: 4, fill: "#232f3d", stroke: C.slate }, g3);
        } else {
          TX(g3, cols[i] + 35, 190 + j * 36, i === 2 ? "S6?" : "end", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
        }
      }
    }
    var g4 = S("g", {}, g);
    S("rect", { x: 460, y: 385, width: 440, height: 66, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g4);
    TX(g4, 680, 410, "session ends -> slot refilled from queue,", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 680, 432, "hidden state reset (a fresh session starts)", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal });
    var g5 = S("g", {}, g);
    TX(g5, 230, 420, "no padding,", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g5, 230, 442, "constant batch shape", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        fadeN([g4, g5], clamp((t - 0.55) / 0.4, 0, 1));
      }
    };
  });/* ---- Scene 5: free negatives + ranking losses ---- */
step("Scene 5 - Training needs negatives, and the mini-batch provides them free: other examples' next-click targets are used as negatives, automatically popularity-weighted. Pointwise cross-entropy was numerically unstable (only 10 of 100 runs stayed stable on RSC15), so the paper uses pairwise losses: BPR, and the paper's TOP1, which also pins negatives near zero.",
  "Eqs. 6-7: only the gap between positive and negative scores is trained - never absolute values",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 60, y: 125, width: 380, height: 150, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g1);
    TX(g1, 250, 152, "positive: true next click", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    S("rect", { x: 100, y: 170, width: 140, height: 36, rx: 6, fill: "#232f3d", stroke: C.teal }, g1);
    TX(g1, 170, 193, "denim skirt", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    TX(g1, 250, 228, "negatives: targets of the OTHER", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 250, 246, "sessions in this mini-batch - free", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    S("rect", { x: 130, y: 256, width: 110, height: 12, rx: 3, fill: C.red }, g1);
    S("rect", { x: 250, y: 256, width: 60, height: 12, rx: 3, fill: C.red }, g1);
    S("rect", { x: 320, y: 256, width: 30, height: 12, rx: 3, fill: C.red }, g1);
    var g2 = S("g", {}, g);
    S("rect", { x: 500, y: 125, width: 400, height: 150, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 700, 152, "why not cross-entropy?", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 700, 178, "pushes positives up, negatives barely down", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 700, 196, "-> ALL scores drift up, training explodes", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 700, 224, "stable runs: 10/100 (RSC15), 6/100 (VIDEO)", { "font-size": 13, "text-anchor": "middle", fill: C.red });
    TX(g2, 700, 248, "at 1000 units the VIDEO cells vanish from Table 3", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("rect", { x: 60, y: 310, width: 400, height: 110, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g3);
    TX(g3, 260, 338, "BPR (Eq. 6)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 260, 366, "L = -mean log σ(r̂_i - r̂_j)", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
    TX(g3, 260, 394, "the classic pairwise fix: rank i over j", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var g4 = S("g", {}, g);
    S("rect", { x: 500, y: 310, width: 400, height: 110, rx: 8, fill: "#1b2430", stroke: C.teal, "stroke-width": 2 }, g4);
    TX(g4, 700, 338, "TOP1 (Eq. 7) - new here", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 700, 366, "L = mean[ σ(r̂_j - r̂_i) + σ(r̂²_j) ]", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
    TX(g4, 700, 394, "smooth relative rank + negatives pinned near 0", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var g5 = S("g", {}, g);
    TX(g5, 480, 460, "both keep training stable; TOP1 ends up slightly better on both datasets", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        fadeN([g3, g4], clamp((t - 0.4) / 0.3, 0, 1));
        g5.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline results ---- */
step("Scene 6 - Headline: with 1000 units the GRU beats the strongest baseline item-KNN on recall with TOP1 (+22.5% RSC15, +20.3% VIDEO). RSC15 recall@20 rises from 0.5065 to 0.6206 (+22.53%), VIDEO from 0.5508 to 0.6624 (+20.27%), and MRR@20 on RSC15 climbs 0.2048 -> 0.2693 (+31.49%).",
  "Table 3: TOP1 with 1000 units, single GRU layer, adagrad - gains in parentheses are relative to item-KNN",
  function (g) {
    var g1 = S("g", {}, g);
    var ox = 130, oy = 420, maxv = 0.7, sc = 170 / maxv, i;
    S("line", { x1: ox, y1: oy, x2: 880, y2: oy, stroke: C.line, "stroke-width": 2 }, g1);
    var groups = [
      { x: 300, label: "RSC15 recall@20", a: 0.5065, b: 0.6206, ga: "+22.53%" },
      { x: 700, label: "VIDEO recall@20", a: 0.5508, b: 0.6624, ga: "+20.27%" }
    ];
    var bars = [];
    for (i = 0; i < groups.length; i++) {
      var gr = groups[i];
      var ax = S("rect", { x: gr.x - 70, y: oy, width: 60, height: 0, rx: 4, fill: C.slate }, g1);
      var bx = S("rect", { x: gr.x + 10, y: oy, width: 60, height: 0, rx: 4, fill: C.teal }, g1);
      bars.push([ax, gr.a * sc], [bx, gr.b * sc]);
      TX(g1, gr.x - 40, oy - gr.a * sc - 8, gr.a.toFixed(4), { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g1, gr.x + 40, oy - gr.b * sc - 8, gr.b.toFixed(4), { "font-size": 12.5, "text-anchor": "middle", fill: C.teal });
      TX(g1, gr.x, oy + 22, gr.label, { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g1, gr.x, oy + 44, gr.ga, { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    }
    var lg = S("g", {}, g1);
    S("rect", { x: 70, y: 112, width: 14, height: 14, rx: 3, fill: C.slate }, lg);
    TX(lg, 92, 124, "item-KNN (best baseline)", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 70, y: 134, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
    TX(lg, 92, 146, "GRU + TOP1, 1000 units", { "font-size": 12.5, fill: C.ink });
    var g2 = S("g", {}, g);
    TX(g2, 480, 120, "~20-30% over item-KNN", { "font-size": 30, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
    TX(g2, 480, 148, "MRR@20 RSC15: 0.2048 -> 0.2693 (+31.49%)", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 480, 172, "even 100 units already wins most cells", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 480, 226, "one caveat: BPR on VIDEO, MRR@20 - 0.3136 (-7.23%), the only cell the GRU loses", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange });
    TX(g3, 480, 486, "this recipe - session GRU + pairwise losses - became the standard session-rec baseline", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var k = ease(clamp((t - 0.1 - 0.08 * i) / 0.35, 0, 1));
          bars[i][0].setAttribute("height", bars[i][1] * k);
          bars[i][0].setAttribute("y", oy - bars[i][1] * k);
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Session-based Recommendations with Recurrent Neural Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hidasi et al. 2016 (arXiv 1511.06939): a GRU over anonymous click sessions beats item-KNN by 20-30%", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
