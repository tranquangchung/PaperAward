/* An investigation of deep neural networks for noise robust speech recognition
 * (Seltzer, Yu, Wang - ICASSP 2013).
 * A plain multi-condition DNN matches multi-pass GMM robustness pipelines on Aurora 4;
 * noise-aware training + dropout reach 12.4% average WER - best published then, one pass.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dnn-noise-robust-icassp2013.js"></script>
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

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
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

  /* ============ scene 1 — the noise problem ============ */
  step("Aurora 4: WSJ0 corrupted by six noises at 5-20 dB SNR, two microphones, channel distortion - 14 test sets. The GMM-HMM of 2012 averages 23.0% WER; the noisy-channel subset D alone is 31.9%.",
    "Noise + channel mismatch: the GMM-HMM's Achilles heel.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "GMM-HMM WER (%) on Aurora 4 subsets:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["A - clean", 12.5, C.blue],
        ["B - noisy", 18.3, C.orange],
        ["C - clean + channel", 20.5, C.orange],
        ["D - noisy + channel", 31.9, C.red]
      ];
      for (k = 0; k < 4; k++) {
        var y = 140 + k * 52;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 3 ? C.ink : C.sub, "font-weight": k === 3 ? 800 : 400 }));
        els.push(S("rect", { x: 300, y: y, width: rows[k][1] * 16, height: 26, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 312 + rows[k][1] * 16, y + 19, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 372, "robust ASR meant feature enhancement + VTS adaptation + multi-pass decoding.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 394, "Every piece of that stack existed to patch one model's fragility.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "Aurora 4 test subsets" },
        { x: 660, c: C.red, label: "GMM-HMM average WER" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["14", "23.0 %"]);
        }
      };
    });

  /* ============ scene 2 — the DNN is already robust ============ */
  step("Same task, no noise compensation at all: just train a DNN on multi-condition data. MFCC input 15.3%, log mel filterbanks 13.8% - versus 23.0% for the GMM. Robustness comes free from the data.",
    "No compensation, no extra passes: the multi-condition DNN is intrinsically robust.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Aurora 4 average WER, 1206 senones:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["GMM-HMM (MFCC)", 23.0, C.red],
        ["DNN-HMM (MFCC)", 15.3, C.orange],
        ["DNN-HMM (FBANK-24)", 13.8, C.teal]
      ];
      for (k = 0; k < 3; k++) {
        var y = 142 + k * 62;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 2 ? C.ink : C.sub, "font-weight": k === 2 ? 800 : 400 }));
        els.push(S("rect", { x: 320, y: y, width: rows[k][1] * 20, height: 30, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 332 + rows[k][1] * 20, y + 21, rows[k][1].toFixed(1) + " %", { "font-size": 16, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 356, "the GMM must model noise as extra mixture components;", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 378, "the DNN learns features invariant across conditions - extractor + classifier in one.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 400, "one decoding pass; GMM pipelines of the day needed two or more.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "DNN + filterbanks, single pass" },
        { x: 660, c: C.red, label: "GMM-HMM baseline" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["13.8 %", "23.0 %"]);
        }
      };
    });

  /* ============ scene 3 — how deep is deep enough? ============ */
  step("Depth matters until it hurts: WER falls 14.2 -> 13.8 -> 13.7 as hidden layers go 3 -> 5 -> 7, then rises to 13.9 at 9 layers - overfitting on 7137 utterances. More senones (3202) help modestly: 13.4%.",
    "7 x 2048 units, 3202 senones - the config used for every robustness experiment.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "average WER vs hidden layers (1206 senones):", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["3 layers", 14.2, C.sub],
        ["5 layers", 13.8, C.blue],
        ["7 layers", 13.7, C.teal],
        ["9 layers (overfits)", 13.9, C.red]
      ];
      for (k = 0; k < 4; k++) {
        var y = 142 + k * 56;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 2 ? C.ink : C.sub, "font-weight": k === 2 ? 800 : 400 }));
        els.push(S("rect", { x: 300, y: y, width: (rows[k][1] - 13) * 90, height: 26, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 312 + (rows[k][1] - 13) * 90, y + 19, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 378, "bars start at 13% to show the differences.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 400, "3202 senones instead of 1206: 13.6% (5 layers), 13.4% (7 layers).", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "best: 7 layers" },
        { x: 660, c: C.red, label: "9 layers: overfitting" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["13.7 %", "13.9 %"]);
        }
      };
    });

  /* ============ scene 4 — four robustness recipes ============ */
  step("On the 7-layer / 3202-senone DNN: feature enhancement HURTS (13.8 - it narrows training variety). Noise-aware training 13.1, dropout 12.9, and both together 12.4 - a 7.5% relative gain over prior art.",
    "Tell the net about the noise; randomize its practice. Both beat enhancement.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "average WER, 7 x 2048 DNN, 3202 senones:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["DNN baseline", 13.4, C.sub],
        ["+ feature enhancement", 13.8, C.red],
        ["+ noise-aware training", 13.1, C.blue],
        ["+ dropout (20%)", 12.9, C.blue],
        ["+ noise-aware + dropout", 12.4, C.teal]
      ];
      for (k = 0; k < 5; k++) {
        var y = 138 + k * 50;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 4 ? C.ink : C.sub, "font-weight": k === 4 ? 800 : 400 }));
        els.push(S("rect", { x: 330, y: y, width: (rows[k][1] - 12) * 80, height: 24, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 342 + (rows[k][1] - 12) * 80, y + 17, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 400, "enhancement helps clean sets (A 4.8) but hurts noisy ones - less variation to learn from.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "NAT + dropout" },
        { x: 660, c: C.red, label: "feature enhancement: worse" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["12.4 %", "13.8 %"]);
        }
      };
    });

  /* ============ scene 5 — the two mechanisms ============ */
  step("Noise-aware training: append a per-utterance noise estimate to the input so the DNN learns the nonlinear map y = x + log(1 + e^(n-x)) from data. Dropout: zero 20% of hidden units each minibatch; at test time scale all weights by 0.8 = average every subnet.",
    "One mechanism informs, the other randomizes - together they beat compensation.",
    function (g) {
      var els = [], k, j;
      /* left: noise-aware training */
      els.push(TX(g, 80, 128, "noise-aware training", { "font-size": 16, "font-weight": 800, fill: C.ink }));
      els.push(S("rect", { x: 80, y: 148, width: 200, height: 40, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 180, 173, "11-frame noisy window", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 80, y: 200, width: 200, height: 40, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 180, 225, "+ noise estimate n-hat", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 180, 244, 180, 268, C.teal, false));
      els.push(S("rect", { x: 100, y: 272, width: 160, height: 40, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 180, 297, "DNN 7 x 2048", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 80, 344, "n-hat = mean of first + last 10 frames", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 80, 366, "the net learns y = x + log(1 + e^(n-x))", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 80, 388, "instead of a VTS compensation formula.", { "font-size": 12, fill: C.dim }));
      /* right: dropout */
      els.push(TX(g, 520, 128, "dropout: randomized practice", { "font-size": 16, "font-weight": 800, fill: C.ink }));
      for (j = 0; j < 2; j++) {
        for (k = 0; k < 6; k++) {
          var dropped = (j === 0 && (k === 1 || k === 4));
          els.push(S("circle", {
            cx: 540 + k * 34, cy: 160 + j * 56, r: 11,
            fill: dropped ? "none" : C.blue, opacity: dropped ? 0 : 0.85,
            stroke: C.blue, "stroke-width": dropped ? 1.5 : 0,
            "stroke-dasharray": "3 3"
          }, g));
        }
      }
      for (k = 0; k < 6; k++) {
        els.push.apply(els, ARW(g, 540 + k * 34, 171, 540 + k * 34, 203, C.dim, true));
      }
      els.push(TX(g, 520, 300, "each minibatch: 20% of units zeroed", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 520, 322, "-> no neuron co-adapts to its neighbors", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 520, 344, "test time: scale all weights by 0.8", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 520, 366, "= averaging over every subnet seen", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 520, 388, "first word-recognition use of dropout ever.", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "noise estimate in the input" },
        { x: 660, c: C.teal, label: "units dropped per minibatch" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["13.1 % WER", "20 %"]);
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("Versus the 2013 state of the art: MPE-VAT 15.3, VAT+derivative kernels 14.8, VAT-Joint 13.4 - each needing 2+ decoding passes. The plain DNN ties VAT-Joint in ONE pass; DNN + noise-aware + dropout wins outright at 12.4.",
    "One pass, no compensation stack: 12.4% - best published Aurora 4 result.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Aurora 4 average WER vs published systems:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["MPE-VAT (2+ passes)", 15.3, C.red],
        ["VAT + derivative kernels", 14.8, C.red],
        ["VAT-Joint (2+ passes)", 13.4, C.red],
        ["DNN (FBANK, 7x2048)", 13.4, C.blue],
        ["DNN + NAT + dropout", 12.4, C.teal]
      ];
      for (k = 0; k < 5; k++) {
        var y = 138 + k * 50;
        els.push(TX(g, 80, y + 17, rows[k][0], { "font-size": 14, fill: k === 4 ? C.ink : C.sub, "font-weight": k === 4 ? 800 : 400 }));
        els.push(S("rect", { x: 330, y: y, width: (rows[k][1] - 11) * 70, height: 24, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 342 + (rows[k][1] - 11) * 70, y + 17, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 400, "bars start at 11%. The GMM pipelines spent extra passes on adaptation; the DNN spent nothing.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "DNN + NAT + dropout" },
        { x: 660, c: C.red, label: "7.5% relative gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["12.4 %", "7.5 % rel"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Noise-robust ASR, done by one DNN", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Seltzer, Yu, Wang (ICASSP 2013): noise-aware training meets dropout on Aurora 4 - 12.4% in a single pass", { "font-size": 16, fill: C.sub });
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