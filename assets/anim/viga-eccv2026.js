/* VIGA (ECCV 2026) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: one-shot commits blind ---------- */
  step(
    "One-shot VLM generation asks a model to write a whole Blender program from a target image alone - it never sees the render, so errors stack up unverified.",
    "One-shot: target image → program → render. No verification step; spatial mistakes are never caught.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "One-shot commits blind", "Vision-as-inverse-graphics, the naive way: one program, zero inspection");
      var list = [];

      /* target image */
      var t1 = A(box(g, 60, 180, 150, 110, '#131b24', C.line), 0.02, 0.14); list.push(t1);
      var t2 = A(S('polygon', { points: "70,280 120,220 150,250 170,232 200,280", fill: '#31445a', opacity: 0 }, g), 0.05, 0.17); list.push(t2);
      var t3 = A(S('circle', { cx: 95, cy: 208, r: 10, fill: C.orange, opacity: 0 }, g), 0.06, 0.18); list.push(t3);
      var t4 = A(TX(g, 135, 318, "target image", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.08, 0.2); list.push(t4);

      var vlm = A(box(g, 280, 195, 160, 80, '#16202c', C.blue), 0.16, 0.28); list.push(vlm);
      var vt = A(TX(g, 360, 228, "VLM (frozen)", { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.18, 0.3); list.push(vt);
      var vt2 = A(TX(g, 360, 252, "one pass, no tools", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.2, 0.32); list.push(vt2);
      var a1 = A(arrow(g, 214, 235, 274, 235), 0.14, 0.24); list.push(a1);

      var code = A(box(g, 510, 195, 170, 80, '#1b2530', C.line), 0.3, 0.42); list.push(code);
      var ct = A(TX(g, 595, 222, "Blender program", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.32, 0.44); list.push(ct);
      var ct2 = A(TX(g, 535, 244, "for obj in scene.objects:", { fill: C.dim, 'font-size': 12, opacity: 0 }), 0.34, 0.46); list.push(ct2);
      var ct3 = A(TX(g, 535, 260, "    obj.location += delta", { fill: C.dim, 'font-size': 12, opacity: 0 }), 0.36, 0.48); list.push(ct3);
      var a2 = A(arrow(g, 444, 235, 504, 235), 0.28, 0.38); list.push(a2);

      var render = A(box(g, 750, 195, 130, 80, '#131b24', C.red), 0.44, 0.56); list.push(render);
      var rt = A(TX(g, 815, 228, "render", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.46, 0.58); list.push(rt);
      var rx1 = A(S('line', { x1: 775, y1: 240, x2: 800, y2: 262, stroke: C.red, 'stroke-width': 3, opacity: 0 }, g), 0.56, 0.66); list.push(rx1);
      var rx2 = A(S('line', { x1: 800, y1: 240, x2: 775, y2: 262, stroke: C.red, 'stroke-width': 3, opacity: 0 }, g), 0.56, 0.66); list.push(rx2);
      var a3 = A(arrow(g, 684, 235, 744, 235), 0.42, 0.52); list.push(a3);

      var p1 = A(TX(g, 480, 360, "The camera is misplaced, the ball floats, the light is wrong - and nobody notices.", { fill: C.sub, 'font-size': 17, 'text-anchor': 'middle', opacity: 0 }), 0.62, 0.76); list.push(p1);
      var p2 = A(TX(g, 480, 392, "The graphics action space is huge and brittle: one wrong line breaks the whole scene.", { fill: C.red, 'font-size': 17, 'text-anchor': 'middle', opacity: 0 }), 0.72, 0.86); list.push(p2);
      var p3 = A(TX(g, 480, 440, "VIGA's fix: never commit blind - alternate reasoning with active perception.", { fill: C.teal, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.82, 0.94); list.push(p3);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 2: the code-render-inspect loop ---------- */
  step(
    "Each iteration: plan and write code (P1), execute it in Blender to get a real scene state (P2), inspect the render with read-only tools to name the discrepancy (P3), then store program + feedback in a sliding-window memory (P4).",
    "Four phases per iteration: plan+program → execute+render → inspect+feedback → memory seeds the next edit.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "The code–render–inspect loop", "Interleaved multimodal reasoning: symbolic plans cross-verify against grounded observations");
      var list = [];

      var P1 = A(box(g, 90, 140, 330, 110, '#16202c', C.blue), 0.02, 0.14); list.push(P1);
      var p1t = A(TX(g, 110, 172, "P1 · Plan & program", { fill: C.blue, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.04, 0.16); list.push(p1t);
      var p1a = A(TX(g, 110, 200, "τ_t^plan = A(s_g*, M_t)      (reason)", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.06, 0.18); list.push(p1a);
      var p1b = A(TX(g, 110, 226, "p_t = A(s_g*, M_t, τ_t^plan)  (write code)", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.08, 0.2); list.push(p1b);

      var P2 = A(box(g, 540, 140, 330, 110, '#1b2530', C.line), 0.2, 0.32); list.push(P2);
      var p2t = A(TX(g, 560, 172, "P2 · Execute", { fill: C.ink, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.22, 0.34); list.push(p2t);
      var p2a = A(TX(g, 560, 200, "s_t = exec(p_t)  in Blender", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.24, 0.36); list.push(p2a);
      var p2b = A(TX(g, 560, 226, "a real, renderable scene state", { fill: C.sub, 'font-size': 14, opacity: 0 }), 0.26, 0.38); list.push(p2b);

      var P3 = A(box(g, 540, 330, 330, 110, '#12271f', C.teal), 0.38, 0.5); list.push(P3);
      var p3t = A(TX(g, 560, 362, "P3 · Inspect & feedback", { fill: C.teal, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.4, 0.52); list.push(p3t);
      var p3a = A(TX(g, 560, 390, "τ_t^obs = A(s_g*, s_t, M_t)   (look)", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.42, 0.54); list.push(p3a);
      var p3b = A(TX(g, 560, 416, "f_t = A(s_g*, s_t, τ_t^obs, M_t)", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.44, 0.56); list.push(p3b);

      var P4 = A(box(g, 90, 330, 330, 110, '#241d14', C.orange), 0.56, 0.68); list.push(P4);
      var p4t = A(TX(g, 110, 362, "P4 · Memory update", { fill: C.orange, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.58, 0.7); list.push(p4t);
      var p4a = A(TX(g, 110, 390, "M_{t+1} = Tail_L(M_t ∪ {p_t, f_t})", { fill: C.ink, 'font-size': 15, opacity: 0 }), 0.6, 0.72); list.push(p4a);
      var p4b = A(TX(g, 110, 416, "only the last L iterations survive", { fill: C.sub, 'font-size': 14, opacity: 0 }), 0.62, 0.74); list.push(p4b);

      var ar = [
        A(arrow(g, 424, 195, 534, 195, C.blue), 0.14, 0.24),
        A(arrow(g, 705, 254, 705, 324, C.teal), 0.32, 0.42),
        A(arrow(g, 534, 385, 424, 385, C.orange), 0.5, 0.6),
        A(arrow(g, 255, 324, 255, 254, C.gray), 0.68, 0.78)
      ];
      for (var i = 0; i < ar.length; i++) list.push(ar[i]);

      var loop = A(TX(g, 480, 290, "repeat until the render matches the goal", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.76, 0.88); list.push(loop);
      var out = A(TX(g, 480, 478, "Output: the scene as a readable, editable Blender program - not a dead image.", { fill: C.teal, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.84, 0.95); list.push(out);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 3: read-only vs state-modifying tools ---------- */
  step(
    "The skill library is bifurcated: read-only observation tools (cameras, queries) let the agent gather evidence without touching the scene, while a separate set mutates state.",
    "Read-only tools observe (never mutate); state-modifying tools act - separation keeps inspection trustworthy.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Two kinds of skills", "Bifurcated skill library: observation cannot corrupt the scene it is auditing");
      var list = [];

      var L = A(box(g, 70, 120, 390, 300, '#12271f', C.teal), 0.02, 0.14); list.push(L);
      var lt = A(TX(g, 90, 152, "Read-only · observation", { fill: C.teal, 'font-size': 18, 'font-weight': 800, opacity: 0 }), 0.04, 0.16); list.push(lt);
      var ltools = ["set_camera", "investigate", "set_keyframe", "get_scene_info", "set_visibility", "initialize_view"];
      for (var i = 0; i < ltools.length; i++) {
        var row = A(box(g, 90, 170 + i * 38, 170, 30, '#1b2530', C.line), 0.08 + i * 0.04, 0.2 + i * 0.04); list.push(row);
        var rl = A(TX(g, 175, 190 + i * 38, ltools[i], { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.1 + i * 0.04, 0.22 + i * 0.04); list.push(rl);
      }
      var lnote = A(TX(g, 285, 250, "move cameras, zoom,", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.34, 0.44); list.push(lnote);
      var lnote2 = A(TX(g, 285, 272, "query objects, reveal", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.36, 0.46); list.push(lnote2);
      var lnote3 = A(TX(g, 285, 294, "hidden parts - scene", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.38, 0.48); list.push(lnote3);
      var lnote4 = A(TX(g, 285, 316, "state stays untouched", { fill: C.teal, 'font-size': 13, 'font-weight': 700, opacity: 0 }), 0.4, 0.5); list.push(lnote4);

      var R = A(box(g, 500, 120, 390, 300, '#241d14', C.orange), 0.1, 0.22); list.push(R);
      var rt = A(TX(g, 520, 152, "State-modifying · action", { fill: C.orange, 'font-size': 18, 'font-weight': 800, opacity: 0 }), 0.12, 0.24); list.push(rt);
      var rtools = ["init_scene", "get_better_assets", "execute_code", "undo_action", "end_process"];
      for (var j = 0; j < rtools.length; j++) {
        var rrow = A(box(g, 520, 170 + j * 38, 180, 30, '#1b2530', C.line), 0.16 + j * 0.04, 0.28 + j * 0.04); list.push(rrow);
        var rlab = rtools[j] === "get_better_assets" ? "get_better_assets (SAM-3D)" : rtools[j];
        var rl2 = A(TX(g, 610, 190 + j * 38, rlab, { fill: C.ink, 'font-size': rtools[j] === "get_better_assets" ? 11 : 14, 'text-anchor': 'middle', opacity: 0 }), 0.18 + j * 0.04, 0.3 + j * 0.04); list.push(rl2);
      }
      var rnote = A(TX(g, 708, 250, "write the program, spawn", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.42, 0.52); list.push(rnote);
      var rnote2 = A(TX(g, 708, 272, "assets, undo, stop -", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.44, 0.54); list.push(rnote2);
      var rnote3 = A(TX(g, 708, 294, "each action can be", { fill: C.sub, 'font-size': 13, opacity: 0 }), 0.46, 0.56); list.push(rnote3);
      var rnote4 = A(TX(g, 708, 316, "undo_action reverts it", { fill: C.orange, 'font-size': 13, 'font-weight': 700, opacity: 0 }), 0.48, 0.58); list.push(rnote4);

      var take = A(TX(g, 480, 456, "Grounded feedback comes from look-only tools: the auditor cannot alter the evidence.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.66, 0.8); list.push(take);
      var take2 = A(TX(g, 480, 480, "Example: measuring the basketball at 0.8 then 0.7 px deduces its true height ≈ 0.75.", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.76, 0.9); list.push(take2);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 4: sliding-window memory ---------- */
  step(
    "Every iteration appends its program and feedback to memory, but only the last L entries survive (Tail_L). Dropping stale history avoids context rot; ablating memory makes quality collapse.",
    "Tail_L keeps the context fresh: old code and feedback rot the window; without memory, performance collapses.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Sliding-window memory", "M_{t+1} = Tail_L(M_t ∪ {p_t, f_t}) - recent evidence only");
      var list = [];

      /* iteration history strip */
      var hist = A(TX(g, 60, 130, "iteration history  t = 1 … t", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.02, 0.12); list.push(hist);
      var cells = [];
      for (var i = 0; i < 8; i++) {
        var isLast = i >= 5;
        var cb = A(box(g, 60 + i * 72, 146, 60, 44, isLast ? '#12271f' : '#131b24', isLast ? C.teal : C.line), 0.04 + i * 0.02, 0.16 + i * 0.02); list.push(cb);
        var cl = A(TX(g, 90 + i * 72, 173, "t=" + (i + 1), { fill: isLast ? C.teal : C.dim, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.06 + i * 0.02, 0.18 + i * 0.02); list.push(cl);
        cells.push(cb);
      }
      var brk = A(S('line', { x1: 412, y1: 136, x2: 412, y2: 200, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g), 0.22, 0.34); list.push(brk);
      var dropT = A(TX(g, 236, 226, "dropped: stale code & feedback (context rot)", { fill: C.red, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.26, 0.38); list.push(dropT);
      var keepT = A(TX(g, 634, 226, "kept: last L iterations", { fill: C.teal, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.3, 0.42); list.push(keepT);

      /* ablation mini-charts */
      var abT = A(TX(g, 60, 286, "Memory ablation (Fig. 5): remove memory and the loop forgets its own corrections.", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.4, 0.5); list.push(abT);
      var baseY = 460;
      var ch = [
        { x: 140, lab: "no memory", v: 0.22, col: C.red },
        { x: 340, lab: "full history", v: 0.58, col: C.orange },
        { x: 540, lab: "Tail_L (VIGA)", v: 1.0, col: C.teal }
      ];
      var bars = [];
      for (var j = 0; j < ch.length; j++) {
        var bb = A(S('rect', { x: ch[j].x, y: baseY, width: 90, height: 0, fill: ch[j].col, rx: 4, opacity: 0 }, g), 0.44 + j * 0.06, 0.56 + j * 0.06);
        bars.push(bb); list.push(bb);
      }
      for (var k = 0; k < ch.length; k++) {
        var lb = A(TX(g, ch[k].x + 45, baseY + 24, ch[k].lab, { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.5 + k * 0.06, 0.62 + k * 0.06); list.push(lb);
      }
      var ax = A(S('line', { x1: 110, y1: baseY, x2: 680, y2: baseY, stroke: C.line, 'stroke-width': 2, opacity: 0 }, g), 0.42, 0.52); list.push(ax);

      var side = A(TX(g, 720, 330, "Why it matters:", { fill: C.ink, 'font-size': 16, 'font-weight': 700, opacity: 0 }), 0.6, 0.7); list.push(side);
      var side2 = A(TX(g, 720, 356, "long rollouts overflow the", { fill: C.sub, 'font-size': 14, opacity: 0 }), 0.62, 0.72); list.push(side2);
      var side3 = A(TX(g, 720, 376, "context window; rot buries", { fill: C.sub, 'font-size': 14, opacity: 0 }), 0.64, 0.74); list.push(side3);
      var side4 = A(TX(g, 720, 396, "the freshest discrepancy.", { fill: C.sub, 'font-size': 14, opacity: 0 }), 0.66, 0.76); list.push(side4);
      var side5 = A(TX(g, 720, 420, "VIGA keeps only what", { fill: C.teal, 'font-size': 14, 'font-weight': 700, opacity: 0 }), 0.7, 0.8); list.push(side5);
      var side6 = A(TX(g, 720, 440, "still steers the next edit.", { fill: C.teal, 'font-size': 14, 'font-weight': 700, opacity: 0 }), 0.72, 0.82); list.push(side6);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var m = 0; m < bars.length; m++) {
            var h = ease(seg(t, 0.5 + m * 0.06, 0.78 + m * 0.06)) * ch[m].v * 150;
            bars[m].setAttribute('height', h);
            bars[m].setAttribute('y', baseY - h);
          }
        }
      };
    }
  );

  /* ---------- Scene 5: task-agnostic - swap the engine ---------- */
  step(
    "Because the agent only needs code plus a renderer plus inspectable state, the same loop drives Blender 3D scenes, PowerPoint slides via python-pptx, and 4D physical scenes built from one image plus text with SAM-3D assets.",
    "One agent, many engines: 3D scenes (Blender), 2D slides (python-pptx), 4D physics from an image+text.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Task-agnostic by construction", "The agent wraps any code-render-inspect engine; skills and memory stay the same");
      var list = [];

      var core = A(box(g, 360, 130, 240, 70, '#16202c', C.blue), 0.02, 0.14); list.push(core);
      var cot = A(TX(g, 480, 158, "VIGA core", { fill: C.ink, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: 0 }), 0.04, 0.16); list.push(cot);
      var cot2 = A(TX(g, 480, 182, "plan · execute · inspect · remember", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.06, 0.18); list.push(cot2);

      var eng = [
        { x: 70, c: C.teal, t1: "3D scenes", t2: "engine: Blender", t3: "3D gen & edit benchmarks", t4: "BlenderBench / BlenderGym" },
        { x: 360, c: C.orange, t1: "2D slides", t2: "engine: python-pptx", t3: "SlideBench (PowerPoint)", t4: "+117.17% over one-shot" },
        { x: 650, c: C.blue, t1: "4D physics", t2: "assets: SAM-3D", t3: "image + text → scene", t4: "reflections & collisions enforced" }
      ];
      for (var i = 0; i < eng.length; i++) {
        var e = eng[i];
        var eb = A(box(g, e.x, 260, 240, 150, '#1b2530', e.c), 0.16 + i * 0.08, 0.28 + i * 0.08); list.push(eb);
        var et = A(TX(g, e.x + 120, 290, e.t1, { fill: e.c, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: 0 }), 0.18 + i * 0.08, 0.3 + i * 0.08); list.push(et);
        var e2 = A(TX(g, e.x + 120, 318, e.t2, { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.2 + i * 0.08, 0.32 + i * 0.08); list.push(e2);
        var e3 = A(TX(g, e.x + 120, 344, e.t3, { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.22 + i * 0.08, 0.34 + i * 0.08); list.push(e3);
        var e4 = A(TX(g, e.x + 120, 380, e.t4, { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), 0.24 + i * 0.08, 0.36 + i * 0.08); list.push(e4);
        var ea = A(arrow(g, e.x + 120, 254, 480, 204, C.gray), 0.12 + i * 0.08, 0.22 + i * 0.08); list.push(ea);
      }

      var note = A(TX(g, 480, 448, "No retraining: frozen VLM, training-free agent. Only the engine and its skill list change.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.56, 0.7); list.push(note);
      var note2 = A(TX(g, 480, 476, "Physics is programmatic: gravity, reflections and collisions come from the engine, not the VLM.", { fill: C.teal, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.66, 0.82); list.push(note2);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "Headline: VIGA beats one-shot generation by +35.32% average improvement on BlenderGym, +117.17% on SlideBench, and +124.70% on BlenderBench (GPT-4o, best-of-4).",
    "Avg relative improvement over one-shot: BlenderGym +35.32% · SlideBench +117.17% · BlenderBench +124.70%.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Results: every benchmark, every model", "Average relative improvement over one-shot (best-of-NN where applicable)");
      var list = [];

      var baseY = 420;
      var bars = [
        { x: 150, v: 35.32, lab: "+35.32%", col: C.teal, name: "BlenderGym" },
        { x: 420, v: 117.17, lab: "+117.17%", col: C.blue, name: "SlideBench" },
        { x: 690, v: 124.70, lab: "+124.70%", col: C.orange, name: "BlenderBench" }
      ];
      var scale = 1.6;
      var rects = [];
      for (var i = 0; i < bars.length; i++) {
        var r = A(S('rect', { x: bars[i].x, y: baseY, width: 110, height: 0, fill: bars[i].col, rx: 6, opacity: 0 }, g), 0.06 + i * 0.1, 0.2 + i * 0.1);
        rects.push(r); list.push(r);
      }
      var axl = A(S('line', { x1: 90, y1: baseY, x2: 880, y2: baseY, stroke: C.line, 'stroke-width': 2, opacity: 0 }, g), 0.04, 0.14); list.push(axl);
      var zero = A(TX(g, 84, baseY + 20, "0 (one-shot = baseline)", { fill: C.dim, 'font-size': 13, 'text-anchor': 'end', opacity: 0 }), 0.04, 0.14); list.push(zero);

      for (var j = 0; j < bars.length; j++) {
        var nm = A(TX(g, bars[j].x + 55, baseY + 26, bars[j].name, { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.12 + j * 0.1, 0.26 + j * 0.1); list.push(nm);
        var vl = A(TX(g, bars[j].x + 55, 0, bars[j].lab, { fill: bars[j].col, 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', opacity: 0 }), 0.14 + j * 0.1, 0.28 + j * 0.1);
        vl._bar = j; list.push(vl);
      }

      var s1 = A(TX(g, 480, 132, "Same gains hold across models: GPT-4o, Claude-3.5, Gemini-2.5, Qwen3-VL-8B.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.42, 0.56); list.push(s1);
      var s2 = A(TX(g, 480, 160, "BlenderBench best-of-4: VLM score 1.61 vs 0.25 one-shot on exploratory edits (T3).", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.52, 0.66); list.push(s2);
      var s3 = A(TX(g, 480, 188, "The loop - not a bigger model - is what closes the gap.", { fill: C.teal, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.64, 0.8); list.push(s3);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var m = 0; m < rects.length; m++) {
            var h = ease(seg(t, 0.1 + m * 0.1, 0.42 + m * 0.1)) * bars[m].v * scale;
            rects[m].setAttribute('height', h);
            rects[m].setAttribute('y', baseY - h);
          }
          for (var n = 0; n < list.length; n++) {
            var el = list[n];
            if (el._bar !== undefined) {
              var hh = ease(seg(t, 0.1 + el._bar * 0.1, 0.42 + el._bar * 0.1)) * bars[el._bar].v * scale;
              el.setAttribute('y', baseY - hh - 10);
            }
          }
        }
      };
    }
  );

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();