/* assets/anim/madry-adversarial-iclr2018.js - animated explainer for
   Towards Deep Learning Models Resistant to Adversarial Attacks
   (ICLR 2018, Madry et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/madry-adversarial-iclr2018.js"></script>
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

  /* local helpers for this paper's scenes */
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }
  function pixnet(g, x, y, tint) {
    /* tiny 6x6 "digit" grid used as image stand-in */
    var on = { "1": [1], "2": [0, 2, 4], "3": [3, 5, 1] };
    var pat = on[tint] || on["1"];
    var i, j;
    for (i = 0; i < 6; i++) {
      for (j = 0; j < 6; j++) {
        var lit = pat.indexOf((i + j) % 6) >= 0 && (i * 3 + j) % 5 < 2;
        S("rect", { x: x + i * 9, y: y + j * 9, width: 9, height: 9, fill: lit ? (tint === "adv" ? "#5b2233" : "#1c4269") : "#12181f", stroke: "#0b0f14", "stroke-width": 0.5 }, g);
      }
    }
    S("rect", { x: x, y: y, width: 54, height: 54, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
  }
  function dots(g, ox, oy, squares) {
    var greens = [[8, 18], [26, 6], [40, 30], [16, 44], [34, 52], [52, 12]];
    var blues = [[64, 20], [78, 40], [60, 52], [88, 8], [92, 56], [74, 66]];
    var i, p;
    function draw(arr, col) {
      for (i = 0; i < arr.length; i++) {
        p = arr[i];
        if (squares) S("rect", { x: ox + p[0] - 9, y: oy + p[1] - 9, width: 18, height: 18, fill: "none", stroke: col, "stroke-width": 1, opacity: 0.8 }, g);
        S("circle", { cx: ox + p[0], cy: oy + p[1], r: 3.5, fill: col }, g);
      }
    }
    draw(greens, C.teal);
    draw(blues, C.blue);
  }

  /* ================= scene 1 — the collapse ================= */
  step(
    "A standard MNIST network is 99.2% accurate on clean digits, yet a single FGSM step - moving every pixel by at most 0.3 (on the [0,1] scale, the paper's epsilon) in the sign-of-gradient direction - drops it to 6.4%. The perturbation is invisible; the failure is total.",
    "Tiny imperceptible edits already break state-of-the-art classifiers",
    function (g) {
      pixnet(g, 70, 160, "nat");
      TX(g, 97, 232, "clean digit", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      pixnet(g, 200, 160, "adv");
      TX(g, 227, 232, "x + eps*sign(grad)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      arrow(g, 132, 186, 194, 186, C.red);
      TX(g, 163, 176, "one step", { "font-size": 10.5, "text-anchor": "middle", fill: C.red });
      TX(g, 70, 262, "looks identical to a human", { "font-size": 11, fill: C.dim });
      TX(g, 330, 130, "standard MNIST net, accuracy:", { "font-size": 12.5, fill: C.sub });
      TX(g, 330, 170, "natural examples", { "font-size": 12, fill: C.sub });
      hbar(g, 330, 180, 298, 16, C.teal);
      TX(g, 636, 193, "99.2%", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 330, 222, "after FGSM", { "font-size": 12, fill: C.sub });
      hbar(g, 330, 232, 19, 16, C.red);
      TX(g, 357, 245, "6.4%", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(g, 330, 292, "each pixel moves at most", { "font-size": 11.5, fill: C.dim });
      TX(g, 330, 312, "0.3 / 255 - the l-inf ball", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "natural accuracy" },
        { x: 480, c: C.red, label: "after one FGSM step" },
        { x: 760, c: C.orange, label: "pixel budget (of 255)" }
      ]);
      ctr.set(["99.2%", "6.4%", "0.3"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 2 — the min-max formulation ================= */
  step(
    "The paper reframes robustness as robust optimization: minimize over parameters the expected worst-case loss, where an adversary first perturbs each input inside a declared set S - the l-infinity ball. Attacks solve the inner max; defenses solve the outer min.",
    "One objective, two players: attack = inner max, defense = outer min",
    function (g) {
      var pan = [[64, "boundary that separates points"], [368, "perturbed points cross it"], [672, "boundary that separates balls"]];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: pan[i][0] - 14, y: 116, width: 260, height: 150, rx: 10, fill: "#141b23", stroke: C.line }, g);
        TX(g, pan[i][0] + 116, 288, pan[i][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      }
      /* panel 1: straight line */
      dots(g, 70, 140, false);
      S("line", { x1: 128, y1: 252, x2: 208, y2: 128, stroke: C.sub, "stroke-width": 2 }, g);
      /* panel 2: squares + stars crossing the line */
      dots(g, 374, 140, true);
      S("line", { x1: 438, y1: 252, x2: 514, y2: 128, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 486, 152, "x", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(g, 428, 246, "x", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(g, 494, 322, "adversarial examples: inside the ball, wrong class", { "font-size": 11, "text-anchor": "middle", fill: C.red });
      /* panel 3: wiggly robust boundary */
      dots(g, 678, 140, true);
      S("path", { d: "M 700 258 C 730 230, 706 208, 740 190 C 774 172, 750 150, 782 128", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 786, 322, "the robust boundary keeps every ball on its side", { "font-size": 11, "text-anchor": "middle", fill: C.teal });
      TX(g, 480, 352, "min over theta  of  E over (x,y)  [  max over delta in S  of  L(theta, x + delta, y) ]      (equation 2.1)", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "outer player: weights theta" },
        { x: 480, c: C.red, label: "inner player: perturbation delta" },
        { x: 760, c: C.teal, label: "threat set S" }
      ]);
      ctr.set(["min", "max", "l-inf ball"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 3 — the inner max is tractable ================= */
  step(
    "Is the inner max - maximizing a wildly non-concave loss over a ball - even solvable? Restarting PGD from 10^5 random points, the loss climbs fast and plateaus at tightly concentrated values: no hidden giant peaks for first-order methods to find.",
    "PGD is a universal first-order adversary - so train against it",
    function (g) {
      /* left: plateau curves */
      S("line", { x1: 90, y1: 360, x2: 430, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 360, x2: 90, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 260, 384, "PGD iterations", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 66, 246, "loss", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var cols = [C.teal, C.blue, C.purple, C.orange, "#7dd3c0"];
      var tops = [150, 158, 146, 165, 155];
      var i;
      for (i = 0; i < 5; i++) {
        S("path", {
          d: "M 96 356 L 120 270 L 150 " + (215 + i * 6) + " L 200 " + (tops[i] + 14) + " L 280 " + tops[i] + " L 420 " + (tops[i] - 4),
          fill: "none", stroke: cols[i], "stroke-width": 2, opacity: 0.9
        }, g);
      }
      TX(g, 260, 128, "20 random restarts, same example", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      /* right: concentration */
      TX(g, 520, 132, "final loss over 10^5 restarts:", { "font-size": 12, fill: C.sub });
      var hs = [30, 52, 78, 96, 88, 64, 40, 22];
      for (i = 0; i < hs.length; i++) hbar(g, 524 + i * 34, 340 - hs[i], 26, hs[i], i === 3 || i === 4 ? C.teal : C.gray);
      S("line", { x1: 516, y1: 340, x2: 810, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 660, 364, "one tight cluster, no outliers", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 520, 168, "maxima are far apart (angles ~ 90 deg)", { "font-size": 11.5, fill: C.dim });
      TX(g, 520, 190, "but their loss values nearly coincide", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "restarts verified" },
        { x: 480, c: C.blue, label: "typical angle between maxima" },
        { x: 760, c: C.orange, label: "iterations to plateau" }
      ]);
      ctr.set(["10^5", "~90 deg", "small"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 4 — capacity decides ================= */
  step(
    "Capacity decides whether PGD training works. On CIFAR-10, an FGSM-trained net is 95.1% accurate under FGSM but 0.0% under PGD - the small net collapsed onto one class. A ten-times wider net trained against PGD reaches 45.8% under the same attack.",
    "Capacity study: the wide network vs the simple one (Figure 4)",
    function (g) {
      var groups = [
        { x: 150, name: "natural training", simple: 0.8, wide: 3.5, col: C.gray },
        { x: 430, name: "FGSM training", simple: 0.0, wide: 0.0, col: C.red },
        { x: 710, name: "PGD training", simple: 43.7, wide: 45.8, col: C.teal }
      ];
      var i, gr;
      TX(g, 480, 118, "CIFAR-10, accuracy under PGD attack (simple vs 10x wider ResNet)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      for (i = 0; i < groups.length; i++) {
        gr = groups[i];
        var b1 = Math.max(3, gr.simple * 2.2);
        var b2 = Math.max(3, gr.wide * 2.2);
        hbar(g, gr.x - 46, 350 - b1, 38, b1, C.gray);
        hbar(g, gr.x + 6, 350 - b2, 38, b2, gr.col);
        TX(g, gr.x - 27, 342 - b1, gr.simple.toFixed(1) + "%", { "font-size": 11, "text-anchor": "middle", "font-weight": 700, fill: gr.simple > 20 ? C.ink : C.dim });
        TX(g, gr.x + 25, 342 - b2, gr.wide.toFixed(1) + "%", { "font-size": 11, "text-anchor": "middle", "font-weight": 700, fill: gr.wide > 20 ? C.teal : C.red });
        TX(g, gr.x - 1, 374, gr.name, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 80, y1: 350, x2: 880, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 394, "gray = simple net, colored = wide net   |   FGSM-trained nets: 0.0% under PGD = gradient masking, not robustness", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "FGSM-trained, under PGD" },
        { x: 480, c: C.teal, label: "PGD-trained wide net" },
        { x: 760, c: C.orange, label: "capacity increase" }
      ]);
      ctr.set(["0.0%", "45.8%", "10x"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 5 — the attack scorecard ================= */
  step(
    "The paper benchmarks every known first-order attack on MNIST and CIFAR-10: PGD variants, Carlini-Wagner, and the newer A' and B models. On CIFAR-10 the strongest published attacks still leave 86% accuracy - against an adversarially trained model.",
    "Table 1 and Table 2: no first-order attack fully breaks these models",
    function (g) {
      function col(x0, title, rows, sc) {
        TX(g, x0, 122, title, { "font-size": 12.5, "font-weight": 700, fill: C.ink });
        var i, r, w;
        for (i = 0; i < rows.length; i++) {
          r = rows[i];
          TX(g, x0, 146 + i * 52, r[0], { "font-size": 11, fill: C.sub });
          w = Math.max(2, r[1] * sc);
          hbar(g, x0, 152 + i * 52, w, 16, r[2]);
          TX(g, x0 + w + 8, 165 + i * 52, r[1].toFixed(1) + "%", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
        }
      }
      col(80, "MNIST  (l-inf eps = 0.3)", [
        ["natural accuracy", 98.8, C.teal],
        ["PGD 100/20 (worst attack here)", 89.3, C.red],
        ["Carlini-Wagner+ (CW+)", 93.9, C.orange],
        ["model B (best attack)", 96.4, C.purple]
      ], 2.4);
      col(500, "CIFAR-10  (l-inf eps = 8)", [
        ["natural accuracy", 87.3, C.teal],
        ["PGD 20 steps", 45.8, C.red],
        ["A' model, PGD 7 steps", 64.2, C.purple],
        ["Anatoly, PGD 7 steps", 86.0, C.blue]
      ], 2.4);
      TX(g, 80, 372, "all against adversarially trained models - the paper's PGD-trained nets hold up", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "MNIST vs PGD 100/20" },
        { x: 480, c: C.red, label: "CIFAR-10 vs PGD" },
        { x: 760, c: C.blue, label: "CIFAR-10 vs Anatoly" }
      ]);
      ctr.set(["89.3%", "45.8%", "86.0%"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 6 — headline ================= */
  step(
    "The result that started adversarial training: train on worst-case points found by PGD, use enough capacity, and evaluate attacks with PGD - not FGSM. It became the default robustness recipe, and every strong defense since is measured against it.",
    "Adversarial training: from broken benchmark to the standard recipe",
    function (g) {
      TX(g, 70, 140, "The recipe, in one line:", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 70, 168, "theta  <-  theta - alpha * grad_theta  E[ max_delta L(theta, x + delta, y) ]", { "font-size": 13, fill: C.teal });
      TX(g, 70, 206, "1. attack with PGD, not FGSM (FGSM training leaks)", { "font-size": 12, fill: C.sub });
      TX(g, 70, 230, "2. give the model enough capacity (small nets collapse)", { "font-size": 12, fill: C.sub });
      TX(g, 70, 254, "3. declare a realistic threat model before trusting numbers", { "font-size": 12, fill: C.sub });
      TX(g, 70, 278, "4. never cite gradient masking as robustness", { "font-size": 12, fill: C.sub });
      TX(g, 560, 140, "first models to survive", { "font-size": 12, fill: C.dim });
      TX(g, 560, 158, "strong first-order attacks:", { "font-size": 12, fill: C.dim });
      hbar(g, 560, 176, 300 * 0.893, 20, C.teal);
      TX(g, 560 + 300 * 0.893 + 8, 191, "89.3%", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 560, 206, "MNIST, PGD 100/20", { "font-size": 10.5, fill: C.dim });
      hbar(g, 560, 226, 300 * 0.458, 20, C.red);
      TX(g, 560 + 300 * 0.458 + 8, 241, "45.8%", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(g, 560, 256, "CIFAR-10, PGD", { "font-size": 10.5, fill: C.dim });
      hbar(g, 560, 276, 300 * 0.952, 20, C.blue);
      TX(g, 560 + 300 * 0.952 + 8, 291, "95.2%", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
      TX(g, 560, 306, "wide ResNet, natural accuracy", { "font-size": 10.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PGD-trained MNIST, attacked" },
        { x: 480, c: C.red, label: "same model under FGSM collapse" },
        { x: 760, c: C.orange, label: "the standard ever since" }
      ]);
      ctr.set(["89.3%", "6.4%", "2017 ->"]);
      return { update: function () {} };
    }
  );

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
    TX(svg, 40, 54, "ADVERSARIAL TRAINING: ROBUSTNESS AS MIN-MAX", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Why FGSM-trained nets collapse to 6.4%, and how PGD training fixes them", { "font-size": 16, fill: C.sub });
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