/* EnCodec: one codec, any bitrate — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/encodec-arxiv2022.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

(function () {
  step("encoder: 24,000 samples in, 75 frames out", "causal 1D conv with strides 2 x 4 x 5 x 8 = 320 - each frame is 13.3 ms of audio (toy: 1 second at 24 kHz)", function (g) {
    var wpts = [];
    for (var i = 0; i <= 240; i++) wpts.push((110 + i * 3).toFixed(1) + "," + (210 + 26 * Math.sin(i * 0.35) * (0.5 + 0.5 * Math.sin(i * 0.03))).toFixed(1));
    var wav = S("polyline", { points: wpts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
    var wl = TX(g, 110, 258, "1 s audio = 24,000 samples @ 24 kHz", { "font-size": 15, fill: C.sub, opacity: 0 });
    var struts = ["\u00D7 2", "\u00D7 4", "\u00D7 5", "\u00D7 8"];
    var chips = [];
    for (var j = 0; j < 4; j++) {
      var x = 130 + j * 110;
      var c = S("rect", { x: x, y: 300, width: 86, height: 44, rx: 8, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var t = TX(g, x + 43, 329, struts[j], { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      chips.push([c, t]);
    }
    var mult = TX(g, 570, 329, "= \u00F7 320", { "font-size": 18, "font-weight": 800, fill: C.ink, opacity: 0 });
    var a1 = arrow(g, 676, 322, 36, C.teal, 3);
    var fr = [];
    for (var f = 0; f < 15; f++) {
      var rc = S("rect", { x: 726 + f * 14, y: 298, width: 11, height: 48, rx: 2, fill: C.teal, opacity: 0 }, g);
      fr.push(rc);
    }
    var fl = TX(g, 726, 372, "75 frames / s", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
    var note = TX(g, 480, 160, "one frame = 320 samples = 13.3 ms \u2192 streaming latency is exactly one frame", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "samples per second" }, { x: 480, c: C.orange, label: "stride product" }, { x: 780, c: C.teal, label: "frames per second out" }]);
    return {
      update: function (t) {
        var e0 = ease(t / 0.2); wav.setAttribute("opacity", e0); wl.setAttribute("opacity", e0);
        note.setAttribute("opacity", ease((t - 0.1) / 0.15));
        for (var j = 0; j < 4; j++) { var e = ease((t - 0.2 - j * 0.08) / 0.12); chips[j][0].setAttribute("opacity", e); chips[j][1].setAttribute("opacity", e); }
        mult.setAttribute("opacity", ease((t - 0.55) / 0.12));
        a1.grow(ease((t - 0.6) / 0.12));
        for (var f = 0; f < 15; f++) fr[f].setAttribute("opacity", ease((t - 0.62 - f * 0.015) / 0.1) * 0.9);
        fl.setAttribute("opacity", ease((t - 0.82) / 0.14));
        ct.set(["24,000", "320", "75"]);
      }
    };
  });

  step("RVQ: each codebook chases the leftover residual", "codebook 1 grabs the coarse shape, codebook 2 fixes what 1 missed, and so on - 1024 entries each (toy)", function (g) {
    var bars = [["signal", 1.0, C.blue], ["\u2212 codebook 1", 0.38, C.teal], ["\u2212 codebook 2", 0.13, C.teal], ["\u2212 codebook 3", 0.04, C.teal]];
    for (var i = 0; i < 4; i++) {
      var y = 170 + i * 56;
      TX(g, 260, y + 20, bars[i][0], { "font-size": 15, fill: i === 0 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 0 ? 700 : 400 });
      var w = bars[i][1] * 380;
      var r = S("rect", { x: 280, y: y, width: w, height: 34, rx: 6, fill: bars[i][2], opacity: 0 }, g);
      var vt = TX(g, 280 + w + 12, y + 23, (bars[i][1] * 100).toFixed(0) + "% energy left", { "font-size": 15, "font-weight": 700, fill: bars[i][2], opacity: 0 });
      bars[i][3] = r; bars[i][4] = vt; bars[i][5] = w;
    }
    var cbs = [TX(g, 480, 150, "each codebook: nearest of 1,024 entries \u2192 one 10-bit int per frame", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 })];
    var note = TX(g, 480, 396, "dropping a codebook never corrupts the kept ones - the encoder never leaks a dropped layer's residual into them", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "entries per codebook" }, { x: 480, c: C.teal, label: "bits per second, one codebook" }, { x: 780, c: C.orange, label: "3 kbps setting (toy: 4 codebooks)" }]);
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          var e = ease((t - 0.08 - i * 0.16) / 0.18);
          bars[i][3].setAttribute("opacity", 0.85 * e);
          bars[i][3].setAttribute("width", bars[i][5] * e);
          bars[i][4].setAttribute("opacity", e);
          bars[i][4].setAttribute("x", 280 + bars[i][5] * e + 12);
          cbs[0].setAttribute("opacity", ease((t - 0.16 - i * 0.16) / 0.12));
        }
        note.setAttribute("opacity", ease((t - 0.8) / 0.16));
        ct.set(["1,024", lerp(0, 750, ease(t / 0.5)).toFixed(0), "3,000"]);
      }
    };
  });
  step("variable bandwidth: one model, any bitrate", "each training batch samples a random k (multiple of 4) codebooks to use - inference just keeps or drops the tail", function (g) {
    var rows = [[2, "1.5 kbps"], [8, "6 kbps"], [32, "24 kbps"]];
    var cells = [];
    for (var r = 0; r < 3; r++) {
      var y = 170 + r * 66;
      TX(g, 150, y + 24, "k = " + rows[r][0], { "font-size": 16, "font-weight": 700, fill: r === 2 ? C.ink : C.sub });
      TX(g, 150, y + 44, rows[r][1], { "font-size": 14, fill: r === 2 ? C.teal : C.dim });
      var line = [];
      for (var cIdx = 0; cIdx < 32; cIdx++) {
        var lit = cIdx < rows[r][0];
        var rc = S("rect", { x: 250 + cIdx * 19, y: y, width: 15, height: 40, rx: 3, fill: lit ? C.teal : C.dim, opacity: 0 }, g);
        line.push([rc, lit]);
      }
      cells.push(line);
    }
    var note = TX(g, 555, 396, "750 bps per codebook \u2192 any multiple of 4 layers = any bitrate from one network", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "models needed" }, { x: 480, c: C.orange, label: "bitrates covered" }, { x: 780, c: C.blue, label: "granularity (codebooks)" }]);
    return {
      update: function (t) {
        for (var r = 0; r < 3; r++) {
          for (var cIdx = 0; cIdx < 32; cIdx++) {
            var e = ease((t - 0.06 - cIdx * 0.012) / 0.08);
            cells[r][cIdx][0].setAttribute("opacity", (cells[r][cIdx][1] ? 0.9 : 0.12) * e);
          }
        }
        note.setAttribute("opacity", ease((t - 0.65) / 0.2));
        ct.set(["1", "5", "\u00D74"]);
      }
    };
  });

  step("one MS-STFT critic replaces the whole stack", "SoundStream needed MSD + Mono-STFT; one EnCodec critic scores higher (MUSHRA ablation)", function (g) {
    var wins = [2048, 1024, 512, 256, 128];
    var chips = [];
    for (var j = 0; j < 5; j++) {
      var x = 120 + j * 96;
      var c = S("rect", { x: x, y: 160, width: 84, height: 42, rx: 8, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var t = TX(g, x + 42, 187, String(wins[j]), { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      chips.push([c, t]);
    }
    var cl = TX(g, 120, 228, "STFT windows (overlapping scales)", { "font-size": 14, fill: C.dim, opacity: 0 });
    var a1 = arrow(g, 340, 250, 40, C.teal, 3);
    a1.g.setAttribute("transform", "rotate(90 340 250)");
    var crit = S("rect", { x: 190, y: 268, width: 300, height: 52, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
    var crt = TX(g, 340, 300, "1 multi-scale STFT critic", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var sc = [["SoundStream pair", 62.9, C.dim], ["MS-STFT (this paper)", 77.5, C.teal]];
    var bars = [];
    for (var i = 0; i < 2; i++) {
      var y = 258 + i * 62;
      TX(g, 830, y - 8, sc[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var w = (sc[i][1] - 50) / 30 * 220;
      var r = S("rect", { x: 690, y: y, width: w, height: 30, rx: 6, fill: sc[i][2], opacity: 0 }, g);
      var vt = TX(g, 690 + w + 10, y + 21, sc[i][1].toFixed(1), { "font-size": 17, "font-weight": 800, fill: sc[i][2], opacity: 0 });
      bars.push([r, vt, w, i]);
    }
    var note = TX(g, 480, 396, "plus a gradient-norm loss balancer: a dozen losses, no adversarial babysitting", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "STFT window scales" }, { x: 480, c: C.teal, label: "MUSHRA, MS-STFT critic" }, { x: 780, c: C.orange, label: "gain over SoundStream" }]);
    return {
      update: function (t) {
        for (var j = 0; j < 5; j++) { var e = ease((t - 0.05 - j * 0.06) / 0.1); chips[j][0].setAttribute("opacity", e); chips[j][1].setAttribute("opacity", e); }
        cl.setAttribute("opacity", ease((t - 0.3) / 0.12));
        a1.grow(ease((t - 0.35) / 0.12));
        var e1 = ease((t - 0.42) / 0.14); crit.setAttribute("opacity", e1); crt.setAttribute("opacity", e1);
        for (var i = 0; i < 2; i++) {
          var e = ease((t - 0.5 - i * 0.14) / 0.18);
          bars[i][0].setAttribute("opacity", 0.9 * e);
          bars[i][0].setAttribute("width", bars[i][2] * e);
          bars[i][1].setAttribute("opacity", e);
          bars[i][1].setAttribute("x", 690 + bars[i][2] * e + 10);
        }
        note.setAttribute("opacity", ease((t - 0.82) / 0.14));
        ct.set(["5", lerp(62.9, 77.5, ease((t - 0.5) / 0.3)).toFixed(1), "+14.6"]);
      }
    };
  });

  step("clean-speech MUSHRA: EnCodec wins at every bitrate", "0-100, higher is better; entropy-coded bitrates in brackets (paper's listening tests)", function (g) {
    var rows = [["EnCodec 1.5 kbps", 49.2, true], ["Lyra-v2 @ 3 kbps", 53.1, false], ["EnCodec 3 kbps", 67.0, true], ["Opus @ 12 kbps", 76.5, false], ["EnCodec 6 kbps", 83.1, true], ["EVS @ 9.6 kbps", 84.4, false]];
    var bars = [];
    for (var i = 0; i < 6; i++) {
      var y = 148 + i * 41;
      TX(g, 246, y + 20, rows[i][0], { "font-size": 14, fill: rows[i][2] ? C.ink : C.sub, "font-weight": rows[i][2] ? 700 : 400, "text-anchor": "end" });
      var w = rows[i][1] / 100 * 380;
      var r = S("rect", { x: 262, y: y, width: w, height: 28, rx: 6, fill: rows[i][2] ? C.teal : C.dim, opacity: 0 }, g);
      var vt = TX(g, 262 + w + 10, y + 20, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 800, fill: rows[i][2] ? C.teal : C.sub, opacity: 0 });
      bars.push([r, vt, w, i]);
    }
    var note = TX(g, 262, 396, "6 kbps (83.1) beats Opus at 2x bitrate (76.5); 3 kbps still tops Lyra-v2", { "font-size": 15, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "EnCodec 6 kbps MUSHRA" }, { x: 480, c: C.dim, label: "Opus 12 kbps MUSHRA" }, { x: 780, c: C.orange, label: "bitrate for that quality" }]);
    return {
      update: function (t) {
        for (var i = 0; i < 6; i++) {
          var e = ease((t - 0.05 - i * 0.09) / 0.16);
          bars[i][0].setAttribute("opacity", rows[i][2] ? 0.95 * e : 0.45 * e);
          bars[i][0].setAttribute("width", bars[i][2] * e);
          bars[i][1].setAttribute("opacity", e);
          bars[i][1].setAttribute("x", 262 + bars[i][2] * e + 10);
        }
        note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        ct.set([lerp(0, 83.1, ease(t / 0.6)).toFixed(1), "76.5", "\u00BD\u00D7"]);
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
    TX(svg, 40, 54, "EnCodec: one codec, any bitrate", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Neural codec streaming 1.5-24 kbps from one model - audio becomes tokens a language model can eat.", { "font-size": 17, fill: C.sub });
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