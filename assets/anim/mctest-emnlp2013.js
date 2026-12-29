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

step("Every story set is original fiction of 150-300 words with four four-choice questions.", "Table 3: MC160 stories average 204 words; questions 8.0 words; answers 3.4 words.", function (g) {
  TX(g, 40, 54, "The task: a story, then four questions", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Workers wrote original fiction for grade-schoolers - then tested each other on it.", { "font-size": "17px", fill: C.sub });
  var card = S("rect", { x: 60, y: 116, width: 340, height: 288, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var hdr = TX(g, 84, 150, "Story - original fiction", { "font-size": "18px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var lines = [], i;
  for (i = 0; i < 7; i++) lines.push(S("rect", { x: 84, y: 172 + i * 24, width: i === 6 ? 180 : 292, height: 8, rx: 4, fill: "#1e2937", opacity: 0 }, g));
  var cap = TX(g, 84, 380, "150-300 words · written for grade-schoolers", { "font-size": "13px", fill: C.dim, opacity: 0 });
  var qs = [["Q1  Who went to the pond?", "a. James   b. Mom   c. Sam   d. the dog", false],
            ["Q2  What day was the race?", "a. Monday   b. Tuesday   c. Friday   d. Sunday", false],
            ["Q3  Why was the turtle late?", "a. Rain   b. A lost key   c. A storm   d. All of these", true],
            ["Q4  How did the day end?", "a. A nap   b. A party   c. A bus ride   d. A storm", false]];
  var qcards = [], qtxt = [], qsub = [];
  for (i = 0; i < 4; i++) {
    qcards.push(S("rect", { x: 440, y: 116 + i * 72, width: 468, height: 60, rx: 8, fill: "#141b23", stroke: qs[i][2] ? C.orange : C.line, "stroke-width": 1.2, opacity: 0 }, g));
    qtxt.push(TX(g, 460, 140 + i * 72, qs[i][0], { "font-size": "16px", "font-weight": 700, fill: C.ink, opacity: 0 }));
    qsub.push(TX(g, 460, 162 + i * 72, qs[i][1], { "font-size": "14px", fill: C.sub, opacity: 0 }));
  }
  var tag = TX(g, 892, 140 + 2 * 72, "2+ sentences", { "font-size": "12px", "font-weight": 700, fill: C.orange, "text-anchor": "end", opacity: 0 });
  var stats = TX(g, 480, 448, "≈204 words per story · 8.0 per question · 3.4 per answer · about half need 2+ sentences", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var p0 = ramp(t, 0.02, 2.6);
    card.setAttribute("opacity", p0); hdr.setAttribute("opacity", p0);
    lines.forEach(function (l, j) { l.setAttribute("opacity", clamp(ramp(t, 0.08 + j * 0.04, 3) * 1.5, 0, 1)); });
    cap.setAttribute("opacity", ramp(t, 0.4, 3));
    qcards.forEach(function (c, j) {
      var p = clamp(ramp(t, 0.2 + j * 0.12, 2.2) * 1.5, 0, 1);
      c.setAttribute("opacity", p); qtxt[j].setAttribute("opacity", p); qsub[j].setAttribute("opacity", p);
    });
    tag.setAttribute("opacity", ramp(t, 0.62, 3));
    stats.setAttribute("opacity", ramp(t, 0.78, 4.5));
  } };
});

step("A 20-sentence grammar screen (half erroneous) filters writers before they can submit.", "Table 1: quality 3.2 → 4.3 (p<0.05); animal stories 73% → 30% (p<0.01).", function (g) {
  TX(g, 40, 54, "A grammar test filtered the writers", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Writers answer 20 sentences - half with errors - before their stories count.", { "font-size": "17px", fill: C.sub });
  var groups = [["No grammar test", 150, [["quality (1-5)", 3.2 / 5, "3.2", C.teal], ["animal stories", 0.73, "73%", C.red]]],
                ["With grammar test", 316, [["quality (1-5)", 4.3 / 5, "4.3", C.teal], ["animal stories", 0.30, "30%", C.red]]]];
  var labs = [], bars = [], vals = [], gh = [], i, j;
  for (i = 0; i < 2; i++) {
    gh.push(TX(g, 214, groups[i][1] - 14, groups[i][0], { "font-size": "18px", "font-weight": 700, fill: C.ink, opacity: 0 }));
    for (j = 0; j < 2; j++) {
      labs.push(TX(g, 200, groups[i][1] + j * 52 + 20, groups[i][2][j][0], { "font-size": "15px", fill: C.sub, "text-anchor": "end", opacity: 0 }));
      bars.push(S("rect", { x: 214, y: groups[i][1] + j * 52, width: 0, height: 28, rx: 4, fill: groups[i][2][j][3], opacity: 0 }, g));
      vals.push(TX(g, 224, groups[i][1] + j * 52 + 20, groups[i][2][j][2], { "font-size": "14px", "font-weight": 700, fill: C.ink, opacity: 0 }));
    }
  }
  var note = TX(g, 480, 452, "Story quality rises 3.2 → 4.3 while animal-plot stories drop from 73% to 30% (Table 1).", { "font-size": "16px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var frac = [3.2 / 5, 0.73, 4.3 / 5, 0.30];
  return { update: function (t) {
    for (var k = 0; k < 4; k++) {
      var p = clamp(ramp(t, 0.05 + k * 0.1, 2.2) * 1.6, 0, 1);
      labs[k].setAttribute("opacity", p); bars[k].setAttribute("opacity", p); vals[k].setAttribute("opacity", p);
      var w = 460 * frac[k] * p;
      bars[k].setAttribute("width", w);
      vals[k].setAttribute("x", 224 + w);
    }
    gh[0].setAttribute("opacity", ramp(t, 0.03, 3));
    gh[1].setAttribute("opacity", ramp(t, 0.25, 3));
    note.setAttribute("opacity", ramp(t, 0.72, 3.6));
  } };
});
step("Automatic checks police vocabulary, distractor echo, and creativity on every set.", "Vocabulary list: ~8,000 words for 7-year-olds; accepted sets used 3.9 of 15 creativity terms.", function (g) {
  TX(g, 40, 54, "Cheap automatic checks, run on every set", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Three screens catch the failure modes seen in raw crowd writing.", { "font-size": "17px", fill: C.sub });
  var tiles = [["Vocabulary", ["Every word is checked against an", "~8,000-word list for 7-year-olds", "(Kuperman et al. 2012);", "capitalized words are skipped"], C.blue],
               ["Distractor echo", ["Wrong answers must echo about", "half the story's non-stopwords,", "so distractors come from the", "story itself, not from elsewhere"], C.violet],
               ["Creativity", ["15 creativity terms are tracked", "per question set;", "accepted sets averaged 3.9", "of the 15 terms used"], C.teal]];
  var boxes = [], heads = [], body = [], i, j;
  for (i = 0; i < 3; i++) {
    var x = 54 + i * 296;
    boxes.push(S("rect", { x: x, y: 130, width: 276, height: 230, rx: 10, fill: "#141b23", stroke: tiles[i][2], "stroke-width": 1.5, opacity: 0 }, g));
    heads.push(TX(g, x + 20, 172, tiles[i][0], { "font-size": "20px", "font-weight": 800, fill: tiles[i][2], opacity: 0 }));
    for (j = 0; j < 4; j++) body.push(TX(g, x + 20, 216 + j * 30, tiles[i][1][j], { "font-size": "14px", fill: C.ink, opacity: 0 }));
  }
  var note = TX(g, 480, 420, "MC160 adds manual curation on top; MC500 relies on these screens plus rated raters.", { "font-size": "15px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    for (var k = 0; k < 3; k++) {
      var p = clamp(ramp(t, 0.05 + k * 0.14, 2.2) * 1.5, 0, 1);
      boxes[k].setAttribute("opacity", p); heads[k].setAttribute("opacity", p);
      for (var j = 0; j < 4; j++) body[k * 4 + j].setAttribute("opacity", clamp(ramp(t, 0.12 + k * 0.14 + j * 0.04, 2.6) * 1.5, 0, 1));
    }
    note.setAttribute("opacity", ramp(t, 0.75, 4));
  } };
});

step("Ten raters judge each set; anyone under 80% accuracy is removed before curation.", "Figure 3: just 4.1% of raters fell below 80% - they supplied 4.2% of the judgments.", function (g) {
  TX(g, 40, 54, "Raters are accuracy-gated, not trusted", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Ten crowd raters per set, paid $0.15 per judgment, scored against known answers.", { "font-size": "17px", fill: C.sub });
  var hdr = TX(g, 80, 150, "10 raters per story set", { "font-size": "18px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var dots = [], i;
  for (i = 0; i < 10; i++) {
    var cx = 104 + (i % 5) * 74, cy = 200 + Math.floor(i / 5) * 92;
    dots.push(S("circle", { cx: cx, cy: cy, r: 24, fill: i === 7 ? "#3a1b26" : "#1b3a33", stroke: i === 7 ? C.red : C.teal, "stroke-width": 2, opacity: 0 }, g));
    dots.push(TX(g, cx, cy + 6, i === 7 ? "✗" : "✓", { "font-size": "18px", "font-weight": 700, fill: i === 7 ? C.red : C.teal, "text-anchor": "middle", opacity: 0 }));
  }
  var sub = TX(g, 252, 380, "below 80% accuracy → removed", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var panel = S("rect", { x: 520, y: 140, width: 388, height: 250, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
  var ph = TX(g, 548, 184, "Remove if accuracy < 80%", { "font-size": "20px", "font-weight": 800, fill: C.orange, opacity: 0 });
  var n1 = TX(g, 620, 268, "4.1%", { "font-size": "44px", "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var l1 = TX(g, 620, 296, "of raters removed", { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var n2 = TX(g, 812, 268, "4.2%", { "font-size": "44px", "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var l2 = TX(g, 812, 296, "of judgments dropped", { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var tail = TX(g, 714, 352, "Most crowd noise is concentrated in a few bad raters.", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    hdr.setAttribute("opacity", ramp(t, 0.02, 3));
    for (var j = 0; j < 10; j++) {
      var p = clamp(ramp(t, 0.06 + j * 0.05, 2.6) * 1.5, 0, 1);
      dots[j * 2].setAttribute("opacity", p); dots[j * 2 + 1].setAttribute("opacity", p);
    }
    sub.setAttribute("opacity", ramp(t, 0.62, 3));
    panel.setAttribute("opacity", ramp(t, 0.3, 2.4));
    ph.setAttribute("opacity", ramp(t, 0.36, 2.6));
    n1.setAttribute("opacity", ramp(t, 0.5, 2.6)); l1.setAttribute("opacity", ramp(t, 0.56, 2.6));
    n2.setAttribute("opacity", ramp(t, 0.6, 2.6)); l2.setAttribute("opacity", ramp(t, 0.66, 3));
    tail.setAttribute("opacity", ramp(t, 0.78, 4.6));
  } };
});
step("One expert day lifted MC160 from raw crowd output to a hand-curated benchmark.", "Table 2: curated MC160 grammar 1.84 vs 1.70 raw; human accuracy 97.7%.", function (g) {
  TX(g, 40, 54, "Light expert curation finished MC160", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "One person, one day: 40 stories and 29 questions spot-checked.", { "font-size": "17px", fill: C.sub });
  var lpanel = S("rect", { x: 60, y: 116, width: 400, height: 290, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
  var lhdr = TX(g, 84, 156, "Raw → curated scores", { "font-size": "18px", "font-weight": 800, fill: C.teal, opacity: 0 });
  var rows = [["Clarity", "1.63", "1.67"], ["Grammar", "1.70", "1.84"], ["Overall quality", "1.88", "1.91"], ["Human accuracy", "95.3%", "97.7%"]];
  var rowTx = [], i;
  for (i = 0; i < 4; i++) {
    rowTx.push(TX(g, 84, 208 + i * 48, rows[i][0] + "   " + rows[i][1] + "  →  ", { "font-size": "16px", fill: C.sub, opacity: 0 }));
    rowTx.push(TX(g, 436, 208 + i * 48, rows[i][2], { "font-size": "17px", "font-weight": 800, fill: C.teal, "text-anchor": "end", opacity: 0 }));
  }
  var rpanel = S("rect", { x: 500, y: 116, width: 400, height: 290, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
  var facts = [["66% of stories were corrected", C.ink], ["40 stories spot-checked - 2 removed", C.ink], ["29 questions fixed: 5 wording,", C.ink], ["8 answers, 2 both, 6 story, 8 fine", C.sub], ["Spammer caught: 1,056 answers at 29%", C.red]];
  var factTx = [];
  for (i = 0; i < 5; i++) factTx.push(TX(g, 524, 172 + i * 44, facts[i][0], { "font-size": i === 4 ? "16px" : "16px", fill: facts[i][1], opacity: 0 }));
  var note = TX(g, 480, 448, "Total expert time: one person, one day.", { "font-size": "15px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    lpanel.setAttribute("opacity", ramp(t, 0.04, 3)); lhdr.setAttribute("opacity", ramp(t, 0.1, 3));
    for (var k = 0; k < 4; k++) { var p = clamp(ramp(t, 0.16 + k * 0.08, 2.8) * 1.5, 0, 1); rowTx[k * 2].setAttribute("opacity", p); rowTx[k * 2 + 1].setAttribute("opacity", p); }
    rpanel.setAttribute("opacity", ramp(t, 0.24, 2.6));
    for (k = 0; k < 5; k++) factTx[k].setAttribute("opacity", clamp(ramp(t, 0.34 + k * 0.08, 3) * 1.5, 0, 1));
    note.setAttribute("opacity", ramp(t, 0.78, 4.6));
  } };
});

step("Best 2013 system reaches 60.8% while crowd humans exceed 95% - a ~35-point gap.", "Tables 5-6 (MC500 test, 600 questions) and Table 2 (human accuracy 95.3-97.7%).", function (g) {
  TX(g, 40, 54, "The gap that drove a decade", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "MC500 test (600 questions): best 2013 systems vs the crowd that wrote the stories.", { "font-size": "17px", fill: C.sub });
  var bars = [["SW+D", 56.67, "56.67", C.blue], ["RTE", 53.52, "53.52", C.violet], ["Combined", 60.83, "60.83", C.teal], ["Humans", 95.3, "95.3-97.7%", C.orange]];
  var rects = [], vals = [], cats = [], i;
  for (i = 0; i < 4; i++) {
    var x = 110 + i * 210;
    rects.push(S("rect", { x: x, y: 430, width: 110, height: 0, rx: 6, fill: bars[i][3], opacity: 0 }, g));
    vals.push(TX(g, x + 55, 418 - bars[i][1] / 100 * 260, bars[i][2], { "font-size": "17px", "font-weight": 800, fill: bars[i][3], "text-anchor": "middle", opacity: 0 }));
    cats.push(TX(g, x + 55, 458, bars[i][0], { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 }));
  }
  var note = TX(g, 480, 484, "Combined beats the lexical baseline by 4.2 points (p<0.01) - humans stay ~35 points ahead.", { "font-size": "15px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    for (var k = 0; k < 4; k++) {
      var p = ramp(t, 0.08 + k * 0.12, 2.4);
      var h = bars[k][1] / 100 * 260 * p;
      rects[k].setAttribute("opacity", p > 0 ? 1 : 0);
      rects[k].setAttribute("y", 430 - h); rects[k].setAttribute("height", h);
      vals[k].setAttribute("opacity", clamp(ramp(t, 0.3 + k * 0.12, 3) * 1.5, 0, 1));
      cats[k].setAttribute("opacity", clamp(ramp(t, 0.2 + k * 0.12, 3) * 1.5, 0, 1));
    }
    note.setAttribute("opacity", ramp(t, 0.8, 5));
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