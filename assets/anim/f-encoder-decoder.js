/* Encoder-decoder — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-encoder-decoder.js.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

/* helpers local to this concept */
function chip(g, x, y, w, h, txt, col, fs, dash) {
  var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c25", stroke: col, "stroke-width": 2 }, g);
  if (dash) r.setAttribute("stroke-dasharray", dash);
  if (txt) TX(g, x + w / 2, y + h / 2 + fs * 0.36, txt, { "font-size": fs, "font-weight": 700, fill: col, "text-anchor": "middle" });
  return r;
}
function harrow(g, x1, x2, y, col) {
  S("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, stroke: col, "stroke-width": 2 }, g);
  S("polygon", { points: (x2 - 10) + "," + (y - 6) + " " + (x2 - 10) + "," + (y + 6) + " " + x2 + "," + y, fill: col }, g);
}

/* ============ scene 1 — the encoder reads both ways ============ */
step("The encoder reads the whole sentence at once — every token's output mixes what came before and after.",
  "“sat” at position 3 sees 2 tokens on its left and 3 on its right",
  function (g) {
    TX(g, 480, 118, "the encoder reads the whole sentence — both directions at once", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    var toks = ["the", "cat", "sat", "on", "the", "mat"];
    var x = 243, i, gs = [];
    for (i = 0; i < 6; i++) {
      var gc = S("g", { opacity: 0 }, g); gs.push(gc);
      chip(gc, x, 170, 74, 46, toks[i], toks[i] === "sat" ? C.orange : C.ink, 20);
      x += 82;
    }
    var gB = S("g", { opacity: 0 }, g);
    S("path", { d: "M243 236 L243 248 L399 248 L399 236", fill: "none", stroke: C.blue, "stroke-width": 2 }, gB);
    TX(gB, 321, 274, "2 seen before", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    S("path", { d: "M489 236 L489 248 L727 248 L727 236", fill: "none", stroke: C.blue, "stroke-width": 2 }, gB);
    TX(gB, 608, 274, "3 seen after", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    TX(g, 480, 320, "one pass, all positions updated together — no waiting, no guessing", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "tokens before" },
      { x: 480, c: C.blue, label: "tokens after" },
      { x: 780, c: C.orange, label: "context window" }
    ]).set(["2", "3", "5"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 6; j++) gs[j].setAttribute("opacity", clamp(t * 3 - j * 0.25, 0, 1).toFixed(2));
        gB.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 2 — the decoder writes in order ============ */
step("The decoder writes one token at a time — each step conditions only on the prefix written so far.",
  "joint probability of the three tokens = 0.5 × 0.4 × 0.25 = 0.05",
  function (g) {
    TX(g, 480, 118, "the decoder writes one token at a time — autoregressively", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var steps = [
      ["step 1", ["BOS"], "the", "p(the) = 0.50"],
      ["step 2", ["the"], "cat", "p(cat | the) = 0.40"],
      ["step 3", ["the", "cat"], "sat", "p(sat | the cat) = 0.25"]
    ];
    var px = [60, 360, 660], i, j;
    var pgs = [];
    for (i = 0; i < 3; i++) {
      var gp = S("g", { opacity: 0 }, g); pgs.push(gp);
      TX(gp, px[i] + 120, 146, steps[i][0], { "font-size": 14, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      var cw = steps[i][1].length * 66 - 6, cx = px[i] + 120 - cw / 2;
      for (j = 0; j < steps[i][1].length; j++) {
        chip(gp, cx, 164, 60, 32, steps[i][1][j], C.dim, 14);
        cx += 66;
      }
      S("line", { x1: px[i] + 120, y1: 200, x2: px[i] + 120, y2: 224, stroke: C.dim, "stroke-width": 2 }, gp);
      S("polygon", { points: (px[i] + 114) + ",222 " + (px[i] + 126) + ",222 " + (px[i] + 120) + ",232", fill: C.dim }, gp);
      chip(gp, px[i] + 65, 238, 110, 46, steps[i][2], C.teal, 20);
      TX(gp, px[i] + 120, 312, steps[i][3], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    harrow(g, 306, 354, 261, C.dim);
    harrow(g, 606, 654, 261, C.dim);
    TX(g, 480, 356, "never sees the future — only the prefix written so far", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "p(the)" },
      { x: 480, c: C.blue, label: "p(cat | the)" },
      { x: 780, c: C.purple, label: "p(sat | the cat)" }
    ]).set(["0.50", "0.40", "0.25"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) pgs[j].setAttribute("opacity", clamp(t * 3 - j, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — cross-attention points into the source ============ */
step("Cross-attention is the bridge: the new token asks the source “what am I becoming?” and gets a weighted answer.",
  "the weights 0.6 / 0.3 / 0.1 sum to 1 — a soft pointer, not a copy",
  function (g) {
    TX(g, 480, 118, "writing “sat”: which source token matters?", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    chip(g, 425, 140, 110, 46, "sat", C.orange, 20);
    var enc = ["the", "cat", "mat"], ex = [330, 435, 540], i;
    var gs = [];
    for (i = 0; i < 3; i++) {
      var gc = S("g", { opacity: 0 }, g); gs.push(gc);
      chip(gc, ex[i], 300, 90, 40, enc[i], C.blue, 16);
    }
    var ws = [0.6, 0.3, 0.1], tops = [375, 480, 585], labs = [[400, 238], [498, 244], [560, 238]];
    for (i = 0; i < 3; i++) {
      var ga = S("g", { opacity: 0 }, g); gs.push(ga);
      S("line", { x1: 480, y1: 190, x2: tops[i], y2: 296, stroke: C.teal, "stroke-width": 1 + ws[i] * 7 }, ga);
      S("polygon", { points: (tops[i] - 5) + ",292 " + (tops[i] + 5) + ",292 " + tops[i] + ",300", fill: C.teal }, ga);
      TX(ga, labs[i][0], labs[i][1], String(ws[i]), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": i === 1 ? "start" : "middle" });
    }
    TX(g, 480, 372, "weights sum to 1 — a soft pointer into the source, summed into one context vector", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "weight → the" },
      { x: 480, c: C.blue, label: "weight → cat" },
      { x: 780, c: C.purple, label: "weight → mat" }
    ]).set(["0.6", "0.3", "0.1"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 6; j++) gs[j].setAttribute("opacity", clamp(t * 3 - (j % 3) * 0.4 - Math.floor(j / 3) * 0.6, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — one skeleton, many pairs ============ */
step("One skeleton, many source→target pairs: translation, summarizing, speech, captions — lengths may differ.",
  "the source and the target need not be the same length — or even the same modality",
  function (g) {
    TX(g, 480, 112, "one skeleton, many source → target pairs", { "font-size": 18, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var rows = [];
    function row(y, name, src, dst, srcCol, dstCol, srcSq) {
      var gr = S("g", { opacity: 0 }, g); rows.push(gr);
      TX(gr, 60, y + 24, name, { "font-size": 13, "font-weight": 700, fill: C.sub });
      var x = 200, i;
      if (srcSq) {
        S("rect", { x: 200, y: y, width: 60, height: 36, rx: 8, fill: "#151c25", stroke: srcCol, "stroke-width": 2 }, gr);
        S("polygon", { points: "214," + (y + 26) + " 246," + (y + 26) + " 230," + (y + 10), fill: srcCol, opacity: 0.8 }, gr);
        x = 276;
      } else {
        for (i = 0; i < src.length; i++) {
          chip(gr, x, y, 44, 36, src[i], srcCol, 13);
          x += 48;
        }
      }
      harrow(gr, x + 6, x + 46, y + 18, C.dim);
      x += 52;
      for (i = 0; i < dst.length; i++) {
        chip(gr, x, y, 44, 36, dst[i], dstCol, 13);
        x += 48;
      }
    }
    row(140, "translate", ["the", "cat", "sat", "on", "the", "mat"], ["le", "chat", "s'est", "assis", "sur", "le", "tapis"], C.blue, C.teal, false);
    row(196, "summarize", ["the", "cat", "sat", "on", "the", "mat"], ["cat", "sat"], C.blue, C.teal, false);
    row(252, "speech→text", null, ["the", "cat", "sat", "on", "the", "mat"], C.orange, C.teal, true);
    row(308, "image→caption", null, ["a", "cat", "sat", "on", "a", "mat"], C.purple, C.teal, true);
    TX(g, 480, 376, "the encoder digests any source; the decoder writes any target", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.purple, label: "pairs shown" },
      { x: 480, c: C.blue, label: "source chips (translate)" },
      { x: 780, c: C.teal, label: "target chips (translate)" }
    ]).set(["4", "6", "7"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 4; j++) rows[j].setAttribute("opacity", clamp(t * 3 - j * 0.5, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — how peaked is the attention? ============ */
step("Focused attention is measurable: entropy 0.898 nats against a uniform maximum of 1.099 — 82% as peaked.",
  "peaked = mostly one source token; flat = the decoder is guessing",
  function (g) {
    TX(g, 480, 118, "how peaked is the attention? entropy of [0.6, 0.3, 0.1]", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var ws = [0.6, 0.3, 0.1], toks = ["the", "cat", "mat"], bx = [330, 435, 540], i;
    var bars = [];
    for (i = 0; i < 3; i++) {
      var rc = S("rect", { x: bx[i], y: 330, width: 70, height: 0, rx: 6, fill: i === 0 ? C.teal : (i === 1 ? C.blue : C.purple) }, g);
      bars.push(rc);
      TX(g, bx[i] + 35, 356, toks[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    var gT = S("g", { opacity: 0 }, g);
    TX(gT, 700, 200, "H = 0.898 nats", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(gT, 700, 232, "max (uniform) = ln 3 = 1.099", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 700, 262, "82% as peaked as uniform", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 700, 306, "focused attention = mostly one source token", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "attention entropy" },
      { x: 480, c: C.sub, label: "maximum entropy" },
      { x: 780, c: C.blue, label: "of uniform" }
    ]).set(["0.898", "1.099", "82%"]);
    return {
      update: function (t) {
        var j, pr;
        for (j = 0; j < 3; j++) {
          pr = clamp(t * 2 - j * 0.3, 0, 1);
          bars[j].setAttribute("height", (ws[j] * 200 * pr).toFixed(1));
          bars[j].setAttribute("y", (330 - ws[j] * 200 * pr).toFixed(1));
        }
        gT.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1).toFixed(2));
      }
    };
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
    TX(svg, 40, 54, "Encoder-decoder: read everything, write in order", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One stack reads the source both ways; the other writes one token at a time through cross-attention.", { "font-size": 17, fill: C.sub });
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