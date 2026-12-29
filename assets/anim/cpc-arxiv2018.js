/* CPC / Contrastive Predictive Coding (arXiv 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/cpc-arxiv2018.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the task: labels come free ============ */
  step("1. The task: predict the future — and the data itself labels it.",
    "No annotators, no class labels: the next 10ms of audio is its own supervision signal",
    function (g) {
      TX(g, 40, 140, "One sequence of observations, e.g. 16KHz speech:", { "font-size": 16, fill: C.sub });
      /* past waveform */
      var past = S("g", {}, g);
      var i, h;
      for (i = 0; i < 34; i++) {
        h = 8 + 20 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
        S("rect", { x: 40 + i * 9, y: 200 - h / 2, width: 5, height: h, rx: 2, fill: C.blue, opacity: 0.85 }, past);
      }
      TX(past, 40, 232, "observed past  x_1 ... x_t", { "font-size": 14, fill: C.dim });
      /* future region */
      var fut = S("g", { opacity: 0 }, g);
      S("rect", { x: 356, y: 176, width: 190, height: 48, rx: 8, fill: "#1a222c", stroke: C.orange, "stroke-dasharray": "5 4" }, fut);
      TX(fut, 451, 205, "future  x_t+1 ... ?", { "font-size": 17, fill: C.orange, "text-anchor": "middle" });
      TX(fut, 356, 246, "12 steps ahead = 120ms — the quiz answer", { "font-size": 14, fill: C.dim });
      /* candidates */
      var cand = S("g", { opacity: 0 }, g);
      TX(cand, 40, 296, "The model's quiz: which candidate is the real future?", { "font-size": 16, fill: C.sub });
      var labels = ["real x_t+k", "other speaker", "random noise", "other sequence"];
      var cols = [C.teal, C.red, C.dim, C.red];
      for (i = 0; i < 4; i++) {
        var bx = 40 + i * 180;
        S("rect", { x: bx, y: 310, width: 160, height: 40, rx: 8, fill: "#1a222c", stroke: cols[i], "stroke-width": i === 0 ? 2 : 1 }, cand);
        TX(cand, bx + 80, 335, labels[i], { "font-size": 14, fill: cols[i], "text-anchor": "middle" });
      }
      var note = TX(g, 40, 386, "Negatives are FREE: other sequences in the same batch already sample the data distribution.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "human labels needed" },
        { x: 500, c: C.orange, label: "steps predicted (speech)" },
        { x: 800, c: C.blue, label: "N candidates per quiz" }
      ]);
      return {
        update: function (t) {
          fut.setAttribute("opacity", ease(clamp((t - 0.15) / 0.25, 0, 1)));
          cand.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set(["0", "12", "N"]);
        }
      };
    });

  /* ============ scene 2 — architecture: encoder -> GRU -> context ============ */
  step("2. Three parts: encoder, autoregressive GRU, and the context vector.",
    "Strided convolutions compress raw audio 160x; a GRU summarizes all of it into one vector c_t",
    function (g) {
      /* boxes */
      function box(x, w, title, sub, sub2, col) {
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 170, width: w, height: 96, rx: 10, fill: "#151c25", stroke: col }, gg);
        TX(gg, x + w / 2, 202, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(gg, x + w / 2, 228, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(gg, x + w / 2, 250, sub2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return gg;
      }
      function arrow(x1, x2) {
        S("path", { d: "M" + x1 + " 218 L" + (x2 - 10) + " 218 M" + (x2 - 18) + " 212 L" + (x2 - 8) + " 218 L" + (x2 - 18) + " 224", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      }
      box(40, 170, "raw audio", "16KHz PCM", "20480 steps ~ 1.3s", C.blue);
      arrow(214, 268);
      box(268, 210, "encoder g_enc", "5 conv layers", "strides [5,4,2,2,2]", C.teal);
      arrow(482, 536);
      box(536, 150, "latents z_t", "1 per 10ms", "160x downsample", C.blue);
      arrow(690, 744);
      box(744, 176, "GRU g_ar (256)", "reads z_<=t", "context c_t", C.orange);
      /* pulse traveling through */
      var pulse = S("circle", { cx: 40, cy: 160, r: 5, fill: C.teal, opacity: 0 }, g);
      var cNote = TX(g, 40, 316, "c_t = g_ar(z_1 ... z_t)  —  causal: it only ever sees the past.", { "font-size": 16, fill: C.sub, opacity: 0 });
      var wNote = TX(g, 40, 352, "Everything downstream scores the future against c_t alone —", { "font-size": 15, fill: C.dim, opacity: 0 });
      var wNote2 = TX(g, 40, 376, "so c_t must keep the predictive summary of the whole sequence.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "downsampling factor" },
        { x: 500, c: C.teal, label: "milliseconds per latent" },
        { x: 800, c: C.orange, label: "GRU hidden units" }
      ]);
      return {
        update: function (t) {
          var p = clamp(t / 0.8, 0, 1);
          pulse.setAttribute("opacity", p > 0 && p < 1 ? 1 : 0);
          pulse.setAttribute("cx", lerp(60, 900, p));
          pulse.setAttribute("cy", 160 - 14 * Math.sin(p * Math.PI));
          cNote.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          wNote.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          wNote2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set(["160x", "10ms", "256"]);
        }
      };
    });

  /* ============ scene 3 — score candidates with a bilinear form ============ */
  step("3. Score every candidate: f_k = exp( z^T W_k c ).",
    "A learned linear map per horizon k turns context + candidate into a plausibility score",
    function (g) {
      TX(g, 40, 146, "Score function (one per horizon k = 1 ... 12):", { "font-size": 16, fill: C.sub });
      TX(g, 40, 190, "f_k(x_t+k, c_t) = exp( z_t+k^T  W_k  c_t )", { "font-size": 22, fill: C.ink, "font-family": "monospace" });
      var n1 = TX(g, 40, 226, "z_t+k: latent of a candidate future      c_t: context      W_k: learned map (different for each k)", { "font-size": 14, fill: C.dim });
      /* candidate scoring bars */
      var cands = [
        { lab: "true future", v: 0.86, c: C.teal },
        { lab: "negative A", v: 0.31, c: C.red },
        { lab: "negative B", v: 0.19, c: C.red },
        { lab: "negative C", v: 0.07, c: C.red }
      ];
      var bars = [];
      for (var i = 0; i < cands.length; i++) {
        var y = 262 + i * 34;
        TX(g, 40, y + 18, cands[i].lab, { "font-size": 15, fill: i === 0 ? C.teal : C.sub });
        S("rect", { x: 170, y: y + 4, width: 560, height: 20, rx: 6, fill: "#151c25" }, g);
        var bar = S("rect", { x: 170, y: y + 4, width: 0, height: 20, rx: 6, fill: cands[i].c }, g);
        var val = TX(g, 742, y + 19, "", { "font-size": 14, fill: C.sub });
        bars.push({ bar: bar, val: val, v: cands[i].v });
      }
      var note = TX(g, 40, 402, "The score is an UNNORMALIZED density ratio: p(future | context) / p(future) — ranking is all we need.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - i * 0.08) / 0.4, 0, 1));
            bars[i].bar.setAttribute("width", 560 * bars[i].v * p);
            bars[i].val.textContent = (bars[i].v * p).toFixed(2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the InfoNCE quiz and its MI certificate ============ */
  step("4. InfoNCE: cross-entropy over the candidates, with a mutual-information bound.",
    "Minimizing the loss provably maximizes I >= log(N) - L_N between context and future",
    function (g) {
      TX(g, 40, 142, "Softmax over N scores, cross-entropy of the true one:", { "font-size": 16, fill: C.sub });
      TX(g, 40, 184, "L_N = -E[ log  f_k(x_t+k, c_t) / sum_j f_k(x_j, c_t) ]", { "font-size": 20, fill: C.ink, "font-family": "monospace" });
      /* probability column */
      var ps = [0.72, 0.11, 0.09, 0.08];
      var labs = ["TRUE future", "neg A", "neg B", "neg C"];
      var cols = [C.teal, C.red, C.red, C.red];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var y = 220 + i * 32;
        TX(g, 40, y + 17, labs[i], { "font-size": 14, fill: cols[i] });
        S("rect", { x: 160, y: y + 3, width: 330, height: 19, rx: 6, fill: "#151c25" }, g);
        var bar = S("rect", { x: 160, y: y + 3, width: 0, height: 19, rx: 6, fill: cols[i] }, g);
        var val = TX(g, 500, y + 18, "", { "font-size": 14, fill: C.sub });
        bars.push({ bar: bar, val: val, v: ps[i] });
      }
      /* loss counter panel */
      var lossBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 220, width: 340, height: 128, rx: 10, fill: "#151c25", stroke: C.line }, lossBox);
      TX(lossBox, 600, 252, "loss  L_N", { "font-size": 15, fill: C.dim });
      var lossTx = TX(lossBox, 900, 252, "", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "end" });
      TX(lossBox, 600, 292, "bound:  I >= log(N) - L_N", { "font-size": 16, fill: C.ink });
      var ibTx = TX(lossBox, 600, 322, "", { "font-size": 20, "font-weight": 700, fill: C.teal });
      var note = TX(g, 40, 384, "More negatives N raise the bound log(N) - L_N (Section 2.3).", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - i * 0.06) / 0.35, 0, 1));
            bars[i].bar.setAttribute("width", 330 * bars[i].v / 0.8 * p);
            bars[i].val.textContent = (bars[i].v * p).toFixed(2);
          }
          var q = ease(clamp((t - 0.4) / 0.3, 0, 1));
          lossBox.setAttribute("opacity", q);
          var L = lerp(6.2, 1.9, q);
          lossTx.textContent = L.toFixed(2);
          ibTx.textContent = "I >= " + (Math.log(1000) - L).toFixed(2) + " nats   (N = 1000)";
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — ablation: how far ahead must it predict? ============ */
  step("5. Ablation: predicting 2 steps is too easy — 12 steps is the sweet spot.",
    "Phone-classification accuracy of frozen CPC features (LibriSpeech, linear probe)",
    function (g) {
      TX(g, 40, 142, "Phone accuracy vs number of future steps predicted (Table 2):", { "font-size": 16, fill: C.sub });
      var data = [
        { k: "2", v: 28.5 }, { k: "4", v: 57.6 }, { k: "8", v: 63.6 },
        { k: "12", v: 64.6 }, { k: "16", v: 63.8 }
      ];
      var base = 380, maxH = 190, bars = [], vals = [];
      for (var i = 0; i < data.length; i++) {
        var bx = 90 + i * 160;
        var col = data[i].k === "12" ? C.teal : C.blue;
        var bar = S("rect", { x: bx, y: base, width: 100, height: 0, rx: 6, fill: col }, g);
        var val = TX(g, bx + 50, base - 10, "", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, bx + 50, base + 24, data[i].k + " step" + (data[i].k === "1" ? "" : "s"), { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        bars.push({ bar: bar, val: val, v: data[i].v });
      }
      var note = TX(g, 40, 172, "Near futures are predictable from raw signal alone; only FAR futures force semantic structure into z.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - i * 0.1) / 0.4, 0, 1));
            var h = maxH * bars[i].v / 70 * p;
            bars[i].bar.setAttribute("height", h);
            bars[i].bar.setAttribute("y", base - h);
            bars[i].val.setAttribute("y", base - h - 10);
            bars[i].val.textContent = (bars[i].v * p).toFixed(1);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: one recipe, four domains ============ */
  step("6. Headline: one pretraining loss worked on audio, images, text, and RL.",
    "All numbers from the paper — linear probes on frozen CPC features, no fine-tuning",
    function (g) {
      var cards = [
        { t: "SPEECH", l1: "phone class. (41)", v1: "64.6", v2: "MFCC: 39.7  |  supervised: 74.6", c: C.teal },
        { t: "SPEECH", l1: "speaker ID (251)", v1: "97.4", v2: "MFCC: 17.6  |  supervised: 98.5", c: C.teal },
        { t: "VISION", l1: "ImageNet top-1", v1: "48.7", v2: "+9% abs. vs. colorization (39.6)", c: C.blue },
        { t: "TEXT + RL", l1: "TREC / DeepMind Lab", v1: "96.8", v2: "RL agent improved on 4 of 5 tasks", c: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < 4; i++) {
        var cx = 40 + (i % 2) * 460, cy = 130 + Math.floor(i / 2) * 130;
        var gg = S("g", { opacity: 0 }, g);
        gs.push(gg);
        S("rect", { x: cx, y: cy, width: 440, height: 112, rx: 12, fill: "#151c25", stroke: cards[i].c }, gg);
        TX(gg, cx + 18, cy + 30, cards[i].t, { "font-size": 14, "font-weight": 700, fill: cards[i].c });
        TX(gg, cx + 18, cy + 56, cards[i].l1, { "font-size": 16, fill: C.sub });
        TX(gg, cx + 18, cy + 95, cards[i].v1, { "font-size": 34, "font-weight": 800, fill: C.ink });
        TX(gg, cx + 422, cy + 95, cards[i].v2, { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "phone ACC vs MFCC 39.7" },
        { x: 500, c: C.blue, label: "ImageNet top-1, unsupervised" },
        { x: 800, c: C.orange, label: "RL tasks improved" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", ease(clamp((t - i * 0.12) / 0.25, 0, 1)));
          ctr.set(["64.6", "48.7", "4 / 5"]);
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
    TX(svg, 40, 54, "How CPC learns by predicting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Contrastive Predictive Coding: pick the real future out of fake candidates — labels come free from the data.",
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