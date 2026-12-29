/* NRM (ACL 2015, P15-1152) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nrm-shorttext-acl2015.js"></script>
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
  /* ================= 1. two dead ends in 2015 ================= */
  step("Replying on Weibo in 2015: two dead ends", "A post has ~20 suitable replies, so neither retrieval nor translation fits", function (g) {
    box(g, 40, 104, 430, 300, C.red);
    TX(g, 64, 142, "Retrieval-based", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    var rl = [
      "pick 1 of 4.4M stored replies",
      "score = linear model, 14 features",
      "never customized to the new post",
      "case study: copies a wrong name"
    ];
    var rls = rl.map(function (s, i) {
      return TX(g, 64, 186 + i * 38, s, { "font-size": 15 });
    });
    box(g, 510, 104, 410, 300, C.orange);
    TX(g, 534, 142, "SMT-based (Moses)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    var sl = [
      "treat the post as a sentence",
      "one post, ~20 valid targets",
      "74.4% of replies: Unsuitable",
      "fluency + relevance errors"
    ];
    var sls = sl.map(function (s, i) {
      return TX(g, 534, 186 + i * 38, s, { "font-size": 15 });
    });
    var idea = TX(g, 40, 442, "NRM's move: generate the reply word by word with a neural encoder-decoder.",
      { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
    return {
      update: function (t) {
        var f = ease(t);
        rls.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(f * 2.4 - i * 0.5, 0, 1));
        });
        sls.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(f * 2.4 - 0.5 - i * 0.5, 0, 1));
        });
        idea.setAttribute("opacity", clamp(f * 2 - 1.2, 0, 1));
      }
    };
  });

  /* ================= 2. the encoder-decoder loop ================= */
  step("One loop: read the post, write a reply", "The decoder re-reads a context vector at every step", function (g) {
    /* post */
    box(g, 40, 110, 250, 54, C.blue, "post: words x1 ... xT", 14);
    /* encoder */
    box(g, 330, 110, 150, 54, C.violet, "GRU encoder", 14);
    arrow(g, 290, 137, 330, 137);
    /* context vector */
    var cv = S("circle", { r: 16, fill: C.teal, cx: 540, cy: 137 }, g);
    TX(g, 528, 143, "ct", { "font-size": 15, fill: C.bg, "font-weight": 800 });
    arrow(g, 480, 137, 522, 137);
    /* decoder */
    box(g, 600, 110, 150, 54, C.violet, "GRU decoder", 14);
    arrow(g, 558, 137, 600, 137);
    /* emitted words */
    var words = ["Enhhhh...", "sounds", "yummy"];
    var wns = words.map(function (w, i) {
      var b = box(g, 330 + i * 210, 240, 190, 50, C.teal, w, 15);
      return b;
    });
    arrow(g, 675, 164, 675, 205);
    arrow(g, 675, 205, 425, 205, C.dim);
    arrow(g, 425, 205, 425, 240, C.dim);
    TX(g, 470, 197, "previous word y(t-1) feeds back", { "font-size": 13, fill: C.dim });
    /* attention hint */
    TX(g, 40, 330, "Every step: state s(t) reads the last word, its own memory, and ct - the post is never left behind.",
      { "font-size": 15, fill: C.sub });
    TX(g, 40, 362, "Beam search keeps the top-10 hypotheses; the most likely full reply is returned.",
      { "font-size": 15, fill: C.sub });
    var note = TX(g, 40, 420, "Example reply above: fluent, relevant, and found nowhere in the 4.4M-pair repository.",
      { "font-size": 14, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var f = ease(t);
        cv.setAttribute("r", 14 + 4 * Math.sin(f * Math.PI * 2) * (1 - f * 0.5));
        wns.forEach(function (n, i) {
          var o = clamp(f * 3 - 0.7 - i * 0.7, 0, 1);
          n.setAttribute("opacity", o);
        });
        note.setAttribute("opacity", clamp(f * 1.8 - 1.0, 0, 1));
      }
    };
  });

  /* ================= 3. GRU state update ================= */
  step("Inside the decoder: a GRU step", "Fewer parameters than an LSTM: two gates blend memory with a candidate", function (g) {
    TX(g, 40, 120, "s(t) = (1 - z(t)) * s(t-1)  +  z(t) * s*(t)      [s* = candidate state]",
      { "font-size": 17, fill: C.ink, "font-family": "monospace" });
    TX(g, 40, 152, "z(t) = sigma( Wz e(y(t-1)) + Uz s(t-1) + Lz ct )      r(t) = sigma( Wr e(y(t-1)) + Ur s(t-1) + Lr ct )",
      { "font-size": 14, fill: C.sub, "font-family": "monospace" });
    /* blend bar */
    TX(g, 40, 196, "old memory s(t-1)", { "font-size": 13, fill: C.dim });
    TX(g, 40, 286, "candidate s*(t)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 40, y: 206, width: 560, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    S("rect", { x: 40, y: 296, width: 560, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    var oldB = S("rect", { x: 42, y: 208, width: 556, height: 22, rx: 4, fill: C.blue }, g);
    var candB = S("rect", { x: 42, y: 298, width: 556, height: 22, rx: 4, fill: C.teal }, g);
    /* new state bar: blend driven by z */
    TX(g, 40, 356, "new state s(t)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 40, y: 366, width: 560, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    var oldPart = S("rect", { x: 42, y: 368, width: 278, height: 22, rx: 4, fill: C.blue }, g);
    var newPart = S("rect", { x: 320, y: 368, width: 278, height: 22, rx: 4, fill: C.teal }, g);
    /* z slider */
    TX(g, 640, 206, "z(t)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    S("line", { x1: 640, y1: 236, x2: 900, y2: 236, stroke: C.line, "stroke-width": 2 }, g);
    var knob = S("circle", { r: 9, fill: C.orange, cx: 640, cy: 236 }, g);
    var zval = TX(g, 640, 270, "z = 0.0", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    TX(g, 640, 306, "z near 0: keep the old state", { "font-size": 13, fill: C.dim });
    TX(g, 640, 330, "z near 1: replace it", { "font-size": 13, fill: C.dim });
    TX(g, 640, 366, "r(t) resets parts of the", { "font-size": 13, fill: C.dim });
    TX(g, 640, 386, "old memory before the", { "font-size": 13, fill: C.dim });
    TX(g, 640, 406, "candidate is computed", { "font-size": 13, fill: C.dim });
    TX(g, 40, 442, "L, Lz, Lr project the post's space into the reply's space - posts and replies have different word distributions.",
      { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var z = clamp(ease(t) * 1.25, 0, 1);
        var wOld = 556 * (1 - z), wNew = 556 * z;
        oldPart.setAttribute("width", Math.max(wOld, 2));
        newPart.setAttribute("width", Math.max(wNew, 2));
        newPart.setAttribute("x", 42 + wOld);
        knob.setAttribute("cx", 640 + 260 * z);
        zval.textContent = "z = " + z.toFixed(1);
        oldB.setAttribute("opacity", 0.5 + 0.5 * (1 - z));
        candB.setAttribute("opacity", 0.5 + 0.5 * z);
      }
    };
  });
  /* ================= 4. three ways to build ct ================= */
  step("Three ways to build the context vector ct", "NRM-glo, NRM-loc, and their hybrid - the choice of ct is the core design", function (g) {
    var panels = [
      { x: 40, title: "glo", sub: "ct = hT (one global vector)", sc: "0.969", col: C.blue },
      { x: 345, title: "loc", sub: "ct = sum a_j h_j (attention)", sc: "1.065", col: C.teal },
      { x: 650, title: "hyb", sub: "ct = sum a_j [h_j ; hT]", sc: "1.156", col: C.violet }
    ];
    panels.forEach(function (p) {
      box(g, p.x, 104, 270, 300, p.col);
      TX(g, p.x + 20, 134, p.title, { "font-size": 18, fill: p.col, "font-weight": 700 });
      TX(g, p.x + 20, 160, p.sub, { "font-size": 13, fill: C.sub });
    });
    /* glo: single arrow */
    arrow(g, 175, 300, 175, 180, C.blue);
    S("circle", { cx: 175, cy: 320, r: 12, fill: C.blue }, g);
    TX(g, 150, 348, "one hT", { "font-size": 13, fill: C.dim });
    /* loc: fan of attention arrows */
    var fg = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 5; i++) {
      arrow(fg, 400 + i * 30, 300, 480, 185, C.teal);
      S("circle", { cx: 400 + i * 30, cy: 320, r: 10, fill: C.line }, g);
    }
    TX(g, 390, 348, "all h1 ... hT, weights a_j", { "font-size": 13, fill: C.dim });
    /* hyb: two rows stacked per h_j */
    var stack = [];
    for (var k = 0; k < 3; k++) {
      stack.push(S("rect", { x: 720 + k * 55, y: 250, width: 40, height: 20, rx: 3, fill: C.violet }, g));
      stack.push(S("rect", { x: 720 + k * 55, y: 276, width: 40, height: 20, rx: 3, fill: C.blue }, g));
      arrow(g, 740 + k * 55, 240, 785, 185, C.violet);
    }
    TX(g, 700, 348, "[h_j ; hT] pairs", { "font-size": 13, fill: C.dim });
    /* scores row */
    var sc = panels.map(function (p, i) {
      return TX(g, p.x + 20, 384, "mean human score: " + p.sc, { "font-size": 16, fill: p.col, "font-weight": 700, opacity: 0 });
    });
    var note = TX(g, 40, 442, "hyb beats both parents: the global vector stabilizes, the attention weights sharpen.",
      { "font-size": 15, fill: C.ink, opacity: 0 });
    return {
      update: function (t) {
        var f = ease(t);
        sc.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(f * 2.6 - 0.4 - i * 0.3, 0, 1));
        });
        note.setAttribute("opacity", clamp(f * 2 - 1.2, 0, 1));
        fg.setAttribute("opacity", clamp(f * 2.4 - 0.4, 0, 1));
      }
    };
  });

  /* ================= 5. init trick + training scale ================= */
  step("The init trick and the training scale", "Pre-train glo and loc separately, then use their weights to train the hybrid", function (g) {
    box(g, 40, 110, 220, 70, C.blue, "pre-trained NRM-glo", 14);
    box(g, 40, 210, 220, 70, C.teal, "pre-trained NRM-loc", 14);
    arrow(g, 260, 145, 380, 205, C.dim);
    arrow(g, 260, 245, 380, 215, C.dim);
    box(g, 380, 160, 220, 70, C.violet, "init NRM-hyb", 14);
    arrow(g, 600, 195, 700, 195);
    box(g, 700, 160, 220, 70, C.orange, "fine-tune + decoder", 14);
    TX(g, 40, 320, "Training data (Weibo, English-translated for the paper):", { "font-size": 15, fill: C.sub });
    var facts = [
      "4,435,959 post-reply pairs; 219,905 unique posts",
      "1,000-dim states; 40,000-word vocabularies (97.8% / 96.2% coverage)",
      "~2 weeks per model on one Tesla K40; beam size 10 (500 for diversity)"
    ];
    var fn = facts.map(function (s, i) {
      return TX(g, 40, 352 + i * 32, s, { "font-size": 15, fill: C.ink, opacity: 0 });
    });
    var why = TX(g, 40, 460, "Why the trick? Hybrid weights have no natural warm start; parents' weights give it one.",
      { "font-size": 14, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var f = ease(t);
        fn.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(f * 2.6 - 0.5 - i * 0.55, 0, 1));
        });
        why.setAttribute("opacity", clamp(f * 2 - 1.3, 0, 1));
      }
    };
  });

  /* ================= 6. headline numbers ================= */
  step("Headline: human evaluation on 110 test posts", "BLEU and perplexity cannot rank these systems - 5 trained labelers rate every reply", function (g) {
    var bars = [
      { n: "NRM-hyb", v: 1.156, col: C.teal },
      { n: "NRM-loc", v: 1.065, col: C.teal },
      { n: "Retrieval", v: 0.984, col: C.blue },
      { n: "NRM-glo", v: 0.969, col: C.teal },
      { n: "SMT", v: 0.313, col: C.red }
    ];
    var scale = 560 / 1.2;
    var nodes = bars.map(function (b, i) {
      var y = 120 + i * 56;
      TX(g, 40, y + 22, b.n, { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var bar = S("rect", { x: 170, y: y, width: 0, height: 30, rx: 4, fill: b.col }, g);
      var val = TX(g, 176, y + 22, "", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      return { bar: bar, val: val, b: b };
    });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "training pairs" },
      { x: 480, c: C.teal, label: "hybrid: Suitable" },
      { x: 720, c: C.red, label: "SMT: Unsuitable" }
    ]);
    var note = TX(g, 40, 404, "Score scale: +2 Suitable, +1 Acceptable, 0 Unsuitable; higher is better (Table 2).",
      { "font-size": 14, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var f = ease(t);
        nodes.forEach(function (nd, i) {
          var w = 560 * (nd.b.v / 1.2) * clamp(f * 2.2 - i * 0.18, 0, 1);
          nd.bar.setAttribute("width", Math.max(w, 2));
          nd.val.setAttribute("x", 178 + w);
          nd.val.textContent = nd.b.v.toFixed(3);
          nd.val.setAttribute("opacity", clamp(f * 2.2 - i * 0.18 - 0.3, 0, 1));
        });
        cnt.set(f > 0.55 ? ["4.44M", "39.3%", "74.4%"] : ["", "", ""]);
        note.setAttribute("opacity", clamp(f * 2 - 1.1, 0, 1));
      }
    };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "NRM: generate the reply, don't retrieve it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Neural encoder-decoder response generation on Weibo - the first NMT-style chatbot paper.",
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