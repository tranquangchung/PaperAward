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

// ---------- Scene 1: the memory wall ----------
step("Vanilla attention materializes the full sequence-length score matrix, so memory caps the context.",
  "Ring Attention (NeurIPS 2023): the memory wall",
  function (g) {
    TX(g, 480, 54, "Why long context breaks the GPU", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "100M tokens, batch size 1, hidden size 1024", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 80, 150, "Attention memory for 100M tokens", { "font-size": "15px", fill: C.sub });
    var bar1 = S("rect", { x: 80, y: 162, width: 0, height: 46, rx: 6, fill: C.red, opacity: 0.85 }, g);
    var lb1 = TX(g, 80, 236, "over 1000 GB", { "font-size": "16px", fill: C.red, "font-weight": 700, opacity: 0 });
    TX(g, 80, 286, "Modern GPUs and TPUs: under 100 GB of HBM", { "font-size": "15px", fill: C.sub });
    var bar2 = S("rect", { x: 80, y: 298, width: 0, height: 46, rx: 6, fill: C.teal, opacity: 0.85 }, g);
    var lb2 = TX(g, 176, 328, "under 100 GB", { "font-size": "16px", fill: C.teal, "font-weight": 700, opacity: 0 });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 480, 410, "the s x s score matrix cannot fit: context is capped by memory, not compute", { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
    TX(note, 480, 444, "Ring Attention removes the sequence-length term from per-device memory", { "font-size": "15px", fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) {
      var p = ease(clamp(t * 2.2, 0, 1));
      bar1.setAttribute("width", 760 * p);
      bar2.setAttribute("width", 76 * p);
      lb1.setAttribute("opacity", ramp(t, 0.35, 3.2));
      lb2.setAttribute("opacity", ramp(t, 0.45, 3.2));
      note.setAttribute("opacity", ramp(t, 0.58, 3.0));
    } };
  });

// ---------- Scene 2: the ring ----------
step("Hosts form a ring: each holds one query block while key-value blocks hop to the next host.",
  "Ring Attention (NeurIPS 2023): the ring",
  function (g) {
    TX(g, 480, 54, "Key and value blocks travel in a ring", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "each hop: send K,V to the next host, receive from the previous one", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var pos = [[300, 140], [640, 140], [640, 340], [300, 340]];
    var hosts = [];
    for (var i = 0; i < 4; i++) {
      var hb = S("g", {}, g);
      var r = S("rect", { x: pos[i][0], y: pos[i][1], width: 170, height: 84, rx: 10, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, hb);
      TX(hb, pos[i][0] + 14, pos[i][1] + 26, "Host " + i, { "font-size": "15px", fill: C.ink, "font-weight": 700 });
      S("rect", { x: pos[i][0] + 20, y: pos[i][1] + 42, width: 84, height: 28, rx: 6, fill: C.teal, opacity: 0.25, stroke: C.teal }, hb);
      TX(hb, pos[i][0] + 62, pos[i][1] + 61, "Q block", { "font-size": "13px", fill: C.teal, "text-anchor": "middle" });
      hosts.push(r);
    }
    var ar = S("g", {}, g);
    mkArrow(ar, 480, 182, 630, 182, C.dim);
    mkArrow(ar, 725, 234, 725, 330, C.dim);
    mkArrow(ar, 630, 382, 480, 382, C.dim);
    mkArrow(ar, 385, 330, 385, 234, C.dim);
    var kv = S("g", {}, g);
    S("rect", { x: -22, y: -22, width: 44, height: 44, rx: 8, fill: C.orange, opacity: 0.9 }, kv);
    TX(kv, 0, 6, "KV", { "font-size": "15px", fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
    var cen = [[260, 112], [850, 112], [850, 452], [260, 452]];
    return { update: function (t) {
      var w = (t * 8) % 4;
      var k = Math.floor(w);
      var f = w - k;
      var a = cen[k], b = cen[(k + 1) % 4];
      kv.setAttribute("transform", "translate(" + lerp(a[0], b[0], f) + "," + lerp(a[1], b[1], f) + ")");
      for (var i = 0; i < 4; i++) {
        hosts[i].setAttribute("stroke", i === (k + 1) % 4 ? C.orange : C.line);
      }
    } };
  });

// ---------- Scene 3: overlap ----------
step("Communication is hidden behind computation whenever the block size c exceeds FLOPS divided by bandwidth.",
  "Ring Attention (NeurIPS 2023): free communication",
  function (g) {
    TX(g, 480, 54, "Compute and communication overlap", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "while block k is processed, block k+1 is already in flight", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 120, 150, "compute: blockwise attention + feed-forward", { "font-size": "15px", fill: C.sub });
    S("rect", { x: 120, y: 162, width: 720, height: 52, rx: 8, fill: "#131a22", stroke: C.line }, g);
    var ov1 = S("rect", { x: 120, y: 162, width: 0, height: 52, rx: 8, fill: C.teal, opacity: 0.4 }, g);
    TX(g, 120, 250, "comms: send / receive K,V blocks", { "font-size": "15px", fill: C.sub });
    S("rect", { x: 120, y: 262, width: 720, height: 44, rx: 8, fill: "#131a22", stroke: C.line }, g);
    var ov2 = S("rect", { x: 120, y: 262, width: 0, height: 44, rx: 8, fill: C.orange, opacity: 0.4 }, g);
    var fr = S("line", { x1: 120, y1: 150, x2: 120, y2: 318, stroke: C.sub, "stroke-dasharray": "6 6" }, g);
    var tx1 = S("g", { opacity: 0 }, g);
    TX(tx1, 120, 366, "compute per hop: 4dc^2 FLOPs   |   bytes per hop: 4cd", { "font-size": "16px", fill: C.ink });
    TX(tx1, 120, 396, "overlap is free when 4dc^2 / F >= 4cd / B, i.e.  c >= F / B", { "font-size": "16px", fill: C.teal });
    var tx2 = S("g", { opacity: 0 }, g);
    TX(tx2, 120, 430, "A100 NVLink: c >= 1.0K tokens   |   A100 InfiniBand: c >= 24.5K tokens (Table 2)", { "font-size": "15px", fill: C.sub });
    return { update: function (t) {
      var p = ease(clamp(t * 1.6, 0, 1));
      ov1.setAttribute("width", 720 * p);
      ov2.setAttribute("width", 720 * p);
      fr.setAttribute("x1", 120 + 720 * p);
      fr.setAttribute("x2", 120 + 720 * p);
      tx1.setAttribute("opacity", ramp(t, 0.5, 3.2));
      tx2.setAttribute("opacity", ramp(t, 0.62, 3.2));
    } };
  });

// ---------- Scene 4: memory per layer ----------
step("Per-layer activation memory drops from the quadratic term 2bns^2 to 6bch (Table 1).",
  "Ring Attention (NeurIPS 2023): memory per layer",
  function (g) {
    TX(g, 480, 54, "Activation memory per layer", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "attention part of Table 1; the sequence-length term disappears", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var base = 420, maxH = 230;
    var data = [["Vanilla", "2bns^2", 230, C.red], ["Mem-efficient", "2bsh", 62, C.orange], ["Ring", "6bch", 62, C.teal]];
    var xs = [170, 410, 650], w = 130;
    var bars = [], lvs = [];
    for (var i = 0; i < 3; i++) {
      var bx = S("rect", { x: xs[i], y: base, width: w, height: 0, rx: 6, fill: data[i][3], opacity: 0.9 }, g);
      bars.push(bx);
      var lv = S("g", { opacity: 0 }, g);
      TX(lv, xs[i] + w / 2, base - 14, data[i][1], { "font-size": "16px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(lv, xs[i] + w / 2, base + 26, data[i][0], { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
      lvs.push(lv);
    }
    S("line", { x1: 130, y1: base, x2: 830, y2: base, stroke: C.line }, g);
    var note = S("g", { opacity: 0 }, g);
    TX(note, 480, 462, "schematic heights: exact in the s >> c regime, where 2bns^2 dwarfs 6bch", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) {
      for (var i = 0; i < 3; i++) {
        var p = ease(clamp((t - 0.08 - i * 0.14) * 1.9, 0, 1));
        bars[i].setAttribute("height", data[i][2] * p);
        bars[i].setAttribute("y", base - data[i][2] * p);
        lvs[i].setAttribute("opacity", p > 0.85 ? 1 : 0);
      }
      note.setAttribute("opacity", ramp(t, 0.6, 3.2));
    } };
  });

// ---------- Scene 5: exactness ----------
step("Online softmax folding keeps every attention row exact: running max, denominator and output are rescaled per hop.",
  "Ring Attention (NeurIPS 2023): exact, not approximate",
  function (g) {
    TX(g, 480, 54, "The softmax stays exact", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "running max and denominator rescale as each block arrives", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var blocks = [];
    for (var i = 0; i < 3; i++) {
      var bg = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 140 + i * 76, width: 210, height: 56, rx: 10, fill: "#1b2430", stroke: C.orange }, bg);
      TX(bg, 195, 166 + i * 76, "K,V block " + (i + 1), { "font-size": "16px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(bg, 195, 186 + i * 76, "blockwise scores", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
      blocks.push(bg);
    }
    var card = S("g", { opacity: 0 }, g);
    S("rect", { x: 460, y: 140, width: 410, height: 236, rx: 12, fill: "#131a22", stroke: C.line }, card);
    TX(card, 484, 176, "running state per query row", { "font-size": "15px", fill: C.sub, "font-family": "monospace" });
    TX(card, 484, 212, "m  <- max(m, mb)", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(card, 484, 244, "l  <- exp(m - m_new) * l", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(card, 484, 276, "         + exp(mb - m_new) * lb", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(card, 484, 308, "O  rescaled the same way", { "font-size": "16px", fill: C.teal, "font-family": "monospace" });
    TX(card, 484, 348, "mb, lb: this hop's max and denominator", { "font-size": "13px", fill: C.dim, "font-family": "monospace" });
    var fin = S("g", { opacity: 0 }, g);
    TX(fin, 480, 440, "after the last hop, the attention row is exact - no approximation", { "font-size": "17px", fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < 3; i++) blocks[i].setAttribute("opacity", ramp(t, 0.06 + i * 0.16, 3.4));
      card.setAttribute("opacity", ramp(t, 0.3, 3.0));
      fin.setAttribute("opacity", ramp(t, 0.68, 3.0));
    } };
  });

// ---------- Scene 6: headline result ----------
step("On TPUv4-1024, Ring Attention trains 3B models on 16384K tokens - 512x the 32K of memory-efficient attention plus blockwise feed-forward.",
  "Ring Attention (NeurIPS 2023): up to 512x longer context",
  function (g) {
    TX(g, 480, 54, "Context scales with device count", { "font-size": "33px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 84, "max trainable context on TPUv4-1024, tokens x1e3 (Table 3, Ring Attention)", { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
    var base = 420, maxH = 240, maxV = 16384;
    var data = [["3B", 16384], ["7B", 8192], ["13B", 4096], ["30B", 2048]];
    var xs = [190, 360, 530, 700], w = 120;
    var bars = [], vls = [];
    for (var i = 0; i < 4; i++) {
      bars.push(S("rect", { x: xs[i], y: base, width: w, height: 0, rx: 6, fill: C.teal, opacity: 0.9 }, g));
      var vl = S("g", { opacity: 0 }, g);
      TX(vl, xs[i] + w / 2, base - 12, data[i][1] + "K", { "font-size": "16px", fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(vl, xs[i] + w / 2, base + 26, data[i][0], { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
      vls.push(vl);
    }
    S("line", { x1: 140, y1: base, x2: 870, y2: base, stroke: C.line }, g);
    var note = S("g", { opacity: 0 }, g);
    TX(note, 480, 468, "3B on 8x A100 NVLink: 64K -> 512K (8x); same recipe scales to 512x on 1024 TPUs", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      for (var i = 0; i < 4; i++) {
        var p = ease(clamp((t - 0.08 - i * 0.1) * 1.8, 0, 1));
        var h = data[i][1] / maxV * maxH * p;
        bars[i].setAttribute("height", h);
        bars[i].setAttribute("y", base - h);
        vls[i].setAttribute("opacity", p > 0.85 ? 1 : 0);
      }
      note.setAttribute("opacity", ramp(t, 0.62, 3.2));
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