/* RCPR: Robust Face Landmark Estimation under Occlusion (Burgos-Artizzu, Perona, Dollár, ICCV 2013) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rcpr-iccv2013.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- Scene 1: cascaded regression is occlusion-blind ---------- */
  step("Classic CPR iterates small regressions, but features near a hidden landmark sample the occluder and drag the shape onto it.", "", function (g) {
    panel(g, 40, 110, 400, 360, "Classic cascaded regression");
    /* CPR loop boxes */
    S("rect", { x: 62, y: 165, width: 96, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 192, "shape S(t-1)", { "font-size": 14, fill: C.sub });
    arrow(g, 158, 186, 186, 186);
    S("rect", { x: 186, y: 165, width: 108, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 200, 192, "features h(I,S)", { "font-size": 14, fill: C.sub });
    arrow(g, 294, 186, 322, 186);
    S("rect", { x: 322, y: 165, width: 92, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 340, 192, "R(t) -> dS", { "font-size": 14, fill: C.sub });
    TX(g, 62, 240, "S(t) = S(t-1) + dS(t),   repeated T = 100 stages", { "font-size": 15, fill: C.ink });
    bullets(g, 62, 285, [
      "Each stage: regress a small shape correction",
      "Features anchored to the NEAREST landmark [7]",
      "Baseline re-implemented: Cao et al. [47]",
      "Fast and accurate - on clean faces"
    ], C.sub, 15, 30);

    panel(g, 460, 110, 460, 360, "Sunglasses break it");
    bullets(g, 480, 172, [
      "Hidden landmark -> features sample the occluder",
      "The update drags the shape onto the sunglasses"
    ], C.sub, 15, 26);
    /* face schematic */
    S("ellipse", { cx: 620, cy: 315, rx: 85, ry: 100, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    S("circle", { cx: 652, cy: 283, r: 4, fill: C.teal }, g);      /* right eye (viewer right) */
    S("circle", { cx: 620, cy: 325, r: 4, fill: C.teal }, g);      /* nose */
    S("circle", { cx: 620, cy: 372, r: 4, fill: C.teal }, g);      /* mouth */
    S("rect", { x: 552, y: 262, width: 62, height: 42, rx: 6, fill: C.orange, opacity: 0.85 }, g);
    TX(g, 540, 252, "occluder", { "font-size": 13, fill: C.orange });
    S("circle", { cx: 583, cy: 283, r: 4, fill: C.teal }, g);      /* true left-eye landmark */
    arrow(g, 590, 288, 616, 300, C.red);
    S("circle", { cx: 622, cy: 303, r: 5, fill: C.red }, g);       /* dragged landmark */
    xmark(g, 622, 303, 7);
    TX(g, 480, 448, "Landmark lands on the glasses -> error explodes", { "font-size": 14, fill: C.red });
  });

  /* ---------- Scene 2: visibility is a landmark coordinate ---------- */
  step("RCPR makes visibility just another landmark coordinate, learned jointly with position from the very first stage.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Occlusion shape model");
    TX(g, 66, 182, "S_p = [ x_p, y_p, v_p ]", { "font-size": 22, "font-weight": 700, fill: C.ink });
    TX(g, 66, 212, "one occlusion shape vector per landmark p", { "font-size": 15, fill: C.sub });
    bullets(g, 62, 240, [
      "Each landmark also learns a visibility v in [0,1]",
      "Learned jointly with position, same machinery",
      "A continuous value, not a binary flag",
      "Annotation cost: one occlusion flag per landmark",
      "Used from stage 1 to steer later updates"
    ], C.sub, 15, 32);

    panel(g, 490, 110, 430, 360, "Estimated from stage 1");
    S("ellipse", { cx: 660, cy: 300, rx: 88, ry: 102, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    /* occluded eye (viewer left) */
    S("rect", { x: 592, y: 250, width: 58, height: 40, rx: 6, fill: C.orange, opacity: 0.85 }, g);
    S("circle", { cx: 621, cy: 270, r: 5, fill: C.red }, g);
    /* clean landmarks */
    S("circle", { cx: 699, cy: 270, r: 5, fill: C.teal }, g);
    S("circle", { cx: 660, cy: 315, r: 5, fill: C.teal }, g);
    S("circle", { cx: 636, cy: 356, r: 5, fill: C.teal }, g);
    S("circle", { cx: 684, cy: 356, r: 5, fill: C.teal }, g);
    /* legend */
    S("circle", { cx: 530, cy: 428, r: 5, fill: C.teal }, g);
    TX(g, 542, 433, "unoccluded", { "font-size": 14, fill: C.sub });
    S("circle", { cx: 650, cy: 428, r: 5, fill: C.red }, g);
    TX(g, 662, 433, "occluded (low v)", { "font-size": 14, fill: C.sub });
    TX(g, 510, 185, "Visibility is estimated early -", { "font-size": 15, fill: C.sub });
    TX(g, 510, 210, "and reused at every stage", { "font-size": 15, fill: C.sub });
  });

  /* ---------- Scene 3: zone specialists vote ---------- */
  step("Zone-specialist regressors propose updates; each vote is weighted by the inverse occlusion of its zone.", "", function (g) {
    panel(g, 40, 110, 270, 360, "Face split into 3x3 zones");
    var gx0 = 80, gy0 = 175, cell = 62;
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        var x = gx0 + c * cell, y = gy0 + r * cell;
        var occl = (r === 0 && c === 0);
        S("rect", { x: x, y: y, width: cell, height: cell, fill: occl ? C.red : C.bg, opacity: occl ? 0.22 : 1, stroke: C.line }, g);
        if (occl) { xmark(g, x + cell / 2, y + cell / 2, 10); }
        else { S("circle", { cx: x + cell / 2, cy: y + cell / 2, r: 4, fill: C.teal, opacity: 0.7 }, g); }
      }
    }
    TX(g, 80, 395, "Top-left zone is occluded", { "font-size": 14, fill: C.red });
    TX(g, 80, 420, "Regressors sample one random", { "font-size": 14, fill: C.sub });
    TX(g, 80, 442, "zone each (9 specialists max)", { "font-size": 14, fill: C.sub });

    panel(g, 325, 110, 270, 360, "Specialist regressors");
    var zs = [["R1: zone = left eye", C.red, "w small"], ["R2: zone = right cheek", C.teal, "w large"], ["R3: zone = forehead", C.teal, "w large"]];
    for (var i = 0; i < 3; i++) {
      var by = 180 + i * 86;
      S("rect", { x: 347, y: by, width: 226, height: 62, rx: 8, fill: C.bg, stroke: zs[i][1], "stroke-width": 1.5 }, g);
      TX(g, 362, by + 26, zs[i][0], { "font-size": 14, fill: C.ink });
      TX(g, 362, by + 48, "vote weight: " + zs[i][2], { "font-size": 13, fill: zs[i][1] });
      arrow(g, 578, by + 31, 612, by + 31);
    }

    panel(g, 618, 110, 302, 360, "Weighted mean voting");
    TX(g, 640, 190, "dS = SUM_s  w_s * dS_s", { "font-size": 20, "font-weight": 700, fill: C.ink });
    TX(g, 640, 224, "w_s proportional to 1 / occlusion(zone s)", { "font-size": 15, fill: C.sub });
    bullets(g, 640, 275, [
      "Occluded-zone votes shrink",
      "Clean-zone votes dominate",
      "S_tot = 3 regressors suffice",
      "Bonus: better occlusion detection",
      "(+10% AUC vs binary baseline)"
    ], C.sub, 15, 30);
  });  /* ---------- Scene 4: interpolated features + smart restarts ---------- */
  step("Two cheap tricks: interpolate features between landmarks (3x faster) and restart early when the shapes disagree.", "", function (g) {
    panel(g, 40, 110, 430, 360, "Interpolated features");
    TX(g, 62, 180, "Nearest-landmark anchor [7] jumps", { "font-size": 15, fill: C.sub });
    TX(g, 62, 204, "with pose; two-landmark interpolation", { "font-size": 15, fill: C.sub });
    TX(g, 62, 228, "gives a smooth, stable reference.", { "font-size": 15, fill: C.sub });
    hb2(g, 250, 255, 170, 4, 0, 14, C.red, "Cao [7]", "4 fps");
    hb2(g, 250, 295, 170, 12, 0, 14, C.teal, "RCPR feats", "12 fps");
    bullets(g, 62, 355, [
      "3x faster than the Cao baseline",
      "COFW failures 36% -> 28% on its own",
      "Zero extra cost at test time"
    ], C.sub, 15, 30);

    panel(g, 490, 110, 430, 360, "Smart restarts");
    S("rect", { x: 515, y: 165, width: 200, height: 48, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 532, 195, "3 random inits (R = 3)", { "font-size": 14, fill: C.sub });
    arrow(g, 615, 213, 615, 236);
    S("rect", { x: 515, y: 236, width: 200, height: 48, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 532, 266, "run first 10% of stages", { "font-size": 14, fill: C.sub });
    arrow(g, 615, 284, 615, 307);
    S("rect", { x: 515, y: 307, width: 200, height: 48, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 532, 337, "Var(shapes) > 0.15 ?", { "font-size": 14, fill: C.orange });
    arrow(g, 715, 322, 762, 300, C.red);
    TX(g, 770, 300, "yes: restart", { "font-size": 14, fill: C.red });
    TX(g, 770, 322, "(max 3 rounds)", { "font-size": 13, fill: C.sub });
    arrow(g, 715, 342, 762, 380, C.teal);
    TX(g, 770, 385, "no: run the", { "font-size": 14, fill: C.teal });
    TX(g, 770, 407, "remaining 90%", { "font-size": 14, fill: C.teal });
    TX(g, 510, 445, "Early disagreement = early failure signal", { "font-size": 14, fill: C.sub });
  });

  /* ---------- Scene 5: COFW failures halved ---------- */
  step("On COFW, the full method halves the failure rate of the strongest baseline (36% -> 20%).", "", function (g) {
    panel(g, 40, 110, 880, 360, "COFW failure rate (error > 10%), Fig. 6");
    var rows = [
      ["Cao et al. [47]", 36, C.red, "36%"],
      ["RCPR: restarts only", 32, C.orange, "32%"],
      ["RCPR: occlusion only", 29, C.orange, "29%"],
      ["RCPR: features only", 28, C.orange, "28%"],
      ["RCPR: feat + restarts", 23, C.blue, "23%"],
      ["RCPR (full)", 20, C.teal, "20%"],
      ["Human", 0, C.dim, "0%"]
    ];
    for (var i = 0; i < rows.length; i++) {
      hb2(g, 330, 165 + i * 38, 380, rows[i][1], 0, 40, rows[i][2], rows[i][0], rows[i][3]);
    }
    TX(g, 60, 452, "Mean error 11.2 -> 8.5; occlusion flags alone cut failures 36% -> 29%.", { "font-size": 15, fill: C.ink });
  });

  /* ---------- Scene 6: headline ---------- */
  step("RCPR beats the strongest baseline on all four benchmarks and halves COFW failures.", "", function (g) {
    panel(g, 40, 110, 880, 360, "Mean error, [7] baseline vs RCPR (Table 1, Fig. 6)");
    /* legend */
    S("rect", { x: 600, y: 132, width: 16, height: 12, rx: 3, fill: C.red, opacity: 0.9 }, g);
    TX(g, 622, 143, "Cao [7]", { "font-size": 13, fill: C.sub });
    S("rect", { x: 700, y: 132, width: 16, height: 12, rx: 3, fill: C.teal, opacity: 0.9 }, g);
    TX(g, 722, 143, "RCPR", { "font-size": 13, fill: C.sub });
    var ds = [
      ["LFPW", 3.8, 3.5, "failures 4% -> 2%"],
      ["HELEN", 7.1, 6.5, "failures 13% -> 8%"],
      ["LFW", 5.9, 5.3, "failures 7% -> 4%"],
      ["COFW", 11.2, 8.5, "failures 36% -> 20%  (halved)"]
    ];
    for (var i = 0; i < ds.length; i++) {
      var y = 175 + i * 60;
      hb2(g, 300, y, 260, ds[i][1], 0, 12, C.red, ds[i][0], String(ds[i][1]));
      hb2(g, 300, y + 26, 260, ds[i][2], 0, 12, C.teal, "", String(ds[i][2]));
      TX(g, 600, y + 30, ds[i][3], { "font-size": 15, fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400 });
    }
    TX(g, 60, 448, "Occlusion flags: 80% precision / 40% recall on COFW (Fig. 9) - and 3-15 fps at test time.", { "font-size": 15, fill: C.ink });
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Cascaded regression is occlusion-blind", "Visibility is a landmark coordinate", "Zone specialists vote", "Two cheap robustness tricks", "COFW: failures halved", "Halved failures on all four benchmarks"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  RCPR (Burgos-Artizzu, Perona, Dollár; ICCV 2013)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();