/* InfoGAN: make the latent codes matter — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/infogan-nips2016.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

function box(g, x, y, w, h, fill, stroke, dash) {
  var a = {x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke, "stroke-width": 1.5};
  if (dash) a["stroke-dasharray"] = dash;
  return S("rect", a, g);
}
function chip(g, x, y, w, label, color, dashed) {
  box(g, x, y, w, 34, "#141b23", color, dashed ? "5 4" : null);
  TX(g, x + w / 2, y + 23, label, {fill: color, "font-size": 15, "font-weight": 700, "text-anchor": "middle"});
}
function varrow(g, x, y1, y2, color, w) {
  var grp = S("g", {}, g);
  var ln = S("line", {x1: x, y1: y1, x2: x, y2: y1, stroke: color, "stroke-width": w || 3}, grp);
  var dir = y2 >= y1 ? 1 : -1;
  var head = S("polygon", {points: (x - 6) + "," + (y2 - 8 * dir) + " " + (x + 6) + "," + (y2 - 8 * dir) + " " + x + "," + y2, fill: color, opacity: 0}, grp);
  return { g: grp, grow: function (e) {
    ln.setAttribute("y2", lerp(y1, y2, e));
    head.setAttribute("opacity", e > 0.95 ? 1 : 0);
  } };
}
function prog(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

step("A plain GAN has no reason to look at its codes: z alone can fake the whole data distribution.",
  "In V(D, G) the code c appears nowhere - extra inputs simply gather dust.", function (g) {
  chip(g, 70, 175, 130, "noise  z", C.blue, false);
  chip(g, 70, 245, 130, "codes  c", C.dim, true);
  box(g, 310, 170, 110, 114, "#141b23", C.teal, null);
  TX(g, 365, 235, "G", {fill: C.teal, "font-size": 26, "font-weight": 800, "text-anchor": "middle"});
  chip(g, 530, 210, 120, "image x", C.ink, false);
  box(g, 760, 210, 110, 34, "#141b23", C.red, null);
  TX(g, 815, 233, "D", {fill: C.red, "font-size": 18, "font-weight": 800, "text-anchor": "middle"});
  var a1 = arrow(g, 205, 192, 100, C.blue, 3);
  var a2 = arrow(g, 205, 262, 100, C.dim, 2);
  var a3 = arrow(g, 425, 227, 100, C.teal, 3);
  var a4 = arrow(g, 655, 227, 100, C.ink, 3);
  var ignored = TX(g, 255, 300, "ignored", {fill: C.dim, "font-size": 14, "font-style": "italic", opacity: 0});
  TX(g, 480, 360, "V(D,G) = E[log D(x)] + E[log(1 - D(G(z)))]",
    {fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle"});
  TX(g, 480, 395, "the generator can satisfy p_G(x | c) = p_G(x): codes cost nothing, so they mean nothing",
    {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
  return { update: function (t) {
    a1.grow(prog(t, 0.05, 0.25));
    a2.grow(prog(t, 0.2, 0.4));
    a3.grow(prog(t, 0.4, 0.6));
    a4.grow(prog(t, 0.6, 0.8));
    ignored.setAttribute("opacity", prog(t, 0.7, 0.9));
  } };
});

step("InfoGAN charges rent: the generator is rewarded only in proportion to what its codes reveal about the image.",
  "Subtract the mutual information I(c; G(z,c)) from the GAN payoff.", function (g) {
  TX(g, 480, 120, "V_I(D,G)  =  V(D,G)  -  \u03bb \u00b7 I(c; G(z,c))",
    {fill: C.ink, "font-size": 26, "font-weight": 800, "text-anchor": "middle"});
  TX(g, 480, 158, "how many bits about the image the code gives away", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
  chip(g, 120, 220, 150, "\u03bb = 0: plain GAN", C.dim, true);
  chip(g, 690, 220, 150, "\u03bb = 1: InfoGAN", C.teal, false);
  var aL = arrow(g, 280, 237, 120, C.dim, 2);
  var aR = arrow(g, 560, 237, 120, C.teal, 3);
  var dust = TX(g, 340, 275, "codes ignored", {fill: C.dim, "font-size": 13, "font-style": "italic", "text-anchor": "middle"});
  var rent = TX(g, 620, 275, "codes pay rent", {fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0});
  box(g, 120, 330, 720, 14, "#141b23", C.line, null);
  var knob = S("circle", {cx: 130, cy: 337, r: 12, fill: C.orange}, g);
  TX(g, 120, 372, "0", {fill: C.dim, "font-size": 13});
  TX(g, 828, 372, "1", {fill: C.dim, "font-size": 13, "text-anchor": "end"});
  TX(g, 480, 372, "\u03bb", {fill: C.orange, "font-size": 16, "font-weight": 700, "text-anchor": "middle"});
  return { update: function (t) {
    var e = prog(t, 0.15, 0.75);
    aL.grow(1); aR.grow(1);
    knob.setAttribute("cx", lerp(130, 830, e));
    aL.g.setAttribute("opacity", 1 - 0.7 * e);
    dust.setAttribute("opacity", 1 - e);
    aR.g.setAttribute("opacity", 0.25 + 0.75 * e);
    rent.setAttribute("opacity", prog(t, 0.6, 0.85));
  } };
});

step("Raw mutual information is intractable, so a posterior network Q lower-bounds it - making the game three-player.",
  "L_I(G,Q) = E[log Q(c | x)] + H(c): reward Q for guessing the code from the image.", function (g) {
  chip(g, 60, 130, 120, "z, c", C.blue, false);
  box(g, 240, 118, 100, 60, "#141b23", C.teal, null);
  TX(g, 290, 156, "G", {fill: C.teal, "font-size": 22, "font-weight": 800, "text-anchor": "middle"});
  chip(g, 400, 130, 110, "x = G(z,c)", C.ink, false);
  box(g, 570, 96, 120, 46, "#141b23", C.red, null);
  TX(g, 630, 126, "D", {fill: C.red, "font-size": 20, "font-weight": 800, "text-anchor": "middle"});
  box(g, 570, 176, 120, 46, "#141b23", C.orange, "5 4");
  TX(g, 630, 206, "Q(c|x)", {fill: C.orange, "font-size": 17, "font-weight": 800, "text-anchor": "middle"});
  var qd = TX(g, 700, 205, "shares D's conv layers + one head", {fill: C.dim, "font-size": 12});
  var a1 = arrow(g, 185, 148, 50, C.blue, 3);
  var a2 = arrow(g, 345, 148, 50, C.teal, 3);
  var a3 = arrow(g, 515, 148, 50, C.ink, 3);
  var av = varrow(g, 630, 142, 176, C.red, 2);
  var guess = TX(g, 480, 282, "Q guesses c from x - the closer to truth, the tighter the bound", {fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0});
  TX(g, 480, 330, "L_I(G,Q) = E_{c, x}[ log Q(c | x) ] + H(c)",
    {fill: C.ink, "font-size": 21, "font-weight": 700, "text-anchor": "middle"});
  TX(g, 250, 380, "D maximizes  V", {fill: C.red, "font-size": 15, "font-weight": 700});
  TX(g, 480, 380, "G minimizes  V - \u03bb L_I", {fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle"});
  TX(g, 720, 380, "Q maximizes  L_I", {fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "end"});
  TX(g, 480, 415, "when Q can guess c from x, c must be visible in x - the bound rises toward H(c)",
    {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
  return { update: function (t) {
    a1.grow(prog(t, 0.05, 0.2));
    a2.grow(prog(t, 0.2, 0.35));
    a3.grow(prog(t, 0.35, 0.5));
    av.grow(prog(t, 0.5, 0.65));
    guess.setAttribute("opacity", prog(t, 0.65, 0.85));
  } };
});

step("The bound climbs to H(c) \u2248 2.30 within a few hundred iterations; the plain GAN's stays near zero.",
  "Figure 1: MNIST, 10 categorical codes. Only the rewarded game uses its codes.", function (g) {
  var X0 = 150, X1 = 850, Y0 = 400, Y1 = 100;
  function yv(v) { return Y0 - v * 120; }
  S("line", {x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 2}, g);
  S("line", {x1: X0, y1: Y0, x2: X0, y2: 88, stroke: C.line, "stroke-width": 2}, g);
  TX(g, X0 - 12, yv(2.5) + 5, "2.5", {fill: C.dim, "font-size": 12, "text-anchor": "end"});
  TX(g, X0 - 12, yv(0) + 5, "0", {fill: C.dim, "font-size": 12, "text-anchor": "end"});
  TX(g, 500, 424, "training iterations  \u2192  1000", {fill: C.dim, "font-size": 13, "text-anchor": "middle"});
  var ceil = S("line", {x1: X0, y1: yv(2.3), x2: X1, y2: yv(2.3), stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6"}, g);
  TX(g, X1 - 6, yv(2.3) - 8, "H(c) \u2248 2.30", {fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "end"});
  var N = 60, i, t, segsI = [], segsG = [];
  for (i = 1; i <= N; i++) {
    t = i / N;
    var xPrev = X0 + (X1 - X0) * (i - 1) / N, xNow = X0 + (X1 - X0) * t;
    var vI = 2.30 * (1 - Math.exp(-3.5 * t)) + 0.04 * Math.sin(t * 42);
    var vIp = 2.30 * (1 - Math.exp(-3.5 * (i - 1) / N)) + 0.04 * Math.sin((i - 1) / N * 42);
    var vG = 0.06 + 0.05 * Math.sin(t * 55 + 1), vGp = 0.06 + 0.05 * Math.sin((i - 1) / N * 55 + 1);
    segsI.push(S("line", {x1: xPrev, y1: yv(vIp), x2: xNow, y2: yv(vI), stroke: C.blue, "stroke-width": 3, opacity: 0}, g));
    segsG.push(S("line", {x1: xPrev, y1: yv(vGp), x2: xNow, y2: yv(vG), stroke: "#34d399", "stroke-width": 2.5, opacity: 0}, g));
  }
  S("rect", {x: 640, y: 178, width: 13, height: 13, rx: 3, fill: C.blue}, g);
  TX(g, 659, 189, "InfoGAN", {fill: C.ink, "font-size": 14});
  S("rect", {x: 740, y: 178, width: 13, height: 13, rx: 3, fill: "#34d399"}, g);
  TX(g, 759, 189, "GAN", {fill: C.ink, "font-size": 14});
  var ctr = makeCounters(g, [{x: 330, c: C.ink, label: "iteration"}, {x: 640, c: C.blue, label: "InfoGAN  L_I"}]);
  return { update: function (t0) {
    var e = prog(t0, 0.08, 0.92);
    var n = Math.ceil(e * N);
    for (var k = 0; k < N; k++) {
      segsI[k].setAttribute("opacity", k < n ? 1 : 0);
      segsG[k].setAttribute("opacity", k < n ? 1 : 0);
    }
    ctr.set([fmt(Math.round(e * 1000)), (2.30 * (1 - Math.exp(-3.5 * e))).toFixed(2)]);
  } };
});

step("Sweep one code at a time on MNIST: digit type, rotation and width come out without a single label.",
  "Figure 2: each row varies one code; the other codes and the noise stay fixed.", function (g) {
  var cw = 56, gap = 8, x0 = 164, rows = [150, 258, 366];
  var labels = ["c\u2081 \u2192 digit type", "c\u2082 \u2192 rotation", "c\u2083 \u2192 width"];
  var cells = [];
  var r, cIdx;
  for (r = 0; r < 3; r++) {
    TX(g, x0, rows[r] - 14, labels[r], {fill: C.sub, "font-size": 14, "font-weight": 700});
    for (cIdx = 0; cIdx < 10; cIdx++) {
      var cx = x0 + cIdx * (cw + gap) + cw / 2;
      var cy = rows[r] + cw / 2 - 14;
      var grp = S("g", {opacity: 0}, g);
      S("rect", {x: cx - cw / 2, y: cy - cw / 2, width: cw, height: cw, rx: 6, fill: "#10161d", stroke: C.line, "stroke-width": 1}, grp);
      var glyph;
      if (r === 0) {
        glyph = TX(grp, cx, cy + 12, String(cIdx), {fill: C.ink, "font-size": 32, "font-weight": 700, "text-anchor": "middle"});
      } else if (r === 1) {
        var ang = -40 + 80 * cIdx / 9;
        glyph = TX(grp, cx, cy + 12, "2", {fill: C.teal, "font-size": 32, "font-weight": 700, "text-anchor": "middle", transform: "rotate(" + ang + " " + cx + " " + cy + ")"});
      } else {
        var sx = 0.55 + 0.9 * cIdx / 9;
        glyph = TX(grp, cx, cy + 12, "7", {fill: C.orange, "font-size": 32, "font-weight": 700, "text-anchor": "middle", transform: "translate(" + cx + " " + cy + ") scale(" + sx + ",1) translate(" + (-cx) + " " + (-cy) + ")"});
      }
      cells.push({grp: grp, order: cIdx});
    }
  }
  TX(g, 480, 452, "each category of c\u2081 matches one digit type: 5% error, fully unsupervised",
    {fill: C.sub, "font-size": 15, "text-anchor": "middle"});
  return { update: function (t) {
    for (var k = 0; k < cells.length; k++) {
      cells[k].grp.setAttribute("opacity", prog(t, 0.05 + cells[k].order * 0.055, 0.18 + cells[k].order * 0.055));
    }
  } };
});

step("The same trick finds azimuth, lighting, context, glasses, hairstyle and emotion on faces, chairs, SVHN and CelebA.",
  "Figures 3-6: one code per semantic factor, no supervision anywhere.", function (g) {
  var panels = [
    {x: 60, y: 100, title: "MNIST", sub: "5% unsupervised error"},
    {x: 500, y: 100, title: "3D faces", sub: "azimuth / elevation / lighting"},
    {x: 60, y: 262, title: "SVHN", sub: "digit vs plate context"},
    {x: 500, y: 262, title: "CelebA", sub: "glasses / hair / emotion"}
  ];
  var pgs = [];
  var p;
  for (p = 0; p < panels.length; p++) {
    var P = panels[p];
    var grp = S("g", {opacity: 0}, g);
    box(grp, P.x, P.y, 400, 138, "#10161d", C.line, null);
    TX(grp, P.x + 16, P.y + 28, P.title, {fill: C.ink, "font-size": 16, "font-weight": 800});
    TX(grp, P.x + 16, P.y + 122, P.sub, {fill: C.sub, "font-size": 13});
    pgs.push(grp);
  }
  var d = ["3", "7", "1", "9", "5"], k;
  for (k = 0; k < 5; k++) {
    TX(pgs[0], 90 + k * 74, 190, d[k], {fill: C.blue, "font-size": 40, "font-weight": 700, "text-anchor": "middle"});
  }
  var heads = [];
  for (k = 0; k < 3; k++) {
    var hx = 590 + k * 110, hy = 168;
    S("circle", {cx: hx, cy: hy, r: 30, fill: "none", stroke: C.teal, "stroke-width": 2}, pgs[1]);
    var nose = S("polygon", {points: hx + "," + (hy - 6) + " " + (hx + 16) + "," + hy + " " + hx + "," + (hy + 6), fill: C.teal}, pgs[1]);
    nose.setAttribute("transform", "rotate(" + (-35 + 35 * k) + " " + hx + " " + hy + ")");
    heads.push(nose);
  }
  TX(pgs[2], 150, 350, "9", {fill: C.orange, "font-size": 46, "font-weight": 700, "text-anchor": "middle"});
  box(pgs[2], 220, 316, 90, 62, "none", C.dim, "4 4");
  TX(pgs[2], 265, 356, "0", {fill: C.dim, "font-size": 30, "text-anchor": "middle"});
  var fx = 590, fy = 330;
  S("circle", {cx: fx, cy: fy, r: 30, fill: "none", stroke: C.red, "stroke-width": 2}, pgs[3]);
  S("circle", {cx: fx - 11, cy: fy - 6, r: 8, fill: "none", stroke: C.red, "stroke-width": 2}, pgs[3]);
  S("circle", {cx: fx + 11, cy: fy - 6, r: 8, fill: "none", stroke: C.red, "stroke-width": 2}, pgs[3]);
  S("line", {x1: fx - 3, y1: fy - 6, x2: fx + 3, y2: fy - 6, stroke: C.red, "stroke-width": 2}, pgs[3]);
  var mouth = S("path", {d: "M " + (fx - 12) + " " + (fy + 12) + " Q " + fx + " " + (fy + 20) + " " + (fx + 12) + " " + (fy + 12), fill: "none", stroke: C.red, "stroke-width": 2}, pgs[3]);
  TX(g, 480, 452, "one code, one factor: type, rotation, width, pose, lighting, context, glasses, hair, emotion",
    {fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle"});
  return { update: function (t) {
    for (var k2 = 0; k2 < pgs.length; k2++) {
      pgs[k2].setAttribute("opacity", prog(t, 0.06 + k2 * 0.16, 0.2 + k2 * 0.16));
    }
    var sw = prog(t, 0.5, 0.9);
    for (var h = 0; h < heads.length; h++) {
      heads[h].setAttribute("transform", "rotate(" + lerp(-35 + 35 * h, -35 + 35 * h + 12 * sw, 0.5) + " " + (590 + h * 110) + " 168)");
    }
    mouth.setAttribute("d", "M " + (fx - 12) + " " + (fy + 12 - 6 * sw) + " Q " + fx + " " + (fy + 20 - 10 * sw) + " " + (fx + 12) + " " + (fy + 12 - 6 * sw));
  } };
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "InfoGAN: make the latent codes matter", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A GAN plus an information rent learns interpretable factors, unsupervised", { "font-size": 17, fill: C.sub });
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