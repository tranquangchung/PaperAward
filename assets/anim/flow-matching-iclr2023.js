/* flow-matching-iclr2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/flow-matching-iclr2023.js.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* ============ scene 1 — draw noise, data, time ============ */
  step("Step 1 — draw a noise point x0, a data point x1 and a uniform time t: one trivial per-example draw.",
    "conditioning on a single data point turns an intractable marginal problem into an easy per-example one",
    function (g) {
      var i, a = [];
      function chip(x, w, str, col) {
        a.push(S("rect", { x: x, y: 110, width: w, height: 34, rx: 8, fill: "rgba(238,243,248,0.05)", stroke: col, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, 132, str, { "font-size": 15, fill: col, "text-anchor": "middle", opacity: 0 }));
      }
      chip(60, 240, "x0 ~ N(0, I)  ->  1.0 (toy)", C.orange);
      chip(320, 220, "x1 ~ data  ->  5.0 (toy)", C.teal);
      chip(560, 220, "t ~ U[0, 1]  ->  0.25", C.blue);
      a.push(S("line", { x1: 80, y1: 260, x2: 880, y2: 260, stroke: C.grey, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i <= 6; i++) {
        a.push(S("line", { x1: 80 + i * 133.33, y1: 254, x2: 80 + i * 133.33, y2: 266, stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 80 + i * 133.33, 288, String(i), { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("circle", { cx: 213, cy: 260, r: 7, fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 213, 236, "x0 = 1.0 (toy)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("circle", { cx: 747, cy: 260, r: 7, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 747, 236, "x1 = 5.0 (toy)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var dot = S("circle", { cx: 213, cy: 260, r: 6, fill: C.blue, opacity: 0 }, g);
      var dlab = TX(g, 347, 320, "psi at t = 0.25  ->  2.0 (toy)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      a.push(TX(g, 60, 366, "one draw per example: noise, data, time — no ODE simulation anywhere in the target", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(dot); a.push(dlab);
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "x0 noise (toy)" },
        { x: 480, c: C.teal, label: "x1 data (toy)" },
        { x: 760, c: C.blue, label: "t uniform draw" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          var e = ease(clamp((t - 0.5) / 0.4, 0, 1));
          dot.setAttribute("cx", lerp(213, 347, e));
          dot.setAttribute("opacity", clamp((t - 0.5) / 0.1, 0, 1));
          dlab.setAttribute("opacity", clamp((t - 0.85) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["1.0", "5.0", "0.25"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — straight OT interpolation ============ */
  step("Step 2 — interpolate along the OT path psi_t = (1-(1-sigma_min)t)x0 + t x1: a straight line.",
    "the path is the design choice that decides everything downstream — straightness is the whole point",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 140, "psi_t = (1 - (1 - sigma_min)*t)*x0 + t*x1", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 168, "sigma_min = 0.1 (toy): a straight line from noise to data", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 80, y1: 280, x2: 880, y2: 280, stroke: C.grey, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("path", { d: "M213 280 L737 280", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("path", { d: "M737 274 L747 280 L737 286 z", fill: C.teal, opacity: 0 }, g));
      a.push(S("circle", { cx: 213, cy: 280, r: 6, fill: C.orange, opacity: 0 }, g));
      a.push(S("circle", { cx: 747, cy: 280, r: 6, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 213, 262, "x0", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 762, 312, "x1", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("circle", { cx: 347, cy: 280, r: 6, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 347, 310, "t = 0.25  ->  2.0 (toy)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("circle", { cx: 480, cy: 280, r: 6, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 480, 332, "t = 0.5  ->  3.0 (toy)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      TX(g, 620, 122, "path shape -> step count", { "font-size": 14, fill: C.dim, opacity: 0 });
      a.push(S("path", { d: "M630 170 C 690 120, 770 210, 890 130", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 630, 196, "curved: many steps", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(S("line", { x1: 630, y1: 224, x2: 890, y2: 224, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 630, 246, "straight: few steps", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 366, "for sigma_min small the path stays nearly straight: the target never curves", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "psi at t=0.25 (toy)" },
        { x: 480, c: C.blue, label: "psi at t=0.5 (toy)" },
        { x: 760, c: C.orange, label: "sigma_min (toy)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["2.0", "3.0", "0.1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — regress the constant target ============ */
  step("Step 3 — regress the constant target x1 - x0 = 4.0 (toy): same direction, same speed at every t.",
    "Theorem 2: these conditional targets have identical gradients to the full intractable FM objective",
    function (g) {
      var i, a = [];
      var ts = [0, 0.25, 0.5, 0.75, 1];
      for (i = 0; i < 5; i++) {
        var y = 140 + i * 48, x = 80 + (1 + 4 * ts[i]) * 133.33;
        a.push(TX(g, 60, y + 5, "t = " + ts[i], { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(S("circle", { cx: x, cy: y, r: 6, fill: C.blue, opacity: 0 }, g));
        a.push(S("path", { d: "M" + (x + 14) + " " + y + " L" + (x + 104) + " " + y, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
        a.push(S("path", { d: "M" + (x + 104) + " " + (y - 6) + " L" + (x + 114) + " " + y + " L" + (x + 104) + " " + (y + 6) + " z", fill: C.teal, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 366, "loss = || v_net(psi_t, t) - (x1 - x0) ||^2   —   one squared-error step, Adam(0.9, 0.999)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 910, 240, "all arrows = x1 - x0 = 4.0 (toy)", { "font-size": 14, fill: C.teal, "text-anchor": "end", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "target speed (toy)" },
        { x: 480, c: C.blue, label: "t values shown" },
        { x: 760, c: C.purple, label: "same gradient (Thm 2)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["4.0", "5", "100%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — training is three cheap ops; swap only the loss ============ */
  step("Step 4 — training needs no ODE simulation: draw, interpolate, one MSE step.",
    "same ADM U-Net and hyperparameters for every baseline — swap only the training loss",
    function (g) {
      var i, a = [];
      TX(g, 60, 120, "CNF / diffusion training (old)", { "font-size": 15, fill: C.red });
      a.push(S("rect", { x: 60, y: 132, width: 260, height: 52, rx: 8, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 190, 163, "simulate the ODE in training", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M320 148 C 356 148, 356 178, 320 178", fill: "none", stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: 70, y1: 184, x2: 310, y2: 132, stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(TX(g, 60, 212, "costly: a solver inside every training loop", { "font-size": 14, fill: C.red, opacity: 0 }));
      TX(g, 410, 120, "Flow Matching training (new)", { "font-size": 15, fill: C.teal });
      var bx = [410, 585, 760], bt = ["draw x0, x1, t", "interpolate psi_t", "MSE to x1 - x0"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: bx[i], y: 132, width: 150, height: 52, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, bx[i] + 75, 163, bt[i], { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        if (i < 2) a.push(S("path", { d: "M" + (bx[i] + 152) + " 158 L" + (bx[i + 1] - 4) + " 158", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }
      a.push(TX(g, 410, 212, "Adam(0.9, 0.999), weight decay 0 — one squared-error step", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var losses = ["DDPM", "Score Matching", "ScoreFlow", "FM-Diffusion", "FM-OT"];
      for (i = 0; i < 5; i++) {
        var col = i === 4 ? C.teal : C.sub;
        a.push(S("rect", { x: 60 + i * 170, y: 258, width: 160, height: 30, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: col, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 60 + i * 170 + 80, 278, losses[i], { "font-size": 14, fill: col, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M480 292 L480 320", stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M474 320 L480 330 L486 320 z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 380, y: 332, width: 200, height: 46, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 480, 360, "ADM U-Net (fixed)", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      TX(g, 360, 360, "same arch + hyperparameters", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 });
      TX(g, 600, 360, "only the loss changes", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "ODE sims in training" },
        { x: 480, c: C.teal, label: "ops per train step" },
        { x: 760, c: C.blue, label: "loss swapped (rest fixed)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0", "3", "1"] : ["", "", ""]);
        }
      };
    });
  /* ============ scene 5 — sample by integrating the learned field ============ */
  step("Step 5 — sampling: start from noise and integrate the learned field with dopri5.",
    "straight trajectories reach the same accuracy with fewer solver steps than curved diffusion paths",
    function (g) {
      var i, j, a = [], rnd = mulberry32(7);
      for (i = 0; i < 16; i++) a.push(S("circle", { cx: 110 + rnd() * 90, cy: 190 + rnd() * 110, r: 4, fill: C.purple, "fill-opacity": "0.65", opacity: 0 }, g));
      for (i = 0; i < 16; i++) a.push(S("circle", { cx: 720 + rnd() * 90, cy: 190 + rnd() * 110, r: 4, fill: C.teal, "fill-opacity": "0.65", opacity: 0 }, g));
      a.push(TX(g, 105, 168, "noise", { "font-size": 14, fill: C.purple, opacity: 0 }));
      a.push(TX(g, 735, 168, "data", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var traj = [[150, 220, 750, 200], [160, 280, 760, 270], [140, 320, 740, 330]];
      for (i = 0; i < 3; i++) {
        var T = traj[i];
        a.push(S("line", { x1: T[0], y1: T[1], x2: T[2], y2: T[3], stroke: C.teal, "stroke-width": 1.5, "stroke-opacity": "0.7", opacity: 0 }, g));
        for (j = 0; j <= 4; j++) {
          a.push(S("circle", { cx: lerp(T[0], T[2], j / 4), cy: lerp(T[1], T[3], j / 4), r: 3.5, fill: C.teal, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 330, 366, "5 nodes per straight path shown: adaptive dopri5, atol = rtol = 1e-5", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "atol = rtol" },
        { x: 480, c: C.teal, label: "nodes per straight path" },
        { x: 760, c: C.purple, label: "adaptive solver" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["1e-5", "5", "dopri5"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: same U-Net, FM-OT wins every column ============ */
  step("Step 6 — CIFAR-10 unconditional generation: FM-OT wins NLL, FID and solver steps.",
    "same ADM U-Net for every loss; lower is better in every column (Table 1)",
    function (g) {
      var i, models = ["DDPM", "Score Matching", "ScoreFlow", "FM-Diffusion", "FM-OT"];
      var fid = [7.48, 19.94, 20.78, 8.06, 6.35], nfe = [274, 242, 428, 183, 142];
      var cols = [C.grey, C.grey, C.grey, C.blue, C.teal];
      var a = [], bars = [];
      TX(g, 210, 124, "FID (lower better)", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 560, 124, "NFE (solver steps)", { "font-size": 14, fill: C.sub, opacity: 0 });
      for (i = 0; i < 5; i++) {
        var y = 150 + i * 46;
        a.push(TX(g, 200, y + 6, models[i], { "font-size": 15, fill: cols[i], "text-anchor": "end", "font-weight": i === 4 ? 700 : 400, opacity: 0 }));
        var wf = fid[i] / 21 * 230, wn = nfe[i] / 430 * 320;
        var bf = S("rect", { x: 210, y: y - 14, width: 0.001, height: 20, rx: 3, fill: cols[i], "fill-opacity": "0.75", opacity: 0 }, g);
        var bn = S("rect", { x: 560, y: y - 14, width: 0.001, height: 20, rx: 3, fill: cols[i], "fill-opacity": "0.75", opacity: 0 }, g);
        bars.push({ r: bf, w: wf }, { r: bn, w: wn });
        a.push(bf); a.push(bn);
        var vf = TX(g, 210 + wf + 8, y + 2, String(fid[i]), { "font-size": 14, fill: C.sub, opacity: 0 });
        var vn = TX(g, 560 + wn + 8, y + 2, String(nfe[i]), { "font-size": 14, fill: C.sub, opacity: 0 });
        a.push(vf); a.push(vn);
      }
      a.push(TX(g, 60, 372, "FM-OT: NLL 2.99 BPD, FID 6.35, 142 NFE — every column, one architecture", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "NLL (BPD)" },
        { x: 480, c: C.teal, label: "FID" },
        { x: 760, c: C.teal, label: "NFE" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].r.setAttribute("width", Math.max(bars[i].w * ease(clamp((t - 0.15 - (i >> 1) * 0.06) / 0.35, 0, 1)), 0.001));
          }
          cnt.set(t > 0.9 ? ["2.99", "6.35", "142"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Flow Matching: straight-line regression", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Regress constant velocity targets on a straight path; sample with few-step ODE solves", { "font-size": 17, fill: C.sub });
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