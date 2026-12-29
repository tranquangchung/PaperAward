/* rgbd-rich-features-eccv2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/rgbd-rich-features-eccv2014.js"></script>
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

  /* ============ scene 1 - the RGB-D pipeline ============ */
  step("One pipeline turns an RGB-D frame into detections, instance masks and pixel labels.",
        "Figure 1 · Sections 3-4", function (g) {
      var boxes = [["RGB + depth", "registered pair", C.blue], ["RGB-D contours", "SE model + normal gradients", C.blue], ["2.5D proposals", "MCG merges the contours", C.purple], ["CNN finetune", "AlexNet-style · 2 streams", C.teal], ["detect", "linear SVM on fc6 + NMS", C.orange]];
      for (var i = 0; i < boxes.length; i++) {
        var x = 44 + i * 175;
        S("rect", { x: x, y: 130, width: 160, height: 78, rx: 9, fill: "#151c24", stroke: boxes[i][2], "stroke-opacity": 0.7, opacity: 0 }, g);
        TX(g, x + 80, 160, boxes[i][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: boxes[i][2], opacity: 0 });
        TX(g, x + 80, 182, boxes[i][1], { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 4) { var ar = arrowFn([]); ar(x + 162, 169, x + 173, 169, C.dim, g); }
      }
      var ar2 = arrowFn([]);
      ar2(824, 210, 300, 278, C.dim, g);
      ar2(824, 210, 660, 278, C.dim, g);
      S("rect", { x: 120, y: 280, width: 340, height: 86, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 290, 310, "instance segmentation", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 290, 334, "10-tree random forest masks every box", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 280, width: 340, height: 86, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 670, 310, "semantic segmentation", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 670, 334, "detector cues into a superpixel framework", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 44, y: 400, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 428, "Every module reuses a known component - only the depth interface is new.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 470, "Contours follow depth jumps, so proposals snap to real 3D surfaces.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - HHA encoding vs raw depth ============ */
  step("HHA redraws depth as a photo-like 3-channel image; raw disparity channels barely help.",
        "Table 2 · Section 3.2", function (g) {
      S("rect", { x: 44, y: 130, width: 400, height: 210, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 64, 160, "HHA ENCODING", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var ch = [["h", "horizontal disparity", C.blue], ["h", "height above ground", C.teal], ["a", "angle(normal, gravity)", C.purple]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 64, y: 176 + i * 40, width: 26, height: 26, rx: 5, fill: ch[i][2], "fill-opacity": 0.3, stroke: ch[i][2], "stroke-opacity": 0.7, opacity: 0 }, g);
        TX(g, 77, 194 + i * 40, ch[i][0], { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: ch[i][2], opacity: 0 });
        TX(g, 102, 194 + i * 40, ch[i][1], { "font-size": 12.5, fill: C.ink, opacity: 0 });
      }
      TX(g, 64, 316, "each channel linearly scaled to 0-255", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 64, 334, "→ looks like an ordinary photo to a CNN", { "font-size": 12, fill: C.teal, opacity: 0 });
      S("rect", { x: 468, y: 130, width: 432, height: 210, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 684, 156, "NYUD2 val · mean APb", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var rows = [["disparity, no finetune", 11.3, C.grey], ["disparity, finetuned", 20.1, C.orange], ["HHA, finetuned", 25.2, C.blue], ["HHA + 2x synthetic", 26.1, C.teal], ["RGB + HHA late fusion", 32.5, C.teal]];
      for (var b = 0; b < rows.length; b++) {
        var y = 172 + b * 32, w = rows[b][1] * 7.2;
        S("rect", { x: 620, y: y, width: w, height: 17, rx: 3, fill: rows[b][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 612, y + 13, rows[b][0], { "font-size": 10.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 620 + w + 6, y + 13, rows[b][1].toFixed(1), { "font-size": 10.5, "font-weight": 700, fill: rows[b][2] === C.grey ? C.sub : rows[b][2], opacity: 0 });
      }
      S("rect", { x: 44, y: 372, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 400, "The encoding, not the extra channels, is what pretrained CNNs can read.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 446, "11.3 → 20.1 → 25.2: better depth representation, better detections.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - fusion and layer ablations ============ */
  step("Late fusion of two finetuned streams beats early fusion; fc6 features and mild augmentation win.",
        "Table 2 rows E-K", function (g) {
      S("rect", { x: 44, y: 130, width: 420, height: 216, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 64, 158, "COMBINING RGB AND DEPTH", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var l = [["early fusion, 4 channels", 21.2, C.red], ["late fusion, joint finetune", 31.9, C.blue], ["RGB + HHA (final system)", 32.5, C.teal]];
      for (var i = 0; i < l.length; i++) {
        var y = 176 + i * 46, w = l[i][1] * 8;
        S("rect", { x: 64, y: y, width: w, height: 18, rx: 3, fill: l[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 64, y - 6, l[i][0], { "font-size": 11, fill: C.sub, opacity: 0 });
        TX(g, 64 + w + 8, y + 13, l[i][1].toFixed(1), { "font-size": 11.5, "font-weight": 700, fill: l[i][2], opacity: 0 });
      }
      TX(g, 64, 330, "stacked 4-channel input breaks the pretrained first layers", { "font-size": 11, fill: C.red, opacity: 0 });
      S("rect", { x: 484, y: 130, width: 416, height: 216, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 504, 158, "LAYER AND DATA", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var r = [["pool5 features", 21.9, C.grey], ["fc6 features (HHA)", 25.2, C.blue], ["fc7 features", 25.3, C.blue], ["HHA + 15x synthetic", 25.6, C.orange]];
      for (var j = 0; j < r.length; j++) {
        var y2 = 176 + j * 40, w2 = r[j][1] * 8;
        S("rect", { x: 504, y: y2, width: w2, height: 16, rx: 3, fill: r[j][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 504, y2 - 5, r[j][0], { "font-size": 11, fill: C.sub, opacity: 0 });
        TX(g, 504 + w2 + 8, y2 + 12, r[j][1].toFixed(1), { "font-size": 11, "font-weight": 700, fill: r[j][2] === C.grey ? C.sub : r[j][2], opacity: 0 });
      }
      TX(g, 504, 330, "2x synthetic helps (26.1); 15x biases the classifier (25.6)", { "font-size": 11, fill: C.orange, opacity: 0 });
      S("rect", { x: 44, y: 372, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 400, "Finetune two photo-like streams separately, then fuse - 32.5 mean APb on val.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - test-set leaderboard ============ */
  step("On the NYUD2 test set the system scores 37.3 mean APb, 56% relative over prior RGB-D detection.",
        "Table 3", function (g) {
      S("rect", { x: 44, y: 130, width: 856, height: 216, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 472, 158, "NYUD2 TEST · MEAN APb (BOUNDING BOXES)", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var rows = [["DPM-RGB", 9.0, C.grey], ["R-CNN (RGB)", 22.5, C.blue], ["RGBD-DPM", 23.9, C.orange], ["Ours (RGB-D CNN)", 37.3, C.teal]];
      for (var i = 0; i < rows.length; i++) {
        var y = 180 + i * 38, w = rows[i][1] * 13;
        S("rect", { x: 250, y: y, width: w, height: 22, rx: 4, fill: rows[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, 240, y + 16, rows[i][0], { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 250 + w + 8, y + 16, rows[i][1].toFixed(1), { "font-size": 13, "font-weight": 800, fill: rows[i][2] === C.grey ? C.sub : rows[i][2], opacity: 0 });
      }
      TX(g, 890, 262, "+13.4 APb over RGBD-DPM", { "font-size": 11.5, "font-weight": 700, "text-anchor": "end", fill: C.teal, opacity: 0 });
      S("rect", { x: 44, y: 372, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 400, "37.3 mean APb: a 56% relative improvement over existing RGB-D detectors.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 446, "RGBD-DPM alone also beats the B3DO detector, 39.4 vs 31.2 on its categories.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline result ============ */
  step("One recipe lifts detection, instance segmentation and semantic segmentation together.",
        "Tables 3-4", function (g) {
      var cards = [["37.3", "mean APb, test detection", "+56% rel. vs RGBD-DPM (23.9)", C.teal], ["32.1", "mean AP r, instance segm", "vs 28.1 best baseline (boxes: 14.0)", C.blue], ["47.0", "fwavacc, semantic segm", "avacc* on detector categories: 28.4 → 35.1", C.purple]];
      for (var i = 0; i < 3; i++) {
        var x = 44 + i * 292;
        S("rect", { x: x, y: 150, width: 272, height: 150, rx: 12, fill: "#151c24", stroke: cards[i][3], "stroke-opacity": 0.65, opacity: 0 }, g);
        TX(g, x + 136, 200, cards[i][0], { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: cards[i][3], opacity: 0 });
        TX(g, x + 136, 232, cards[i][1], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 136, 262, cards[i][2], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 44, y: 340, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 368, "Rich features from RGB-D: contours, proposals and HHA feed all three tasks.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 414, "Transfer learning makes a 400-image dataset enough to beat every baseline.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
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
    TX(svg, 40, 54, "Learning Rich Features from RGB-D Images for Object Detection and Segmentation", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Saurabh Gupta, Ross Girshick, Pablo Arbeláez, Jitendra Malik · UC Berkeley · ECCV 2014", { "font-size": 17, fill: C.sub });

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