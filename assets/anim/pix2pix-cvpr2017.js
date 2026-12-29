/* pix2pix — CVPR 2017 (Isola, Zhu, Zhou, Efros, UC Berkeley).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/groupnorm-eccv2018.js.
 * Usage: <script src="assets/anim/pix2pix-cvpr2017.js"></script>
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

  /* ================= Scene 1 — one framework, many tasks ================= */
  step("One framework, many tasks: always map pixels to pixels",
    "pix2pix: the same cGAN + U-Net + PatchGAN, just trained on different data.",
    function (g) {
      /* 3 x 2 grid of task pairs */
      var tasks = [
        { name: "edges → photo", inF: "#10151b", inS: "#8fa0b0", outF: "#3d5a3a", outS: "#2dd4a7",
          draw: function (p, x, y, w, h) {
            S("path", { d: "M" + (x + 10) + " " + (y + h - 12) + " q" + w * 0.3 + " -" + h * 0.7 + " " + w * 0.55 + " -6 t " + w * 0.3 + " 6",
              fill: "none", stroke: "#cfd8e0", "stroke-width": 2 }, p);
            S("circle", { cx: x + w * 0.72, cy: y + h * 0.3, r: 7, fill: "none", stroke: "#cfd8e0", "stroke-width": 2 }, p);
          },
          drawOut: function (p, x, y, w, h) {
            S("rect", { x: x, y: y + h * 0.62, width: w, height: h * 0.38, fill: "#41603c" }, p);
            S("circle", { cx: x + w * 0.72, cy: y + h * 0.3, r: 7, fill: "#f5d76e" }, p);
            S("path", { d: "M" + (x + 10) + " " + (y + h - 12) + " q" + w * 0.3 + " -" + h * 0.7 + " " + w * 0.55 + " -6 t " + w * 0.3 + " 6",
              fill: "none", stroke: "#2c4630", "stroke-width": 3 }, p);
          } },
        { name: "labels → facade", inF: "#1d2c6b", inS: "#5aa7f0", outF: "#c9b8a3", outS: "#f5a623",
          draw: function (p, x, y, w, h) {
            for (var i = 0; i < 3; i++)
              S("rect", { x: x + 8 + i * (w - 16) / 3, y: y + 10, width: (w - 28) / 3, height: h - 20,
                fill: i === 1 ? "#7ef0d0" : "#f05a7a" }, p);
          },
          drawOut: function (p, x, y, w, h) {
            for (var i = 0; i < 3; i++)
              S("rect", { x: x + 8 + i * (w - 16) / 3, y: y + 10, width: (w - 28) / 3, height: (h - 20) * 0.6,
                fill: "#8fa5b8" }, p);
            S("rect", { x: x + w * 0.42, y: y + h - 22, width: w * 0.16, height: 12, fill: "#6b5a44" }, p);
          } },
        { name: "b/w → color", inF: "#181d24", inS: "#8fa0b0", outF: "#274a2e", outS: "#2dd4a7",
          draw: function (p, x, y, w, h) {
            S("path", { d: "M" + (x + w * 0.2) + " " + (y + h - 8) + " q" + w * 0.1 + " -" + h * 0.55 + " " + w * 0.28 + " -" + h * 0.5 + " q" + w * 0.2 + " " + h * 0.1 + " " + w * 0.3 + " " + h * 0.55 + " z",
              fill: "#b8c2cc" }, p);
          },
          drawOut: function (p, x, y, w, h) {
            S("rect", { x: x, y: y + h * 0.7, width: w, height: h * 0.3, fill: "#1e3a24" }, p);
            S("path", { d: "M" + (x + w * 0.2) + " " + (y + h - 8) + " q" + w * 0.1 + " -" + h * 0.55 + " " + w * 0.28 + " -" + h * 0.5 + " q" + w * 0.2 + " " + h * 0.1 + " " + w * 0.3 + " " + h * 0.55 + " z",
              fill: "#f0d04a" }, p);
          } },
        { name: "day → night", inF: "#3a4a58", inS: "#8fa0b0", outF: "#0d1520", outS: "#5aa7f0",
          draw: function (p, x, y, w, h) {
            S("circle", { cx: x + w * 0.75, cy: y + h * 0.25, r: 8, fill: "#f5e79a" }, p);
            S("rect", { x: x, y: y + h * 0.6, width: w, height: h * 0.4, fill: "#4a5a44" }, p);
          },
          drawOut: function (p, x, y, w, h) {
            S("rect", { x: x, y: y + h * 0.6, width: w, height: h * 0.4, fill: "#141c26" }, p);
            for (var i = 0; i < 4; i++)
              S("circle", { cx: x + 8 + i * (w - 16) / 3, cy: y + h * 0.7, r: 2.5, fill: "#f5a623" }, p);
          } },
        { name: "map → aerial", inF: "#e8e4da", inS: "#9aa8b6", outF: "#2c3238", outS: "#8fa0b0",
          draw: function (p, x, y, w, h) {
            S("line", { x1: x + w * 0.5, y1: y, x2: x + w * 0.5, y2: y + h, stroke: "#b8b2a4", "stroke-width": 3 }, p);
            S("line", { x1: x, y1: y + h * 0.4, x2: x + w, y2: y + h * 0.4, stroke: "#b8b2a4", "stroke-width": 3 }, p);
          },
          drawOut: function (p, x, y, w, h) {
            S("line", { x1: x + w * 0.5, y1: y, x2: x + w * 0.5, y2: y + h, stroke: "#555f68", "stroke-width": 3 }, p);
            S("line", { x1: x, y1: y + h * 0.4, x2: x + w, y2: y + h * 0.4, stroke: "#555f68", "stroke-width": 3 }, p);
            for (var i = 0; i < 4; i++)
              S("rect", { x: x + 6 + (i % 2) * w * 0.44, y: y + 6 + Math.floor(i / 2) * h * 0.46,
                width: w * 0.36, height: h * 0.32, fill: "#3d444c" }, p);
          } },
        { name: "sketch → shoe", inF: "#10151b", inS: "#8fa0b0", outF: "#4a3a5a", outS: "#f4587a",
          draw: function (p, x, y, w, h) {
            S("path", { d: "M" + (x + 8) + " " + (y + h - 10) + " q" + w * 0.2 + " -" + h * 0.4 + " " + w * 0.45 + " -" + h * 0.25 + " q" + w * 0.3 + " " + h * 0.1 + " " + w * 0.4 + " " + h * 0.25 + " z",
              fill: "none", stroke: "#cfd8e0", "stroke-width": 2 }, p);
          },
          drawOut: function (p, x, y, w, h) {
            S("path", { d: "M" + (x + 8) + " " + (y + h - 10) + " q" + w * 0.2 + " -" + h * 0.4 + " " + w * 0.45 + " -" + h * 0.25 + " q" + w * 0.3 + " " + h * 0.1 + " " + w * 0.4 + " " + h * 0.25 + " z",
              fill: "#7a5a9a" }, p);
            S("line", { x1: x + 8, y1: y + h - 10, x2: x + w - 8, y2: y + h - 10, stroke: "#eef3f8", "stroke-width": 3 }, p);
          } }
      ];

      var CW = 280, CH = 168, GX = 45, GY = 118, GAPX = 22, GAPY = 26;
      var cells = [];
      for (var i = 0; i < 6; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var px = GX + col * (CW + GAPX), py = GY + row * (CH + GAPY);
        var t = tasks[i];
        var pl = panel(g, px, py, CW, CH, {});
        var grp = S("g", { opacity: 0 }, pl);
        TX(grp, px + CW / 2, py + 26, t.name, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        var iy = py + 44, iw = 82, ih = 78;
        miniImg(grp, px + 20, iy, iw, ih, t.inF, t.inS, t.draw);
        var a = arrow(grp, px + 110, iy + ih / 2, 40, C.dim, 2.5);
        miniImg(grp, px + 158, iy, iw, ih, t.outF, t.outS, t.drawOut);
        TX(grp, px + 61, iy + ih + 20, "input", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        TX(grp, px + 199, iy + ih + 20, "output", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        cells.push({ grp: grp, a: a });
      }
      var note = TX(g, 480, 490, "Same architecture and objective for every task — only the training data changes.",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var e = ease((t - 0.06 - i * 0.1) / 0.22);
            cells[i].grp.setAttribute("opacity", e);
            cells[i].a.grow(ease((t - 0.14 - i * 0.1) / 0.16));
          }
          note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var dx = 0;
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

  /* ================= Scene 2 — the conditional GAN ================= */
  step("A discriminator that sees the input too — that makes it conditional",
    "Both D and G observe x; D only judges the pair (x, y). Trained with Adam, lr 0.0002.",
    function (g) {
      var defs = S("defs", {}, g);
      /* generator chain: x -> G -> G(x) */
      var xb = miniImg(g, 55, 150, 100, 70, "#10151b", "#8fa0b0", function (p, x, y, w, h) {
        S("path", { d: "M" + (x + 12) + " " + (y + h - 14) + " q" + w * 0.3 + " -" + h * 0.6 + " " + w * 0.4 + " -4",
          fill: "none", stroke: "#cfd8e0", "stroke-width": 2 }, p);
      });
      TX(g, 105, 244, "x  (edge map)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var a1 = arrow(g, 162, 185, 52, C.teal, 3);
      var gb = S("g", {}, g);
      S("rect", { x: 220, y: 150, width: 64, height: 70, rx: 8, fill: "#123028", stroke: C.teal, "stroke-width": 2.5 }, gb);
      TX(gb, 252, 193, "G", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gb, 252, 244, "generator", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var a2 = arrow(g, 290, 185, 52, C.teal, 3);
      miniImg(g, 348, 150, 100, 70, "#3d5a3a", C.teal, function (p, x, y, w, h) {
        S("rect", { x: x, y: y + h * 0.55, width: w, height: h * 0.45, fill: "#2c4630" }, p);
        S("circle", { cx: x + w * 0.75, cy: y + h * 0.28, r: 8, fill: "#f5d76e" }, p);
      });
      TX(g, 398, 244, "G(x)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      /* x copy feeding the fake pair */
      var xc = miniImg(g, 348, 268, 100, 62, "#10151b", "#5a6773", null);
      xc.setAttribute("opacity", 0.55);
      S("rect", { x: 348, y: 268, width: 100, height: 62, rx: 6, fill: "none", stroke: "#5a6773",
        "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      var aDrop = sarr(g, 105, 220, 348, 290, "#5a6773", 2);
      /* fake pair bracket -> D -> fake */
      var brk = S("path", { d: "M458 148 h10 v186 h-10", fill: "none", stroke: C.dim, "stroke-width": 2.5 }, g);
      var a3 = arrow(g, 470, 241, 56, C.red, 3);
      var db1 = S("g", {}, g);
      S("rect", { x: 532, y: 206, width: 62, height: 70, rx: 8, fill: "#2b1620", stroke: C.red, "stroke-width": 2.5 }, db1);
      TX(db1, 563, 249, "D", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      var fakeTx = TX(g, 622, 250, "fake", { "font-size": 20, "font-weight": 800, fill: C.red, opacity: 0 });
      /* separator */
      var sep = S("line", { x1: 672, y1: 128, x2: 672, y2: 420, stroke: C.line, "stroke-width": 2,
        "stroke-dasharray": "6 6" }, g);
      /* real side: y on top, x below, bracket -> D -> real */
      miniImg(g, 700, 150, 100, 70, "#3d5a3a", "#2dd4a7", function (p, x, y, w, h) {
        S("rect", { x: x, y: y + h * 0.55, width: w, height: h * 0.45, fill: "#2c4630" }, p);
        S("circle", { cx: x + w * 0.75, cy: y + h * 0.28, r: 8, fill: "#f5d76e" }, p);
      });
      TX(g, 750, 244, "y  (real photo)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var xc2 = miniImg(g, 700, 268, 100, 62, "#10151b", "#5a6773", null);
      xc2.setAttribute("opacity", 0.55);
      S("rect", { x: 700, y: 268, width: 100, height: 62, rx: 6, fill: "none", stroke: "#5a6773",
        "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      var brk2 = S("path", { d: "M810 148 h10 v186 h-10", fill: "none", stroke: C.dim, "stroke-width": 2.5 }, g);
      var a4 = arrow(g, 822, 241, 50, C.teal, 3);
      var db2 = S("g", {}, g);
      S("rect", { x: 878, y: 206, width: 62, height: 70, rx: 8, fill: "#123028", stroke: C.teal, "stroke-width": 2.5 }, db2);
      TX(db2, 909, 249, "D", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var realTx = TX(g, 826, 358, "real", { "font-size": 20, "font-weight": 800, fill: C.teal, opacity: 0 });
      /* objective */
      var obj = S("g", { opacity: 0 }, g);
      panel(obj, 90, 408, 780, 62, { fill: "#121a22" });
      eqLine(obj, 122, 448, [
        { t: "L" }, { t: "cGAN", m: "sub" }, { t: "(G, D) = E" }, { t: "x, y", m: "sub" },
        { t: "[ log D(x, y) ] + E" }, { t: "x, z", m: "sub" },
        { t: "[ log( 1 − D(x, G(x, z)) ) ]" }
      ], { "font-size": 19 });

      return {
        update: function (t) {
          var e1 = ease((t - 0.02) / 0.18);
          a1.grow(e1); gb.setAttribute("opacity", 0.3 + 0.7 * e1);
          var e2 = ease((t - 0.14) / 0.18);
          a2.grow(e2);
          var e3 = ease((t - 0.26) / 0.18);
          aDrop.grow(e3);
          brk.setAttribute("opacity", e3);
          var e4 = ease((t - 0.38) / 0.16);
          a3.grow(e4);
          db1.setAttribute("opacity", 0.25 + 0.75 * e4);
          fakeTx.setAttribute("opacity", ease((t - 0.5) / 0.14));
          var e5 = ease((t - 0.55) / 0.2);
          sep.setAttribute("opacity", e5);
          brk2.setAttribute("opacity", e5);
          a4.grow(ease((t - 0.62) / 0.16));
          db2.setAttribute("opacity", 0.25 + 0.75 * ease((t - 0.62) / 0.16));
          realTx.setAttribute("opacity", ease((t - 0.74) / 0.14));
          obj.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });  /* ================= Scene 3 — L1 vs cGAN vs L1+cGAN ================= */
  step("Same data, three losses: blur vs invention vs the best of both",
    "Final objective L = L_cGAN + λ·L_L1 with λ = 100 — faithfulness plus sharpness.",
    function (g) {
      var defs = S("defs", {}, g);
      var fl = S("filter", { id: "pwaPxB", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
      S("feGaussianBlur", { stdDeviation: 3.2 }, fl);

      /* one stylized street scene; variant: "l1" | "cgan" | "combo" */
      function scene(p, x, y, w, h, variant) {
        var blur = variant === "l1";
        var grp = S("g", { filter: blur ? "url(#pwaPxB)" : null }, p);
        var sky = variant === "cgan" ? "#5a2a55" : variant === "l1" ? "#5c626b" : "#4a5a74";
        var road = variant === "l1" ? "#4a4e55" : "#3a3f46";
        S("rect", { x: x, y: y, width: w, height: h, fill: sky }, grp);
        /* three buildings */
        var bCols = variant === "l1" ? ["#6b6f76", "#5f6369", "#71757c"] : ["#a5704a", "#b5825a", "#96653f"];
        for (var i = 0; i < 3; i++) {
          S("rect", { x: x + 8 + i * (w - 16) / 3, y: y + h * 0.12, width: (w - 28) / 3, height: h * 0.5,
            fill: bCols[i] }, grp);
          S("rect", { x: x + 14 + i * (w - 16) / 3, y: y + h * 0.2, width: (w - 40) / 3, height: h * 0.16,
            fill: variant === "l1" ? "#8a8e95" : "#d8c9a8" }, grp);
        }
        /* road */
        S("rect", { x: x, y: y + h * 0.62, width: w, height: h * 0.38, fill: road }, grp);
        S("line", { x1: x + w * 0.1, y1: y + h * 0.82, x2: x + w * 0.9, y2: y + h * 0.82,
          stroke: variant === "l1" ? "#7a7e85" : "#d8c9a8", "stroke-width": 2, "stroke-dasharray": "10 8" }, grp);
        /* car */
        S("rect", { x: x + w * 0.3, y: y + h * 0.6, width: w * 0.34, height: h * 0.16, rx: 5,
          fill: variant === "l1" ? "#82868d" : "#c8ccd2" }, grp);
        S("circle", { cx: x + w * 0.38, cy: y + h * 0.78, r: h * 0.05, fill: "#22262c" }, grp);
        S("circle", { cx: x + w * 0.58, cy: y + h * 0.78, r: h * 0.05, fill: "#22262c" }, grp);
        if (variant === "cgan") {
          /* artifacts: hallucinated objects, wrong colors */
          S("rect", { x: x + w * 0.06, y: y + h * 0.66, width: w * 0.1, height: h * 0.1, fill: "#f4587a" }, grp);
          S("circle", { cx: x + w * 0.78, cy: y + h * 0.3, r: 6, fill: "#2dd4a7" }, grp);
          S("rect", { x: x + w * 0.6, y: y + h * 0.68, width: w * 0.07, height: h * 0.07, fill: "#5aa7f0" }, grp);
          S("rect", { x: x + w * 0.88, y: y + h * 0.74, width: w * 0.06, height: h * 0.09, fill: "#f5a623" }, grp);
        }
        return grp;
      }

      var cols = [
        { t: "L1 loss", c: C.sub, tag: "blurry, desaturated", v: "l1" },
        { t: "cGAN loss", c: C.red, tag: "sharp, but hallucinates", v: "cgan" },
        { t: "L1 + cGAN", c: C.teal, tag: "sharp AND faithful", v: "combo" }
      ];
      var PW = 272, PH = 190, GX0 = 52, GY0 = 132, GAP = 36;
      var cells = [];
      for (var i = 0; i < 3; i++) {
        var px = GX0 + i * (PW + GAP);
        var pl = panel(g, px, GY0, PW, PH + 66, {});
        var hdr = TX(pl, px + PW / 2, GY0 + 28, cols[i].t, { "font-size": 17, "font-weight": 800,
          "text-anchor": "middle", fill: cols[i].c });
        var img = scene(pl, px + 16, GY0 + 42, PW - 32, PH - 30, cols[i].v);
        S("rect", { x: px + 16, y: GY0 + 42, width: PW - 32, height: PH - 30, rx: 6, fill: "none",
          stroke: cols[i].c, "stroke-width": 2 }, pl);
        var tag = TX(pl, px + PW / 2, GY0 + PH + 48, cols[i].tag, { "font-size": 15,
          "text-anchor": "middle", fill: C.sub, opacity: 0 });
        cells.push({ img: img, tag: tag });
      }
      var win = TX(g, 480, 452, "FCN-score on Cityscapes:  L1 0.42   →   cGAN 0.57   →   L1+cGAN 0.66   (Table 1)",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });

      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease((t - 0.05 - i * 0.16) / 0.22);
            cells[i].img.setAttribute("opacity", e);
            cells[i].tag.setAttribute("opacity", ease((t - 0.18 - i * 0.16) / 0.18));
          }
          win.setAttribute("opacity", ease((t - 0.68) / 0.2));
        }
      };
    });

  /* ================= Scene 4 — U-Net skip connections ================= */
  step("U-Net: skip connections shortcut the bottleneck",
    "Encoder layer i feeds decoder layer n−i — low-level structure survives the whole net.",
    function (g) {
      /* encoder stack (left), bottleneck (mid), decoder stack (right) */
      var encX = 130, decX = 640, topY = 130, gap = 20;
      var heights = [200, 160, 120, 80];  /* mirrored: encoder tall→short */
      var bw = 46;
      var enc = [], dec = [];
      TX(g, encX + 60, 116, "encoder (downsampling)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, decX + 60, 116, "decoder (upsampling)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      for (var i = 0; i < 4; i++) {
        var eh = heights[i];
        var ey = topY + 90 + (200 - eh) / 2;
        enc.push(S("rect", { x: encX + i * 60, y: ey, width: bw, height: eh, rx: 6,
          fill: "#1b2a3d", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
        var dh = heights[3 - i];
        var dy = topY + 90 + (200 - dh) / 2;
        dec.push(S("rect", { x: decX + i * 60, y: dy, width: bw, height: dh, rx: 6,
          fill: "#132b24", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }
      /* bottleneck */
      var bn = S("rect", { x: 430, y: topY + 150, width: 90, height: 80, rx: 8,
        fill: "#241d2e", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var bnTx = TX(g, 475, 326, "bottleneck", { "font-size": 13.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      /* input/output arrows */
      var ai = arrow(g, 50, topY + 190, 70, C.sub, 3);
      TX(g, 46, topY + 172, "x", { "font-size": 20, "font-style": "italic", fill: C.sub });
      var ao = arrow(g, 872, topY + 190, 44, C.sub, 3);
      TX(g, 894, topY + 172, "y", { "font-size": 20, "font-style": "italic", fill: C.sub });
      /* skip connections: dotted curves from encoder i to decoder mirrored layer,
         endpoints touching the bar tops (both bars of a pair have the same height) */
      var skips = [];
      for (var j = 0; j < 4; j++) {
        var x1 = encX + j * 60 + bw / 2;
        var x2 = decX + (3 - j) * 60 + bw / 2;
        var yTop = topY + 90 + (200 - heights[j]) / 2;
        var cy = yTop - 50 - (3 - j) * 12;
        var sk = S("path", {
          d: "M" + x1 + " " + yTop + " C " + x1 + " " + cy + " " + x2 + " " + cy + " " + x2 + " " + yTop,
          fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0
        }, g);
        skips.push(sk);
      }
      var skipTx = TX(g, 480, 470, "", {});
      var note = TX(g, 480, 452, "Without skips, all information must pass through the bottleneck — detail is lost.",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 478, "With skips (U-Net): FCN-score 0.55 vs 0.29 for encoder-decoder, same loss (Table 2).",
        { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });
      /* label skipTx hidden */
      skipTx.textContent = "";

      return {
        update: function (t) {
          var e0 = ease(t / 0.14);
          ai.grow(e0); ao.grow(e0);
          for (var i = 0; i < 4; i++) {
            enc[i].setAttribute("opacity", ease((t - 0.08 - i * 0.05) / 0.14));
            dec[i].setAttribute("opacity", ease((t - 0.16 - i * 0.05) / 0.14));
          }
          bn.setAttribute("opacity", ease((t - 0.3) / 0.12));
          bnTx.setAttribute("opacity", ease((t - 0.3) / 0.12));
          for (var j = 0; j < 4; j++)
            skips[j].setAttribute("opacity", ease((t - 0.42 - j * 0.08) / 0.14));
          note.setAttribute("opacity", ease((t - 0.55) / 0.16) * (1 - ease((t - 0.8) / 0.15)));
          note2.setAttribute("opacity", ease((t - 0.82) / 0.18));
        }
      };
    });  /* ================= Scene 5 — the PatchGAN dial ================= */
  step("The discriminator's receptive field is a sharpness dial",
    "1×1 fixes color only; 16×16 tiles; 286×286 judges blur. 70×70 patches win.",
    function (g) {
      /* left: stylized 256x256-ish street image with a receptive-field square */
      var IX = 100, IY = 130, IS = 300;
      var img = S("g", {}, g);
      S("rect", { x: IX, y: IY, width: IS, height: IS, rx: 8, fill: "#3f4f68", stroke: C.line, "stroke-width": 2 }, img);
      S("rect", { x: IX, y: IY + IS * 0.55, width: IS, height: IS * 0.45, fill: "#3a3f46" }, img);
      for (var b = 0; b < 3; b++) {
        S("rect", { x: IX + 14 + b * (IS - 28) / 3, y: IY + 18, width: (IS - 46) / 3, height: IS * 0.42,
          fill: ["#a5704a", "#b5825a", "#96653f"][b] }, img);
        S("rect", { x: IX + 22 + b * (IS - 28) / 3, y: IY + 30, width: (IS - 62) / 3, height: IS * 0.14,
          fill: "#d8c9a8" }, img);
      }
      S("line", { x1: IX + 30, y1: IY + IS * 0.8, x2: IX + IS - 30, y2: IY + IS * 0.8,
        stroke: "#d8c9a8", "stroke-width": 2.5, "stroke-dasharray": "12 9" }, img);
      TX(g, IX + IS / 2, IY + IS + 26, "Cityscapes input (256×256)", { "font-size": 14.5, "text-anchor": "middle", fill: C.dim });
      /* receptive-field square */
      var rf = S("rect", { x: IX, y: IY, width: 4, height: 4, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var rfTx = TX(g, IX + IS / 2, IY - 12, "", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      /* right: the four settings */
      var opts = [
        { t: "1×1  PixelGAN", s: "0.39", d: "only color distribution" },
        { t: "16×16 PatchGAN", s: "0.65", d: "sharp, but tiling artifacts" },
        { t: "70×70 PatchGAN", s: "0.66", d: "sharp at every scale — best" },
        { t: "286×286 ImageGAN", s: "0.42", d: "judges the whole image: blurs" }
      ];
      var rows = [];
      for (var i = 0; i < 4; i++) {
        var ry = 130 + i * 78;
        var rp = panel(g, 470, ry, 420, 64, {});
        var hl = S("rect", { x: 470, y: ry, width: 420, height: 64, rx: 10, fill: "none",
          stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
        var lt = TX(rp, 490, ry + 27, opts[i].t, { "font-size": 17, "font-weight": 700, fill: C.ink });
        var ld = TX(rp, 490, ry + 50, opts[i].d, { "font-size": 13.5, fill: C.dim });
        var sc = TX(rp, 870, ry + 40, opts[i].s, { "font-size": 21, "font-weight": 800, "text-anchor": "end",
          fill: i === 2 ? C.teal : C.sub });
        rows.push(hl);
      }
      TX(g, 680, 462, "FCN-score (Table 3), discriminator receptive field", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* phases: [start, sizePx on image, row, rf label] */
      var ph = [[0.05, 3, 0, "1×1"], [0.3, 18, 1, "16×16"], [0.55, 76, 2, "70×70"], [0.82, IS - 4, 3, "286×286"]];
      var sizes = [3, 18, 76, IS - 4];
      return {
        update: function (t) {
          /* pick current phase */
          var k = 0;
          for (var i = 0; i < 4; i++) if (t >= ph[i][0]) k = i;
          var prev = Math.max(0, k - 1);
          var e = ease((t - ph[k][0]) / 0.08);
          var sz = lerp(sizes[prev], sizes[k], e);
          var cx = IX + IS / 2, cy = IY + IS / 2;
          rf.setAttribute("x", cx - sz / 2); rf.setAttribute("y", cy - sz / 2);
          rf.setAttribute("width", Math.max(3, sz)); rf.setAttribute("height", Math.max(3, sz));
          rfTx.textContent = "D sees " + ph[k][3];
          for (var r = 0; r < 4; r++)
            rows[r].setAttribute("opacity", r === k ? 1 : (t > ph[0][0] ? 0 : 0));
        }
      };
    });

  /* ================= Scene 6 — headline result ================= */
  step("Best of both: L1+cGAN scores 0.66 vs 0.42 for L1 alone",
    "Cityscapes labels→photos (Table 1). The GAN term adds structure; L1 adds fidelity.",
    function (g) {
      TX(g, 480, 128, "FCN-score — higher is better (Table 1)", { "font-size": 17, "text-anchor": "middle",
        fill: C.sub, "font-weight": 700 });
      var names = ["GAN", "L1", "cGAN", "L1+GAN", "L1+cGAN", "Ground truth"];
      var vals = [0.22, 0.42, 0.57, 0.64, 0.66, 0.80];
      var cols = [C.dim, C.sub, C.blue, C.orange, C.teal, "#5a6773"];
      var ybase = 430, scale = 330, bw = 84, gap = 52, x0 = 116;
      var bars = [], vts = [], nts = [];
      for (var i = 0; i < 6; i++) {
        var bx = x0 + i * (bw + gap);
        bars.push(S("rect", { x: bx, y: ybase, width: bw, height: 0, rx: 5, fill: cols[i],
          stroke: i === 4 ? C.teal : "none", "stroke-width": i === 4 ? 2.5 : 0 }, g));
        vts.push(TX(g, bx + bw / 2, ybase - vals[i] * scale - 10, vals[i].toFixed(2),
          { "font-size": 17, "text-anchor": "middle", fill: i === 4 ? C.teal : C.sub,
            "font-weight": i === 4 ? 800 : 400, opacity: 0 }));
        nts.push(TX(g, bx + bw / 2, ybase + 26, names[i], { "font-size": 14.5, "text-anchor": "middle",
          fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 800 : 400 }));
      }
      var take = TX(g, 480, 478, "Sharp where L1 blurs, faithful where cGAN invents — the two losses fix each other.",
        { "font-size": 16.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var e = ease((t - 0.06 - i * 0.1) / 0.24);
            var h = vals[i] * scale * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", ybase - h);
            vts[i].setAttribute("opacity", e);
            vts[i].setAttribute("y", ybase - vals[i] * scale * e - 10);
          }
          take.setAttribute("opacity", ease((t - 0.78) / 0.2));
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
    TX(svg, 40, 54, "Image-to-Image Translation (CVPR 2017)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "pix2pix: a conditional GAN with a U-Net generator and a patch discriminator maps any image to any image", { "font-size": 17, fill: C.sub });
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