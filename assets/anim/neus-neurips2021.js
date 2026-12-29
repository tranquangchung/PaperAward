(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("NeRF stores opacity/density, so its zero-level set is fuzzy — marching cubes gives puffy, biased surfaces.", "Ray accumulation is smooth — but extracting a surface from density is biased.", function (g) {
  TX(g, 40, 54, "Density is not a surface", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A density network paints a soft blob; the surface you extract from it drifts off the true shape.", { "font-size": "17px", fill: C.sub });
  var px = 70, py = 130, pw = 380, ph = 300;
  var plot = S("g", { opacity: 0 }, g);
  S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, plot);
  S("line", { x1: px, y1: py + ph - 60, x2: px + pw, y2: py + ph - 60, stroke: C.dim, "stroke-width": 1.5 }, plot);
  TX(plot, px + pw - 10, py + ph - 72, "along a camera ray", { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  TX(plot, px + 14, py + 24, "density ρ(t)", { "font-size": "14px", fill: C.sub });
  function blobPath(cx, amp, wide) {
    var d = "";
    for (var x = 0; x <= pw; x += 8) {
      var y = amp * Math.exp(-Math.pow((x - cx) / wide, 2)) * (py + ph - 66) * -0.5;
      d += (x === 0 ? "M" : "L") + (px + x) + " " + (py + ph - 60 + y);
    }
    return d;
  }
  var truthX = px + 190;
  S("line", { x1: truthX, y1: py + 20, x2: truthX, y2: py + ph - 20, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, plot);
  TX(plot, truthX + 8, py + 36, "true surface", { "font-size": "13px", fill: C.teal });
  var blob = S("path", { d: blobPath(250, 1, 90), fill: "none", stroke: C.red, "stroke-width": 3 }, plot);
  var blobTx = TX(plot, truthX - 14, py + ph - 30, "density peak: soft & shifted", { "font-size": "13px", fill: C.red, "text-anchor": "end" });
  var flow = S("g", { opacity: 0 }, g);
  function card(x, y, w, title, sub2, col) {
    S("rect", { x: x, y: y, width: w, height: 74, rx: 10, fill: "#1b2430", stroke: col, "stroke-width": 2 }, flow);
    TX(flow, x + w / 2, y + 32, title, { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(flow, x + w / 2, y + 54, sub2, { "font-size": "12.5px", fill: C.sub, "text-anchor": "middle" });
  }
  card(520, 140, 200, "density network", "ρ(x) trained by rendering loss", C.blue);
  mkArrow(flow, 620, 218, 620, 250, C.sub);
  card(520, 254, 200, "marching cubes", "extract zero level set", C.violet);
  mkArrow(flow, 620, 332, 620, 364, C.orange);
  card(520, 368, 200, "puffy surface", "off by the density bias", C.red);
  var side = S("g", { opacity: 0 }, g);
  S("rect", { x: 760, y: 150, width: 160, height: 300, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, side);
  TX(side, 840, 186, "why biased?", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  ["ρ has no notion of", "where the surface is —", "the peak of density", "need not sit on it,", "so the extracted mesh", "is pulled around by", "rendering residuals."].forEach(function (s, i) {
    TX(side, 840, 220 + i * 26, s, { "font-size": "12.5px", fill: C.sub, "text-anchor": "middle" });
  });
  TX(side, 840, 424, "NeuS: fix the shape", { "font-size": "13px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(side, 840, 442, "representation, not the loss", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    plot.setAttribute("opacity", ramp(t, 0.02, 2.0));
    var pb = ramp(t, 0.16, 2.0);
    blob.setAttribute("opacity", pb); blobTx.setAttribute("opacity", pb);
    blob.setAttribute("d", blobPath(lerp(250, 262, pb), 1, 90));
    var pf = ramp(t, 0.34, 2.2);
    flow.setAttribute("opacity", pf);
    side.setAttribute("opacity", ramp(t, 0.62, 2.4));
  } };
});

step("NeuS represents the scene by a signed distance function (SDF): F(x) is 0 exactly on the surface.", "One scalar per point: distance to the surface, sign telling which side you are on. The surface is the zero level set.", function (g) {
  TX(g, 40, 54, "A signed distance function", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "An MLP F(x) maps every 3D point to one number — its signed distance to the object surface.", { "font-size": "17px", fill: C.sub });
  var px = 70, py = 120, pw = 430, ph = 330;
  var plot = S("g", { opacity: 0 }, g);
  S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, plot);
  var zx = px + 215;
  S("line", { x1: zx, y1: py + 14, x2: zx, y2: py + ph - 14, stroke: C.teal, "stroke-width": 2.5 }, plot);
  S("rect", { x: px, y: py, width: 215, height: ph, fill: C.teal, "fill-opacity": 0.06 }, plot);
  TX(plot, px + 60, py + 30, "outside: F > 0", { "font-size": "13px", fill: C.teal });
  TX(plot, px + 300, py + 30, "inside: F < 0", { "font-size": "13px", fill: C.violet });
  TX(plot, zx, py + ph - 8, "F = 0  →  surface", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  function F(u) { return 0.55 * u + 0.25 * Math.sin(3 * u); }
  var d = "";
  for (var i = 0; i <= pw; i += 6) {
    var u = (i - 215) / 150;
    d += (i === 0 ? "M" : "L") + (px + i) + " " + (py + ph / 2 - F(u) * 130);
  }
  var curve = S("path", { d: d, fill: "none", stroke: C.ink, "stroke-width": 3 }, plot);
  S("line", { x1: px, y1: py + ph / 2, x2: px + pw, y2: py + ph / 2, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, plot);
  TX(plot, px + 8, py + ph / 2 - 8, "F(x) = 0", { "font-size": "12px", fill: C.dim });
  TX(plot, px + 82, py + ph - 12, "along a ray", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
  var right = S("g", { opacity: 0 }, g);
  S("rect", { x: 560, y: 130, width: 360, height: 150, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, right);
  TX(right, 740, 168, "MLP  F :  R³ → R", { "font-size": "17px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(right, 740, 200, "input: 3D position x", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(right, 740, 224, "output: signed distance F(x)", { "font-size": "14px", fill: C.teal, "text-anchor": "middle" });
  TX(right, 740, 252, "surface = { x : F(x) = 0 }", { "font-size": "14px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  var props = S("g", { opacity: 0 }, g);
  S("rect", { x: 560, y: 300, width: 360, height: 170, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, props);
  TX(props, 740, 332, "why an SDF helps", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  ["• gradient ∇F is the surface normal", "• level sets are evenly spaced shells", "• distance is a metric — no scale guessing", "• the surface is where F crosses zero"].forEach(function (s, i) {
    TX(props, 584, 366 + i * 26, s, { "font-size": "13.5px", fill: C.sub });
  });
  return { update: function (t) {
    plot.setAttribute("opacity", ramp(t, 0.02, 2.0));
    var pc = ramp(t, 0.14, 2.0);
    curve.setAttribute("opacity", pc);
    right.setAttribute("opacity", ramp(t, 0.34, 2.2));
    props.setAttribute("opacity", ramp(t, 0.58, 2.4));
  } };
});
step("Density is re-derived from the SDF so the accumulated weight becomes an exact delta on the surface as s grows.", "The unbiased-weight trick: ρ(t) = max(−(1/s)·dF/dt, 0) turns SDF values into a sharp, correctly-placed weight.", function (g) {
  TX(g, 40, 54, "From SDF to an unbiased weight", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "One network output feeds both geometry and opacity — the weight lands exactly on F = 0.", { "font-size": "17px", fill: C.sub });
  var px = 60, py = 120, pw = 470, ph = 330;
  var plot = S("g", { opacity: 0 }, g);
  S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, plot);
  var sx = px + 250;
  S("line", { x1: sx, y1: py + 14, x2: sx, y2: py + ph - 14, stroke: C.teal, "stroke-width": 2.5 }, plot);
  TX(plot, sx, py + ph - 8, "surface (F = 0)", { "font-size": "13px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("line", { x1: px + 10, y1: py + ph - 46, x2: px + pw - 10, y2: py + ph - 46, stroke: C.dim, "stroke-width": 1 }, plot);
  TX(plot, px + 14, py + 24, "weight w(t)", { "font-size": "14px", fill: C.sub });
  function wcurve(s, col, wid) {
    var d = "";
    for (var i = 0; i <= pw - 20; i += 4) {
      var u = (px + 10 + i - sx) / 60;
      var f = 0.55 * u + 0.25 * Math.sin(3 * u);
      var df = 0.55 * Math.cos(3 * u) * 3;
      var rho = Math.max(-df / s * 2.2, 0);
      var w = rho * Math.exp(-rho * (i < 0 ? -i : i) * 0.02 + (i < 0 ? i : i) * 0.0);
      var yy = py + ph - 46 - w * (ph - 120);
      d += (i === 0 ? "M" : "L") + (px + 10 + i) + " " + clamp(yy, py + 16, py + ph - 46);
    }
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wid }, plot);
  }
  var w1 = wcurve(3.0, C.dim, 2.5), w2 = wcurve(1.2, C.blue, 2.5), w3 = wcurve(0.28, C.teal, 3.5);
  var leg = S("g", { opacity: 0 }, g);
  [[C.dim, "small s: spread out"], [C.blue, "medium s"], [C.teal, "large s: delta at F=0"]].forEach(function (r, i) {
    S("line", { x1: px + 30, y1: py + 60 + i * 24, x2: px + 66, y2: py + 60 + i * 24, stroke: r[0], "stroke-width": 3 }, leg);
    TX(leg, px + 74, py + 65 + i * 24, r[1], { "font-size": "13px", fill: C.sub });
  });
  var eq = S("g", { opacity: 0 }, g);
  S("rect", { x: 570, y: 130, width: 350, height: 210, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, eq);
  TX(eq, 745, 166, "the parameterization", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(eq, 745, 206, "ρ(t) = max( −(1/s)·dF/dt , 0 )", { "font-size": "17px", fill: C.orange, "text-anchor": "middle" });
  TX(eq, 745, 244, "w(t) = ρ(t)·exp( −∫ ρ )", { "font-size": "17px", fill: C.teal, "text-anchor": "middle" });
  TX(eq, 745, 286, "s = scale controlling sharpness", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(eq, 745, 310, "s → ∞ :  w becomes a delta on F = 0", { "font-size": "13px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  var note = S("g", { opacity: 0 }, g);
  S("rect", { x: 570, y: 360, width: 350, height: 110, rx: 10, fill: "#1b2430", stroke: C.orange, "stroke-width": 1.5 }, note);
  TX(note, 745, 392, "why unbiased?", { "font-size": "14px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(note, 745, 418, "ρ > 0 only before the surface,", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(note, 745, 438, "0 after — mass never leaks past F = 0.", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(note, 745, 458, "The bias of density-based rendering vanishes.", { "font-size": "12.5px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    plot.setAttribute("opacity", ramp(t, 0.02, 2.0));
    var p1 = ramp(t, 0.12, 2.4), p2 = ramp(t, 0.24, 2.4), p3 = ramp(t, 0.36, 2.4);
    w1.setAttribute("opacity", p1); w2.setAttribute("opacity", p2); w3.setAttribute("opacity", p3);
    leg.setAttribute("opacity", ramp(t, 0.3, 2.2));
    eq.setAttribute("opacity", ramp(t, 0.5, 2.2));
    note.setAttribute("opacity", ramp(t, 0.68, 2.6));
  } };
});

step("Colors are composited along each ray with these weights; the mesh and normals come straight from the SDF.", "One rendering pass, two products: an image for training and a crisp surface with normals n = ∇F / ‖∇F‖.", function (g) {
  TX(g, 40, 54, "Render an image, get a surface", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The same ray integral that trains NeRF now also localizes the surface — no separate stage.", { "font-size": "17px", fill: C.sub });
  var cam = S("g", { opacity: 0 }, g);
  S("circle", { cx: 110, cy: 150, r: 16, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, cam);
  S("rect", { x: 96, y: 128, width: 28, height: 14, rx: 3, fill: C.blue }, cam);
  TX(cam, 110, 196, "camera", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var scene = S("g", { opacity: 0 }, g);
  S("ellipse", { cx: 400, cy: 300, rx: 120, ry: 70, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 2.5 }, scene);
  TX(scene, 400, 306, "SDF surface", { "font-size": "14px", fill: C.teal, "text-anchor": "middle" });
  var rayG = S("g", { opacity: 0 }, g);
  var ray = S("line", { x1: 128, y1: 162, x2: 700, y2: 372, stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, rayG);
  var samples = [];
  for (var i = 0; i < 9; i++) {
    var u = i / 8, x = lerp(140, 690, u), y = lerp(168, 368, u);
    var near = Math.abs(u - 0.46) < 0.07;
    samples.push(S("circle", { cx: x, cy: y, r: near ? 7 : 4, fill: near ? C.teal : C.dim }, rayG));
  }
  TX(rayG, 215, 150, "samples on ray", { "font-size": "12.5px", fill: C.dim });
  var comp = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 120, width: 320, height: 150, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, comp);
  TX(comp, 760, 154, "volume rendering", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(comp, 760, 192, "C(r) = Σ  wᵢ · cᵢ(xᵢ)", { "font-size": "18px", fill: C.teal, "text-anchor": "middle" });
  TX(comp, 760, 224, "wᵢ from the SDF weights,", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(comp, 760, 244, "cᵢ from the color network", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var nrm = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 290, width: 320, height: 150, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, nrm);
  TX(nrm, 760, 324, "surface + normals for free", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(nrm, 760, 360, "n(x) = ∇F(x) / ‖∇F(x)‖", { "font-size": "18px", fill: C.orange, "text-anchor": "middle" });
  TX(nrm, 760, 392, "marching cubes on F gives the mesh;", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(nrm, 760, 412, "∇F gives per-vertex shading normals.", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var arrs = [];
  for (var k = 0; k < 5; k++) {
    var an = -0.9 + k * 0.45, ex = 400 + Math.cos(an) * 120, ey = 300 + Math.sin(an) * 70;
    arrs.push(mkArrow(nrm, 0, 0, 0, 0, C.orange));
    arrs[k].setAttribute("opacity", 0);
  }
  return { update: function (t) {
    cam.setAttribute("opacity", ramp(t, 0.02, 2.2));
    scene.setAttribute("opacity", ramp(t, 0.1, 2.2));
    rayG.setAttribute("opacity", ramp(t, 0.2, 2.2));
    samples.forEach(function (c2, i) { c2.setAttribute("opacity", ramp(t, 0.22 + i * 0.02, 4)); });
    comp.setAttribute("opacity", ramp(t, 0.4, 2.4));
    nrm.setAttribute("opacity", ramp(t, 0.58, 2.4));
    arrs.forEach(function (a, i) {
      var an = -0.9 + i * 0.45, ex = 400 + Math.cos(an) * 120, ey = 300 + Math.sin(an) * 70;
      var nx = Math.cos(an), ny = Math.sin(an) * 0.6;
      var p = ramp(t, 0.66 + i * 0.04, 4);
      a.setAttribute("x1", ex); a.setAttribute("y1", ey);
      a.setAttribute("x2", ex + nx * 34 * p); a.setAttribute("y2", ey + ny * 34 * p);
      a.setAttribute("opacity", p);
    });
  } };
});

step("Only posed photos are needed: the SDF net and color net train jointly on photometric loss alone.", "On DTU, 49–64 photos per scene at 1600×1200; the without-mask setting models the background with NeRF++.", function (g) {
  TX(g, 40, 54, "Training: images in, surface out", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "No 3D supervision — just camera poses and photos, trained for 300k iterations on a single GPU.", { "font-size": "17px", fill: C.sub });
  var ocx = 260, ocy = 300;
  var obj = S("g", { opacity: 0 }, g);
  S("ellipse", { cx: ocx, cy: ocy, rx: 92, ry: 54, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 2.5 }, obj);
  TX(obj, ocx, ocy + 6, "object", { "font-size": "13px", fill: C.teal, "text-anchor": "middle" });
  TX(obj, ocx, ocy + 88, "DTU scan (49–64 posed photos)", { "font-size": "12.5px", fill: C.dim, "text-anchor": "middle" });
  var cams = [];
  for (var i = 0; i < 9; i++) {
    var an = -Math.PI / 2 + i * (2 * Math.PI / 9);
    var cx = ocx + Math.cos(an) * 180, cy = ocy + Math.sin(an) * 118;
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: cx - 11, y: cy - 8, width: 22, height: 16, rx: 3, fill: "#1b2430", stroke: C.blue, "stroke-width": 1.5 }, cg);
    S("line", { x1: cx, y1: cy, x2: ocx + Math.cos(an) * 96, y2: ocy + Math.sin(an) * 58, stroke: C.blue, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0.5 }, cg);
    cams.push(cg);
  }
  var nets = S("g", { opacity: 0 }, g);
  function netBox(x, y, w, h, title, sub2, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#1b2430", stroke: col, "stroke-width": 2 }, nets);
    TX(nets, x + w / 2, y + 26, title, { "font-size": "14.5px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(nets, x + w / 2, y + 46, sub2, { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
  }
  netBox(540, 130, 180, 66, "SDF net F(x)", "geometry + weights", C.teal);
  netBox(740, 130, 180, 66, "color net c(x,d)", "radiance", C.violet);
  netBox(640, 226, 180, 66, "NeRF++ background", "w/o-mask setting", C.orange);
  mkArrow(nets, 630, 163, 738, 163, C.sub);
  var loss = S("g", { opacity: 0 }, g);
  S("rect", { x: 540, y: 320, width: 380, height: 130, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, loss);
  TX(loss, 730, 352, "loss = photo loss only", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(loss, 730, 384, "L = ‖ C_rendered(r) − C_photo(r) ‖²", { "font-size": "16px", fill: C.teal, "text-anchor": "middle" });
  TX(loss, 730, 416, "over sampled rays from the posed views", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(loss, 730, 438, "Adam · 300k iters · 14–16 h on one RTX 2080 Ti", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
  var bg = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 420, width: 420, height: 60, rx: 10, fill: "#1b2430", stroke: C.orange, "stroke-width": 1.5 }, bg);
  TX(bg, 270, 444, "w/o masks: background modeled by NeRF++", { "font-size": "13.5px", fill: C.ink, "text-anchor": "middle" });
  TX(bg, 270, 466, "rays that miss the object keep passing through it", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) {
    obj.setAttribute("opacity", ramp(t, 0.02, 2.2));
    cams.forEach(function (c2, i) { c2.setAttribute("opacity", ramp(t, 0.06 + i * 0.03, 4)); });
    nets.setAttribute("opacity", ramp(t, 0.3, 2.2));
    loss.setAttribute("opacity", ramp(t, 0.46, 2.2));
    bg.setAttribute("opacity", ramp(t, 0.66, 2.6));
  } };
});

step("On DTU the unbiased weights win: 0.77 Chamfer with masks, 0.84 without — best of all methods.", "DTU (15 scenes, Chamfer distance, lower is better): NeuS beats IDR, NeRF, COLMAP and UNISURF.", function (g) {
  TX(g, 40, 54, "Headline: NeuS reconstructs better surfaces", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Same posed photos, different methods — accuracy is measured by Chamfer distance to the scan.", { "font-size": "17px", fill: C.sub });
  var bars = [];
  function bar(x, y, label, val, col) {
    var w = val * 240;
    S("rect", { x: x, y: y, width: w, height: 22, rx: 4, fill: col, "fill-opacity": 0.85 }, g);
    TX(g, x - 10, y + 16, label, { "font-size": "13px", fill: C.sub, "text-anchor": "end" });
    var v = TX(g, x + w + 8, y + 16, val.toFixed(2), { "font-size": "13px", "font-weight": 700, fill: C.ink });
    bars.push({ el: v, w: w, x: x });
  }
  TX(g, 300, 118, "with ground-truth masks", { "font-size": "13.5px", "font-weight": 700, fill: C.teal });
  bar(300, 128, "IDR", 0.90, C.blue);
  bar(300, 158, "NeRF", 1.54, C.dim);
  bar(300, 188, "NeuS", 0.77, C.teal);
  TX(g, 300, 234, "without foreground masks", { "font-size": "13.5px", "font-weight": 700, fill: C.violet });
  bar(300, 244, "COLMAP", 1.36, C.dim);
  bar(300, 274, "UNISURF", 1.02, C.blue);
  bar(300, 304, "NeuS", 0.84, C.teal);
  var abl = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 350, width: 380, height: 120, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, abl);
  TX(abl, 250, 378, "Ablation & sampling", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(abl, 250, 404, "naive σ-weights: biased surface (Fig. 6)", { "font-size": "13px", fill: C.red, "text-anchor": "middle" });
  TX(abl, 250, 426, "sphere tracing: PSNR 30.85 vs 31.97", { "font-size": "13px", fill: C.teal, "text-anchor": "middle" });
  TX(abl, 250, 452, "render ~60 s vs ~320 s per image (Table 3)", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
  var cards = [];
  function card(x, big, lab, col, fs) {
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: 360, width: 150, height: 110, rx: 12, fill: "#1b2430", stroke: col, "stroke-width": 2 }, cg);
    TX(cg, x + 75, 408, big, { "font-size": (fs || 30) + "px", "font-weight": 800, fill: col, "text-anchor": "middle" });
    TX(cg, x + 75, 436, lab, { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
    cards.push(cg);
  }
  card(475, "0.77", "DTU best Chamfer", C.teal);
  card(635, "0.84", "best w/o masks", C.violet);
  card(795, "60 s", "render, was ~320 s", C.orange);
  return { update: function (t) {
    var p = ramp(t, 0.02, 1.6);
    bars.forEach(function (b) {
      b.el.setAttribute("opacity", p);
      b.el.setAttribute("x", b.x + b.w + 8);
    });
    abl.setAttribute("opacity", ramp(t, 0.45, 2.4));
    cards.forEach(function (c2, i) { c2.setAttribute("opacity", ramp(t, 0.6 + i * 0.1, 3)); });
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var root = document.createElement("div");
  root.style.background = C.bg;
  root.style.border = "1px solid #232c37";
  root.style.borderRadius = "14px";
  root.style.padding = "14px 16px 12px";
  root.style.color = C.ink;
  root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  el.appendChild(root);
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
  S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  function mkMarker(id, col) {
    var m = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: col }, m);
  }
  mkMarker("tfArrow", C.teal);
  mkMarker("tfArrowO", C.orange);
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (st) {
    var g = S("g", { display: "none" }, svg);
    var api = st.build(g);
    return { g: g, api: api, caption: st.caption, footer: st.footer };
  });
  var style = document.createElement("style");
  style.textContent = ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap;font-family:system-ui,sans-serif}"
    + ".pwa-ctl button{min-height:44px;padding:6px 14px;border:none;border-radius:9px;font-size:14px;font-weight:700;cursor:pointer;color:#eef3f8;background:#27313d}"
    + ".pwa-nav{background:#3b82f6}.pwa-play{background:#2dd4bf;color:#04231c}";
  root.appendChild(style);
  var ctl = document.createElement("div");
  ctl.className = "pwa-ctl";
  root.appendChild(ctl);
  function btn(label, cls, title) {
    var b = document.createElement("button");
    b.textContent = label;
    if (cls) b.className = cls;
    if (title) b.title = title;
    ctl.appendChild(b);
    return b;
  }
  var bPrev = btn("◀ Prev", "", "Previous step");
  var bPlay = btn("Pause", "pwa-play", "Play / pause");
  var bNext = btn("Next ▶", "pwa-nav", "Next step");
  var capTx = document.createElement("div");
  capTx.style.cssText = "flex:1 1 240px;font-size:14px;color:#9aa8b6;line-height:1.35;";
  ctl.appendChild(capTx);
  var indTx = document.createElement("div");
  indTx.style.cssText = "font-size:13px;color:#66737f;font-variant-numeric:tabular-nums;";
  ctl.appendChild(indTx);
  var idx = 0, t = 0, playing = true, last = null, raf = 0;
  try {
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  } catch (e) {}
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  function render() {
    scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
    scenes[idx].api.update(clamp(t, 0, 1));
    footerTx.textContent = scenes[idx].footer;
    capTx.textContent = scenes[idx].caption;
    indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    bPlay.textContent = playing ? "Pause" : "Play";
  }
  function tick(ts) {
    if (last === null) last = ts;
    var dt = ts - last;
    last = ts;
    if (playing) {
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; }
    }
    render();
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; last = null; playing = true; render(); });
  bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; last = null; playing = true; render(); });
  bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
  el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  return { destroy: el._pwaDestroy };
}
window.PaperAnim = { mount: mount };
})();
