/* MQA: Fast Transformer Decoding — One Write-Head is All You Need
 * (Noam Shazeer, Google, arXiv 2019).
 * Multi-query attention: all heads keep their own queries but share ONE
 * set of keys and values, shrinking the KV cache h-fold and making
 * incremental decoding ~12x faster with near-identical quality.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mqa-arxiv2019.js"></script>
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* small filled dot used for heads / query markers */
  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — incremental decoding is memory-bound ============ */
  step("In multi-head attention, every decoding step re-reads the K/V cache of all h heads. Arithmetic is cheap; memory traffic is the bottleneck.",
    "One decoding step in standard multi-head attention (h = 8).",
    function (g) {
      var els = [], i, k;
      els.push(TX(g, 80, 122, "Standard MHA, incremental decoding:", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 134, width: 392, height: 132, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < 8; i++) {
        var x0 = 96 + i * 46;
        els.push(S("rect", { x: x0, y: 152, width: 38, height: 84, rx: 5, fill: "#1a2330", stroke: C.line }, g));
        els.push(TX(g, x0 + 19, 176, "K", { "font-size": 13, "text-anchor": "middle", fill: C.blue }));
        els.push(TX(g, x0 + 19, 200, "-", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
        els.push(TX(g, x0 + 19, 222, "V", { "font-size": 13, "text-anchor": "middle", fill: C.teal }));
        els.push(TX(g, x0 + 19, 256, "h" + (i + 1), { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      }
      for (i = 0; i < 8; i++) els.push.apply(els, ARW(g, 480, 170 + i * 12, 540, 210 + i * 4, C.red, true));
      els.push(S("rect", { x: 540, y: 186, width: 340, height: 150, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 560, 216, "chip memory (TPUv2)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 560, 244, "re-read: h x n x d K/V floats", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 560, 268, "ops: THETA(bnd^2)  -  cheap", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 560, 292, "cache read: THETA(bn^2d + nd^2)", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 560, 316, "bound when n ~ d or batch ~ 1", { "font-size": 14, fill: C.orange }));
      els.push(TX(g, 80, 330, "Each head stores its own K and V for every previous token, so one query token drags the whole cache through memory.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 362, "Measured (Table 2, batch 1024, seq 128): decoding costs 46 us per token - about 27x the encoder.", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the trick: share one write-head ============ */
  step("MQA keeps all h query heads but deletes the head dimension from keys and values: one shared K/V cache that every head reads.",
    "Multi-query attention: h reads, one write.",
    function (g) {
      var els = [], i, k;
      for (i = 0; i < 8; i++) {
        var x0 = 130 + i * 52;
        els.push(DOT(g, x0, 150, 12, C.blue, false));
        els.push(TX(g, x0, 130, "q" + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.blue }));
      }
      els.push(TX(g, 40, 155, "queries:", { "font-size": 13, fill: C.dim }));
      for (i = 0; i < 8; i++) els.push.apply(els, ARW(g, 130 + i * 52, 168, 400, 268, C.teal, i !== 0));
      els.push(S("rect", { x: 290, y: 272, width: 220, height: 64, rx: 8, fill: "#1a2330", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 400, 300, "shared K/V cache", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 400, 322, "1 head, n x d floats", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      els.push(S("rect", { x: 580, y: 130, width: 300, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 600, 160, "What changes:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 600, 188, "P_q, P_o  -  still h heads", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 600, 212, "P_k, P_v  -  ONE head now", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 600, 240, "cache:  h x n x d  ->  n x d", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 600, 264, "logits: h separate matmuls (same)", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 380, "Every head still gets its own query - only the write side (keys/values) is shared across heads.", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });
  /* ============ scene 3 — the code change: delete the heads index ============ */
  step("The whole change is deleting the heads dimension h from the K and V einsums. Query and output projections stay per-head.",
    "TensorFlow einsum snippets from the paper (incremental decoding).",
    function (g) {
      var els = [], mono = { "font-family": "ui-monospace,Menlo,Consolas,monospace", "font-size": 13 };
      var mha = [
        "q = einsum(\"bd,hdk->bhk\", x, P_q)",
        "K = einsum(\"bd,hdk->bhk\", M, P_k)",
        "V = einsum(\"bd,hdv->bhv\", M, P_v)",
        "logits = einsum(\"bhk,bhmk->bhm\", q, K)",
        "o = einsum(\"bhm,bhmv->bhv\", w, V)"
      ];
      var mqa = [
        "q = einsum(\"bd,hdk->bhk\", x, P_q)",
        "K = einsum(\"bd,dk->bk\", M, P_k)",
        "V = einsum(\"bd,dv->bv\", M, P_v)",
        "logits = einsum(\"bhk,bmk->bhm\", q, K)",
        "o = einsum(\"bhm,bmv->bhv\", w, V)"
      ];
      var i;
      els.push(TX(g, 80, 126, "MHA (before):", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(S("rect", { x: 80, y: 138, width: 400, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < mha.length; i++) {
        var col = (i === 1 || i === 2) ? C.red : C.sub;
        els.push(TX(g, 96, 166 + i * 25, mha[i], mono));
        els[els.length - 1].setAttribute("fill", col);
      }
      els.push(TX(g, 520, 126, "MQA (after):", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 520, y: 138, width: 400, height: 150, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      for (i = 0; i < mqa.length; i++) {
        var col2 = (i === 1 || i === 2) ? C.teal : C.sub;
        els.push(TX(g, 536, 166 + i * 25, mqa[i], mono));
        els[els.length - 1].setAttribute("fill", col2);
      }
      els.push(TX(g, 536, 312, "<- h deleted from the K/V lines", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 80, 330, "That is the entire edit: K and V lose their head index, so the cache holds one n x d matrix per layer.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 362, "The 1/sqrt(k) scaling is folded into P_q and P_k; P_q and P_o projections are untouched.", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 4 — memory-ratio win (counter) ============ */
  step("Per decoding step the KV cache read shrinks h-fold. The paper's ratio analysis: the n/d term becomes n/(dh) - an h-fold reduction.",
    "Batched/incremental memory ratios from the paper (n = context, d = width, h = heads, b = batch).",
    function (g) {
      var els = [], i;
      els.push(TX(g, 80, 126, "KV cache read per decoding step:", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 120, 170, "MHA: h blocks of n x d", { "font-size": 13, fill: C.red }));
      els.push(S("rect", { x: 120, y: 180, width: 600, height: 30, rx: 5, fill: C.red, opacity: 0.85 }, g));
      for (i = 1; i < 8; i++) els.push(S("line", { x1: 120 + i * 75, y1: 180, x2: 120 + i * 75, y2: 210, stroke: C.bg, "stroke-width": 2 }, g));
      els.push(TX(g, 120, 254, "MQA: 1 block", { "font-size": 13, fill: C.teal }));
      els.push(S("rect", { x: 120, y: 264, width: 75, height: 30, rx: 5, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 215, 285, "-> 1/h of the traffic", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 80, 340, "Ops stay THETA(bnd^2); memory ratio drops from THETA(n/d + 1/b) to THETA(1/d + n/(dh) + 1/b).", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 372, "With h = 8 the dominant n/d term is 8x smaller - the paper: \"reduced the offensive n/d by a factor of h\".", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 190, c: C.red, label: "cache blocks read per step (MHA)" },
        { x: 480, c: C.teal, label: "cache blocks read per step (MQA)" },
        { x: 770, c: C.orange, label: "shrink factor (h = 8 heads)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["8", "1", Math.max(1, Math.round(1 + 7 * e)) + "x"]);
        }
      };
    });

  /* ============ scene 5 — measured speedup (Table 2, counters) ============ */
  step("On TPUv2 (batch 1024, seq 128): decoding drops from 46 to 3.8 us per token - about 12x faster - while training stays put.",
    "Amortized microseconds per output token, Table 2 of the paper.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 80, 126, "Inference, batch 1024 sequences:", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 120, 176, "MHA   46 us/token", { "font-size": 14, fill: C.red, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      els.push(S("rect", { x: 120, y: 186, width: 560, height: 26, rx: 5, fill: C.red, opacity: 0 }, g));
      els.push(TX(g, 120, 246, "MQA    3.8 us/token", { "font-size": 14, fill: C.teal, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      els.push(S("rect", { x: 120, y: 256, width: 47, height: 26, rx: 5, fill: C.teal, opacity: 0 }, g));
      els.push.apply(els, ARW(g, 700, 199, 700, 250, C.orange, true));
      els.push(TX(g, 716, 230, "~12x", { "font-size": 18, "font-weight": 800, fill: C.orange }));
      els.push(TX(g, 80, 330, "Beam-4 decoding: 203 -> 32 us/token. Training is unchanged: 13.2 -> 13.0 us/token.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 362, "MQA widens d_ff (4096 -> 5440) so both models have ~211M parameters.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "decode us/token (MHA, Table 2)" },
        { x: 480, c: C.teal, label: "decode us/token (MQA, Table 2)" },
        { x: 760, c: C.orange, label: "decode speedup" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, v = 46 - (46 - 3.8) * e;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["46", v >= 10 ? v.toFixed(0) : v.toFixed(1), Math.max(1, Math.round(1 + 11 * e)) + "x"]);
        }
      };
    });

  /* ============ scene 6 — headline: near-parity quality, 12x faster ============ */
  step("Quality is near-identical: BLEU 28.4 -> 28.5 on WMT14 EN-DE and PPL 29.9 -> 30.2 on Billion Word, with parameters matched.",
    "Tables 1 and 3 of the paper - the cost of MQA is a fraction of a BLEU point.",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 160, "One write-head is all you need.", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 480, 200, "Same quality, ~12x faster decoding, unchanged training.", { "font-size": 17, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 80, 260, "WMT14 EN-DE, 211M params:      PPL dev 1.424 -> 1.439   BLEU test 28.4 -> 28.5 (beam-4)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 292, "Billion Word, 192M params:      PPL dev 29.9 -> 30.2", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 340, "Later work (GQA) splits the difference: groups of heads share K/V.", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 80, 372, "MQA is now standard in production LLM inference stacks for exactly this reason.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "BLEU test, WMT14 (MHA 28.4)" },
        { x: 680, c: C.orange, label: "per-word PPL, Billion Word (MHA 29.9)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(28.4 + 0.1 * e).toFixed(1), (29.9 + 0.3 * e).toFixed(1)]);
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
    TX(svg, 40, 54, "MQA: one write-head is all you need", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shazeer (Google, 2019): share keys and values across heads -> ~12x faster decoding", { "font-size": 17, fill: C.sub });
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
