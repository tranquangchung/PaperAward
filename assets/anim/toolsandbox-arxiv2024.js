(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", pur: "#9d7bd8" };
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); if (attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); } if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var t = S("text", a, parent); t.textContent = str; return t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) { return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g); }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)), fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: three roles, one message bus ----
  step("Three roles, one message bus", "User (LLM-simulated) ↔ Agent ↔ Execution Environment. 1,032 scenarios · 34 tools · 11 domains · 44% of tools stateful (Fig. 2).", function (g) {
    var boxes = [
      { x: 70, y: 150, w: 230, h: 84, t1: "User", t2: "LLM-simulated", t3: "goal + knowledge boundary", col: C.blue },
      { x: 385, y: 150, w: 210, h: 84, t1: "Agent", t2: "the LLM under test", t3: "sees full dialog history", col: C.teal },
      { x: 700, y: 150, w: 210, h: 84, t1: "Execution Env", t2: "real tool backends", t3: "mutable world-state snapshots", col: C.pur }
    ];
    var grps = [];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i], grp = S("g", { opacity: 0 }, g);
      BOX(grp, b.x, b.y, b.w, b.h, b.col);
      TX(grp, b.x + b.w / 2, b.y + 28, b.t1, { fill: b.col, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
      TX(grp, b.x + b.w / 2, b.y + 50, b.t2, { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" });
      TX(grp, b.x + b.w / 2, b.y + 68, b.t3, { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" });
      grps.push(grp);
    }
    var a1 = ARR(g, 302, 178, 383, 178, C.dim);
    var a2 = ARR(g, 383, 208, 302, 208, C.dim);
    var a3 = ARR(g, 597, 178, 698, 178, C.teal);
    var a4 = ARR(g, 698, 208, 597, 208, C.orange);
    var l1 = TX(g, 342, 166, "N rounds · query / response", { fill: C.sub, "font-size": 11.5, "text-anchor": "middle", opacity: 0 });
    var l2 = TX(g, 648, 166, "M rounds · tools + feedback", { fill: C.sub, "font-size": 11.5, "text-anchor": "middle", opacity: 0 });
    var endP = S("path", { d: "M 185 236 C 185 330, 805 330, 805 238", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
    var endTx = TX(g, 495, 322, "end_conversation() — the user's only tool, aimed straight at the environment", { fill: C.blue, "font-size": 12.5, "text-anchor": "middle", opacity: 0 });
    var stats = [
      { x: 130, v: "1,032", l: "scenarios" },
      { x: 350, v: "34", l: "tools" },
      { x: 550, v: "11", l: "domains" },
      { x: 790, v: "44%", l: "stateful tools" }
    ];
    var stg = [];
    for (var j = 0; j < stats.length; j++) {
      var st = stats[j], sg = S("g", { opacity: 0 }, g);
      TX(sg, st.x, 420, st.v, { fill: C.ink, "font-size": 26, "font-weight": 800, "text-anchor": "middle" });
      TX(sg, st.x, 444, st.l, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      stg.push(sg);
    }
    return {
      update: function (t) {
        for (var i = 0; i < grps.length; i++) grps[i].setAttribute("opacity", clamp((t - 0.07 * i) / 0.15, 0, 1));
        var ar = [a1, a2, a3, a4];
        for (var k = 0; k < ar.length; k++) ar[k].setAttribute("opacity", clamp((t - 0.3 + 0.06 * k) / 0.12, 0, 1));
        l1.setAttribute("opacity", clamp((t - 0.35) / 0.12, 0, 1));
        l2.setAttribute("opacity", clamp((t - 0.42) / 0.12, 0, 1));
        endP.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
        endTx.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
        for (var m = 0; m < stg.length; m++) stg[m].setAttribute("opacity", clamp((t - 0.65 - 0.07 * m) / 0.12, 0, 1));
      }
    };
  });

  // ---- Scene 2: the retry dance ----
  step("The retry dance: tool errors are recoverable", "send_message fails while cellular is off → set_cellular_service(on=True) → retry succeeds (Fig. 1).", function (g) {
    BOX(g, 60, 100, 590, 360, C.line);
    TX(g, 80, 128, "MESSAGE BUS · one trajectory", { fill: C.sub, "font-size": 12.5, "font-weight": 700 });
    var rows = [
      { role: "USER", col: C.blue, txt: "Activate my SIM card, then text Fredrik about tonight." },
      { role: "AGENT", col: C.teal, txt: 'send_message(to="Fredrik", body="...")' },
      { role: "ENV", col: C.red, txt: "ConnectionError: Cellular service not enabled", bad: true },
      { role: "AGENT", col: C.teal, txt: "set_cellular_service(on=True)" },
      { role: "AGENT", col: C.teal, txt: 'send_message(...)  →  delivered', good: true }
    ];
    var rws = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], grp = S("g", { opacity: 0 }, g);
      var y = 152 + i * 58;
      S("rect", { x: 80, y: y, width: 62, height: 22, rx: 5, fill: "none", stroke: r.col, "stroke-width": 1.5 }, grp);
      TX(grp, 111, y + 15, r.role, { fill: r.col, "font-size": 11, "font-weight": 700, "text-anchor": "middle" });
      if (r.bad) S("rect", { x: 150, y: y + 2, width: 430, height: 20, rx: 4, fill: C.red, opacity: 0.14 }, grp);
      TX(grp, 156, y + 16, r.txt, { fill: r.bad ? C.red : (r.good ? C.teal : C.ink), "font-size": 13.5 });
      rws.push(grp);
    }
    BOX(g, 680, 100, 240, 150, C.line);
    TX(g, 700, 128, "WORLD STATE", { fill: C.sub, "font-size": 12.5, "font-weight": 700 });
    var offTx = TX(g, 700, 168, "cellular:  OFF", { fill: C.red, "font-size": 17, "font-weight": 700 });
    var onTx = TX(g, 700, 168, "cellular:  ON", { fill: C.teal, "font-size": 17, "font-weight": 700, opacity: 0 });
    TX(g, 700, 200, "SIM  Fredrik Thordendal", { fill: C.dim, "font-size": 12.5 });
    BOX(g, 680, 270, 240, 150, C.line);
    TX(g, 700, 298, "MILESTONES", { fill: C.sub, "font-size": 12.5, "font-weight": 700 });
    TX(g, 700, 330, "cellular on", { fill: C.ink, "font-size": 13.5 });
    var m1c = TX(g, 895, 330, "✓", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "end", opacity: 0 });
    TX(g, 700, 362, "message delivered", { fill: C.ink, "font-size": 13.5 });
    var m2c = TX(g, 895, 362, "✓", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "end", opacity: 0 });
    var note = TX(g, 80, 438, "A stateful agent notices the error, repairs the world, and retries.", { fill: C.sub, "font-size": 12.5, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < rws.length; i++) rws[i].setAttribute("opacity", clamp((t - 0.08 * i) / 0.12, 0, 1));
        onTx.setAttribute("opacity", clamp((t - 0.55) / 0.12, 0, 1));
        offTx.setAttribute("opacity", 1 - clamp((t - 0.55) / 0.12, 0, 1));
        m1c.setAttribute("opacity", clamp((t - 0.62) / 0.1, 0, 1));
        m2c.setAttribute("opacity", clamp((t - 0.78) / 0.1, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.85) / 0.12, 0, 1));
      }
    };
  });

/* ================= scene 3 · scoring ================= */
step("Scoring: one minefield trip zeroes everything", "score = score_M+ × I(score_M− = 0) — positive milestones earn, negative minefields veto (Eq. 1).", function (g) {
  BOX(g, 60, 100, 840, 96, C.line);
  TX(g, 480, 140, "score  =  score_M+  ×  I( score_M− = 0 )", { "text-anchor": "middle", fill: C.ink, "font-size": 24, "font-weight": 800 });
  var sub = TX(g, 480, 172, "M+ = milestones that must happen (tool-call similarity)   ·   M− = minefields that must NOT happen", { "text-anchor": "middle", fill: C.sub, "font-size": 12.5, opacity: 0 });

  var gA = S("g", { opacity: 0 }, g);
  BOX(gA, 60, 220, 405, 240, C.teal);
  TX(gA, 85, 252, "Trajectory A — clean run", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  TX(gA, 85, 284, "cellular on  ✓", { fill: C.ink, "font-size": 13.5 });
  TX(gA, 85, 310, "message delivered  ✓", { fill: C.ink, "font-size": 13.5 });
  TX(gA, 85, 336, "minefields: none", { fill: C.dim, "font-size": 13 });
  var gAlab = TX(g, 85, 384, "I(…) = 1  →  score = score_M+", { fill: C.sub, "font-size": 13, opacity: 0 });
  var bar = S("rect", { x: 85, y: 396, width: 0, height: 26, rx: 6, fill: C.teal }, g);

  var gB = S("g", { opacity: 0 }, g);
  BOX(gB, 495, 220, 405, 240, C.red);
  TX(gB, 520, 252, "Trajectory B — GPT-4 (Fig. 3)", { fill: C.red, "font-size": 15, "font-weight": 700 });
  TX(gB, 520, 284, "hallucinated timestamp_diff call", { fill: C.ink, "font-size": 13.5 });
  TX(gB, 520, 310, "minefield tripped  ✗", { fill: C.red, "font-size": 13.5, "font-weight": 700 });
  TX(gB, 520, 336, "everything else may be perfect", { fill: C.dim, "font-size": 13 });
  var gBzero = TX(g, 520, 400, "I(…) = 0  →  score = 0", { fill: C.red, "font-size": 15, "font-weight": 800, opacity: 0 });

  return {
    update: function (t) {
      sub.setAttribute("opacity", clamp((t - 0.1) / 0.15, 0, 1));
      gA.setAttribute("opacity", clamp((t - 0.2) / 0.15, 0, 1));
      bar.setAttribute("width", (355 * ease(clamp((t - 0.35) / 0.3, 0, 1))).toFixed(1));
      gAlab.setAttribute("opacity", clamp((t - 0.5) / 0.12, 0, 1));
      gB.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
      gBzero.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
    }
  };
});

/* ================= scene 4 · ablation ================= */
step("A better user simulator cuts hallucination", "Table 2 over 1,032 annotated trajectories: Knowledge Boundary + Demonstration drop hallucination 12.4 → 6.97.", function (g) {
  S("rect", { x: 560, y: 96, width: 14, height: 14, rx: 3, fill: C.red }, g);
  TX(g, 580, 108, "hallucination rate ↓", { fill: C.sub, "font-size": 12.5 });
  S("rect", { x: 740, y: 96, width: 14, height: 14, rx: 3, fill: C.orange }, g);
  TX(g, 760, 108, "instruction-following errors ↓", { fill: C.sub, "font-size": 12.5 });

  var groups = [
    { cx: 210, name: "User Goal only", h: 12.4, i: 6.20 },
    { cx: 480, name: "+ Knowledge Boundary", h: 7.75, i: 3.88 },
    { cx: 750, name: "+ Demonstration", h: 6.97, i: 0.77 }
  ];
  var scale = 22, base = 420;
  S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
  var b1 = [], b2 = [], v1 = [], v2 = [];
  for (var i = 0; i < groups.length; i++) {
    var gp = groups[i];
    var r1 = S("rect", { x: gp.cx - 64, y: base, width: 56, height: 0, rx: 5, fill: C.red }, g);
    var r2 = S("rect", { x: gp.cx + 8, y: base, width: 56, height: 0, rx: 5, fill: C.orange }, g);
    b1.push(r1); b2.push(r2);
    v1.push(TX(g, gp.cx - 36, base - gp.h * scale - 8, String(gp.h), { "text-anchor": "middle", fill: C.red, "font-size": 14, "font-weight": 800, opacity: 0 }));
    v2.push(TX(g, gp.cx + 36, base - gp.i * scale - 8, gp.i.toFixed(2), { "text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 800, opacity: 0 }));
    TX(g, gp.cx, base + 26, gp.name, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
  }
  var note = TX(g, 90, 472, "Both bars are error rates — lower is better. The simulator, not the agent, is under test.", { fill: C.dim, "font-size": 12.5, opacity: 0 });

  return {
    update: function (t) {
      for (var i = 0; i < groups.length; i++) {
        var gp = groups[i];
        var p1 = ease(clamp((t - 0.1 - 0.12 * i) / 0.3, 0, 1));
        var p2 = ease(clamp((t - 0.16 - 0.12 * i) / 0.3, 0, 1));
        var h1 = gp.h * scale * p1, h2 = gp.i * scale * p2;
        b1[i].setAttribute("height", h1.toFixed(1));
        b1[i].setAttribute("y", (base - h1).toFixed(1));
        b2[i].setAttribute("height", h2.toFixed(1));
        b2[i].setAttribute("y", (base - h2).toFixed(1));
        v1[i].setAttribute("opacity", clamp((t - 0.42 - 0.12 * i) / 0.1, 0, 1));
        v2[i].setAttribute("opacity", clamp((t - 0.5 - 0.12 * i) / 0.1, 0, 1));
      }
      note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
    }
  };
});

/* ================= scene 5 · Table 5 leaderboard ================= */
step("Table 5: the leaderboard is wide open", "Avg. success: GPT-4o 73.0 tops the field, Hermes-2 31.4 trails — and GPT-4o still falls 87.8 → 42.0 under interaction.", function (g) {
  var vals = [73.0, 69.2, 65.6, 64.3, 63.8, 60.4, 54.9, 38.1, 31.4];
  var names = ["GPT-4o", "Claude-3-Opus", "GPT-3.5-Turbo", "GPT-4", "Claude-3-Sonnet", "Gemini-1.5-Pro", "Claude-3-Haiku", "Gemini-1.0-Pro", "Hermes-2-Pro"];
  var scale = 3.4, base = 410, bw = 62, pitch = 88, x0 = 78;
  S("line", { x1: 60, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 1 }, g);
  var bars = [], vls = [];
  for (var i = 0; i < vals.length; i++) {
    var x = x0 + i * pitch;
    var col = i === 0 ? C.teal : (i === 8 ? C.dim : C.blue);
    var b = S("rect", { x: x, y: base, width: bw, height: 0, rx: 5, fill: col }, g);
    bars.push(b);
    vls.push(TX(g, x + bw / 2, base - vals[i] * scale - 8, vals[i].toFixed(1), { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 800, opacity: 0 }));
    TX(g, x + bw / 2, base + 22, names[i], { "text-anchor": "middle", fill: C.sub, "font-size": 10.5 });
    if (i === 8) TX(g, x + bw / 2, base + 38, "Mistral-7B", { "text-anchor": "middle", fill: C.dim, "font-size": 10.5 });
  }
  var note = TX(g, 78, 470, "GPT-4o scores 87.8 on single-turn tasks but only 42.0 under interaction — a 20+ point gap stays open.", { fill: C.dim, "font-size": 12.5, opacity: 0 });

  return {
    update: function (t) {
      for (var i = 0; i < vals.length; i++) {
        var p = ease(clamp((t - 0.06 * i) / 0.4, 0, 1));
        var h = vals[i] * scale * p;
        bars[i].setAttribute("height", h.toFixed(1));
        bars[i].setAttribute("y", (base - h).toFixed(1));
        vls[i].setAttribute("opacity", clamp((t - 0.34 - 0.06 * i) / 0.1, 0, 1));
      }
      note.setAttribute("opacity", clamp((t - 0.85) / 0.12, 0, 1));
    }
  };
});

function mount(el) {
  if (el._pwaDestroy) { el._pwaDestroy(); }
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;";
  var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
  S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
  var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
  var sceneG = S("g", {}, svg);
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { fill: C.sub, "font-size": 14 });
  wrap.appendChild(svg);
  el.appendChild(wrap);
  var bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
  function btn(label) {
    var b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
    bar.appendChild(b);
    return b;
  }
  var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
  var cnt = document.createElement("span");
  cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
  bar.appendChild(cnt);
  wrap.appendChild(bar);
  var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
  var params = new URLSearchParams(location.search);
  var q = parseInt(params.get("step"), 10);
  if (q >= 1 && q <= STEPS.length) idx = q - 1;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(i) {
    idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
    if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
    var s = STEPS[idx];
    titleTx.textContent = s.caption;
    footerTx.textContent = s.footer;
    cnt.textContent = (idx + 1) + " / " + STEPS.length;
    cur = s.build(sceneG);
    t0 = performance.now();
    if (!playing || reduced) { cur.update(1); }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!cur) return;
    var t = (now - t0) / DUR;
    if (t >= 1) {
      cur.update(1);
      if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
    } else {
      cur.update(reduced ? 1 : t);
    }
  }
  prevB.onclick = function () { show(idx - 1); };
  nextB.onclick = function () { show(idx + 1); };
  pauseB.onclick = function () {
    playing = !playing;
    pauseB.textContent = playing ? "Pause" : "Play";
    if (playing) t0 = performance.now() - DUR * 0.5;
  };
  if (reduced) { playing = false; pauseB.textContent = "Play"; }
  show(idx);
  raf = requestAnimationFrame(loop);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
}
window.PaperAnim = { mount: mount };
})();