/* ICML 2024 "Unified Training of Universal Time Series Forecasting
 * Transformers" (Woo, Liu, Kumar, Xiong, Savarese, Sahoo - Salesforce AI
 * Research / SMU). Moirai: one masked-encoder Transformer pre-trained on
 * LOTSA (27.6B observations, 9 domains) forecasts any series zero-shot.
 * Multi patch size projections + any-variate attention + mixture head.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/moirai-icml2024.js"></script>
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — one model per dataset ============ */
  step("Deep learning for forecasting was a one-model-per-dataset game: every new series meant collecting data, tuning, and training again - zero transfer between datasets. A universal forecaster must instead handle (i) many sampling frequencies, (ii) an arbitrary number of variates, and (iii) very different distributions - and it needs a corpus far bigger than the ~1B observations existing open archives offered.",
    "Sec 1, Fig 1: the old paradigm vs universal forecasting",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "datasets" },
        { x: 530, c: C.orange, label: "models to train" },
        { x: 800, c: C.dim, label: "transfer between them" }
      ]);
      ctr.set(["N", "N", "0"]);

      /* left: dataset -> model pairs */
      var sets = ["minutely sensors", "hourly traffic", "yearly sales", "daily energy"];
      var i;
      els.push(TX(g, 24, 122, "Old paradigm: train per dataset", { "font-size": 15, "font-weight": 700, fill: C.red }));
      for (i = 0; i < sets.length; i++) {
        var y = 140 + i * 44;
        els.push(S("rect", { x: 24, y: y, width: 150, height: 32, rx: 6, fill: "none", stroke: C.line }, g));
        els.push(TX(g, 34, y + 21, sets[i], { "font-size": 13, fill: C.sub }));
        els.push.apply(els, ARW(g, 180, y + 16, 230, y + 16, C.red, false));
        els.push(S("rect", { x: 236, y: y, width: 120, height: 32, rx: 6, fill: "none", stroke: C.red, opacity: 0.8 }, g));
        els.push(TX(g, 246, y + 21, "own model", { "font-size": 13, fill: C.red }));
      }

      /* right: three challenges */
      els.push(TX(g, 420, 122, "Universal forecasting needs three fixes", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var ch = [
        ["i", "cross-frequency learning", "minutely vs yearly patterns clash (negative interference)", C.blue],
        ["ii", "any-variate forecasting", "arbitrary # variates, fixed embeddings cannot adapt", C.orange],
        ["iii", "varying distributions", "counts, skew, outliers - one parametric family is too rigid", C.teal]
      ];
      for (i = 0; i < ch.length; i++) {
        var cy = 140 + i * 62;
        els.push(S("circle", { cx: 436, cy: cy + 16, r: 14, fill: "none", stroke: ch[i][3] }, g));
        els.push(TX(g, 436, cy + 21, ch[i][0], { "font-size": 13, "font-weight": 700, fill: ch[i][3], "text-anchor": "middle" }));
        els.push(TX(g, 460, cy + 13, ch[i][1], { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, 460, cy + 33, ch[i][2], { "font-size": 13, fill: C.sub }));
      }

      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 2 — LOTSA corpus ============ */
  step("The fix for data starts with LOTSA: 27,646,462,733 open observations across nine domains - energy alone holds 59.2%. To stop one domain dominating, training samples sub-datasets proportionally but caps every share at epsilon = 0.001, then renormalizes. The ablation confirms diversity: training without LOTSA's breadth degrades normalized MAE from 0.655 to 0.809.",
    "Sec 3.2, Tables 2-3: LOTSA by domain and frequency",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "LOTSA observations" },
        { x: 530, c: C.blue, label: "domains" },
        { x: 800, c: C.orange, label: "sampling cap" }
      ]);
      ctr.set(["27.6B", "9", "0.001"]);

      els.push(TX(g, 24, 122, "LOTSA share of observations by domain (Table 2)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "Energy", v: 59.17 },
        { lab: "Transport", v: 17.73 },
        { lab: "Climate", v: 15.15 },
        { lab: "CloudOps", v: 5.49 },
        { lab: "other 5 domains", v: 2.46 }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 340, 165 + i * 40, 560, rows[i], 8.5, i === 0 ? C.blue : C.teal));
      }
      els.push(TX(g, 24, 385, "Sampling: p(Dk) prop. to size, but capped at eps = 0.001 before renormalizing", {
        "font-size": 14, fill: C.orange
      }));

      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) bars[j].set(e);
        }
      };
    });

  /* ============ scene 3 — any-variate architecture ============ */
  step("The architecture (Fig 2): instance-normalize, patchify with a patch size chosen by frequency (8 for slow, 64 for fast data), then FLATTEN all variates into one token sequence tagged with Time ID and variate ID. Any-variate attention scores = content + rotary time offset + two learned biases: u1 if same variate, u2 if different. Horizon patches become [mask]; the output head decodes them into a 4-component mixture distribution.",
    "Sec 3.1, Fig 2: patchify, flatten, attend, decode a mixture",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "max tokens per window" },
        { x: 530, c: C.orange, label: "max variates" },
        { x: 800, c: C.teal, label: "mixture components" }
      ]);
      ctr.set(["512", "128", "4"]);

      /* three variate rows -> flattened tokens */
      var names = ["variate 0", "variate 1", "variate 2"];
      var cols = [C.blue, C.orange, C.teal];
      var i, j;
      for (i = 0; i < 3; i++) {
        var y0 = 130 + i * 46;
        els.push(TX(g, 24, y0 + 24, names[i], { "font-size": 13, fill: cols[i] }));
        els.push(S("path", {
          d: "M90," + (y0 + 18) + " l20,-10 l20,16 l20,-12 l20,10 l20,-8 l20,12 l20,-14 l20,8",
          stroke: cols[i], "stroke-width": 1.6, fill: "none", opacity: 0.9
        }, g));
        for (j = 0; j < 3; j++) {
          els.push(S("rect", { x: 260 + j * 34, y: y0 + 4, width: 30, height: 26, rx: 4,
            fill: j === 2 ? "none" : cols[i], opacity: j === 2 ? 1 : 0.28,
            stroke: j === 2 ? cols[i] : "none", "stroke-dasharray": j === 2 ? "4 3" : "none" }, g));
          if (j === 2) els.push(TX(g, 275, y0 + 22, "[m]", { "font-size": 11, fill: cols[i], "text-anchor": "middle" }));
        }
      }
      els.push(TX(g, 260, 285, "patches: horizon = [mask]", { "font-size": 12.5, fill: C.dim }));

      /* flattened sequence + transformer */
      els.push.apply(els, ARW(g, 380, 178, 430, 178, C.sub, false));
      els.push(S("rect", { x: 436, y: 110, width: 250, height: 140, rx: 10, fill: "none", stroke: C.teal }, g));
      els.push(TX(g, 561, 138, "Transformer encoder", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 452, 166, "any-variate attention:", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 452, 188, "RoPE for time offset i-j", { "font-size": 13, fill: C.blue }));
      els.push(TX(g, 452, 208, "+ u1 (same variate) + u2 (other)", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 452, 232, "one flattened sequence", { "font-size": 12.5, fill: C.dim }));

      /* mixture head */
      els.push.apply(els, ARW(g, 686, 178, 736, 178, C.sub, false));
      els.push(S("rect", { x: 742, y: 120, width: 190, height: 120, rx: 10, fill: "none", stroke: C.orange }, g));
      els.push(TX(g, 837, 146, "mixture head", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      var comps = ["Student's t", "neg. binomial", "log-normal", "Normal (narrow)"];
      for (i = 0; i < 4; i++) {
        els.push(TX(g, 756, 172 + i * 20, "- " + comps[i], { "font-size": 12.5, fill: C.sub }));
      }

      els.push(TX(g, 24, 330, "Loss: maximize log p(future | mixture params) - one objective serves every dataset, frequency and variate count.", {
        "font-size": 14, fill: C.sub
      }));
      els.push(TX(g, 24, 358, "Task sampling: window <= 512, horizon in [0.15, 0.5] of window, # variates ~ BetaBinom(128, 2, 5).", {
        "font-size": 14, fill: C.sub
      }));

      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 4 — ablations (Table 7) ============ */
  step("Every design choice pays (Table 7, Monash normalized MAE, lower is better): the default MoiraiSmall scores 0.655. Fix the patch size and it degrades to 1.156; replace any-variate attention with learned embeddings and it slips to 0.904; drop LOTSA's diversity for 0.809; use a plain Student's t head for 0.740. Packing - 61% padding removed - is worth another 16% at constant compute.",
    "Sec 4.3, Table 7: ablations on the Monash benchmark",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "default MoiraiSmall" },
        { x: 530, c: C.red, label: "fixed patch size" },
        { x: 800, c: C.orange, label: "packing gain" }
      ]);
      ctr.set(["0.655", "1.156", "+16%"]);

      els.push(TX(g, 24, 122, "Normalized MAE (lower is better)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "default", v: 0.655, col: C.teal },
        { lab: "w/o multi patch size", v: 1.156, col: C.red },
        { lab: "w/o any-variate attn", v: 0.904, col: C.orange },
        { lab: "w/o LOTSA", v: 0.809, col: C.blue },
        { lab: "w/o mixture dist", v: 0.740, col: C.blue }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 420, 165 + i * 44, 500, { lab: rows[i].lab, v: rows[i].v, dis: rows[i].v.toFixed(3) }, 360, rows[i].col));
      }

      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) bars[j].set(e);
        }
      };
    });

  /* ============ scene 5 — headline: zero-shot beats full-shot ============ */
  step("Headline: on long-sequence forecasting (Table 6, ETTh1 MSE averaged over horizons 96/192/336/720), zero-shot MoiraiSmall reaches 0.400 - beating every full-shot baseline, best of which is FEDformer at 0.440 trained on the dataset. Probabilistically it is best or second-best on four of six held-out datasets (Table 5), e.g. Turkey Power CRPS 0.036, and accuracy keeps improving as context grows to 5120 (Fig 5).",
    "Tables 5-6 + Fig 5: a zero-shot model beating per-dataset training",
    function (g) {
      var els = [];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "MoiraiSmall, zero-shot" },
        { x: 530, c: C.blue, label: "best full-shot (FEDformer)" },
        { x: 800, c: C.orange, label: "pre-training data" }
      ]);
      ctr.set(["0.400", "0.440", "27.6B"]);

      els.push(TX(g, 240, 122, "ETTh1 MSE, avg over horizons {96, 192, 336, 720}", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var bars = [
        barRow(g, 330, 175, 460, { lab: "FEDformer (full-shot)", v: 0.440, dis: "0.440" }, 900, C.blue),
        barRow(g, 330, 225, 460, { lab: "MoiraiSmall (zero-shot)", v: 0.400, dis: "0.400" }, 900, C.teal)
      ];
      els.push(TX(g, 620, 268, "lower is better - zero-shot wins", {
        "font-size": 15, "font-weight": 800, fill: C.teal
      }));

      var facts = [
        "CRPS best/2nd on 4 of 6 held-out datasets; Turkey Power 0.036 (Table 5)",
        "Walmart + Istanbul Traffic: full-shot still ahead - hard to transfer",
        "Context 100 -> 5120 keeps improving MAE on ETTm1/Electricity/Weather (Fig 5)"
      ];
      var i;
      for (i = 0; i < facts.length; i++) {
        els.push(TX(g, 24, 316 + i * 30, facts[i], { "font-size": 14.5, fill: C.sub }));
      }

      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) bars[j].set(e);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Moirai: Universal Time Series Forecasting", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Woo et al. (ICML 2024) - one Transformer pre-trained on LOTSA (27.6B obs) forecasts any series zero-shot", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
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
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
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
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();