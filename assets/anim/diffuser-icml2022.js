/* Diffuser (ICML 2022, arXiv 2205.09991) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/diffuser-icml2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function node(g, x, y, r, label, col) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x, y + 5, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    return [c, t];
  }
  function edge(g, x1, y1, x2, y2, col, w, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 1.5, "stroke-dasharray": dash || "none", opacity: 0 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* progressive polyline: returns [poly, setPts(e)] */
  function curve(g, ptsArr, col, w, dash) {
    var p = S("polyline", { points: "", fill: "none", stroke: col, "stroke-width": w || 2, "stroke-dasharray": dash || "none", "stroke-linejoin": "round", opacity: 0 }, g);
    function setPts(e) {
      var k = Math.max(1, Math.round(e * ptsArr.length));
      p.setAttribute("points", ptsArr.slice(0, k).join(" "));
    }
    return [p, setPts];
  }
  /* deterministic pseudo-random in [0,1) for stable noise cells */
  function rnd(i, j) {
    var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  /* ============ scene 1 — the trajectory array ============ */
  step("Diffuser represents a plan as one array: states and actions stacked over the whole horizon. One diffusion model denoises the entire plan at once — no per-step policy, no dynamics model in the loop.",
    "Figure 2: the trajectory array τ = [s₀, a₀, s₁, a₁, …] is the single object the diffusion model learns to denoise.",
    function (g) {
      TX(g, 60, 118, "One trajectory = one array the diffusion model sees", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* array grid: rows = timesteps, cols = state / action */
      var gx = 120, gy = 150, cw = 150, ch = 22, rows = 9;
      var hdrS = TX(g, gx + cw * 0.5, gy - 12, "state  sₜ", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var hdrA = TX(g, gx + cw + cw * 0.5, gy - 12, "action  aₜ", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cells = [], labels = [];
      for (var r = 0; r < rows; r++) {
        labels.push(TX(g, gx - 14, gy + r * ch + 15, "t=" + r, { "font-size": 11.5, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        cells.push(S("rect", { x: gx, y: gy + r * ch, width: cw, height: ch - 3, rx: 3, fill: "#131a22", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
        cells.push(S("rect", { x: gx + cw + 6, y: gy + r * ch, width: cw, height: ch - 3, rx: 3, fill: "#131a22", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      }
      var brace = edge(g, gx - 34, gy, gx - 34, gy + rows * ch, C.sub, 1.5);
      var braceTx = TX(g, gx - 44, gy + rows * ch / 2, "horizon T", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      braceTx.setAttribute("transform", "rotate(-90 " + (gx - 44) + " " + (gy + rows * ch / 2) + ")");
      /* right panel: meaning of the boxes */
      var b1 = box(g, 500, 150, 380, 60, "states sₜ: positions, velocities,\nrobot joint angles …", C.blue, 13);
      var b2 = box(g, 500, 226, 380, 60, "actions aₜ: what the agent does\nat every timestep", C.teal, 13);
      var b3 = box(g, 500, 302, 380, 74, "variable length: pad or truncate\nto a fixed horizon T", C.orange, 13);
      var note = [
        TX(g, 690, 414, "Planning becomes denoising: given noise, fill in a whole", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
        TX(g, 690, 434, "trajectory that looks like good behavior.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 })
      ];
      return {
        update: function (t) {
          show([hdrS, hdrA], ease(clamp(t / 0.15, 0, 1)));
          for (var r = 0; r < rows; r++) {
            var v = ease(clamp((t - 0.1 - r * 0.05) / 0.12, 0, 1));
            show([cells[r * 2], cells[r * 2 + 1], labels[r]], v);
          }
          show(brace, ease(clamp((t - 0.5) / 0.1, 0, 1)));
          show(braceTx, ease(clamp((t - 0.5) / 0.1, 0, 1)));
          show(b1, ease(clamp((t - 0.45) / 0.12, 0, 1)));
          show(b2, ease(clamp((t - 0.55) / 0.12, 0, 1)));
          show(b3, ease(clamp((t - 0.65) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.78) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — denoising noise into a plan ============ */
  step("Training: add Gaussian noise to real trajectories, teach the model to predict and remove it. Sampling: start from pure noise and run the reverse chain until a coherent plan emerges.",
    "Section 3, Eq. (4): reverse chain xᵏ → xᵏ⁻¹, k = K … 1, ends at a full plan in one pass.",
    function (g) {
      TX(g, 60, 118, "Denoising: from pure noise to a full plan in one pass", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* three grids: noisy -> halfway -> plan */
      function grid(gx2, label, col, noise, plan, t0) {
        var out = { cells: [], lab: [] };
        var cw2 = 52, ch2 = 16, rws = 8;
        out.lab.push(TX(g, gx2 + cw2, 152, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
        for (var r = 0; r < rws; r++) {
          for (var c = 0; c < 2; c++) {
            var nz = rnd(r, c * 17 + noise * 101);
            var fillCol = col;
            var op = noise > 0.5 ? 0.25 + 0.75 * nz : 0.9;
            var jx = noise > 0.5 ? (nz - 0.5) * 6 * noise : 0;
            var cell = S("rect", { x: gx2 + c * (cw2 + 8) + jx, y: 164 + r * ch2, width: cw2, height: ch2 - 3, rx: 3, fill: "#131a22", stroke: fillCol, "stroke-width": 1, opacity: 0 }, g);
            out.cells.push({ el: cell, op: op, x0: gx2 + c * (cw2 + 8), jx: jx, nz: nz, t0: t0, r: r });
          }
        }
        return out;
      }
      var gA = grid(150, "τᴷ: Gaussian noise", C.red, 1.0, false, 0.05);
      var gB = grid(420, "τ⁵⁰: structure emerges", C.orange, 0.45, false, 0.3);
      var gC = grid(690, "τ⁰: the plan", C.teal, 0.0, true, 0.6);
      var a1 = arrow(g, 300, 240, 400, 240, C.dim);
      var a2 = arrow(g, 570, 240, 670, 240, C.dim);
      var tLab1 = TX(g, 350, 228, "k = K → K/2", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tLab2 = TX(g, 620, 228, "k = K/2 → 0", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var path = curve(g, [[150, 400], [240, 388], [330, 396], [420, 380], [510, 392], [600, 374], [690, 384], [780, 372], [870, 380]], C.teal, 2.4);
      var pTx = TX(g, 510, 430, "the decoded trajectory over time — one smooth motion, not independent steps", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 466, "No dynamics model and no reward needed during sampling: the model only knows what a good trajectory looks like.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var all = gA.cells.concat(gB.cells, gC.cells);
      return {
        update: function (t) {
          var i, cell, v;
          for (i = 0; i < all.length; i++) {
            cell = all[i];
            v = ease(clamp((t - cell.t0 - cell.r * 0.02) / 0.2, 0, 1));
            cell.el.setAttribute("opacity", v * cell.op);
            cell.el.setAttribute("x", cell.x0 + (cell.nz - 0.5) * 7 * (1 - v));
          }
          show(gA.lab, ease(clamp(t / 0.15, 0, 1)));
          show(gB.lab, ease(clamp((t - 0.3) / 0.15, 0, 1)));
          show(gC.lab, ease(clamp((t - 0.6) / 0.15, 0, 1)));
          show(a1, ease(clamp((t - 0.28) / 0.1, 0, 1)));
          show(tLab1, ease(clamp((t - 0.28) / 0.1, 0, 1)));
          show(a2, ease(clamp((t - 0.58) / 0.1, 0, 1)));
          show(tLab2, ease(clamp((t - 0.58) / 0.1, 0, 1)));
          path[1](ease(clamp((t - 0.62) / 0.25, 0, 1)));
          show(path[0], ease(clamp((t - 0.6) / 0.1, 0, 1)));
          show(pTx, ease(clamp((t - 0.8) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — reward guidance ============ */
  step("To steer one model at test time: run the model's reward on the partially-denoised plan, then nudge every entry along ∇J(τ) with step size α = 0.1. New goal, same weights, no retraining.",
    "Section 3.2, Eq. (3): xᵏ⁻¹ ← p(xᵏ⁻¹|xᵏ, x⁰) · exp(α ∇J(x⁰)) — a posterior tilt toward reward.",
    function (g) {
      TX(g, 60, 118, "Reward guidance: nudge the plan uphill, step by step", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* landscape + two paths: unguided vs guided */
      var ox = 110, oy = 400, W = 420, H = 190;
      S("line", { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: C.line, "stroke-width": 1 }, g);
      var hill = S("path", { d: "M" + ox + " " + oy + " C " + (ox + 120) + " " + (oy - 60) + ", " + (ox + 160) + " " + (oy - 170) + ", " + (ox + 260) + " " + (oy - 168) + " S " + (ox + 380) + " " + (oy - 70) + ", " + (ox + W) + " " + (oy - 30), fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, ox + W / 2, oy + 26, "trajectory space", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var yl = TX(g, ox - 16, oy - H / 2, "reward J(τ)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      yl.setAttribute("transform", "rotate(-90 " + (ox - 16) + " " + (oy - H / 2) + ")");
      var peak = node(g, ox + 260, oy - 168, 9, "★", C.orange);
      var pUn = curve(g, [[ox + 10, oy - 10], [ox + 80, oy - 46], [ox + 150, oy - 40], [ox + 220, oy - 84], [ox + 300, oy - 70], [ox + 410, oy - 96]], C.dim, 2, "6 4");
      var pGd = curve(g, [[ox + 10, oy - 10], [ox + 80, oy - 60], [ox + 150, oy - 110], [ox + 220, oy - 148], [ox + 258, oy - 166]], C.teal, 2.6);
      var lU = TX(g, ox + 30, oy - 130, "plain denoising", { "font-size": 12.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var lG = TX(g, ox + 60, oy - 160, "+ α ∇J,  α = 0.1", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* right: the loop */
      var b1 = box(g, 590, 150, 300, 52, "denoise xᵏ → xᵏ⁻¹", C.blue, 13);
      var b2 = box(g, 590, 226, 300, 52, "score current plan: J(x⁰)", C.orange, 13);
      var b3 = box(g, 590, 302, 300, 66, "add α·∇J: tilt toward\nhigh-reward trajectories", C.teal, 13);
      var la1 = arrow(g, 740, 202, 740, 222, C.dim);
      var la2 = arrow(g, 740, 278, 740, 298, C.dim);
      var la3 = S("path", { d: "M890 330 C 930 330, 930 176, 894 176", fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      var la3t = TX(g, 916, 258, "next k", { "font-size": 11.5, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 466, "Each denoising step is re-aimed: one trained model, many goals — the guidance does the task-specific work.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([b1, b2, b3], [ease(clamp(t / 0.15, 0, 1)), ease(clamp((t - 0.12) / 0.15, 0, 1)), ease(clamp((t - 0.24) / 0.15, 0, 1))]);
          show([la1, la2], ease(clamp((t - 0.2) / 0.12, 0, 1)));
          show(la3, ease(clamp((t - 0.3) / 0.12, 0, 1)));
          show(la3t, ease(clamp((t - 0.3) / 0.12, 0, 1)));
          pUn[1](ease(clamp((t - 0.2) / 0.3, 0, 1))); show(pUn[0], 1);
          show(lU, ease(clamp((t - 0.4) / 0.12, 0, 1)));
          pGd[1](ease(clamp((t - 0.5) / 0.3, 0, 1))); show(pGd[0], 1);
          show(lG, ease(clamp((t - 0.7) / 0.12, 0, 1)));
          show(peak, ease(clamp((t - 0.75) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — inpainting ============ */
  step("Endpoint tasks need no reward at all: pin the first timesteps (the start) and the last ones (the goal) to real values, then let the model inpaint everything in between.",
    "Figure 4: inpainting h(τ) pins entries each reverse step; Maze2D goals are specified this way.",
    function (g) {
      TX(g, 60, 118, "Inpainting: fix the endpoints, fill the middle", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* wide array: pinned head cols, free middle, pinned tail cols */
      var gx = 110, gy = 170, cw = 30, ch = 26, cols = 13, rws = 4;
      var hdr = TX(g, gx + cols * (cw + 4) / 2, gy - 16, "one trajectory array, columns = timesteps", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pinL = TX(g, gx + cw, gy + rws * (ch + 4) + 24, "pinned start", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var pinR = TX(g, gx + (cols - 2) * (cw + 4) + cw, gy + rws * (ch + 4) + 24, "pinned goal", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var free = TX(g, gx + 6 * (cw + 4) + cw / 2, gy + rws * (ch + 4) + 24, "model inpaints", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cells = [], pinned = [];
      for (var r = 0; r < rws; r++) {
        for (var c = 0; c < cols; c++) {
          var isPin = c < 2 || c >= cols - 2;
          var e = S("rect", { x: gx + c * (cw + 4), y: gy + r * (ch + 4), width: cw, height: ch, rx: 4, fill: "#131a22", stroke: isPin ? C.orange : C.teal, "stroke-width": 1.4, opacity: 0 }, g);
          cells.push({ el: e, c: c, r: r, pin: isPin });
          if (isPin) pinned.push(e);
        }
      }
      var lockT1 = TX(g, gx + cw + 2, gy - 34, "frozen", { "font-size": 11.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var lockT2 = TX(g, gx + (cols - 2) * (cw + 4) + cw, gy - 34, "frozen", { "font-size": 11.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* maze sketch on the right */
      var mx = 640, my = 150;
      var mazeRects = [];
      mazeRects.push(S("rect", { x: mx, y: my, width: 250, height: 200, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      mazeRects.push(edge(g, mx + 80, my, mx + 80, my + 120, C.line, 1.5));
      mazeRects.push(edge(g, mx + 160, my + 80, mx + 160, my + 200, C.line, 1.5));
      mazeRects.push(edge(g, mx + 80, my + 200 - 60, mx + 250, my + 200 - 60, C.line, 1.5));
      var sNode = node(g, mx + 30, my + 170, 10, "S", C.orange);
      var eNode = node(g, mx + 215, my + 35, 10, "G", C.orange);
      var mPath = curve(g, [[mx + 30, my + 170], [mx + 60, my + 130], [mx + 110, my + 140], [mx + 140, my + 90], [mx + 190, my + 60], [mx + 215, my + 35]], C.teal, 2.4, "5 4");
      var mTx = TX(g, mx + 125, my + 228, "same maze, new goal → re-inpaint from noise", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 466, "Inpainting turns any constraint — start pose, goal pose, waypoints — into a sampling-time trick. No new training.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(hdr, ease(clamp(t / 0.12, 0, 1)));
          var i, cell, v;
          for (i = 0; i < cells.length; i++) {
            cell = cells[i];
            v = cell.pin ? ease(clamp((t - 0.1 - cell.r * 0.04) / 0.15, 0, 1))
              : ease(clamp((t - 0.35 - cell.c * 0.03 - cell.r * 0.02) / 0.18, 0, 1));
            cell.el.setAttribute("opacity", v);
          }
          show(lockT1, ease(clamp((t - 0.25) / 0.1, 0, 1)));
          show(lockT2, ease(clamp((t - 0.25) / 0.1, 0, 1)));
          show([pinL, pinR], ease(clamp((t - 0.3) / 0.12, 0, 1)));
          show(free, ease(clamp((t - 0.6) / 0.12, 0, 1)));
          show(mazeRects, ease(clamp((t - 0.35) / 0.15, 0, 1)));
          show(sNode, ease(clamp((t - 0.45) / 0.1, 0, 1)));
          show(eNode, ease(clamp((t - 0.5) / 0.1, 0, 1)));
          mPath[1](ease(clamp((t - 0.6) / 0.28, 0, 1))); show(mPath[0], ease(clamp((t - 0.58) / 0.08, 0, 1)));
          show(mTx, ease(clamp((t - 0.8) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — warm-starting ============ */
  step("Diffusion is iterative, so speed matters. Warm-starting reuses the previous plan as the noise for the next one: Maze2D planning drops from hundreds of steps to a handful — up to 10× faster.",
    "Figure 7: warm-starting trades a little quality for speed; N = 20 steps suffices on several tasks vs 100–400 cold.",
    function (g) {
      TX(g, 60, 118, "Warm-starting: reuse yesterday's plan as today's noise", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left: chain diagram */
      var b1 = box(g, 90, 160, 220, 56, "plan for goal g₁\n(denoised, N steps)", C.blue, 12.5);
      var b2 = box(g, 90, 250, 220, 56, "re-noise it slightly", C.orange, 12.5);
      var b3 = box(g, 90, 340, 220, 56, "start denoising from there\nfor goal g₂", C.teal, 12.5);
      var la1 = arrow(g, 200, 216, 200, 246, C.dim);
      var la2 = arrow(g, 200, 306, 200, 336, C.dim);
      var cold = box(g, 360, 160, 190, 120, "cold start:\nN = 100–400\nfull-noise steps", C.red, 13);
      var warm = box(g, 360, 310, 190, 120, "warm start:\nN ≈ 20–40 steps\n≈ 10× fewer", C.teal, 13);
      /* right: bars */
      var ox = 620, oy = 420, H = 240;
      S("line", { x1: ox, y1: oy, x2: ox + 260, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      var bar1 = S("rect", { x: ox + 30, y: oy, width: 70, height: 0, fill: C.red, rx: 3, opacity: 0 }, g);
      var bar2 = S("rect", { x: ox + 160, y: oy, width: 70, height: 0, fill: C.teal, rx: 3, opacity: 0 }, g);
      var t1 = TX(g, ox + 65, oy + 22, "cold: 400 steps", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, ox + 195, oy + 22, "warm: 40 steps", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var v1 = TX(g, ox + 65, oy - 228, "400", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var v2 = TX(g, ox + 195, oy - 34, "40", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 470, "Quality-vs-speed dial: fewer diffusion steps = faster planning, with small quality trade-offs (Figure 7).", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([b1, la1, b2], [ease(clamp(t / 0.14, 0, 1)), ease(clamp((t - 0.1) / 0.1, 0, 1)), ease(clamp((t - 0.18) / 0.14, 0, 1))]);
          show([la2, b3], [ease(clamp((t - 0.28) / 0.1, 0, 1)), ease(clamp((t - 0.34) / 0.14, 0, 1))]);
          show(cold, ease(clamp((t - 0.45) / 0.14, 0, 1)));
          show(warm, ease(clamp((t - 0.55) / 0.14, 0, 1)));
          show(bar1, 1); show(bar2, 1);
          bar1.setAttribute("height", 220 * ease(clamp((t - 0.5) / 0.2, 0, 1)));
          bar1.setAttribute("y", oy - 220 * ease(clamp((t - 0.5) / 0.2, 0, 1)));
          bar2.setAttribute("height", 26 * ease(clamp((t - 0.62) / 0.15, 0, 1)));
          bar2.setAttribute("y", oy - 26 * ease(clamp((t - 0.62) / 0.15, 0, 1)));
          show(t1, ease(clamp((t - 0.6) / 0.1, 0, 1)));
          show(t2, ease(clamp((t - 0.68) / 0.1, 0, 1)));
          v1.setAttribute("y", oy - 220 * ease(clamp((t - 0.5) / 0.2, 0, 1)) - 8);
          show(v1, ease(clamp((t - 0.66) / 0.08, 0, 1)));
          show(v2, ease(clamp((t - 0.75) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("One diffusion model wins two very different benchmarks: top average on Maze2D long-horizon planning and on D4RL offline locomotion — while also solving many goals and tasks with the same weights.",
    "Table 1: Maze2D averages 119.5 (single-task), 129.4 (multi-task). Table 2: D4RL average 77.5.",
    function (g) {
      TX(g, 60, 118, "Headline: one model, two benchmark wins", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left: Maze2D bars */
      var ox = 120, oy = 400, H = 200;
      S("line", { x1: ox, y1: oy, x2: ox + 330, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 165, oy + 26, "Maze2D average score (Table 1)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bars = [
        { x: ox + 40, col: C.dim, lab: ["behavior", "cloning"], v: 47.0, txt: "47.0" },
        { x: ox + 140, col: C.blue, lab: ["Diffuser", "single-task"], v: 119.5, txt: "119.5" },
        { x: ox + 240, col: C.teal, lab: ["Diffuser", "multi-task"], v: 129.4, txt: "129.4" }
      ];
      var rects = [], vals = [], labs = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: oy, width: 70, height: 0, fill: b.col, rx: 4, opacity: 0 }, g));
        vals.push(TX(g, b.x + 35, oy - 10, b.txt, { "font-size": 14, "font-weight": 700, fill: b.col === C.dim ? C.sub : b.col, "text-anchor": "middle", opacity: 0 }));
        for (var li = 0; li < b.lab.length; li++) {
          labs.push(TX(g, b.x + 35, oy + 44 + li * 15, b.lab[li], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        }
      }
      /* right: D4RL card */
      var card = box(g, 540, 160, 350, 150, "", C.teal, 13);
      var dTitle = TX(g, 715, 195, "D4RL offline locomotion (Table 2)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var dBig = TX(g, 715, 250, "77.5", { "font-size": 44, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var dSub = TX(g, 715, 285, "Diffuser average over the D4RL benchmark", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b2 = box(g, 540, 340, 350, 90, "multi-task: one set of weights\nfor many goals & tasks", C.orange, 13);
      var note = TX(g, 480, 470, "Trajectory diffusion matched or beat specialized planners — with a single, general generative model.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var i, e, h;
          for (i = 0; i < bars.length; i++) {
            e = ease(clamp((t - 0.08 - i * 0.14) / 0.18, 0, 1));
            h = bars[i].v / 130 * H;
            rects[i].setAttribute("height", h * e);
            rects[i].setAttribute("y", oy - h * e);
            vals[i].setAttribute("y", oy - h * e - 8);
            show(rects[i], e > 0 ? 1 : 0);
            show(vals[i], ease(clamp((t - 0.18 - i * 0.14) / 0.1, 0, 1)));
            for (var lj = 0; lj < 2; lj++) {
              show(labs[i * 2 + lj], ease(clamp((t - 0.1 - i * 0.14) / 0.1, 0, 1)));
            }
          }
          show(card, ease(clamp((t - 0.4) / 0.14, 0, 1)));
          show(dTitle, ease(clamp((t - 0.48) / 0.1, 0, 1)));
          show(dBig, ease(clamp((t - 0.55) / 0.12, 0, 1)));
          show(dSub, ease(clamp((t - 0.62) / 0.1, 0, 1)));
          show(b2, ease(clamp((t - 0.72) / 0.14, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Diffuser: planning with diffusion", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One diffusion model denoises an entire trajectory array — guidance and inpainting add test-time flexibility.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();