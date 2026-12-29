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

// ---------- Scene 1: actions become text ----------
step("Each robot dimension is discretized into 256 bins and written as a token string.",
  "RT-2 (arXiv 2023): actions become language",
  function (g) {
    TX(g, 480, 54, "Robot actions become a language", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "8-dim action: 6-DoF motion, gripper, terminate - each split into 256 uniform bins", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var vals = ["1", "128", "124", "136", "121", "158", "111", "255"];
    var names = ["dx", "dy", "dz", "roll", "pitch", "yaw", "grip", "stop"];
    var boxes = [];
    for (var i = 0; i < 8; i++) {
      var bg = S("g", { opacity: 0 }, g);
      var x = 78 + i * 102;
      S("rect", { x: x, y: 130, width: 90, height: 46, rx: 8, fill: "#1b2430", stroke: C.line }, bg);
      TX(bg, x + 45, 161, vals[i], { "font-size": "19px", fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(bg, x + 45, 200, names[i], { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
      boxes.push(bg);
    }
    var ar = S("g", { opacity: 0 }, g);
    mkArrow(ar, 480, 216, 480, 262, C.teal);
    var pb = S("g", { opacity: 0 }, g);
    S("rect", { x: 90, y: 272, width: 780, height: 130, rx: 10, fill: "#131a22", stroke: C.line }, pb);
    TX(pb, 110, 306, "Q: what action should the robot take to pick the coke can? A:", { "font-size": "16px", fill: C.sub, "font-family": "monospace" });
    TX(pb, 110, 348, "1 128 124 136 121 158 111 255", { "font-size": "24px", fill: C.teal, "font-family": "monospace", "font-weight": 700 });
    TX(pb, 110, 382, "the VLM generates the action exactly like a sentence", { "font-size": "14px", fill: C.dim });
    TX(g, 480, 452, "one sequence, one model: image + instruction in, action tokens out", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      for (var i = 0; i < 8; i++) boxes[i].setAttribute("opacity", ramp(t, 0.04 + i * 0.05, 3.4));
      ar.setAttribute("opacity", ramp(t, 0.5, 3.2));
      pb.setAttribute("opacity", ramp(t, 0.56, 3.0));
    } };
  });

// ---------- Scene 2: where the bins live ----------
step("Action bins overwrite the 256 rarest vocabulary tokens of the web-trained VLM.",
  "RT-2 (arXiv 2023): token surgery",
  function (g) {
    TX(g, 480, 54, "Where do the bins live?", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "the vocabulary stays; 256 rarely used slots are reused as action bins", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 80, 140, "VLM vocabulary (~256K web tokens)", { "font-size": "15px", fill: C.sub });
    S("rect", { x: 80, y: 150, width: 800, height: 40, rx: 6, fill: "#1b2430", stroke: C.line }, g);
    var cells = [];
    for (var i = 0; i < 16; i++) {
      var c = S("rect", { x: 690 + i * 12, y: 152, width: 10, height: 36, rx: 2, fill: C.orange, opacity: 0 }, g);
      cells.push(c);
    }
    TX(g, 880, 214, "256 rarest tokens overwritten", { "font-size": "14px", fill: C.orange, "text-anchor": "end" });
    var ar = S("g", { opacity: 0 }, g);
    mkArrow(ar, 480, 232, 480, 276, C.orange);
    var bins = [];
    for (var j = 0; j < 8; j++) {
      var bg = S("g", { opacity: 0 }, g);
      var x = 78 + j * 102;
      S("rect", { x: x, y: 286, width: 90, height: 46, rx: 8, fill: "#12271f", stroke: C.teal }, bg);
      TX(bg, x + 45, 316, j === 0 ? "bin 0" : (j === 7 ? "bin 255" : "bin " + (j * 36)), { "font-size": "15px", fill: C.teal, "text-anchor": "middle" });
      bins.push(bg);
    }
    TX(g, 80, 380, "PaLI-X: reuse tokens with integer id above 1000", { "font-size": "16px", fill: C.sub });
    TX(g, 80, 412, "PaLM-E: symbol tuning overwrites the rarest symbols", { "font-size": "16px", fill: C.sub });
    TX(g, 80, 444, "constrained decoding at inference keeps every token inside the bins", { "font-size": "16px", fill: C.sub });
    return { update: function (t) {
      for (var i = 0; i < 16; i++) cells[i].setAttribute("opacity", ramp(t, 0.1 + i * 0.02, 3.6));
      ar.setAttribute("opacity", ramp(t, 0.42, 3.2));
      for (var j = 0; j < 8; j++) bins[j].setAttribute("opacity", ramp(t, 0.48 + j * 0.03, 3.4));
    } };
  });

// ---------- Scene 3: co-fine-tuning mixtures ----------
step("One model co-fine-tuned on internet-scale vision-language data plus robot demos.",
  "RT-2 (arXiv 2023): co-fine-tuning",
  function (g) {
    TX(g, 480, 54, "Co-fine-tuning: two data mixtures", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "robot demonstrations are upsampled into a web-scale image-text mixture", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 80, 150, "PaLI-X-55B", { "font-size": "16px", fill: C.ink, "font-weight": 700 });
    var ra = S("rect", { x: 240, y: 130, width: 300, height: 44, rx: 6, fill: C.teal, opacity: 0 }, g);
    var wa = S("rect", { x: 540, y: 130, width: 300, height: 44, rx: 6, fill: C.blue, opacity: 0 }, g);
    TX(g, 390, 158, "robot ~50%", { "font-size": "15px", fill: "#06281f", "text-anchor": "middle", "font-weight": 700 });
    TX(g, 690, 158, "web (WebLI)", { "font-size": "15px", fill: "#08131f", "text-anchor": "middle", "font-weight": 700 });
    TX(g, 80, 240, "PaLM-E-12B", { "font-size": "16px", fill: C.ink, "font-weight": 700 });
    var rb = S("rect", { x: 240, y: 220, width: 396, height: 44, rx: 6, fill: C.teal, opacity: 0 }, g);
    var wb = S("rect", { x: 636, y: 220, width: 204, height: 44, rx: 6, fill: C.blue, opacity: 0 }, g);
    TX(g, 438, 248, "robot ~66%", { "font-size": "15px", fill: "#06281f", "text-anchor": "middle", "font-weight": 700 });
    TX(g, 738, 248, "web", { "font-size": "15px", fill: "#08131f", "text-anchor": "middle", "font-weight": 700 });
    TX(g, 80, 320, "WebLI: about 1B image-text pairs filtered from ~10B", { "font-size": "16px", fill: C.sub });
    TX(g, 80, 352, "robot side: RT-1 demonstrations, discretized into action tokens", { "font-size": "16px", fill: C.sub });
    TX(g, 80, 384, "web data keeps generalization; robot data adds embodiment", { "font-size": "16px", fill: C.sub });
    TX(g, 80, 416, "chain-of-thought variant: a few hundred extra steps with a Plan prefix", { "font-size": "16px", fill: C.dim });
    return { update: function (t) {
      var pa = ease(clamp((t - 0.08) * 1.8, 0, 1));
      var pb2 = ease(clamp((t - 0.3) * 1.8, 0, 1));
      ra.setAttribute("width", 300 * pa); ra.setAttribute("opacity", pa > 0 ? 1 : 0);
      wa.setAttribute("width", 300 * pa); wa.setAttribute("opacity", pa > 0.6 ? 1 : 0);
      rb.setAttribute("width", 396 * pb2); rb.setAttribute("opacity", pb2 > 0 ? 1 : 0);
      wb.setAttribute("width", 204 * pb2); wb.setAttribute("opacity", pb2 > 0.6 ? 1 : 0);
    } };
  });

// ---------- bar chart helper ----------
function bars(g, data, opts) {
  var base = 420, maxH = 240, maxV = 70;
  var w = opts.w, stepx = opts.step, x0 = opts.x0;
  [0, 20, 40, 60].forEach(function (v) {
    var y = base - v / maxV * maxH;
    S("line", { x1: x0 - 14, y1: y, x2: x0 + data.length * stepx, y2: y, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, x0 - 22, y + 4, String(v), { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  });
  var rects = [], labs = [];
  data.forEach(function (d, i) {
    var x = x0 + i * stepx + (stepx - w) / 2;
    var r = S("rect", { x: x, y: base, width: w, height: 0, rx: 4, fill: d[2] }, g);
    rects.push([r, d[1]]);
    labs.push(TX(g, x + w / 2, base - d[1] / maxV * maxH - 8, String(d[1]), { "font-size": "16px", fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
    TX(g, x + w / 2, base + 24, d[0], { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  });
  return { update: function (t) {
    rects.forEach(function (rp, i) {
      var p = ease(clamp((t - 0.08 - i * 0.1) * 1.8, 0, 1));
      var h = rp[1] / maxV * maxH * p;
      rp[0].setAttribute("height", h);
      rp[0].setAttribute("y", base - h);
      labs[i].setAttribute("y", base - h - 8);
      labs[i].setAttribute("opacity", p > 0.85 ? 1 : 0);
    });
  } };
}

// ---------- Scene 4: Table 4 generalization ----------
step("On unseen objects, backgrounds and environments RT-2 nearly doubles RT-1.",
  "RT-2 (arXiv 2023): Table 4, UnseenAvg success %",
  function (g) {
    TX(g, 480, 54, "Generalization to the unseen", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "Table 4: average success across unseen objects, backgrounds, environments (%)", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var b = bars(g, [["R3M", 12, C.dim], ["VC-1", 10, C.dim], ["RT-1", 32, C.orange], ["MOO", 35, C.blue], ["RT-2 55B", 62, C.teal], ["RT-2 12B", 62, C.teal]], { w: 74, step: 132, x0: 110 });
    TX(g, 480, 470, "RT-2 also keeps seen-task success high (91-93), so web knowledge adds reach, not trade-off", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) { b.update(t); } };
  });

// ---------- Scene 5: Table 5 emergent ----------
step("Skills absent from robot data appear only after web co-training.",
  "RT-2 (arXiv 2023): Table 5, emergent skills %",
  function (g) {
    TX(g, 480, 54, "Emergent skills from web data", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "Table 5: symbol understanding, reasoning, human recognition - never shown in robot demos", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var b = bars(g, [["VC-1", 13, C.dim], ["RT-1", 17, C.orange], ["RT-2 12B", 40, C.blue], ["RT-2 55B", 60, C.teal]], { w: 96, step: 196, x0: 118 });
    TX(g, 480, 470, "larger web-trained backbone transfers more emergent skill to the robot", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) { b.update(t); } };
  });

// ---------- Scene 6: Table 6 ablation ----------
step("Both ingredients matter: robot fine-tuning alone is weak; adding web co-training helps.",
  "RT-2 (arXiv 2023): Table 6, ablation %",
  function (g) {
    TX(g, 480, 54, "Ablation: what each ingredient buys", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "Table 6: success % of RT-2 variants trained with different data recipes", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var b = bars(g, [["5B scratch", 9, C.dim], ["5B fine", 42, C.blue], ["5B co-fine", 44, C.teal], ["55B fine", 52, C.blue], ["55B co-fine", 63, C.teal]], { w: 84, step: 152, x0: 118 });
    TX(g, 480, 470, "scratch = robot data only; fine = fine-tuned; co-fine = co-fine-tuned with web data", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) { b.update(t); } };
  });

// ---------- Scene 7: headline, plan + action ----------
step("Headline: one stream plans in words and acts in tokens; unseen success doubles.",
  "RT-2 (arXiv 2023): plan + action in one model",
  function (g) {
    TX(g, 480, 54, "One model plans and acts", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "chain-of-thought PaLM-E: a Plan prefix precedes the action tokens", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var box = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 130, width: 450, height: 190, rx: 10, fill: "#131a22", stroke: C.line }, box);
    TX(box, 90, 166, "Instruction: I'm hungry.", { "font-size": "16px", fill: C.sub, "font-family": "monospace" });
    TX(box, 90, 200, "Plan: pick rxbar chocolate.", { "font-size": "16px", fill: C.orange, "font-family": "monospace" });
    TX(box, 90, 234, "Action: 1 128 124 136", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(box, 90, 264, "        121 158 111 255.", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(box, 90, 300, "plan in words, action in the same stream", { "font-size": "13px", fill: C.dim });
    var n1 = S("g", { opacity: 0 }, g);
    TX(n1, 720, 190, "62%", { "font-size": "46px", fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(n1, 720, 220, "vs 32% for RT-1, unseen average", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    var n2 = S("g", { opacity: 0 }, g);
    TX(n2, 720, 300, "60%", { "font-size": "46px", fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    TX(n2, 720, 330, "vs 17% for RT-1, emergent skills", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 400, "web knowledge transfers to robots:", { "font-size": "18px", fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 430, "generalization, semantic understanding and reasoning", { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      box.setAttribute("opacity", ramp(t, 0.06, 3.2));
      n1.setAttribute("opacity", ramp(t, 0.34, 3.2));
      n2.setAttribute("opacity", ramp(t, 0.5, 3.2));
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