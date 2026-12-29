/* cotvla-cvpr2025.js — animation for "CoT-VLA: Visual Chain-of-Thought Reasoning
   for Vision-Language-Action Models" — Zhao et al. — CVPR 2025. 6 scenes:
   reflex vs deliberate -> two phases + hybrid attention -> action tokens ->
   LIBERO -> Franka real robot -> headline. */
(function () {
  "use strict";
  function S(tag, attrs, parent) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(g, x, y, txt, o) {
    o = o || {};
    var el = document.createElementNS("http://www.w3.org/2000/svg", "text");
    el.setAttribute("x", x); el.setAttribute("y", y);
    el.setAttribute("font-family", "Inter, 'Segoe UI', sans-serif");
    el.setAttribute("font-size", o["font-size"] || 12.5);
    if (o["font-weight"]) el.setAttribute("font-weight", o["font-weight"]);
    if (o.fill) el.setAttribute("fill", o.fill);
    if (o["text-anchor"]) el.setAttribute("text-anchor", o["text-anchor"]);
    if (o["letter-spacing"]) el.setAttribute("letter-spacing", o["letter-spacing"]);
    el.textContent = txt;
    g.appendChild(el);
    return el;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrowHead(x, y, dir, color, parent) {
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    var d = { l: "M0,0 L8,-4 L8,4 Z", r: "M0,0 L-8,-4 L-8,4 Z", u: "M0,0 L-4,8 L4,8 Z", d: "M0,0 L-4,-8 L4,-8 Z" }[dir];
    p.setAttribute("d", d);
    p.setAttribute("transform", "translate(" + x + "," + y + ")");
    p.setAttribute("fill", color);
    (parent || gMain).appendChild(p);
  }
  function strip(g, y, txt, color) {
    var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("x", 155); r.setAttribute("y", y - 17); r.setAttribute("width", 650); r.setAttribute("height", 30);
    r.setAttribute("rx", 8); r.setAttribute("fill", "#141a21"); r.setAttribute("stroke", color);
    g.appendChild(r);
    TX(g, 480, y + 3, txt, { "font-size": 12.5, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h);
    r.setAttribute("rx", 10); r.setAttribute("fill", "#10161c"); r.setAttribute("stroke", color);
    g.appendChild(r);
  }
  function dot(g, x, y, color) {
    var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 3);
    c.setAttribute("fill", color);
    g.appendChild(c);
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    var w = Math.max(2, wmax * clamp(frac, 0, 1));
    var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", 13);
    r.setAttribute("rx", 3); r.setAttribute("fill", color);
    g.appendChild(r);
    if (valTxt) TX(g, x + w + 8, y + 11, valTxt, { "font-size": 11.5, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", r);
    c.setAttribute("fill", color);
    g.appendChild(c);
    TX(g, x, y + 4, label, { "font-size": 11, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: reflex vs deliberate ============ */
  step("A vanilla VLA reacts; CoT-VLA deliberates — the difference is one generated picture",
    "Same inputs, same 7B backbone — the difference is what happens in between.", function (g) {
    /* top lane: vanilla */
    TX(g, 45, 140, "VANILLA VLA — REFLEX ARC", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    card(g, 45, 152, 470, 96, C.grey);
    /* inputs */
    card(g, 60, 172, 88, 56, C.blue);
    TX(g, 104, 196, "obs image", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
    TX(g, 104, 212, "s(t)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    card(g, 160, 172, 72, 56, C.teal);
    TX(g, 196, 196, "text", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 196, 212, "l", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    /* arrow */
    var ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln.setAttribute("x1", 242); ln.setAttribute("y1", 200); ln.setAttribute("x2", 300); ln.setAttribute("y2", 200);
    ln.setAttribute("stroke", C.sub); ln.setAttribute("stroke-width", 2);
    g.appendChild(ln);
    arrowHead(306, 200, "r", C.sub, g);
    /* model box */
    card(g, 312, 172, 108, 56, C.grey);
    TX(g, 366, 196, "VLA (causal)", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    TX(g, 366, 212, "no reasoning", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    var ln2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln2.setAttribute("x1", 424); ln2.setAttribute("y1", 200); ln2.setAttribute("x2", 448); ln2.setAttribute("y2", 200);
    ln2.setAttribute("stroke", C.sub); ln2.setAttribute("stroke-width", 2);
    g.appendChild(ln2);
    arrowHead(454, 200, "r", C.sub, g);
    card(g, 460, 178, 44, 44, C.orange);
    TX(g, 482, 204, "act", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

    /* bottom lane: CoT-VLA */
    TX(g, 45, 288, "CoT-VLA — DELIBERATE, THEN ACT", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    card(g, 45, 300, 470, 128, C.teal);
    card(g, 60, 366, 68, 44, C.blue);
    TX(g, 94, 386, "obs", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
    TX(g, 94, 400, "s(t)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    card(g, 138, 366, 62, 44, C.teal);
    TX(g, 169, 386, "text", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 169, 400, "l", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    card(g, 214, 360, 118, 56, C.grey);
    TX(g, 273, 382, "VILA-U 7B", { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 273, 398, "understand+generate", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    var ln3 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln3.setAttribute("x1", 208); ln3.setAttribute("y1", 388); ln3.setAttribute("x2", 212); ln3.setAttribute("y2", 388);
    ln3.setAttribute("stroke", C.sub); ln3.setAttribute("stroke-width", 2);
    g.appendChild(ln3);
    arrowHead(212, 388, "r", C.sub, g);
    /* goal image box */
    card(g, 348, 322, 92, 50, C.blue);
    TX(g, 394, 342, "goal image", { "font-size": 10.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 394, 358, "imagine first", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    var ln4 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln4.setAttribute("x1", 336); ln4.setAttribute("y1", 372); ln4.setAttribute("x2", 356); ln4.setAttribute("y2", 350);
    ln4.setAttribute("stroke", C.blue); ln4.setAttribute("stroke-width", 2);
    g.appendChild(ln4);
    arrowHead(358, 348, "r", C.blue, g);
    /* action chunk */
    var ln5 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln5.setAttribute("x1", 336); ln5.setAttribute("y1", 390); ln5.setAttribute("x2", 356); ln5.setAttribute("y2", 392);
    ln5.setAttribute("stroke", C.orange); ln5.setAttribute("stroke-width", 2);
    g.appendChild(ln5);
    arrowHead(358, 392, "r", C.orange, g);
    card(g, 364, 374, 100, 34, C.orange);
    TX(g, 414, 395, "10 actions", { "font-size": 10.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 348, 316, "1 THINK (Eq. 2)", { "font-size": 9.5, "font-weight": 700, fill: C.blue });
    TX(g, 348, 424, "2 ACT (Eq. 3)", { "font-size": 9.5, "font-weight": 700, fill: C.orange });

    /* right card */
    card(g, 535, 152, 380, 276, C.purple);
    TX(g, 550, 178, "WHAT THE REFLEX ARC LOSES", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    TX(g, 550, 206, "No temporal planning", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 224, "actions come straight from pixels —", { "font-size": 11, fill: C.sub });
    TX(g, 550, 239, "nothing states what success looks like.", { "font-size": 11, fill: C.sub });
    TX(g, 550, 265, "Only action-annotated demos", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 283, "every training frame needs robot actions —", { "font-size": 11, fill: C.sub });
    TX(g, 550, 298, "the scarce kind of data.", { "font-size": 11, fill: C.sub });
    TX(g, 550, 324, "Wrong-task failures", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 342, "when initial frames look alike (LIBERO-", { "font-size": 11, fill: C.sub });
    TX(g, 550, 357, "Spatial), baselines chase visual cues and", { "font-size": 11, fill: C.sub });
    TX(g, 550, 372, "ignore the instruction. CoT-VLA's goal", { "font-size": 11, fill: C.sub });
    TX(g, 550, 387, "image is language-grounded, so it doesn't.", { "font-size": 11, fill: C.sub });
    TX(g, 550, 414, "CoT-VLA trains 'think' on action-less video too.", { "font-size": 11, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Chain-of-thought for a robot can be a picture of the goal, not a sentence.", C.teal);
  });

  /* ============ Scene 2: two phases + hybrid attention ============ */
  step("Phase 1 paints the goal with causal attention; phase 2 decodes all actions with full attention",
    "One token stream, two attention modes — the switch is three special tokens.", function (g) {
    /* left: token stream with attention modes */
    card(g, 45, 126, 470, 310, C.blue);
    TX(g, 60, 150, "ONE TOKEN STREAM — TWO ATTENTION MODES", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.2 });
    var toks = [["obs", C.blue], ["obs", C.blue], ["txt", C.teal], ["txt", C.teal], ["goal", C.blue], ["goal", C.blue], ["[x]", C.orange], ["[θ]", C.orange], ["[g]", C.orange], ["a1", C.orange], ["a2", C.orange], ["…", C.orange], ["a10", C.orange]];
    for (var i = 0; i < toks.length; i++) {
      var x = 62 + i * 34;
      card(g, x, 176, 28, 26, toks[i][1]);
      TX(g, x + 14, 193, toks[i][0], { "font-size": 9.5, "font-weight": 700, fill: toks[i][1], "text-anchor": "middle" });
    }
    /* bracket causal */
    var b1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    b1.setAttribute("d", "M62,214 L62,222 L260,222 L260,214");
    b1.setAttribute("stroke", C.blue); b1.setAttribute("fill", "none"); b1.setAttribute("stroke-width", 1.5);
    g.appendChild(b1);
    TX(g, 161, 240, "CAUSAL — image & text tokens", { "font-size": 10, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 161, 255, "sees only the past; goal drawn in order", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    /* bracket full */
    var b2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    b2.setAttribute("d", "M266,214 L266,222 L496,222 L496,214");
    b2.setAttribute("stroke", C.orange); b2.setAttribute("fill", "none"); b2.setAttribute("stroke-width", 1.5);
    g.appendChild(b2);
    TX(g, 381, 240, "FULL — the whole action chunk", { "font-size": 10, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 381, 255, "every action token sees every other", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    /* mini mask */
    TX(g, 60, 284, "Attention mask sketch:", { "font-size": 11, "font-weight": 700, fill: C.sub });
    for (var r2 = 0; r2 < 6; r2++) {
      for (var c2 = 0; c2 < 6; c2++) {
        var on = r2 < 3 ? (c2 <= r2 + 2) : true;
        var rr = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rr.setAttribute("x", 60 + c2 * 18); rr.setAttribute("y", 294 + r2 * 18);
        rr.setAttribute("width", 15); rr.setAttribute("height", 15);
        rr.setAttribute("rx", 2);
        rr.setAttribute("fill", on ? (r2 < 3 ? C.blue : C.orange) : "#232c36");
        g.appendChild(rr);
      }
    }
    TX(g, 178, 310, "top rows (image/text): causal —", { "font-size": 10, fill: C.sub });
    TX(g, 178, 326, "lower-triangle only", { "font-size": 10, fill: C.sub });
    TX(g, 178, 350, "bottom rows (actions): fully dense —", { "font-size": 10, fill: C.sub });
    TX(g, 178, 366, "parallel decoding, all pairs interact", { "font-size": 10, fill: C.sub });
    TX(g, 60, 420, "[x], [θ], [g] = special tokens that flip the mask.", { "font-size": 10.5, fill: C.dim });

    /* right card: two equations */
    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 150, "THE TWO PHASES", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    TX(g, 550, 178, "1. THINK VISUALLY (Eq. 2)", { "font-size": 11, "font-weight": 700, fill: C.blue });
    TX(g, 550, 200, "s(t+n) ~ P( s(t+n) | s(t), l )", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 220, "predict the scene n frames ahead;", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 235, "n uniform in [nl, nu] per dataset.", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 252, "Trained on robot demos AND action-less video.", { "font-size": 10.5, "font-weight": 700, fill: C.teal });
    TX(g, 550, 282, "2. ACT (Eq. 3)", { "font-size": 11, "font-weight": 700, fill: C.orange });
    TX(g, 550, 304, "{a(t)...a(t+m)} ~ P( . | s(t), l, s(t+n) )", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 324, "a chunk of m = 10 actions conditioned", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 339, "on observation, instruction, imagined goal.", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 356, "Trained on robot demos only — they're", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 371, "the only data carrying actions.", { "font-size": 10.5, fill: C.sub });
    TX(g, 550, 398, "Total loss: L = L(action) + L(visual)", { "font-size": 11, "font-weight": 700, fill: C.ink });
    TX(g, 550, 416, "(Eqs. 4-6): CE over residual image codes", { "font-size": 10.5, fill: C.dim });
    TX(g, 550, 430, "+ CE over action-bin tokens.", { "font-size": 10.5, fill: C.dim });
    strip(g, 462, "Causal for drawing, full for acting — one 7B model runs both.", C.orange);
  });
  /* ============ Scene 3: action tokens + goal horizon ============ */
  step("Actions become tokens; the goal image gets a schedule",
    "The same 7B vocabulary that spells words now spells motor commands.", function (g) {
    /* left card: tokenization chain */
    card(g, 45, 126, 420, 300, C.purple);
    TX(g, 60, 150, "ACTIONS BECOME TOKENS", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    var boxes = [
      { y: 162, t1: "Continuous 7-dim action", t2: "xyz  ·  rotation  ·  gripper", c: C.blue },
      { y: 224, t1: "Quantize each dim -> 256 bins", t2: "1st-99th percentile of the data", c: C.blue },
      { y: 286, t1: "7 tokens per action step", t2: "reuses the 256 rarest vocab tokens", c: C.orange },
      { y: 348, t1: "Chunk m = 10 -> 70 tokens", t2: "one forward pass emits the whole chunk", c: C.teal }
    ];
    boxes.forEach(function (b) {
      var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", 60); r.setAttribute("y", b.y); r.setAttribute("width", 390); r.setAttribute("height", 46);
      r.setAttribute("rx", 7); r.setAttribute("fill", "#141a21"); r.setAttribute("stroke", b.c);
      g.appendChild(r);
      TX(g, 74, b.y + 19, b.t1, { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(g, 74, b.y + 37, b.t2, { "font-size": 10.5, fill: C.sub });
    });
    arrowHead(255, 220, "d", C.dim, g);
    S("line", { x1: 255, y1: 208, x2: 255, y2: 220, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(255, 282, "d", C.dim, g);
    S("line", { x1: 255, y1: 270, x2: 255, y2: 282, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(255, 344, "d", C.dim, g);
    S("line", { x1: 255, y1: 332, x2: 255, y2: 344, stroke: C.dim, "stroke-width": 1.5 }, g);
    /* right card: horizon table */
    card(g, 495, 126, 420, 300, C.blue);
    TX(g, 510, 150, "GOAL-IMAGE HORIZON  n  (STEPS AHEAD)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.2 });
    var rows = [
      ["Bridge", "5-10"], ["RT-1", "5-10"], ["TOTO", "20-24"], ["VIOLA", "15-20"],
      ["RoboTurk", "1-2"], ["Jaco / Fanuc", "10-15"], ["UR5", "5-10"], ["S2S / EPIC-100", "5-7"]
    ];
    rows.forEach(function (r, i) {
      var y = 174 + i * 19;
      TX(g, 510, y, r[0], { "font-size": 11.5, fill: C.ink });
      TX(g, 895, y, r[1], { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      if (i < rows.length - 1) S("line", { x1: 510, y1: y + 6, x2: 895, y2: y + 6, stroke: C.line, "stroke-width": 0.5 }, g);
    });
    S("line", { x1: 510, y1: 322, x2: 895, y2: 322, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 510, 344, "Goal frames are trained on robot demos AND video;", { "font-size": 10.5, fill: C.sub });
    TX(g, 510, 360, "action tokens on robot demos only (Eqs. 4-6).", { "font-size": 10.5, fill: C.sub });
    TX(g, 510, 384, "256 image tokens per chunk is the price of", { "font-size": 10.5, fill: C.dim });
    TX(g, 510, 400, "seeing the goal — ~7x slower decode.", { "font-size": 10.5, fill: C.dim });
    strip(g, 462, "The same vocabulary that spells words now spells motor commands.", C.purple);
  });

  /* ============ Scene 4: LIBERO results ============ */
  step("LIBERO: CoT-VLA leads every suite, by far on long tasks",
    "Average success over 40 tasks, 3 seeds each.", function (g) {
    /* left: average bars */
    card(g, 45, 126, 420, 300, C.teal);
    TX(g, 60, 150, "LIBERO — AVERAGE SUCCESS (%)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.2 });
    var bars = [
      { n: "Diffusion Policy", v: 72.4, c: C.grey },
      { n: "Octo", v: 75.1, c: C.blue },
      { n: "OpenVLA", v: 76.5, c: C.orange },
      { n: "CoT-VLA", v: 81.13, c: C.teal }
    ];
    bars.forEach(function (b, i) {
      var y = 172 + i * 42;
      TX(g, 60, y + 11, b.n, { "font-size": 11.5, "font-weight": i === 3 ? 700 : 400, fill: i === 3 ? C.teal : C.sub });
      hbar(g, 175, y, 200, b.v / 100, b.c, b.v.toFixed(i === 3 ? 2 : 1));
    });
    S("line", { x1: 60, y1: 350, x2: 445, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 60, 372, "4 suites x 10 tasks · 50 demos each · 3 seeds", { "font-size": 10.5, fill: C.sub });
    TX(g, 60, 390, "+4.6 pts over the best baseline, std ~0.6 —", { "font-size": 10.5, fill: C.sub });
    TX(g, 60, 406, "far outside the noise.", { "font-size": 10.5, fill: C.sub });
    /* right: per-suite pairs */
    card(g, 495, 126, 420, 300, C.orange);
    TX(g, 510, 150, "PER-SUITE: CoT-VLA vs OpenVLA", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    S("rect", { x: 510, y: 160, width: 10, height: 10, fill: C.teal }, g);
    TX(g, 526, 169, "CoT-VLA", { "font-size": 10.5, fill: C.sub });
    S("rect", { x: 600, y: 160, width: 10, height: 10, fill: C.orange }, g);
    TX(g, 616, 169, "OpenVLA", { "font-size": 10.5, fill: C.sub });
    var suites = [
      ["Spatial", 87.5, 84.7], ["Object", 91.6, 88.4], ["Goal", 87.6, 79.2], ["Long", 69.0, 53.7]
    ];
    suites.forEach(function (s, i) {
      var y = 192 + i * 48;
      TX(g, 510, y + 11, s[0], { "font-size": 11.5, fill: C.ink });
      hbar(g, 590, y, 210, s[1] / 100, C.teal, s[1].toFixed(1));
      hbar(g, 590, y + 18, 210, s[2] / 100, C.orange, s[2].toFixed(1));
    });
    S("line", { x1: 510, y1: 386, x2: 895, y2: 386, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 510, 408, "Long-horizon: 69.0 vs 53.7 — the planning gap.", { "font-size": 11, "font-weight": 600, fill: C.teal });
    strip(g, 462, "Planning pays where memory is tested: Long-horizon 69.0 vs 53.7.", C.teal);
  });
  /* ============ Scene 5: Franka real robot ============ */
  step("Real Franka robot: visual CoT survives multi-instruction tasks",
    "Six tabletop tasks, 10-150 demos each, separate model per task.", function (g) {
    /* left: average bars */
    card(g, 45, 126, 400, 300, C.teal);
    TX(g, 60, 150, "FRANKA — AVERAGE SUCCESS (%)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.2 });
    var bars = [
      { n: "Diffusion Policy", v: 51.2, c: C.grey },
      { n: "Octo", v: 41.5, c: C.blue },
      { n: "OpenVLA", v: 67.3, c: C.orange },
      { n: "CoT-VLA", v: 78.8, c: C.teal }
    ];
    bars.forEach(function (b, i) {
      var y = 172 + i * 42;
      TX(g, 60, y + 11, b.n, { "font-size": 11.5, "font-weight": i === 3 ? 700 : 400, fill: i === 3 ? C.teal : C.sub });
      hbar(g, 180, y, 175, b.v / 100, b.c, b.v.toFixed(1));
    });
    S("line", { x1: 60, y1: 350, x2: 425, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 60, 372, "3 single-instruction + 3 multi-instruction tasks.", { "font-size": 10.5, fill: C.sub });
    TX(g, 60, 390, "DP collapses on multi-instruction (down to 19.4%);", { "font-size": 10.5, fill: C.sub });
    TX(g, 60, 406, "CoT-VLA holds at 69-94%.", { "font-size": 10.5, fill: C.sub });
    /* right: per-task CoT vs OpenVLA */
    card(g, 475, 126, 440, 300, C.orange);
    TX(g, 490, 150, "PER-TASK: CoT-VLA vs OpenVLA (%)", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    S("rect", { x: 490, y: 160, width: 10, height: 10, fill: C.teal }, g);
    TX(g, 506, 169, "CoT-VLA", { "font-size": 10.5, fill: C.sub });
    S("rect", { x: 580, y: 160, width: 10, height: 10, fill: C.orange }, g);
    TX(g, 596, 169, "OpenVLA", { "font-size": 10.5, fill: C.sub });
    var tasks = [
      ["Put carrot in bowl", 73.3, 60.0],
      ["Put corn in bowl", 60.0, 53.3],
      ["Flip pot upright", 86.7, 93.3],
      ["Move <obj>  (multi)", 69.4, 69.4],
      ["Knock <obj>  (multi)", 94.4, 77.8],
      ["Cover <obj>  (multi)", 88.8, 50.0]
    ];
    tasks.forEach(function (t, i) {
      var y = 186 + i * 36;
      TX(g, 490, y + 10, t[0], { "font-size": 10.5, fill: C.ink });
      hbar(g, 640, y, 160, t[1] / 100, C.teal, t[1].toFixed(1));
      hbar(g, 640, y + 15, 160, t[2] / 100, C.orange, t[2].toFixed(1));
    });
    TX(g, 490, 410, "Only loss: flipping the pot. Everywhere else: ahead or tied.", { "font-size": 10.5, fill: C.dim });
    strip(g, 462, "Real robot: 78.8 vs 67.3 — +17% relative over the best baseline.", C.teal);
  });

  /* ============ Scene 6: headline ============ */
  step("Headline: painting the goal first lifts sim AND real robots",
    "CoT-VLA — visual chain-of-thought for vision-language-action models.", function (g) {
    /* stat tiles */
    var tiles = [
      { x: 45, big: "+6%", small: "simulation", line1: "LIBERO avg 81.13 vs 76.5", line2: "vs the strongest VLA baseline", c: C.teal },
      { x: 350, big: "+17%", small: "real robot", line1: "Franka avg 78.8 vs 67.3", line2: "relative gain over OpenVLA", c: C.teal },
      { x: 655, big: "+40", small: "points, absolute", line1: "goal-image conditioned: 60% vs", line2: "generated goal: 20% (Table 3)", c: C.purple }
    ];
    tiles.forEach(function (t) {
      card(g, t.x, 130, 260, 128, t.c);
      TX(g, t.x + 130, 178, t.big, { "font-size": 34, "font-weight": 800, fill: t.c, "text-anchor": "middle" });
      TX(g, t.x + 130, 200, t.small, { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle", "letter-spacing": 1.2 });
      TX(g, t.x + 130, 222, t.line1, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, t.x + 130, 238, t.line2, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    });
    /* why card */
    card(g, 45, 278, 870, 150, C.blue);
    TX(g, 60, 302, "WHY IT STUCK", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    var bullets = [
      "1. The plan is a picture: the goal image is something the policy can condition on directly.",
      "2. One 7B backbone both imagines and acts — no separate planner, no extra training data.",
      "3. Video pretraining matters: Franka average jumps 53.7 -> 78.8 with it (Fig. 6b).",
      "4. Cost of seeing: 256 image tokens per chunk — about 7x slower decoding, accepted."
    ];
    bullets.forEach(function (b, i) {
      TX(g, 60, 328 + i * 24, b, { "font-size": 11.5, fill: C.ink });
    });
    strip(g, 462, "A robot that sketches its goal before it moves beats reflexes — in sim and on steel.", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CoT-VLA: Visual Chain-of-Thought for Vision-Language-Action", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhao et al. — CVPR 2025 — a 7B VLA that paints its goal before moving", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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