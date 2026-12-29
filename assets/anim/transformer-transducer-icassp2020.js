/* Transformer Transducer (ICASSP 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/transformer-transducer-icassp2020.js"></script>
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

  /* ---------- palette (same dark card as the other explainers) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — front-end: waveform → 512-d frames @ 30 ms ============ */
  step("One second of audio becomes 512-dim frames every 30 ms.",
    "front-end: 128 log-mel · stack 4 · sub-sample 3 → 512-d frames every 30 ms",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 880; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (170 - waveY(x) * 42).toFixed(1);
      var wave = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.9 }, g);
      var len = wave.getTotalLength();
      wave.setAttribute("stroke-dasharray", len);
      TX(g, 40, 132, "waveform (1 s)", { "font-size": 15, fill: C.dim });
      S("path", { d: "M480 200 L480 222 M474 216 L480 224 L486 216", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var NF1 = 33, rects = [], i;
      for (i = 0; i < NF1; i++)
        rects.push(S("rect", { x: 40 + i * 26, y: 262, width: 18, height: 18, rx: 3, fill: C.blue, opacity: 0 }, g));
      S("line", { x1: 40, y1: 296, x2: 40 + 26 + 18, y2: 296, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 40, 320, "stride 30 ms per frame", { "font-size": 15, fill: C.dim });
      TX(g, 300, 320, "each frame: 512 dims (128 log-mel × 4, sub-sampled every 3)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "frame stride" },
        { x: 480, c: C.blue, label: "frame dimension" },
        { x: 780, c: C.teal, label: "log-mel channels" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          wave.setAttribute("stroke-dashoffset", len * (1 - clamp(e * 1.6, 0, 1)));
          wave.setAttribute("opacity", 0.9 - 0.5 * clamp(e * 1.6 - 0.6, 0, 1));
          for (i2 = 0; i2 < NF1; i2++)
            rects[i2].setAttribute("opacity", clamp(e * 1.6 * NF1 - i2, 0, 1));
          ctr.set(["30 ms", "512", "128"]);
        }
      };
    });

  /* ============ scene 2 — two Transformers that never cross-attend ============ */
  step("Two Transformers that never look at each other.",
    "18-layer audio + 2-layer label Transformer; attention never crosses the two stacks",
    function (g) {
      TX(g, 190, 128, "Audio Encoder", { "font-size": 18, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 760, 128, "Label Encoder", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var chipsA = [], chipsL = [], i;
      for (i = 0; i < 18; i++)
        chipsA.push(S("rect", { x: 140, y: 142 + i * 15, width: 100, height: 12, rx: 3, fill: C.blue, opacity: 0 }, g));
      for (i = 0; i < 2; i++)
        chipsL.push(S("rect", { x: 710, y: 142 + i * 15, width: 100, height: 12, rx: 3, fill: C.orange, opacity: 0 }, g));
      var gap = S("g", { opacity: 0 }, g);
      S("line", { x1: 260, y1: 200, x2: 690, y2: 200, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 6" }, gap);
      S("line", { x1: 430, y1: 180, x2: 520, y2: 220, stroke: C.red, "stroke-width": 3 }, gap);
      S("line", { x1: 520, y1: 180, x2: 430, y2: 220, stroke: C.red, "stroke-width": 3 }, gap);
      TX(gap, 475, 250, "no cross-attention", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(gap, 475, 276, "alignment stays in the RNN-T forward-backward algorithm", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 330, "each layer: masked self-attn (relative pos.) + feed-forward", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 190, c: C.blue, label: "audio layers" },
        { x: 760, c: C.orange, label: "label layers" },
        { x: 475, c: C.red, label: "cross-attention links" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 18; i2++) chipsA[i2].setAttribute("opacity", clamp(e * 22 - i2, 0, 1));
          for (i2 = 0; i2 < 2; i2++) chipsL[i2].setAttribute("opacity", clamp(e * 22 - 18 - i2 * 2, 0, 1));
          gap.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          ctr.set(["18", "2", "0"]);
        }
      };
    });

  /* ============ scene 3 — joint network ============ */
  step("The joint network turns a state pair into the next-label distribution.",
    "Table 1: 512-d, 8 heads × 64, dense 2048→1024; softmax(Linear(tanh(Linear + Linear)))",
    function (g) {
      var aBox = S("rect", { x: 90, y: 170, width: 210, height: 56, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var lBox = S("rect", { x: 90, y: 260, width: 210, height: 56, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var tA = TX(g, 195, 194, "ahₜ  audio state @ frame t", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var tL = TX(g, 195, 284, "lh  label state (history)", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var plus = TX(g, 340, 232, "+", { "font-size": 30, "font-weight": 800, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var jBox = S("rect", { x: 390, y: 195, width: 200, height: 56, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var tJ = TX(g, 490, 219, "Joint", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var tJ2 = TX(g, 490, 240, "Linear + Linear", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var arrows = S("g", { opacity: 0 }, g);
      S("path", { d: "M300 198 L330 218 M300 288 L330 268 M330 223 L388 223", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, arrows);
      S("path", { d: "M590 223 L648 223 M640 217 L650 223 L640 229", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, arrows);
      var bars = [], labs = ["blank", "c", "a", "t"], hts = [0.62, 0.21, 0.09, 0.08], i;
      TX(g, 745, 150, "P(next label | audio, history)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 668 + i * 42, y: 320, width: 28, height: 0, fill: i === 0 ? C.dim : C.teal }, g));
        TX(g, 682 + i * 42, 342, labs[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "attention heads" },
        { x: 480, c: C.teal, label: "head dimension" },
        { x: 780, c: C.orange, label: "feed-forward dense" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          var o1 = clamp(e * 3, 0, 1), o2 = clamp(e * 3 - 0.8, 0, 1), o3 = clamp(e * 3 - 1.6, 0, 1);
          aBox.setAttribute("opacity", o1); tA.setAttribute("opacity", o1);
          lBox.setAttribute("opacity", o1); tL.setAttribute("opacity", o1);
          plus.setAttribute("opacity", o1);
          arrows.setAttribute("opacity", o2); jBox.setAttribute("opacity", o2);
          tJ.setAttribute("opacity", o2); tJ2.setAttribute("opacity", o2);
          for (i2 = 0; i2 < 4; i2++) {
            var h = clamp(e * 2.4 - 0.9 - i2 * 0.12, 0, 1) * hts[i2] * 240;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", 320 - h);
          }
          ctr.set(["8", "64", "2048→1024"]);
        }
      };
    });

  /* ============ scene 4 — window masks: the 90 ms cone ============ */
  step("Window masks make streaming constant-cost; right context is the latency dial.",
    "left=2, right=1 per layer; y7 waits for x10: 3 layers × 1 frame × 30 ms = 90 ms",
    function (g) {
      TX(g, 40, 122, "outputs y1…y7 (3 layers)", { "font-size": 15, fill: C.dim });
      var outs = [], i;
      for (i = 0; i < 7; i++)
        outs.push(S("circle", { cx: 97 + i * 88, cy: 150, r: 14, fill: i === 6 ? C.orange : C.line }, g));
      var bands = [], spans = [[5, 8], [4, 9], [3, 10]];
      for (i = 0; i < 3; i++) {
        var yTop = 190 + (2 - i) * 60, yBot = yTop + 40;
        var xa = 60 + (spans[i][0] - 1) * 88, xb = 60 + (spans[i][1] - 1) * 88 + 26;
        bands.push(S("path", {
          d: "M" + xa + " " + yBot + " L" + xb + " " + yBot + " L" + (xb + 22) + " " + yTop + " L" + (xa - 22) + " " + yTop + " Z",
          fill: C.blue, opacity: 0
        }, g));
      }
      TX(g, 40, 372, "audio frames x1…x10 (30 ms stride)", { "font-size": 15, fill: C.dim });
      var ins = [];
      for (i = 0; i < 10; i++)
        ins.push(S("rect", { x: 60 + i * 88, y: 386, width: 26, height: 22, rx: 4, fill: C.line }, g));
      ins[9].setAttribute("fill", C.red);
      var wait = TX(g, 920, 372, "y7 must wait for x10 → 90 ms", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "latency for y7" },
        { x: 480, c: C.blue, label: "left frames / layer" },
        { x: 780, c: C.teal, label: "right frames / layer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++)
            bands[i2].setAttribute("opacity", clamp(e * 3 - (2 - i2), 0, 1) * 0.28);
          wait.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          ctr.set(["90 ms", "2", "1"]);
        }
      };
    });

  /* ============ scene 5 — the latency dial (test-other WER) ============ */
  step("Buying accuracy with a little future audio (Tables 3–4).",
    "test-other WER: streamable 11.3 → +2 right 7.7 → +6 right 6.9 → full 5.6",
    function (g) {
      TX(g, 480, 126, "test-other WER (%) — left 512 except first bar (left 10, right 0)",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var vals = [11.3, 7.7, 6.9, 5.6];
      var labs = ["10/0 (left only)", "right 2 per layer", "right 6 per layer", "full 512/512"];
      var bars = [], tops = [], i;
      for (i = 0; i < 4; i++) {
        var x = 110 + i * 210;
        bars.push(S("rect", { x: x, y: 396, width: 96, height: 0, rx: 4, fill: i === 3 ? C.teal : C.blue }, g));
        tops.push(TX(g, x + 48, 388, "", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 48, 424, labs[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 480, 452, "lower is better · right context stacks over all layers", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2, h;
          for (i2 = 0; i2 < 4; i2++) {
            var g2 = clamp(e * 2.2 - i2 * 0.35, 0, 1);
            h = vals[i2] * 22 * g2;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", 396 - h);
            tops[i2].setAttribute("opacity", g2);
            tops[i2].setAttribute("y", 388 - h);
            tops[i2].textContent = (vals[i2] * g2).toFixed(1);
          }
        }
      };
    });

  /* ============ scene 6 — headline: Table 2 ============ */
  step("Full-attention T-T sets a new LibriSpeech state of the art (Table 2).",
    "Table 2 (test clean/other, no LM): LAS 2.8/6.8 · RNN-T 3.2/7.8 · T-T 2.4/5.6",
    function (g) {
      TX(g, 480, 126, "LibriSpeech test WER (%) without LM (Table 2)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var leg = S("g", {}, g);
      S("rect", { x: 60, y: 140, width: 13, height: 13, rx: 3, fill: C.blue }, leg);
      TX(leg, 79, 152, "test-clean", { "font-size": 14, fill: C.dim });
      S("rect", { x: 180, y: 140, width: 13, height: 13, rx: 3, fill: C.orange }, leg);
      TX(leg, 199, 152, "test-other", { "font-size": 14, fill: C.dim });
      var models = [["LAS", 2.8, 6.8], ["BiLSTM RNN-T", 3.2, 7.8], ["T-T (ours)", 2.4, 5.6]];
      var bars = [], tops = [], i, j;
      for (i = 0; i < 3; i++) {
        var cx = 240 + i * 240;
        for (j = 0; j < 2; j++) {
          var x = cx - 57 + j * 62;
          bars.push(S("rect", { x: x, y: 396, width: 52, height: 0, rx: 4, fill: j === 0 ? C.blue : C.orange }, g));
          tops.push(TX(g, x + 26, 388, "", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
        TX(g, cx, 424, models[i][0], { "font-size": 15, fill: models[i][0] === "T-T (ours)" ? C.ink : C.dim, "text-anchor": "middle", "font-weight": models[i][0] === "T-T (ours)" ? 700 : 400 });
      }
      TX(g, 480, 452, "with LM: T-T 2.0/4.6 · LAS 2.5/5.8 · Hybrid 2.26/4.85 · trains ~1 day vs ~3.5",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 6; k++) {
            var g2 = clamp(e * 2.2 - Math.floor(k / 2) * 0.35, 0, 1);
            var v = models[Math.floor(k / 2)][k % 2 + 1];
            var h = v * 30 * g2;
            bars[k].setAttribute("height", h);
            bars[k].setAttribute("y", 396 - h);
            tops[k].setAttribute("opacity", g2);
            tops[k].setAttribute("y", 388 - h);
            tops[k].textContent = (v * g2).toFixed(1);
          }
        }
      };
    });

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
    TX(svg, 40, 54, "How the Transformer Transducer streams", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "RNN-T loss, two isolated Transformers, and a window mask you can trade for latency.",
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