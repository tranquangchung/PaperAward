/* motr-eccv2021.js — animation for "MOTR: End-to-End Multiple-Object Tracking
   with TRansformer" — Zeng et al. — ECCV 2021. 6 scenes: DETR forgets ->
   query groups -> one iteration -> QIM+TAN -> CAL -> DanceTrack headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: DETR forgets, MOTR remembers ============ */
  step("DETR re-decides identity every frame",
    "Query-based detection has no memory — tracking needs one.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "DETR: QUERIES ARE CONTENT-FREE", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    var xs = [110, 230, 350], lbl = ["T1", "T2", "T3"], i;
    for (i = 0; i < 3; i++) {
      TX(g, xs[i], 182, lbl[i], { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    }
    dot(g, 110, 220, 9, C.orange, "A", 110, 248);
    dot(g, 110, 290, 9, C.blue, "B", 110, 318);
    dot(g, 230, 220, 9, C.blue, "B", 230, 248);
    dot(g, 230, 290, 9, C.orange, "A", 230, 318);
    dot(g, 350, 220, 9, C.orange, "A", 350, 248);
    dot(g, 350, 290, 9, C.blue, "B", 350, 318);
    S("line", { x1: 118, y1: 220, x2: 222, y2: 290, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
    S("line", { x1: 118, y1: 290, x2: 222, y2: 220, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
    arrowHead(222, 290, "d", C.dim, g);
    TX(g, 60, 360, "bipartite matching runs fresh each frame", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 386, "a query is never bound to one object", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 412, "identity between frames is simply lost", { "font-size": 12.5, fill: C.red });

    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 152, "MOTR: TRACK QUERIES PERSIST", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var ox = [590, 660, 730, 810], oy = [210, 232, 216, 244];
    for (i = 0; i < 4; i++) {
      TX(g, ox[i], 182, "T" + (i + 1), { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      dot(g, ox[i], oy[i], 8, C.orange, "", 0, 0);
      if (i < 3) { S("line", { x1: ox[i] + 10, y1: oy[i], x2: ox[i + 1] - 10, y2: oy[i + 1], stroke: C.orange, "stroke-width": 1.5 }, g); arrowHead(ox[i + 1] - 10, oy[i + 1], "r", C.orange, g); }
      dot(g, ox[i], 300, 8, C.blue, "", 0, 0);
      if (i < 3) { S("line", { x1: ox[i] + 10, y1: 300, x2: ox[i + 1] - 10, y2: 300, stroke: C.blue, "stroke-width": 1.5 }, g); arrowHead(ox[i + 1] - 10, 300, "r", C.blue, g); }
    }
    TX(g, 550, 352, "one track query = one object = one track", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 378, "identity lives inside the query itself", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 404, "no Kalman, no IoU matching, no Re-ID", { "font-size": 12.5, fill: C.teal });
    strip(g, 462, "Tracking = detection + keeping the SAME id over time", C.line);
  });

  /* ============ Scene 2: two query groups, dynamic set ============ */
  step("Detect queries find newborns; track queries keep tracks",
    "The track query set starts empty, grows, and shrinks.", function (g) {
    card(g, 45, 126, 870, 128, C.blue);
    TX(g, 60, 150, "DETECT QUERIES — newborn objects only", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
    var i;
    for (i = 0; i < 3; i++) {
      S("rect", { x: 80 + i * 26, y: 166, width: 20, height: 20, fill: C.blue, rx: 3, opacity: 0.85 }, g);
    }
    TX(g, 180, 182, "bipartite matching vs newborn ground truths (Eq. 1)", { "font-size": 12.5, fill: C.ink });
    TX(g, 180, 210, "one-to-one: a newborn query is spent the moment it matches", { "font-size": 12, fill: C.sub });
    TX(g, 180, 234, "no track query ever enters this matching", { "font-size": 12, fill: C.sub });

    card(g, 45, 274, 870, 162, C.teal);
    TX(g, 60, 298, "TRACK QUERIES — dynamic length (Eq. 2: inherit, never re-match)", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var tx = [140, 340, 540, 740], tl = ["T1", "T2", "T3", "T4"];
    for (i = 0; i < 4; i++) TX(g, tx[i], 322, tl[i], { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 110, y: 332, width: 60, height: 64, fill: "none", rx: 4, stroke: C.dim, "stroke-dasharray": "4 3" }, g);
    TX(g, 140, 370, "empty", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 322, y: 332, width: 36, height: 64, fill: "none", rx: 4, stroke: C.teal }, g);
    S("rect", { x: 332, y: 344, width: 16, height: 16, fill: C.orange, rx: 3 }, g);
    S("rect", { x: 508, y: 332, width: 64, height: 64, fill: "none", rx: 4, stroke: C.teal }, g);
    S("rect", { x: 518, y: 340, width: 16, height: 16, fill: C.orange, rx: 3 }, g);
    S("rect", { x: 544, y: 364, width: 16, height: 16, fill: C.purple, rx: 3 }, g);
    S("rect", { x: 706, y: 332, width: 64, height: 64, fill: "none", rx: 4, stroke: C.teal }, g);
    S("rect", { x: 716, y: 340, width: 16, height: 16, fill: C.orange, rx: 3 }, g);
    S("rect", { x: 742, y: 340, width: 16, height: 16, fill: C.purple, rx: 3, opacity: 0.35 }, g);
    TX(g, 750, 372, "exit", { "font-size": 11, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 750, 388, "(below tau_ex)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    TX(g, 430, 356, "born", { "font-size": 11, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    S("line", { x1: 448, y1: 350, x2: 536, y2: 366, stroke: C.purple, "stroke-width": 1.2, "stroke-dasharray": "3 3" }, g);
    arrowHead(536, 366, "r", C.purple, g);
    TX(g, 60, 420, "T2: one newborn joins   |   T3: another joins   |   T4: an exited object's query is removed", { "font-size": 12, fill: C.sub });
    strip(g, 462, "No external track manager — entrance and exit are part of the model", C.teal);
  });
  /* ============ Scene 3: one MOTR iteration ============ */
  step("One iteration: queries decode, TALA assigns, loss flows",
    "Everything else in MOTR hangs off this loop.", function (g) {
    card(g, 45, 140, 210, 64, C.grey);
    TX(g, 60, 166, "frame features", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 190, "ResNet50 + encoder, cached", { "font-size": 11, fill: C.sub });
    card(g, 45, 224, 210, 56, C.teal);
    TX(g, 60, 248, "track queries q_tr", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 60, 270, "from TAN, previous frame", { "font-size": 11, fill: C.sub });
    card(g, 45, 300, 210, 56, C.blue);
    TX(g, 60, 324, "detect queries", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(g, 60, 346, "fresh, for newborns", { "font-size": 11, fill: C.sub });
    S("line", { x1: 255, y1: 172, x2: 302, y2: 226, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(302, 226, "r", C.dim, g);
    S("line", { x1: 255, y1: 252, x2: 302, y2: 246, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(302, 246, "r", C.dim, g);
    S("line", { x1: 255, y1: 328, x2: 302, y2: 272, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(302, 272, "r", C.dim, g);
    card(g, 310, 190, 230, 120, C.orange);
    TX(g, 325, 218, "Deformable DETR", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
    TX(g, 325, 240, "decoder", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
    TX(g, 325, 268, "all queries cross-attend", { "font-size": 11.5, fill: C.ink });
    TX(g, 325, 290, "to this frame's features", { "font-size": 11.5, fill: C.ink });
    S("line", { x1: 540, y1: 250, x2: 587, y2: 250, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(587, 250, "r", C.dim, g);
    card(g, 595, 190, 290, 120, C.purple);
    TX(g, 610, 218, "hidden states", { "font-size": 13.5, "font-weight": 700, fill: C.purple });
    TX(g, 610, 244, "prediction head: class score", { "font-size": 11.5, fill: C.ink });
    TX(g, 610, 266, "+ box for newborn and", { "font-size": 11.5, fill: C.ink });
    TX(g, 610, 288, "tracked objects  (Y-hat)", { "font-size": 11.5, fill: C.ink });
    S("line", { x1: 740, y1: 310, x2: 740, y2: 342, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(740, 342, "d", C.dim, g);
    card(g, 310, 350, 575, 86, C.teal);
    TX(g, 325, 376, "TALA — label assignment", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 325, 400, "Eq(1): detect queries  <->  newborns, Hungarian matching", { "font-size": 11.5, fill: C.ink });
    TX(g, 325, 422, "Eq(2): track queries inherit frame i-1's assignment, always", { "font-size": 11.5, fill: C.ink });
    TX(g, 60, 386, "then:", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 406, "Eq(4) per frame,", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 424, "Eq(3) over clip", { "font-size": 11.5, fill: C.sub });
    strip(g, 462, "One shared decoder for both query groups — that sharing is the design", C.line);
  });

  /* ============ Scene 4: QIM filtering + TAN aggregation ============ */
  step("QIM decides what survives; TAN builds the next query",
    "Entrance and exit without any external tracker logic.", function (g) {
    card(g, 45, 126, 420, 310, C.blue);
    TX(g, 60, 152, "QIM: WHAT SURVIVES TO NEXT FRAME", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
    TX(g, 60, 186, "training", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 60, 210, "drop hidden state if object gone", { "font-size": 12, fill: C.sub });
    TX(g, 60, 232, "or predicted box IoU < 0.5", { "font-size": 12, fill: C.sub });
    TX(g, 60, 266, "inference", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 60, 290, "score > tau_en   -> keep as newborn", { "font-size": 12, fill: C.teal });
    TX(g, 60, 312, "score < tau_ex for M frames -> exit", { "font-size": 12, fill: C.red });
    var i, cols = [C.teal, C.teal, C.red];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 70 + i * 44, y: 348, width: 30, height: 30, fill: cols[i], rx: 4, opacity: i === 2 ? 0.45 : 0.9 }, g);
    }
    S("line", { x1: 160, y1: 350, x2: 186, y2: 376, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: 186, y1: 350, x2: 160, y2: 376, stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 210, 368, "dropped: never becomes a track query", { "font-size": 11.5, fill: C.sub });

    card(g, 535, 126, 380, 310, C.purple);
    TX(g, 550, 152, "TAN: MEMORY + NEW EVIDENCE", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    TX(g, 550, 188, "old track query q_tr(i)", { "font-size": 12, fill: C.ink });
    TX(g, 550, 210, "  +  filtered hidden state", { "font-size": 12, fill: C.ink });
    TX(g, 550, 236, "=  K, Q of multi-head attention", { "font-size": 12, fill: C.teal });
    TX(g, 550, 266, "hidden state alone  =  V", { "font-size": 12, fill: C.teal });
    TX(g, 550, 296, "MHA  ->  FFN  ->  q_tr(i+1)", { "font-size": 12, fill: C.ink });
    TX(g, 550, 326, "concat with newborn hidden", { "font-size": 12, fill: C.sub });
    TX(g, 550, 348, "states  =  next frame's set", { "font-size": 12, fill: C.sub });
    S("path", { d: "M 880 380 Q 900 400 880 416", fill: "none", stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
    arrowHead(880, 416, "d", C.purple, g);
    TX(g, 700, 404, "a modified decoder layer", { "font-size": 11.5, fill: C.purple });
    strip(g, 462, "Each track query attends to its own object's history — learned motion prior", C.line);
  });
  /* ============ Scene 5: CAL and clip length ============ */
  step("CAL: one loss for the whole clip",
    "Long-range motion must be a training objective, not a heuristic.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "COLLECTIVE AVERAGE LOSS (Eq. 3)", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    var i;
    for (i = 0; i < 5; i++) {
      S("rect", { x: 66 + i * 78, y: 170, width: 64, height: 46, fill: "#1a222c", rx: 4, stroke: C.line }, g);
      TX(g, 98 + i * 78, 164, "F" + (i + 1), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      S("circle", { cx: 82 + i * 78 + i * 5, cy: 186, r: 6, fill: C.teal }, g);
      S("circle", { cx: 106 + i * 78 - i * 4, cy: 202, r: 6, fill: C.blue }, g);
    }
    TX(g, 60, 250, "L_o = sum of frames' (track + detect loss)", { "font-size": 12, fill: C.ink });
    TX(g, 60, 272, "divided by sum_i V_i  (total GT objects)", { "font-size": 12, fill: C.ink });
    TX(g, 60, 302, "V_i = tracked + newborn objects, frame i", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 332, "clip length grows 2 -> 3 -> 4 -> 5", { "font-size": 12, fill: C.teal });
    TX(g, 60, 354, "while training: cheap early, long-range", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 374, "motion samples later", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 404, "two-frame training never sees long motion", { "font-size": 11.5, fill: C.red });

    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 152, "CLIP LENGTH -> MOTA (Table 6b)", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var lens = ["len 2", "len 3", "len 4", "len 5"], vals = [44.9, 51.6, 50.6, 53.2];
    for (i = 0; i < 4; i++) {
      TX(g, 550, 196 + i * 40, lens[i], { "font-size": 12.5, fill: C.ink });
      hbar(g, 610, 182 + i * 40, 200, vals[i] / 60, i === 3 ? C.teal : C.grey, vals[i].toFixed(1));
    }
    TX(g, 550, 356, "IDS across the ablation (Table 6a):", { "font-size": 12, fill: C.sub });
    TX(g, 550, 384, "33198  ->  155", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 550, 410, "no track queries  vs  full MOTR", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "Normalize by object count: every trajectory counts equally", C.line);
  });

  /* ============ Scene 6: headline — DanceTrack ============ */
  step("Headline: DanceTrack, where appearance says nothing",
    "Uniform clothing, chaotic motion — association must come from dynamics.", function (g) {
    TX(g, 60, 152, "DANCE TRACK TEST SET", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 186, "HOTA", { "font-size": 12, "font-weight": 700, fill: C.sub });
    var hrows = [["MOTR", 54.2, C.teal], ["ByteTrack", 47.7, C.blue], ["TransTrack", 45.5, C.grey]];
    var i;
    for (i = 0; i < 3; i++) {
      TX(g, 60, 216 + i * 34, hrows[i][0], { "font-size": 12.5, fill: C.ink });
      hbar(g, 170, 202 + i * 34, 420, hrows[i][1] / 60, hrows[i][2], hrows[i][1].toFixed(1));
    }
    TX(g, 60, 322, "AssA", { "font-size": 12, "font-weight": 700, fill: C.sub });
    var arows = [["MOTR", 40.2, C.teal], ["ByteTrack", 32.1, C.blue]];
    for (i = 0; i < 2; i++) {
      TX(g, 60, 352 + i * 34, arows[i][0], { "font-size": 12.5, fill: C.ink });
      hbar(g, 170, 338 + i * 34, 420, arows[i][1] / 60, arows[i][2], arows[i][1].toFixed(1));
    }
    TX(g, 640, 186, "+6.5% HOTA", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 640, 214, "+8.1% AssA", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 640, 242, "vs ByteTrack", { "font-size": 12, fill: C.sub });
    TX(g, 640, 330, "54.2 / 40.2", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 640, 352, "MOTR HOTA / AssA", { "font-size": 11, fill: C.dim });
    TX(g, 60, 424, "no IoU matching · no NMS · no Re-ID branch — identity is learned, end to end", { "font-size": 12.5, fill: C.orange });
    strip(g, 462, "MOTR: tracking as set prediction — one query, one object, one trajectory", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MOTR: End-to-End Multiple-Object Tracking with Transformer", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zeng et al. — ECCV 2021 — one track query per object, 54.2 HOTA on DanceTrack", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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