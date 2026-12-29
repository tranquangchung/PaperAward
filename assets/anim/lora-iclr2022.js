/* LoRA: train 0.003% of the model — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/lora-iclr2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("freeze 175 billion weights", "full fine-tuning: 1.2 TB VRAM and a 350 GB checkpoint per task", function (g) {
  var i, r, c;
  TX(g, 100, 132, "full fine-tuning: every weight of GPT-3 trains", { "font-size": 15, fill: C.sub });
  var rnd = mulberry32(3), grays = ["#3a4653", "#46525f", "#2f3a46", "#515d6a"];
  var rowG = [];
  for (r = 0; r < 9; r++) {
    var rg = S("g", { opacity: 0 }, g);
    rowG.push(rg);
    for (c = 0; c < 30; c++) S("rect", { x: 100 + c * 25, y: 150 + r * 25, width: 22, height: 22, rx: 3, fill: grays[Math.floor(rnd() * 4)], stroke: C.line, "stroke-width": 0.5 }, rg);
  }
  var stamp = S("g", { opacity: 0 }, g);
  S("rect", { x: 262, y: 226, width: 420, height: 64, rx: 10, fill: "#0e1217", opacity: 0.88 }, stamp);
  TX(stamp, 472, 252, "FROZEN: no gradients, no optimizer states", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(stamp, 472, 276, "175,255.8M parameters just sit there", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "weights frozen" }, { x: 480, c: C.red, label: "VRAM, full FT" }, { x: 780, c: C.orange, label: "checkpoint per task" }]);
  return {
    update: function (t) {
      for (i = 0; i < 9; i++) rowG[i].setAttribute("opacity", ease((t - 0.05 - i * 0.03) / 0.15).toFixed(2));
      stamp.setAttribute("opacity", ease((t - 0.55) / 0.2).toFixed(2));
      ct.set(["175B", "1.2 TB", "350 GB"]);
    }
  };
});
step("add a rank-4 side-path", "toy: A 4x768 + B 768x4 = 6,144 params vs 589,824 in W - 96x fewer", function (g) {
  var i;
  TX(g, 96, 246, "x", { "font-size": 16, fill: C.sub });
  var ain = arrow(g, 106, 240, 28, C.dim);
  var wG = S("g", { opacity: 0 }, g);
  S("rect", { x: 140, y: 200, width: 120, height: 80, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, wG);
  TX(wG, 200, 232, "W", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(wG, 200, 256, "768x768", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g, 140, 188, "frozen", { "font-size": 14, fill: C.red });
  var aw = arrow(g, 266, 240, 114, C.dim);
  var sideG = S("g", { opacity: 0 }, g);
  for (i = 0; i < 16; i++) S("rect", { x: 190, y: 282 + i * 5, width: 20, height: 4, fill: C.blue, opacity: 0.35 + (i % 4) * 0.15 }, sideG);
  TX(sideG, 200, 384, "A: 4x768", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
  var a1 = arrow(sideG, 216, 322, 26, C.dim);
  for (i = 0; i < 4; i++) for (var c = 0; c < 24; c++) S("rect", { x: 248 + c * 5, y: 312 + i * 5, width: 4, height: 4, fill: "#131a22", stroke: C.orange, "stroke-width": 0.75 }, sideG);
  TX(sideG, 330, 384, "B: 768x4, starts at 0", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
  S("line", { x1: 368, y1: 322, x2: 400, y2: 322, stroke: C.line, "stroke-width": 2 }, sideG);
  var a2 = arrow(g, 400, 322, 60, C.dim);
  a2.g.setAttribute("transform", "rotate(-90 400 322)");
  var plus = S("g", { opacity: 0 }, g);
  S("circle", { cx: 400, cy: 240, r: 16, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, plus);
  TX(plus, 400, 247, "+", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var aout = arrow(g, 424, 240, 40, C.dim);
  TX(g, 472, 246, "h", { "font-size": 16, "font-weight": 700, fill: C.teal });
  var fo = TX(g, 620, 322, "h = Wx + 2 B A x", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
  var nt = TX(g, 620, 352, "only A and B get gradients", { "font-size": 14, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "W entries (toy)" }, { x: 480, c: C.orange, label: "A+B params (toy)" }, { x: 780, c: C.teal, label: "fewer params" }]);
  return {
    update: function (t) {
      wG.setAttribute("opacity", ease((t - 0.05) / 0.15).toFixed(2));
      ain.grow(ease((t - 0.1) / 0.12));
      aw.grow(ease((t - 0.2) / 0.15));
      sideG.setAttribute("opacity", ease((t - 0.3) / 0.2).toFixed(2));
      a1.grow(ease((t - 0.45) / 0.12));
      a2.grow(ease((t - 0.55) / 0.15));
      plus.setAttribute("opacity", ease((t - 0.65) / 0.15).toFixed(2));
      aout.grow(ease((t - 0.7) / 0.12));
      fo.setAttribute("opacity", ease((t - 0.75) / 0.15).toFixed(2));
      nt.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
      ct.set(["589,824", "6,144", "96x"]);
    }
  };
});
step("train only the factors", "h = Wx + (alpha/r) B A x with an example alpha=8, r=4 (alpha is a tuned constant in the paper); B starts at 0 so step 0 changes nothing", function (g) {
  var i, k;
  var wG = S("g", { opacity: 0 }, g);
  S("rect", { x: 120, y: 150, width: 220, height: 64, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, wG);
  TX(wG, 230, 176, "W frozen", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  TX(wG, 230, 200, "no gradients reach W", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var aw = arrow(g, 346, 182, 100, C.dim);
  var vl = S("line", { x1: 450, y1: 190, x2: 450, y2: 288, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
  S("rect", { x: 120, y: 280, width: 120, height: 52, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
  TX(g, 180, 312, "A: 4x768", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  var a1 = arrow(g, 246, 306, 26, C.dim);
  S("rect", { x: 278, y: 280, width: 120, height: 52, rx: 8, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, g);
  var bol = S("rect", { x: 278, y: 280, width: 120, height: 52, rx: 8, fill: C.orange, opacity: 0 }, g);
  TX(g, 338, 312, "B: 768x4", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  var a2 = arrow(g, 404, 306, 26, C.dim);
  S("circle", { cx: 450, cy: 306, r: 16, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 450, 313, "+", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var a3 = arrow(g, 472, 306, 40, C.dim);
  TX(g, 522, 312, "h", { "font-size": 16, "font-weight": 700, fill: C.teal });
  var pulses = [];
  for (k = 0; k < 3; k++) pulses.push(S("circle", { cx: 130, cy: 324, r: 4, fill: C.orange, opacity: 0 }, g));
  var bl = TX(g, 338, 356, "B moves off 0", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var fo = TX(g, 120, 388, "h = W x + 2 * B A x", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
  var nt = TX(g, 560, 388, "alpha=8, r=4 fixed", { "font-size": 14, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "B at init" }, { x: 480, c: C.teal, label: "scale = alpha/r" }, { x: 780, c: C.blue, label: "faster training" }]);
  return {
    update: function (t) {
      wG.setAttribute("opacity", ease((t - 0.05) / 0.15).toFixed(2));
      aw.grow(ease((t - 0.15) / 0.15));
      vl.setAttribute("opacity", ease((t - 0.25) / 0.12).toFixed(2));
      a1.grow(ease((t - 0.2) / 0.12));
      a2.grow(ease((t - 0.3) / 0.12));
      a3.grow(ease((t - 0.4) / 0.12));
      bol.setAttribute("opacity", (0.22 * ease((t - 0.3) / 0.5)).toFixed(2));
      for (k = 0; k < 3; k++) {
        pulses[k].setAttribute("cx", (130 + ((t * 240 + k * 160) % 330)).toFixed(1));
        pulses[k].setAttribute("opacity", t > 0.45 ? "0.9" : "0");
      }
      bl.setAttribute("opacity", ease((t - 0.5) / 0.15).toFixed(2));
      fo.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
      nt.setAttribute("opacity", ease((t - 0.75) / 0.15).toFixed(2));
      ct.set(["0", "2", "25%"]);
    }
  };
});
step("merge and deploy", "W' = W + 2 B A: the side-path is deleted, inference costs exactly what it did", function (g) {
  var i, r, c;
  var rnd = mulberry32(9), grays = ["#3a4653", "#46525f", "#2f3a46", "#515d6a"];
  var rowG = [];
  for (r = 0; r < 14; r++) {
    var rg = S("g", { opacity: 0 }, g);
    rowG.push(rg);
    for (c = 0; c < 14; c++) S("rect", { x: 120 + c * 10, y: 150 + r * 10, width: 9, height: 9, fill: grays[Math.floor(rnd() * 4)] }, rg);
  }
  var aw = arrow(g, 266, 240, 54, C.dim);
  var sideG = S("g", { opacity: 0 }, g);
  S("rect", { x: 120, y: 320, width: 64, height: 32, rx: 6, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, sideG);
  TX(sideG, 152, 342, "A", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  arrow(sideG, 190, 336, 26, C.dim);
  S("rect", { x: 222, y: 320, width: 64, height: 32, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, sideG);
  TX(sideG, 254, 342, "B", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  arrow(sideG, 292, 336, 44, C.dim);
  var av = arrow(sideG, 340, 336, 76, C.dim);
  av.g.setAttribute("transform", "rotate(-90 340 336)");
  var plus = S("g", { opacity: 0 }, g);
  S("circle", { cx: 340, cy: 240, r: 16, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, plus);
  TX(plus, 340, 247, "+", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var aout = arrow(g, 362, 240, 60, C.dim);
  var w2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 450, y: 170, width: 140, height: 140, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2.5 }, w2);
  TX(w2, 520, 232, "W'", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(w2, 520, 260, "W + 2 B A", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
  var dl = TX(g, 450, 336, "side-path deleted", { "font-size": 14, fill: C.dim, opacity: 0 });
  var chips = S("g", { opacity: 0 }, g);
  var names = ["SQL task", "MNLI task", "chat task"];
  for (i = 0; i < 3; i++) {
    S("rect", { x: 660, y: 170 + i * 44, width: 140, height: 34, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, chips);
    TX(chips, 730, 192 + i * 44, names[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
  }
  var nt = TX(chips, 660, 320, "swap tasks = swap 35 MB", { "font-size": 14, fill: C.dim });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "added latency" }, { x: 480, c: C.blue, label: "adapter per task" }, { x: 780, c: C.orange, label: "trained (GPT-3)" }]);
  return {
    update: function (t) {
      for (i = 0; i < 14; i++) rowG[i].setAttribute("opacity", ease((t - 0.02 - i * 0.02) / 0.12).toFixed(2));
      aw.grow(ease((t - 0.1) / 0.12));
      plus.setAttribute("opacity", ease((t - 0.2) / 0.15).toFixed(2));
      sideG.setAttribute("opacity", (ease((t - 0.15) / 0.15) * (1 - ease((t - 0.5) / 0.2))).toFixed(2));
      aout.grow(ease((t - 0.3) / 0.12));
      w2.setAttribute("opacity", ease((t - 0.55) / 0.2).toFixed(2));
      dl.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
      chips.setAttribute("opacity", ease((t - 0.72) / 0.18).toFixed(2));
      ct.set(["0 ms", "35 MB", "4.7M"]);
    }
  };
});
step("quality matches full fine-tuning", "GPT-3 175B: LoRA r=4 gets 4.7M trainable params, MNLI-m 91.7 vs 89.5", function (g) {
  var i;
  TX(g, 100, 118, "adapting GPT-3 175B (accuracy, higher is better)", { "font-size": 15, fill: C.sub });
  var rows = [["Full fine-tune", 73.8, 89.5, C.dim], ["BitFit", 71.3, 91.0, C.dim], ["AdapterH", 73.2, 91.5, C.dim], ["LoRA (r=4)", 73.4, 91.7, C.teal]];
  var b1 = [], b2 = [], v1 = [], v2 = [];
  S("line", { x1: 260, y1: 144, x2: 260, y2: 296, stroke: C.line, "stroke-width": 1.5 }, g);
  S("line", { x1: 560, y1: 144, x2: 560, y2: 296, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 260, 138, "WikiSQL (bars from 70)", { "font-size": 14, fill: C.dim });
  TX(g, 560, 138, "MNLI-m (bars from 88)", { "font-size": 14, fill: C.dim });
  for (i = 0; i < 4; i++) {
    var y = 150 + i * 38;
    TX(g, 100, y + 16, rows[i][0], { "font-size": 14, fill: rows[i][3] === C.dim ? C.sub : C.ink });
    b1.push(S("rect", { x: 260, y: y, width: 0, height: 22, rx: 4, fill: rows[i][3] }, g));
    v1.push(TX(g, 268, y + 16, rows[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: rows[i][3] }));
    b2.push(S("rect", { x: 560, y: y, width: 0, height: 22, rx: 4, fill: rows[i][3] }, g));
    v2.push(TX(g, 568, y + 16, rows[i][2].toFixed(1), { "font-size": 14, "font-weight": 700, fill: rows[i][3] }));
  }
  var note = TX(g, 100, 330, "trainable params: 175,255.8M (FT) vs 4.7M (LoRA) - same quality", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "LoRA trainable" }, { x: 480, c: C.blue, label: "MNLI-m (FT 89.5)" }, { x: 780, c: C.orange, label: "WikiSQL (FT 73.8)" }]);
  return {
    update: function (t) {
      for (i = 0; i < 4; i++) {
        var e = ease((t - 0.08 - i * 0.12) / 0.22);
        var w1 = (rows[i][1] - 70) / 4 * 200 * e;
        var w2 = (rows[i][2] - 88) / 4 * 200 * e;
        b1[i].setAttribute("width", w1.toFixed(1));
        b2[i].setAttribute("width", w2.toFixed(1));
        v1[i].setAttribute("x", (268 + w1).toFixed(1));
        v2[i].setAttribute("x", (568 + w2).toFixed(1));
      }
      note.setAttribute("opacity", ease((t - 0.68) / 0.15).toFixed(2));
      ct.set(["4.7M", "91.7", "73.4"]);
    }
  };
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LoRA: train 0.003% of the model", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze GPT-3, learn a rank-4 correction, merge it back - zero added inference cost.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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

    /* state */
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