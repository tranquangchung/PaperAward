/* SCRDet: Towards More Robust Detection for Small, Cluttered and Rotated Objects
 * (Yang et al. - ICCV 2019):
 * aerial detectors fail on tiny, dense, arbitrarily rotated objects.
 * SF-Net fuses C3 and C4 into a stride-6 feature level, MDA-Net adds
 * supervised pixel and channel attention, and the rotation loss rescales
 * smooth L1 by the magnitude of minus log IoU to kill the angle boundary
 * jump - first place on DOTA with 72.61% oriented mAP.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/scrdet-iccv2019.js"></script>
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
  /* ---------- scene 1: the stride problem (Fig. 2, Table 1) ---------- */
  step("Tiny rotated objects vs the anchor grid",
    "A stride-16 grid leaves 10-pixel ships between anchors; fusing features to stride 6 catches them",
    function (g) {
      var rnd = mulberry32(7);
      var panel = function (x, title, stride, col) {
        var fr = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 112, width: 400, height: 250, rx: 8, fill: "#141d18", stroke: C.line, "stroke-width": 1.4 }, fr);
        TX(fr, x + 200, 100, title, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        var marks = [];
        for (var i = 0; i < 7; i++) {
          var ox = x + 40 + rnd() * 320, oy = 140 + rnd() * 190, ang = rnd() * 6.28;
          var obj = S("g", { transform: "translate(" + ox.toFixed(1) + " " + oy.toFixed(1) + ") rotate(" + (ang * 57.3).toFixed(1) + ")", opacity: 0 }, fr);
          S("rect", { x: -7, y: -3, width: 14, height: 6, rx: 1.5, fill: "#8fb7d8" }, obj);
          var best = 1e9;
          for (var ax = x + 20; ax < x + 390; ax += stride) {
            for (var ay = 130; ay < 355; ay += stride) {
              var d = Math.sqrt((ax - ox) * (ax - ox) + (ay - oy) * (ay - oy));
              if (d < best) best = d;
            }
          }
          var near = best < 11;
          TX(obj, 10, -8, near ? "+" : "x", { "font-size": 15, fill: near ? C.teal : C.red, "font-weight": 700 });
          marks.push({ obj: obj, near: near, x: ox, y: oy });
        }
        var grid = S("g", { opacity: 0 }, fr);
        for (var gx = x + 20; gx < x + 392; gx += stride) {
          for (var gy = 130; gy < 356; gy += stride) {
            S("rect", { x: gx - 3, y: gy - 3, width: 6, height: 6, fill: "none", stroke: col, "stroke-width": 0.8, opacity: 0.55 }, grid);
          }
        }
        return { fr: fr, grid: grid, marks: marks };
      };
      var A = panel(40, "anchor stride 16 (single level)", 40, C.red);
      var B = panel(520, "anchor stride 6 (SF-Net fused F3)", 14, C.teal);
      var st = TX(g, 480, 408, "OBB mAP on DOTA: 63.64 at S=16  vs  67.06 at S=6   -   training: 0.33 s vs 1.18 s per iteration",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var note = TX(g, 480, 436, "small square = one anchor; blue sliver = one ship. Ships far from every anchor are missed (red x), close ones are regressed (teal +).",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          A.fr.setAttribute("opacity", cl01(t * 3));
          A.grid.setAttribute("opacity", cl01(t * 3 - 0.1));
          B.fr.setAttribute("opacity", cl01(t * 3 - 0.4));
          B.grid.setAttribute("opacity", cl01(t * 3 - 0.5));
          [A, B].forEach(function (p, pi) {
            p.marks.forEach(function (m, i) {
              var q = cl01(t * 3 - 0.6 - i * 0.05 - pi * 0.1);
              m.obj.setAttribute("opacity", q);
            });
          });
          st.setAttribute("opacity", cl01((t - 0.75) / 0.15));
          note.setAttribute("opacity", cl01((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 2: SF-Net fusion (Fig. 3, Table 1) ---------- */
  step("SF-Net: fuse C3 and C4 into a stride-6 level",
    "Upsample C4 by 16/S, run an inception stack on C3 at stride 1 and S, add: F3 samples small objects densely",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, r);
        TX(r, x + w / 2, y + (l2 ? 26 : h / 2 + 5), l1, { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(r, x + w / 2, y + 46, l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var arrow = function (x1, y1, x2, y2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c || C.sub, "stroke-width": 1.8 }, r);
        var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy) || 1;
        S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 8 * dx / n - 4 * dy / n) + " " + (y2 - 8 * dy / n + 4 * dx / n) + " L " + (x2 - 8 * dx / n + 4 * dy / n) + " " + (y2 - 8 * dy / n - 4 * dx / n) + " Z", fill: c || C.sub }, r);
        return r;
      };
      var groups = [];
      var c4 = box(50, 130, 110, 52, "C4", "stride 16", "#f5a623");
      var c3 = box(50, 250, 110, 52, "C3", "stride 8", "#2dd4a7");
      var up = box(220, 130, 130, 52, "upsample", "x 16/S");
      var inc = box(220, 250, 130, 52, "Inception", "stride 1, S");
      var add = S("g", { opacity: 0 }, g);
      S("circle", { cx: 420, cy: 222, r: 16, fill: "#182029", stroke: C.ink, "stroke-width": 1.6 }, add);
      TX(add, 420, 228, "+", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var f3 = box(480, 196, 120, 52, "F3", "stride S = 6", "#5aa7f0");
      var a1 = arrow(160, 156, 218, 156), a2 = arrow(160, 276, 218, 276);
      var a3 = arrow(350, 156, 404, 214), a4 = arrow(350, 276, 404, 230);
      var a5 = arrow(436, 222, 478, 222, C.teal);
      groups.push(c4, up, c3, inc, add, f3, a1, a2, a3, a4, a5);
      /* stride sweep bars */
      var sa = [6, 8, 10, 12, 14, 16], mv = [67.06, 66.88, 65.32, 63.75, 63.32, 63.64];
      TX(g, 660, 122, "OBB mAP vs stride (Table 1)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var bars = [];
      for (var i = 0; i < 6; i++) {
        var bx = 660 + i * 46, bh = (mv[i] - 62) * 22;
        var b = S("rect", { x: bx, y: 330, width: 32, height: 0, rx: 3, fill: i === 0 ? C.teal : C.blue, opacity: 0 }, g);
        var lb = TX(g, bx + 16, 352, String(sa[i]), { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var vl = TX(g, bx + 16, 330 - bh - 6, mv[i].toFixed(2), { "font-size": 11.5, fill: i === 0 ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push({ b: b, bh: bh, lb: lb, vl: vl });
      }
      TX(g, 800, 122, "", {});
      var tip = TX(g, 790, 400, "S = 6 keeps the best accuracy at a tolerable 1.18 s per iteration",
        { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var seq = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          for (var k = 0; k < groups.length; k++) groups[k].setAttribute("opacity", cl01(t * 4 - k * 0.07));
          for (var i = 0; i < bars.length; i++) {
            var q = cl01((t - 0.45 - i * 0.05) / 0.25);
            bars[i].b.setAttribute("opacity", q);
            bars[i].b.setAttribute("y", 330 - bars[i].bh * q);
            bars[i].b.setAttribute("height", bars[i].bh * q);
            bars[i].lb.setAttribute("opacity", q);
            bars[i].vl.setAttribute("opacity", cl01((q - 0.8) / 0.2));
          }
          tip.setAttribute("opacity", cl01((t - 0.85) / 0.12));
        }
      };
    });

  /* ---------- scene 3: MDA-Net attention (Fig. 5, Table 5) ---------- */
  step("MDA-Net: supervised pixel + channel attention",
    "A saliency map trained against a binary ground-truth map selects which pixels of F3 survive",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, r);
        TX(r, x + w / 2, y + (l2 ? 24 : h / 2 + 5), l1, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(r, x + w / 2, y + 42, l2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var arrow = function (x1, y1, x2, y2, c, dash) {
        var r = S("g", { opacity: 0 }, g);
        var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c || C.sub, "stroke-width": 1.7 }, r);
        if (dash) ln.setAttribute("stroke-dasharray", "6 5");
        var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy) || 1;
        S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 8 * dx / n - 4 * dy / n) + " " + (y2 - 8 * dy / n + 4 * dx / n) + " L " + (x2 - 8 * dx / n + 4 * dy / n) + " " + (y2 - 8 * dy / n - 4 * dx / n) + " Z", fill: c || C.sub }, r);
        return r;
      };
      var gs = [];
      var f3 = box(40, 210, 90, 50, "F3", "stride 6", "#2dd4a7");
      var inc = box(180, 130, 120, 46, "Inception", "2 channels");
      var sal = box(350, 130, 110, 46, "saliency", "fg / bg scores");
      var sm = box(510, 130, 100, 46, "softmax", "per pixel");
      var gap = box(180, 300, 90, 46, "GAP");
      var fc1 = box(310, 300, 70, 46, "fc", "r=16");
      var rl = box(420, 300, 70, 46, "relu");
      var sg = box(530, 300, 90, 46, "sigmoid");
      var mul = S("g", { opacity: 0 }, g);
      S("circle", { cx: 690, cy: 235, r: 16, fill: "#182029", stroke: C.ink, "stroke-width": 1.6 }, mul);
      TX(mul, 690, 241, "x", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var a3 = box(750, 210, 90, 50, "A3", "attended", "#5aa7f0");
      var gt = box(500, 40, 120, 42, "GT binary map", "", "#f4587a");
      var al = box(680, 40, 110, 42, "attention loss", "pixel CE", "#f5a623");
      gs.push(f3, inc, sal, sm, gap, fc1, rl, sg, mul, a3, gt, al,
        arrow(130, 226, 178, 156), arrow(300, 153, 348, 153), arrow(460, 153, 508, 153),
        arrow(130, 244, 178, 320), arrow(270, 323, 308, 323), arrow(380, 323, 418, 323), arrow(490, 323, 528, 323),
        arrow(560, 176, 682, 220), arrow(575, 300, 682, 252), arrow(600, 235, 672, 235), arrow(706, 235, 748, 235, C.teal),
        arrow(560, 61, 678, 61, C.red, true), arrow(735, 82, 700, 219, C.orange, true));
      var st = TX(g, 480, 408, "mAP on DOTA: 60.67 baseline - 64.34 pixel attention - 65.33 full MDA-Net; unsupervised variant only 61.23",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      var tip = TX(g, 480, 436, "Supervision (red dashed) is the point: the saliency map is trained, and selection stays continuous so context survives.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < gs.length; k++) gs[k].setAttribute("opacity", cl01(t * 3.5 - k * 0.045));
          st.setAttribute("opacity", cl01((t - 0.78) / 0.14));
          tip.setAttribute("opacity", cl01((t - 0.85) / 0.12));
        }
      };
    });
  /* ---------- scene 4: the angle boundary and the IoU factor (Fig. 6, Table 2) ---------- */
  step("One wrapped angle, two very different losses",
    "The prediction overlaps the ground truth yet smooth L1 on theta explodes; the IoU factor rescales it away",
    function (g) {
      var cx = 210, cy = 240;
      var rbox = function (ang, w, h, col, dash) {
        var r = S("g", { transform: "translate(" + cx + " " + cy + ") rotate(" + ang + ")", opacity: 0 }, g);
        S("rect", { x: -w / 2, y: -h / 2, width: w, height: h, fill: "none", stroke: col, "stroke-width": 2.4, "stroke-dasharray": dash || "" }, r);
        return r;
      };
      var anc = rbox(0, 130, 70, C.blue);
      var gt = rbox(-22.5, 110, 50, "#2dd4a7");
      var pred = rbox(-112.5, 50, 110, C.red, "7 5");
      var lg = [];
      lg.push(TX(g, 210, 116, "anchor (blue) - ground truth (green) - prediction (red, dashed)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      lg.push(TX(g, 210, 372, "GT offsets: (0, 0, log(1/4), log(4), 3pi/8)", { "font-size": 13, fill: "#2dd4a7", "text-anchor": "middle" }));
      lg.push(TX(g, 210, 394, "predicted offsets: (0, 0, 0, 0, -pi/8)", { "font-size": 13, fill: C.red, "text-anchor": "middle" }));
      /* loss bars */
      TX(g, 470, 130, "loss on the angle term", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      var mkbar = function (x, hgt, col, lab, val) {
        var b = S("rect", { x: x, y: 330, width: 70, height: 0, rx: 4, fill: col, opacity: 0 }, g);
        var v = TX(g, x + 35, 330 - hgt - 8, val, { "font-size": 13, fill: col, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var l1 = TX(g, x + 35, 352, lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return { b: b, hgt: hgt, v: v, l1: l1 };
      };
      var b1 = mkbar(480, 170, C.red, "smooth L1 on theta", "|3pi/8| large");
      var b2 = mkbar(640, 26, C.teal, "x |-log IoU|", "small");
      lg.push(b1.v, b1.l1, b2.v, b2.l1);
      var tip = TX(g, 640, 408, "IoU is already high, so the factor shrinks the gradient: the box is no longer punished for a wrapped angle.",
        { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var res = TX(g, 640, 436, "Ablation: +SF+MDA 68.89 - with IoU-smooth L1 69.83 (Table 2).",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var seq = [anc, gt, pred].concat(lg);
          for (var k = 0; k < seq.length; k++) seq[k].setAttribute("opacity", cl01(t * 3.2 - k * 0.08));
          var q = cl01((t - 0.45) / 0.3);
          b1.b.setAttribute("opacity", q); b1.b.setAttribute("y", 330 - b1.hgt * q); b1.b.setAttribute("height", b1.hgt * q);
          b1.v.setAttribute("opacity", cl01((q - 0.7) / 0.3));
          var q2 = cl01((t - 0.7) / 0.2);
          b2.b.setAttribute("opacity", q2); b2.b.setAttribute("y", 330 - b2.hgt * q2); b2.b.setAttribute("height", b2.hgt * q2);
          b2.v.setAttribute("opacity", cl01((q2 - 0.7) / 0.3));
          tip.setAttribute("opacity", cl01((t - 0.85) / 0.12));
          res.setAttribute("opacity", cl01((t - 0.9) / 0.1));
        }
      };
    });

  /* ---------- scene 5: ablation ladder (Table 2) ---------- */
  step("Every piece earns its place on DOTA",
    "From the R2CNN baseline to the full method: attention, fusion, the IoU factor and the pyramid stack up",
    function (g) {
      var rows = [
        ["R2CNN baseline", 60.67, C.dim], ["+ pixel attention", 64.34, C.blue], ["+ MDA-Net", 65.33, C.blue],
        ["+ SF-Net + MDA", 68.89, C.teal], ["+ IoU-smooth L1", 69.83, C.teal], ["+ image pyramid", 72.61, "#f5a623"]
      ];
      var lo = 58, hi = 74, X0 = 300, MW = 560;
      var bars = [];
      TX(g, 40, 118, "mAP (%) on DOTA, single scale unless noted", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      for (var i = 0; i < rows.length; i++) {
        var y = 140 + i * 52;
        TX(g, 288, y + 21, rows[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
        var b = S("rect", { x: X0, y: y, width: 0, height: 30, rx: 4, fill: rows[i][2], opacity: 0 }, g);
        var v = TX(g, X0 + 10, y + 21, "", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
        bars.push({ b: b, v: v, w: (rows[i][1] - lo) / (hi - lo) * MW, val: rows[i][1] });
      }
      var tip = TX(g, 480, 470, "", {});
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var q = cl01((t - i * 0.1) / 0.3);
            bars[i].b.setAttribute("opacity", q);
            bars[i].b.setAttribute("width", bars[i].w * q);
            bars[i].v.setAttribute("opacity", cl01((q - 0.8) / 0.2));
            bars[i].v.setAttribute("x", X0 + bars[i].w * q + 10);
            bars[i].v.textContent = bars[i].val.toFixed(2);
          }
        }
      };
    });

  /* ---------- scene 6: headline results (Tables 3, 4) ---------- */
  step("First place on DOTA, and it transfers",
    "Oriented 72.61, horizontal 75.35 on DOTA; 91.75 on NWPU VHR-10; attention and loss also help COCO, VOC and scene text",
    function (g) {
      var card = function (x, val, lab, sub, col) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: 270, height: 150, rx: 10, fill: "#131a22", stroke: col, "stroke-width": 1.8 }, r);
        TX(r, x + 135, 196, val, { "font-size": 44, fill: col, "text-anchor": "middle", "font-weight": 800 });
        TX(r, x + 135, 226, lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(r, x + 135, 254, sub, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var c1 = card(40, "72.61", "DOTA oriented mAP", "vs RoI-Transformer 69.56, ICN 68.20", C.teal);
      var c2 = card(345, "75.35", "DOTA horizontal mAP", "vs FPN 72.00, ICN 72.50", C.blue);
      var c3 = card(650, "91.75", "NWPU VHR-10 mAP", "vs Multi-Scale CNN 89.60", "#f5a623");
      var tr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 310, width: 880, height: 74, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, tr);
      TX(tr, 480, 340, "The pieces transfer: +MDA-Net adds 0.7 on COCO (36.8) and 2.22 on VOC2007 (78.36);",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
      TX(tr, 480, 366, "on ICDAR2015 scene text the rotation loss lifts R2CNN* 77.23 to SCRDet-R2CNN 80.08.",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
      var tip = TX(g, 480, 430, "Single scale, one GTX 1080; DOTA numbers submitted to the official evaluation server.",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          c1.setAttribute("opacity", cl01(t * 3));
          c2.setAttribute("opacity", cl01(t * 3 - 0.15));
          c3.setAttribute("opacity", cl01(t * 3 - 0.3));
          tr.setAttribute("opacity", cl01((t - 0.55) / 0.2));
          tip.setAttribute("opacity", cl01((t - 0.8) / 0.15));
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
TX(svg, 40, 54, "SCRDet: Towards More Robust Detection for Small, Cluttered and Rotated Objects", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Yang et al. - ICCV 2019 - fuse features to stride 6, supervise the attention, and rescale the rotation loss by IoU", { "font-size": 15, fill: C.sub });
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
