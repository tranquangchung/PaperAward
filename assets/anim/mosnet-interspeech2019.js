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

  // ---- Scene 1: why predict MOS at all ----
  step("Human MOS is the gold standard - but brutal to collect.",
       "Source: paper §1 (Introduction), §3.1 (VCC 2018 data)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 128, "Can a network predict what 267 listeners would rate - without any listeners?", 16, C.sub, 600, "middle"));
    var cards = [
      { x: 80, col: C.red, name: "Listening tests (ground truth)",
        l: ["VCC 2018: 20,580 utterances, 4 listeners each", "82,304 naturalness ratings on a 1-5 scale", "267 listeners in total", "~half of utterances: rating std > 1", "Ground truth = mean of the 4 ratings"] },
      { x: 500, col: C.teal, name: "MOSNet (prediction)",
        l: ["Input: magnitude spectrogram only", "CNN-BLSTM scores every frame", "Average pooling -> one MOS estimate", "No reference speech, no listeners", "Ranks voice-conversion systems"] }
    ];
    cards.forEach(function (cd) {
      var grp = [box(g, cd.x, 160, 380, 230, cd.col)];
      grp.push(TX(g, cd.x + 18, 192, cd.name, 17, cd.col, 700));
      grp.push(S("line", { x1: cd.x + 18, y1: 206, x2: cd.x + 362, y2: 206, stroke: C.line, "stroke-width": 1 }, g));
      cd.l.forEach(function (s, i) {
        grp.push(TX(g, cd.x + 18, 234 + i * 30, s, 14, C.ink));
      });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 440, "Goal: predict quality as well as listeners agree with each other - system-level LCC ceiling 0.994 (Table 1).", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the pipeline ----
  step("Pipeline: spectrogram in, frame scores, pooled MOS out.",
       "Source: paper §3.1 (Table 2), §3.3 (training details)", function (g) {
    var flat = [];
    function node(x, y, w, h, name, sub, col) {
      var grp = [box(g, x, y, w, h, col || C.line)];
      grp.push(TX(g, x + w / 2, y + 26, name, 15, col || C.ink, 700, "middle"));
      grp.push(TX(g, x + w / 2, y + 48, sub, 12, C.sub, 400, "middle"));
      return grp;
    }
    var r1 = [
      node(60, 140, 190, 64, "VCC 2018 utterance", "16 kHz waveform"),
      node(290, 140, 220, 64, "Magnitude spectrogram", "STFT 32 ms / hop 16 ms", C.blue),
      node(540, 140, 190, 64, "CNN: 12 conv layers", "3 blocks, RF ~ 25 frames", C.blue),
      node(760, 140, 150, 64, "BLSTM-128", "time context", C.blue)
    ];
    var r2 = [
      node(760, 280, 150, 64, "FC-64 / FC-128", "ReLU, dropout 0.3", C.purple),
      node(540, 280, 190, 64, "Frame score q(t)", "FC-1 per frame", C.purple),
      node(290, 280, 220, 64, "Average pooling", "over all T(frames)", C.teal),
      node(60, 280, 190, 64, "Utterance MOS", "compare to true MOS", C.teal)
    ];
    r1.forEach(function (n) { flat = flat.concat(n); });
    r2.forEach(function (n) { flat = flat.concat(n); });
    var ar = [];
    ar.push(arrowLine(g, 250, 172, 290, 172, C.dim));
    ar.push(arrowLine(g, 510, 172, 540, 172, C.dim));
    ar.push(arrowLine(g, 730, 172, 760, 172, C.dim));
    ar.push(arrowLine(g, 835, 204, 835, 280, C.dim));
    ar.push(arrowLine(g, 760, 312, 730, 312, C.dim));
    ar.push(arrowLine(g, 540, 312, 510, 312, C.dim));
    ar.push(arrowLine(g, 290, 312, 250, 312, C.dim));
    flat = flat.concat(ar);
    flat.push(TX(g, 480, 400, "Training split: 13,580 / 3,000 / 4,000 utterances · Adam, lr 1e-4 · no batch norm · early stop after 5 quiet epochs", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 432, "Every frame gets a naturalness score; averaging them yields the utterance MOS (Fig. 4 shows stable frame scores).", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      ar.forEach(function (ln, i) { reveal(ln, seg(t, 0.15 + i * 0.09, 0.4 + i * 0.09)); });
    };
  });

  // ---- Scene 3: Eq. 1, the joint loss ----
  step("Eq. 1: utterance MSE + frame MSE, alpha = 1.",
       "Source: paper §3.2 (Eq. 1), §4.2 (Table 4)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 126, "One loss, two levels (Eq. 1):", 16, C.sub, 600, "middle"));
    flat.push(TX(g, 480, 180, "O = (1/S) Σₛ [ (Q̂ₛ − Qₛ)² + α · (1/Tₛ) Σₜ (Q̂ₛ − qₛ,ₜ)² ]", 21, C.ink, 700, "middle"));
    var terms = [
      { x: 90, col: C.teal, name: "Utterance term",
        l: ["(Q̂ₛ − Qₛ)²: pooled score vs. true MOS", "direct regression on the rating mean"] },
      { x: 500, col: C.orange, name: "Frame term, α = 1",
        l: ["every frame trained toward its MOS", "deep supervision: keeps qₜ honest"] }
    ];
    terms.forEach(function (cd) {
      var grp = [box(g, cd.x, 225, 370, 105, cd.col)];
      grp.push(TX(g, cd.x + 18, 257, cd.name, 16, cd.col, 700));
      cd.l.forEach(function (s, i) {
        grp.push(TX(g, cd.x + 18, 287 + i * 26, s, 13, C.ink));
      });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 375, "Q̂ₛ ground-truth MOS · Qₛ predicted MOS · qₛ,ₜ frame score · Tₛ frames · S training utterances", 13, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 428, "Why it works: the average is only as good as its frames. Frame supervision cuts utterance MSE 2.525 → 0.538 (Table 4).", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: Table 3, architecture comparison ----
  step("Table 3: CNN + BLSTM wins at both levels.",
       "Source: paper §4.1 (Table 3) - suffix = training batch size", function (g) {
    var flat = [];
    flat.push(S("rect", { x: 560, y: 116, width: 12, height: 12, fill: C.slate }, g));
    flat.push(TX(g, 578, 127, "utterance LCC", 13, C.sub));
    flat.push(S("rect", { x: 700, y: 116, width: 12, height: 12, fill: C.teal }, g));
    flat.push(TX(g, 718, 127, "system LCC", 13, C.sub));
    var base = 420, sc = 260;
    var groups = [
      { c: 230, name: "BLSTM1 (baseline)", utt: 0.511, sys: 0.826 },
      { c: 480, name: "CNN1", utt: 0.638, sys: 0.945 },
      { c: 730, name: "CNN-BLSTM64 (best)", utt: 0.642, sys: 0.957 }
    ];
    var bars = [], labels = [];
    groups.forEach(function (gp, gi) {
      [["utt", gp.utt, C.slate, gp.c - 58], ["sys", gp.sys, C.teal, gp.c + 4]].forEach(function (b) {
        var h = b[1] * sc;
        var r = S("rect", { x: b[3], y: base, width: 54, height: 0, fill: b[2], rx: 3 }, g);
        bars.push({ el: r, h: h, base: base, gi: gi });
        var v = TX(g, b[3] + 27, base - h - 8, b[1].toFixed(3), 13, C.ink, 700, "middle");
        labels.push({ el: v, gi: gi });
      });
      flat.push(TX(g, gp.c, 446, gp.name, 14, C.ink, 600, "middle"));
    });
    flat.push(TX(g, 480, 476, "BLSTMs collapse at large batches (zero-padding); CNNs stay stable; CNN + BLSTM is best at both levels.", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      bars.forEach(function (b) {
        var e = seg(t, 0.1 + b.gi * 0.16, 0.45 + b.gi * 0.16);
        b.el.setAttribute("height", b.h * e);
        b.el.setAttribute("y", b.base - b.h * e);
      });
      labels.forEach(function (l) {
        fade(l.el, seg(t, 0.35 + l.gi * 0.16, 0.6 + l.gi * 0.16));
      });
    };
  });

  // ---- Scene 5: frame-term ablation + cross-corpus generalization ----
  step("The frame term matters - and the model travels.",
       "Source: paper §4.1-4.2 (Table 4, Figure 3b)", function (g) {
    var flat = [];
    flat.push(box(g, 70, 120, 400, 285, C.line));
    flat.push(TX(g, 90, 152, "Frame term on vs. off (Table 4)", 16, C.ink, 700));
    function hbar(x, y, wMax, val, scale, col, gi) {
      var w = val * scale;
      var r = S("rect", { x: x, y: y, width: 0, height: 22, fill: col, rx: 3 }, g);
      bars.push({ el: r, w: w, gi: gi });
      var v = TX(g, x + w + 8, y + 16, val.toFixed(3), 13, C.ink, 700);
      labels.push({ el: v, gi: gi });
    }
    var bars = [], labels = [];
    flat.push(TX(g, 90, 186, "utt LCC", 13, C.sub, 600));
    flat.push(TX(g, 90, 212, "with", 12, C.sub));
    hbar(160, 196, 230, 0.642, 230 / 0.642, C.teal, 0);
    flat.push(TX(g, 90, 244, "without", 12, C.sub));
    hbar(160, 228, 230, 0.560, 230 / 0.642, C.slate, 1);
    flat.push(TX(g, 90, 288, "utt MSE", 13, C.sub, 600));
    flat.push(TX(g, 90, 314, "with", 12, C.sub));
    hbar(160, 298, 230, 0.538, 230 / 2.525, C.teal, 2);
    flat.push(TX(g, 90, 346, "without", 12, C.sub));
    hbar(160, 330, 230, 2.525, 230 / 2.525, C.red, 3);
    flat.push(TX(g, 90, 384, "Each pair scaled to its own maximum.", 12, C.dim));
    flat.push(box(g, 510, 120, 380, 285, C.line));
    flat.push(TX(g, 530, 152, "Generalizes across corpora", 16, C.ink, 700));
    flat.push(TX(g, 700, 240, "0.917", 46, C.teal, 800, "middle"));
    flat.push(TX(g, 700, 275, "system-level LCC on VCC 2016", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 700, 299, "trained only on VCC 2018 (Fig. 3b)", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 700, 350, "train/test mismatch: still strongly correlated", 13, C.gold, 600, "middle"));
    flat.push(TX(g, 480, 452, "Frame term: LCC 0.560 → 0.642, MSE 2.525 → 0.538 - and the model still tracks a different corpus.", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      bars.forEach(function (b) {
        var e = seg(t, 0.12 + b.gi * 0.12, 0.42 + b.gi * 0.12);
        b.el.setAttribute("width", b.w * e);
      });
      labels.forEach(function (l) {
        fade(l.el, seg(t, 0.3 + l.gi * 0.12, 0.55 + l.gi * 0.12));
      });
    };
  });

  // ---- Scene 6: headline ----
  step("Headline: near-ceiling quality prediction, no listeners.",
       "Source: paper Tables 1, 3, 4; Figures 1-3", function (g) {
    var flat = [];
    var tiles = [
      { x: 60, col: C.teal, big: "0.957", l1: "system-level LCC", l2: "CNN-BLSTM64 (Table 3)" },
      { x: 288, col: C.gold, big: "0.994", l1: "listener ceiling", l2: "best possible LCC (Table 1)" },
      { x: 516, col: C.blue, big: "82,304", l1: "ratings distilled", l2: "VCC 2018, 4 per utterance" },
      { x: 744, col: C.purple, big: "0.538", l1: "utt MSE, frame loss", l2: "vs. 2.525 without (Table 4)" }
    ];
    tiles.forEach(function (tl, i) {
      var grp = [box(g, tl.x, 140, 200, 165, tl.col)];
      grp.push(TX(g, tl.x + 100, 200, tl.big, 34, tl.col, 800, "middle"));
      grp.push(TX(g, tl.x + 100, 236, tl.l1, 14, C.ink, 600, "middle"));
      grp.push(TX(g, tl.x + 100, 262, tl.l2, 12, C.sub, 400, "middle"));
      grp.forEach(function (e) { e.__gi = i; });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 372, "Frame-level deep supervision + averaging = listener-free quality prediction near the human ceiling.", 16, C.gold, 700, "middle"));
    flat.push(TX(g, 480, 408, "Utterance-level LCC stays hard (0.642): listeners disagree - about half of utterances have rating std > 1 (Fig. 1b).", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) {
      flat.forEach(function (e) {
        var gi = e.__gi == null ? 4 : e.__gi;
        var a = gi * 0.12;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "MOSNet: predicting speech quality without listeners in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MOSNet: predicting speech quality without listeners", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Lo et al., Interspeech 2019 - CNN-BLSTM + frame-level deep supervision on VCC 2018", 15, C.sub);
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