(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("The task: from an image, jointly predict a verb, its semantic roles, and the nouns filling them.", "Two datasets: imSitu for vSRL (60,000 images, 212 verbs) and MS-COCO for tagging (25,000 images, 66 objects).", function (g) {
  TX(g, 40, 54, "The task: image to verb, role, noun", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A structured prediction model reads a picture and fills in a sentence frame about it.", { "font-size": "17px", fill: C.sub });
  var card = S("rect", { x: 60, y: 140, width: 300, height: 220, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var head = S("circle", { cx: 150, cy: 216, r: 18, fill: "none", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
  var body = S("line", { x1: 150, y1: 234, x2: 150, y2: 286, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
  var arm = S("line", { x1: 150, y1: 248, x2: 208, y2: 262, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
  var stove = S("rect", { x: 208, y: 250, width: 76, height: 52, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
  var steam = S("path", { d: "M 232 240 q 6 -12 0 -22 M 252 240 q 6 -12 0 -22", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
  var icap = TX(g, 210, 336, "a person at a stove", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var icap2 = TX(g, 210, 386, "imSitu: 60,000 images · 212 verbs", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var arr = mkArrow(g, 384, 250, 476, 250, C.teal); arr.setAttribute("opacity", 0);
  var slots = [["VERB", "cooking", C.teal], ["AGENT", "he or she?", C.orange], ["NOUN", "man or woman?", C.violet]];
  var cards = [], tags = [], vals = [];
  for (var i = 0; i < 3; i++) {
    var y = 150 + i * 76;
    cards.push(S("rect", { x: 500, y: y, width: 400, height: 58, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
    tags.push(TX(g, 522, y + 36, slots[i][0], { "font-size": "13px", "font-weight": 700, fill: slots[i][2], opacity: 0 }));
    vals.push(TX(g, 620, y + 38, slots[i][1], { "font-size": "19px", "font-weight": 700, fill: C.ink, opacity: 0 }));
  }
  var note = TX(g, 480, 452, "A CRF labels all slots jointly - so it can inherit the corpus's gender skew.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p0 = ramp(t, 0.02, 3);
    card.setAttribute("opacity", p0);
    [head, body, arm, stove, steam].forEach(function (e, j) { e.setAttribute("opacity", clamp(ramp(t, 0.1 + j * 0.04, 3) * 1.4, 0, 1)); });
    icap.setAttribute("opacity", ramp(t, 0.3, 3));
    icap2.setAttribute("opacity", ramp(t, 0.38, 3));
    arr.setAttribute("opacity", ramp(t, 0.42, 3.5));
    cards.forEach(function (c, j) {
      var p = clamp(ramp(t, 0.5 + j * 0.1, 2.6) * 1.6, 0, 1);
      c.setAttribute("opacity", p); tags[j].setAttribute("opacity", p); vals[j].setAttribute("opacity", p);
    });
    note.setAttribute("opacity", ramp(t, 0.82, 6));
  } };
});

step("The training data already leans male: two thirds of imSitu verbs and nearly nine in ten COCO objects favor men.", "vSRL: 64.6% of verbs favor male, 45.75% amplified. MLC: 86.6% male-biased, 65.67% of nouns amplified.", function (g) {
  TX(g, 40, 54, "Both corpora lean male", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A bias score above 1 means the pairing of an element with men happens more than chance.", { "font-size": "17px", fill: C.sub });
  function col(x0, name, rows) {
    var title = TX(g, x0, 148, name, { "font-size": "19px", "font-weight": 700, fill: C.ink, opacity: 0 });
    var labs = [], tracks = [], bars = [], vts = [];
    for (var j = 0; j < 2; j++) {
      var y = 196 + j * 96;
      labs.push(TX(g, x0, y - 10, rows[j][0], { "font-size": "15px", fill: C.sub, opacity: 0 }));
      tracks.push(S("rect", { x: x0, y: y, width: 340, height: 26, rx: 5, fill: "#1a2330", opacity: 0 }, g));
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, rx: 5, fill: rows[j][2], opacity: 0 }, g));
      vts.push(TX(g, x0 + 8, y + 19, rows[j][1], { "font-size": "15px", "font-weight": 700, fill: C.ink, opacity: 0 }));
    }
    return { title: title, labs: labs, tracks: tracks, bars: bars, vts: vts, rows: rows };
  }
  var c1 = col(80, "imSitu · vSRL", [["verbs favoring male agents", "64.6%", C.red], ["verbs whose bias gets amplified", "45.75%", C.orange]]);
  var c2 = col(520, "MS-COCO · MLC", [["objects favoring male nouns", "86.6%", C.red], ["nouns whose bias gets amplified", "65.67%", C.orange]]);
  var note = TX(g, 480, 452, "Bias is measured against a gender-balanced baseline of 1.0 - both tasks start well above it.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    [c1, c2].forEach(function (c, ci) {
      var t0 = 0.06 + ci * 0.2;
      c.title.setAttribute("opacity", ramp(t, t0, 3.2));
      c.labs.forEach(function (l, j) { l.setAttribute("opacity", clamp(ramp(t, t0 + 0.08 + j * 0.14, 2.6) * 1.6, 0, 1)); });
      c.tracks.forEach(function (r, j) { r.setAttribute("opacity", clamp(ramp(t, t0 + 0.08 + j * 0.14, 2.6) * 1.6, 0, 1)); });
      c.bars.forEach(function (b, j) {
        var p = ease((t - (t0 + 0.1 + j * 0.14)) * 2.4);
        b.setAttribute("opacity", p > 0 ? 1 : 0);
        b.setAttribute("width", 340 * parseFloat(c.rows[j][1]) / 100 * p);
        c.vts[j].setAttribute("opacity", p);
        var frac = 340 * parseFloat(c.rows[j][1]) / 100 * p;
        var x0 = ci === 0 ? 80 : 520;
        c.vts[j].setAttribute("x", x0 + frac + 10);
      });
    });
    note.setAttribute("opacity", ramp(t, 0.78, 5));
  } };
});
step("Trained on biased data, the CRF makes it worse: man fills only 16% of cooking agents versus 33% in training.", "Mean amplification: 0.050 (vSRL dev), 0.036 (MLC dev) - predictions skew male beyond the data.", function (g) {
  TX(g, 40, 54, "The model amplifies the skew", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "In imSitu, 33% of cooking images pair the agent with a man.", { "font-size": "17px", fill: C.sub });
  var base = 400, s = 6;
  var bars = [], vts = [], xts = [];
  var defs2 = [["training", 33, C.blue, 180], ["CRF model", 16, C.red, 330]];
  for (var i = 0; i < 2; i++) {
    bars.push(S("rect", { x: defs2[i][3], y: base, width: 100, height: 0, rx: 4, fill: defs2[i][2], opacity: 0 }, g));
    vts.push(TX(g, defs2[i][3] + 50, base - defs2[i][1] * s - 12, defs2[i][1] + "%", { "font-size": "17px", "font-weight": 700, fill: defs2[i][2], "text-anchor": "middle", opacity: 0 }));
    xts.push(TX(g, defs2[i][3] + 50, base + 28, defs2[i][0], { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 }));
  }
  var note = TX(g, 305, 460, "man as the agent of cooking", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var card = S("rect", { x: 540, y: 150, width: 360, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
  var hdr = TX(g, 564, 190, "Mean bias amplification", { "font-size": "18px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var r1 = TX(g, 564, 238, "vSRL dev:  0.050", { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var r1s = TX(g, 564, 262, "45.75% of verbs amplified", { "font-size": "13px", fill: C.dim, opacity: 0 });
  var r2 = TX(g, 564, 306, "MLC dev:  0.036", { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var r2s = TX(g, 564, 330, "65.67% of nouns amplified", { "font-size": "13px", fill: C.dim, opacity: 0 });
  var r3 = TX(g, 564, 372, "predicted bias over-runs training bias", { "font-size": "13px", fill: C.sub, opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var p = ease((t - (0.08 + j * 0.16)) * 2.4);
      b.setAttribute("opacity", p > 0 ? 1 : 0);
      b.setAttribute("height", defs2[j][1] * s * p);
      b.setAttribute("y", base - defs2[j][1] * s * p);
      vts[j].setAttribute("opacity", p);
      xts[j].setAttribute("opacity", clamp(ramp(t, 0.1 + j * 0.16, 2.6) * 1.6, 0, 1));
    });
    note.setAttribute("opacity", ramp(t, 0.44, 3));
    card.setAttribute("opacity", ramp(t, 0.5, 3));
    hdr.setAttribute("opacity", ramp(t, 0.54, 3));
    [r1, r1s, r2, r2s].forEach(function (e, j) { e.setAttribute("opacity", clamp(ramp(t, 0.6 + j * 0.06, 2.6) * 1.6, 0, 1)); });
    r3.setAttribute("opacity", ramp(t, 0.84, 6));
  } };
});

step("RBA adds corpus-level constraints: predicted bias must stay within a margin of the training bias.", "Solved by Lagrangian relaxation: lambda reweights CRF potentials via projected gradient (eta = 10^-1).", function (g) {
  TX(g, 40, 54, "RBA: constrain the corpus, not the model", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Example pair: cooking with the noun woman - training bias 0.66, model drifts to 0.84.", { "font-size": "17px", fill: C.sub });
  var axis = S("line", { x1: 100, y1: 250, x2: 540, y2: 250, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
  var band = S("rect", { x: 284, y: 228, width: 88, height: 44, rx: 4, fill: C.teal, opacity: 0 }, g);
  var blab = TX(g, 232, 212, "allowed band:  b* ± γ,  γ = 0.05", { "font-size": "13px", fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var tick = S("line", { x1: 329, y1: 238, x2: 329, y2: 262, stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
  var tlab = TX(g, 329, 292, "b* = 0.66", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var tsub = TX(g, 329, 314, "(cooking, woman), training", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var dot = S("circle", { cx: 487, cy: 250, r: 7, fill: C.red, opacity: 0 }, g);
  var dlab = TX(g, 487, 220, "model b = 0.84", { "font-size": "15px", "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
  var varrow = mkArrow(g, 476, 250, 382, 250, C.orange); varrow.setAttribute("opacity", 0);
  var vlab = TX(g, 430, 276, "violation", { "font-size": "12px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var card = S("rect", { x: 580, y: 140, width: 320, height: 284, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
  var chdr = TX(g, 604, 178, "Lagrangian relaxation", { "font-size": "17px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var rows = ["1. start with λ = 0", "2. reweight CRF potentials by λ", "3. λ ← λ + η·violation,  η = 10⁻¹", "4. project λ ≥ 0 · 100 iterations"];
  var rws = rows.map(function (r, j) { return TX(g, 604, 220 + j * 40, r, { "font-size": "14px", fill: C.sub, opacity: 0 }); });
  return { update: function (t) {
    axis.setAttribute("opacity", ramp(t, 0.02, 3.2));
    band.setAttribute("opacity", 0.16 * ramp(t, 0.1, 2.8));
    blab.setAttribute("opacity", ramp(t, 0.16, 2.8));
    tick.setAttribute("opacity", clamp(ramp(t, 0.24, 2.6) * 1.6, 0, 1));
    tlab.setAttribute("opacity", clamp(ramp(t, 0.28, 2.6) * 1.6, 0, 1));
    tsub.setAttribute("opacity", clamp(ramp(t, 0.32, 2.6) * 1.6, 0, 1));
    dot.setAttribute("opacity", clamp(ramp(t, 0.42, 2.6) * 1.6, 0, 1));
    dlab.setAttribute("opacity", clamp(ramp(t, 0.46, 2.6) * 1.6, 0, 1));
    varrow.setAttribute("opacity", ramp(t, 0.54, 3));
    vlab.setAttribute("opacity", ramp(t, 0.58, 3));
    card.setAttribute("opacity", ramp(t, 0.62, 3));
    chdr.setAttribute("opacity", ramp(t, 0.66, 3));
    rws.forEach(function (e, j) { e.setAttribute("opacity", clamp(ramp(t, 0.7 + j * 0.06, 2.6) * 1.6, 0, 1)); });
  } };
});

step("Result: the cooking example moves back toward the data, and amplified bias drops by 40-48% at almost no accuracy cost.", "vSRL: -40.5% amplification, F1 24.14 → 24.01. MLC: -47.5% amplification, F1 45.40 → 45.38 (test sets).", function (g) {
  TX(g, 40, 54, "Bias down, accuracy untouched", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "RBA pushes cooking back toward the training distribution - without hurting the task.", { "font-size": "17px", fill: C.sub });
  var base = 410, s = 6;
  var defs3 = [["CRF", 16, C.red, 150], ["RBA", 20, C.teal, 290]];
  var bars = [], vts = [];
  for (var i = 0; i < 2; i++) {
    bars.push(S("rect", { x: defs3[i][3], y: base, width: 90, height: 0, rx: 4, fill: defs3[i][2], opacity: 0 }, g));
    vts.push(TX(g, defs3[i][3] + 45, base - defs3[i][1] * s - 12, defs3[i][1] + "%", { "font-size": "17px", "font-weight": 700, fill: defs3[i][2], "text-anchor": "middle", opacity: 0 }));
    TX(g, defs3[i][3] + 45, base + 28, defs3[i][0], { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  }
  var note = TX(g, 265, 464, "cooking agent · training = 33%", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var card = S("rect", { x: 480, y: 150, width: 420, height: 290, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
  var hdr = TX(g, 504, 190, "Dev and test results", { "font-size": "18px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var a1 = TX(g, 504, 232, "vSRL:  amplified bias -40.5%", { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var a1s = TX(g, 504, 256, "F1 24.14 → 24.01 (test)", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var a2 = TX(g, 504, 302, "MLC:  amplified bias -47.5%", { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var a2s = TX(g, 504, 326, "F1 45.40 → 45.38 (test)", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var a3 = TX(g, 504, 376, "cooking: 16% → 20%, amplification -25%", { "font-size": "14px", fill: C.teal, opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var p = ease((t - (0.08 + j * 0.14)) * 2.4);
      b.setAttribute("opacity", p > 0 ? 1 : 0);
      b.setAttribute("height", defs3[j][1] * s * p);
      b.setAttribute("y", base - defs3[j][1] * s * p);
      vts[j].setAttribute("opacity", p);
    });
    note.setAttribute("opacity", ramp(t, 0.4, 3));
    card.setAttribute("opacity", ramp(t, 0.44, 3));
    hdr.setAttribute("opacity", ramp(t, 0.48, 3));
    [a1, a1s, a2, a2s, a3].forEach(function (e, j) { e.setAttribute("opacity", clamp(ramp(t, 0.54 + j * 0.07, 2.6) * 1.6, 0, 1)); });
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();