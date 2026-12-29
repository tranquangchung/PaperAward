/* Cross-language knowledge transfer using multilingual DNN with shared hidden layers
 * (Huang, Li, Yu, Deng, Gong - ICASSP 2013).
 * One shared trunk + per-language softmax heads: 3-5% rel WER cuts on all four
 * training languages, and 6-28% rel gains when the trunk is transferred to ENU/CHN.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/shl-mdnn-icassp2013.js"></script>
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

  /* ============ scene 1 — one trunk, many heads ============ */
  step("The SHL-MDNN: an input layer and 5 hidden layers of 2048 nodes shared by every language, while each language keeps its own softmax head over ~1.8k senones. A new language just stacks one more head on the frozen trunk.",
    "Shared trunk, private heads - one network, many languages.",
    function (g) {
      var els = [], k;
      /* input */
      els.push(S("rect", { x: 70, y: 200, width: 150, height: 64, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 145, 226, "11-frame MFCC", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 145, 246, "window (39-dim)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      /* shared trunk: 5 stacked layer bars */
      els.push(TX(g, 270, 128, "shared trunk  5 x 2048", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      for (k = 0; k < 5; k++) {
        els.push(S("rect", { x: 270, y: 142 + k * 22, width: 150, height: 16, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      els.push.apply(els, ARW(g, 222, 232, 264, 200, C.teal, false));
      /* four language heads */
      var langs = [["softmax: FRA", C.blue], ["softmax: DEU", C.orange], ["softmax: ESP", C.red], ["softmax: ITA", C.teal]];
      for (k = 0; k < 4; k++) {
        var y = 132 + k * 44;
        els.push(S("rect", { x: 490, y: y, width: 180, height: 32, rx: 6, fill: "#141b23", stroke: langs[k][1], opacity: 0 }, g));
        els.push(TX(g, 580, y + 21, langs[k][0], { "font-size": 14, "font-weight": 700, fill: langs[k][1], "text-anchor": "middle" }));
        els.push.apply(els, ARW(g, 424, 150 + k * 22, 486, y + 16, C.dim, false));
      }
      els.push(TX(g, 490, 320, "~1.8k senones per head,", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 490, 340, "each language's own GMM-HMM", { "font-size": 12, fill: C.dim }));
      /* new-language head */
      els.push(S("rect", { x: 490, y: 356, width: 180, height: 32, rx: 6, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 580, 377, "softmax: NEW language", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 350, 258, 486, 372, C.orange, true));
      els.push(TX(g, 70, 380, "freeze trunk,", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 70, 398, "train only the head", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "shared hidden layers" },
        { x: 660, c: C.blue, label: "languages, one model" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1 trunk", "4 + 1"]);
        }
      };
    });

  /* ============ scene 2 — joint training beats monolingual (Table 1) ============ */
  step("Pool 138h French + 195h German + 63h Spanish + 63h Italian and train jointly: every language beats its monolingual DNN - 28.1 to 27.1, 24.0 to 22.7, 30.6 to 29.4, 24.3 to 23.5 WER. Same epochs, same shuffling: pure cross-language knowledge.",
    "3-5% relative WER cuts - for all four training languages.",
    function (g) {
      var els = [], k, j;
      els.push(TX(g, 80, 120, "WER (%) - monolingual DNN vs SHL-MDNN:", { "font-size": 14, fill: C.sub }));
      var rows = [["FRA", 28.1, 27.1], ["DEU", 24.0, 22.7], ["ESP", 30.6, 29.4], ["ITA", 24.3, 23.5]];
      for (k = 0; k < 4; k++) {
        var y0 = 134 + k * 60;
        els.push(TX(g, 80, y0 + 20, rows[k][0], { "font-size": 14, "font-weight": 800, fill: C.ink }));
        els.push(S("rect", { x: 250, y: y0, width: (rows[k][1] - 20) * 28, height: 20, rx: 3, fill: C.dim, opacity: 0 }, g));
        els.push(TX(g, 262 + (rows[k][1] - 20) * 28, y0 + 15, rows[k][1].toFixed(1), { "font-size": 13, fill: C.sub }));
        els.push(S("rect", { x: 250, y: y0 + 24, width: (rows[k][2] - 20) * 28, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g));
        els.push(TX(g, 262 + (rows[k][2] - 20) * 28, y0 + 39, rows[k][2].toFixed(1), { "font-size": 13, "font-weight": 800, fill: C.teal }));
      }
      els.push(TX(g, 700, 148, "gray = monolingual", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 700, 168, "teal = SHL-MDNN", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 80, 380, "bars start at 20%; gains 3.6 / 5.4 / 3.9 / 3.3% relative - even 100+ hr languages improve.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "rel WER cut, all 4 languages" },
        { x: 660, c: C.blue, label: "languages improved: 4 / 4" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3.6-5.4 %", "4 / 4"]);
        }
      };
    });
  /* ============ scene 3 — what transfers (Table 2) ============ */
  step("On 9 hours of American English the baseline DNN gets 30.9% WER. Retraining the whole French DNN on English data barely helps (30.6%). Freezing just the hidden layers and training a new English softmax reaches 27.3% - and the multilingual trunk pushes it to 25.3%.",
    "What transfers is the feature transformation - not the classifier.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "WER (%) on 9-hour English (ENU), 18k-word test set:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["baseline DNN (9-hr ENU)", 30.9, C.red],
        ["FRA hidden layers + train ALL layers", 30.6, C.orange],
        ["FRA hidden layers + train softmax", 27.3, C.blue],
        ["SHL-MDNN trunk + train softmax", 25.3, C.teal]
      ];
      for (k = 0; k < 4; k++) {
        var y = 142 + k * 52;
        els.push(TX(g, 80, y + 17, rows[k][0], { "font-size": 13, fill: k === 3 ? C.ink : C.sub, "font-weight": k === 3 ? 800 : 400 }));
        els.push(S("rect", { x: 400, y: y, width: rows[k][1] * 12, height: 24, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 412 + rows[k][1] * 12, y + 17, rows[k][1].toFixed(1) + " %", { "font-size": 14, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 366, "full retraining on 9 hours cannot beat the frozen trunk: too little data to reshape deep layers.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 388, "the trunk already encodes phonetic features English shares with French.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "9-hr ENU with SHL trunk" },
        { x: 660, c: C.red, label: "4.6 pts absolute vs baseline" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["25.3 %", "18.1 % rel"]);
        }
      };
    });

  /* ============ scene 4 — how much target data? (Table 3) ============ */
  step("The strategy depends on target data volume. With 3-9 hours of English, train only the new head (28.0 / 25.3%). With 36 hours, also adapting all layers wins: 21.6% vs 22.4%. Baselines without transfer: 38.9 / 30.9 / 23.0.",
    "Little data: head only. Plenty of data: adapt everything.",
    function (g) {
      var els = [], k, j;
      els.push(TX(g, 80, 116, "ENU WER (%) as training data grows:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 660, 116, "red=base  blue=head  teal=all", { "font-size": 12, fill: C.dim }));
      var groups = [
        ["3 h", [38.9, 28.0, 33.4]],
        ["9 h", [30.9, 25.3, 28.9]],
        ["36 h", [23.0, 22.4, 21.6]]
      ];
      var cols = [C.red, C.blue, C.teal];
      for (k = 0; k < 3; k++) {
        var y0 = 132 + k * 78;
        els.push(TX(g, 80, y0 + 22, groups[k][0] + " ENU", { "font-size": 14, "font-weight": 800, fill: C.ink }));
        for (j = 0; j < 3; j++) {
          var v = groups[k][1][j], y = y0 + j * 22;
          els.push(S("rect", { x: 280, y: y, width: (v - 20) * 22, height: 17, rx: 3, fill: cols[j], opacity: 0 }, g));
          els.push(TX(g, 292 + (v - 20) * 22, y + 13, v.toFixed(1), { "font-size": 12, "font-weight": 700, fill: cols[j] }));
        }
      }
      els.push(TX(g, 80, 378, "bars start at 20%. Best relative cuts: 28.0% (3 h), 18.1% (9 h), 6.1% (36 h).", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 398, "scarce data overfits deep layers - so freeze the trunk and fit the cheap head.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "best cut with 3-hr ENU" },
        { x: 660, c: C.teal, label: "36-hr ENU, all layers tuned" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["28.0 %", "21.6 %"]);
        }
      };
    });
  /* ============ scene 5 — across language families (Table 4) ============ */
  step("Mandarin Chinese is not one of the four training languages - and still benefits at every data size: CER 45.1 to 35.6 (3 h), 40.3 to 33.9 (9 h), 31.7 to 28.4 (36 h), 29.0 to 26.6 (139 h). The 36-hour transfer result beats the 139-hour baseline.",
    "36 h of Chinese + transfer beats 139 h of Chinese alone.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 118, "Chinese CER (%) - baseline vs transferred trunk:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 700, 118, "gray=base  teal=+transfer", { "font-size": 12, fill: C.dim }));
      var rows = [["3 h", 45.1, 35.6], ["9 h", 40.3, 33.9], ["36 h", 31.7, 28.4], ["139 h", 29.0, 26.6]];
      for (k = 0; k < 4; k++) {
        var y0 = 134 + k * 56;
        els.push(TX(g, 80, y0 + 18, rows[k][0] + " CHN", { "font-size": 13, "font-weight": 800, fill: C.ink }));
        els.push(S("rect", { x: 260, y: y0, width: rows[k][1] * 8, height: 18, rx: 3, fill: C.dim, opacity: 0 }, g));
        els.push(TX(g, 272 + rows[k][1] * 8, y0 + 13, rows[k][1].toFixed(1), { "font-size": 12, fill: C.sub }));
        els.push(S("rect", { x: 260, y: y0 + 21, width: rows[k][2] * 8, height: 18, rx: 3, fill: C.teal, opacity: 0 }, g));
        els.push(TX(g, 272 + rows[k][2] * 8, y0 + 34, rows[k][2].toFixed(1), { "font-size": 12, "font-weight": 800, fill: C.teal }));
      }
      els.push(TX(g, 80, 372, "relative CER cuts: 21.1 / 15.9 / 10.4 / 8.3% - over 100 hours of transcription saved at 36 h.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 394, "kinship between source and target language stops mattering when the net is strong enough.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "rel CER cut, 3-hr Chinese" },
        { x: 660, c: C.orange, label: "transcription hours saved" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["21.1 %", "100+ h"]);
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("Best relative error reduction at every setting: 28.0% (3-hr English) down to 6.1% (36-hr English); Chinese still gains 8.3% with 139 hours. One catch from Table 5: the trunk must be supervised - without labels, head-only adaptation collapses to 38.7%.",
    "A universal acoustic trunk: labels make it, every language profits.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 118, "best relative error reduction from the transferred trunk:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["ENU 3 h", 28.0, C.blue],
        ["ENU 9 h", 18.1, C.blue],
        ["ENU 36 h", 6.1, C.blue],
        ["CHN 3 h", 21.1, C.orange],
        ["CHN 9 h", 15.9, C.orange],
        ["CHN 36 h", 10.4, C.orange],
        ["CHN 139 h", 8.3, C.orange]
      ];
      for (k = 0; k < 7; k++) {
        var y = 130 + k * 36;
        els.push(TX(g, 80, y + 16, rows[k][0], { "font-size": 13, fill: C.sub }));
        els.push(S("rect", { x: 240, y: y, width: rows[k][1] * 16, height: 24, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 252 + rows[k][1] * 16, y + 17, rows[k][1].toFixed(1) + " %", { "font-size": 14, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 390, "blue = English (WER), orange = Chinese (CER). no-label ablation: 38.7% vs 25.3% - supervised data builds the features.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "max relative reduction" },
        { x: 660, c: C.orange, label: "still winning at 139-hr Chinese" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["28.0 %", "8.3 %"]);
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
    TX(svg, 40, 54, "One trunk, many languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Huang et al. (ICASSP 2013): shared DNN trunk, per-language heads - up to 28% rel error cuts", { "font-size": 16, fill: C.sub });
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