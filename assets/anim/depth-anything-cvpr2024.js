/* assets/anim/depth-anything-cvpr2024.js - animated explainer for
   Depth Anything: Unleashing the Power of Large-Scale Unlabeled Data (CVPR 2024).
   Engine shared with the dpr / word2vec / glove / edm lineage.
 * Usage: <script src="assets/anim/depth-anything-cvpr2024.js"></script>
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

  /* ================= scene 1 — the data engine ================= */
  step(
    "Stage 1-2: train teacher T on 1.5M labeled images with an affine-invariant MAE, let T pseudo-label 62M unlabeled images, then train a re-initialized student on both at a 1:2 ratio.",
    "Data engine: 1.5M labeled images train the teacher; the teacher labels 62M unlabeled ones; student re-trained 1:2",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function B(x, y, w, h, title, sub, col) {
        var grp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "rgba(255,255,255,.03)", stroke: col }, grp);
        TX(grp, x + w / 2, y + 27, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + w / 2, y + 49, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        return grp;
      }
      var lab = B(60, 120, 190, 64, "Labeled 1.5M", "6 datasets · disparity 0-1", C.teal);
      var tea = B(330, 120, 190, 64, "Teacher T", "DINOv2 init · DPT head", C.blue);
      var unl = B(60, 250, 190, 64, "Unlabeled 62M", "SA-1B · Open Images · +6", C.purple);
      var pse = B(330, 250, 190, 64, "Pseudo labels", "T(u) for every u", C.orange);
      var stu = B(680, 180, 210, 80, "Student S", "re-initialized · 1:2 mix", C.teal);
      show(lab, 0.0);
      var a1 = arrow(g, 250, 152, 326, 152, C.teal); show(a1[0], 0.12); show(a1[1], 0.12);
      show(tea, 0.2);
      var a2 = arrow(g, 425, 186, 425, 246, C.orange, "5 4"); show(a2[0], 0.34); show(a2[1], 0.34);
      show(unl, 0.28);
      var a3 = arrow(g, 250, 282, 326, 282, C.purple); show(a3[0], 0.44); show(a3[1], 0.44);
      show(pse, 0.52);
      var a4 = arrow(g, 522, 268, 676, 226, C.orange, "5 4"); show(a4[0], 0.62); show(a4[1], 0.62);
      var e1 = arrow(g, 155, 118, 155, 102, C.teal);
      var e2 = arrow(g, 155, 102, 785, 102, C.teal);
      var e3 = arrow(g, 785, 102, 785, 176, C.teal);
      show(e1[0], 0.06); show(e1[1], 0.06); show(e2[0], 0.08); show(e2[1], 0.08);
      show(e3[0], 0.10); show(e3[1], 0.10);
      show(stu, 0.72);
      var sMark = TX(g, 545, 322, "S: color jitter + blur, 50% CutMix", { "font-size": 14, fill: C.red });
      show(sMark, 0.84);
      TX(g, 60, 400, "student sweeps the unlabeled set exactly once; sky pixels set to disparity 0", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "labeled images (teacher)" },
        { x: 480, c: C.purple, label: "unlabeled images (pseudo)" },
        { x: 760, c: C.orange, label: "labeled : unlabeled batches" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.2 ? "1.5M" : "—", e > 0.55 ? "62M" : "—", e > 0.8 ? "1 : 2" : "—"]);
        }
      };
    });

  /* ================= scene 2 — naive self-training stalls ================= */
  step(
    "Pilot-study failure: adding teacher pseudo labels changes almost nothing (KITTI AbsRel 0.085 to 0.085), because teacher and student share pre-training and already predict alike.",
    "Table 9: pseudo labels alone change KITTI AbsRel by 0.000 - the student already predicts like the teacher",
    function (g) {
      var rows = [
        { y: 140, label: "labeled only (L_l)", v: 0.085, col: C.gray },
        { y: 190, label: "+ pseudo labels (L_u)", v: 0.085, col: C.gray },
        { y: 240, label: "+ strong perturbation (S)", v: 0.081, col: C.blue },
        { y: 290, label: "+ feature alignment (L_feat)", v: 0.076, col: C.teal }
      ];
      function X(v) { return 320 + (v - 0.070) / 0.020 * 540; }
      TX(g, 60, 110, "Zero-shot KITTI AbsRel (Table 9, lower is better) - ViT-L ablation:", { "font-size": 15, fill: C.sub });
      var ticks = [0.070, 0.075, 0.080, 0.085, 0.090];
      ticks.forEach(function (v) {
        TX(g, X(v), 352, v.toFixed(3), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: X(v), y1: 336, x2: X(v), y2: 342, stroke: C.line }, g);
      });
      S("line", { x1: 320, y1: 336, x2: 860, y2: 336, stroke: C.line }, g);
      var bars = [], vals = [];
      rows.forEach(function (r) {
        TX(g, 300, r.y + 19, r.label, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 320, y: r.y, width: 0, height: 26, rx: 4, fill: r.col }, g));
        vals.push(TX(g, X(r.v) + 10, r.y + 19, r.v.toFixed(3), { "font-size": 15, "font-weight": 700, fill: r.col, opacity: 0 }));
      });
      var note = TX(g, 745, 178, "gain = 0.000", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.gray, label: "naive: labeled only" },
        { x: 480, c: C.red, label: "gain from pseudo labels" },
        { x: 760, c: C.teal, label: "with perturb + alignment" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) { bars[i].setAttribute("width", Math.max(0, (X(r.v) - 320) * clamp(e * 1.6 - i * 0.15, 0, 1))); });
          vals.forEach(function (v, i) { v.setAttribute("opacity", e > 0.5 + i * 0.1 ? 1 : 0); });
          note.setAttribute("opacity", e > 0.62 ? 1 : 0);
          ctr.set([e > 0.3 ? "0.085" : "—", e > 0.6 ? "0.000" : "—", e > 0.85 ? "0.076" : "—"]);
        }
      };
    });

  /* ================= scene 3 — the perturbation trick ================= */
  step(
    "The fix - challenge the student: strong color jitter plus blur on unlabeled images, and with 50% probability a CutMix that pastes a rectangle of one image onto another; the loss is computed region-wise against each source's pseudo label.",
    "Perturb only the student (50% CutMix); score each region against its own source scene; teacher stays clean",
    function (g) {
      var defs = S("defs", {}, g);
      var lg = S("linearGradient", { id: "da-heat", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      S("stop", { offset: "0", "stop-color": "#241b3a" }, lg);
      S("stop", { offset: "0.55", "stop-color": "#f5a623" }, lg);
      S("stop", { offset: "1", "stop-color": "#ffd166" }, lg);
      function img(x, y, which) {
        var grp = S("g", {}, g);
        S("rect", { x: x, y: y, width: 100, height: 64, rx: 6, fill: "#1a232e", stroke: C.line }, grp);
        if (which === "a") {
          dot(grp, x + 30, y + 22, 9, C.orange);
          S("path", { d: "M" + (x + 5) + "," + (y + 60) + " L" + (x + 35) + "," + (y + 30) + " L" + (x + 55) + "," + (y + 50) + " L" + (x + 80) + "," + (y + 22) + " L" + (x + 95) + "," + (y + 60), fill: "none", stroke: C.sub, "stroke-width": 2 }, grp);
        } else {
          S("rect", { x: x + 15, y: y + 14, width: 16, height: 46, fill: C.gray }, grp);
          S("rect", { x: x + 45, y: y + 26, width: 20, height: 34, fill: "#4a5866" }, grp);
          S("rect", { x: x + 75, y: y + 8, width: 14, height: 52, fill: C.gray }, grp);
        }
        return grp;
      }
      var iA = img(70, 120, "a"), iB = img(70, 220, "b");
      TX(g, 120, 108, "u_a", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 120, 302, "u_b", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var mix = img(250, 170, "a");
      /* right 60% of the mix comes from u_b */
      S("rect", { x: 290, y: 170, width: 60, height: 64, rx: 6, fill: "#1a232e" }, mix);
      S("rect", { x: 310, y: 184, width: 12, height: 50, fill: C.gray }, mix);
      S("rect", { x: 330, y: 196, width: 15, height: 38, fill: "#4a5866" }, mix);
      var mask = S("rect", { x: 250, y: 170, width: 40, height: 64, fill: C.orange, opacity: 0 }, g);
      var mEdge = S("line", { x1: 290, y1: 166, x2: 290, y2: 238, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 300, 262, "u_ab = M . u_a + (1 - M) . u_b", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var pA = S("rect", { x: 450, y: 120, width: 100, height: 64, rx: 6, fill: "url(#da-heat)", stroke: C.line, opacity: 0 }, g);
      var pB = S("rect", { x: 450, y: 220, width: 100, height: 64, rx: 6, fill: "url(#da-heat)", stroke: C.line, opacity: 0 }, g);
      TX(g, 500, 108, "T(u_a)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 500, 302, "T(u_b)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 352, 190, 446, 156, C.orange, "5 4");
      var a2 = arrow(g, 352, 214, 446, 248, C.orange, "5 4");
      TX(g, 620, 150, "L^M_u  vs T(u_a) inside M", { "font-size": 15, fill: C.orange });
      TX(g, 620, 250, "L^(1-M)_u  vs T(u_b) outside", { "font-size": 15, fill: C.orange });
      TX(g, 620, 190, "teacher sees CLEAN images", { "font-size": 14, fill: C.red });
      TX(g, 60, 350, "L_u = (sum M / HW) . L^M_u + (sum (1-M) / HW) . L^(1-M)_u      example mask 30%:  0.3 . 0.10 + 0.7 . 0.20 = 0.17", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "CutMix probability" },
        { x: 480, c: C.blue, label: "example mask share" },
        { x: 760, c: C.teal, label: "example L_u" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          mask.setAttribute("opacity", 0.18 * clamp(e * 2, 0, 1));
          mEdge.setAttribute("opacity", clamp(e * 2, 0, 1));
          pA.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          pB.setAttribute("opacity", clamp((e - 0.4) * 4, 0, 1));
          a1[0].setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1)); a1[1].setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
          a2[0].setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1)); a2[1].setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          ctr.set([e > 0.2 ? "50%" : "—", e > 0.45 ? "30%" : "—", e > 0.75 ? "0.17" : "—"]);
        }
      };
    });

  /* ================= scene 4 — feature alignment with margin ================= */
  step(
    "Semantic preservation: cosine-align the student's encoder features to a frozen DINOv2 encoder on unlabeled images, with a tolerance margin of 0.85 so part-level depth detail survives.",
    "L_feat pulls student features toward frozen DINOv2, but pixels already closer than 0.85 cosine are skipped",
    function (g) {
      function X(c) { return 120 + c * 720; }
      TX(g, 60, 110, "Per-pixel cosine similarity between student feature and frozen DINOv2 feature:", { "font-size": 15, fill: C.sub });
      var shadeL = S("rect", { x: 120, y: 150, width: 612, height: 80, fill: C.teal, opacity: 0 }, g);
      var shadeR = S("rect", { x: 732, y: 150, width: 108, height: 80, fill: C.gray, opacity: 0 }, g);
      S("line", { x1: 120, y1: 230, x2: 840, y2: 230, stroke: C.line, "stroke-width": 2 }, g);
      [0, 0.25, 0.5, 0.75, 1].forEach(function (c) {
        TX(g, X(c), 252, c.toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      var aLine = S("line", { x1: 732, y1: 140, x2: 732, y2: 240, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4", opacity: 0 }, g);
      var aTx = TX(g, 732, 128, "tolerance margin alpha = 0.85", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      TX(g, 420, 176, "pulled toward DINOv2", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 786, 176, "left alone", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var pts = [
        { c: 0.4, col: C.teal, txt: "cos 0.4  ->  pull 1-0.4 = 0.6" },
        { c: 0.7, col: C.blue, txt: "cos 0.7  ->  pull 0.3" },
        { c: 0.9, col: C.gray, txt: "cos 0.9  ->  skipped" }
      ];
      var dots = [], txs = [], ty = [288, 288, 314];
      pts.forEach(function (p, i) {
        dots.push(dot(g, X(p.c), 230, 7, p.col));
        txs.push(TX(g, X(p.c), ty[i], p.txt, { "font-size": 14, fill: p.col, "text-anchor": "middle", opacity: 0 }));
      });
      TX(g, 60, 340, "L_feat = 1 - mean cos(f_student, f_DINOv2) over kept pixels   ·   no projector: features compared directly", { "font-size": 15, fill: C.ink });
      TX(g, 60, 372, "applying it to LABELED data instead does not help (mean AbsRel 0.180 vs 0.175, Table 13)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "tolerance margin alpha" },
        { x: 480, c: C.teal, label: "example pull (cos 0.4)" },
        { x: 760, c: C.purple, label: "alignment target" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          shadeL.setAttribute("opacity", 0.07 * clamp(e * 2, 0, 1));
          shadeR.setAttribute("opacity", 0.25 * clamp(e * 2, 0, 1));
          aLine.setAttribute("opacity", clamp((e - 0.25) * 4, 0, 1));
          aTx.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          dots.forEach(function (d, i) { d.setAttribute("opacity", clamp((e - 0.4 - i * 0.12) * 6, 0, 1)); });
          txs.forEach(function (x, i) { x.setAttribute("opacity", clamp((e - 0.5 - i * 0.12) * 6, 0, 1)); });
          ctr.set([e > 0.35 ? "0.85" : "—", e > 0.6 ? "0.6" : "—", e > 0.85 ? "frozen" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline ================= */
  step(
    "Headline: the 24.8M ViT-S beats the 335.3M MiDaS v3.1 zero-shot on KITTI, Sintel and DDAD (Table 2), and fine-tunes to new bests on NYUv2 and KITTI metric depth (Tables 3-4).",
    "Table 2: ViT-S (24.8M) AbsRel 0.080 KITTI / 0.464 Sintel / 0.247 DDAD vs MiDaS v3.1 0.127 / 0.587 / 0.251",
    function (g) {
      var sets = [
        { name: "KITTI", m: 0.127, d: 0.080 },
        { name: "Sintel", m: 0.587, d: 0.464 },
        { name: "DDAD", m: 0.251, d: 0.247 }
      ];
      var cx = [220, 480, 740];
      S("rect", { x: 60, y: 97, width: 16, height: 16, rx: 3, fill: C.gray }, g);
      TX(g, 84, 110, "MiDaS v3.1 ViT-L (335.3M)", { "font-size": 15, fill: C.ink });
      S("rect", { x: 330, y: 97, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 354, 110, "Depth Anything ViT-S (24.8M)", { "font-size": 15, fill: C.ink });
      TX(g, 60, 140, "Zero-shot AbsRel (lower is better) - MiDaS saw KITTI/NYUv2 train images; Depth Anything never did:", { "font-size": 14, fill: C.sub });
      var base = 380, mb = [], db = [], mv = [], dv = [];
      function H(v) { return v / 0.6 * 215; }
      sets.forEach(function (s, i) {
        S("line", { x1: cx[i] - 90, y1: base, x2: cx[i] + 90, y2: base, stroke: C.line }, g);
        mb.push(S("rect", { x: cx[i] - 62, y: base, width: 54, height: 0, rx: 4, fill: C.gray }, g));
        db.push(S("rect", { x: cx[i] + 8, y: base, width: 54, height: 0, rx: 4, fill: C.teal }, g));
        mv.push(TX(g, cx[i] - 35, base - H(s.m) - 8, s.m.toFixed(3), { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        dv.push(TX(g, cx[i] + 35, base - H(s.d) - 8, s.d.toFixed(3), { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx[i], 399, s.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ViT-S KITTI AbsRel" },
        { x: 480, c: C.orange, label: "fewer parameters" },
        { x: 760, c: C.blue, label: "hard sets won (Sintel, DDAD, ETH3D)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          sets.forEach(function (s, i) {
            var ei = clamp(e * 1.5 - i * 0.12, 0, 1);
            mb[i].setAttribute("height", H(s.m) * ei);
            mb[i].setAttribute("y", base - H(s.m) * ei);
            db[i].setAttribute("height", H(s.d) * ei);
            db[i].setAttribute("y", base - H(s.d) * ei);
            mv[i].setAttribute("opacity", e > 0.55 + i * 0.1 ? 1 : 0);
            dv[i].setAttribute("opacity", e > 0.65 + i * 0.1 ? 1 : 0);
          });
          ctr.set([e > 0.6 ? "0.080" : "—", e > 0.75 ? "13.5x" : "—", e > 0.9 ? "3" : "—"]);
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
    TX(svg, 40, 54, "DEPTH ANYTHING: UNLEASHING THE POWER OF UNLABELED DATA", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "62M perturbed pseudo labels + frozen-DINOv2 alignment - a 24.8M ViT-S beats MiDaS v3.1 zero-shot", { "font-size": 16, fill: C.sub });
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