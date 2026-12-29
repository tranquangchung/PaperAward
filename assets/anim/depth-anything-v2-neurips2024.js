/* Depth Anything V2 (NeurIPS 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/depth-anything-v2-neurips2024.js"></script>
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
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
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
  function depthRamp(g, x, y, w, h, cols, rows, bad, badC) {
    var cw = w / cols, ch = h / rows;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var v = (r + c) / (rows + cols - 2);
      var isBad = bad && badC && badC(r, c);
      S("rect", {
        x: x + c * cw, y: y + r * ch, width: cw, height: ch,
        fill: isBad ? C.red : "rgb(" + Math.round(20 + 40 * (1 - v)) + "," + Math.round(40 + 170 * v) + "," + Math.round(70 + 90 * (1 - v)) + ")",
        opacity: isBad ? 0.85 : 0.75, stroke: C.bg, "stroke-width": 1
      }, g);
    }
  }

  /* ---------- scene 1: real labels fail on real scenes ---------- */
  step("LiDAR and SfM fail on glass, mirrors, sky and textureless walls, so real depth labels come with holes.", "", function (g) {
    panel(g, 40, 108, 460, 368, "A real street scene", C.ink);
    // sky band
    S("rect", { x: 60, y: 148, width: 420, height: 60, fill: "#1b2836" }, g);
    TX(g, 70, 184, "sky", { "font-size": 14, fill: C.dim });
    xmark(g, 200, 172, 9); TX(g, 216, 178, "nothing to match", { "font-size": 13, fill: C.red });
    // buildings
    S("rect", { x: 70, y: 208, width: 90, height: 150, fill: "#20303f" }, g);
    TX(g, 78, 230, "blank wall", { "font-size": 12, fill: C.dim });
    xmark(g, 115, 285, 9);
    S("rect", { x: 180, y: 190, width: 110, height: 168, fill: "#173042" }, g);
    TX(g, 188, 212, "glass front", { "font-size": 12, fill: C.dim });
    xmark(g, 235, 262, 9); TX(g, 190, 302, "laser passes", { "font-size": 13, fill: C.red });
    S("rect", { x: 310, y: 214, width: 70, height: 144, fill: "#20303f" }, g);
    S("rect", { x: 395, y: 232, width: 80, height: 40, fill: "#2a3d50" }, g);
    TX(g, 400, 258, "mirror", { "font-size": 12, fill: C.dim });
    xmark(g, 435, 296, 9); TX(g, 405, 330, "fake depth", { "font-size": 13, fill: C.red });
    // car
    S("rect", { x: 120, y: 372, width: 150, height: 46, rx: 10, fill: "#26394b" }, g);
    S("circle", { cx: 158, cy: 420, r: 13, fill: "#101820", stroke: C.line }, g);
    S("circle", { cx: 238, cy: 420, r: 13, fill: "#101820", stroke: C.line }, g);
    TX(g, 70, 456, "crowds defeat dense matching", { "font-size": 13, fill: C.dim });
    // right panel
    panel(g, 530, 108, 390, 368, "Why the labels break", C.red);
    bullets(g, 552, 176, [
      "· LiDAR: passes through glass,",
      "   reflects off mirrors",
      "· SfM: sky, crowds and blank",
      "   walls have no features",
      "· result: sparse, coarse labels",
      "   with holes exactly where",
      "   depth matters most"
    ], C.sub, 15, 27);
    S("rect", { x: 552, y: 386, width: 346, height: 62, rx: 9, fill: "none", stroke: C.orange, "stroke-width": 1.6 }, g);
    TX(g, 566, 411, "Depth Anything V1 was trained", { "font-size": 14, fill: C.orange });
    TX(g, 566, 432, "on labels like these - precise?", { "font-size": 14, fill: C.orange });
  });

  /* ---------- scene 2: synthetic is perfect, domain shift hurts ---------- */
  step("Synthetic renders have flawless labels but a style gap; in the pilot only the 1.3B teacher survives transfer.", "", function (g) {
    panel(g, 40, 108, 420, 250, "Synthetic render", C.teal);
    depthRamp(g, 60, 148, 380, 140, 19, 7, false);
    TX(g, 60, 314, "labels perfect down to mesh wires, leaves", { "font-size": 13, fill: C.teal });
    TX(g, 60, 336, "but it looks nothing like a real photo", { "font-size": 13, fill: C.dim });
    panel(g, 500, 108, 420, 250, "Real photo", C.blue);
    depthRamp(g, 520, 148, 380, 140, 19, 7, true, function (r, c) { return (c === 3 || r === 5) && c > 8; });
    TX(g, 520, 314, "real scenes: skies, crowds, textures", { "font-size": 13, fill: C.blue });
    TX(g, 520, 336, "different style, different statistics", { "font-size": 13, fill: C.dim });
    arrow(g, 466, 233, 494, 233, C.orange);
    TX(g, 458, 258, "domain", { "font-size": 11, fill: C.orange });
    TX(g, 458, 272, "shift", { "font-size": 11, fill: C.orange });
    panel(g, 40, 378, 880, 98, "Pilot study: can students learn from synthetic labels?", C.ink);
    TX(g, 62, 438, "small encoders fail outright; only the 1.3B DINOv2-G survives - and even it breaks on skies and dense crowds.", { "font-size": 15, fill: C.sub });
    TX(g, 62, 462, "So V2 never trains a small model on synthetic data. Instead: a giant teacher first, pseudo labels next.", { "font-size": 15, fill: C.teal });
  });

  /* ---------- scene 3: teacher labels 62M real images ---------- */
  step("Stage 1-2: train DINOv2-G + DPT on 595K synthetic images, freeze it, label 62M unlabeled real photos.", "", function (g) {
    box(g, 40, 140, 210, 90, "595K synthetic", C.teal, 16);
    TX(g, 52, 212, "5 datasets, zero real photos", { "font-size": 12, fill: C.dim });
    arrow(g, 256, 185, 316, 185, C.teal);
    S("rect", { x: 322, y: 130, width: 250, height: 110, rx: 9, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, g);
    TX(g, 342, 164, "Teacher", { "font-size": 18, "font-weight": 700, fill: C.purple });
    TX(g, 342, 194, "DINOv2-G + DPT", { "font-size": 13, fill: C.sub });
    TX(g, 342, 216, "L = L_ssi + 2·L_gm", { "font-size": 13, fill: C.sub });
    arrow(g, 578, 185, 638, 185, C.purple);
    box(g, 644, 140, 276, 90, "Frozen forever", C.orange, 16);
    TX(g, 660, 212, "never fine-tuned again - pure labeler", { "font-size": 12, fill: C.dim });

    arrow(g, 145, 236, 145, 280, C.teal);
    box(g, 40, 286, 210, 90, "62M real images", C.blue, 16);
    TX(g, 52, 352, "8 datasets: driving,", { "font-size": 12, fill: C.dim });
    TX(g, 52, 368, "indoor, people", { "font-size": 12, fill: C.dim });
    arrow(g, 256, 331, 316, 331, C.blue);
    S("rect", { x: 322, y: 292, width: 250, height: 78, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, g);
    TX(g, 342, 326, "Pseudo labels", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 342, 352, "teacher's depth on real pixels", { "font-size": 12, fill: C.dim });
    arrow(g, 578, 331, 638, 331, C.teal);
    // mask panel
    S("rect", { x: 644, y: 270, width: 276, height: 140, rx: 9, fill: C.panel, stroke: C.line }, g);
    depthRamp(g, 660, 288, 150, 104, 10, 7, true, function (r, c) { return (r * 7 + c) % 9 === 2; });
    TX(g, 822, 306, "drop top 10%", { "font-size": 13, fill: C.red });
    TX(g, 822, 326, "highest-loss", { "font-size": 13, fill: C.red });
    TX(g, 822, 346, "regions", { "font-size": 13, fill: C.red });
    TX(g, 822, 372, "= treat as noisy", { "font-size": 12, fill: C.dim });
    TX(g, 40, 424, "Distillation is at the label level - through the unlabeled images - not feature or logit level.", { "font-size": 15, fill: C.sub });
    TX(g, 40, 450, "The authors argue label-level is safer and scales to 62M images without storing features.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- scene 4: students train only on pseudo labels ---------- */
  step("Stage 3: small students trained on pseudo labels only, with a feature-alignment term to the frozen teacher.", "", function (g) {
    panel(g, 40, 108, 400, 368, "Students (25M - 300M)", C.blue);
    box(g, 64, 160, 160, 52, "DINOv2-S  25M", C.blue, 15);
    box(g, 64, 232, 160, 52, "DINOv2-B  97M", C.blue, 15);
    box(g, 64, 304, 160, 52, "DINOv2-L  300M", C.blue, 15);
    TX(g, 244, 190, "+ DPT decoder", { "font-size": 13, fill: C.dim });
    TX(g, 244, 262, "pseudo labels", { "font-size": 13, fill: C.dim });
    TX(g, 244, 334, "ONLY - no", { "font-size": 13, fill: C.dim });
    TX(g, 244, 352, "synthetic data", { "font-size": 13, fill: C.dim });
    S("rect", { x: 64, y: 386, width: 352, height: 66, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
    TX(g, 78, 412, "batch 192 · 480K iters · 518×518 · Adam", { "font-size": 14, fill: C.teal });
    TX(g, 78, 434, "10× faster than Marigold, better accuracy", { "font-size": 14, fill: C.teal });
    panel(g, 480, 108, 440, 368, "The loss recipe", C.purple);
    TX(g, 502, 176, "L = L_ssi + 2·L_gm + L_fa", { "font-size": 22, "font-weight": 700, fill: C.ink });
    bullets(g, 502, 216, [
      "· L_ssi  scale- and shift-invariant",
      "   (affine-invariant inverse depth)",
      "· L_gm   gradient matching - sharp",
      "   boundaries; only works because",
      "   pseudo labels are dense and precise",
      "· L_fa   cosine similarity between",
      "   student and frozen-teacher features,",
      "   preserving DINOv2 semantics"
    ], C.sub, 15, 26);
    TX(g, 502, 448, "weights 1:2 - gradient term raised from 0.5,", { "font-size": 13, fill: C.dim });
    TX(g, 502, 466, "settled at 2.0 for sharpness vs metric accuracy", { "font-size": 13, fill: C.dim });
  });

  /* ---------- scene 5: headline results ---------- */
  step("DA-2K: the 25M student beats every community model; on transparent surfaces V2 scores 83.6% vs V1's 53.5%.", "", function (g) {
    var bars = [
      { name: "Marigold", v: 86.8, c: C.dim },
      { name: "GeoWizard", v: 88.1, c: C.dim },
      { name: "DA V1", v: 88.5, c: C.orange },
      { name: "DA V2-S (25M)", v: 95.3, c: C.teal },
      { name: "DA V2-G", v: 97.4, c: C.teal }
    ];
    panel(g, 40, 108, 520, 368, "DA-2K benchmark accuracy (%)", C.ink);
    var baseY = 430, maxH = 250, bw = 74;
    for (var i = 0; i < bars.length; i++) {
      var x = 70 + i * 96, h = (bars[i].v - 80) / 20 * maxH;
      S("rect", { x: x, y: baseY - h, width: bw, height: h, rx: 4, fill: bars[i].c, opacity: 0.85 }, g);
      TX(g, x + bw / 2, baseY - h - 10, bars[i].v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: bars[i].c, "text-anchor": "middle" });
      TX(g, x + bw / 2, baseY + 22, bars[i].name, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 62, y1: baseY, x2: 545, y2: baseY, stroke: C.line }, g);
    panel(g, 590, 108, 330, 200, "Transparent surfaces", C.ink);
    var tBars = [{ n: "MiDaS", v: 25.9 }, { n: "V1", v: 53.5 }, { n: "V2", v: 83.6 }];
    for (var j = 0; j < tBars.length; j++) {
      var ty = 176 + j * 42, tw = tBars[j].v / 100 * 150;
      TX(g, 610, ty + 14, tBars[j].n, { "font-size": 14, fill: C.sub });
      S("rect", { x: 660, y: ty, width: tw, height: 18, rx: 4, fill: j === 2 ? C.teal : C.dim, opacity: 0.85 }, g);
      TX(g, 660 + tw + 8, ty + 14, tBars[j].v.toFixed(1) + "%", { "font-size": 14, "font-weight": 700, fill: j === 2 ? C.teal : C.sub });
    }
    TX(g, 610, 296, "zero-shot, no fine-tuning", { "font-size": 12, fill: C.dim });
    S("rect", { x: 590, y: 328, width: 330, height: 148, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 1.6 }, g);
    TX(g, 612, 362, "Data, not architecture:", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 612, 388, "same V1 encoder-decoder,", { "font-size": 14, fill: C.sub });
    TX(g, 612, 408, "new label recipe.", { "font-size": 14, fill: C.sub });
    TX(g, 612, 436, "+6.8 pts over V1 with the", { "font-size": 14, fill: C.sub });
    TX(g, 612, 456, "25M student (Table 3)", { "font-size": 14, fill: C.sub });
  });

  function mount(el) {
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
      headTx.textContent = ["Real labels fail on real scenes", "Perfect labels, wrong domain", "Teacher labels the real world", "Students learn only pseudo labels", "Sharper, smaller, faster"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Depth Anything V2 (Yang, Kang, Huang, Zhao, Xu, Feng, Zhao, NeurIPS 2024)";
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