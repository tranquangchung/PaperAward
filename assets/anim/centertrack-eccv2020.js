/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  /* ---------- Scene 1: the 2020 status quo ---------- */
  step("Tracking-by-detection: a detector pass per frame, then a separate association stage.",
    "MOT17 test | Tracktor v2: 56.5 MOTA at 666 ms + detection time",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 60, 118, "stage 1: detect every frame", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var fr = ["frame t", "frame t+1", "frame t+2"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 136 + i * 78, width: 210, height: 62, rx: 6, fill: C.slate, stroke: C.line }, g0);
        TX(g0, 70, 156 + i * 78, fr[i], { "font-size": 11, fill: C.sub });
        S("rect", { x: 150 + i * 12, y: 162 + i * 78, width: 34, height: 26, rx: 3, fill: "none", stroke: C.teal }, g0);
        S("rect", { x: 200 - i * 8, y: 166 + i * 78, width: 28, height: 22, rx: 3, fill: "none", stroke: C.blue }, g0);
      }
      arrow(g0, 285, 230, 330, 230, C.dim);
      TX(g1, 345, 118, "stage 2: associate boxes", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var st = ["Kalman filter motion", "ReID appearance embeddings", "bipartite / graph matching"];
      for (var j = 0; j < st.length; j++) {
        S("rect", { x: 345, y: 136 + j * 52, width: 230, height: 40, rx: 6, fill: j === 2 ? C.line : C.slate, stroke: j === 2 ? C.orange : C.line }, g1);
        TX(g1, 460, 161 + j * 52, st[j], { "text-anchor": "middle", "font-size": 12, fill: C.ink });
      }
      TX(g1, 345, 320, "slow, and detection is frozen first", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 620, y: 136, width: 300, height: 180, rx: 10, fill: "none", stroke: C.teal, "stroke-dasharray": "7 6" }, g2);
      TX(g2, 770, 190, "?", { "text-anchor": "middle", "font-size": 50, fill: C.teal, "font-weight": 800 });
      TX(g2, 770, 232, "one network that detects", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      TX(g2, 770, 254, "and associates at once?", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 620, 350, "67.8 MOTA MOT17, 57 ms - it can (Table 1)", { fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(g, 480, 430, "association should be almost free", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 2, 0, 1)); fade([g1], clamp((t - 0.3) * 2, 0, 1)); fade([g2], clamp((t - 0.6) * 2.2, 0, 1)); } };
    });

  /* ---------- Scene 2: objects as points ---------- */
  step("Track the center point: the same dot carries the identity across frames.",
    "Sec. 1 | Fig. 1: learn a 2D offset between adjacent frames",
    function (g) {
      var g0 = S("g", null, g);
      var tl = ["t = 0 s", "t = 0.5 s", "t = 1 s"];
      var dots = [[[150, 225], [235, 245]], [[172, 220], [255, 240]], [[196, 214], [274, 235]]];
      var cols = [C.teal, C.orange];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 300, y: 150, width: 240, height: 150, rx: 8, fill: C.slate, stroke: C.line }, g0);
        TX(g0, 70 + i * 300, 172, tl[i], { "font-size": 12, fill: C.sub });
        S("rect", { x: 60 + i * 300, y: 250, width: 240, height: 50, rx: 0, fill: C.line }, g0);
      }
      for (var f = 0; f < 3; f++) {
        for (var d = 0; d < 2; d++) {
          var cx = dots[f][d][0] + f * 300, cy = dots[f][d][1];
          S("circle", { cx: cx, cy: cy, r: 10, fill: cols[d], opacity: 0.35 }, g0);
          S("circle", { cx: cx, cy: cy, r: 4.5, fill: cols[d] }, g0);
        }
      }
      for (var d2 = 0; d2 < 2; d2++) {
        for (var a = 0; a < 2; a++) {
          arrow(g0, dots[a][d2][0] + a * 300 + 14, dots[a][d2][1] - 4, dots[a + 1][d2][0] + (a + 1) * 300 - 14, dots[a + 1][d2][1] - 4, C.red);
        }
      }
      TX(g0, 60, 340, "red arrows: predicted offset back to the previous frame", { fill: C.sub, "font-size": 13 });
      TX(g0, 60, 366, "association = is the prior dot close to p - offset?", { fill: C.sub, "font-size": 13 });
      TX(g, 480, 430, "the dot is the identity, not the box", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.6, 0, 1)); } };
    });

  /* ---------- Scene 3: the input stack ---------- */
  step("Inputs: current frame, previous frame, prior-center heatmap. Outputs: peaks, sizes, offsets.",
    "Sec. 4.1-4.2 | CenterNet + 4 input channels, 2 output channels",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      S("rect", { x: 50, y: 120, width: 130, height: 92, rx: 6, fill: C.slate, stroke: C.line }, g0);
      TX(g0, 115, 166, "I(t)", { "text-anchor": "middle", "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 50, y: 232, width: 130, height: 92, rx: 6, fill: C.slate, stroke: C.line }, g0);
      TX(g0, 115, 278, "I(t-1)", { "text-anchor": "middle", "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 50, y: 344, width: 130, height: 70, rx: 6, fill: C.line, stroke: C.violet }, g0);
      TX(g0, 115, 372, "H(t-1)", { "text-anchor": "middle", "font-size": 13, fill: C.violet, "font-weight": 700 });
      var hp = [[80, 380], [110, 392], [140, 378], [120, 402]];
      for (var h = 0; h < hp.length; h++) S("circle", { cx: hp[h][0], cy: hp[h][1], r: 4, fill: C.violet, opacity: 0.8 }, g0);
      TX(g0, 50, 432, "prior centers, conf > tau", { fill: C.dim, "font-size": 11 });
      arrow(g0, 190, 250, 250, 250, C.dim);
      S("rect", { x: 260, y: 190, width: 150, height: 120, rx: 10, fill: C.line, stroke: C.teal }, g0);
      TX(g0, 335, 240, "CenterTrack", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 800 });
      TX(g0, 335, 262, "DLA backbone", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      arrow(g0, 420, 250, 480, 170, C.dim);
      arrow(g0, 420, 250, 480, 250, C.dim);
      arrow(g0, 420, 250, 480, 330, C.dim);
      S("rect", { x: 490, y: 130, width: 420, height: 80, rx: 8, fill: C.slate, stroke: C.line }, g1);
      TX(g1, 510, 152, "Y(t): detection heatmap", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      var pk = [[560, 180], [640, 172], [720, 184], [800, 176], [860, 182]];
      for (var p = 0; p < pk.length; p++) { S("circle", { cx: pk[p][0], cy: pk[p][1], r: 9, fill: C.teal, opacity: 0.3 }, g1); S("circle", { cx: pk[p][0], cy: pk[p][1], r: 3.5, fill: C.teal }, g1); }
      S("rect", { x: 490, y: 220, width: 420, height: 60, rx: 8, fill: C.slate, stroke: C.line }, g1);
      TX(g1, 510, 242, "S(t): box sizes at peaks", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 600, y: 250, width: 40, height: 20, rx: 3, fill: "none", stroke: C.blue }, g1);
      S("rect", { x: 700, y: 248, width: 52, height: 24, rx: 3, fill: "none", stroke: C.blue }, g1);
      S("rect", { x: 820, y: 252, width: 34, height: 16, rx: 3, fill: "none", stroke: C.blue }, g1);
      S("rect", { x: 490, y: 290, width: 420, height: 80, rx: 8, fill: C.slate, stroke: C.line }, g1);
      TX(g1, 510, 312, "O(t): offset map (back to t-1)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      arrow(g1, 580, 340, 550, 340, C.red);
      arrow(g1, 680, 336, 646, 344, C.red);
      arrow(g1, 790, 342, 758, 336, C.red);
      arrow(g1, 870, 338, 840, 344, C.red);
      TX(g2, 490, 396, "one forward pass; association is read off the peaks", { fill: C.dim, "font-size": 13 });
      TX(g, 480, 430, "tracking-conditioned detection", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.35) * 2, 0, 1)); fade([g2], clamp((t - 0.7) * 2.5, 0, 1)); } };
    });

  /* ---------- Scene 4: greedy offset matching ---------- */
  step("Greedy matching: each peak looks back along its offset; closest unmatched prior keeps the ID.",
    "Sec. 4.2 | kappa = sqrt(w*h) | Hungarian matching changes nothing (Table 5)",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g);
      var prior = [[160, 250], [330, 190], [500, 300], [660, 200]];
      var curr = [[210, 262], [382, 198], [556, 312], [760, 330]];
      var ids = ["#3", "#7", "#1", "new"];
      for (var i = 0; i < 3; i++) {
        S("circle", { cx: prior[i][0], cy: prior[i][1], r: 6, fill: C.dim }, g0);
        arrow(g0, prior[i][0] + 10, prior[i][1] + 4, curr[i][0] - 12, curr[i][1] - 4, C.teal);
        S("circle", { cx: curr[i][0], cy: curr[i][1], r: 10, fill: C.teal, opacity: 0.3 }, g0);
        S("circle", { cx: curr[i][0], cy: curr[i][1], r: 4.5, fill: C.teal }, g0);
        TX(g0, curr[i][0] + 16, curr[i][1] - 10, ids[i], { "font-size": 12, fill: C.teal, "font-weight": 700 });
      }
      S("circle", { cx: curr[0][0], cy: curr[0][1], r: 34, fill: "none", stroke: C.violet, "stroke-dasharray": "5 5" }, g0);
      TX(g0, curr[0][0] + 40, curr[0][1] + 44, "kappa", { "font-size": 12, fill: C.violet });
      S("circle", { cx: prior[3][0], cy: prior[3][1], r: 6, fill: C.dim }, g0);
      S("circle", { cx: curr[3][0], cy: curr[3][1], r: 10, fill: C.red, opacity: 0.3 }, g0);
      S("circle", { cx: curr[3][0], cy: curr[3][1], r: 4.5, fill: C.red }, g0);
      TX(g0, curr[3][0] + 16, curr[3][1] - 10, "new ID", { "font-size": 12, fill: C.red, "font-weight": 700 });
      arrow(g0, curr[3][0] - 10, curr[3][1] - 8, prior[3][0] + 9, prior[3][1] + 11, C.dim);
      TX(g1, 60, 372, "process detections in descending confidence; unmatched prior inside kappa keeps the ID", { fill: C.sub, "font-size": 13 });
      TX(g1, 60, 396, "no appearance features, no graph: the offset already encodes the link", { fill: C.sub, "font-size": 13 });
      TX(g, 480, 430, "association is a distance lookup", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.7, 0, 1)); fade([g1], clamp((t - 0.5) * 2, 0, 1)); } };
    });

  /* ---------- Scene 5: ablation ---------- */
  step("The heatmap prior repairs detection; the learned offset repairs low-framerate association.",
    "Tables 4 and 6 | validation sets | bars to scale",
    function (g) {
      var bars = [];
      function mkbar(g, x, v, hmax, vmin, span, label, col, vstr) {
        var h = (v - vmin) / span * hmax;
        var r = S("rect", { x: x, y: 360, width: 54, height: 0, rx: 4, fill: col }, g);
        var t = TX(g, x + 27, 352, vstr, { "text-anchor": "middle", "font-size": 13, fill: C.ink, "font-weight": 700 });
        TX(g, x + 27, 382, label, { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        bars.push({ r: r, t: t, h: h });
      }
      var gA = S("g", null, g);
      TX(gA, 70, 116, "MOT17 val: MOTA", { "font-size": 14, "font-weight": 700, fill: C.ink });
      mkbar(gA, 70, 63.6, 200, 62, 4.5, "det only", C.slate, "63.6");
      mkbar(gA, 150, 63.9, 200, 62, 4.5, "no heatmap", C.blue, "63.9");
      mkbar(gA, 230, 65.8, 200, 62, 4.5, "no offset", C.orange, "65.8");
      mkbar(gA, 310, 66.1, 200, 62, 4.5, "full", C.teal, "66.1");
      var gB = S("g", null, g);
      TX(gB, 500, 116, "nuScenes val: AMOTA@0.2", { "font-size": 14, "font-weight": 700, fill: C.ink });
      mkbar(gB, 500, 18.1, 200, 0, 30, "det only", C.slate, "18.1");
      mkbar(gB, 580, 26.5, 200, 0, 30, "no heatmap", C.blue, "26.5");
      mkbar(gB, 660, 17.8, 200, 0, 30, "no offset", C.orange, "17.8");
      mkbar(gB, 740, 28.3, 200, 0, 30, "full", C.teal, "28.3");
      var gC = S("g", null, g);
      TX(gC, 920, 402, "heatmap prior: +2.2 MOT17 MOTA, fewer FNs (Table 4)", { "text-anchor": "end", "font-size": 12, fill: C.sub });
      TX(gC, 920, 422, "offset: +10.5 nuScenes AMOTA at 2 FPS (Tables 4, 6)", { "text-anchor": "end", "font-size": 12, fill: C.sub });
      TX(gC, 920, 442, "no noise injection: 34.4 MOTA (Table 5)", { "text-anchor": "end", "font-size": 12, fill: C.red });
      TX(g, 300, 430, "each part earns its place", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i], e = ease(clamp((t - i * 0.06) * 1.6, 0, 1));
          b.r.setAttribute("height", String(b.h * e));
          b.r.setAttribute("y", String(360 - b.h * e));
          b.t.setAttribute("y", String(352 - b.h * e));
          b.t.setAttribute("opacity", String(e));
        }
        fade([gC], clamp((t - 0.5) * 2, 0, 1));
      } };
    });

  /* ---------- Scene 6: headline results ---------- */
  step("One network, three state-of-the-art leaderboards, online and real-time.",
    "Tables 1-3 | test servers, accessed Mar 5 2020",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g);
      var cards = [
        [60, "67.8", "MOT17 test MOTA", "57 ms | 22 FPS | private det", C.teal],
        [350, "89.4", "KITTI test MOTA", "82 ms | 15 FPS | cars", C.blue],
        [640, "28.3", "nuScenes AMOTA@0.2", "45 ms | 28 FPS | monocular 3D", C.violet]
      ];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        S("rect", { x: c[0], y: 130, width: 260, height: 160, rx: 12, fill: C.line, stroke: c[4], "stroke-width": 2 }, g0);
        TX(g0, c[0] + 130, 200, c[1], { "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: c[4] });
        TX(g0, c[0] + 130, 232, c[2], { "text-anchor": "middle", "font-size": 14, fill: C.ink, "font-weight": 700 });
        TX(g0, c[0] + 130, 258, c[3], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      }
      TX(g1, 60, 330, "runner-ups:  MOT17 public 61.5 vs Tracktor v2 56.5  |  KITTI MASS 85.0  |  nuScenes baseline 6.9", { fill: C.sub, "font-size": 13 });
      TX(g1, 60, 356, "IDF1 still trails offline re-ID trackers - the one open trade (Sec. 5.4)", { fill: C.dim, "font-size": 13 });
      TX(g, 480, 430, "simpler, faster, and more accurate", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.45) * 2, 0, 1)); } };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CenterTrack: Tracking Objects as Points", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2020 | Zhou, Koltun, Krahuenbuehl | arXiv 2004.01177", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
