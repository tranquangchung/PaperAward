/* Real Time Speech Enhancement in the Waveform Domain (Defossez et al., Interspeech 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rtse-interspeech2020.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i;
    for (i = 0; i <= 90; i++) {
      var u = i / 90;
      var v = Math.sin(u * 22 + seed) * Math.sin(u * 7.3 + seed * 2) * 0.8 + Math.sin(u * 51 + seed * 3) * 0.2;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 + v * h / 2).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 2, opacity: 0.9 }, g);
  }

  /* ---------- scene 1: the real-time enhancement problem ---------- */
  step("Every call, hearing aid and ASR front-end must clean x = y + n online. The model may only use past audio (3 ms lookahead), must run faster than real time on a laptop CPU, and must handle the non-stationary noise that classical spectral methods only partially fix.",
    "Denoise speech, in real time",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 540, 260, "The task: x = y + n", C.ink);
      TX(g1, 80, 180, "clean y", { "font-size": 14.5, fill: C.teal });
      wave(g1, 170, 158, 400, 34, C.teal, 1.2);
      TX(g1, 80, 250, "noise n", { "font-size": 14.5, fill: C.red });
      wave(g1, 170, 228, 400, 34, C.red, 4.7);
      TX(g1, 80, 320, "noisy x", { "font-size": 14.5, fill: C.sub });
      wave(g1, 170, 298, 400, 34, C.sub, 2.5);
      TX(g1, 590, 348, "estimate f(x) = y_hat", { "font-size": 13, "text-anchor": "end", fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 640, 110, 260, 260, "Real-time rules", C.orange);
      TX(g2, 660, 176, "causal: no future audio", { "font-size": 14.5, fill: C.sub });
      TX(g2, 660, 206, "3 ms lookahead only", { "font-size": 14.5, fill: C.sub });
      TX(g2, 660, 236, "RTF < 1 on one CPU", { "font-size": 14.5, fill: C.sub });
      TX(g2, 660, 266, "16 kHz raw waveform", { "font-size": 14.5, fill: C.sub });
      TX(g2, 660, 296, "40 ms frames, 16 ms stride", { "font-size": 14.5, fill: C.sub });
      TX(g2, 660, 336, "calls, hearing aids, ASR", { "font-size": 13.5, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 60, 412, "Classical Wiener stalls at PESQ 2.22; the strongest spectral methods (DeepMMSE,", { "font-size": 14.5, fill: C.ink });
      TX(g3, 60, 436, "PESQ 2.95) are non-causal. Goal: match them causally, straight on the waveform.", { "font-size": 14.5, fill: C.ink });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 2: causal DEMUCS architecture ---------- */
  step("Causal DEMUCS: a conv encoder (L=5 layers, K=8, S=4) compresses the sinc-upsampled (x4) waveform; a unidirectional residual LSTM models the bottleneck; a mirrored transposed-conv decoder rebuilds the wave with U-Net skip connections from every encoder layer.",
    "Causal DEMUCS in one picture",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      box(g1, 60, 130, 230, 62, "", C.sub, 14);
      TX(g1, 175, 156, "noisy x = y + n", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g1, 175, 176, "16 kHz, 3 ms lookahead", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      box(g1, 370, 130, 210, 62, "", C.blue, 14);
      TX(g1, 475, 156, "sinc upsample x U", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      TX(g1, 475, 176, "inside the model (U=4)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      box(g1, 660, 130, 240, 62, "", C.teal, 14);
      TX(g1, 780, 156, "Encoder: L=5, K=8, S=4", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g1, 780, 176, "channels 2^i * H per scale", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      arrow(g1, 290, 161, 370, 161, C.dim);
      arrow(g1, 580, 161, 660, 161, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      box(g2, 660, 300, 240, 62, "", C.purple, 14);
      TX(g2, 780, 326, "LSTM: causal, 2 layers", { "font-size": 13.5, fill: C.purple, "text-anchor": "middle" });
      TX(g2, 780, 346, "R(z) = LSTM(z) + z", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      box(g2, 370, 300, 210, 62, "", C.teal, 14);
      TX(g2, 475, 326, "Decoder: t-conv K=8, S=4", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 475, 346, "downsample / U", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      box(g2, 60, 300, 230, 62, "", C.orange, 14);
      TX(g2, 175, 326, "output = dry*x", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      TX(g2, 175, 346, "+ (1 - dry) * y_hat", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      arrow(g2, 780, 192, 780, 300, C.dim);
      arrow(g2, 660, 331, 580, 331, C.dim);
      arrow(g2, 370, 331, 290, 331, C.dim);
      S("line", { x1: 740, y1: 192, x2: 520, y2: 300, stroke: C.purple, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0.75 }, g2);
      TX(g2, 460, 240, "U-Net skips: enc i -> dec i", { "font-size": 12.5, fill: C.purple });

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 60, 412, "Encoder layer: Conv(K,S) -> ReLU -> 1x1 Conv -> GLU. Decoder mirrors it, last layer 1 channel, no ReLU.", { "font-size": 13.5, fill: C.ink });
      TX(g3, 60, 436, "Bidirectional LSTM + linear merge for the non-causal variant; all state cached for streaming.", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.4));
        g3.setAttribute("opacity", ease((t - 0.7) / 0.3));
      };
    });

  /* ---------- scene 3: the loss ---------- */
  step("Training mixes two losses. Waveform L1 keeps the samples honest; a multi-resolution STFT loss - spectral convergence plus log-magnitude L1, summed over 3 FFT/hop/window settings and weighted 0.5 on Valentini - shapes what the ear actually hears.",
    "One loss, two domains",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 130, 370, 210, "Waveform L1", C.teal);
      TX(g1, 80, 192, "mean |y - y_hat|", { "font-size": 21, "font-weight": 700, fill: C.teal });
      TX(g1, 80, 226, "time-averaged over T samples", { "font-size": 13.5, fill: C.sub });
      TX(g1, 80, 254, "no phase reconstruction,", { "font-size": 13.5, fill: C.dim });
      TX(g1, 80, 274, "no spectrogram inversion", { "font-size": 13.5, fill: C.dim });
      TX(g1, 80, 306, "weight 1.0", { "font-size": 13.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 130, 370, 210, "Multi-res STFT", C.blue);
      TX(g2, 550, 192, "L_sc + L_mag, x 3", { "font-size": 21, "font-weight": 700, fill: C.blue });
      TX(g2, 550, 222, "FFT {512, 1024, 2048}", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 246, "hop {50, 120, 240}", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 270, "window {240, 600, 1200}", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 306, "weight 0.5 on Valentini", { "font-size": 13.5, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 480, 245, "+", { "font-size": 40, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      box(g3, 250, 390, 460, 58, "", C.orange, 14);
      TX(g3, 480, 414, "total = L1(y, y_hat) + sum_i L_stft(i)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g3, 480, 434, "Adam 3e-4, 400 epochs (Valentini) / 250 (DNS)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      arrow(g3, 430, 340, 460, 390, C.dim);
      arrow(g3, 530, 340, 500, 390, C.dim);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 4: Valentini comparison (Table 1) ---------- */
  step("On Valentini, causal DEMUCS reaches PESQ 2.93 / 2.91 with STOI 95 - above causal DeepMMSE (2.77) and Wiener (2.22) with no extra training data. The non-causal upper bound sits at 3.07, and leaking 5% of the noise (dry=0.05) costs 0.03 PESQ but lifts overall MOS to 3.72.",
    "Matching SOTA on Valentini",
    function (g) {
      panel(g, 60, 110, 840, 300, "PESQ, Valentini test (higher is better)", C.ink);
      var rows = [
        { n: "Noisy", v: 1.97, c: C.red },
        { n: "Wiener (causal)", v: 2.22, c: C.dim },
        { n: "DeepMMSE (causal)", v: 2.77, c: C.blue },
        { n: "DEMUCS H=48 (causal)", v: 2.93, c: C.teal },
        { n: "DEMUCS H=64 (causal)", v: 2.91, c: C.teal },
        { n: "  + dry=0.05", v: 2.88, c: C.teal },
        { n: "DEMUCS (non-causal)", v: 3.07, c: C.purple }
      ];
      var x0 = 320, sc = 135; /* 0 -> 0, 3.5 -> ~472 */
      var bars = [];
      rows.forEach(function (d, i) {
        var y = 152 + i * 36;
        TX(g, 80, y + 15, d.n, { "font-size": 14, fill: d.c === C.dim ? C.dim : C.sub });
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 20, rx: 5, fill: d.c }, g), w: d.v * sc, v: d.v.toFixed(2), c: d.c });
      });
      TX(g, 80, 424, "Causal DEMUCS beats causal DeepMMSE by 0.16 PESQ. dry=0.05 lifts OVL MOS 3.39 -> 3.72.", { "font-size": 13, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
        }
        for (var j = 0; j < bars.length; j++) {
          var lab = g.querySelector("text[data-lab='" + j + "']");
          if (!lab) {
            lab = TX(g, 0, 0, "", { "font-size": 13.5, "font-weight": 700, fill: bars[j].c });
            lab.setAttribute("data-lab", j);
          }
          var bw = bars[j].el.getAttribute("width");
          var y = 152 + j * 36;
          lab.setAttribute("x", (x0 + parseFloat(bw) + 8).toFixed(1));
          lab.setAttribute("y", y + 15);
          lab.textContent = w > 0.85 ? bars[j].v : "";
        }
      };
    });
  /* ---------- scene 5: ablation (Table 3) ---------- */
  step("The ablation ranks the ingredients on PESQ: the random time shift is the single biggest (2.68 collapses to 2.38 without it), the multi-resolution STFT loss is next (-0.18), while BandMask and Remix each contribute only about 0.04 - the waveform domain lives or dies by its augmentation.",
    "What each ingredient buys",
    function (g) {
      panel(g, 60, 110, 840, 300, "Cumulative ablation, causal DEMUCS H=64 (Table 3)", C.ink);
      var rows = [
        { n: "Reference", v: 2.91, c: C.teal, d: "" },
        { n: "- BandMask", v: 2.87, c: C.teal, d: "-0.04" },
        { n: "- Remix", v: 2.86, c: C.blue, d: "-0.01" },
        { n: "- STFT loss", v: 2.68, c: C.orange, d: "-0.18" },
        { n: "- time shift", v: 2.38, c: C.red, d: "-0.30" }
      ];
      var x0 = 320, sc = 500; /* 2.0 -> 0, 3.0 -> 500 */
      var bars = [];
      rows.forEach(function (d, i) {
        var y = 152 + i * 50;
        TX(g, 80, y + 19, d.n, { "font-size": 14.5, fill: i === 0 ? C.ink : C.sub });
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 26, rx: 6, fill: d.c }, g), w: (d.v - 2.0) * sc, v: d.v.toFixed(2), c: d.c, d: d.d });
      });
      TX(g, 80, 424, "Bars start at PESQ 2.0 so gaps are visible; red = PESQ lost per removal. STOI falls 95 -> 94 -> 93.", { "font-size": 13, fill: C.dim });
      return function (t) {
        for (var i = 0; i < bars.length; i++) {
          var w = ease((t - 0.07 * i) / 0.4);
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
        }
        for (var j = 0; j < bars.length; j++) {
          var bw = parseFloat(bars[j].el.getAttribute("width"));
          var y = 152 + j * 50;
          var lab = g.querySelector("text[data-lab2='" + j + "']");
          if (!lab) { lab = TX(g, 0, 0, "", { "font-size": 14, "font-weight": 700, fill: bars[j].c }); lab.setAttribute("data-lab2", j); }
          lab.setAttribute("x", (x0 + bw + 8).toFixed(1));
          lab.setAttribute("y", y + 19);
          lab.textContent = ease((t - 0.07 * j) / 0.4) > 0.9 ? bars[j].v : "";
          var dlab = g.querySelector("text[data-dlab='" + j + "']");
          if (!dlab) { dlab = TX(g, 0, 0, "", { "font-size": 13, fill: C.red }); dlab.setAttribute("data-dlab", j); }
          dlab.setAttribute("x", (x0 + bw + 62).toFixed(1));
          dlab.setAttribute("y", y + 19);
          dlab.textContent = (j > 0 && ease((t - 0.07 * j) / 0.4) > 0.9) ? bars[j].d : "";
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Real time and real use: RTF 0.6 at H=48 on a quad-core i5 - 0.8 on a single core - and enhanced audio cuts noisy ASR WER at SNR 0 from 12.0 to 6.9 on dev-clean (21.1 to 14.7 on dev-other), recovering up to 51% of noise-induced errors with the recognizer untouched.",
    "Headline result",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 840, 220, "Why it matters", C.teal);
      TX(g1, 80, 172, "Causal waveform enhancement matches the spectral state of the art", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 202, "Faster than real time on one laptop CPU core, pure PyTorch, open source", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 232, "Noisy ASR WER 12.0 -> 6.9 (dev-clean, SNR 0) with no ASR retraining", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 272, "github.com/facebookresearch/denoiser", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "PESQ, causal (DeepMMSE: 2.77)" },
        { x: 480, c: C.orange, label: "RTF, single core (H=48)" },
        { x: 780, c: C.blue, label: "% noisy WER recovered, SNR 0" }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        var w = ease((t - 0.3) / 0.55);
        cnt.hide(t > 0.12 ? 1 : 0);
        cnt.set([
          (2.91 * w).toFixed(2),
          (0.8 * w).toFixed(1),
          String(Math.round(51 * w))
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Denoise speech, in real time", "Causal DEMUCS in one picture", "One loss, two domains", "Matching SOTA on Valentini", "What each ingredient buys", "Headline result"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Real Time Speech Enhancement in the Waveform Domain (Defossez, Synnaeve, Adi; Interspeech 2020)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();