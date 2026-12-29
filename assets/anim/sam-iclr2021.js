/* Sharpness-Aware Minimization (ICLR 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sam-iclr2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  /* schematic gaussian bump, not a measured curve */
  function gaussD(cx, sd, base, amp, x0, x1) {
    var d = "", x;
    for (x = x0; x <= x1; x += 4) {
      var y = base - amp * Math.exp(-((x - cx) * (x - cx)) / (2 * sd * sd));
      d += (d ? " L " : "M ") + x + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---------- scene 1: sharp vs flat ---------- */
  step("Both runs reach a low training loss, but the geometry differs. Plain SGD can stop in a sharp narrow dip: nudge the weights a little and the loss spikes upward. Theorem 1 bounds the generalization gap by a sharpness measure of the minimum, so flat basins are the target - SAM is built to find them.",
    "SAM",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 400, 300, "SGD: sharp minimum", C.ink);
      TX(g1, 80, 168, "nudge the weights a little,", { "font-size": 12.5, fill: C.dim });
      TX(g1, 80, 186, "loss spikes up", { "font-size": 12.5, fill: C.dim });
      S("path", {
        d: "M 85 220 L 180 212 L 235 218 L 252 355 L 268 355 L 285 216 L 360 208 L 435 216",
        fill: "none", stroke: C.sub, "stroke-width": 2.5
      }, g1);
      S("circle", { cx: 260, cy: 350, r: 6, fill: C.red }, g1);
      TX(g1, 260, 382, "SGD stops in the spike", { "font-size": 13, fill: C.red, "text-anchor": "middle" });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 500, 104, 400, 300, "SAM: flat minimum", C.ink);
      TX(g2, 520, 168, "perturb the weights:", { "font-size": 12.5, fill: C.dim });
      TX(g2, 520, 186, "loss barely moves", { "font-size": 12.5, fill: C.dim });
      S("path", {
        d: "M 525 200 Q 610 350 700 352 Q 790 350 875 200",
        fill: "none", stroke: C.teal, "stroke-width": 2.5
      }, g2);
      S("circle", { cx: 700, cy: 347, r: 6, fill: C.teal }, g2);
      TX(g2, 700, 382, "SAM stops in a wide basin", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.45));
        g2.setAttribute("opacity", ease((t - 0.4) / 0.45));
      };
    });

  /* ---------- scene 2: the ρ-ball min-max ---------- */
  step("Instead of the gradient at w, SAM optimizes the worst-case loss over a ρ-ball centered at w. Every step, the maximum is attained at a point on the ball boundary - that is where the useful gradient is measured. ρ is the only new hyperparameter: 0.05 by default, searched over {0.01, 0.02, 0.05, 0.1, 0.2, 0.5} on CIFAR and ImageNet.",
    "SAM",
    function (g) {
      panel(g, 140, 104, 680, 360, "Min-max over the ρ-ball", C.ink);
      var i, rx, ry;
      var radii = [[60, 40], [110, 75], [165, 115]];
      for (i = 0; i < radii.length; i++) {
        S("ellipse", { cx: 480, cy: 300, rx: radii[i][0], ry: radii[i][1], fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      }
      var gBall = S("g", { opacity: 0 }, g);
      S("circle", { cx: 480, cy: 300, r: 62, fill: "none", stroke: C.orange, "stroke-width": 2 }, gBall);
      S("circle", { cx: 480, cy: 300, r: 5, fill: C.ink }, gBall);
      TX(gBall, 458, 292, "w", { "font-size": 16, fill: C.ink });
      arrow(gBall, 486, 294, 516, 258, C.orange);
      S("circle", { cx: 520, cy: 253, r: 5, fill: C.orange }, gBall);
      TX(gBall, 540, 244, "worst point: ‖ε‖p = ρ", { "font-size": 14, fill: C.orange });

      var gTx = S("g", { opacity: 0 }, g);
      TX(gTx, 480, 172, "L_SAM(w) = max { L_S(w + ε) : ‖ε‖p ≤ ρ }", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(gTx, 480, 428, "measure the gradient at the worst point, not at w", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gTx, 480, 450, "ρ = 0.05 by default (grid 0.01-0.5)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      return function (t) {
        gBall.setAttribute("opacity", ease((t - 0.25) / 0.35));
        gTx.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 3: two gradients per step ---------- */
  step("One step of Algorithm 1: compute g1 at w, rescale it to norm ρ so the ascent lands on the ball boundary (closed form for p = 2, eq. 2), compute g2 at that perturbed point, then move by -η(g1 + g2). Two gradient evaluations per step, no extra memory - eq. 3 makes the inner max explicit.",
    "SAM",
    function (g) {
      panel(g, 60, 104, 430, 360, "One step, two gradients", C.ink);
      var i;
      var radii = [[45, 32], [90, 64], [140, 100]];
      for (i = 0; i < radii.length; i++) {
        S("ellipse", { cx: 250, cy: 300, rx: radii[i][0], ry: radii[i][1], fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      }
      var gA = S("g", { opacity: 0 }, g);
      S("circle", { cx: 215, cy: 318, r: 6, fill: C.teal }, gA);
      TX(gA, 186, 312, "w_t", { "font-size": 14, fill: C.teal });
      arrow(gA, 222, 312, 293, 262, C.orange);
      S("circle", { cx: 300, cy: 255, r: 6, fill: C.orange }, gA);
      TX(gA, 312, 250, "w_adv", { "font-size": 14, fill: C.orange });

      var gB = S("g", { opacity: 0 }, g);
      arrow(gB, 307, 250, 353, 224, C.blue);
      S("circle", { cx: 360, cy: 220, r: 6, fill: C.blue }, gB);
      TX(gB, 372, 215, "w_SAM", { "font-size": 14, fill: C.blue });
      TX(gB, 80, 440, "ascend to the ball edge, then step down", { "font-size": 12.5, fill: C.dim });

      var gC = S("g", { opacity: 0 }, g);
      panel(gC, 520, 104, 380, 360, "Algorithm 1 (p = 2)", C.ink);
      var lines = ["g1  = grad L(w)", "eps = rho*g1/norm(g1)", "w_adv = w + eps", "g2  = grad L(w_adv)", "w   = w - eta*(g1+g2)"];
      var j;
      for (j = 0; j < lines.length; j++) {
        TX(gC, 542, 186 + j * 30, lines[j], { "font-size": 14.5, fill: C.sub, "font-family": "monospace" });
      }
      TX(gC, 542, 356, "eq. 2: closed form for the ascent", { "font-size": 12.5, fill: C.dim });
      TX(gC, 542, 378, "eq. 3: gradient at w_adv", { "font-size": 12.5, fill: C.dim });
      TX(gC, 542, 400, "two grad evals, same memory", { "font-size": 12.5, fill: C.dim });

      return function (t) {
        gA.setAttribute("opacity", ease((t - 0.1) / 0.3));
        gB.setAttribute("opacity", ease((t - 0.35) / 0.3));
        gC.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 4: Hessian spectra ---------- */
  step("Did SAM actually find flatter minima? On a WideResNet40-10 trained on CIFAR-10 for 300 steps (batch norm off, spectrum approximated with Lanczos), the top Hessian eigenvalue at convergence drops from approximately 24 to 1.0, and the bulk ratio λmax/λ5 from up to 11.4 to 2.6.",
    "SAM",
    function (g) {
      panel(g, 60, 104, 840, 360, "Hessian spectra: WRN40-10 / CIFAR-10", C.ink);
      TX(g, 80, 166, "300 steps, no batch norm, Lanczos approximation", { "font-size": 13, fill: C.dim });
      S("rect", { x: 690, y: 146, width: 14, height: 14, fill: C.red }, g);
      TX(g, 712, 158, "SGD", { "font-size": 13, fill: C.sub });
      S("rect", { x: 780, y: 146, width: 14, height: 14, fill: C.teal }, g);
      TX(g, 802, 158, "SAM", { "font-size": 13, fill: C.sub });

      var base = 400, scale = 190 / 24;
      function bar(cx, val, color, vlabel, lx) {
        var h = val * scale;
        var r = S("rect", { x: cx - 30, y: base, width: 60, height: 0, rx: 3, fill: color }, g);
        var t = TX(g, cx, base - 10, vlabel, { "font-size": 15, "font-weight": 700, fill: color, "text-anchor": "middle", opacity: 0 });
        return { r: r, t: t, h: h };
      }
      var b1 = bar(260, 24, C.red, "≈ 24");
      var b2 = bar(340, 1.0, C.teal, "1.0");
      var b3 = bar(620, 11.4, C.red, "11.4");
      var b4 = bar(700, 2.6, C.teal, "2.6");
      TX(g, 300, 426, "λmax at convergence", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 660, 426, "λmax / λ5 (bulk)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);

      return function (t) {
        var e = ease(t / 0.7), bars = [b1, b2, b3, b4], i;
        for (i = 0; i < bars.length; i++) {
          bars[i].r.setAttribute("height", (bars[i].h * e).toFixed(1));
          bars[i].r.setAttribute("y", (base - bars[i].h * e).toFixed(1));
          bars[i].t.setAttribute("opacity", e);
          bars[i].t.setAttribute("y", (base - bars[i].h * e - 10).toFixed(1));
        }
      };
    });

  /* ---------- scene 5: results across tasks ---------- */
  step("Flatness pays off across tasks. WRN-28-10 test error with AA drops from 2.2 to 1.6 on CIFAR-10; ResNet-152 ImageNet top-1 error drops from 20.9 to 18.4; and under 40% label noise, clean accuracy jumps from 68.8 to 93.4 (at 80% noise: 26.2 vs 77.9).",
    "SAM",
    function (g) {
      function miniPanel(x, title, subtitle, v1, v2, scale, note) {
        var gp = S("g", { opacity: 0 }, g);
        panel(gp, x, 104, 270, 300, title, C.ink);
        TX(gp, x + 20, 166, subtitle, { "font-size": 12, fill: C.dim });
        var base = 350, maxh = 140;
        var h1 = v1 / scale * maxh, h2 = v2 / scale * maxh;
        S("rect", { x: x + 40, y: base - h1, width: 60, height: h1, rx: 3, fill: C.red }, gp);
        S("rect", { x: x + 140, y: base - h2, width: 60, height: h2, rx: 3, fill: C.teal }, gp);
        TX(gp, x + 70, base - h1 - 8, v1, { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
        TX(gp, x + 170, base - h2 - 8, v2, { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        TX(gp, x + 70, 374, "SGD", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(gp, x + 170, 374, "SAM", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (note) TX(gp, x + 135, 396, note, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return gp;
      }
      var p1 = miniPanel(60, "CIFAR-10 error", "WRN-28-10, 1800ep, AA", "2.2", "1.6", 2.2, null);
      var p2 = miniPanel(345, "ImageNet top-1 err", "RN-152, 400ep", "20.9", "18.4", 20.9, null);
      var p3 = miniPanel(630, "40% label noise", "clean accuracy", "68.8", "93.4", 100, "higher is better");

      return function (t) {
        p1.setAttribute("opacity", ease(t / 0.35));
        p2.setAttribute("opacity", ease((t - 0.25) / 0.35));
        p3.setAttribute("opacity", ease((t - 0.5) / 0.35));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: 1.6% error on CIFAR-10, 18.4% top-1 error on ImageNet, 93.4% clean accuracy at 40% label noise, and a Hessian whose top eigenvalue is about 1.0 instead of about 24. SAM also improves transfer finetuning - b7+SAM reaches 6.80 top-1 error on FGVC-Aircraft vs 8.15 for plain finetuning - for one extra gradient evaluation per step.",
    "SAM",
    function (g) {
      var gP = S("g", { opacity: 0 }, g);
      panel(gP, 60, 104, 840, 280, "What SAM changes", C.ink);
      var lines = [
        "•  train on the worst case in a ρ-ball around w",
        "•  two gradient evaluations per step, same memory",
        "•  Hessian λmax: ≈ 24 → 1.0 (WRN40-10, CIFAR-10)",
        "•  better transfer too: b7+SAM 6.80 vs 8.15 on FGVC"
      ];
      var i;
      for (i = 0; i < lines.length; i++) {
        TX(gP, 92, 190 + i * 40, lines[i], { "font-size": 15.5, fill: C.sub });
      }
      var cnt = makeCounters(g, [
        { x: 150, label: "CIFAR-10 err (AA)", c: C.teal },
        { x: 390, label: "ImageNet top-1 err", c: C.blue },
        { x: 630, label: "40% noise acc", c: C.purple },
        { x: 855, label: "λmax vs ≈ 24", c: C.orange }
      ]);
      return function (t) {
        gP.setAttribute("opacity", ease(t / 0.4));
        cnt.set(["1.6%", "18.4%", "93.4%", "1.0"]);
        cnt.hide(ease((t - 0.45) / 0.35));
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Sharp minima generalize poorly", "Worst case inside a ρ-ball", "Two gradients, one step", "SAM flattens the Hessian", "Lower error, everywhere", "Flat minima, better numbers"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Sharpness-Aware Minimization (Foret, Kleiner, Mobahi, Neyshabur, ICLR 2021)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();