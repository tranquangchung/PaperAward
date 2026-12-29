/* X-vectors (ICASSP 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
(function () {
  "use strict";

  /* ---- Scene 1: three routes to a speaker embedding ---- */
  step("Three routes to one speaker embedding: two i-vector pipelines carry extra machinery; the x-vector learns a fixed-length vector from speaker labels alone.",
    "Systems of Table 1 · 3 s chunks in training, any length at test",
    function (g) {
      function box(p, x, y, w, h, l1, l2, l3, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, "stroke-width": 1.5 }, p);
        TX(p, x + w / 2, y + 24, l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(p, x + w / 2, y + 45, l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (l3) TX(p, x + w / 2, y + 63, l3, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g), g3 = S("g", { opacity: 0 }, g), g4 = S("g", { opacity: 0 }, g);
      TX(g1, 480, 128, "one utterance", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      box(g2, 45, 160, 270, 76, "i-vector (acoustic)", "60-d fbank features", "600-d extractor + UBM", C.red);
      box(g3, 345, 160, 270, 76, "i-vector (BNF)", "100-d bottleneck feats", "ASR DNN · needs transcripts", C.orange);
      box(g4, 645, 160, 270, 76, "x-vector (this paper)", "TDNN · no UBM", "learns from speaker labels", C.teal);
      S("line", { x1: 180, y1: 136, x2: 180, y2: 158, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 480, y1: 136, x2: 480, y2: 158, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 780, y1: 136, x2: 780, y2: 158, stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 480, 290, "each route ends in one fixed-length embedding", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 320, "PLDA scores: same speaker, or different?", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "x-vector params" },
        { x: 480, c: C.blue, label: "x-vector dims" },
        { x: 720, c: C.orange, label: "VoxCeleb speakers" }
      ]);
      return {
        update: function (t) {
          g1.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
          g2.setAttribute("opacity", ease(clamp(t * 4 - 0.8, 0, 1)));
          g3.setAttribute("opacity", ease(clamp(t * 4 - 1.4, 0, 1)));
          g4.setAttribute("opacity", ease(clamp(t * 4 - 2.0, 0, 1)));
          cnt.set(["4.2M", "512", "1,191"]);
        }
      };
    });

  /* ---- Scene 2: the TDNN + statistics pooling ---- */
  step("Inside the x-vector: five TDNN frame layers whose context grows 5 -> 9 -> 15 frames, statistics pooling over time, then the 512-d vector read out before segment 6's nonlinearity.",
    "Architecture of Table 1 · 4.2M parameters",
    function (g) {
      function fbox(p, x, y, w, h, l1, l2, col, hl) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: hl ? C.teal : col, "stroke-width": hl ? 2.5 : 1.3 }, p);
        TX(p, x + w / 2, y + 22, l1, { "font-size": 14, "font-weight": 700, fill: hl ? C.teal : C.ink, "text-anchor": "middle" });
        if (l2) TX(p, x + w / 2, y + 42, l2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      var row1 = S("g", { opacity: 0 }, g), ctx = S("g", { opacity: 0 }, g), row2 = S("g", { opacity: 0 }, g), hl = S("g", { opacity: 0 }, g);
      var labs = [["fbanks", "24-d · 25 ms"], ["TDNN 1", "ctx 5 · 120x512"], ["TDNN 2", "ctx 9 · 1536x512"],
        ["TDNN 3", "ctx 15 · 1536x512"], ["TDNN 4", "512x512"], ["TDNN 5", "512x1500"]];
      var i, x = 42;
      for (i = 0; i < 6; i++) {
        fbox(row1, x, 130, 132, 54, labs[i][0], labs[i][1], i === 0 ? C.line : C.blue, false);
        if (i < 5) {
          S("line", { x1: x + 132, y1: 157, x2: x + 143, y2: 157, stroke: C.dim, "stroke-width": 2 }, row1);
          S("polygon", { points: (x + 141) + ",152 " + (x + 149) + ",152 " + (x + 145) + ",161", fill: C.dim }, row1);
        }
        x += 145;
      }
      var chips = [["ctx 5", 253], ["ctx 9", 398], ["ctx 15", 543]];
      for (i = 0; i < 3; i++) {
        S("rect", { x: chips[i][1] - 27, y: 196, width: 54, height: 24, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, ctx);
        TX(ctx, chips[i][1], 213, chips[i][0], { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      }
      TX(ctx, 610, 213, "window grows with depth", { "font-size": 14, fill: C.sub });
      S("line", { x1: 142, y1: 232, x2: 142, y2: 258, stroke: C.dim, "stroke-width": 2 }, ctx);
      S("polygon", { points: "136,256 148,256 142,265", fill: C.dim }, ctx);
      TX(ctx, 162, 252, "T frames", { "font-size": 13, fill: C.dim });
      var l2 = [["statistics pooling", "mean + std over T -> 3000"], ["segment 6", "3000x512"], ["segment 7", "512x512"], ["softmax", "512xN speakers"]];
      x = 42;
      for (i = 0; i < 4; i++) {
        fbox(row2, x, 268, 200, 56, l2[i][0], l2[i][1], i === 0 ? C.orange : C.line, i === 1);
        if (i < 3) {
          S("line", { x1: x + 200, y1: 296, x2: x + 215, y2: 296, stroke: C.dim, "stroke-width": 2 }, row2);
          S("polygon", { points: (x + 213) + ",291 " + (x + 221) + ",291 " + (x + 217) + ",300", fill: C.dim }, row2);
        }
        x += 218;
      }
      TX(hl, 360, 356, "the x-vector: 512-d, one per utterance", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 360, y1: 326, x2: 360, y2: 340, stroke: C.teal, "stroke-width": 1.5 }, hl);
      var note = TX(g, 40, 388, "Pooling erases the time axis: a 3 s chunk and a 4-min call both yield 3000 numbers.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          row1.setAttribute("opacity", ease(clamp(t * 3.5, 0, 1)));
          ctx.setAttribute("opacity", ease(clamp(t * 3.5 - 0.9, 0, 1)));
          row2.setAttribute("opacity", ease(clamp(t * 3.5 - 1.6, 0, 1)));
          hl.setAttribute("opacity", ease(clamp(t * 3.5 - 2.3, 0, 1)));
          note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ---- Scene 3: the augmentation recipe ---- */
  step("Every training chunk is corrupted three ways and reverb-added: babble, music and noise at random SNRs, sources from MUSAN plus simulated rooms.",
    "Section 3.3 · 3 augmented copies per recording",
    function (g) {
      var rows = [];
      function mixrow(y, lab, dB, col, ticks) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 40, y + 19, lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        S("rect", { x: 320, y: y, width: 400, height: 26, rx: 6, fill: col, opacity: 0.28 }, grp);
        S("rect", { x: 320, y: y, width: 400, height: 26, rx: 6, fill: "none", stroke: col, "stroke-width": 1.3 }, grp);
        var tk = [];
        if (ticks) for (var k = 1; k < 3; k++) tk.push(S("line", { x1: 320 + k * 133, y1: y, x2: 320 + k * 133, y2: y + 26, stroke: col, "stroke-width": 1.5, opacity: 0 }, grp));
        TX(grp, 740, y + 19, dB, { "font-size": 14, fill: C.sub });
        rows.push({ grp: grp, tk: tk });
      }
      TX(g, 40, 116, "clean 3-s chunk (SWBD / SRE)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 320, y: 100, width: 400, height: 24, rx: 6, fill: C.blue, opacity: 0.18 }, g);
      S("rect", { x: 320, y: 100, width: 400, height: 24, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.2 }, g);
      mixrow(150, "babble", "3-7 talkers · 13-20 dB", C.orange, false);
      mixrow(200, "music", "5-15 dB", C.red, false);
      mixrow(250, "noise", "0-15 dB · new every 1 s", C.teal, true);
      mixrow(300, "reverb", "random room impulse resp.", C.blue, false);
      var note = TX(g, 40, 360, "Sources: MUSAN — 900+ noises, 42 h music, 60 h speech in 12 languages — plus simulated babble and rooms.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 40, 384, "The PLDA backend sees the same corruptions at scoring time (Section 4.2).", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "noise recordings" },
        { x: 480, c: C.red, label: "hours of music" },
        { x: 720, c: C.orange, label: "speech languages" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            rows[i].grp.setAttribute("opacity", ease(clamp(t * 3.5 - i * 0.5, 0, 1)));
            for (var k = 0; k < rows[i].tk.length; k++) rows[i].tk[k].setAttribute("opacity", clamp(t * 3 - 1.5 - k * 0.2, 0, 1));
          }
          note.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1));
          note2.setAttribute("opacity", clamp(t * 2.5 - 1.8, 0, 1));
          cnt.set(["900+", "42 h", "12"]);
        }
      };
    });
  /* ---- Scene 4: augmentation ablation, SITW EER ---- */
  step("SITW Core EER under four augmentation conditions. Augmenting the extractor's own training list is what helps — the acoustic i-vector even gets worse with it.",
    "Table 2 · EER %, lower is better",
    function (g) {
      var base = 380, sc = 22;
      legend(g, [
        { c: C.red, label: "i-vector (acoustic)" },
        { c: C.orange, label: "i-vector (BNF)" },
        { c: C.teal, label: "x-vector" }
      ], 116, 250);
      TX(g, 40, 146, "SITW Core EER: augmentation helps the trained net, not the UBM extractor.", { "font-size": 15, fill: C.sub });
      var conds = ["none", "PLDA aug.", "extractor aug.", "both augs."];
      var data = [
        [9.29, 9.10, 9.40],
        [8.64, 8.00, 7.56],
        [8.89, 7.27, 7.19],
        [8.04, 6.49, 6.00]
      ];
      var cols = [C.red, C.orange, C.teal];
      var bars = [], vals = [], labs = [];
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (var gi = 0; gi < 4; gi++) {
        var gx = 110 + gi * 195;
        labs.push(TX(g, gx + 97, 400, conds[gi], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (var bi = 0; bi < 3; bi++) {
          var bx = gx + 17 + bi * 56;
          bars.push({ r: S("rect", { x: bx, y: base, width: 48, height: 0, rx: 3, fill: cols[bi] }, g), v: data[gi][bi] });
          vals.push(TX(g, bx + 24, base - 6, String(data[gi][bi].toFixed(2)), { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 1.8 - (i % 12) * 0.045, 0, 1));
            var h = bars[i].v * sc * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", base - h);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - h - 5);
          }
          for (var j = 0; j < labs.length; j++) labs[j].setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
        }
      };
    });

  /* ---- Scene 5: headline — add VoxCeleb ---- */
  step("Add VoxCeleb to training and the x-vector dominates both i-vectors on both evals: SITW EER 4.16 vs 6.09 and 7.45 — a 44% gain over the acoustic baseline.",
    "Table 2 · Section 4.5 · EER %, lower is better",
    function (g) {
      var base = 380, sc = 22;
      legend(g, [
        { c: C.red, label: "i-vector (acoustic)" },
        { c: C.orange, label: "i-vector (BNF)" },
        { c: C.teal, label: "x-vector" }
      ], 116, 250);
      TX(g, 40, 146, "x-vector training now includes VoxCeleb: 1,191 speakers, ~20k recordings.", { "font-size": 15, fill: C.sub });
      var groups = [
        { cx: 260, lab: "SITW Core (English)", v: [7.45, 6.09, 4.16] },
        { cx: 660, lab: "SRE16 Cantonese (phone)", v: [9.23, 8.12, 5.71] }
      ];
      var cols = [C.red, C.orange, C.teal];
      var bars = [], vals = [], glabs = [];
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (var gi = 0; gi < 2; gi++) {
        var G = groups[gi];
        glabs.push(TX(g, G.cx, 400, G.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (var bi = 0; bi < 3; bi++) {
          var bx = G.cx - 108 + bi * 80;
          bars.push({ r: S("rect", { x: bx, y: base, width: 56, height: 0, rx: 3, fill: cols[bi], stroke: bi === 2 ? C.ink : "none", "stroke-width": bi === 2 ? 1 : 0 }, g), v: G.v[bi] });
          vals.push(TX(g, bx + 28, base - 6, G.v[bi].toFixed(2), { "font-size": 14, "font-weight": 700, fill: bi === 2 ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "EER gain vs acoustic" },
        { x: 480, c: C.blue, label: "EER gain vs BNF" },
        { x: 720, c: C.orange, label: "DCF gain vs acoustic" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 1.8 - (i % 6) * 0.1, 0, 1));
            var h = bars[i].v * sc * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", base - h);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - h - 6);
          }
          for (var j = 0; j < glabs.length; j++) glabs[j].setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
          cnt.set(["44%", "32%", "29%"]);
        }
      };
    });
})();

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
    TX(svg, 40, 54, "X-vectors: one TDNN, one speaker vector", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snyder, Garcia-Romero, Sell, Povey, Khudanpur · JHU / Butler / Brno Speech@FIT, ICASSP 2018",
      { "font-size": 16, fill: C.sub });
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