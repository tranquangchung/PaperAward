/* FlashAttention IO-aware attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-flash-attention-io.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function grid(g, x, y, n, cell, col) {
    var i;
    for (i = 0; i <= n; i++) {
      S("line", { x1: x + i * cell, y1: y, x2: x + i * cell, y2: y + n * cell, stroke: col, "stroke-width": 1 }, g);
      S("line", { x1: x, y1: y + i * cell, x2: x + n * cell, y2: y + i * cell, stroke: col, "stroke-width": 1 }, g);
    }
  }

  /* ---------- scene 1 — the problem: N×N in slow memory ---------- */
  step("Standard attention writes the N×N score matrix and the softmax probabilities to HBM; FlashAttention never lets them leave SRAM.",
    "toy 6×6 attention · std: 2 × 36 = 72 numbers in HBM · flash: 0",
    function (g) {
      var LG = S("g", { opacity: 0 }, g);
      TX(LG, 240, 128, "STANDARD", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      ["Q", "K", "V"].forEach(function (q, i) {
        S("rect", { x: 70 + i * 90, y: 148, width: 64, height: 36, rx: 8, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, LG);
        TX(LG, 102 + i * 90, 172, q, { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      });
      S("line", { x1: 160, y1: 184, x2: 160, y2: 214, stroke: C.dim, "stroke-width": 3 }, LG);
      grid(LG, 60, 216, 6, 20, C.grey);
      S("line", { x1: 184, y1: 276, x2: 236, y2: 276, stroke: C.dim, "stroke-width": 3 }, LG);
      grid(LG, 238, 216, 6, 20, C.grey);
      TX(LG, 120, 362, "S = QKᵀ", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(LG, 298, 362, "P = softmax(S)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(LG, 210, 390, "both written to HBM", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var RG = S("g", { opacity: 0 }, g);
      TX(RG, 720, 128, "FLASHATTENTION", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 560, y: 148, width: 320, height: 176, rx: 12, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, RG);
      TX(RG, 720, 172, "SRAM — fast, on-chip", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      grid(RG, 590, 196, 2, 26, C.teal);
      S("rect", { x: 590, y: 196, width: 52, height: 52, fill: "#2dd4a7", opacity: 0.25 }, RG);
      S("rect", { x: 680, y: 196, width: 88, height: 26, rx: 6, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, RG);
      TX(RG, 724, 214, "K block", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 680, y: 230, width: 88, height: 26, rx: 6, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, RG);
      TX(RG, 724, 248, "V block", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      TX(RG, 590, 292, "m, l, o registers", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(RG, 590, 312, "updated per tile", { "font-size": 12, fill: C.dim });
      S("line", { x1: 720, y1: 324, x2: 720, y2: 352, stroke: C.grey, "stroke-width": 3, "stroke-dasharray": "4 4" }, RG);
      TX(RG, 740, 344, "0 N² writes", { "font-size": 13, "font-weight": 700, fill: C.teal });
      S("rect", { x: 560, y: 352, width: 320, height: 40, rx: 8, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, RG);
      TX(RG, 720, 377, "HBM — the N×N never lands here", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "numbers in HBM · std" },
        { x: 480, c: C.ink, label: "matrices S and P" },
        { x: 780, c: C.teal, label: "N² writes · flash" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          kids[0].setAttribute("opacity", clamp(e * 2.2, 0, 1));
          kids[1].setAttribute("opacity", clamp(e * 2.2 - 0.7, 0, 1));
          ctr.set([e > 0.4 ? "72" : "…", e > 0.6 ? "2" : "…", e > 0.85 ? "0" : "…"]);
        }
      };
    });

  /* ---------- scene 2 — tiling: slide an SRAM window ---------- */
  step("The SRAM window slides over K, V one block at a time; three running registers carry the softmax across tiles.",
    "toy: 3 keys, scores [1, 2, 3] · tiles: 1 key each · registers m, l, o updated per tile",
    function (g) {
      var KG = S("g", { opacity: 0 }, g);
      var keys = [
        { x: 250, lab: "k1 · s = 1", v: 10 },
        { x: 430, lab: "k2 · s = 2", v: 20 },
        { x: 610, lab: "k3 · s = 3", v: 30 }
      ];
      keys.forEach(function (k) {
        S("rect", { x: k.x, y: 140, width: 100, height: 40, rx: 8, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, KG);
        TX(KG, k.x + 50, 165, k.lab, { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      });
      var win = S("rect", { x: 238, y: 132, width: 124, height: 56, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 3 }, KG);
      TX(KG, 480, 210, "SRAM window = one block per tile", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var RP = S("g", { opacity: 0 }, g);
      TX(RP, 180, 244, "running registers (SRAM)", { "font-size": 14, "font-weight": 800, fill: C.teal });
      var rows = [
        "tile 1 · s = [1]      m = 1.00    l = 1.000    o = 10.00",
        "tile 2 · s = [2]      m = 2.00    l = 1.368    o = 23.68",
        "tile 3 · s = [3]      m = 3.00    l = 1.503    o = 38.71"
      ].map(function (s, i) {
        return TX(RP, 180, 280 + i * 40, s, { "font-size": 15, fill: i === 2 ? C.teal : C.sub, "font-family": "ui-monospace,monospace", opacity: 0 });
      });
      var noteRP = TX(RP, 180, 392, "old partials are rescaled by e^(m_old − m_new) — exact, one pass", { "font-size": 13, fill: C.dim, opacity: 0 });
      var noteG = TX(g, 760, 280, "only 3 registers", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var noteG2 = TX(g, 760, 302, "carry across tiles", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "tiles" },
        { x: 480, c: C.teal, label: "N² numbers in HBM" },
        { x: 780, c: C.ink, label: "final O" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          kids[0].setAttribute("opacity", clamp(e * 2.4, 0, 1));
          kids[1].setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          win.setAttribute("x", 238 + 180 * clamp(t * 3 - 0.05, 0, 2));
          rows.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 3.4 - i * 0.9, 0, 1)); });
          rows[2].setAttribute("opacity", clamp(t * 3.4 - 1.8, 0, 1));
          noteRP.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          noteG.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          noteG2.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set([e > 0.5 ? "3" : "…", "0", e > 0.85 ? "25.75" : "…"]);
        }
      };
    });

  /* ---------- scene 3 — online softmax math, toy ---------- */
  step("The tiled pass reproduces the full softmax exactly: block 2 rescales block 1's partial sum by one exponential factor.",
    "rescale e^(2−3) = 0.368 · l = 0.368 × 1.368 + 1 = 1.503 · O = 38.711 / 1.503 = 25.752 both ways",
    function (g) {
      var LP = S("g", { opacity: 0 }, g);
      TX(LP, 240, 128, "FULL SOFTMAX", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var lr = [
        "scores  s = [1, 2, 3]",
        "m = max(s) = 3",
        "e^(s−m) = [0.135, 0.368, 1.000]",
        "l = 0.135 + 0.368 + 1 = 1.503",
        "O = 38.711 / 1.503 = 25.752"
      ].map(function (s, i) {
        return TX(LP, 70, 172 + i * 46, s, { "font-size": 15, fill: i === 4 ? C.ink : C.sub, "font-family": "ui-monospace,monospace", opacity: 0 });
      });
      var RT = S("g", { opacity: 0 }, g);
      TX(RT, 720, 128, "TILED, ONE PASS", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var rr = [
        "block 1 [1,2]: m=2, l=1.368, o=23.679",
        "block 2 [3]: scale = e^(2−3) = 0.368",
        "l = 0.368 × 1.368 + 1 = 1.503",
        "o = 0.368 × 23.679 + 30 = 38.711",
        "O = 38.711 / 1.503 = 25.752"
      ].map(function (s, i) {
        return TX(RT, 520, 172 + i * 46, s, { "font-size": 15, fill: i === 1 ? C.orange : (i === 4 ? C.ink : C.sub), "font-family": "ui-monospace,monospace", opacity: 0 });
      });
      var CK = S("g", { opacity: 0 }, g);
      TX(CK, 480, 262, "=", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(CK, 480, 292, "identical ✓", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "rescale factor" },
        { x: 480, c: C.teal, label: "denominator l" },
        { x: 780, c: C.ink, label: "O, both ways" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          kids[0].setAttribute("opacity", clamp(e * 2.4, 0, 1));
          kids[1].setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          lr.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 3 - i * 0.5, 0, 1)); });
          rr.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 3 - i * 0.5, 0, 1)); });
          CK.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          ctr.set([e > 0.35 ? "0.368" : "…", e > 0.6 ? "1.503" : "…", e > 0.9 ? "25.752" : "…"]);
        }
      };
    });

  /* ---------- scene 4 — why it is faster ---------- */
  step("Same FLOPs, far fewer HBM bytes: attention is memory-bound, so shrinking traffic is the whole win.",
    "A100-class: ≈19 TB/s SRAM vs ≈2 TB/s HBM · traffic Θ(Nd + N²) → Θ(N²d²/M)",
    function (g) {
      var BG = S("g", { opacity: 0 }, g);
      S("line", { x1: 80, y1: 360, x2: 880, y2: 360, stroke: C.grey, "stroke-width": 2 }, BG);
      TX(BG, 250, 132, "HBM traffic", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var b1 = S("rect", { x: 150, y: 360, width: 80, height: 0, fill: C.red }, BG);
      var b2 = S("rect", { x: 270, y: 360, width: 80, height: 0, fill: C.teal }, BG);
      TX(BG, 190, 158, "Θ(Nd + N²)", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(BG, 310, 310, "Θ(N²d²/M)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(BG, 250, 384, "std vs flash", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(BG, 700, 132, "FLOPs", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var b3 = S("rect", { x: 600, y: 360, width: 80, height: 0, fill: C.blue }, BG);
      var b4 = S("rect", { x: 720, y: 360, width: 80, height: 0, fill: C.blue }, BG);
      TX(BG, 700, 196, "same O(N² d) for both", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(BG, 700, 384, "std vs flash", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 480, 404, "", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "SRAM bandwidth" },
        { x: 480, c: C.red, label: "HBM bandwidth" },
        { x: 780, c: C.teal, label: "bandwidth gap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          kids[0].setAttribute("opacity", clamp(e * 2.2, 0, 1));
          b1.setAttribute("height", 190 * e); b1.setAttribute("y", 360 - 190 * e);
          b2.setAttribute("height", 38 * e); b2.setAttribute("y", 360 - 38 * e);
          b3.setAttribute("height", 150 * e); b3.setAttribute("y", 360 - 150 * e);
          b4.setAttribute("height", 150 * e); b4.setAttribute("y", 360 - 150 * e);
          note.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note.textContent = "bytes, not flops, are the wall — tile so the N×N never reaches HBM";
          ctr.set([e > 0.4 ? "19 TB/s" : "…", e > 0.6 ? "2 TB/s" : "…", e > 0.85 ? "≈10×" : "…"]);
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
    TX(svg, 40, 54, "FlashAttention: exact, IO-aware attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The N×N score matrix is the bottleneck — tile it, keep a running softmax, write nothing.", { "font-size": 17, fill: C.sub });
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