/* texturebias-iclr2019 — animated explainer for Geirhos, Rubisch, Michaelis,
 * Bethge, Wichmann, Brendel, ICLR 2019, "ImageNet-trained CNNs are biased
 * towards texture; increasing shape bias improves accuracy and robustness"
 * (arXiv 1811.12231).
 * Scenes: 1 the cue-conflict teaser; 2 reduced cues, humans vs CNNs;
 * 3 the cue-conflict vote; 4 building SIN with AdaIN; 5 the bias flip;
 * 6 headline: corruption robustness (mCE).
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  function makeCounters(parent, defs) {
    var g = S("g", {}, parent);
    var bigs = defs.map(function (d) {
      var t = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
      TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return t;
    });
    return {
      set: function (vals) { bigs.forEach(function (b, i) { b.textContent = vals[i]; }); },
      hide: function (v) { bigs[v].textContent = ""; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ SCENE 1: the cue-conflict teaser ============ */
  step("A texture patch, a cat photo, and a cat painted in elephant skin — the same ResNet-50 votes texture twice.",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      function wrinkles(g, gx, gy, w, h, col) {
        for (var i = 0; i < 5; i++) {
          var y0 = gy + 12 + i * (h - 24) / 4;
          var p = [];
          for (var x = 0; x <= w; x += 8) p.push((gx + x) + "," + (y0 + 6 * Math.sin(x / 13 + i * 1.7)));
          S("polyline", { points: p.join(" "), fill: "none", stroke: col, "stroke-width": 2, opacity: 0.85 }, g);
        }
      }
      function cat(g, gx, gy, col, stroke) {
        S("ellipse", { cx: gx + 60, cy: gy + 78, rx: 52, ry: 30, fill: col, stroke: stroke, "stroke-width": 2 }, g);
        S("circle", { cx: gx + 108, cy: gy + 46, r: 22, fill: col, stroke: stroke, "stroke-width": 2 }, g);
        S("path", { d: "M" + (gx + 94) + " " + (gy + 30) + " L" + (gx + 98) + " " + (gy + 12) + " L" + (gx + 108) + " " + (gy + 26) + " Z", fill: col, stroke: stroke, "stroke-width": 2 }, g);
        S("path", { d: "M" + (gx + 112) + " " + (gy + 26) + " L" + (gx + 120) + " " + (gy + 10) + " L" + (gx + 126) + " " + (gy + 28) + " Z", fill: col, stroke: stroke, "stroke-width": 2 }, g);
        S("path", { d: "M" + (gx + 10) + " " + (gy + 80) + " Q" + (gx - 14) + " " + (gy + 40) + " " + (gx + 6) + " " + (gy + 24), fill: "none", stroke: stroke, "stroke-width": 4 }, g);
      }
      var cards = [
        { x: 70, t: "(a) texture image", pred: "81.4%  Indian elephant", cue: "only texture cues" },
        { x: 370, t: "(b) content image", pred: "71.1%  tabby cat", cue: "shape + texture" },
        { x: 670, t: "(c) cue conflict", pred: "63.9%  Indian elephant", cue: "shape cat, texture skin" }
      ];
      var groups = cards.map(function (cd) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 120, width: 220, height: 190, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, grp);
        TX(grp, cd.x + 110, 108, cd.t, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (cd.x === 70) {
          S("rect", { x: cd.x + 30, y: 140, width: 160, height: 150, rx: 6, fill: C.grey }, grp);
          wrinkles(grp, cd.x + 34, 146, 152, 138, "#141b23");
        } else if (cd.x === 370) {
          cat(grp, cd.x + 40, 150, C.orange, C.orange);
        } else {
          cat(grp, cd.x + 40, 150, C.grey, "#8a94a3");
          wrinkles(grp, cd.x + 34, 168, 140, 84, "#141b23");
        }
        TX(grp, cd.x + 110, 340, cd.pred, { "font-size": 17, fill: cd.x === 370 ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, cd.x + 110, 366, cd.cue, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        return grp;
      });
      var note = TX(g, 480, 442, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "Shape says cat; texture says elephant. The ImageNet-trained ResNet-50 votes with the texture.";
      return {
        update: function (t) {
          groups.forEach(function (gr, i) { gr.setAttribute("opacity", fade(t, i * 0.16, 0.14 + i * 0.16)); });
          note.setAttribute("opacity", fade(t, 0.62, 0.82));
        }
      };
    });

  /* ============ SCENE 2: reduced cues, humans vs CNNs ============ */
  step("Remove texture (silhouette, edges) and the CNNs collapse while humans barely notice.",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      var lg1 = S("rect", { x: 330, y: 108, width: 16, height: 16, rx: 3, fill: C.red, opacity: 0 }, g);
      var lg1t = TX(g, 352, 121, "ResNet-50 (ImageNet-trained)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var lg2 = S("rect", { x: 600, y: 108, width: 16, height: 16, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lg2t = TX(g, 622, 121, "humans", { "font-size": 15, fill: C.sub, opacity: 0 });
      var sets = [["original", 100, 99], ["grayscale", 100, 98], ["silhouette", 54, 75], ["edges", 18, 87], ["texture", 100, 90]];
      var els = [];
      sets.forEach(function (s, i) {
        var x0 = 120 + i * 150;
        var b1 = S("rect", { x: x0, y: 400, width: 44, height: 0, rx: 4, fill: C.red, opacity: 0 }, g);
        var b2 = S("rect", { x: x0 + 50, y: 400, width: 44, height: 0, rx: 4, fill: C.teal, opacity: 0 }, g);
        var t1 = TX(g, x0 + 22, 400 - s[1] * 2.6 - 8, String(s[1]), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var t2 = TX(g, x0 + 72, 400 - s[2] * 2.6 - 8, String(s[2]), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var xl = TX(g, x0 + 47, 426, s[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        els.push({ b1: b1, b2: b2, t1: t1, t2: t2, xl: xl, v1: s[1], v2: s[2] });
      });
      S("line", { x1: 100, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 480, 466, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      note.textContent = "Silhouette / edges: CNNs 18–54%, humans 75–87% (Figure 2). Texture-free images break the shortcut.";
      return {
        update: function (t) {
          var fl = fade(t, 0, 0.1);
          [lg1, lg1t, lg2, lg2t].forEach(function (e) { e.setAttribute("opacity", fl); });
          els.forEach(function (e, i) {
            var fb = fade(t, 0.08 + i * 0.1, 0.2 + i * 0.1);
            e.b1.setAttribute("opacity", fb); e.b2.setAttribute("opacity", fb);
            e.b1.setAttribute("height", e.v1 * 2.6 * fb);
            e.b1.setAttribute("y", 400 - e.v1 * 2.6 * fb);
            e.b2.setAttribute("height", e.v2 * 2.6 * fb);
            e.b2.setAttribute("y", 400 - e.v2 * 2.6 * fb);
            e.t1.setAttribute("opacity", fade(t, 0.16 + i * 0.1, 0.26 + i * 0.1));
            e.t2.setAttribute("opacity", fade(t, 0.16 + i * 0.1, 0.26 + i * 0.1));
            e.xl.setAttribute("opacity", fb);
          });
          note.setAttribute("opacity", fade(t, 0.72, 0.9));
        }
      };
    });

  /* ============ SCENE 3: the cue-conflict vote ============ */
  step("Forced choice on 1,280 conflict images: humans answer with shape 95.9% of the time; every CNN answers with texture.",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      TX(g, 150, 150, "axis: which cue the answer follows", { "font-size": 14, fill: C.dim });
      S("line", { x1: 300, y1: 170, x2: 860, y2: 170, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 300, 190, "0%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 860, 190, "100%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        { lab: "humans (shape)", v: 95.9, c: C.teal, y: 220, h: 30 },
        { lab: "ResNet-50 (texture)", v: 77.9, c: C.red, y: 268, h: 30 },
        { lab: "VGG-16 (texture)", v: 82.8, c: C.red, y: 316, h: 20 },
        { lab: "GoogLeNet (texture)", v: 68.8, c: C.red, y: 348, h: 20 },
        { lab: "AlexNet (texture)", v: 57.1, c: C.red, y: 380, h: 20 }
      ];
      var els = rows.map(function (r) {
        var lab = TX(g, 288, r.y + r.h / 2 + 5, r.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 });
        var bar = S("rect", { x: 300, y: r.y, width: 0, height: r.h, rx: 4, fill: r.c, opacity: 0 }, g);
        var val = TX(g, 300 + r.v * 5.6 + 10, r.y + r.h / 2 + 5, r.v + "%", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
        return { lab: lab, bar: bar, val: val, v: r.v };
      });
      var note = TX(g, 480, 452, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      note.textContent = "Neutral instructions, 97 observers, 48,560 trials — the texture bias is not an instruction artifact.";
      return {
        update: function (t) {
          els.forEach(function (e, i) {
            var fb = fade(t, 0.08 + i * 0.12, 0.2 + i * 0.12);
            e.lab.setAttribute("opacity", fb);
            e.bar.setAttribute("opacity", fb);
            e.bar.setAttribute("width", e.v * 5.6 * fb);
            e.val.setAttribute("opacity", fade(t, 0.16 + i * 0.12, 0.28 + i * 0.12));
            e.val.setAttribute("x", 300 + e.v * 5.6 * fb + 10);
          });
          note.setAttribute("opacity", fade(t, 0.76, 0.92));
        }
      };
    });

  /* ============ SCENE 4: building SIN with AdaIN ============ */
  step("Stylized-ImageNet: match each photo's channel means and std-devs to a painting's — texture is replaced, shape survives.",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      var eq = TX(g, 480, 140, "AdaIN(h_c, (μ_s, σ_s))  =  σ_s · (h_c − μ_c) / σ_c  +  μ_s",
        { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var bC = box(g, 70, 220, 180, 74, ["photo h_c", "shape + its texture"], C.blue);
      var bS = box(g, 70, 356, 180, 74, ["painting", "μ_s, σ_s style stats"], C.purple);
      var bN = box(g, 390, 288, 200, 74, ["AdaIN", "match μ, σ per channel"], C.teal);
      var bO = box(g, 700, 281, 190, 88, ["SIN image", "shape kept,", "texture repainted"], C.orange);
      var a1 = arrow(g, 250, 257, 390, 312, C.blue);
      var a2 = arrow(g, 250, 393, 390, 338, C.purple);
      var a3 = arrow(g, 590, 325, 700, 325, C.orange);
      var note = TX(g, 480, 468, "", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      note.textContent = "Styles sampled from 79,434 Painters-by-Numbers works, α = 1.0, each image stylized exactly once.";
      return {
        update: function (t) {
          eq.setAttribute("opacity", fade(t, 0.02, 0.16));
          var f1 = fade(t, 0.14, 0.3);
          bC.forEach(function (e) { e.setAttribute("opacity", f1); });
          a1.setAttribute("opacity", fade(t, 0.26, 0.4));
          var f2 = fade(t, 0.34, 0.5);
          bS.forEach(function (e) { e.setAttribute("opacity", f2); });
          a2.setAttribute("opacity", fade(t, 0.46, 0.6));
          var f3 = fade(t, 0.54, 0.7);
          bN.forEach(function (e) { e.setAttribute("opacity", f3); });
          a3.setAttribute("opacity", fade(t, 0.66, 0.78));
          var f4 = fade(t, 0.74, 0.88);
          bO.forEach(function (e) { e.setAttribute("opacity", f4); });
          note.setAttribute("opacity", fade(t, 0.84, 0.96));
        }
      };
    });

  /* ============ SCENE 5: the bias flip ============ */
  step("Same architecture, same test images: training on SIN moves ResNet-50 from the texture end to almost human-level shape bias.",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      var axT = TX(g, 480, 150, "share of cue-conflict answers driven by SHAPE", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ax = S("line", { x1: 160, y1: 300, x2: 840, y2: 300, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var lT = TX(g, 160, 330, "texture", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var lS = TX(g, 840, 330, "shape", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l0 = TX(g, 160, 284, "0%", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l5 = TX(g, 500, 284, "50%", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 840, 284, "100%", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var marks = [
        { v: 95.9, c: C.teal, lab: "humans 95.9%", ly: 210, shape: "circle" },
        { v: 22.1, c: C.grey, lab: "ResNet-50 on IN 22.1%", ly: 244, shape: "rect" },
        { v: 81.0, c: C.orange, lab: "ResNet-50 on SIN 81%", ly: 278, shape: "rect" }
      ];
      var els = marks.map(function (m) {
        var x = 160 + m.v * 6.8;
        var mk = m.shape === "circle"
          ? S("circle", { cx: x, cy: 300, r: 9, fill: m.c, opacity: 0 }, g)
          : S("rect", { x: x - 8, y: 292, width: 16, height: 16, rx: 3, fill: m.c, opacity: 0 }, g);
        var lb = TX(g, x, m.ly, m.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var st = S("line", { x1: x, y1: m.ly + 8, x2: x, y2: 290, stroke: m.c, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, g);
        return { mk: mk, lb: lb, st: st };
      });
      var ar = arrow(g, 340, 380, 660, 380, C.orange);
      var arT = TX(g, 500, 406, "SIN training: +59 points of shape bias", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var note = TX(g, 480, 460, "", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      note.textContent = "Humans sit at 95.9% shape; ImageNet-trained ResNet-50 sits at 22.1% — texture, not shape.";
      return {
        update: function (t) {
          var fa = fade(t, 0, 0.14);
          [axT, ax, lT, lS, l0, l5, l1].forEach(function (e) { e.setAttribute("opacity", fa); });
          els.forEach(function (e, i) {
            var fb = fade(t, 0.14 + i * 0.14, 0.28 + i * 0.14);
            e.mk.setAttribute("opacity", fb);
            e.lb.setAttribute("opacity", fb);
            e.st.setAttribute("opacity", fb);
          });
          ar.setAttribute("opacity", fade(t, 0.6, 0.74));
          arT.setAttribute("opacity", fade(t, 0.66, 0.8));
          note.setAttribute("opacity", fade(t, 0.8, 0.94));
        }
      };
    });

  /* ============ SCENE 6: headline — corruption robustness ============ */
  step("Headline result: training jointly on SIN and IN cuts mean corruption error from 76.7 to 69.3 (ImageNet-C).",
    "Geirhos et al. — ICLR 2019",
    function (g) {
      var defs = [
        { x: 150, v: 76.7, c: C.red, lab: "IN" },
        { x: 330, v: 69.3, c: C.teal, lab: "SIN + IN" },
        { x: 510, v: 74.5, c: C.grey, lab: "SIN + IN + ft" }
      ];
      var bars = defs.map(function (d) {
        var h = (d.v - 40) * 6.5;
        return {
          r: S("rect", { x: d.x, y: 400, width: 90, height: 0, rx: 5, fill: d.c, opacity: 0 }, g),
          t: TX(g, d.x + 45, 400 - h - 10, d.v.toFixed(1), { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800, opacity: 0 }),
          xl: TX(g, d.x + 45, 428, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
          h: h
        };
      });
      S("line", { x1: 110, y1: 400, x2: 640, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var fn = TX(g, 40, 466, "ImageNet-C mean corruption error (lower = better); blur corruptions stay hard (Table 5).",
        { "font-size": 14, fill: C.dim, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 790, c: C.teal, label: "mCE: 76.7 → 69.3" }
      ]);
      counters.hide(0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var fb = fade(t, 0.06 + i * 0.12, 0.2 + i * 0.12);
            b.r.setAttribute("opacity", fb);
            b.r.setAttribute("height", b.h * fb);
            b.r.setAttribute("y", 400 - b.h * fb);
            b.t.setAttribute("opacity", fade(t, 0.14 + i * 0.12, 0.26 + i * 0.12));
            b.xl.setAttribute("opacity", fb);
          });
          fn.setAttribute("opacity", fade(t, 0.5, 0.64));
          if (t >= 0.66) counters.set(["76.7 → 69.3"]);
          else counters.hide(0);
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Texture vs shape bias", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Geirhos et al., ICLR 2019 — ImageNet-trained CNNs see texture; repaint the texture in paint and they see shape",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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