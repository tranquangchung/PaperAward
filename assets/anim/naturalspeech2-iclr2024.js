/* NaturalSpeech 2: skip the tokens — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/naturalspeech2-iclr2024.js"></script>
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

step("token TTS stretches the sequence - latents do not", "toy: 2 residual quantizers per frame double every sequence", function (g) {
  var i;
  TX(g, 100, 132, "token TTS (autoregressive)", { "font-size": 15, fill: C.sub });
  for (i = 0; i < 14; i++) {
    S("rect", { x: 100 + i * 52, y: 148, width: 44, height: 30, rx: 6, fill: "#131a22", stroke: C.line }, g);
    TX(g, 122 + i * 52, 168, "e" + ((i % 2) + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  }
  var warn = TX(g, 100, 212, "2 quantizers (toy) -> 14 tokens: AR skips and repeats words", { "font-size": 15, fill: C.red, opacity: 0 });
  TX(g, 100, 252, "NaturalSpeech 2 (parallel)", { "font-size": 15, fill: C.teal });
  var blocks = [];
  for (i = 0; i < 7; i++) blocks.push(S("rect", { x: 100 + i * 104, y: 268, width: 0, height: 30, rx: 6, fill: C.teal }, g));
  var note = TX(g, 100, 332, "same 7 frames: one summed vector each, 12.5 ms apart", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "ms per latent frame" }, { x: 480, c: C.red, label: "tokens per frame (toy)" }, { x: 780, c: C.teal, label: "vectors per frame" }]);
  return {
    update: function (t) {
      warn.setAttribute("opacity", ease((t - 0.25) / 0.15).toFixed(2));
      for (i = 0; i < 7; i++) blocks[i].setAttribute("width", (96 * ease((t - 0.4 - i * 0.05) / 0.12)).toFixed(1));
      note.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
      ct.set(["12.5", "2", "1"]);
    }
  };
});
step("one frame = one vector: the quantizers sum", "z = e1 + e2 + e3 - each quantizer codes what the last ones missed", function (g) {
  var i, r, cols = [C.blue, C.orange, C.teal];
  TX(g, 100, 118, "residual quantizers on one 12.5 ms frame", { "font-size": 15, fill: C.sub });
  var rowG = [];
  for (r = 0; r < 3; r++) {
    var rg = S("g", { opacity: 0 }, g);
    rowG.push(rg);
    var y = 150 + r * 64;
    TX(rg, 270, y + 19, "Q" + (r + 1) + " residual", { "font-size": 14, fill: C.sub });
    for (i = 0; i < 6; i++) {
      var sel = (i === r + 1);
      S("rect", { x: 400 + i * 30, y: y, width: 24, height: 26, rx: 4, fill: sel ? cols[r] : "#131a22", stroke: sel ? cols[r] : C.line, "stroke-width": 1.5 }, rg);
    }
    arrow(rg, 578, y + 13, 18, C.dim);
    S("rect", { x: 600, y: y - 2, width: 84, height: 30, rx: 6, fill: "#131a22", stroke: cols[r], "stroke-width": 1.5 }, rg);
    TX(rg, 642, y + 19, "e" + (r + 1), { "font-size": 15, "font-weight": 700, fill: cols[r], "text-anchor": "middle" });
  }
  var sumG = S("g", { opacity: 0 }, g);
  for (r = 0; r < 3; r++) arrow(sumG, 692, 163 + r * 64, 24, C.dim);
  S("rect", { x: 724, y: 150, width: 146, height: 154, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, sumG);
  TX(sumG, 797, 212, "z", { "font-size": 30, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(sumG, 797, 244, "e1 + e2 + e3", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(sumG, 797, 268, "one vector", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var note = TX(g, 100, 352, "summing keeps detail - no token order, no R-length sequence", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "quantizers (toy)" }, { x: 480, c: C.blue, label: "codes per book (toy)" }, { x: 780, c: C.teal, label: "summed vector z" }]);
  return {
    update: function (t) {
      for (r = 0; r < 3; r++) rowG[r].setAttribute("opacity", ease((t - 0.05 - r * 0.13) / 0.15).toFixed(2));
      sumG.setAttribute("opacity", ease((t - 0.5) / 0.2).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.75) / 0.15).toFixed(2));
      ct.set(["3", "6", "1"]);
    }
  };
});
step("a 3-second prompt sets the voice; predictors plan the frames", "toy: 4 phonemes -> 8/14/10/12 frames = 44 frames total", function (g) {
  var i, ph = ["hh", "aa", "l", "ow"], fr = [8, 14, 10, 12];
  TX(g, 100, 118, "3 s speech prompt", { "font-size": 14, fill: C.dim });
  var ppts = "";
  for (i = 0; i < 80; i++) ppts += (100 + i * 4) + "," + (150 + Math.sin(i * 0.5) * 16 * (0.4 + 0.6 * Math.sin(i * 0.13 + 1))).toFixed(1) + " ";
  S("polyline", { points: ppts, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
  var bars = [], pl = [], fl = [];
  for (i = 0; i < 4; i++) {
    var bx = 140 + i * 100;
    bars.push(S("rect", { x: bx, y: 320, width: 60, height: 0, rx: 4, fill: C.teal, opacity: 0.85 }, g));
    pl.push(TX(g, bx + 30, 310, ph[i], { "font-size": 14, "font-weight": 700, fill: C.bg, "text-anchor": "middle", opacity: 0 }));
    fl.push(TX(g, bx + 30, 320 - fr[i] * 8 - 8, String(fr[i]), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
  }
  S("rect", { x: 600, y: 120, width: 270, height: 200, rx: 10, fill: "#131a22", stroke: C.line }, g);
  TX(g, 615, 148, "pitch contour (toy)", { "font-size": 14, fill: C.sub });
  var cpts = "";
  for (i = 0; i < 23; i++) cpts += (620 + i * 10) + "," + (210 + Math.sin(i * 0.45) * 22).toFixed(1) + " ";
  var cont = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
  TX(g, 615, 268, "diffusion follows this plan", { "font-size": 14, fill: C.dim });
  TX(g, 615, 292, "no token order to get wrong", { "font-size": 14, fill: C.dim });
  var note = TX(g, 100, 380, "the plan fixes length up front - nothing to skip or repeat", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "prompt voice" }, { x: 480, c: C.teal, label: "toy frames planned" }, { x: 780, c: C.red, label: "predictors" }]);
  return {
    update: function (t) {
      for (i = 0; i < 4; i++) {
        var e = ease((t - 0.1 - i * 0.12) / 0.2);
        bars[i].setAttribute("height", (fr[i] * 8 * e).toFixed(1));
        bars[i].setAttribute("y", (320 - fr[i] * 8 * e).toFixed(1));
        pl[i].setAttribute("opacity", e > 0.9 ? "1" : "0");
        fl[i].setAttribute("opacity", e > 0.9 ? "1" : "0");
      }
      var ce = ease((t - 0.55) / 0.25);
      cont.setAttribute("points", cpts.split(" ").slice(0, Math.floor(23 * ce)).join(" "));
      note.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
      ct.set(["3 s", "44", "2"]);
    }
  };
});
step("denoise in parallel - 150 Euler steps, no token order", "z_T ~ N(0, I / 1.44); reverse ODE from pure noise to latents", function (g) {
  var i, rnd = mulberry32(7), cells = [], grays = ["#3a4653", "#46525f", "#2f3a46", "#515d6a"];
  TX(g, 100, 138, "latent frames: noise -> speech (toy strip)", { "font-size": 14, fill: C.dim });
  for (i = 0; i < 36; i++) {
    S("rect", { x: 100 + i * 21, y: 150, width: 17, height: 26, rx: 3, fill: grays[Math.floor(rnd() * 4)] }, g);
    cells.push(S("rect", { x: 100 + i * 21, y: 150, width: 17, height: 26, rx: 3, fill: C.teal, opacity: 0 }, g));
  }
  var tLab = TX(g, 100, 205, "t = 1.00", { "font-size": 15, fill: C.sub });
  S("rect", { x: 200, y: 196, width: 600, height: 6, rx: 3, fill: C.line }, g);
  var knob = S("circle", { cx: 200, cy: 199, r: 8, fill: C.orange }, g);
  var down = arrow(g, 430, 236, 26, C.dim);
  down.g.setAttribute("transform", "rotate(90 430 236)");
  S("rect", { x: 310, y: 272, width: 240, height: 48, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 430, 294, "codec decoder", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g, 430, 312, "latents -> waveform", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var right = arrow(g, 560, 296, 40, C.dim);
  var wpts = "";
  for (i = 0; i < 60; i++) wpts += (620 + i * 4) + "," + (296 + Math.sin(i * 0.6) * 22 * (0.4 + 0.6 * Math.sin(i * 0.17))).toFixed(1) + " ";
  var wave = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
  var note = TX(g, 100, 368, "sample several noises, keep the best by a speech scoring model", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "Euler steps" }, { x: 480, c: C.blue, label: "tau = 1.2^2" }, { x: 780, c: C.teal, label: "parallel pass" }]);
  return {
    update: function (t) {
      for (i = 0; i < 36; i++) cells[i].setAttribute("opacity", ease((t - 0.08 - i * 0.014) / 0.18).toFixed(2));
      var e = ease(t / 0.8);
      knob.setAttribute("cx", (200 + 600 * e).toFixed(1));
      tLab.textContent = "t = " + (1 - e).toFixed(2);
      down.grow(ease((t - 0.78) / 0.1));
      right.grow(ease((t - 0.82) / 0.1));
      wave.setAttribute("points", wpts.split(" ").slice(0, Math.floor(60 * ease((t - 0.85) / 0.13))).join(" "));
      note.setAttribute("opacity", ease((t - 0.9) / 0.1).toFixed(2));
      ct.set(["150", "1.44", "1"]);
    }
  };
});
step("zero-shot: judged on par with ground truth", "CMOS vs NS2 on LibriSpeech; WER under CTC ASR - lower is better", function (g) {
  var i;
  TX(g, 100, 128, "CMOS vs NS2 (LibriSpeech)", { "font-size": 15, fill: C.sub });
  S("line", { x1: 340, y1: 140, x2: 340, y2: 284, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 340, 302, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  TX(g, 100, 166, "Ground truth", { "font-size": 14, fill: C.sub });
  var bGT = S("rect", { x: 340, y: 150, width: 0, height: 24, rx: 3, fill: C.dim }, g);
  var vGT = TX(g, 362, 166, "+0.04", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 });
  TX(g, 100, 216, "NaturalSpeech 2", { "font-size": 14, "font-weight": 700, fill: C.teal });
  var bNS = S("rect", { x: 336, y: 200, width: 0, height: 24, rx: 3, fill: C.teal }, g);
  var vNS = TX(g, 352, 216, "0.00", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
  TX(g, 100, 244, "YourTTS", { "font-size": 14, fill: C.sub });
  var bYT = S("rect", { x: 340, y: 250, width: 0, height: 24, rx: 3, fill: C.red }, g);
  var vYT = TX(g, 119, 292, "-0.65", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
  S("line", { x1: 520, y1: 120, x2: 520, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 560, 128, "WER % (lower is better)", { "font-size": 15, fill: C.sub });
  TX(g, 560, 166, "NS2", { "font-size": 14, "font-weight": 700, fill: C.teal });
  var bW1 = S("rect", { x: 630, y: 150, width: 0, height: 24, rx: 3, fill: C.teal }, g);
  var vW1 = TX(g, 638, 166, "2.26", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
  TX(g, 560, 226, "YourTTS", { "font-size": 14, fill: C.sub });
  var bW2 = S("rect", { x: 630, y: 210, width: 0, height: 24, rx: 3, fill: C.red }, g);
  var vW2 = TX(g, 833, 226, "7.10", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
  var note = TX(g, 100, 360, "zero errors on 50 hard sentences - diffusion skips no words", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "CMOS gap to GT" }, { x: 480, c: C.blue, label: "SMOS (vs 2.03)" }, { x: 780, c: C.teal, label: "WER % (vs 7.10)" }]);
  return {
    update: function (t) {
      var e1 = ease((t - 0.1) / 0.25), e2 = ease((t - 0.3) / 0.25), e3 = ease((t - 0.5) / 0.25);
      bGT.setAttribute("width", (13.6 * e1).toFixed(1));
      vGT.setAttribute("opacity", e1 > 0.9 ? "1" : "0");
      bNS.setAttribute("width", (8 * e2).toFixed(1));
      vNS.setAttribute("opacity", e2 > 0.9 ? "1" : "0");
      bYT.setAttribute("x", (340 - 221 * e3).toFixed(1));
      bYT.setAttribute("width", (221 * e3).toFixed(1));
      vYT.setAttribute("opacity", e3 > 0.9 ? "1" : "0");
      var e4 = ease((t - 0.65) / 0.2);
      bW1.setAttribute("width", (62 * e4).toFixed(1));
      vW1.setAttribute("x", 630 + 62 * e4 + 8);
      vW1.setAttribute("opacity", e4 > 0.9 ? "1" : "0");
      var e5 = ease((t - 0.75) / 0.2);
      bW2.setAttribute("width", (195 * e5).toFixed(1));
      vW2.setAttribute("x", 630 + 195 * e5 + 8);
      vW2.setAttribute("opacity", e5 > 0.9 ? "1" : "0");
      note.setAttribute("opacity", ease((t - 0.9) / 0.1).toFixed(2));
      ct.set(["0.00", "3.28", "2.26"]);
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
    TX(svg, 40, 54, "NaturalSpeech 2: skip the tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Continuous codec latents + diffusion clone a voice from a 3-second prompt.", { "font-size": 17, fill: C.sub });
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