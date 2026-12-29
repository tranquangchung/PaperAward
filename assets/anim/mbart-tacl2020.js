/* mBART: One Model, 25 Languages — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mbart-tacl2020.js"></script>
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

step("The pre-training corpus: 25 languages, rebalanced", "lam = (1/p) * p^0.7 / sum(p^0.7)", function (g) {
  const els = [];
  els.push([TX(g, 120, 128, "raw Common Crawl", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.03]);
  const raw = [["En 60% (of CC25)", 500, C.red], ["Ru 21%", 180, C.orange], ["Vi 22%", 190, C.orange], ["others 19 lang", 130, C.line]];
  raw.forEach((r, i) => {
    els.push([box(g, 90, 150 + i * 46, r[1], 34, "#1a222c", r[2]), 0.06 + i * 0.05]);
    els.push([TX(g, 100, 172 + i * 46, r[0], {fill: C.ink, "font-size": 12}), 0.08 + i * 0.05]);
  });
  els.push([arrow(g, 605, 250, 645, 250, C.teal), 0.3]);
  els.push([TX(g, 602, 228, "alpha = 0.7", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.33]);
  els.push([TX(g, 765, 128, "after rebalancing", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.38]);
  const reb = [["En trimmed", 200, C.blue], ["mid-resource lifted", 230, C.teal], ["low-resource boosted", 230, C.teal]];
  reb.forEach((r, i) => {
    els.push([box(g, 650, 150 + i * 60, r[1], 40, "#1a222c", r[2]), 0.42 + i * 0.08]);
    els.push([TX(g, 660, 175 + i * 60, r[0], {fill: C.ink, "font-size": 13}), 0.45 + i * 0.08]);
  });
  els.push([TX(g, 450, 380, "alpha = 0 -> equal shares; alpha = 1 -> raw frequencies; 0.7 interpolates", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.7]);
  els.push([TX(g, 450, 412, "one shared 250,000-token SentencePiece vocab covers languages not even used here", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The noise: mask spans, shuffle sentences", "35% of words, Poisson(3.5) spans", function (g) {
  const els = [];
  els.push([chip(g, 90, 130, 320, 40, "LID it was going to rain .", C.blue, 13), 0.05]);
  els.push([chip(g, 90, 180, 320, 40, "S tomorrow . S", C.blue, 13), 0.09]);
  els.push([chip(g, 90, 230, 320, 40, "S I am not hungry .", C.blue, 13), 0.13]);
  els.push([TX(g, 250, 300, "packed to 512 tokens", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.17]);
  els.push([arrow(g, 440, 200, 530, 200, C.orange), 0.22]);
  els.push([TX(g, 485, 182, "noise", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.25]);
  els.push([chip(g, 540, 130, 320, 40, "LID it [M] to rain .", C.teal, 13), 0.3]);
  els.push([chip(g, 540, 180, 320, 40, "S I [M] hungry . S", C.teal, 13), 0.34]);
  els.push([chip(g, 540, 230, 320, 40, "S tomorrow . [M] not .", C.teal, 13), 0.38]);
  els.push([TX(g, 700, 300, "order shuffled + words masked", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.42]);
  els.push([TX(g, 450, 360, "target: the original, pristine document - same weights, same vocab", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.5]);
  els.push([TX(g, 450, 392, "multi-sentence instances teach cross-sentence context: the Doc-MT seed", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One encoder-decoder denoises all of them", "256 V100s, 500K steps, ~2.5 weeks", function (g) {
  const els = [];
  const langs = ["En", "Ru", "Vi", "Ja", "De", "Ro", "Fr", "Ko", "Es", "Zh", "It", "Nl", "+13 more"];
  langs.forEach((l, i) => {
    els.push([chip(g, 90 + (i % 4) * 88, 130 + Math.floor(i / 4) * 44, 78, 34, l, C.blue, 12), 0.03 + i * 0.02]);
  });
  els.push([arrow(g, 300, 260, 300, 310, C.teal), 0.32]);
  box(g, 240, 320, 420, 90, "#141b23", C.teal);
  els.push([TX(g, 450, 355, "Transformer encoder + decoder", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.36]);
  els.push([TX(g, 450, 382, "LID token conditions both ends", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.4]);
  els.push([chip(g, 700, 335, 160, 60, "ONE checkpoint", C.orange, 14), 0.5]);
  els.push([arrow(g, 665, 365, 695, 365, C.orange), 0.47]);
  els.push([TX(g, 450, 118, "Adam 1e-6 / 0.98, linear decay, dropout 0.1 -> 0", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.56]);
  els.push([TX(g, 450, 448, "unlike XLM (encoder-only), the decoder is trained from step one - no second bootstrap needed", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Fine-tuning changes almost nothing", "swap the objective, set the LID token", function (g) {
  const els = [];
  els.push([chip(g, 370, 120, 170, 44, "mBART weights", C.orange, 14), 0.04]);
  const outs = [["Sent-MT any pair", C.teal], ["Doc-MT blocks", C.teal], ["unsup BT init", C.blue], ["transfer, no train", C.blue]];
  outs.forEach((o, i) => {
    els.push([arrow(g, 455, 168, 455, 200 + i * 56, C.sub), 0.1 + i * 0.08]);
    els.push([chip(g, 330, 210 + i * 56, 250, 42, o[0], o[1], 13), 0.14 + i * 0.08]);
  });
  els.push([TX(g, 180, 230, "vocab: same 250K", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.5]);
  els.push([TX(g, 180, 258, "architecture: same", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.54]);
  els.push([TX(g, 720, 230, "no adapters,", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.58]);
  els.push([TX(g, 720, 258, "no task-specific tricks", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.62]);
  els.push([TX(g, 450, 470, "Dec-MT stops when it emits LID; unsup BT restricts output to the target language for 1,000 steps", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: rescue for low-resource MT", "Table 2 BLEU: random vs mBART25", function (g) {
  const els = [];
  const rows = [["En-Gu (10K)", 0.0, 0.3], ["En-Ne (564K)", 7.6, 14.5], ["En-Vi (133K)", 23.6, 36.1], ["En-Ko (230K)", 12.2, 22.5], ["Zh-En doc (25M+ bitext)", 22.0, 29.6]];
  rows.forEach((r, i) => {
    const y = 150 + i * 52;
    els.push([TX(g, 80, y + 16, r[0], {fill: C.ink, "font-size": 13}), 0.04 + i * 0.08]);
    els.push([box(g, 330, y, 300, 14, "#1a222c", C.line), 0.06 + i * 0.08]);
    els.push([box(g, 330, y, 300 * r[1] / 40, 14, C.red, C.red), 0.09 + i * 0.08]);
    els.push([box(g, 330, y + 18, 300 * r[2] / 40, 14, C.teal, C.teal), 0.11 + i * 0.08]);
    els.push([TX(g, 642, y + 14, r[1].toFixed(1), {fill: C.red, "font-size": 12}), 0.12 + i * 0.08]);
    els.push([TX(g, 642, y + 32, r[2].toFixed(1), {fill: C.teal, "font-size": 12, "font-weight": "bold"}), 0.13 + i * 0.08]);
  });
  els.push([TX(g, 80, 128, "red = random init, teal = mBART25 (gains up to +12 BLEU; high-resource pairs wash out)", {fill: C.sub, "font-size": 14}), 0.02]);
  els.push([TX(g, 450, 448, "same checkpoint: unsup En-Ne 10.0 BLEU where XLM scores 0.5 - first non-degenerate result", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.55]);
  els.push([TX(g, 450, 480, "train Korean-English, get Italian-English free: representations are partly language-universal", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.63]);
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
    TX(svg, 40, 54, "mBART: One Model, 25 Languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Denoise a whole seq2seq multilingually — TACL 2020", { "font-size": 17, fill: C.sub });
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