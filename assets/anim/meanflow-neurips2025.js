/* MeanFlow (NeurIPS 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/meanflow-neurips2025.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* the curved marginal path shared by scenes 1–2: y(x) of a cubic-ish arc */
  function curvePt(u) {
    /* u in [0,1] along x from 0 to 1; gentle S-curve */
    var x = u;
    var y = 0.18 * Math.sin(u * Math.PI) - 0.10 * Math.sin(2 * u * Math.PI) + 0.28 * u;
    return { x: x, y: y };
  }
  function curvePath(x0, y0, w, h, flipY) {
    var d = "", i, p;
    for (i = 0; i <= 40; i++) {
      p = curvePt(i / 40);
      var px = x0 + p.x * w, py = y0 + (flipY ? p.y : -p.y) * h;
      d += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
    }
    return d;
  }
  function arrow(parent, x1, y1, x2, y2, color, wid) {
    var a = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wid || 2.5 }, a);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hx = x2 - 12 * Math.cos(ang - 0.42), hy = y2 - 12 * Math.sin(ang - 0.42);
    var bx = x2 - 12 * Math.cos(ang + 0.42), by = y2 - 12 * Math.sin(ang + 0.42);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + hx.toFixed(1) + " " + hy.toFixed(1) + " L" + bx.toFixed(1) + " " + by.toFixed(1) + " Z",
      fill: color
    }, a);
    return a;
  }

  /* ============ scene 1 — the step tax of instantaneous velocity ============ */
  step("Flow Matching learns the instantaneous velocity v — a tangent, not a plan. Sampling = integrating it.",
    "DiT / SiT: 250 steps × 2 for CFG = 500 network calls per image · even “rectified” marginal fields curve",
    function (g) {
      var box = S("rect", { x: 55, y: 108, width: 560, height: 250, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 140, "the marginal flow curves — even with straight conditional paths", { "font-size": 16, fill: C.sub });
      var path = S("path", { d: curvePath(90, 170, 480, 260, true), stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      var arrows = [], i;
      for (i = 1; i <= 7; i++) {
        var u = i / 8, p = curvePt(u), p2 = curvePt(Math.min(u + 0.06, 1));
        var x1 = 90 + p.x * 480, y1 = 170 + p.y * 260;
        var x2 = 90 + p2.x * 480, y2 = 170 + p2.y * 260;
        arrows.push(arrow(g, x1, y1, x2, y2, C.orange, 2));
      }
      TX(g, 578, 168, "noise", { "font-size": 15, fill: C.dim });
      TX(g, 578, 252, "data", { "font-size": 15, fill: C.dim });
      var dot = S("circle", { cx: 90, cy: 170, r: 7, fill: C.ink }, g);

      var box2 = S("rect", { x: 650, y: 108, width: 255, height: 250, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 672, 140, "what the network outputs", { "font-size": 16, fill: C.sub });
      TX(g, 672, 178, "v(zₜ, t) = E[vₜ | zₜ]", { "font-size": 21, "font-weight": 700, fill: C.orange });
      TX(g, 672, 210, "the tangent at ONE instant:", { "font-size": 15, fill: C.dim });
      TX(g, 672, 234, "nothing about the road ahead", { "font-size": 15, fill: C.dim });
      var tax = TX(g, 672, 290, "so sampling re-asks 250×2", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      var tax2 = TX(g, 672, 316, "times = 500 NFE per image", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });

      var want = S("rect", { x: 55, y: 388, width: 850, height: 88, rx: 12, fill: "#10231d", stroke: C.teal, opacity: 0 }, g);
      var want1 = TX(g, 80, 424, "What one-step generation needs instead:", { "font-size": 17, fill: C.sub, opacity: 0 });
      var want2 = TX(g, 80, 456, "a field carrying the WHOLE remaining trip", { "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0 });
      var want3 = TX(g, 880, 456, "x = u(ε, 0, 1)", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var pos = clamp(e * 7, 0, 6.999), k = Math.floor(pos), f = pos - k;
          for (var i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(e * 8 - i - 0.4, 0, 1) * (i <= k ? 1 : 0.25));
          var pu = pos / 7, pp = curvePt(pu);
          dot.setAttribute("cx", 90 + pp.x * 480); dot.setAttribute("cy", 170 + pp.y * 260);
          dot.setAttribute("opacity", clamp(e * 5, 0, 1));
          tax.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          tax2.setAttribute("opacity", clamp(e * 4 - 2.9, 0, 1));
          var w = clamp(e * 3 - 2.2, 0, 1);
          want.setAttribute("opacity", w); want1.setAttribute("opacity", w);
          want2.setAttribute("opacity", w); want3.setAttribute("opacity", w);
        }
      };
    });

  /* ============ scene 2 — two velocities: tangent vs displacement ============ */
  step("u(zₜ, r, t) = average velocity: total displacement over the interval [r, t], divided by t − r. (Eq. 3)",
    "lim r→t u = v (boundary) · additivity: (t−r)u(zₜ,r,t) = (s−r)u(zₛ,r,s) + (t−s)u(zₜ,s,t) — free from the definition",
    function (g) {
      var x0 = 100, y0 = 330, w = 460, h = 200;
      S("path", { d: curvePath(x0, y0, w, h, true), stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      var pr = curvePt(0.15), pt = curvePt(0.85);
      var rx = x0 + pr.x * w, ry = y0 + pr.y * h;
      var tx = x0 + pt.x * w, ty = y0 + pt.y * h;
      var chord = arrow(g, rx, ry, tx, ty, C.teal, 3);
      var p3 = curvePt(0.85), p4 = curvePt(0.95);
      var tan = arrow(g, tx, ty, x0 + p4.x * w, y0 + p4.y * h, C.red, 2.5);
      var dR = TX(g, rx - 14, ry + 24, "zᵣ", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var dT = TX(g, tx + 18, ty + 22, "zₜ", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      var lChord = TX(g, 215, 322, "displacement (t−r)·u", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var lTan = TX(g, 468, 372, "instantaneous v", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      var eq = TX(g, 80, 140, "u(zₜ, r, t)  ≜  1/(t − r)  ∫ᵣᵗ v(z_τ, τ) dτ      (Eq. 3)",
        { "font-size": 23, "font-weight": 700, fill: C.ink, opacity: 0 });
      var eq2 = TX(g, 80, 176, "average speed for a trip = total distance ÷ travel time", { "font-size": 16, fill: C.sub, opacity: 0 });
      var note = TX(g, 80, 470, "One evaluation of u(ε, 0, 1) carries the entire path — the field points along the displacement, not the tangent.",
        { "font-size": 16, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var on = clamp(e * 5 - 0.5, 0, 1);
          dR.setAttribute("opacity", on); dT.setAttribute("opacity", on);
          var c1 = clamp(e * 4 - 1.2, 0, 1);
          chord.setAttribute("opacity", c1); lChord.setAttribute("opacity", c1);
          var c2 = clamp(e * 4 - 2.2, 0, 1);
          tan.setAttribute("opacity", c2); lTan.setAttribute("opacity", c2);
          eq.setAttribute("opacity", clamp(e * 4 - 0.2, 0, 1));
          eq2.setAttribute("opacity", clamp(e * 4 - 0.7, 0, 1));
          note.setAttribute("opacity", clamp(e * 4 - 3.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — the MeanFlow identity ============ */
  step("Kill the integral: differentiate the definition in t. One line of calculus becomes the whole training loss.",
    "product rule on (t−r)·u  +  fundamental theorem of calculus on ∫v dτ  →  Eq. 6;  du/dt = one JVP (Eq. 8)",
    function (g) {
      var l1 = TX(g, 80, 130, "(t − r) · u(zₜ, r, t)  =  ∫ᵣᵗ v(z_τ, τ) dτ        just Eq. 3, rearranged",
        { "font-size": 19, fill: C.sub });
      var l2 = TX(g, 80, 172, "d/dt of both sides:   product rule on the left,  d/dt ∫ᵣᵗ v dτ = v(zₜ,t) on the right",
        { "font-size": 17, fill: C.dim });
      var box = S("rect", { x: 55, y: 200, width: 850, height: 78, rx: 12, fill: "#10231d", stroke: C.teal }, g);
      var id = TX(g, 480, 250, "u(zₜ, r, t)  =  v(zₜ, t)  −  (t − r) · d/dt u(zₜ, r, t)        (Eq. 6)",
        { "font-size": 25, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var l3 = TX(g, 80, 316, "the total derivative follows the flow:   d/dt u  =  v · ∂z u  +  ∂ₜ u        (Eq. 8,  dr/dt = 0, dt/dt = 1)",
        { "font-size": 19, fill: C.sub });
      var jvp = TX(g, 80, 350, "one Jacobian-vector product of [∂z u, ∂r u, ∂ₜ u] with tangent (v, 0, 1) — torch.func.jvp / jax.jvp",
        { "font-size": 16, fill: C.dim });
      var wrong = S("rect", { x: 55, y: 388, width: 850, height: 72, rx: 12, fill: "#141b23", stroke: C.line }, g);
      var w1 = TX(g, 80, 418, "Ablation — tangent must be exactly (v, 0, 1):", { "font-size": 16, fill: C.sub, opacity: 0 });
      var w2 = TX(g, 80, 446, "(v, 1, 0) → FID 329.22    (v, 1, 1) → 137.96    correct (v, 0, 1) → 61.06  [B/4, 1-NFE]",
        { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), i2;
          var pulse = 1 + 0.04 * Math.sin(e * Math.PI);
          id.setAttribute("transform", "translate(480 250) scale(" + pulse.toFixed(3) + ") translate(-480 -250)");
          id.setAttribute("opacity", clamp(e * 5 - 1.2, 0, 1));
          box.setAttribute("opacity", clamp(e * 5 - 1.0, 0, 1));
          w1.setAttribute("opacity", clamp(e * 4 - 3.0, 0, 1));
          w2.setAttribute("opacity", clamp(e * 4 - 3.3, 0, 1));
        }
      };
    });

  /* ============ scene 4 — one training step ============ */
  step("Training is a plain regression: build the target from v and one JVP — no solver rollouts, no stored ODE pairs.",
    "lognorm(−0.4, 1.0) for r · 25% of batches with r ≠ t · Adam lr 1e−4 · batch 256 · EMA 0.9999 · 240 epochs",
    function (g) {
      var boxes = [
        { x: 55, y: 110, w: 400, t: "1 · sample the interval", s1: "t, r ~ lognorm(−0.4, 1.0)", s2: "swap if r ≥ t, so t > r  (Eq. 12)" },
        { x: 500, y: 110, w: 405, t: "2 · pick the state and field", s1: "zₜ = (1−t)x + tε,   vₜ = ε − x", s2: "75% r = t  →  anchored to v   ·   25% r ≠ t" },
        { x: 55, y: 232, w: 400, t: "3 · one JVP, one forward pass", s1: "JVP [∂z u, ∂r u, ∂ₜ u]·(v, 0, 1)", s2: "= v·∂z u + ∂ₜ u = du/dt   (Eq. 8)" },
        { x: 500, y: 232, w: 405, t: "4 · stop-gradient target (Eq. 9)", s1: "u_tgt = vₜ − (t − r)·sg(du/dt)", s2: "loss = ‖u_θ(zₜ,r,t) − sg(u_tgt)‖²" }
      ];
      var gs = [];
      boxes.forEach(function (b, i) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: b.y, width: b.w, height: 96, rx: 12, fill: "#141b23", stroke: i === 3 ? C.teal : C.line }, gg);
        TX(gg, b.x + 20, b.y + 30, b.t, { "font-size": 17, "font-weight": 700, fill: i === 3 ? C.teal : C.ink });
        TX(gg, b.x + 20, b.y + 58, b.s1, { "font-size": 16, fill: C.sub });
        TX(gg, b.x + 20, b.y + 82, b.s2, { "font-size": 15, fill: C.dim });
        gs.push(gg);
      });
      var bar = S("rect", { x: 55, y: 360, width: 850, height: 4, rx: 2, fill: C.teal }, g);
      var flow1 = arrow(g, 460, 158, 495, 158, C.dim, 2);
      var flow2 = S("path", { d: "M 255 210 L 255 226", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      var flow3 = arrow(g, 460, 280, 495, 280, C.dim, 2);
      var cfg = TX(g, 55, 400, "network embeds (t, t − r) as two inputs · adaptive weight p = 1.0, c = 1e−3 (Eq. 11) · 10% class drop for CFG",
        { "font-size": 16, fill: C.dim, opacity: 0 });
      var big = TX(g, 55, 448, "One network call per step — the whole identity, no second model, no teacher rollouts.",
        { "font-size": 19, "font-weight": 700, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", clamp(e * 5 - i * 0.9, 0, 1));
          var f1 = clamp(e * 5 - 0.9, 0, 1);
          flow1.setAttribute("opacity", f1); flow2.setAttribute("opacity", f1); flow3.setAttribute("opacity", clamp(e * 5 - 1.8, 0, 1));
          bar.setAttribute("width", 850 * clamp(e * 1.4 - 0.2, 0, 1));
          cfg.setAttribute("opacity", clamp(e * 4 - 3.0, 0, 1));
          big.setAttribute("opacity", clamp(e * 4 - 3.4, 0, 1));
        }
      };
    });

  /* ============ scene 5 — guidance for free, and one-call sampling ============ */
  step("CFG is folded into the average field: train the target with the guided velocity — at sampling time nothing extra is asked.",
    "Eq. 19: ṽₜ = ω·vₜ + (1−ω)·u_θ^cfg(zₜ, t, t)   ·   ω′ = 2.0–2.5 in practice   ·   10% unconditional drop",
    function (g) {
      TX(g, 55, 126, "classifier-free guidance, re-expressed in u:", { "font-size": 17, fill: C.sub });
      TX(g, 55, 162, "ṽₜ = ω·vₜ  +  (1 − ω)·u^cfg_θ(zₜ, t, t)      →      u_tgt = ṽₜ − (t − r)·sg(du/dt)",
        { "font-size": 20, "font-weight": 700, fill: C.orange });
      var s1 = TX(g, 55, 200, "because the guidance is inside the TARGET, the trained u is already guided — sampling stays one call.",
        { "font-size": 16, fill: C.dim });
      var b1 = S("rect", { x: 55, y: 230, width: 200, height: 80, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 155, 265, "ε ~ N(0, I)", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 155, 292, "pure noise, t = 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var callBox = S("rect", { x: 330, y: 230, width: 290, height: 80, rx: 12, fill: "#10231d", stroke: C.teal }, g);
      TX(g, 475, 265, "x̂ = u_θ(ε, 0, 1)", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 475, 292, "ONE network evaluation — 1 NFE", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var b2 = S("rect", { x: 695, y: 230, width: 210, height: 80, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 800, 265, "sample x̂", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 800, 292, "ImageNet 256², from scratch", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var dot = S("circle", { cx: 155, cy: 270, r: 6, fill: C.ink }, g);
      var a1 = arrow(g, 260, 270, 325, 270, C.dim, 2);
      var a2 = arrow(g, 625, 270, 690, 270, C.dim, 2);
      var om = TX(g, 55, 360, "ω ablation (B/4, 80 epochs, 1-NFE FID):", { "font-size": 16, fill: C.sub, opacity: 0 });
      var rows = [
        { lab: "ω = 1.0", val: 61.06, color: C.dim, w: 61.06 / 61.06 },
        { lab: "ω = 2.0", val: 20.15, color: C.blue, w: 20.15 / 61.06 },
        { lab: "ω = 3.0", val: 15.53, color: C.teal, w: 15.53 / 61.06 }
      ];
      var bars = [], vals = [], labs = [];
      rows.forEach(function (r, i) {
        var y = 380 + i * 30;
        labs.push(TX(g, 55, y + 17, r.lab, { "font-size": 16, fill: C.sub, opacity: 0 }));
        bars.push(S("rect", { x: 170, y: y, width: 0, height: 20, rx: 4, fill: r.color }, g));
        vals.push(TX(g, 180, y + 17, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      });
      var note = TX(g, 55, 490, "guidance scale buys FID 61.06 → 15.53 — and the cost is still one call",
        { "font-size": 16, "font-weight": 700, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var tr = clamp(e * 2.2 - 0.4, 0, 1);
          dot.setAttribute("cx", 155 + tr * 725);
          dot.setAttribute("opacity", clamp(e * 4, 0, 1));
          a1.setAttribute("opacity", clamp(e * 4 - 0.6, 0, 1));
          a2.setAttribute("opacity", clamp(e * 4 - 1.4, 0, 1));
          om.setAttribute("opacity", clamp(e * 4 - 2.0, 0, 1));
          for (var i = 0; i < 3; i++) {
            var on = clamp(e * 5 - 2.4 - i * 0.4, 0, 1);
            labs[i].setAttribute("opacity", on);
            bars[i].setAttribute("width", 340 * rows[i].w * on);
            vals[i].setAttribute("opacity", on);
            vals[i].textContent = rows[i].val.toFixed(2);
            vals[i].setAttribute("x", 178 + 340 * rows[i].w * on);
          }
          note.setAttribute("opacity", clamp(e * 5 - 4.0, 0, 1));
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("FID 3.43 on ImageNet 256² from scratch, in ONE network call — and it scales with the model.",
    "Table 2 · 1-NFE: iCT 34.24, Shortcut 10.60, MeanFlow-XL 3.43 · 2-NFE 2.20 vs SiT-XL/2 2.06 @ 500 steps ×2 CFG",
    function (g) {
      TX(g, 55, 124, "1-NFE FID ↓, ImageNet 256×256, trained from scratch (Table 2):", { "font-size": 17, "font-weight": 700, fill: C.sub });
      var rows = [
        { lab: "iCT-XL/2", val: 34.24, color: C.gray },
        { lab: "Shortcut-XL/2", val: 10.60, color: C.orange },
        { lab: "MeanFlow-B/2", val: 6.17, color: C.blue },
        { lab: "MeanFlow-M/2", val: 5.01, color: C.blue },
        { lab: "MeanFlow-L/2", val: 3.84, color: C.blue },
        { lab: "MeanFlow-XL/2", val: 3.43, color: C.teal }
      ];
      var vmax = 34.24, bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 142 + i * 34;
        TX(g, 55, y + 18, r.lab, { "font-size": 16, fill: r.color === C.teal ? C.teal : C.sub, "font-weight": r.color === C.teal ? 800 : 400 });
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 22, rx: 4, fill: r.color }, g));
        vals.push(TX(g, 258, y + 18, "", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      });
      var two = S("rect", { x: 620, y: 142, width: 285, height: 96, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 645, 174, "2-NFE:  FID 2.20", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 645, 202, "SiT-XL/2: 2.06 with 500 steps", { "font-size": 15, fill: C.sub });
      TX(g, 645, 224, "×2 CFG  ≈  227× the network calls", { "font-size": 14, fill: C.dim });
      var cifar = S("rect", { x: 620, y: 254, width: 285, height: 70, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 645, 284, "CIFAR-10 256²:  2.92", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 645, 310, "no preconditioning at all", { "font-size": 15, fill: C.sub });
      var headline = S("rect", { x: 55, y: 380, width: 850, height: 96, rx: 14, fill: "#10231d", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var hl1 = TX(g, 480, 424, "FID 3.43  from scratch  in  ONE network call", { "font-size": 28, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var hl2 = TX(g, 480, 456, "FID improves steadily with model size: 6.17 → 5.01 → 3.84 → 3.43 (Fig. 4)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var on = clamp(e * 6 - i * 0.7, 0, 1);
            bars[i].setAttribute("width", 295 * rows[i].val / vmax * on);
            vals[i].textContent = rows[i].val.toFixed(2);
            vals[i].setAttribute("x", 258 + 295 * rows[i].val / vmax * on);
          }
          two.setAttribute("opacity", clamp(e * 5 - 2.4, 0, 1));
          cifar.setAttribute("opacity", clamp(e * 5 - 3.0, 0, 1));
          var h = clamp(e * 4 - 3.4, 0, 1);
          headline.setAttribute("opacity", h);
          hl1.setAttribute("opacity", h);
          hl2.setAttribute("opacity", clamp(e * 4 - 3.7, 0, 1));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MeanFlow — one step from noise to image", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "NeurIPS 2025 · average velocity u(z,r,t) · ImageNet 256²: FID 3.43 with 1 network call", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: s.build(g), s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    ctl.innerHTML =
      "<style>.pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dbe4ee;font-size:15px;cursor:pointer;}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff;}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#082620;font-weight:700;}</style>" +
      "<button type='button' data-a='prev'>‹ Prev</button>" +
      "<button type='button' class='pwa-play' data-a='play'>▶ Play</button>" +
      "<button type='button' data-a='next'>Next ›</button>" +
      "<div data-r='cap' style='flex:1 1 320px;font-size:15px;color:#c6d0da;min-width:220px;'></div>" +
      "<div data-r='ind' style='font-size:14px;color:#7d8a97;white-space:nowrap;'></div>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r=cap]");
    var indTx = ctl.querySelector("[data-r=ind]");
    var bPlay = ctl.querySelector("[data-a=play]");

    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].s.footer;
      capTx.textContent = scenes[idx].s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "❚❚ Pause" : "▶ Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; }
      else if (a === "next") { idx = (idx + 1) % STEPS.length; t = 1; }
      else { playing = !playing; if (playing && t >= 1) t = 0; last = 0; }
      render();
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.parentNode && root.parentNode.removeChild(root);
    };
    render();
  }

  window.PaperAnim = { mount: mount };
})();