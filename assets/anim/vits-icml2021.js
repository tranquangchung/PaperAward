/* VITS: one model, text to waveform — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vits-icml2021.js"></script>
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

step("before: two models, two trainings | VITS: one conditional VAE", "one conditional VAE replaces acoustic model + vocoder, trained in a single stage", function (g) {
  var i;
  TX(g, 100, 140, "classic two-stage TTS", { "font-size": 15, fill: C.dim });
  var top = [[100, 100, "phonemes", C.line], [246, 130, "acoustic model", C.line], [422, 70, "mel", C.line], [538, 100, "vocoder", C.line], [684, 70, "wave", C.line]];
  var boxes = [];
  for (i = 0; i < top.length; i++) {
    boxes.push(S("rect", { x: top[i][0], y: 154, width: top[i][1], height: 44, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g));
    TX(g, top[i][0] + top[i][1] / 2, 181, top[i][2], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    if (i < top.length - 1) arrow(g, top[i][0] + top[i][1] + 4, 176, top[i + 1][0] - top[i][0] - top[i][1] - 12, C.dim);
  }
  TX(g, 100, 226, "2 training stages, mel as the hand-off", { "font-size": 14, fill: C.red });
  TX(g, 100, 286, "VITS - one conditional VAE", { "font-size": 15, fill: C.teal });
  var ar1 = arrow(g, 204, 324, 50, C.teal);
  S("rect", { x: 262, y: 302, width: 330, height: 46, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 427, 322, "flow prior + MAS + GAN", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g, 427, 341, "one training objective", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var ar2 = arrow(g, 600, 324, 50, C.teal);
  S("rect", { x: 658, y: 302, width: 80, height: 46, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 698, 330, "wave", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 100, y: 302, width: 100, height: 46, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 150, 330, "phonemes", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "model per stage" }, { x: 480, c: C.blue, label: "external aligners" }, { x: 780, c: C.orange, label: "MOS on LJ Speech" }]);
  return {
    update: function (t) {
      ar1.grow(ease((t - 0.3) / 0.25));
      ar2.grow(ease((t - 0.5) / 0.25));
      ct.set(["1", "0", t > 0.6 ? "4.43" : "…"]);
    }
  };
});
step("MAS dynamic programming discovers durations - no aligner, no labels", "toy 'hi there': durations 12 and 20 steps", function (g) {
  var chips = ["hh", "ay", "th", "er"], i;
  for (i = 0; i < 4; i++) {
    S("rect", { x: 100 + i * 92, y: 148, width: 76, height: 34, rx: 17, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 138 + i * 92, 170, chips[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  }
  TX(g, 470, 170, "+ 2 blanks (6 IPA tokens)", { "font-size": 14, fill: C.dim });
  var strip = [], x0 = 100, y0 = 218, p = 16, cs = 14;
  for (i = 0; i < 32; i++) {
    strip.push(S("rect", { x: x0 + i * p, y: y0, width: cs, height: cs, rx: 3, fill: i < 12 ? C.blue : C.teal, opacity: 0 }, g));
  }
  S("line", { x1: 100, y1: 248, x2: 100 + 12 * p - 2, y2: 248, stroke: C.blue, "stroke-width": 2 }, g);
  TX(g, 100 + 6 * p, 268, "12 steps (toy)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
  S("line", { x1: 100 + 12 * p + 2, y1: 248, x2: 100 + 32 * p - 2, y2: 248, stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 100 + 22 * p, 268, "20 steps (toy)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
  var n1 = TX(g, 100, 310, "MAS picks the monotonic alignment maximizing the ELBO", { "font-size": 15, fill: C.dim, opacity: 0 });
  var n2 = TX(g, 100, 336, "no ground-truth alignment exists - the model finds durations itself", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "IPA tokens, toy utterance" }, { x: 480, c: C.teal, label: "toy durations (steps)" }, { x: 780, c: C.orange, label: "alignment labels used" }]);
  return {
    update: function (t) {
      for (i = 0; i < 32; i++) strip[i].setAttribute("opacity", ease((t - 0.1 - i * 0.018) / 0.08).toFixed(2));
      n1.setAttribute("opacity", ease((t - 0.65) / 0.15).toFixed(2));
      n2.setAttribute("opacity", ease((t - 0.78) / 0.15).toFixed(2));
      ct.set(["6", "12 / 20", "0"]);
    }
  };
});
step("dequantize durations, then let a spline flow resample them", "toy: 12 - 0.3 = 11.7 -> 12;  20 - 0.9 = 19.1 -> 19", function (g) {
  var i, rows = [[12, 0.3, 11.7, 12], [20, 0.9, 19.1, 19]];
  var bl = [], tl = [], ul = [], ut = [], ar = [];
  for (i = 0; i < 2; i++) {
    var y = 160 + i * 70;
    TX(g, 268, y + 17, "d = " + rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    bl.push(S("rect", { x: 280, y: y, width: 0, height: 24, rx: 4, fill: C.blue }, g));
    ul.push(S("rect", { x: 0, y: y, width: 6, height: 24, rx: 2, fill: C.orange }, g));
    ut.push(TX(g, 0, y + 17, "- u " + rows[i][1], { "font-size": 14, fill: C.orange, opacity: 0 }));
    ar.push(arrow(g, 455 + i * 72, y + 12, 26, C.dim));
    tl.push(S("rect", { x: 488 + i * 72, y: y, width: 0, height: 24, rx: 4, fill: C.teal }, g));
  }
  var vals = [TX(g, 601, 177, "11.7 -> 12", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }), TX(g, 740, 247, "19.1 -> 19", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 })];
  var n1 = TX(g, 100, 310, "a neural-spline flow models the continuous durations", { "font-size": 15, fill: C.dim, opacity: 0 });
  var n2 = TX(g, 100, 336, "at inference it resamples rhythms - parallel TTS locks one", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "u, toy row 1" }, { x: 480, c: C.orange, label: "u, toy row 2" }, { x: 780, c: C.blue, label: "spline couplings" }]);
  return {
    update: function (t) {
      for (i = 0; i < 2; i++) {
        var at = 0.05 + i * 0.2;
        var e1 = ease((t - at) / 0.25);
        var wb = rows[i][0] * 9;
        bl[i].setAttribute("width", (wb * e1).toFixed(1));
        ul[i].setAttribute("x", (280 + wb * e1 - 6).toFixed(1));
        ul[i].setAttribute("opacity", e1 > 0.95 ? "1" : "0");
        ut[i].setAttribute("x", 280 + wb + 12);
        ut[i].setAttribute("opacity", e1 > 0.95 ? "1" : "0");
        ar[i].grow(ease((t - at - 0.2) / 0.15));
        var e2 = ease((t - at - 0.3) / 0.2);
        tl[i].setAttribute("width", (rows[i][2] * 9 * e2).toFixed(1));
        vals[i].setAttribute("opacity", e2 > 0.95 ? "1" : "0");
      }
      n1.setAttribute("opacity", ease((t - 0.6) / 0.18).toFixed(2));
      n2.setAttribute("opacity", ease((t - 0.75) / 0.18).toFixed(2));
      ct.set(["0.3", "0.9", "4"]);
    }
  };
});
step("the generator renders the waveform - no mel step", "HiFi-GAN generator consumes a random window of 32 frames", function (g) {
  var i;
  TX(g, 100, 150, "posterior latent frames (192 channels each)", { "font-size": 14, fill: C.dim });
  for (i = 0; i < 64; i++) S("rect", { x: 100 + i * 9, y: 160, width: 8, height: 8, rx: 2, fill: C.teal, opacity: 0.3 }, g);
  var win = [];
  for (i = 10; i < 42; i++) win.push(S("rect", { x: 100 + i * 9, y: 160, width: 8, height: 8, rx: 2, fill: C.teal }, g));
  var outline = S("rect", { x: 187, y: 155, width: 293, height: 18, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
  var winTx = TX(g, 334, 196, "random window: 32 frames", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var down = arrow(g, 240, 214, 26, C.dim);
  down.g.setAttribute("transform", "rotate(90 240 214)");
  S("rect", { x: 100, y: 248, width: 300, height: 56, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 250, 272, "HiFi-GAN generator", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g, 250, 292, "reads the latent window, writes samples", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var right = arrow(g, 408, 276, 44, C.dim);
  var wave = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 660, 330, "raw waveform out", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var note = TX(g, 100, 372, "no mel bottleneck - samples come straight out of the generator", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "latent channels" }, { x: 480, c: C.orange, label: "frames per window" }, { x: 780, c: C.blue, label: "mel stages" }]);
  return {
    update: function (t) {
      for (i = 0; i < 32; i++) win[i].setAttribute("opacity", ease((t - 0.08 - i * 0.012) / 0.06).toFixed(2));
      outline.setAttribute("opacity", ease((t - 0.45) / 0.15).toFixed(2));
      winTx.setAttribute("opacity", ease((t - 0.45) / 0.15).toFixed(2));
      down.grow(ease((t - 0.5) / 0.15));
      right.grow(ease((t - 0.55) / 0.15));
      var e = ease((t - 0.6) / 0.35), n = Math.floor(120 * e), pts = "";
      for (i = 0; i < n; i++) pts += (460 + i * 3.5).toFixed(1) + "," + (276 + Math.sin(i * 0.55) * 26 * (0.4 + 0.6 * Math.sin(i * 0.11))).toFixed(1) + " ";
      wave.setAttribute("points", pts);
      note.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
      ct.set(["192", "32", "0"]);
    }
  };
});
step("a multi-period discriminator judges raw waveforms", "periods 1, 2, 3, 5, 7, 11 + LS-GAN + feature matching", function (g) {
  var i, n = 100, pts1 = "", pts2 = "";
  for (i = 0; i < n; i++) {
    var x = 100 + i * 4;
    pts1 += x + "," + (140 + Math.sin(i * 0.32) * 20 * (0.5 + 0.5 * Math.sin(i * 0.07))).toFixed(1) + " ";
    pts2 += x + "," + (220 + Math.sin(i * 0.32 + 0.8) * 20 * (0.5 + 0.5 * Math.sin(i * 0.09 + 2))).toFixed(1) + " ";
  }
  TX(g, 100, 108, "real waveform", { "font-size": 14, fill: C.dim });
  var w1 = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 100, 188, "generated waveform", { "font-size": 14, fill: C.dim });
  var w2 = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
  var chipG = S("g", { opacity: 0 }, g);
  var periods = ["1", "2", "3", "5", "7", "11"];
  for (i = 0; i < 6; i++) {
    S("rect", { x: 90 + i * 76, y: 306, width: 66, height: 30, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, chipG);
    TX(chipG, 90 + i * 76 + 33, 326, "P=" + periods[i], { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  }
  var ar = arrow(g, 556, 321, 40, C.dim);
  S("rect", { x: 604, y: 294, width: 256, height: 54, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 732, 316, "multi-period discriminator", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g, 732, 336, "LS-GAN + feature matching", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var note = TX(g, 100, 388, "one objective: reconstruction + KL + duration + adversarial + FM", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "discriminator periods" }, { x: 480, c: C.teal, label: "loss terms" }, { x: 780, c: C.orange, label: "training stage" }]);
  return {
    update: function (t) {
      var e1 = ease(t / 0.3), e2 = ease((t - 0.15) / 0.3);
      w1.setAttribute("points", pts1.split(" ").slice(0, Math.floor(n * e1)).join(" "));
      w2.setAttribute("points", pts2.split(" ").slice(0, Math.floor(n * e2)).join(" "));
      chipG.setAttribute("opacity", ease((t - 0.45) / 0.2).toFixed(2));
      ar.grow(ease((t - 0.65) / 0.12));
      note.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
      ct.set(["6", "5", "1"]);
    }
  };
});
step("MOS on LJ Speech: past the best fine-tuned pipeline", "Ground truth 4.46, VITS 4.43 - and 67x real time on one V100", function (g) {
  var i, rows = [["Ground truth", 4.46, C.dim], ["VITS", 4.43, C.teal], ["VITS det", 4.39, C.blue], ["Glow-TTS + HiFi-GAN FT", 4.32, C.dim], ["Tacotron2 + HiFi-GAN FT", 4.25, C.dim], ["Glow-TTS", 4.14, C.dim]];
  var bars = [], vals = [];
  for (i = 0; i < rows.length; i++) {
    var y = 128 + i * 40;
    TX(g, 288, y + 16, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    bars.push(S("rect", { x: 300, y: y, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g));
    vals.push(TX(g, 0, y + 16, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] === C.dim ? C.sub : rows[i][2], opacity: 0 }));
  }
  var note = TX(g, 100, 388, "VITS ties ground truth and beats every fine-tuned pipeline", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "VITS MOS" }, { x: 480, c: C.sub, label: "ground truth MOS" }, { x: 780, c: C.orange, label: "real time on V100" }]);
  return {
    update: function (t) {
      for (i = 0; i < rows.length; i++) {
        var e = ease((t - i * 0.1) / 0.25);
        var w = (rows[i][1] - 4.0) / 0.6 * 340 * e;
        bars[i].setAttribute("width", w.toFixed(1));
        vals[i].setAttribute("x", 308 + w);
        vals[i].setAttribute("opacity", e > 0.95 ? "1" : "0");
      }
      note.setAttribute("opacity", ease((t - 0.75) / 0.18).toFixed(2));
      ct.set(["4.43", "4.46", "67x"]);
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
    TX(svg, 40, 54, "VITS: one model, text to waveform", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A conditional VAE eats the whole two-stage TTS pipeline - and beats it.", { "font-size": 17, fill: C.sub });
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