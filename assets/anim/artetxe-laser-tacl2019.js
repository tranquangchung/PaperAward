/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ===== scene 1: the problem - 93 languages, one space ===== */
  step("93 languages, but embeddings usually live apart",
    "Per-language encoders cannot share a classifier; LASER forces ONE meaning space.", function (g) {
      var langs = ["EN", "FR", "DE", "ZH", "AR", "RU"];
      TX(g, 60, 130, "usual way: a separate encoder per language", { fill: C.sub, "font-size": 16, "font-weight": 700 });
      for (var i = 0; i < 6; i++) {
        var x = 60 + (i % 3) * 130, y = 150 + Math.floor(i / 3) * 90;
        box(g, x, y, 110, 60, C.line, "", 0);
        TX(g, x + 55, y + 38, langs[i] + " encoder", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      }
      var bad = S("g", { opacity: 0 }, g);
      arrow(bad, 150, 330, 270, 410, C.red);
      arrow(bad, 270, 330, 150, 410, C.red);
      TX(g, 300, 360, "no shared space:", { fill: C.red, "font-size": 14 });
      TX(g, 300, 382, "retrain everything per pair", { fill: C.red, "font-size": 14 });
      var right = S("g", { opacity: 0 }, g);
      box(right, 560, 130, 360, 250, C.teal, "", 0);
      TX(right, 740, 165, "1 LASER encoder", { fill: C.teal, "font-size": 18, "text-anchor": "middle", "font-weight": 800 });
      TX(right, 740, 190, "shared BPE + BiLSTM", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      for (var j = 0; j < 6; j++) {
        box(right, 585 + (j % 3) * 110, 210 + Math.floor(j / 3) * 56, 100, 44, C.line, "", 0);
        TX(right, 635 + (j % 3) * 110, 237 + Math.floor(j / 3) * 56, langs[j], { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(right, 740, 355, "one 1024-d meaning space for all 93", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
      var st1 = TX(g, 60, 460, "trained only on public bitexts (OPUS) - reproducible by any lab", { fill: C.dim, "font-size": 14 });
      return { update: function (t) {
        bad.setAttribute("opacity", ease(clamp(t * 2.5 - 0.4, 0, 1)));
        right.setAttribute("opacity", ease(clamp(t * 2.2 - 1.1, 0, 1)));
      } };
    });

  /* ===== scene 2: the training pipeline ===== */
  step("Pipeline: bitexts, shared BPE, BiLSTM, max pooling",
    "223M parallel sentences become one vocabulary and one encoder.", function (g) {
      var steps = [
        ["OPUS bitexts", "223M pairs, 93 langs", C.blue],
        ["joint BPE", "50k merges, all langs", C.violet],
        ["BiLSTM x5", "512 units / direction", C.teal],
        ["max pooling", "length-insensitive", C.orange],
        ["sentence emb", "1024-d vector", C.ink]
      ];
      var bw = 160, gap = 22, x0 = 30, y = 180;
      for (var i = 0; i < 5; i++) {
        var grp = S("g", { opacity: 0 }, g);
        box(grp, x0 + i * (bw + gap), y, bw, 92, steps[i][2], "", 0);
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 36, steps[i][0], { fill: steps[i][2], "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 62, steps[i][1], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        if (i > 0) {
          var ag = S("g", {}, grp);
          arrow(ag, x0 + i * (bw + gap) - gap + 4, y + 46, x0 + i * (bw + gap) - 4, y + 46, C.dim);
        }
        grp.__t = i;
      }
      var st1 = TX(g, 30, 330, "preprocessing: Moses tokens; Jieba for Chinese, Mecab for Japanese; Greek romanized", { fill: C.dim, "font-size": 14 });
      var st2 = TX(g, 30, 358, "all other languages keep their own scripts - no translation into English first", { fill: C.dim, "font-size": 14 });
      var st3 = TX(g, 30, 400, "same BPE table for every language -> the encoder gets NO language or script signal", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      st1.setAttribute("opacity", 0); st2.setAttribute("opacity", 0); st3.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__t !== undefined) k.setAttribute("opacity", ease(clamp(t * 3 - k.__t * 0.45, 0, 1)));
        }
        var s = ease(clamp(t * 3.2 - 1.5, 0, 1));
        st1.setAttribute("opacity", s); st2.setAttribute("opacity", s);
        st3.setAttribute("opacity", ease(clamp(t * 3.2 - 2.1, 0, 1)));
      } };
    });

  /* ===== scene 3: the decoder bottleneck ===== */
  step("Force meaning through the vector: a translation decoder",
    "The embedding is the ONLY bridge between encoder and decoder targets.", function (g) {
      box(g, 40, 150, 200, 110, C.blue, "", 0);
      TX(g, 140, 190, "sentence (any lang)", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 140, 216, "shared BPE tokens", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var a1 = S("g", {}, g);
      arrow(a1, 244, 205, 330, 205, C.dim);
      box(g, 334, 150, 220, 110, C.teal, "", 0);
      TX(g, 444, 188, "s  (1024-d)", { fill: C.teal, "font-size": 18, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 444, 214, "BiLSTM + max pool", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var a2 = S("g", {}, g);
      arrow(a2, 558, 205, 640, 205, C.teal);
      box(g, 644, 150, 150, 110, C.orange, "", 0);
      TX(g, 719, 188, "decoder LSTM", { fill: C.orange, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 719, 212, "1 layer x 2048", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var lid = S("g", {}, g);
      box(lid, 644, 300, 150, 60, C.violet, "", 0);
      TX(lid, 719, 326, "lang ID (32-d)", { fill: C.violet, "font-size": 14, "text-anchor": "middle", "font-weight": 700 });
      TX(lid, 719, 348, "target language only", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      arrow(lid, 719, 296, 719, 264, C.violet);
      var t1 = S("g", { opacity: 0 }, g);
      arrow(t1, 798, 180, 860, 150, C.teal);
      TX(t1, 866, 150, "target: EN", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var t2 = S("g", { opacity: 0 }, g);
      arrow(t2, 798, 230, 860, 260, C.blue);
      TX(t2, 866, 268, "target: ES", { fill: C.blue, "font-size": 14, "font-weight": 700 });
      var c1 = TX(g, 40, 400, "encoder and decoder share NO weights, NO attention - all information passes through s", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var c2 = TX(g, 40, 430, "two targets (EN + ES) suffice: no N-way parallel corpora, no quadratic training cost", { fill: C.sub, "font-size": 14 });
      c1.setAttribute("opacity", 0); c2.setAttribute("opacity", 0);
      return { update: function (t) {
        var f = ease(clamp(t * 3.0 - 1.2, 0, 1));
        t1.setAttribute("opacity", f); t2.setAttribute("opacity", f);
        c1.setAttribute("opacity", ease(clamp(t * 3.2 - 1.6, 0, 1)));
        c2.setAttribute("opacity", ease(clamp(t * 3.2 - 2.2, 0, 1)));
      } };
    });

  /* ===== scene 4: zero-shot transfer + XNLI ===== */
  step("Zero-shot: train on English, predict 14 more",
    "XNLI average over the 14 non-English languages: beats translate-test baselines.", function (g) {
      box(g, 40, 140, 190, 70, C.blue, "", 0);
      TX(g, 135, 170, "train on EN only", { fill: C.blue, "font-size": 14, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 135, 192, "XNLI English data", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var ag = S("g", {}, g);
      arrow(ag, 234, 175, 300, 175, C.dim);
      box(g, 304, 140, 150, 70, C.teal, "", 0);
      TX(g, 379, 170, "classifier", { fill: C.teal, "font-size": 14, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 379, 192, "frozen encoder", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var langs14 = ["FR", "DE", "EL", "BG", "RU", "TR", "AR", "VI", "TH", "ZH", "HI", "SW", "ES", "UR"];
      var fan = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 14; i++) {
        box(fan, 500 + (i % 7) * 60, 130 + Math.floor(i / 7) * 44, 52, 34, C.line, "", 0);
        TX(fan, 526 + (i % 7) * 60, 152 + Math.floor(i / 7) * 44, langs14[i], { fill: C.ink, "font-size": 12, "text-anchor": "middle", "font-weight": 700 });
      }
      arrow(fan, 458, 175, 496, 160, C.teal);
      TX(g, 40, 260, "XNLI accuracy, average over the 14 non-English languages", { fill: C.sub, "font-size": 15, "font-weight": 700 });
      var bars = [
        ["LASER (zero-shot)", 71.9, C.teal],
        ["translate-test", 70.4, C.blue],
        ["X-BiLSTM", 67.7, C.red]
      ];
      var barGs = [];
      for (var b = 0; b < 3; b++) {
        var by = 290 + b * 56;
        TX(g, 40, by + 22, bars[b][0], { fill: C.ink, "font-size": 14, "font-weight": 700 });
        var bg2 = S("g", { opacity: 0 }, g);
        var w = (bars[b][1] - 60) / 40 * 460;
        S("rect", { x: 260, y: by, width: w, height: 30, fill: bars[b][2], opacity: 0.85, rx: 4 }, bg2);
        TX(bg2, 260 + w + 10, by + 21, bars[b][1].toFixed(1), { fill: bars[b][2], "font-size": 15, "font-weight": 800 });
        barGs.push(bg2);
      }
      TX(g, 260, 470, "English itself: 73.9 with LASER vs 73.7 X-BiLSTM - no fine-tuning anywhere", { fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        fan.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
        for (var b = 0; b < 3; b++) {
          barGs[b].setAttribute("opacity", ease(clamp(t * 3.2 - 0.9 - b * 0.4, 0, 1)));
        }
      } };
    });

  /* ===== scene 5: BUCC mining + depth ablation ===== */
  step("Same encoder mines bitexts; depth and scale keep paying",
    "BUCC F1 on 4 pairs, and Tatoeba error vs encoder depth + language count.", function (g) {
      TX(g, 40, 130, "BUCC shared task: bitext mining F1", { fill: C.sub, "font-size": 15, "font-weight": 700 });
      var bucc = [["de-en", 96.19, C.teal], ["fr-en", 93.91, C.teal], ["ru-en", 93.30, C.teal], ["zh-en", 92.27, C.orange]];
      for (var i = 0; i < 4; i++) {
        var by = 150 + i * 46;
        TX(g, 40, by + 20, bucc[i][0], { fill: C.ink, "font-size": 14, "font-weight": 700 });
        var w = (bucc[i][1] - 85) / 15 * 260;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 130, y: by, width: w, height: 28, fill: bucc[i][2], opacity: 0.85, rx: 4 }, grp);
        TX(grp, 130 + w + 8, by + 20, bucc[i][1].toFixed(2), { fill: bucc[i][2], "font-size": 14, "font-weight": 800 });
        grp.__i = i;
      }
      TX(g, 130, 350, "state of the art except zh-en (92.27 vs 92.57)", { fill: C.dim, "font-size": 12 });
      TX(g, 500, 130, "encoder depth + language count", { fill: C.sub, "font-size": 15, "font-weight": 700 });
      var ab = [["1 layer / 18 langs", 37.96, C.red], ["3 layers / 18", 28.95, C.orange], ["5 layers / 93", 26.31, C.teal]];
      for (var j = 0; j < 3; j++) {
        var ay = 150 + j * 56;
        TX(g, 500, ay + 22, ab[j][0], { fill: C.ink, "font-size": 13, "font-weight": 700 });
        var w2 = (ab[j][1] - 20) / 25 * 280;
        var g2 = S("g", { opacity: 0 }, g);
        S("rect", { x: 660, y: ay, width: w2, height: 30, fill: ab[j][2], opacity: 0.85, rx: 4 }, g2);
        TX(g2, 660 + w2 + 8, ay + 21, ab[j][1].toFixed(2), { fill: ab[j][2], "font-size": 14, "font-weight": 800 });
        g2.__i = j;
      }
      TX(g, 500, 340, "Tatoeba nearest-neighbor error, 112-language test (lower better)", { fill: C.dim, "font-size": 12 });
      var st1 = TX(g, 40, 420, "mining score: cos(x,y) divided by mean neighbor cosine - cancels hub sentences", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      st1.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__i !== undefined) k.setAttribute("opacity", ease(clamp(t * 2.6 - k.__i * 0.35, 0, 1)));
        }
        st1.setAttribute("opacity", ease(clamp(t * 3.2 - 1.6, 0, 1)));
      } };
    });

  /* ===== scene 6: headline counters ===== */
  step("LASER in three numbers",
    "Public data, one model, 93 languages - the standard cross-lingual encoder.", function (g) {
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "languages in one space" },
        { x: 480, c: C.blue, label: "OPUS parallel sentences" },
        { x: 780, c: C.orange, label: "Tatoeba test languages" }
      ]);
      cnt.hide(0);
      var st = TX(g, 480, 330, "no fine-tuning, no per-language corpora, no translation pipelines", { fill: C.ink, "font-size": 17, "text-anchor": "middle", "font-weight": 700 });
      var st2 = TX(g, 480, 362, "XNLI 71.9 zero-shot  |  BUCC F1 up to 96.19  |  1024-d embeddings", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      st.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      return { update: function (t) {
        var f = ease(clamp(t * 1.8 - 0.3, 0, 1));
        cnt.hide(f);
        cnt.set(["93", "223M", "112"]);
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.2, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 1.6, 0, 1)));
      } };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "One encoder for 93 languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LASER trains a BiLSTM on OPUS bitext with shared BPE; classifiers transfer zero-shot from English.",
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