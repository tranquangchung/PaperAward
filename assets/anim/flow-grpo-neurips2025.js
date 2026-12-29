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

step("A flow-matching ODE is deterministic: every prompt follows one straight path.", "ODE sampling has no randomness, so there is no stochastic policy and no log-probabilities for RL.", function (g) {
  TX(g, 40, 54, "The problem: a deterministic sampler", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Flow matching moves noise to image along dx = v_theta(x,t) dt — one fixed path per prompt.", { "font-size": "17px", fill: C.sub });
  TX(g, 130, 180, "noise x_T", { "font-size": "15px", fill: C.dim });
  TX(g, 830, 180, "image x_0", { "font-size": "15px", fill: C.dim });
  var lines = [], ys = [230, 300, 370], i;
  for (i = 0; i < 3; i++) {
    lines.push(S("line", { x1: 150, y1: ys[i], x2: 150, y2: ys[i], stroke: C.blue, "stroke-width": 3 }, g));
  }
  var tip = [];
  for (i = 0; i < 3; i++) tip.push(mkArrow(g, 790, ys[i], 800, ys[i], C.blue));
  var warn = TX(g, 480, 445, "no randomness  →  no log pi(a|s)  →  no policy gradient", { "font-size": "20px", "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.1), w = ramp(t, 0.72, 3.6);
    lines.forEach(function (L, j) {
      L.setAttribute("x2", lerp(150, 780, clamp(p * 1.15 - j * 0.07, 0, 1)));
      tip[j].setAttribute("opacity", clamp(p * 1.4 - j * 0.1, 0, 1));
    });
    warn.setAttribute("opacity", w);
  } };
});

step("ODE-to-SDE conversion injects noise while keeping every timestep's distribution unchanged.", "New sampler: dx = [v + (sigma_t^2 / 2t)(x + (1-t)v)] dt + sigma_t dw — same marginals, now stochastic.", function (g) {
  TX(g, 40, 54, "ODE-to-SDE: same path, more paths", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The corrected SDE matches the ODE's marginals at every timestep — exploration for free.", { "font-size": "17px", fill: C.sub });
  var base = S("line", { x1: 140, y1: 200, x2: 820, y2: 200, stroke: C.dim, "stroke-width": 2.5 }, g);
  TX(g, 845, 205, "ODE", { "font-size": "14px", fill: C.dim });
  TX(g, 140, 300, "SDE", { "font-size": "14px", fill: C.orange });
  var d = "M 140 370", x, y;
  for (x = 0; x <= 60; x++) {
    y = 370 + 26 * Math.sin(x * 0.9) * Math.sin(x * 0.23 + 1.3) * (0.35 + 0.65 * Math.sin(x / 60 * Math.PI));
    d += " L " + (140 + x * 11.33).toFixed(1) + " " + y.toFixed(1);
  }
  var clipId = "fgSdeClip";
  var cp = S("clipPath", { id: clipId }, S("defs", {}, g));
  var cr = S("rect", { x: 130, y: 320, width: 0, height: 100 }, cp);
  var sq = S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 2.5, "clip-path": "url(#" + clipId + ")" }, g);
  var tip = mkArrow(g, 810, 370, 820, 370, C.orange);
  var sig = TX(g, 480, 455, "noise level  sigma_t = a * sqrt(t / (1 - t)),   a = 0.7", { "font-size": "19px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var m = TX(g, 480, 130, "p_t(x) identical for ODE and SDE at all t", { "font-size": "16px", fill: C.teal, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.25), q = ramp(t, 0.6, 2.5), r = ramp(t, 0.8, 5);
    cr.setAttribute("width", p * 710);
    tip.setAttribute("opacity", p);
    m.setAttribute("opacity", q); sig.setAttribute("opacity", r);
  } };
});

step("Denoising Reduction: train on T = 10 rollout steps even though inference uses 40.", "Rollouts are 4x+ cheaper and still informative; T = 5 was not consistently better.", function (g) {
  TX(g, 40, 54, "Denoising Reduction: T = 40 becomes T = 10", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Training rollouts stop early — noisy but enough to rank good vs bad images.", { "font-size": "17px", fill: C.sub });
  var i, ticks40 = [], ticks10 = [];
  for (i = 0; i < 40; i++) ticks40.push(S("rect", { x: 140 + i * 16, y: 200, width: 9, height: 44, rx: 2, fill: C.dim, opacity: 0 }, g));
  for (i = 0; i < 10; i++) ticks10.push(S("rect", { x: 140 + i * 66, y: 330, width: 52, height: 44, rx: 4, fill: C.teal, opacity: 0 }, g));
  TX(g, 810, 228, "T = 40", { "font-size": "16px", fill: C.sub });
  TX(g, 810, 358, "T = 10", { "font-size": "16px", fill: C.teal });
  TX(g, 140, 180, "inference (image quality kept)", { "font-size": "14px", fill: C.dim });
  TX(g, 140, 310, "training rollouts", { "font-size": "14px", fill: C.dim });
  var badge = TX(g, 480, 445, "> 4x faster training, similar GenEval at the end", { "font-size": "20px", "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p40 = ramp(t, 0.05, 1.5), p10 = ramp(t, 0.4, 1.7), b = ramp(t, 0.78, 4.6);
    ticks40.forEach(function (r, j) { r.setAttribute("opacity", clamp(p40 * 42 - j, 0, 1)); });
    ticks10.forEach(function (r, j) { r.setAttribute("opacity", clamp(p10 * 12 - j, 0, 1)); });
    badge.setAttribute("opacity", b);
  } };
});

step("Each prompt spawns a group of G = 24 images; a reward scores each finished image.", "Group of 24 short SDE rollouts — small groups (6 or 12) make normalized advantages collapse.", function (g) {
  TX(g, 40, 54, "Group rollouts: G = 24 per prompt", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Prompt: \"three red apples on a table\" — a detector counts apples and colors.", { "font-size": "17px", fill: C.sub });
  var ok = [1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1];
  var cells = [], i;
  for (i = 0; i < 24; i++) {
    var cx0 = 170 + (i % 8) * 80, cy0 = 150 + Math.floor(i / 8) * 96;
    cells.push(S("rect", { x: cx0, y: cy0, width: 62, height: 62, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 2, opacity: 0 }, g));
  }
  var r = TX(g, 480, 442, "reward 1 = correct count, 0 = wrong  →  16 of 24 pass here", { "font-size": "18px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var g12 = TX(g, 480, 468, "G = 6 or 12: advantage estimates too noisy — training collapses", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.3), rr = ramp(t, 0.65, 2.9), gg = ramp(t, 0.8, 5);
    cells.forEach(function (c, j) {
      var o = clamp(p * 28 - j * 0.6, 0, 1);
      c.setAttribute("opacity", o);
      if (o > 0.5) { c.setAttribute("stroke", ok[j] ? C.teal : C.red); c.setAttribute("fill", ok[j] ? "#12352c" : "#351722"); }
    });
    r.setAttribute("opacity", rr); g12.setAttribute("opacity", gg);
  } };
});

step("Advantages are rewards minus the group mean, over the group std — no critic needed.", "Clipped GRPO update per step, plus a closed-form KL leash toward the reference policy.", function (g) {
  TX(g, 40, 54, "Group-relative advantage + clipped update", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A = (R - mean of group) / std of group: the group is its own baseline.", { "font-size": "17px", fill: C.sub });
  var adv = [1.3, 0.5, -0.2, -0.9, 1.6], i;
  var baseY = 320, bars = [];
  S("line", { x1: 90, y1: baseY, x2: 470, y2: baseY, stroke: C.sub, "stroke-width": 1.5 }, g);
  TX(g, 90, 345, "0", { "font-size": "13px", fill: C.dim });
  for (i = 0; i < 5; i++) {
    var h = adv[i] * 90, bx = 120 + i * 70;
    bars.push(S("rect", { x: bx, y: adv[i] >= 0 ? baseY : baseY, width: 44, height: 0, rx: 4, fill: adv[i] >= 0 ? C.teal : C.red, opacity: 0 }, g));
  }
  var px = 560, pw = 320, cA = px + pw * (0.5 - 0.09), cB = px + pw * (0.5 + 0.09);
  S("rect", { x: cA, y: 160, width: cB - cA, height: 60, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4", opacity: 0 }, g);
  var band = g.childNodes[g.childNodes.length - 1];
  TX(g, 560 + 160, 145, "clip window [1 - eps, 1 + eps]", { "font-size": "15px", fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var bandT = g.lastChild;
  var dot = S("circle", { cx: px + 20, cy: 190, r: 9, fill: C.orange, opacity: 0 }, g);
  TX(g, 560, 250, "ratio r_t = pi_new / pi_old", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var rt = g.lastChild;
  var kl = TX(g, 480, 442, "KL leash: closed-form squared velocity gap to the reference", { "font-size": "16px", fill: C.violet, "text-anchor": "middle", opacity: 0 });
  var advT = TX(g, 280, 468, "advantages (group-normalized)", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.6), q = ramp(t, 0.45, 1.9), d = ramp(t, 0.7, 3.4), k = ramp(t, 0.82, 5.6);
    bars.forEach(function (b, j) {
      var o = clamp(p * 6 - j, 0, 1); b.setAttribute("opacity", o);
      var h = adv[j] * 90 * o;
      b.setAttribute("y", adv[j] >= 0 ? baseY - h : baseY);
      b.setAttribute("height", Math.abs(h));
    });
    band.setAttribute("opacity", q); bandT.setAttribute("opacity", q);
    dot.setAttribute("opacity", q); rt.setAttribute("opacity", q);
    var q01 = ease((d - 0.2) / 0.6), cx0 = lerp(px + 20, px + pw - 20, q01);
    dot.setAttribute("cx", cx0);
    dot.setAttribute("fill", cx0 > cB ? C.red : C.orange);
    kl.setAttribute("opacity", k); advT.setAttribute("opacity", p);
  } };
});

step("Result: GenEval jumps from 0.63 to 0.95, beating GPT-4o's 0.84.", "OCR accuracy 0.59 to 0.92; DrawBench quality and human preference essentially unchanged.", function (g) {
  TX(g, 40, 54, "Headline result on GenEval", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "SD3.5-M fine-tuned with Flow-GRPO overtakes closed frontier models.", { "font-size": "17px", fill: C.sub });
  var data = [["SD3.5-M", 0.63, C.dim], ["GPT-4o", 0.84, C.blue], ["Flow-GRPO", 0.95, C.teal]], bars = [], labs = [], i;
  var baseY = 400, maxH = 250;
  for (i = 0; i < 3; i++) {
    bars.push(S("rect", { x: 200 + i * 210, y: baseY, width: 130, height: 0, rx: 6, fill: data[i][2], opacity: 0 }, g));
    labs.push(TX(g, 265 + i * 210, baseY + 30, data[i][0], { "font-size": "17px", fill: C.sub, "text-anchor": "middle", opacity: 0 }));
  }
  S("line", { x1: 150, y1: baseY, x2: 830, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
  var vals = [];
  for (i = 0; i < 3; i++) vals.push(TX(g, 265 + i * 210, baseY - 12, "", { "font-size": "26px", "font-weight": 800, fill: data[i][2], "text-anchor": "middle", opacity: 0 }));
  var ocr = TX(g, 480, 462, "visual text rendering: OCR accuracy 0.59 → 0.92", { "font-size": "16px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var o = clamp(ramp(t, 0.05 + j * 0.18, 2.4) * 2, 0, 1);
      b.setAttribute("opacity", o);
      var h = data[j][1] * maxH * o;
      b.setAttribute("y", baseY - h); b.setAttribute("height", h);
      labs[j].setAttribute("opacity", o);
      vals[j].setAttribute("opacity", o);
      vals[j].setAttribute("y", baseY - h - 12);
      vals[j].textContent = o > 0.95 ? data[j][1].toFixed(2) : "";
    });
    ocr.setAttribute("opacity", ramp(t, 0.8, 5));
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
    var dt = last ? Math.min(ts - last, 100) : 16; last = ts;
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