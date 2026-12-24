/* rnn-t-arxiv2012 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTrnn-t-arxiv2012.js"></script>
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

    /* ============ scene 1 — three networks, one output ============ */
  step("The transducer is three pieces: H scans audio, F reads labels emitted so far, J mixes the two.",
    "CTC scored frames independently — here the joint sees acoustic evidence AND the words already committed",
    function (g) {
      var i;
      for (i = 0; i < 6; i++) {
        S("rect", { x: 60 + i * 50, y: 138, width: 38, height: 30, rx: 5, fill: "#1a222c", stroke: C.teal }, g);
        TX(g, 79 + i * 50, 158, i === 5 ? "…" : "x" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      S("rect", { x: 60, y: 190, width: 300, height: 44, rx: 8, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 210, 217, "H · transcription net (LSTM)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      S("path", { d: "M360 212 L 560 160", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 560, y: 140, width: 60, height: 40, rx: 6, fill: C.teal, opacity: 0.25 }, g);
      TX(g, 590, 165, "h_t", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      for (i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 50, y: 288, width: 38, height: 30, rx: 5, fill: "#1a222c", stroke: C.blue }, g);
        TX(g, 79 + i * 50, 308, i === 3 ? "…" : "y" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      S("rect", { x: 60, y: 250, width: 300, height: 26, rx: 6, fill: "none", stroke: "none" }, g);
      S("rect", { x: 60, y: 340, width: 300, height: 44, rx: 8, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 210, 367, "F · prediction net (labels so far)", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      S("path", { d: "M360 362 L 560 310", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("rect", { x: 560, y: 290, width: 60, height: 40, rx: 6, fill: C.blue, opacity: 0.25 }, g);
      TX(g, 590, 315, "g_u", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      S("rect", { x: 660, y: 200, width: 240, height: 70, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 780, 228, "J · joint", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      TX(g, 780, 252, "mix h_t with g_u", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M620 160 L 668 220", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M620 310 L 668 250", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("rect", { x: 660, y: 300, width: 240, height: 44, rx: 8, fill: C.purple, opacity: 0.2, stroke: C.purple }, g);
      TX(g, 780, 327, "P(next label) + blank", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      S("path", { d: "M780 270 L 780 296", fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "networks fused" },
        { x: 480, c: C.purple, label: "output distributions" },
        { x: 780, c: C.blue, label: "output length" }
      ]);
      return { update: function (t) { ctr.set([fmt(3), fmt(1), "any"]); } };
    });

  /* ============ scene 2 — the lattice ============ */
  step("Every monotonic path through the T×U lattice is one transcription: right = consume a frame, down = emit a label.",
    "blank steps go right, label steps go down — P(y|x) is the sum over ALL paths, computed exactly",
    function (g) {
      var t, u;
      for (t = 0; t <= 6; t++)
        TX(g, 130 + t * 70, 138, t === 0 ? "start" : "x" + t, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      for (u = 0; u <= 3; u++)
        TX(g, 90, 168 + u * 60, u === 0 ? "∅" : "y" + u, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      for (t = 0; t < 6; t++) for (u = 0; u < 3; u++)
        S("rect", { x: 130 + t * 70, y: 150 + u * 60, width: 56, height: 40, rx: 6, fill: "#141a21", stroke: C.line }, g);
      S("path", { d: "M158 170 H 298 V 230 H 368 V 290 H 480", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      S("path", { d: "M158 170 H 228 V 290 H 480", fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5", opacity: 0.8 }, g);
      TX(g, 520, 200, "solid: one reading", { "font-size": 15, fill: C.teal });
      TX(g, 520, 230, "dashed: another", { "font-size": 15, fill: C.blue });
      TX(g, 520, 280, "prob(y|x) =", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 520, 306, "sum over every", { "font-size": 15, fill: C.sub });
      TX(g, 520, 328, "such path", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "lattice size" },
        { x: 480, c: C.blue, label: "moves per path" },
        { x: 780, c: C.purple, label: "probability is" }
      ]);
      return { update: function (t) { ctr.set(["T × U", "monotone", "exact"]); } };
    });

  /* ============ scene 3 — context breaks the tie (toy) ============ */
  step("Toy: audio alone ties 'recognize speech' vs 'wreck a nice beach' — but the predictor's context breaks the tie.",
    "after emitting 'wreck a', F strongly favors the beach reading; J shifts probability even on neutral audio (toy numbers)",
    function (g) {
      TX(g, 60, 145, "audio alone — evidence tied", { "font-size": 16, fill: C.sub });
      var rows = [
        ["“recognize speech”", 50, C.grey],
        ["“wreck a nice beach”", 50, C.grey]
      ];
      var rows2 = [
        ["“recognize speech”", 20, C.grey],
        ["“wreck a nice beach”", 80, C.teal]
      ];
      var i;
      for (i = 0; i < 2; i++) {
        TX(g, 60, 190 + i * 44, rows[i][0], { "font-size": 16, fill: C.sub });
        S("rect", { x: 360, y: 172 + i * 44, width: rows[i][1] * 3.4, height: 26, rx: 4, fill: rows[i][2] }, g);
        TX(g, 366 + rows[i][1] * 3.4, 191 + i * 44, "50% (toy)", { "font-size": 14, fill: C.sub });
      }
      TX(g, 60, 300, "predictor has emitted “wreck a” — F pushes J", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (i = 0; i < 2; i++) {
        TX(g, 60, 345 + i * 44, rows2[i][0], { "font-size": 16, fill: C.sub });
        S("rect", { x: 360, y: 327 + i * 44, width: rows2[i][1] * 3.4, height: 26, rx: 4, fill: rows2[i][2] }, g);
        TX(g, 366 + rows2[i][1] * 3.4, 346 + i * 44, rows2[i][1] + "% (toy)", { "font-size": 14, fill: rows2[i][2] === C.teal ? C.teal : C.sub });
      }
      TX(g, 660, 200, "CTC: frames stay", { "font-size": 15, fill: C.dim });
      TX(g, 660, 222, "independent — a", { "font-size": 15, fill: C.dim });
      TX(g, 660, 244, "tie stays tied", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "tie, no context" },
        { x: 480, c: C.teal, label: "beach wins, toy" },
        { x: 780, c: C.purple, label: "extra data-ready net" }
      ]);
      return { update: function (t) { ctr.set(["50 / 50", "80 / 20", "F"]); } };
    });

  /* ============ scene 4 — train exactly on the lattice ============ */
  step("Training is one exact forward pass: each lattice cell = probability of the frame step plus the label step.",
    "gradients come from the exact log-likelihood — no frame-level label alignment, no approximation",
    function (g) {
      S("rect", { x: 60, y: 140, width: 840, height: 64, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 84, 168, "forward (Eq. 16)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 300, 168, "α(t,u) = α(t−1,u)·blank  +  α(t,u−1)·J(l_t, g_{u−1})", { "font-size": 16, fill: C.ink });
      TX(g, 300, 192, "horizontal: consume a frame   ·   vertical: emit a label", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 224, width: 840, height: 50, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 84, 254, "probability", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 300, 254, "P(y|x) = α(T,U) · blank(l_T, U)   — all paths summed by the recursion", { "font-size": 16, fill: C.ink });
      S("rect", { x: 60, y: 294, width: 840, height: 50, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 84, 324, "decoding", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 300, 324, "beam search, width 4000 — cached, one F step per extension", { "font-size": 16, fill: C.ink });
      TX(g, 60, 388, "the same lattice serves training, scoring and search", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "gradient source" },
        { x: 480, c: C.purple, label: "beam width" },
        { x: 780, c: C.blue, label: "cost per extension" }
      ]);
      return { update: function (t) { ctr.set(["exact", "4,000", "1 F step"]); } };
    });

  /* ============ scene 5 — TIMIT results ============ */
  step("On TIMIT the fused transducer beats its own parts: 23.2% phoneme error vs 25.5% for CTC alone.",
    "lower is better — and the predictor, trained on labels only here, is the piece that later ate real language data",
    function (g) {
      var rows = [
        ["prediction net alone", 72.9, C.grey, "72.9%"],
        ["CTC network alone", 25.5, C.blue, "25.5%"],
        ["Transducer (RNN-T)", 23.2, C.teal, "23.2%"],
        ["Dahl 2010 benchmark", 20.5, C.grey, "20.5%"]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 172 + i * 56, rows[i][0], { "font-size": 16, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 320, y: 154 + i * 56, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 326, 172 + i * 56, rows[i][3], { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 320, 374, "phoneme error rate · log-loss: 4.0 → 1.3 → 1.0 bits/phoneme", { "font-size": 14, fill: C.dim });
      TX(g, 320, 396, "converge: 58 / 96 / 76 epochs — alone / CTC / transducer", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RNN-T error" },
        { x: 480, c: C.blue, label: "CTC error" },
        { x: 780, c: C.orange, label: "log-loss (bits)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 5.6 * clamp(e * 5 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 326 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 5 - i - 0.4, 0, 1));
          }
          ctr.set(["23.2%", "25.5%", "1.0"]);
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
    TX(svg, 40, 54, "How the RNN-T fuses audio and language", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network \u2014 encoder, predictor, joint \u2014 that outputs any-length transcription, trains exactly on the lattice, and streams.", { "font-size": 17, fill: C.sub });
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