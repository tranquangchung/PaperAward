(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: the task and the two contenders ----
  step("Speaker verification: compare enrollment vs test speech.",
       "Source: paper §1 (Introduction), §2 (baseline)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 136, "Does the TEST utterance come from the same speaker as the ENROLLMENT one?", 16, C.sub, 600, "middle"));
    var cards = [
      { x: 120, col: C.slate, name: "Baseline: i-vector",
        l: ["GMM-UBM: 2048 full-covariance comps", "600-d i-vector extractor", "LDA 150 -> length-norm -> PLDA", "Generative: never sees speaker labels"] },
      { x: 500, col: C.teal, name: "New: DNN embedding",
        l: ["TDNN: 5 frame layers, ctx t-8..t+8", "Statistics pooling: mean + std", "a: 512-d, b: 300-d -> own PLDA each", "Trained to classify 4,733 speakers"] }
    ];
    cards.forEach(function (cd) {
      var grp = [box(g, cd.x, 170, 340, 220, cd.col)];
      grp.push(TX(g, cd.x + 18, 202, cd.name, 17, cd.col, 700));
      grp.push(S("line", { x1: cd.x + 18, y1: 216, x2: cd.x + 322, y2: 216, stroke: C.line, "stroke-width": 1 }, g));
      cd.l.forEach(function (ln, i) {
        grp.push(TX(g, cd.x + 18, 248 + i * 32, ln, 13, C.ink));
      });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 288, "vs", 18, C.dim, 700, "middle"));
    flat.push(TX(g, 480, 430, "Both end in the same backend: center, LDA, length-norm, PLDA, adaptive s-norm", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 454, "- so their scores are directly comparable - and fusible.", 14, C.sub, 400, "middle"));
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the TDNN + statistics pooling architecture ----
  step("A time-delay DNN pools frames into one fixed-size embedding.",
       "Source: paper §3.2-3.3, Figure 1", function (g) {
    var flat = [];
    var stages = [
      { x: 30, col: C.slate, t: "Input", l: ["20 MFCC + d + dd", "60-d frames", "energy VAD", "CMN over <=3 s"] },
      { x: 215, col: C.blue, t: "Frame TDNN x5", l: ["splice t-2..t+2", "then t-2/t/t+2", "then t-3/t/t+3", "ctx t-8..t+8", "512-1536 units"] },
      { x: 400, col: C.teal, t: "Stats pooling", l: ["mean + std", "concatenated", "frames -> segment", "(the key layer)"] },
      { x: 585, col: C.gold, t: "Segment layers", l: ["affine 512 = emb a", "ReLU", "affine 300 = emb b", "b gives a for free"] },
      { x: 770, col: C.purple, t: "Softmax 4,733", l: ["speaker classes", "cross-entropy", "dropped after", "training"] }
    ];
    stages.forEach(function (st) {
      var grp = [box(g, st.x, 140, 160, 185, st.col)];
      grp.push(TX(g, st.x + 12, 168, st.t, 14, st.col, 700));
      st.l.forEach(function (ln, i) {
        grp.push(TX(g, st.x + 12, 196 + i * 24, ln, 12, C.ink));
      });
      flat = flat.concat(grp);
      if (st.x < 770) {
        flat.push(arrowLine(g, st.x + 160, 232, st.x + 185, 232, C.dim));
      }
    });
    flat.push(TX(g, 480, 372, "4.4 million parameters (excluding the softmax output layer)", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 400, "Any post-pooling layer can serve as the embedding; the presoftmax layer is too", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 424, "large and depends on the number of speakers.", 14, C.sub, 400, "middle"));
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: training recipe ----
  step("Trained like a 4,733-way classifier on public telephone speech.",
       "Source: paper §3.4 (Training), §4.1 (Training data), Equation 1", function (g) {
    var flat = [];
    var cards = [
      { x: 40, col: C.blue, t: "Training data", l: ["Switchboard Ph1-3 + Cellular", "NIST SRE 2004-2008", "~65,000 recordings", "~6,500 speakers", "drop recs <10 s, speakers <4 recs", "-> K = 4,733 classes"] },
      { x: 500, col: C.orange, t: "Training chunks", l: ["2-10 s segments (200-1000 fr)", "minibatch 32-64 (GPU memory)", "dense sampling", "~3,400 examples per speaker", "natural-gradient SGD", "several epochs"] }
    ];
    cards.forEach(function (cd) {
      var grp = [box(g, cd.x, 125, 420, 245, cd.col)];
      grp.push(TX(g, cd.x + 18, 155, cd.t, 16, cd.col, 700));
      grp.push(S("line", { x1: cd.x + 18, y1: 168, x2: cd.x + 402, y2: 168, stroke: C.line, "stroke-width": 1 }, g));
      cd.l.forEach(function (ln, i) {
        grp.push(TX(g, cd.x + 18, 196 + i * 28, ln, 13, C.ink));
      });
      flat = flat.concat(grp);
    });
    var eq = [box(g, 40, 395, 880, 75, C.gold)];
    eq.push(TX(g, 480, 428, "E  =  - SUM_n  SUM_k   d_nk * ln P(spk_k | x_1:T of segment n)", 17, C.ink, 700, "middle"));
    eq.push(TX(g, 480, 454, "one-hot label d_nk picks the true speaker; loss = negative log-softmax over 4,733 speakers", 12.5, C.sub, 400, "middle"));
    flat = flat.concat(eq);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: SRE10 EER vs test-utterance length ----
  step("On SRE10, embeddings win as test speech gets shorter.",
       "Source: paper Table 1 (EER %), §4.3.1", function (g) {
    var flat = [];
    var conds = ["10s-10s", "5s", "10s", "20s", "60s", "full"];
    var series = [
      { name: "i-vector", col: C.slate, v: [11.0, 9.1, 6.0, 3.9, 2.3, 1.9] },
      { name: "embeddings", col: C.teal, v: [7.9, 7.6, 5.0, 3.8, 2.9, 2.6] },
      { name: "fusion", col: C.gold, v: [8.1, 6.8, 4.3, 2.9, 2.1, 1.8] }
    ];
    var x0 = 85, gw = 138, bw = 36, gap = 5, base = 440, sc = 27;
    flat.push(S("line", { x1: 70, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
    series.forEach(function (sr, si) {
      var lx = 600 + si * 110;
      flat.push(S("rect", { x: lx, y: 108, width: 12, height: 12, fill: sr.col, rx: 2 }, g));
      flat.push(TX(g, lx + 18, 119, sr.name, 12.5, C.sub));
    });
    flat.push(TX(g, 85, 119, "EER (%) by test length - lower is better", 13.5, C.ink, 600));
    conds.forEach(function (cd, ci) {
      var gx = x0 + ci * gw;
      series.forEach(function (sr, si) {
        var v = sr.v[ci];
        var h = v * sc;
        var bx = gx + si * (bw + gap);
        flat.push(S("rect", { x: bx, y: base - h, width: bw, height: h, fill: sr.col, rx: 2, opacity: 0.9 }, g));
        flat.push(TX(g, bx + bw / 2, base - h - 6, String(v), 10.5, C.ink, 700, "middle"));
      });
      flat.push(TX(g, gx + (3 * bw + 2 * gap) / 2, base + 22, cd, 12.5, C.sub, 600, "middle"));
    });
    flat.push(TX(g, 480, 484, "i-vector leads at full length; embeddings lead at 20 s and below; fusion is best nearly everywhere", 13, C.sub, 400, "middle"));
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: SRE16 language mismatch ----
  step("On Cantonese and Tagalog, embeddings hold up better than i-vectors.",
       "Source: paper Tables 3-4, §4.3.2", function (g) {
    var flat = [];
    var langs = ["Cantonese", "Tagalog", "pool"];
    var series = [
      { name: "i-vector", col: C.slate, v: [8.3, 17.6, 13.6] },
      { name: "embeddings", col: C.teal, v: [6.5, 16.3, 11.9] },
      { name: "fusion", col: C.gold, v: [6.3, 15.4, 11.3] }
    ];
    var x0 = 170, gw = 240, bw = 52, gap = 8, base = 440, sc = 15;
    flat.push(S("line", { x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
    series.forEach(function (sr, si) {
      var lx = 620 + si * 100;
      flat.push(S("rect", { x: lx, y: 108, width: 12, height: 12, fill: sr.col, rx: 2 }, g));
      flat.push(TX(g, lx + 18, 119, sr.name, 12.5, C.sub));
    });
    flat.push(TX(g, 100, 119, "EER (%) on SRE16 - English-trained systems", 13.5, C.ink, 600));
    langs.forEach(function (lg, li) {
      var gx = x0 + li * gw;
      series.forEach(function (sr, si) {
        var v = sr.v[li];
        var h = v * sc;
        var bx = gx + si * (bw + gap);
        flat.push(S("rect", { x: bx, y: base - h, width: bw, height: h, fill: sr.col, rx: 2, opacity: 0.9 }, g));
        flat.push(TX(g, bx + bw / 2, base - h - 7, String(v), 11.5, C.ink, 700, "middle"));
      });
      flat.push(TX(g, gx + (3 * bw + 2 * gap) / 2, base + 24, lg, 13, C.sub, 600, "middle"));
    });
    flat.push(TX(g, 480, 482, "Pooled DCF16: 0.711 -> 0.658 -> 0.622 (fusion best); Cantonese: biggest EER gain (24%)", 13, C.sub, 400, "middle"));
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("The statistics-pooling recipe trained on public data.",
       "Source: paper §5 (Conclusions)", function (g) {
    var flat = [];
    var stats = [
      { x: 60, col: C.blue, big: "4.4M", l1: "parameters in the TDNN", l2: "(excluding softmax layer)" },
      { x: 370, col: C.teal, big: "4,733", l1: "speaker classes trained", l2: "on public SWBD + SRE data" },
      { x: 680, col: C.gold, big: "11.3%", l1: "pooled SRE16 EER, fusion", l2: "vs 13.6% i-vector baseline" }
    ];
    stats.forEach(function (st) {
      var grp = [box(g, st.x, 130, 260, 150, st.col)];
      grp.push(TX(g, st.x + 130, 190, st.big, 36, st.col, 800, "middle"));
      grp.push(TX(g, st.x + 130, 226, st.l1, 13.5, C.ink, 600, "middle"));
      grp.push(TX(g, st.x + 130, 250, st.l2, 12, C.sub, 400, "middle"));
      flat = flat.concat(grp);
    });
    var gold = [box(g, 50, 320, 860, 64, C.gold)];
    gold.push(TX(g, 480, 358, "Embeddings win on short speech, i-vectors on long - fusion beats both nearly everywhere.", 15.5, C.ink, 700, "middle"));
    flat = flat.concat(gold);
    flat.push(TX(g, 480, 432, "Authors: best reported results for speaker-discriminative DNNs trained on public data (Section 5).", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 458, "The paper says this recipe is for public data; compare the later x-vector paper next.", 14, C.teal, 600, "middle"));
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "DNN speaker embeddings vs i-vectors in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DNN embeddings vs i-vectors: speaker verification, 2017", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Snyder et al. (JHU) - statistics pooling + PLDA: the x-vector recipe before x-vectors", 15, C.sub);
    var stage = S("g", {}, svg);
    var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim);
    var scenes = STEPS.map(function (s) {
      var gg = S("g", {}, stage);
      var update = s.build(gg);
      return { step: s, g: gg, update: update };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    svg.parentNode.appendChild(ctl);
    var btns = document.createElement("div");
    btns.className = "pwa-btns";
    ctl.appendChild(btns);
    var idx = 0, raf = 0, t0 = 0, playing = false;
    function mkBtn(label, fn, dis) {
      var b = document.createElement("button");
      b.textContent = label;
      if (dis) b.disabled = true;
      b.addEventListener("click", fn);
      btns.appendChild(b);
      return b;
    }
    var prev = mkBtn("‹ Prev", function () { goto(idx - 1); });
    var play = mkBtn("Pause", function () { playing = !playing; play.textContent = playing ? "Pause" : "Play"; t0 = performance.now() - cur * DUR; if (playing) tick(); });
    var next = mkBtn("Next ›", function () { goto(idx + 1); });
    var cur = 0;
    function render(i) {
      scenes.forEach(function (s, j) {
        s.g.setAttribute("display", j === i ? "inline" : "none");
      });
      footerTx.textContent = scenes[i].step.footer;
      idx = i;
      prev.disabled = i === 0;
      next.disabled = i === scenes.length - 1;
    }
    function goto(i) {
      i = clamp(i, 0, scenes.length - 1);
      render(i);
      cur = 0;
      scenes[i].update(0);
    }
    function tick() {
      cancelAnimationFrame(raf);
      if (!playing) return;
      var el = performance.now() - t0;
      var i = Math.floor(el / (DUR + HOLD));
      if (i >= scenes.length) { playing = false; play.textContent = "Play"; render(scenes.length - 1); scenes[scenes.length - 1].update(1); return; }
      if (i !== idx) { render(i); cur = 0; }
      var local = (el - i * (DUR + HOLD)) / DUR;
      cur = local;
      scenes[i].update(clamp(local, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    var css = document.getElementById("pwa-anim-css");
    if (!css) {
      css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent = ".pwa-ctl{display:flex;gap:8px;justify-content:center;padding:8px}.pwa-ctl button{background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer}.pwa-ctl button:disabled{opacity:.4;cursor:default}";
      document.head.appendChild(css);
    }
    var q = new URLSearchParams(location.search);
    var qs = q.get("step");
    var start = qs == null ? 0 : clamp(parseInt(qs, 10) || 1, 1, scenes.length);
    if (qs == null) start = 1;
    start -= 1;
    render(start);
    scenes[start].update(1);
    cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (qs == null && !reduce) {
      playing = true;
      t0 = performance.now();
      tick();
    } else {
      play.textContent = "Play";
    }
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      btns.innerHTML = "";
    };
  }

  window.PaperAnim = { mount: mount };
})();