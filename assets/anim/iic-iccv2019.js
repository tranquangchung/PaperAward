(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function ramp(t, a, sp) { return ease((t - a) * sp); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };
  function mkArrow(g, x0, y0, x1, y1, col) {
    return S("line", {
      x1: x0, y1: y0, x2: x1, y2: y1,
      stroke: col || C.sub, "stroke-width": 2.5,
      "marker-end": col === C.orange ? "url(#tfArrowO)" : "url(#tfArrow)"
    }, g);
  }
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      items[i][0].setAttribute("opacity", ramp(t, items[i][1], items[i][2]));
    }
  }
  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // image glyph: framed picture with sun + mountain; flip mirrors it in place
  function imgGlyph(g, x, y, flip) {
    var a = { };
    if (flip) a.transform = "translate(" + (2 * x + 90) + ",0) scale(-1,1)";
    var ig = S("g", a, g);
    S("rect", { x: x, y: y, width: 90, height: 64, rx: 4, fill: "#1b2430", stroke: C.sub, "stroke-width": 1.5 }, ig);
    S("circle", { cx: x + 68, cy: y + 16, r: 7, fill: C.orange }, ig);
    S("path", {
      d: "M" + (x + 2) + "," + (y + 62) + " L" + (x + 30) + "," + (y + 28) + " L" + (x + 52) + "," + (y + 50) +
         " L" + (x + 66) + "," + (y + 36) + " L" + (x + 88) + "," + (y + 62) + " z",
      fill: C.blue, opacity: 0.85
    }, ig);
    return ig;
  }
  // soft-assignment dot cluster: nDots of k cluster colours inside a box
  function blobs(g, x, y, w, h, k, seed) {
    var cols = [C.teal, C.orange, C.blue, C.violet, C.red];
    var out = [];
    for (var i = 0; i < k * 4; i++) {
      var cl = (i * 7 + seed * 3) % k;
      var cx = x + 18 + ((i * 37 + seed * 11) % Math.max(1, w - 36));
      var cy = y + 18 + ((i * 53 + seed * 17) % Math.max(1, h - 36));
      out.push(S("circle", { cx: cx, cy: cy, r: 4.5, fill: cols[cl % cols.length], opacity: 0 }, g));
    }
    return out;
  }

  // ---------- Scene 1: no labels, no collapse ----------
  step(
    "Clustering with no labels usually degenerates: one cluster swallows everything. IIC avoids this by construction.",
    "IIC learns clusters from unlabelled images end-to-end — no labels, no pre-training, no k-means alternating.",
    function (g) {
      TX(g, 40, 62, "No labels — and no collapse", { "font-size": 27, "font-weight": 800, fill: C.ink });
      // left panel: collapse
      S("rect", { x: 40, y: 90, width: 260, height: 340, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 170, 124, "Naive loss collapses", { "font-size": 16, fill: C.red, "text-anchor": "middle" });
      var blob = S("circle", { cx: 170, cy: 268, r: 0, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var dots = [];
      for (var i = 0; i < 16; i++) {
        var ang = i * 2.39996, rad = 9 + (i % 5) * 10;
        dots.push({ el: S("circle", { cx: 170, cy: 268, r: 5, fill: C.red, opacity: 0 }, g), a: ang, r: rad });
      }
      TX(g, 170, 400, "one cluster eats everything", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      // right panel: two views agree
      S("rect", { x: 330, y: 90, width: 590, height: 340, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 625, 124, "Two views must agree", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var v1 = imgGlyph(g, 366, 168, false);
      var v2 = imgGlyph(g, 366, 300, true);
      var a1 = mkArrow(g, 466, 202, 552, 250);
      var a2 = mkArrow(g, 466, 330, 552, 272);
      var net = S("g", { opacity: 0 }, g);
      S("rect", { x: 556, y: 236, width: 148, height: 48, rx: 8, fill: "#1b2430", stroke: C.sub, "stroke-width": 1.5 }, net);
      TX(net, 630, 266, "Φ shared CNN", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var z1 = S("g", { opacity: 0 }, g), z2 = S("g", { opacity: 0 }, g);
      S("circle", { cx: 800, cy: 200, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, z1);
      S("circle", { cx: 792, cy: 194, r: 5, fill: C.teal }, z1);
      S("circle", { cx: 806, cy: 202, r: 5, fill: C.teal }, z1);
      S("circle", { cx: 796, cy: 210, r: 5, fill: C.teal }, z1);
      TX(z1, 838, 206, "z", { "font-size": 17, fill: C.teal });
      S("circle", { cx: 800, cy: 332, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, z2);
      S("circle", { cx: 792, cy: 326, r: 5, fill: C.teal }, z2);
      S("circle", { cx: 806, cy: 334, r: 5, fill: C.teal }, z2);
      S("circle", { cx: 796, cy: 342, r: 5, fill: C.teal }, z2);
      TX(z2, 838, 338, "z′", { "font-size": 17, fill: C.teal });
      var az1 = mkArrow(g, 708, 248, 772, 212);
      var az2 = mkArrow(g, 708, 274, 772, 320);
      var match = S("g", { opacity: 0 }, g);
      mkArrow(match, 800, 232, 800, 300, C.teal);
      TX(match, 812, 272, "same cluster", { "font-size": 14, fill: C.teal });
      az1.setAttribute("opacity", 0); az2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var p = ramp(t, 0.05, 2.6);
          blob.setAttribute("r", p * 58);
          for (var i = 0; i < dots.length; i++) {
            var d = dots[i], q = ramp(t, 0.12 + i * 0.015, 2.4);
            d.el.setAttribute("opacity", q);
            d.el.setAttribute("cx", 170 + Math.cos(d.a) * d.r * p);
            d.el.setAttribute("cy", 268 + Math.sin(d.a) * d.r * p);
          }
          var q2 = ramp(t, 0.38, 3);
          v1.setAttribute("opacity", q2); v2.setAttribute("opacity", q2);
          a1.setAttribute("opacity", q2); a2.setAttribute("opacity", q2);
          net.setAttribute("opacity", ramp(t, 0.5, 3));
          az1.setAttribute("opacity", ramp(t, 0.6, 3)); az2.setAttribute("opacity", ramp(t, 0.6, 3));
          z1.setAttribute("opacity", ramp(t, 0.66, 3)); z2.setAttribute("opacity", ramp(t, 0.7, 3));
          match.setAttribute("opacity", ramp(t, 0.82, 6));
        }
      };
    }
  );

  // ---------- Scene 2: transformations make the pairs ----------
  step(
    "A transformation g — colour jitter, flips, crops — turns one unlabelled image into a positive pair with a known-consistent label.",
    "g = jitter, flips, crops: transformations turn one unlabelled image into a positive pair.",
    function (g) {
      TX(g, 40, 62, "Transformations make the pairs", { "font-size": 27, "font-weight": 800, fill: C.ink });
      var xg = S("g", { opacity: 0 }, g), xpg = S("g", { opacity: 0 }, g);
      imgGlyph(xg, 120, 176, false);
      imgGlyph(xpg, 120, 330, true);
      TX(xg, 222, 214, "x", { "font-size": 18, fill: C.ink });
      TX(xpg, 165, 416, "g·x", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
      var gArrow = mkArrow(g, 165, 248, 165, 322, C.orange);
      var gBadge = S("g", { opacity: 0 }, g);
      S("circle", { cx: 165, cy: 285, r: 15, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, gBadge);
      TX(gBadge, 165, 291, "g", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(gBadge, 190, 291, "colour jitter · flips · crops", { "font-size": 14, fill: C.sub });
      var a1 = mkArrow(g, 218, 208, 420, 264);
      var a2 = mkArrow(g, 218, 362, 420, 300);
      var net = S("g", { opacity: 0 }, g);
      S("rect", { x: 424, y: 252, width: 176, height: 56, rx: 8, fill: "#1b2430", stroke: C.sub, "stroke-width": 1.5 }, net);
      TX(net, 512, 286, "Φ (shared network)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var z1 = S("g", { opacity: 0 }, g), z2 = S("g", { opacity: 0 }, g);
      S("circle", { cx: 716, cy: 216, r: 28, fill: "none", stroke: C.teal, "stroke-width": 2 }, z1);
      S("circle", { cx: 706, cy: 208, r: 5.5, fill: C.teal }, z1);
      S("circle", { cx: 722, cy: 216, r: 5.5, fill: C.teal }, z1);
      S("circle", { cx: 710, cy: 228, r: 5.5, fill: C.teal }, z1);
      TX(z1, 754, 222, "z", { "font-size": 17, fill: C.teal });
      S("circle", { cx: 716, cy: 348, r: 28, fill: "none", stroke: C.teal, "stroke-width": 2 }, z2);
      S("circle", { cx: 706, cy: 340, r: 5.5, fill: C.teal }, z2);
      S("circle", { cx: 722, cy: 348, r: 5.5, fill: C.teal }, z2);
      S("circle", { cx: 710, cy: 360, r: 5.5, fill: C.teal }, z2);
      TX(z2, 754, 354, "z′", { "font-size": 17, fill: C.teal });
      var az1 = mkArrow(g, 604, 268, 684, 232);
      var az2 = mkArrow(g, 604, 296, 684, 332);
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 480, 462, "max   I( Φ(x), Φ(g·x) )", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      [a1, a2, az1, az2, gArrow].forEach(function (l) { l.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          fade([[xg, 0.06, 3], [gArrow, 0.18, 3], [gBadge, 0.24, 3], [xpg, 0.34, 3],
                [a1, 0.46, 3], [a2, 0.5, 3], [net, 0.56, 3], [az1, 0.68, 3], [az2, 0.7, 3],
                [z1, 0.74, 5], [z2, 0.76, 5], [eq, 0.86, 8]], t);
        }
      };
    }
  );

  // ---------- Scene 3: mutual information of co-assignment ----------
  step(
    "The objective is the mutual information between the two views' soft cluster assignments: confident AND balanced assignments defeat collapse.",
    "Confident assignments (low H(z|z′)) AND balanced marginals (high H(z)) — both beat collapse.",
    function (g) {
      TX(g, 40, 62, "The loss: mutual information of clusters", { "font-size": 27, "font-weight": 800, fill: C.ink });
      // left: soft assignments of the two views
      S("rect", { x: 40, y: 90, width: 250, height: 300, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 165, 122, "soft assignments", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var zh = [70, 40, 25, 12], zh2 = [66, 42, 23, 11];
      var zbars = [], zpbars = [];
      for (var i = 0; i < 4; i++) {
        zbars.push(S("rect", { x: 70 + i * 40, y: 330, width: 20, height: 0, fill: C.teal, rx: 2 }, g));
        zpbars.push(S("rect", { x: 92 + i * 40, y: 330, width: 12, height: 0, fill: C.orange, rx: 2 }, g));
      }
      var leg = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 348, width: 12, height: 12, fill: C.teal, rx: 2 }, leg);
      TX(leg, 118, 359, "z", { "font-size": 14, fill: C.sub });
      S("rect", { x: 148, y: 348, width: 12, height: 12, fill: C.orange, rx: 2 }, leg);
      TX(leg, 166, 359, "z′", { "font-size": 14, fill: C.sub });
      TX(g, 165, 382, "same cluster, both views", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // middle: joint matrix P
      var PV = [
        [0.85, 0.10, 0.03, 0.01, 0.01],
        [0.08, 0.80, 0.07, 0.03, 0.02],
        [0.03, 0.06, 0.82, 0.05, 0.04],
        [0.02, 0.03, 0.05, 0.86, 0.04],
        [0.02, 0.01, 0.05, 0.05, 0.87]
      ];
      var cells = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          cells.push({
            el: S("rect", { x: 340 + c * 30, y: 150 + r * 30, width: 28, height: 28, rx: 3, fill: C.teal, opacity: 0 }, g),
            st: 0.3 + (r + c) * 0.02, v: PV[r][c]
          });
        }
      }
      TX(g, 415, 332, "P — co-assignment counts", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 415, 356, "diagonal = views agree", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // right: the two entropy terms
      S("rect", { x: 560, y: 90, width: 360, height: 300, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var ga = [], gb = [];
      for (var i2 = 0; i2 < 4; i2++) ga.push(S("rect", { x: 600 + i2 * 46, y: 330, width: 28, height: 0, fill: C.teal, rx: 2, opacity: 0.85 }, g));
      gb.push(S("rect", { x: 812, y: 330, width: 26, height: 0, fill: C.orange, rx: 2 }, g));
      gb.push(S("rect", { x: 852, y: 330, width: 26, height: 0, fill: C.orange, rx: 2, opacity: 0.5 }, g));
      gb.push(S("rect", { x: 892, y: 330, width: 26, height: 0, fill: C.orange, rx: 2, opacity: 0.5 }, g));
      TX(g, 691, 358, "H(z): spread out", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 865, 358, "H(z|z′): one-hot", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 740, 122, "defeat one-cluster collapse", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      // bottom equations
      var eq1 = S("g", { opacity: 0 }, g);
      TX(eq1, 480, 428, "I(P) = Σ P_cc′ · ln( P_cc′ / (P_c · P_c′) )", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(eq1, 480, 464, "I = H(z) − H(z | z′)", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var q = ramp(t, 0.05 + i * 0.05, 3);
            zbars[i].setAttribute("height", zh[i] * q); zbars[i].setAttribute("y", 330 - zh[i] * q);
            zpbars[i].setAttribute("height", zh2[i] * q); zpbars[i].setAttribute("y", 330 - zh2[i] * q);
          }
          leg.setAttribute("opacity", ramp(t, 0.28, 3));
          for (var j = 0; j < cells.length; j++) cells[j].el.setAttribute("opacity", 0.1 + cells[j].v * 0.8 * ramp(t, cells[j].st, 3.5));
          for (var i2 = 0; i2 < 4; i2++) {
            var q2 = ramp(t, 0.55 + i2 * 0.04, 3);
            ga[i2].setAttribute("height", 64 * q2); ga[i2].setAttribute("y", 330 - 64 * q2);
          }
          var q3 = ramp(t, 0.62, 3);
          gb[0].setAttribute("height", 64 * q3); gb[0].setAttribute("y", 330 - 64 * q3);
          gb[1].setAttribute("height", 6 * q3); gb[1].setAttribute("y", 330 - 6 * q3);
          gb[2].setAttribute("height", 6 * q3); gb[2].setAttribute("y", 330 - 6 * q3);
          eq1.setAttribute("opacity", ramp(t, 0.82, 6));
        }
      };
    }
  );

  // ---------- Scene 4: over-clustering heads ----------
  step(
    "Auxiliary over-clustering heads add structure early; at test time the head with the lowest conditional entropy is selected.",
    "h = 5 over-clustering heads, aux loss on alternate epochs; test time uses the lowest-entropy head.",
    function (g) {
      TX(g, 40, 62, "Over-cluster, then pick the best head", { "font-size": 27, "font-weight": 800, fill: C.ink });
      // epoch strip
      var eps = [];
      for (var i = 0; i < 8; i++) {
        var on = i % 2 === 1;
        var eg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60 + i * 64, y: 104, width: 54, height: 30, rx: 5, fill: on ? "#123a30" : "#1b2430", stroke: on ? C.teal : C.line, "stroke-width": 1.5 }, eg);
        TX(eg, 87 + i * 64, 124, String(i + 1), { "font-size": 13, fill: on ? C.teal : C.sub, "text-anchor": "middle" });
        eps.push(eg);
      }
      var leg = S("g", { opacity: 0 }, g);
      S("rect", { x: 610, y: 112, width: 12, height: 12, fill: C.teal, rx: 2 }, leg);
      TX(leg, 628, 123, "aux loss on", { "font-size": 13, fill: C.sub });
      S("rect", { x: 730, y: 112, width: 12, height: 12, fill: "#1b2430", stroke: C.line, rx: 2 }, leg);
      TX(leg, 748, 123, "off", { "font-size": 13, fill: C.sub });
      TX(leg, 60, 158, "epochs alternate between the main loss and main + aux loss", { "font-size": 13, fill: C.dim });
      // five heads
      var ks = [3, 1, 4, 2, 3], ent = [0.55, 0.85, 0.18, 0.6, 0.5];
      var hboxes = [], hblobs = [], hbars = [], hsels = [];
      for (var h = 0; h < 5; h++) {
        var x = 50 + h * 176;
        var hg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 180, width: 160, height: 150, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, hg);
        TX(hg, x + 80, 206, "h" + (h + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        hblobs.push(blobs(g, x + 4, 214, 152, 96, ks[h], h));
        S("rect", { x: x + 20, y: 356, width: 120, height: 8, rx: 3, fill: C.line }, hg);
        hbars.push(S("rect", { x: x + 20, y: 356, width: 0, height: 8, rx: 3, fill: h === 2 ? C.teal : C.sub }, hg));
        TX(hg, x + 80, 384, "entropy", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        hboxes.push(hg);
      }
      // selection overlay on h3
      var sel = S("g", { opacity: 0 }, g);
      S("rect", { x: 402, y: 180, width: 160, height: 150, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, sel);
      TX(sel, 482, 412, "✓ lowest entropy → test pick", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      hsels.push(sel);
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) eps[i].setAttribute("opacity", ramp(t, 0.04 + i * 0.03, 3));
          leg.setAttribute("opacity", ramp(t, 0.3, 3));
          for (var h = 0; h < 5; h++) {
            hboxes[h].setAttribute("opacity", ramp(t, 0.12 + h * 0.05, 3));
            var q = ramp(t, 0.3 + h * 0.05, 2.5);
            for (var b = 0; b < hblobs[h].length; b++) hblobs[h][b].setAttribute("opacity", q);
            var q2 = ramp(t, 0.5 + h * 0.05, 4);
            hbars[h].setAttribute("width", 120 * ent[h] * q2);
          }
          hsels[0].setAttribute("opacity", ramp(t, 0.78, 5));
        }
      };
    }
  );

  // ---------- Scene 5: headline results ----------
  step(
    "On clustering, semi-supervised fine-tuning and segmentation, IIC beats every prior unsupervised method — using no labels at all.",
    "IIC vs the best prior unsupervised method on each benchmark — ADC, DAC and Isola et al.",
    function (g) {
      TX(g, 40, 62, "Headline results — accuracy (%)", { "font-size": 27, "font-weight": 800, fill: C.ink });
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 42, width: 14, height: 14, rx: 2, fill: C.teal }, lg);
      TX(lg, 710, 54, "IIC", { "font-size": 14, fill: C.sub });
      S("rect", { x: 762, y: 42, width: 14, height: 14, rx: 2, fill: C.sub, opacity: 0.55 }, lg);
      TX(lg, 782, 54, "best prior", { "font-size": 14, fill: C.sub });
      var groups = [
        { name: "STL10", prev: 53.0, iic: 59.6, pname: "ADC", d: "+6.6" },
        { name: "CIFAR-10", prev: 52.2, iic: 61.7, pname: "DAC", d: "+9.5" },
        { name: "COCO-Stuff-3", prev: 54.0, iic: 72.3, pname: "Isola et al.", d: "+18.3" }
      ];
      var BASE = 420, SC = 3.3, bars = [], names = [];
      for (var i = 0; i < 3; i++) {
        var cx = 200 + i * 280;
        var hp = groups[i].prev * SC, hi = groups[i].iic * SC;
        bars.push({ el: S("rect", { x: cx - 68, y: BASE, width: 56, height: 0, fill: C.sub, rx: 3, opacity: 0.55 }, g), h: hp, st: 0.05 + i * 0.18 });
        bars.push({ el: S("rect", { x: cx + 8, y: BASE, width: 56, height: 0, fill: C.teal, rx: 3 }, g), h: hi, st: 0.13 + i * 0.18 });
        var lp = TX(g, cx - 40, BASE - hp - 10, String(groups[i].prev.toFixed(1)), { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var li = TX(g, cx + 36, BASE - hi - 10, String(groups[i].iic.toFixed(1)), { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
        var ld = TX(g, cx + 36, BASE - hi - 30, groups[i].d, { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        bars[2 * i].lab = lp; bars[2 * i + 1].lab = li; bars[2 * i + 1].delta = ld;
        var nm = S("g", { opacity: 0 }, g);
        TX(nm, cx, 448, groups[i].name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(nm, cx, 468, "best prior: " + groups[i].pname, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        names.push(nm);
      }
      var foot = S("g", { opacity: 0 }, g);
      TX(foot, 480, 488, "Semi-supervised STL10 fine-tune: 88.8% vs 74.3% (SWWAE)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          lg.setAttribute("opacity", ramp(t, 0.02, 4));
          for (var i = 0; i < 6; i++) {
            var b = bars[i], q = ramp(t, b.st, 2.4);
            b.el.setAttribute("height", b.h * q);
            b.el.setAttribute("y", BASE - b.h * q);
            b.lab.setAttribute("opacity", ramp(t, b.st + 0.15, 3));
            if (b.delta) b.delta.setAttribute("opacity", ramp(t, b.st + 0.25, 4));
          }
          for (var j = 0; j < 3; j++) names[j].setAttribute("opacity", ramp(t, 0.1 + j * 0.18, 3));
          foot.setAttribute("opacity", ramp(t, 0.78, 5));
        }
      };
    }
  );

  // ---------- mount ----------
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    function mkMarker(id, col) {
      var m = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: col }, m);
    }
    mkMarker("tfArrow", C.teal);
    mkMarker("tfArrowO", C.orange);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var sc = S("g", { display: "none" }, svg);
      var api = st.build(sc);
      return { g: sc, st: st, api: api };
    });
    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:8px;font:14px system-ui,sans-serif;color:#9aa8b6;";
    el.appendChild(ctrl);
    var idx = 0, t = 1, playing = false, raf = 0, holdUntil = 0, lastTs = 0;
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer;font:13px system-ui,sans-serif;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playTx = btn("Pause", function () {
      playing = !playing;
      playTx.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; scenes[idx].api.update(0); }
      lastTs = 0;
    });
    btn("Prev", function () { show((idx + STEPS.length - 1) % STEPS.length); });
    btn("Next", function () { show((idx + 1) % STEPS.length); });
    var capTx = document.createElement("span");
    capTx.style.cssText = "margin-left:8px;flex:1;";
    ctrl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "color:#66737f;";
    ctrl.appendChild(indTx);
    function show(i) {
      idx = i; t = 1;
      for (var j = 0; j < scenes.length; j++) scenes[j].g.setAttribute("display", j === i ? "block" : "none");
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "Scene " + (i + 1) + " / " + scenes.length;
      scenes[i].api.update(1);
    }
    function frame(ts) {
      var dt = lastTs ? ts - lastTs : 0;
      lastTs = ts;
      if (!playing) { raf = requestAnimationFrame(frame); return; }
      if (t < 1) {
        t = clamp(t + dt / DUR, 0, 1);
        scenes[idx].api.update(t);
      } else if (ts >= holdUntil) {
        holdUntil = ts + HOLD;
        show((idx + 1) % STEPS.length);
        t = 0;
        scenes[idx].api.update(0);
      }
      raf = requestAnimationFrame(frame);
    }
    var m = /(?:\?|&)step=(\d+)/.exec(window.location.search);
    var mStep = m ? clamp(parseInt(m[1], 10), 1, STEPS.length) : 0;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { }
    if (mStep || reduce) { t = 1; playing = false; } else { t = 0; playing = true; }
    playTx.textContent = playing ? "Pause" : "Play";
    show(mStep ? mStep - 1 : 0);
    if (playing) { t = 0; scenes[idx].api.update(0); }
    raf = requestAnimationFrame(frame);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();