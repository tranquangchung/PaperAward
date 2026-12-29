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

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Hershey et al. 2016 (ICASSP): Deep Clustering for speech separation", 22, C.ink, 800);
    TX(svg, 40, 84, "Unit-norm embeddings whose inner products mimic the ideal mask affinity — then just k-means", 15, C.sub);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { opacity: 0 }, svg);
      var built = st.build(g);
      return { g: g, st: st, upd: built && built.update };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.sub);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">\u25C0</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">\u23F8</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">\u25B6</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent =
        ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:8px;font:13px/1.4 inherit;color:#9aa8b6}" +
        ".pwa-b{background:#141b23;border:1px solid #27313d;color:#eef3f8;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}" +
        ".pwa-b:hover{border-color:#2dd4a7}" +
        ".pwa-cap{flex:1;min-width:0}" +
        ".pwa-ind{color:#66737f;white-space:nowrap}";
      document.head.appendChild(css);
    }
    var bPrev = ctl.querySelector('[data-a="prev"]');
    var bPlay = ctl.querySelector('[data-a="play"]');
    var bNext = ctl.querySelector('[data-a="next"]');
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");

    var idx = 0, playing = true, t0 = null, raf = null;
    var q = new URLSearchParams(location.search);
    var qstep = parseInt(q.get("step"), 10);
    if (!isNaN(qstep)) { idx = clamp(qstep - 1, 0, scenes.length - 1); playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function render() {
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("opacity", i === idx ? 1 : 0);
      });
      var st = scenes[idx].st;
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = st.footer;
      bPlay.textContent = playing ? "\u23F8" : "\u25B6";
    }
    function tick(ts) {
      if (t0 == null) t0 = ts;
      var t = ((ts - t0) / (DUR + HOLD)) % 1;
      var sc = scenes[idx];
      if (sc.upd) sc.upd(clamp(t * (DUR + HOLD) / DUR, 0, 1));
      if (playing && !reduced) raf = requestAnimationFrame(tick);
    }
    function play() {
      playing = true; t0 = null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function goto(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t0 = null;
      cancelAnimationFrame(raf);
      var sc = scenes[idx];
      if (sc.upd) sc.upd(1);
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; cancelAnimationFrame(raf); render(); }
      else play();
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    render();
    if (scenes[idx].upd) scenes[idx].upd(playing ? 0 : 1);
    if (playing) raf = requestAnimationFrame(tick);
    else render();
  }

  // Scene 1: two failing worlds, one fix
  step(
    "Two traditions each fail half the problem: class-based nets cannot name new speakers; spectral clustering cannot afford the eigendecomposition.",
    "Deep clustering keeps spectral clustering's class-freedom and deep nets' learning power.",
    function (g) {
      var left = box(g, 60, 118, 400, 148, C.red, "#1a1216");
      left.setAttribute("opacity", 0);
      var lt = TX(g, 80, 148, "Class-based networks", 16, C.ink, 700);
      lt.setAttribute("opacity", 0);
      var chips = [];
      var cn = ["output: speaker 1", "output: speaker 2", "output: speaker N?"];
      for (var i = 0; i < 3; i++) {
        var ch = box(g, 80, 164 + i * 30, 190, 24, C.line, "#10161d", 5);
        ch.setAttribute("opacity", 0);
        var ct = TX(g, 90, 181 + i * 30, cn[i], 12, C.sub);
        ct.setAttribute("opacity", 0);
        chips.push(ch, ct);
      }
      var lfail = TX(g, 290, 210, "new speaker or", 12, C.red, 600);
      var lfail2 = TX(g, 290, 228, "new count → breaks", 12, C.red, 600);
      lfail.setAttribute("opacity", 0); lfail2.setAttribute("opacity", 0);

      var right = box(g, 500, 118, 400, 148, C.orange, "#1a160e");
      right.setAttribute("opacity", 0);
      var rt = TX(g, 520, 148, "Spectral clustering", 16, C.ink, 700);
      rt.setAttribute("opacity", 0);
      var r1 = TX(g, 520, 176, "class-free partitions from affinities", 12, C.sub);
      var r2 = TX(g, 520, 200, "but hand-designed features +", 12, C.sub);
      var r3 = TX(g, 520, 218, "eigendecomposition of N×N matrix", 12, C.red, 600);
      [rt, r1, r2, r3].forEach(function (e) { e.setAttribute("opacity", 0); });

      var mid = box(g, 60, 300, 840, 130, C.teal, "#0f1a17");
      mid.setAttribute("opacity", 0);
      var mt = TX(g, 80, 332, "Deep clustering: train embeddings so clustering is easy", 17, C.teal, 700);
      mt.setAttribute("opacity", 0);
      var m1 = TX(g, 80, 362, "Each time-frequency bin n gets a unit-norm vector vₙ; the network learns V Vᵀ ≈ ideal affinity Y Yᵀ.", 13, C.ink);
      var m2 = TX(g, 80, 386, "Any number of sources, any speakers: permutation- and cardinality-independent. Separation = k-means on rows of V.", 13, C.sub);
      [m1, m2].forEach(function (e) { e.setAttribute("opacity", 0); });

      return {
        update: function (t) {
          var e1 = seg(t, 0, 0.2), e2 = seg(t, 0.22, 0.42), e3 = seg(t, 0.5, 0.72);
          left.setAttribute("opacity", e1); lt.setAttribute("opacity", e1);
          lfail.setAttribute("opacity", e1); lfail2.setAttribute("opacity", e1);
          chips.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.05 + 0.04 * i, 0.18 + 0.04 * i)); });
          right.setAttribute("opacity", e2);
          [rt, r1, r2, r3].forEach(function (e, i) { e.setAttribute("opacity", seg(t, 0.24 + 0.04 * i, 0.36 + 0.04 * i)); });
          mid.setAttribute("opacity", e3); mt.setAttribute("opacity", e3);
          m1.setAttribute("opacity", seg(t, 0.56, 0.7)); m2.setAttribute("opacity", seg(t, 0.64, 0.78));
        }
      };
    }
  );

  // Scene 2: the pipeline
  step(
    "Test-time pipeline: spectrogram segments in, unit-norm embeddings out, k-means turns them into masks, masks into voices.",
    "Training used 30 h of two-speaker WSJ0 mixtures at 0–5 dB SNR; the ideal binary mask defines the target partition.",
    function (g) {
      var names = [
        ["Mixture waveform", "8 kHz, one channel"],
        ["log STFT", "32 ms win · 8 ms shift"],
        ["BLSTM×2 + FF", "600 cells · width K"],
        ["embeddings V", "unit-norm rows vₙ ∈ ℝᴷ"],
        ["k-means", "k = number of speakers"]
      ];
      var bx = [], arrows = [], labs = [], subs = [];
      for (var i = 0; i < 5; i++) {
        var x = 45 + i * 180, y = 150;
        bx.push(x);
        var b = box(g, x, y, 150, 74, i === 4 ? C.teal : C.line, i === 4 ? "#0f1a17" : "#141b23");
        b.setAttribute("opacity", 0);
        var t1 = TX(g, x + 75, y + 30, names[i][0], 14, C.ink, 700, "middle");
        var t2 = TX(g, x + 75, y + 52, names[i][1], 11, C.sub, 400, "middle");
        t1.setAttribute("opacity", 0); t2.setAttribute("opacity", 0);
        labs.push(t1, t2);
        if (i < 4) {
          var a = arrowLine(g, x + 150, y + 37, x + 180, y + 37, C.dim);
          arrows.push(a);
        }
      }
      var down = arrowLine(g, 855, 224, 855, 280, C.teal);
      var out = box(g, 655, 280, 260, 66, C.teal, "#0f1a17");
      out.setAttribute("opacity", 0);
      var ot = TX(g, 785, 306, "masks → ISTFT", 14, C.teal, 700, "middle");
      var ot2 = TX(g, 785, 328, "one clean waveform per speaker", 11, C.sub, 400, "middle");
      ot.setAttribute("opacity", 0); ot2.setAttribute("opacity", 0);

      var note = TX(g, 60, 420, "Loss during training: C = |V Vᵀ − Y Yᵀ|², evaluated in low-rank form — the N×N affinity is never built.", 14, C.gold, 600);
      note.setAttribute("opacity", 0);
      var note2 = TX(g, 60, 448, "Segments of 100 frames (~one word) keep the global network assumption local and cheap.", 12, C.sub);
      note2.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var e = seg(t, 0.02 * i, 0.14 + 0.02 * i);
            labs[i * 2].setAttribute("opacity", e);
            labs[i * 2 + 1].setAttribute("opacity", e);
          }
          arrows.forEach(function (a, i) { reveal(a, seg(t, 0.16 + 0.05 * i, 0.28 + 0.05 * i)); });
          var eb = seg(t, 0.02, 0.14);
          var rects = g.querySelectorAll("rect");
          for (var r = 0; r < rects.length; r++) rects[r].setAttribute("opacity", eb);
          reveal(down, seg(t, 0.42, 0.52));
          var eo = seg(t, 0.46, 0.58);
          out.setAttribute("opacity", eo); ot.setAttribute("opacity", eo); ot2.setAttribute("opacity", eo);
          note.setAttribute("opacity", seg(t, 0.62, 0.74));
          note2.setAttribute("opacity", seg(t, 0.72, 0.84));
        }
      };
    }
  );
  // Scene 3: embedding geometry + objective
  step(
    "The trained geometry: same-speaker bins collapse to one point (inner product ≈ 1), different-speaker bins stay orthogonal (≈ 0).",
    "Loss C = |V Vᵀ − Y Yᵀ|² is k-means-like for same-partition pairs and anti-collapse for the rest.",
    function (g) {
      // axes area
      var ax = box(g, 60, 120, 480, 320, C.line, "#10161d");
      var grid = [];
      for (var i = 1; i < 6; i++) {
        grid.push(S("line", { x1: 60 + i * 80, y1: 120, x2: 60 + i * 80, y2: 440, stroke: "#1a222c", "stroke-width": 1 }, g));
        grid.push(S("line", { x1: 60, y1: 120 + i * 53, x2: 540, y2: 120 + i * 53, stroke: "#1a222c", "stroke-width": 1 }, g));
      }
      TX(g, 300, 462, "embedding space (2 of K dims shown)", 12, C.dim, 400, "middle");

      // two clusters of points
      var pts = [], clusters = [
        { cx: 210, cy: 230, color: C.teal, lab: "speaker A bins" },
        { cx: 400, cy: 350, color: C.orange, lab: "speaker B bins" }
      ];
      var rings = [];
      clusters.forEach(function (cl, ci) {
        var ring = S("ellipse", {
          cx: cl.cx, cy: cl.cy, rx: 62, ry: 44, fill: "none",
          stroke: cl.color, "stroke-width": 1.5, "stroke-dasharray": "5 4"
        }, g);
        ring.setAttribute("opacity", 0);
        rings.push(ring);
        var lab = TX(g, cl.cx, cl.cy - 56, cl.lab, 12, cl.color, 700, "middle");
        lab.setAttribute("opacity", 0);
        rings.push(lab);
        for (var j = 0; j < 9; j++) {
          var ang = j * 0.7 + ci, rad = 8 + (j % 4) * 13;
          var p = S("circle", {
            cx: cl.cx + rad * Math.cos(ang), cy: cl.cy + rad * 0.7 * Math.sin(ang),
            r: 4, fill: cl.color
          }, g);
          p.setAttribute("opacity", 0);
          pts.push(p);
        }
      });
      var ann1 = TX(g, 300, 180, "⟨vᵢ,vⱼ⟩ → 1  (same partition)", 13, C.teal, 600);
      var ann2 = TX(g, 140, 330, "⟨v,v⟩ → 0  (different)", 13, C.orange, 600);
      ann1.setAttribute("opacity", 0); ann2.setAttribute("opacity", 0);

      // equation card
      var card = box(g, 580, 120, 330, 210, C.gold, "#171408");
      card.setAttribute("opacity", 0);
      var ct = TX(g, 600, 152, "Training objective (Eq. 1)", 14, C.gold, 700);
      var cf = TX(g, 600, 186, "C = |V Vᵀ − Y Yᵀ|², weighted norm", 15, C.ink, 700);
      var c1 = TX(g, 600, 218, "same partition → pull to 1", 12, C.sub);
      var c2 = TX(g, 600, 240, "different partition → push to 0", 12, C.sub);
      var c3 = TX(g, 600, 262, "unit norm |vₙ| = 1 always", 12, C.sub);
      var c4 = TX(g, 600, 284, "low-rank: cost uses K columns,", 12, C.sub);
      var c5 = TX(g, 600, 302, "never the N×N matrix (Eq. 3)", 12, C.sub);
      [ct, cf, c1, c2, c3, c4, c5].forEach(function (e) { e.setAttribute("opacity", 0); });

      var kn = TX(g, 580, 372, "k-means then just reads this geometry:", 13, C.sub, 600);
      var kn2 = TX(g, 580, 396, "k = 2 clusters for two speakers, k = 3", 12, C.sub);
      var kn3 = TX(g, 580, 414, "for three — no retraining needed.", 12, C.sub);
      [kn, kn2, kn3].forEach(function (e) { e.setAttribute("opacity", 0); });

      return {
        update: function (t) {
          grid.forEach(function (l) { l.setAttribute("opacity", seg(t, 0, 0.1)); });
          ax.setAttribute("opacity", seg(t, 0, 0.1));
          pts.forEach(function (p, i) {
            p.setAttribute("opacity", seg(t, 0.08 + 0.02 * (i % 9), 0.2 + 0.02 * (i % 9)));
          });
          rings.forEach(function (r, i) {
            r.setAttribute("opacity", seg(t, 0.3 + 0.08 * (i >> 1), 0.42 + 0.08 * (i >> 1)));
          });
          ann1.setAttribute("opacity", seg(t, 0.45, 0.55));
          ann2.setAttribute("opacity", seg(t, 0.52, 0.62));
          var ec = seg(t, 0.6, 0.7);
          card.setAttribute("opacity", ec);
          [ct, cf].forEach(function (e) { e.setAttribute("opacity", ec); });
          [c1, c2].forEach(function (e, i) { e.setAttribute("opacity", seg(t, 0.66 + 0.04 * i, 0.76 + 0.04 * i)); });
          [c3, c4, c5].forEach(function (e, i) { e.setAttribute("opacity", seg(t, 0.74 + 0.03 * i, 0.84 + 0.03 * i)); });
          [kn, kn2, kn3].forEach(function (e, i) { e.setAttribute("opacity", seg(t, 0.82 + 0.04 * i, 0.92 + 0.04 * i)); });
        }
      };
    }
  );

  // Scene 4: Table 1 results
  step(
    "Table 1: deep clustering beats an oracle NMF baseline that is handed bases trained on the actual test speakers — and open-set matches closed-set.",
    "SDR improvement in dB over the mixture (initial SDR 0.16 dB); bss_eval; 8 kHz WSJ0 mixtures.",
    function (g) {
      var rows = [
        { lab: "oracle NMF", closed: 5.06, open: null },
        { lab: "DC oracle k-means", closed: 6.54, open: 6.45 },
        { lab: "DC oracle spectral", closed: 6.35, open: 6.26 },
        { lab: "DC global k-means", closed: 5.87, open: 5.81 }
      ];
      var x0 = 300, scale = 78, baseY = 150, rh = 78;
      TX(g, x0, 128, "SDR improvement (dB) — wider is better", 14, C.sub, 600);
      var legendC = S("rect", { x: 700, y: 116, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var legendT1 = TX(g, 720, 128, "closed speakers", 12, C.sub);
      var legendO = S("rect", { x: 830, y: 116, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      var legendT2 = TX(g, 850, 128, "open speakers", 12, C.sub);
      var bars = [], vlabels = [], rowlabs = [];
      rows.forEach(function (r, i) {
        var y = baseY + i * rh;
        var lt = TX(g, x0 - 16, y + (r.open != null ? 26 : 15), r.lab, 13, C.ink, 600, "end");
        lt.setAttribute("opacity", 0);
        rowlabs.push(lt);
        var bc = S("rect", { x: x0, y: y, width: 0, height: 20, rx: 4, fill: C.teal }, g);
        bars.push({ el: bc, val: r.closed, y: y });
        var vc = TX(g, x0 + 8, y + 15, "", 12, C.teal, 700);
        vc.setAttribute("opacity", 0);
        vlabels.push({ el: vc, which: "closed" });
        if (r.open != null) {
          var bo = S("rect", { x: x0, y: y + 26, width: 0, height: 20, rx: 4, fill: C.blue }, g);
          bars.push({ el: bo, val: r.open, y: y + 26 });
          var vo = TX(g, x0 + 8, y + 41, "", 12, C.blue, 700);
          vo.setAttribute("opacity", 0);
          vlabels.push({ el: vo, which: "open" });
        }
      });
      var note = TX(g, 60, 470, "Oracle NMF knows the test speakers (256 bases each); deep clustering never sees them — yet still wins by ~1.5 dB.", 13, C.gold, 600);
      note.setAttribute("opacity", 0);

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = seg(t, 0.05 + 0.1 * i, 0.3 + 0.1 * i);
            var w = b.val * scale * e;
            b.el.setAttribute("width", w);
          });
          vlabels.forEach(function (v, i) {
            var e = seg(t, 0.15 + 0.1 * i, 0.35 + 0.1 * i);
            var b = bars[i];
            v.el.setAttribute("x", x0 + b.val * scale * e + 8);
            v.el.textContent = b.val.toFixed(2);
            v.el.setAttribute("opacity", e);
          });
          rowlabs.forEach(function (l, i) { l.setAttribute("opacity", seg(t, 0.02 * i, 0.12 + 0.02 * i)); });
          note.setAttribute("opacity", seg(t, 0.75, 0.88));
        }
      };
    }
  );

  // Scene 5: headline
  step(
    "The paradigm that followed: learn the representation, let clustering do the bookkeeping.",
    "Deep clustering opened open-set separation and inspired PIT, speaker beams and embedding-based separators.",
    function (g) {
      var cards = [
        { big: "+6.45 dB", sub1: "open-set SDR gain", sub2: "(6.54 closed / 6.45 open)", color: C.teal },
        { big: "3 speakers", sub1: "separated after 2-speaker", sub2: "training (3.50 dB closed)", color: C.orange },
        { big: "K = 40", sub1: "embedding dim sweet spot;", sub2: "K = 5 collapses (−0.77 dB)", color: C.blue },
        { big: "O(N·K)", sub1: "low-rank loss — no", sub2: "N×N matrix ever built", color: C.purple }
      ];
      var els = [];
      cards.forEach(function (cd, i) {
        var x = 50 + i * 220;
        var grp = [];
        var b = box(g, x, 150, 200, 170, cd.color, "#141b23");
        grp.push(b);
        grp.push(TX(g, x + 100, 210, cd.big, 26, cd.color, 800, "middle"));
        grp.push(TX(g, x + 100, 252, cd.sub1, 12, C.ink, 600, "middle"));
        grp.push(TX(g, x + 100, 274, cd.sub2, 11, C.sub, 400, "middle"));
        grp.forEach(function (e) { e.setAttribute("opacity", 0); });
        els.push(grp);
      });
      var tail = TX(g, 480, 380, "“The segmentations are therefore implicitly encoded in the embeddings, and can be ‘decoded’ by clustering.”", 14, C.gold, 600, "middle");
      tail.setAttribute("opacity", 0);
      var tail2 = TX(g, 480, 410, "Same trick now powers diarization, speaker beams and unsupervised speech understanding.", 13, C.sub, 400, "middle");
      tail2.setAttribute("opacity", 0);

      return {
        update: function (t) {
          els.forEach(function (grp, i) {
            var e = seg(t, 0.05 + 0.12 * i, 0.2 + 0.12 * i);
            grp.forEach(function (el) { el.setAttribute("opacity", e); });
          });
          tail.setAttribute("opacity", seg(t, 0.6, 0.72));
          tail2.setAttribute("opacity", seg(t, 0.7, 0.82));
        }
      };
    }
  );
  window.PaperAnim = { mount: mount };
})();