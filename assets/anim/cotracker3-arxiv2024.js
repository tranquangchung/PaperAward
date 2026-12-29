(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Why pseudo-labels", "synthetic tracks are free; real footage breaks them", function (g) {
    head(g, "The synthetic-to-real gap");
    S("rect", { x: 60, y: 168, width: 160, height: 104, rx: 4, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 60, 158, "Kubric synthetic frame", { "font-size": 12, fill: C.sub });
    var sPath = S("path", { d: "M 76 240 Q 140 180 204 232", fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    var sBall = S("circle", { cx: 76, cy: 240, r: 5, fill: C.teal }, g);
    var sDots = [];
    for (var i = 0; i < 5; i++) sDots.push(S("circle", { cx: 76 + i * 32, cy: 228 - Math.sin(i / 4 * Math.PI) * 44, r: 2.5, fill: C.teal }, g));
    TX(g, 60, 292, "perfect labels for free", { "font-size": 12, fill: C.teal });
    arrow(g, 236, 220, 296, 220, C.line);
    TX(g, 238, 208, "gap", { "font-size": 12, fill: C.red });
    S("rect", { x: 312, y: 168, width: 200, height: 104, rx: 4, fill: "#1a2230", stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 312, 158, "real video frame", { "font-size": 12, fill: C.sub });
    S("rect", { x: 330, y: 196, width: 46, height: 60, rx: 8, fill: C.blue, opacity: 0.5 }, g);
    S("circle", { cx: 353, cy: 186, r: 9, fill: C.blue, opacity: 0.6 }, g);
    S("rect", { x: 420, y: 176, width: 52, height: 84, fill: "#0b0e13", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 418, 274, "occluder", { "font-size": 11, fill: C.dim });
    var rDots = [];
    for (var j = 0; j < 5; j++) rDots.push(S("circle", { cx: 330 + j * 38, cy: 214 + (j % 2) * 10, r: 2.5, fill: C.red }, g));
    TX(g, 312, 292, "tracks drift or vanish when hidden", { "font-size": 12, fill: C.red });
    var note = S("rect", { x: 560, y: 180, width: 340, height: 80, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 576, 206, "annotating real tracks by hand:", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    TX(g, 576, 226, "impractical at 15M-video scale", { "font-size": 12, fill: C.sub });
    TX(g, 576, 246, "unlabeled videos are everywhere", { "font-size": 12, fill: C.sub });
    chip(g, 40, 424, 880, 40, "SYNTHETIC DATA GIVES FREE LABELS BUT A DOMAIN GAP - REAL FOOTAGE NEEDS ANOTHER SOURCE.", C.red);
    return { update: function (tt) {
      var p = (tt * 1.6) % 1;
      sBall.setAttribute("cx", 76 + p * 128);
      sBall.setAttribute("cy", 240 - Math.sin(p * Math.PI) * 48);
      for (var j = 0; j < 5; j++) {
        var hidden = j === 2 || j === 3;
        rDots[j].setAttribute("opacity", hidden ? 0.15 + 0.2 * Math.abs(Math.sin(tt * Math.PI * 3 + j)) : 1);
      }
      note.setAttribute("stroke-width", 2 + Math.abs(Math.sin(tt * Math.PI * 2)) * 1.5);
    } };
  });

  step("The recipe", "frozen teachers pseudo-label unlabeled videos", function (g) {
    head(g, "Pseudo-labeling with frozen teachers");
    for (var i = 0; i < 8; i++) S("rect", { x: 56 + i * 30, y: 180, width: 26, height: 20, rx: 2, fill: C.blue, opacity: 0.35 }, g);
    S("circle", { cx: 69, cy: 190, r: 3, fill: C.orange }, g);
    S("circle", { cx: 129, cy: 190, r: 3, fill: C.orange }, g);
    S("circle", { cx: 219, cy: 190, r: 3, fill: C.orange }, g);
    TX(g, 56, 220, "1 unlabeled video", { "font-size": 12, fill: C.sub });
    TX(g, 56, 236, "8 frames, 384 SIFT queries", { "font-size": 12, fill: C.orange });
    arrow(g, 300, 196, 340, 196, C.line);
    var tBox = S("rect", { x: 344, y: 164, width: 170, height: 76, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    S("rect", { x: 358, y: 176, width: 14, height: 10, rx: 2, fill: C.purple }, g);
    S("path", { d: "M 361 176 L 361 170 Q 365 164 369 170 L 369 176", fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
    TX(g, 380, 186, "teacher, FROZEN", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    TX(g, 358, 206, "1 of 4 sampled per batch:", { "font-size": 11, fill: C.sub });
    TX(g, 358, 222, "CT3 on/off, CoTracker, TAPIR", { "font-size": 10, fill: C.sub });
    arrow(g, 518, 196, 558, 196, C.line);
    var lCard = S("rect", { x: 562, y: 164, width: 130, height: 76, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("path", { d: "M 576 214 L 600 200 L 624 208 L 650 190 L 678 198", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 576, 184, "pseudo-labels P*", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    TX(g, 576, 232, "tracks only", { "font-size": 11, fill: C.sub });
    arrow(g, 696, 196, 736, 196, C.line);
    var sBox = S("rect", { x: 740, y: 164, width: 160, height: 76, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 756, 186, "STUDENT", { "font-size": 14, fill: C.teal, "font-weight": 800 });
    TX(g, 756, 206, "L_track supervision", { "font-size": 11, fill: C.sub });
    TX(g, 756, 222, "conf/vis head frozen", { "font-size": 11, fill: C.sub });
    var flow = S("circle", { cx: 520, cy: 196, r: 4, fill: C.teal }, g);
    TX(g, 56, 280, "15k videos, 15k iterations, lr 5e-5  -  0.1% of BootsTAPIR's data", { "font-size": 13, fill: C.ink });
    TX(g, 56, 304, "same synthetic base => the student can overtake its teachers", { "font-size": 12, fill: C.sub });
    chip(g, 40, 424, 880, 40, "NO HUMANS IN THE LOOP: TEACHERS LABEL 15K REAL VIDEOS AND THE STUDENT LEARNS FROM THEM.", C.purple);
    return { update: function (tt) {
      var p = (tt * 1.5) % 1;
      flow.setAttribute("cx", 520 + p * 216);
      flow.setAttribute("opacity", p < 0.9 ? 1 : 0);
      sBox.setAttribute("stroke-width", 2 + 2 * Math.abs(Math.sin(tt * Math.PI * 2)));
    } };
  });

  step("Architecture", "one transformer refines everything", function (g) {
    head(g, "4D correlation + one shared transformer");
    S("rect", { x: 56, y: 160, width: 84, height: 60, rx: 3, fill: "#1a2230", stroke: C.line, "stroke-width": 1.5 }, g);
    S("circle", { cx: 88, cy: 190, r: 4, fill: C.orange }, g);
    S("rect", { x: 76, y: 178, width: 24, height: 24, fill: "none", stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3 3" }, g);
    TX(g, 56, 148, "query frame", { "font-size": 11, fill: C.sub });
    var strip = [];
    for (var i = 0; i < 5; i++) {
      strip.push(S("rect", { x: 180 + i * 62, y: 160, width: 52, height: 60, rx: 3, fill: "#1a2230", stroke: C.line, "stroke-width": 1 }, g));
      S("circle", { cx: 196 + i * 62 + i * 6, cy: 196 - i * 5, r: 3, fill: C.blue }, g);
      TX(g, 180 + i * 62, 234, "frame t-" + (4 - i), { "font-size": 10, fill: C.dim });
    }
    var vol = S("rect", { x: 510, y: 160, width: 150, height: 60, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 522, 184, "4D correlation", { "font-size": 13, fill: C.red, "font-weight": 700 });
    TX(g, 522, 202, "(2Δ+1)^4 per scale", { "font-size": 12, fill: C.sub });
    arrow(g, 144, 190, 176, 190, C.line);
    arrow(g, 484, 190, 506, 190, C.line);
    TX(g, 56, 262, "token per point, per frame:", { "font-size": 12, fill: C.sub });
    var cells = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
      cells.push({ el: S("rect", { x: 56 + c * 34, y: 274 + r * 26, width: 30, height: 22, rx: 3, fill: C.blue, opacity: 0.25 }, g), k: r * 6 + c });
    }
    var comp = TX(g, 56, 368, "G = (displacements, C, V, Corr) per point per frame", { "font-size": 12, fill: C.blue });
    var psi = S("rect", { x: 510, y: 268, width: 150, height: 66, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 524, 292, "transformer", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    TX(g, 524, 310, "time + cross-track attn", { "font-size": 10, fill: C.sub });
    arrow(g, 264, 300, 506, 300, C.line);
    var outs = [];
    ["P tracks", "C conf", "V vis"].forEach(function (lab, idx) {
      outs.push(TX(g, 700, 272 + idx * 22, lab, { "font-size": 12, fill: C.teal, "font-weight": 700 }));
    });
    arrow(g, 664, 300, 694, 300, C.line);
    var loop = S("path", { d: "M 585 264 Q 585 246 460 246 Q 340 246 340 264", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    TX(g, 352, 262, "repeat M times, re-correlate", { "font-size": 11, fill: C.orange });
    chip(g, 40, 424, 880, 40, "ONE TRANSFORMER OUTPUTS TRACK, CONFIDENCE AND VISIBILITY INCREMENTS - M TIMES.", C.teal);
    return { update: function (tt) {
      var k = Math.floor(tt * 18) % 18;
      for (var idx = 0; idx < cells.length; idx++) cells[idx].el.setAttribute("opacity", idx === k ? 0.9 : 0.25);
      comp.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(tt * Math.PI * 2)));
      psi.setAttribute("stroke-width", 2 + 1.5 * Math.abs(Math.sin(tt * Math.PI * 2)));
      loop.setAttribute("stroke-dashoffset", -tt * 60);
    } };
  });

  step("Two modes", "real-time window vs whole-video interpolation", function (g) {
    head(g, "Online slides; offline sees both sides");
    var i;
    for (i = 0; i < 16; i++) S("rect", { x: 60 + i * 52, y: 170, width: 46, height: 30, rx: 2, fill: C.blue, opacity: 0.22 }, g);
    var win = S("rect", { x: 60, y: 164, width: 218, height: 42, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    TX(g, 60, 152, "online: 16-frame window, stride 8, forward-only", { "font-size": 12, fill: C.teal });
    TX(g, 60, 230, "forward-only: 405 us/frame/point - the window runs ahead of the video", { "font-size": 12, fill: C.sub });
    for (i = 0; i < 16; i++) S("rect", { x: 60 + i * 52, y: 290, width: 46, height: 30, rx: 2, fill: C.blue, opacity: 0.22 }, g);
    S("rect", { x: 320, y: 284, width: 208, height: 42, fill: "#0b0e13", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 366, 344, "occlusion", { "font-size": 11, fill: C.dim });
    var dL = S("path", { d: "M 80 305 L 320 305", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    var dR = S("path", { d: "M 528 305 L 860 305", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    arrow(g, 296, 305, 316, 305, C.orange);
    arrow(g, 552, 305, 532, 305, C.orange);
    TX(g, 60, 276, "offline: whole video, both directions", { "font-size": 12, fill: C.orange });
    TX(g, 560, 276, "209 us/frame/point", { "font-size": 12, fill: C.sub });
    TX(g, 56, 372, "the offline model interpolates the hidden span from both sides; it is more accurate but cannot run ahead", { "font-size": 12, fill: C.sub });
    chip(g, 40, 424, 880, 40, "SAME NETWORK, TWO DEPLOYMENTS: A REAL-TIME WINDOW AND A WHOLE-VIDEO INTERPOLATOR.", C.blue);
    return { update: function (tt) {
      var p = (tt * 0.7) % 1;
      win.setAttribute("x", 60 + p * 448);
      dL.setAttribute("stroke-dashoffset", -tt * 40);
      dR.setAttribute("stroke-dashoffset", tt * 40);
    } };
  });

  step("Ablations", "every ingredient earns its place", function (g) {
    head(g, "What each simplification and ingredient buys");
    var base = 350;
    function bar(x, hF, fill, lab, val) {
      var r = S("rect", { x: x, y: base, width: 26, height: 0, fill: fill, opacity: 0.9 }, g);
      var t = TX(g, x - 4, base - 6, val, { "font-size": 11, fill: C.ink });
      t.setAttribute("opacity", 0);
      TX(g, x - 8, base + 16, lab, { "font-size": 10, fill: C.dim });
      return { r: r, t: t, h: hF };
    }
    TX(g, 60, 160, "cross-track attention (Dynamic Replica)", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    var A = [bar(80, 38, C.dim, "off", "71.3"), bar(112, 47, C.blue, "on", "72.9"), bar(180, 35, C.dim, "off", "35.9"), bar(212, 66, C.red, "on", "41.0")];
    TX(g, 84, 382, "visible points", { "font-size": 10, fill: C.dim });
    TX(g, 186, 382, "occluded points", { "font-size": 10, fill: C.dim });
    TX(g, 400, 160, "teacher mix (TAP-Vid mean)", { "font-size": 12, fill: C.purple, "font-weight": 700 });
    var B = [bar(420, 30, C.dim, "none", "74.5"), bar(470, 44, C.orange, "1 of 4", "75.7"), bar(520, 58, C.teal, "all 4", "76.8")];
    TX(g, 400, 384, "dropping any teacher costs accuracy", { "font-size": 10, fill: C.dim });
    var cBox = S("rect", { x: 690, y: 180, width: 220, height: 110, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 706, 208, "frozen conf/vis head", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    TX(g, 706, 232, "+0.8 AJ   +3.9 OA", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(g, 706, 256, "real videos have no", { "font-size": 11, fill: C.sub });
    TX(g, 706, 272, "conf/vis ground truth", { "font-size": 11, fill: C.sub });
    TX(g, 60, 400, "left: delta-vis-avg on visible / occluded points; middle: mean over TAP-Vid; higher is better", { "font-size": 10, fill: C.dim });
    chip(g, 40, 424, 880, 40, "CROSS-TRACK ATTENTION SAVES OCCLUSIONS; TEACHER DIVERSITY AND A FROZEN HEAD ADD THE REST.", C.orange);
    var all = A.concat(B);
    return { update: function (tt) {
      var p = ease(clamp(tt * 1.6, 0, 1));
      for (var k = 0; k < all.length; k++) {
        var h = all[k].h * p;
        all[k].r.setAttribute("height", h);
        all[k].r.setAttribute("y", base - h);
        all[k].t.setAttribute("y", base - h - 6);
        all[k].t.setAttribute("opacity", p);
      }
      cBox.setAttribute("stroke-width", 2 + Math.abs(Math.sin(tt * Math.PI * 2)) * 1.5);
    } };
  });

  step("The payoff", "TAP-Vid mean visibility accuracy", function (g) {
    head(g, "15k pseudo-labeled videos vs 15M real ones");
    var base = 360;
    TX(g, 60, 158, "TAP-Vid mean delta-vis-avg (higher is better)", { "font-size": 12, fill: C.sub });
    var data = [
      { x: 90, v: 68.0, c: C.dim, n1: "TAPIR", n2: "Kubric only" },
      { x: 250, v: 73.1, c: C.blue, n1: "CoTracker", n2: "Kubric only" },
      { x: 410, v: 75.0, c: C.orange, n1: "BootsTAPIR", n2: "Kub + 15M real" },
      { x: 570, v: 76.1, c: C.teal, n1: "CT3 online", n2: "Kub + 15k pseudo" },
      { x: 730, v: 76.6, c: C.teal, n1: "CT3 offline", n2: "Kub + 15k pseudo" }
    ];
    var bars = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      var h = (d.v - 60) * 6;
      var r = S("rect", { x: d.x, y: base, width: 80, height: 0, fill: d.c, opacity: 0.9 }, g);
      var t = TX(g, d.x + 18, base - 6, d.v.toFixed(1), { "font-size": 13, fill: C.ink, "font-weight": 700 });
      t.setAttribute("opacity", 0);
      TX(g, d.x + 4, base + 18, d.n1, { "font-size": 11, fill: C.ink });
      TX(g, d.x + 4, base + 33, d.n2, { "font-size": 10, fill: C.dim });
      bars.push({ r: r, t: t, h: h, d: d });
    }
    S("line", { x1: 60, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var glow = bars[4];
    TX(g, 60, 408, "CoTracker3 beats BootsTAPIR on every TAP-Vid metric with 0.1% of its training data", { "font-size": 12, fill: C.teal });
    chip(g, 40, 424, 880, 40, "PSEUDO-LABELING 15K UNLABELED VIDEOS BEATS FINE-TUNING ON 15 MILLION REAL ONES.", C.teal);
    return { update: function (tt) {
      var p = ease(clamp(tt * 1.4, 0, 1));
      for (var k = 0; k < bars.length; k++) {
        var h = bars[k].h * p;
        bars[k].r.setAttribute("height", h);
        bars[k].r.setAttribute("y", base - h);
        bars[k].t.setAttribute("y", base - h - 6);
        bars[k].t.setAttribute("opacity", p);
      }
      glow.r.setAttribute("stroke", C.ink);
      glow.r.setAttribute("stroke-width", 1 + Math.abs(Math.sin(tt * Math.PI * 2)) * 1.5);
    } };
  });

function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CoTracker3: Simpler and Better Point Tracking by Pseudo-Labelling Real Videos", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen teachers pseudo-label real videos; one transformer refines tracks, confidence, and visibility.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

