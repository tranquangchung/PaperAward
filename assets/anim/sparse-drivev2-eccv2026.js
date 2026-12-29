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
  step("A density sweep on Hydra-MDP: every doubling of anchors helps, and nothing saturates.", "Table 1: EPDMS on NAVSIM v2 vs vocabulary size; 32768 anchors runs out of memory.", function (g) {
      head(g, "Denser Vocabulary, Better Planning");
      var vals = [85.02, 85.8, 86.33, 86.78, 87.35];
      var labs = ["1024", "2048", "4096", "8192", "16384"];
      var bars = [];
      var x0 = 70, base = 380, maxH = 200;
      S("line", { x1: 50, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (var i = 0; i < 5; i++) {
        var h = (vals[i] - 84.5) / 3.2 * maxH;
        var bx = x0 + i * 100;
        var r = S("rect", { x: bx, y: base, width: 64, height: 0, fill: i === 4 ? C.teal : C.blue, rx: 3 }, g);
        bars.push([r, h, bx]);
        TX(g, bx + 32, base + 22, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var vl = TX(g, bx + 32, base - h - 8, vals[i].toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        bars[i].push(vl);
      }
      S("line", { x1: 560, y1: base, x2: 560, y2: 200, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 620, 230, "32768:", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(g, 620, 252, "OOM", { "font-size": 20, "font-weight": 800, fill: C.red });
      TX(g, 620, 280, "48 GB GPU", { "font-size": 13, fill: C.sub });
      TX(g, 620, 330, "+0.78", { "font-size": 13, fill: C.dim });
      TX(g, 620, 352, "+0.53", { "font-size": 13, fill: C.dim });
      TX(g, 620, 374, "+0.45", { "font-size": 13, fill: C.dim });
      TX(g, 620, 396, "+0.57", { "font-size": 13, fill: C.dim });
      var ch = chip(g, 540, 430, 400, 40, "NO SATURATION - JUST NOT ENOUGH MEMORY", C.teal);
      return { update: function (tt) {
        for (var i = 0; i < bars.length; i++) {
          var u = ease(clamp(tt * 6 - i * 0.9));
          bars[i][0].setAttribute("height", bars[i][1] * u);
          bars[i][0].setAttribute("y", base - bars[i][1] * u);
          bars[i][3].setAttribute("opacity", u > 0.9 ? 1 : 0);
        }
        ch.setAttribute("opacity", clamp(tt * 5 - 4));
      } };
    });
  step("Split each trajectory: the geometric path keeps shape, the velocity profile keeps speed.", "Factorization (p, v) = D(tau): arc-length resampling for paths, finite differences for speeds.", function (g) {
      head(g, "Factorize: Shape + Speed");
      S("rect", { x: 50, y: 160, width: 260, height: 220, fill: "none", stroke: C.line, "stroke-width": 1.5, rx: 8 }, g);
      TX(g, 180, 185, "Original trajectory", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M 80 340 C 130 330 170 280 200 240 C 230 200 260 205 285 215", stroke: C.purple, "stroke-width": 3, fill: "none" }, g);
      S("circle", { cx: 80, cy: 340, r: 5, fill: C.teal }, g);
      TX(g, 62, 358, "t=0", { "font-size": 12, fill: C.dim });
      TX(g, 272, 205, "t=T", { "font-size": 12, fill: C.dim });
      arrow(g, 320, 220, 400, 190, C.orange);
      arrow(g, 320, 300, 400, 330, C.teal);
      TX(g, 330, 195, "Extract path", { "font-size": 13, fill: C.orange });
      TX(g, 322, 322, "Compute speed", { "font-size": 13, fill: C.teal });
      S("rect", { x: 410, y: 150, width: 240, height: 120, fill: "none", stroke: C.orange, "stroke-width": 1.5, rx: 8 }, g);
      TX(g, 530, 172, "Geometric path (p)", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("path", { d: "M 440 250 C 480 240 510 215 540 205 C 570 196 600 198 625 205", stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      TX(g, 440, 258, "spaced by distance ds", { "font-size": 12, fill: C.dim });
      S("rect", { x: 410, y: 290, width: 240, height: 120, fill: "none", stroke: C.teal, "stroke-width": 1.5, rx: 8 }, g);
      TX(g, 530, 312, "Velocity profile (v)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var vbars = [14, 22, 30, 26, 12, 8];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 445 + i * 32, y: 385 - vbars[i] * 2, width: 18, height: vbars[i] * 2, fill: C.teal, rx: 2 }, g);
      }
      TX(g, 445, 402, "every dt, no geometry", { "font-size": 12, fill: C.dim });
      var ch = chip(g, 680, 200, 250, 40, "SHAPE AND SPEED, DECOUPLED", C.purple);
      var ch2 = chip(g, 680, 260, 250, 64, "tau = C(p, v): lossless rebuild", C.blue);
      return { update: function (tt) {
        ch.setAttribute("opacity", clamp(tt * 4 - 1.5));
        ch2.setAttribute("opacity", clamp(tt * 4 - 2.5));
      } };
    });
  step("Cluster demos into 1024 paths and 256 velocities; every pair composes into a trajectory.", "Combinatorial coverage: the vocabulary becomes 262,144 anchors while storage stays tiny.", function (g) {
      head(g, "Compose: 1024 x 256 = 262,144");
      var paths = [[70, 170, "M 0 40 C 10 20 30 5 60 0"], [190, 170, "M 0 40 C 5 15 15 0 40 -2"], [310, 170, "M 0 40 C 25 35 45 20 55 -5"], [430, 170, "M 0 40 C 0 15 25 10 60 20"]];
      TX(g, 105, 155, "paths (K-Means on demos)", { "font-size": 13, fill: C.sub });
      var pg = [];
      for (var i = 0; i < 4; i++) {
        var pgp = S("g", { transform: "translate(" + paths[i][0] + "," + paths[i][1] + ")" }, g);
        S("rect", { x: -8, y: -12, width: 80, height: 66, fill: "none", stroke: C.orange, "stroke-width": 1.2, rx: 6 }, pgp);
        S("path", { d: paths[i][2], stroke: C.orange, "stroke-width": 3, fill: "none", transform: "translate(8,10)" }, pgp);
        pg.push(pgp);
      }
      var vels = [[610, 170], [690, 170]];
      TX(g, 610, 155, "velocities", { "font-size": 13, fill: C.sub });
      var vg = [];
      var vshape = [[10, 20, 30, 34], [24, 30, 20, 6]];
      for (var j = 0; j < 2; j++) {
        var vgp = S("g", { transform: "translate(" + vels[j][0] + "," + vels[j][1] + ")" }, g);
        S("rect", { x: -8, y: -12, width: 66, height: 66, fill: "none", stroke: C.teal, "stroke-width": 1.2, rx: 6 }, vgp);
        for (var k = 0; k < 4; k++) {
          S("rect", { x: 4 + k * 14, y: 44 - vshape[j][k], width: 9, height: vshape[j][k], fill: C.teal, rx: 2 }, vgp);
        }
        vg.push(vgp);
      }
      var grid = [];
      for (var a = 0; a < 3; a++) {
        for (var b = 0; b < 3; b++) {
          var cx = 150 + b * 130, cy = 300 + a * 60;
          var gc = S("g", {}, g);
          S("rect", { x: cx - 10, y: cy - 14, width: 96, height: 40, fill: "none", stroke: C.line, "stroke-width": 1.2, rx: 6 }, gc);
          S("path", { d: "M 0 18 C 20 14 45 4 70 0", stroke: C.purple, "stroke-width": 2.5, fill: "none", transform: "translate(" + (cx + 2) + "," + cy + ") scale(" + (0.7 + a * 0.2) + ",1)" }, gc);
          S("circle", { cx: cx + 66 + a * 4, cy: cy + 2 + (2 - a) * 3, r: 4, fill: C.blue }, gc);
          grid.push(gc);
        }
      }
      TX(g, 560, 320, "...", { "font-size": 24, fill: C.dim });
      arrow(g, 200, 240, 200, 280, C.line);
      arrow(g, 640, 240, 450, 280, C.line);
      TX(g, 150, 275, "compose every pair", { "font-size": 13, fill: C.sub });
      var ch = chip(g, 540, 386, 400, 40, "1024 x 256 = 262,144 - 32x DENSER", C.orange);
      var ch2 = chip(g, 540, 434, 400, 36, "prior vocabularies: 8192 anchors", C.dim);
      return { update: function (tt) {
        for (var n = 0; n < grid.length; n++) {
          grid[n].setAttribute("opacity", clamp(tt * 5 - n * 0.35));
        }
        ch.setAttribute("opacity", clamp(tt * 4 - 2.5));
        ch2.setAttribute("opacity", clamp(tt * 4 - 3.2));
      } };
    });
  step("Score paths and velocities against the scene on their own, and kill the hopeless ones early.", "Coarse factorized scoring: cross-attention for velocities, deformable aggregation along paths.", function (g) {
      head(g, "Prune Before You Compose");
      TX(g, 70, 165, "path anchors", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var pd = ["M 0 40 C 2 20 4 8 8 0", "M 0 40 C 15 30 35 25 60 22", "M 0 40 C 20 35 40 20 50 0", "M 0 40 C 25 38 50 38 62 36"];
      var kills = [0, 1, 0, 1];
      var keep = [1, 1, 1, 0];
      for (var i = 0; i < 4; i++) {
        var y = 185 + i * 62;
        var col = kills[i] ? C.red : C.orange;
        S("rect", { x: 60, y: y, width: 64, height: 50, fill: "none", stroke: col, "stroke-width": 1.5, rx: 6 }, g);
        S("path", { d: pd[i], stroke: col, "stroke-width": 3, fill: "none", transform: "translate(66," + (y + 6) + ") scale(0.8)" }, g);
        if (kills[i]) {
          S("line", { x1: 55, y1: y + 45, x2: 130, y2: y + 2, stroke: C.red, "stroke-width": 2.5 }, g);
          TX(g, 135, y + 30, "sharp turn on highway", { "font-size": 12, fill: C.red });
        }
      }
      TX(g, 320, 165, "velocity anchors", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var vsh = [[8, 16, 26, 36], [20, 30, 38, 40], [30, 24, 12, 4], [14, 22, 28, 30]];
      var vkill = [0, 0, 1, 0];
      for (var j = 0; j < 4; j++) {
        var vy = 185 + j * 62;
        var vcol = vkill[j] ? C.red : C.teal;
        S("rect", { x: 310, y: vy, width: 64, height: 50, fill: "none", stroke: vcol, "stroke-width": 1.5, rx: 6 }, g);
        for (var k = 0; k < 4; k++) {
          S("rect", { x: 320 + k * 14, y: vy + 42 - vsh[j][k], width: 9, height: vsh[j][k], fill: vcol, rx: 2 }, g);
        }
        if (vkill[j]) {
          S("line", { x1: 305, y1: vy + 45, x2: 380, y2: vy + 2, stroke: C.red, "stroke-width": 2.5 }, g);
          TX(g, 385, vy + 30, "80 km/h in traffic", { "font-size": 12, fill: C.red });
        }
      }
      arrow(g, 470, 250, 540, 250, C.line);
      var b1 = S("g", {}, g);
      S("rect", { x: 550, y: 210, width: 170, height: 80, fill: "none", stroke: C.blue, "stroke-width": 1.5, rx: 8 }, b1);
      TX(g, 635, 240, "top 128 x 64", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 635, 265, "decoder layer 1", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 730, 250, 790, 250, C.line);
      var b2 = S("g", {}, g);
      S("rect", { x: 800, y: 210, width: 130, height: 80, fill: "none", stroke: C.teal, "stroke-width": 1.5, rx: 8 }, b2);
      TX(g, 865, 240, "20 x 20", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 865, 265, "= 400 left", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var ch = chip(g, 60, 450, 500, 40, "INDEPENDENT SCORES FILTER THE CARTESIAN PRODUCT", C.orange);
      return { update: function (tt) {
        b1.setAttribute("opacity", clamp(tt * 4 - 1.5));
        b2.setAttribute("opacity", clamp(tt * 4 - 2.2));
        ch.setAttribute("opacity", clamp(tt * 4 - 3));
      } };
    });
  step("Compose survivors, fuse their embeddings, re-check against the scene, and pick the winner.", "Fine scoring: fusion e_p + e_v, deformable re-conditioning, then the metric-weighted argmax.", function (g) {
      head(g, "Fine-Grade Scoring on 400 Survivors");
      var steps = [[60, 200, "Fuse", "e_tau = e_p + e_v", C.blue], [300, 200, "Re-condition", "vs scene F, fixes p-v coupling", C.purple], [540, 200, "Score", "s_tau = f(e_tau)", C.teal], [780, 200, "Argmax", "metric-weighted sub-scores", C.orange]];
      var gs = [];
      for (var i = 0; i < 4; i++) {
        var s = steps[i];
        var gg = S("g", {}, g);
        S("rect", { x: s[0], y: s[1], width: (i === 1 ? 200 : 180), height: 90, fill: "none", stroke: s[4], "stroke-width": 1.5, rx: 10 }, gg);
        TX(gg, s[0] + (i === 1 ? 100 : 90), s[1] + 35, s[2], { "font-size": 16, "font-weight": 800, fill: s[4], "text-anchor": "middle" });
        TX(gg, s[0] + (i === 1 ? 100 : 90), s[1] + 62, s[3], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        gs.push(gg);
        if (i < 3) arrow(g, s[0] + (i === 1 ? 210 : 190), s[1] + 45, steps[i + 1][0] - 10, s[1] + 45, C.line);
      }
      S("path", { d: "M 120 380 C 220 360 330 330 430 320", stroke: C.dim, "stroke-width": 2.5, fill: "none" }, g);
      S("path", { d: "M 120 380 C 200 375 300 372 420 372", stroke: C.dim, "stroke-width": 2.5, fill: "none" }, g);
      var win = S("path", { d: "M 120 380 C 210 350 330 335 460 312", stroke: C.teal, "stroke-width": 3.5, fill: "none" }, g);
      S("circle", { cx: 460, cy: 312, r: 6, fill: C.teal }, g);
      TX(g, 130, 405, "candidates from the grid", { "font-size": 13, fill: C.dim });
      TX(g, 472, 317, "winner", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 452, 400, "sharp turn + high speed never reaches this stage", { "font-size": 13, fill: C.red });
      var ch = chip(g, 60, 440, 480, 40, "ONE EXPENSIVE PASS - ONLY ON 400 CANDIDATES", C.teal);
      return { update: function (tt) {
        for (var n = 0; n < gs.length; n++) gs[n].setAttribute("opacity", clamp(tt * 5 - n * 0.8));
        win.setAttribute("opacity", clamp(tt * 4 - 3));
        ch.setAttribute("opacity", clamp(tt * 4 - 3.5));
      } };
    });
  step("On NAVSIM v1 the 21.8M-parameter scorer beats every diffusion- and flow-based planner.", "SparseDriveV2: 92.0 PDMS with ResNet-34 - no dynamic trajectory generation anywhere.", function (g) {
      head(g, "Scoring Beats Generation");
      var rows = [["SparseDriveV2 (R34)", 92.0, C.teal], ["ipad (R34)", 91.7, C.blue], ["DiffusionDriveV2 (R34)", 91.2, C.blue], ["Hydra-MDP (V2-99)", 90.3, C.dim], ["DriveSuprim (R34)", 89.9, C.dim]];
      var bars = [];
      var x0 = 330, maxW = 480, min = 89.0;
      for (var i = 0; i < rows.length; i++) {
        var y = 175 + i * 48;
        TX(g, 40, y + 24, rows[i][0], { "font-size": 14, "font-weight": i === 0 ? 800 : 500, fill: i === 0 ? C.ink : C.sub });
        var w = (rows[i][1] - min) / 3.2 * maxW;
        var r = S("rect", { x: x0, y: y + 6, width: 0, height: 26, fill: rows[i][2], rx: 4 }, g);
        bars.push([r, w]);
        var vl = TX(g, x0 + w + 10, y + 25, rows[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
        bars[i].push(vl);
      }
      S("line", { x1: x0, y1: 160, x2: x0, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 330, 445, "PDMS, NAVSIM v1 navtest", { "font-size": 13, fill: C.dim });
      var ch = chip(g, 540, 420, 400, 40, "SCORING IS ALL YOU NEED", C.teal);
      return { update: function (tt) {
        for (var n = 0; n < bars.length; n++) {
          var u = ease(clamp(tt * 5 - n * 0.7));
          bars[n][0].setAttribute("width", bars[n][1] * u);
          bars[n][2].setAttribute("opacity", u > 0.95 ? 1 : 0);
        }
        ch.setAttribute("opacity", clamp(tt * 4 - 3));
      } };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SparseDriveV2: Scoring is All You Need for End-to-End Autonomous Driving", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Factorize trajectories into paths and speeds: 262,144 candidates, scored coarse-to-fine.", { "font-size": 16, fill: C.sub });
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

