/* CD-DNN-HMM (Interspeech 2011) — Seide, Li, Yu (MSR/MSRA).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/blockdiffusion-iclr2025.js.
 * Usage: <script src="assets/anim/cd-dnn-hmm-interspeech2011.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }

  /* ---------- scene 1: the 2011 acoustic model — GMMs on tied states ---------- */
  step("Before: a Gaussian mixture per tied triphone state",
    "9304 CART-tied states, each scored by a 40-mixture GMM — trained by ML, then BMMI. FSH WER: 30.2 / 27.4 %.",
    function (g) {
      var pL = panel(g, 45, 120, 430, 340, { title: "GMM-HMM recognizer" });
      /* HMM state chain */
      var st = [];
      for (var i = 0; i < 4; i++) st.push(S("circle", { cx: 105 + i * 96, cy: 185, r: 26,
        fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pL));
      var stlab = [];
      for (var i2 = 0; i2 < 4; i2++) stlab.push(TX(pL, 105 + i2 * 96, 190, "s" + (i2 + 1), { "font-size": 15,
        fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var ch = [];
      for (var k = 0; k < 3; k++) ch.push(arrow(pL, 134 + k * 96, 185, 36, C.blue, 2.5));
      /* gaussians under each state */
      var ga = [];
      for (var j = 0; j < 4; j++) {
        var gx = 105 + j * 96;
        ga.push(S("path", { d: "M" + (gx - 30) + " 280 q15 -34 30 0 q15 -34 30 0", fill: "none",
          stroke: C.orange, "stroke-width": 2, opacity: 0 }, pL));
        ga.push(S("path", { d: "M" + (gx - 22) + " 302 q11 -22 22 0", fill: "none",
          stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, pL));
      }
      var g1 = TX(pL, 260, 335, "40-component GMM per state", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var g2 = TX(pL, 260, 360, "context via 9304 CART-tied triphone states", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var pR = panel(g, 500, 120, 415, 340, { title: "Its ceiling on phone calls" });
      var lines = ["train: 309 h Switchboard-I", "ML fit, then BMMI discriminative refinement",
        "", "RT03S FSH WER:", "  30.2 %  (ML GMM)", "  27.4 %  (BMMI GMM)",
        "", "1990s ANNs: factorized, shallow —", "never one net over all tied states"];
      var lts = [];
      for (var m = 0; m < lines.length; m++) {
        lts.push(TX(pR, 525, 178 + m * 28, lines[m], { "font-size": 15,
          fill: m === 5 ? C.ink : m === 8 ? C.red : C.sub, "font-weight": m === 5 || m === 8 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i3 = 0; i3 < 4; i3++) {
            var e = ease((t - 0.05 - i3 * 0.06) / 0.2);
            st[i3].setAttribute("opacity", e);
            stlab[i3].setAttribute("opacity", e);
            if (i3 < 3) ch[i3].grow(e);
          }
          for (var j2 = 0; j2 < ga.length; j2++) {
            ga[j2].setAttribute("opacity", ease((t - 0.25 - j2 * 0.04) / 0.15));
          }
          g1.setAttribute("opacity", ease((t - 0.4) / 0.15));
          g2.setAttribute("opacity", ease((t - 0.48) / 0.15));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.45 - n * 0.04) / 0.12));
        }
      };
    });

  /* ---------- scene 2: one deep net over 9304 tied states ---------- */
  step("After: one DNN emits every tied state directly",
    "Features → 7×2048 layers → softmax over 9304 states; Eq. 2 turns posteriors into HMM emissions.",
    function (g) {
      /* feature frames */
      var pF = S("g", {}, g);
      var cells = [];
      for (var i = 0; i < 7; i++) {
        cells.push(S("rect", { x: 55 + i * 26, y: 250, width: 22, height: 46, rx: 4,
          fill: "rgba(90,167,240,0.14)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pF));
      }
      var fLab = TX(pF, 133, 330, "39-d frames, ± 5 neighbors", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var fLab2 = TX(pF, 133, 356, "context window", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* MLP stack */
      var lay = [];
      for (var j = 0; j < 7; j++) {
        lay.push(S("rect", { x: 300 + j * 10, y: 200 + j * 12, width: 60, height: 150 - j * 10, rx: 6,
          fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var layLab = TX(g, 355, 180, "7 hidden layers × 2048", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 240, 273, 52, C.blue, 3);
      var a2 = arrow(g, 470, 273, 60, C.teal, 3);
      /* softmax fan */
      var pS = panel(g, 545, 150, 180, 250, { title: "softmax" });
      var ticks = [];
      for (var k2 = 0; k2 < 24; k2++) {
        ticks.push(S("rect", { x: 570 + k2 * 5.6, y: 200, width: 3.6, height: 130, rx: 1.5,
          fill: C.orange, opacity: 0 }, pS));
      }
      var sLab = TX(pS, 635, 375, "9304 tied states", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      /* right panel: Eq 2 */
      var pR = panel(g, 750, 150, 175, 250, { title: "into the HMM" });
      var eq = eqLine(pR, 770, 210, [
        { t: "p(o | s) = " }, { t: "P", m: "" }, { t: "(s | o)", m: "sub" },
      ], { "font-size": 17 });
      var eq2 = eqLine(pR, 770, 250, [
        { t: "────── · const(s)" },
      ], { "font-size": 17 });
      eq2.setAttribute("opacity", 0);
      var eNote = TX(pR, 764, 300, "Eq. 2: posterior ÷ prior", { "font-size": 13, fill: C.sub, opacity: 0 });
      var eNote2 = TX(pR, 764, 320, "= emission likelihood", { "font-size": 13, fill: C.sub, opacity: 0 });
      var eWhy = TX(pR, 770, 360, "same HMM, same LM,", { "font-size": 13, fill: C.dim, opacity: 0 });
      var eWhy2 = TX(pR, 770, 380, "same tied states", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 7; i2++) cells[i2].setAttribute("opacity", ease((t - 0.02 - i2 * 0.02) / 0.12));
          fLab.setAttribute("opacity", ease((t - 0.1) / 0.15));
          fLab2.setAttribute("opacity", ease((t - 0.14) / 0.15));
          a1.grow(ease((t - 0.15) / 0.15));
          for (var j2 = 0; j2 < 7; j2++) lay[j2].setAttribute("opacity", ease((t - 0.2 - j2 * 0.03) / 0.12));
          layLab.setAttribute("opacity", ease((t - 0.4) / 0.15));
          a2.grow(ease((t - 0.45) / 0.12));
          for (var k3 = 0; k3 < 24; k3++) ticks[k3].setAttribute("opacity", ease((t - 0.5 - k3 * 0.012) / 0.1));
          sLab.setAttribute("opacity", ease((t - 0.7) / 0.12));
          eq.setAttribute("opacity", ease((t - 0.6) / 0.12));
          eq2.setAttribute("opacity", ease((t - 0.66) / 0.12));
          eNote.setAttribute("opacity", ease((t - 0.75) / 0.12));
          eNote2.setAttribute("opacity", ease((t - 0.78) / 0.12));
          eWhy.setAttribute("opacity", ease((t - 0.84) / 0.12));
          eWhy2.setAttribute("opacity", ease((t - 0.87) / 0.12));
        }
      };
    });
  /* ---------- scene 3: DBN pre-training — RBMs one layer at a time ---------- */
  step("Pre-training: stack RBMs, one layer at a time",
    "Normalize the corpus, fit each layer pair by contrastive divergence, freeze, feed up. 1 sweep (2 for layer 1).",
    function (g) {
      var pL = panel(g, 45, 120, 420, 340, { title: "One RBM = one layer pair" });
      /* visible units */
      var vis = [], hid = [];
      for (var i = 0; i < 6; i++) {
        vis.push(S("circle", { cx: 100 + i * 56, cy: 380, r: 15, fill: "rgba(90,167,240,0.14)",
          stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pL));
        hid.push(S("circle", { cx: 128 + i * 56, cy: 250, r: 15, fill: "rgba(45,212,167,0.12)",
          stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, pL));
      }
      TX(pL, 60, 255, "h", { "font-size": 16, fill: C.teal });
      TX(pL, 60, 385, "v", { "font-size": 16, fill: C.blue });
      var ws = [];
      for (var j = 0; j < 5; j++) {
        ws.push(sarr(pL, 100 + j * 56, 365, 128 + (j + 1) * 56, 265, C.dim, 1.5));
        ws.push(sarr(pL, 128 + j * 56, 265, 100 + (j + 1) * 56, 365, C.dim, 1.5));
      }
      var wLab = TX(pL, 255, 320, "W", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var pR = panel(g, 495, 120, 420, 340, { title: "Greedy recipe" });
      var steps = ["1  normalize corpus → mean 0, var 1",
        "2  contrastive divergence: data − one recon",
        "     v̂ = σ(Wĥ + b), one binary sample",
        "3  freeze this layer, feed E{h|v} up",
        "4  repeat for the next pair; 2 sweeps for",
        "     layer 1, then 1 sweep for the rest",
        "",
        "→ avoids the poor optima of random init"];
      var lts = [];
      for (var m = 0; m < steps.length; m++) {
        lts.push(TX(pR, 520, 175 + m * 30, steps[m], { "font-size": 15,
          fill: m === 7 ? C.teal : C.sub, "font-weight": m === 7 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 6; i2++) {
            vis[i2].setAttribute("opacity", ease((t - 0.02 - i2 * 0.02) / 0.1));
            hid[i2].setAttribute("opacity", ease((t - 0.05 - i2 * 0.02) / 0.1));
          }
          for (var j2 = 0; j2 < ws.length; j2++) ws[j2].grow(ease((t - 0.15 - j2 * 0.02) / 0.2));
          wLab.setAttribute("opacity", ease((t - 0.35) / 0.12));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.3 - n * 0.06) / 0.1));
        }
      };
    });

  /* ---------- scene 4: depth ablation — the lever is layers ---------- */
  step("Depth is the lever, not pre-training",
    "Equal-parameter single layers stall near 22 %; by 4 layers, plain backprop is within 1 point of DBN.",
    function (g) {
      var pL = panel(g, 45, 120, 500, 340, { title: "Hub5'00 SWB WER by depth (DBN)" });
      var data = [["1 × 4634", 22.4, C.red], ["1 × 16k", 22.1, C.red], ["2 × 2048", 20.4, C.orange],
        ["4 × 2048", 17.8, C.blue], ["7 × 2048", 17.1, C.teal], ["9 × 2048", 17.0, C.teal]];
      var bars = [], vlab = [], rlab = [];
      for (var i = 0; i < data.length; i++) {
        rlab.push(TX(pL, 60, 190 + i * 44, data[i][0], { "font-size": 15, fill: C.sub,
          "font-weight": data[i][2] === C.teal ? 700 : 400 }));
        bars.push(S("rect", { x: 160, y: 176 + i * 44, width: 2, height: 26, rx: 5,
          fill: data[i][2], opacity: data[i][2] === C.teal ? 0.95 : 0.6 }, pL));
        vlab.push(TX(pL, 170, 195 + i * 44, "", { "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var note = TX(pL, 60, 440, "same ≈ 45.1M parameters", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      var pR = panel(g, 570, 120, 345, 340, { title: "What it says" });
      var lines = ["1 layer: 24.2 %, even 16k nodes", "only reach 22.1 %",
        "", "9 layers × 2048: 17.0 %", "", "pre-training matters for", "shallow nets only: pure BP",
        "within 1 pt by 4 layers (17.8", "vs 18.7), matching DBN", "at O(L) training cost"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(pR, 595, 175 + j * 27, lines[j], { "font-size": 14,
          fill: j === 3 ? C.teal : C.sub, "font-weight": j === 3 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i2 = 0; i2 < data.length; i2++) {
            var e = ease((t - 0.05 - i2 * 0.08) / 0.2);
            var w = ((data[i2][1] - 14) / 10) * 320 * e;
            bars[i2].setAttribute("width", Math.max(2, w));
            vlab[i2].setAttribute("x", 170 + w + 8);
            vlab[i2].textContent = data[i2][1].toFixed(1);
            vlab[i2].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          note.setAttribute("opacity", ease((t - 0.55) / 0.15));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.5 - n * 0.035) / 0.1));
        }
      };
    });

  /* ---------- scene 5: engineering — 309 hours onto GPUs ---------- */
  step("The unglamorous part: fit 309 h onto GPUs",
    "Mini-batches ~1000 frames on Tesla GPGPUs, a 48-hour RAM window, one alignment refresh after 7 passes (−4 %).",
    function (g) {
      var pL = panel(g, 45, 120, 560, 340, { title: "Training pipeline" });
      var boxes = ["309 h\nSwitchboard-I", "48-hour rolling\nwindow in RAM", "mini-batches\n~1000 frames",
        "Tesla GPGPUs:\nweight stripes", "backprop Eq. 1\nmomentum ~25 s"];
      var bx = [], bl = [];
      for (var i = 0; i < 5; i++) {
        bx.push(S("rect", { x: 75 + (i % 3) * 175, y: 170 + Math.floor(i / 3) * 130, width: 155, height: 90, rx: 8,
          fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, pL));
      }
      for (var j = 0; j < 5; j++) {
        var cx = 75 + (j % 3) * 175 + 77, cy = 170 + Math.floor(j / 3) * 130;
        var parts = boxes[j].split("\n");
        var tg = S("g", { opacity: 0 }, pL);
        TX(tg, cx, cy + (parts.length > 1 ? 38 : 50), parts[0], { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (parts.length > 1) TX(tg, cx, cy + 62, parts[1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bl.push(tg);
      }
      var wr = [sarr(pL, 232, 215, 248, 215, C.dim, 2), sarr(pL, 407, 215, 423, 215, C.dim, 2),
        sarr(pL, 423, 262, 248, 290, C.dim, 2)];
      var pR = panel(g, 630, 120, 285, 340, { title: "Details that mattered" });
      var lines = ["first mini-batches: ¼ size", "pre-train lr: ~1 per minute", "BP lr: ~1 per 3 s,",
        "reduced 40-fold after 3 sweeps", "", "alignment refreshed once:", "GMM labels → CD-DNN labels", "(−4 % relative, Table 3)"];
      var lts = [];
      for (var m = 0; m < lines.length; m++) {
        lts.push(TX(pR, 655, 175 + m * 28, lines[m], { "font-size": 14,
          fill: m === 7 ? C.teal : C.sub, "font-weight": m === 7 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 5; i2++) {
            var e = ease((t - 0.04 - i2 * 0.08) / 0.15);
            bx[i2].setAttribute("opacity", e);
            bl[i2].setAttribute("opacity", e);
          }
          for (var j2 = 0; j2 < 3; j2++) wr[j2].grow(ease((t - 0.35 - j2 * 0.05) / 0.12));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.45 - n * 0.05) / 0.1));
        }
      };
    });

  /* ---------- scene 6: headline — 33 % relative on phone calls ---------- */
  step("Headline: 33 % relative WER reduction",
    "Single-pass, no adaptation — and it even beats the group's multi-pass adaptive GMM (18.6) by 0.1.",
    function (g) {
      var pL = panel(g, 45, 130, 555, 330, { title: "RT03S FSH WER (%)" });
      var data = [["GMM ML", 30.2, C.dim], ["GMM BMMI", 27.4, C.blue], ["CD-DNN 7×2048", 18.5, C.teal]];
      var bars = [], vlab = [], rlab = [];
      for (var i = 0; i < 3; i++) {
        rlab.push(TX(pL, 65, 205 + i * 78, data[i][0], { "font-size": 17, fill: C.sub,
          "font-weight": i === 2 ? 700 : 400 }));
        bars.push(S("rect", { x: 250, y: 185 + i * 78, width: 2, height: 40, rx: 6,
          fill: data[i][2], opacity: i === 2 ? 0.95 : 0.6 }, pL));
        vlab.push(TX(pL, 260, 213 + i * 78, "", { "font-size": 19, fill: i === 2 ? C.teal : C.ink,
          "font-weight": 700, opacity: 0 }));
      }
      var pR = panel(g, 625, 130, 290, 330, { title: "Relative change" });
      var big = TX(pR, 770, 220, "", { "font-size": 62, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var bl2 = TX(pR, 770, 255, "27.4 → 18.5 on FSH", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var lines = ["also −27 % SW, −32 % SWB,", "−22 % voicemail, −26 % LDC,", "−28 % teleconf (Table 1)",
        "", "single pass, speaker-independent:", "vs multi-pass adaptive GMM", "18.6 → 0.1 % better"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(pR, 650, 292 + j * 24, lines[j], { "font-size": 14,
          fill: j === 7 ? C.ink : C.sub, "font-weight": j === 7 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 3; i2++) {
            var e = ease((t - 0.05 - i2 * 0.12) / 0.22);
            var w = (data[i2][1] / 32) * 260 * e;
            bars[i2].setAttribute("width", Math.max(2, w));
            vlab[i2].setAttribute("x", 262 + w + 10);
            vlab[i2].textContent = data[i2][1].toFixed(1);
            vlab[i2].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          big.setAttribute("opacity", ease((t - 0.5) / 0.15));
          big.textContent = t > 0.55 ? "−33%" : "−" + Math.round(33 * ease((t - 0.5) / 0.15)) + "%";
          bl2.setAttribute("opacity", ease((t - 0.62) / 0.12));
          for (var n = 0; n < lts.length; n++) lts[n].setAttribute("opacity", ease((t - 0.6 - n * 0.035) / 0.1));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CD-DNN-HMM: DNNs Hear Speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Seide, Li & Yu — Interspeech 2011 — first deep net to model 9304 tied triphone states directly, −33% WER", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
