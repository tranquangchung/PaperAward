/* shot-icml2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/shot-icml2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  /* ============ scene 1 — the pipeline: frozen classifier, new encoder ============ */
  step("Step 1 — freeze the source classifier; train only a fresh feature encoder.",
    "source data never returns — the frozen head h_s is the only carrier of source knowledge",
    function (g) {
      var i, a = [];
      TX(g, 60, 128, "SOURCE TRAINING (done once, earlier)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 142, width: 190, height: 130, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 74, 172, "source images", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 8; i++) a.push(S("rect", { x: 76 + (i % 4) * 42, y: 186 + Math.floor(i / 4) * 38, width: 34, height: 30, rx: 4, fill: "none", stroke: C.grey, opacity: 0 }, g));
      a.push(S("path", { d: "M258 207 L318 207", stroke: C.red, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M318 201 L330 207 L318 213 z", fill: C.red }, g));
      TX(g, 294, 196, "DISCARD", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 336, 128, "ADAPTATION (no source data)", { "font-size": 14, fill: C.teal });
      S("rect", { x: 336, y: 142, width: 200, height: 130, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 350, 172, "unlabeled target images", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 8; i++) a.push(S("rect", { x: 352 + (i % 4) * 42, y: 186 + Math.floor(i / 4) * 38, width: 34, height: 30, rx: 4, fill: "rgba(45,212,167,0.12)", stroke: C.teal, opacity: 0 }, g));
      a.push(S("path", { d: "M544 207 L604 207", stroke: C.teal, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M604 201 L616 207 L604 213 z", fill: C.teal }, g));
      TX(g, 622, 150, "g_t  new encoder", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 622, 176, "trained on target data", { "font-size": 14, fill: C.sub });
      a.push(S("path", { d: "M622 196 L780 196", stroke: C.teal, "stroke-width": 2 }, g));
      TX(g, 622, 240, "h_s  frozen classifier", { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(g, 622, 266, "weights fixed — never updated", { "font-size": 14, fill: C.sub });
      a.push(S("rect", { x: 622, y: 210, width: 200, height: 18, rx: 5, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 60, 316, "gradients flow into the encoder ONLY", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 250, c: C.red, label: "source images at adaptation" },
        { x: 700, c: C.teal, label: "trainable blocks" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.7 ? "0" : "", t > 0.7 ? "encoder only" : ""]);
        }
      };
    });

  /* ============ scene 2 — entropy: confidence vs collapse ============ */
  step("Step 2 — entropy loss makes each prediction confident… alone it collapses.",
    "L_ent = mean over samples of -sum(delta * log delta): push every sample toward ONE class",
    function (g) {
      var i, j, a = [], L = [];
      TX(g, 60, 128, "no diversity term (entropy only)", { "font-size": 15, fill: C.red });
      for (i = 0; i < 3; i++) {
        a.push(TX(g, 60, 166 + i * 56, "sample " + (i + 1), { "font-size": 14, fill: C.sub }));
        for (j = 0; j < 3; j++) {
          L.push(S("rect", { x: 140 + j * 62, y: 150 + i * 56, width: 54, height: 30, rx: 5, fill: C.red, "fill-opacity": 0, opacity: 0 }, g));
          a.push(L[L.length - 1]);
        }
      }
      a.push(TX(g, 60, 328, "everything drifts to class 1 → entropy 0, useless model", { "font-size": 14, fill: C.red, opacity: 0 }));
      TX(g, 520, 128, "with the diversity term (SHOT)", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 3; i++) {
        a.push(TX(g, 520, 166 + i * 56, "sample " + (i + 1), { "font-size": 14, fill: C.sub }));
        for (j = 0; j < 3; j++) {
          var on = (i === j);
          a.push(S("rect", { x: 600 + j * 62, y: 150 + i * 56, width: 54, height: 30, rx: 5, fill: on ? C.teal : C.grey, "fill-opacity": on ? 0.7 : 0.15, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 520, 328, "each sample one-hot, but the batch covers all 3 classes", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var bars = [];
      for (i = 0; i < 3; i++) bars.push(S("rect", { x: 524 + i * 44, y: 384, width: 30, height: 2, rx: 3, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 668, 384, "batch mean p̂ stays near uniform", { "font-size": 14, fill: C.dim, opacity: 0 }));
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.14, 0, 1));
          var f = ease(clamp((t - 0.2) / 0.6, 0, 1));
          /* left panel: every sample collapses onto class 1 (column 0) */
          for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
            L[i * 3 + j].setAttribute("fill-opacity", j === 0 ? f * 0.75 : 0);
          }
          bars.forEach(function (b, bi) {
            b.setAttribute("opacity", f);
            b.setAttribute("height", 2 + f * 30);
            b.setAttribute("y", 386 - f * 30);
          });
        }
      };
    });

  /* ============ scene 3 — centroid pseudo-labeling (the toy example) ============ */
  step("Step 3 — pseudo-labels from class centroids: nearest neighbor wins.",
    "cosine distance to centroids; z=(0.9, 0.1) sits closest to c1=(1, 0) → pseudo-label class 1",
    function (g) {
      var i, a = [];
      /* axes: features 2-d, plot region 60..380 x 130..400 */
      var cx = 220, cy = 265, sc = 130;
      S("path", { d: "M80 265 L370 265", stroke: C.line, "stroke-width": 1.5 }, g);
      S("path", { d: "M220 120 L220 400", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 374, 270, "f1", { "font-size": 13, fill: C.dim });
      TX(g, 226, 124, "f2", { "font-size": 13, fill: C.dim });
      var cents = [[1, 0, "c1", C.teal], [-1, 0, "c2", C.orange], [0, 1, "c3", C.purple]];
      var pts = [];
      for (i = 0; i < cents.length; i++) {
        var c = cents[i];
        a.push(S("circle", { cx: cx + c[0] * sc, cy: cy - c[1] * sc, r: 9, fill: c[3], opacity: 0 }, g));
        a.push(TX(g, cx + c[0] * sc + 14, cy - c[1] * sc + 5, c[2], { "font-size": 15, "font-weight": 700, fill: c[3], opacity: 0 }));
      }
      /* sample points drifting toward z */
      var rnd = [];
      for (i = 0; i < 10; i++) rnd.push([0.2 + 0.15 * i * ((i % 3) + 1) / 3, -0.3 + 0.25 * ((i * 7) % 5)]);
      for (i = 0; i < rnd.length; i++) {
        a.push(S("circle", { cx: cx + rnd[i][0] * sc * 0.9, cy: cy - rnd[i][1] * sc * 0.9, r: 4, fill: C.blue, "fill-opacity": 0.45, opacity: 0 }, g));
      }
      var zc = [0.9, 0.1];
      a.push(S("circle", { cx: cx + zc[0] * sc, cy: cy - zc[1] * sc, r: 7, fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, cx + zc[0] * sc - 6, cy - zc[1] * sc - 14, "z", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(S("path", { d: "M" + (cx + zc[0] * sc) + " " + (cy - zc[1] * sc) + " L" + (cx + sc) + " " + cy, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 430, 140, "cosine distances from z:", { "font-size": 16, fill: C.sub }));
      a.push(TX(g, 430, 172, "to c1:  0.0061   ← nearest", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      a.push(TX(g, 430, 200, "to c2:  1.9939", { "font-size": 16, fill: C.sub }));
      a.push(TX(g, 430, 228, "to c3:  0.8896", { "font-size": 16, fill: C.sub }));
      a.push(TX(g, 430, 268, "pseudo-label = class 1", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      a.push(TX(g, 430, 306, "then centroids refresh with HARD", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 430, 326, "assignments — soft-to-hard schedule", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 430, 352, "no human labels, no source data", { "font-size": 14, fill: C.teal }));
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.14, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the loss and architecture guards ============ */
  step("Step 4 — total loss: confidence + diversity − β·pseudo-label (β = 0.3).",
    "plus cheap guards: label smoothing 0.1, weight normalization, BN after the 256-d bottleneck",
    function (g) {
      var i, a = [];
      TX(g, 60, 140, "L = L_ent  +  L_div  −  β · L_PL", { "font-size": 30, "font-weight": 800, fill: C.ink });
      var terms = [
        [60, "L_ent", "entropy of each sample", C.orange, "push per-sample prediction toward one class"],
        [360, "L_div", "diversity of batch mean p̂", C.blue, "mean prediction near uniform; minimum −log K"],
        [660, "L_PL", "cross-entropy vs centroid labels", C.purple, "through the FROZEN head; weight β = 0.3"]
      ];
      for (i = 0; i < terms.length; i++) {
        var tm = terms[i];
        a.push(S("rect", { x: tm[0], y: 180, width: 260, height: 120, rx: 10, fill: "rgba(255,255,255,0.02)", stroke: tm[3], "stroke-width": 1.5 }, g));
        a.push(TX(g, tm[0] + 16, 212, tm[1], { "font-size": 20, "font-weight": 700, fill: tm[3] }));
        a.push(TX(g, tm[0] + 16, 240, tm[2], { "font-size": 14, fill: C.sub }));
        a.push(TX(g, tm[0] + 16, 264, tm[4], { "font-size": 13, fill: C.dim }));
      }
      TX(g, 60, 340, "architecture guards — keep features in the frozen head's regime", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var guards = ["label smoothing α = 0.1", "weight normalization on h_s input", "BatchNorm after 256-d bottleneck FC"];
      for (i = 0; i < guards.length; i++) {
        a.push(S("rect", { x: 60, y: 358 + i * 30, width: 10, height: 10, rx: 2, fill: C.teal, opacity: 0 }, g));
        a.push(TX(g, 80, 368 + i * 30, guards[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 560, 368, "on Digits, β = 0.1 instead of 0.3", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 560, 394, "ablation: ent-only + PL loses ~2-7 pts (Table 6)", { "font-size": 14, fill: C.dim }));
      var cnt = makeCounters(g, [{ x: 760, c: C.purple, label: "pseudo-label weight β" }]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.7 ? "0.3" : ""]);
        }
      };
    });

  /* ============ scene 5 — the payoff: headline results ============ */
  step("Step 5 — the payoff: big gains without ever touching the source data.",
    "ResNet-50/101 backbones; source data stored but NEVER used during adaptation",
    function (g) {
      var i, a = [], rows = [
        [160, "Office-Home avg", 60.4, 71.6, C.teal],
        [230, "VisDA-C avg", 42.9, 79.6, C.blue],
        [300, "Office avg", 79.2, 88.7, C.purple],
        [370, "Digits avg", 73.0, 98.3, C.orange]
      ];
      TX(g, 60, 136, "accuracy: source-only  →  SHOT", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bw = 0;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        bw += 60;
        TX(g, 60, r[0] + 5, r[1], { "font-size": 15, fill: C.sub });
        a.push(S("rect", { x: 190, y: r[0] - 16, width: (r[2] / 100) * 280, height: 14, rx: 4, fill: C.grey, opacity: 0 }, g));
        a.push(S("rect", { x: 190, y: r[0] + 2, width: (r[3] / 100) * 280, height: 14, rx: 4, fill: r[4], opacity: 0 }, g));
        a.push(TX(g, 190 + (r[2] / 100) * 280 + 8, r[0] - 4, r[2].toFixed(1), { "font-size": 13, fill: C.dim, opacity: 0 }));
        a.push(TX(g, 190 + (r[3] / 100) * 280 + 8, r[0] + 14, r[3].toFixed(1), { "font-size": 14, "font-weight": 700, fill: r[4], opacity: 0 }));
      }
      TX(g, 60, 412, "best prior on Office-Home: 67.6 — SHOT adds +4.0 more", { "font-size": 15, fill: C.sub });
      TX(g, 545, 136, "and it ships a model, not a dataset", { "font-size": 17, "font-weight": 700, fill: C.ink });
      a.push(TX(g, 545, 172, "VisDA-C storage (Table 1):", { "font-size": 15, fill: C.sub }));
      a.push(S("rect", { x: 545, y: 186, width: 355, height: 26, rx: 5, fill: C.red, "fill-opacity": 0.25, opacity: 0 }, g));
      a.push(TX(g, 553, 204, "source data:  7,884.8 MB", { "font-size": 15, fill: C.red }));
      a.push(S("rect", { x: 545, y: 222, width: 8, height: 26, rx: 3, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g));
      a.push(TX(g, 561, 240, "model:  172.6 MB", { "font-size": 15, fill: C.teal }));
      a.push(TX(g, 545, 280, "adapt on-device: no private data to move,", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 545, 300, "no storage breach — just new weights.", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 545, 344, "also: partial-set 78.3 (SAFN 71.8),", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 545, 366, "open-set 70.6, multi-source 97.8 (Table 7-8)", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "Office-Home avg (%)" },
        { x: 520, c: C.blue, label: "VisDA-C avg (%)" },
        { x: 780, c: C.red, label: "source data needed" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.65 ? "71.6" : "", t > 0.65 ? "79.6" : "", t > 0.65 ? "0 MB" : ""]);
        }
      };
    });

  /* ==================== mount ==================== */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SHOT: adapt without the source data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze the classifier, relearn the encoder — ICML 2020", { "font-size": 17, fill: C.sub });
    var stage = S("g", {}, svg);
    S("path", { d: "M40 496 L920 496", stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, stage);
      TX(g, 40, 106, st.caption, { "font-size": 19, "font-weight": 700, fill: C.teal });
      return { g: g, api: st.build(g), footer: st.footer, caption: st.caption };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    var bPlay = document.createElement("button");
    var bNext = document.createElement("button");
    [bPrev, bPlay, bNext].forEach(function (b, bi) {
      b.textContent = ["◀ Prev", "Pause", "Next ▶"][bi];
      b.style.cssText = "border:1px solid #2a3542;background:#161d26;color:#eef3f8;font-size:14px;padding:6px 14px;border-radius:8px;cursor:pointer";
      if (bi === 0) b.style.cssText += ";border-color:#3b82f6";
      if (bi === 1) b.style.cssText += ";border-color:#2dd4bf";
      ctl.appendChild(b);
    });
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:14px;color:#9aa8b6;font-variant-numeric:tabular-nums";
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "", 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    bPlay.textContent = playing ? "Pause" : "Play";
    function render() {
      scenes.forEach(function (s, i) { s.g.setAttribute("display", i === idx ? "" : "none"); });
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption || "";
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; render(); };
    bPlay.onclick = function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();