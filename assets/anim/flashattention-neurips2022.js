/* flashattention-neurips2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTflashattention-neurips2022.js"></script>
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

    /* ============ scene 1 — the real bottleneck ============ */
  step("Attention is not compute-bound: the GPU spends its time shuttling the N×N matrix between memory levels.",
    "A100: HBM ≈ 1.9 TB/s vs on-chip SRAM ≈ 19 TB/s — 10× faster where the intermediates could live",
    function (g) {
      TX(g, 60, 140, "memory speed on an A100", { "font-size": 15, fill: C.dim });
      S("rect", { x: 60, y: 155, width: 133, height: 30, rx: 4, fill: C.grey }, g);
      TX(g, 205, 176, "HBM (off-chip) 1.9 TB/s", { "font-size": 16, fill: C.sub });
      S("rect", { x: 60, y: 200, width: 800, height: 30, rx: 4, fill: C.teal }, g);
      TX(g, 205, 221, "SRAM (on-chip) 19 TB/s — tiny, fast, already there", { "font-size": 16, "font-weight": 700, fill: C.bg });
      TX(g, 60, 290, "standard attention pays for it, round trip after round trip:", { "font-size": 15, fill: C.dim });
      var boxes = ["S = QKᵀ  →  write N×N to HBM", "softmax  →  read + write N×N", "P·V  →  read N×N again"];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 300, y: 310, width: 270, height: 52, rx: 8, fill: "#1a222c", stroke: C.red }, g);
        TX(g, 195 + i * 300, 332, boxes[i], { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        if (i < 2) TX(g, 345 + i * 300, 342, "→", { "font-size": 20, fill: C.dim });
      }
      TX(g, 60, 395, "the arithmetic was never the problem — the traffic is", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "HBM TB/s" },
        { x: 480, c: C.teal, label: "SRAM TB/s" },
        { x: 780, c: C.red, label: "N×N round trips" }
      ]);
      return { update: function (t) { ctr.set(["1.9", "19", fmt(3)]); } };
    });

  /* ============ scene 2 — toy block walk ============ */
  step("Toy: four tokens, block size 2. The full 4×4 softmax is reached by visiting two 2×2 score blocks.",
    "block 1 → m=2.0, l=1.37 · block 2 → rescale l, merge — identical output, never a full matrix on chip (toy numbers)",
    function (g) {
      var i, j;
      TX(g, 60, 140, "standard: full 4×4", { "font-size": 15, fill: C.red });
      for (j = 0; j < 4; j++) for (i = 0; i < 4; i++)
        S("rect", { x: 60 + i * 28, y: 150 + j * 27, width: 24, height: 24, rx: 3, fill: "#1a222c", stroke: C.red, opacity: 0.8 }, g);
      TX(g, 196, 210, "→", { "font-size": 22, fill: C.dim });
      TX(g, 250, 140, "FlashAttention: 2×2 blocks", { "font-size": 15, fill: C.teal });
      for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) {
        S("rect", { x: 250 + i * 28, y: 150 + j * 27, width: 24, height: 24, rx: 3, fill: "#1a222c", stroke: C.teal }, g);
        S("rect", { x: 400 + i * 28, y: 150 + j * 27, width: 24, height: 24, rx: 3, fill: "#1a222c", stroke: C.blue }, g);
      }
      TX(g, 250, 232, "block 1", { "font-size": 14, fill: C.teal });
      TX(g, 400, 232, "block 2", { "font-size": 14, fill: C.blue });
      S("rect", { x: 60, y: 260, width: 400, height: 76, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 80, 290, "block 1 scores [1.0, 2.0]", { "font-size": 15, fill: C.sub });
      TX(g, 80, 318, "m = 2.0 · l = e⁻¹ + e⁰ = 1.37", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 490, y: 260, width: 410, height: 76, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 510, 290, "block 2 scores [3.0, 0.5] — merge exactly", { "font-size": 15, fill: C.sub });
      TX(g, 510, 318, "m→3.0 · l = 1.37·e⁻¹ + 1.08 = 1.585", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 60, 380, "0.50 + 1.08 = 1.585  matches the full 4×4 softmax exactly", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "biggest block held" },
        { x: 480, c: C.blue, label: "final running l" },
        { x: 780, c: C.red, label: "N×N matrices written" }
      ]);
      return { update: function (t) { ctr.set(["2×2", "1.585", "0"]); } };
    });

  /* ============ scene 3 — running softmax merge ============ */
  step("The trick: carry a running max m and sum l, and merge each new block in closed form.",
    "exact merge — no approximation · backward recomputes every score block on-chip instead of storing it",
    function (g) {
      var rows = [
        ["new max", "m_new = max(m, rowmax(S_block))", C.teal],
        ["merge sum", "l = e^(m−m_new)·l + rowsum(e^(S−m_new))", C.blue],
        ["rescale output", "O = e^(m−m_new)·O + (P_block·V) / l", C.purple]
      ];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 140 + i * 68, width: 840, height: 54, rx: 10, fill: "#1a222c", stroke: rows[i][2] }, g);
        TX(g, 84, 173 + i * 68, rows[i][0], { "font-size": 16, "font-weight": 700, fill: rows[i][2] });
        TX(g, 320, 173 + i * 68, rows[i][1], { "font-size": 16, fill: C.ink });
      }
      S("rect", { x: 60, y: 352, width: 840, height: 44, rx: 10, fill: "#141a21", stroke: C.line }, g);
      TX(g, 480, 380, "backward: regenerate each score block from stored O, m, l — memory becomes linear", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "approximations" },
        { x: 480, c: C.blue, label: "stats kept per row" },
        { x: 780, c: C.orange, label: "memory in N" }
      ]);
      return { update: function (t) { ctr.set(["none", "2 (m, l)", "linear"]); } };
    });

  /* ============ scene 4 — one kernel, one load ============ */
  step("One CUDA kernel: K/V blocks load once, Q blocks sweep through, everything fuses before a single write-back.",
    "outer loop loads K_j, V_j from HBM · inner loop walks Q blocks · scores, mask, softmax, dropout, ×V all on-chip",
    function (g) {
      TX(g, 60, 140, "K blocks", { "font-size": 15, fill: C.sub });
      var names = [["K₁·V₁", "1"], ["K₁·V₁", "2"], ["K₂·V₂", "3"], ["K₂·V₂", "4"]];
      TX(g, 250, 140, "Q blocks", { "font-size": 15, fill: C.sub });
      var i;
      for (i = 0; i < 2; i++) {
        TX(g, 320 + i * 150, 172, "Q" + (i + 1), { "font-size": 15, "text-anchor": "middle", fill: C.teal });
        TX(g, 150, 196 + i * 110, "K" + (i + 1), { "font-size": 15, "text-anchor": "middle", fill: C.blue });
        for (var jj = 0; jj < 2; jj++) {
          S("rect", { x: 245 + jj * 150, y: 182 + i * 110, width: 150, height: 70, rx: 8, fill: "#1a222c", stroke: C.line }, g);
          TX(g, 320 + jj * 150, 222 + i * 110, "visit " + names[i * 2 + jj][1], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        }
      }
      S("rect", { x: 560, y: 160, width: 340, height: 200, rx: 12, fill: "#141a21", stroke: C.teal }, g);
      TX(g, 730, 192, "1 fused kernel", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 584, 224, "scores → mask → softmax", { "font-size": 15, fill: C.ink });
      TX(g, 584, 250, "→ dropout → ×V", { "font-size": 15, fill: C.ink });
      TX(g, 584, 276, "→ running-softmax merge", { "font-size": 15, fill: C.ink });
      TX(g, 584, 306, "write O once", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 584, 336, "proven optimal: Θ(N²d²/M) HBM", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "K/V loads" },
        { x: 480, c: C.teal, label: "kernel launches" },
        { x: 780, c: C.orange, label: "HBM law" }
      ]);
      return { update: function (t) { ctr.set([fmt(2), fmt(1), "Θ(N²d²/M)"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("Same perplexity, far fewer days: FlashAttention trains GPT-2 up to 3.5× faster on 8×A100.",
    "OpenWebText, identical PPL targets — and longer context stopped being memory-prohibitive",
    function (g) {
      var rows = [
        ["HF · small", 9.5, C.grey, ""],
        ["Megatron · small", 4.7, C.grey, "2.0×"],
        ["Flash · small", 2.7, C.teal, "3.5×"],
        ["HF · medium", 21.0, C.grey, ""],
        ["Megatron · medium", 11.5, C.grey, "1.8×"],
        ["Flash · medium", 6.9, C.blue, "3.0×"]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 158 + i * 44, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 260, y: 142 + i * 44, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 266, 158 + i * 44, rows[i][1].toFixed(1) + " days" + (rows[i][3] ? "  (" + rows[i][3] + ")" : ""), { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 260, 412, "wall-clock, PPL 18.2 (small) and 14.2–14.3 (medium) — identical quality", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "speedup, small" },
        { x: 480, c: C.blue, label: "speedup, medium" },
        { x: 780, c: C.orange, label: "memory in context" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 17 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 266 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.4, 0, 1));
          }
          ctr.set(["3.5×", "3.0×", "linear"]);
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
    TX(svg, 40, 54, "How FlashAttention dodges the memory wall", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Exact attention, but the N\u00d7N score matrix never touches memory \u2014 blocks computed on-chip with a running softmax.", { "font-size": 17, fill: C.sub });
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