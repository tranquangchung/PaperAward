/* Hi Robot: two minds, one robot — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/hirobot-icml2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* local helper: vertical arrow (engine's arrow() is horizontal only) */
  function varrow(g, x, y1, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y1 + 2, stroke: color, "stroke-width": w || 3 }, grp);
    var down = y2 > y1;
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 " + (down ? -9 : 9) + " h10 z", fill: color, opacity: 0 }, grp);
    return { g: grp, grow: function (e) { ln.setAttribute("y2", y1 + (y2 - y1) * e); hd.setAttribute("opacity", e > 0.03 ? 1 : 0); } };
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, "stroke-width": 2 }, g);
  }

  /* ---------- Scene 1: the problem ---------- */
  step("A flat VLA hears \"clean only the trash, not dishes\" - but has no step that re-checks the prompt.",
       "Flat VLAs map one prompt to actions end to end; live corrections have nowhere to land.",
       function (g) {
    var pc = S("g", {}, g);
    box(pc, 40, 116, 400, 128, "#161d26", C.line);
    TX(pc, 58, 146, "User (multi-stage + live):", { "font-weight": 700, fill: C.ink, "font-size": 15 });
    TX(pc, 58, 174, "\"Clean up only the trash,", { "font-size": 16 });
    TX(pc, 58, 198, "but not the dishes...\"", { "font-size": 16 });
    TX(pc, 58, 228, "mid-task: \"that's not trash!\"", { "font-size": 16, fill: C.orange });
    var vb = S("g", {}, g);
    box(vb, 90, 320, 300, 84, "#1a2230", C.blue);
    TX(vb, 240, 354, "Flat VLA (pi0)", { "text-anchor": "middle", "font-weight": 800, fill: C.blue, "font-size": 19 });
    TX(vb, 240, 380, "prompt in, actions out - no re-plan hook", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var av = varrow(g, 240, 250, 314, C.blue);
    S("rect", { x: 520, y: 386, width: 360, height: 10, fill: "#2a3440" }, g);
    TX(g, 520, 420, "table", { "font-size": 13, fill: C.dim });
    var trash = S("g", {}, g);
    S("rect", { x: 790, y: 306, width: 76, height: 80, rx: 6, fill: "#232c37", stroke: C.line }, trash);
    TX(trash, 828, 352, "trash", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    var bowl = S("circle", { cx: 570, cy: 368, r: 15, fill: C.orange }, g);
    var fx = S("g", { opacity: 0 }, g);
    var xl = S("line", { x1: 808, y1: 250, x2: 848, y2: 290, stroke: C.red, "stroke-width": 6 }, fx);
    var xl2 = S("line", { x1: 848, y1: 250, x2: 808, y2: 290, stroke: C.red, "stroke-width": 6 }, fx);
    TX(fx, 640, 250, "bowl to the trash anyway", { "text-anchor": "middle", "font-weight": 700, fill: C.red, "font-size": 17 });
    TX(fx, 640, 180, "no step re-reads the prompt or the user", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
    TX(fx, 640, 206, "The correction lands nowhere.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
    return { update: function (t) {
      av.grow(ease(clamp(t / 0.22)));
      var mv = ease(clamp((t - 0.25) / 0.35));
      bowl.setAttribute("cx", lerp(570, 828, mv));
      bowl.setAttribute("cy", lerp(368, 306, Math.min(1, mv * 1.5)));
      fx.setAttribute("opacity", ease(clamp((t - 0.62) / 0.2)));
    } };
  });

  /* ---------- Scene 2: the hierarchy ---------- */
  step("Hi Robot splits one policy in two: a slow VLM picks the next skill, a fast VLA executes it.",
       "System 2 deliberates over language and pixels; System 1 controls the arm at 10 Hz.",
       function (g) {
    var faders = [];
    function F(el, t0, t1) { faders.push([el, t0, t1]); return el; }
    var inp = F(S("g", {}, g), 0.0, 0.12);
    box(inp, 40, 150, 210, 190, "#161d26", C.line);
    TX(inp, 145, 180, "Observation", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 17 });
    TX(inp, 60, 212, "base + wrist images", { "font-size": 14 });
    TX(inp, 60, 238, "user prompt l_t", { "font-size": 14 });
    TX(inp, 60, 264, "joints q_t", { "font-size": 14 });
    TX(inp, 60, 306, "images -> both levels", { "font-size": 12, fill: C.dim });
    var a1 = arrow(g, 258, 195, 62, C.teal);
    var hi = F(S("g", {}, g), 0.28, 0.42);
    box(hi, 330, 150, 270, 90, "#1a2230", C.teal);
    TX(hi, 465, 184, "High-level VLM", { "text-anchor": "middle", "font-weight": 800, fill: C.teal, "font-size": 19 });
    TX(hi, 465, 210, "System 2: slow, deliberative", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var va2 = varrow(g, 465, 244, 278, C.teal); F(va2.g, 0.44, 0.54);
    var cmd = F(S("g", {}, g), 0.5, 0.62);
    box(cmd, 330, 282, 270, 58, "#12241f", C.teal);
    TX(cmd, 465, 306, "\"pick up one piece of lettuce\"", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 15 });
    TX(cmd, 465, 328, "+ says \"Got it!\" via TTS", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var va3 = varrow(g, 465, 344, 396, C.orange); F(va3.g, 0.6, 0.7);
    var lo = F(S("g", {}, g), 0.66, 0.78);
    box(lo, 330, 400, 270, 84, "#1a2230", C.orange);
    TX(lo, 465, 432, "Low-level VLA (pi0)", { "text-anchor": "middle", "font-weight": 800, fill: C.orange, "font-size": 19 });
    TX(lo, 465, 458, "System 1: fast, reactive control", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var byp = F(S("g", {}, g), 0.66, 0.78);
    S("line", { x1: 145, y1: 344, x2: 145, y2: 442, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, byp);
    S("line", { x1: 145, y1: 442, x2: 324, y2: 442, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, byp);
    TX(byp, 155, 372, "joints (+ images)", { "font-size": 12, fill: C.dim });
    var a4 = arrow(g, 608, 442, 62, C.orange);
    var out = F(S("g", {}, g), 0.8, 0.92);
    box(out, 678, 400, 240, 84, "#161d26", C.line);
    TX(out, 798, 432, "action chunks A_t", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 17 });
    TX(out, 798, 458, "~10 Hz (50 Hz chunked)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    return { update: function (t) {
      for (var i = 0; i < faders.length; i++) faders[i][0].setAttribute("opacity", ease(clamp((t - faders[i][1]) / (faders[i][2] - faders[i][1]))));
      a1.grow(ease(clamp((t - 0.12) / 0.14)));
      va2.grow(ease(clamp((t - 0.44) / 0.1)));
      va3.grow(ease(clamp((t - 0.6) / 0.1)));
      a4.grow(ease(clamp((t - 0.76) / 0.12)));
    } };
  });
  /* ---------- Scene 3: two clocks ---------- */
  step("The high level replans every second - or the instant the user interrupts. The low level never stops moving.",
       "One slow clock for language, one fast clock for motors; they run independently.",
       function (g) {
    TX(g, 60, 150, "High level (System 2)", { "font-weight": 700, fill: C.teal, "font-size": 17 });
    S("line", { x1: 60, y1: 190, x2: 900, y2: 190, stroke: C.line, "stroke-width": 2 }, g);
    var topT = [], i;
    for (i = 0; i <= 8; i++) {
      var tx = 80 + i * 100;
      topT.push([S("line", { x1: tx, y1: 178, x2: tx, y2: 202, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g), 0.05 + i * 0.035]);
    }
    var burst = S("g", { opacity: 0 }, g);
    S("circle", { cx: 530, cy: 190, r: 13, fill: "none", stroke: C.red, "stroke-width": 3 }, burst);
    S("circle", { cx: 530, cy: 190, r: 20, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0.5 }, burst);
    TX(burst, 530, 140, "user: \"that's not trash!\"", { "text-anchor": "middle", "font-weight": 700, fill: C.red, "font-size": 16 });
    TX(burst, 530, 232, "interjection -> replan NOW", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
    TX(g, 60, 300, "Low level (System 1)", { "font-weight": 700, fill: C.orange, "font-size": 17 });
    S("line", { x1: 60, y1: 340, x2: 900, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    var botT = [];
    for (i = 0; i <= 46; i++) {
      botT.push([S("line", { x1: 70 + i * 18, y1: 330, x2: 70 + i * 18, y2: 350, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g), 0.25 + i * 0.011]);
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 60, 420, "~10 Hz control (50 Hz with action chunking): smooth motion between replans.", { "font-size": 16 });
    TX(note, 60, 448, "High level: 1 s max between plans - or zero when you're interrupted.", { "font-size": 16 });
    return { update: function (t) {
      for (var j = 0; j < topT.length; j++) topT[j][0].setAttribute("opacity", t >= topT[j][1] ? 1 : 0);
      for (var k = 0; k < botT.length; k++) botT[k][0].setAttribute("opacity", t >= botT[k][1] ? 1 : 0);
      burst.setAttribute("opacity", ease(clamp((t - 0.42) / 0.15)));
      note.setAttribute("opacity", ease(clamp((t - 0.72) / 0.2)));
    } };
  });

  /* ---------- Scene 4: synthetic dialogue data ---------- */
  step("Demos only say \"make a sandwich\". A generator VLM invents the conversations that led to each 1-3 s skill.",
       "Training data for the high level is manufactured from labeled demos - skills first, dialogue second.",
       function (g) {
    TX(g, 60, 140, "1. Teleop demos", { "font-weight": 700, fill: C.ink, "font-size": 16 });
    box(g, 50, 156, 240, 54, "#161d26", C.line);
    TX(g, 170, 180, "D_demo", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 16 });
    TX(g, 170, 200, "coarse goal: \"make a sandwich\"", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
    TX(g, 60, 250, "2. Cut into skills", { "font-weight": 700, fill: C.ink, "font-size": 16 });
    var segs = [], i;
    for (i = 0; i < 6; i++) {
      segs.push([S("rect", { x: 52 + i * 39, y: 266, width: 33, height: 28, rx: 5, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g), 0.15 + i * 0.05]);
    }
    TX(g, 60, 322, "1-3 s skills + motion primitives -> D_labeled", { "font-size": 13, fill: C.dim });
    var a1 = arrow(g, 300, 280, 60, C.teal);
    var gen = S("g", { opacity: 0 }, g);
    box(gen, 368, 210, 240, 140, "#1a2230", C.teal);
    TX(gen, 488, 244, "Data-generator VLM", { "text-anchor": "middle", "font-weight": 800, fill: C.teal, "font-size": 18 });
    TX(gen, 488, 272, "conditions on: skill label,", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    TX(gen, 488, 292, "prior skills, images, prompt P", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    TX(gen, 488, 322, "\"imagine the dialogue\"", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    var a2 = arrow(g, 616, 280, 60, C.blue);
    var bub = S("g", { opacity: 0 }, g);
    box(bub, 684, 168, 236, 64, "#16202c", C.blue);
    TX(bub, 700, 194, "user: \"I'm lactose intolerant\"", { "font-size": 14, fill: C.ink });
    TX(bub, 700, 216, "(situated correction, etc.)", { "font-size": 12, fill: C.dim });
    var bub2 = S("g", { opacity: 0 }, g);
    box(bub2, 684, 252, 236, 56, "#12241f", C.teal);
    TX(bub2, 700, 276, "robot: \"No cheese, got it!\"", { "font-size": 14, fill: C.ink });
    TX(bub2, 700, 296, "confirmations / clarifications", { "font-size": 12, fill: C.dim });
    var train = S("g", { opacity: 0 }, g);
    box(train, 240, 400, 480, 62, "#1a2230", C.orange);
    TX(train, 480, 426, "train high level: D_syn  +  D_labeled", { "text-anchor": "middle", "font-weight": 700, fill: C.orange, "font-size": 17 });
    TX(train, 480, 450, "cross-entropy next-token prediction", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    S("line", { x1: 170, y1: 336, x2: 170, y2: 431, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, train);
    S("line", { x1: 170, y1: 431, x2: 236, y2: 431, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, train);
    S("line", { x1: 800, y1: 320, x2: 800, y2: 431, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, train);
    S("line", { x1: 724, y1: 431, x2: 800, y2: 431, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, train);
    return { update: function (t) {
      for (var j = 0; j < segs.length; j++) segs[j][0].setAttribute("opacity", ease(clamp((t - segs[j][1]) / 0.08)));
      a1.grow(ease(clamp((t - 0.32) / 0.12)));
      gen.setAttribute("opacity", ease(clamp((t - 0.4) / 0.12)));
      a2.grow(ease(clamp((t - 0.52) / 0.12)));
      bub.setAttribute("opacity", ease(clamp((t - 0.62) / 0.1)));
      bub2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.1)));
      train.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15)));
    } };
  });

  /* ---------- Scene 5: mid-task feedback ---------- */
  step("Mid-task, the user says \"that's not trash\" - the interjection forces an immediate replan and the bowl goes back.",
       "Responses are situated: the high level grounds every word in what the cameras currently see.",
       function (g) {
    var chipOld = S("g", {}, g);
    box(chipOld, 60, 120, 320, 56, "#1a2230", C.line);
    TX(chipOld, 220, 154, "command: \"put in trash\"", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 17 });
    var chipNew = S("g", { opacity: 0 }, g);
    box(chipNew, 60, 120, 320, 56, "#12241f", C.teal);
    TX(chipNew, 220, 154, "command: \"open gripper\"", { "text-anchor": "middle", "font-weight": 700, fill: C.teal, "font-size": 17 });
    var hl = S("g", {}, g);
    box(hl, 60, 220, 320, 76, "#161d26", C.line);
    TX(hl, 220, 252, "High-level VLM", { "text-anchor": "middle", "font-weight": 700, fill: C.teal, "font-size": 16 });
    TX(hl, 220, 278, "sees the bowl + hears the correction", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var flash = S("circle", { cx: 220, cy: 258, r: 60, fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
    var bubble = S("g", { opacity: 0 }, g);
    box(bubble, 80, 340, 280, 58, "#241a20", C.red);
    TX(bubble, 220, 366, "user: \"that's not trash!\"", { "text-anchor": "middle", "font-weight": 700, fill: C.ink, "font-size": 16 });
    TX(bubble, 220, 388, "interjection -> replan now", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
    S("rect", { x: 480, y: 420, width: 120, height: 8, fill: "#2a3440" }, g);
    TX(g, 480, 452, "table", { "font-size": 13, fill: C.dim });
    S("rect", { x: 760, y: 330, width: 80, height: 86, rx: 6, fill: "#232c37", stroke: C.line }, g);
    TX(g, 800, 378, "trash", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    var bowl = S("circle", { cx: 540, cy: 402, r: 15, fill: C.orange }, g);
    var check = S("g", { opacity: 0 }, g);
    S("line", { x1: 500, y1: 300, x2: 514, y2: 316, stroke: C.teal, "stroke-width": 5 }, check);
    S("line", { x1: 514, y1: 316, x2: 540, y2: 284, stroke: C.teal, "stroke-width": 5 }, check);
    TX(check, 620, 306, "bowl goes back - constraint honored", { "font-weight": 700, fill: C.teal, "font-size": 16 });
    return { update: function (t) {
      var up = ease(clamp(t / 0.25));
      var back = ease(clamp((t - 0.68) / 0.28));
      var x = lerp(lerp(540, 795, up), 540, back);
      var y = lerp(lerp(402, 300, Math.min(1, up * 1.5)), 402, back);
      bowl.setAttribute("cx", x); bowl.setAttribute("cy", y);
      bubble.setAttribute("opacity", ease(clamp((t - 0.26) / 0.12)));
      flash.setAttribute("opacity", Math.sin(clamp((t - 0.34) / 0.18) * Math.PI) * 0.9);
      chipOld.setAttribute("opacity", 1 - ease(clamp((t - 0.5) / 0.12)));
      chipNew.setAttribute("opacity", ease(clamp((t - 0.54) / 0.12)));
      check.setAttribute("opacity", ease(clamp((t - 0.88) / 0.1)));
    } };
  });

  /* ---------- Scene 6: headline results ---------- */
  step("Over 40% higher instruction accuracy than GPT-4o on average - and both ablations hurt.",
       "Numbers from the paper text: Figure 5 headline, Figure 7 and Figure 8 average panels.",
       function (g) {
    TX(g, 60, 170, "Main result (Fig 5)", { "font-weight": 700, fill: C.ink, "font-size": 17 });
    var big = S("text", { x: 200, y: 270, "text-anchor": "middle", "font-size": 72, "font-weight": 800, fill: C.teal, opacity: 0 }, g);
    big.textContent = ">40%";
    var lab = S("g", { opacity: 0 }, g);
    TX(lab, 200, 310, "higher instruction accuracy", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
    TX(lab, 200, 336, "than GPT-4o high level (avg)", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(lab, 200, 380, "Hi Robot also approaches the", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    TX(lab, 200, 402, "expert-human oracle (Fig 5)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    S("line", { x1: 430, y1: 130, x2: 430, y2: 460, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 690, 150, "Ablation gaps (avg, Fig 7 / Fig 8)", { "font-weight": 700, fill: C.ink, "font-size": 17, "text-anchor": "middle" });
    var base = 420, sc = 4.6;
    var bars = [
      { x: 545, v: 46, c: C.red, t0: 0.15 },
      { x: 615, v: 39, c: C.red, t0: 0.25 },
      { x: 745, v: 19, c: C.blue, t0: 0.4 },
      { x: 815, v: 34, c: C.blue, t0: 0.5 }
    ];
    var els = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var r = S("rect", { x: b.x, y: base, width: 52, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g);
      var vt = S("text", { x: b.x + 26, y: base - 8, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: b.c, opacity: 0 }, g);
      vt.textContent = b.v + "%";
      els.push([r, vt, b]);
    }
    var ax = S("line", { x1: 500, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var tags = [
      [TX(g, 580, 452, "no synthetic data: IA, TP", { "text-anchor": "middle", "font-size": 13, fill: C.dim, opacity: 0 }), 0.3],
      [TX(g, 810, 452, "flat policy: IA, TP", { "text-anchor": "middle", "font-size": 13, fill: C.dim, opacity: 0 }), 0.55]
    ];
    return { update: function (t) {
      big.setAttribute("opacity", ease(clamp(t / 0.18)));
      lab.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2)));
      for (var j = 0; j < els.length; j++) {
        var e = ease(clamp((t - els[j][2].t0) / 0.18));
        var h = els[j][2].v * sc * e;
        els[j][0].setAttribute("y", base - h);
        els[j][0].setAttribute("height", h);
        els[j][1].setAttribute("opacity", e > 0.9 ? 1 : 0);
        els[j][1].setAttribute("y", base - h - 8);
      }
      for (var k = 0; k < tags.length; k++) tags[k][0].setAttribute("opacity", t >= tags[k][1] ? 1 : 0);
    } };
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
    TX(svg, 40, 54, "Hi Robot: two minds, one robot", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hierarchical vision-language-action models for open-ended instruction following", { "font-size": 17, fill: C.sub });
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