/* Pyroomacoustics — ICASSP 2018 (Scheibler, Bezzam, Dokmanić; arXiv 1710.04196).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/pix2pix-cvpr2017.js.
 * Usage: <script src="assets/anim/pyroomacoustics-icassp2018.js"></script>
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

  /* ---------- scene 1: package architecture ---------- */
  step("Three objects in, RIRs out",
    "Fig. 1: Room/Sources/Mics feed the ISM gear; RIRs turn source audio into mic signals.",
    function (g) {
      var fade = [];
      function doc(x, y, label) {
        var p = S("g", {}, g);
        S("path", { d: "M" + x + " " + y + " h46 l14 14 v64 h-60 z", fill: "#1b2530", stroke: C.sub, "stroke-width": 1.5 }, p);
        S("path", { d: "M" + (x + 46) + " " + y + " v14 h14", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, p);
        TX(p, x + 9, y + 44, "♫", { "font-size": 22, fill: C.sub });
        TX(p, x + 25, y + 96, label, { "text-anchor": "middle", "font-size": 13 });
        fade.push(p);
        return p;
      }
      function bubble(cx, cy, r, label, fs) {
        var p = S("g", {}, g);
        S("circle", { cx: cx, cy: cy, r: r, fill: "#39424e", stroke: C.sub, "stroke-width": 1.5 }, p);
        TX(p, cx, cy + 5, label, { "text-anchor": "middle", "font-size": fs || 15, "font-weight": 700, fill: C.ink });
        fade.push(p);
        return p;
      }
      doc(52, 190, "Input");
      doc(828, 190, "Output");
      bubble(480, 150, 46, "Room");
      bubble(248, 232, 44, "Sources");
      bubble(712, 232, 44, "Mics");
      bubble(248, 344, 26, "Images", 11);
      /* ISM gear */
      var gear = S("g", {}, g);
      for (var i = 0; i < 8; i++) {
        var an = i * Math.PI / 4;
        S("rect", { x: 480 + 44 * Math.cos(an) - 7, y: 306 + 44 * Math.sin(an) - 7, width: 14, height: 14,
          fill: "#39424e", transform: "rotate(" + (i * 45) + " " + (480 + 44 * Math.cos(an)) + " " + (306 + 44 * Math.sin(an)) + ")",
          stroke: C.sub, "stroke-width": 1 }, gear);
      }
      S("circle", { cx: 480, cy: 306, r: 46, fill: "#39424e", stroke: C.sub, "stroke-width": 1.5 }, gear);
      TX(gear, 480, 296, "Image Source", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(gear, 480, 312, "Model (C)", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.ink });
      fade.push(gear);
      var rir = panel(g, 425, 408, 110, 40, {});
      TX(rir, 480, 433, "RIRs", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      fade.push(rir);
      var aR = sarr(g, 480, 198, 480, 258, C.sub);
      var aS = sarr(g, 292, 252, 434, 288, C.sub);
      var aM = sarr(g, 668, 252, 526, 288, C.sub);
      var aI = sarr(g, 248, 276, 248, 316, C.sub);
      var aG = sarr(g, 480, 354, 480, 406, C.teal);
      var aIn = sarr(g, 92, 292, 420, 420, C.sub, 2);
      var aOut = sarr(g, 540, 428, 824, 268, C.teal, 2);
      var aDS = sarr(g, 122, 232, 200, 232, C.sub);
      var aDO = sarr(g, 756, 232, 824, 232, C.sub);
      var arrs = [aR, aS, aM, aI, aG, aIn, aOut, aDS, aDO];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < fade.length; i++) fade[i].setAttribute("opacity", ease((t - i * 0.03) / 0.3));
          for (i = 0; i < arrs.length; i++) arrs[i].grow(clamp((t - 0.35 - i * 0.06) / 0.3, 0, 1));
        }
      };
    });

  /* ---------- scene 2: image source model ---------- */
  step("Mirrors instead of reflections",
    "Allen & Berkley: every wall reflection becomes a virtual speaker; order = mirrors crossed.",
    function (g) {
      var room = S("g", {}, g);
      S("rect", { x: 140, y: 190, width: 680, height: 190, fill: "#141b23", stroke: C.sub, "stroke-width": 3 }, room);
      var src = S("g", {}, room);
      S("circle", { cx: 220, cy: 285, r: 9, fill: C.teal }, src);
      TX(src, 220, 315, "source", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      var mic = S("g", {}, room);
      S("circle", { cx: 740, cy: 285, r: 9, fill: C.blue }, mic);
      TX(mic, 740, 315, "mic", { "text-anchor": "middle", "font-size": 13, fill: C.blue });
      var direct = sarr(g, 232, 285, 726, 285, C.teal, 2.5);
      /* image sources: ceiling mirror, left-wall mirror, corner mirror */
      var im1 = S("g", {}, g), im2 = S("g", {}, g), im3 = S("g", {}, g);
      S("circle", { cx: 220, cy: 140, r: 8, fill: C.orange, opacity: 0.9 }, im1);
      TX(im1, 220, 118, "order 1", { "text-anchor": "middle", "font-size": 12.5, fill: C.orange });
      S("circle", { cx: 60, cy: 285, r: 8, fill: C.orange, opacity: 0.9 }, im2);
      TX(im2, 60, 262, "order 1", { "text-anchor": "middle", "font-size": 12.5, fill: C.orange });
      S("circle", { cx: 60, cy: 140, r: 8, fill: C.red, opacity: 0.9 }, im3);
      TX(im3, 60, 118, "order 2", { "text-anchor": "middle", "font-size": 12.5, fill: C.red });
      var d1 = sarr(g, 228, 148, 734, 277, C.dim, 1.5);
      var d2 = sarr(g, 68, 291, 732, 289, C.dim, 1.5);
      var d3 = sarr(g, 68, 148, 734, 279, C.dim, 1.5);
      d1.g.firstChild.setAttribute("stroke-dasharray", "5 5");
      d2.g.firstChild.setAttribute("stroke-dasharray", "5 5");
      d3.g.firstChild.setAttribute("stroke-dasharray", "5 5");
      /* RIR inset */
      var ins = panel(g, 560, 396, 360, 84, {});
      var base = 462;
      S("line", { x1: 580, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, ins);
      var sp = [
        S("line", { x1: 620, y1: base, x2: 620, y2: base, stroke: C.teal, "stroke-width": 2.5 }, ins),
        S("line", { x1: 700, y1: base, x2: 700, y2: base, stroke: C.orange, "stroke-width": 2 }, ins),
        S("line", { x1: 760, y1: base, x2: 760, y2: base, stroke: C.orange, "stroke-width": 2 }, ins),
        S("line", { x1: 820, y1: base, x2: 820, y2: base, stroke: C.dim, "stroke-width": 2 }, ins),
        S("line", { x1: 870, y1: base, x2: 870, y2: base, stroke: C.dim, "stroke-width": 2 }, ins)
      ];
      var hs = [46, 22, 17, 11, 7];
      TX(ins, 740, 414, "RIR: one spike per image source", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      TX(g, 300, 430, "delay = path length / c", { "font-size": 13, fill: C.sub });
      TX(g, 300, 452, "gain = (1−α)ᴼ / 4πd", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e1 = ease(t / 0.22);
          room.setAttribute("opacity", e1);
          direct.grow(clamp((t - 0.18) / 0.18, 0, 1));
          var e3 = ease((t - 0.36) / 0.16);
          im1.setAttribute("opacity", e3); im2.setAttribute("opacity", e3); im3.setAttribute("opacity", e3);
          d1.grow(clamp((t - 0.5) / 0.14, 0, 1));
          d2.grow(clamp((t - 0.56) / 0.14, 0, 1));
          d3.grow(clamp((t - 0.62) / 0.14, 0, 1));
          ins.setAttribute("opacity", ease((t - 0.7) / 0.15));
          for (var i = 0; i < sp.length; i++) {
            var e = ease((t - 0.74 - i * 0.04) / 0.1);
            sp[i].setAttribute("y2", base - hs[i] * e);
          }
        }
      };
    });  /* ---------- scene 3: visibility (polyhedral rooms) ---------- */
  step("Not every image is visible",
    "Fig. 3: C lights only the green zone; a re-entrant wall hides mic 2 (Borish, in C).",
    function (g) {
      var roomPts = "120,220 300,160 430,190 450,340 350,380 250,360 180,380 100,300";
      var room = S("g", {}, g);
      S("polygon", { points: roomPts, fill: "#141b23", stroke: C.sub, "stroke-width": 2.5 }, room);
      /* green visibility zone for C */
      var green = S("g", {}, g);
      S("polygon", { points: "150,240 300,190 420,210 430,340 250,360 160,340",
        fill: C.teal, opacity: 0.13 }, green);
      TX(green, 285, 280, "C visible here", { "font-size": 13, fill: C.teal });
      /* re-entrant wall patch hiding mic 2 */
      var patch = S("g", {}, g);
      S("polygon", { points: "330,302 420,312 410,370 332,358", fill: C.red, opacity: 0.28 }, patch);
      TX(patch, 452, 346, "obstruction", { "font-size": 12.5, fill: C.red });
      /* sources A B C, mics 1 2 3 */
      var sA = S("g", {}, g); S("circle", { cx: 300, cy: 130, r: 9, fill: C.teal }, sA);
      TX(sA, 300, 110, "A", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      var sB = S("g", {}, g); S("circle", { cx: 470, cy: 120, r: 9, fill: C.teal }, sB);
      TX(sB, 490, 116, "B", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      var sC = S("g", {}, g); S("circle", { cx: 80, cy: 230, r: 9, fill: C.orange }, sC);
      TX(sC, 60, 226, "C", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange });
      var mics = [];
      var mp = [[270, 290, "1"], [390, 340, "2"], [350, 230, "3"]];
      for (var i = 0; i < 3; i++) {
        var mg = S("g", {}, g);
        S("circle", { cx: mp[i][0], cy: mp[i][1], r: 8, fill: C.blue }, mg);
        TX(mg, mp[i][0], mp[i][1] - 13, mp[i][2], { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.blue });
        mics.push(mg);
      }
      /* propagation lines: A,B to all mics solid; C to 1,3 solid; C to 2 blocked */
      var lA1 = sarr(g, 296, 139, 272, 278, C.dim, 1.5);
      var lA2 = sarr(g, 305, 138, 386, 332, C.dim, 1.5);
      var lA3 = sarr(g, 308, 133, 352, 222, C.dim, 1.5);
      var lB2 = sarr(g, 468, 130, 396, 330, C.dim, 1.5);
      var lB3 = sarr(g, 462, 124, 360, 224, C.dim, 1.5);
      var lC1 = sarr(g, 86, 238, 262, 286, C.dim, 1.5);
      var lC3 = sarr(g, 90, 226, 342, 228, C.dim, 1.5);
      var lC2 = sarr(g, 88, 237, 382, 336, C.red, 1.5);
      lC2.g.firstChild.setAttribute("stroke-dasharray", "5 5");
      var lines = [lA1, lA2, lA3, lB2, lB3, lC1, lC3, lC2];
      TX(g, 130, 430, "A, B: visible everywhere · C: green zone only (obtuse angle)",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          room.setAttribute("opacity", ease(t / 0.15));
          sA.setAttribute("opacity", ease((t - 0.1) / 0.12));
          sB.setAttribute("opacity", ease((t - 0.16) / 0.12));
          sC.setAttribute("opacity", ease((t - 0.22) / 0.12));
          for (var j = 0; j < 3; j++) mics[j].setAttribute("opacity", ease((t - 0.1 - j * 0.04) / 0.12));
          for (var k = 0; k < 7; k++) lines[k].grow(clamp((t - 0.3 - k * 0.03) / 0.14, 0, 1));
          lines[7].grow(clamp((t - 0.62) / 0.14, 0, 1));
          green.setAttribute("opacity", ease((t - 0.45) / 0.2));
          patch.setAttribute("opacity", ease((t - 0.68) / 0.2));
        }
      };
    });

  /* ---------- scene 4: the image-source equation ---------- */
  step("One equation, every echo",
    "Eq. 1: each image adds gain (1-α)^g / 4πd at delay d/c; Eq. 2 windows the sinc.",
    function (g) {
      eqLine(g, 110, 165, [
        { t: "a" }, { t: "r(s₀,n)", m: "sub" }, { t: " = Σ" }, { t: "s∈V", m: "sub" },
        { t: " (1−α)" }, { t: "g", m: "sup" }, { t: " / 4π‖r−s‖ · δ" }, { t: "LP", m: "sub" },
        { t: "(n − (F" }, { t: "s", m: "sub" }, { t: "/c)‖r−s‖)" }
      ], { "font-size": 17 });
      TX(g, 110, 205, "sum over the image sources s that mic r can see; g = number of wall bounces",
        { "font-size": 13.5, fill: C.sub });
      /* spike train */
      var ins = panel(g, 90, 235, 780, 160, {});
      var base = 360;
      S("line", { x1: 115, y1: base, x2: 845, y2: base, stroke: C.line, "stroke-width": 1.5 }, ins);
      var xs = [170, 280, 360, 430, 490, 550, 620, 700, 770];
      var hs = [96, 44, 36, 27, 20, 15, 11, 8, 6];
      var cols = [C.teal, C.orange, C.orange, C.dim, C.dim, C.dim, C.dim, C.dim, C.dim];
      var sp = [];
      for (var i = 0; i < xs.length; i++) {
        sp.push(S("line", { x1: xs[i], y1: base, x2: xs[i], y2: base, stroke: cols[i], "stroke-width": i === 0 ? 3 : 2 }, ins));
      }
      TX(ins, 170, 245, "direct sound", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      TX(ins, 470, 245, "each bounce: ×(1−α), later arrival", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      TX(ins, 470, 385, "taller = louder; further right = later arrival", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      /* second equation */
      eqLine(g, 110, 455, [
        { t: "δ" }, { t: "LP", m: "sub" }, { t: "(t) = ½(1 + cos(2πt/T" }, { t: "w", m: "sub" },
        { t: ")·sinc(t)   for |t| ≤ T" }, { t: "w", m: "sub" }, { t: "/2" }
      ], { "font-size": 15.5 });
      TX(g, 660, 455, "windowed sinc = band-limited impulse", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < sp.length; i++) {
            var e = ease((t - 0.25 - i * 0.07) / 0.14);
            sp[i].setAttribute("y2", base - hs[i] * e);
          }
        }
      };
    });  /* ---------- scene 5: the algorithm shelf ---------- */
  step("The algorithm shelf",
    "DS/MVDR/rake beamformers, MUSIC/SRP-PHAT DOA, LMS/RLS filters, STFT engine — all tested.",
    function (g) {
      var defs = [
        ["Beamforming", ["DS / MVDR", "(rake special cases)", "TRINICON BSS"], C.teal],
        ["DOA finding", ["MUSIC, SRP-PHAT", "CSSM, WAVES, TOPS", "2D and 3D arrays"], C.blue],
        ["Adaptive filters", ["LMS, NLMS, RLS", "one update() interface", "conferencing-ready"], C.orange],
        ["STFT engine", ["analysis / synthesis", "overlap-add streaming", "FFTW or Intel MKL"], C.red]
      ];
      var panels = [];
      for (var i = 0; i < 4; i++) {
        var x = 45 + i * 220;
        var p = panel(g, x, 118, 205, 168, { title: defs[i][0], tcolor: defs[i][3] });
        for (var j = 0; j < defs[i][1].length; j++) {
          TX(p, x + 102, 118 + 62 + j * 28, defs[i][1][j],
            { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
        }
        panels.push(p);
      }
      /* Fig. 2 chain: mic → STFT → per-bin weights → sum → ISTFT */
      var chain = S("g", {}, g);
      S("circle", { cx: 84, cy: 390, r: 9, fill: C.blue }, chain);
      TX(chain, 84, 422, "mic array", { "text-anchor": "middle", "font-size": 12.5 });
      var b1 = panel(g, 130, 366, 92, 48, {});
      TX(b1, 176, 396, "STFT", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var w = S("g", {}, g);
      S("circle", { cx: 286, cy: 390, r: 15, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, w);
      TX(w, 286, 396, "×", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(w, 286, 356, "per-bin weights w", { "text-anchor": "middle", "font-size": 12.5, fill: C.orange });
      var s = S("g", {}, g);
      S("circle", { cx: 372, cy: 390, r: 15, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, s);
      TX(s, 372, 396, "Σ", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      var b2 = panel(g, 416, 366, 92, 48, {});
      TX(b2, 462, 396, "ISTFT", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      S("circle", { cx: 560, cy: 390, r: 9, fill: C.teal }, chain);
      TX(chain, 566, 422, "one clean signal", { "text-anchor": "middle", "font-size": 12.5 });
      var cA = sarr(g, 96, 390, 126, 390, C.sub, 2);
      var cB = sarr(g, 226, 390, 268, 390, C.sub, 2);
      var cC = sarr(g, 304, 390, 354, 390, C.sub, 2);
      var cD = sarr(g, 390, 390, 412, 390, C.sub, 2);
      var cE = sarr(g, 512, 390, 548, 390, C.teal, 2);
      TX(g, 640, 380, "Fig. 2: beamforming in the", { "font-size": 14, fill: C.sub });
      TX(g, 640, 402, "STFT domain — one weight per", { "font-size": 14, fill: C.sub });
      TX(g, 640, 424, "frequency bin, per microphone", { "font-size": 14, fill: C.sub });
      var chArr = [cA, cB, cC, cD, cE];
      return {
        update: function (t) {
          for (var i = 0; i < panels.length; i++)
            panels[i].setAttribute("opacity", ease((t - i * 0.08) / 0.18));
          var e = ease((t - 0.35) / 0.2);
          chain.setAttribute("opacity", e);
          w.setAttribute("opacity", e);
          s.setAttribute("opacity", e);
          for (var k = 0; k < chArr.length; k++)
            chArr[k].grow(clamp((t - 0.4 - k * 0.06) / 0.2, 0, 1));
        }
      };
    });

  /* ---------- scene 6: 28 lines to a beam pattern ---------- */
  step("28 lines: corners to beam pattern",
    "Fig. 5: delay-and-sum on a 4 cm circular array; lobes narrow from 2 kHz to 6 kHz.",
    function (g) {
      var code = panel(g, 45, 108, 430, 350, {});
      var lines = [
        ["room = pra.ShoeBox([4, 6], fs=16000)", C.sub],
        ["room.add_source([2.5, 4.5])", C.sub],
        ["R = pra.circular_2D_array([2, 1.5],", C.sub],
        ["                          8, 0, 0.04)", C.sub],
        ["bf = pra.Beamformer(R, room.fs)", C.sub],
        ["room.add_microphone_array(bf)", C.sub],
        ["bf.rake_delay_and_sum_weights(", C.teal],
        ["    room.sources[0][:1])", C.teal],
        ["room.simulate(max_order=12)", C.sub],
        ["room.plot(freq=[2000, 4000, 6000])", C.orange]
      ];
      var codeEls = [];
      for (var i = 0; i < lines.length; i++) {
        codeEls.push(TX(code, 65, 148 + i * 29, lines[i][0],
          { "font-size": 12.5, "font-family": "ui-monospace, Menlo, Consolas, monospace", fill: lines[i][1] }));
      }
      TX(code, 65, 442, "Fig. 4c: the same API builds any room, source, mic.", { "font-size": 12.5, fill: C.dim });
      /* beampattern: array centre + 3 lobes */
      var cx = 715, cy = 268;
      TX(g, cx, 118, "delay-and-sum, 8 mics, 4 cm radius", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var lobe = function (rx, ry, rot, col) {
        return S("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "none", stroke: col,
          "stroke-width": 2.5, transform: "rotate(" + rot + " " + cx + " " + cy + ")" }, g);
      };
      var l1 = lobe(165, 62, -22, C.red);
      var l2 = lobe(130, 36, 26, C.orange);
      var l3 = lobe(100, 20, 72, C.orange);
      var side = [];
      var sp2 = [[-2.5, 1.9], [-1.2, -2.6], [0.6, 2.8], [2.2, -1.4]];
      for (var k = 0; k < 4; k++) {
        side.push(S("ellipse", { cx: cx + 55 * Math.cos(sp2[k][0]), cy: cy + 55 * Math.sin(sp2[k][0]),
          rx: 22, ry: 9, fill: "none", stroke: C.dim, "stroke-width": 1.5,
          transform: "rotate(" + (sp2[k][0] * 180 / Math.PI) + " " + (cx + 55 * Math.cos(sp2[k][0])) + " " + (cy + 55 * Math.sin(sp2[k][0])) + ")" }, g));
      }
      var ctr = S("g", {}, g);
      S("circle", { cx: cx, cy: cy, r: 7, fill: C.teal }, ctr);
      var leg = S("g", {}, g);
      var lg = [[C.red, "2 kHz wide"], [C.orange, "4–6 kHz narrow"]];
      for (var m = 0; m < 2; m++) {
        S("line", { x1: 780, y1: 142 + m * 26, x2: 808, y2: 142 + m * 26, stroke: lg[m][0], "stroke-width": 3 }, leg);
        TX(leg, 816, 147 + m * 26, lg[m][1], { "font-size": 12.5, fill: C.sub });
      }
      return {
        update: function (t) {
          for (var i = 0; i < codeEls.length; i++)
            codeEls[i].setAttribute("opacity", ease((t - i * 0.05) / 0.12));
          var e1 = ease((t - 0.4) / 0.18);
          l1.setAttribute("opacity", e1);
          side.forEach(function (n) { n.setAttribute("opacity", e1 * 0.8); });
          l2.setAttribute("opacity", ease((t - 0.52) / 0.18));
          l3.setAttribute("opacity", ease((t - 0.62) / 0.18));
          ctr.setAttribute("opacity", ease(t / 0.15));
          leg.setAttribute("opacity", ease((t - 0.7) / 0.18));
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
    TX(svg, 40, 54, "Pyroomacoustics (ICASSP 2018)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Scheibler, Bezzam & Dokmanić: image-source room simulation plus tested array algorithms", { "font-size": 17, fill: C.sub });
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