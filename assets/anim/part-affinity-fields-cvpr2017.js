/* part-affinity-fields-cvpr2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/part-affinity-fields-cvpr2017.js"></script>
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

  /* ============ scene 1 - top-down vs bottom-up ============ */
  step("Top-down re-runs a network per person; in crowds that is slow and context-starved.",
        "Section 1 · motivation", function (g) {
      S("rect", { x: 52, y: 128, width: 396, height: 196, rx: 10, fill: "#151c24", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 250, 154, "Top-down", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var td = ["detect each person, then pose every crop", "the CNN runs once per person", "runtime grows with people count", "crowded scenes = many slow passes"];
      for (var i = 0; i < 4; i++) TX(g, 72, 186 + i * 26, td[i], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 476, y: 128, width: 396, height: 196, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 674, 154, "Bottom-up", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var bu = ["detect all body parts in one pass", "then group parts into people", "runtime flat in people count", "the whole image is seen at once"];
      for (var j = 0; j < 4; j++) TX(g, 496, 186 + j * 26, bu[j], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 90, y: 352, width: 780, height: 58, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 376, "Given a cloud of detected parts — elbows, knees, heads —", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 398, "how do we know which ones belong to the same person?", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 452, "Answer: paint a vector field on every limb and let parts vote along it.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - two-branch multi-stage CNN ============ */
  step("Two branches over shared features: one finds parts, the other orients limbs.",
        "Section 2 · two-branch multi-stage CNN", function (g) {
      S("rect", { x: 52, y: 160, width: 130, height: 170, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 117, 240, "Image", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("path", { d: "M 182 245 L 226 245 M 220 240 L 226 245 L 220 250", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 230, y: 210, width: 160, height: 70, rx: 8, fill: "#151c24", stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 310, 238, "VGG-19 (10 layers)", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 310, 258, "features F", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("path", { d: "M 390 230 L 440 200 M 390 260 L 440 290", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 444, y: 148, width: 300, height: 92, rx: 9, fill: "#151c24", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 594, 174, "Branch 1: confidence maps S", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 594, 198, "soft Gaussian dots at every joint", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 594, 218, "peaks = part candidates after NMS", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 444, y: 262, width: 300, height: 92, rx: 9, fill: "#151c24", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 594, 288, "Branch 2: part affinity fields L", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 594, 312, "arrows along every limb, pointing", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 594, 332, "from one endpoint part to the other", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("path", { d: "M 744 240 Q 790 240 790 308 Q 790 344 750 344", fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      S("path", { d: "M 444 344 Q 404 344 404 296", fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 792, 276, "concat + refine", { "font-size": 10, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      S("rect", { x: 90, y: 384, width: 780, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 406, "6 stages, each fed F plus the previous S and L — the branches see each other's work.", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 426, "one CNN pass per image, no matter how many people are in it", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - PAFs beat midpoints ============ */
  step("A candidate limb is judged by the whole field it crosses — not by one midpoint.",
        "Figure 5 · association", function (g) {
      S("rect", { x: 52, y: 130, width: 400, height: 240, rx: 10, fill: "#151c24", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 252, 156, "Midpoint rule, in a crowd", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var reds = [[110, 220], [130, 300]], blues = [[330, 200], [350, 280]];
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) {
        var ok = (a === 0 && b === 0), bad = (a === 1 && b === 0);
        S("line", { x1: reds[a][0], y1: reds[a][1], x2: blues[b][0], y2: blues[b][1], stroke: ok ? C.teal : (bad ? C.red : C.grey), "stroke-width": ok || bad ? 2.5 : 1.2, opacity: 0 }, g);
      }
      for (var i = 0; i < 2; i++) {
        S("circle", { cx: reds[i][0], cy: reds[i][1], r: 7, fill: C.red, opacity: 0 }, g);
        S("circle", { cx: blues[i][0], cy: blues[i][1], r: 7, fill: C.blue, opacity: 0 }, g);
      }
      TX(g, 110, 348, "elbows", { "font-size": 10.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 340, 348, "wrists", { "font-size": 10.5, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("rect", { x: 488, y: 130, width: 400, height: 240, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 688, 156, "PAFs: walk the candidate limb", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("line", { x1: 546, y1: 220, x2: 766, y2: 200, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      S("line", { x1: 566, y1: 300, x2: 786, y2: 280, stroke: C.grey, "stroke-width": 1.5, opacity: 0 }, g);
      var arrows = [[586, 218], [646, 212], [706, 206], [586, 298], [646, 292], [706, 286]];
      for (var k = 0; k < 6; k++) {
        var ax = arrows[k][0], ay = arrows[k][1], top = k < 3;
        S("path", { d: "M " + ax + " " + ay + " l 22 -2 m -7 -5 l 7 5 l -7 5", fill: "none", stroke: top ? C.teal : C.red, "stroke-width": 2, opacity: 0 }, g);
      }
      TX(g, 656, 176, "right limb: arrows agree → high score", { "font-size": 10.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 666, 330, "wrong pair: arrows disagree → rejected", { "font-size": 10.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 688, 356, "score E = line integral of L along the limb", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 90, y: 396, width: 780, height: 50, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 418, "Position + orientation over the whole limb beat any single point.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 437, "PAFs: +2.9 over one midpoint (Fig. 7a)", { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - greedy tree parsing ============ */
  step("Joint matching is NP-hard; a 13-edge tree with greedy matching is nearly as good.",
        "Table 2 · parsing", function (g) {
      S("rect", { x: 52, y: 130, width: 396, height: 250, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 250, 156, "Full graph — 91 edges", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var nodes = [[130, 210], [250, 190], [370, 210], [170, 280], [330, 280], [250, 340]];
      for (var a = 0; a < nodes.length; a++) for (var b = a + 1; b < nodes.length; b++) {
        if ((a + b) % 2 === 0) S("line", { x1: nodes[a][0], y1: nodes[a][1], x2: nodes[b][0], y2: nodes[b][1], stroke: C.grey, "stroke-width": 1, opacity: 0 }, g);
      }
      for (var i = 0; i < nodes.length; i++) S("circle", { cx: nodes[i][0], cy: nodes[i][1], r: 6, fill: C.orange, opacity: 0 }, g);
      TX(g, 250, 356, "K-partite matching · solved by ILP", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 488, y: 130, width: 396, height: 250, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 686, 156, "Spanning tree — 13 edges", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var tree = [[686, 196], [626, 244], [746, 244], [586, 300], [666, 300], [726, 300], [686, 348]];
      var edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      for (var e = 0; e < edges.length; e++) {
        S("line", { x1: tree[edges[e][0]][0], y1: tree[edges[e][0]][1], x2: tree[edges[e][1]][0], y2: tree[edges[e][1]][1], stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      }
      for (var j = 0; j < tree.length; j++) S("circle", { cx: tree[j][0], cy: tree[j][1], r: 6, fill: C.teal, opacity: 0 }, g);
      TX(g, 686, 356, "match adjacent nodes greedily", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 90, y: 398, width: 780, height: 48, rx: 9, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, opacity: 0 }, g);
      TX(g, 480, 418, "77.4 mAP greedy tree vs 78.3 full-graph ILP — at 0.005 s vs 362 s per image", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 436, "trained on tree edges: 79.1 mAP, same speed — fewer edges ease convergence", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline results ============ */
  step("One pass, any crowd: higher MPII mAP than DeeperCut and first place in the COCO 2016 challenge.",
        "Tables 1 & 3 · results", function (g) {
      var cards = [
        ["79.7", "mAP, MPII subset", "DeeperCut: 71.2 at 230 s per image", C.teal],
        ["60.5", "AP, COCO 2016 challenge", "first place; G-RMI 59.8", C.blue],
        ["8.8", "fps on a 19-person video", "parsing costs just 0.58 ms per image", C.purple]
      ];
      for (var i = 0; i < 3; i++) {
        var cx = 60 + i * 280;
        S("rect", { x: cx, y: 136, width: 256, height: 150, rx: 10, fill: "#151c24", stroke: cards[i][3], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, cx + 128, 172, cards[i][0], { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: cards[i][3], opacity: 0 });
        TX(g, cx + 128, 200, cards[i][1], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        var words = cards[i][2].split(" ");
        var mid = Math.ceil(words.length / 2), l1 = words.slice(0, mid).join(" "), l2 = words.slice(mid).join(" ");
        TX(g, cx + 128, 232, l1, { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (l2) TX(g, cx + 128, 250, l2, { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, cx + 128, 274, "Cao et al. · CVPR 2017", { "font-size": 9.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 110, y: 316, width: 740, height: 56, rx: 9, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, opacity: 0 }, g);
      TX(g, 480, 340, "Part affinity fields make bottom-up parsing run in realtime (Table 1 timings).", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 360, "OpenPose — the code behind it — powers pose estimation in production today", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 440, "MPII 79.7 mAP @ 0.005 s/img  ·  COCO test-challenge 60.5 AP  ·  about 46,000x faster than DeeperCut (230 s)", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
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
    TX(svg, 40, 54, "Realtime Multi-Person 2D Pose Estimation using Part Affinity Fields", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhe Cao, Tomas Simon, Shih-En Wei, Yaser Sheikh · CMU · CVPR 2017", { "font-size": 12.5, fill: C.sub });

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