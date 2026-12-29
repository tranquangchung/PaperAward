/* Obfuscated Gradients (ICML 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/obfuscated-gradients-icml2018.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fade helper: list of [element, appearTime] */
  function reveal(list, t) {
    for (var i = 0; i < list.length; i++)
      list[i][0].setAttribute("opacity", clamp((t - list[i][1]) * 8, 0, 1));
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

  /* ============ scene 1 — the threat model ============ */
  step("Threat model: an attacker adds a tiny bounded perturbation to one image and the model's prediction flips.",
    "Threat model · white-box attacker knows the defense · perturbation budget ε (e.g. ℓ∞ ε = 0.031, CIFAR-10)",
    function (g) {
      TX(g, 60, 130, "one image in, one label out — the attacker controls every pixel inside an ε-ball",
        { "font-size": 16, fill: C.sub });
      /* clean image panel */
      function imagePanel(x, title, titleFill) {
        TX(g, x + 55, 158, title, { "font-size": 16, "font-weight": 700, fill: titleFill, "text-anchor": "middle" });
        var i, j;
        for (i = 0; i < 5; i++) for (j = 0; j < 5; j++)
          S("rect", { x: x + j * 22, y: 170 + i * 22, width: 20, height: 20, rx: 2,
            fill: "#1a222c", stroke: C.line, "stroke-width": 0.6 }, g);
        return { x: x, y: 170 };
      }
      var p1 = imagePanel(80, "clean image", C.ink);
      /* ε-ball around clean image */
      var ball = S("circle", { cx: p1.x + 55, cy: p1.y + 55, r: 10, fill: "none", stroke: C.blue,
        "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var ballTx = TX(g, p1.x + 55, p1.y + 148, "perturbation δ,  ‖δ‖ ≤ ε", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      /* arrow */
      var arrow = S("path", { d: "M220 225 L300 225 M288 215 L302 225 L288 235", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      var arrowTx = TX(g, 260, 205, "+ δ", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      /* adversarial image panel */
      var p2 = imagePanel(320, "adversarial x + δ", C.red);
      var i, j, k = 0;
      for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) {
        if ((i * 7 + j * 3) % 4 === 0) {
          S("rect", { x: 320 + j * 22, y: 170 + i * 22, width: 20, height: 20, rx: 2,
            fill: "#3d1620", stroke: C.red, "stroke-width": 0.8, opacity: 0 }, g);
          k++;
        }
      }
      /* model box */
      S("rect", { x: 640, y: 195, width: 130, height: 60, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 705, 220, "classifier", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 705, 242, "f(x)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M540 225 L630 225 M618 215 L632 225 L618 235", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      /* predictions */
      var pred1 = S("rect", { x: 810, y: 168, width: 110, height: 34, rx: 8, fill: "#123f33", stroke: C.teal, opacity: 0 }, g);
      var pred1t = TX(g, 865, 191, "predicts “3”", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var pred2 = S("rect", { x: 810, y: 248, width: 110, height: 34, rx: 8, fill: "#3d2c12", stroke: C.orange, opacity: 0 }, g);
      var pred2t = TX(g, 865, 271, "predicts “8”", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      S("path", { d: "M778 210 L802 190 M796 190 L802 190 L800 197", stroke: C.dim, "stroke-width": 1.6, fill: "none" }, g);
      S("path", { d: "M778 240 L802 260 M796 260 L802 260 L800 253", stroke: C.dim, "stroke-width": 1.6, fill: "none" }, g);
      TX(g, 60, 330, "The perturbation is invisible to a human — but gradient descent can find the direction that flips the label.",
        { "font-size": 16, fill: C.sub });
      TX(g, 60, 356, "A defense is “robust” only if no such perturbation exists within the budget ε.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "attacker budget ε" },
        { x: 480, c: C.red, label: "pixels changed" },
        { x: 780, c: C.teal, label: "goal: flip the label" }
      ]);
      var specks = [];
      for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) if ((i * 7 + j * 3) % 4 === 0) specks.push(g.childNodes[g.childNodes.length - 1 - k++]);
      k = 0;
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1));
          ball.setAttribute("opacity", clamp(t * 3, 0, 1));
          ball.setAttribute("r", lerp(10, 68, e));
          ballTx.setAttribute("opacity", e);
          var sp = g.querySelectorAll("rect");
          var n = 0;
          for (var q = 0; q < sp.length; q++) {
            var r = sp[q];
            if (r.getAttribute("fill") === "#3d1620") r.setAttribute("opacity", clamp((t - 0.35) * 4, 0, 1));
          }
          void n; void specks; void k;
          pred1.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          pred1t.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          pred2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          pred2t.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([t > 0.15 ? "ε" : "—", t > 0.5 ? "≈ 25% max" : "—", t > 0.8 ? "flipped" : "…"]);
        }
      };
    });

  /* ============ scene 2 — three ways to break gradients ============ */
  step("Three obfuscation types: shattered gradients (staircase), stochastic defenses (noise), vanishing gradients.",
    "§3 · gradient shattering · stochastic gradients · vanishing / exploding gradients — each breaks backprop",
    function (g) {
      var panels = [
        { x: 60, title: "1 · shattered gradients", sub: "quantize every channel into k levels (Ma et al.)", col: C.orange },
        { x: 365, title: "2 · stochastic gradients", sub: "random transforms at test time (Xie et al.)", col: C.blue },
        { x: 670, title: "3 · vanishing gradients", sub: "unrolled internal optimization (Athalye et al.)", col: C.red }
      ];
      var W = 235, base = 300, H = 110;
      panels.forEach(function (p) {
        TX(g, p.x + W / 2, 135, p.title, { "font-size": 17, "font-weight": 700, fill: p.col, "text-anchor": "middle" });
        TX(g, p.x + W / 2, 158, p.sub, { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: p.x, y1: base, x2: p.x + W, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: p.x, y1: base - H, x2: p.x, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      });
      /* panel 1: staircase loss + flat gradient with isolated spikes */
      var s1 = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      var g1 = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var i, d1 = "", d2 = "", x, y;
      for (i = 0; i <= 90; i++) {
        x = 60 + i * (W / 90);
        y = base - 20 - Math.floor(i / 9) * 9;   /* staircase */
        d1 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
        var spike = (i % 9 === 0) ? -26 * Math.exp(-Math.pow((i % 9) - 0.5, 2)) : 0;
        d2 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (base - 4 + spike).toFixed(1);
      }
      s1.setAttribute("d", d1); g1.setAttribute("d", d2);
      TX(g, 178, 250, "loss: staircase", { "font-size": 13, fill: C.orange });
      TX(g, 177, 330, "gradient: ≈ 0, no direction", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      /* panel 2: noisy curve */
      var s2 = S("path", { d: "", fill: "none", stroke: C.blue, "stroke-width": 2.4 }, g);
      d1 = "";
      for (i = 0; i <= 90; i++) {
        x = 365 + i * (W / 90);
        y = base - 30 - 30 * (i / 90) + 10 * Math.sin(i * 1.7) + 6 * Math.sin(i * 3.1 + 2);
        d1 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
      }
      s2.setAttribute("d", d1);
      TX(g, 483, 330, "noise changes each query — no ∇", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      /* panel 3: exploding/vanishing gradient */
      var s3 = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 2.4 }, g);
      d1 = "";
      for (i = 0; i <= 90; i++) {
        x = 670 + i * (W / 90);
        y = base - 20 - 60 * ease(i / 60) + 45 * Math.exp(-Math.pow(i - 60, 2) / 40);
        d1 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + clamp(y, 10, 400).toFixed(1);
      }
      s3.setAttribute("d", d1);
      TX(g, 788, 330, "deep unrolled loop — ∇ explodes or vanishes", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      /* legend */
      S("line", { x1: 300, y1: 372, x2: 336, y2: 372, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, 344, 377, "loss f(x)", { "font-size": 15, fill: C.sub });
      S("line", { x1: 450, y1: 372, x2: 486, y2: 372, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 494, 377, "gradient used by the attack", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "types of obfuscation" },
        { x: 480, c: C.blue, label: "gradients attacks need" },
        { x: 780, c: C.red, label: "defenses affected (of 7)" }
      ]);
      return {
        update: function (t) {
          var draw = ease(clamp(t / 0.7, 0, 1));
          [s1, g1, s2, s3].forEach(function (p2) {
            var L = 600;
            p2.setAttribute("stroke-dasharray", L);
            p2.setAttribute("stroke-dashoffset", (L * (1 - draw)).toFixed(1));
          });
          g1.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          ctr.set([draw > 0.3 ? "3" : "—", "∇f(x)", draw > 0.9 ? "7 / 9" : "…"]);
        }
      };
    });

  /* ============ scene 3 — countermeasures ============ */
  step("Countermeasures: BPDA (real forward, surrogate backward), EOT (average over samples), reparameterization.",
    "§4 · BPDA fixes shattering · EOT fixes stochastic · reparameterization fixes vanishing gradients",
    function (g) {
      var rows = [
        { y: 130, tag: "BPDA", col: C.orange,
          l1: "shattered gradient → forward through the real defense,",
          l2: "backward through a differentiable approximation (straight-through)",
          eq: "∇ₓ f(g(x))|ₓ≈ₓ̂  ≈  ∇ₓ f(x)|ₓ₌g(ₓ̂)" },
        { y: 225, tag: "EOT", col: C.blue,
          l1: "stochastic defense → average the gradient over many sampled",
          l2: "transformations t ~ T instead of querying one (k = 10 samples)",
          eq: "∇ₓ E[f(t(x))]  =  E[∇f(t(x))]" },
        { y: 320, tag: "reparam.", col: C.teal,
          l1: "vanishing gradient → attack a latent z feeding a generator G,",
          l2: "so the defense becomes differentiable in the attacker's variables",
          eq: "min_z  ‖G(z) − x‖²  +  c · ℓ(G(z))" }
      ];
      var els = [];
      rows.forEach(function (r, ri) {
        var at = ri * 0.22;
        var chip = S("rect", { x: 60, y: r.y, width: 96, height: 34, rx: 8, fill: "#1a222c", stroke: r.col, "stroke-width": 1.6, opacity: 0 }, g);
        var chipT = TX(g, 108, r.y + 23, r.tag, { "font-size": 16, "font-weight": 700, fill: r.col, "text-anchor": "middle", opacity: 0 });
        var l1 = TX(g, 180, r.y + 14, r.l1, { "font-size": 15.5, fill: C.sub, opacity: 0 });
        var l2 = TX(g, 180, r.y + 36, r.l2, { "font-size": 15.5, fill: C.sub, opacity: 0 });
        var eq = TX(g, 180, r.y + 66, r.eq, { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
        els.push([chip, at], [chipT, at], [l1, at + 0.06], [l2, at + 0.06], [eq, at + 0.12]);
      });
      var note = TX(g, 60, 108, "None needs retraining, white-box internals, or more than the published defense itself.",
        { "font-size": 16, fill: C.teal, opacity: 0 });
      els.push([note, 0.8]);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "BPDA fixes" },
        { x: 480, c: C.blue, label: "EOT fixes" },
        { x: 780, c: C.teal, label: "reparameterization fixes" }
      ]);
      return {
        update: function (t) {
          reveal(els, t * 1.25);
          ctr.set([t > 0.25 ? "shattering" : "—", t > 0.5 ? "stochastic" : "—", t > 0.75 ? "vanishing" : "—"]);
        }
      };
    });

  /* ============ scene 4 — five red flags ============ */
  step("Five red flags that a defense only hides gradients: check these before believing any robustness claim.",
    "§3.1 · any one flag means the gradient path is broken — not that the model is robust",
    function (g) {
      var flags = [
        "One-step attacks outperform iterative attacks.",
        "Black-box attacks outperform white-box attacks.",
        "Unbounded attacks never reach 100% success.",
        "Random sampling of 10⁵+ points finds adversarial examples.",
        "Increasing the distortion bound does not increase success."
      ];
      TX(g, 60, 114, "Paper's rule: an iterative white-box attack should strictly beat everything else.",
        { "font-size": 15, fill: C.dim });
      TX(g, 60, 138, "if you see any of these, do not trust the reported robustness — the attack is just bad",
        { "font-size": 16, fill: C.sub });
      var els = [];
      flags.forEach(function (f, i) {
        var y = 160 + i * 46;
        var r = S("rect", { x: 60, y: y, width: 700, height: 38, rx: 8, fill: "#1a222c", stroke: C.line, opacity: 0 }, g);
        var n = S("circle", { cx: 86, cy: y + 19, r: 13, fill: "#3d1620", stroke: C.red, "stroke-width": 1.4, opacity: 0 }, g);
        var nt = TX(g, 86, y + 24, String(i + 1), { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
        var ft = TX(g, 112, y + 25, f, { "font-size": 16, fill: C.ink, opacity: 0 });
        var at = 0.1 + i * 0.15;
        els.push([r, at], [n, at], [nt, at], [ft, at]);
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "red flags listed" },
        { x: 480, c: C.orange, label: "defenses showing ≥ 1 flag" },
        { x: 780, c: C.teal, label: "flags a truly robust model shows" }
      ]);
      return {
        update: function (t) {
          reveal(els, t * 1.1);
          ctr.set([t > 0.3 ? "5" : "—", t > 0.6 ? "7 / 9" : "—", t > 0.9 ? "0" : "…"]);
        }
      };
    });

  /* ============ scene 5 — case-study mapping ============ */
  step("Case studies: each defense's broken gradient path maps onto one countermeasure; adaptive attacks collapse accuracy.",
    "§2–§5 · 9 defenses examined · 7 rely on obfuscated gradients · countermeasure named per defense",
    function (g) {
      var rows = [
        { d: "Thermometer encoding", cm: "BPDA", before: "—", after: "0%", col: C.orange },
        { d: "LID detection (Ma et al.)", cm: "EOT + BPDA", before: "—", after: "5%", col: C.blue },
        { d: "Input transforms (Guo et al.)", cm: "EOT + BPDA", before: "—", after: "0%", col: C.blue },
        { d: "Stochastic activation pruning", cm: "EOT (k = 10)", before: "—", after: "9%", col: C.blue },
        { d: "Random resizing (Xie et al.)", cm: "BPDA", before: "32.8%", after: "0%", col: C.orange },
        { d: "PixelDefend (Song et al.)", cm: "BPDA", before: "46%", after: "9%", col: C.orange },
        { d: "Defense-GAN (Samangouei)", cm: "reparameterization", before: "—", after: "55%", col: C.teal },
        { d: "Adversarial training (Madry)", cm: "none needed", before: "—", after: "47%", col: C.red }
      ];
      var els = [];
      TX(g, 60, 122, "defense", { "font-size": 13, fill: C.dim, "letter-spacing": "1" });
      TX(g, 430, 122, "countermeasure", { "font-size": 13, fill: C.dim, "letter-spacing": "1" });
      TX(g, 690, 122, "after adaptive attack", { "font-size": 13, fill: C.dim, "letter-spacing": "1" });
      rows.forEach(function (r, i) {
        var y = 130 + i * 33;
        var at = 0.05 + i * 0.1;
        var dt = TX(g, 60, y + 22, r.d, { "font-size": 15.5, fill: C.ink, opacity: 0 });
        var cmt = TX(g, 430, y + 22, r.cm, { "font-size": 15, fill: r.col, "font-weight": 600, opacity: 0 });
        var aft = TX(g, 700, y + 22, r.after, { "font-size": 15.5, fill: C.ink, "font-weight": 700, opacity: 0 });
        var ln = S("line", { x1: 60, y1: y + 28, x2: 900, y2: y + 28, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        els.push([dt, at], [cmt, at + 0.05], [aft, at + 0.1], [ln, at]);
      });
      var foot = TX(g, 60, 108, "Only Madry et al.'s adversarial training is genuinely robust — every other defense hid its gradient.",
        { "font-size": 15, fill: C.red, opacity: 0 });
      els.push([foot, 0.9]);
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "defenses examined" },
        { x: 480, c: C.orange, label: "with obfuscated gradients" },
        { x: 780, c: C.red, label: "genuinely robust" }
      ]);
      return {
        update: function (t) {
          reveal(els, t * 1.05);
          ctr.set([t > 0.2 ? "9" : "—", t > 0.5 ? "7" : "—", t > 0.85 ? "1" : "…"]);
        }
      };
    });

  /* ============ scene 6 — headline Table 1 ============ */
  step("Headline result (Table 1): accuracy of nine ICLR 2018 defenses after adaptive attacks — obfuscated defenses fall to near zero.",
    "Table 1 · ** robust only in a toy MNIST setting · Madry et al. is the only non-obfuscated defense",
    function (g) {
      var data = [
        { n: "Buckman et al. (thermometer)", v: 0, obs: true },
        { n: "Ma et al. (LID detection)", v: 5, obs: true },
        { n: "Guo et al. (input transforms)", v: 0, obs: true },
        { n: "Dhillon et al. (SAP)", v: 0, obs: true },
        { n: "Xie et al. (random resizing)", v: 0, obs: true },
        { n: "Song et al. (PixelDefend)", v: 9, obs: true },
        { n: "Samangouei et al. (Defense-GAN)", v: 55, obs: true },
        { n: "Madry et al. (adversarial training)", v: 47, obs: false },
        { n: "Na et al. (cascades)", v: 15, obs: true }
      ];
      var x0 = 400, maxW = 380, rowH = 28, yTop = 118;
      var els = [];
      TX(g, x0 - 14, yTop - 14, "accuracy under adaptive attack (%)",
        { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      // axis gridlines at 0 / 25 / 50 / 75 / 100
      [0, 25, 50, 75, 100].forEach(function (p) {
        var x = x0 + (p / 100) * maxW;
        S("line", { x1: x, y1: yTop - 4, x2: x, y2: yTop + data.length * rowH + 4, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
      });
      data.forEach(function (d, i) {
        var y = yTop + i * rowH;
        var at = 0.05 + i * 0.09;
        var name = TX(g, x0 - 14, y + 17, d.n, { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 });
        var bar = S("rect", { x: x0, y: y + 4, width: 0, height: 17, rx: 3, fill: d.obs ? C.red : C.teal, opacity: 0.9 }, g);
        var val = TX(g, x0 + 8, y + 17, d.v === 0 ? "0%" : d.v + "%", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
        els.push([name, at]);
        els.push([bar, at]);
        els.push([val, at + 0.06]);
        d._bar = bar; d._x0 = x0; d._maxW = maxW; d._val = val; d._at = at;
      });
      var leg1 = S("rect", { x: 60, y: 386, width: 14, height: 14, rx: 3, fill: C.red }, g);
      var leg1t = TX(g, 82, 398, "obfuscated gradients (7 defenses)", { "font-size": 14, fill: C.sub });
      var leg2 = S("rect", { x: 380, y: 386, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var leg2t = TX(g, 402, 398, "no obfuscation (Madry et al.)", { "font-size": 14, fill: C.sub });
      els.push([leg1, 0.92], [leg1t, 0.92], [leg2, 0.92], [leg2t, 0.92]);
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "obfuscated defenses → worst" },
        { x: 480, c: C.teal, label: "best obfuscated (Defense-GAN**)" },
        { x: 780, c: C.ink, label: "non-obfuscated (Madry)" }
      ]);
      return {
        update: function (t) {
          reveal(els, t * 1.0);
          data.forEach(function (d) {
            var p = ease(clamp((t - d._at) * 3.2, 0, 1));
            d._bar.setAttribute("width", (d.v / 100) * d._maxW * p);
            if (d.v === 0) d._val.setAttribute("opacity", p);
            else d._val.setAttribute("x", d._x0 + (d.v / 100) * d._maxW * p + 8);
            d._val.setAttribute("opacity", p);
          });
          ctr.set([
            t > 0.35 ? "0%" : "—",
            t > 0.6 ? "55%**" : "—",
            t > 0.85 ? "47%" : "…"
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
    TX(svg, 40, 54, "Why “robust” defenses fail", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Athalye, Carlini & Wagner (ICML 2018) · three ways gradients get hidden · adaptive attacks · five red flags.",
      { "font-size": 17, fill: C.sub });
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