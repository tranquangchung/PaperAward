/* Sentence-BERT (EMNLP 2019) — animated explainer.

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
  /* local helpers for SBERT scenes */
  function BX(g, x, y, w, h, label, color, sub) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.line,
      stroke: color || C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + h / 2 + (sub ? -1 : 5), label,
      { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + h / 2 + 15, sub,
      { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  }
  function AR(g, x1, y1, x2, y2, color, dash) {
    var grp = S("g", {}, g);
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 };
    if (dash) a["stroke-dasharray"] = "5 4";
    S("line", a, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    S("polygon", {
      points: (x2) + "," + (y2) + " " + (x2 - L * Math.cos(ang - 0.42)) + "," + (y2 - L * Math.sin(ang - 0.42)) + " " +
        (x2 - L * Math.cos(ang + 0.42)) + "," + (y2 - L * Math.sin(ang + 0.42)),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function CARD(g, x, y, w, big, small, color) {
    S("rect", { x: x, y: y, width: w, height: 72, rx: 10, fill: C.bg, stroke: C.line }, g);
    TX(g, x + w / 2, y + 32, big, { "font-size": 24, "font-weight": 800, fill: color, "text-anchor": "middle" });
    TX(g, x + w / 2, y + 56, small, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }

  /* ============ scene 1 — the cross-encoder problem ============ */
  step("BERT scores a pair by reading both sentences together.",
    "Reimers & Gurevych, EMNLP 2019 · every one of the 49,995,000 pairs of a 10,000-sentence collection needs a full BERT pass",
    function (g) {
      TX(g, 40, 128, "One pair at a time:", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      BX(g, 60, 146, 250, 46, "A: The cat sits on the mat.", C.blue);
      BX(g, 60, 212, 250, 46, "B: A cat is on the mat.", C.blue);
      AR(g, 310, 169, 396, 189, C.dim);
      AR(g, 310, 235, 396, 211, C.dim);
      BX(g, 400, 168, 190, 64, "BERT", C.orange, "cross-encoder, joint input");
      AR(g, 590, 200, 668, 200, C.dim);
      BX(g, 672, 172, 150, 56, "score", C.teal, "one sentence-pair");
      /* sentence cloud + pair chords */
      var rnd = mulberry32(11), dots = [], i;
      TX(g, 40, 296, "10,000 sentences, compared pairwise:", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 90; i++) {
        dots.push(S("circle", { cx: 60 + rnd() * 840, cy: 316 + rnd() * 66, r: 3, fill: C.dim, opacity: 0 }, g));
      }
      var chords = [];
      for (i = 0; i < 14; i++) {
        var a = dots[Math.floor(rnd() * 90)], b = dots[Math.floor(rnd() * 90)];
        chords.push(S("line", { x1: a.getAttribute("cx"), y1: a.getAttribute("cy"),
          x2: b.getAttribute("cx"), y2: b.getAttribute("cy"),
          stroke: C.red, "stroke-width": 1, opacity: 0 }, g));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "pairs to compare" },
        { x: 480, c: C.orange, label: "BERT passes on a V100" },
        { x: 760, c: C.sub, label: "[CLS] rho on 7 STS tasks" }
      ]);
      cnt.set(["49,995,000", "~65 h", "29.19"]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", 0.5 * clamp(e * 2 - i / dots.length, 0, 1));
          for (i = 0; i < chords.length; i++)
            chords[i].setAttribute("opacity", 0.7 * clamp(e * 2 - 1 - i / chords.length, 0, 1) * (0.5 + 0.5 * Math.sin(t * 20 + i)));
        }
      };
    });

  /* ============ scene 2 — siamese architecture ============ */
  step("SBERT: encode each sentence alone, compare vectors with cosine.",
    "Figures 1-2 of the paper · tied-weight twins + pooling; the softmax head exists only during fine-tuning",
    function (g) {
      TX(g, 40, 122, "Row per sentence, same weights:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [[140, "A", "u", C.blue], [252, "B", "v", C.teal]];
      var arrows = [];
      rows.forEach(function (r, ri) {
        var y = r[0];
        BX(g, 50, y, 180, 44, r[1] + ": sentence text", r[3]);
        arrows.push(AR(g, 230, y + 22, 286, y + 22, C.dim));
        BX(g, 290, y - 8, 160, 60, "BERT", C.orange, "tied weights");
        arrows.push(AR(g, 450, y + 22, 506, y + 22, C.dim));
        BX(g, 510, y, 120, 44, "pooling", C.sub, "MEAN");
        arrows.push(AR(g, 630, y + 22, 686, y + 22, C.dim));
        BX(g, 690, y, 80, 44, r[2] + " vector", r[3]);
        arrows.push(AR(g, 770, y + 22, 826, ri === 0 ? 150 : 178, C.dim));
      });
      S("line", { x1: 370, y1: 172, x2: 370, y2: 244, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 380, 214, "same weights", { "font-size": 13, fill: C.orange });
      BX(g, 830, 132, 110, 60, "cos(u, v)", C.teal, "-1 ... 1");
      /* training head */
      var head = S("g", { opacity: 0 }, g);
      BX(head, 330, 336, 330, 52, "(u, v, |u-v|) -> softmax head", C.red, "training objective only");
      S("line", { x1: 730, y1: 184, x2: 730, y2: 226, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      S("line", { x1: 730, y1: 226, x2: 640, y2: 226, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      S("line", { x1: 640, y1: 226, x2: 640, y2: 318, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      S("line", { x1: 730, y1: 296, x2: 730, y2: 318, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      S("line", { x1: 730, y1: 318, x2: 640, y2: 318, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      S("line", { x1: 640, y1: 318, x2: 640, y2: 332, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, head);
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "same BERT, run per sentence" },
        { x: 480, c: C.blue, label: "stored, compared by cosine" },
        { x: 760, c: C.orange, label: "cross-encoder passes needed" }
      ]);
      cnt.set(["2 towers", "1 vector", "0 pairs"]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < arrows.length; i++)
            arrows[i].setAttribute("opacity", clamp(e * 3 - i / arrows.length, 0, 1));
          head.setAttribute("opacity", clamp(e * 2 - 1, 0, 1) * 0.95);
        }
      };
    });

  /* ============ scene 3 — training recipe ============ */
  step("Fine-tuning is one short epoch over 1.0M NLI pairs.",
    "SNLI 570,000 + MultiNLI 430,000 pairs · batch 16 · Adam 2e-5 · 10% warm-up · under 20 minutes total",
    function (g) {
      TX(g, 40, 128, "Training data (3-way NLI labels):", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var X0 = 250, U = 0.00062;
      var bars = [
        { y: 156, n: 570000, c: C.teal, lab: "SNLI" },
        { y: 212, n: 430000, c: C.blue, lab: "MultiNLI" }
      ];
      bars.forEach(function (b) {
        TX(g, X0 - 12, b.y + 22, b.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: X0, y: b.y, width: 460, height: 34, rx: 6, fill: C.line }, g);
        b.bar = S("rect", { x: X0, y: b.y, width: 0, height: 34, rx: 6, fill: b.c, opacity: 0.85 }, g);
        b.val = TX(g, X0 + 8, b.y + 22, "", { "font-size": 14, "font-weight": 700, fill: C.bg });
      });
      var cards = [
        ["1 epoch", "over SNLI + MultiNLI", C.teal],
        ["16", "batch size", C.blue],
        ["2e-5", "Adam learning rate", C.orange],
        ["10%", "linear warm-up", C.red]
      ];
      cards.forEach(function (c, i) { CARD(g, 40 + i * 225, 292, 205, c[0], c[1], c[2]); });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "sentence pairs in total" },
        { x: 480, c: C.orange, label: "from pretrained BERT" },
        { x: 720, c: C.blue, label: "labels: entail / neutral / contra" }
      ]);
      cnt.set(["1.0M", "< 20 min", "3"]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1)), i;
          for (i = 0; i < bars.length; i++) {
            var w = bars[i].n * U * e;
            bars[i].bar.setAttribute("width", w);
            bars[i].val.setAttribute("x", X0 + Math.max(w - 66, 8));
            bars[i].val.textContent = e > 0.35 ? bars[i].n.toLocaleString("en-US") : "";
          }
        }
      };
    });

  /* ============ scene 4 — ablation: the difference term ============ */
  step("Ablation (Table 6, NLI): the |u-v| term is what the head needs.",
    "66.04 with plain (u, v) jumps to 80.78 once per-dimension disagreement is added; u*v alone does not help",
    function (g) {
      TX(g, 40, 122, "What the siamese head sees (Spearman on STSb dev, NLI-trained):", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var data = [
        ["(u, v)", 66.04, C.red], ["(|u-v|)", 69.78, C.orange], ["(u * v)", 70.54, C.blue],
        ["(|u-v|, u*v)", 78.37, C.dim], ["(u,v,u*v)", 77.44, C.dim],
        ["(u,v,|u-v|)", 80.78, C.teal], ["all four", 80.44, C.dim]
      ];
      var base = 384, sc = 2.8, bars = [];
      data.forEach(function (d, i) {
        var bx = 78 + i * 122, w = 78, h = d[1] * sc;
        bars.push({
          r: S("rect", { x: bx, y: base, width: w, height: 0, rx: 4, fill: d[2] }, g),
          v: TX(g, bx + w / 2, base - 8, "", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }),
          h: h, d: d
        });
        TX(g, bx + w / 2, base + 20, d[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 40, 430, "Pooling (top of Table 6): MEAN 80.78  >  CLS 79.80  >  MAX 79.07 on NLI; under regression MAX collapses to 69.92 vs MEAN 87.44.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var h = bars[i].h * clamp(e * 1.6 - i * 0.08, 0, 1);
            bars[i].r.setAttribute("y", base - h);
            bars[i].r.setAttribute("height", h);
            bars[i].v.setAttribute("y", base - h - 8);
            bars[i].v.textContent = h > 12 ? bars[i].d[1].toFixed(2) : "";
          }
        }
      };
    });

  /* ============ scene 5 — headline: same quality, cheap search ============ */
  step("Seven STS tasks (Table 1): fine-tuning beats raw BERT and USE.",
    "SBERT-NLI-large 76.55 · +11.7 vs InferSent and +5.5 vs USE (paper intro) · 65 h of pair search becomes ~5 s",
    function (g) {
      TX(g, 40, 122, "Average over STS12-16, STSb, SICK-R:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var data = [
        ["BERT [CLS]", 29.19, C.red], ["Avg BERT", 54.81, C.red], ["GloVe avg", 61.32, C.dim],
        ["InferSent", 65.01, C.blue], ["USE", 71.22, C.orange], ["SBERT-large", 76.55, C.teal]
      ];
      var base = 384, sc = 3.3, bars = [];
      data.forEach(function (d, i) {
        var bx = 70 + i * 122, w = 84, h = d[1] * sc;
        bars.push({
          r: S("rect", { x: bx, y: base, width: w, height: 0, rx: 4, fill: d[2] }, g),
          v: TX(g, bx + w / 2, base - 8, "", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }),
          h: h, d: d
        });
        TX(g, bx + w / 2, base + 20, d[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 50, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "10k-sentence pair search" },
        { x: 480, c: C.orange, label: "STS gain vs InferSent / USE" },
        { x: 760, c: C.blue, label: "SentEval avg, SBERT-large" }
      ]);
      cnt.set(["65 h -> 5 s", "+11.7 / +5.5", "5 of 7"]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var h = bars[i].h * clamp(e * 1.7 - i * 0.09, 0, 1);
            bars[i].r.setAttribute("y", base - h);
            bars[i].r.setAttribute("height", h);
            bars[i].v.setAttribute("y", base - h - 8);
            bars[i].v.textContent = h > 12 ? bars[i].d[1].toFixed(2) : "";
          }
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
    TX(svg, 40, 54, "SBERT: sentence vectors you can compare", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Reimers & Gurevych · TU Darmstadt, EMNLP 2019 · the bi-encoder recipe behind sentence-transformers",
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