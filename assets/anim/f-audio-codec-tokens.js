/* Neural audio codecs & RVQ tokens — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-audio-codec-tokens.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — the encoder cuts audio into frames ---------- */
  step("Scene 1 — the encoder cuts the waveform into frames: hop 320 at 24 kHz gives 75 frames per second.",
    "One second = 24000 samples = 384000 bits; this codec keeps 6000 of them.",
    function (g) {
      var pts = [], x;
      for (x = 70; x <= 430; x += 4) {
        var y = 210 + 38 * Math.sin(x * 0.11) * Math.sin(x * 0.031 + 1.2) + 10 * Math.sin(x * 0.53);
        pts.push(x + "," + y.toFixed(1));
      }
      var wav = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var wavLab = TX(g, 250, 300, "1 s @ 24 kHz = 24000 samples", { "font-size": 14, "font-family": MONO, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var arw = S("line", { x1: 450, y1: 210, x2: 500, y2: 210, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var arh = S("polygon", { points: "500,203 514,210 500,217", fill: C.teal, opacity: 0 }, g);
      var encLab = TX(g, 482, 180, "encoder", { "font-size": 13, "font-family": MONO, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cells = [], i;
      for (i = 0; i < 12; i++) {
        cells.push(S("rect", { x: 524 + i * 33, y: 185, width: 28, height: 50, rx: 4, fill: C.teal, opacity: 0 }, g));
      }
      var frLab = TX(g, 722, 300, "75 frames / s (hop 320)", { "font-size": 14, "font-family": MONO, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var els = [wav, wavLab, arw, arh, encLab, frLab].concat(cells);
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "samples / s", fs: 30 },
        { x: 480, c: C.teal, label: "frames / s", fs: 30 },
        { x: 780, c: C.orange, label: "compression", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var j = 0; j < els.length; j++) {
            els[j].setAttribute("opacity", clamp((t - j * 0.035) * 6, 0, 1));
          }
          for (var c2 = 0; c2 < cells.length; c2++) {
            cells[c2].setAttribute("opacity", clamp((t - 0.3 - c2 * 0.03) * 6, 0, 0.9));
          }
          counters.set(["24000", "75", "64×"]);
        }
      };
    });

  /* ---------- scene 2 — residual vector quantization ---------- */
  step("Scene 2 — residual vector quantization: Q1 picks (1,0) with error 0.224; Q2 codes the residual exactly.",
    "Tokens are indices: [0, 0] here; the decoder sums the picked vectors.",
    function (g) {
      var zChip = S("rect", { x: 55, y: 180, width: 135, height: 64, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var zTx = TX(g, 122, 216, "z = (0.9, 0.2)", { "font-size": 14, "font-family": MONO, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var a1 = S("line", { x1: 195, y1: 212, x2: 225, y2: 212, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var q1 = S("rect", { x: 230, y: 170, width: 140, height: 84, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var q1a = TX(g, 300, 196, "Q1", { "font-size": 15, "font-family": MONO, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var q1b = TX(g, 300, 220, "pick (1,0)", { "font-size": 13, "font-family": MONO, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var q1c = TX(g, 300, 242, "d = 0.224", { "font-size": 13, "font-family": MONO, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a2 = S("line", { x1: 375, y1: 212, x2: 412, y2: 212, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var r1Chip = S("rect", { x: 415, y: 180, width: 135, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var r1Tx = TX(g, 482, 216, "r₁ = (−0.1, 0.2)", { "font-size": 13, "font-family": MONO, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var a3 = S("line", { x1: 555, y1: 212, x2: 585, y2: 212, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var q2 = S("rect", { x: 590, y: 170, width: 140, height: 84, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var q2a = TX(g, 660, 196, "Q2", { "font-size": 15, "font-family": MONO, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var q2b = TX(g, 660, 220, "pick (−0.1, 0.2)", { "font-size": 13, "font-family": MONO, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var q2c = TX(g, 660, 242, "d = 0.000", { "font-size": 13, "font-family": MONO, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a4 = S("line", { x1: 735, y1: 212, x2: 772, y2: 212, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var sumChip = S("rect", { x: 780, y: 180, width: 110, height: 64, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var sumTx = TX(g, 835, 208, "ẑ = sum", { "font-size": 13, "font-family": MONO, fill: C.purple, "text-anchor": "middle", opacity: 0 });
      var sumTx2 = TX(g, 835, 228, "(0.9, 0.2)", { "font-size": 13, "font-family": MONO, fill: C.purple, "text-anchor": "middle", opacity: 0 });
      var tokTx = TX(g, 480, 310, "token stream: [0, 0]   →   2 tokens, zero error", { "font-size": 15, "font-family": MONO, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var els = [zChip, zTx, a1, q1, q1a, q1b, q1c, a2, r1Chip, r1Tx, a3, q2, q2a, q2b, q2c, a4, sumChip, sumTx, sumTx2, tokTx];
      var counters = makeCounters(g, [
        { x: 180, c: C.orange, label: "Q1 error", fs: 30 },
        { x: 480, c: C.teal, label: "error after Q2", fs: 30 },
        { x: 780, c: C.red, label: "tokens", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", clamp((t - i * 0.035) * 6, 0, 1));
          }
          counters.set(["0.224", "0.000", "2"]);
        }
      };
    });

  /* ---------- scene 3 — the token grid and the bitrate bill ---------- */
  step("Scene 3 — 75 frames/s × 8 quantizers = 600 tokens/s; 10 bits each gives 6 kbps, 64× smaller.",
    "Codebook size K sets bits per token: log2 1024 = 10.",
    function (g) {
      var rows = [], r, c, cells = [], ops = [];
      for (r = 0; r < 8; r++) {
        rows.push(TX(g, 242, 164 + r * 26, "Q" + (r + 1), { "font-size": 12, "font-family": MONO, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        for (c = 0; c < 10; c++) {
          var f = Math.abs(Math.sin(r * 7.3 + c * 2.9));
          ops.push(0.25 + 0.65 * f);
          cells.push(S("rect", { x: 250 + c * 36, y: 148 + r * 26, width: 30, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g));
        }
      }
      var bill = [], lines = [
        ["75 frames / s", C.ink], ["× 8 quantizers", C.ink], ["= 600 tokens / s", C.teal],
        ["× 10 bits (K = 1024)", C.ink], ["= 6000 bits / s", C.teal],
        ["vs 384000 bps raw → 64×", C.orange]
      ];
      for (r = 0; r < lines.length; r++) {
        bill.push(TX(g, 650, 172 + r * 30, lines[r][0], { "font-size": 16, "font-family": MONO, fill: lines[r][1], opacity: 0 }));
      }
      var els = rows.concat(bill);
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "tokens / s", fs: 30 },
        { x: 480, c: C.blue, label: "bits / token", fs: 30 },
        { x: 780, c: C.orange, label: "bitrate", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", clamp((t - i * 0.035) * 6, 0, 1));
          }
          for (var k = 0; k < cells.length; k++) {
            var col = k % 10;
            cells[k].setAttribute("opacity", ops[k] * clamp((t - 0.15 - col * 0.04) * 6, 0, 1));
          }
          counters.set(["600", "10", "6 kbps"]);
        }
      };
    });

  /* ---------- scene 4 — tokens are text: a language model predicts them ---------- */
  step("Scene 4 — discrete tokens are text: a language model predicts the stream, the decoder voices it.",
    "Bitrate modes trade quantizers for quality: M = 8 → 6 kbps, M = 2 → 1.5 kbps.",
    function (g) {
      var lab = TX(g, 480, 124, "tokens are text: a language model predicts the stream", { "font-size": 14, "font-family": MONO, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var nums = ["512", "77", "903", "12", "455", "88", "610", "3", "274", "41"], i;
      var chips = [], nts = [];
      for (i = 0; i < 10; i++) {
        chips.push(S("rect", { x: 100 + i * 76, y: 140, width: 48, height: 34, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
        nts.push(TX(g, 124 + i * 76, 162, nums[i], { "font-size": 14, "font-family": MONO, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var a1 = S("line", { x1: 480, y1: 182, x2: 480, y2: 210, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var a1h = S("polygon", { points: "473,210 487,210 480,222", fill: C.grey, opacity: 0 }, g);
      var lmBox = S("rect", { x: 300, y: 230, width: 360, height: 56, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var lmTx = TX(g, 480, 263, "language model: predict next tokens", { "font-size": 14, "font-family": MONO, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var a2 = S("line", { x1: 480, y1: 292, x2: 480, y2: 316, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g);
      var a2h = S("polygon", { points: "473,316 487,316 480,328", fill: C.grey, opacity: 0 }, g);
      var pts = [], x;
      for (x = 280; x <= 680; x += 4) {
        pts.push(x + "," + (360 + 20 * Math.sin(x * 0.16) * Math.sin(x * 0.045 + 0.8)).toFixed(1));
      }
      var wav = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var decLab = TX(g, 720, 365, "decoder → waveform", { "font-size": 13, "font-family": MONO, fill: C.sub, opacity: 0 });
      var els = [lab].concat(chips, nts, [a1, a1h, lmBox, lmTx, a2, a2h, wav, decLab]);
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "M = 8 quantizers", fs: 26 },
        { x: 480, c: C.blue, label: "M = 4", fs: 26 },
        { x: 780, c: C.orange, label: "M = 2", fs: 26 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", clamp((t - i * 0.028) * 6, 0, 1));
          }
          counters.set(["6 kbps", "3 kbps", "1.5 kbps"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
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
    TX(svg, 40, 54, "Neural codecs: waveform → RVQ tokens → waveform", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A codec compresses 16-bit audio 64× into discrete codebook indices a language model can predict.", { "font-size": 17, fill: C.sub });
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