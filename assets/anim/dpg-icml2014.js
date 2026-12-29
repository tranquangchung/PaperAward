/* Deterministic Policy Gradient Algorithms (ICML 2014) — Silver, Lever, Heess, Degris, Wierstra, Riedmiller.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/rnn-rbm-icml2012.js.
 * Usage: <script src="assets/anim/dpg-icml2014.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ================= Scene 1: the problem ================= */
  step("Stochastic gradients drown as dimensions grow",
       "Variance of a Gaussian policy gradient grows like 1/σ²; the integral over actions is the culprit (Section 6)",
       function (g) {
    var pL = panel(g, 60, 116, 400, 280, { title: "Stochastic PG (Eq. 2)", tcolor: C.orange });
    var pR = panel(g, 500, 116, 400, 280, { title: "Deterministic PG (Eq. 9)", tcolor: C.teal });

    /* left: gaussian policy + scattered sampled actions */
    var cx = 260, cy = 250;
    var bell = "";
    for (var i = 0; i <= 40; i++) {
      var u = -1 + i / 20;
      var bx = cx + u * 150, by = cy - 90 * Math.exp(-u * u * 3);
      bell += (i === 0 ? "M" : "L") + bx.toFixed(1) + " " + by.toFixed(1) + " ";
    }
    S("path", { d: bell, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0.9 }, pL);
    S("line", { x1: 100, y1: cy, x2: 420, y2: cy, stroke: C.line, "stroke-width": 1.5 }, pL);
    TX(pL, 400, cy + 22, "action a", { "font-size": 14, "text-anchor": "end" });
    var dots = [];
    for (var d = 0; d < 22; d++) {
      var dot = S("circle", { cx: cx, cy: cy - 6 + pr(d) * 12, r: 3, fill: C.blue, opacity: 0 }, pL);
      dots.push({ n: dot, u: pr(d + 50) * 2 - 1 });
    }
    TX(pL, 90, 330, "sample actions a ~ π(·|s):", { "font-size": 15 });
    TX(pL, 90, 356, "estimate the integral over A", { "font-size": 15 });
    var varTx = TX(pL, 90, 386, "", { "font-size": 16, fill: C.red, "font-weight": 700 });

    /* right: single deterministic action, closed form */
    var node = S("circle", { cx: 600, cy: 220, r: 26, fill: "#141b23", stroke: C.teal, "stroke-width": 2.5 }, pR);
    eqLine(pR, 578, 227, [{ t: "µ" }, { t: "θ", m: "sub" }, { t: "(s)" }], { "font-size": 16 });
    var aR = sarr(pR, 632, 220, 730, 220, C.teal);
    TX(pR, 745, 214, "one action,", { "font-size": 15 });
    TX(pR, 745, 236, "no sampling", { "font-size": 15 });
    TX(pR, 530, 300, "gradient = closed form", { "font-size": 15 });
    TX(pR, 530, 326, "from the critic's ∇ₐQ", { "font-size": 15 });

    var take = TX(g, 480, 446, "The action integral — not the math — is what kills high dimensions",
      { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });

    return {
      update: function (t) {
        var e = ease(t);
        var spread = 40 + 150 * ease((t - 0.3) / 0.6);
        for (var i = 0; i < dots.length; i++) {
          var dd = dots[i];
          dd.n.setAttribute("cx", cx + dd.u * spread);
          dd.n.setAttribute("opacity", ease((t - 0.15 - i * 0.01) / 0.2) * 0.85);
        }
        varTx.textContent = t > 0.55 ? "variance ∝ 1/σ² → explodes" : "";
        aR.grow(ease((t - 0.4) / 0.3));
        take.setAttribute("opacity", ease((t - 0.7) / 0.25));
      }
    };
  });  /* ================= Scene 2: the theorem ================= */
  step("The gradient: policy Jacobian × action-gradient of Q",
       "Deterministic policy gradient theorem (Eq. 9): the critic's action-gradient is the entire signal",
       function (g) {
    var pL = panel(g, 60, 116, 330, 260, { title: "Critic: Q(s, a)" });
    /* parabola Q over actions */
    var base = 330, aX0 = 95, aX1 = 355;
    S("line", { x1: aX0 - 15, y1: base, x2: aX1 + 15, y2: base, stroke: C.line, "stroke-width": 1.5 }, pL);
    var curve = "";
    for (var i = 0; i <= 40; i++) {
      var u = -1 + i / 20;
      var qx = 225 + u * 130, qy = base - 130 * (1 - u * u * 0.92);
      curve += (i === 0 ? "M" : "L") + qx.toFixed(1) + " " + qy.toFixed(1) + " ";
    }
    S("path", { d: curve, fill: "none", stroke: C.sub, "stroke-width": 2.5 }, pL);
    /* current action point + uphill gradient tangent */
    var px = 150, py = base - 130 * (1 - Math.pow((150 - 225) / 130, 2) * 0.92);
    var pt = S("circle", { cx: px, cy: py, r: 6, fill: C.teal, opacity: 0 }, pL);
    var tan = sarr(pL, px, py, px + 70, py - 74, C.orange, 3.5);
    var gQ = TX(pL, px + 82, py - 68, "∇ₐQ — reward slope", { "font-size": 15, fill: C.orange, opacity: 0 });
    TX(pL, px - 12, base + 24, "a = µθ(s)", { "font-size": 15 });

    /* middle: policy moves the action */
    var pM = panel(g, 420, 116, 170, 260, { title: "Actor" });
    var th = S("circle", { cx: 505, cy: 210, r: 28, fill: "#141b23", stroke: C.blue, "stroke-width": 2.5 }, pM);
    eqLine(pM, 492, 217, [{ t: "θ" }], { "font-size": 17 });
    var aM = sarr(pM, 505, 244, 505, 310, C.blue);
    TX(pM, 432, 340, "how the action", { "font-size": 14 });
    TX(pM, 432, 360, "moves with θ", { "font-size": 14 });

    /* right: the product */
    var pR = panel(g, 620, 116, 280, 260, { title: "Multiply", tcolor: C.teal });
    eqLine(pR, 645, 190, [{ t: "∇θJ(µθ) = E[" }], { "font-size": 17 });
    eqLine(pR, 660, 224, [{ t: "∇θµθ(s)" }, { t: " policy Jacobian", m: "sub" }], { "font-size": 16 });
    eqLine(pR, 660, 262, [{ t: "× ∇ₐQ(s,a)]" }, { t: " at a = µθ(s)", m: "sub" }], { "font-size": 16 });
    var noInt = TX(pR, 645, 320, "no integral over actions:", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
    var noInt2 = TX(pR, 645, 346, "closed form, every step", { "font-size": 16, fill: C.teal, opacity: 0 });

    var take = TX(g, 480, 436, "Chain rule around the deterministic action: how θ moves it × how reward responds",
      { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });

    return {
      update: function (t) {
        var e = ease(t);
        pt.setAttribute("opacity", ease((t - 0.1) / 0.2));
        tan.grow(ease((t - 0.25) / 0.3));
        gQ.setAttribute("opacity", ease((t - 0.45) / 0.2));
        aM.grow(ease((t - 0.4) / 0.3));
        noInt.setAttribute("opacity", ease((t - 0.6) / 0.2));
        noInt2.setAttribute("opacity", ease((t - 0.7) / 0.2));
        take.setAttribute("opacity", ease((t - 0.75) / 0.25));
        th.setAttribute("stroke-width", 2.5 + 1.5 * ease((t - 0.4) / 0.3));
        if (e >= 0) { /* keep e referenced for lint */ }
      }
    };
  });

  /* ================= Scene 3: it is still a policy gradient ================= */
  step("As noise vanishes, the two gradients coincide",
       "Theorem 2 (Eq. 10): the deterministic gradient is the stochastic one's limit — all PG machinery carries over",
       function (g) {
    var p = panel(g, 90, 116, 780, 250, { title: "Stochastic policies π(µθ, σ) narrowing onto the deterministic policy" });
    var cx = 480, cy = 320;
    S("line", { x1: 140, y1: cy, x2: 820, y2: cy, stroke: C.line, "stroke-width": 1.5 }, p);
    /* three bells, wide → narrow; they shrink over time */
    function bellPath(width, height) {
      var d = "";
      for (var i = 0; i <= 40; i++) {
        var u = -1 + i / 20;
        var bx = cx + u * width, by = cy - height * Math.exp(-u * u * 3);
        d += (i === 0 ? "M" : "L") + bx.toFixed(1) + " " + by.toFixed(1) + " ";
      }
      return d;
    }
    var b1 = S("path", { d: bellPath(200, 40), fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, p);
    var b2 = S("path", { d: bellPath(110, 80), fill: "none", stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "5 5" }, p);
    var b3 = S("path", { d: bellPath(48, 150), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, p);
    var pt = S("circle", { cx: cx, cy: cy - 8, r: 6, fill: C.teal }, p);
    TX(p, cx + 14, cy - 22, "µθ(s)", { "font-size": 15, fill: C.teal });
    var l1 = TX(p, 720, 190, "σ large", { "font-size": 15, fill: C.dim, opacity: 0 });
    var l3 = TX(p, 545, 210, "σ → 0", { "font-size": 15, fill: C.orange, opacity: 0 });

    var eq = eqLine(g, 480, 420, [{ t: "lim" }, { t: "σ↓0", m: "sub" }, { t: " ∇θJ(πµθ,σ)  =  ∇θJ(µθ)" }],
      { "font-size": 20, "text-anchor": "middle", opacity: 0 });
    var sub = TX(g, 480, 450, "left: stochastic gradient   right: deterministic gradient",
      { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });

    return {
      update: function (t) {
        var e = ease(t);
        /* shrink the wide bells toward the narrow one */
        var w1 = lerp(200, 60, e), h1 = lerp(40, 14, e);
        var w2 = lerp(110, 40, e), h2 = lerp(80, 30, e);
        b1.setAttribute("d", bellPath(w1, h1));
        b2.setAttribute("d", bellPath(w2, h2));
        b3.setAttribute("d", bellPath(lerp(48, 26, e), lerp(150, 160, e)));
        l1.setAttribute("opacity", ease(t / 0.2) * (1 - ease((t - 0.6) / 0.2)));
        l3.setAttribute("opacity", ease((t - 0.5) / 0.25));
        eq.setAttribute("opacity", ease((t - 0.6) / 0.25));
        sub.setAttribute("opacity", ease((t - 0.75) / 0.2));
      }
    };
  });  /* ================= Scene 4: COPDAC-GQ training step ================= */
  step("COPDAC-GQ: explore noisily, learn deterministically",
       "Compatible features φ(s,a) = ∇θµ(s)(a−µ(s)) let the critic replace the true Q-gradient",
       function (g) {
    var Y = 140, H = 190;
    var boxes = [
      { x: 45, w: 160, title: "Behaviour policy", tc: C.orange,
        lines: ["a_t ~ β(·|s_t)", "exploration", "lives here"] },
      { x: 225, w: 140, title: "Environment", tc: C.sub,
        lines: ["act a_t,", "observe r_t,", "next s_t+1"] },
      { x: 385, w: 190, title: "Critic: Q-learning", tc: C.blue,
        lines: ["δ = r + γQ(s', µ(s'))", "      − Q(s, a)", "off-policy, no IS"] },
      { x: 595, w: 150, title: "Tracking u", tc: C.sub,
        lines: ["u += α_u", "(δ − φᵀu) φ", "w = u − θ"] },
      { x: 765, w: 140, title: "Actor", tc: C.teal,
        lines: ["θ += α_θ w", "the natural", "gradient IS w"] }
    ];
    var grps = [];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var p = panel(g, b.x, Y, b.w, H, { title: b.title, tcolor: b.tc });
      for (var j = 0; j < b.lines.length; j++) {
        TX(p, b.x + 14, Y + 70 + j * 26, b.lines[j], { "font-size": 15, fill: j === 0 ? C.ink : C.sub });
      }
      grps.push({ p: p, b: b });
    }
    var arrows = [];
    for (var k = 0; k < boxes.length - 1; k++) {
      var x1 = boxes[k].x + boxes[k].w + 4, x2 = boxes[k + 1].x - 4;
      arrows.push(sarr(g, x1, Y + 90, x2, Y + 90, C.dim, 2.5));
    }
    /* loop arrow: actor bottom → back to behaviour policy */
    var lx1 = 835, ly0 = Y + H + 4, ly1 = Y + H + 46, lx2 = 125;
    var loop = S("path", {
      d: "M" + lx1 + " " + ly0 + " V" + ly1 + " H" + lx2 + " V" + (ly1 - 26),
      fill: "none", stroke: C.dim, "stroke-width": 2.5, opacity: 0
    }, g);
    var loopHd = S("path", { d: "M" + lx2 + " " + (Y + H + 4) + " l-5 9 h10 z", fill: C.dim, opacity: 0 }, g);
    var eqTx = eqLine(g, 480, 440, [{ t: "δ_t = r_t + γQ_w(s_t+1, µθ(s_t+1)) − Q_w(s_t, a_t)" }],
      { "font-size": 17, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 480, 472, "O(mn) per step — critic updated faster than actor (two time scales)",
      { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });

    return {
      update: function (t) {
        for (var i = 0; i < grps.length; i++) {
          var e = ease((t - i * 0.12) / 0.18);
          grps[i].p.setAttribute("opacity", 0.25 + 0.75 * e);
        }
        for (var k = 0; k < arrows.length; k++) {
          arrows[k].grow(ease((t - 0.15 - k * 0.12) / 0.15));
        }
        var le = ease((t - 0.7) / 0.2);
        loop.setAttribute("opacity", le * 0.9);
        loopHd.setAttribute("opacity", le > 0.9 ? 1 : 0);
        eqTx.setAttribute("opacity", ease((t - 0.55) / 0.2));
        take.setAttribute("opacity", ease((t - 0.75) / 0.2));
      }
    };
  });

  /* ================= Scene 5: headline results ================= */
  step("Orders of magnitude better on the 50-dim bandit",
       "Best of three on Mountain Car, Pendulum, Puddle World (30 runs); octopus arm converged 10/10 runs",
       function (g) {
    var p = panel(g, 60, 116, 480, 300, { title: "Continuous bandit, 50 action dims (Fig. 1, schematic)" });
    var x0 = 110, x1 = 500, yTop = 170, yBot = 350;
    S("line", { x1: x0, y1: yTop - 15, x2: x0, y2: yBot, stroke: C.line, "stroke-width": 1.5 }, p);
    S("line", { x1: x0, y1: yBot, x2: x1 + 10, y2: yBot, stroke: C.line, "stroke-width": 1.5 }, p);
    TX(p, x0 - 10, yTop + 4, "10⁰", { "font-size": 13, "text-anchor": "end" });
    TX(p, x0 - 10, (yTop + yBot) / 2 + 4, "10⁻¹", { "font-size": 13, "text-anchor": "end" });
    TX(p, x0 - 10, yBot + 4, "10⁻²", { "font-size": 13, "text-anchor": "end" });
    TX(p, 390, 374, "time-steps →", { "font-size": 14 });
    /* SAC-B: green dashed, flat-ish */
    var gPts = "";
    for (var i = 0; i <= 30; i++) {
      var u = i / 30;
      var gx = x0 + u * (x1 - x0 - 20), gy = yTop + 6 + 18 * u + 6 * u * u;
      gPts += (i === 0 ? "M" : "L") + gx.toFixed(1) + " " + gy.toFixed(1) + " ";
    }
    var sacPath = S("path", { d: gPts, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 6", opacity: 0 }, p);
    /* COPDAC-B: red, steep descent to 1e-2 */
    var rPts = "";
    for (var j = 0; j <= 30; j++) {
      var v = j / 30;
      var rx = x0 + v * (x1 - x0 - 20);
      var drop = ease((v - 0.12) / 0.5);
      var ry = yTop + 6 + (yBot - yTop - 20) * drop;
      rPts += (j === 0 ? "M" : "L") + rx.toFixed(1) + " " + ry.toFixed(1) + " ";
    }
    var copPath = S("path", { d: rPts, fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, p);
    /* legend (below the axes) */
    S("line", { x1: 120, y1: 398, x2: 155, y2: 398, stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 6" }, p);
    TX(p, 162, 403, "SAC-B (stochastic)", { "font-size": 14 });
    S("line", { x1: 310, y1: 398, x2: 345, y2: 398, stroke: C.red, "stroke-width": 3 }, p);
    TX(p, 352, 403, "COPDAC-B", { "font-size": 14 });

    var pR = panel(g, 570, 116, 330, 300, { title: "Everywhere else too" });
    var stats = [
      { y: 180, big: "10 & 25 dims", small: "COPDAC-B converges faster than SAC-B" },
      { y: 250, big: "3 control tasks", small: "COPDAC-Q best on Mountain Car,", s2: "Pendulum, 2D Puddle World (30 runs)" },
      { y: 330, big: "Octopus arm", small: "20 action dims — converged 10/10 runs" }
    ];
    var statGrps = [];
    for (var s = 0; s < stats.length; s++) {
      var st = stats[s];
      var sg = S("g", { opacity: 0 }, pR);
      TX(sg, 595, st.y, st.big, { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(sg, 595, st.y + 24, st.small, { "font-size": 14 });
      if (st.s2) TX(sg, 595, st.y + 44, st.s2, { "font-size": 14 });
      statGrps.push(sg);
    }
    var take = TX(g, 480, 456, "Same theorem, orders of magnitude less noise (Figures 1–3)",
      { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });

    return {
      update: function (t) {
        sacPath.setAttribute("opacity", ease(t / 0.3) * 0.9);
        copPath.setAttribute("opacity", ease((t - 0.15) / 0.3));
        for (var i = 0; i < statGrps.length; i++) {
          statGrps[i].setAttribute("opacity", ease((t - 0.4 - i * 0.12) / 0.2));
        }
        take.setAttribute("opacity", ease((t - 0.75) / 0.2));
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deterministic Policy Gradient (ICML 2014)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Silver et al.: no integral over actions — deterministic actor-critics beat sampled ones", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();