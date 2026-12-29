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

// ---- Scene 1: caption template with placeholders ----
step("1. Caption templates define the classes", "174 templates with noun placeholders", function (g) {
  TX(g, 40, 54, "Crowd acting: templates first", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "Instead of labeling found footage, workers ACT OUT templated sentences.", {"font-size":"16px", fill:C.sub});
  var cg = S("g", {opacity:0}, g);
  var box = S("rect", {x:180, y:150, width:600, height:70, rx:12, fill:"#131a22", stroke:C.teal, "stroke-width":2}, cg);
  TX(cg, 480, 192, "Picking ", {"font-size":"24px","font-weight":700, fill:C.ink, "text-anchor":"end"});
  var ph = S("rect", {x:484, y:158, width:156, height:54, rx:8, fill:"#0e2a22", stroke:C.teal, "stroke-dasharray":"6 4"}, cg);
  TX(cg, 562, 192, "[something]", {"font-size":"20px","font-weight":700, fill:C.teal, "text-anchor":"middle"});
  TX(cg, 650, 192, " up", {"font-size":"24px","font-weight":700, fill:C.ink});
  TX(cg, 480, 262, "The placeholder is a blank for the worker to fill with any object.", {"font-size":"15px", fill:C.sub, "text-anchor":"middle"});
  var l1 = TX(cg, 480, 320, "Template:  " + "Dropping [something] into [something]", {"font-size":"17px", fill:C.orange, "text-anchor":"middle"});
  var l2 = TX(cg, 480, 352, "Template:  " + "Pushing [something] off the table", {"font-size":"17px", fill:C.orange, "text-anchor":"middle"});
  var l3 = TX(cg, 480, 384, "... 174 templates total", {"font-size":"15px", fill:C.dim, "text-anchor":"middle"});
  var n = S("g", {opacity:0}, cg);
  TX(n, 480, 440, "Worker sees only a batch of templates and picks one.", {"font-size":"15px", fill:C.sub, "text-anchor":"middle"});
  return {update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3));
    n.setAttribute("opacity", ramp(t, 0.42, 3.4));
  }};
});

// ---- Scene 2: worker acts and fills the placeholder ----
step("2. A worker records the action, object as placeholder", "Picking [something] up  ->  Picking a shoe up", function (g) {
  TX(g, 40, 54, "Record + fill", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "Each video is a 2-6 s webcam clip; the caption completes it.", {"font-size":"16px", fill:C.sub});
  var cg = S("g", {opacity:0}, g);
  // film strip
  var names = ["f1","f2","f3","f4","f5","f6"];
  var fr = [];
  for (var i = 0; i < 6; i++) {
    var x = 120 + i * 125;
    var r = S("rect", {x:x, y:150, width:110, height:80, rx:8, fill:"#131a22", stroke:C.line, "stroke-width":2}, cg);
    fr.push(r);
    TX(cg, x + 55, 196, i < 3 ? "hand..." : "shoe!", {"font-size":"14px", fill: i < 3 ? C.dim : C.teal, "text-anchor":"middle"});
  }
  var cap = S("g", {opacity:0}, cg);
  TX(cap, 480, 290, "Picking ", {"font-size":"26px","font-weight":700, fill:C.ink, "text-anchor":"end"});
  var chip = S("rect", {x:486, y:264, width:120, height:40, rx:8, fill:"#0e2a22", stroke:C.teal}, cap);
  TX(cap, 546, 290, "shoe", {"font-size":"24px","font-weight":800, fill:C.teal, "text-anchor":"middle"});
  TX(cap, 615, 290, " up", {"font-size":"26px","font-weight":700, fill:C.ink});
  var st = TX(cg, 480, 350, "23,137 distinct objects fill these blanks across the dataset.", {"font-size":"15px", fill:C.sub, "text-anchor":"middle", opacity:0});
  return {update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3));
    cap.setAttribute("opacity", ramp(t, 0.30, 3.2));
    st.setAttribute("opacity", ramp(t, 0.5, 3.4));
  }};
});

// ---- Scene 3: pretending pairs kill appearance shortcuts ----
step("3. Pretending pairs block shortcuts", "Same object, same start: only the outcome differs", function (g) {
  TX(g, 40, 54, "Contrast examples", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "Paired classes share objects and hand paths - appearance cannot win.", {"font-size":"16px", fill:C.sub});
  var cg = S("g", {opacity:0}, g);
  var top = S("g", {opacity:0}, cg);
  TX(top, 300, 170, "Putting [something] behind [something]", {"font-size":"18px","font-weight":700, fill:C.teal, "text-anchor":"middle"});
  var bot = S("g", {opacity:0}, cg);
  TX(bot, 300, 300, "Pretending to put [something] behind [something]", {"font-size":"18px","font-weight":700, fill:C.red, "text-anchor":"middle"});
  // mini hand-path glyphs
  var p1 = S("path", {d:"M 120 210 Q 220 150 300 220 L 470 220", stroke:C.teal, "stroke-width":3, fill:"none"}, top);
  var p2 = S("path", {d:"M 120 340 Q 220 280 300 330 L 330 330", stroke:C.red, "stroke-width":3, fill:"none", "stroke-dasharray":"8 6"}, bot);
  TX(top, 490, 226, "object goes behind", {"font-size":"14px", fill:C.sub});
  TX(bot, 490, 336, "hand stops, object stays", {"font-size":"14px", fill:C.sub});
  var warn = S("g", {opacity:0}, cg);
  var wb = S("rect", {x:165, y:390, width:630, height:52, rx:10, fill:"#2a1420", stroke:C.red}, warn);
  TX(warn, 480, 422, "Shortcut check: real vs pretending share object + start", {"font-size":"15px","font-weight":700, fill:C.red, "text-anchor":"middle"});
  return {update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3));
    top.setAttribute("opacity", ramp(t, 0.10, 3.2));
    bot.setAttribute("opacity", ramp(t, 0.30, 3.2));
    warn.setAttribute("opacity", ramp(t, 0.52, 3.4));
  }};
});

// ---- Scene 4: dataset stats ----
step("4. The dataset at a glance", "108,499 videos - 174 classes - avg 4.03 s", function (g) {
  TX(g, 40, 54, "Scale by crowdsourcing", {"font-size":"33px","font-weight":800, fill:C.ink});
  var cg = S("g", {opacity:0}, g);
  var stats = [
    ["108,499", "videos recorded", C.teal],
    ["174", "action classes", C.blue],
    ["4.03s", "avg duration", C.orange],
    ["620", "videos / class", C.violet]
  ];
  for (var i = 0; i < 4; i++) {
    var x = 120 + i * 200;
    var sg = S("g", {opacity:0}, cg);
    var b = S("rect", {x:x, y:140, width:170, height:150, rx:14, fill:"#131a22", stroke:C.line, "stroke-width":2}, sg);
    TX(sg, x + 85, 210, stats[i][0], {"font-size":"30px","font-weight":800, fill:stats[i][2], "text-anchor":"middle"});
    TX(sg, x + 85, 248, stats[i][1], {"font-size":"15px", fill:C.sub, "text-anchor":"middle"});
    sg.setAttribute("data-i", i);
  }
  var sgs = cg.childNodes;
  var note = TX(g, 480, 360, "1,133 crowd workers - worker-disjoint 8:1:1 train/val/test splits", {"font-size":"16px", fill:C.sub, "text-anchor":"middle"});
  note.setAttribute("opacity", 0);
  var note2 = TX(g, 480, 396, "Recorded for training: no scraping biases, no fixed object vocabulary.", {"font-size":"15px", fill:C.dim, "text-anchor":"middle"});
  note2.setAttribute("opacity", 0);
  return {update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3));
    for (var j = 0; j < sgs.length; j++) {
      var el = sgs[j];
      if (el.tagName === "g") { el.setAttribute("opacity", ramp(t, 0.10 + j * 0.09, 3.4)); }
    }
    note.setAttribute("opacity", ramp(t, 0.48, 3.4));
    note2.setAttribute("opacity", ramp(t, 0.56, 3.4));
  }};
});

// ---- Scene 5: Table 4 error bars (headline result) ----
step("5. Baselines: even the best model errs often", "Table 4: top-1 error rates on three subsets", function (g) {
  TX(g, 40, 54, "How hard is it? Very.", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "Top-1 error (%) - lower is better (Table 4).", {"font-size":"16px", fill:C.sub});
  var cg = S("g", {opacity:0}, g);
  var baseY = 440, maxH = 260, maxV = 100;
  var bars = [
    ["2D CNN", 76.5, 88.0, 0],
    ["Pre-2D", 54.7, 79.2, 0],
    ["Pre-2D+LSTM", 52.3, 77.8, 0],
    ["3D CNN", 58.1, 70.3, 0],
    ["Pre-3D", 47.5, 66.2, 88.5],
    ["2D+3D", 44.9, 63.8, 0]
  ];
  // axis
  S("line", {x1:110, y1:baseY, x2:930, y2:baseY, stroke:C.line, "stroke-width":2}, cg);
  var b10 = [], b40 = [], b174 = [], labs = [];
  for (var i = 0; i < bars.length; i++) {
    var x0 = 130 + i * 132;
    var v10 = bars[i][1], v40 = bars[i][2], v174 = bars[i][3];
    var r1 = S("rect", {x:x0, y:baseY, width:34, height:0, fill:C.blue}, cg);
    var r2 = S("rect", {x:x0+38, y:baseY, width:34, height:0, fill:C.teal}, cg);
    var r3 = v174 > 0 ? S("rect", {x:x0+76, y:baseY, width:34, height:0, fill:C.orange}, cg) : null;
    var t1 = TX(cg, x0+17, baseY-6, v10.toFixed(1), {"font-size":"12px", fill:C.blue, "text-anchor":"middle"});
    var t2 = TX(cg, x0+55, baseY-6, v40.toFixed(1), {"font-size":"12px", fill:C.teal, "text-anchor":"middle"});
    var t3 = r3 ? TX(cg, x0+93, baseY-6, v174.toFixed(1), {"font-size":"12px", fill:C.orange, "text-anchor":"middle"}) : null;
    labs.push(TX(cg, x0+52, baseY+22, bars[i][0], {"font-size":"13px", fill:C.sub, "text-anchor":"middle"}));
    b10.push([r1,t1]); b40.push([r2,t2]); b174.push(r3 ? [r3,t3] : null);
  }
  var leg = S("g", {opacity:0}, cg);
  S("rect", {x:130, y:110, width:14, height:14, fill:C.blue}, leg);
  TX(leg, 150, 122, "10 classes", {"font-size":"14px", fill:C.sub});
  S("rect", {x:260, y:110, width:14, height:14, fill:C.teal}, leg);
  TX(leg, 280, 122, "40 classes", {"font-size":"14px", fill:C.sub});
  S("rect", {x:400, y:110, width:14, height:14, fill:C.orange}, leg);
  TX(leg, 420, 122, "174 classes", {"font-size":"14px", fill:C.sub});
  var star = TX(cg, 480, 490, "Best: 44.9% error on just 10 classes - motion understanding is wide open.", {"font-size":"16px","font-weight":700, fill:C.teal, "text-anchor":"middle"});
  star.setAttribute("opacity", 0);
  return {update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3));
    leg.setAttribute("opacity", ramp(t, 0.10, 3.2));
    star.setAttribute("opacity", ramp(t, 0.62, 3.2));
    for (var i = 0; i < bars.length; i++) {
      var p = ease(clamp((t - 0.08 - i*0.07) * 2.2, 0, 1));
      var h10 = maxH * bars[i][1] / maxV, h40 = maxH * bars[i][2] / maxV, h174 = bars[i][3] ? maxH * bars[i][3] / maxV : 0;
      b10[i][0].setAttribute("y", baseY - h10 * p); b10[i][0].setAttribute("height", h10 * p);
      b10[i][1].setAttribute("y", baseY - h10 * p - 6); b10[i][1].setAttribute("opacity", p);
      b40[i][0].setAttribute("y", baseY - h40 * p); b40[i][0].setAttribute("height", h40 * p);
      b40[i][1].setAttribute("y", baseY - h40 * p - 6); b40[i][1].setAttribute("opacity", p);
      if (b174[i]) { b174[i][0].setAttribute("y", baseY - h174 * p); b174[i][0].setAttribute("height", h174 * p); b174[i][1].setAttribute("y", baseY - h174 * p - 6); b174[i][1].setAttribute("opacity", p); }
    }
  }};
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