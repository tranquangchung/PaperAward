(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: (attrs && attrs.fill) || "#eef3f8" };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { return t * t * (3 - 2 * t); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
          teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.dim, "stroke-width": 2 }, g);
  var ang = Math.atan2(y1 - y0, x1 - x0);
  var s = 9;
  S("polygon", {
    points: [x1, y1, x1 - s * Math.cos(ang - 0.4), y1 - s * Math.sin(ang - 0.4),
             x1 - s * Math.cos(ang + 0.4), y1 - s * Math.sin(ang + 0.4)].join(","),
    fill: col || C.dim
  }, g);
}
function fa(el, a, b, t) { el.setAttribute("opacity", ease(clamp((t - a) / (b - a), 0, 1)).toFixed(3)); }
function makeCounters(parent, defs) {
  var vals = defs.map(function (d) {
    var vt = TX(parent, d.x, 442, "", { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: d.c || C.ink });
    var lt = TX(parent, d.x, 468, d.label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    return { vt: vt, lt: lt };
  });
  return { set: function (vs) { vals.forEach(function (v, i) { v.vt.textContent = vs[i]; }); } };
}
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

// ---- Scene 1: frozen LLM plans in prose, not executable ----
step("A frozen LLM plans in prose — but the simulator cannot run it",
     "Vanilla GPT-3 175B: plans score 77.86 semantic correctness yet only 7.79% are executable (Table 1).",
     function (g) {
  TX(g, 40, 130, "Task: \"Get Glass of Milk\"", { "font-size": 19, "font-weight": 700, fill: C.ink });
  var box = S("rect", { x: 40, y: 148, width: 400, height: 196, rx: 10, fill: "#121a23", stroke: C.line }, g);
  TX(g, 60, 180, "Vanilla plan (free-form text)", { "font-size": 15, fill: C.sub });
  var lines = ["1. Go to the kitchen and open the fridge",
               "2. Grab a glass from the fridge",
               "3. Pour some milk into the glass",
               "4. Close the fridge, put the glass down"];
  var ls = lines.map(function (s, i) { return TX(g, 60, 212 + i * 30, s, { "font-size": 14, fill: C.ink }); });
  var box2 = S("rect", { x: 480, y: 148, width: 440, height: 196, rx: 10, fill: "#121a23", stroke: C.line }, g);
  TX(g, 500, 180, "VirtualHome accepts only admissible actions", { "font-size": 15, fill: C.sub });
  var acts = ["GoTo kitchen", "Open fridge", "Grasp glass", "Close fridge"];
  acts.forEach(function (s, i) { TX(g, 500, 212 + i * 30, s, { "font-size": 14, fill: C.dim }); });
  var verdict = TX(g, 500, 336, "4 free-form steps  ->  0 parse  ->  plan fails", { "font-size": 15, "font-weight": 700, fill: C.red });
  mkArrow(g, 445, 246, 476, 246, C.dim);
  var note = TX(g, 40, 386, "Plans read like humans wrote them — the gap is the interface, not the knowledge.", { "font-size": 15, fill: C.sub });
  fa(box, 0, 0.3, 0); fa(box2, 0.15, 0.45, 0);
  ls.forEach(function (el, i) { fa(el, 0.25 + i * 0.1, 0.4 + i * 0.1, 0); });
  fa(verdict, 0.7, 0.9, 0); fa(note, 0.85, 1, 0);
  return { update: function (t) {
    fa(box, 0, 0.3, t); fa(box2, 0.15, 0.45, t);
    ls.forEach(function (el, i) { fa(el, 0.25 + i * 0.1, 0.4 + i * 0.1, t); });
    fa(verdict, 0.7, 0.9, t); fa(note, 0.85, 1, t);
  } };
});

// ---- Scene 2: translate each step by embedding similarity ----
step("Translate each step: a frozen sentence-LM ranks admissible actions",
     "Nearest admissible action by cosine similarity of embeddings — 47,522 candidates scored per step.",
     function (g) {
  TX(g, 40, 128, "Plan step \"Grab glass\"  ->  embedding f(a-hat)", { "font-size": 18, "font-weight": 700 });
  var rows = [
    { s: "Grasp glass", v: 0.93, c: C.teal },
    { s: "Grab glass bottle", v: 0.71, c: C.blue },
    { s: "Move glass", v: 0.55, c: C.dim },
    { s: "Take glass of water", v: 0.44, c: C.dim }
  ];
  var bars = rows.map(function (r, i) {
    var y = 170 + i * 52;
    var grp = S("g", {}, g);
    TX(grp, 40, y + 20, r.s, { "font-size": 15, fill: r.c === C.dim ? C.sub : C.ink });
    var w = ease(1) * r.v * 480;
    var rect = S("rect", { x: 290, y: y, width: 0, height: 26, rx: 5, fill: r.c, opacity: r.c === C.dim ? 0.5 : 0.9 }, grp);
    var vt = TX(grp, 290 + r.v * 480 + 12, y + 19, r.v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: r.c === C.dim ? C.sub : r.c });
    return { rect: rect, vt: vt, grp: grp, v: r.v };
  });
  var win = S("g", {}, g);
  TX(win, 40, 400, "Winner: \"Grasp glass\" — admissible, pre/post-conditions satisfiable in the kitchen.", { "font-size": 15, "font-weight": 700, fill: C.teal });
  mkArrow(g, 262, 183, 262, 205, C.dim);
  S("rect", { x: 288, y: 168, width: 486, height: 30, rx: 5, fill: "none", stroke: C.teal, "stroke-dasharray": "4 3", opacity: 0 }, g).setAttribute("class", "hl");
  var hl = g.querySelector ? g.lastChild : null;
  return { update: function (t) {
    bars.forEach(function (b, i) {
      var p = ease(clamp((t - 0.15 - i * 0.12) * 4, 0, 1));
      b.rect.setAttribute("width", (p * b.v * 480).toFixed(1));
      b.vt.setAttribute("opacity", p.toFixed(2));
    });
    if (hl) fa(hl, 0.65, 0.85, t);
    win.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)).toFixed(3));
  } };
});

// ---- Scene 3: interleave — append translated action, re-prompt, correct ----
step("Append each committed action and re-prompt: trajectory correction",
     "The LM conditions on grounded state, so it skips repeated or done steps instead of replaying them.",
     function (g) {
  var b1 = S("rect", { x: 40, y: 130, width: 380, height: 120, rx: 10, fill: "#121a23", stroke: C.line }, g);
  TX(g, 60, 160, "Planning LM (frozen, GPT-3 175B)", { "font-size": 15, "font-weight": 700, fill: C.blue });
  var plm = TX(g, 60, 190, "next step from prompt so far...", { "font-size": 14, fill: C.sub });
  var b2 = S("rect", { x: 540, y: 130, width: 380, height: 120, rx: 10, fill: "#121a23", stroke: C.line }, g);
  TX(g, 560, 160, "Sentence LM (frozen, SRoBERTa 325M)", { "font-size": 15, "font-weight": 700, fill: C.violet });
  var slm = TX(g, 560, 190, "rank 47,522 admissible actions", { "font-size": 14, fill: C.sub });
  var aR = mkArrow(g, 424, 170, 536, 170, C.blue);
  var aL = mkArrow(g, 536, 210, 424, 210, C.violet);
  TX(g, 436, 160, "step text", { "font-size": 13, fill: C.dim });
  TX(g, 436, 232, "admissible", { "font-size": 13, fill: C.dim });
  var pr = S("rect", { x: 40, y: 290, width: 880, height: 96, rx: 10, fill: "#121a23", stroke: C.line }, g);
  TX(g, 60, 318, "Prompt grows step by step:", { "font-size": 14, fill: C.sub });
  var p1 = TX(g, 60, 348, "\"GoTo kitchen\"  +  \"Open fridge\"", { "font-size": 15, fill: C.teal });
  var p2 = TX(g, 430, 348, "->  \"Grasp glass\"  +  LM continues: \"Now close fridge\"", { "font-size": 15, fill: C.ink });
  var note = TX(g, 40, 412, "Translation: Codex 12B executability 18.07 -> 78.57;  GPT-3 175B: 7.79 -> 73.05 (Table 1)", { "font-size": 15, fill: C.sub });
  return { update: function (t) {
    fa(b1, 0, 0.25, t); fa(b2, 0.1, 0.35, t); fa(plm, 0.2, 0.4, t); fa(slm, 0.2, 0.4, t);
    aR.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(3));
    aL.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)).toFixed(3));
    fa(pr, 0.55, 0.7, t); fa(p1, 0.6, 0.75, t); fa(p2, 0.75, 0.9, t); fa(note, 0.88, 1, t);
  } };
});

// ---- Scene 4: executability jump, no training ----
step("No fine-tuning: translation alone lifts executability up to tenfold",
     "Both LMs stay frozen; only the interface between plan and environment changes (Table 1).",
     function (g) {
  var base = 390, scale = 2.9; // 100% -> 290px
  var defs = [
    { x: 140, lab: "GPT-3 175B", v: 7.79, c: C.dim, t: 73.05 },
    { x: 540, lab: "Codex 12B", v: 18.07, c: C.dim, t: 78.57 }
  ];
  defs.forEach(function (d) {
    TX(g, d.x + 45, base + 26, d.lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
  });
  var parts = defs.map(function (d) {
    var rv = S("rect", { x: d.x, y: base, width: 90, height: 0, rx: 5, fill: d.c }, g);
    var rt = S("rect", { x: d.x + 95, y: base, width: 90, height: 0, rx: 5, fill: C.teal }, g);
    var lv = TX(g, d.x + 45, base - 8, d.v.toFixed(2) + "%", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.sub });
    var lt = TX(g, d.x + 140, base - 8, d.t.toFixed(2) + "%", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
    return { d: d, rv: rv, rt: rt, lv: lv, lt: lt };
  });
  var leg1 = TX(g, 60, 130, "Vanilla (red-free, grey): plan not executable", { "font-size": 15, fill: C.sub });
  var leg2 = TX(g, 60, 156, "Translated (teal): plan runs in VirtualHome", { "font-size": 15, fill: C.teal });
  S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  return { update: function (t) {
    fa(leg1, 0, 0.2, t); fa(leg2, 0.05, 0.25, t);
    parts.forEach(function (p, i) {
      var pv = ease(clamp((t - 0.2 - i * 0.15) * 3, 0, 1));
      var pt = ease(clamp((t - 0.4 - i * 0.15) * 3, 0, 1));
      p.rv.setAttribute("height", (pv * p.d.v * scale).toFixed(1));
      p.rv.setAttribute("y", (base - pv * p.d.v * scale).toFixed(1));
      p.rt.setAttribute("height", (pt * p.d.t * scale).toFixed(1));
      p.rt.setAttribute("y", (base - pt * p.d.t * scale).toFixed(1));
      p.lv.setAttribute("y", (base - pv * p.d.v * scale - 8).toFixed(1));
      p.lt.setAttribute("y", (base - pt * p.d.t * scale - 8).toFixed(1));
      p.lt.setAttribute("opacity", pt.toFixed(2));
    });
  } };
});

// ---- Scene 5 (headline): executable AND correct ----
step("Plans that are both executable and correct: about 5x more",
     "% of plans executable AND correct (Figure 4); human-level reference 65.91% correct overall.",
     function (g) {
  var cnt = makeCounters(g, [
    { x: 200, c: C.teal, label: "Translated GPT-3 175B" },
    { x: 480, c: C.blue, label: "Translated Codex 12B" },
    { x: 760, c: C.dim, label: "Vanilla GPT-3 175B" }
  ]);
  var base = 370, scale = 6.4; // 40% -> 256px
  var defs = [
    { x: 110, v: 35.23, c: C.teal }, { x: 250, v: 27.27, c: C.blue },
    { x: 390, v: 6.82, c: C.dim }, { x: 530, v: 4.55, c: C.dim },
    { x: 670, v: 1.14, c: C.dim }, { x: 810, v: 0.0, c: C.dim }
  ];
  var labs = ["Tr. GPT-3 175B", "Tr. Codex 12B", "V. GPT-3 175B", "V. Codex 12B", "V. GPT-2 1.5B", "V. GPT-2 0.1B"];
  S("line", { x1: 80, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  var bars = defs.map(function (d, i) {
    var r = S("rect", { x: d.x, y: base, width: 74, height: 0, rx: 5, fill: d.c, opacity: d.v > 0 ? 0.92 : 0.35 }, g);
    TX(g, d.x + 37, base + 22, labs[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var vt = TX(g, d.x + 37, base - 8, d.v.toFixed(2) + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: d.c === C.dim ? C.sub : C.ink });
    return { d: d, r: r, vt: vt };
  });
  return { update: function (t) {
    bars.forEach(function (b, i) {
      var p = ease(clamp((t - 0.15 - i * 0.09) * 3, 0, 1));
      b.r.setAttribute("height", (p * b.d.v * scale).toFixed(1));
      b.r.setAttribute("y", (base - p * b.d.v * scale).toFixed(1));
      b.vt.setAttribute("y", (base - p * b.d.v * scale - 8).toFixed(1));
      b.vt.setAttribute("opacity", p.toFixed(2));
    });
    var q = ease(clamp((t - 0.75) * 4, 0, 1));
    cnt.set([ (35.23 * q).toFixed(2) + "%", (27.27 * q).toFixed(2) + "%", (6.82 * q).toFixed(2) + "%" ]);
  } };
});

// ---- mount ----
var DUR = 2600, HOLD = 500;
function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  var root = document.createElement("div");
  root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "LLMs as Zero-Shot Planners", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Huang et al., ICML 2022 — grounding frozen LLM plans in VirtualHome", { "font-size": 17, fill: C.sub });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
  var scenes = STEPS.map(function (st) {
    var g = S("g", { opacity: 0 }, svg);
    var api = st.build(g);
    return { g: g, api: api, caption: st.caption, footer: st.footer };
  });
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
  var btn = function (txt) {
    var b = document.createElement("button");
    b.textContent = txt;
    b.style.cssText = "background:#182029;color:#eef3f8;border:1px solid #2b3644;border-radius:8px;padding:5px 12px;cursor:pointer;font-size:14px;";
    return b;
  };
  var prev = btn("Prev"), play = btn("Pause"), next = btn("Next");
  var cap = document.createElement("span");
  cap.style.cssText = "font-size:14px;color:#9aa8b6;flex:1;";
  var ind = document.createElement("span");
  ind.style.cssText = "font-size:13px;color:#66737f;";
  ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next); ctl.appendChild(cap); ctl.appendChild(ind);
  root.appendChild(ctl);
  el.appendChild(root);
  var idx = 0, t = 0, playing = true, raf = 0, last = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  function render() {
    scenes.forEach(function (s, i) { s.g.setAttribute("opacity", i === idx ? 1 : 0); });
    scenes[idx].api.update(clamp(t, 0, 1));
    cap.textContent = scenes[idx].caption;
    footerTx.textContent = scenes[idx].footer;
    ind.textContent = (idx + 1) + " / " + scenes.length;
    play.textContent = playing ? "Pause" : "Play";
  }
  function tick(ts) {
    if (!last) last = ts;
    var dt = ts - last; last = ts;
    if (playing) {
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    raf = requestAnimationFrame(tick);
  }
  prev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
  next.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); };
  play.onclick = function () { playing = !playing; last = 0; render(); };
  render();
  raf = requestAnimationFrame(tick);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); root.innerHTML = ""; };
  return { destroy: el._pwaDestroy };
}
window.PaperAnim = { mount: mount };
})();