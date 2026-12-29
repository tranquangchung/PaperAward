/* GENERATIVE AGENTS (UIST 2023) — 25 LLM agents: memory, reflection, planning, believability */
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
function arw(par, x1, y1, x2, y2, col) {
  var g = S("g", {}, par);
  var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
  var ux = dx / L, uy = dy / L;
  S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
  S("line", { x1: x2, y1: y2, x2: x2 - 9 * ux + 5 * uy, y2: y2 - 9 * uy - 5 * ux, stroke: col, "stroke-width": 2 }, g);
  S("line", { x1: x2, y1: y2, x2: x2 - 9 * ux - 5 * uy, y2: y2 - 9 * uy + 5 * ux, stroke: col, "stroke-width": 2 }, g);
  return g;
}
/* ============ scene 1 ============ */
step("A Sims-like town seeded with 25 language-model agents", "25 agents seeded from paragraphs; two intents added; two game days on gpt3.5-turbo.", function (g) {
  var seeds = [];
  seeds.push(box(g, 40, 120, 330, 96, C.line, "", 16));
  var s1 = TX(g, 56, 148, "Seed 1 — Isabella Rodriguez", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  var s1b = TX(g, 56, 172, "“plan a Valentine’s Day party,", { "font-size": 14, fill: C.ink });
  var s1c = TX(g, 56, 192, "Feb 14, 5–7pm, Hobbs Cafe”", { "font-size": 14, fill: C.ink });
  seeds.push(box(g, 40, 236, 330, 76, C.line, "", 16));
  var s2 = TX(g, 56, 264, "Seed 2 — Sam Moore", { "font-size": 15, fill: C.orange, "font-weight": 700 });
  var s2b = TX(g, 56, 288, "“run for village mayor”", { "font-size": 14, fill: C.ink });
  var grid = [];
  for (var i = 0; i < 25; i++) {
    var cx = 470 + (i % 5) * 62, cy = 140 + Math.floor(i / 5) * 46;
    var col = i === 0 ? C.teal : i === 1 ? C.orange : C.dim;
    grid.push(S("circle", { cx: cx, cy: cy, r: i === 0 || i === 1 ? 11 : 8, fill: col, opacity: 0 }, g));
  }
  var gt = TX(g, 470, 372, "25 agents: shopkeepers, students, professors…", { "font-size": 14, fill: C.sub });
  var days = TX(g, 470, 404, "simulation: 2 game days", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  var ar = arw(g,376, 168, 452, 148, C.teal);
  var ar2 = arw(g,376, 274, 452, 196, C.orange);
  return {
    update: function (t) {
      var e1 = ease(clamp(t * 1.6 - 0.0, 0, 1));
      var e2 = ease(clamp(t * 1.6 - 0.25, 0, 1));
      seeds[0].setAttribute("opacity", e1); s1.setAttribute("opacity", e1);
      s1b.setAttribute("opacity", e1); s1c.setAttribute("opacity", e1);
      seeds[1].setAttribute("opacity", e2); s2.setAttribute("opacity", e2); s2b.setAttribute("opacity", e2);
      for (var i = 0; i < grid.length; i++) grid[i].setAttribute("opacity", ease(clamp(t * 1.5 - 0.3 - i * 0.02, 0, 1)));
      gt.setAttribute("opacity", ease(clamp(t * 1.5 - 0.6, 0, 1)));
      days.setAttribute("opacity", ease(clamp(t * 1.5 - 0.8, 0, 1)));
      ar.setAttribute("opacity", e2); ar2.setAttribute("opacity", e2);
    }
  };
});
/* ============ scene 2 ============ */
step("Retrieval: score every memory, keep the top few", "Recency decay 0.995/hr; importance = LLM 1–10; relevance = embedding cosine; weights all 1 (Fig. 6).", function (g) {
  var panel = box(g, 40, 110, 320, 330, C.line, "", 16);
  var rows = ["22:48 desk is idle", "22:48 bed is idle", "22:33 writing in her journal", "22:18 taking a break", "21:49 bed is idle", "21:48 watching a movie"];
  var rt = [TX(g, 56, 138, "MEMORY STREAM", { "font-size": 13, fill: C.sub, "font-weight": 700 })];
  for (var i = 0; i < rows.length; i++) rt.push(TX(g, 56, 168 + i * 26, rows[i], { "font-size": 13, fill: C.ink }));
  var q = TX(g, 400, 132, "Q: “What are you looking forward to the most?”", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  var scores = [[2.34, "0.91", "0.63", "0.80", C.teal], [2.21, "0.87", "0.63", "0.71", C.blue], [2.20, "0.85", "0.73", "0.62", C.violet]];
  var srows = [];
  for (var j = 0; j < 3; j++) {
    var y = 170 + j * 62;
    var lab = TX(g, 400, y, ["party planning", "ordering decorations", "researching ideas"][j], { "font-size": 13, fill: C.sub });
    var comp = TX(g, 400, y + 22, scores[j][1] + "  +  " + scores[j][2] + "  +  " + scores[j][3], { "font-size": 13, fill: C.sub });
    var bar = S("rect", { x: 640, y: y - 12, width: 0, height: 20, fill: scores[j][4], opacity: 0.85 }, g);
    var val = TX(g, 640 + scores[j][0] * 52 + 8, y + 4, scores[j][0].toFixed(2), { "font-size": 15, fill: C.ink, "font-weight": 700 });
    srows.push([lab, comp, bar, val]);
  }
  var reply = TX(g, 400, 380, "→ “I’m looking forward to the Valentine’s Day", { "font-size": 14, fill: C.teal });
  var reply2 = TX(g, 400, 402, "party that I’m planning at Hobbs Cafe!”", { "font-size": 14, fill: C.teal });
  var ar = arw(g,364, 250, 396, 200, C.teal);
  return {
    update: function (t) {
      panel.setAttribute("opacity", ease(clamp(t * 1.6, 0, 1)));
      for (var i = 0; i < rt.length; i++) rt[i].setAttribute("opacity", ease(clamp(t * 1.6 - 0.1 - i * 0.06, 0, 1)));
      q.setAttribute("opacity", ease(clamp(t * 1.6 - 0.3, 0, 1)));
      ar.setAttribute("opacity", ease(clamp(t * 1.6 - 0.4, 0, 1)));
      for (var j = 0; j < 3; j++) {
        var e = ease(clamp(t * 1.4 - 0.5 - j * 0.15, 0, 1));
        srows[j][0].setAttribute("opacity", e); srows[j][1].setAttribute("opacity", e);
        srows[j][3].setAttribute("opacity", e);
        srows[j][2].setAttribute("width", scores[j][0] * 52 * e);
      }
      var er = ease(clamp(t * 1.4 - 1.0, 0, 1));
      reply.setAttribute("opacity", er); reply2.setAttribute("opacity", er);
    }
  };
});
/* ============ scene 3 ============ */
step("Reflection: insights synthesized from raw observations", "Fires when summed importance > 150 (~2–3×/day); questions from the 100 latest memories (Fig. 7).", function (g) {
  var leaves = [];
  var lt = ["[Obs] making connections between articles", "[Obs] reading and taking notes", "[Obs] discussing research with a librarian"];
  for (var i = 0; i < 3; i++) leaves.push(box(g, 40 + i * 250, 380, 240, 74, C.line, "", 16));
  var ltx = [];
  var l1s = ["[Obs] making connections", "[Obs] reading and", "[Obs] discussing research"];
  var l2s = ["between articles", "taking notes", "with a librarian"];
  for (var i2 = 0; i2 < 3; i2++) ltx.push([
    TX(g, 50 + i2 * 250, 406, l1s[i2], { "font-size": 11, fill: C.sub }),
    TX(g, 50 + i2 * 250, 426, l2s[i2], { "font-size": 11, fill: C.sub })
  ]);
  var mids = [];
  mids.push(box(g, 120, 268, 300, 62, C.line, "", 16));
  mids.push(box(g, 500, 268, 300, 62, C.line, "", 16));
  var m1 = TX(g, 134, 292, "[Reflection] Klaus spends many", { "font-size": 12, fill: C.orange });
  var m1b = TX(g, 134, 310, "hours reading", { "font-size": 12, fill: C.orange });
  var m2 = TX(g, 514, 292, "[Reflection] dedicated to research", { "font-size": 12, fill: C.orange });
  var m2b = TX(g, 514, 310, "activities", { "font-size": 12, fill: C.orange });
  var top = box(g, 300, 150, 340, 62, C.teal, "", 16);
  var t1 = TX(g, 314, 174, "[Reflection] Klaus Mueller is highly", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  var t2 = TX(g, 314, 194, "dedicated to research", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  var trig = TX(g, 40, 120, "Σ importance > 150  →  reflect", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  var a1 = arw(g, 165, 378, 240, 332, C.sub);
  var a2 = arw(g, 415, 378, 300, 332, C.sub);
  var a3 = arw(g, 665, 378, 650, 332, C.sub);
  var a4 = arw(g,270, 266, 420, 214, C.teal);
  var a5 = arw(g,650, 266, 520, 214, C.teal);
  var all = leaves.concat(mids).concat([top, trig, t1, t2, m1, m1b, m2, m2b]);
  return {
    update: function (t) {
      var e0 = ease(clamp(t * 1.6, 0, 1));
      trig.setAttribute("opacity", e0);
      for (var i = 0; i < 3; i++) {
        var e = ease(clamp(t * 1.5 - 0.15 - i * 0.08, 0, 1));
        leaves[i].setAttribute("opacity", e); ltx[i][0].setAttribute("opacity", e); ltx[i][1].setAttribute("opacity", e);
      }
      a1.setAttribute("opacity", ease(clamp(t * 1.5 - 0.4, 0, 1)));
      a2.setAttribute("opacity", ease(clamp(t * 1.5 - 0.4, 0, 1)));
      a3.setAttribute("opacity", ease(clamp(t * 1.5 - 0.4, 0, 1)));
      var e1 = ease(clamp(t * 1.5 - 0.55, 0, 1));
      mids[0].setAttribute("opacity", e1); mids[1].setAttribute("opacity", e1);
      m1.setAttribute("opacity", e1); m1b.setAttribute("opacity", e1); m2.setAttribute("opacity", e1); m2b.setAttribute("opacity", e1);
      a4.setAttribute("opacity", ease(clamp(t * 1.5 - 0.8, 0, 1)));
      a5.setAttribute("opacity", ease(clamp(t * 1.5 - 0.8, 0, 1)));
      var e2 = ease(clamp(t * 1.5 - 0.95, 0, 1));
      top.setAttribute("opacity", e2); t1.setAttribute("opacity", e2); t2.setAttribute("opacity", e2);
    }
  };
});
/* ============ scene 4 ============ */
step("Planning: one day, decomposed top-down", "5–8 chunks → hour blocks → 5–15 min actions; reactions regenerate the remaining plan (right).", function (g) {
  var t1 = box(g, 40, 110, 400, 108, C.line, "", 16);
  var h1 = TX(g, 54, 132, "DAY — broad strokes (5–8 chunks)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  var l1 = TX(g, 54, 154, "1) wake up + morning routine, 8:00am", { "font-size": 12, fill: C.ink });
  var l2 = TX(g, 54, 172, "2) classes from 10:00am …", { "font-size": 12, fill: C.ink });
  var l3 = TX(g, 54, 190, "5) compose music 1:00–5:00pm", { "font-size": 12, fill: C.ink });
  var t2 = box(g, 40, 246, 400, 84, C.line, "", 16);
  var h2 = TX(g, 54, 268, "HOUR BLOCKS", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  var l4 = TX(g, 54, 290, "1:00pm brainstorm ideas …", { "font-size": 12, fill: C.ink });
  var l5 = TX(g, 54, 308, "4:00pm break, then polish", { "font-size": 12, fill: C.ink });
  var t3 = box(g, 40, 358, 400, 84, C.line, "", 16);
  var h3 = TX(g, 54, 380, "5–15 MINUTE ACTIONS", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  var l6 = TX(g, 54, 402, "4:00 grab a snack …", { "font-size": 12, fill: C.ink });
  var l7 = TX(g, 54, 420, "4:05 short walk … 4:50 clean up", { "font-size": 12, fill: C.ink });
  var r1 = box(g, 500, 130, 300, 62, C.line, "", 16);
  var r1t = TX(g, 514, 154, "Observation: John sees Eddy", { "font-size": 12, fill: C.ink });
  var r1b = TX(g, 514, 172, "walking in the garden", { "font-size": 12, fill: C.ink });
  var r2 = box(g, 500, 232, 300, 62, C.line, "", 16);
  var r2t = TX(g, 514, 256, "React? (2-query context summary)", { "font-size": 12, fill: C.orange, "font-weight": 700 });
  var r2b = TX(g, 514, 274, "“Should John react, and how?”", { "font-size": 12, fill: C.ink });
  var r3 = box(g, 500, 334, 300, 62, C.line, "", 16);
  var r3t = TX(g, 514, 358, "Regenerate plan from now", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  var r3b = TX(g, 514, 376, "+ dialogue if agents interact", { "font-size": 12, fill: C.ink });
  var b1 = arw(g,650, 194, 650, 230, C.sub);
  var b2 = arw(g,650, 296, 650, 332, C.sub);
  var b3 = arw(g,498, 365, 442, 300, C.teal);
  var d1 = arw(g,240, 220, 240, 244, C.sub);
  var d2 = arw(g,240, 332, 240, 356, C.sub);
  return {
    update: function (t) {
      var e = [ease(clamp(t * 1.5 - 0.0, 0, 1)), ease(clamp(t * 1.5 - 0.25, 0, 1)), ease(clamp(t * 1.5 - 0.5, 0, 1))];
      t1.setAttribute("opacity", e[0]); h1.setAttribute("opacity", e[0]); l1.setAttribute("opacity", e[0]); l2.setAttribute("opacity", e[0]); l3.setAttribute("opacity", e[0]);
      t2.setAttribute("opacity", e[1]); h2.setAttribute("opacity", e[1]); l4.setAttribute("opacity", e[1]); l5.setAttribute("opacity", e[1]);
      t3.setAttribute("opacity", e[2]); h3.setAttribute("opacity", e[2]); l6.setAttribute("opacity", e[2]); l7.setAttribute("opacity", e[2]);
      d1.setAttribute("opacity", e[1]); d2.setAttribute("opacity", e[2]);
      var f = [ease(clamp(t * 1.5 - 0.3, 0, 1)), ease(clamp(t * 1.5 - 0.55, 0, 1)), ease(clamp(t * 1.5 - 0.8, 0, 1))];
      r1.setAttribute("opacity", f[0]); r1t.setAttribute("opacity", f[0]); r1b.setAttribute("opacity", f[0]);
      r2.setAttribute("opacity", f[1]); r2t.setAttribute("opacity", f[1]); r2b.setAttribute("opacity", f[1]);
      r3.setAttribute("opacity", f[2]); r3t.setAttribute("opacity", f[2]); r3b.setAttribute("opacity", f[2]);
      b1.setAttribute("opacity", f[1]); b2.setAttribute("opacity", f[2]); b3.setAttribute("opacity", f[2]);
    }
  };
});
/* ============ scene 5 ============ */
step("Emergence: two seeds, no intervention, two game days", "Party 4%→52%; candidacy 4%→32%; density 0.167→0.74; 5 of 12 invited attended; 1.3% hallucinated.", function (g) {
  var chain = [];
  var names = [["Isabella", 60, 300, C.teal], ["Sam", 240, 180, C.orange], ["Jennifer", 420, 120, C.sub], ["Ayesha", 240, 300, C.sub], ["Maria", 420, 300, C.sub], ["Klaus", 240, 400, C.sub], ["Abigail", 420, 400, C.sub]];
  for (var i = 0; i < names.length; i++) chain.push(TX(g, names[i][1], names[i][2], names[i][0], { "font-size": 15, fill: names[i][3], "font-weight": 700 }));
  var edges = [[110, 292, 232, 188], [300, 172, 412, 128], [110, 306, 232, 306], [300, 306, 412, 306], [110, 314, 232, 394], [300, 406, 412, 406]];
  var eg = [];
  for (var j = 0; j < edges.length; j++) eg.push(arw(g,edges[j][0], edges[j][1], edges[j][2], edges[j][3], C.dim));
  var ctr = makeCounters(g, [
    { x: 640, c: C.teal, label: "know party" },
    { x: 760, c: C.orange, label: "run for mayor" }
  ]);
  var dens = TX(g, 560, 300, "density 0.167 → 0.74", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var att = TX(g, 560, 330, "party: 5 of 12 invited attended", { "font-size": 15, fill: C.ink });
  var hal = TX(g, 560, 360, "hallucinated awareness: 1.3%", { "font-size": 14, fill: C.sub });
  return {
    update: function (t) {
      for (var i = 0; i < chain.length; i++) chain[i].setAttribute("opacity", ease(clamp(t * 2 - 0.1 - i * 0.08, 0, 1)));
      for (var j = 0; j < eg.length; j++) eg[j].setAttribute("opacity", ease(clamp(t * 2 - 0.2 - j * 0.08, 0, 1)));
      var e = ease(clamp(t * 2 - 0.9, 0, 1));
      ctr.set([Math.round(1 + 12 * e), Math.round(1 + 7 * e)]);
      ctr.hide(ease(clamp(t * 2 - 0.8, 0, 1)));
      dens.setAttribute("opacity", ease(clamp(t * 2.2 - 1.0, 0, 1)));
      att.setAttribute("opacity", ease(clamp(t * 2.2 - 1.1, 0, 1)));
      hal.setAttribute("opacity", ease(clamp(t * 2.2 - 1.2, 0, 1)));
    }
  };
});
/* ============ scene 6 ============ */
step("Headline: the full architecture out-ranks humans", "TrueSkill ranks from 100 participants; every ablation lowers believability; Cohen’s d = 8.16 (Fig. 8).", function (g) {
  var conds = [["Full Architecture", 29.89, C.teal], ["No Reflection", 26.88, C.blue], ["No {Reflection, Plan}", 25.64, C.violet], ["Human Crowdworker", 22.95, C.orange], ["No {Reflection, Plan, Obs.}", 21.21, C.red]];
  var bars = [], vals = [], labs = [];
  for (var i = 0; i < conds.length; i++) {
    var y = 140 + i * 62;
    labs.push(TX(g, 40, y + 16, conds[i][0], { "font-size": 14, fill: C.ink }));
    bars.push(S("rect", { x: 330, y: y, width: 0, height: 26, fill: conds[i][2], opacity: 0.9 }, g));
    vals.push(TX(g, 338, y + 18, String(conds[i][1]), { "font-size": 15, fill: C.ink, "font-weight": 700 }));
  }
  var ax = TX(g, 330, 452, "0  ·····  30   TrueSkill mean μ", { "font-size": 12, fill: C.sub });
  var d = TX(g, 640, 120, "Cohen’s d = 8.16", { "font-size": 17, fill: C.teal, "font-weight": 800 });
  return {
    update: function (t) {
      for (var i = 0; i < conds.length; i++) {
        var e = ease(clamp(t * 1.3 - 0.1 - i * 0.12, 0, 1));
        bars[i].setAttribute("width", conds[i][1] * 14 * e);
        labs[i].setAttribute("opacity", ease(clamp(t * 1.5 - 0.05 - i * 0.12, 0, 1)));
        vals[i].setAttribute("opacity", e);
        vals[i].setAttribute("x", 330 + conds[i][1] * 14 * e + 8);
      }
      var ea = ease(clamp(t * 1.5 - 0.2, 0, 1));
      ax.setAttribute("opacity", ea);
      d.setAttribute("opacity", ease(clamp(t * 1.4 - 0.9, 0, 1)));
    }
  };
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
    TX(svg, 40, 54, "Generative Agents: 25 LLM agents in a town", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Memory, retrieval, reflection, and planning make simulated behavior believably human.",
      { "font-size": 17, fill: C.sub });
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