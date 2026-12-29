/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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
  /* ---------- scene 1: the problem - depth shift breaks the source classifier ---------- */
  step("A classifier trained on labeled RGB photos collapses on depth images: color and texture cues vanish, so pillow accuracy is 0.587 but overall accuracy is only 0.139.",
    "Domain shift: the same 19 NYU rooms, photographed by two different sensors.",
    function (g) {
      var pL = panel(g, 40, 105, 400, 250, { title: "Source: labeled RGB", tcolor: C.blue });
      var pR = panel(g, 520, 105, 400, 250, { title: "Target: unlabeled depth (HHA)", tcolor: C.orange });
      function room(p, x, y, fill, stroke) {
        S("rect", { x: x, y: y, width: 150, height: 110, rx: 6, fill: fill, stroke: stroke, "stroke-width": 1.5 }, p);
        S("rect", { x: x + 18, y: y + 58, width: 64, height: 34, rx: 8, fill: stroke }, p);
        S("rect", { x: x + 98, y: y + 30, width: 34, height: 62, rx: 4, fill: "none", stroke: stroke, "stroke-width": 1.5 }, p);
        S("line", { x1: x + 98, y1: y + 62, x2: x + 132, y2: y + 62, stroke: stroke, "stroke-width": 1.5 }, p);
      }
      room(pL, 70, 150, "#1b2735", C.blue);
      room(pL, 250, 150, "#1b2735", "#3d5a80");
      TX(pL, 70, 292, "RGB pixels carry color and texture.", { "font-size": 14, fill: C.sub });
      TX(pL, 70, 314, "2,186 labeled crops train the source model.", { "font-size": 14, fill: C.dim });
      room(pR, 550, 150, "#141a21", "#5a6673");
      room(pR, 730, 150, "#141a21", "#49525c");
      TX(pR, 550, 292, "Depth maps keep shape, lose appearance.", { "font-size": 14, fill: C.sub });
      TX(pR, 550, 314, "2,401 unlabeled crops for adaptation.", { "font-size": 14, fill: C.dim });
      var ar = arrow(g, 452, 230, 58, C.teal, 3);
      TX(g, 452, 212, "shift", { "font-size": 13, fill: C.dim });
      var t1 = TX(g, 60, 400, "Source-only on depth: pillow 0.587, overall 0.139 - predictions collapse onto a few classes.", { "font-size": 16, fill: C.red, opacity: 0 });
      var t2 = TX(g, 60, 432, "ADDA trains an untied target encoder so depth features land in the RGB feature space.", { "font-size": 16, fill: C.teal, opacity: 0 });
      return {
        update: function (e) {
          ar.grow(clamp(e * 2, 0, 1));
          t1.setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
        }
      };
    });

  /* ---------- scene 2: the design space - three slots ---------- */
  step("Every adversarial domain-adaptation method is three choices: base model, weight sharing, and adversarial loss. ADDA picks discriminative, unshared, GAN.",
    "Table 1 of the paper: prior methods and ADDA in one design space.",
    function (g) {
      var cols = [
        { x: 60, w: 210, t: "Method" },
        { x: 290, w: 180, t: "Base model" },
        { x: 490, w: 180, t: "Weight sharing" },
        { x: 690, w: 210, t: "Adversarial loss" }
      ];
      var rows = [
        ["Gradient reversal", "discriminative", "shared", "minimax", C.sub],
        ["Domain confusion", "discriminative", "shared", "confusion", C.sub],
        ["CoGAN", "generative", "unshared", "GAN", C.sub],
        ["ADDA", "discriminative", "unshared", "GAN", C.teal]
      ];
      var hl = S("rect", { x: 50, y: 330, width: 860, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var heads = cols.map(function (c) {
        return TX(g, c.x, 150, c.t, { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      });
      S("line", { x1: 50, y1: 164, x2: 910, y2: 164, stroke: C.line }, g);
      var cells = [];
      rows.forEach(function (r, ri) {
        var y = 205 + ri * 52;
        var row = [TX(g, 60, y, r[0], { "font-size": 16, "font-weight": ri === 3 ? 800 : 400, fill: r[4], opacity: 0 })];
        for (var ci = 1; ci < 4; ci++) {
          row.push(TX(g, cols[ci].x, y, r[ci], { "font-size": 15, fill: ri === 3 ? C.teal : C.sub, "font-weight": ri === 3 ? 700 : 400, opacity: 0 }));
        }
        cells.push(row);
      });
      var note = TX(g, 60, 428, "Generative methods synthesize target images; ADDA only moves features.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 60, 450, "Discriminative + unshared keeps the source classifier pristine.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          heads.forEach(function (h, i) { h.setAttribute("opacity", clamp(e * 4 - i * 0.3, 0, 1)); });
          cells.forEach(function (row, ri) {
            row.forEach(function (c, ci) { c.setAttribute("opacity", clamp(e * 3 - ri * 0.5 - ci * 0.12, 0, 1)); });
          });
          hl.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
        }
      };
    });

  /* ---------- scene 3: the three-stage pipeline ---------- */
  step("Stage 1 pretrains the source network on labels. Stage 2 freezes it and plays a GAN game: the target encoder learns to make depth features look like source features. Stage 3 reuses the frozen classifier.",
    "Dashed boxes are frozen - they never receive gradients during adaptation.",
    function (g) {
      function box(p, x, y, w, h, label, color, dash) {
        var a = { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: color, "stroke-width": 1.6 };
        if (dash) a["stroke-dasharray"] = "5 4";
        S("rect", a, p);
        TX(p, x + w / 2, y + h / 2 + 5, label, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      var p1 = panel(g, 40, 110, 270, 250, { title: "1. Pretrain", tcolor: C.blue });
      var p2 = panel(g, 345, 110, 270, 250, { title: "2. Adapt", tcolor: C.teal });
      var p3 = panel(g, 650, 110, 270, 250, { title: "3. Classify", tcolor: C.orange });
      TX(p1, 60, 160, "labeled source images", { "font-size": 13, fill: C.sub });
      box(p1, 75, 175, 130, 40, "encoder S", C.blue);
      box(p1, 75, 245, 130, 40, "classifier S", C.blue);
      sarr(p1, 140, 215, 140, 245, C.sub, 1.6).grow(1);
      TX(p1, 60, 320, "train both on", { "font-size": 13, fill: C.dim });
      TX(p1, 60, 338, "the classification loss", { "font-size": 13, fill: C.dim });
      TX(p2, 365, 160, "copy weights, then freeze", { "font-size": 13, fill: C.dim });
      box(p2, 365, 175, 100, 40, "encoder T", C.teal);
      box(p2, 490, 175, 100, 40, "D", C.red);
      sarr(p2, 465, 195, 490, 195, C.sub, 1.6).grow(1);
      box(p2, 365, 250, 100, 36, "encoder S", C.dim, true);
      box(p2, 490, 250, 100, 36, "clf S", C.dim, true);
      var loop = TX(p2, 365, 320, "alternate:", { "font-size": 13, fill: C.sub });
      TX(p2, 365, 338, "D sharpens; encoder T", { "font-size": 13, fill: C.sub });
      TX(p2, 365, 356, "fools D with flipped labels", { "font-size": 13, fill: C.teal });
      TX(p3, 670, 160, "unlabeled target image", { "font-size": 13, fill: C.sub });
      box(p3, 685, 175, 100, 40, "encoder T", C.teal);
      box(p3, 685, 245, 100, 40, "classifier S", C.dim, true);
      sarr(p3, 735, 215, 735, 245, C.sub, 1.6).grow(1);
      TX(p3, 670, 320, "no target labels,", { "font-size": 13, fill: C.dim });
      TX(p3, 670, 338, "no retraining of S", { "font-size": 13, fill: C.dim });
      var a12 = arrow(g, 312, 235, 30, C.teal, 2.4);
      var a23 = arrow(g, 617, 235, 30, C.orange, 2.4);
      var t = TX(g, 60, 420, "One target training run adapts every class at once: the encoder moves, the classifier stays.", { "font-size": 16, fill: C.ink, opacity: 0 });
      return {
        update: function (e) {
          a12.grow(clamp(e * 3 - 0.6, 0, 1));
          a23.grow(clamp(e * 3 - 1.4, 0, 1));
          t.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    });  /* ---------- scene 4: digit transfer results ---------- */
  step("On the three digit pairs, ADDA posts 0.894, 0.901, and 0.760 - the only method that converges on all three directions.",
    "Table 2 of the paper; bar length is accuracy, CoGAN's third column never converged.",
    function (g) {
      var dirs = [
        { t: "MNIST -> USPS", c: C.blue },
        { t: "USPS -> MNIST", c: C.orange },
        { t: "SVHN -> MNIST", c: C.teal }
      ];
      dirs.forEach(function (d, i) {
        var x = 250 + i * 230;
        S("rect", { x: x, y: 118, width: 14, height: 14, rx: 3, fill: d.c }, g);
        TX(g, x + 22, 130, d.t, { "font-size": 14, fill: C.sub });
      });
      var methods = [
        { n: "Source only", v: [0.752, 0.571, 0.601], col: C.dim },
        { n: "Gradient reversal", v: [0.771, 0.730, 0.739], col: C.sub },
        { n: "Domain confusion", v: [0.791, 0.665, 0.681], col: C.sub },
        { n: "CoGAN", v: [0.912, 0.891, null], col: C.sub },
        { n: "ADDA", v: [0.894, 0.901, 0.760], col: C.teal }
      ];
      var bars = [];
      methods.forEach(function (m, mi) {
        var y = 165 + mi * 58;
        TX(g, 60, y + 26, m.n, { "font-size": 14, "font-weight": mi === 4 ? 800 : 400, fill: mi === 4 ? C.teal : C.sub });
        var set = [];
        m.v.forEach(function (v, di) {
          if (v === null) {
            var nc = TX(g, 258, y + 14 + di * 16, "did not converge", { "font-size": 12, fill: C.red, opacity: 0 });
            set.push({ nc: nc });
            return;
          }
          var w = v * 600;
          var r = S("rect", { x: 250, y: y + di * 16, width: 2, height: 12, rx: 3, fill: dirs[di].c, opacity: mi === 4 ? 1 : 0.75 }, g);
          var vt = TX(g, 250 + w + 8, y + 11 + di * 16, v.toFixed(3), { "font-size": 12, fill: C.ink, opacity: 0 });
          set.push({ r: r, w: w, vt: vt });
        });
        bars.push(set);
      });
      return {
        update: function (e) {
          bars.forEach(function (set, mi) {
            set.forEach(function (b, di) {
              var ee = clamp(e * 2.4 - mi * 0.25 - di * 0.08, 0, 1);
              if (b.nc) { b.nc.setAttribute("opacity", ee); return; }
              b.r.setAttribute("width", Math.max(2, b.w * ease(ee)));
              b.vt.setAttribute("opacity", clamp(ee * 1.4 - 0.5, 0, 1));
            });
          });
        }
      };
    });

  /* ---------- scene 5: NYUD depth results ---------- */
  step("On NYU depth, adaptation lifts the counter class from 0.029 to 0.447 and overall accuracy from 0.139 to 0.211 - while pillow regresses from 0.587 to 0.297.",
    "Table 3 of the paper; the blue bars are the supervised oracle that trains on labeled target data.",
    function (g) {
      var legend = [
        { t: "source only", c: "#49525c" },
        { t: "ADDA", c: C.teal },
        { t: "oracle (train on target)", c: C.blue }
      ];
      legend.forEach(function (l, i) {
        var x = 60 + i * 290;
        S("rect", { x: x, y: 116, width: 14, height: 14, rx: 3, fill: l.c }, g);
        TX(g, x + 22, 128, l.t, { "font-size": 14, fill: C.sub });
      });
      var groups = [
        { n: "counter", v: [0.029, 0.447, 0.573], addaCol: C.teal },
        { n: "pillow", v: [0.587, 0.297, 0.362], addaCol: C.red },
        { n: "overall", v: [0.139, 0.211, 0.468], addaCol: C.teal }
      ];
      var base = 430, bars = [];
      groups.forEach(function (gp, gi) {
        var cx = 200 + gi * 280;
        var set = [];
        gp.v.forEach(function (v, bi) {
          var col = bi === 0 ? "#49525c" : (bi === 1 ? gp.addaCol : C.blue);
          var h = v * 460;
          var x = cx - 96 + bi * 68;
          var r = S("rect", { x: x, y: base - 2, width: 56, height: 2, rx: 4, fill: col, opacity: bi === 2 ? 0.55 : 1 }, g);
          var vt = TX(g, x + 28, base - h - 8, String(v), { "font-size": 13, "font-weight": 700, fill: bi === 1 ? col : C.ink, "text-anchor": "middle", opacity: 0 });
          set.push({ r: r, h: h, base: base, vt: vt });
        });
        TX(g, cx, 448, gp.n, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        bars.push(set);
      });
      S("line", { x1: 60, y1: 430, x2: 900, y2: 430, stroke: C.line }, g);
      var note = TX(g, 60, 478, "Pillow is the one regression: alignment spreads predictions away from it, and three classes stay unrecoverable.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          bars.forEach(function (set, gi) {
            set.forEach(function (b, bi) {
              var ee = ease(clamp(e * 2.2 - gi * 0.2 - bi * 0.1, 0, 1));
              b.r.setAttribute("height", Math.max(2, b.h * ee));
              b.r.setAttribute("y", b.base - Math.max(2, b.h * ee));
              b.vt.setAttribute("opacity", clamp(ee * 1.5 - 0.6, 0, 1));
            });
          });
          note.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("ADDA reduces adversarial domain adaptation to one recipe: pretrain on source, fool the discriminator with an untied target encoder, then reuse the source classifier.",
    "Tzeng, Hoffman, Saenko, Darrell - CVPR 2017.",
    function (g) {
      var head = TX(g, 480, 160, "Pretrain. Fool the discriminator. Reuse the classifier.", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tiles = [
        { x: 60, t: "Three slots", col: C.teal, lines: ["discriminative base model", "unshared target weights", "GAN loss, flipped labels"] },
        { x: 350, t: "Digits", col: C.blue, lines: ["0.901 USPS -> MNIST", "0.760 SVHN -> MNIST", "CoGAN never converged there"] },
        { x: 640, t: "Depth", col: C.orange, lines: ["counter 0.029 -> 0.447", "overall 0.139 -> 0.211", "without a single target label"] }
      ];
      var tg = tiles.map(function (tl) {
        var p = panel(g, tl.x, 210, 260, 220, { title: tl.t, tcolor: tl.col });
        var lines = tl.lines.map(function (s, i) {
          return TX(p, tl.x + 20, 265 + i * 44, s, { "font-size": 14, fill: C.sub, opacity: 0 });
        });
        return { p: p, lines: lines };
      });
      return {
        update: function (e) {
          head.setAttribute("opacity", clamp(e * 3, 0, 1));
          tg.forEach(function (t, i) {
            var ee = clamp(e * 2.4 - 0.4 - i * 0.35, 0, 1);
            t.p.setAttribute("opacity", 0.25 + 0.75 * ee);
            t.lines.forEach(function (ln, li) {
              ln.setAttribute("opacity", clamp(ee * 1.6 - li * 0.3, 0, 1));
            });
          });
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Adversarial Discriminative Domain Adaptation - CVPR 2017", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Tzeng, Hoffman, Saenko, Darrell - pretrain source, fool a discriminator, reuse the classifier", { "font-size": 14, fill: C.sub });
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
