/* Hypersim - Photorealistic Synthetic Indoor Scenes — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/hypersim-iccv2021.js"></script>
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

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function hline(g, x1, y1, x2, y2, color, wdt) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2}, g);
}
function harrow(g, x, y, len, color) {
  const ln = hline(g, x, y, x + len, y, color, 2);
  const head = S("polygon", {points: (x + len) + "," + (y - 5) + " " + (x + len) + "," + (y + 5) + " " + (x + len + 9) + "," + y, fill: color}, g);
  return [ln, head];
}
function dot(g, x, y, r, fill) {
  return S("circle", {cx: x, cy: y, r: r, fill: fill}, g);
}
function curve(g, dd, color, wdt) {
  const p = S("path", {d: dd, fill: "none", stroke: color, "stroke-width": wdt || 2.5, "stroke-linecap": "round"}, g);
  const l = p.getTotalLength();
  p.setAttribute("stroke-dasharray", l);
  p.setAttribute("stroke-dashoffset", l);
  return [p, l];
}
function dash(g, x1, y1, x2, y2, color) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "5 5"}, g);
}

step("From artists' rooms to a fully labeled dataset", "461 scenes, 77,400 images, every pixel labeled - all for $57K", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 60, 160, 250, 110, "#161d26", C.line), 0.05]);
  els.push([TX(g, 185, 195, "461 artist scenes", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.1]);
  els.push([TX(g, 185, 220, "triangle mesh + V-Ray file", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.14]);
  els.push([TX(g, 185, 242, "materials, lights, furniture", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.18]);
  els.push([harrow(g, 318, 215, 74, C.teal), 0.22]);
  els.push([box(g, 408, 160, 230, 110, "#161d26", C.line), 0.24]);
  els.push([TX(g, 523, 195, "774 trajectories", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.28]);
  els.push([TX(g, 523, 220, "100 camera poses each", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.32]);
  els.push([TX(g, 523, 242, "from 784 artist poses", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.36]);
  els.push([harrow(g, 646, 215, 52, C.teal), 0.4]);
  els.push([box(g, 706, 160, 200, 110, "#161d26", C.line), 0.42]);
  els.push([TX(g, 806, 195, "77,400 renders", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.46]);
  els.push([TX(g, 806, 220, "1024x768 images", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.5]);
  els.push([dash(g, 806, 270, 806, 340, C.dim), 0.55]);
  els.push([box(g, 60, 340, 250, 100, "#141b23", C.line), 0.58]);
  els.push([TX(g, 185, 375, "geometry", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.62]);
  els.push([TX(g, 185, 400, "depth + surface normals", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.66]);
  els.push([box(g, 340, 340, 280, 100, "#141b23", C.line), 0.68]);
  els.push([TX(g, 480, 375, "labels on the mesh", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.72]);
  els.push([TX(g, 480, 400, "instance seg. - 88.3% semantic", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.76]);
  els.push([box(g, 650, 340, 256, 100, "#141b23", C.line), 0.78]);
  els.push([TX(g, 778, 375, "exact light split", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.82]);
  els.push([TX(g, 778, 400, "reflectance / illumination / residual", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.86]);
  els.push([TX(g, 480, 478, "labels live on the mesh, so re-labeling never re-renders", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.9]);
  return { update: function (t) { return {}; } };
});

step("Where should the camera look? Triangle density knows", "view saliency v(c) = t^alpha p^beta reuses the artists' own attention", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 80, 120, 340, 280, "#121821", C.line), 0.05]);
  els.push([TX(g, 250, 145, "one living room", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.08]);
  const sofa = [];
  for (let i = 0; i < 26; i++) sofa.push(dot(g, 250 + (i % 7) * 12, 200 + Math.floor(i / 7) * 11, 3, C.teal));
  els.push([sofa, 0.12]);
  els.push([TX(g, 292, 190, "sofa: fine mesh", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.16]);
  const floor = [];
  for (let i = 0; i < 5; i++) floor.push(dot(g, 130 + i * 22, 360, 3, C.dim));
  els.push([floor, 0.2]);
  els.push([TX(g, 175, 385, "floor: coarse mesh", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.24]);
  els.push([dot(g, 120, 205, 6, C.orange), 0.28]);
  els.push([TX(g, 120, 185, "pose A", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.3]);
  els.push([hline(g, 128, 202, 248, 205, C.teal, 1.5), 0.32]);
  els.push([hline(g, 128, 208, 248, 225, C.teal, 1.5), 0.33]);
  els.push([harrow(g, 128, 213, 112, C.teal), 0.34]);
  els.push([TX(g, 168, 245, "sees thousands of triangles -> high v", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.4]);
  els.push([dot(g, 380, 340, 6, C.red), 0.44]);
  els.push([TX(g, 380, 320, "pose B", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.46]);
  els.push([hline(g, 372, 346, 228, 360, C.red, 1.5), 0.5]);
  els.push([TX(g, 250, 330, "stares at empty floor -> v near 0", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.54]);
  els.push([box(g, 480, 150, 420, 130, "#161d26", C.line), 0.1]);
  els.push([TX(g, 690, 200, "v(c) = t" + String.fromCharCode(945) + " p" + String.fromCharCode(946), {"text-anchor": "middle", fill: C.ink, "font-size": 26}), 0.16]);
  els.push([TX(g, 690, 232, "Eq. 1 - no semantic labels needed", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([chip(g, 500, 310, 185, "t = triangles the pose sees", C.teal), 0.28]);
  els.push([chip(g, 705, 310, 185, "p = non-empty pixel share", C.red), 0.32]);
  els.push([TX(g, 690, 375, "the exponents tune how much detail is", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.4]);
  els.push([TX(g, 690, 395, "rewarded and how hard empty views are penalized", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.46]);
  els.push([TX(g, 690, 440, "artists already point their polygons at what matters", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.55]);
  return { update: function (t) { return {}; } };
});
step("Random walks through free space fill the rooms", "784 artist poses seed the walks; 10 trajectories that escape get pruned by hand", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 100, 120, 400, 290, "#121821", C.line), 0.05]);
  els.push([TX(g, 300, 145, "free space of one scene", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.08]);
  const t1 = curve(g, "M 150 180 C 210 150, 260 190, 240 250 C 225 295, 280 320, 330 300", C.teal);
  const t2 = curve(g, "M 420 170 C 470 210, 430 260, 380 250 C 330 240, 350 320, 420 350", C.blue);
  const t3 = curve(g, "M 180 360 C 240 330, 300 370, 370 340 C 420 318, 450 300, 470 260", C.orange);
  const t4 = curve(g, "M 270 168 C 285 210, 340 215, 380 195 C 430 168, 460 220, 440 280", "#c084fc");
  anims.push([t1, 0.12], [t2, 0.3], [t3, 0.48], [t4, 0.66]);
  els.push([dot(g, 150, 180, 5, C.teal), 0.1]);
  els.push([dot(g, 420, 170, 5, C.blue), 0.28]);
  els.push([dot(g, 180, 360, 5, C.orange), 0.46]);
  els.push([dot(g, 270, 168, 5, "#c084fc"), 0.64]);
  els.push([TX(g, 540, 160, "784", {"text-anchor": "start", fill: C.ink, "font-size": 22}), 0.15]);
  els.push([TX(g, 540, 182, "artist-defined camera poses", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.18]);
  els.push([TX(g, 540, 225, "-10", {"text-anchor": "start", fill: C.red, "font-size": 22}), 0.24]);
  els.push([TX(g, 540, 247, "trajectories drifting out of the room", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.27]);
  els.push([TX(g, 540, 290, "774 x 100", {"text-anchor": "start", fill: C.teal, "font-size": 22}), 0.34]);
  els.push([TX(g, 540, 312, "trajectories x poses each", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.37]);
  els.push([TX(g, 540, 360, "= 77,400 images", {"text-anchor": "start", fill: C.ink, "font-size": 24}), 0.5]);
  els.push([TX(g, 540, 385, "biased toward upright views of high-saliency poses", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.55]);
  els.push([TX(g, 300, 445, "no labels used: the walk only follows geometry and triangle density", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.7]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("The renderer hands you physics for free", "one color image factors exactly into reflectance, illumination and a residual", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 70, 170, 170, 130, "#2a2320", C.orange), 0.08]);
  els.push([TX(g, 155, 330, "color render", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.12]);
  els.push([TX(g, 155, 352, "what you would photograph", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.15]);
  els.push([TX(g, 268, 240, "=", {"text-anchor": "middle", fill: C.sub, "font-size": 26}), 0.2]);
  els.push([box(g, 300, 170, 170, 130, "#3d434b", C.line), 0.24]);
  els.push([dot(g, 340, 210, 14, "#8f98a3"), 0.28]);
  els.push([TX(g, 385, 240, "reflectance", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.3]);
  els.push([TX(g, 385, 330, "albedo, lights removed", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.33]);
  els.push([TX(g, 495, 240, "x", {"text-anchor": "middle", fill: C.sub, "font-size": 26}), 0.36]);
  els.push([box(g, 530, 170, 170, 130, "#4a3b28", C.orange), 0.4]);
  els.push([dot(g, 615, 215, 26, "#f5a623"), 0.44]);
  els.push([TX(g, 615, 330, "diffuse illum.", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.47]);
  els.push([TX(g, 615, 352, "HDR light transport", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.5]);
  els.push([TX(g, 722, 240, "+", {"text-anchor": "middle", fill: C.sub, "font-size": 26}), 0.53]);
  els.push([box(g, 750, 170, 150, 130, "#10151c", C.blue), 0.56]);
  for (let i = 0; i < 6; i++) els.push([dot(g, 775 + i * 21, 205 + (i % 3) * 30, 4, C.blue), 0.6 + i * 0.02]);
  els.push([TX(g, 825, 330, "non-diffuse", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.72]);
  els.push([TX(g, 825, 352, "gloss + specular", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.75]);
  els.push([hline(g, 70, 380, 900, 380, C.line, 1), 0.8]);
  els.push([TX(g, 485, 415, "the layers composite back to the color image exactly - the residual is sparse but real", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.84]);
  els.push([TX(g, 485, 445, "every HDR layer ships with the dataset; no relighting app or guesswork needed", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.9]);
  return { update: function (t) { return {}; } };
});
step("The whole dataset costs less than one big model run", "$6K of scenes plus $51K of cloud rendering - 0.56x Megatron-LM training", function (g) {
  const els = [];
  const anims = [];
  els.push([TX(g, 100, 175, "Hypersim", {"text-anchor": "start", fill: C.ink, "font-size": 14}), 0.08]);
  const seg1 = box(g, 210, 152, 32, 34, C.orange, C.line);
  const seg2 = box(g, 242, 152, 268, 34, C.teal, C.line);
  els.push([seg1, 0.12]);
  els.push([seg2, 0.2]);
  els.push([TX(g, 226, 143, "scenes $6K", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.16]);
  els.push([TX(g, 376, 143, "rendering $51K", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.24]);
  els.push([TX(g, 522, 175, "$57K total", {"text-anchor": "start", fill: C.ink, "font-size": 16}), 0.3]);
  els.push([TX(g, 100, 268, "Megatron-LM", {"text-anchor": "start", fill: C.sub, "font-size": 14}), 0.36]);
  const bar3 = box(g, 210, 245, 542, 34, "#3a4552", C.line);
  els.push([bar3, 0.4]);
  els.push([TX(g, 481, 268, "training one large LM from scratch", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([TX(g, 764, 268, "$103K", {"text-anchor": "start", fill: C.sub, "font-size": 16}), 0.5]);
  els.push([TX(g, 481, 320, "0.56x", {"text-anchor": "middle", fill: C.teal, "font-size": 22}), 0.56]);
  els.push([TX(g, 481, 342, "the price of perfect data, in cloud dollars", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.6]);
  els.push([chip(g, 100, 385, 200, "231 vCPU-years compute", C.blue), 0.66]);
  els.push([chip(g, 320, 385, 200, "$0.67 + 26 vCPU-h / image", C.blue), 0.7]);
  els.push([chip(g, 540, 385, 210, "per-image cost ships with data", C.blue), 0.74]);
  els.push([TX(g, 461, 460, "2.4 years of wall-clock time on a large cloud node", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.8]);
  return { update: function (t) {
    seg1.setAttribute("width", 32 * ramp(t, 0.12, 0.15));
    seg2.setAttribute("width", 268 * ramp(t, 0.2, 0.3));
    bar3.setAttribute("width", 542 * ramp(t, 0.4, 0.3));
    return {};
  } };
});

step("77K synthetic images beat 568K game-engine ones on real photos", "NYUv2 transfer, Table 2: pre-train anywhere, fine-tune on 795 real images", function (g) {
  const els = [];
  const anims = [];
  els.push([chip(g, 250, 105, 190, "NYUv2 real images only", C.dim), 0.05]);
  els.push([chip(g, 460, 105, 190, "+ Hypersim pre-training", C.teal), 0.08]);
  const base = 425;
  els.push([hline(g, 120, base, 860, base, C.line, 1.5), 0.1]);
  const mk = function (x, v, fill, t0, w) {
    const h = v * 5.0;
    const r = box(g, x, base - h, w || 64, h, fill, C.line);
    els.push([r, t0]);
    els.push([TX(g, x + (w || 64) / 2, base - h - 8, v.toFixed(1), {"text-anchor": "middle", fill: fill === C.dim ? C.sub : C.teal, "font-size": 15}), t0 + 0.06]);
    return r;
  };
  const b1 = mk(210, 45.2, C.dim, 0.15);
  const b2 = mk(290, 51.6, C.teal, 0.25);
  const b3 = mk(560, 31.4, C.dim, 0.4);
  const b4 = mk(640, 36.4, C.teal, 0.5);
  els.push([TX(g, 282, 452, "13-class mIoU", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 632, 452, "40-class mIoU", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 355, 200, "+6.4", {"text-anchor": "start", fill: C.teal, "font-size": 17}), 0.32]);
  els.push([TX(g, 705, 250, "+5.0", {"text-anchor": "start", fill: C.teal, "font-size": 17}), 0.56]);
  els.push([TX(g, 490, 478, "Hypersim + 25% of its data already tops game-engine PBRS (568K images)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.65]);
  return { update: function (t) {
    const grow = function (r, v, t0) {
      const h = v * 5.0 * ramp(t, t0, 0.25);
      r.setAttribute("height", h);
      r.setAttribute("y", base - h);
    };
    grow(b1, 45.2, 0.15); grow(b2, 51.6, 0.25);
    grow(b3, 31.4, 0.4); grow(b4, 36.4, 0.5);
    return {};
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
    TX(svg, 40, 54, "Hypersim - Photorealistic Synthetic Indoor Scenes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Artists build 461 rooms; a triangle-density sampler picks 77,400 camera views with perfect labels. ICCV 2021", { "font-size": 17, fill: C.sub });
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