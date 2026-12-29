/* sun3d-iccv2013 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/sun3d-iccv2013.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - view-based vs place-centric ============ */
  step("Prior datasets hold one view of one room. SUN3D reconstructs whole apartments from video, with a camera pose for every frame.",
        "Figure 1 · Table 1", function (g) {
      S("rect", { x: 40, y: 116, width: 380, height: 210, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "VIEW-BASED  (SUN image, NYU Depth)", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 158, width: 150, height: 100, rx: 6, fill: "#0e1217", stroke: C.grey, opacity: 0 }, g);
      TX(g, 135, 214, "one view", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 60, 288, "part of a room · no camera poses", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 60, 308, "labels on sparse frames only", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("rect", { x: 460, y: 116, width: 460, height: 210, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 144, "PLACE-CENTRIC  (SUN3D)", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 480, y: 160, width: 180, height: 70, fill: "none", stroke: C.sub, opacity: 0 }, g);
      S("rect", { x: 660, y: 160, width: 120, height: 70, fill: "none", stroke: C.sub, opacity: 0 }, g);
      S("rect", { x: 480, y: 230, width: 110, height: 76, fill: "none", stroke: C.sub, opacity: 0 }, g);
      S("rect", { x: 590, y: 230, width: 190, height: 76, fill: "none", stroke: C.sub, opacity: 0 }, g);
      S("path", { d: "M 520 250 L 620 200 L 700 210 L 740 260 L 640 280 L 540 285 Z", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      S("circle", { cx: 520, cy: 250, r: 4, fill: C.teal, opacity: 0 }, g);
      S("circle", { cx: 740, cy: 260, r: 4, fill: C.teal, opacity: 0 }, g);
      TX(g, 820, 200, "whole rooms", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 820, 220, "+ poses", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 820, 240, "+ whole-video", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 820, 260, "object labels", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 356, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 384, "Typical sequence: tens of thousands of frames of 640×480 RGB-D at 30 fps — not hundreds.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - three-stage pipeline ============ */
  step("The pipeline: SfM builds the reconstruction, a browser tool lifts labels into 3D, and GBA uses those labels to fix the poses.",
        "Sections 4–6", function (g) {
      var ar = arrowFn([]);
      var bx = [[40, "1 · SfM", "SIFT matching, loop closure,", "joint 2D+3D bundle adj."],
                [360, "2 · Annotate", "browser polygons become", "3D labels via propagation"],
                [680, "3 · GBA", "labels become 3D boxes that", "constrain the optimization"]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: bx[i][0], y: 150, width: 240, height: 130, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, bx[i][0] + 20, 182, bx[i][1], { "font-size": 17, "font-weight": 800, fill: C.blue, opacity: 0 });
        TX(g, bx[i][0] + 20, 216, bx[i][2], { "font-size": 13, fill: C.sub, opacity: 0 });
        TX(g, bx[i][0] + 20, 236, bx[i][3], { "font-size": 13, fill: C.sub, opacity: 0 });
      }
      ar(280, 215, 360, 215, C.teal, g);
      ar(600, 215, 680, 215, C.teal, g);
      S("path", { d: "M 800 280 L 800 360 L 160 360 L 160 280", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      ar(160, 300, 160, 280, C.red, g);
      TX(g, 480, 350, "labels pull drifted cameras back into alignment", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 40, y: 396, width: 880, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 424, "Poses make labeling cheap · labels make poses reliable.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - loop closure ============ */
  step("Long video drifts. A per-video bag-of-words model spots revisited places, and tracks sharing more than 25 SIFT matches merge.",
        "Section 4 · SfM", function (g) {
      var ar = arrowFn([]);
      TX(g, 60, 140, "one walkthrough of an apartment", { "font-size": 13, fill: C.dim, opacity: 0 });
      for (var i = 0; i < 8; i++) {
        S("circle", { cx: 80 + i * 100, cy: 200, r: 14, fill: "#151c24", stroke: C.blue, opacity: 0 }, g);
        TX(g, 80 + i * 100, 205, "f" + (i + 1), { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 7) ar(96 + i * 100, 200, 184 + i * 100, 200, C.grey, g);
      }
      S("path", { d: "M 80 226 C 80 320, 780 320, 780 226", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      ar(780, 246, 780, 226, C.teal, g);
      TX(g, 430, 316, "loop: bag-of-words similarity → smoothing, NMS, dilation", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 160, y: 360, width: 640, height: 48, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 390, "merge two tracks when they share more than 25 SIFT correspondences", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - annotation with 3D label propagation ============ */
  step("One polygon in the browser labels many frames: edges become RANSAC-fitted 3D planes, and labels propagate to the nearest keyframes.",
        "Section 5 · Figure 10", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 60, y: 150, width: 260, height: 170, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 178, "keyframe (annotated)", { "font-size": 13, fill: C.dim, opacity: 0 });
      S("path", { d: "M 120 210 L 240 200 L 270 270 L 150 290 Z", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      S("circle", { cx: 120, cy: 210, r: 3.5, fill: C.orange, opacity: 0 }, g);
      S("circle", { cx: 240, cy: 200, r: 3.5, fill: C.orange, opacity: 0 }, g);
      S("circle", { cx: 270, cy: 270, r: 3.5, fill: C.orange, opacity: 0 }, g);
      S("circle", { cx: 150, cy: 290, r: 3.5, fill: C.orange, opacity: 0 }, g);
      TX(g, 80, 340, "nightstand: 1", { "font-size": 13, fill: C.orange, opacity: 0 });
      ar(330, 220, 430, 190, C.teal, g);
      ar(330, 250, 430, 290, C.teal, g);
      S("rect", { x: 430, y: 150, width: 220, height: 80, rx: 8, fill: "#151c24", stroke: C.grey, opacity: 0 }, g);
      TX(g, 450, 182, "keyframe −1", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 450, 206, "label auto-filled", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("rect", { x: 430, y: 260, width: 220, height: 80, rx: 8, fill: "#151c24", stroke: C.grey, opacity: 0 }, g);
      TX(g, 450, 292, "keyframe +1", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 450, 316, "label auto-filled", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("rect", { x: 690, y: 150, width: 230, height: 190, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 178, "IN BROWSER, LIVE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 710, 206, "· polygon tool (JavaScript)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 710, 228, "· 3D points within 25 px of an", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 722, 248, "edge → RANSAC plane", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 710, 270, "· rays hit the plane → 3D outline", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 710, 292, "· propagates by pose +", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 710, 312, "RGB-D visibility", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 396, width: 880, height: 44, rx: 8, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 424, "Ambiguous objects are named “category: *” and excluded from geometry.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - GBA box constraint ============ */
  step("The fix: every label is a 3D box. Points must fit inside it — a box already closed costs zero, a violation is penalized linearly.",
        "Section 6 · Figure 12", function (g) {
      S("rect", { x: 40, y: 130, width: 420, height: 240, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 60, 158, "WITHOUT OBJECT CONSTRAINT", { "font-size": 12, "font-weight": 700, fill: C.red, opacity: 0 });
      S("path", { d: "M 100 330 L 190 220 L 230 240 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("path", { d: "M 200 340 L 280 230 L 320 250 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("path", { d: "M 300 350 L 380 240 L 420 260 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("rect", { x: 180, y: 190, width: 70, height: 46, fill: "none", stroke: C.sub, "stroke-dasharray": "4 3", opacity: 0 }, g);
      S("rect", { x: 290, y: 205, width: 70, height: 46, fill: "none", stroke: C.sub, "stroke-dasharray": "4 3", opacity: 0 }, g);
      TX(g, 60, 356, "same “bed” seen twice → two shifted boxes", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 130, width: 420, height: 240, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 158, "WITH OBJECT-TO-OBJECT BOXES", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("path", { d: "M 560 330 L 650 220 L 690 240 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("path", { d: "M 660 340 L 740 230 L 780 250 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("path", { d: "M 760 350 L 840 240 L 880 260 Z", fill: "none", stroke: C.grey, opacity: 0 }, g);
      S("path", { d: "M 690 180 L 780 170 L 800 220 L 710 232 Z", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      S("circle", { cx: 672, cy: 258, r: 4, fill: C.red, opacity: 0 }, g);
      S("circle", { cx: 745, cy: 250, r: 4, fill: C.teal, opacity: 0 }, g);
      TX(g, 520, 356, "cameras shift until every labeled point fits one box", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 396, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 424, "Ψ(X, s) = 0 inside the box · linear outside — walls and floors get extra rules.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - database at scale ============ */
  step("The released database: 415 sequences covering 254 spaces in 41 buildings, with poses and whole-video labels.",
        "Section 3 · Figures 4, 6, 7", function (g) {
      var tiles = [["apartment", "57 m²", C.teal], ["conference hall", "130 m²", C.blue], ["restroom", "23 m²", C.purple], ["lounge", "124 m²", C.orange]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 40 + i * 220, y: 130, width: 200, height: 92, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 140 + i * 220, 158, tiles[i][0] + " · median", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        TX(g, 140 + i * 220, 198, tiles[i][1], { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][2], opacity: 0 });
      }
      var ctr = makeCounters(g, [
        { x: 200, fs: 40, c: C.teal, label: "RGB-D sequences" },
        { x: 480, fs: 40, c: C.blue, label: "different spaces" },
        { x: 760, fs: 40, c: C.purple, label: "buildings" }
      ]);
      var fa = fadeAll(g);
      function upd(t) {
        var k = Math.min(1, t / 0.6);
        ctr.set([String(Math.round(415 * k)), String(Math.round(254 * k)), String(Math.round(41 * k))]);
        return fa(t);
      }
      return { update: upd };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "SUN3D: A Database of Big Spaces Reconstructed Using SfM and Object Labels", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jianxiong Xiao, Andrew Owens, Antonio Torralba · Princeton / MIT · ICCV 2013", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();