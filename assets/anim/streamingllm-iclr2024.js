/* StreamingLLM (arXiv 2309.17453, ICLR 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/streamingllm-iclr2024.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — the failure and the fix (Figure 1) ============ */
  step("Four ways to serve an unbounded stream. Window attention is fast but collapses; recomputation is good but quadratic; StreamingLLM keeps both qualities.",
    "Llama-2-13B on the first PG-19 book (65K tokens) — perplexities from Figure 1 of the paper",
    function (g) {
      TX(g, 40, 122, "Serving a 65K-token stream with a model pre-trained on length L", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var cards = [
        { n: "Dense attention", cx: "O(T\u00B2)", p: "5641", col: C.red, note: ["cache grows forever;", "quality drops past the", "pre-training length"] },
        { n: "Window attention", cx: "O(TL)", p: "5158", col: C.red, note: ["efficient \u2014 but sinks are", "evicted, so perplexity", "collapses at the cache edge"] },
        { n: "Recomputation", cx: "O(TL\u00B2)", p: "5.43", col: C.orange, note: ["quality is preserved,", "but the window is rebuilt", "every single token"] },
        { n: "StreamingLLM", cx: "O(TL)", p: "5.40", col: C.teal, note: ["4 sink tokens + rolling", "window: recomputation-level", "quality at linear cost"] }
      ];
      var grps = [];
      cards.forEach(function (cd, i) {
        var x = 40 + i * 225, rg = S("g", {}, g); grps.push(rg);
        box(rg, x, 150, 205, 190, cd.col, null);
        TX(rg, x + 102, 184, cd.n, { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(rg, x + 102, 212, cd.cx, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(rg, x + 102, 258, cd.p, { "font-size": 30, fill: cd.col, "font-weight": 800, "text-anchor": "middle" });
        TX(rg, x + 102, 280, "PPL", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        cd.note.forEach(function (ln, j) {
          TX(rg, x + 102, 302 + j * 16, ln, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        });
      });
      TX(g, 480, 372, "StreamingLLM matches the slow baseline's quality while staying linear in stream length.",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "window attention PPL" },
        { x: 480, c: C.teal, label: "StreamingLLM PPL" },
        { x: 720, c: C.orange, label: "recomputation PPL" }
      ]);
      ctr.set(["5158", "5.40", "5.43"]);
      return {
        update: function (t) {
          grps.forEach(function (rg, i) { rg.setAttribute("opacity", clamp(ease(t) * 2.2 - i * 0.3, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — why sinks exist (softmax dump) ============ */
  step("Softmax weights must sum to 1. A query with nothing to look at still spends its whole mass \u2014 so training pushes it onto the earliest, always-visible tokens.",
    "Attention-logit averages of Llama-2-7B over 256 sentences (Figure 2); sink count and PPL from Tables 1\u20132",
    function (g) {
      box(g, 40, 128, 400, 168, C.line, null);
      TX(g, 60, 158, "Why a token becomes a sink", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var lines = [
        "1. softmax weights over the context sum to 1",
        "2. a query with no good match must still",
        "     spend its entire mass somewhere",
        "3. initial tokens are visible to every later",
        "     token \u2014 the cheapest dump target",
        "4. training leans on them: they are the",
        "     attention sinks"
      ];
      lines.forEach(function (ln, i) { TX(g, 60, 188 + i * 17, ln, { "font-size": 14, fill: C.sub }); });
      TX(g, 560, 150, "average attention mass per token", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var base = 320, hs = [150, 22, 14, 13, 12, 12, 11, 11];
      hs.forEach(function (h, i) {
        var x = 520 + i * 46;
        S("rect", { x: x, y: base - h, width: 32, height: h, rx: 4, fill: i === 0 ? C.teal : "#3a4654" }, g);
        TX(g, x + 16, base + 20, String(i), { "font-size": 13, fill: i === 0 ? C.teal : C.dim, "text-anchor": "middle" });
      });
      S("line", { x1: 510, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      arrow(g, 536, 158, 536, 162, C.teal);
      TX(g, 560, 176, "token 0", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var flow = ["evict the sinks", "mass lands on random tokens", "next-token distribution breaks"];
      flow.forEach(function (f, i) {
        var x = 60 + i * 300;
        box(g, x, 358, 260, 40, i === 2 ? C.red : C.line, null);
        TX(g, x + 130, 383, f, { "font-size": 14, fill: i === 2 ? C.red : C.sub, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400 });
        if (i < 2) arrow(g, x + 264, 378, x + 296, 378, C.dim);
      });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "sinks kept (default)" },
        { x: 480, c: C.ink, label: "semantic content of sinks" },
        { x: 720, c: C.red, label: "window-attention PPL (0 sinks)" }
      ]);
      ctr.set(["4", "0", "5158.07"]);
      return { update: function (t) { /* static diagram */ } };
    });

  /* ============ scene 3 — the rolling cache (Figure 4) ============ */
  step("The cache keeps frozen sinks plus the most recent tokens. Positions are re-indexed to the cache layout, so RoPE and ALiBi keep working without fine-tuning.",
    "Example from the paper: cache [0,1,2,3,6,7,8] while decoding token 9 gets positions [0,1,2,3,4,5,6,7]",
    function (g) {
      var x0 = 180, cw = 66, cwid = 56, chh = 34;
      var rows = [
        { y: 140, lab: "gen 7", st: ["s", "s", "s", "s", "r", "r", "r", "c", "-", "-"] },
        { y: 200, lab: "gen 8", st: ["s", "s", "s", "s", "e", "r", "r", "r", "c", "-"] },
        { y: 260, lab: "gen 9", st: ["s", "s", "s", "s", "e", "e", "r", "r", "r", "c"] }
      ];
      var cols = { s: C.orange, r: C.blue, e: C.dim, c: C.red };
      rows.forEach(function (rw) {
        TX(g, 60, rw.y + 22, rw.lab, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        rw.st.forEach(function (k, i) {
          if (k === "-") return;
          var x = x0 + i * cw, tok = i;
          var cell = S("rect", { x: x, y: rw.y, width: cwid, height: chh, rx: 6, fill: "#141b23", stroke: cols[k], "stroke-width": 1.6 }, g);
          if (k === "e") cell.setAttribute("stroke-dasharray", "4 3");
          TX(g, x + cwid / 2, rw.y + 22, String(tok), { "font-size": 14, fill: k === "e" ? C.dim : C.ink, "text-anchor": "middle", "font-weight": 700 });
        });
      });
      TX(g, 60, 322, "positions", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var pos = ["0", "1", "2", "3", "\u2013", "\u2013", "4", "5", "6", "7"];
      pos.forEach(function (p, i) {
        TX(g, x0 + i * cw + cwid / 2, 322, p, { "font-size": 14, fill: p === "\u2013" ? C.dim : C.teal, "text-anchor": "middle", "font-weight": 700 });
      });
      TX(g, 60, 352, "token 9 receives position 7, not 9 \u2014 the layout inside the cache decides, not the stream index.",
        { "font-size": 14, fill: C.sub });
      var leg = [
        { c: C.orange, t: "sink KV (frozen, tokens 0\u20133)" },
        { c: C.blue, t: "rolling recent window" },
        { c: C.dim, t: "evicted middle (dashed)" },
        { c: C.red, t: "token being generated" }
      ];
      leg.forEach(function (L, i) {
        var x = 60 + (i % 2) * 440, y = 384 + Math.floor(i / 2) * 26;
        S("rect", { x: x, y: y - 11, width: 16, height: 14, rx: 3, fill: "none", stroke: L.c, "stroke-width": 1.6 }, g);
        TX(g, x + 26, y, L.t, { "font-size": 13, fill: C.sub });
      });
      var ctr = makeCounters(g, [
        { x: 700, c: C.orange, label: "sink tokens" },
        { x: 850, c: C.blue, label: "fine-tuning needed" }
      ]);
      ctr.set(["4", "0"]);
      return { update: function (t) { /* static diagram */ } };
    });

  /* ============ scene 4 — how many sinks (Table 2) ============ */
  step("One or two initial tokens are not enough; four recover perplexity almost completely; eight add nothing. Four becomes the default split.",
    "StreamingLLM PPL on 400K PG19 tokens, Llama-2-7B, cache configs x+y (Table 2) \u2014 log-scaled bars",
    function (g) {
      TX(g, 40, 128, "How many initial tokens does StreamingLLM need?  (Llama-2-7B, 400K tokens)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var data = [
        { cfg: "0+4096 (window)", v: 3359.95, col: C.red },
        { cfg: "1+4095", v: 11.88, col: C.orange },
        { cfg: "2+4094", v: 10.51, col: C.orange },
        { cfg: "4+4092", v: 9.59, col: C.teal },
        { cfg: "8+4088", v: 9.54, col: C.teal }
      ];
      var hi = Math.log10(3400), bars = [], vals = [];
      data.forEach(function (d, i) {
        var y = 160 + i * 48;
        TX(g, 210, y + 20, d.cfg, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 224, y: y, width: 0, height: 28, rx: 5, fill: d.col }, g));
        vals.push(TX(g, 234, y + 20, String(d.v), { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
        d._w = Math.log10(d.v) / hi * 620;
      });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "PPL with 0 sinks" },
        { x: 480, c: C.teal, label: "PPL with 4 sinks" },
        { x: 720, c: C.ink, label: "PPL with 8 sinks" }
      ]);
      ctr.set(["3359.95", "9.59", "9.54"]);
      return {
        update: function (t) {
          data.forEach(function (d, i) {
            var f = clamp(ease(t) * 1.7 - i * 0.13, 0, 1);
            bars[i].setAttribute("width", d._w * f);
            vals[i].setAttribute("opacity", clamp(f * 1.5 - 0.5, 0, 1));
            vals[i].setAttribute("x", 234 + d._w * f);
          });
        }
      };
    });

  /* ============ scene 5 — headline (Tables 5, Figure 10) ============ */
  step("Streamed question answering matches the one-shot baseline where window attention scores single digits and dense attention runs out of memory \u2014 at up to 22.2x lower per-token latency.",
    "ARC accuracy at cache 1024, Llama-2 chat (Table 5); speedup vs recomputation at cache 4096 (Figure 10)",
    function (g) {
      TX(g, 40, 128, "Streamed ARC, Llama-2-7B (cache 1024, %)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var bars = [
        { lab: "One-shot", e: 71.25, c: 53.16, col: C.sub },
        { lab: "Window", e: 3.58, c: 1.39, col: C.red },
        { lab: "StreamingLLM", e: 71.34, c: 55.03, col: C.teal }
      ];
      var rects = [], vts = [];
      bars.forEach(function (b, i) {
        var y = 156 + i * 62;
        TX(g, 40, y + 16, b.lab, { "font-size": 15, fill: C.ink, "font-weight": i === 2 ? 700 : 400 });
        [["e", 0], ["c", 1]].forEach(function (ec) {
          var v = b[ec[0]], yy = y + ec[1] * 22 - 6;
          rects.push(S("rect", { x: 180, y: yy, width: 0, height: 14, rx: 4, fill: b.col, opacity: ec[1] ? 0.55 : 1 }, g));
          vts.push([TX(g, 188, yy + 11, String(v), { "font-size": 11, fill: C.bg, "font-weight": 700, opacity: 0 }), v, ec[1]]);
        });
        b._w = [b.e, b.c];
      });
      TX(g, 180, 348, "dark = Arc-Easy, light = Arc-Challenge (cache 1024)", { "font-size": 12, fill: C.dim });
      box(g, 560, 150, 360, 200, C.teal, null);
      TX(g, 740, 200, "22.2\u00D7", { "font-size": 52, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 740, 232, "faster per token at cache 4096", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 740, 262, "vs sliding-window recomputation,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 740, 282, "same memory footprint, one A6000", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 740, 316, "stable PPL across 4M-token streams (Figure 5)", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 600 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "StreamingLLM Arc-E" },
        { x: 480, c: C.red, label: "window attention Arc-E" },
        { x: 720, c: C.orange, label: "speedup at cache 4096" }
      ]);
      ctr.set(["71.34", "3.58", "22.2\u00D7"]);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = clamp(ease(t) * 1.8 - i * 0.18, 0, 1);
            for (var k = 0; k < 2; k++) {
              var idx = i * 2 + k, w = b._w[k] / 100 * 420 * f;
              rects[idx].setAttribute("width", w);
              var pair = vts[idx];
              pair[0].setAttribute("x", 180 + w + 6);
              pair[0].setAttribute("fill", pair[2] ? C.sub : C.ink);
              pair[0].setAttribute("opacity", clamp(f * 1.6 - 0.6, 0, 1));
            }
          });
        }
      };
    });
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
    TX(svg, 40, 54, "StreamingLLM: attention sinks for streaming", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four sinks + rolling window: stable 4M-token streaming, 22.2x faster than recomputation.",
      { "font-size": 17, fill: C.sub });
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
