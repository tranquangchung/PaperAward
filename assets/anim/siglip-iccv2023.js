/* SigLIP — Sigmoid Loss for Language Image Pre-Training (ICCV 2023, arXiv 2303.15343).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/siglip-iccv2023.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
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

  /* ============ scene 1 — global softmax vs pairwise sigmoid ============ */
  step("CLIP's softmax turns every image into a 1-of-|B| choice, so all embeddings must be gathered; SigLIP scores each pair on its own.",
    "No all-gather: each device only ever materializes a b×b block of the similarity matrix.",
    function (g) {
      var i, j;
      TX(g, 250, 126, "CLIP: global softmax", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 710, 126, "SigLIP: pairwise sigmoid", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 480, y1: 105, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 148, "texts →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 148, "texts →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 140, 232, "i m a g e s ↓", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 600, 232, "i m a g e s ↓", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      function grid(x0) {
        var cells = [];
        for (i = 0; i < 6; i++) {
          cells.push([]);
          for (j = 0; j < 6; j++) {
            cells[i].push(S("rect", {
              x: x0 + j * 26, y: 160 + i * 26, width: 24, height: 24, rx: 3,
              fill: "#131a22", stroke: C.line, "stroke-width": 1
            }, g));
          }
        }
        return cells;
      }
      var L = grid(172), R = grid(632);
      var lc = [], rc = [];
      for (j = 0; j < 6; j++) lc.push(L[1][j]);
      for (i = 0; i < 6; i++) rc.push(R[i][i]);
      rc.push(R[2][4]);
      var l1 = TX(g, 250, 348, "each image = one 1-of-|B| choice", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 250, 370, "every denominator spans the whole batch", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 250, 394, "→ all-gather, |B|×|B| block in memory", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var r1 = TX(g, 710, 348, "each pair = an independent yes/no test", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 710, 370, "only local + swapped-in negatives", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var r3 = TX(g, 710, 394, "→ no all-gather, only b×b per device", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.05) / 0.35, 0, 1));
          for (var k = 0; k < 6; k++) {
            var a = clamp(e * 1.4 - k * 0.07, 0, 1);
            lc[k].setAttribute("fill", a > 0.5 ? C.blue : "#131a22");
            lc[k].setAttribute("opacity", 0.4 + 0.6 * a);
          }
          var e2 = ease(clamp((t - 0.45) / 0.3, 0, 1));
          for (var k2 = 0; k2 < rc.length; k2++) {
            var a2 = clamp(e2 * 1.5 - k2 * 0.09, 0, 1);
            rc[k2].setAttribute("fill", a2 > 0.5 ? C.teal : "#131a22");
            rc[k2].setAttribute("opacity", 0.4 + 0.6 * a2);
          }
          var e3 = ease(clamp((t - 0.25) / 0.2, 0, 1));
          l1.setAttribute("opacity", e3); l2.setAttribute("opacity", e3); l3.setAttribute("opacity", e3);
          var e4 = ease(clamp((t - 0.75) / 0.2, 0, 1));
          r1.setAttribute("opacity", e4); r2.setAttribute("opacity", e4); r3.setAttribute("opacity", e4);
        }
      };
    });

  /* ============ scene 2 — the sigmoid loss and its init ============ */
  step("Each pair becomes a binary classification: +1 for the true match, −1 otherwise. At init, t = 10 and b = −10 start every logit near the matching prior.",
    "b = −10 with t′ = log 10 starts the logits near the prior (for batches of about 16k–32k, log(1/|B|) ≈ −10) — no large over-correction at step 0.",
    function (g) {
      var i;
      TX(g, 40, 135, "L = −(1/|B|) Σᵢ Σⱼ log σ( z_ij · (t · x_i · y_j + b) )", { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 40, 166, "z_ij = +1 for the true pair, −1 otherwise;  t = exp(t′),  b learnable", { "font-size": 15, fill: C.sub });
      TX(g, 40, 196, "bar = loss for one pair at t = 10, b = −10 (width ∝ loss)", { "font-size": 13, fill: C.dim });
      var rows = [
        { lab: "positive pair, sim 0.9", sub: "logit = 10·0.9 − 10 = −1", loss: 1.31, c: C.teal },
        { lab: "positive pair, sim 0.5", sub: "logit = −5", loss: 5.01, c: C.teal },
        { lab: "easy negative, sim 0.3", sub: "logit = +7", loss: 0.0009, c: C.blue },
        { lab: "hard negative, sim 0.95", sub: "logit = −0.5", loss: 0.47, c: C.orange }
      ];
      var bars = [], vals = [], labs = [], subs = [];
      for (i = 0; i < rows.length; i++) {
        var y0 = 212 + i * 46;
        labs.push(TX(g, 40, y0 + 10, rows[i].lab, { "font-size": 14.5, fill: C.ink }));
        subs.push(TX(g, 40, y0 + 28, rows[i].sub, { "font-size": 12, fill: C.dim }));
        bars.push(S("rect", { x: 300, y: y0, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.9 }, g));
        var wv = Math.max(6, rows[i].loss / 5.01 * 540);
        vals.push(TX(g, 300 + wv + 10, y0 + 17, rows[i].loss > 0.01 ? rows[i].loss.toFixed(2) : "≈0",
          { "font-size": 15, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "thousand positives / batch" },
        { x: 480, c: C.red, label: "million negatives / batch" },
        { x: 780, c: C.blue, label: "bias init b (log-odds of 1/|B|)" }
      ]);
      ctr.set(["0", "0", "-"]);
      return {
        update: function (t) {
          for (var i2 = 0; i2 < rows.length; i2++) {
            var e = ease(clamp((t - 0.1 - i2 * 0.1) / 0.18, 0, 1));
            bars[i2].setAttribute("width", Math.max(0, rows[i2].loss / 5.01 * 540 * e));
            vals[i2].setAttribute("opacity", e);
          }
          var e2 = ease(clamp((t - 0.55) / 0.3, 0, 1));
          if (t > 0.95) ctr.set(["16", "268", "-10"]);
          else ctr.set([String(Math.round(16 * e2)), String(Math.round(268 * e2)), e2 > 0.6 ? "-10" : "…"]);
        }
      };
    });
  /* ============ scene 3 — batch-size sweep ============ */
  step("Sweeping the batch from 2k to 1M: sigmoid leads at small batches, both losses saturate near 32k, and SigLiT peaks at 84.7%.",
    "Figure 2 (left): the good news is that 32k batch size is sufficient — 1M barely helps.",
    function (g) {
      var i, v;
      legend(g, [{ c: C.teal, label: "sigmoid" }, { c: C.orange, label: "softmax" }], 118);
      var xs = [160, 330, 500, 670, 840], labs = ["2k", "8k", "32k", "128k", "1M"];
      var sig = [82.1, 83.4, 84.0, 84.4, 84.7], sm = [81.1, 82.6, 83.6, 84.1, 84.2];
      function yPix(val) { return 380 - (val - 80.5) / 5 * 220; }
      S("rect", { x: 500, y: 155, width: 400, height: 225, fill: C.teal, opacity: 0.05 }, g);
      TX(g, 700, 150, "≈32k: both saturate", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      for (v = 81; v <= 84; v++) {
        S("line", { x1: 120, y1: yPix(v), x2: 900, y2: yPix(v), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 110, yPix(v) + 4, String(v), { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      }
      S("line", { x1: 120, y1: 380, x2: 900, y2: 380, stroke: C.dim, "stroke-width": 1.5 }, g);
      for (i = 0; i < 5; i++) TX(g, xs[i], 402, labs[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var pSm = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
      var pSig = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var dSm = S("circle", { r: 4.5, fill: C.orange }, g);
      var dSig = S("circle", { r: 5, fill: C.teal }, g);
      var an1 = TX(g, 166, 298, "82.1", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var an1b = TX(g, 166, 374, "81.1", { "font-size": 13.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      var an2 = TX(g, 836, 186, "peak 84.7 @ 256k", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
      function ptsAt(arr, prog) {
        var out = [], maxX = 160 + 680 * prog, k;
        for (k = 0; k < 5; k++) {
          if (xs[k] <= maxX) out.push(xs[k] + "," + yPix(arr[k]));
          else {
            var f = (maxX - xs[k - 1]) / (xs[k] - xs[k - 1]);
            out.push(maxX + "," + yPix(lerp(arr[k - 1], arr[k], f)));
            break;
          }
        }
        return out;
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "sigmoid @ 2k batch" },
        { x: 480, c: C.orange, label: "batch size that saturates" },
        { x: 760, c: C.blue, label: "SigLiT peak (256k batch)" }
      ]);
      ctr.set(["80.5", "—", "—"]);
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.05) / 0.6, 0, 1));
          var ptsS = ptsAt(sig, p), ptsM = ptsAt(sm, p);
          pSig.setAttribute("points", ptsS.join(" "));
          pSm.setAttribute("points", ptsM.join(" "));
          var lastS = ptsS[ptsS.length - 1].split(",");
          dSig.setAttribute("cx", lastS[0]); dSig.setAttribute("cy", lastS[1]);
          var lastM = ptsM[ptsM.length - 1].split(",");
          dSm.setAttribute("cx", lastM[0]); dSm.setAttribute("cy", lastM[1]);
          an1.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          an1b.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          an2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          var e2 = ease(clamp((t - 0.65) / 0.25, 0, 1));
          if (t > 0.95) ctr.set(["82.1", "≈32 k", "84.7"]);
          else ctr.set([(80.5 + 1.6 * e2).toFixed(1), e2 > 0.5 ? "≈32 k" : "…", e2 > 0.5 ? "84.7" : "…"]);
        }
      };
    });

  /* ============ scene 4 — strong models on small hardware ============ */
  step("SigLiT on a frozen pre-trained tower needs only 4 TPU-v4 chips; from-scratch SigLIP beats CLIP's zero-shot score with a fraction of the compute.",
    "Table 1: 84.5% ImageNet 0-shot in two days on 4 chips — vs ~2500 TPUv3-days for CLIP's 72.6%.",
    function (g) {
      var i;
      TX(g, 40, 132, "training compute in chip-days (√ scale):", { "font-size": 14, fill: C.dim });
      var rows = [
        { n: "CLIP — 400M pairs, softmax", s: "~2500 TPUv3-days", d: 2500, acc: "72.6", c: C.orange },
        { n: "SigLIP from scratch — B/16", s: "32 chips × 5 days = 160 chip-days", d: 160, acc: "73.4", c: C.teal },
        { n: "SigLiT g/14 (frozen tower)", s: "4 chips × 2 days = 8 chip-days", d: 8, acc: "84.5", c: C.teal },
        { n: "SigLiT B/8 (frozen tower)", s: "4 chips × 1 day = 4 chip-days", d: 4, acc: "79.8", c: C.teal }
      ];
      var bars = [], accs = [], subs = [];
      for (i = 0; i < rows.length; i++) {
        var y0 = 160 + i * 58, w = 480 * Math.sqrt(rows[i].d / 2500);
        TX(g, 40, y0 + 14, rows[i].n, { "font-size": 15, "font-weight": 600, fill: C.ink });
        subs.push(TX(g, 40, y0 + 33, rows[i].s, { "font-size": 12.5, fill: C.dim, opacity: 0 }));
        bars.push(S("rect", { x: 330, y: y0, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.9 }, g));
        bars[i]._w = w;
        accs.push(TX(g, 330 + w + 12, y0 + 17, rows[i].acc + "%", { "font-size": 17, "font-weight": 800, fill: rows[i].c, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "chips (TPU-v4) for SigLiT g/14" },
        { x: 480, c: C.teal, label: "days" },
        { x: 760, c: C.blue, label: "ImageNet 0-shot" }
      ]);
      ctr.set(["0", "0", "0"]);
      return {
        update: function (t) {
          for (var i2 = 0; i2 < rows.length; i2++) {
            var e = ease(clamp((t - 0.08 - i2 * 0.12) / 0.2, 0, 1));
            bars[i2].setAttribute("width", bars[i2]._w * e);
            subs[i2].setAttribute("opacity", e);
            accs[i2].setAttribute("opacity", e);
          }
          var e2 = ease(clamp((t - 0.6) / 0.3, 0, 1));
          if (t > 0.95) ctr.set(["4", "2", "84.5"]);
          else ctr.set([String(Math.round(4 * e2)), String(Math.round(2 * e2)), (84.5 * e2).toFixed(1)]);
        }
      };
    });
  /* ============ scene 5 — bias & temperature init ablation ============ */
  step("Two small initializations decide whether training starts sane: bias b = −10 with t′ = log 10 beats every alternative.",
    "Table 4: with b = 0 and t′ = log 1 the same run drops to 53.7% (vs 63.0 with b = −10, t′ = log 10).",
    function (g) {
      var i;
      TX(g, 40, 132, "ImageNet 0-shot, Base size, 900M examples (Table 4):", { "font-size": 14, fill: C.dim });
      var defs = [
        { l1: "no bias", l2: "t' = log 10", v: 62.0, c: C.blue },
        { l1: "b = -10", l2: "t' = log 10", v: 63.0, c: C.teal },
        { l1: "b = -10", l2: "t' = log 1", v: 61.0, c: C.blue },
        { l1: "b = 0", l2: "t' = log 10", v: 61.7, c: C.blue },
        { l1: "b = 0", l2: "t' = log 1", v: 53.7, c: C.red }
      ];
      function yPix(v) { return 390 - (v - 50) / 15 * 230; }
      for (var v = 50; v <= 65; v += 5) {
        S("line", { x1: 90, y1: yPix(v), x2: 900, y2: yPix(v), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 82, yPix(v) + 4, String(v), { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      }
      var bars = [], vts = [];
      for (i = 0; i < defs.length; i++) {
        var cx = 170 + i * 160, yTop = yPix(defs[i].v);
        bars.push(S("rect", { x: cx - 42, y: 390, width: 84, height: 0, rx: 3, fill: defs[i].c, opacity: 0.9 }, g));
        bars[i]._h = 390 - yTop; bars[i]._y = yTop;
        vts.push(TX(g, cx, yTop - 10, defs[i].v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 410, defs[i].l1, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx, 428, defs[i].l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var best = TX(g, 330, 150, "best: start at the prior", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i2 = 0; i2 < defs.length; i2++) {
            var e = ease(clamp((t - 0.08 - i2 * 0.1) / 0.22, 0, 1));
            bars[i2].setAttribute("height", bars[i2]._h * e);
            bars[i2].setAttribute("y", 390 - bars[i2]._h * e);
            vts[i2].setAttribute("opacity", e);
          }
          best.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: Table 3 zero-shot ============ */
  step("Scaled up, SigLIP wins: a 400M-param SigLIP posts 83.2% ImageNet zero-shot, ahead of the 5B-param EVA-CLIP-E.",
    "Table 3: SigLIP beats CLIP, OpenCLIP and EVA-CLIP at every comparable size — the loss alone pays off.",
    function (g) {
      var i;
      TX(g, 40, 132, "ImageNet zero-shot top-1 accuracy, published models (Table 3):", { "font-size": 14, fill: C.dim });
      var defs = [
        { n: "CLIP B", v: 68.3, c: C.orange },
        { n: "OpenCLIP B", v: 70.2, c: C.orange },
        { n: "EVA-CLIP B", v: 74.7, c: C.orange },
        { n: "SigLIP B", v: 76.2, c: C.teal },
        { n: "SigLIP L/576", v: 82.1, c: C.teal },
        { n: "EVA-CLIP E(5B)", v: 82.0, c: C.orange },
        { n: "SigLIP SO(400M)", v: 83.2, c: C.teal }
      ];
      function yPix(v) { return 390 - (v - 65) / 20 * 230; }
      for (var v = 65; v <= 85; v += 5) {
        S("line", { x1: 90, y1: yPix(v), x2: 900, y2: yPix(v), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 82, yPix(v) + 4, String(v), { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      }
      var bars = [], vts = [];
      for (i = 0; i < defs.length; i++) {
        var cx = 130 + i * 113, yTop = yPix(defs[i].v);
        bars.push(S("rect", { x: cx - 36, y: 390, width: 72, height: 0, rx: 3, fill: defs[i].c, opacity: 0.9 }, g));
        bars[i]._h = 390 - yTop;
        vts.push(TX(g, cx, yTop - 9, defs[i].v.toFixed(1), { "font-size": 14.5, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 410, defs[i].n, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "SigLIP SO-400M (best)" },
        { x: 480, c: C.orange, label: "EVA-CLIP E — 5B params" },
        { x: 780, c: C.blue, label: "CLIP B baseline" }
      ]);
      ctr.set(["0", "0", "0"]);
      return {
        update: function (t) {
          for (var i2 = 0; i2 < defs.length; i2++) {
            var e = ease(clamp((t - 0.06 - i2 * 0.08) / 0.2, 0, 1));
            bars[i2].setAttribute("height", bars[i2]._h * e);
            bars[i2].setAttribute("y", 390 - bars[i2]._h * e);
            vts[i2].setAttribute("opacity", e);
          }
          var e2 = ease(clamp((t - 0.65) / 0.25, 0, 1));
          if (t > 0.95) ctr.set(["83.2", "82.0", "68.3"]);
          else ctr.set([(83.2 * e2).toFixed(1), (82.0 * e2).toFixed(1), (68.3 * e2).toFixed(1)]);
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
    TX(svg, 40, 54, "SigLIP: sigmoid loss beats softmax contrastive", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Per-pair binary losses replace the batch-wide softmax: no all-gather, less memory, better quality.", { "font-size": 17, fill: C.sub });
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