/* PaperAward animation — PhysDiff (ICCV 2023)
   id: physdiff-iccv2023 · vanilla JS + inline SVG, no libraries. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function hbar(parent, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 3, fill: color }, parent);
  }
  function arrow(parent, x1, y1, x2, y2) {
    var gA = S("g", {}, parent);
    var dir = y2 >= y1 ? 1 : -1;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2 - 6 * dir, stroke: C.sub, "stroke-width": 2 }, gA);
    S("path", { d: "M " + (x1 - 4) + " " + (y2 - 7 * dir) + " L " + x2 + " " + y2 + " L " + (x2 + 4) + " " + (y2 - 7 * dir) + " Z", fill: C.sub }, gA);
    return gA;
  }


step("Text-to-motion diffusion looks realistic but breaks physics.", "Feet float, sink into the floor, or slide — MDM-style generators ignore contact (Fig. 1).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "Realistic motion, impossible physics", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 150, width: 420, height: 280, rx: 14, fill: "#131b24", stroke: C.line }, g), 0.1);
  F(TX(g, 66, 188, "Motion diffusion (MDM)", { "font-size": 20, "font-weight": 700, fill: C.orange }), 0.15);
  var old = [["Looks", "motion that matches the text"],
             ["Floating", "feet hover above the ground"],
             ["Penetration", "feet sink below the ground"],
             ["Skating", "feet slide while they stick"]];
  for (var i = 0; i < old.length; i++) {
    F(TX(g, 66, 228 + i * 46, old[i][0], { "font-size": 16, "font-weight": 700, fill: C.sub }), 0.2 + 0.08 * i);
    F(TX(g, 192, 228 + i * 46, old[i][1], { "font-size": 15, fill: C.ink }), 0.22 + 0.08 * i);
  }
  F(S("rect", { x: 498, y: 150, width: 420, height: 280, rx: 14, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.5);
  F(TX(g, 522, 188, "PhysDiff adds physics", { "font-size": 20, "font-weight": 700, fill: C.teal }), 0.55);
  var nw = [["Same", "any motion denoiser, unchanged"],
            ["Added", "policy in a physics simulator"],
            ["Timing", "projection at late steps"],
            ["Result", "plausible contact, quality kept"]];
  for (var j = 0; j < nw.length; j++) {
    F(TX(g, 522, 228 + j * 46, nw[j][0], { "font-size": 16, "font-weight": 700, fill: C.sub }), 0.6 + 0.08 * j);
    F(TX(g, 610, 228 + j * 46, nw[j][1], { "font-size": 15, fill: C.ink }), 0.62 + 0.08 * j);
  }
  F(S("rect", { x: 42, y: 450, width: 876, height: 38, rx: 8, fill: "#10151b", stroke: C.line }, g), 0.92);
  F(TX(g, 60, 474, "ICCV 2023 (Oral) · Yuan, Song, Iqbal, Vahdat and Kautz, NVIDIA · arXiv 2212.02500", { "font-size": 15, fill: C.sub }), 0.96);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("Why not run physics once, after the sampler finishes?", "One projection step at the end fails: the motion is too implausible to imitate (Fig. 2).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "Fixing physics after the fact does not work", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 156, width: 420, height: 264, rx: 14, fill: "#131b24", stroke: C.orange }, g), 0.1);
  F(TX(g, 66, 194, "Post-processing", { "font-size": 20, "font-weight": 700, fill: C.orange }), 0.15);
  var bad = ["1. The denoiser runs all 50 steps", "2. One physics projection at the end",
             "3. The motion violates physics deeply", "4. The policy cannot imitate it"];
  for (var i = 0; i < bad.length; i++) {
    F(TX(g, 66, 232 + i * 40, bad[i], { "font-size": 14.5, fill: C.ink }), 0.2 + 0.07 * i);
  }
  F(TX(g, 66, 396, "Result: unnatural motion", { "font-size": 15, "font-weight": 700, fill: C.orange }), 0.55);
  F(S("rect", { x: 498, y: 156, width: 420, height: 264, rx: 14, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.6);
  F(TX(g, 522, 194, "PhysDiff: during sampling", { "font-size": 20, "font-weight": 700, fill: C.teal }), 0.65);
  var good = ["1. Each step denoises only a little", "2. Physics corrects small violations",
              "3. Corrections compound over steps", "4. Final motion stays natural"];
  for (var j = 0; j < good.length; j++) {
    F(TX(g, 522, 232 + j * 40, good[j], { "font-size": 14.5, fill: C.ink }), 0.7 + 0.06 * j);
  }
  F(TX(g, 522, 396, "Result: physical and natural", { "font-size": 15, "font-weight": 700, fill: C.teal }), 0.95);
  arrow(g, 466, 288, 494, 288);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("PhysDiff interleaves denoising and physics correction.", "The scheduler picks late steps where the IsaacGym policy projects the motion (Fig. 3).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "The physics-guided sampler", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var flow = [["Noisy motion x_t", "noise plus the text condition", C.blue],
              ["Denoiser D", "any motion denoiser, e.g. MDM", C.teal],
              ["Scheduler", "is this a projection step?", C.orange],
              ["Policy pi in IsaacGym", "simulator corrects x_hat", C.teal],
              ["DDIM update", "step t to s, then loop", C.blue]];
  for (var i = 0; i < flow.length; i++) {
    var y0 = 152 + i * 64;
    F(S("rect", { x: 42, y: y0, width: 470, height: 50, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.1 + 0.1 * i);
    F(TX(g, 62, y0 + 22, flow[i][0], { "font-size": 17, "font-weight": 700, fill: flow[i][2] }), 0.14 + 0.1 * i);
    F(TX(g, 62, y0 + 42, flow[i][1], { "font-size": 13, fill: C.sub }), 0.17 + 0.1 * i);
    if (i < flow.length - 1) arrow(g, 277, y0 + 50, 277, y0 + 62);
  }
  F(S("rect", { x: 560, y: 152, width: 358, height: 306, rx: 12, fill: "#10151b", stroke: C.line }, g), 0.65);
  F(TX(g, 582, 190, "The policy", { "font-size": 19, "font-weight": 700, fill: C.teal }), 0.7);
  var pol = [["Architecture", "3-layer MLP, 1024-1024-512"],
             ["Trainer", "PPO, clip 0.2, gamma 0.99"],
             ["Scale", "8192 envs in IsaacGym"],
             ["Role", "imitates the projected motion"]];
  for (var j = 0; j < pol.length; j++) {
    F(TX(g, 582, 230 + j * 54, pol[j][0], { "font-size": 13, fill: C.sub }), 0.74 + 0.05 * j);
    F(TX(g, 582, 248 + j * 54, pol[j][1], { "font-size": 14.5, fill: C.ink }), 0.77 + 0.05 * j);
  }
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("The policy is rewarded for matching the target motion.", "Eq. 4: r = 0.6 pose + 0.1 velocity + 0.2 joint position + 0.1 global rotation.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "What the policy is rewarded for", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 152, width: 560, height: 92, rx: 14, fill: "#131b24", stroke: C.line }, g), 0.1);
  F(TX(g, 66, 194, "r_h = 0.6 r_p + 0.1 r_v + 0.2 r_j + 0.1 r_q", { "font-size": 20, "font-weight": 700, fill: C.ink }), 0.18);
  F(TX(g, 66, 224, "every term compares the simulated pose to the target", { "font-size": 14, fill: C.sub }), 0.25);
  var terms = [["Pose reward r_p: local joint rotations", "weight 0.6 — alpha 60"],
               ["Velocity reward r_v: joint velocities", "weight 0.1 — alpha 0.2"],
               ["Joint position reward r_j: 3D world positions", "weight 0.2 — alpha 100"],
               ["Global rotation reward r_q: global rotations", "weight 0.1 — alpha 40"]];
  for (var i = 0; i < terms.length; i++) {
    var y0 = 264 + i * 56;
    F(S("rect", { x: 42, y: y0, width: 560, height: 48, rx: 10, fill: "#10151b", stroke: C.line }, g), 0.35 + 0.08 * i);
    F(TX(g, 62, y0 + 20, terms[i][0], { "font-size": 15, "font-weight": 700, fill: C.teal }), 0.4 + 0.08 * i);
    F(TX(g, 62, y0 + 40, terms[i][1], { "font-size": 13, fill: C.sub }), 0.43 + 0.08 * i);
  }
  F(S("rect", { x: 640, y: 152, width: 278, height: 328, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.75);
  F(TX(g, 662, 188, "Reward shape", { "font-size": 18, "font-weight": 700, fill: C.teal }), 0.8);
  var shape = ["Shape: exp(-alpha x error)", "Range [0, 1]: 1 = perfect",
               "alphas: 60, 0.2, 100, 40", "Policy trained with PPO",
               "before sampling starts", "frozen while guiding"];
  for (var j = 0; j < shape.length; j++) {
    F(TX(g, 662, 222 + j * 44, shape[j], { "font-size": 14, fill: C.ink }), 0.84 + 0.03 * j);
  }
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("All schedules use 4 projections; only the placement changes.", "Best: project on the last 4 steps — Phys-Err 4.111 mm, FID 0.433 (Table 4).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 124, "Phys-Err (mm) by schedule — HumanML3D, 4 projections", { "font-size": 22, "font-weight": 700, fill: C.ink }), 0);
  var sched = [["Uniform 4", 4.921], ["Start 3, End 1", 4.550], ["Start 2, End 2", 4.133],
               ["End 4, Space 3", 4.689], ["End 4, Space 2", 4.470], ["End 4, Space 1", 4.111]];
  var scale = 56, bx = 270;
  for (var i = 0; i < sched.length; i++) {
    var y0 = 148 + i * 52, best = (i === sched.length - 1);
    F(TX(g, 42, y0 + 15, sched[i][0], { "font-size": 15, "font-weight": best ? 700 : 400, fill: best ? C.teal : C.sub }), 0.06 * i);
    var bn = hbar(g, bx, y0, sched[i][1] * scale, 22, best ? C.teal : C.dim);
    F(bn, 0.1 + 0.06 * i);
    F(TX(g, bx + sched[i][1] * scale + 8, y0 + 15, sched[i][1].toFixed(3), { "font-size": 13, "font-weight": best ? 700 : 400, fill: best ? C.teal : C.dim }), 0.14 + 0.06 * i);
  }
  F(S("rect", { x: 42, y: 452, width: 876, height: 40, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.7);
  F(TX(g, 62, 477, "Gaps between projections undo the correction; late, dense steps win.", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.78);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("Same denoiser, same steps — physics added on top.", "Phys-Err (mm): over 86% / over 78% / 94% lower, quality kept or improved (Tables 1-3).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 124, "Phys-Err (mm) — grey: MDM, teal: PhysDiff + MDM", { "font-size": 22, "font-weight": 700, fill: C.ink }), 0);
  var data = [["HumanML3D", 31.572, 4.111, ">86%"], ["HumanAct12", 13.377, 2.850, ">78%"], ["UESTC", 28.371, 1.463, "94%"]];
  var scale = 10, bx = 270;
  for (var i = 0; i < data.length; i++) {
    var y0 = 156 + i * 88;
    F(TX(g, 42, y0 + 16, data[i][0], { "font-size": 15, fill: C.sub }), 0.05 * i);
    var bm = hbar(g, bx, y0, data[i][1] * scale, 20, C.dim);
    F(bm, 0.1 + 0.08 * i);
    F(TX(g, bx + data[i][1] * scale + 8, y0 + 15, data[i][1].toFixed(3), { "font-size": 13, fill: C.dim }), 0.15 + 0.08 * i);
    var bp = hbar(g, bx, y0 + 24, data[i][2] * scale, 20, C.teal);
    F(bp, 0.2 + 0.08 * i);
    F(TX(g, bx + data[i][2] * scale + 8, y0 + 39, data[i][2].toFixed(3), { "font-size": 13, "font-weight": 700, fill: C.teal }), 0.25 + 0.08 * i);
    F(TX(g, 655, y0 + 30, data[i][3] + " lower", { "font-size": 15, "font-weight": 700, fill: C.teal }), 0.3 + 0.08 * i);
  }
  F(S("rect", { x: 42, y: 424, width: 876, height: 72, rx: 12, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.6);
  F(TX(g, 66, 454, "R-Precision kept or improved: 0.611 -> 0.780, 0.990 -> 0.983, 0.950 -> 0.956", { "font-size": 16, "font-weight": 700, fill: C.ink }), 0.68);
  F(TX(g, 66, 480, "PhysDiff wraps MDM or MotionDiffuse — the denoiser is untouched.", { "font-size": 14, fill: C.sub }), 0.74);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "PhysDiff: physics guides the motion denoiser", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Yuan et al. (ICCV 2023) · A physics policy in IsaacGym corrects late diffusion steps", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
