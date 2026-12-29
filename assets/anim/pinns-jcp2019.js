(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  function box2(g, x, y, w, h, l1, l2, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    const f = fs || 12;
    TX(x + w / 2, y + h / 2 - 2, l1, { fill: col, "font-size": f, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(x + w / 2, y + h / 2 + 16, l2, { fill: C.dim, "font-size": f - 1, "text-anchor": "middle" }, g);
  }

  function buildS1(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g),
      g3 = el("g", { opacity: 0 }, g), g4 = el("g", { opacity: 0 }, g);
    box2(g1, 60, 250, 120, 72, "inputs", "(t, x)", C.blue, 13);
    arrow(180, 286, 226, 286, C.dim, g1);
    box2(g1, 230, 240, 190, 92, "tanh MLP", "9 layers x 20 = 3021 params", C.teal, 13);
    arrow(420, 286, 466, 286, C.dim, g1);
    box2(g2, 470, 250, 140, 72, "network prior", "u(t, x)", C.green, 13);
    arrow(540, 322, 540, 348, C.dim, g3);
    box2(g3, 430, 352, 220, 66, "automatic differentiation", "exact via the chain rule", C.amber, 13);
    arrow(650, 385, 686, 385, C.dim, g4);
    box2(g4, 690, 348, 220, 74, "residual f(t, x)", "= u_t + u u_x - (0.01/pi) u_xx", C.red, 13);
    TX(800, 336, "same weights as u - f adds none", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g4);
    const bn = banner(g, "A true solution makes f = 0 everywhere - no mesh anywhere",
      "Enforced at 10,000 Latin-Hypercube collocation points; L-BFGS trains all weights in ~60 s", C.green, 430);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.22); fade(g2, t, 0.22, 0.42);
        fade(g3, t, 0.42, 0.62); fade(g4, t, 0.62, 0.82); fade(bn, t, 0.78, 1.0);
      }
    };
  }

  function buildS2(g) {
    const gL = el("g", { opacity: 0 }, g), gR = el("g", { opacity: 0 }, g),
      gM = el("g", { opacity: 0 }, g), gB = el("g", { opacity: 0 }, g);
    // data panel: crosses on t=0 (left edge) and boundaries (top/bottom)
    panel(gL, 70, 120, 250, 140, C.blue);
    TX(195, 142, "DATA  -  N_u = 100", { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gL);
    const rx = 90, ry = 155, rw = 210, rh = 72;
    el("rect", { x: rx, y: ry, width: rw, height: rh, fill: "none", stroke: C.line }, gL);
    for (let i = 0; i < 9; i++) {
      const yy = ry + 6 + i * (rh - 12) / 8;
      arrow(rx - 5, yy, rx + 5, yy, C.amber, gL);
    }
    for (let i = 0; i < 8; i++) {
      const xx = rx + 10 + i * (rw - 20) / 7;
      arrow(xx, ry - 5, xx, ry + 5, C.amber, gL);
      arrow(xx, ry + rh - 5, xx, ry + rh + 5, C.amber, gL);
    }
    TX(195, 252, "initial line + boundaries, crosses", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, gL);
    // collocation panel: seeded dense dots
    panel(gR, 70, 280, 250, 140, C.violet);
    TX(195, 302, "COLLOCATION  -  N_f = 10,000", { fill: C.violet, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gR);
    el("rect", { x: rx, y: ry + 125, width: rw, height: 90, fill: "none", stroke: C.line }, gR);
    let seed = 7;
    const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 90; i++) {
      el("circle", { cx: rx + 4 + rnd() * (rw - 8), cy: ry + 129 + 4 + rnd() * 82, r: 1.4, fill: C.violet, opacity: 0.8 }, gR);
    }
    TX(195, 404, "Latin Hypercube over the whole domain", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, gR);
    // loss chain
    box2(gM, 370, 155, 150, 60, "MSE_u", "data mismatch", C.blue, 13);
    box2(gM, 370, 315, 150, 60, "MSE_f", "physics violation", C.violet, 13);
    arrow(320, 185, 366, 185, C.dim, gM);
    arrow(320, 345, 366, 345, C.dim, gM);
    box2(gM, 560, 230, 190, 74, "total loss", "MSE = MSE_u + MSE_f", C.green, 13);
    arrow(520, 190, 556, 250, C.dim, gM);
    arrow(520, 340, 556, 284, C.dim, gM);
    box2(gM, 560, 340, 190, 60, "L-BFGS", "full batch - no epochs", C.amber, 13);
    arrow(655, 304, 655, 336, C.dim, gM);
    const bn = banner(g, "The physics term is the regularizer",
      "100 data points + 10,000 collocation points determine the full space-time solution", C.green, 432);
    return {
      update: function (t) {
        fade(gL, t, 0.00, 0.25); fade(gR, t, 0.18, 0.45);
        fade(gM, t, 0.45, 0.75); fade(bn, t, 0.75, 1.0);
      }
    };
  }

  function steepPath(cx0, cy0, w, h, s) {
    let d = "";
    const n = 64, norm = Math.tanh(s);
    for (let i = 0; i <= n; i++) {
      const x = -1 + 2 * i / n;
      const u = Math.tanh(s * Math.sin(Math.PI * x)) / norm;
      const px = cx0 + (x + 1) * w / 2;
      const py = cy0 + h / 2 - u * (h / 2) * 0.78;
      d += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1);
    }
    return d;
  }

  function buildS3(g) {
    const panels = [[70, 1.0, "t = 0.25"], [340, 4.0, "t = 0.50"], [610, 12.0, "t = 0.75"]];
    const gs = panels.map(function (p, i) {
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: p[0], y: 160, width: 200, height: 130, rx: 8, fill: C.panel, stroke: C.line }, gg);
      el("path", { d: steepPath(p[0], 160, 200, 130, p[1]), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, gg);
      TX(p[0] + 100, 312, p[2], { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gg);
      el("line", { x1: p[0], y1: 225, x2: p[0] + 200, y2: 225, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, gg);
      return gg;
    });
    const gA = el("g", { opacity: 0 }, g);
    arrow(282, 225, 328, 225, C.dim, gA);
    arrow(552, 225, 598, 225, C.dim, gA);
    TX(305, 212, "steepen", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, gA);
    TX(575, 212, "steepen", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, gA);
    const bn = banner(g, "A shock resolved from 100 data points: relative L2 = 6.7e-4",
      "continuous-time PINN vs the exact solution; 9x20 net, 10,000 collocation points, ~60 s on one Titan X", C.green, 380);
    TX(480, 465, "prediction (red) lies on the exact solution (blue) in Figure 1 of the paper", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    return {
      update: function (t) {
        fade(gs[0], t, 0.00, 0.25); fade(gA, t, 0.20, 0.40);
        fade(gs[1], t, 0.35, 0.55); fade(gs[2], t, 0.55, 0.78); fade(bn, t, 0.75, 1.0);
      }
    };
  }  function buildS4(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    box2(g1, 70, 220, 150, 72, "snapshot", "u^n(x) at t = 0.1", C.blue, 13);
    arrow(220, 256, 246, 256, C.dim, g1);
    box2(g1, 250, 190, 200, 132, "multi-output MLP", "4 x 50 neurons", C.teal, 13);
    TX(350, 296, "q = 500 stages", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g1);
    const chips = [["u^{n+c1}(x)", 130], ["...", 186], ["u^{n+cq}(x)", 242], ["u^{n+1}(x)", 300]];
    chips.forEach(function (c, i) {
      const col = i === 3 ? C.green : C.violet;
      box2(g2, 520, c[1], 150, i === 3 ? 48 : 40, c[0], i === 3 ? "the predicted next state" : "RK stage value", col, 12);
      arrow(450, 256, 516, c[1] + (i === 3 ? 24 : 20), C.dim, g2);
    });
    box2(g3, 70, 350, 400, 64, "implicit RK algebra (eq. 9)", "u^n = u^{n+c_i} + dt sum_j a_ij N[u^{n+c_j}]", C.amber, 12);
    const bn = banner(g, "One forward pass replaces the whole time march",
      "no time derivatives at all - only the algebra of the scheme; implicit RK is A-stable at any order", C.green, 430);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.30); fade(g2, t, 0.28, 0.60); fade(g3, t, 0.58, 0.82); fade(bn, t, 0.78, 1.0);
      }
    };
  }

  function buildS5(g) {
    const baseY = 390, maxH = 180;
    const lv = function (v) { return maxH * (Math.log10(v) + 4) / 3.6; };
    const red = [[120, 3.5e-2, "3.5e-2"], [200, 1.1e-1, "1.1e-1"], [280, 2.3e-1, "2.3e-1"], [360, 3.8e-1, "3.8e-1"]];
    const grn = [[500, 4.1e-4, "4.1e-4"], [580, 3.8e-4, "3.8e-4"], [660, 4.2e-4, "4.2e-4"], [740, 8.2e-4, "8.2e-4"]];
    const bars = [];
    const mk = function (list, col) {
      return list.map(function (b, i) {
        const bar = vbar(g, b[0], baseY, lv(b[1]), col, b[2]);
        TX(b[0], baseY + 18, ["0.2", "0.4", "0.6", "0.8"][i], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
        return bar;
      });
    };
    const barsA = mk(red, C.red), barsB = mk(grn, C.green);
    el("line", { x1: 430, y1: 170, x2: 430, y2: 390, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 5" }, g);
    TX(240, 426, "q = 1 (trapezoidal): error grows with dt", { fill: C.red, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(620, 426, "q = 500: error stays flat, even at dt = 0.8", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(240, 168, "dt label below each bar; heights log-scaled", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
    const bn = banner(g, "Low stages collapse past dt = 0.2; 500 stages hold at dt = 0.8",
      "Table 4: relative L2 of the single t=0.1 -> 0.9 step from 250 snapshot points", C.green, 436);
    return {
      update: function (t) {
        barsA.forEach(function (b, i) { grow(b, t, 0.02 + i * 0.07, 0.22 + i * 0.07); });
        barsB.forEach(function (b, i) { grow(b, t, 0.35 + i * 0.07, 0.55 + i * 0.07); });
        fade(bn, t, 0.72, 1.0);
      }
    };
  }

  function buildS6(g) {
    const baseY = 380, maxH = 200;
    const data = [
      [160, 6.7e-4, C.blue, "Burgers cont.", "100 pts, 9x20 net"],
      [360, 1.97e-3, C.violet, "Schrodinger", "100 pts + 20K collocation"],
      [560, 8.2e-4, C.green, "Burgers 1-step", "250 pts, q=500, dt=0.8"],
      [760, 6.99e-3, C.amber, "Allen-Cahn", "200 pts, q=100, dt=0.8"]
    ];
    const bars = data.map(function (d) {
      const txt = d[1] < 1e-3 ? (d[1] * 1e4).toFixed(1) + "e-4" : (d[1] * 1e3).toFixed(2) + "e-3";
      const bar = vbar(g, d[0], baseY, maxH * d[1] / 7e-3, d[2], txt);
      TX(d[0], baseY + 20, d[3], { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(d[0], baseY + 36, d[4], { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
      return bar;
    });
    TX(480, 150, "relative L2 error vs reference solutions (linear scale)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const bn = banner(g, "One recipe, three PDEs: physics as a differentiable loss",
      "mesh-free solutions from ~100 scattered points - Raissi, Perdikaris, Karniadakis, J. Comput. Phys. 2019", C.green, 430);
    return {
      update: function (t) {
        bars.forEach(function (b, i) { grow(b, t, 0.05 + i * 0.12, 0.30 + i * 0.12); });
        fade(bn, t, 0.70, 1.0);
      }
    };
  }

  var STEPS = [
    {
      build: buildS1, title: "The residual trick", subtitle: "Burgers' equation becomes a differentiable penalty",
      footer: "network -> autodiff -> residual -> loss",
      caption: "The residual trick: a tanh MLP proposes u(t,x); automatic differentiation turns the PDE's left-hand side into a differentiable f built from the same weights. For Burgers, f = u_t + u u_x - (0.01/pi) u_xx, and a true solution makes f vanish at every one of the 10,000 collocation points - no grid appears anywhere."
    },
    {
      build: buildS2, title: "Two terms in the loss", subtitle: "Data fidelity + physics violation, trained full-batch",
      footer: "two mean-squared errors, one optimizer",
      caption: "The loss couples the two data sources: MSE_u fits the 100 initial/boundary observations, MSE_f drives the residual at 10,000 Latin-Hypercube collocation points toward zero. L-BFGS trains all weights full-batch in about 60 seconds on one Titan X. The paper credits MSE_f as the regularizer that lets so few observations pin down the whole domain."
    },
    {
      build: buildS3, title: "Continuous-time result", subtitle: "A shock resolved from 100 data points",
      footer: "Fig 1: relative L2 = 6.7e-4, ~60 s",
      caption: "Following Figure 1 of the paper: the trained network sharpens the sine profile into a near-vertical shock near x = 0, and the prediction lies on the exact solution at every snapshot. Relative L2 error 6.7e-4 from 100 data points, using a 3021-parameter 9x20 network."
    },
    {
      build: buildS4, title: "Discrete time: learn the solver", subtitle: "q-stage implicit Runge-Kutta as a multi-output prior",
      footer: "q+1 outputs encode one full time step",
      caption: "The discrete-time model replaces the differential residual with algebra: a q-stage implicit Runge-Kutta scheme (q = 500 in the Burgers run) applied to the PDE, with the network outputting all q+1 stage values plus the next state in one forward pass. Only the last layer's parameter count grows with q, and implicit RK is the only A-stable family at any order."
    },
    {
      build: buildS5, title: "Why huge steps work", subtitle: "Runge-Kutta stages vs time-step size (Table 4)",
      footer: "Table 4: stages buy stability",
      caption: "Table 4 of the paper, with log-scaled bar heights: with the 4x50 network fixed, the trapezoidal rule (q = 1) degrades from 3.5e-2 at dt = 0.2 to 3.8e-1 at dt = 0.8, while q = 500 holds at the 4e-4 level across all four steps and delivers the headline 8.2e-4 at dt = 0.8."
    },
    {
      build: buildS6, title: "Headline accuracy", subtitle: "Relative L2 error across the paper's benchmarks",
      footer: "one recipe, three PDEs",
      caption: "Headline results, all relative L2 errors: Burgers continuous-time 6.7e-4 from 100 points; Schrodinger 1.97e-3 with a complex-valued two-output network; Burgers discrete-time 8.2e-4 in a single 0.8 step; Allen-Cahn 6.99e-3 while resolving two sharp internal layers."
    }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
