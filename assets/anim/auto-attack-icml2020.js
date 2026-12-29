/* AutoAttack (ICML 2020, arXiv 2003.01690) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/auto-attack-icml2020.js"></script>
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

  /* ============ scene 1 — the step-size trap ============ */
  step("Robustness papers evaluate with one hand-tuned PGD run. One fixed step size either crawls or bounces — and both understate how attackable the model really is.",
    "Figure 1: PGD with a fixed step vs APGD, best loss found so far over iterations.",
    function (g) {
      TX(g, 60, 116, "The step-size trap of fixed-step PGD", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ox = 150, oy = 420, W = 700, H = 250;
      S("line", { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - H, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + W / 2, oy + 26, "attack iterations (1000)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var yl = TX(g, ox - 14, oy - H / 2, "loss", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      yl.setAttribute("transform", "rotate(-90 " + (ox - 14) + " " + (oy - H / 2) + ")");
      var N = 120, i, t, arrSmall = [], arrBig = [], arrAPGD = [];
      for (i = 0; i <= N; i++) {
        t = i / N;
        var v1 = 0.22 * (1 - Math.exp(-3 * t));
        var v2 = 0.5 + 0.28 * Math.sin(19 * t) * (0.35 + 0.65 * Math.exp(-2.2 * t)) + 0.1 * t;
        var v3 = 0.92 * (1 - Math.exp(-4.5 * t));
        arrSmall.push((ox + t * W) + "," + (oy - v1 * H));
        arrBig.push((ox + t * W) + "," + (oy - clamp(v2, 0.05, 0.98) * H));
        arrAPGD.push((ox + t * W) + "," + (oy - v3 * H));
      }
      var c1 = curve(g, arrSmall, C.blue, 2, "6 4");
      var c2 = curve(g, arrBig, C.red, 2, "6 4");
      var c3 = curve(g, arrAPGD, C.teal, 2.6, "none");
      var l1 = TX(g, 175, 152, "PGD, η too small: crawls", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var l2 = TX(g, 175, 176, "PGD, η too large: bounces", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      var l3 = TX(g, 175, 200, "APGD: climbs fast", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var note = TX(g, 480, 470, "Wrong step size → the attack stops early → the defense looks more robust than it is.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t2) {
          var s1 = ease(clamp(t2 / 0.5, 0, 1));
          c1[1](s1); c2[1](s1);
          show([c1[0], c2[0]], 1);
          var s2 = ease(clamp((t2 - 0.45) / 0.35, 0, 1));
          c3[1](s2); show(c3[0], 1);
          show([l1, l2], ease(clamp((t2 - 0.5) / 0.15, 0, 1)));
          show(l3, ease(clamp((t2 - 0.72) / 0.15, 0, 1)));
          show(note, ease(clamp((t2 - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — APGD ============ */
  step("APGD removes the tuning: momentum α = 0.75, step size starting at 2ε, and automatic halving whenever a checkpoint (p₁ = 0.22, then gaps ≥ 0.06) shows no improvement.",
    "Section 3.2: momentum term + checkpoint schedule w_j with ρ = 0.75, restarts from the best point.",
    function (g) {
      TX(g, 60, 116, "APGD: the optimizer picks its own step size", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var b1 = box(g, 70, 140, 240, 64, "start: x₀ in ε-ball\nη⁽⁰⁾ = 2ε", C.blue, 13);
      var b2 = box(g, 360, 140, 250, 64, "momentum step\nz = x + α∇f(x),  α = 0.75", C.teal, 13);
      var b3 = box(g, 660, 140, 230, 64, "checkpoint wⱼ:\nx_max improved?", C.orange, 13);
      var a1 = arrow(g, 310, 172, 355, 172, C.dim);
      var a2 = arrow(g, 610, 172, 655, 172, C.dim);
      var b4 = box(g, 660, 240, 230, 52, "no → halve η (ρ = 0.75)", C.red, 12.5);
      var a3 = arrow(g, 775, 204, 775, 236, C.red);
      var b5 = box(g, 360, 240, 250, 52, "restart from x_max,\nfresh noise, repeat", C.teal, 12.5);
      var a4 = arrow(g, 655, 266, 615, 266, C.dim);
      /* step-size staircase */
      var ox = 150, oy = 440, W = 700, H = 110;
      S("line", { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox - 16, oy - H / 2, "η", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, ox + W / 2, oy + 24, "iterations (normalized)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var cps = [0, 0.22, 0.41, 0.57, 0.70, 0.80, 0.87, 0.93, 0.99];
      var halves = [2, 4, 5, 7];
      var lv = 2, k;
      var d = "M" + ox + " " + (oy - H);
      var seg = [];
      for (k = 0; k < cps.length; k++) {
        if (k > 0) {
          var xk = ox + cps[k] * W;
          seg.push("L" + xk + " " + (oy - H * lv / 2));
          if (halves.indexOf(k) !== -1) {
            lv = lv / 2;
            seg.push("L" + xk + " " + (oy - H * lv / 2));
          }
        }
      }
      seg.push("L" + (ox + W) + " " + (oy - H * lv / 2));
      var st = S("path", { d: d + seg.slice(1).join(""), fill: "none", stroke: C.orange, "stroke-width": 2.2, opacity: 0 }, g);
      var vlines = [], kk;
      for (k = 0; k < cps.length; k++) {
        vlines.push(edge(g, ox + cps[k] * W, oy, ox + cps[k] * W, oy - H - 8, C.line, 1, "3 3"));
      }
      var cap = TX(g, 480, 470, "checkpoints at p₀ = 0, p₁ = 0.22, then p_{j+1} = p_j + max(p_j − p_{j−1} − 0.03, 0.06): η shrinks automatically when the attack stalls.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.22, 0, 1));
          show(b1, s1); show([a1], ease(clamp((t - 0.15) / 0.1, 0, 1)));
          show(b2, ease(clamp((t - 0.2) / 0.15, 0, 1)));
          show([a2], ease(clamp((t - 0.32) / 0.1, 0, 1)));
          show(b3, ease(clamp((t - 0.38) / 0.15, 0, 1)));
          show([b4, a3], ease(clamp((t - 0.52) / 0.15, 0, 1)));
          show([b5, a4], ease(clamp((t - 0.62) / 0.15, 0, 1)));
          var s2 = ease(clamp((t - 0.7) / 0.3, 0, 1));
          show(st, s2); show(vlines, s2 * 0.9);
          show(cap, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — DLR beats logit rescaling ============ */
  step("Gradient masking: a defense rescales logits (g/α) so CE gradients vanish. DLR divides margins by the logit spread, so the rescaling cancels and the attack is unaffected.",
    "Figure 2: PGD-CE depends on the logit scale; DLR is scale-invariant (schematic).",
    function (g) {
      TX(g, 60, 116, "Defeating gradient masking with the DLR loss", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var eqb = box(g, 180, 132, 600, 56, "DLR(x, y) = − (z_y − max_{i≠y} z_i) / (z_π₁ − z_π₃)", C.teal, 15);
      var eqn = TX(g, 480, 210, "report g/α instead of g: numerator and denominator scale by 1/α → loss and gradient unchanged", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* left: PGD-CE bars inflate with α */
      var ct1 = TX(g, 240, 252, "PGD-CE robust accuracy", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var base = 420, heights = [34, 62, 88, 108], als = ["α=1", "α=10", "α=100", "α=1000"], cb = [], cv = [], i;
      for (i = 0; i < 4; i++) {
        cb.push(S("rect", { x: 120 + i * 66, y: base, width: 46, height: 0, rx: 4, fill: C.red, opacity: 0 }, g));
        cv.push(TX(g, 143 + i * 66, base + 22, als[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var cnote = TX(g, 232, 466, "gradients → 0 · attack stalls · “robust”", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 100, y1: base, x2: 390, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      /* right: DLR bars flat */
      var ct2 = TX(g, 700, 252, "APGD-T-DLR robust accuracy", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var db = [];
      for (i = 0; i < 4; i++) {
        db.push(S("rect", { x: 580 + i * 66, y: base, width: 46, height: 0, rx: 4, fill: C.teal, opacity: 0 }, g));
      }
      var dnote = TX(g, 692, 466, "same attack strength at every α", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 560, y1: base, x2: 850, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          show(eqb, ease(clamp(t / 0.2, 0, 1)));
          show(eqn, ease(clamp((t - 0.18) / 0.15, 0, 1)));
          var s1 = ease(clamp((t - 0.35) / 0.3, 0, 1));
          for (i = 0; i < 4; i++) {
            var h = heights[i] * s1;
            cb[i].setAttribute("height", h); cb[i].setAttribute("y", base - h);
            db[i].setAttribute("height", 38 * s1); db[i].setAttribute("y", base - 38 * s1);
          }
          show(cb, 1); show(db, 1);
          show(ct1, ease(clamp((t - 0.32) / 0.1, 0, 1)));
          show(ct2, ease(clamp((t - 0.32) / 0.1, 0, 1)));
          show(cv, ease(clamp((t - 0.5) / 0.2, 0, 1)));
          show(cnote, ease(clamp((t - 0.65) / 0.15, 0, 1)));
          show(dnote, ease(clamp((t - 0.78) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the four-attack ensemble ============ */
  step("AutoAttack runs four complementary attacks on every image — two gradient (APGD-CE, APGD-T with DLR over 9 targets), one boundary (FAB-T), one black-box (Square) — and keeps the worst result per sample.",
    "Section 3.3: the ensemble; AutoAttack+ adds 5 restarts of the two gradient attacks.",
    function (g) {
      TX(g, 60, 116, "Four attacks, one worst case", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var img = box(g, 70, 220, 150, 80, "clean image\nx + ε-noise", C.blue, 13.5);
      var atks = [
        { y: 130, lab: "APGD-CE\ngradient · cross-entropy", c: C.teal },
        { y: 212, lab: "APGD-T-DLR\ngradient · 9 targets", c: C.teal },
        { y: 294, lab: "FAB-T\nboundary · 9 targets", c: C.orange },
        { y: 376, lab: "Square Attack\nblack-box · 5000 queries", c: C.red }
      ];
      var ab = [], aa = [], i;
      for (i = 0; i < atks.length; i++) {
        ab.push(box(g, 300, atks[i].y, 280, 62, atks[i].lab, atks[i].c, 13));
        aa.push(arrow(g, 225, 260, 295, atks[i].y + 31, C.dim));
      }
      var wc = box(g, 650, 220, 240, 80, "worst case per sample\n= lowest loss found", C.ink === C.ink ? C.teal : C.teal, 13.5);
      var aw = arrow(g, 585, 260, 645, 260, C.teal);
      var cap = TX(g, 480, 470, "no step sizes, no target selection, no early stopping: the only free parameter is the iteration budget.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var plus = TX(g, 760, 338, "AutoAttack+ = 5 extra restarts of APGD-CE and APGD-T.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(img, ease(clamp(t / 0.15, 0, 1)));
          for (i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.15 - i * 0.08) / 0.12, 0, 1));
            show([ab[i], aa[i]], e);
          }
          show([wc, aw], ease(clamp((t - 0.55) / 0.2, 0, 1)));
          show(plus, ease(clamp((t - 0.78) / 0.12, 0, 1)));
          show(cap, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — broken defenses ============ */
  step("Table 2 (ε = 8/255, CIFAR-10): defenses that looked robust collapse under AutoAttack — Pang et al. (r=25) 31.4 → 0.00, Taghanaki (MNIST) 64.25 → 0.00, Wang & Zhang 66.9 → 26.93, JEM-10 47.6 → 9.92.",
    "Reported robust accuracy (top bar) vs AutoAttack (bottom bar), Table 2.",
    function (g) {
      TX(g, 60, 116, "Reported robust accuracy vs AutoAttack", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* legend */
      S("rect", { x: 620, y: 100, width: 16, height: 12, rx: 2, fill: C.dim }, g);
      TX(g, 642, 111, "reported", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 740, y: 100, width: 16, height: 12, rx: 2, fill: C.red }, g);
      TX(g, 762, 111, "AutoAttack", { "font-size": 12.5, fill: C.sub });
      var rows = [
        { name: "Pang 2020 (r=25)", rep: 31.4, aa: 0.00, d: "−31.40" },
        { name: "Taghanaki (MNIST)", rep: 64.25, aa: 0.00, d: "−64.25" },
        { name: "Wang & Zhang", rep: 66.9, aa: 26.93, d: "−39.97" },
        { name: "JEM-10", rep: 47.6, aa: 9.92, d: "−37.7" }
      ];
      var k = 6.4, bx = 260, i;
      var lbls = [], rb = [], ab2 = [], vts = [], dts = [];
      for (i = 0; i < 4; i++) {
        var y = 150 + i * 78;
        lbls.push(TX(g, 245, y + 24, rows[i].name, { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        rb.push(S("rect", { x: bx, y: y, width: 0, height: 15, rx: 3, fill: C.dim, opacity: 0 }, g));
        ab2.push(S("rect", { x: bx, y: y + 19, width: 0, height: 15, rx: 3, fill: C.red, opacity: 0 }, g));
        vts.push(TX(g, bx + 8, y + 12, rows[i].rep.toFixed(2), { "font-size": 12, fill: C.ink, opacity: 0 }));
        dts.push(TX(g, bx + 8, y + 31, rows[i].aa.toFixed(2), { "font-size": 12, fill: C.ink, opacity: 0 }));
      }
      var dcol = [];
      for (i = 0; i < 4; i++) {
        dcol.push(TX(g, 700, 180 + i * 78, rows[i].d, { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 }));
      }
      var cap = TX(g, 480, 470, "“robust” margins were artifacts of weak evaluation — not of the defenses.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var e = ease(clamp((t - i * 0.12) / 0.25, 0, 1));
            rb[i].setAttribute("width", Math.max(0.001, rows[i].rep * k * e));
            ab2[i].setAttribute("width", Math.max(0.001, rows[i].aa * k * e));
            show([lbls[i], rb[i], ab2[i], vts[i], dts[i]], e);
            vts[i].setAttribute("x", bx + Math.max(10, rows[i].rep * k * e) + 8);
            dts[i].setAttribute("x", bx + Math.max(10, rows[i].aa * k * e) + 8);
            show(dcol[i], ease(clamp((t - 0.6) / 0.15, 0, 1)));
          }
          show(cap, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: 48 of 49 fall ============ */
  step("The headline: AutoAttack re-evaluates 49 published defenses across MNIST, CIFAR-10 and ImageNet. 13 lose more than 10 points, 8 lose more than 30 — the only model that improves is Qin et al., by +0.03.",
    "Table 2 & Figure 1 of the paper: gradient masking is exposed, not robustness.",
    function (g) {
      TX(g, 60, 118, "48 of 49 defenses fall to a fair attack", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 60, 144, "each square = one published robust model", { "font-size": 13, fill: C.sub });
      var sz = 28, gap = 8, x0 = 358, y0 = 140, cells = [], i;
      for (i = 0; i < 49; i++) {
        var r = Math.floor(i / 7), c = i % 7;
        var isExc = (i === 24);
        cells.push(S("rect", { x: x0 + c * (sz + gap), y: y0 + r * (sz + gap), width: sz, height: sz, rx: 5, fill: isExc ? C.orange : C.teal, opacity: 0 }, g));
      }
      var st1 = TX(g, 300, 424, "13 models: −10 pts or more", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      var st2 = TX(g, 500, 424, "8 models: −30 pts or more", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      var st3 = TX(g, 722, 424, "exception: Qin et al. +0.03", { "font-size": 13.5, fill: C.orange, opacity: 0 });
      var cap = TX(g, 480, 470, "“Robust accuracy” without a strong attack is meaningless — AutoAttack made it measurable.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 49; i++) {
            show(cells[i], ease(clamp((t - i * 0.008) / 0.06, 0, 1)));
          }
          show([st1, st2, st3], ease(clamp((t - 0.6) / 0.2, 0, 1)));
          show(cap, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- engine boilerplate ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AutoAttack: re-evaluating 49 robust defenses", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A parameter-free ensemble of four strong attacks: if a defense survives it, it is actually robust.", { "font-size": 17, fill: C.sub });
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