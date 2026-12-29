/* Not Just Size: Small Models, Few-Shot — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/notjustsize-naacl2021.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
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

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Few-shot meant: go huge", "2020 recipe - scale to 175B parameters", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 380, 130, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 90, 154, "GPT-3: THE FEW-SHOT ANSWER", {fill: C.blue, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 182, "175,000M parameters", {fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 90, 204, "tasks from a handful of examples,", {fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 226, "but costly, carbon-heavy, API-only", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 510, 126, 380, 130, "#141b23", C.teal), 0.18]);
  els.push([TX(g, 530, 154, "THE QUESTION", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.22]);
  els.push([TX(g, 530, 182, "Can a small MLM learn too?", {fill: C.ink, "font-size": 14}), 0.24]);
  els.push([TX(g, 530, 204, "a masked LM is built to fill blanks -", {fill: C.sub, "font-size": 13}), 0.26]);
  els.push([TX(g, 530, 226, "not to answer open instructions", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([arrow(g, 450, 191, 505, 191, C.dim), 0.34]);
  els.push([TX(g, 70, 300, "Answer: yes - if you reshape every task into the LM's own game.", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([TX(g, 70, 328, "PET + iPET on a 223M ALBERT match GPT-3 on SuperGLUE.", {fill: C.ink, "font-size": 15}), 0.48]);
  els.push([chip(g, 70, 396, 400, 40, "budget: 32 labeled examples per task", C.orange, 13), 0.6]);
  els.push([chip(g, 490, 396, 400, 40, "up to 20,000 unlabeled examples", C.teal, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Reformulate as fill-in-the-blank", "pattern P(x) + verbalizer v(y)  (Fig. 2)", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 820, 88, "#141b23", C.orange), 0.04]);
  els.push([TX(g, 90, 158, "entailment input x = (x1, x2)", {fill: C.sub, "font-size": 13}), 0.08]);
  els.push([TX(g, 90, 190, "\"Oil prices fall back\" ? __ ,  \"Oil prices rise\" .", {fill: C.ink, "font-size": 16}), 0.12]);
  els.push([arrow(g, 480, 218, 480, 252, C.dim), 0.2]);
  els.push([TX(g, 70, 262, "verbalizer v maps labels to tokens - which word fits the blank?", {fill: C.sub, "font-size": 14}), 0.26]);
  els.push([chip(g, 70, 282, 260, 40, "v(entailment) = entailment", C.teal, 13), 0.32]);
  els.push([chip(g, 350, 282, 320, 40, "v(not_entailment) = not_entailment", C.red, 13), 0.36]);
  els.push([TX(g, 70, 356, "MLM probability of the verbalizer token  =  the label score:", {fill: C.sub, "font-size": 14}), 0.44]);
  els.push([chip(g, 70, 374, 470, 44, "q_p(y|x) = softmax of  s^p(y|x) = s^1_M(v(y) | P(x))", C.blue, 14), 0.5]);
  els.push([TX(g, 70, 448, "Eq. 1 - nothing is generated; classification becomes \"best word\".", {fill: C.ink, "font-size": 15}), 0.6]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Combine patterns, then distill", "no dev set? ensemble + soft labels (Eq. 2)", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 240, 96, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 190, 152, "32 labeled examples", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.08]);
  els.push([TX(g, 190, 176, "fine-tune 3 MLMs", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([TX(g, 190, 198, "per pattern (Eq. 1)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12]);
  els.push([arrow(g, 310, 174, 370, 174, C.blue), 0.18]);
  els.push([box(g, 375, 126, 220, 96, "#141b23", C.teal), 0.22]);
  els.push([TX(g, 485, 152, "pattern ensemble", {"text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700}), 0.26]);
  els.push([TX(g, 485, 176, "weights w_p ~ accuracy", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.28]);
  els.push([TX(g, 485, 198, "on the 32 examples", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([arrow(g, 600, 174, 660, 174, C.teal), 0.34]);
  els.push([box(g, 665, 126, 225, 96, "#141b23", C.orange), 0.38]);
  els.push([TX(g, 777, 152, "soft-label 20,000", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.42]);
  els.push([TX(g, 777, 176, "unlabeled examples", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.44]);
  els.push([TX(g, 777, 198, "with distributions q_P", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.46]);
  els.push([arrow(g, 777, 222, 777, 262, C.orange), 0.52]);
  els.push([box(g, 565, 266, 325, 72, "#141b23", C.red), 0.56]);
  els.push([TX(g, 727, 292, "distill: one regular classifier", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.6]);
  els.push([TX(g, 727, 316, "trained on the soft-labeled data", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 70, 300, "Ensemble alone is strongest", {fill: C.ink, "font-size": 15}), 0.7]);
  els.push([TX(g, 70, 328, "(70.4 avg); distillation buys a", {fill: C.sub, "font-size": 14}), 0.74]);
  els.push([TX(g, 70, 352, "single small model (68.3).", {fill: C.sub, "font-size": 14}), 0.76]);
  els.push([chip(g, 70, 400, 820, 40, "combining pattern sets beats any single set: 68.3 vs 66.6 (p_ours) and 63.1 (p_GPT-3)  -  Table 2", C.blue, 13), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Multi-token labels: terri + \u2022ble", "max-first decoding, one pass in training", function (g) {
  const els = [];
  els.push([TX(g, 70, 150, "(a) two masks - score every candidate token:", {fill: C.sub, "font-size": 14}), 0.04]);
  els.push([chip(g, 70, 166, 400, 44, "\"Awful pizza!\" It was __ __ .", C.orange, 14), 0.08]);
  els.push([chip(g, 500, 166, 180, 44, "terri: q\u00b9(z)", C.teal, 13), 0.12]);
  els.push([chip(g, 700, 166, 190, 44, "\u2022ble: q\u00b2(z)", C.dim, 13), 0.14]);
  els.push([TX(g, 70, 244, "q\u00b9(terri) < q\u00b2(\u2022ble)  ->  fill the most confident slot first (Eq. 3)", {fill: C.ink, "font-size": 14}), 0.2]);
  els.push([arrow(g, 480, 258, 480, 290, C.dim), 0.26]);
  els.push([TX(g, 70, 304, "(b) insert it, then score the remaining token:", {fill: C.sub, "font-size": 14}), 0.3]);
  els.push([chip(g, 70, 320, 400, 44, "\"Awful pizza!\" It was __ \u2022ble .", C.orange, 14), 0.34]);
  els.push([chip(g, 500, 320, 180, 44, "terri: q\u00b9(z\u2032)", C.teal, 13), 0.38]);
  els.push([TX(g, 70, 400, "Training can't afford k passes - Eq. 4 predicts all tokens in parallel,", {fill: C.sub, "font-size": 14}), 0.46]);
  els.push([TX(g, 70, 424, "ignoring superfluous masks; Eq. 5 hinge loss keeps it honest.", {fill: C.sub, "font-size": 14}), 0.5]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The tiny base model matters", "same PET recipe, different LM  -  Table 4", function (g) {
  const els = [];
  const rows = [["ALBERT 223M", 71.8, C.teal], ["RoBERTa 355M", 63.7, C.blue], ["GPT-2 345M", 52.0, C.red]];
  rows.forEach((r, i) => {
    const y = 150 + i * 62;
    els.push([TX(g, 70, y + 24, r[0], {fill: C.ink, "font-size": 15}), 0.06 + i * 0.06]);
    els.push([box(g, 300, y, r[1] * 6, 34, "#1a222c", r[2]), 0.08 + i * 0.06]);
    els.push([TX(g, 300 + r[1] * 6 + 12, y + 23, r[1].toFixed(1), {fill: r[2], "font-size": 15}), 0.1 + i * 0.06]);
  });
  els.push([TX(g, 70, 356, "Parameter efficiency + bidirectionality do the work:", {fill: C.ink, "font-size": 15}), 0.32]);
  els.push([TX(g, 70, 384, "a GPT-2 cannot place a mask except at the end of the sentence.", {fill: C.sub, "font-size": 14}), 0.38]);
  els.push([chip(g, 70, 408, 820, 40, "smallest base model wins: 223M params beat bigger LMs under the same recipe", C.orange, 13), 0.5]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: small beats big", "SuperGLUE dev average, 32 examples (Table 1)", function (g) {
  const els = [];
  const rows = [["GPT-3 13B", 66.9, C.dim], ["GPT-3 175B", 73.2, C.blue], ["PET 223M", 74.1, C.orange], ["iPET 223M", 76.8, C.teal]];
  rows.forEach((r, i) => {
    const y = 146 + i * 56;
    els.push([TX(g, 70, y + 24, r[0], {fill: C.ink, "font-size": 15}), 0.06 + i * 0.07]);
    els.push([box(g, 250, y, (r[1] - 45) * 13, 34, "#1a222c", r[2]), 0.08 + i * 0.07]);
    els.push([TX(g, 250 + (r[1] - 45) * 13 + 12, y + 23, String(r[1]), {fill: r[2], "font-size": 15}), 0.1 + i * 0.07]);
  });
  els.push([TX(g, 70, 390, "iPET on 223M params = 0.1% of GPT-3's 175B, yet higher dev accuracy.", {fill: C.ink, "font-size": 15}), 0.44]);
  els.push([chip(g, 70, 412, 395, 40, "GPT-3 Med (350M): 56.2 - PET is +18 points", C.blue, 13), 0.52]);
  els.push([chip(g, 495, 412, 395, 40, "SotA with full data: 89.3 - still ahead", C.dim, 13), 0.56]);
  els.push([TX(g, 70, 476, "FewGLUE released: 32 fixed-seed examples per SuperGLUE task", {fill: C.sub, "font-size": 14}), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "Not Just Size: Small Models, Few-Shot", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 223M ALBERT out-few-shots 175B GPT-3 - NAACL 2021", { "font-size": 17, fill: C.sub });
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