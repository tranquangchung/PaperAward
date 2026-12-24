/* Tokenization — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-tokenization.js.js"></script>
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

/* ============ shared helpers ============ */
function tw(s) { return s.length > 1 ? s.length * 14 + 14 : 30; }
function cellBox(g, x, y, w, h, val, vcol, fs) {
  S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, x + w / 2, y + h / 2 + (fs || 16) * 0.35, val, { "font-size": fs || 16, "font-weight": 700, fill: vcol || C.ink, "text-anchor": "middle" });
}
function row(g, x, y, toks, col) {
  var i, w;
  for (i = 0; i < toks.length; i++) {
    w = tw(toks[i]);
    cellBox(g, x, y, w, 34, toks[i], col || C.ink, 16);
    x += w + 6;
  }
  return x - 6;
}
function arrow(g, x, y1, y2, col) {
  S("path", { d: "M" + x + " " + y1 + " L" + x + " " + (y2 - 8), stroke: col || C.dim, "stroke-width": 1.5 }, g);
  S("polygon", { points: (x - 5) + "," + (y2 - 10) + " " + (x + 5) + "," + (y2 - 10) + " " + x + "," + y2, fill: col || C.dim }, g);
}

/* ============ scene 1 — characters and pair counts ============ */
step("Words are not atoms. Cut the corpus to characters, then count every adjacent pair.",
  "corpus: low · low · lower — 11 characters, 4 distinct adjacent pairs",
  function (g) {
    var i;
    var rows = [];
    var ys = [140, 186, 232];
    var words = ["low", "low", "lower"];
    for (i = 0; i < 3; i++) {
      var gr = S("g", { opacity: 0 }, g);
      rows.push(gr);
      for (var j = 0; j < words[i].length; j++) cellBox(gr, 200 + j * 34, ys[i], 30, 34, words[i][j], C.ink, 16);
    }
    TX(g, 310, 162, "× 2", { "font-size": 14, fill: C.dim });
    TX(g, 410, 258, "× 1", { "font-size": 14, fill: C.dim });
    TX(g, 200, 120, "corpus (toy)", { "font-size": 14, fill: C.dim });
    S("line", { x1: 560, y1: 130, x2: 560, y2: 262, stroke: C.line, "stroke-width": 1 }, g);
    var tb = S("g", { opacity: 0 }, g);
    TX(tb, 620, 120, "adjacent pairs", { "font-size": 14, fill: C.dim });
    var pairs = [["(l, o)  ×3", C.orange], ["(o, w)  ×3", C.orange], ["(w, e)  ×1", C.sub], ["(e, r)  ×1", C.sub]];
    for (i = 0; i < 4; i++) TX(tb, 620, 152 + i * 30, pairs[i][0], { "font-size": 16, fill: pairs[i][1] });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "words" },
      { x: 480, c: C.orange, label: "characters" },
      { x: 780, c: C.purple, label: "distinct pairs" }
    ]).set(["3", "11", "4"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) rows[j].setAttribute("opacity", clamp(t * 4 - j, 0, 1).toFixed(2));
        tb.setAttribute("opacity", clamp(t * 4 - 3, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 2 — round 1: (l, o) → lo ============ */
step("Round 1: (l, o) occurs 3 times — the most frequent pair — so it becomes one piece: lo.",
  "pair counts: (l,o) 3 · (o,w) 3 · (w,e) 1 · (e,r) 1 — the top pair wins the round",
  function (g) {
    var i;
    TX(g, 480, 118, "round 1 — merge (l, o): most frequent pair, ×3", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var gx = [273, 393, 513];
    var words = ["low", "low", "lower"];
    for (i = 0; i < 3; i++) {
      row(g, gx[i], 150, words[i].split(""), C.ink);
      S("rect", { x: gx[i] - 4, y: 146, width: 72, height: 42, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    }
    arrow(g, 480, 200, 234, C.dim);
    var aft = [];
    var toks = [["lo", "w"], ["lo", "w"], ["lo", "w", "e", "r"]];
    for (i = 0; i < 3; i++) {
      var ga = S("g", { opacity: 0 }, g);
      aft.push(ga);
      row(ga, gx[i], 250, toks[i], C.ink);
    }
    TX(g, 700, 272, "× 3", { "font-size": 20, "font-weight": 700, fill: C.orange });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "pair merged" },
      { x: 480, c: C.blue, label: "occurrences" },
      { x: 780, c: C.teal, label: "new piece" }
    ]).set(["(l, o)", "3", "lo"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) aft[j].setAttribute("opacity", clamp(t * 3 - j, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — round 2: (lo, w) → low ============ */
step("Round 2: (lo, w) occurs 3 times → low. Frequent patterns fuse first.",
  "after round 2 the corpus reads [low] [low] [low e r] — two thirds already fused",
  function (g) {
    var i;
    TX(g, 480, 118, "round 2 — merge (lo, w): again ×3 → low", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var gx = [305, 405, 505];
    var before = [["lo", "w"], ["lo", "w"], ["lo", "w", "e", "r"]];
    for (i = 0; i < 3; i++) {
      row(g, gx[i], 150, before[i], C.ink);
      S("rect", { x: gx[i] - 4, y: 146, width: 86, height: 42, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    }
    arrow(g, 480, 200, 234, C.dim);
    var aft = [];
    var toks = [["low"], ["low"], ["low", "e", "r"]];
    for (i = 0; i < 3; i++) {
      var ga = S("g", { opacity: 0 }, g);
      aft.push(ga);
      row(ga, gx[i], 250, toks[i], C.ink);
    }
    TX(g, 660, 272, "× 3", { "font-size": 20, "font-weight": 700, fill: C.orange });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "pair merged" },
      { x: 480, c: C.blue, label: "occurrences" },
      { x: 780, c: C.teal, label: "new piece" }
    ]).set(["(lo, w)", "3", "low"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) aft[j].setAttribute("opacity", clamp(t * 3 - j, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — rounds 3 & 4 ============ */
step("Rounds 3–4: a tie between (low, e) and (e, r); merging plain characters first gives er, then lower.",
  "tie-break rule used here: on equal counts, merge original characters first",
  function (g) {
    TX(g, 480, 112, "rounds 3–4 — a tie: (low, e) vs (e, r), both ×1", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
    row(g, 350, 140, ["low", "low", "low", "e", "r"], C.ink);
    S("rect", { x: 532, y: 136, width: 74, height: 42, rx: 6, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 640, 162, "tie → plain chars first", { "font-size": 14, fill: C.purple });
    arrow(g, 480, 178, 196, C.dim);
    var rb = S("g", { opacity: 0 }, g);
    row(rb, 366, 200, ["low", "low", "low", "er"], C.ink);
    S("rect", { x: 486, y: 196, width: 112, height: 42, rx: 6, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(rb, 640, 222, "round 3 → er", { "font-size": 14, fill: C.purple });
    arrow(g, 480, 238, 256, C.dim);
    TX(g, 480, 274, "round 4 — (low, er) → lower", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var rc = S("g", { opacity: 0 }, g);
    row(rc, 376, 288, ["low", "low", "lower"], C.teal);
    makeCounters(g, [
      { x: 180, c: C.purple, label: "round 3 piece" },
      { x: 480, c: C.orange, label: "round 4 piece" },
      { x: 780, c: C.teal, label: "final tokens" }
    ]).set(["(e, r)", "(low, er)", "3"]);
    return {
      update: function (t) {
        rb.setAttribute("opacity", clamp(t * 2.5 - 0.5, 0, 1).toFixed(2));
        rc.setAttribute("opacity", clamp(t * 2.5 - 1.5, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — the learned vocabulary ============ */
step("Done: 4 merges teach a 9-piece vocabulary; [low] [low] [lower] is now the text the model sees.",
  "unseen words split greedily by the same merges — that is subword tokenization",
  function (g) {
    var i;
    TX(g, 480, 124, "the tokenizer the corpus taught", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var big = ["low", "low", "lower"], bx = 346, bw = [];
    for (i = 0; i < 3; i++) {
      bw.push(big[i].length * 16 + 20);
      cellBox(g, bx, 150, bw[i], 52, big[i], C.teal, 22);
      bx += bw[i] + 16;
    }
    TX(g, 480, 250, "learned vocabulary — 9 pieces", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var pieces = ["l", "o", "w", "e", "r", "lo", "low", "er", "lower"];
    var chips = [], px = 316;
    for (i = 0; i < 9; i++) {
      var cw = pieces[i].length > 1 ? pieces[i].length * 12 + 16 : 28;
      var gc = S("g", { opacity: 0 }, g);
      chips.push(gc);
      cellBox(gc, px, 270, cw, 30, pieces[i], i < 5 ? C.sub : C.ink, 15);
      px += cw + 8;
    }
    TX(g, 480, 340, "at inference the same merges split unseen words into these pieces", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "vocab pieces" },
      { x: 480, c: C.orange, label: "merges learned" },
      { x: 780, c: C.blue, label: "tokens in corpus" }
    ]).set(["9", "4", "3"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 9; j++) chips[j].setAttribute("opacity", clamp(t * 3 - j * 0.25, 0, 1).toFixed(2));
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
    TX(svg, 40, 54, "Tokenization: BPE builds a vocabulary by merging", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Start from characters, fuse the most frequent pair again and again — the corpus teaches the subwords.", { "font-size": 17, fill: C.sub });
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