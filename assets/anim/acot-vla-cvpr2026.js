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

// Scene definitions for acot-vla-cvpr2026 (ACoT-VLA, CVPR 2026).
// Assembled onto the lample-naacl2016.js header by .cache/build_acotvla_anim.py.

step("Chain-of-thought usually lives in language or pixels; ACoT-VLA moves it into action space.",
  "Language and visual CoT must be translated before a motor head can use them",
  function (g) {
    TX(g, 40, 54, "Where does the reasoning live?", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Three ways to give a VLA policy intermediate guidance", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    var pan = [
      { x: 50, t: "(a) Language CoT", c: C.orange },
      { x: 345, t: "(b) Visual CoT", c: C.blue },
      { x: 640, t: "(c) Action CoT", c: C.teal }
    ];
    pan.forEach(function (p) {
      S("rect", { x: p.x, y: 105, width: 270, height: 200, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, p.x + 16, 133, p.t, { "font-size": "16px", "font-weight": 700, fill: p.c });
    });
    // (a) language bubbles
    S("rect", { x: 75, y: 150, width: 220, height: 36, rx: 18, fill: "#1b2530" }, cg);
    TX(cg, 185, 173, "1. grasp the cup", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 75, y: 196, width: 220, height: 36, rx: 18, fill: "#1b2530" }, cg);
    TX(cg, 185, 219, "2. place it in the tray", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    TX(cg, 185, 275, "sub-task sentences", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    // (b) goal image frame
    S("rect", { x: 370, y: 150, width: 220, height: 100, rx: 6, fill: "#1b2530", stroke: C.blue, "stroke-dasharray": "5,4" }, cg);
    S("circle", { cx: 425, cy: 178, r: 12, fill: C.orange, opacity: 0.85 }, cg);
    S("path", { d: "M 380 240 L 440 190 L 490 235 L 530 200 L 580 240 Z", fill: "#2b3947" }, cg);
    TX(cg, 480, 275, "synthesized goal image", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    // (c) action trajectory
    S("path", { d: "M 665 255 C 700 250, 720 210, 755 205 C 790 200, 810 175, 885 165", fill: "none", stroke: C.teal, "stroke-width": 3 }, cg);
    S("circle", { cx: 665, cy: 255, r: 5, fill: C.teal }, cg);
    S("circle", { cx: 885, cy: 165, r: 5, fill: C.teal }, cg);
    TX(cg, 775, 275, "coarse action trajectory", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    // verdicts
    TX(cg, 185, 330, "needs translation  ✗", { "font-size": "14px", fill: C.red, "text-anchor": "middle" });
    TX(cg, 480, 330, "needs translation  ✗", { "font-size": "14px", fill: C.red, "text-anchor": "middle" });
    TX(cg, 775, 330, "native to the motor  ✓", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    // arrows down to policy
    var a1 = mkArrow(cg, 185, 340, 185, 378, C.dim); a1.setAttribute("opacity", 0);
    var a2 = mkArrow(cg, 480, 340, 480, 378, C.dim); a2.setAttribute("opacity", 0);
    var a3 = mkArrow(cg, 775, 340, 775, 378, C.teal); a3.setAttribute("opacity", 0);
    S("rect", { x: 50, y: 384, width: 860, height: 54, rx: 10, fill: "#10161d", stroke: C.line }, cg);
    TX(cg, 480, 417, "VLA motor policy — consumes action chunks", { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return { update: function (t) {
      cg.setAttribute("opacity", ramp(t, 0.04, 3));
      a1.setAttribute("opacity", ramp(t, 0.42, 3.4));
      a2.setAttribute("opacity", ramp(t, 0.48, 3.4));
      a3.setAttribute("opacity", ramp(t, 0.54, 3.4));
    } };
  });

step("The Explicit Action Reasoner denoises a coarse reference trajectory from shared VLM features.",
  "One shared KV cache feeds an 18-layer reference denoiser — flow matching",
  function (g) {
    TX(g, 40, 54, "EAR: sketch the trajectory first", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "An 18-layer denoiser turns noise into a coarse end-effector sketch", { "font-size": "16px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: 45, y: 120, width: 165, height: 90, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, cg);
    TX(cg, 127, 155, "VLM features", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(cg, 127, 178, "K, V cached once", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 45, y: 240, width: 165, height: 60, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, cg);
    TX(cg, 127, 266, "noisy action", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    TX(cg, 127, 286, "random seed", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    var a1 = mkArrow(cg, 212, 165, 248, 192, C.blue); a1.setAttribute("opacity", 0);
    var a2 = mkArrow(cg, 212, 268, 248, 232, C.orange); a2.setAttribute("opacity", 0);
    S("rect", { x: 250, y: 120, width: 380, height: 190, rx: 8, fill: "#0f151c", stroke: C.line }, cg);
    TX(cg, 440, 145, "flow-matching denoising", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    var pth = S("path", { d: "M 268 278 L 612 190", fill: "none", stroke: C.teal, "stroke-width": 3 }, cg);
    TX(cg, 440, 336, "Self-Attn  →  Cross-Attn(K,V)  →  FFN,  ×18 layers", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    var a3 = mkArrow(cg, 634, 215, 692, 215, C.teal); a3.setAttribute("opacity", 0);
    TX(cg, 704, 186, "reference trajectory", { "font-size": "16px", "font-weight": 700, fill: C.teal });
    TX(cg, 704, 212, "horizon 15 · shift 2", { "font-size": "13px", fill: C.sub });
    TX(cg, 704, 234, "a rough sketch —", { "font-size": "13px", fill: C.sub });
    TX(cg, 704, 252, "deliberately imperfect", { "font-size": "13px", fill: C.sub });
    return { update: function (t) {
      cg.setAttribute("opacity", ramp(t, 0.04, 3));
      a1.setAttribute("opacity", ramp(t, 0.18, 4));
      a2.setAttribute("opacity", ramp(t, 0.26, 4));
      a3.setAttribute("opacity", ramp(t, 0.66, 3.4));
      var amp = 30 * (1 - clamp(ramp(t, 0.12, 1.15), 0, 1));
      var d = "";
      for (var i = 0; i <= 26; i++) {
        var u = i / 26;
        var x = 268 + u * 344;
        var y = 278 - u * 88 + (i % 2 ? 1 : -0.8) * amp * Math.sin(u * 11 + i);
        d += (i ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
      }
      pth.setAttribute("d", d);
    } };
  });

step("The Implicit Action Reasoner reads latent action priors straight out of the VLM's KV cache.",
  "Learnable queries plus tiny projections — the cache is read, never recomputed",
  function (g) {
    TX(g, 40, 54, "IAR: mine the KV cache", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Hidden action hints live inside the VLM's own attention cache", { "font-size": "16px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 5; i++) {
      S("rect", { x: 60, y: 120 + i * 34, width: 180, height: 26, rx: 5, fill: "#141b23", stroke: C.line }, cg);
      TX(cg, 150, 138 + i * 34, "layer " + (i + 1) + "  ·  K, V", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
    }
    TX(cg, 150, 314, "18 VLM layers — shared cache", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 330, y: 96, width: 170, height: 46, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, cg);
    TX(cg, 415, 124, "learnable Q (M = 1)", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    var aq = mkArrow(cg, 415, 144, 415, 166, C.violet); aq.setAttribute("opacity", 0);
    var ak = mkArrow(cg, 244, 196, 326, 196, C.blue); ak.setAttribute("opacity", 0);
    S("rect", { x: 330, y: 170, width: 170, height: 52, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, cg);
    TX(cg, 415, 192, "Cross-Attn", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(cg, 415, 212, "Q' · K' · V'", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 300, y: 252, width: 260, height: 40, rx: 6, fill: "#10161d", stroke: C.line }, cg);
    TX(cg, 430, 277, "projections: 2048 → 128 dims", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    var ap = mkArrow(cg, 504, 196, 580, 196, C.violet); ap.setAttribute("opacity", 0);
    TX(cg, 514, 182, "pool + MLP", { "font-size": "12px", fill: C.sub });
    S("rect", { x: 584, y: 168, width: 210, height: 58, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, cg);
    TX(cg, 689, 192, "latent action priors", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(cg, 689, 212, "the implicit guidance", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    TX(cg, 480, 372, "Each layer contributes one query read — cheap and parallel.", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    TX(cg, 480, 396, "No second VLM pass; the cache is read, not recomputed.", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return { update: function (t) {
      cg.setAttribute("opacity", ramp(t, 0.04, 3));
      aq.setAttribute("opacity", ramp(t, 0.2, 4));
      ak.setAttribute("opacity", ramp(t, 0.3, 4));
      ap.setAttribute("opacity", ramp(t, 0.5, 3.6));
    } };
  });

  // ---- Scene 4: AGP guided denoising ----
  step("AGP: guided denoising",
    "One action query, two cross-attentions, one flow-matching head.",
    function (g) {
      TX(g, 40, 54, "AGP: guided denoising", { "font-size": "33px", "font-weight": 800, fill: C.ink });
      TX(g, 40, 84, "Action-Guided Prediction fuses both reasoners into the action head", { "font-size": "17px", fill: C.sub });
      var cg = S("g", { opacity: 0 }, g);
      // row 1: noisy action -> MLP -> action query
      S("rect", { x: 60, y: 112, width: 150, height: 44, rx: 8, fill: "#1a1620", stroke: C.orange, "stroke-width": 1.4 }, cg);
      TX(cg, 135, 139, "noisy action", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var a0 = mkArrow(cg, 210, 134, 258, 134, C.orange); a0.setAttribute("opacity", 0);
      S("rect", { x: 262, y: 112, width: 110, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, 317, 139, "MLP embed", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var a0b = mkArrow(cg, 372, 134, 420, 134); a0b.setAttribute("opacity", 0);
      S("rect", { x: 424, y: 112, width: 160, height: 44, rx: 8, fill: "#101c17", stroke: C.teal, "stroke-width": 1.6 }, cg);
      TX(cg, 504, 139, "action query", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      // EAR / IAR chips
      S("rect", { x: 60, y: 210, width: 170, height: 48, rx: 8, fill: "#101c17", stroke: C.teal, "stroke-width": 1.4 }, cg);
      TX(cg, 145, 230, "EAR output", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 145, 248, "explicit guidance", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 60, y: 300, width: 170, height: 48, rx: 8, fill: "#171426", stroke: C.violet, "stroke-width": 1.4 }, cg);
      TX(cg, 145, 320, "IAR output", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 145, 338, "implicit guidance", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      // cross-attn boxes
      S("rect", { x: 324, y: 210, width: 150, height: 48, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, cg);
      TX(cg, 399, 230, "Cross-Attn", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 399, 248, "explicit features", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 324, y: 300, width: 150, height: 48, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, cg);
      TX(cg, 399, 320, "Cross-Attn", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 399, 338, "implicit features", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      var aE = mkArrow(cg, 230, 234, 320, 234, C.teal); aE.setAttribute("opacity", 0);
      var aI = mkArrow(cg, 230, 324, 320, 324, C.violet); aI.setAttribute("opacity", 0);
      // query drops into both cross-attns
      var aqE = mkArrow(cg, 460, 156, 400, 206); aqE.setAttribute("opacity", 0);
      var aqI = mkArrow(cg, 560, 156, 460, 296); aqI.setAttribute("opacity", 0);
      // cross-attn -> merge
      var aM1 = mkArrow(cg, 474, 234, 560, 254); aM1.setAttribute("opacity", 0);
      var aM2 = mkArrow(cg, 474, 324, 560, 280); aM2.setAttribute("opacity", 0);
      S("rect", { x: 564, y: 240, width: 150, height: 52, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, cg);
      TX(cg, 639, 262, "merge", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 639, 280, "concat + self-attn", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      var aH = mkArrow(cg, 714, 266, 762, 266, C.blue); aH.setAttribute("opacity", 0);
      S("rect", { x: 766, y: 240, width: 134, height: 52, rx: 8, fill: "#141b23", stroke: C.ink, "stroke-width": 1.4 }, cg);
      TX(cg, 833, 262, "action head", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cg, 833, 280, "flow-matching", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
      var aD = mkArrow(cg, 833, 292, 833, 382, C.teal); aD.setAttribute("opacity", 0);
      S("rect", { x: 520, y: 386, width: 380, height: 46, rx: 8, fill: "#101c17", stroke: C.teal, "stroke-width": 1.6 }, cg);
      TX(cg, 710, 414, "denoised action chunk · H = 10", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(cg, 145, 408, "guidance never leaves", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
      TX(cg, 145, 428, "action space", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        a0.setAttribute("opacity", ramp(t, 0.12, 4));
        a0b.setAttribute("opacity", ramp(t, 0.16, 4));
        aE.setAttribute("opacity", ramp(t, 0.24, 4));
        aI.setAttribute("opacity", ramp(t, 0.28, 4));
        aqE.setAttribute("opacity", ramp(t, 0.34, 4));
        aqI.setAttribute("opacity", ramp(t, 0.38, 4));
        aM1.setAttribute("opacity", ramp(t, 0.44, 3.8));
        aM2.setAttribute("opacity", ramp(t, 0.47, 3.8));
        aH.setAttribute("opacity", ramp(t, 0.52, 3.6));
        aD.setAttribute("opacity", ramp(t, 0.56, 3.4));
      } };
    });

  // ---- Scene 5: teacher forcing ----
  step("Teacher forcing stabilization",
    "λ1 = λ2 = 0.5 weight the two flow-matching losses.",
    function (g) {
      TX(g, 40, 54, "Teacher forcing stabilization", { "font-size": "33px", "font-weight": 800, fill: C.ink });
      TX(g, 40, 84, "Same sketcher, two regimes: a fixed teacher in training, its own output at inference", { "font-size": "17px", fill: C.sub });
      var cg = S("g", { opacity: 0 }, g);
      // left panel: training
      S("rect", { x: 50, y: 100, width: 410, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, 70, 130, "TRAINING", { "font-size": "14px", "font-weight": 800, fill: C.teal });
      S("rect", { x: 120, y: 148, width: 220, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, cg);
      TX(cg, 230, 173, "ground-truth trajectory", { "font-size": "13px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var t1 = mkArrow(cg, 230, 188, 230, 204); t1.setAttribute("opacity", 0);
      S("rect", { x: 120, y: 208, width: 220, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, cg);
      TX(cg, 230, 233, "EAR sketcher", { "font-size": "13px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var t2 = mkArrow(cg, 230, 248, 230, 264); t2.setAttribute("opacity", 0);
      S("rect", { x: 120, y: 268, width: 220, height: 40, rx: 8, fill: "#101c17", stroke: C.teal, "stroke-width": 1.4 }, cg);
      TX(cg, 230, 293, "Z^ex reference features", { "font-size": "13px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(cg, 255, 336, "flow-matching MSE on both terms", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
      // right panel: inference
      S("rect", { x: 510, y: 100, width: 410, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, 530, 130, "INFERENCE", { "font-size": "14px", "font-weight": 800, fill: C.orange });
      S("rect", { x: 560, y: 148, width: 200, height: 40, rx: 8, fill: "#1a1620", stroke: C.orange, "stroke-width": 1.3 }, cg);
      TX(cg, 660, 173, "noisy action seed", { "font-size": "13px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var r1 = mkArrow(cg, 660, 188, 660, 204, C.orange); r1.setAttribute("opacity", 0);
      S("rect", { x: 560, y: 208, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, cg);
      TX(cg, 660, 233, "EAR — self-conditioned", { "font-size": "13px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var r2 = mkArrow(cg, 660, 248, 660, 264); r2.setAttribute("opacity", 0);
      S("rect", { x: 560, y: 268, width: 200, height: 40, rx: 8, fill: "#101c17", stroke: C.teal, "stroke-width": 1.4 }, cg);
      TX(cg, 660, 293, "policy denoises → chunk", { "font-size": "13px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var lp = mkArrow(cg, 762, 222, 800, 178, C.orange); lp.setAttribute("opacity", 0);
      TX(cg, 808, 172, "feedback", { "font-size": "12px", fill: C.sub });
      // takeaways
      TX(cg, 480, 412, "Training: EAR is taught against ground-truth trajectories — a stable teacher signal.", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
      TX(cg, 480, 436, "Inference: EAR is self-conditioned, so the policy reads the model's own sketch.", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        t1.setAttribute("opacity", ramp(t, 0.16, 4));
        t2.setAttribute("opacity", ramp(t, 0.24, 4));
        r1.setAttribute("opacity", ramp(t, 0.32, 4));
        r2.setAttribute("opacity", ramp(t, 0.4, 4));
        lp.setAttribute("opacity", ramp(t, 0.48, 3.6));
      } };
    });

  // ---- Scene 6: headline results ----
  step("Reasoning in action space pays off",
    "Simulation: Table 1 · Real robots: Fig. 4 · LIBERO-Plus: Table 2",
    function (g) {
      TX(g, 40, 54, "Reasoning in action space pays off", { "font-size": "33px", "font-weight": 800, fill: C.ink });
      TX(g, 40, 84, "Average success rates: LIBERO simulation and two real robot platforms", { "font-size": "17px", fill: C.sub });
      var cg = S("g", { opacity: 0 }, g);
      // left panel: LIBERO
      S("rect", { x: 50, y: 120, width: 410, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, 70, 150, "LIBERO — sim average", { "font-size": "14px", "font-weight": 800, fill: C.teal });
      var rowsL = [
        { y: 170, w: 115, lab: "π0", val: "94.1%", col: C.dim, wcol: "#3a4653" },
        { y: 230, w: 193, lab: "π0.5", val: "96.9%", col: C.sub, wcol: "#46536b" },
        { y: 290, w: 238, lab: "ACoT-VLA", val: "98.5%", col: C.teal, wcol: C.teal }
      ];
      var barsL = [];
      rowsL.forEach(function (r, i) {
        TX(cg, 160, r.y + 20, r.lab, { "font-size": "13px", "font-weight": 700, fill: r.col, "text-anchor": "end" });
        var b = S("rect", { x: 170, y: r.y, width: 0, height: 30, rx: 4, fill: r.wcol }, cg);
        var v = TX(cg, 170 + r.w + 8, r.y + 20, r.val, { "font-size": "13px", "font-weight": 800, fill: r.col, opacity: 0 });
        barsL.push({ b: b, v: v, w: r.w, i: i });
      });
      TX(cg, 140, 352, "bars start at 90%", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
      TX(cg, 300, 352, "rank 1 ✓", { "font-size": "12px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      // right panel: real robots
      S("rect", { x: 510, y: 120, width: 400, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, cg);
      TX(cg, 530, 150, "Real robots — average", { "font-size": "14px", "font-weight": 800, fill: C.teal });
      var rowsR = [
        { y: 170, w: 213, lab: "ACoT-VLA", val: "66.7%", col: C.teal, wcol: C.teal },
        { y: 230, w: 195, lab: "π0.5", val: "61.0%", col: C.sub, wcol: "#46536b" },
        { y: 290, w: 108, lab: "π0", val: "33.8%", col: C.dim, wcol: "#3a4653" }
      ];
      var barsR = [];
      rowsR.forEach(function (r, j) {
        TX(cg, 600, r.y + 20, r.lab, { "font-size": "13px", "font-weight": 700, fill: r.col, "text-anchor": "end" });
        var b = S("rect", { x: 610, y: r.y, width: 0, height: 30, rx: 4, fill: r.wcol }, cg);
        var v = TX(cg, 610 + r.w + 8, r.y + 20, r.val, { "font-size": "13px", "font-weight": 800, fill: r.col, opacity: 0 });
        barsR.push({ b: b, v: v, w: r.w, j: j });
      });
      TX(cg, 710, 352, "AgiBot G1 + AgileX platforms", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
      // takeaway strip
      TX(cg, 480, 416, "Also leads zero-shot LIBERO-Plus robustness: 86.6% vs 85.7% (π0.5)", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(cg, 480, 440, "Unseen perturbations, no fine-tuning (Table 2)", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        var i, bl, br;
        for (i = 0; i < barsL.length; i++) {
          bl = barsL[i];
          bl.b.setAttribute("width", bl.w * ramp(t, 0.14 + bl.i * 0.1, 3.2));
          bl.v.setAttribute("opacity", ramp(t, 0.42 + bl.i * 0.08, 3.4));
        }
        for (i = 0; i < barsR.length; i++) {
          br = barsR[i];
          br.b.setAttribute("width", br.w * ramp(t, 0.2 + br.j * 0.1, 3.2));
          br.v.setAttribute("opacity", ramp(t, 0.48 + br.j * 0.08, 3.4));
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
