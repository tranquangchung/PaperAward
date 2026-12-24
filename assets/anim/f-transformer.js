/* Transformer — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-transformer.js.js"></script>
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

  /* ============ scene 1 — tokens in ============ */
  step("Every token becomes a vector; since attention can't see order, positions are added in.",
    "embedding + positional encoding (toy 4-D vectors) — this is all a block receives",
    function (g) {
      var toks = ["The", "cat", "sat"], emb = [[0.2, -0.5, 0.8, 0.1], [-0.3, 0.7, 0.0, 0.4], [0.6, 0.1, -0.4, 0.9]], i, j;
      for (i = 0; i < 3; i++) {
        var x = 200 + i * 260;
        S("rect", { x: x - 70, y: 130, width: 140, height: 52, rx: 10, fill: "#151b23", stroke: C.teal, "stroke-width": 2 }, g);
        TX(g, x, 164, toks[i], { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        for (j = 0; j < 4; j++) {
          S("rect", {
            x: x - 70 + j * 36, y: 210, width: 32, height: 32, rx: 6,
            fill: emb[i][j] >= 0 ? C.teal : C.red, opacity: 0.25 + Math.abs(emb[i][j]) * 0.75
          }, g);
          TX(g, x - 54 + j * 36, 231, String(emb[i][j]), { "font-size": 12, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
        }
        TX(g, x, 270, "emb + pos  (toy)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("path", { d: "M150 320 L810 320", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 480, 352, "attention sees a bag of vectors — the position signal is what orders them", {
        "font-size": 16, fill: C.dim, "text-anchor": "middle"
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "tokens (toy)" },
        { x: 480, c: C.blue, label: "vector dims" },
        { x: 780, c: C.orange, label: "order: from positions" }
      ]);
      ctr.set(["3", "4", "added"]);
      return { update: function () {} };
    });

  /* ============ scene 2 — scaled dot-product attention ============ */
  step("One query token scores every token: raw dot products, scaled by √d, then softmax.",
    "toy: query \"sat\", scores [4, 2, 0] · d = 4 → ÷√4 → [2, 1, 0] → softmax → [0.665, 0.245, 0.090]",
    function (g) {
      var toks = ["The", "cat", "sat"], raw = [4, 2, 0], sc = [2, 1, 0], w = [0.665, 0.245, 0.090], i, bars = [];
      TX(g, 120, 104, "query: \"sat\"", { "font-size": 17, "font-weight": 700, fill: C.purple });
      for (i = 0; i < 3; i++) {
        var x = 260 + i * 220;
        S("rect", { x: x - 60, y: 120, width: 120, height: 44, rx: 9, fill: "#151b23", stroke: i === 2 ? C.purple : C.line, "stroke-width": 2 }, g);
        TX(g, x, 149, toks[i], { "font-size": 19, "font-weight": 700, fill: i === 2 ? C.purple : C.ink, "text-anchor": "middle" });
        TX(g, x, 212, String(raw[i]), { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        TX(g, x, 258, String(sc[i]), { "font-size": 20, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        var bh = w[i] * 84;
        var bar = S("rect", { x: x - 40, y: 330, width: 80, height: 0, rx: 6, fill: i === 0 ? C.teal : C.grey }, g);
        var lab = TX(g, x, 358, w[i].toFixed(3), { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        bars.push({ bar: bar, lab: lab, bh: bh });
      }
      TX(g, 120, 212, "q·k raw", { "font-size": 15, fill: C.sub });
      TX(g, 120, 258, "÷ √d = 2", { "font-size": 15, fill: C.blue });
      TX(g, 120, 306, "softmax w", { "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "scaled scores" },
        { x: 480, c: C.teal, label: "top weight" },
        { x: 780, c: C.grey, label: "tokens mixed" }
      ]);
      ctr.set(["[2,1,0]", "0.665", "3"]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3 - 1.4 - i2 * 0.3, 0, 1);
            bars[i2].bar.setAttribute("height", (bars[i2].bh * on).toFixed(1));
            bars[i2].bar.setAttribute("y", (330 - bars[i2].bh * on).toFixed(1));
            bars[i2].lab.setAttribute("opacity", on);
          }
        }
      };
    });

  /* ============ scene 3 — multi-head ============ */
  step("One head is not enough: run several attention heads in parallel, each learning its own relations.",
    "toy: 3 heads on the same query — syntax-ish, semantics-ish, position-ish rows, then concatenated",
    function (g) {
      var heads = [
        { lab: "head 1 · who-did-what", w: [0.665, 0.245, 0.090], c: C.teal },
        { lab: "head 2 · what-goes-with", w: [0.100, 0.700, 0.200], c: C.blue },
        { lab: "head 3 · nearby tokens", w: [0.200, 0.100, 0.700], c: C.purple }
      ], toks = ["The", "cat", "sat"], i, j;
      S("rect", { x: 60, y: 210, width: 130, height: 52, rx: 10, fill: "#151b23", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 125, 243, "sat (q)", { "font-size": 18, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        var hy = 140 + i * 105;
        S("path", { d: "M190 236 C 230 236, 240 " + (hy + 26) + ", 280 " + (hy + 26), stroke: heads[i].c, "stroke-width": 2, fill: "none", opacity: 0.7 }, g);
        TX(g, 290, hy + 4, heads[i].lab, { "font-size": 14, fill: heads[i].c, "font-weight": 700 });
        for (j = 0; j < 3; j++) {
          var bw = heads[i].w[j] * 150;
          S("rect", { x: 290, y: hy + 16 + j * 22, width: bw, height: 14, rx: 4, fill: heads[i].c, opacity: 0.35 + heads[i].w[j] * 0.65 }, g);
          TX(g, 290 + bw + 8, hy + 28 + j * 22, toks[j] + " " + heads[i].w[j].toFixed(2), { "font-size": 12, fill: C.sub });
        }
      }
      S("path", { d: "M560 160 C 650 160, 710 200, 776 224", stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      S("rect", { x: 780, y: 196, width: 130, height: 80, rx: 10, fill: "#151b23", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 845, 228, "concat", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 845, 252, "+ project", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "heads (toy)" },
        { x: 590, c: C.teal, label: "dims per head" },
        { x: 820, c: C.orange, label: "output = concat" }
      ]);
      ctr.set(["3", "d/3", "yes"]);
      return { update: function () {} };
    });

  /* ============ scene 4 — the block ============ */
  step("One transformer block: attention mixes, FFN refines, residuals carry the signal through.",
    "x → attention → ⊕ → norm → FFN → ⊕ → out — the orange skips are the residual connections",
    function (g) {
      var cx = 480;
      function box(y, w, h, lab, col) {
        S("rect", { x: cx - w / 2, y: y, width: w, height: h, rx: 10, fill: "#151b23", stroke: col, "stroke-width": 2 }, g);
        TX(g, cx, y + h / 2 + 6, lab, { "font-size": 17, "font-weight": 700, fill: col, "text-anchor": "middle" });
      }
      box(96, 300, 42, "multi-head self-attention", C.teal);
      box(182, 300, 42, "add & norm  ⊕", C.orange);
      box(268, 300, 42, "feed-forward (per token)", C.blue);
      box(354, 300, 42, "add & norm  ⊕", C.orange);
      S("path", { d: "M" + cx + " 138 L" + cx + " 182", stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M" + cx + " 224 L" + cx + " 268", stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M" + cx + " 310 L" + cx + " 354", stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M330 117 L270 117 L270 203 L330 203", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      S("path", { d: "M330 289 L270 289 L270 375 L330 375", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      TX(g, 258, 160, "skip", { "font-size": 13, fill: C.orange, "text-anchor": "end" });
      TX(g, 258, 332, "skip", { "font-size": 13, fill: C.orange, "text-anchor": "end" });
      var pulse = S("circle", { cx: cx, cy: 96, r: 7, fill: C.teal }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "attention: mixes tokens" },
        { x: 480, c: C.blue, label: "FFN: per token" },
        { x: 780, c: C.orange, label: "residuals: keep grads alive" }
      ]);
      ctr.set(["mix", "refine", "skip"]);
      return {
        update: function (t) {
          pulse.setAttribute("cy", (96 + 300 * ease(t)).toFixed(1));
        }
      };
    });

  /* ============ scene 5 — stack + next token ============ */
  step("Stack the block N times, then a softmax over the vocabulary picks the next token.",
    "toy next-token: logits [2.5, 1, 0] → \"mat\" 0.766 · \"ran\" 0.171 · \"…\" 0.063 — that's how GPT-style models generate",
    function (g) {
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 80, y: 130 + i * 46, width: 240, height: 38, rx: 8, fill: "#151b23", stroke: C.teal, "stroke-width": 2, opacity: 1 - i * 0.25 }, g);
        TX(g, 200, 155 + i * 46, i === 0 ? "transformer block" : "block", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 200, 300, "× N  (8 → 100+ blocks)", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 200, 340, "\"The cat sat on the ___\"", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M320 188 L472 188 L472 148 L560 148 L560 152", stroke: C.line, "stroke-width": 2, fill: "none" }, g);
      S("polygon", { points: "554,150 566,150 560,158", fill: C.sub }, g);
      var cand = [["mat", 0.766, C.teal], ["ran", 0.171, C.blue], ["…", 0.063, C.grey]], by = 150;
      for (i = 0; i < 3; i++) {
        TX(g, 430, by + 26, cand[i][0], { "font-size": 18, "font-weight": 700, fill: cand[i][2] });
        var bw = cand[i][1] * 380;
        S("rect", { x: 520, y: by + 8, width: bw, height: 26, rx: 6, fill: cand[i][2], opacity: 0.85 }, g);
        TX(g, 520 + bw + 10, by + 27, cand[i][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: C.sub });
        by += 56;
      }
      TX(g, 430, 350, "softmax over the whole vocabulary (toy: 3 words)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "blocks stacked" },
        { x: 480, c: C.blue, label: "next token" },
        { x: 780, c: C.orange, label: "its probability" }
      ]);
      ctr.set(["×N", "mat", "0.766"]);
      return { update: function () {} };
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
    TX(svg, 40, 54, "Inside a transformer block", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attention mixes tokens together, the FFN refines each one — repeat the block N times.", { "font-size": 17, fill: C.sub });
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