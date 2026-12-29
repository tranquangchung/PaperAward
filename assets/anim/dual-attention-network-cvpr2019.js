/* dual-attention-network-cvpr2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/dual-attention-network-cvpr2019.js"></script>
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

  /* ============ scene 1 - the problem: local eyes, global mess ============ */
  step("FCN segmenters classify each pixel from a local window, so the same stuff can get different labels in different places.",
        "Section 1 · Figure 1", function (g) {
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        S("rect", { x: 60 + c * 70, y: 140 + r * 54, width: 70, height: 54, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      }
      S("rect", { x: 155, y: 160, width: 110, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.45, stroke: C.blue, opacity: 0 }, g);
      TX(g, 60, 130, "LOCAL WINDOWS OVER ONE CAR", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 130, 226, "label: car", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 205, 226, "label: road", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      S("rect", { x: 500, y: 140, width: 420, height: 82, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 170, "One car, two labels", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 520, 198, "local receptive fields disagree across the object", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 236, width: 420, height: 82, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 266, "Global cues stay out of reach", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 520, 294, "scale, occlusion, illumination live beyond the window", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 350, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 378, "DANet: two attention branches — pixels read pixels, channels read channels.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 424, "Fixing this without pyramids or global pooling is exactly what the dual attention design does.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - one feature map, two parallel branches ============ */
  step("One dilated ResNet at 1/8 resolution feeds two parallel attention branches; their outputs are summed, not cascaded.",
        "Section 3.1 · Figure 2", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 190, width: 80, height: 50, rx: 6, fill: C.grey, opacity: 0 }, g);
      TX(g, 80, 262, "image", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 150, y: 180, width: 140, height: 70, rx: 8, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 220, 208, "Dilated ResNet", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 220, 230, "50 / 101 @ 1/8", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 320, y: 195, width: 90, height: 40, rx: 6, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 365, 220, "A: C×H×W", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 440, y: 120, width: 170, height: 60, rx: 8, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 525, 145, "Position Attention", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 525, 166, "N×N spatial map", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 440, y: 250, width: 170, height: 60, rx: 8, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 525, 275, "Channel Attention", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 525, 296, "C×C channel map", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 650, y: 185, width: 110, height: 60, rx: 8, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 705, 210, "Sum fusion", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 705, 231, "conv + add", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 800, y: 195, width: 90, height: 40, rx: 6, fill: C.teal, "fill-opacity": 0.2, stroke: C.teal, opacity: 0 }, g);
      TX(g, 845, 220, "mask", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      ar(120, 215, 150, 215, C.dim, g);
      ar(290, 215, 320, 215, C.dim, g);
      ar(410, 205, 440, 155, C.teal, g);
      ar(410, 225, 440, 275, C.blue, g);
      ar(610, 150, 650, 200, C.teal, g);
      ar(610, 280, 650, 230, C.blue, g);
      ar(760, 215, 800, 215, C.dim, g);
      S("rect", { x: 40, y: 350, width: 880, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 378, "Parallel, not stacked: cascading the branches would multiply GPU memory.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 480, 424, "Last two ResNet blocks drop downsampling; α and β start at 0, so each branch begins as the identity.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - PAM: every pixel reads every pixel ============ */
  step("PAM turns every position into a token: one softmax over all N positions lets any pixel pool from any other pixel.",
        "Eq. 1-2 · Figure 3A", function (g) {
      var ar = arrowFn([]);
      var hx = 70 + 7 * 26, hy = 140 + 2 * 26;
      for (var r = 0; r < 6; r++) for (var c = 0; c < 10; c++) {
        S("circle", { cx: 70 + c * 26, cy: 140 + r * 26, r: 4, fill: C.dim, opacity: 0 }, g);
      }
      var targets = [[1, 4], [3, 1], [9, 0], [8, 5], [2, 5]];
      for (var t = 0; t < targets.length; t++) {
        ar(hx, hy, 70 + targets[t][0] * 26, 140 + targets[t][1] * 26, C.teal, g);
      }
      S("circle", { cx: hx, cy: hy, r: 7, fill: C.teal, opacity: 0 }, g);
      TX(g, 70, 130, "ONE PIXEL QUERIES ALL N POSITIONS", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      S("rect", { x: 400, y: 120, width: 500, height: 120, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 420, 152, "s(j,i) = exp(B_i · C_j) / Σ_i exp(B_i · C_j)", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 420, 182, "E_j = α · Σ_i ( s(j,i) · D_i ) + A_j", { "font-size": 15, fill: C.teal, opacity: 0 });
      TX(g, 420, 214, "softmax over positions, not over a convolution window", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 400, y: 256, width: 500, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 420, 282, "N = H × W positions", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 420, 304, "9216 positions on a 768-pixel crop at 1/8 scale", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 400, y: 336, width: 500, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 420, 362, "α learned, initialized at 0", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 420, 384, "the branch starts as identity and learns how much to mix", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 452, "A far sky pixel and a nearby road pixel can still exchange evidence in one step.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - CAM: channels vote too ============ */
  step("CAM repeats the trick across channels: a C×C map says which channel maps reinforce each other, at every position.",
        "Eq. 3-4 · Figure 3B", function (g) {
      var ar = arrowFn([]);
      var cols = [C.blue, C.grey, C.blue, C.teal, C.grey, C.blue];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 70 + i * 48, y: 150, width: 36, height: 150, rx: 4, fill: cols[i], "fill-opacity": i === 3 ? 0.85 : 0.35, stroke: i === 3 ? C.teal : C.line, opacity: 0 }, g);
      }
      for (var j = 0; j < 6; j++) {
        if (j !== 3) ar(70 + 3 * 48 + 18, 142, 70 + j * 48 + 18, 142, C.blue, g);
      }
      TX(g, 70, 130, "CHANNEL j ASKS EVERY CHANNEL i", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 70, 330, "channel maps, spatial detail kept", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 400, y: 120, width: 500, height: 120, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 420, 152, "x(j,i) = exp(A_i · A_j) / Σ_i exp(A_i · A_j)", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 420, 182, "E_j = β · Σ_i ( x(j,i) · A_i ) + A_j", { "font-size": 15, fill: C.blue, opacity: 0 });
      TX(g, 420, 214, "relations computed from A itself — no extra conv branch", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 400, y: 256, width: 500, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 420, 282, "Cost: C×C, not N×N", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 420, 304, "cheap enough to keep at high resolution", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 400, y: 336, width: 500, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 420, 362, "No global pooling first", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 420, 384, "spatial information is used at every position", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 452, "Earlier designs pool the image once; CAM re-weights channels everywhere.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline results ============ */
  step("DANet: 81.5 Mean IoU on Cityscapes test without coarse data, and best reported numbers on three more benchmarks.",
        "Tables 1-7", function (g) {
      var tiles = [["81.5", "Cityscapes test Mean IoU", C.teal], ["+6.31", "mIoU gain PAM+CAM vs FCN (val)", C.blue], ["52.6", "PASCAL Context test", C.purple], ["39.7", "COCO-Stuff test", C.orange]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 40 + i * 220, y: 116, width: 200, height: 92, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 140 + i * 220, 158, tiles[i][0], { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][2], opacity: 0 });
        TX(g, 140 + i * 220, 188, tiles[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var bars = [["DeepLab-v2", 70.4, C.grey], ["PSPNet", 78.4, C.grey], ["PSANet", 80.1, C.grey], ["DenseASPP", 80.6, C.grey], ["DANet", 81.5, C.teal]];
      TX(g, 40, 246, "CITYSCAPES TEST · MEAN IoU %", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var b = 0; b < bars.length; b++) {
        var w = (bars[b][1] - 60) * 7;
        TX(g, 40, 274 + b * 34, bars[b][0], { "font-size": 13, fill: bars[b][2] === C.teal ? C.teal : C.sub, opacity: 0 });
        S("rect", { x: 170, y: 262 + b * 34, width: w, height: 18, fill: bars[b][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, 178 + w, 276 + b * 34, String(bars[b][1]), { "font-size": 13, "font-weight": 700, fill: bars[b][2], opacity: 0 });
      }
      TX(g, 480, 462, "Ablation val: 70.03 → 76.34 (ResNet-50) and 72.54 → 77.57 (ResNet-101) with PAM+CAM.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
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
    TX(svg, 40, 54, "Dual Attention Network for Scene Segmentation", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jun Fu, Jing Liu, Haijie Tian, et al. · CASIA / JD.com · CVPR 2019", { "font-size": 17, fill: C.sub });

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