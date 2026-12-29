/* NeRD: Neural Reflectance Decomposition from Image Collections
 * (Boss et al. - ICCV 2021):
 * encode a photo collection into one volume that stores density, normals
 * and a 5-parameter Disney BRDF per point, plus 24 spherical Gaussians of
 * illumination per image; render differentially with Cook-Torrance and
 * extract a relightable textured mesh. Gradient normals, a 2D material
 * bottleneck and white balancing keep the decomposition honest.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nerd-iccv2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: baked radiance vs decomposition ---------- */
  step("NeRF bakes light into radiance; NeRD stores it separately",
    "NeRF bakes the flash into geometry; NeRD stores shape, material and light apart",
    function (g) {
      var cam = function (x, y, lab, col) {
        var r = S("g", {}, g);
        S("path", { d: "M " + x + " " + y + " l 26 -14 l 0 28 z", fill: "none", stroke: col, "stroke-width": 1.6 }, r);
        TX(r, x + 13, y + 32, lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        return r;
      };
      var pL = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 108, width: 420, height: 268, rx: 8, fill: "#141d18", stroke: C.line, "stroke-width": 1.4 }, pL);
      TX(pL, 250, 98, "NeRF: radiance baked per view", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      cam(70, 200, "cam 1", C.sub); cam(70, 300, "cam 2 (flash hit)", C.red); cam(400, 250, "cam 3", C.sub);
      S("circle", { cx: 250, cy: 250, r: 46, fill: "#233042", stroke: C.line, "stroke-width": 1.2 }, pL);
      var hl = S("ellipse", { cx: 232, cy: 232, rx: 16, ry: 10, fill: "#eef3f8", opacity: 0 }, pL);
      var flo = [];
      for (var i = 0; i < 5; i++) {
        flo.push(S("circle", { cx: 316 + i * 9, cy: 214 + i * 14, r: 13 - i, fill: C.red, opacity: 0 }, pL));
      }
      TX(pL, 352, 180, "floaters", { "font-size": 12, fill: C.red, "font-weight": 700, opacity: 0 });
      var flT = pL.childNodes[pL.childNodes.length - 1];
      var pR = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 108, width: 420, height: 268, rx: 8, fill: "#101a20", stroke: C.line, "stroke-width": 1.4 }, pR);
      TX(pR, 710, 98, "NeRD: shape + material + light", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var chips = [];
      var chip = function (y, lab, col, txt) {
        var r = S("g", { opacity: 0 }, pR);
        S("rect", { x: 530, y: y, width: 120, height: 44, rx: 6, fill: col, opacity: 0.85 }, r);
        TX(r, 590, y + 27, txt, { "font-size": 12.5, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
        TX(r, 668, y + 27, lab, { "font-size": 13.5, fill: C.sub });
        chips.push(r);
        return r;
      };
      chip(140, "density gradient -> normal n", "#5aa7f0", "shape");
      chip(208, "basecolor, metalness, roughness", "#2dd4a7", "BRDF b");
      chip(276, "24 spherical Gaussians per image", "#f5a623", "light G");
      var st = TX(g, 480, 408, "novel-view PSNR, varying illumination (synthetic):  NeRF 21.05   NeRF-A 28.53   NeRD 27.96",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "NeRF-A only interpolates seen illumination; NeRD relights under unseen light because material and light are stored apart.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          pL.setAttribute("opacity", cl01(t * 3));
          hl.setAttribute("opacity", cl01(t * 2.2 - 0.3));
          flo.forEach(function (f, i) { f.setAttribute("opacity", 0.55 * cl01(t * 2.2 - 0.5 - i * 0.06)); });
          flT.setAttribute("opacity", cl01(t * 2.2 - 0.8));
          pR.setAttribute("opacity", cl01(t * 3 - 0.4));
          chips.forEach(function (c, i) { c.setAttribute("opacity", cl01(t * 3 - 0.6 - i * 0.12)); });
          st.setAttribute("opacity", cl01((t - 0.75) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.82) / 0.15));
        }
      };
    });

  /* ---------- scene 2: sampling network (Fig. 2a) ---------- */
  step("Sampling network: color must know the light",
    "Light enters as 24 Gaussians per image, compacted to 16 features, fused into color",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, r);
        TX(r, x + w / 2, y + (l2 ? 24 : h / 2 + 5), l1, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(r, x + w / 2, y + 44, l2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var arrow = function (x1, y1, x2, y2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c || C.sub, "stroke-width": 1.8 }, r);
        var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy) || 1;
        S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 8 * dx / n - 4 * dy / n) + " " + (y2 - 8 * dy / n + 4 * dx / n) + " L " + (x2 - 8 * dx / n + 4 * dy / n) + " " + (y2 - 8 * dy / n - 4 * dx / n) + " Z", fill: c || C.sub }, r);
        return r;
      };
      var rt = box(40, 200, 90, 52, "r(t)", "samples x_i");
      var fe = box(160, 200, 110, 52, "gamma(x)", "10 bands -> 63");
      var n1 = box(300, 200, 100, 52, "N-th1", "8 x 256 MLP", "#2dd4a7");
      var sg = box(430, 108, 120, 52, "N-th2", "G_j 24x7 -> 16", "#f5a623");
      var jmp = S("g", { opacity: 0 }, g);
      S("circle", { cx: 600, cy: 226, r: 16, fill: "#182029", stroke: C.ink, "stroke-width": 1.6 }, jmp);
      TX(jmp, 600, 232, "+", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var n3 = box(650, 200, 100, 52, "N-th3", "color c_j", "#5aa7f0");
      var sig = box(300, 320, 130, 52, "sigma (density)", "side output, light-free", "#2dd4a7");
      var mse = box(790, 200, 110, 52, "MSE", "vs input I_j", C.red);
      var a = [arrow(130, 226, 158, 226), arrow(270, 226, 298, 226), arrow(400, 214, 428, 150, "#f5a623"), arrow(400, 240, 584, 240), arrow(550, 134, 596, 210, "#f5a623"), arrow(616, 226, 648, 226), arrow(750, 226, 788, 226), arrow(350, 252, 350, 318)];
      var groups = [rt, fe, n1, sg, jmp, n3, sig, mse].concat(a);
      var dots = [];
      for (var i = 0; i < 7; i++) dots.push(S("circle", { cx: 50 + i * 12, cy: 226, r: 3.4, fill: C.teal, opacity: 0 }, g));
      S("rect", { x: 795, y: 292, width: 100, height: 90, rx: 3, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      var mb = S("rect", { x: 795, y: 292, width: 100, height: 0, rx: 3, fill: C.red, opacity: 0 }, g);
      TX(g, 845, 284, "loss shrinks", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var mt = g.childNodes[g.childNodes.length - 1];
      var st = TX(g, 480, 408, "white balance: render an 80%-gray patch, scale G_j by f = w / b clipped to [0.99, 1.01]",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "without the light branch the volume grows floaters that paint in per-view highlights; with it, geometry stays consistent.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          groups.forEach(function (r, i) { r.setAttribute("opacity", cl01(t * 2.6 - i * 0.03)); });
          dots.forEach(function (d, i) {
            var q = cl01(t * 2 - i * 0.08);
            d.setAttribute("opacity", q * (1 - cl01(t - 0.9)));
            d.setAttribute("cx", 50 + i * 12 + 300 * cl01(t * 1.4 - i * 0.06));
          });
          var hgt = 90 * (1 - 0.85 * cl01(t * 1.6));
          mb.setAttribute("height", hgt); mb.setAttribute("y", 292 + (90 - hgt));
          mb.setAttribute("opacity", cl01(t * 2 - 0.4));
          mt.setAttribute("opacity", cl01(t * 2 - 0.5));
          st.setAttribute("opacity", cl01((t - 0.72) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.82) / 0.15));
        }
      };
    });

  /* ---------- scene 3: decomposition network (Fig. 2b) ---------- */
  step("Decomposition network: dense samples, physical materials",
    "Extra samples land where density changes fast; a 2D autoencoder bottleneck decodes the five BRDF channels",
    function (g) {
      var fr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 108, width: 430, height: 200, rx: 8, fill: "#141d18", stroke: C.line, "stroke-width": 1.4 }, fr);
      TX(fr, 255, 98, "density along one ray", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var path = "M 60 280 ";
      for (var x = 60; x <= 450; x += 6) {
        var y = 280 - 150 * Math.exp(-Math.pow((x - 250) / 26, 2));
        path += "L " + x + " " + y.toFixed(1) + " ";
      }
      S("path", { d: path, fill: "none", stroke: C.blue, "stroke-width": 2 }, fr);
      var coarse = [], fine = [];
      for (var i = 0; i < 8; i++) coarse.push(S("circle", { cx: 70 + i * 52, cy: 280 - 4, r: 4, fill: C.sub, opacity: 0 }, fr));
      for (var j = 0; j < 9; j++) {
        var fx = 214 + j * 9;
        var fy = 280 - 150 * Math.exp(-Math.pow((fx - 250) / 26, 2)) - 8;
        fine.push(S("circle", { cx: fx, cy: fy, r: 4, fill: C.teal, opacity: 0 }, fr));
      }
      TX(fr, 372, 150, "+ m samples", { "font-size": 12.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      var ft = fr.childNodes[fr.childNodes.length - 1];
      var dn = S("g", { opacity: 0 }, g);
      var b1 = S("g", {}, dn);
      S("rect", { x: 510, y: 120, width: 120, height: 52, rx: 8, fill: "#182029", stroke: "#2dd4a7", "stroke-width": 1.4 }, b1);
      TX(b1, 570, 144, "N-ph1", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(b1, 570, 164, "d (RGB) + sigma", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var b2 = S("g", {}, dn);
      S("path", { d: "M 660 120 L 760 140 L 760 160 L 660 172 Z", fill: "#182029", stroke: "#f5a623", "stroke-width": 1.4 }, b2);
      TX(b2, 716, 150, "N-ph2", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(b2, 716, 188, "2D latent", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 786, y1: 174, x2: 934, y2: 174, stroke: C.line, "stroke-width": 1 }, dn);
      var chans = ["base 1", "base 2", "base 3", "metal", "rough"];
      var bars = [];
      for (var k = 0; k < 5; k++) {
        var bh = [34, 26, 30, 12, 40][k];
        bars.push(S("rect", { x: 790 + k * 30, y: 172 - bh, width: 20, height: 0, rx: 3, fill: k < 3 ? C.teal : (k === 3 ? C.red : C.orange), opacity: 0 }, dn));
      }
      TX(dn, 855, 196, "Disney BRDF: 5 channels", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bt = dn.childNodes[dn.childNodes.length - 1];
      var ar = S("g", { opacity: 0 }, dn);
      S("line", { x1: 630, y1: 146, x2: 658, y2: 146, stroke: C.sub, "stroke-width": 1.8 }, ar);
      S("path", { d: "M 658 146 L 650 142 L 650 150 Z", fill: C.sub }, ar);
      var st = TX(g, 480, 408, "the bottleneck couples similar surfaces: one embedding per material, shared across the whole object",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "the same 2D embedding doubles as a material map - fabric, metal and leather fall into separate clusters.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          fr.setAttribute("opacity", cl01(t * 3));
          coarse.forEach(function (c, i) { c.setAttribute("opacity", cl01(t * 2.4 - i * 0.05)); });
          fine.forEach(function (c, i) { c.setAttribute("opacity", cl01(t * 2.4 - 0.4 - i * 0.04)); });
          ft.setAttribute("opacity", cl01(t * 2.4 - 0.7));
          dn.setAttribute("opacity", cl01(t * 3 - 0.35));
          ar.setAttribute("opacity", cl01(t * 3 - 0.5));
          bars.forEach(function (b, i) {
            var q = cl01(t * 2.4 - 0.6 - i * 0.07);
            var hgt = [34, 26, 30, 12, 40][i] * q;
            b.setAttribute("height", hgt);
            b.setAttribute("y", 172 - hgt);
            b.setAttribute("opacity", q > 0 ? 1 : 0);
          });
          bt.setAttribute("opacity", cl01(t * 2.4 - 0.9));
          st.setAttribute("opacity", cl01((t - 0.75) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.82) / 0.15));
        }
      };
    });
  /* ---------- scene 4: gradient normals ---------- */
  step("Normals tied to density, not free to fake highlights",
    "Free normals rotate to match shading and drift; n = -grad(sigma)/||grad(sigma)|| cannot lie about the surface",
    function (g) {
      var mk = function (x, ttl, col, sub) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 108, width: 420, height: 244, rx: 8, fill: "#141d18", stroke: C.line, "stroke-width": 1.4 }, r);
        TX(r, x + 210, 98, ttl, { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 700 });
        TX(r, x + 210, 374, sub, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var pA = mk(40, "free normal: shading faked", C.red, "highlight slides along a static surface");
      var pB = mk(500, "gradient normal: shading explained", C.teal, "wrong shading would move the surface instead");
      var surfA = S("path", { d: "M 120 300 Q 250 240 380 300", fill: "none", stroke: C.sub, "stroke-width": 2 }, pA);
      var nrmA = S("line", { x1: 250, y1: 270, x2: 250, y2: 200, stroke: C.red, "stroke-width": 2.4 }, pA);
      var nHeadA = S("path", { d: "M 250 200 L 245 212 L 255 212 Z", fill: C.red }, pA);
      var hlA = S("ellipse", { cx: 250, cy: 268, rx: 14, ry: 8, fill: "#eef3f8", opacity: 0 }, pA);
      var surfB = S("path", { d: "M 580 300 Q 710 240 840 300", fill: "none", stroke: C.sub, "stroke-width": 2 }, pB);
      var nrmB = S("line", { x1: 710, y1: 268, x2: 710, y2: 198, stroke: C.teal, "stroke-width": 2.4 }, pB);
      var hlB = S("ellipse", { cx: 710, cy: 266, rx: 14, ry: 8, fill: "#eef3f8", opacity: 0 }, pB);
      var densB = S("path", { d: "M 580 340 Q 640 336 690 306 Q 706 296 710 268", fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "4 4" }, pB);
      var st = TX(g, 480, 408, "re-render MSE:  0.0893 without gradient normals   ->   0.0592 full model   (Table 3)",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "free normals rotate to match the light and cheat; the gradient normal is forced to agree with the density field.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          pA.setAttribute("opacity", cl01(t * 3));
          pB.setAttribute("opacity", cl01(t * 3 - 0.3));
          var sw = Math.sin(t * 6.2) * 38;
          var dx = sw, dy = -Math.sqrt(Math.max(0, 1 - Math.pow(sw / 70, 2))) * 70;
          nrmA.setAttribute("x2", 250 + dx); nrmA.setAttribute("y2", 270 + dy);
          nHeadA.setAttribute("transform", "rotate(" + (Math.atan2(dx, -dy) * 57.3).toFixed(1) + " 250 270)");
          hlA.setAttribute("opacity", 0.9);
          hlB.setAttribute("opacity", 0.9);
          hlA.setAttribute("cx", 250 + sw * 0.5);
          var w = Math.sin(t * 3.1 + 1.2);
          nrmB.setAttribute("x2", 710 + w * 10); nrmB.setAttribute("y2", 198);
          surfB.setAttribute("transform", "translate(" + (w * 6).toFixed(1) + " 0)");
          st.setAttribute("opacity", cl01((t - 0.72) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.82) / 0.15));
        }
      };
    });

  /* ---------- scene 5: material prior + ablation ---------- */
  step("A 2D material prior ties the fit together",
    "Left: latents of similar materials cluster. Right: each removed component, measured by re-render MSE (Table 3)",
    function (g) {
      var pL = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 108, width: 420, height: 260, rx: 8, fill: "#101a20", stroke: C.line, "stroke-width": 1.4 }, pL);
      TX(pL, 250, 98, "2D latent map: materials cluster", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 70, y1: 330, x2: 430, y2: 330, stroke: C.line, "stroke-width": 1 }, pL);
      S("line", { x1: 70, y1: 330, x2: 70, y2: 140, stroke: C.line, "stroke-width": 1 }, pL);
      TX(pL, 250, 350, "embedding dim 1", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(pL, 52, 240, "dim 2", { "font-size": 11, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 52 240)" });
      var rng = mulberry32(7);
      var centers = [[140, 290, C.teal], [250, 250, C.orange], [360, 190, C.red]];
      var pts = [];
      centers.forEach(function (cn) {
        for (var i = 0; i < 14; i++) {
          pts.push(S("circle", {
            cx: cn[0] + (rng() - 0.5) * 66, cy: cn[1] + (rng() - 0.5) * 46,
            r: 3.4, fill: cn[2], opacity: 0
          }, pL));
        }
      });
      var labs = [];
      labs.push(TX(pL, 140, 318, "matte", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      labs.push(TX(pL, 250, 212, "metal", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      labs.push(TX(pL, 360, 154, "specular", { "font-size": 11.5, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      var pR = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 108, width: 420, height: 260, rx: 8, fill: "#141d18", stroke: C.line, "stroke-width": 1.4 }, pR);
      TX(pR, 710, 98, "re-render MSE by removed component", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var rows = [
        ["w/o gradient normals", 0.0893, C.red],
        ["w/o compressed BRDF", 0.0759, C.orange],
        ["w/o white balance", 0.0655, C.orange],
        ["full model", 0.0592, C.teal]
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 140 + i * 52;
        TX(pR, 520, y + 15, r[0], { "font-size": 12.5, fill: C.sub });
        var wdt = (r[1] / 0.0893) * 170;
        bars.push({ rect: S("rect", { x: 690, y: y, width: 0, height: 20, rx: 4, fill: r[2] }, pR), w: wdt, val: TX(pR, 690 + wdt + 8, y + 15, r[1].toFixed(4), { "font-size": 12.5, fill: C.ink, "font-weight": 700, opacity: 0 }) });
      });
      TX(pR, 710, 350, "each row removes one component; lower is better (Table 3)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var st = TX(g, 480, 408, "full model 0.0592 vs 0.0893 without gradient normals - the three priors each pull their weight",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "rows are cumulative ablations on the synthetic benchmark, not independent effects (illustrative bar lengths).",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          pL.setAttribute("opacity", cl01(t * 3));
          pR.setAttribute("opacity", cl01(t * 3 - 0.25));
          pts.forEach(function (p, i) { p.setAttribute("opacity", 0.85 * cl01(t * 2.4 - (i % 14) * 0.05)); });
          labs.forEach(function (l, i) { l.setAttribute("opacity", cl01(t * 2.4 - 0.5 - i * 0.1)); });
          bars.forEach(function (b, i) {
            var q = cl01(t * 2.2 - 0.4 - i * 0.12);
            b.rect.setAttribute("width", b.w * q);
            b.val.setAttribute("opacity", q > 0.95 ? 1 : 0);
          });
          st.setAttribute("opacity", cl01((t - 0.78) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.84) / 0.15));
        }
      };
    });

  /* ---------- scene 6: relightable mesh payoff ---------- */
  step("Extract a mesh, then relight under unseen illumination",
    "Freeze geometry and BRDF, retune the Gaussians: the mesh relights under unseen light",
    function (g) {
      var flow = [
        [80, "NeRD volume", "~10M density points"],
        [340, "Poisson mesh", "opacity >= 0.98 cut"],
        [600, "textured mesh", "Smart UV + baked maps"]
      ];
      var nodes = flow.map(function (f, i) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: f[0], y: 120, width: 200, height: 66, rx: 8, fill: "#182029", stroke: i === 2 ? C.teal : C.line, "stroke-width": i === 2 ? 1.8 : 1.4 }, r);
        TX(r, f[0] + 100, 146, f[1], { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(r, f[0] + 100, 168, f[2], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      });
      var arrs = [];
      [[284, 336], [544, 596]].forEach(function (a) {
        var r = S("g", { opacity: 0 }, g);
        S("line", { x1: a[0], y1: 153, x2: a[1], y2: 153, stroke: C.sub, "stroke-width": 1.8 }, r);
        S("path", { d: "M " + a[1] + " 153 L " + (a[1] - 8) + " 149 L " + (a[1] - 8) + " 157 Z", fill: C.sub }, r);
        arrs.push(r);
      });
      TX(g, 480, 108, "extraction takes about 90 minutes on a desktop", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var et = g.childNodes[g.childNodes.length - 1];
      var rel = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 210, width: 800, height: 150, rx: 8, fill: "#101a20", stroke: C.line, "stroke-width": 1.4 }, rel);
      TX(rel, 480, 236, "relighting: freeze geometry + BRDF, tune 24 spherical Gaussians", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var tiles = [];
      var tcols = ["#f5a623", "#5aa7f0", "#2dd4a7", "#f4587a"];
      for (var i = 0; i < 4; i++) {
        var x = 130 + i * 190;
        tiles.push(S("g", { opacity: 0 }, rel));
        S("rect", { x: x, y: 256, width: 150, height: 76, rx: 6, fill: "#182029", stroke: tcols[i], "stroke-width": 1.6 }, tiles[i]);
        S("circle", { cx: x + 75, cy: 294, r: 22, fill: tcols[i], opacity: 0.5 }, tiles[i]);
        S("circle", { cx: x + 62, cy: 282, r: 8, fill: "#eef3f8", opacity: 0.6 }, tiles[i]);
        TX(tiles[i], x + 75, 352, ["warm", "cool", "side", "red"][i] + " SG", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      var cards = [];
      var card = function (x, big, lab, col) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 392, width: 270, height: 58, rx: 8, fill: "#182029", stroke: col, "stroke-width": 1.6 }, r);
        TX(r, x + 135, 418, big, { "font-size": 19, fill: col, "text-anchor": "middle", "font-weight": 700 });
        TX(r, x + 135, 440, lab, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        cards.push(r);
        return r;
      };
      card(50, "25.81", "PSNR real, varying light (NeRF: 20.11)", C.teal);
      card(345, "0.0592", "re-render MSE, full model (Table 3)", C.blue);
      card(640, "1000 steps", "SGD on frozen SG relights a view", C.orange);
      return {
        update: function (t) {
          nodes.forEach(function (n, i) { n.setAttribute("opacity", cl01(t * 3 - i * 0.15)); });
          arrs.forEach(function (a, i) { a.setAttribute("opacity", cl01(t * 3 - 0.2 - i * 0.15)); });
          et.setAttribute("opacity", cl01(t * 2.5 - 0.3));
          rel.setAttribute("opacity", cl01(t * 2.6 - 0.45));
          tiles.forEach(function (tl, i) { tl.setAttribute("opacity", cl01(t * 2.6 - 0.6 - i * 0.08)); });
          cards.forEach(function (c, i) { c.setAttribute("opacity", cl01(t * 2.4 - 0.85 - i * 0.06)); });
        }
      };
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
TX(svg, 40, 54, "NeRD: Neural Reflectance Decomposition from Image Collections", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Boss et al. - ICCV 2021 - shape, BRDF and Gaussian light in one volume; relight the mesh", { "font-size": 15, fill: C.sub });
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
