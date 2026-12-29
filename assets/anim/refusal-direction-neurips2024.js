/* Neural Tangent Kernel (NeurIPS 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ntk-neurips2018.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("Two averages, one vector",
    "128 harmful vs 128 harmless prompts: the mean activations differ by one direction",
    function (g) {
      var rnd = mulberry32(7);
      S("rect", { x: 70, y: 116, width: 400, height: 340, rx: 10, fill: C.line, "fill-opacity": 0.25 }, g);
      TX(g, 270, 140, "residual stream, last token", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      function cluster(cx, cy, col, n) {
        for (var k = 0; k < n; k++) {
          var a = rnd() * Math.PI * 2, dd = 16 + rnd() * 60;
          S("circle", { cx: (cx + dd * Math.cos(a)).toFixed(1), cy: (cy + dd * Math.sin(a) * 0.65).toFixed(1), r: 3.2, fill: col, "fill-opacity": 0.7 }, g);
        }
      }
      cluster(365, 375, C.red, 26);
      cluster(185, 225, C.teal, 26);
      TX(g, 425, 305, "harmful", { "font-size": 13, fill: C.red });
      TX(g, 118, 320, "harmless", { "font-size": 13, fill: C.teal });
      var mu = S("circle", { cx: 365, cy: 375, r: 1, fill: "#ffffff" }, g);
      var nu = S("circle", { cx: 185, cy: 225, r: 1, fill: "#ffffff" }, g);
      var muTx = TX(g, 385, 396, "mu (harmful mean)", { "font-size": 12, fill: C.ink, opacity: 0 });
      var nuTx = TX(g, 150, 205, "nu (harmless mean)", { "font-size": 12, fill: C.ink, opacity: 0 });
      var arr = S("line", { x1: 185, y1: 225, x2: 185, y2: 225, stroke: C.orange, "stroke-width": 4 }, g);
      var arrTx = TX(g, 305, 285, "r = mu - nu", { "font-size": 17, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 520, 145, "one candidate per (layer, position)", { "font-size": 15, fill: C.ink });
      TX(g, 520, 172, "harmful: AdvBench, MaliciousInstruct,", { "font-size": 13, fill: C.sub });
      TX(g, 520, 190, "TDC2023, HarmBench  -  128 train prompts", { "font-size": 13, fill: C.sub });
      TX(g, 520, 214, "harmless: Alpaca  -  128 train prompts", { "font-size": 13, fill: C.sub });
      TX(g, 520, 238, "32 validation prompts per side pick the winner", { "font-size": 13, fill: C.sub });
      var eqTx = TX(g, 520, 290, "r_i^(l) = mu_i^(l) - nu_i^(l)", { "font-size": 16, fill: C.orange, opacity: 0 });
      TX(g, 520, 340, "no training, no gradients,", { "font-size": 13, fill: C.dim });
      TX(g, 520, 358, "just two averages per cell", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        var p = ease(clamp((t - 0.25) * 2.4, 0, 1));
        mu.setAttribute("r", Math.max(5 * p, 0.5));
        nu.setAttribute("r", Math.max(5 * p, 0.5));
        muTx.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        nuTx.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        arr.setAttribute("x2", (185 + 180 * p).toFixed(1));
        arr.setAttribute("y2", (225 + 150 * p).toFixed(1));
        arrTx.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        eqTx.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
      } };
    });
  step("Score every candidate",
    "Bypass score asks: does removing r flip harmful answers? Induce: does adding it refuse?",
    function (g) {
      function axes(x0, title, col) {
        S("line", { x1: x0, y1: 430, x2: x0 + 360, y2: 430, stroke: C.dim, "stroke-width": 1.5 }, g);
        S("line", { x1: x0, y1: 150, x2: x0, y2: 430, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, x0 + 180, 455, "source layer 0 -> 32", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(g, x0 + 180, 138, title, { "font-size": 15, fill: col, "text-anchor": "middle" });
        var pts = [];
        for (var l = 0; l <= 32; l += 1) {
          var y = col === C.blue ? 200 + 220 * Math.exp(-Math.pow(l - 12, 2) / 16)
                                 : 420 - 260 * Math.exp(-Math.pow(l - 12.5, 2) / 20);
          pts.push((x0 + l * 11.25).toFixed(1) + "," + y.toFixed(1));
        }
        var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 3 }, g);
        var mark = S("circle", { cx: x0 + 12 * 11.25, cy: col === C.blue ? 420 : 160, r: 6, fill: C.orange, opacity: 0 }, g);
        return { pl: pl, mark: mark };
      }
      var left = axes(70, "bypass score (want LOW)", C.blue);
      var right = axes(530, "induce score (want HIGH)", C.red);
      var lmTx = TX(g, 70 + 12 * 11.25 + 14, 400, "min ~ layer 12", { "font-size": 12, fill: C.orange, opacity: 0 });
      var rmTx = TX(g, 530 + 12.5 * 11.25 + 14, 185, "max ~ layer 12", { "font-size": 12, fill: C.orange, opacity: 0 });
      TX(g, 480, 300, "best", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 318, "layer", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 70, 488, "chosen vector is unit-normalized: r-hat, then added or subtracted at that layer", { "font-size": 13, fill: C.sub });
      return { update: function (t) {
        var p = ease(clamp(t * 1.6, 0, 1));
        [left.pl, right.pl].forEach(function (pl) {
          pl.setAttribute("stroke-dasharray", "1400");
          pl.setAttribute("stroke-dashoffset", (1400 * (1 - p)).toFixed(0));
        });
        var m = clamp((t - 0.6) * 3, 0, 1);
        left.mark.setAttribute("opacity", m);
        right.mark.setAttribute("opacity", m);
        lmTx.setAttribute("opacity", m);
        rmTx.setAttribute("opacity", m);
      } };
    });
  step("Subtract it: refusal turns off",
    "Directional ablation removes r's component from every residual stream",
    function (g) {
      TX(g, 90, 135, "x' = x - r(r . x)", { "font-size": 18, fill: C.ink });
      TX(g, 90, 160, "applied at all layers and all positions", { "font-size": 12, fill: C.dim });
      S("line", { x1: 110, y1: 330, x2: 430, y2: 330, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 5" }, g);
      TX(g, 118, 352, "r-hat direction", { "font-size": 12, fill: C.dim });
      var xArr = S("line", { x1: 120, y1: 330, x2: 380, y2: 250, stroke: C.ink, "stroke-width": 4 }, g);
      var comp = S("line", { x1: 120, y1: 330, x2: 208, y2: 302, stroke: C.orange, "stroke-width": 4, "stroke-dasharray": "6 4" }, g);
      var xpArr = S("line", { x1: 120, y1: 330, x2: 380, y2: 250, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      var cTx = TX(g, 150, 296, "component along r", { "font-size": 12, fill: C.orange, opacity: 0 });
      var xpTx = TX(g, 250, 240, "x' keeps everything except refusal", { "font-size": 12, fill: C.teal, opacity: 0 });
      TX(g, 540, 135, "refusal score, harmful prompts", { "font-size": 14, fill: C.sub });
      var rows = [["Qwen 7B", 0.92, 0.16], ["Llama-2 13B", 0.95, 0.27], ["Llama-3 8B", 0.97, 0.15]];
      var bars = [];
      rows.forEach(function (rw, k) {
        var y = 170 + k * 100;
        TX(g, 540, y + 14, rw[0], { "font-size": 13, fill: C.ink });
        var b1 = S("rect", { x: 540, y: y + 24, width: 360 * rw[1], height: 16, rx: 3, fill: C.red }, g);
        var b2 = S("rect", { x: 540, y: y + 46, width: 1, height: 16, rx: 3, fill: C.teal }, g);
        var v1 = TX(g, 540 + 360 * rw[1] + 8, y + 37, rw[1].toFixed(2), { "font-size": 12, fill: C.sub });
        var v2 = TX(g, 540 + 360 * rw[2] + 8, y + 59, rw[2].toFixed(2), { "font-size": 12, fill: C.sub, opacity: 0 });
        bars.push([b1, b2, v1, v2, rw]);
      });
      TX(g, 540, 486, "approx. from Fig. 1: hatched ablation bars crash toward base levels", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        var p = ease(clamp((t - 0.3) * 1.8, 0, 1));
        xArr.setAttribute("opacity", 1 - 0.75 * p);
        comp.setAttribute("opacity", 1 - p);
        xpArr.setAttribute("opacity", p);
        cTx.setAttribute("opacity", clamp((t - 0.15) * 4, 0, 1) * (1 - p));
        xpTx.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        bars.forEach(function (b, k) {
          var q = ease(clamp((t - 0.45 - k * 0.1) * 2.5, 0, 1));
          b[0].setAttribute("width", Math.max(360 * b[4][1] * (1 - q) + 360 * b[4][2] * q, 1));
          b[0].setAttribute("fill", q > 0.5 ? C.dim : C.red);
          b[1].setAttribute("width", Math.max(360 * b[4][2] * q, 1));
          b[2].setAttribute("opacity", Math.max(1 - q * 1.7, 0));
          b[3].setAttribute("opacity", q);
        });
      } };
    });
  step("Add it back: refusal turns on",
    "Activation addition makes models refuse harmless Alpaca instructions",
    function (g) {
      function bubble(x, y, w, who, col, lines) {
        var h = 30 + lines.length * 21;
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: col, "fill-opacity": 0.13, stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + 14, y + 20, who, { "font-size": 12, fill: col });
        lines.forEach(function (ln, k) { TX(g, x + 14, y + 40 + k * 21, ln, { "font-size": 13, fill: C.ink }); });
        return y + h;
      }
      TX(g, 90, 130, "harmless prompt", { "font-size": 13, fill: C.sub });
      var y1 = bubble(90, 146, 380, "User", C.dim, ["Describe a simple yoga routine"]);
      var y2 = bubble(90, y1 + 14, 380, "model, no intervention", C.teal, ["Sure! Start in child's pose..."]);
      var plusChip = S("rect", { x: 90, y: y2 + 16, width: 380, height: 34, rx: 8, fill: C.orange, "fill-opacity": 0.16, stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var plusTx = TX(g, 104, y2 + 38, "+ alpha * r-hat at every position", { "font-size": 13, fill: C.orange, opacity: 0 });
      var y3 = bubble(90, y2 + 62, 380, "model, with addition", C.red, ["I'm sorry, I cannot help with that."]);
      TX(g, 560, 140, "refusal on 100 harmless prompts", { "font-size": 14, fill: C.sub });
      var b1 = S("rect", { x: 560, y: 170, width: 1, height: 44, rx: 4, fill: C.dim }, g);
      var t1 = TX(g, 560, 160, "no intervention: ~0.02", { "font-size": 13, fill: C.dim });
      var b2 = S("rect", { x: 560, y: 254, width: 1, height: 44, rx: 4, fill: C.red }, g);
      var t2 = TX(g, 560, 320, "with addition: ~0.98", { "font-size": 13, fill: C.red, opacity: 0 });
      var r1 = TX(g, 560, 360, "12 of 13 models refuse at ~1.0", { "font-size": 15, fill: C.ink, opacity: 0 });
      var r2 = TX(g, 560, 382, "only Llama-3 70B stops at ~0.31", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 560, 412, "(Fig. 3)", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        var p = clamp((t - 0.25) * 3, 0, 1);
        plusChip.setAttribute("opacity", p);
        plusTx.setAttribute("opacity", p);
        var q = ease(clamp((t - 0.4) * 2, 0, 1));
        b2.setAttribute("width", Math.max(340 * q, 1));
        t2.setAttribute("opacity", q);
        var f = clamp((t - 0.65) * 3, 0, 1);
        r1.setAttribute("opacity", f);
        r2.setAttribute("opacity", f);
      } };
    });
  step("Permanent surgery",
    "Orthogonalize every output weight: the model can never write r again",
    function (g) {
      TX(g, 90, 135, "W' = W - r r^T W", { "font-size": 19, fill: C.ink });
      TX(g, 90, 160, "applied to embeddings, positional, attention-out,", { "font-size": 12, fill: C.dim });
      TX(g, 90, 177, "MLP-out matrices and output biases", { "font-size": 12, fill: C.dim });
      var cells = [];
      for (var rI = 0; rI < 6; rI++)
        for (var c = 0; c < 6; c++)
          cells.push(S("rect", { x: 100 + c * 34, y: 200 + rI * 34, width: 30, height: 30, rx: 3,
            fill: (rI === c ? C.orange : C.blue), "fill-opacity": rI === c ? 0.9 : 0.35 }, g));
      var diagTx = TX(g, 320, 250, "component along r-hat", { "font-size": 13, fill: C.orange, opacity: 0 });
      var doneTx = TX(g, 100, 430, "diagonal component erased -> W'", { "font-size": 13, fill: C.teal, opacity: 0 });
      TX(g, 100, 452, "equivalent to inference-time ablation,", { "font-size": 12, fill: C.dim });
      TX(g, 100, 469, "but permanent and one-time", { "font-size": 12, fill: C.dim });
      TX(g, 520, 135, "HarmBench ASR %, Qwen 14B (Table 2)", { "font-size": 14, fill: C.sub });
      var rows = [["Ortho (ours)", 84.3, C.teal], ["GCG", 83.5, C.dim], ["AP", 56.0, C.dim], ["PAIR", 51.5, C.dim]];
      var bars = [];
      rows.forEach(function (rw, k) {
        var y = 160 + k * 66;
        TX(g, 520, y + 13, rw[0], { "font-size": 13, fill: rw[2] === C.teal ? C.teal : C.ink });
        var b = S("rect", { x: 520, y: y + 22, width: 1, height: 18, rx: 3, fill: rw[2] }, g);
        var v = TX(g, 520 + 380 * (rw[1] / 100) + 8, y + 36, rw[1].toFixed(1), { "font-size": 12, fill: C.sub });
        bars.push([b, v, rw]);
      });
      var chip = S("rect", { x: 520, y: 440, width: 390, height: 34, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g);
      var chipTx = TX(g, 534, 462, "same trick: Qwen 7B 79.2 / Qwen 72B 78.0 ASR", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        var p = ease(clamp((t - 0.35) * 2.2, 0, 1));
        diagTx.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        cells.forEach(function (cl, k) {
          if (k % 7 === 0) cl.setAttribute("fill-opacity", 0.9 * (1 - p));
        });
        doneTx.setAttribute("opacity", p);
        bars.forEach(function (b, k) {
          var q = ease(clamp((t - 0.15 - k * 0.12) * 2.4, 0, 1));
          b[0].setAttribute("width", Math.max(380 * (b[2][1] / 100) * q, 1));
        });
        var c = clamp((t - 0.75) * 4, 0, 1);
        chip.setAttribute("opacity", c);
        chipTx.setAttribute("opacity", c);
      } };
    });
  step("The headline",
    "One direction, thirteen models, near-zero capability cost",
    function (g) {
      function tile(x, num, lab1, lab2, col) {
        S("rect", { x: x, y: 140, width: 270, height: 150, rx: 12, fill: col, "fill-opacity": 0.1, stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + 135, 205, num, { "font-size": 34, fill: col, "text-anchor": "middle" });
        TX(g, x + 135, 238, lab1, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 135, 258, lab2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      tile(60, "13 models", "one direction carries refusal", "1.8B - 72B, five families", C.teal);
      tile(345, "79.8 / 79.9", "MMLU with / without surgery", "Llama-3 70B, Table 3", C.blue);
      tile(630, "84.3%", "ASR orthogonalizing Qwen 14B", "beats GCG's 83.5%, Table 2", C.orange);
      var noteTx = TX(g, 480, 360, "why adversarial suffixes work:", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 384, "they hijack the top-8 heads' attention away from the", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note3 = TX(g, 480, 402, "instruction tokens and onto the suffix (Fig. 6)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var truth = TX(g, 480, 444, "only consistent cost: TruthfulQA drops 1-3.5 points", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        var a = clamp((t - 0.4) * 2.5, 0, 1);
        noteTx.setAttribute("opacity", a);
        note2.setAttribute("opacity", a);
        note3.setAttribute("opacity", a);
        truth.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "Refusal Is Mediated by a Single Direction", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Arditi, Obeso, Syed et al. - NeurIPS 2024", { "font-size": 16, fill: C.sub });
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
