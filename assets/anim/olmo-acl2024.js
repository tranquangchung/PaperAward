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

step("Dolma mixes six open sources into 2,668B tokens through a six-stage cleaning pipeline.", "Table 2: 11,519 GB raw becomes 2,668B tokens; Common Crawl dominates (88.8%, Fig. 2).", function (g) {
  TX(g, 40, 54, "Dolma: the open data pipeline", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Six sources, six cleaning stages — every filter, recipe, and mixture released.", { "font-size": "17px", fill: C.sub });
  var src = [["Common Crawl", 2180, "2,180B"], ["GitHub", 342, "342B"], ["Reddit", 80, "80B"], ["S2ORC", 57, "57B"], ["Gutenberg", 5.2, "5.2B"], ["Wikipedia", 3.7, "3.7B"]];
  var bars = [], vals = [], labs = [], i;
  for (i = 0; i < 6; i++) {
    var y = 128 + i * 52, w = 460 * Math.sqrt(src[i][1] / 2180);
    labs.push(TX(g, 280, y + 21, src[i][0], { "font-size": "15px", fill: C.sub, "text-anchor": "end", opacity: 0 }));
    bars.push(S("rect", { x: 292, y: y, width: 0, height: 28, rx: 4, fill: i === 0 ? C.teal : C.blue, opacity: 0 }, g));
    vals.push(TX(g, 302, y + 20, src[i][2] + " tokens", { "font-size": "14px", fill: C.ink, opacity: 0 }));
  }
  var tot = TX(g, 480, 462, "2,668B tokens total · 11,519 GB raw · 4,367M documents", { "font-size": "17px", "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var p = clamp(ramp(t, 0.04 + j * 0.09, 2.2) * 1.6, 0, 1);
      b.setAttribute("opacity", p); labs[j].setAttribute("opacity", p);
      var w = 460 * Math.sqrt(src[j][1] / 2180) * p;
      b.setAttribute("width", w);
      vals[j].setAttribute("opacity", p);
      vals[j].setAttribute("x", 302 + w);
    });
    tot.setAttribute("opacity", ramp(t, 0.72, 3.6));
  } };
});

step("Two Llama-style configs — 1B and 7B — trained on the same open FSDP stack.", "AdamW with betas 0.9 / 0.95, bf16 compute; LUMI and MosaicML runs gave near-identical results.", function (g) {
  TX(g, 40, 54, "Two open configs, one open stack", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Deviations from Llama: no biases, SwiGLU, RoPE, non-parametric LayerNorm, 50,304-token vocab.", { "font-size": "17px", fill: C.sub });
  var cards = [], rows = [[], []], i, j;
  var conf = [["OLMo-1B", ["16 layers · 2048 dim · 16 heads", "2.0T tokens · LR 4.0e-4", "tied embeddings"], C.blue],
              ["OLMo-7B", ["32 layers · 4086 dim · 32 heads", "2.46T tokens · LR 3.0e-4", "untied embeddings · SwiGLU · RoPE"], C.teal]];
  for (i = 0; i < 2; i++) {
    var cx = 60 + i * 450;
    cards.push(S("rect", { x: cx, y: 116, width: 390, height: 216, rx: 10, fill: "#141b23", stroke: conf[i][3], "stroke-width": 1.5, opacity: 0 }, g));
    rows[i].push(TX(g, cx + 24, 156, conf[i][0], { "font-size": "24px", "font-weight": 800, fill: conf[i][3], opacity: 0 }));
    for (j = 0; j < 3; j++) rows[i].push(TX(g, cx + 24, 200 + j * 40, conf[i][1][j], { "font-size": "16px", fill: C.ink, opacity: 0 }));
  }
  var stack = TX(g, 480, 386, "FSDP + AdamW (betas 0.9 / 0.95) + bf16 · LUMI: 256 nodes × 4 MI250X", { "font-size": "16px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var note = TX(g, 480, 430, "MosaicML rerun (27 nodes × 8 A100) reproduced it — hardware-agnostic recipe", { "font-size": "15px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    cards.forEach(function (c, ci) {
      var p = ramp(t, 0.05 + ci * 0.14, 2.4);
      c.setAttribute("opacity", p);
      rows[ci].forEach(function (r, ri) { r.setAttribute("opacity", clamp(p * 1.8 - ri * 0.28, 0, 1)); });
    });
    stack.setAttribute("opacity", ramp(t, 0.55, 2.2));
    note.setAttribute("opacity", ramp(t, 0.75, 4));
  } };
});

step("Every 1,000 steps, the in-flight model is scored on 8 core tasks — no post-hoc surprises.", "LR decays linearly to 0 over the final 1,000 steps, producing sharp accuracy ticks.", function (g) {
  TX(g, 40, 54, "Evaluation inside the training loop", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Every 1,000 steps (~4B tokens), the live checkpoint is scored on 8 core tasks.", { "font-size": "17px", fill: C.sub });
  var clipId = "olmoLrClip";
  var cp = S("clipPath", { id: clipId }, S("defs", {}, g));
  var cr = S("rect", { x: 90, y: 120, width: 0, height: 300 }, cp);
  var d = "M 110 390 L 224 180 L 850 369";
  S("path", { d: d, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
  var curve = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 3, "clip-path": "url(#" + clipId + ")" }, g);
  var tail = S("path", { d: "M 780 347 L 850 369", fill: "none", stroke: C.orange, "stroke-width": 5, opacity: 0 }, g);
  TX(g, 110, 420, "warmup", { "font-size": "14px", fill: C.dim });
  TX(g, 560, 322, "linear decay", { "font-size": "14px", fill: C.dim });
  var tailT = TX(g, 920, 320, "final 1,000 steps: LR to 0", { "font-size": "14px", fill: C.orange, "text-anchor": "end", opacity: 0 });
  var blips = [], xs = [280, 360, 440, 520, 600];
  for (var k = 0; k < xs.length; k++) {
    var bx = xs[k], by = 180 + (bx - 224) / (850 - 224) * (369 - 180);
    blips.push(S("circle", { cx: bx, cy: by, r: 6, fill: C.teal, opacity: 0 }, g));
    blips.push(TX(g, bx, by - 14, "eval", { "font-size": "12px", fill: C.teal, "text-anchor": "middle", opacity: 0 }));
  }
  var cnt = TX(g, 110, 150, "step 0", { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.35);
    cr.setAttribute("width", p * 780);
    cnt.setAttribute("opacity", 1);
    cnt.textContent = "tokens trained: " + (p * 2.46).toFixed(2) + "T of 2.46T";
    blips.forEach(function (b, bi) {
      var bp = clamp(p * 1.3 - bi * 0.09, 0, 1);
      b.setAttribute("opacity", bp);
    });
    var q = ramp(t, 0.78, 4.5);
    tail.setAttribute("opacity", q); tailT.setAttribute("opacity", q);
  } };
});
step("OLMo-7B averages 69.3 on the 8 core tasks — within 1.2 points of Llama 2's 70.5.", "Table 3: rank-classification zero-shot; every compared checkpoint is publicly available.", function (g) {
  TX(g, 40, 54, "Zero-shot on the 8 core tasks", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Average accuracy (Table 3), 7B-class models plus OLMo's own 1B.", { "font-size": "17px", fill: C.sub });
  var rows = [["Llama 2 7B", 70.5, C.blue], ["Falcon-7B", 70.3, C.blue], ["MPT-7B", 69.8, C.blue], ["OLMo-7B", 69.3, C.teal], ["RPJ-INCITE-7B", 66.6, C.blue], ["Pythia 6.9B", 63.0, C.blue], ["OLMo-1B", 60.4, C.dim]];
  var bars = [], vals = [], names = [], i;
  for (i = 0; i < rows.length; i++) {
    var y = 112 + i * 46;
    names.push(TX(g, 172, y + 20, rows[i][0], { "font-size": "15px", fill: rows[i][2] === C.dim ? C.dim : C.sub, "text-anchor": "end", opacity: 0 }));
    bars.push(S("rect", { x: 184, y: y, width: 0, height: 26, rx: 4, fill: rows[i][2], opacity: rows[i][2] === C.teal ? 1 : 0.75 }, g));
    vals.push(TX(g, 192, y + 19, rows[i][1].toFixed(1), { "font-size": "15px", "font-weight": 700, fill: C.ink, opacity: 0 }));
  }
  var gap = TX(g, 480, 462, "Gap to the top: 1.2 points", { "font-size": "16px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var p = clamp(ramp(t, 0.05 + j * 0.07, 2.0) * 1.5, 0, 1);
      b.setAttribute("opacity", (rows[j][2] === C.teal ? 1 : 0.75) * p);
      names[j].setAttribute("opacity", p);
      var w = (rows[j][1] - 55) / 16 * 520 * p;
      b.setAttribute("width", w);
      vals[j].setAttribute("opacity", p);
      vals[j].setAttribute("x", 192 + w);
    });
    gap.setAttribute("opacity", ramp(t, 0.78, 4.5));
  } };
});

step("SFT then DPO on the TÜLU mix: MMLU 28.3 → 46.2, toxicity 81.4% → 1.7%.", "Table 4: TruthfulQA rises to 52.0%; AlpacaEval win rate reaches 69.3%.", function (g) {
  TX(g, 40, 54, "Offline adaptation: SFT + DPO on TÜLU", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Same weights, post-trained: base model vs the SFT+DPO release.", { "font-size": "17px", fill: C.sub });
  var m = [["MMLU 0-shot (higher better)", 28.3, 46.2], ["TruthfulQA %Info+True (higher better)", 31.6, 52.0], ["ToxiGen %Toxic (lower better)", 81.4, 1.7]];
  var base = [], sft = [], lab = [], i;
  for (i = 0; i < 3; i++) {
    var y = 118 + i * 96;
    lab.push(TX(g, 40, y + 16, m[i][0], { "font-size": "16px", fill: C.sub, opacity: 0 }));
    base.push(S("rect", { x: 500, y: y, width: 0, height: 20, rx: 3, fill: C.red, opacity: 0 }, g));
    sft.push(S("rect", { x: 500, y: y + 26, width: 0, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g));
    lab.push(TX(g, 492, y + 15, m[i][1].toFixed(1), { "font-size": "14px", fill: C.red, "text-anchor": "end", opacity: 0 }));
    lab.push(TX(g, 492, y + 41, m[i][2].toFixed(1), { "font-size": "14px", fill: C.teal, "text-anchor": "end", opacity: 0 }));
  }
  var legend = TX(g, 40, 420, "red = base OLMo    teal = OLMo + SFT + DPO", { "font-size": "15px", fill: C.dim, opacity: 0 });
  var note = TX(g, 40, 452, "SFT alone already lifts MMLU to 47.3 — DPO adds instruction-following and truthfulness.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return { update: function (t) {
    base.forEach(function (b, j) {
      var p = clamp(ramp(t, 0.06 + j * 0.12, 2.2) * 1.6, 0, 1);
      b.setAttribute("opacity", p);
      b.setAttribute("width", m[j][1] / 100 * 400 * p);
      var q = clamp(ramp(t, 0.2 + j * 0.12, 2.2) * 1.6, 0, 1);
      sft[j].setAttribute("opacity", q);
      sft[j].setAttribute("width", m[j][2] / 100 * 400 * q);
      lab[j * 3].setAttribute("opacity", p);
      lab[j * 3 + 1].setAttribute("opacity", p);
      lab[j * 3 + 2].setAttribute("opacity", q);
    });
    legend.setAttribute("opacity", ramp(t, 0.62, 2.6));
    note.setAttribute("opacity", ramp(t, 0.78, 4.5));
  } };
});

step("Headline: a fully open 7B model — data, code, 500+ checkpoints, and competitive results.", "Weights, 500+ checkpoints, code, logs, and Dolma — everything needed to reproduce OLMo.", function (g) {
  TX(g, 40, 54, "OLMo: the open baseline for LM science", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Everything a reproducible LM project needs — released together.", { "font-size": "17px", fill: C.sub });
  var tiles = [["69.3", "zero-shot avg (Table 3)", "8 core tasks"], ["2.46T", "tokens trained (7B)", "2.0T for the 1B"], ["500+", "checkpoints released", "every 1,000 steps"], ["11.5TB", "raw corpus (Dolma)", "fully documented"]];
  var boxes = [], i;
  for (i = 0; i < 4; i++) {
    var x = 54 + i * 219;
    boxes.push(S("rect", { x: x, y: 140, width: 195, height: 120, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
    boxes.push(TX(g, x + 97, 196, tiles[i][0], { "font-size": "38px", "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
    boxes.push(TX(g, x + 97, 224, tiles[i][1], { "font-size": "13px", fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    boxes.push(TX(g, x + 97, 244, tiles[i][2], { "font-size": "12px", fill: C.dim, "text-anchor": "middle", opacity: 0 }));
  }
  var head = TX(g, 480, 344, "Open data · open training · open evaluation — a reference point for open LM science.", { "font-size": "18px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var sub2 = TX(g, 480, 384, "Reproduce, critique, and build on a 7B LM — the whole pipeline is yours.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    for (var j = 0; j < 4; j++) {
      var p = clamp(ramp(t, 0.06 + j * 0.09, 2.0) * 1.5, 0, 1);
      for (var k = j * 4; k < j * 4 + 4; k++) boxes[k].setAttribute("opacity", p);
    }
    head.setAttribute("opacity", ramp(t, 0.6, 2.5));
    sub2.setAttribute("opacity", ramp(t, 0.78, 4.5));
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