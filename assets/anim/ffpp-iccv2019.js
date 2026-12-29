/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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

  /* ============ scene 1 - the problem: four forgeries, no testbed ============ */
  step("By 2019 anyone could paste a face onto a video — yet detection had no standard testbed: prior datasets held ~50K forged images.",
       "Sec 1 · the deepfake data gap", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 160, width: 210, height: 104, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 145, 194, "1,000 pristine", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 145, 216, "YouTube videos", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 145, 240, "509,914 frames screened", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ms = [["Face2Face", "real-time re-enactment"], ["FaceSwap", "3D blendshape swap"], ["DeepFakes", "autoencoder swap"], ["NeuralTextures", "per-identity GAN"]];
      for (var i = 0; i < 4; i++) {
        var my = 108 + i * 76;
        S("rect", { x: 360, y: my, width: 250, height: 60, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 378, my + 25, ms[i][0], { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
        TX(g, 378, my + 45, ms[i][1], { "font-size": 12, fill: C.sub, opacity: 0 });
        ar(252, 212, 356, my + 30, C.sub, g);
      }
      S("rect", { x: 700, y: 160, width: 220, height: 104, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 810, 194, "4,000 forged videos", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 810, 216, "+ free pixel masks", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 810, 240, "ground truth for every frame", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      for (var j = 0; j < 4; j++) ar(612, 138 + j * 76, 696, 212, C.sub, g);
      S("rect", { x: 40, y: 420, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 448, "Question: can a supervised detector learn these traces at scale — and can humans?", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the dataset: compression is the axis ============ */
  step("Every video ships at three compression levels — raw, CRF 23 (HQ), CRF 40 (LQ) — because social media always re-encodes.",
       "Sec 3 · dataset construction", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 140, width: 190, height: 80, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 135, 172, "4,000 forged", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 135, 196, "+ 1,000 pristine", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var qs = [["raw", "untouched", C.teal], ["CRF 23 · HQ", "visually near-lossless", C.blue], ["CRF 40 · LQ", "traces start to vanish", C.red]];
      for (var i = 0; i < 3; i++) {
        var qy = 108 + i * 78;
        S("rect", { x: 330, y: qy, width: 240, height: 62, rx: 8, fill: "#151c24", stroke: qs[i][2], "stroke-opacity": 0.7, opacity: 0 }, g);
        TX(g, 348, qy + 26, qs[i][0], { "font-size": 14, "font-weight": 700, fill: qs[i][2], opacity: 0 });
        TX(g, 348, qy + 46, qs[i][1], { "font-size": 12, fill: C.sub, opacity: 0 });
        ar(232, 180, 326, qy + 31, C.sub, g);
      }
      S("rect", { x: 660, y: 140, width: 260, height: 80, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 790, 172, "1.8M+ labeled frames", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 790, 196, "split 720 / 140 / 140 videos", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var j = 0; j < 3; j++) ar(572, 139 + j * 78, 656, 180, C.sub, g);
      var sx = 40, sw = 880;
      S("rect", { x: sx, y: 350, width: sw * 0.72, height: 34, rx: 6, fill: C.teal, "fill-opacity": 0.5, opacity: 0 }, g);
      S("rect", { x: sx + sw * 0.72, y: 350, width: sw * 0.14, height: 34, rx: 6, fill: C.blue, "fill-opacity": 0.5, opacity: 0 }, g);
      S("rect", { x: sx + sw * 0.86, y: 350, width: sw * 0.14, height: 34, rx: 6, fill: C.orange, "fill-opacity": 0.5, opacity: 0 }, g);
      TX(g, sx + sw * 0.36, 372, "train 720", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, sx + sw * 0.79, 372, "val 140", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, sx + sw * 0.93, 372, "test 140", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 420, "Prior datasets: ~50K forged images. This one: 1.8M+ — an order of magnitude more.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - the pipeline: track, crop, classify ============ */
  step("One piece of domain knowledge wins 17 accuracy points: track the face, crop 1.3× around it, let XceptionNet judge the crop.",
       "Sec 4 · detection pipeline", function (g) {
      var ar = arrowFn([]);
      var boxes = [["Frame", "from any video", "full 1080p image"], ["3D face track", "Thies et al. tracker", "robust to pose"], ["Crop ×1.3", "conservative region", "around face center"], ["XceptionNet", "plain CNN", "no forensics tricks"], ["real / fake", "per-frame decision", "accuracy as metric"]];
      for (var i = 0; i < 5; i++) {
        var bx = 40 + i * 180;
        S("rect", { x: bx, y: 140, width: 160, height: 92, rx: 10, fill: "#151c24", stroke: i === 3 ? C.teal : C.line, "stroke-opacity": i === 3 ? 0.7 : 1, opacity: 0 }, g);
        TX(g, bx + 80, 168, boxes[i][0], { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink, opacity: 0 });
        TX(g, bx + 80, 192, boxes[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, bx + 80, 214, boxes[i][2], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        if (i < 4) ar(bx + 162, 186, bx + 178, 186, C.sub, g);
      }
      var bw = 380, sc = 3.4;
      TX(g, 60, 290, "RAW accuracy: full image vs face crop (XceptionNet)", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 306, width: 82.01 * sc, height: 30, rx: 4, fill: C.red, "fill-opacity": 0.7, opacity: 0 }, g);
      TX(g, 70 + 82.01 * sc, 327, "82.01% full image", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      S("rect", { x: 60, y: 346, width: 99.26 * sc, height: 30, rx: 4, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g);
      TX(g, 70 + 99.26 * sc, 367, "99.26% face crop", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 410, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 438, "The traces live in the face — background, lighting and framing are noise.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - humans vs machine ============ */
  step("The user study: 204 participants, 12,240 decisions. Humans spot 68.69% of raw fakes — and only 58.73% of compressed ones.",
       "Fig. 4 + Table 1 · human baseline", function (g) {
      var groups = [["RAW", [["Humans", 68.69, C.red], ["XceptionNet", 99.26, C.teal]]],
                    ["LOW QUALITY · CRF 40", [["Humans", 58.73, C.red], ["XceptionNet", 81.00, C.teal]]]];
      for (var i = 0; i < 2; i++) {
        var gy = 116 + i * 160;
        TX(g, 60, gy, groups[i][0], { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 });
        for (var j = 0; j < 2; j++) {
          var by = gy + 14 + j * 46, v = groups[i][1][j][1];
          S("rect", { x: 240, y: by, width: v * 5.6, height: 32, rx: 4, fill: groups[i][1][j][2], "fill-opacity": 0.7, opacity: 0 }, g);
          TX(g, 230, by + 22, groups[i][1][j][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
          TX(g, 250 + v * 5.6, by + 22, v.toFixed(2) + "%", { "font-size": 14, "font-weight": 800, fill: groups[i][1][j][2], opacity: 0 });
        }
      }
      S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 452, "NeuralTextures is near chance for people — automatic detection is not optional.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - benchmark + corpus size ============ */
  step("On the hidden obfuscated benchmark the same model drops to 70.10% total — and 1,000 training videos beat 100 by 6 points on LQ GAN fakes.",
       "Tables 2, 5, 6", function (g) {
      var cards = [["96.36", "DeepFakes", C.teal], ["86.86", "Face2Face", C.blue], ["90.29", "FaceSwap", C.orange], ["80.67", "NeuralTextures", C.purple], ["52.40", "pristine (real!)", C.red], ["70.10", "total", C.ink]];
      for (var i = 0; i < 6; i++) {
        var cx = 50 + (i % 3) * 300, cy = 116 + Math.floor(i / 3) * 118;
        S("rect", { x: cx, y: cy, width: 280, height: 100, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, cx + 140, cy + 46, cards[i][0] + "%", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: cards[i][2], opacity: 0 });
        TX(g, cx + 140, cy + 74, cards[i][1], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 372, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 400, "Corpus size matters most where traces are faintest: NT @ CRF 40 = 73.72% (100 videos) → 79.65% (1,000).", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 444, "Domain shift is real: even pristine real images score 52.40% — the benchmark is hard on purpose.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("Headline: 1.8M frames and one benchmark — machines see what humans miss, and compression decides who wins.",
       "FaceForensics++ · ICCV 2019", function (g) {
      S("rect", { x: 40, y: 130, width: 880, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 166, "Machines see what humans miss.", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var lines = [["1.8M+ labeled forged frames", "1,000 videos × 4 methods × 3 compression levels — 10× prior datasets"],
                   ["99.26% raw / 81.00% LQ", "XceptionNet on face crops beats every forensic baseline"],
                   ["Humans: 68.69% → 58.73%", "204 participants, near chance on GAN fakes — detection must be automatic"]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 216 + i * 66, width: 840, height: 54, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 84, 240 + i * 66, lines[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
        TX(g, 84, 260 + i * 66, lines[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      TX(g, 480, 448, "Data + code: github.com/ondyari/FaceForensics · arXiv 1901.08971 (ICCV 2019)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "FaceForensics++: Learning to Detect Manipulated Facial Images", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Andreas Rössler, Davide Cozzolino, Luisa Verdoliva, et al. · TUM / UNISA / FAU · ICCV 2019", { "font-size": 17, fill: C.sub });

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