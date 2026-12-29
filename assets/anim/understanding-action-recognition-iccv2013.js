/* PaperAward animation: understanding-action-recognition-iccv2013 — Towards understanding action recognition (ICCV 2013) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "Understanding Action Recognition (ICCV 2013)";
  var SUBTITLE = "what is each level of understanding worth? flow, masks and pose fed into Dense Trajectories on J-HMDB";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 40, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  /* stick figure with 15-joint dots; jx = jitter amount */
  function puppet(parent, cx, cy, sc, jx) {
    var gg = S("g", {}, parent);
    function j(dx, dy) {
      var x = cx + dx * sc + (jx ? (Math.random() - 0.5) * jx : 0);
      var y = cy + dy * sc + (jx ? (Math.random() - 0.5) * jx : 0);
      return [x, y];
    }
    var pts = {head: j(0, -58), nk: j(0, -42), shL: j(-16, -36), shR: j(16, -36), elL: j(-30, -18), elR: j(30, -18), wrL: j(-38, 2), wrR: j(42, -6), hp: j(0, 0), hipL: j(-11, 4), hipR: j(11, 4), knL: j(-16, 32), knR: j(17, 32), anL: j(-20, 60), anR: j(24, 58)};
    var bones = [["nk", "shL"], ["nk", "shR"], ["shL", "elL"], ["elL", "wrL"], ["shR", "elR"], ["elR", "wrR"], ["nk", "hp"], ["hp", "hipL"], ["hp", "hipR"], ["hipL", "knL"], ["knL", "anL"], ["hipR", "knR"], ["knR", "anR"]];
    bones.forEach(function (b) {
      S("line", {x1: pts[b[0]][0], y1: pts[b[0]][1], x2: pts[b[1]][0], y2: pts[b[1]][1], stroke: C.sub, "stroke-width": 2.5, "stroke-linecap": "round"}, gg);
    });
    S("circle", {cx: pts.head[0], cy: pts.head[1], r: 10 * sc / 1.1, fill: "none", stroke: C.sub, "stroke-width": 2.5}, gg);
    S("line", {x1: pts.head[0], y1: pts.head[1] + 10, x2: pts.nk[0], y2: pts.nk[1], stroke: C.sub, "stroke-width": 2.5}, gg);
    var dots = [];
    for (var k in pts) dots.push(S("circle", {cx: pts[k][0], cy: pts[k][1], r: 3.4, fill: C.teal}, gg));
    return {g: gg, pts: pts, dots: dots};
  }

  /* step 1 — the 2013 black box */
  function buildBlackBox(parent) {
    heading(parent, "In 2013, action recognition was a black box: pixels in, label out");
    var p = panel(parent, 60, 148, 430, 330, "the standard pipeline: Dense Trajectories");
    var fr = S("g", {}, p);
    S("rect", {x: 150, y: 172, width: 130, height: 74, rx: 6, fill: "#0e1217", stroke: C.line, "stroke-width": 1}, fr);
    puppet(fr, 215, 234, 0.62, 0);
    TX(fr, 215, 262, "video", {fs: 11, anchor: "middle", fill: C.dim});
    var c1 = chip(p, 130, 278, 270, 28, "dense trajectories (Traj / HOG / HOF / MBH)", C.blue);
    var c2 = chip(p, 130, 322, 270, 28, "bag-of-visual-words, codebook N = 4000", C.blue);
    var c3 = chip(p, 130, 366, 270, 28, "multi-kernel RBF-χ² SVM, one-vs-all", C.blue);
    var c4 = chip(p, 165, 410, 200, 30, "action label: ?", C.orange);
    arrow(p, 215, 250, 215, 274); arrow(p, 265, 306, 265, 318); arrow(p, 265, 350, 265, 362); arrow(p, 265, 394, 265, 406);
    var q = panel(parent, 520, 148, 380, 330, "nobody could answer…", C.red);
    var qs = ["How much does FLOW matter?", "How much do MASKS matter?", "How much does POSE matter?", "Is one cue worth more than another?"];
    var rows = [];
    qs.forEach(function (s, i) {
      var gg = S("g", {}, q);
      TX(gg, 544, 208 + i * 46, s, {fs: 15, fill: C.sub});
      TX(gg, 872, 208 + i * 46, "?", {fs: 22, w: 800, fill: C.red, anchor: "end"});
      rows.push(gg);
    });
    var note = chip(q, 544, 410, 332, 30, "features tuned blindly — contributions unknown", C.red);
    return { update: function (t) {
      fade(fr, t, 0.02, 0.12);
      [c1, c2, c3, c4].forEach(function (c, i) { fade(c, t, 0.12 + i * 0.08, 0.24 + i * 0.08); });
      rows.forEach(function (r, i) { fade(r, t, 0.4 + i * 0.09, 0.52 + i * 0.09); });
      fade(note, t, 0.82, 0.96);
    } };
  }

  /* step 2 — J-HMDB and the fitted puppet */
  function buildJHMDB(parent) {
    heading(parent, "J-HMDB: 928 clips, 21 actions — every frame fitted with a 2D body puppet");
    var p = panel(parent, 60, 148, 400, 330, "the annotation puppet (Fig. 1)");
    var pu = puppet(p, 180, 300, 1.15, 0);
    var rel = S("g", {}, p);
    S("line", {x1: pu.pts.wrL[0], y1: pu.pts.wrL[1], x2: pu.pts.shL[0], y2: pu.pts.shL[1], stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3"}, rel);
    S("line", {x1: pu.pts.knL[0], y1: pu.pts.knL[1], x2: pu.pts.shR[0], y2: pu.pts.shR[1], stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3"}, rel);
    TX(p, 300, 220, "15 joints per frame", {fs: 14, w: 700});
    TX(p, 300, 244, "fitted at 16 viewpoints", {fs: 13, fill: C.sub});
    TX(p, 300, 264, "over 360° of rotation", {fs: 13, fill: C.sub});
    TX(p, 300, 292, "relations between joints:", {fs: 13, fill: C.sub});
    TX(p, 300, 312, "105 distances + 105 directions", {fs: 12, fill: C.orange});
    TX(p, 300, 332, "+ 1365 inner angles", {fs: 13, fill: C.orange});
    TX(p, 300, 360, "occluded joints kept at", {fs: 12, fill: C.dim});
    TX(p, 300, 378, "the neutral pose", {fs: 12, fill: C.dim});
    var q = panel(parent, 490, 148, 410, 330, "what the annotation buys you", C.teal);
    var fam = [["puppet flow", "optical flow of the fitted body"], ["puppet mask", "clean body silhouette vs. background"], ["joint positions", "ground-truth 2D pose, per frame"], ["sub-J-HMDB", "316 clips / 12 actions, joints visible"]];
    var rows = [];
    fam.forEach(function (f, i) {
      var gg = S("g", {}, q);
      chip(gg, 514, 196 + i * 66, 170, 28, f[0], C.teal);
      TX(gg, 700, 208 + i * 66, f[1], {fs: 12, fill: C.sub});
      TX(gg, 700, 226 + i * 66, "", {fs: 12});
      rows.push(gg);
    });
    TX(q, 514, 462, "curated from HMDB51 — became a standard benchmark", {fs: 12, fill: C.dim});
    return { update: function (t) {
      fade(p, t, 0.02, 0.14);
      pu.dots.forEach(function (d, i) { fade(d, t, 0.14 + i * 0.03, 0.24 + i * 0.03); });
      fade(rel, t, 0.44, 0.56);
      rows.forEach(function (r, i) { fade(r, t, 0.3 + i * 0.1, 0.44 + i * 0.1); });
    } };
  }

  /* step 3 — ground truth one level at a time */
  function buildLevels(parent) {
    heading(parent, "Feed ground truth into the same pipeline, one level at a time");
    var p = panel(parent, 60, 148, 500, 300, "J-HMDB, 21 actions — accuracy (%)");
    var rows = [["Dense Trajectories (baseline)", 56.6, C.grey], ["+ puppet flow & mask (mid-level)", 62.4, C.blue], ["+ all low/mid ground truth", 69.0, C.teal]];
    var bars = [], lab = [], val = [];
    rows.forEach(function (r, i) {
      var y = 200 + i * 68;
      lab.push(TX(p, 84, y, r[0], {fs: 13, w: 700}));
      bars.push(hbar(p, 84, y + 10, 380, 14, r[2]));
      val.push(TX(p, 84 + 380 * (r[1] / 80) + 8, y + 22, r[1], {fs: 13, w: 700, fill: r[2]}));
    });
    TX(p, 84, 414, "every level helps — but gains are modest (+5.8, +6.6 pp)", {fs: 13, fill: C.sub});
    var q = panel(parent, 590, 148, 310, 300, "sub-J-HMDB: same story", C.blue);
    var rows2 = [["baseline", 46.0, C.grey], ["w. low-level", 54.0, C.blue], ["w. low/mid-level", 63.2, C.teal]];
    var b2 = [], l2 = [];
    rows2.forEach(function (r, i) {
      var y = 208 + i * 58;
      l2.push(TX(q, 612, y, r[0], {fs: 13, fill: C.sub}));
      b2.push(hbar(q, 612, y + 8, 260, 12, r[2]));
      l2.push(TX(q, 612 + 260 * (r[1] / 80) + 8, y + 18, String(r[1]), {fs: 12, w: 700, fill: r[2]}));
    });
    var warn = chip(parent, 60, 466, 560, 28, "smoother flow alone [27]: 54.7% — better low-level cues ≠ better recognition", C.red);
    return { update: function (t) {
      lab.forEach(function (l, i) { fade(l, t, 0.04 + i * 0.1, 0.14 + i * 0.1); });
      bars.forEach(function (b, i) { b.setAttribute("width", String(b._w * (rows[i][1] / 80) * ease(seg(t, 0.08 + i * 0.1, 0.26 + i * 0.1)))); });
      val.forEach(function (v, i) { fade(v, t, 0.24 + i * 0.1, 0.34 + i * 0.1); });
      l2.forEach(function (l, i) { fade(l, t, 0.42 + (i >> 1) * 0.08, 0.52 + (i >> 1) * 0.08); });
      b2.forEach(function (b, i) { b.setAttribute("width", String(b._w * (rows2[i][1] / 80) * ease(seg(t, 0.44 + i * 0.08, 0.6 + i * 0.08)))); });
      fade(warn, t, 0.78, 0.92);
    } };
  }

  /* step 4 — NTraj+: pose over time */
  function buildNTraj(parent) {
    heading(parent, "NTraj+: turn pose-over-time into words the pipeline already speaks");
    var p = panel(parent, 60, 148, 470, 200, "encoding: 75 → 3225 word types");
    var c1 = chip(p, 84, 196, 200, 30, "joint trajectories (s-normalized)", C.blue);
    var c2 = chip(p, 84, 240, 200, 30, "+ 1575 pair relations", C.orange);
    var c3 = chip(p, 84, 284, 200, 30, "+ 1575 frame differences", C.purple);
    var c4 = chip(p, 320, 240, 180, 30, "= 3225 word types", C.teal);
    arrow(p, 288, 211, 316, 240); arrow(p, 288, 299, 316, 268);
    var q = panel(parent, 560, 148, 340, 200, "tuned settings", C.sub);
    TX(q, 584, 200, "stride s = 3 (beats jittered s = 1)", {fs: 13, fill: C.sub});
    TX(q, 584, 224, "length T = 7 (saturates beyond)", {fs: 13, fill: C.sub});
    TX(q, 584, 248, "BoW codebook: N = 20 only", {fs: 13, fill: C.sub});
    TX(q, 584, 288, "relations = where limbs are;", {fs: 12, fill: C.dim});
    TX(q, 584, 306, "differences = how they move", {fs: 12, fill: C.dim});
    var d = panel(parent, 60, 366, 470, 112, "pose at time t and t + 1", C.purple);
    puppet(d, 170, 452, 0.72, 0);
    puppet(d, 330, 452, 0.72, 0);
    arrow(d, 240, 430, 285, 430, C.purple);
    var r = panel(parent, 560, 366, 340, 112, "result (Table 4)", C.teal);
    var b = hbar(r, 584, 420, 240, 14, C.teal);
    var v = TX(r, 584 + 240 * (76.0 / 80) + 8, 432, "76.0%", {fs: 15, w: 800, fill: C.teal});
    var lab = TX(r, 584, 456, "NTraj+ alone — best of every cue", {fs: 12, fill: C.sub});
    return { update: function (t) {
      [c1, c2, c3].forEach(function (c, i) { fade(c, t, 0.04 + i * 0.1, 0.16 + i * 0.1); });
      fade(c4, t, 0.34, 0.46);
      fade(q, t, 0.2, 0.34);
      fade(d, t, 0.46, 0.6);
      fade(r, t, 0.6, 0.72);
      b.setAttribute("width", String(b._w * (76.0 / 80) * ease(seg(t, 0.66, 0.86))));
      fade(v, t, 0.8, 0.92); fade(lab, t, 0.8, 0.92);
    } };
  }

  /* step 5 — robustness: noisy / estimated pose still wins */
  function buildRobust(parent) {
    heading(parent, "The pose signal is robust — even rough estimates beat clean low-level cues");
    var p = panel(parent, 60, 148, 400, 250, "Gaussian joint noise", C.blue);
    puppet(p, 150, 280, 0.85, 0);
    puppet(p, 300, 280, 0.85, 14);
    TX(p, 150, 366, "clean", {fs: 12, anchor: "middle", fill: C.dim});
    TX(p, 300, 366, "jittered", {fs: 12, anchor: "middle", fill: C.dim});
    var note = TX(p, 225, 392, "accuracy drops < 2 points", {fs: 13, anchor: "middle", w: 700, fill: C.teal});
    var q = panel(parent, 490, 148, 410, 250, "real pose estimator [33]: 22.4% accurate", C.orange);
    var rows = [["sub-J-HMDB baseline (ALL)", 46.0, C.grey], ["baseline + estimated pose", 49.8, C.blue], ["+ NTraj+ on estimates", 54.1, C.teal]];
    var bars = [], lab = [];
    rows.forEach(function (r, i) {
      var y = 196 + i * 54;
      lab.push(TX(q, 514, y, r[0], {fs: 13, fill: C.sub}));
      bars.push(hbar(q, 514, y + 8, 280, 12, r[2]));
      lab.push(TX(q, 514 + 280 * (r[1] / 80) + 8, y + 18, String(r[1]), {fs: 12, w: 700, fill: r[2]}));
    });
    var gain = chip(q, 514, 356, 300, 28, "+8.1 pp over baseline — from WRONG joints", C.teal);
    var fig2 = panel(parent, 60, 414, 840, 64, null);
    TX(fig2, 84, 442, "Fig. 2: motion boundaries around the body contour carry as much information as flow inside the body", {fs: 13, fill: C.sub});
    TX(fig2, 84, 462, "— even the low-level cue benefits from knowing where the body is", {fs: 12, fill: C.dim});
    return { update: function (t) {
      fade(p, t, 0.02, 0.14); fade(note, t, 0.2, 0.34);
      lab.forEach(function (l, i) { fade(l, t, 0.3 + (i >> 1) * 0.08, 0.4 + (i >> 1) * 0.08); });
      bars.forEach(function (b2, i) { b2.setAttribute("width", String(b2._w * (rows[i][1] / 80) * ease(seg(t, 0.32 + i * 0.08, 0.48 + i * 0.08)))); });
      fade(gain, t, 0.6, 0.74);
      fade(fig2, t, 0.76, 0.9);
    } };
  }

  /* step 6 — headline */
  function buildHeadline(parent) {
    heading(parent, "The answer: understanding an action = its pose over time");
    var p = panel(parent, 60, 148, 500, 300, "J-HMDB accuracy, same pipeline");
    var rows = [["Dense Trajectories baseline", 56.6, C.grey], ["+ all low/mid ground truth", 69.0, C.blue], ["NTraj+ (pose over time)", 76.0, C.purple]];
    var bars = [], lab = [];
    rows.forEach(function (r, i) {
      var y = 200 + i * 66;
      lab.push(TX(p, 84, y, r[0], {fs: 14, w: 700}));
      bars.push(hbar(p, 84, y + 10, 380, 16, r[2]));
      lab.push(TX(p, 84 + 380 * (r[1] / 80) + 8, y + 23, r[1] + "%", {fs: 14, w: 800, fill: r[2]}));
    });
    TX(p, 84, 414, "+19.4 pp from pose alone — more than motion + appearance", {fs: 13, fill: C.sub});
    var q = panel(parent, 590, 148, 310, 300, "what the field took away", C.teal);
    var lines = ["pose over time beats", "motion and appearance", "", "J-HMDB (928 clips) became", "a standard benchmark", "", "pose-based recognition:", "a decade of follow-up work"];
    var rows2 = [];
    lines.forEach(function (s, i) {
      rows2.push(TX(q, 614, 200 + i * 30, s, {fs: 13, w: i === 0 || i === 6 ? 700 : 400, fill: i === 0 || i === 6 ? C.teal : C.sub}));
    });
    return { update: function (t) {
      lab.forEach(function (l, i) { fade(l, t, 0.06 + (i >> 1) * 0.1, 0.18 + (i >> 1) * 0.1); });
      bars.forEach(function (b2, i) { b2.setAttribute("width", String(b2._w * (rows[i][1] / 80) * ease(seg(t, 0.1 + i * 0.1, 0.3 + i * 0.1)))); });
      rows2.forEach(function (r, i) { fade(r, t, 0.5 + i * 0.05, 0.62 + i * 0.05); });
    } };
  }

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;
  var STEPS = [];

  step("Action recognition in 2013 was a black box. This paper measures what each level of understanding — flow, masks, pose — is actually worth.", "Dense Trajectories: trajectories → BoW (N=4000) → multi-kernel SVM; features tuned blindly", buildBlackBox);
  step("The authors fitted a 2D body puppet to every frame of 928 clips (21 actions), producing ground truth for flow, masks, and 15 body joints.", "Fig. 1 — puppet fitted at 16 viewpoints over 360°; joint relations: 105 distances + 105 directions + 1365 angles", buildJHMDB);
  step("Feeding ground truth into the standard pipeline helps at every level — but the gains are modest: 56.6 → 62.4 → 69.0%.", "Table 2 — sub-J-HMDB (Table 3) shows the same pattern: 46.0 → 54.0 → 63.2", buildLevels);
  step("Pose over time, encoded as joint relations and frame differences (NTraj+), reaches 76.0% — beating every low- and mid-level cue.", "Table 4 — NTraj+: 3225 word types, codebook N=20, stride s=3, length T=7 → 76.0% / 75.1%", buildNTraj);
  step("The pose signal is robust: Gaussian joint noise costs under 2 points, and even a 22.4%-accurate pose estimator still helps.", "Table 3 — estimated-pose NTraj+ adds +8.1 pp over the sub-J-HMDB baseline; Fig. 2: body-boundary motion matters", buildRobust);
  step("One conclusion guided a decade of research: understanding an action = its pose over time, not just its motion.", "J-HMDB (928 clips, 21 actions) became a standard benchmark for pose-based action recognition", buildHeadline);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 25, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 14, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();