(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: dense 3D conv vs factorized ----
  step("A 3x3x3 convolution costs 27 taps; factorizing into 1x3x3 + 3x1x1 costs 12",
    "Idea 2: separable spatio-temporal convolutions - cheaper AND more accurate", function (g) {
      TX(g, 60, 130, "Dense 3D conv: 3x3x3 kernel", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var layers = [];
      for (var l = 0; l < 3; l++) {
        var lay = S("g", { opacity: 0 }, g);
        var lx = 60 + l * 14, ly = 145 + l * 14;
        S("rect", { x: lx - 6, y: ly - 6, width: 118, height: 118, rx: 6, fill: "none", stroke: C.line, "stroke-dasharray": "3 3" }, lay);
        for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
          S("rect", { x: lx + c * 36, y: ly + r * 36, width: 32, height: 32, rx: 4, fill: C.blue, opacity: 0.55 }, lay);
        }
        TX(lay, lx + 130, ly + 60, "t=" + (l + 1), { "font-size": 13, fill: C.dim });
        layers.push(lay);
      }
      TX(g, 60, 340, "27 multiply-adds per output cell", { fill: C.blue, "font-size": 15, "font-weight": 700 });

      var split = S("g", { opacity: 0 }, g);
      S("line", { x1: 360, y1: 150, x2: 430, y2: 150, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, split);
      TX(split, 395, 135, "split", { "text-anchor": "middle", fill: C.teal, "font-size": 13 });

      TX(g, 450, 130, "Factorized: spatial + temporal", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var sp = S("g", { opacity: 0 }, g);
      for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) {
        S("rect", { x: 450 + c2 * 34, y: 150 + r2 * 34, width: 30, height: 30, rx: 4, fill: C.teal, opacity: 0.6 }, sp);
      }
      TX(sp, 450, 275, "1x3x3 spatial: 9 taps", { fill: C.teal, "font-size": 14 });
      var tp = S("g", { opacity: 0 }, g);
      for (var k = 0; k < 3; k++) {
        S("rect", { x: 640, y: 150 + k * 34, width: 30, height: 30, rx: 4, fill: C.orange, opacity: 0.7 }, tp);
      }
      TX(tp, 640, 275, "3x1x1 temporal: 3 taps", { fill: C.orange, "font-size": 14 });
      var tot = S("g", { opacity: 0 }, g);
      TX(tot, 450, 340, "12 taps per output cell", { fill: C.teal, "font-size": 15, "font-weight": 700 }, tot);

      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 80, rx: 10, fill: C.bg, stroke: C.line }, foot);
      TX(foot, 80, 412, "3x3x3 layer (64->64 ch): 110,592 dense params vs 49,152 factorized (2.25x fewer).", {}, foot);
      TX(foot, 80, 440, "On Kinetics, factorized S3D is also MORE accurate: 72.2 vs 71.1 top-1.", { fill: C.teal }, foot);

      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) layers[i].setAttribute("opacity", ease(t * 4 - i * 0.5));
          split.setAttribute("opacity", ease(t * 3 - 1.2));
          sp.setAttribute("opacity", ease(t * 3 - 1.5));
          tp.setAttribute("opacity", ease(t * 3 - 1.9));
          tot.setAttribute("opacity", ease(t * 3 - 2.3));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 2: top-heavy vs bottom-heavy ----
  step("3D convs only pay off in the top layers: a top-heavy tower is 2.5x cheaper at near-baseline accuracy",
    "Idea 1: top-heavy design - bottom layers stay 2D, separable 3D only at the top", function (g) {
      function tower(x, title, blocks, note, noteColor) {
        var gr = S("g", {}, g);
        TX(gr, x + 60, 118, title, { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
        var cells = [];
        for (var i = 0; i < 5; i++) {
          var y = 300 - i * 42;
          var is3d = blocks[i] === 3;
          var rect = S("rect", { x: x, y: y, width: 120, height: 34, rx: 6, fill: is3d ? C.teal : C.grey, opacity: 0 }, gr);
          var lab = TX(gr, x + 60, y + 22, is3d ? "3D block" : "2D block", { "text-anchor": "middle", fill: C.bg, "font-size": 13, "font-weight": 700, opacity: 0 });
          cells.push({ rect: rect, lab: lab });
        }
        var nt = TX(gr, x + 60, 358, note, { "text-anchor": "middle", fill: noteColor, "font-size": 14, "font-weight": 700, opacity: 0 });
        return { cells: cells, nt: nt };
      }
      var bot = tower(140, "Bottom-heavy", [3, 3, 3, 2, 2], "same FLOPs: worse accuracy", C.orange);
      var top = tower(420, "Top-heavy (S3D style)", [2, 2, 2, 3, 3], "78.0% @ 43.47 GFLOPs", C.teal);
      var i3d = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 130, width: 240, height: 220, rx: 10, fill: C.bg, stroke: C.line }, i3d);
      TX(i3d, 680, 160, "I3D baseline (all 3D)", { fill: C.ink, "font-size": 15, "font-weight": 700 }, i3d);
      TX(i3d, 680, 190, "78.4% top-1", {}, i3d);
      TX(i3d, 680, 214, "107.9 GFLOPs", { fill: C.red }, i3d);
      TX(i3d, 680, 250, "Top-heavy keeps 99.5%", {}, i3d);
      TX(i3d, 680, 274, "of that accuracy with", {}, i3d);
      TX(i3d, 680, 298, "40% of the compute.", { fill: C.teal, "font-weight": 700 }, i3d);
      var why = S("g", { opacity: 0 }, g);
      TX(why, 60, 390, "Why: filter weights in bottom 3D convs concentrate at the temporal center - they barely use other frames.", {}, why);
      TX(why, 60, 416, "Top-layer filters spread mass across time: semantics emerge late, so put the 3D cost there.", {}, why);
      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 432, width: 840, height: 44, rx: 8, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 460, "Mini-Kinetics-200: bottom-heavy loses accuracy at matched FLOPs; top-heavy wins on both axes.", { fill: C.teal }, foot);

      var tw = [bot, top];
      return {
        update: function (t) {
          for (var s = 0; s < 2; s++) {
            for (var i = 0; i < 5; i++) {
              var o = ease(t * 5 - i * 0.5 - s * 0.3);
              tw[s].cells[i].rect.setAttribute("opacity", o * 0.9);
              tw[s].cells[i].lab.setAttribute("opacity", o);
            }
            tw[s].nt.setAttribute("opacity", ease(t * 3 - 1.8));
          }
          i3d.setAttribute("opacity", ease(t * 3 - 2.0));
          why.setAttribute("opacity", ease(t * 2.5 - 1.5));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 3: S3D vs I3D bars ----
  step("Factorized S3D: 38% fewer FLOPs, 27% fewer params, and HIGHER accuracy than I3D",
    "Kinetics-400 validation, RGB: S3D 72.2 / 90.6 top-1 / top-5 at 66.38 GFLOPs", function (g) {
      var base = 400, maxH = 210;
      function bars(x, group, vals, colors, labels, scaleMax, fmt) {
        var gr = S("g", {}, g);
        TX(gr, x + 90, 130, group, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
        var bs = [];
        for (var i = 0; i < 2; i++) {
          var h = vals[i] / scaleMax * maxH;
          var rect = S("rect", { x: x + 25 + i * 100, y: base, width: 70, height: 0, rx: 4, fill: colors[i] }, gr);
          var lab = TX(gr, x + 60 + i * 100, base - 8, fmt(vals[i]), { "text-anchor": "middle", fill: colors[i], "font-size": 14, "font-weight": 700, opacity: 0 });
          var who = TX(gr, x + 60 + i * 100, base + 24, labels[i], { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
          bs.push({ rect: rect, h: h, lab: lab });
        }
        return bs;
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var b1 = bars(70, "GFLOPs (lower is better)", [107.89, 66.38], [C.red, C.teal], ["I3D", "S3D"], 120, function (v) { return v.toFixed(1); });
      var b2 = bars(380, "Top-1 % (higher is better)", [71.1, 72.2], [C.red, C.teal], ["I3D", "S3D"], 100, function (v) { return v.toFixed(1); });
      var b3 = bars(690, "Params, millions", [12.06, 8.77], [C.red, C.teal], ["I3D", "S3D"], 14, function (v) { return v.toFixed(2); });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 452, width: 840, height: 30, rx: 8, fill: C.bg, stroke: C.line }, note);
      TX(note, 80, 472, "107.89 -> 66.38 GFLOPs, 12.06M -> 8.77M params, top-1 rises 71.1 -> 72.2. Cheaper AND better.", { fill: C.teal }, note);
      var all = [b1, b2, b3];
      return {
        update: function (t) {
          for (var s = 0; s < 3; s++) for (var i = 0; i < 2; i++) {
            var o = ease(t * 3 - i * 0.4 - s * 0.5);
            var b = all[s][i];
            b.rect.setAttribute("height", b.h * o);
            b.rect.setAttribute("y", base - b.h * o);
            b.lab.setAttribute("opacity", o);
            b.lab.setAttribute("y", base - b.h * o - 8);
          }
          note.setAttribute("opacity", ease(t * 2 - 1.0));
        }
      };
    });

  // ---- Scene 4: spatio-temporal gating ----
  step("Spatio-temporal gating: a sigmoid gate from statistics pooled over BOTH space and time reweights features",
    "Idea 3: S3D-G = S3D + gates -> 74.7 / 93.4 top-1 / top-5 on Kinetics at 71.38 GFLOPs", function (g) {
      var pipe = S("g", { opacity: 0 }, g);
      function box(x, w, label, sub, color) {
        S("rect", { x: x, y: 150, width: w, height: 90, rx: 10, fill: C.bg, stroke: color }, pipe);
        TX(pipe, x + w / 2, 185, label, { "text-anchor": "middle", fill: color, "font-size": 15, "font-weight": 700 });
        if (sub) TX(pipe, x + w / 2, 212, sub, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      }
      box(60, 180, "X", "features after 3x1x1", C.blue);
      box(300, 200, "3x1x1 temporal conv", "separable, every branch", C.orange);
      box(560, 160, "gate g = sigma(W x + b)", "", C.purple);
      S("line", { x1: 240, y1: 195, x2: 298, y2: 195, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, pipe);
      S("line", { x1: 500, y1: 195, x2: 558, y2: 195, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, pipe);
      var mul = S("g", { opacity: 0 }, g);
      S("circle", { cx: 800, cy: 195, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, mul);
      TX(mul, 800, 202, "x", { "text-anchor": "middle", fill: C.teal, "font-size": 20, "font-weight": 700 });
      S("line", { x1: 720, y1: 195, x2: 772, y2: 195, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, mul);
      S("path", { d: "M 640 240 L 640 300 L 790 300 L 790 223", fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "4 3", "marker-end": "url(#arrP)" }, mul);
      TX(mul, 700, 320, "g multiplies X elementwise", { fill: C.purple, "font-size": 13 });

      var pool = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 350, width: 400, height: 110, rx: 10, fill: C.bg, stroke: C.line }, pool);
      TX(pool, 80, 380, "Pool over space AND time, then one FC + sigmoid", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(pool, 80, 406, "Space-only or time-only pooling is worse;", {}, pool);
      TX(pool, 80, 428, "the joint average gives the best attention map.", {}, pool);

      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 350, width: 400, height: 110, rx: 10, fill: C.bg, stroke: C.teal }, res);
      TX(res, 520, 380, "Kinetics-400 val:  S3D -> S3D-G", { fill: C.ink, "font-size": 14, "font-weight": 700 }, res);
      TX(res, 520, 406, "top-1 72.2 -> 74.7    top-5 90.6 -> 93.4", { fill: C.teal }, res);
      TX(res, 520, 428, "cost 66.38 -> 71.38 GFLOPs (+5, still < I3D)", {}, res);
      return {
        update: function (t) {
          pipe.setAttribute("opacity", ease(t * 4));
          mul.setAttribute("opacity", ease(t * 3 - 1.2));
          pool.setAttribute("opacity", ease(t * 3 - 1.8));
          res.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 5: arrow of time ----
  step("Arrow-of-time check: I3D on Something-Something collapses from 45.8 to 15.2 when clips play backwards",
    "Fine-grained motion needs real temporal order - image models (I2D) barely change", function (g) {
      TX(g, 60, 130, "Forward clip:  \"put something into something\"", { fill: C.ink, "font-size": 15 });
      var fwd = [], rev = [];
      for (var i = 0; i < 6; i++) {
        var x = 60 + i * 80;
        fwd.push(S("rect", { x: x, y: 145, width: 66, height: 44, rx: 6, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, g));
        TX(g, x + 33, 172, "f" + (i + 1), { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      }
      TX(g, 60, 235, "Reversed clip (test-time attack):", { fill: C.red, "font-size": 15 });
      for (var j = 0; j < 6; j++) {
        var x2 = 60 + j * 80;
        rev.push(S("rect", { x: x2, y: 250, width: 66, height: 44, rx: 6, fill: C.bg, stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
        TX(g, x2 + 33, 277, "f" + (6 - j), { "text-anchor": "middle", fill: C.red, "font-size": 14, opacity: 0 });
      }
      var base = 440, maxH = 130;
      S("line", { x1: 560, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      var vals = [45.8, 15.2], cols = [C.teal, C.red], labs = ["normal", "reversed"];
      for (var k = 0; k < 2; k++) {
        var h = vals[k] / 50 * maxH;
        bars.push({
          rect: S("rect", { x: 610 + k * 150, y: base, width: 90, height: 0, rx: 5, fill: cols[k] }, g),
          h: h,
          lab: TX(g, 655 + k * 150, base - 8, vals[k].toFixed(1), { "text-anchor": "middle", fill: cols[k], "font-size": 16, "font-weight": 700, opacity: 0 }),
          who: TX(g, 655 + k * 150, base + 24, labs[k], { "text-anchor": "middle", fill: C.sub, "font-size": 14 })
        });
      }
      TX(g, 730, 130, "I3D top-1, Something-Something val", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 380, "A 30-point collapse: the 3D net learned motion DIRECTION,", {}, note);
      TX(note, 60, 404, "not appearances. S3D-G recovers to 42.0 test (+8.4 TRN).", { fill: C.teal }, note);
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var o = ease(t * 5 - i * 0.35);
            rev[i].setAttribute("opacity", o);
          }
          for (var k = 0; k < 2; k++) {
            var b = bars[k], bo = ease(t * 3 - 1.5 - k * 0.4);
            b.rect.setAttribute("height", b.h * bo);
            b.rect.setAttribute("y", base - b.h * bo);
            b.lab.setAttribute("opacity", bo);
            b.lab.setAttribute("y", base - b.h * bo - 8);
          }
          note.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 6: headline results ----
  step("S3D-G beats every baseline of its time: 74.7 Kinetics, 42.0 Something-Something test, 96.8 UCF-101, 75.9 HMDB-51",
    "One recipe - top-heavy + separable 3D + gating - transfers to transfer learning and detection too", function (g) {
      var rows = [
        ["Kinetics-400 val top-1", 74.7, C.teal],
        ["Something-Something test top-1", 42.0, C.orange],
        ["UCF-101 (transfer)", 96.8, C.blue],
        ["HMDB-51 (transfer)", 75.9, C.blue],
        ["JHMDB frame-mAP (detection)", 75.2, C.purple],
        ["UCF101-24 frame-mAP", 78.8, C.purple]
      ];
      var x0 = 340, maxW = 520, y0 = 130, rh = 48;
      var bs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, 60, y + 22, rows[i][0], { fill: C.sub, "font-size": 15 });
        var w = rows[i][1] / 100 * maxW;
        bs.push({
          rect: S("rect", { x: x0, y: y + 4, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g),
          w: w,
          lab: TX(g, x0 + 12, y + 23, "", { fill: C.bg, "font-size": 15, "font-weight": 700, opacity: 0 }),
          end: TX(g, x0 + 12, y + 23, rows[i][1].toFixed(1), { fill: rows[i][2], "font-size": 15, "font-weight": 700, opacity: 0 })
        });
      }
      S("line", { x1: x0, y1: y0 - 8, x2: x0, y2: y0 + rows.length * rh, stroke: C.line, "stroke-width": 1.5 }, g);
      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 440, width: 840, height: 42, rx: 8, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 466, "All at or below 71.38 GFLOPs per clip; I3D costs 107.89.", { fill: C.teal }, foot);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var o = ease(t * 4 - i * 0.45);
            var b = bs[i];
            b.rect.setAttribute("width", b.w * o);
            b.end.setAttribute("x", x0 + b.w * o + 10);
            b.end.setAttribute("opacity", o);
          }
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "S3D-G: Rethinking Spatiotemporal Feature Learning", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Top-heavy design + separable 3D convolutions + spatio-temporal gating. ECCV 2018 - arXiv 1712.04851", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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