/* Transformer in Transformer (NeurIPS 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tnt-neurips2021.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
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

  /* ---------- scene 1: what flattening throws away ---------- */
  step("ViT cuts the image into 16x16 patches and flattens each patch into one token; everything inside the patch - edges, texture, part boundaries - is gone before attention starts.", "", function (g) {
    /* image grid on the left */
    var ox = 60, oy = 140, cell = 12, i, j;
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
      var shade = ((i * 7 + j * 3) % 5) * 14 + 26;
      S("rect", { x: ox + j * cell, y: oy + i * cell, width: cell, height: cell, fill: "rgb(" + shade + "," + (shade + 12) + "," + (shade + 24) + ")" }, g);
    }
    /* highlight one patch */
    S("rect", { x: ox + 3 * cell, y: oy + 2 * cell, width: 3 * cell, height: 3 * cell, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    TX(g, ox + 48, oy + 130, "one 16x16 patch", { "font-size": 14, fill: C.orange });
    arrow(g, 220, 200, 340, 200, C.dim);
    /* the single token */
    S("circle", { cx: 390, cy: 200, r: 22, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 390, 206, "x", { "font-size": 18, fill: C.teal, "text-anchor": "middle" });
    TX(g, 390, 250, "1 token", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    panel(g, 480, 140, 440, 260, "What is lost", C.red);
    var b = ["· pixel-level structure inside the patch", "· where object parts begin and end", "· fine texture the classifier needs", "", "The patch embedding is a linear map of all", "256 pixels - one vector, no locality left.", "Attention then only sees patch-to-patch."];
    for (i = 0; i < b.length; i++) TX(g, 504, 196 + i * 28, b[i], { "font-size": 15, fill: i < 3 ? C.sub : C.dim });
    TX(g, 60, 460, "TNT's question: keep the patch, but look inside it before merging.", { "font-size": 16, fill: C.ink });
  });

  /* ---------- scene 2: words inside the patch ---------- */
  step("Each patch becomes a bag of sixteen 4x4 sub-patches - 'visual words'. A cheap inner transformer lets the words attend to each other; a pixel-level MLP then fuses them into one sentence embedding.", "", function (g) {
    /* patch cut into 4x4 words */
    var ox = 70, oy = 150, cell = 22, i, j;
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
      var shade = ((i * 5 + j * 7) % 4) * 18 + 30;
      S("rect", { x: ox + j * cell, y: oy + i * cell, width: cell - 2, height: cell - 2, fill: "rgb(" + shade + "," + (shade + 10) + "," + (shade + 22) + ")", stroke: C.teal, "stroke-width": 1 }, g);
    }
    /* inner attention arcs among a few words */
    var arcs = [[0, 5], [5, 10], [2, 7], [7, 12]];
    for (i = 0; i < arcs.length; i++) {
      var a = arcs[i][0], b2 = arcs[i][1];
      var x1 = ox + (a % 4) * cell + cell / 2 - 1, y1 = oy + Math.floor(a / 4) * cell + cell / 2 - 1;
      var x2 = ox + (b2 % 4) * cell + cell / 2 - 1, y2 = oy + Math.floor(b2 / 4) * cell + cell / 2 - 1;
      S("path", { d: "M " + x1 + " " + y1 + " Q " + ((x1 + x2) / 2 + 26) + " " + ((y1 + y2) / 2) + " " + x2 + " " + y2, fill: "none", stroke: C.purple, "stroke-width": 1.6 }, g);
    }
    TX(g, ox + 44, oy + 120, "16 words, inner transformer", { "font-size": 14, fill: C.purple });
    arrow(g, 190, 200, 260, 200, C.dim);
    box(g, 260, 165, 200, 70, "Pixel-level MLP", C.blue, 15);
    TX(g, 360, 260, "(word embeddings + MLP, no pooling)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 460, 200, 530, 200, C.dim);
    S("rect", { x: 530, y: 172, width: 150, height: 56, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 605, 205, "sentence emb.", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    panel(g, 690, 130, 230, 300, "Inner Transformer", C.teal);
    var b = ["· same MSA + MLP blocks", "· tiny width (48 for TNT-S)", "· 2 layers, shared per patch", "· acts among 16 words only", "", "Cost is small because the", "sequence is 16, not 196."];
    for (i = 0; i < b.length; i++) TX(g, 710, 186 + i * 30, b[i], { "font-size": 14, fill: C.sub });
    TX(g, 70, 470, "Words see texture; the sentence embedding carries the fused patch upward.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- scene 3: the outer transformer ---------- */
  step("Sentence embeddings plus the classification token form the patch sequence. The standard outer transformer then attends across the whole image, exactly like ViT - nothing downstream changes.", "", function (g) {
    /* bottom row: sentences */
    var i;
    for (i = 0; i < 7; i++) {
      S("rect", { x: 80 + i * 62, y: 360, width: 48, height: 48, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.8 }, g);
      TX(g, 104 + i * 62, 390, "s" + (i + 1), { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    }
    S("rect", { x: 540, y: 360, width: 48, height: 48, rx: 8, fill: C.panel, stroke: C.orange, "stroke-width": 1.8 }, g);
    TX(g, 564, 390, "[cls]", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    /* injection arrows from mini word-groups up into each sentence */
    for (i = 0; i < 7; i++) {
      S("path", { d: "M " + (96 + i * 62) + " 330 L " + (112 + i * 62) + " 358", stroke: C.purple, "stroke-width": 1.4, fill: "none" }, g);
      S("circle", { cx: 96 + i * 62, cy: 326, r: 4, fill: C.purple }, g);
      S("circle", { cx: 112 + i * 62, cy: 326, r: 4, fill: C.purple }, g);
    }
    TX(g, 250, 316, "inner output -> one vector per patch", { "font-size": 13, fill: C.purple });
    arrow(g, 330, 360, 330, 290, C.dim);
    /* outer transformer block */
    S("rect", { x: 140, y: 200, width: 420, height: 80, rx: 12, fill: C.panel, stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 350, 235, "Outer Transformer (vanilla ViT block)", { "font-size": 16, fill: C.blue, "text-anchor": "middle" });
    TX(g, 350, 260, "attention across all patches + [cls]", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 350, 200, 350, 150, C.dim);
    box(g, 260, 100, 180, 50, "classifier head", C.ink, 15);
    TX(g, 640, 230, "The outer stack is untouched:", { "font-size": 15, fill: C.sub });
    TX(g, 640, 258, "same depth, same width, same", { "font-size": 14, fill: C.dim });
    TX(g, 640, 280, "training recipe as DeiT / ViT.", { "font-size": 14, fill: C.dim });
    TX(g, 640, 330, "Only the token definition changed:", { "font-size": 15, fill: C.sub });
    TX(g, 640, 358, "patch = mean of 16 words, not", { "font-size": 14, fill: C.dim });
    TX(g, 640, 380, "one flattened pixel vector.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- scene 4: nearly free ---------- */
  step("The nested design costs almost nothing: the whole TNT block adds only 1.14x the FLOPs and 1.08x the parameters of a vanilla transformer block, because the inner sequence is 16 words, not 196 patches.", "", function (g) {
    panel(g, 40, 120, 430, 300, "Why so cheap");
    var b = ["· Inner transformer: 16 tokens,", "  hidden dim 48 (TNT-S)", "· Outer transformer: 196 tokens,", "  hidden dim 192 - unchanged", "· Attention is quadratic in length:", "  16^2 = 256 vs 196^2 = 38,416", "· The expensive part stays the same", "  part of the model"];
    var i;
    for (i = 0; i < b.length; i++) TX(g, 64, 176 + i * 30, b[i], { "font-size": 15, fill: i < 2 || i > 5 ? C.sub : C.dim });
    panel(g, 500, 120, 420, 300, "TNT block vs vanilla block", C.teal);
    /* two bars */
    TX(g, 524, 190, "FLOPs per block", { "font-size": 15, fill: C.ink });
    S("rect", { x: 524, y: 202, width: 300, height: 24, rx: 5, fill: C.dim }, g);
    var fbar = S("rect", { x: 524, y: 202, width: 0, height: 24, rx: 5, fill: C.teal }, g);
    TX(g, 840, 220, "1.14x", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    TX(g, 524, 270, "Parameters per block", { "font-size": 15, fill: C.ink });
    S("rect", { x: 524, y: 282, width: 300, height: 24, rx: 5, fill: C.dim }, g);
    var pbar = S("rect", { x: 524, y: 282, width: 0, height: 24, rx: 5, fill: C.blue }, g);
    TX(g, 840, 300, "1.08x", { "font-size": 16, fill: C.blue, "font-weight": 700 });
    TX(g, 524, 360, "TNT-S total: 5.2B FLOPs vs DeiT-S 4.6B -", { "font-size": 14, fill: C.dim });
    TX(g, 524, 382, "still far under the accuracy it buys.", { "font-size": 14, fill: C.dim });
    return function (t) {
      var w = ease(t);
      fbar.setAttribute("width", 300 * 1.14 / 1.3 * w);
      pbar.setAttribute("width", 300 * 1.08 / 1.3 * w);
    };
  });

  /* ---------- scene 5: the ImageNet payoff ---------- */
  step("Headline: word-level attention inside patches is worth +1.7 top-1 for the small model, and the base model wins with 24% fewer parameters than DeiT-B.", "", function (g) {
    panel(g, 40, 110, 560, 320, "ImageNet top-1 accuracy (%)");
    var rows = [
      { name: "DeiT-S", v: 79.8, c: C.dim },
      { name: "TNT-S", v: 81.5, c: C.teal },
      { name: "DeiT-B", v: 81.8, c: C.dim },
      { name: "TNT-B", v: 82.9, c: C.teal }
    ];
    var bars = [], i;
    for (i = 0; i < rows.length; i++) {
      var y = 170 + i * 62;
      TX(g, 60, y + 18, rows[i].name, { "font-size": 15, fill: C.ink });
      bars.push(S("rect", { x: 170, y: y, width: 0, height: 22, rx: 5, fill: rows[i].c }, g));
      var vt = TX(g, 176, y + 17, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      bars.push(vt);
    }
    panel(g, 630, 110, 290, 320, "Efficiency", C.blue);
    var b = ["· TNT-B: 65.6M params", "  vs DeiT-B: 86.4M", "· +1.1 top-1 with 24%", "  fewer parameters", "· Same training recipe as", "  DeiT: no extra tricks", "· Wins every same-budget", "  transformer comparison"];
    for (i = 0; i < b.length; i++) TX(g, 654, 166 + i * 30, b[i], { "font-size": 14, fill: C.sub });
    TX(g, 40, 466, "Table 4: nested attention pays for itself at every scale tested.", { "font-size": 15, fill: C.dim });
    return function (t) {
      var w = ease(t);
      for (var j = 0; j < rows.length; j++) {
        bars[j * 2].setAttribute("width", ((rows[j].v - 70) / 15) * 340 * w);
        bars[j * 2 + 1].setAttribute("x", 176 + ((rows[j].v - 70) / 15) * 340 * w);
        bars[j * 2 + 1].textContent = (rows[j].v * w).toFixed(1);
      }
    };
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
      headTx.textContent = ["Flattening hides the pixels", "Sixteen words per patch", "Sentences meet the outer stack", "Nested attention, tiny cost", "More accuracy, fewer params"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Transformer in Transformer (Han, Xiao, Wu, Guo, Xu, Wang, NeurIPS 2021)";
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