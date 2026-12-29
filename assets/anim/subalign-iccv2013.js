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

  function ray(g, col, dash) {
    const at = { stroke: col, "stroke-width": 3 };
    if (dash) at["stroke-dasharray"] = dash;
    return el("line", at, g);
  }
  function setRay(l, cx, cy, ang, len) {
    l.setAttribute("x1", cx); l.setAttribute("y1", cy);
    l.setAttribute("x2", cx + len * Math.cos(ang));
    l.setAttribute("y2", cy + len * Math.sin(ang));
  }

  function scene1(g) {
    // Source cloud panel
    const pL = el("g", { opacity: 0 }, g);
    panel(pL, 55, 105, 320, 270, C.blue);
    TX(215, 132, "Source: Amazon photos", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pL);
    el("ellipse", { cx: 215, cy: 245, rx: 118, ry: 52, fill: "none", stroke: C.blue, "stroke-width": 1, opacity: 0.5, transform: "rotate(-22 215 245)" }, pL);
    let s = 7;
    for (let i = 0; i < 26; i++) {
      s = (s * 16807) % 2147483647;
      const a = (i / 26) * Math.PI * 2;
      const r1 = 0.35 + 0.6 * ((s % 100) / 100);
      let dx = 110 * r1 * Math.cos(a), dy = 46 * r1 * Math.sin(a);
      const th = -22 * Math.PI / 180;
      const px = 215 + dx * Math.cos(th) - dy * Math.sin(th);
      const py = 245 + dx * Math.sin(th) + dy * Math.cos(th);
      el("circle", { cx: px, cy: py, r: 4, fill: C.blue, opacity: 0.9 }, pL);
    }
    TX(215, 350, "labeled training data", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pL);
    // Target cloud panel
    const pR = el("g", { opacity: 0 }, g);
    panel(pR, 585, 105, 320, 270, C.amber);
    TX(745, 132, "Target: webcam photos", { fill: C.amber, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pR);
    el("ellipse", { cx: 745, cy: 245, rx: 118, ry: 52, fill: "none", stroke: C.amber, "stroke-width": 1, opacity: 0.5, transform: "rotate(28 745 245)" }, pR);
    s = 99;
    for (let i = 0; i < 26; i++) {
      s = (s * 16807) % 2147483647;
      const a = (i / 26) * Math.PI * 2;
      const r1 = 0.35 + 0.6 * ((s % 100) / 100);
      let dx = 110 * r1 * Math.cos(a), dy = 46 * r1 * Math.sin(a);
      const th = 28 * Math.PI / 180;
      const px = 745 + dx * Math.cos(th) - dy * Math.sin(th);
      const py = 245 + dx * Math.sin(th) + dy * Math.cos(th);
      el("circle", { cx: px, cy: py, r: 4, fill: C.amber, opacity: 0.9 }, pR);
    }
    TX(745, 350, "unlabeled test data", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pR);
    // Center classifier
    const pc = el("g", { opacity: 0 }, g);
    box(pc, 405, 190, 150, 52, "1-NN classifier", C.blue, 14);
    arrow(375, 216, 405, 216, C.blue, pc);
    arrow(585, 216, 555, 216, C.amber, pc);
    TX(480, 292, "\u2717", { fill: C.red, "font-size": 30, "font-weight": 800, "text-anchor": "middle" }, pc);
    TX(480, 322, "same chair, tilted grid", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pc);
    TX(480, 340, "nearest neighbour fails", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pc);
    const bn = banner(g, "Covariate shift: same labels, different features",
      "Adapt with zero target labels - and keep each domain in its own subspace", C.amber, 402);
    return {
      update: function (t) {
        fade(pL, t, 0, 0.25);
        fade(pR, t, 0.15, 0.4);
        fade(pc, t, 0.5, 0.72);
        fade(bn, t, 0.78, 1);
      }
    };
  }

  function scene2(g) {
    const pn = el("g", { opacity: 0 }, g);
    box(pn, 385, 102, 190, 40, "z-normalize every vector", C.teal, 13);
    arrow(430, 142, 300, 175, C.line, pn);
    arrow(530, 142, 660, 175, C.line, pn);
    // Source PCA panel
    const pL = el("g", { opacity: 0 }, g);
    panel(pL, 80, 175, 360, 205, C.blue);
    TX(260, 200, "PCA on source \u2192 X_S", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pL);
    let s = 13;
    for (let i = 0; i < 40; i++) {
      s = (s * 16807) % 2147483647;
      const a = (i / 40) * Math.PI * 2;
      const r1 = 0.3 + 0.7 * ((s % 100) / 100);
      el("circle", { cx: 260 + 130 * r1 * Math.cos(a), cy: 285 + 55 * r1 * Math.sin(a), r: 3, fill: C.blue, opacity: 0.55 }, pL);
    }
    const raysL = [];
    [-0.35, 0.26, 0.96].forEach(function (a) { raysL.push(ray(g, C.blue)); setRay(raysL[raysL.length - 1], 260, 285, a, 0.01); });
    TX(260, 362, "orthonormal basis, D \u00d7 d", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pL);
    // Target PCA panel
    const pR = el("g", { opacity: 0 }, g);
    panel(pR, 520, 175, 360, 205, C.amber);
    TX(700, 200, "PCA on target \u2192 X_T", { fill: C.amber, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pR);
    s = 51;
    for (let i = 0; i < 40; i++) {
      s = (s * 16807) % 2147483647;
      const a = (i / 40) * Math.PI * 2;
      const r1 = 0.3 + 0.7 * ((s % 100) / 100);
      el("circle", { cx: 700 + 130 * r1 * Math.cos(a), cy: 285 + 55 * r1 * Math.sin(a), r: 3, fill: C.amber, opacity: 0.55 }, pR);
    }
    const raysR = [];
    [-0.96, -0.09, 0.7].forEach(function (a) { raysR.push(ray(g, C.amber)); setRay(raysR[raysR.length - 1], 700, 285, a, 0.01); });
    TX(700, 362, "orthonormal basis, D \u00d7 d", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pR);
    const bn = banner(g, "Each domain becomes its own top-d subspace",
      "X_S' X_S = X_T' X_T = I_d - spectral truncation is the regularization", C.blue, 400);
    return {
      update: function (t) {
        fade(pn, t, 0, 0.2);
        fade(pL, t, 0.12, 0.35);
        fade(pR, t, 0.3, 0.55);
        const gl = seg(t, 0.45, 0.85);
        raysL.forEach(function (l, i) { setRay(l, 260, 285, [-0.35, 0.26, 0.96][i], 72 * gl); l.setAttribute("opacity", gl); });
        raysR.forEach(function (l, i) { setRay(l, 700, 285, [-0.96, -0.09, 0.7][i], 72 * gl); l.setAttribute("opacity", gl); });
        fade(bn, t, 0.82, 1);
      }
    };
  }

  function scene3(g) {
    // Ghost target rays
    const gt = el("g", { opacity: 0 }, g);
    panel(gt, 60, 110, 420, 290, C.line);
    TX(270, 136, "target basis X_T (fixed)", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gt);
    const gtRays = [];
    [-0.87, 0, 0.87].forEach(function (a) { gtRays.push(ray(g, C.amber, "5,5")); setRay(gtRays[gtRays.length - 1], 270, 265, a, 95); });
    // Rotating source rays
    const gs = el("g", { opacity: 0 }, g);
    const a0 = [-1.5, 0.44, 1.75], a1 = [-0.87, 0, 0.87];
    const srcRays = [];
    for (let i = 0; i < 3; i++) { srcRays.push(ray(g, C.blue)); setRay(srcRays[i], 270, 265, a0[i], 95); }
    TX(270, 385, "source basis X_S rotates onto X_T", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gs);
    const ck = el("g", { opacity: 0 }, g);
    TX(270, 415, "\u2713 aligned", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, ck);
    // Formula panel
    const fp = el("g", { opacity: 0 }, g);
    panel(fp, 510, 110, 390, 290, C.green);
    TX(705, 140, "Alignment in closed form", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, fp);
    const f1 = TX(705, 190, "minimize  ||X_S M - X_T||_F^2", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, fp);
    const f2 = TX(705, 232, "Frobenius norm is orthonormal-invariant:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fp);
    const f3 = TX(705, 274, "M* = X_S' X_T", { fill: C.green, "font-size": 19, "font-weight": 800, "text-anchor": "middle" }, fp);
    const f4 = TX(705, 316, "X_a = X_S X_S' X_T", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, fp);
    const f5 = TX(705, 360, "if domains match: M* = identity", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fp);
    const bn = banner(g, "The optimal alignment is one matrix product",
      "no solver, no iteration, no penalty term", C.green, 420);
    return {
      update: function (t) {
        fade(gt, t, 0, 0.2);
        fade(gs, t, 0.1, 0.3);
        const rot = seg(t, 0.3, 0.75);
        for (let i = 0; i < 3; i++) setRay(srcRays[i], 270, 265, a0[i] + (a1[i] - a0[i]) * rot, 95 - 8 * rot);
        fade(ck, t, 0.75, 0.85);
        fade(fp, t, 0.35, 0.55);
        fade(f1, t, 0.45, 0.6);
        fade(f2, t, 0.55, 0.68);
        fade(f3, t, 0.65, 0.78);
        fade(f4, t, 0.75, 0.86);
        fade(f5, t, 0.84, 0.94);
        fade(bn, t, 0.85, 1);
      }
    };
  }  function scene4(g) {
    const titles = ["1 \u00b7 Normalize", "2 \u00b7 PCA both", "3 \u00b7 Align", "4 \u00b7 Classify"];
    const cols = [C.teal, C.blue, C.green, C.violet];
    const groups = [];
    for (let i = 0; i < 4; i++) {
      const pg = el("g", { opacity: 0 }, g);
      const x = 50 + i * 230;
      panel(pg, x, 130, 205, 150, cols[i]);
      TX(x + 102, 155, titles[i], { fill: cols[i], "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pg);
      if (i === 0) {
        el("circle", { cx: x + 60, cy: 215, r: 4, fill: C.blue }, pg);
        el("circle", { cx: x + 78, cy: 200, r: 4, fill: C.blue }, pg);
        el("circle", { cx: x + 48, cy: 235, r: 4, fill: C.blue }, pg);
        TX(x + 102, 215, "\u2260", { fill: C.red, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, pg);
        el("circle", { cx: x + 140, cy: 215, r: 4, fill: C.amber }, pg);
        el("circle", { cx: x + 158, cy: 232, r: 4, fill: C.amber }, pg);
        TX(x + 102, 262, "zero mean, unit variance", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pg);
      } else if (i === 1) {
        ray(pg, C.blue); setRay(pg.lastChild, x + 70, 215, -0.4, 42);
        ray(pg, C.blue); setRay(pg.lastChild, x + 70, 215, 0.3, 42);
        ray(pg, C.amber); setRay(pg.lastChild, x + 150, 215, -1.1, 42);
        ray(pg, C.amber); setRay(pg.lastChild, x + 150, 215, -0.2, 42);
        TX(x + 102, 262, "top-d eigenvectors each side", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pg);
      } else if (i === 2) {
        box(pg, x + 22, 180, 160, 40, "M* = X_S' X_T", C.green, 14);
        arrow(x + 102, 220, x + 102, 240, C.line, pg);
        box(pg, x + 22, 242, 160, 26, "X_a = X_S X_S' X_T", C.teal, 12);
      } else {
        box(pg, x + 18, 178, 168, 34, "1-NN via Sim", C.blue, 13);
        box(pg, x + 18, 220, 168, 34, "SVM in d-dim space", C.violet, 12);
        TX(x + 102, 268, "labels cross over", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pg);
      }
      groups.push(pg);
      if (i < 3) {
        const ag = el("g", { opacity: 0 }, g);
        arrow(x + 207, 205, x + 228, 205, C.line, ag);
        groups.push(ag);
      }
    }
    const note = el("g", { opacity: 0 }, g);
    TX(480, 320, "Two PCAs + one matrix product = the entire algorithm (Algorithm 1)", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, note);
    const bn = banner(g, "From raw features to adapted labels in seven lines",
      "source keeps its own subspace - nothing is re-projected to a shared space", C.violet, 352);
    return {
      update: function (t) {
        for (let i = 0; i < groups.length; i++) {
          const st = 0.06 * i;
          fade(groups[i], t, st, st + 0.16);
        }
        fade(note, t, 0.62, 0.8);
        fade(bn, t, 0.8, 1);
      }
    };
  }

  function scene5(g) {
    const pg = el("g", { opacity: 0 }, g);
    panel(pg, 60, 100, 840, 320, C.line);
    const X0 = 100, X1 = 860, Y0 = 390, Y1 = 140;
    const px = function (d) { return X0 + (d / 100) * (X1 - X0); };
    const py = function (v) { return Y0 - (v / 3.5) * (Y0 - Y1); };
    el("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, pg);
    el("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, pg);
    TX(840, 408, "subspace dim d", { fill: C.dim, "font-size": 12, "text-anchor": "end" }, pg);
    [0, 20, 40, 60, 80, 100].forEach(function (d) { TX(px(d), 406, String(d), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pg); });
    [0, 1, 2, 3].forEach(function (v) { TX(X0 - 8, py(v) + 4, String(v), { fill: C.dim, "font-size": 10, "text-anchor": "end" }, pg); });
    const gapPts = [], bdPts = [];
    for (let d = 0; d <= 100; d += 2) {
      const gap = 2.6 * Math.exp(-d / 7) + 0.04;
      const bd = 0.95 * Math.pow(d / 100, 1.25);
      gapPts.push(px(d) + "," + py(Math.min(gap, 3.4)));
      bdPts.push(px(d) + "," + py(bd));
    }
    el("polyline", { points: gapPts.join(" "), fill: "none", stroke: C.ink, "stroke-width": 2.5 }, pg);
    el("polyline", { points: bdPts.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7,5" }, pg);
    TX(700, 128, "\u2014 \u03bb_gap   - - bound (\u03b3=10^5, \u03b4=0.1)", { fill: C.dim, "font-size": 12, "text-anchor": "end" }, pg);
    const mk = el("g", { opacity: 0 }, g);
    el("line", { x1: px(22), y1: Y0, x2: px(22), y2: 170, stroke: C.green, "stroke-width": 1.5, "stroke-dasharray": "4,4" }, mk);
    TX(px(22) + 8, 165, "d_max = 22", { fill: C.green, "font-size": 13, "font-weight": 800 }, mk);
    TX(px(22) + 8, 185, "d* = 20 by 2-fold CV", { fill: C.teal, "font-size": 12 }, mk);
    TX(480, 408, "", { fill: C.dim }, pg);
    const bn = banner(g, "The only hyperparameter tunes itself",
      "below d_max the consistency theorem guarantees M* cannot overfit noise", C.teal, 430);
    return {
      update: function (t) {
        fade(pg, t, 0, 0.25);
        fade(mk, t, 0.55, 0.8);
        fade(bn, t, 0.8, 1);
      }
    };
  }

  function scene6(g) {
    const lg = el("g", { opacity: 0 }, g);
    const names = ["NA", "GFK", "OURS"];
    const cols = [C.dim, C.amber, C.green];
    for (let i = 0; i < 3; i++) {
      el("rect", { x: 330 + i * 110, y: 104, width: 14, height: 14, rx: 3, fill: cols[i] }, lg);
      TX(350 + i * 110, 116, names[i], { fill: C.ink, "font-size": 13, "font-weight": 700 }, lg);
    }
    const baseY = 440, sc = 3.7;
    const groups = [
      { cx: 190, name: "D\u2192A", vals: [26.9, 32.5, 38.0] },
      { cx: 480, name: "W\u2192D", vals: [40.5, 70.6, 80.3] },
      { cx: 770, name: "D\u2192W", vals: [53.0, 74.9, 83.6] }
    ];
    const bars = [], labs = [];
    groups.forEach(function (gp) {
      for (let j = 0; j < 3; j++) {
        const v = gp.vals[j];
        bars.push(vbar(g, gp.cx + (j - 1) * 76, baseY, v * sc, cols[j], String(v.toFixed(1))));
      }
      labs.push(TX(gp.cx, 462, gp.name, { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, g));
    });
    const note = el("g", { opacity: 0 }, g);
    TX(480, 484, "9 of 12 problems won with 1-NN \u00b7 11 of 12 with SVM (Tables 2-3)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        fade(lg, t, 0, 0.15);
        bars.forEach(function (b, i) { grow(b, t, 0.1 + 0.05 * i, 0.3 + 0.05 * i); });
        labs.forEach(function (l) { l.setAttribute("opacity", seg(t, 0.3, 0.5)); });
        fade(note, t, 0.75, 0.95);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "One classifier, two worlds",
      subtitle: "The same chair photographed by different devices - features shift, labels do not",
      footer: "Unsupervised domain adaptation: no target labels, no shared subspace",
      caption: "Amazon photos (blue) and webcam photos (amber) form clouds tilted differently. A 1-NN classifier trained on the labeled source picks nearest neighbours in the wrong frame - covariate shift in one picture."
    },
    {
      build: scene2,
      title: "Step 1: each domain gets its own subspace",
      subtitle: "Z-normalize every vector, then keep the top-d PCA eigenvectors of each domain",
      footer: "X_S and X_T are orthonormal bases - stable summaries that need no regularizer",
      caption: "PCA compresses each domain onto its d dominant directions (blue arrows: X_S, amber: X_T). Noise lives in the discarded eigenvalue tail, so spectral truncation itself regularizes the method."
    },
    {
      build: scene3,
      title: "Alignment in one multiplication",
      subtitle: "Rotate the source basis onto the target basis by minimizing the Frobenius distance",
      footer: "The optimum of ||X_S M - X_T||_F^2 is the cross-covariance M* = X_S' X_T",
      caption: "Blue source rays rotate onto the dashed amber target rays. Because the Frobenius norm is orthonormal-invariant, the optimal mapping is the closed form M* = X_S' X_T - identity when the domains already match."
    },
    {
      build: scene4,
      title: "The whole algorithm",
      subtitle: "Normalize, two PCAs, one matrix product, then any classifier",
      footer: "Source data projected via X_a, target via X_T - each stays in its own space",
      caption: "Algorithm 1 in four stages. Source samples travel through the aligned basis X_a = X_S X_S' X_T; target keeps X_T. A 1-NN uses Sim = y_S A y_T'; an SVM trains in the d-dimensional aligned space."
    },
    {
      build: scene5,
      title: "Choosing d automatically",
      subtitle: "The consistency theorem bounds how far sample eigenspaces drift from the population ones",
      footer: "For W\u2192C with \u03b3=10^5 and \u03b4=0.1: d_max = 22, cross-validated d* = 20",
      caption: "The eigenvalue gap (solid) collapses while the theorem's bound (dashed) rises; they cross at d_max = 22. Any d below it inherits a stability guarantee, and 2-fold CV on source labels picks d* = 20."
    },
    {
      build: scene6,
      title: "State of the art, one matrix product",
      subtitle: "Unsupervised 1-NN accuracy on three Office/Caltech10 adaptation problems",
      footer: "Subspace alignment beats GFK and no-adaptation across the benchmark suite",
      caption: "On D\u2192A, W\u2192D and D\u2192W (Table 2): OUR reaches 38.0, 80.3 and 83.6 versus 32.5, 70.6 and 74.9 for GFK - winning 9 of 12 problems with 1-NN and 11 of 12 with an SVM."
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
