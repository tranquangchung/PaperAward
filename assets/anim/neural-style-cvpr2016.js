/* Neural Style Transfer — CVPR 2016 (Gatys, Ecker, Bethge; arXiv 1508.06576).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/pix2pix-cvpr2017.js.
 * Usage: <script src="assets/anim/neural-style-cvpr2016.js"></script>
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
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z", fill: color, opacity: 0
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
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var ts = S("tspan", {}, t);
      if (p.m === "sub") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", 5); }
      else if (p.m === "sup") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", -8); }
      ts.textContent = p.t;
      if (p.m === "sub") { var gap = S("tspan", { dy: -5 }, t); gap.textContent = ""; }
      if (p.m === "sup") { var gap2 = S("tspan", { dy: 8 }, t); gap2.textContent = ""; }
    }
    return t;
  }

  /* ---------- reusable scene pieces ---------- */
  /* deterministic pseudo-random helper */
  function pr(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  /* The Neckarfront motif: sky + row of houses + river, recolored per style.
   * o = {sky, sky2, houses:[...], roof, river, town, swirl, streak, dots, blocks, geo} */
  function town(p, x, y, w, h, o) {
    var i;
    S("rect", { x: x, y: y, width: w, height: h, fill: o.sky || "#7fb2d9" }, p);
    if (o.sky2) S("rect", { x: x, y: y, width: w, height: h * 0.45, fill: o.sky2, opacity: 0.75 }, p);
    var base = y + h * 0.72;
    S("rect", { x: x, y: base, width: w, height: y + h - base, fill: o.river || "#41627e" }, p);
    if (o.town) {
      var hs = o.houses || ["#d9b26a", "#c96f4a", "#e0d6c2", "#b8556a", "#d9a04a"];
      var n = 5, bw = w / n;
      for (i = 0; i < n; i++) {
        var hh = h * (0.26 + 0.14 * pr(i * 3 + 1));
        var hx = x + i * bw, hy = base - hh;
        if (o.geo) {
          S("path", { d: "M" + hx + " " + base + " L" + (hx + bw * 0.2) + " " + hy + " L" + (hx + bw * 0.9) +
            " " + (hy + h * 0.1) + " L" + (hx + bw * 0.8) + " " + base + " z",
            fill: hs[i % hs.length], stroke: "#3a3f4a", "stroke-width": 1 }, p);
        } else {
          S("rect", { x: hx + bw * 0.1, y: hy, width: bw * 0.8, height: hh, fill: hs[i % hs.length] }, p);
          S("path", { d: "M" + (hx + bw * 0.06) + " " + hy + " L" + (hx + bw * 0.5) + " " + (hy - h * 0.11) +
            " L" + (hx + bw * 0.94) + " " + hy + " z", fill: o.roof || "#8a4a3a" }, p);
        }
      }
    }
    /* overlay strokes */
    var sc = o.stroke || "#f5d76e";
    if (o.swirl) for (i = 0; i < o.swirl; i++) {
      var sy = y + h * (0.12 + 0.5 * pr(i * 7 + 2));
      S("path", { d: "M" + (x + w * 0.05) + " " + sy + " q" + w * 0.25 + " " + (-h * 0.22) + " " + w * 0.45 + " 0 t " +
        w * 0.45 + " 0", fill: "none", stroke: i % 2 ? sc : (o.stroke2 || "#e8e04a"), "stroke-width": 2.5,
        "stroke-linecap": "round", opacity: 0.9 }, p);
    }
    if (o.streak) for (i = 0; i < o.streak; i++) {
      var ky = y + h * (0.08 + 0.55 * pr(i * 5 + 3));
      S("path", { d: "M" + x + " " + ky + " q " + w * 0.5 + " " + (h * 0.1) + " " + w + " 0",
        fill: "none", stroke: i % 2 ? sc : (o.stroke2 || "#f0d04a"), "stroke-width": 3, opacity: 0.8 }, p);
    }
    if (o.dots) for (i = 0; i < o.dots; i++) {
      S("circle", { cx: x + w * pr(i * 11 + 4), cy: y + h * 0.55 * pr(i * 13 + 5),
        r: 1.5 + 2.5 * pr(i * 17 + 6), fill: i % 3 === 0 ? sc : (i % 3 === 1 ? (o.stroke2 || "#5aa7f0") : "#26364a"),
        opacity: 0.85 }, p);
    }
    if (o.blocks) for (i = 0; i < o.blocks; i++) {
      S("rect", { x: x + w * 0.85 * pr(i * 19 + 7), y: y + h * 0.7 * pr(i * 23 + 8),
        width: 8 + 26 * pr(i * 29 + 9), height: 6 + 18 * pr(i * 31 + 10),
        fill: ["#f4587a", "#5aa7f0", "#f5a623", "#2dd4a7", "#8a5ad0", "#e8e04a"][i % 6], opacity: 0.8 }, p);
    }
    return p;
  }

  /* ================= Scene 1 — the key finding ================= */
  step("Content and style live in different layers",
    "Gatys, Ecker & Bethge 2016: gradient descent matches both CNN representations — the network never trains.",
    function (g) {
      TX(g, 40, 132, "The key finding: content and style can be separated",
        { "font-size": 21, "font-weight": 800, fill: C.ink });
      /* photo card */
      var ph = miniImg(g, 50, 170, 150, 120, "#7fb2d9", "#8fa0b0", function (p, x, y, w, h) {
        town(p, x, y, w, h, { town: true, sky: "#7fb2d9", river: "#41627e" });
      });
      TX(g, 125, 318, "photo p  (Neckarfront)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 125, 340, "→ content", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 227, 238, "+", { "font-size": 30, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      /* painting card */
      miniImg(g, 250, 170, 150, 120, "#1c2c4e", "#8fa0b0", function (p, x, y, w, h) {
        town(p, x, y, w, h, { town: true, sky: "#1c2c4e", sky2: "#2c4a7e", houses: ["#3a5a8e", "#26406e", "#4a6aa0"],
          roof: "#1a2a4e", river: "#22375e", swirl: 4, stroke: "#e8d44a", stroke2: "#6a9ae0" });
      });
      TX(g, 325, 318, "artwork a", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 325, 340, "→ style", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var a1 = arrow(g, 412, 230, 55, C.teal, 3);
      /* loss panel */
      var lp = panel(g, 475, 160, 245, 130, { title: "one loss, two terms" });
      eqLine(lp, 490, 228, [
        { t: "L" }, { t: "total", m: "sub" }, { t: " = α " },
        { t: "L" }, { t: "content", m: "sub" }, { t: " + β " },
        { t: "L" }, { t: "style", m: "sub" }
      ], { "font-size": 15 });
      TX(lp, 597, 258, "Eq. 7 — content from p, style from a", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(lp, 597, 277, "α / β is the style-vs-content dial", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var a2 = arrow(g, 728, 230, 42, C.teal, 3);
      /* result card */
      var res = miniImg(g, 778, 170, 150, 120, "#1c2c4e", C.teal, function (p, x, y, w, h) {
        town(p, x, y, w, h, { town: true, sky: "#1c2c4e", sky2: "#2c4a7e", houses: ["#4a6aa0", "#3a5a8e", "#5a7ab0", "#40608e"],
          roof: "#1a2a4e", river: "#22375e", swirl: 5, stroke: "#e8d44a", stroke2: "#7ab0e8" });
      });
      var resGlow = S("rect", { x: 774, y: 166, width: 158, height: 128, rx: 9, fill: "none",
        stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 853, 318, "stylized x", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 853, 340, "same scene, new look", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* noise card + loop */
      var nz = miniImg(g, 480, 375, 150, 88, "#141b23", "#5a6773", function (p, x, y, w, h) {
        for (var i = 0; i < 90; i++)
          S("rect", { x: x + 4 + (w - 8) * pr(i * 3 + 1), y: y + 4 + (h - 8) * pr(i * 5 + 2),
            width: 4, height: 4, fill: ["#66737f", "#9aa8b6", "#4a5560", "#c6d0da"][i % 4] }, p);
      });
      TX(g, 555, 486, "x starts as white noise", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var aUp = sarr(g, 590, 296, 560, 372, C.orange, 2.5);
      TX(g, 602, 336, "backprop dL/dx", { "font-size": 13, fill: C.orange });
      var aOut = sarr(g, 634, 400, 830, 300, C.teal, 2.5);
      TX(g, 700, 386, "step downhill,", { "font-size": 13, fill: C.teal });
      TX(g, 700, 404, "repeat", { "font-size": 13, fill: C.teal });

      return {
        update: function (t) {
          var e1 = ease(t / 0.18), e2 = ease((t - 0.1) / 0.18), e3 = ease((t - 0.24) / 0.18);
          ph.setAttribute("opacity", 0.3 + 0.7 * e1);
          a1.grow(ease((t - 0.3) / 0.14));
          lp.setAttribute("opacity", 0.25 + 0.75 * e2);
          a2.grow(ease((t - 0.42) / 0.12));
          var e4 = ease((t - 0.55) / 0.2);
          res.setAttribute("opacity", 0.25 + 0.75 * e4);
          resGlow.setAttribute("opacity", ease((t - 0.7) / 0.15) * 0.9);
          nz.setAttribute("opacity", ease((t - 0.2) / 0.15));
          aUp.grow(ease((t - 0.35) / 0.15));
          aOut.grow(ease((t - 0.78) / 0.18));
        }
      };
    });  /* ================= Scene 2 — what each layer knows (Fig 1) ================= */
  step("Layers trade pixels for meaning",
    "Fig 1: reconstructions from conv1_1..conv5_1 — content keeps the scene, style keeps the texture.",
    function (g) {
      TX(g, 40, 132, "What each layer knows", { "font-size": 21, "font-weight": 800, fill: C.ink });
      TX(g, 252, 158, "style reconstructions (Van Gogh)", { "font-size": 15, fill: C.orange });
      var i, xc = 280 + 0 * 120;
      var xs = [280, 400, 520, 640, 760];
      var layNames = ["conv1_1", "conv2_1", "conv3_1", "conv4_1", "conv5_1"];
      /* style row: speckle → coarse town → swirls → big swirls */
      var styleSpecs = [
        function (p, x, y, w, h) { for (var i = 0; i < 70; i++) S("rect", { x: x + 2 + (w - 4) * pr(i * 3 + 1), y: y + 2 + (h - 4) * pr(i * 5 + 2), width: 3, height: 3, fill: ["#8a94a0", "#5a6570", "#b8c2cc"][i % 3] }, p); },
        function (p, x, y, w, h) { town(p, x, y, w, h, { town: true, sky: "#2a3a5a", river: "#22344e", houses: ["#4a5a7a", "#3a4a6a"], roof: "#2a3a5a", streak: 3, stroke: "#6a8ac0", stroke2: "#8aa0c0" }); },
        function (p, x, y, w, h) { town(p, x, y, w, h, { town: true, sky: "#1c2c4e", river: "#22375e", houses: ["#3a5a8e", "#4a6aa0"], roof: "#1a2a4e", streak: 4, stroke: "#e8d44a", stroke2: "#6a9ae0" }); },
        function (p, x, y, w, h) { town(p, x, y, w, h, { sky: "#1c2c4e", river: "#22375e", swirl: 3, stroke: "#e8d44a", stroke2: "#7ab0e8" }); },
        function (p, x, y, w, h) { town(p, x, y, w, h, { sky: "#16243e", river: "#22375e", swirl: 2, stroke: "#e8d44a", stroke2: "#8ac0f0" }); }
      ];
      for (i = 0; i < 5; i++) {
        miniImg(g, xs[i] - 28, 170, 56, 56, "#141b23", C.orange, styleSpecs[i]);
        var sl = S("rect", { x: xs[i] - 30, y: 260, width: 60, height: 46 - 4 * i, rx: 5,
          fill: ["#1e2836", "#233042", "#28384e", "#2d405a", "#324866"][i], stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, xs[i], 284, layNames[i], { "font-size": 10.5, "text-anchor": "middle", fill: "#c6d0da" });
        var dn = sarr(g, xs[i], 312, xs[i], 340, C.teal, 2);
        var up = sarr(g, xs[i], 254, xs[i], 232, C.orange, 2);
        g._up = g._up || []; g._up.push(up);
        g._dn = g._dn || []; g._dn.push(dn);
        /* content square: near-perfect town → blobs */
        var cs = [
          function (p, x, y, w, h) { town(p, x, y, w, h, { town: true, sky: "#7fb2d9", river: "#41627e" }); },
          function (p, x, y, w, h) { town(p, x, y, w, h, { town: true, sky: "#7fb2d9", river: "#41627e" }); S("rect", { x: x, y: y, width: w, height: h, fill: "#7fb2d9", opacity: 0.4 }, p); },
          function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#5a7a9e" }, p); for (var j = 0; j < 8; j++) S("rect", { x: x + w * 0.1 * (j % 4) + 4, y: y + h * 0.55, width: w * 0.16, height: h * 0.3, fill: ["#c96f4a", "#d9b26a", "#b8556a"][j % 3], opacity: 0.85 }, p); },
          function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#4a6a8e" }, p); for (var j = 0; j < 5; j++) S("circle", { cx: x + w * (0.15 + 0.18 * j), cy: y + h * 0.68, r: 7 + 3 * pr(j * 7 + 3), fill: ["#c96f4a", "#d9b26a", "#b8556a", "#e0d6c2", "#d9a04a"][j], opacity: 0.9 }, p); },
          function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#3a5a7e" }, p); for (var j = 0; j < 4; j++) S("circle", { cx: x + w * (0.2 + 0.2 * j), cy: y + h * 0.62, r: 9 + 4 * pr(j * 5 + 1), fill: ["#c96f4a", "#d9b26a", "#b8556a", "#d9a04a"][j], opacity: 0.9 }, p); }
        ][i];
        miniImg(g, xs[i] - 28, 344, 56, 56, "#141b23", C.teal, cs);
      }
      /* input photo → stack */
      miniImg(g, 50, 258, 100, 74, "#7fb2d9", "#8fa0b0", function (p, x, y, w, h) {
        town(p, x, y, w, h, { town: true, sky: "#7fb2d9", river: "#41627e" });
      });
      var aIn = sarr(g, 156, 296, 244, 288, C.sub, 2.5);
      TX(g, 100, 358, "input photo", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 806, 282, "frozen", { "font-size": 13, fill: C.dim });
      TX(g, 806, 300, "VGG-19", { "font-size": 13, fill: C.dim });
      TX(g, 520, 426, "content reconstructions (the photo)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 520, 470, "Low layers keep pixels; high layers keep the scene — then just blobs. Texture scale grows with depth.",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ups = g._up, dns = g._dn; delete g._up; delete g._dn;

      return {
        update: function (t) {
          aIn.grow(ease(t / 0.2));
          var i;
          for (i = 0; i < 5; i++) {
            ups[i].grow(ease((t - 0.2 - i * 0.05) / 0.1));
            dns[i].grow(ease((t - 0.35 - i * 0.05) / 0.1));
          }
        }
      };
    });

  /* ================= Scene 3 — Gram matrix = style ================= */
  step("The Gram matrix: texture, location erased",
    "G_ij = Σ_k F_ik·F_jk — filter correlations summed over the image; a stationary-texture signature.",
    function (g) {
      TX(g, 40, 132, "Why Gram matrices capture style", { "font-size": 21, "font-weight": 800, fill: C.ink });
      /* feature map 6x6 */
      var fx0 = 70, fy0 = 190, cs = 20, i, j;
      TX(g, fx0 + 60, 172, "F  (feature map)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var cells = [];
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        var fire = pr(i * 6 + j + 1) > 0.55 ? 1 : 0;
        var col = fire ? ((i + j) % 2 ? "#2dd4a7" : "#f5a623") : "#1a222c";
        cells.push(S("rect", { x: fx0 + j * cs, y: fy0 + i * cs, width: cs - 2, height: cs - 2,
          rx: 2, fill: col }, g));
      }
      S("rect", { x: fx0 - 2, y: fy0 - 2, width: 6 * cs + 2, height: 6 * cs + 2, rx: 4,
        fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, fx0 + 60, fy0 + 6 * cs + 24, "teal = filter i fires, orange = filter j",
        { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, fx0 + 60, fy0 + 6 * cs + 44, "which positions each fires at",
        { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* arrow with summation */
      var aSum = arrow(g, 215, fy0 + 56, 85, C.orange, 3);
      TX(g, 257, fy0 + 40, "sum over all", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      TX(g, 257, fy0 + 86, "positions k", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      /* Gram matrix 4x4 */
      var gx0 = 330, gy0 = 200, gc = 34;
      var vals = [[9, 4, 1, 0], [4, 8, 5, 2], [1, 5, 7, 3], [0, 2, 3, 6]];
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        var v = vals[i][j];
        var shade = v === 0 ? "#1a222c" : v < 3 ? "#173a33" : v < 6 ? "#1d5a49" : "#2dd4a7";
        S("rect", { x: gx0 + j * gc, y: gy0 + i * gc, width: gc - 2, height: gc - 2, rx: 2, fill: shade }, g);
        TX(g, gx0 + j * gc + (gc - 2) / 2, gy0 + i * gc + gc / 2 + 5, String(v),
          { "font-size": 13, "text-anchor": "middle", fill: v < 6 ? "#9adcc8" : "#0e1217", "font-weight": 700 });
      }
      S("rect", { x: gx0 - 2, y: gy0 - 2, width: 4 * gc + 2, height: 4 * gc + 2, rx: 4,
        fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, gx0 + 2 * gc, gy0 + 4 * gc + 24, "G  (Gram matrix)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, gx0 + 2 * gc, gy0 + 4 * gc + 44, "which filters fire together", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* equation + explanation */
      eqLine(g, 510, 196, [
        { t: "G" }, { t: "l", m: "sub" }, { t: "ij", m: "sub" }, { t: " = " },
        { t: "Σ" }, { t: "k", m: "sub" }, { t: " " },
        { t: "F" }, { t: "l", m: "sub" }, { t: "ik", m: "sub" }, { t: " " },
        { t: "F" }, { t: "l", m: "sub" }, { t: "jk", m: "sub" }
      ], { "font-size": 22 });
      TX(g, 510, 258, "Eq. 3 — one number per filter pair,", { "font-size": 15, fill: C.sub });
      TX(g, 510, 280, "pooled over the whole image.", { "font-size": 15, fill: C.sub });
      TX(g, 510, 306, "Shift the image and G barely changes:", { "font-size": 15, fill: C.sub });
      TX(g, 510, 330, "location is gone — only co-occurrence", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 510, 352, "statistics (texture) remain.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 510, 396, "Match G(canvas) to G(artwork) in 5 layers", { "font-size": 15, fill: C.orange });
      TX(g, 510, 418, "→ style loss E_l (Eq. 4), summed (Eq. 5)", { "font-size": 15, fill: C.orange });

      return {
        update: function (t) {
          aSum.grow(ease(t / 0.3));
          var i;
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", 0.3 + 0.7 * ease((t - 0.05 - pr(i + 1) * 0.3) / 0.2));
        }
      };
    });  /* ================= Scene 4 — the optimization loop ================= */
  step("The image is the variable; the net only measures",
    "Weights frozen — gradient descent moves only the pixels of x, matching content (Eq.1) + style (Eqs.4-5).",
    function (g) {
      TX(g, 40, 132, "How a stylized image is made", { "font-size": 21, "font-weight": 800, fill: C.ink });
      /* x card: noise crossfading into the stylized result */
      var xc = miniImg(g, 70, 190, 150, 112, "#141b23", C.blue, function (p, x, y, w, h) {
        var noise = S("g", {}, p);
        for (var i = 0; i < 110; i++)
          S("rect", { x: x + 3 + (w - 6) * pr(i * 3 + 1), y: y + 3 + (h - 6) * pr(i * 5 + 2),
            width: 4, height: 4, fill: ["#66737f", "#9aa8b6", "#4a5560", "#c6d0da"][i % 4] }, noise);
        var fin = S("g", { opacity: 0 }, p);
        town(fin, x, y, w, h, { town: true, sky: "#1c2c4e", sky2: "#2c4a7e",
          houses: ["#4a6aa0", "#3a5a8e", "#5a7ab0", "#40608e"], roof: "#1a2a4e",
          river: "#22375e", swirl: 4, stroke: "#e8d44a", stroke2: "#7ab0e8" });
        g._noise = noise; g._fin = fin;
      });
      TX(g, 145, 326, "x — the image being optimized", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 145, 346, "starts as white noise", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var aIn = sarr(g, 226, 246, 286, 246, C.sub, 2.5);
      /* frozen VGG stack */
      var stG = S("g", {}, g);
      for (var j = 0; j < 4; j++)
        S("rect", { x: 292 + j * 26, y: 200 + j * 5, width: 30, height: 92 - j * 8, rx: 4,
          fill: ["#1e2836", "#233042", "#28384e", "#2d405a"][j], stroke: C.line, "stroke-width": 1.5 }, stG);
      TX(g, 360, 320, "frozen VGG-19", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 360, 340, "(never trained here)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      /* lock badge */
      var lock = S("g", {}, g);
      S("rect", { x: 402, y: 196, width: 52, height: 24, rx: 12, fill: "#3a2a14", stroke: C.orange, "stroke-width": 1.5 }, lock);
      TX(lock, 428, 212, "❄ frozen", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange });
      var aLoss = sarr(g, 404, 246, 466, 246, C.sub, 2.5);
      /* loss panel */
      var lp = panel(g, 470, 160, 330, 175, { title: "one loss, two terms" });
      var box1 = S("g", {}, lp);
      S("rect", { x: 490, y: 200, width: 290, height: 40, rx: 6, fill: "#12231d", stroke: C.teal, "stroke-width": 1.5 }, box1);
      TX(box1, 500, 218, "content (Eq. 1):", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(box1, 622, 218, "½ Σ (F − P)² at conv4_2", { "font-size": 12.5, fill: C.ink });
      TX(box1, 500, 234, "compare deep features F of x to P of photo", { "font-size": 11.5, fill: C.dim });
      var box2 = S("g", {}, lp);
      S("rect", { x: 490, y: 250, width: 290, height: 40, rx: 6, fill: "#2a1e12", stroke: C.orange, "stroke-width": 1.5 }, box2);
      TX(box2, 500, 268, "style (Eqs. 4–5):", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(box2, 625, 268, "Σ wₗ ‖G − A‖², 5 layers", { "font-size": 12.5, fill: C.ink });
      TX(box2, 500, 284, "compare Gram matrices G of x to A of artwork", { "font-size": 11.5, fill: C.dim });
      eqLine(lp, 500, 314, [
        { t: "L" }, { t: "total", m: "sub" }, { t: " = α " }, { t: "L" }, { t: "content", m: "sub" },
        { t: " + β " }, { t: "L" }, { t: "style", m: "sub" }
      ], { "font-size": 17, fill: C.ink });
      /* backprop return path */
      var backG = S("g", {}, g);
      S("path", { d: "M 635 340 L 635 400 L 145 400 L 145 374", fill: "none", stroke: C.red,
        "stroke-width": 2.5, "stroke-dasharray": "7 5" }, backG);
      var backHead = S("path", { d: "M 145 366 l -5 10 h 10 z", fill: C.red, opacity: 0 }, backG);
      TX(g, 390, 392, "backprop dL/dx — gradient flows to the pixels only",
        { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(g, 390, 426, "step x downhill, repeat many iterations",
        { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          aIn.grow(ease(t / 0.18));
          stG.setAttribute("opacity", ease((t - 0.06) / 0.14));
          lock.setAttribute("opacity", ease((t - 0.12) / 0.12));
          aLoss.grow(ease((t - 0.2) / 0.14));
          box1.setAttribute("opacity", ease((t - 0.3) / 0.14));
          box2.setAttribute("opacity", ease((t - 0.42) / 0.14));
          var morph = ease((t - 0.35) / 0.5);
          g._fin.setAttribute("opacity", morph);
          g._noise.setAttribute("opacity", 1 - morph * 0.85);
          backG.setAttribute("opacity", ease((t - 0.5) / 0.16));
          backHead.setAttribute("opacity", ease((t - 0.62) / 0.1));
        }
      };
    });

  /* ================= Scene 5 — two dials (Fig 3) ================= */
  step("Two dials: α/β trades style for content",
    "Fig 3: columns α/β = 10⁻⁵..10⁻²; rows add deeper style layers — bigger structures emerge.",
    function (g) {
      TX(g, 40, 132, "Two dials, one gallery (Fig. 3)", { "font-size": 21, "font-weight": 800, fill: C.ink });
      /* 4 column cards: α/β = 1e-5 .. 1e-2, town emerges */
      var cols = [
        { lab: "10⁻⁵", spec: { sky: "#2a1c3e", blocks: 14, stroke: "#f4587a", stroke2: "#5aa7f0" } },
        { lab: "10⁻⁴", spec: { sky: "#2a2438", blocks: 9, swirl: 3, stroke: "#e8d44a", stroke2: "#7ab0e8", town: true, houses: ["#5a4a7a", "#4a3a6a"], roof: "#2a2038" } },
        { lab: "10⁻³", spec: { sky: "#243048", swirl: 4, stroke: "#e8d44a", stroke2: "#8ac0f0", town: true, houses: ["#4a6aa0", "#3a5a8e"], roof: "#1a2a4e" } },
        { lab: "10⁻²", spec: { sky: "#7fb2d9", town: true } }
      ];
      var cx = [100, 300, 500, 700], cw = 160, ch = 112, cy = 170, i;
      var cards = [];
      for (i = 0; i < 4; i++) {
        var sp = cols[i].spec;
        var card = miniImg(g, cx[i], cy, cw, ch, "#141b23", C.line, function (p, x, y, w, h) {
          town(p, x, y, w, h, sp);
        });
        cards.push(card);
        TX(g, cx[i] + cw / 2, cy + ch + 26, "α/β = " + cols[i].lab,
          { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 540, 158, "columns: more content weight →", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* sliding highlight on the active column */
      var hi = S("rect", { x: cx[0] - 5, y: cy - 5, width: cw + 10, height: ch + 10, rx: 9,
        fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      /* row strip: layer subset → texture scale */
      TX(g, 100, 350, "rows: which style layers", { "font-size": 15, fill: C.sub });
      TX(g, 100, 372, "conv1_1 → conv5_1", { "font-size": 14, fill: C.dim });
      var rx0 = 320, ry = 340, rs = 44, rgap = 118;
      var rowFns = [
        function (p, x, y, w, h) { for (var k = 0; k < 40; k++) S("rect", { x: x + 2 + (w - 4) * pr(k * 3 + 1), y: y + 2 + (h - 4) * pr(k * 5 + 2), width: 3, height: 3, fill: ["#f4587a", "#5aa7f0", "#f5a623", "#2dd4a7"][k % 4] }, p); },
        function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#241c34" }, p); town(p, x, y, w, h, { sky: "#241c34", dots: 16, stroke: "#f4587a", stroke2: "#5aa7f0" }); },
        function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#20243a" }, p); town(p, x, y, w, h, { sky: "#20243a", swirl: 3, stroke: "#e8d44a", stroke2: "#7ab0e8" }); },
        function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#1c2438" }, p); town(p, x, y, w, h, { sky: "#1c2438", swirl: 2, stroke: "#e8d44a", stroke2: "#8ac0f0" }); },
        function (p, x, y, w, h) { S("rect", { x: x, y: y, width: w, height: h, fill: "#182030" }, p); town(p, x, y, w, h, { sky: "#182030", swirl: 1, stroke: "#f0d04a", stroke2: "#9ac8f4" }); }
      ];
      for (i = 0; i < 5; i++) {
        var x = rx0 + i * rgap;
        miniImg(g, x, ry, rs, rs, "#141b23", "#8a6ad0", rowFns[i]);
        TX(g, x + rs / 2, ry + rs + 20, "conv" + (i + 1) + "_1", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 540, 434, "deeper layers → larger brush strokes", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 470, "Low α/β + deep layers: wild abstracts.  High α/β: the photo shows through.",
        { "font-size": 14.5, "text-anchor": "middle", fill: C.ink });

      return {
        update: function (t) {
          var pos = ease(t / 0.9) * 3;
          var idx = Math.min(3, Math.floor(pos));
          var fr = pos - idx;
          var x0 = idx < 3 ? lerp(cx[idx], cx[idx + 1], fr) : cx[3];
          hi.setAttribute("x", x0 - 5);
          cards[idx].setAttribute("stroke", C.teal);
          cards.forEach(function (c, k) { if (k !== idx) c.setAttribute("stroke", C.line); });
        }
      };
    });  /* ================= Scene 6 — headline gallery (Fig 2) ================= */
  step("One photo of Tübingen, five masters",
    "Fig 2: content conv4_2; style conv1_1–conv5_1; α/β = 10⁻³ (B,C,D) or 10⁻⁴ (E,F).",
    function (g) {
      TX(g, 40, 132, "The headline result", { "font-size": 21, "font-weight": 800, fill: C.ink });
      var masters = [
        { name: "Turner (B)", spec: { sky: "#c9a05a", sky2: "#e0c080", river: "#8a94a0", town: true,
          houses: ["#b8985a", "#c9a86a", "#a88a50"], roof: "#8a6a3a", streak: 5, stroke: "#f0d04a", stroke2: "#e8dcae" } },
        { name: "Van Gogh (C)", spec: { sky: "#1c2c4e", sky2: "#2c4a7e", river: "#22375e", town: true,
          houses: ["#4a6aa0", "#3a5a8e", "#5a7ab0", "#40608e"], roof: "#1a2a4e", swirl: 5, stroke: "#e8d44a", stroke2: "#7ab0e8" } },
        { name: "Munch (D)", spec: { sky: "#e08a4a", river: "#22375e", town: true,
          houses: ["#3a4a6a", "#2a3a5a"], roof: "#1a2a4a", streak: 4, stroke: "#f4b04a", stroke2: "#d06a3a" } },
        { name: "Picasso (E)", spec: { sky: "#c8c0b8", river: "#8a8a9a", town: true, geo: true,
          houses: ["#b8a8a0", "#8a8a9a", "#d0b8b0", "#a0a0b0", "#9a8a92"], roof: "#6a6a7a" } },
        { name: "Kandinsky (F)", spec: { sky: "#2a2438", blocks: 13, dots: 10, stroke: "#f4587a", stroke2: "#5aa7f0" } }
      ];
      var px = [45, 220, 395, 570, 745], pw = 160, phh = 120, py = 168, i;
      var cards = [];
      for (i = 0; i < 5; i++) {
        /* fn runs synchronously inside miniImg, so `i` is already correct */
        var card = miniImg(g, px[i], py, pw, phh, "#141b23", i === 1 ? C.teal : C.line, function (p, x, y, w, h) {
          town(p, x, y, w, h, masters[i].spec);
        });
        cards.push(card);
        TX(g, px[i] + pw / 2, py + phh + 26, masters[i].name,
          { "font-size": 15, "text-anchor": "middle", fill: i === 1 ? C.teal : C.sub, "font-weight": i === 1 ? 700 : 400 });
      }
      var glow = S("rect", { x: px[1] - 5, y: py - 5, width: pw + 10, height: phh + 10, rx: 9,
        fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      /* photo + note */
      var photoCard = miniImg(g, 55, 352, 88, 62, "#7fb2d9", C.line, function (p, x, y, w, h) {
        town(p, x, y, w, h, { town: true, sky: "#7fb2d9", river: "#41627e" });
      });
      TX(g, 99, 434, "A: the photo", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var note1 = TX(g, 520, 388, "Same conv4_2 content features — only the Gram style terms change.",
        { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      var note2 = TX(g, 520, 416, "One optimization, five completely different paintings.",
        { "font-size": 14.5, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          var i;
          for (i = 0; i < 5; i++)
            cards[i].setAttribute("opacity", 0.15 + 0.85 * ease((t - 0.04 - i * 0.07) / 0.12));
          glow.setAttribute("opacity", 0.5 + 0.5 * Math.sin(t * 12) * ease((t - 0.55) / 0.15));
          photoCard.setAttribute("opacity", ease((t - 0.5) / 0.15));
          note1.setAttribute("opacity", ease((t - 0.62) / 0.15));
          note2.setAttribute("opacity", ease((t - 0.72) / 0.15));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Neural Style Transfer (CVPR 2016)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gatys, Ecker & Bethge: content = features, style = Gram matrices — gradient descent repaints an image", { "font-size": 17, fill: C.sub });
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