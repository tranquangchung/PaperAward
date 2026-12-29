/* Asymmetric Loss For Multi-Label Classification — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/asl-iccv2021.js"></script>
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

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function hline(g, x1, y1, x2, y2, color, wdt) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2}, g);
}
function harrow(g, x, y, len, color) {
  const ln = hline(g, x, y, x + len, y, color, 2);
  const head = S("polygon", {points: (x + len) + "," + (y - 5) + " " + (x + len) + "," + (y + 5) + " " + (x + len + 9) + "," + y, fill: color}, g);
  return [ln, head];
}
function dot(g, x, y, r, fill) {
  return S("circle", {cx: x, cy: y, r: r, fill: fill}, g);
}
function curve(g, dd, color, wdt) {
  const p = S("path", {d: dd, fill: "none", stroke: color, "stroke-width": wdt || 2.5, "stroke-linecap": "round"}, g);
  const l = p.getTotalLength();
  p.setAttribute("stroke-dasharray", l);
  p.setAttribute("stroke-dashoffset", l);
  return [p, l];
}
function dash(g, x1, y1, x2, y2, color) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "5 5"}, g);
}

step("One photo, 80 categories: 2 positives, 78 negatives", "MS-COCO averages 2.9 labels per image - a positive ratio of 0.0376", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 60, 110, 320, 300, "#161d26", C.line), 0.05]);
  els.push([TX(g, 220, 138, "1 image, 80 categories", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  const cells = [];
  for (let i = 0; i < 80; i++) {
    const cx = 85 + (i % 10) * 28, cy = 158 + Math.floor(i / 10) * 27;
    let fill = "#2a3542", stroke = "none";
    if (i === 3 || i === 17) { fill = C.teal; }
    if (i === 44) { fill = "#161d26"; stroke = C.red; }
    const r = S("rect", {x: cx, y: cy, width: 20, height: 19, rx: 3, fill: fill, stroke: stroke, "stroke-width": stroke === "none" ? 0 : 1.5}, g);
    cells.push(r);
  }
  els.push([cells, 0.2]);
  els.push([TX(g, 220, 390, "teal: person, camera   red outline: missed bottle", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.35]);
  els.push([harrow(g, 392, 250, 52, C.sub), 0.45]);
  els.push([box(g, 470, 110, 430, 300, "#161d26", C.line), 0.5]);
  els.push([TX(g, 685, 138, "what cross-entropy pays for", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.55]);
  const b1 = S("rect", {x: 500, y: 170, width: 0, height: 30, rx: 4, fill: "#3a4756"}, g);
  const b2 = S("rect", {x: 500, y: 230, width: 0, height: 30, rx: 4, fill: C.teal}, g);
  els.push([[b1, b2], 0.6]);
  els.push([TX(g, 500, 222, "78 negatives: full gradient on easy sky and bricks", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.65]);
  els.push([TX(g, 500, 282, "2 positives: crumbs of the gradient budget", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.7]);
  els.push([TX(g, 685, 340, "the crowd drowns the rare signal", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.8]);
  els.push([TX(g, 685, 375, "and a missed label is indistinguishable from a true negative", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.88]);
  return { update: function (t) {
    b1.setAttribute("width", 370 * ramp(t, 0.6, 0.2));
    b2.setAttribute("width", 14 * ramp(t, 0.7, 0.2));
    return {};
  } };
});

step("Cross-entropy keeps negatives on top until the end", "mean predicted probability along training: negatives stay 0.23 above positives", function (g) {
  const els = [];
  const anims = [];
  els.push([TX(g, 260, 152, "cross-entropy", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.05]);
  els.push([TX(g, 710, 152, "ASL", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.08]);
  els.push([chip(g, 130, 100, 190, "negatives: mean p", C.red), 0.1]);
  els.push([chip(g, 340, 100, 190, "positives: mean p", C.teal), 0.12]);
  els.push([hline(g, 110, 380, 430, 380, C.line, 1.5), 0.12]);
  els.push([hline(g, 560, 380, 880, 380, C.line, 1.5), 0.14]);
  const c1 = curve(g, "M 110 350 C 200 330, 310 300, 410 268", C.red);
  const c2 = curve(g, "M 110 356 C 210 346, 310 336, 410 326", C.teal);
  const c3 = curve(g, "M 560 350 C 650 330, 760 302, 860 284", C.red);
  const c4 = curve(g, "M 560 352 C 650 336, 760 314, 860 291", C.teal);
  anims.push([c1, 0.18], [c2, 0.3], [c3, 0.45], [c4, 0.57]);
  els.push([dash(g, 425, 268, 425, 326, C.red), 0.68]);
  els.push([TX(g, 437, 300, "gap 0.23", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.72]);
  els.push([TX(g, 260, 402, "training progress", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.2]);
  els.push([TX(g, 710, 402, "training progress", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.22]);
  els.push([TX(g, 710, 428, "ASL closes the gap: the model stops spending its last capacity on negatives", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.8]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Two levers, one axis: the negative's probability", "all asymmetry lives on the negative side; positives keep plain cross-entropy", function (g) {
  const els = [];
  els.push([chip(g, 150, 110, 200, "gamma+ = 0 on positives", C.teal), 0.05]);
  els.push([chip(g, 380, 110, 200, "gamma- = 4 on negatives", C.orange), 0.08]);
  els.push([chip(g, 610, 110, 150, "margin m = 0.05", C.blue), 0.11]);
  const z1 = S("rect", {x: 100, y: 250, width: 150, height: 50, fill: "#3a1f27", stroke: C.red, "stroke-width": 1, rx: 4}, g);
  const z2 = S("rect", {x: 250, y: 250, width: 450, height: 50, fill: "#12312a", stroke: C.teal, "stroke-width": 1, rx: 4}, g);
  const z3 = S("rect", {x: 700, y: 250, width: 180, height: 50, fill: "#3a2a17", stroke: C.orange, "stroke-width": 1, rx: 4}, g);
  els.push([[z1, z2, z3], 0.18]);
  els.push([hline(g, 100, 300, 880, 300, C.sub, 2), 0.15]);
  els.push([TX(g, 100, 330, "0", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([TX(g, 880, 330, "1", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([TX(g, 490, 335, "the negative's predicted probability p", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.22]);
  els.push([TX(g, 175, 240, "discarded", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.3]);
  els.push([TX(g, 175, 365, "p below m: zero loss, zero gradient", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.34]);
  els.push([TX(g, 475, 240, "focused: gradient fades smoothly", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.4]);
  els.push([TX(g, 475, 365, "uncertain negatives still teach, weighted by p to the power of gamma-", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.44]);
  els.push([TX(g, 790, 240, "mislabeled?", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.5]);
  els.push([TX(g, 790, 365, "past p*: the flipped gradient is clipped to zero", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.54]);
  els.push([dash(g, 250, 190, 250, 345, C.dim), 0.28]);
  els.push([TX(g, 250, 182, "m", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.3]);
  els.push([dash(g, 700, 190, 700, 345, C.dim), 0.48]);
  els.push([TX(g, 700, 182, "p*", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.5]);
  els.push([TX(g, 490, 445, "confident 'no' stops paying rent; a wrong 'no' cannot push harder", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.7]);
  return { update: function (t) { return {}; } };
});
step("Only ASL pays all four properties at once", "Table 1: hard threshold, soft threshold, mislabel rejection, continuous gradients", function (g) {
  const els = [];
  const anims = [];
  els.push([hline(g, 120, 400, 860, 400, C.sub, 2), 0.05]);
  els.push([hline(g, 120, 150, 120, 400, C.line, 1.5), 0.05]);
  els.push([TX(g, 120, 138, "gradient paid by one negative", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.08]);
  els.push([TX(g, 490, 428, "the negative's probability p", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.1]);
  els.push([chip(g, 290, 100, 170, "cross-entropy", C.red), 0.1]);
  els.push([chip(g, 480, 100, 170, "ASL", C.teal), 0.12]);
  const ce = curve(g, "M 120 200 C 300 300, 550 372, 858 390", C.red);
  const asl = curve(g, "M 122 400 L 280 400 C 360 392, 440 340, 560 332 C 660 326, 700 362, 728 400 L 858 400", C.teal);
  anims.push([ce, 0.18], [asl, 0.42]);
  els.push([TX(g, 800, 372, "never zero", {"text-anchor": "middle", fill: C.red, "font-size": 10}), 0.6]);
  els.push([dash(g, 280, 170, 280, 400, C.dim), 0.5]);
  els.push([TX(g, 280, 162, "m", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.52]);
  els.push([dash(g, 728, 170, 728, 400, C.dim), 0.55]);
  els.push([TX(g, 728, 162, "p*", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.57]);
  els.push([TX(g, 500, 300, "mislabeled zone: gradient clipped", {"text-anchor": "middle", fill: C.orange, "font-size": 10}), 0.66]);
  els.push([chip(g, 120, 448, 170, "hard threshold", C.teal), 0.72]);
  els.push([chip(g, 302, 448, 130, "soft fade", C.teal), 0.76]);
  els.push([chip(g, 444, 448, 180, "rejects mislabels", C.teal), 0.8]);
  els.push([chip(g, 636, 448, 140, "continuous", C.teal), 0.84]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Or let a controller tune the asymmetry for you", "one interpretable knob: the target gap Delta p_target", function (g) {
  const els = [];
  const anims = [];
  els.push([chip(g, 200, 100, 260, "a thermostat for the imbalance", C.blue), 0.05]);
  els.push([chip(g, 500, 100, 300, "gap dips below target, gamma- eases off", C.orange), 0.08]);
  els.push([TX(g, 270, 160, "gamma- over training", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12]);
  els.push([hline(g, 110, 380, 440, 380, C.line, 1.5), 0.14]);
  const gm = curve(g, "M 120 170 C 220 230, 320 310, 430 332", C.orange);
  anims.push([gm, 0.2]);
  els.push([dash(g, 110, 332, 440, 332, C.dim), 0.55]);
  els.push([TX(g, 330, 322, "settles at 3.3", {"text-anchor": "middle", fill: C.orange, "font-size": 10}), 0.6]);
  els.push([TX(g, 270, 402, "epochs", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.16]);
  els.push([TX(g, 710, 160, "Delta p over training", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.14]);
  els.push([hline(g, 550, 380, 880, 380, C.line, 1.5), 0.16]);
  els.push([dash(g, 550, 300, 880, 300, C.teal), 0.3]);
  els.push([TX(g, 600, 290, "target 0.1", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.34]);
  const dp = curve(g, "M 560 195 C 660 235, 770 285, 870 298", C.teal);
  anims.push([dp, 0.4]);
  els.push([TX(g, 710, 402, "epochs", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.18]);
  els.push([TX(g, 490, 445, "converged within 10% of training - within 0.2 mAP of the best fixed setting", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.72]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.4);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Headline: a loss-only change tops MS-COCO", "Table 4, val at 448 resolution - previous best 83.8, ASL 86.6", function (g) {
  const els = [];
  const vals = [82.3, 83.0, 83.7, 83.8, 85.0, 86.6];
  const names = ["CADN", "ML-GCN", "KSSNet", "MS-CMA", "ASL R101", "ASL T-L"];
  const base = 440, cutoff = 80, scale = 24;
  els.push([TX(g, 490, 105, "MS-COCO validation mAP", {"text-anchor": "middle", fill: C.ink, "font-size": 17}), 0.05]);
  els.push([chip(g, 160, 130, 280, "no architecture changes", C.teal), 0.1]);
  els.push([chip(g, 480, 130, 300, "no extra inference cost", C.teal), 0.13]);
  els.push([hline(g, 100, base, 890, base, C.line, 1.5), 0.15]);
  els.push([TX(g, 96, base - 6, "axis starts at 80", {"text-anchor": "end", fill: C.dim, "font-size": 10}), 0.17]);
  const bars = [], labs = [];
  for (let i = 0; i < 6; i++) {
    const x = 118 + i * 128;
    const col = i >= 4 ? C.teal : "#3a4756";
    const r = S("rect", {x: x, y: base, width: 84, height: 0, rx: 4, fill: col}, g);
    bars.push(r);
    const v = TX(g, x + 42, base - 8, vals[i].toFixed(1), {"text-anchor": "middle", fill: i >= 4 ? C.teal : C.sub, "font-size": 12});
    labs.push(v);
    els.push([TX(g, x + 42, base + 22, names[i], {"text-anchor": "middle", fill: i >= 4 ? C.sub : C.dim, "font-size": 10}), 0.2 + i * 0.05]);
  }
  els.push([bars, 0.2]);
  els.push([TX(g, 490, 180, "+2.8 mAP over the previous state of the art", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.75]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const h = scale * (vals[i] - cutoff) * ramp(t, 0.2 + i * 0.09, 0.25);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      labs[i].setAttribute("y", base - h - 8);
    }
    return {};
  } };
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
    TX(svg, 40, 54, "Asymmetric Loss For Multi-Label Classification", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Silence the crowd of easy negatives - and the rare positives finally get learned. ICCV 2021", { "font-size": 17, fill: C.sub });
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