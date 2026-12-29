/* Plan-and-Solve Prompting (ACL 2023) - trigger swap, PS+ additions, extraction, self-consistency, results */
(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
          teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#3d4956" };
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function fade(el, t01) { el.setAttribute("opacity", String(clamp(t01, 0, 1))); }
function arrow(g, x1, y1, x2, y2, col, dash) {
  var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
  if (dash) ln.setAttribute("stroke-dasharray", dash);
  var ang = Math.atan2(y2 - y1, x2 - x1);
  S("polygon", { points: "0,-4 9,0 0,4", fill: col || C.dim,
    transform: "translate(" + x2 + "," + y2 + ") rotate(" + (ang * 180 / Math.PI) + ")" }, g);
}
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function bar(g, x, y, w0, h, col) {
  return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
}

var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* Scene 1: Zero-shot-CoT baseline */
step("The baseline: one trigger sentence, zero demonstrations", "Zero-shot-CoT wraps the problem in a fixed template and says 'Let's think step by step'", function (g) {
  TX(g, 60, 120, "Same frozen GPT-3, same template - only the trigger sentence matters:", { fill: C.ink, "font-size": 18 });
  var tmpl = panel(g, 60, 145, 560, 70, C.blue);
  TX(g, 80, 175, "Q: [problem] . A: ", { fill: C.ink, "font-size": 18 });
  var trig = TX(g, 262, 175, "Let's think step by step", { fill: C.orange, "font-size": 18, "font-weight": 700 });
  TX(g, 80, 200, "The model writes its own reasoning chain, then the answer.", { "font-size": 14 });
  var q = panel(g, 60, 250, 560, 96, C.line);
  TX(g, 80, 280, "Q: Grace weighs 125 pounds. Alex weighs 498 pounds.", { fill: C.ink, "font-size": 16 });
  TX(g, 80, 306, "What is their combined weight, in pounds?", { fill: C.ink, "font-size": 16 });
  TX(g, 80, 334, "A: Let's think step by step", { fill: C.orange, "font-size": 16 });
  var stats = panel(g, 660, 145, 240, 201, C.line);
  TX(g, 680, 175, "GSM8K, GPT-3", { fill: C.ink, "font-size": 16 });
  var s1 = TX(g, 680, 215, "56.4%", { fill: C.red, "font-size": 34, "font-weight": 800 });
  TX(g, 680, 245, "zero-shot CoT, greedy", { "font-size": 13 });
  var s2 = TX(g, 680, 290, "no structure:", { "font-size": 14 });
  var s3 = TX(g, 680, 314, "chains wander, skip steps,", { "font-size": 13 });
  var s4 = TX(g, 680, 334, "or miscalculate", { "font-size": 13 });
  var note = TX(g, 60, 400, "Everything below changes exactly one thing: the trigger sentence inside the template.", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    fade(tmpl, ease(t * 3)); fade(trig, ease(t * 3 - 0.5)); fade(q, ease(t * 3 - 0.8));
    fade(stats, ease(t * 3 - 1.1)); fade(s1, ease(t * 3 - 1.4)); fade(s2, ease(t * 3 - 1.7));
    fade(s3, ease(t * 3 - 1.8)); fade(s4, ease(t * 3 - 1.9)); fade(note, ease(t * 3 - 2.2));
  } };
});

/* Scene 2: the PS trigger */
step("Swap the trigger: understand, plan, then execute", "Plan-and-Solve replaces 'think step by step' with a plan-then-execute instruction", function (g) {
  TX(g, 60, 120, "Zero-shot-CoT trigger:", { "font-size": 16 });
  var old = panel(g, 60, 135, 400, 50, C.line);
  TX(g, 80, 167, "'Let's think step by step'", { fill: C.dim, "font-size": 16 });
  arrow(g, 480, 160, 540, 160, C.teal);
  var newT = panel(g, 560, 135, 340, 50, C.teal);
  TX(g, 580, 167, "Plan-and-Solve trigger", { fill: C.teal, "font-size": 16, "font-weight": 700 });
  var box = panel(g, 60, 215, 840, 96, C.blue);
  var txt = TX(g, 84, 248, "'Let's first understand the problem and devise a plan to", { fill: C.ink, "font-size": 17 });
  var txt2 = TX(g, 84, 276, "solve the problem. Then, let's carry out the plan and solve", { fill: C.ink, "font-size": 17 });
  var txt3 = TX(g, 84, 302, "the problem step by step.'", { fill: C.ink, "font-size": 17 });
  var b1 = panel(g, 60, 345, 260, 90, C.line);
  TX(g, 80, 375, "1. Understand", { fill: C.ink, "font-size": 16 });
  TX(g, 80, 400, "what is asked, what is given", { "font-size": 13 });
  var b2 = panel(g, 350, 345, 260, 90, C.line);
  TX(g, 370, 375, "2. Devise a plan", { fill: C.ink, "font-size": 16 });
  TX(g, 370, 400, "list subtasks before computing", { "font-size": 13 });
  var b3 = panel(g, 640, 345, 260, 90, C.line);
  TX(g, 660, 375, "3. Execute the plan", { fill: C.ink, "font-size": 16 });
  TX(g, 660, 400, "solve each subtask in order", { "font-size": 13 });
  arrow(g, 322, 390, 346, 390, C.dim); arrow(g, 612, 390, 636, 390, C.dim);
  var res = TX(g, 60, 470, "Result: +2.5% average over Zero-shot-CoT across the six arithmetic datasets (PS).", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    fade(old, ease(t * 3)); fade(newT, ease(t * 3 - 0.4)); fade(box, ease(t * 3 - 0.8));
    fade(txt, ease(t * 3 - 1)); fade(txt2, ease(t * 3 - 1.1)); fade(txt3, ease(t * 3 - 1.2));
    fade(b1, ease(t * 3 - 1.5)); fade(b2, ease(t * 3 - 1.7)); fade(b3, ease(t * 3 - 1.9)); fade(res, ease(t * 3 - 2.2));
  } };
});

/* Scene 3: PS+ additions */
step("PS+: add variable extraction and calculation care to the plan", "Three extra instructions cut calculation and missing-step errors", function (g) {
  TX(g, 60, 118, "PS+ keeps the plan trigger and adds:", { fill: C.ink, "font-size": 17 });
  var a1 = panel(g, 60, 135, 270, 72, C.blue);
  TX(g, 80, 163, "'Extract relevant variables", { fill: C.ink, "font-size": 14 });
  TX(g, 80, 185, "and their numerals.'", { fill: C.ink, "font-size": 14 });
  var a2 = panel(g, 345, 135, 270, 72, C.blue);
  TX(g, 365, 163, "'Calculate intermediate results.'", { fill: C.ink, "font-size": 14 });
  var a3 = panel(g, 630, 135, 270, 72, C.blue);
  TX(g, 650, 163, "'Pay attention to", { fill: C.ink, "font-size": 14 });
  TX(g, 650, 185, "calculation.'", { fill: C.ink, "font-size": 14 });
  var demo = panel(g, 60, 235, 560, 150, C.line);
  TX(g, 80, 265, "Q: Grace weighs 125 pounds. Alex weighs 498 pounds.", { fill: C.ink, "font-size": 15 });
  TX(g, 80, 291, "What is their combined weight, in pounds?", { fill: C.ink, "font-size": 15 });
  var vars = TX(g, 80, 322, "Variables: Grace: 125 pounds, Alex: 498 pounds", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  var calc = TX(g, 80, 350, "Plan: combined = 125 + 498", { fill: C.teal, "font-size": 15 });
  var ans = TX(g, 80, 376, "Combined weight of Grace and Alex = 125 + 498 = 623 pounds", { fill: C.ink, "font-size": 15 });
  var err = panel(g, 660, 235, 240, 150, C.line);
  TX(g, 680, 263, "Error audit (GSM8K):", { fill: C.ink, "font-size": 15 });
  var e1 = TX(g, 680, 294, "calc errors: 7% -> 5%", { "font-size": 14 });
  var e2 = TX(g, 680, 318, "missing steps: 12% -> 7%", { "font-size": 14 });
  var e3 = TX(g, 680, 342, "semantic: flat ~27%", { "font-size": 14 });
  var e4 = TX(g, 680, 366, "wrong answers: 46 -> 39", { "font-size": 14 });
  var note = TX(g, 60, 425, "Planning fixes execution mistakes - it does not repair wrong problem understanding.", { fill: C.orange, "font-size": 16 });
  return { update: function (t) {
    fade(a1, ease(t * 3)); fade(a2, ease(t * 3 - 0.3)); fade(a3, ease(t * 3 - 0.6));
    fade(demo, ease(t * 3 - 0.9)); fade(vars, ease(t * 3 - 1.2)); fade(calc, ease(t * 3 - 1.5)); fade(ans, ease(t * 3 - 1.8));
    fade(err, ease(t * 3 - 2)); fade(e1, ease(t * 3 - 2.2)); fade(e2, ease(t * 3 - 2.3)); fade(e3, ease(t * 3 - 2.4)); fade(e4, ease(t * 3 - 2.5)); fade(note, ease(t * 3 - 2.7));
  } };
});

/* Scene 4: step-2 answer extraction */
step("Step 2: a second prompt extracts the bare number", "The reasoning chain stays free-form; a separate prompt pulls out one answer", function (g) {
  TX(g, 60, 120, "Prompt 1 produced a chain. Prompt 2 asks for the final answer only:", { "font-size": 16 });
  var p1 = panel(g, 60, 140, 560, 88, C.line);
  TX(g, 80, 170, "Q: ... Variables: Grace: 125, Alex: 498 ...", { fill: C.sub, "font-size": 15 });
  TX(g, 80, 196, "Combined weight = 125 + 498 = 623 pounds", { fill: C.sub, "font-size": 15 });
  arrow(g, 340, 232, 340, 262, C.teal);
  var p2 = panel(g, 60, 268, 700, 64, C.blue);
  TX(g, 80, 296, "chain + ' Therefore, the answer (arabic numerals) is' ->", { fill: C.ink, "font-size": 16 });
  var out = panel(g, 790, 268, 110, 64, C.teal);
  TX(g, 826, 308, "623", { fill: C.teal, "font-size": 26, "font-weight": 800 });
  var note = TX(g, 60, 380, "One number out per chain - comparable, gradeable, and ready for voting.", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    fade(p1, ease(t * 3)); fade(p2, ease(t * 3 - 0.8)); fade(out, ease(t * 3 - 1.5)); fade(note, ease(t * 3 - 2));
  } };
});

/* Scene 5: self-consistency */
step("Optional: sample N chains, vote by majority", "Self-consistency on top of PS+ adds another 10-15 points", function (g) {
  TX(g, 60, 118, "Sample N chains per question, take the majority final answer:", { "font-size": 16 });
  var votes = panel(g, 60, 135, 420, 110, C.line);
  TX(g, 80, 165, "chain 1 -> 623", { "font-size": 15 });
  TX(g, 80, 190, "chain 2 -> 623", { "font-size": 15 });
  TX(g, 80, 215, "chain 3 -> 118", { "font-size": 15 });
  var maj = panel(g, 300, 160, 160, 62, C.teal);
  TX(g, 330, 198, "623 wins", { fill: C.teal, "font-size": 18, "font-weight": 800 });
  arrow(g, 500, 190, 560, 190, C.teal);
  var tbl = panel(g, 580, 135, 320, 110, C.line);
  TX(g, 600, 163, "GSM8K  58.7 -> 73.7", { fill: C.ink, "font-size": 16 });
  TX(g, 600, 190, "SVAMP  75.7 -> 84.4", { fill: C.ink, "font-size": 16 });
  TX(g, 600, 220, "vs ZS-CoT + SC: 70.7 / 81.7", { "font-size": 14 });
  var bars = panel(g, 60, 275, 840, 180, C.line);
  TX(g, 90, 305, "GSM8K accuracy with self-consistency:", { fill: C.ink, "font-size": 15 });
  var b1 = bar(g, 120, 330, 560, 26, C.gray);   // ZS-CoT + SC 70.7
  var b2 = bar(g, 120, 370, 584, 26, C.teal);   // PS+ + SC 73.7
  var l1 = TX(g, 700, 349, "ZS-CoT + SC 70.7", { "font-size": 14 });
  var l2 = TX(g, 720, 389, "PS+ + SC 73.7", { "font-size": 14 });
  TX(g, 120, 430, "scale: 1% = 8px", { "font-size": 12 });
  return { update: function (t) {
    fade(votes, ease(t * 3)); fade(maj, ease(t * 3 - 0.6)); fade(tbl, ease(t * 3 - 0.9));
    fade(bars, ease(t * 3 - 1.2)); fade(l1, ease(t * 3 - 1.4)); fade(l2, ease(t * 3 - 1.6));
    b1.setAttribute("width", String(560 * ease(t * 3 - 1.3)));
    b2.setAttribute("width", String(584 * ease(t * 3 - 1.5)));
  } };
});

/* Scene 6: headline results */
step("Headline: zero-shot PS+ nearly matches 8-shot Manual-CoT", "One trigger sentence, zero demonstrations, no model tuning", function (g) {
  TX(g, 60, 115, "Zero-shot accuracy (%), GPT-3, greedy decoding:", { fill: C.ink, "font-size": 17 });
  var rows = [
    ["Arithmetic avg (6)", 76.7, 77.6, "Zero-shot-CoT avg: 75.9"],
    ["GSM8K", 58.7, null, "ZS-CoT: 56.4"],
    ["CommonsenseQA", 71.9, null, "ZS-CoT: 65.2"],
    ["Last Letters", 75.2, null, "ZS-CoT: 65.2"],
    ["Coin Flip", 99.6, null, "ZS-CoT: 96.8"]
  ];
  var y = 150;
  var made = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var lbl = TX(g, 60, y + 22, r[0], { fill: C.sub, "font-size": 15 });
    var b1 = bar(g, 280, y, 440 * (r[1] / 100), 20, C.teal);
    var v1 = TX(g, 300 + 440 * (r[1] / 100), y + 16, r[1].toFixed(1) + " PS+", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    made.push([lbl, b1, v1]);
    var note = TX(g, 60, y + 42, r[3], { "font-size": 12 });
    if (r[2] !== null) {
      var b2 = bar(g, 280, y + 24, 440 * (r[2] / 100), 20, C.orange);
      var v2 = TX(g, 300 + 440 * (r[2] / 100), y + 40, r[2].toFixed(1) + " Manual-CoT (8-shot)", { fill: C.orange, "font-size": 14 });
      made.push([b2, v2]);
    }
    y += 58;
  }
  var fin = TX(g, 60, y + 16, "PS+ reaches 76.7 with zero demos vs Manual-CoT 77.6 with 8 hand-written chains.", { fill: C.ink, "font-size": 16 });
  return { update: function (t) {
    for (var j = 0; j < made.length; j++) {
      var grp = made[j];
      for (var k = 0; k < grp.length; k++) fade(grp[k], ease(t * 3 - 0.2 - j * 0.25));
    }
    fade(fin, ease(t * 3 - 2.2));
  } };
});  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PLAN-AND-SOLVE PROMPTING", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One trigger swap - 'devise a plan, then execute' - closes most of the gap to 8-shot CoT", { "font-size": 17, fill: C.sub });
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
