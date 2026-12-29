/* Stop Looking for Important Tokens in Multimodal Language Models: Duplication Matters More (EMNLP 2025)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wen-emnlp2025.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* the 576-token grid: 24 x 24 squares, index 0..575 */
  function grid(g, x0, y0, sz, gap) {
    var rects = [];
    for (var r = 0; r < 24; r++) for (var c = 0; c < 24; c++) {
      var i = r * 24 + c;
      rects.push({ i: i, el: S("rect", { x: x0 + c * (sz + gap), y: y0 + r * (sz + gap),
        width: sz, height: sz, rx: 1.5, fill: (i % 7 === 3 ? C.teal : C.blue), opacity: 0 }, g) });
    }
    return rects;
  }
  var PIVOTS = [26, 100, 173, 246, 320, 393, 467, 540];
  function isPivot(i) { return PIVOTS.indexOf(i) >= 0; }
  /* a token survives iff it is a pivot or NOT an eps-duplicate of EVERY pivot */
  function survives(i) { return isPivot(i) || i % 9 === 0; }

  /* ============ step 1 - the token flood ============ */
  step("Every image arrives as hundreds of visual tokens. LLaVA-1.5 emits 576 per image, LLaVA-Next 2,880. Attention is quadratic and the KV cache linear in this prefix, so prefill latency and memory are dominated by it.",
    "576 vision tokens per image; attention is O(n^2) and the KV cache grows linearly - the prefix dominates prefill.",
    function (g) {
      heading(g, "One image arrives as 576 visual tokens");
      panel(g, 56, 134, 344, 352, "LLaVA-1.5 vision tokens", C.dim);
      var cells = grid(g, 80, 176, 9, 4);
      var chipIn = chip(g, 600, 190, 220, 44, "instruction text tokens", C.blue, 14);
      var chipLLM = chip(g, 600, 262, 220, 44, "32 LLM layers, all tokens", C.ink, 14);
      var a1 = arrow(g, 404, 220, 486, 200, C.dim);
      var a2 = arrow(g, 404, 260, 486, 258, C.dim);
      TX(g, 490, 344, "KV cache cost:", { "font-size": 15, "font-weight": "600", fill: C.sub });
      var kv = hbar(g, 490, 356, 340, 16, C.red);
      var kvTx = TX(g, 490, 398, "LLaVA-Next-7B: 1,512 MB per batch, 22:51 prefill", { "font-size": 14, fill: C.sub });
      kvTx.setAttribute("opacity", 0);
      var note = TX(g, 490, 442, "Much of this mass is duplicated content: sky, wall, texture.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          cells.forEach(function (rc) {
            rc.el.setAttribute("opacity", 0.85 * seg(t, (rc.i / 576) * 0.45, (rc.i / 576) * 0.45 + 0.18));
          });
          chipIn.setAttribute("opacity", seg(t, 0.42, 0.55));
          a1.setAttribute("opacity", seg(t, 0.42, 0.55));
          chipLLM.setAttribute("opacity", seg(t, 0.5, 0.62));
          a2.setAttribute("opacity", seg(t, 0.5, 0.62));
          kv.set(seg(t, 0.58, 0.85));
          kvTx.setAttribute("opacity", seg(t, 0.8, 0.95));
          note.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    });

  /* ============ step 2 - pivot selection ============ */
  step("Step (a): after the second layer, DART selects 8 pivot tokens - under 2% of the sequence - by maximum key-norm. A pivot is not 'important'; it is a reference point for diverse content.",
    "Pivot choice barely matters: K-norm, V-norm, and random selection all work - 8 pivots is the sweet spot.",
    function (g) {
      heading(g, "Step (a): pick 8 pivots by maximum key-norm");
      panel(g, 56, 134, 344, 352, "layer-2 tokens", C.dim);
      var cells = grid(g, 80, 176, 9, 4);
      cells.forEach(function (rc) { rc.el.setAttribute("opacity", 0.28); });
      var piv = PIVOTS.map(function (i, n) {
        var rc = cells[i].el;
        rc.setAttribute("fill", C.orange);
        rc.setAttribute("opacity", 0);
        return { el: rc, n: n };
      });
      var chipK = chip(g, 620, 190, 250, 44, "max ||K|| over all keys", C.orange, 15);
      var a1 = arrow(g, 404, 210, 492, 196, C.dim);
      var chip8 = chip(g, 620, 268, 250, 44, "8 pivots, <= 2% of tokens", C.teal, 15);
      var a2 = arrow(g, 620, 214, 620, 244, C.dim);
      TX(g, 495, 340, "Pivots = reference points, not 'important' tokens.", { "font-size": 15, fill: C.sub });
      TX(g, 495, 368, "Too few (1-2): coverage collapses. Too many (20+):", { "font-size": 15, fill: C.sub });
      TX(g, 495, 396, "DART degenerates into importance pruning.", { "font-size": 15, fill: C.sub });
      var note = TX(g, 495, 442, "K-norm, V-norm and random pivots score alike.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          chipK.setAttribute("opacity", seg(t, 0, 0.12));
          a1.setAttribute("opacity", seg(t, 0.05, 0.18));
          piv.forEach(function (p) {
            var on = seg(t, 0.15 + p.n * 0.06, 0.15 + p.n * 0.06 + 0.1);
            p.el.setAttribute("opacity", on);
          });
          chip8.setAttribute("opacity", seg(t, 0.68, 0.8));
          a2.setAttribute("opacity", seg(t, 0.68, 0.8));
        }
      };
    });

  /* ============ step 3 - duplication scoring ============ */
  step("Step (b): every token's layer-2 key is compared with each pivot by cosine similarity (Eq. 7). Only key vectors are used and no attention matrix is materialized, so FlashAttention keeps working.",
    "dup(p_i, x_j) = p_i^T x_j / (||p_i|| ||x_j||) - cosine on keys only; the whole reduction costs < 0.08 s.",
    function (g) {
      heading(g, "Step (b): cosine score of every token vs each pivot");
      panel(g, 56, 134, 344, 352, "layer-2 keys", C.dim);
      var cells = grid(g, 80, 176, 9, 4);
      cells.forEach(function (rc) { rc.el.setAttribute("opacity", 0.28); });
      PIVOTS.forEach(function (i) { cells[i].el.setAttribute("fill", C.orange); cells[i].el.setAttribute("opacity", 1); });
      var q = cells[300].el;
      q.setAttribute("fill", C.ink); q.setAttribute("stroke", C.ink); q.setAttribute("stroke-width", 1.4);
      var p = panel(g, 460, 150, 456, 300, "dup scores for one token (Eq. 7)", C.dim);
      var rows = [["pivot p1", 0.62], ["pivot p2", 0.93], ["pivot p3", 0.44], ["pivot p4", 0.71]];
      var bars = [], epsX = 640 + 0.9 * 220;
      rows.forEach(function (r, n) {
        var y = 214 + n * 52;
        TX(g, 484, y + 13, r[0], { "font-size": 14, fill: C.sub });
        bars.push({ b: hbar(g, 640, y, 220, 18, C.blue), val: r[1], n: n });
      });
      S("line", { x1: epsX, y1: 196, x2: epsX, y2: 420, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var epsTx = TX(g, epsX, 188, "eps", { "font-size": 15, "font-weight": "700", fill: C.red, "text-anchor": "middle" });
      epsTx.setAttribute("opacity", 0);
      var note = TX(g, 484, 458, "Score above eps -> eps-duplicate of the pivot.", { "font-size": 14, fill: C.dim });
      var note2 = TX(g, 484, 480, "Keys only: FlashAttention keeps working.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      note2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (rc) {
            rc.b.set(rc.val * seg(t, 0.12 + rc.n * 0.1, 0.12 + rc.n * 0.1 + 0.22));
            if (rc.val > 0.9) rc.b.el.setAttribute("fill", t > 0.62 ? C.red : C.blue);
          });
          epsTx.setAttribute("opacity", seg(t, 0.55, 0.7));
          note.setAttribute("opacity", seg(t, 0.75, 0.9));
          note2.setAttribute("opacity", seg(t, 0.82, 0.97));
        }
      };
    });

  /* ============ step 4 - eps-duplicates vanish ============ */
  step("Step (c): tokens scoring above eps against a pivot are eps-duplicates. The kept set R is the union (Eq. 10): every pivot, plus every token that is NOT a duplicate of all pivots.",
    "A token survives if ANY pivot fails to duplicate it - deletion only hits tokens copying every pivot. 576 -> 64.",
    function (g) {
      heading(g, "Step (c): eps-duplicates are deleted, the rest kept");
      panel(g, 56, 134, 344, 352, "visual tokens before -> after", C.dim);
      var cells = grid(g, 80, 176, 9, 4);
      PIVOTS.forEach(function (i) { cells[i].el.setAttribute("fill", C.orange); });
      var cnt = TX(g, 500, 200, "576 -> 576", { "font-size": 30, "font-weight": "800", fill: C.ink });
      var chipR = chip(g, 640, 262, 300, 46, "R = P union U R_i  (Eq. 10)", C.teal, 16);
      var l1 = TX(g, 500, 320, "Deleted: tokens duplicating EVERY pivot", { "font-size": 15, fill: C.red });
      var l2 = TX(g, 500, 350, "(repeated sky, wall, texture regions)", { "font-size": 14, fill: C.dim });
      var l3 = TX(g, 500, 396, "Kept: 8 pivots + non-duplicates = 64 tokens", { "font-size": 15, fill: C.teal });
      var l4 = TX(g, 500, 442, "Theorem 1: output stays within K*sqrt(2(1-eps))*B", { "font-size": 14, fill: C.sub });
      [l1, l2, l3, l4].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          cells.forEach(function (rc) {
            var live = survives(rc.i);
            var base = 0.85;
            var kill = live ? 0 : seg(t, 0.1 + (rc.i / 576) * 0.55, 0.1 + (rc.i / 576) * 0.55 + 0.15);
            rc.el.setAttribute("opacity", live ? base : base * (1 - kill) + 0.06);
            if (!live && kill > 0.9) rc.el.setAttribute("fill", C.dim);
          });
          var prog = seg(t, 0.15, 0.8);
          cnt.textContent = "576 -> " + Math.round(lerp(576, 64, prog));
          chipR.setAttribute("opacity", seg(t, 0.05, 0.2));
          l1.setAttribute("opacity", seg(t, 0.25, 0.4));
          l2.setAttribute("opacity", seg(t, 0.3, 0.45));
          l3.setAttribute("opacity", seg(t, 0.6, 0.75));
          l4.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    });

  /* ============ step 5 - the payoff ============ */
  step("Payoff on LLaVA-Next-7B: pruning 2,880 tokens to 320 cuts prefill 2.99x and the KV cache to 168 MB, while 84.1% of the full-token score survives - well above importance pruners like FastV at 78.3%.",
    "Table 2: 12.8% of FLOPs, 2.99x faster prefill, 168 MB cache - training-free and FlashAttention-safe.",
    function (g) {
      heading(g, "Payoff: 2.99x faster prefill, 9x smaller cache, score kept");
      var x = 250, wF = 560;
      var groups = [
        { y: 170, title: "Prefill time (22:51 -> 7:38)", rows: [
          ["Vanilla", 1.0, C.dim, "22:51"], ["DART", 0.34, C.teal, "7:38 (2.99x)"] ] },
        { y: 272, title: "KV cache (1512 -> 168 MB)", rows: [
          ["Vanilla", 1.0, C.dim, "1512 MB"], ["DART", 0.11, C.teal, "168 MB (9x less)"] ] },
        { y: 374, title: "Avg benchmark score (full = 86.5)", rows: [
          ["Vanilla", 1.0, C.dim, "86.5"], ["FastV", 0.905, C.red, "78.3"], ["DART", 0.972, C.teal, "84.1"] ] }
      ];
      var els = [];
      groups.forEach(function (grp) {
        TX(g, 60, grp.y + 4, grp.title, { "font-size": 16, "font-weight": "700", fill: C.ink });
        grp.rows.forEach(function (r, n) {
          var y = grp.y + 18 + n * 24;
          var b = hbar(g, x, y, wF, 17, r[2]);
          var v = TX(g, x + wF + 12, y + 14, r[3], { "font-size": 14, fill: C.sub });
          v.setAttribute("opacity", 0);
          els.push({ b: b, v: v, frac: r[1], grp: grp.y, n: n });
        });
      });
      var note = TX(g, 60, 468, "Training-free plug-in: a mask over the key-value sequence; the untouched model runs unchanged.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          els.forEach(function (e) {
            var a = 0.05 + (e.grp / 480) * 0.25 + e.n * 0.05;
            e.b.set(e.frac * seg(t, a, a + 0.3));
            e.v.setAttribute("opacity", seg(t, a + 0.28, a + 0.4));
          });
          note.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "DART: Duplication Matters More", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wen et al., EMNLP 2025 - DART prunes visual tokens by duplication, not importance (arXiv 2502.11494).",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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