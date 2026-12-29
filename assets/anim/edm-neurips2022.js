/* assets/anim/edm-neurips2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/edm-neurips2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ================= scene 1 — old schedules bend the ODE ================= */
  step(
    "The probability-flow ODE is only cheap to integrate when its trajectory is straight. VP trajectories sit flat, then turn sharply; VE trajectories curve everywhere. EDM's rho=7 schedule straightens the path - so the same denoiser needs 35 steps instead of 256 (VP) or 8192 (VE).",
    "Bent ODEs need many small steps: VP original 256 NFE, VE 8192 - the EDM sampler hits FID 3.01 with 35",
    function (g) {
      var panels = [
        { x: 60, title: "(a) VP", sub: "flat, then sharp", col: C.orange,
          d: "M20,180 C80,186 130,196 160,230 C180,255 190,290 196,325" },
        { x: 370, title: "(b) VE", sub: "curved everywhere", col: C.purple,
          d: "M20,175 C95,180 55,255 115,285 C165,308 188,316 196,325" },
        { x: 680, title: "(c) EDM, rho = 7", sub: "nearly straight", col: C.teal,
          d: "M20,178 L196,325" }
      ];
      var paths = [], dots = [], ends = [];
      panels.forEach(function (p, i) {
        var box = S("g", { transform: "translate(" + p.x + ",0)" }, g);
        S("rect", { x: 0, y: 140, width: 240, height: 215, rx: 10, fill: "rgba(255,255,255,.02)", stroke: C.line }, box);
        TX(g, p.x + 120, 126, p.title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var path = S("path", { d: p.d, fill: "none", stroke: p.col, "stroke-width": 3, "stroke-linecap": "round" }, box);
        paths.push(path);
        dots.push(dot(box, 20, 178, 5, p.col));
        TX(box, 14, 172, "noise", { "font-size": 13, fill: C.dim });
        TX(box, 200, 344, "data", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
        TX(g, p.x + 120, 378, p.sub, { "font-size": 14, fill: p.col, "text-anchor": "middle" });
        void i;
      });
      TX(g, 60, 106, "Same denoiser, different noise schedules - the ODE it must integrate (cf. Figure 3):", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "VP original sampler (NFE)" },
        { x: 480, c: C.purple, label: "VE original sampler (NFE)" },
        { x: 760, c: C.teal, label: "EDM sampler (NFE), CIFAR-10" }
      ]);
      TX(g, 480, 400, "original FIDs: VP 2.94 · VE 5.45 · EDM sampler 3.01 (same training, appendix)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          paths.forEach(function (p, i) {
            var ei = clamp(e * 1.4 - i * 0.18, 0, 1);
            var len = p.getTotalLength();
            p.setAttribute("stroke-dasharray", len);
            p.setAttribute("stroke-dashoffset", len * (1 - ei));
            var pt = p.getPointAtLength(len * ei);
            dots[i].setAttribute("cx", pt.x);
            dots[i].setAttribute("cy", pt.y);
            dots[i].setAttribute("opacity", ei > 0 ? 1 : 0);
          });
          ctr.set([
            e > 0.5 ? "256" : "—",
            e > 0.7 ? "8192" : "—",
            e > 0.9 ? "35" : "—"
          ]);
        }
      };
    });

  /* ================= scene 2 — the rho = 7 noise ladder ================= */
  step(
    "sigma(t) = (sigma_max^(1/rho) + t/(M-1) * (sigma_min^(1/rho) - sigma_max^(1/rho)))^rho with rho = 7. With 4 steps: linear spacing lands on 100, 66.7, 33.4, 0.002 - three steps wasted near sigma=100. The rho=7 ladder lands on 100, 11.9, 0.549, 0.002 - evenly spread over every scale.",
    "rho = 7 ladder: steps cover every noise scale evenly (100 -> 11.9 -> 0.549 -> 0.002), not just the top",
    function (g) {
      function X(sig) {
        return 90 + (Math.log10(sig) + 2.7) / 4.7 * 780;
      }
      function ladder(y, title, vals, col, note, noteX, dys) {
        TX(g, 90, y - 44, title, { "font-size": 16, "font-weight": 700, fill: C.ink });
        S("line", { x1: X(vals[vals.length - 1]), y1: y, x2: X(vals[0]), y2: y, stroke: C.line, "stroke-width": 2 }, g);
        vals.forEach(function (v, i) {
          var x = X(v);
          S("line", { x1: x, y1: y - 10, x2: x, y2: y + 10, stroke: col, "stroke-width": 3 }, g);
          dot(g, x, y, 6, col);
          TX(g, x, y + dys[i], v >= 1 ? String(v) : v.toFixed(3).replace(/0+$/, ""), { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 700 });
        });
        TX(g, noteX, y + 34, note, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      ladder(200, "linear spacing (VP / DDPM style), 4 steps", [100, 66.7, 33.4, 0.002], C.orange,
        "3 of 4 steps sit in the top decade - sigma = 100 -> 33", 700, [-16, -38, -16, -16]);
      ladder(330, "rho = 7 spacing (EDM), 4 steps", [100, 11.9, 0.549, 0.002], C.teal,
        "steps spread evenly from sigma = 100 down to 0.002", 480, [-16, -16, -16, -16]);
      TX(g, 90, 398, "sigma(t) = ( sigma_max^(1/rho) + t/(M-1) * ( sigma_min^(1/rho) - sigma_max^(1/rho) ) )^rho", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "schedule exponent rho" },
        { x: 480, c: C.blue, label: "sigma_max" },
        { x: 720, c: C.blue, label: "sigma_min" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([
            e > 0.3 ? "7" : "—",
            e > 0.5 ? "100" : "—",
            e > 0.7 ? "0.002" : "—"
          ]);
        }
      };
    });

  /* ================= scene 3 — Heun-2 in action ================= */
  step(
    "One Euler step x_{i+1} = x_i + d_i * h, with d_i = (x - D(x;t)) / t, overshoots a curved trajectory - local error O(h^2). Heun-2 evaluates the field again at the predicted endpoint and averages: x_{i+1} = x_i + h/2 * (d_i + d'_i). Local error drops to O(h^3) for just two network evaluations per step.",
    "Heun-2: predict with d_i, correct with d'_i at the endpoint - O(h^3) local error, 2 evaluations per step",
    function (g) {
      var P0 = [140, 360], E = [380, 312], Ep = [462, 196], PEND = [480, 180];
      S("rect", { x: 90, y: 140, width: 480, height: 250, rx: 10, fill: "rgba(255,255,255,.02)", stroke: C.line }, g);
      var curve = S("path", {
        d: "M140,360 C240,340 340,260 480,180", fill: "none", stroke: C.gray, "stroke-width": 3
      }, g);
      TX(g, 106, 162, "true ODE trajectory", { "font-size": 13, fill: C.dim });
      var e1 = arrow(g, P0[0], P0[1], E[0], E[1], C.orange, "6 5");
      TX(g, 250, 356, "d_i (Euler)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var e2 = arrow(g, P0[0], P0[1], Ep[0], Ep[1], C.teal, null);
      TX(g, 258, 250, "h/2 * (d_i + d'_i)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var e3 = arrow(g, E[0], E[1], E[0] + 58, E[1] - 76, C.purple, "3 4");
      TX(g, 452, 240, "d'_i = field at", { "font-size": 14, fill: C.purple });
      TX(g, 452, 258, "Euler endpoint", { "font-size": 14, fill: C.purple });
      dot(g, P0[0], P0[1], 5, C.ink);
      var dE = dot(g, E[0], E[1], 5, C.orange);
      var dEp = dot(g, Ep[0], Ep[1], 6, C.teal);
      dot(g, PEND[0], PEND[1], 5, C.gray);
      TX(g, P0[0] - 8, P0[1] + 22, "x_i", { "font-size": 15, fill: C.ink });
      TX(g, E[0] + 10, E[1] + 20, "Euler lands off-path", { "font-size": 13, fill: C.orange });
      TX(g, 620, 168, "Why it matters:", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 620, 198, "d_i = (x - D(x;t)) / t", { "font-size": 15, fill: C.sub });
      TX(g, 620, 224, "score-based step, denoiser D", { "font-size": 13, fill: C.dim });
      TX(g, 620, 258, "with rho = 7 the path is", { "font-size": 15, fill: C.sub });
      TX(g, 620, 280, "straight, so Heun-2 stays", { "font-size": 15, fill: C.sub });
      TX(g, 620, 302, "accurate with ~18 steps", { "font-size": 15, fill: C.sub });
      TX(g, 620, 326, "(35 network evaluations).", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "Euler local error" },
        { x: 500, c: C.teal, label: "Heun-2 local error" },
        { x: 760, c: C.blue, label: "network evals per step" }
      ]);
      void curve; void e1; void e2; void e3;
      return {
        update: function (t) {
          var e = ease(t);
          var a1 = clamp(e * 2, 0, 1), a2 = clamp(e * 2 - 0.6, 0, 1), a3 = clamp(e * 2 - 1.1, 0, 1);
          e1[0].setAttribute("opacity", a1); e1[1].setAttribute("opacity", a1);
          e2[0].setAttribute("opacity", a2); e2[1].setAttribute("opacity", a2);
          e3[0].setAttribute("opacity", a3); e3[1].setAttribute("opacity", a3);
          dE.setAttribute("opacity", a1);
          dEp.setAttribute("opacity", a2);
          ctr.set([
            e > 0.4 ? "O(h^2)" : "—",
            e > 0.8 ? "O(h^3)" : "—",
            e > 0.95 ? "2" : "—"
          ]);
        }
      };
    });

  /* ================= scene 4 — the Table 2 ablation ladder ================= */
  step(
    "Table 2, starting from Song et al.'s VP baseline (FID 2.48 class-conditional): adjusting hyperparameters reaches 2.18, redistributing capacity 2.08, EDM preconditioning 2.09, the reweighted loss 1.88, and non-leaky augmentation 1.79 - past the previous 1.85 record, with the unconditional FID falling 3.01 to 1.97.",
    "Table 2 ladder on CIFAR-10 (VP column): 2.48 -> 2.18 -> 2.08 -> 2.09 -> 1.88 -> 1.79, beating the 1.85 record",
    function (g) {
      var L = 330, R = 880, T = 150, BH = 28, GAP = 42;
      function X(v) { return L + (v - 1.5) / (2.6 - 1.5) * (R - L); }
      TX(g, L, T - 30, "CIFAR-10 32x32, class-conditional, VP column of Table 2 - FID (lower is better)", { "font-size": 15, fill: C.sub });
      S("line", { x1: X(1.85), y1: T - 12, x2: X(1.85), y2: T + 6 * GAP + 10, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, X(1.85) + 8, T - 14, "1.85 previous record", { "font-size": 13, fill: C.orange });
      var rows = [
        { lab: "A  baseline (Song et al.)", v: 2.48, c: C.gray },
        { lab: "B  + adjust hyperparameters", v: 2.18, c: C.blue },
        { lab: "C  + redistribute capacity", v: 2.08, c: C.blue },
        { lab: "D  + our preconditioning", v: 2.09, c: C.purple },
        { lab: "E  + our loss function", v: 1.88, c: C.teal },
        { lab: "F  + non-leaky augmentation", v: 1.79, c: C.teal }
      ];
      var bars = rows.map(function (r, i) {
        var y = T + i * GAP;
        TX(g, L - 14, y + BH / 2 + 5, r.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: L, y: y, width: R - L, height: BH, rx: 6, fill: "rgba(255,255,255,.03)", stroke: C.line }, g);
        var b = S("rect", { x: L, y: y, width: 0, height: BH, rx: 6, fill: r.c }, g);
        var tx = TX(g, X(r.v) + 8, y + BH / 2 + 6, "", { "font-size": 16, "font-weight": 800, fill: r.c });
        return { b: b, tx: tx, r: r };
      });
      var ctr = makeCounters(g, [
        { x: 200, c: C.gray, label: "baseline FID (config A)" },
        { x: 480, c: C.teal, label: "final FID (config F)" },
        { x: 760, c: C.orange, label: "previous record surpassed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (o, i) {
            var ei = clamp(e * 1.6 - i * 0.14, 0, 1);
            var w = (X(o.r.v) - L) * ei;
            o.b.setAttribute("width", w);
            o.tx.setAttribute("x", L + w + 8);
            o.tx.textContent = ei > 0.95 ? o.r.v.toFixed(2) : "";
          });
          ctr.set([
            e > 0.3 ? "2.48" : "—",
            e > 0.8 ? "1.79" : "—",
            e > 0.95 ? "1.85" : "—"
          ]);
        }
      };
    });

  /* ================= scene 5 — headline results ================= */
  step(
    "The headline: FID 1.79 class-conditional and 1.97 unconditional on CIFAR-10 at 32x32 with just 35 sampling steps - 7.3x fewer than the VP original, 300x fewer than VE, 3.2x fewer than DDIM. Retrained on ImageNet-64, the sampler alone improves FID 2.07 to 1.55; fully retrained it reaches 1.36, a new state of the art, at 26.3 images per second on one V100.",
    "Headline: CIFAR-10 FID 1.79 / 1.97 at 35 NFE; ImageNet-64 FID 1.36 (SOTA) - 26.3 images/sec on one V100",
    function (g) {
      TX(g, 120, 150, "CIFAR-10 32x32", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 560, 150, "ImageNet-64", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 520, y1: 130, x2: 520, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
      var rows = [
        { y: 186, lab: "FID, class-conditional", v: "1.79", c: C.teal },
        { y: 232, lab: "FID, unconditional", v: "1.97", c: C.blue },
        { y: 278, lab: "sampling steps (NFE)", v: "35", c: C.orange }
      ];
      rows.forEach(function (r) {
        TX(g, 120, r.y, r.lab, { "font-size": 16, fill: C.sub });
        TX(g, 460, r.y, r.v, { "font-size": 22, "font-weight": 800, fill: r.c, "text-anchor": "end" });
      });
      var rows2 = [
        { y: 186, lab: "sampler swap only", v: "2.07 -> 1.55", c: C.purple },
        { y: 232, lab: "fully retrained (SOTA)", v: "1.36", c: C.purple },
        { y: 278, lab: "previous record (casc.)", v: "1.48", c: C.dim }
      ];
      rows2.forEach(function (r) {
        TX(g, 560, r.y, r.lab, { "font-size": 16, fill: C.sub });
        TX(g, 900, r.y, r.v, { "font-size": 18, "font-weight": 800, fill: r.c, "text-anchor": "end" });
      });
      TX(g, 120, 340, "NFE cuts vs original samplers:  7.3x (VP)  ·  300x (VE)  ·  3.2x (DDIM)", { "font-size": 16, fill: C.teal });
      TX(g, 120, 372, "26.3 CIFAR-10 images per second on a single V100", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 130, c: C.teal, label: "FID CIFAR-10, conditional" },
        { x: 360, c: C.blue, label: "FID CIFAR-10, unconditional" },
        { x: 590, c: C.purple, label: "FID ImageNet-64 (SOTA)" },
        { x: 820, c: C.orange, label: "network evaluations / image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([
            e > 0.3 ? "1.79" : "—",
            e > 0.5 ? "1.97" : "—",
            e > 0.7 ? "1.36" : "—",
            e > 0.9 ? "35" : "—"
          ]);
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
    TX(svg, 40, 54, "EDM: ELUCIDATING THE DESIGN SPACE OF DIFFUSION MODELS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One denoiser, one noise schedule, one sampler - FID 1.79 on CIFAR-10 in 35 steps, 1.36 on ImageNet-64", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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