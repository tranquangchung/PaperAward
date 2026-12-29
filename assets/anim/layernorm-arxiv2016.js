/* Layer Normalization (arXiv 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/layernorm-arxiv2016.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: where batch statistics break ---------- */
  step("Batch normalization estimates one mean and one variance per unit, pooled across the whole mini-batch. Recurrent nets break this: every timestep would need its own batch statistics, a test sequence longer than any training sequence leaves them undefined, and at batch size 1 they vanish. Layer normalization sidesteps all of it by pooling across the units of one layer inside a single training case.",
    "Batch stats break on variable-length sequences and tiny batches",
    function (g) {
      var i, r, c;
      panel(g, 40, 110, 430, 320, "Batch norm: stats across the batch", C.orange);
      for (r = 0; r < 5; r++) for (c = 0; c < 5; c++) {
        S("rect", { x: 90 + c * 44, y: 160 + r * 30, width: 36, height: 22, rx: 4,
          fill: c === 0 ? C.orange : C.line, opacity: c === 0 ? 0.75 : 0.9 }, g);
      }
      arrow(g, 72, 155, 72, 305, C.orange);
      TX(g, 100, 330, "units (columns) x cases (rows)", { "font-size": 12, fill: C.dim });
      var bn = [
        "one mu, sigma per unit, pooled over cases",
        "RNN: would need stats at every timestep",
        "test sequence longer than train: undefined",
        "batch size 1: statistics vanish"
      ];
      var bnTx = [];
      for (i = 0; i < bn.length; i++) {
        bnTx.push(TX(g, 90, 355 + i * 19, bn[i], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      panel(g, 490, 110, 430, 320, "Layer norm: stats within one case", C.teal);
      for (c = 0; c < 8; c++) {
        S("rect", { x: 520 + c * 46, y: 170, width: 38, height: 44, rx: 5, fill: C.teal, opacity: 0.75 }, g);
      }
      arrow(g, 512, 152, 896, 152, C.teal);
      TX(g, 520, 245, "one training case: 8 units of one layer", { "font-size": 12, fill: C.dim });
      var ln = [
        "one mu, sigma per case, per layer",
        "works at batch size 1",
        "identical computation at train and test",
        "no running averages needed"
      ];
      var lnTx = [];
      for (i = 0; i < ln.length; i++) {
        lnTx.push(TX(g, 520, 285 + i * 19, ln[i], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (i = 0; i < bnTx.length; i++) bnTx[i].setAttribute("opacity", ease(clamp(t * 2 - 0.5 - i * 0.15, 0, 1)));
          for (i = 0; i < lnTx.length; i++) lnTx[i].setAttribute("opacity", ease(clamp(t * 2 - 0.7 - i * 0.15, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: the operation on one case ---------- */
  step("The whole method in one toy layer with four units. Summed inputs a = (2, 4, 6, 8) give mu = 5 and sigma about 2.24 from these four numbers alone - no other training case is consulted. After subtracting mu, dividing by sigma and applying learned gain and bias, the normalized vector is (-1.34, -0.45, 0.45, 1.34).",
    "One case, one layer: mu and sigma come from the H summed inputs",
    function (g) {
      panel(g, 40, 110, 880, 320, "A toy layer: summed inputs a = (2, 4, 6, 8)", C.blue);
      var vals = [2, 4, 6, 8], i;
      var els = [];
      for (i = 0; i < 4; i++) {
        var x = 160 + i * 120, h = vals[i] * 16;
        els.push(S("rect", { x: x, y: 380, width: 64, height: 0, rx: 5, fill: C.blue, opacity: 0.85 }, g));
        TX(g, x + 32, 402, "a" + (i + 1) + " = " + vals[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var muLine = S("line", { x1: 130, y1: 300, x2: 660, y2: 300, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var muTx = TX(g, 668, 305, "mu = 5", { "font-size": 15, fill: C.orange, opacity: 0 });
      var sTx = TX(g, 668, 327, "sigma about 2.24", { "font-size": 15, fill: C.orange, opacity: 0 });
      var fTx = TX(g, 160, 200, "h = f( g / sigma * (a - mu) + b )", { "font-size": 19, fill: C.ink, "font-weight": 700, opacity: 0 });
      var nTx = TX(g, 160, 232, "normalized: (-1.34, -0.45, 0.45, 1.34)", { "font-size": 15, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var e = ease(clamp(t * 2.2 - i * 0.12, 0, 1));
            els[i].setAttribute("height", vals[i] * 16 * e);
            els[i].setAttribute("y", 380 - vals[i] * 16 * e);
          }
          var e2 = ease(clamp(t * 2 - 0.5, 0, 1));
          muLine.setAttribute("opacity", e2); muTx.setAttribute("opacity", e2); sTx.setAttribute("opacity", e2);
          var e3 = ease(clamp(t * 2 - 0.9, 0, 1));
          fTx.setAttribute("opacity", e3); nTx.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: layer norm inside an RNN ---------- */
  step("In a recurrent layer the summed inputs at timestep t are normalized with statistics computed at t alone, exactly as in the feed-forward case. A single gain and bias pair is shared across all timesteps, so nothing in the layer depends on the batch or on the sequence length - which is precisely what batch normalization cannot offer for text.",
    "Per-timestep statistics, one shared gain and bias across timesteps",
    function (g) {
      panel(g, 40, 110, 880, 320, "Layer-norm RNN: fresh statistics at every timestep", C.teal);
      var i, els = [], ar = [];
      for (i = 0; i < 4; i++) {
        var x = 110 + i * 195;
        var gr = S("g", { opacity: 0 }, g);
        box(gr, x, 155, 150, 86, "", C.blue, 14);
        TX(gr, x + 75, 183, "timestep t = " + (i + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(gr, x + 75, 208, "mu, sigma from step t", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(gr, x + 75, 227, "over this layer's units", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        els.push(gr);
        ar.push(arrow(g, x + 75, 245, x + 75, 316, C.dim));
      }
      box(g, 250, 320, 460, 48, "shared gain g and bias b, then nonlinearity f", C.teal, 14.5);
      var note = TX(g, 110, 405, "BN-RNN would need batch statistics at every timestep - undefined beyond training lengths", { "font-size": 13.5, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", ease(clamp(t * 2.4 - i * 0.25, 0, 1)));
            ar[i].setAttribute("opacity", ease(clamp(t * 2.4 - 0.5 - i * 0.25, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
        }
      };
    });
  /* ---------- scene 4: MSCOCO retrieval, Table 2 ---------- */
  step("On MSCOCO image-sentence retrieval, layer normalization wins on every column of the authors' re-implementation of order-embeddings: caption R@1 rises from 46.6 to 48.5, image R@1 from 37.8 to 38.9, mean ranks improve from 5.2 to 5.1 (caption) and 7.9 to 7.6 (image), and - most visibly - the best validation model is reached in 60% of the baseline iterations.",
    "OE+LN beats OE on every MSCOCO retrieval column of Table 2",
    function (g) {
      panel(g, 40, 110, 880, 320, "MSCOCO retrieval (Table 2): OE vs OE + LN", C.blue);
      var groups = [
        { n: "Cap R@1", v: [46.6, 48.5] },
        { n: "Cap R@10", v: [89.1, 89.8] },
        { n: "Img R@1", v: [37.8, 38.9] },
        { n: "Img R@10", v: [85.7, 86.3] }
      ];
      var els = [], i, k;
      for (i = 0; i < groups.length; i++) {
        var x0 = 120 + i * 200;
        for (k = 0; k < 2; k++) {
          var x = x0 + k * 62, h = groups[i].v[k] / 90 * 200;
          var col = k === 0 ? C.dim : C.teal;
          els.push({
            r: S("rect", { x: x, y: 380, width: 48, height: 0, rx: 5, fill: col, opacity: k === 0 ? 0.7 : 0.9 }, g),
            vt: TX(g, x + 24, 372, groups[i].v[k].toFixed(1), { "font-size": 13, fill: col, "text-anchor": "middle", opacity: 0 }),
            h: h
          });
        }
        TX(g, x0 + 55, 402, groups[i].n, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 668, 140, "gray = OE   teal = OE + LN", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.07, 0, 1));
            els[i].r.setAttribute("height", els[i].h * e);
            els[i].r.setAttribute("y", 380 - els[i].h * e);
            els[i].vt.setAttribute("y", 372 - els[i].h * e);
            els[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 5: DRAW converges faster ---------- */
  step("DRAW, the variational recurrent image generator, shows the same pattern on binarized MNIST: layer normalization cuts the epochs needed to reach a given test negative log likelihood roughly in half. After 200 epochs the bound is 82.09 nats with layer normalization versus 82.36 for the baseline - a smaller gap than the speed gap, but the same direction.",
    "DRAW reaches 82.09 nats in about half the epochs of baseline",
    function (g) {
      panel(g, 40, 110, 880, 320, "DRAW: test negative log likelihood (Figure 4)", C.red);
      function X(e) { return 100 + e * 3.8; }
      function Y(n) { return 400 - (n - 80) * 5.333; }
      var base = [[0, 120], [50, 95], [100, 88], [150, 84.5], [200, 82.36]];
      var ln = [[0, 120], [25, 100], [50, 88], [75, 84], [100, 82.5], [150, 82.15], [200, 82.09]];
      S("line", { x1: 100, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 160, x2: 100, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [90, 100, 110, 120];
      for (var i = 0; i < ticks.length; i++) {
        TX(g, 92, Y(ticks[i]) + 4, String(ticks[i]), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 100, 420, "0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 420, "100", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 860, 420, "200 epochs", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      function pts(curve) {
        var s = "";
        for (var i = 0; i < curve.length; i++) s += X(curve[i][0]) + "," + Y(curve[i][1]) + " ";
        return s;
      }
      var pb = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var pl = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      S("line", { x1: 580, y1: 150, x2: 612, y2: 150, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 620, 155, "baseline - 82.36 nats @ 200", { "font-size": 13, fill: C.teal });
      S("line", { x1: 580, y1: 174, x2: 612, y2: 174, stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 620, 179, "layer norm - 82.09 nats @ 200", { "font-size": 13, fill: C.red });
      return {
        update: function (t) {
          function slice(curve, frac) {
            var n = Math.max(2, Math.round(curve.length * frac)), s = "";
            for (var i = 0; i < n; i++) s += X(curve[i][0]) + "," + Y(curve[i][1]) + " ";
            return s;
          }
          pb.setAttribute("points", slice(base, clamp(t * 1.4, 0, 1)));
          pl.setAttribute("points", slice(ln, clamp(t * 1.4, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The paper's verdict across six recurrent-network tasks: layer normalization is faster everywhere, usually better, always batch-independent - with one honest exception, convolutional nets, where batch normalization still wins because units near image boundaries have very different statistics.",
    "Faster convergence, better scores — except on ConvNets",
    function (g) {
      panel(g, 40, 110, 880, 200, "What the numbers say", C.teal);
      var lines = [
        "MSCOCO retrieval: best validation model in 60% of baseline iterations",
        "OE+LN caption R@1 48.5 vs 46.6; image R@1 38.9 vs 37.8 (Table 2)",
        "DRAW MNIST: 82.09 vs 82.36 nats after 200 epochs (Figure 4)",
        "ConvNets: batch normalization still outperforms - an honest negative"
      ];
      for (var i = 0; i < lines.length; i++) {
        TX(g, 70, 165 + i * 36, lines[i], { "font-size": 16, fill: i === 3 ? C.orange : C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "of baseline iterations to best val." },
        { x: 480, c: C.blue, label: "OE+LN caption R@1 (vs 46.6)" },
        { x: 760, c: C.red, label: "DRAW bound, nats (vs 82.36)" }
      ]);
      ctr.hide(0);
      return {
        update: function (t) {
          if (t > 0.5) { ctr.hide(1); ctr.set(["60%", "48.5", "82.09"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Layer Normalization: across units, not the batch", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mean and std per layer, per case: faster recurrent training at any batch size, identical at train and test", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();