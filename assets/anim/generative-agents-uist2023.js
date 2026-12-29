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

step("Scene 1: every observation an agent has becomes a memory with an importance score.", "Memory stream: one append-only list of experiences per agent", function (g) {
  TX(g, 480, 54, "Memory Stream", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "Each agent keeps an append-only log; the LLM rates importance 1-10", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var rows = [
    { t: "Sam drinks coffee with Isabella", s: 3, y: 140 },
    { t: "Sam works on the election campaign", s: 8, y: 220 },
    { t: "Klaus asks about the party tonight", s: 5, y: 300 }
  ];
  var cards = [];
  for (var i = 0; i < rows.length; i++) {
    var gg = S("g", { opacity: 0 }, g);
    S("rect", { x: 180, y: rows[i].y, width: 600, height: 62, rx: 8, fill: C.line }, gg);
    TX(gg, 200, rows[i].y + 38, rows[i].t, { "font-size": "18px", "fill": C.ink });
    TX(gg, 760, rows[i].y + 27, "importance " + rows[i].s + " / 10", { "font-size": "15px", "fill": C.teal, "text-anchor": "end", "font-weight": 700 });
    var bw = (rows[i].s / 10) * 120;
    S("rect", { x: 200, y: rows[i].y + 48, width: bw, height: 6, rx: 3, fill: C.teal, opacity: 0.7 }, gg);
    cards.push(gg);
  }
  TX(g, 180, 420, "Example entries shown (illustrative); scoring by the LLM itself.", { "font-size": "14px", "fill": C.dim });
  return { update: function (t) {
    for (var i = 0; i < cards.length; i++) {
      cards[i].setAttribute("opacity", ramp(t, 0.08 + i * 0.16, 3.4));
    }
  } };
});

step("Scene 2: at each moment, the top memories come back by score = recency + importance + relevance.", "Retrieval: three signals, summed (weights all 1)", function (g) {
  TX(g, 480, 54, "Retrieval: Three Signals", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "score = recency x 0.995^hours + importance + embedding relevance", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var cols = ["recency", "importance", "relevance", "total"];
  for (var c = 0; c < 4; c++) {
    TX(g, 330 + c * 130, 135, cols[c], { "font-size": "15px", "fill": C.dim, "text-anchor": "middle" });
  }
  var rows = [
    { n: "cafe chat (2h ago)", v: ["0.90", "3", "0.62", "4.5"], top: false },
    { n: "election work (1d)", v: ["0.99", "8", "0.81", "9.8"], top: true },
    { n: "party question (5d)", v: ["0.98", "5", "0.30", "6.3"], top: false }
  ];
  var gg = [];
  for (var i = 0; i < rows.length; i++) {
    var r = S("g", { opacity: 0 }, g);
    var y = 165 + i * 80;
    S("rect", { x: 120, y: y, width: 720, height: 64, rx: 8, fill: rows[i].top ? C.teal : C.line, opacity: rows[i].top ? 0.16 : 1 }, r);
    TX(r, 140, y + 40, rows[i].n, { "font-size": "16px", "fill": C.ink });
    for (var j = 0; j < 4; j++) {
      TX(r, 330 + j * 130, y + 41, rows[i].v[j], { "font-size": "17px", "fill": j === 3 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": j === 3 ? 700 : 400 });
    }
    gg.push(r);
  }
  TX(g, 120, 430, "Illustrative scores; recency decays 0.995 per hour, relevance = cosine of embeddings.", { "font-size": "14px", "fill": C.dim });
  TX(g, 120, 458, "The top-scored memories shape the next prompt to the LLM.", { "font-size": "14px", "fill": C.dim });
  return { update: function (t) {
    for (var i = 0; i < gg.length; i++) {
      gg[i].setAttribute("opacity", ramp(t, 0.1 + i * 0.18, 3.4));
    }
  } };
});

step("Scene 3: when the importance sum of recent events passes 150, the agent reflects.", "Reflection: questions over memories give higher-level insights", function (g) {
  TX(g, 480, 54, "Reflection Trigger", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "sum of importance over latest events > 150 -> ask questions, extract insights", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var evs = [40, 35, 45, 30];
  var x = 170, tot = 0;
  var bars = [];
  for (var i = 0; i < evs.length; i++) {
    tot += evs[i];
    var b = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: 150, width: 110, height: 44, rx: 6, fill: C.line }, b);
    TX(b, x + 55, 178, "+" + evs[i], { "font-size": "17px", "fill": C.ink, "text-anchor": "middle" });
    bars.push(b);
    x += 130;
  }
  var runTxt = TX(g, 480, 250, "running sum: 0", { "font-size": "20px", "fill": C.sub, "text-anchor": "middle" });
  var trig = S("g", { opacity: 0 }, g);
  S("rect", { x: 300, y: 280, width: 360, height: 44, rx: 8, fill: C.red, opacity: 0.2 }, trig);
  TX(trig, 480, 309, "150 exceeded -> REFLECT", { "font-size": "19px", "fill": C.red, "text-anchor": "middle", "font-weight": 700 });
  var ins = S("g", { opacity: 0 }, g);
  S("rect", { x: 160, y: 350, width: 640, height: 70, rx: 8, fill: C.line }, ins);
  TX(ins, 180, 378, "Questions: What are the 3 highest-level questions?", { "font-size": "15px", "fill": C.sub });
  TX(ins, 180, 404, "New insights appended to the same memory stream.", { "font-size": "15px", "fill": C.teal });
  return { update: function (t) {
    for (var i = 0; i < bars.length; i++) {
      bars[i].setAttribute("opacity", ramp(t, 0.05 + i * 0.08, 4));
    }
    var k = ease(clamp((t - 0.1) * 1.6, 0, 1));
    var s = Math.round(150 * k);
    runTxt.textContent = "running sum: " + s + (s >= 150 ? "  (threshold 150)" : "");
    if (s >= 150) { runTxt.setAttribute("fill", C.red); } else { runTxt.setAttribute("fill", C.sub); }
    trig.setAttribute("opacity", ramp(t, 0.45, 3.5));
    ins.setAttribute("opacity", ramp(t, 0.6, 3.5));
  } };
});

step("Scene 4: plans are written recursively: a day plan decomposes into hours, then minutes.", "Planning & reacting: recursive decomposition of agendas", function (g) {
  TX(g, 480, 54, "Recursive Planning", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "An agenda becomes hourly blocks, then minute-level actions; plans can be revised mid-day", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var top = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 120, width: 300, height: 50, rx: 8, fill: C.teal, opacity: 0.18 }, top);
  S("rect", { x: 330, y: 120, width: 300, height: 50, rx: 8, fill: "none", stroke: C.teal }, top);
  TX(top, 480, 151, "Day: campaign for election", { "font-size": "17px", "fill": C.teal, "text-anchor": "middle", "font-weight": 700 });
  var mids = ["9-12: prep flyers", "13-17: talk to students", "18-21: hold party"];
  var m = [];
  for (var i = 0; i < 3; i++) {
    var x0 = 170 + i * 250;
    mkArrow(g, 480, 170, x0 + 90, 210, C.line);
    var b = S("g", { opacity: 0 }, g);
    S("rect", { x: x0, y: 210, width: 190, height: 46, rx: 8, fill: C.line }, b);
    TX(b, x0 + 95, 239, mids[i], { "font-size": "14px", "fill": C.ink, "text-anchor": "middle" });
    m.push(b);
  }
  var leaves = ["print flyers", "knock on doors", "set up snacks"];
  var lf = [];
  for (var j = 0; j < 3; j++) {
    var x1 = 170 + j * 250;
    mkArrow(g, x1 + 95, 256, x1 + 95, 296, C.line);
    var c2 = S("g", { opacity: 0 }, g);
    S("rect", { x: x1, y: 296, width: 190, height: 42, rx: 8, fill: "none", stroke: C.blue }, c2);
    TX(c2, x1 + 95, 323, "e.g. " + leaves[j], { "font-size": "14px", "fill": C.blue, "text-anchor": "middle" });
    mkArrow(g, x1 + 95, 338, x1 + 95, 372, C.line);
    var d2 = S("g", { opacity: 0 }, g);
    S("rect", { x: x1, y: 372, width: 190, height: 42, rx: 8, fill: "none", stroke: C.blue }, d2);
    TX(d2, x1 + 95, 399, "minute actions...", { "font-size": "14px", "fill": C.dim, "text-anchor": "middle" });
    lf.push(c2); lf.push(d2);
  }
  TX(g, 480, 452, "Structure illustrative of the recursion described in the paper.", { "font-size": "14px", "fill": C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    top.setAttribute("opacity", ramp(t, 0.05, 4));
    for (var i = 0; i < m.length; i++) { m[i].setAttribute("opacity", ramp(t, 0.25, 3.6)); }
    for (var j = 0; j < lf.length; j++) { lf[j].setAttribute("opacity", ramp(t, 0.5 + (j % 2) * 0.12, 3.6)); }
  } };
});

step("Scene 5: one agent's party invitation spreads by word of mouth to more than half the town.", "Social beliefs: diffusion of a single party invitation", function (g) {
  TX(g, 480, 54, "Word-of-Mouth Diffusion", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "Of 25 agents: 4% know about the party early, 52% by the end of the day", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var pts = [];
  for (var i = 0; i < 25; i++) {
    var cx = 120 + (i % 5) * 60, cy = 140 + Math.floor(i / 5) * 62;
    pts.push({ x: cx, y: cy });
  }
  var order = [0, 6, 12, 2, 18, 9, 3, 21, 14, 5, 24, 10, 7, 16, 1, 20, 11, 19, 4, 23, 8, 13, 17, 15, 22];
  var dots = [], edges = [];
  var edgePairs = [[0, 6], [0, 2], [6, 12], [2, 9], [9, 5], [12, 21], [18, 9], [14, 5], [24, 10], [7, 16], [1, 20], [11, 19], [4, 23], [8, 13], [17, 15], [22, 4], [16, 22], [3, 18]];
  for (var e = 0; e < edgePairs.length; e++) {
    var a = pts[edgePairs[e][0]], b2 = pts[edgePairs[e][1]];
    edges.push(S("line", { x1: a.x, y1: a.y, x2: b2.x, y2: b2.y, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
  }
  for (var k = 0; k < 25; k++) {
    dots.push(S("circle", { cx: pts[k].x, cy: pts[k].y, r: 9, fill: C.dim, opacity: 0 }, g));
  }
  var stat1 = TX(g, 660, 200, "aware agents: 1 / 25  (4%)", { "font-size": "18px", "fill": C.orange, "font-weight": 700 });
  var stat2 = TX(g, 660, 236, "aware agents: 13 / 25  (52%)", { "font-size": "18px", "fill": C.teal, "font-weight": 700, opacity: 0 });
  var den = TX(g, 660, 300, "social network density:", { "font-size": "16px", "fill": C.sub });
  var den2 = TX(g, 660, 330, "0.167 early  ->  0.74 late", { "font-size": "18px", "fill": C.ink, "font-weight": 700 });
  TX(g, 660, 390, "Conversations only spread it further;", { "font-size": "14px", "fill": C.dim });
  TX(g, 660, 412, "the invitation itself seeds the first 1.", { "font-size": "14px", "fill": C.dim });
  return { update: function (t) {
    for (var e = 0; e < edges.length; e++) {
      edges[e].setAttribute("opacity", ramp(t, 0.05, 3) * 0.9);
    }
    var lit = Math.floor(ease(clamp(t * 1.3, 0, 1)) * 25);
    for (var k = 0; k < 25; k++) {
      if (k < 25) {
        dots[k].setAttribute("opacity", ramp(t, 0.12, 4));
        var on = order.indexOf(k) < lit;
        dots[k].setAttribute("fill", on ? C.teal : C.dim);
      }
    }
    stat1.setAttribute("opacity", ramp(t, 0.3, 3));
    stat2.setAttribute("opacity", ramp(t, 0.55, 3));
    den.setAttribute("opacity", ramp(t, 0.6, 3));
    den2.setAttribute("opacity", ramp(t, 0.65, 3));
  } };
});

step("Scene 6: headline - human evaluators rank the full architecture most believable.", "TrueSkill ratings: full architecture 29.89 beats ablations and human role-play", function (g) {
  TX(g, 480, 54, "Believability: TrueSkill Ratings", { "font-size": "33px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 84, "Higher = rated more believable by human evaluators (mean skill)", { "font-size": "17px", "fill": C.sub, "text-anchor": "middle" });
  var data = [
    { n: "full architecture", v: 29.89, c: C.teal },
    { n: "no reflection", v: 26.88, c: C.blue },
    { n: "no reflection, no planning", v: 25.64, c: C.blue },
    { n: "human crowdworker", v: 22.95, c: C.orange },
    { n: "ablated prior work", v: 21.21, c: C.red }
  ];
  var base = 430, maxH = 250, maxV = 32, w = 110, gap = 60;
  for (var gl = 0; gl <= 4; gl++) {
    var gy = base - (gl / 4) * maxH;
    S("line", { x1: 90, y1: gy, x2: 900, y2: gy, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 84, gy + 5, String(gl * 8), { "font-size": "13px", "fill": C.dim, "text-anchor": "end" });
  }
  var bars = [];
  for (var i = 0; i < data.length; i++) {
    var x = 110 + i * (w + gap);
    var r = S("rect", { x: x, y: base, width: w, height: 0, rx: 4, fill: data[i].c }, g);
    var vt = TX(g, x + w / 2, base - 10, String(data[i].v), { "font-size": "16px", "fill": C.ink, "text-anchor": "middle", "font-weight": 700 });
    var lb = TX(g, x + w / 2, base + 22, data[i].n, { "font-size": "13px", "fill": C.sub, "text-anchor": "middle" });
    bars.push({ r: r, vt: vt, d: data[i] });
  }
  S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.dim, "stroke-width": 2 }, g);
  TX(g, 90, 480, "Full system vs prior work: Cohen's d = 8.16. Full-system sigma = 0.72.", { "font-size": "14px", "fill": C.dim });
  return { update: function (t) {
    for (var i = 0; i < bars.length; i++) {
      var p = ease(clamp((t - 0.08 - i * 0.1) * 1.8, 0, 1));
      var h = (bars[i].d.v / maxV) * maxH * p;
      bars[i].r.setAttribute("y", base - h);
      bars[i].r.setAttribute("height", h);
      bars[i].vt.setAttribute("y", base - h - 8);
      bars[i].vt.setAttribute("opacity", p);
    }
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