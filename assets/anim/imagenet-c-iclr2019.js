/* ICLR 2019 ImageNet-C / ImageNet-P (Hendrycks & Dietterich). Benchmarking
 * neural network robustness to common corruptions and perturbations.
 * ImageNet-C: 15 algorithmic corruptions x 5 severities = 75 test sets; mCE
 * normalizes every corruption by AlexNet's error. ImageNet-P: 10 perturbations
 * as 30+ frame sequences; Flip Rate and Top-5 Distance measure prediction
 * stability. Findings: relative robustness declined AlexNet->ResNet (105.0 for
 * ResNet-50); feature aggregation and multiscale nets help most (mCE 62.2 for
 * ResNeXt-101). All numbers from the paper: Tables 1/3, Sections 4-5.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/imagenet-c-iclr2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — clean accuracy hides fragile models ============ */
  step("ImageNet classifiers kept improving on clean validation images - AlexNet 43.5% top-1 error down to ResNet-50's 23.9%. But the same models fall apart on fog, blur, snow and digital glitches: ResNet-50's corruption errors run 57 to 89. No standard test measured this.",
    "Clean accuracy improved 19.6 points; corruption error stayed high (Table 1).",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 80, t: "AlexNet (2012)", v: "43.5", c: C.blue },
        { x: 500, t: "ResNet-50 (2016)", v: "23.9", c: C.teal }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 120, width: 380, height: 150, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 20, 154, cd.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 20, 216, cd.v, { "font-size": 40, "font-weight": 800, fill: cd.c }));
        els.push(TX(g, cd.x + 130, 200, "% top-1 error", { "font-size": 14, fill: C.sub }));
        els.push(TX(g, cd.x + 130, 222, "on clean ImageNet", { "font-size": 12, fill: C.dim }));
      }
      els.push.apply(els, ARW(g, 466, 195, 494, 195, C.sub));
      els.push(TX(g, 60, 316, "yet the same ResNet-50 under corruptions (Table 1):", { "font-size": 14, fill: C.sub }));
      var chips = [["gaussian", "80"], ["glass blur", "89"], ["fog", "66"], ["JPEG", "77"]];
      for (i = 0; i < chips.length; i++) {
        var cx = 60 + i * 215;
        els.push(S("rect", { x: cx, y: 334, width: 195, height: 34, rx: 17, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cx + 97, 356, chips[i][0] + "  " + chips[i][1], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      }
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "lowest CE (brightness)" },
        { x: 620, c: C.red, label: "highest CE (glass blur)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["57", "89"]);
        }
      };
    });

  /* ============ scene 2 — ImageNet-C: 15 corruptions x 5 severities ============ */
  step("ImageNet-C applies 15 algorithmic corruptions - gaussian and shot noise, defocus, glass, motion and zoom blur, snow, frost, fog, brightness, contrast, elastic, pixelate, JPEG - each at 5 severities, to the 50k ImageNet validation images: 75 corrupted test sets, every one scored against the clean set. Corruptions are never used for training.",
    "Corruptions are applied at test time only - never used for training.",
    function (g) {
      var els = [], i, r, c;
      els.push(TX(g, 60, 136, "15 corruptions x 5 severities over the 50k validation images:", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      for (r = 0; r < 5; r++) {
        els.push(TX(g, 236, 178 + r * 28, String(r + 1), { "font-size": 12.5, fill: C.dim, "text-anchor": "end" }));
        for (c = 0; c < 15; c++) {
          els.push(S("rect", { x: 250 + c * 28, y: 162 + r * 28, width: 22, height: 22, rx: 3, fill: "#1a2430", stroke: C.line, opacity: 0 }, g));
        }
      }
      els.push(TX(g, 457, 330, "four families: noise - blur - weather - digital", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 60, 366, "severity rows get harder top-to-bottom; each cell is a full 50k-image test set.", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 390, "score every model on all 75 cells, then compare with clean accuracy.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "corrupted test sets" },
        { x: 620, c: C.blue, label: "images per corrupted set" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["75", "50k"]);
        }
      };
    });

  /* ============ scene 3 — mCE: AlexNet-normalized corruption error ============ */
  step("Raw corruption errors are hard to compare, so the paper normalizes: corruption error CE divides a model's severity-summed error by AlexNet's on the same corruption, and mCE averages the 15 CEs. AlexNet sits at 100 by construction. ResNet-50 reaches mCE 76.7 - but its relative mCE, which subtracts clean error first, is 105.0.",
    "CE = corruption error / AlexNet error; mCE = mean of the 15 CEs (Sec 4.2).",
    function (g) {
      var els = [], i;
      var data = [
        ["AlexNet", 100.0, C.dim], ["SqueezeNet", 104.4, C.red], ["VGG-11", 93.5, C.sub],
        ["VGG-19", 88.9, C.sub], ["VGG-19+BN", 81.6, C.sub], ["ResNet-18", 84.7, C.sub],
        ["ResNet-50", 76.7, C.teal]
      ];
      var base = 360, sc = 190 / 104.4;
      els.push(S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(S("line", { x1: 60, y1: base - 100 * sc, x2: 900, y2: base - 100 * sc, stroke: C.dim, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(TX(g, 900, base - 100 * sc - 8, "AlexNet = 100", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      var bars = [], vls = [];
      for (i = 0; i < data.length; i++) {
        var cx = 100 + i * 125, d = data[i];
        els.push(S("rect", { x: cx - 28, y: base, width: 56, height: 0, rx: 3, fill: d[2], opacity: 0 }, g));
        bars.push(els[els.length - 1]);
        vls.push(TX(g, cx, base - d[1] * sc - 8, d[1].toFixed(1), { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, cx, base + 22, d[0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }));
      }
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "ResNet-50 mCE" },
        { x: 620, c: C.orange, label: "ResNet-50 relative mCE" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          for (kk = 0; kk < bars.length; kk++) {
            var hh = data[kk][1] * sc * clamp(e * 1.6 - kk * 0.09, 0, 1);
            bars[kk].setAttribute("height", hh.toFixed(1));
            bars[kk].setAttribute("y", (base - hh).toFixed(1));
            vls[kk].setAttribute("opacity", clamp((e - 0.45 - kk * 0.06) * 5, 0, 1));
          }
          ctr.set(["76.7", "105.0"]);
        }
      };
    });

  /* ============ scene 4 — the two robustness axes diverge ============ */
  step("Section 5.1 splits the story in two. Corruption robustness: ResNet-50's relative mCE is 105.0 - after removing its clean advantage it declines more than AlexNet, not less. Perturbation stability: ImageNet-P sequences make top-1 predictions flip; ResNet-18 under scale perturbations flips 15.6% of adjacent frame pairs and shuffles its top-5 by 3.6. The two axes diverge across models.",
    "Corruption and perturbation robustness track distinct concepts (Sec 5.1).",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 120, width: 400, height: 196, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "corruption robustness", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 186, "relative mCE removes clean accuracy:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 208, "ResNet-50 = 105.0 - it declines MORE", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 230, "than AlexNet (=100), not less.", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 260, "feature-aggregating nets recover:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 282, "DenseNet-121 92.8, ResNeXt-101 80.1.", { "font-size": 13, fill: C.orange }));
      els.push(S("rect", { x: 500, y: 120, width: 400, height: 196, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 520, 152, "perturbation stability", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 186, "ImageNet-P: 10 perturbations as", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 208, "30+ frame sequences per image.", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 238, "ResNet-18 + scale: 15.6% of adjacent", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 260, "frame pairs flip top-1; the top-5", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 282, "lists shuffle by 3.6 (uT5D).", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 60, 352, "the axes diverge: VGG-11 beats ResNet-18 on mT5D (83.9 vs 87.0)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 376, "yet loses on mCE (93.5 vs 84.7) - robustness is not one number.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.red, label: "top-1 flips, ResNet-18" },
        { x: 620, c: C.orange, label: "top-5 shuffles, ResNet-18" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["15.6", "3.6"]);
        }
      };
    });

  /* ============ scene 5 — what fixes corruption weakness ============ */
  step("Section 5.2 tests what fixes corruption weakness. CLAHE contrast fine-tuning takes ResNet-50 from mCE 76.7 to 74.5. Multiscale nets help: MSDNet 73.6, Multigrid 73.3. Feature aggregation helps more: DenseNet-121 73.4, ResNeXt-50 68.2, DenseNet-161 66.4, ResNeXt-101 62.2. Training on stylized images reaches 69.3.",
    "Feature aggregation and multiscale nets help most (Sec 5.2).",
    function (g) {
      var els = [], i;
      var data = [
        ["ResNet-50 (base)", 76.7, C.blue], ["+ CLAHE fine-tune", 74.5, C.orange],
        ["MSDNet", 73.6, C.blue], ["DenseNet-121", 73.4, C.blue], ["Multigrid", 73.3, C.blue],
        ["ResNeXt-50", 68.2, C.teal], ["DenseNet-161", 66.4, C.teal], ["ResNeXt-101", 62.2, C.teal]
      ];
      var x0 = 260, sc = 620 / 25;
      for (i = 0; i < data.length; i++) {
        var cy = 142 + i * 27, d = data[i], bw = (d[1] - 55) * sc;
        els.push(TX(g, 60, cy + 5, d[0], { "font-size": 13, fill: C.sub }));
        els.push(S("rect", { x: x0, y: cy - 9, width: bw, height: 18, rx: 3, fill: d[2], opacity: 0 }, g));
        els.push(TX(g, x0 + bw + 10, cy + 5, d[1].toFixed(1), { "font-size": 13, "font-weight": 700, fill: C.ink }));
      }
      els.push(TX(g, 60, 372, "stylized-ImageNet training also helps: ResNet mCE 69.3 (Sec 5.2).", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 396, "ALP cuts Tiny ImageNet-P mFP / mT5D by 41% / 40% - yet fails as adversarial defense.", { "font-size": 12.5, fill: C.dim }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Seven years of architectural progress cut clean error from 43.5 to 23.9 and best mCE from 100.0 to 62.2 - yet ResNet-50's relative mCE stayed at 105.0 and even the best models hover near the baseline. The benchmarks outlived the models: ImageNet-C and ImageNet-P are still the standard robustness tests.",
    "The benchmark outlived the models: mCE is still the standard score.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 140, width: 840, height: 84, rx: 12, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 192, "clean wins stack up; corruption robustness lags: mCE 100.0 -> 62.2", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var stats = [
        ["62.2", "best mCE (ResNeXt-101)", C.teal],
        ["80.1", "its relative mCE", C.orange],
        ["58.0", "best mFR (ResNet-50)", C.blue]
      ];
      for (i = 0; i < stats.length; i++) {
        var cx = 60 + i * 290;
        els.push(S("rect", { x: cx, y: 256, width: 260, height: 104, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cx + 130, 306, stats[i][0], { "font-size": 34, "font-weight": 800, fill: stats[i][2], "text-anchor": "middle" }));
        els.push(TX(g, cx + 130, 336, stats[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 408, "ImageNet-C / ImageNet-P remain the standard robustness benchmarks today.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ImageNet-C: Robustness to Common Corruptions", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hendrycks & Dietterich (ICLR 2019): clean ImageNet accuracy hides fragile, unstable classifiers", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();