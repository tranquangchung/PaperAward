/* Neural Message Passing for Quantum Chemistry (ICML 2017) — Gilmer, Schoenholz, Riley,
 * Vinyals, Dahl (Google Brain / Google / Google DeepMind).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/a3c-icml2016.js.
 * Usage: <script src="assets/anim/mpnn-icml2017.js"></script>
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
  step("DFT is accurate but slow — a net must learn its job",
       "QM9: ~130k small molecules, 13 DFT-computed properties; one 9-heavy-atom DFT run ≈ 1 h on a single CPU core",
       function (g) {
    /* molecule circle */
    var mol = S("g", { opacity: 0 }, g);
    S("circle", { cx: 115, cy: 268, r: 46, fill: "#1b2530", stroke: C.sub, "stroke-width": 2 }, mol);
    S("circle", { cx: 100, cy: 262, r: 7, fill: C.blue }, mol);
    S("circle", { cx: 124, cy: 250, r: 7, fill: C.sub }, mol);
    S("circle", { cx: 128, cy: 278, r: 7, fill: C.sub }, mol);
    S("circle", { cx: 106, cy: 290, r: 7, fill: C.red }, mol);
    S("line", { x1: 100, y1: 262, x2: 124, y2: 250, stroke: C.dim, "stroke-width": 2 }, mol);
    S("line", { x1: 124, y1: 250, x2: 128, y2: 278, stroke: C.dim, "stroke-width": 2 }, mol);
    S("line", { x1: 128, y1: 278, x2: 106, y2: 290, stroke: C.dim, "stroke-width": 2 }, mol);
    S("line", { x1: 106, y1: 290, x2: 100, y2: 262, stroke: C.dim, "stroke-width": 2 }, mol);
    /* lane 1: DFT */
    var aDFT = sarr(g, 155, 240, 252, 196, C.sub);
    var pD = panel(g, 260, 160, 160, 64, { title: "DFT" });
    var lD = TX(pD, 340, 208, "≈ 10³ s per molecule", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    /* lane 2: MPNN */
    var aMP = sarr(g, 155, 296, 252, 336, C.teal);
    var pN = panel(g, 260, 300, 190, 64, { title: "Message Passing Net" });
    var lN = TX(pN, 355, 348, "≈ 10⁻² s per molecule", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    /* targets */
    var aT1 = arrow(g, 428, 192, 120, C.sub);
    var aT2 = sarr(g, 458, 332, 640, 262, C.sub);
    var pT = panel(g, 556, 170, 220, 92, { title: "Targets: E, ω₀, …" });
    var lT = TX(pT, 666, 246, "13 QM9 properties", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 480, 466, "Same labels, ~300,000× less time — if the net learns DFT's job", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        mol.setAttribute("opacity", clamp(e * 4, 0, 1));
        aDFT.grow(clamp((e - 0.1) / 0.2, 0, 1));
        aMP.grow(clamp((e - 0.2) / 0.2, 0, 1));
        lD.setAttribute("opacity", clamp((e - 0.35) / 0.15, 0, 1));
        lN.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        aT1.grow(clamp((e - 0.55) / 0.2, 0, 1));
        aT2.grow(clamp((e - 0.6) / 0.2, 0, 1));
        lT.setAttribute("opacity", clamp((e - 0.75) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.82) / 0.18, 0, 1));
      }
    };
  });  /* ================= Scene 2: the template ================= */
  step("Message passing in three moves",
       "One template covers eight earlier graph models: they differ only in the message, update, and readout choices",
       function (g) {
    /* left: small molecular graph */
    var pL = panel(g, 60, 116, 380, 300, { title: "A small molecule" });
    var N = [
      { x: 150, y: 215, c: C.sub, l: "C" },
      { x: 252, y: 172, c: C.blue, l: "N" },
      { x: 332, y: 238, c: C.sub, l: "C" },
      { x: 255, y: 312, c: C.red, l: "O" },
      { x: 142, y: 332, c: C.sub, l: "C" }
    ];
    var E = [[0, 1], [1, 2], [0, 3], [3, 2], [0, 4], [4, 3]];
    var i, j;
    for (i = 0; i < E.length; i++) {
      S("line", { x1: N[E[i][0]].x, y1: N[E[i][0]].y, x2: N[E[i][1]].x, y2: N[E[i][1]].y,
        stroke: C.line, "stroke-width": 2.5 }, pL);
    }
    /* traveling message dots (two rounds) */
    var dots = [];
    for (i = 0; i < E.length; i++) {
      for (j = 0; j < 2; j++) {
        dots.push({ el: S("circle", { cx: N[E[i][0]].x, cy: N[E[i][0]].y, r: 4.5, fill: C.teal, opacity: 0 }, pL), e: E[i], ph: j * 0.5 });
      }
    }
    var rings = [];
    for (i = 0; i < N.length; i++) {
      rings.push(S("circle", { cx: N[i].x, cy: N[i].y, r: 17, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, pL));
      S("circle", { cx: N[i].x, cy: N[i].y, r: 13, fill: N[i].c, stroke: "#0e1217", "stroke-width": 2 }, pL);
      TX(pL, N[i].x, N[i].y + 5, N[i].l, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
    }
    var tLab = TX(pL, 250, 395, "T rounds: messages flow, states update", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* right: three moves as equations */
    var pR = panel(g, 480, 116, 420, 300, { title: "The three learned pieces" });
    var m1 = TX(pR, 505, 190, "1. message", { "font-size": 14, fill: C.dim, opacity: 0 });
    var e1 = eqLine(pR, 505, 224, [
      { t: "m" }, { t: "v", m: "sub" }, { t: "t+1", m: "sup" }, { t: " = Σ  M(h" },
      { t: "w", m: "sub" }, { t: ", e" }, { t: "vw", m: "sub" }, { t: ")" }
    ], { "font-size": 17, opacity: 0 });
    var m2 = TX(pR, 505, 278, "2. update", { "font-size": 14, fill: C.dim, opacity: 0 });
    var e2 = eqLine(pR, 505, 312, [
      { t: "h" }, { t: "v", m: "sup" }, { t: "t+1", m: "sup" }, { t: " = GRU(h" },
      { t: "v", m: "sub" }, { t: "t", m: "sup" }, { t: ", m" }, { t: "v", m: "sub" }, { t: ")" }
    ], { "font-size": 17, opacity: 0 });
    var m3 = TX(pR, 505, 356, "3. readout", { "font-size": 14, fill: C.dim, opacity: 0 });
    var e3 = eqLine(pR, 505, 390, [
      { t: "ŷ = R({h" }, { t: "v", m: "sup" }, { t: "T", m: "sup" }, { t: "})   — pool all atoms" }
    ], { "font-size": 17, opacity: 0 });
    var take = TX(g, 480, 466, "Sum and set pooling ignore atom order — the graph's symmetry is built in", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        for (i = 0; i < dots.length; i++) {
          var d = dots[i];
          var ph = (e * 2 + d.ph) % 1;
          var a = N[d.e[0]], b = N[d.e[1]];
          d.el.setAttribute("cx", lerp(a.x, b.x, ph));
          d.el.setAttribute("cy", lerp(a.y, b.y, ph));
          d.el.setAttribute("opacity", e > 0.05 ? Math.sin(Math.PI * ph) * clamp(e * 3, 0, 1) : 0);
        }
        for (i = 0; i < rings.length; i++) {
          rings[i].setAttribute("opacity", e > 0.55 ? clamp((e - 0.55 - i * 0.05) / 0.2, 0, 1) * 0.9 : 0);
        }
        tLab.setAttribute("opacity", clamp((e - 0.3) / 0.2, 0, 1));
        m1.setAttribute("opacity", clamp((e - 0.1) / 0.15, 0, 1));
        e1.setAttribute("opacity", clamp((e - 0.15) / 0.15, 0, 1));
        m2.setAttribute("opacity", clamp((e - 0.4) / 0.15, 0, 1));
        e2.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        m3.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
        e3.setAttribute("opacity", clamp((e - 0.75) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.82) / 0.18, 0, 1));
      }
    };
  });

  /* ================= Scene 3: message functions ================= */
  step("Fixed bond matrices → generated edge matrices",
       "Message choice matters most: GG-NN's discrete lookup vs the paper's edge network over continuous geometry",
       function (g) {
    /* left: GG-NN lookup */
    var pL = panel(g, 60, 116, 400, 300, { title: "GG-NN: matrix lookup" });
    var chips = ["single", "double", "triple", "aromatic"];
    var chEls = [], arEls = [], i;
    for (i = 0; i < chips.length; i++) {
      var cx = 85 + i * 94;
      chEls.push(S("g", { opacity: 0 }, pL));
      S("rect", { x: cx, y: 186, width: 84, height: 30, rx: 15, fill: "#1b2530", stroke: C.dim, "stroke-width": 1.5 }, chEls[i]);
      TX(chEls[i], cx + 42, 206, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arEls.push(sarr(pL, cx + 42, 216, cx + 42, 268, C.dim, 2));
    }
    var mats = S("g", { opacity: 0 }, pL);
    for (i = 0; i < 4; i++) {
      var mx = 102 + i * 94;
      S("rect", { x: mx, y: 272, width: 50, height: 50, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, mats);
      TX(mats, mx + 25, 302, "Aₑ", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
    }
    var lt1 = TX(pL, 260, 356, "one fixed d×d matrix per bond type", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var lt2 = TX(pL, 260, 384, "message = A(e) · h(w)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    /* right: edge network */
    var pR = panel(g, 500, 116, 400, 300, { title: "Edge network: matrix generation" });
    var bE = S("g", { opacity: 0 }, pR);
    S("rect", { x: 530, y: 176, width: 190, height: 46, rx: 8, fill: "#1b2530", stroke: C.dim, "stroke-width": 1.5 }, bE);
    TX(bE, 625, 196, "e(v,w) =", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(bE, 625, 214, "distance + bond one-hot", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var ar1 = sarr(pR, 625, 222, 625, 262, C.teal, 2);
    var bW = S("g", { opacity: 0 }, pR);
    S("rect", { x: 530, y: 266, width: 190, height: 46, rx: 8, fill: "#12291f", stroke: C.teal, "stroke-width": 1.5 }, bW);
    TX(bW, 625, 294, "W(e) → d×d matrix", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    var ar2 = sarr(pR, 720, 289, 780, 289, C.teal, 2);
    var bM = S("g", { opacity: 0 }, pR);
    S("rect", { x: 784, y: 264, width: 50, height: 50, fill: "#16202b", stroke: C.teal, "stroke-width": 1.5 }, bM);
    TX(bM, 809, 294, "Aₑ", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    var rt1 = TX(pR, 665, 356, "every bond grows its own matrix", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var rt2 = TX(pR, 665, 384, "message = W(e(v,w)) · h(w)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 480, 466, "Continuous geometry beats discrete lookup — and pair messages: 1.53 vs 3.98 avg ratio", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        for (i = 0; i < chEls.length; i++) {
          chEls[i].setAttribute("opacity", clamp((e - 0.05 - i * 0.05) / 0.12, 0, 1));
          arEls[i].grow(clamp((e - 0.2 - i * 0.05) / 0.15, 0, 1));
        }
        mats.setAttribute("opacity", clamp((e - 0.45) / 0.2, 0, 1));
        lt1.setAttribute("opacity", clamp((e - 0.5) / 0.15, 0, 1));
        lt2.setAttribute("opacity", clamp((e - 0.55) / 0.15, 0, 1));
        bE.setAttribute("opacity", clamp((e - 0.15) / 0.15, 0, 1));
        ar1.grow(clamp((e - 0.35) / 0.15, 0, 1));
        bW.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        ar2.grow(clamp((e - 0.6) / 0.15, 0, 1));
        bM.setAttribute("opacity", clamp((e - 0.65) / 0.15, 0, 1));
        rt1.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
        rt2.setAttribute("opacity", clamp((e - 0.75) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });  /* ================= Scene 4: long range + towers ================= */
  step("Two fixes: a global node, and parallel towers",
       "Sparse graphs need long-range paths; dense message steps cost O(n²d²), so towers trade width for k thin copies",
       function (g) {
    /* left: master node */
    var pL = panel(g, 60, 116, 400, 300, { title: "Master node: global scratchpad" });
    var mx = 260, my = 262;
    var atoms = [];
    var i, ang;
    for (i = 0; i < 6; i++) {
      ang = i * Math.PI / 3 + 0.4;
      atoms.push({ x: mx + 118 * Math.cos(ang), y: my + 96 * Math.sin(ang) });
    }
    var spokes = [];
    for (i = 0; i < 6; i++) {
      spokes.push(sarr(pL, mx + 24 * Math.cos(i * Math.PI / 3 + 0.4), my + 20 * Math.sin(i * Math.PI / 3 + 0.4),
        atoms[i].x - 16 * Math.cos(i * Math.PI / 3 + 0.4), atoms[i].y - 13 * Math.sin(i * Math.PI / 3 + 0.4), C.dim, 2));
    }
    var hub = S("g", { opacity: 0 }, pL);
    S("circle", { cx: mx, cy: my, r: 24, fill: "#12291f", stroke: C.teal, "stroke-width": 2.5 }, hub);
    TX(hub, mx, my + 6, "M", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    for (i = 0; i < 6; i++) {
      S("circle", { cx: atoms[i].x, cy: atoms[i].y, r: 13, fill: C.sub, stroke: "#0e1217", "stroke-width": 2 }, pL);
    }
    var lt3 = TX(pL, 260, 396, "every atom reads + writes M each step", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* right: towers */
    var pR = panel(g, 500, 116, 400, 300, { title: "Towers: k thin copies" });
    var h0 = S("g", { opacity: 0 }, pR);
    S("rect", { x: 545, y: 166, width: 70, height: 180, rx: 8, fill: "#1b2530", stroke: C.dim, "stroke-width": 1.5 }, h0);
    TX(h0, 580, 260, "h", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
    TX(h0, 592, 254, "t", { "font-size": 11, fill: C.ink });
    var towers = [], arrowsT = [], j;
    for (j = 0; j < 3; j++) {
      var tx0 = 660 + j * 62;
      var tw = S("g", { opacity: 0 }, pR);
      S("rect", { x: tx0, y: 166 + j * 4, width: 44, height: 172 - j * 8, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, tw);
      TX(tw, tx0 + 22, 258, "propagate", { "font-size": 11, fill: C.blue, "text-anchor": "middle", transform: "rotate(-90 " + (tx0 + 22) + " 254)" });
      towers.push(tw);
      arrowsT.push(sarr(pR, 615, 230 + j * 26, tx0 - 4, 230 + j * 26, C.dim, 2));
    }
    var mixA = sarr(pR, 834, 250, 868, 250, C.teal, 2);
    var mix = S("g", { opacity: 0 }, pR);
    S("circle", { cx: 893, cy: 250, r: 20, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, mix);
    TX(mix, 893, 256, "g", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var rt3 = TX(pR, 700, 396, "mix every step: cost O(n²d²/k), k=8 towers", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 480, 466, "Both tricks buy reach: master node routes far, towers buy capacity at fixed cost", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        hub.setAttribute("opacity", clamp(e * 3, 0, 1));
        for (i = 0; i < spokes.length; i++) {
          spokes[i].grow(clamp((e - 0.1 - i * 0.06) / 0.2, 0, 1));
        }
        lt3.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1));
        h0.setAttribute("opacity", clamp((e - 0.1) / 0.15, 0, 1));
        for (j = 0; j < towers.length; j++) {
          towers[j].setAttribute("opacity", clamp((e - 0.25 - j * 0.08) / 0.15, 0, 1));
          arrowsT[j].grow(clamp((e - 0.3 - j * 0.08) / 0.15, 0, 1));
        }
        mixA.grow(clamp((e - 0.6) / 0.15, 0, 1));
        mix.setAttribute("opacity", clamp((e - 0.65) / 0.15, 0, 1));
        rt3.setAttribute("opacity", clamp((e - 0.72) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.84) / 0.16, 0, 1));
      }
    };
  });

  /* ================= Scene 5: headline result ================= */
  step("QM9: new state of the art; chemical accuracy on 11 of 13 targets",
       "Error ratio = MAE / chemical accuracy; below 1.0 = DFT-level precision (Table 2 averages)",
       function (g) {
    var rows = [
      { l: "CM (Coulomb matrix)", v: 3.37, c: C.sub },
      { l: "GC (graph conv)", v: 2.59, c: C.sub },
      { l: "GG-NN", v: 1.36, c: C.sub },
      { l: "HDAD (best hand-made)", v: 1.35, c: C.sub },
      { l: "MPNN enn-s2s", v: 0.68, c: C.blue },
      { l: "MPNN + ens5", v: 0.52, c: C.teal }
    ];
    var scale = 105; /* px per error-ratio unit */
    var x0 = 330, y0 = 160, dh = 26, gap = 14;
    var i;
    /* chemical accuracy line at 1.0 */
    var ax = x0 + 1.0 * scale;
    var aline = S("line", { x1: ax, y1: y0 - 22, x2: ax, y2: y0 + rows.length * (dh + gap) - gap + 10,
      stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
    var alab = TX(g, ax, y0 - 32, "chemical accuracy", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var labs = [], bars = [], vals = [];
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * (dh + gap);
      labs.push(TX(g, x0 - 14, y + 19, rows[i].l, { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 }));
      bars.push(S("rect", { x: x0, y: y, width: 2, height: dh, rx: 4, fill: rows[i].c, opacity: 0 }, g));
      vals.push(TX(g, Math.max(x0 + rows[i].v * scale, ax) + 12, y + 19, rows[i].v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
    }
    var take = TX(g, 480, 466, "Chemical accuracy on 11 of 13 targets — ~300,000× faster than DFT", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        aline.setAttribute("opacity", clamp(e * 3, 0, 1) * 0.9);
        alab.setAttribute("opacity", clamp((e - 0.08) / 0.15, 0, 1));
        for (i = 0; i < rows.length; i++) {
          var st = 0.12 + i * 0.11;
          var ei = clamp((e - st) / 0.18, 0, 1);
          labs[i].setAttribute("opacity", ei);
          bars[i].setAttribute("opacity", ei);
          bars[i].setAttribute("width", Math.max(2, rows[i].v * scale * ei));
          vals[i].setAttribute("opacity", ei > 0.95 ? 1 : 0);
        }
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "Neural Message Passing for Quantum Chemistry", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gilmer et al. (ICML 2017): one graph-net template predicts DFT properties ~300,000x faster", { "font-size": 16, fill: C.sub });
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