/* DAN (arXiv 1502.02791, ICML 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dan-icml2015.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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

  /* ============ scene 1 — the problem: domain shift breaks the classifier ============ */
  step("Problem: an AlexNet trained on Amazon product photos collapses on webcam photos of the same 31 categories - lighting, resolution and background all shift.",
    "Prior fix (DDC) matched one feature layer with MMD - it treats the whole network as a single block.",
    function (g) {
      TX(g, 60, 122, "The problem: same labels, different photos", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 60, y: 140, width: 260, height: 200, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 190, 168, "source: Amazon (labeled)", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 108, y: 196, width: 74, height: 74, rx: 6, fill: "#eef3f8" }, g);
      S("rect", { x: 198, y: 190, width: 90, height: 66, rx: 6, fill: "#cfd8e0" }, g);
      S("rect", { x: 140, y: 282, width: 100, height: 40, rx: 6, fill: "#dfe6ec" }, g);
      TX(g, 190, 330, "product shots: clean white backdrop", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      S("rect", { x: 640, y: 140, width: 260, height: 200, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 770, 168, "target: Webcam (unlabeled)", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var noise = S("g", { opacity: 0 }, g);
      var cols = [C.teal, C.orange, C.violet, C.blue];
      var i, a, r;
      for (i = 0; i < 52; i++) {
        a = i * 2.399963; r = 16 + ((i * 41) % 100);
        S("circle", {
          cx: 770 + r * Math.cos(a) * 1.12, cy: 248 + r * Math.sin(a) * 0.6,
          r: 1.6 + (i % 3) * 0.9, fill: cols[i % 4], opacity: 0.5
        }, noise);
      }
      S("rect", { x: 700, y: 204, width: 60, height: 44, rx: 4, fill: "#8a94a0" }, noise);
      S("rect", { x: 772, y: 216, width: 74, height: 38, rx: 4, fill: "#77828e" }, noise);
      S("rect", { x: 726, y: 266, width: 82, height: 30, rx: 4, fill: "#6b7683" }, noise);
      TX(g, 770, 330, "webcam: low-res, cluttered, dim", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      arrow(g, 345, 240, 615, 240, C.dim);
      TX(g, 480, 224, "domain shift", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var noteTx = TX(g, 480, 272, "trained on source labels only;", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note2 = TX(g, 480, 294, "accuracy on target collapses", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      TX(g, 60, 384, "Features along a CNN morph from general (edges, textures) to specific (task codes).", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "DDC aligned just one layer; DAN asks: which layers deserve which treatment?", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        var e = ease(t);
        noise.setAttribute("opacity", e);
        var o2 = clamp((e - 0.4) / 0.4, 0, 1);
        noteTx.setAttribute("opacity", o2);
        note2.setAttribute("opacity", o2);
      } };
    });

  /* ============ scene 2 — the fix: freeze / fine-tune / adapt (paper Fig. 1) ============ */
  step("The fix: freeze conv1-conv3 (generic), fine-tune conv4-conv5, and adapt the task-specific fc6-fc8 with MK-MMD at every layer.",
    "Three zones, three treatments - the layer-wise split is the paper's core insight.",
    function (g) {
      TX(g, 60, 122, "The fix: one network, three zones (Fig. 1)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      box(g, 70, 210, 150, 80, C.dim, "input images", 14);
      arrow(g, 222, 250, 268, 250, C.dim);

      box(g, 270, 190, 130, 120, C.dim, "conv1-3", 15);
      TX(g, 335, 330, "frozen", { "font-size": 14, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
      var lock = TX(g, 335, 178, "❄ keep ImageNet weights", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 402, 250, 448, 250, C.orange);

      box(g, 450, 190, 130, 120, C.orange, "conv4-5", 15);
      TX(g, 515, 330, "fine-tuned", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 582, 250, 628, 250, C.teal);

      box(g, 630, 158, 150, 62, C.teal, "fc6 · fc7", 15);
      box(g, 630, 240, 150, 62, C.teal, "fc8 (scratch)", 14);
      TX(g, 705, 330, "MK-MMD adapted", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      /* second (target) stream re-entering the frozen trunk */
      S("rect", { x: 270, y: 380, width: 130, height: 44, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 335, 407, "target images", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 335, 378, 335, 316, C.red);
      TX(g, 480, 402, "same trunk flows both domains", { "font-size": 13, fill: C.dim });

      /* source labels loss */
      arrow(g, 782, 190, 830, 150, C.blue);
      TX(g, 838, 142, "J on", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 838, 160, "source labels", { "font-size": 12, fill: C.dim });

      var mmd = TX(g, 838, 288, "+ λ d²k", { "font-size": 20, fill: C.teal, "font-weight": 800 });
      TX(g, 838, 308, "at layers 6, 7, 8", { "font-size": 12, fill: C.dim });
      var dash = S("path", {
        d: "M 705 302 Q 705 360 620 370 Q 480 385 405 340", fill: "none",
        stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0
      }, g);
      TX(g, 470, 360, "match source/target fc features", { "font-size": 12, fill: C.teal, opacity: 0, class: "mmdcap" });
      var cap = g.lastChild;

      return { update: function (t) {
        var e = ease(t);
        var o = clamp((e - 0.55) / 0.4, 0, 1);
        dash.setAttribute("opacity", o);
        cap.setAttribute("opacity", o);
        mmd.setAttribute("opacity", clamp(e * 2, 0, 1));
        lock.setAttribute("opacity", 0.35 + 0.65 * clamp(e * 1.6, 0, 1));
      } };
    });

  /* ============ scene 3 — multi-layer multi-kernel MMD ============ */
  step("At each task-specific layer, a convex mix of Gaussian kernels (bandwidths 2^-8γ … 2^8γ) is minimized - shifts at every moment order are caught at once.",
    "β from a minimax QP: minimize σ²k to boost the two-sample test's power.",
    function (g) {
      TX(g, 60, 122, "Match fc6, fc7 and fc8 - with a mixture of kernels", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* three layer stations with shrinking discrepancy */
      var lay = [
        { x: 90, name: "fc6", d0: 0.62, d1: 0.16 },
        { x: 250, name: "fc7", d0: 0.50, d1: 0.10 },
        { x: 410, name: "fc8", d0: 0.70, d1: 0.12 }
      ];
      var barsS = [], barsT = [], gapTx = [];
      var i, L, base = 360, maxH = 170;
      for (i = 0; i < lay.length; i++) {
        L = lay[i];
        TX(g, L.x + 55, 168, L.name, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        barsS.push(S("rect", { x: L.x + 12, y: base, width: 38, height: 1, fill: C.blue }, g));
        barsT.push(S("rect", { x: L.x + 60, y: base, width: 38, height: 1, fill: C.red }, g));
        gapTx.push(TX(g, L.x + 55, base + 24, "", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
        TX(g, L.x + 31, base + 44, "src", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        TX(g, L.x + 79, base + 44, "tgt", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 428, "d²k per layer", { "font-size": 14, fill: C.sub });
      var dTx = TX(g, 200, 428, "shrinks as all three layers adapt together", { "font-size": 14, fill: C.teal });

      /* kernel bandwidth ladder on the right */
      TX(g, 560, 168, "multi-kernel K = Σ βj kj", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var kcols = [C.teal, C.blue, C.violet, C.orange];
      var klabels = ["2^-8γ", "γ", "2^8γ", "mixed"];
      var kb = [];
      for (i = 0; i < 4; i++) {
        kb.push(box(g, 560 + i * 88, 196, 72, 66, kcols[i], "", 13));
        TX(g, 596 + i * 88, 240, klabels[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      }
      var betaTx = TX(g, 560, 296, "log-spaced bandwidths: small = fine structure,", { "font-size": 13, fill: C.sub });
      var betaTx2 = TX(g, 560, 316, "large = coarse moments. β learned by QP:", { "font-size": 13, fill: C.sub });
      var betaTx3 = TX(g, 560, 336, "min β σ²k  →  max test power, alternating with SGD.", { "font-size": 13, fill: C.sub });
      var varG = S("path", {
        d: "M 570 420 Q 640 360 700 396 T 850 400", fill: "none", stroke: C.violet, "stroke-width": 2
      }, g);
      TX(g, 700, 432, "variance σ²k of gk over quadruples", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var star = S("circle", { cx: 640, cy: 377, r: 5, fill: C.violet, opacity: 0 }, g);

      return { update: function (t) {
        var e = ease(t), j, h;
        for (j = 0; j < 3; j++) {
          L = lay[j];
          var d = lerp(L.d0, L.d1, e);
          var hs = L.d0 * maxH, ht = (L.d0 - 0.04) * maxH;
          h = lerp(hs, L.d1 * maxH, e);
          barsS[j].setAttribute("height", Math.max(1, h));
          barsS[j].setAttribute("y", base - h);
          barsT[j].setAttribute("height", Math.max(1, h * 0.96));
          barsT[j].setAttribute("y", base - h * 0.96);
          gapTx[j].textContent = "d² " + d.toFixed(2);
        }
        var o = clamp((e - 0.45) / 0.3, 0, 1);
        betaTx.setAttribute("opacity", o); betaTx2.setAttribute("opacity", o); betaTx3.setAttribute("opacity", o);
        star.setAttribute("opacity", clamp((e - 0.6) / 0.2, 0, 1));
        dTx.setAttribute("opacity", clamp((e - 0.7) / 0.3, 0, 1));
      } };
    });

  /* ============ scene 4 — linear-time unbiased quadruple estimator ============ */
  step("MMD naively costs O(n²) kernel calls per batch; scoring quadruples (2 source + 2 target) gives an unbiased d²k in O(n).",
    "Same estimate, linear cost - the penalty becomes cheap enough to run at every fc layer.",
    function (g) {
      TX(g, 60, 122, "Make the penalty linear: score quadruples, not pairs", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* left: naive O(n^2) cloud */
      TX(g, 150, 168, "naive: every pair", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var naive = S("g", {}, g);
      var pts = [], i, j;
      for (i = 0; i < 7; i++) for (j = 0; j < 7; j++) {
        pts.push([86 + i * 20, 196 + j * 20]);
      }
      var naiveLines = S("g", { opacity: 0 }, naive);
      var src = pts.filter(function (_, k) { return k % 2 === 0; });
      var tgt = pts.filter(function (_, k) { return k % 2 === 1; });
      for (i = 0; i < src.length; i += 2) for (j = 0; j < tgt.length; j += 2) {
        S("line", {
          x1: src[i][0], y1: src[i][1], x2: tgt[j][0], y2: tgt[j][1],
          stroke: C.red, "stroke-width": 0.5, opacity: 0.5
        }, naiveLines);
      }
      TX(g, 150, 356, "O(n²) kernel evals", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });

      /* right: quadruples */
      TX(g, 560, 168, "DAN: quadruples", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var qx = 420, qy = 200, quadG = S("g", {}, g);
      var quadCenters = [];
      var qn = 4;
      for (i = 0; i < qn; i++) {
        var cx = qx + (i % 2) * 160, cy = qy + ((i >> 1)) * 76;
        quadCenters.push([cx, cy]);
        S("rect", { x: cx - 14, y: cy - 14, width: 128, height: 52, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.2 }, quadG);
        /* 2 source (blue squares), 2 target (red circles) */
        S("rect", { x: cx, y: cy, width: 16, height: 16, rx: 3, fill: C.blue }, quadG);
        S("rect", { x: cx + 22, y: cy, width: 16, height: 16, rx: 3, fill: C.blue }, quadG);
        S("circle", { cx: cx + 66, cy: cy + 8, r: 8, fill: C.red }, quadG);
        S("circle", { cx: cx + 88, cy: cy + 8, r: 8, fill: C.red }, quadG);
      }
      var formula = TX(g, 420, 386, "gk = h(xˢ₁,xˢ₂) − 2h(xˢ₁,xᵗ₂) + h(xᵗ₁,xᵗ₂)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var avgTx = TX(g, 420, 412, "mean over n/4 quadruples: unbiased, O(n)", { "font-size": 14, fill: C.teal });

      var pulse = S("circle", { cx: 0, cy: 0, r: 6, fill: C.teal, opacity: 0 }, g);
      var gkTx = [];
      for (i = 0; i < qn; i++) {
        gkTx.push(TX(g, quadCenters[i][0] + 50, quadCenters[i][1] + 56, "", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }

      return { update: function (t) {
        var e = ease(t);
        naiveLines.setAttribute("opacity", 0.35 + 0.4 * (1 - e));
        var o = clamp((e - 0.35) / 0.3, 0, 1);
        formula.setAttribute("opacity", o);
        avgTx.setAttribute("opacity", clamp((e - 0.5) / 0.3, 0, 1));
        /* cycle the pulse through quadruples */
        var ph = (t * 4) % qn, qi = Math.floor(ph), frac = ph - qi;
        var c = quadCenters[qi];
        pulse.setAttribute("cx", c[0] + 50); pulse.setAttribute("cy", c[1] + 8);
        pulse.setAttribute("opacity", 0.9 * (1 - frac));
        var vals = ["+0.31", "−0.12", "+0.08", "−0.27"];
        for (i = 0; i < qn; i++) {
          gkTx[i].textContent = "g" + (i + 1) + " = " + vals[i];
          gkTx[i].setAttribute("opacity", clamp((e - 0.3 - i * 0.12) / 0.15, 0, 1));
        }
      } };
    });

  /* ============ scene 5 — headline results ============ */
  step("Headline: DAN tops all three Office benchmarks - 72.9% avg on Office-31, 87.3% on Office-10+Caltech, 93.1% on the Saenko semi-supervised protocol.",
    "Every bar beats DDC, the previous best deep adaptation baseline.",
    function (g) {
      TX(g, 60, 122, "Results: new state of the art on all three Office protocols", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* grouped bars: DDC vs DAN per benchmark; scale 0.65..0.95 -> 0..1 */
      var sets = [
        { x: 110, name: "Office-31 avg", d: 70.6, dan: 72.9 },
        { x: 330, name: "Office-10+Caltech", d: 84.6, dan: 87.3 },
        { x: 550, name: "Saenko semi-sup", d: 91.9, dan: 93.1 }
      ];
      var base = 400, span = 240, lo = 60, hi = 100; /* map 60..100% to span */
      function hh(v) { return (v - lo) / (hi - lo) * span; }
      var bars = [], vals = [];
      var i;
      for (i = 0; i < sets.length; i++) {
        var s = sets[i];
        TX(g, s.x + 62, 146, s.name, { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        bars.push(S("rect", { x: s.x + 8, y: base, width: 48, height: 1, fill: C.grey || "#3d4956" }, g));
        bars.push(S("rect", { x: s.x + 72, y: base, width: 48, height: 1, fill: C.teal }, g));
        vals.push(TX(g, s.x + 32, base - 8, s.d.toFixed(1), { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        vals.push(TX(g, s.x + 96, base - 8, s.dan.toFixed(1), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      }
      S("line", { x1: 80, y1: base, x2: 700, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 96, 428, "DDC (gray)", { "font-size": 13, fill: C.dim });
      TX(g, 210, 428, "DAN (teal)", { "font-size": 13, fill: C.teal });

      var ctr = makeCounters(g, [
        { x: 835, c: C.teal, label: "Office-31 avg (DDC: 70.6)" }
      ]);

      return { update: function (t) {
        var e = ease(t), j, tgt;
        for (j = 0; j < bars.length; j += 2) {
          tgt = hh(sets[j >> 1].d);
          bars[j].setAttribute("height", Math.max(1, tgt * e));
          bars[j].setAttribute("y", base - tgt * e);
          vals[j].setAttribute("y", base - tgt * e - 6);
          tgt = hh(sets[j >> 1].dan);
          bars[j + 1].setAttribute("height", Math.max(1, tgt * e));
          bars[j + 1].setAttribute("y", base - tgt * e);
          vals[j + 1].setAttribute("y", base - tgt * e - 6);
        }
        var o = clamp((e - 0.7) / 0.3, 0, 1);
        for (j = 0; j < vals.length; j++) vals[j].setAttribute("opacity", o);
        ctr.set(["72.9%"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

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
    TX(svg, 40, 54, "DAN: transferable features, layer by layer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Align fc6-fc8 features with multi-kernel MMD: 70.6% -> 72.9% avg on Office-31.",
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