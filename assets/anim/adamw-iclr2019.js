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

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Loshchilov & Hutter 2019 (ICLR): AdamW, decoupled weight decay", 22, C.ink, 800);
    TX(svg, 40, 84, "For Adam, L2 regularization is not weight decay — apply the decay directly to the parameters, outside the adaptive step", 15, C.sub);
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
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">◀</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">⏸</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">▶</button>' +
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
      bPlay.textContent = playing ? "⏸" : "▶";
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

  // Scene 1: the mislabeling — L2 inside the gradient is fine for SGD, wrong for Adam
  step(
    "Libraries' 'weight decay' is really L2 inside the gradient — harmless for SGD, wrong for Adam.",
    "SGD: L2 ≡ weight decay after rescaling λ′ = λ/α (Prop 1). Adam: no such coefficient exists (Prop 2).",
    function (g) {
      var left = box(g, 50, 112, 420, 170, C.slate);
      var lt = TX(g, 70, 142, "SGD: L2 ≡ weight decay", 16, C.ink, 700);
      var l1 = TX(g, 70, 172, "+ Prop 1: same steps when λ′ = λ/α", 13, C.teal, 600);
      var l2 = TX(g, 70, 198, "− but the best λ′ moves with α (coupled)", 13, C.sub);
      var l3 = TX(g, 70, 224, "✓ mislabeling in libraries went unnoticed", 13, C.sub);
      var right = box(g, 490, 112, 420, 170, C.red, "#1a1216");
      var rt = TX(g, 510, 142, "Adam + L2: equivalence breaks", 16, C.ink, 700);
      var r1 = TX(g, 510, 172, "L2 gradient λθ folded into gₜ (line 6)", 13, C.ink, 600);
      var r2 = TX(g, 510, 198, "moments divide it by √v̂ ≈ typical |g|", 13, C.red, 600);
      var r3 = TX(g, 510, 224, "→ high-gradient weights shrink LEAST", 13, C.red, 600);
      var r4 = TX(g, 510, 250, "✗ Prop 2: no λ′ equals weight decay", 13, C.red, 600);
      var fix = box(g, 140, 310, 680, 140, C.teal, "#0f1a17");
      var ft = TX(g, 480, 342, "Fix: one line (AdamW, Algorithm 2)", 17, C.teal, 800, "middle");
      var f1 = TX(g, 480, 372, "gₜ ← ∇fₜ(θₜ₋₁) — raw loss gradient only", 13, C.ink, 600, "middle");
      var f2 = TX(g, 480, 396, "moments m, v see the raw gradient", 13, C.sub, 400, "middle");
      var f3 = TX(g, 480, 420, "θ ← θ − ηₜ( αm̂/(√v̂+ε) + λθ ) — decay added OUTSIDE", 13, C.ink, 600, "middle");
      var ar = arrowLine(g, 700, 282, 700, 310, C.teal);
      var els = [left, lt, l1, l2, l3, right, rt, r1, r2, r3, r4, fix, ft, f1, f2, f3, ar];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(left, seg(t, 0, 0.12)); fade(lt, seg(t, 0.02, 0.13));
          fade(l1, seg(t, 0.08, 0.18)); fade(l2, seg(t, 0.13, 0.23)); fade(l3, seg(t, 0.18, 0.28));
          fade(right, seg(t, 0.28, 0.4)); fade(rt, seg(t, 0.3, 0.41));
          fade(r1, seg(t, 0.36, 0.46)); fade(r2, seg(t, 0.42, 0.52)); fade(r3, seg(t, 0.48, 0.58)); fade(r4, seg(t, 0.54, 0.64));
          fade(ar, seg(t, 0.64, 0.72)); reveal(ar, seg(t, 0.64, 0.72));
          fade(fix, seg(t, 0.7, 0.8)); fade(ft, seg(t, 0.72, 0.82));
          fade(f1, seg(t, 0.78, 0.86)); fade(f2, seg(t, 0.83, 0.91)); fade(f3, seg(t, 0.88, 0.96));
        }
      };
    }
  );

  // Scene 2: toy example — two weights, ~10,000x different regularization
  step(
    "Toy: two weights at θ=1.0 with gradients 0.001 and 10 — L2-in-Adam regularizes them ~10,000× differently.",
    "Decay per step ∝ λθ/√v̂: the small-gradient weight shrinks ≈10×, the big-gradient one ≈0.001×. Decay shrinks both by exactly λθ.",
    function (g) {
      TX(g, 480, 118, "Two weights, θ₁ = θ₂ = 1.0,  λ = 0.01,  data step ≈ 1 for both", 14, C.sub, 600, "middle");
      var lp = box(g, 50, 132, 420, 240, C.red, "#1a1216");
      var lpt = TX(g, 70, 162, "Adam + L2 (decay inside moments)", 15, C.red, 700);
      var l1l = TX(g, 70, 196, "w₁: |g| = 0.001 → decay/step ≈ 10", 13, C.ink);
      var b1 = S("rect", { x: 80, y: 206, width: 0, height: 24, rx: 4, fill: C.red }, g);
      var v1 = TX(g, 430, 224, "10", 14, C.red, 700);
      var l2l = TX(g, 70, 266, "w₂: |g| = 10 → decay/step ≈ 0.001", 13, C.ink);
      var b2 = S("rect", { x: 80, y: 276, width: 0, height: 24, rx: 4, fill: C.red }, g);
      var v2 = TX(g, 96, 294, "0.001", 14, C.red, 700);
      var ln1 = TX(g, 70, 344, "≈10,000× difference — big-gradient weights", 12, C.sub);
      var ln2 = TX(g, 70, 362, "are under-regularized", 12, C.sub);
      var rp = box(g, 490, 132, 420, 240, C.teal, "#0f1a17");
      var rpt = TX(g, 510, 162, "AdamW (decay outside moments)", 15, C.teal, 700);
      var r1l = TX(g, 510, 196, "w₁: θ ← (1−λ)θ − step", 13, C.ink);
      var b3 = S("rect", { x: 520, y: 206, width: 0, height: 24, rx: 4, fill: C.teal }, g);
      var v3 = TX(g, 700, 224, "λθ = 0.01", 14, C.teal, 700);
      var r2l = TX(g, 510, 266, "w₂: θ ← (1−λ)θ − step", 13, C.ink);
      var b4 = S("rect", { x: 520, y: 276, width: 0, height: 24, rx: 4, fill: C.teal }, g);
      var v4 = TX(g, 700, 294, "λθ = 0.01", 14, C.teal, 700);
      var rn1 = TX(g, 510, 344, "identical shrinkage for every weight,", 12, C.sub);
      var rn2 = TX(g, 510, 362, "no volume knob", 12, C.sub);
      var strip = box(g, 140, 396, 680, 64, C.gold, "#1a170e");
      var stx = TX(g, 480, 434, "L2-in-Adam under-regularizes exactly the weights that most need it", 15, C.gold, 700, "middle");
      var els = [lp, lpt, l1l, b1, v1, l2l, b2, v2, ln1, ln2, rp, rpt, r1l, b3, v3, r2l, b4, v4, rn1, rn2, strip, stx];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(lp, seg(t, 0, 0.1)); fade(lpt, seg(t, 0.02, 0.12));
          fade(l1l, seg(t, 0.08, 0.16)); fade(b1, seg(t, 0.1, 0.2)); b1.setAttribute("width", 340 * seg(t, 0.1, 0.24)); fade(v1, seg(t, 0.2, 0.28));
          fade(l2l, seg(t, 0.24, 0.32)); fade(b2, seg(t, 0.26, 0.36)); b2.setAttribute("width", 4 * seg(t, 0.26, 0.36) + 1); fade(v2, seg(t, 0.32, 0.4));
          fade(ln1, seg(t, 0.36, 0.44)); fade(ln2, seg(t, 0.4, 0.48));
          fade(rp, seg(t, 0.46, 0.56)); fade(rpt, seg(t, 0.48, 0.58));
          fade(r1l, seg(t, 0.54, 0.62)); fade(b3, seg(t, 0.56, 0.66)); b3.setAttribute("width", 170 * seg(t, 0.56, 0.68)); fade(v3, seg(t, 0.62, 0.7));
          fade(r2l, seg(t, 0.66, 0.74)); fade(b4, seg(t, 0.68, 0.78)); b4.setAttribute("width", 170 * seg(t, 0.68, 0.8)); fade(v4, seg(t, 0.74, 0.82));
          fade(rn1, seg(t, 0.78, 0.86)); fade(rn2, seg(t, 0.82, 0.9));
          fade(strip, seg(t, 0.86, 0.94)); fade(stx, seg(t, 0.88, 0.96));
        }
      };
    }
  );
  // Scene 3: Algorithm 2 pipeline — where the decay term enters
  step(
    "AdamW pipeline: moments see the raw gradient; λθ joins directly in the parameter update (Algorithm 2, line 12).",
    "Old Adam+L2 folded λθ into gₜ first (line 6) — that is the bug. The same change gives SGDW for SGD with momentum (line 9).",
    function (g) {
      var b1 = box(g, 50, 150, 180, 100, C.blue);
      var t1 = TX(g, 140, 182, "gₜ ← ∇fₜ(θₜ₋₁)", 15, C.ink, 700, "middle");
      var s1 = TX(g, 140, 208, "raw loss gradient", 12, C.sub, 400, "middle");
      var b2 = box(g, 270, 150, 180, 100, C.blue);
      var t2 = TX(g, 360, 182, "m, v moments", 15, C.ink, 700, "middle");
      var s2 = TX(g, 360, 208, "+ bias correction m̂, v̂", 12, C.sub, 400, "middle");
      var b3 = box(g, 490, 150, 180, 100, C.blue);
      var t3 = TX(g, 580, 182, "adaptive step", 15, C.ink, 700, "middle");
      var s3 = TX(g, 580, 208, "αm̂/(√v̂+ε)", 13, C.sub, 600, "middle");
      var b4 = box(g, 710, 150, 200, 100, C.teal, "#0f1a17");
      var t4 = TX(g, 810, 182, "θ update", 15, C.teal, 700, "middle");
      var s4 = TX(g, 810, 208, "− ηₜ( step + λθ )", 13, C.ink, 600, "middle");
      var a1 = arrowLine(g, 230, 200, 270, 200, C.dim);
      var a2 = arrowLine(g, 450, 200, 490, 200, C.dim);
      var a3 = arrowLine(g, 670, 200, 710, 200, C.dim);
      var lb = box(g, 710, 300, 200, 64, C.teal, "#0f1a17");
      var lt = TX(g, 810, 326, "λθₜ₋₁ — decoupled", 14, C.teal, 700, "middle");
      var ls = TX(g, 810, 348, "the green term, line 12", 12, C.sub, 400, "middle");
      var a4 = arrowLine(g, 810, 300, 810, 250, C.teal);
      var note1 = TX(g, 50, 404, "Old Adam+L2:  gₜ ← ∇fₜ(θ) + λθₜ₋₁  BEFORE the moments (line 6) — decay gets divided by √v̂", 14, C.red, 600);
      var note2 = TX(g, 50, 432, "AdamW:         moments see raw g only; λθ shrinks every weight at the same rate", 14, C.teal, 600);
      var note3 = TX(g, 50, 460, "Defaults (Algorithm 2):  α = 0.001,  β₁ = 0.9,  β₂ = 0.999,  ε = 1e-8", 13, C.sub);
      var els = [b1, t1, s1, b2, t2, s2, b3, t3, s3, b4, t4, s4, lb, lt, ls, a1, a2, a3, a4, note1, note2, note3];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(b1, seg(t, 0, 0.1)); fade(t1, seg(t, 0.02, 0.11)); fade(s1, seg(t, 0.06, 0.15));
          fade(a1, seg(t, 0.12, 0.18)); reveal(a1, seg(t, 0.12, 0.18));
          fade(b2, seg(t, 0.16, 0.26)); fade(t2, seg(t, 0.18, 0.27)); fade(s2, seg(t, 0.22, 0.31));
          fade(a2, seg(t, 0.28, 0.34)); reveal(a2, seg(t, 0.28, 0.34));
          fade(b3, seg(t, 0.32, 0.42)); fade(t3, seg(t, 0.34, 0.43)); fade(s3, seg(t, 0.38, 0.47));
          fade(a3, seg(t, 0.44, 0.5)); reveal(a3, seg(t, 0.44, 0.5));
          fade(b4, seg(t, 0.48, 0.58)); fade(t4, seg(t, 0.5, 0.59)); fade(s4, seg(t, 0.54, 0.63));
          fade(lb, seg(t, 0.6, 0.7)); fade(lt, seg(t, 0.62, 0.71)); fade(ls, seg(t, 0.66, 0.75));
          fade(a4, seg(t, 0.7, 0.78)); reveal(a4, seg(t, 0.7, 0.78));
          fade(note1, seg(t, 0.76, 0.85)); fade(note2, seg(t, 0.82, 0.91)); fade(note3, seg(t, 0.88, 0.96));
        }
      };
    }
  );

  // Scene 4: evidence — separable landscape + better generalization
  step(
    "Decoupling flattens the tuning landscape (Fig 2) and improves generalization, not just convergence (Fig 3).",
    "1800-epoch runs at lr 0.001: AdamW reaches lower train AND test loss; at matched training loss its test error is lower.",
    function (g) {
      var lp = box(g, 50, 112, 400, 330);
      var lpt = TX(g, 70, 142, "Fig 2: α–λ landscapes (100 epochs)", 15, C.ink, 700);
      var ga = box(g, 90, 170, 140, 140, C.line, "#0e1217", 4);
      var bandA = S("line", { x1: 96, y1: 304, x2: 224, y2: 176, stroke: C.red, "stroke-width": 22, opacity: 0.45, "stroke-linecap": "round" }, g);
      var la = TX(g, 160, 336, "Adam+L2", 13, C.red, 700, "middle");
      var la2 = TX(g, 160, 356, "best basin on the DIAGONAL", 11, C.sub, 400, "middle");
      var gb = box(g, 260, 170, 140, 140, C.line, "#0e1217", 4);
      var bandB = S("rect", { x: 340, y: 176, width: 26, height: 128, fill: C.teal, opacity: 0.45, rx: 4 }, g);
      var lb = TX(g, 330, 336, "AdamW", 13, C.teal, 700, "middle");
      var lb2 = TX(g, 330, 356, "band along the λ AXIS", 11, C.sub, 400, "middle");
      var la3 = TX(g, 70, 392, "tune one knob, retune the other —", 12, C.sub);
      var la4 = TX(g, 70, 410, "AdamW decouples α and λ; also", 12, C.sub);
      var la5 = TX(g, 70, 428, "substantially beats Adam+L2 (rivals SGD)", 12, C.sub);
      var rp = box(g, 490, 112, 420, 330);
      var rpt = TX(g, 510, 142, "Fig 3–4: long runs & anytime", 15, C.ink, 700);
      var r1 = TX(g, 510, 178, "• 1800 epochs, 26 2x96d ResNet, lr 0.001", 13, C.ink);
      var r2 = TX(g, 510, 204, "• lower train loss AND test error", 13, C.teal, 600);
      var r3 = TX(g, 510, 230, "• at matched train loss → lower test error:", 13, C.ink);
      var r4 = TX(g, 510, 252, "  better generalization, not just speed", 13, C.teal, 600);
      var r5 = TX(g, 510, 282, "• AdamW: 15% relative test-error gain", 13, C.gold, 700);
      var r6 = TX(g, 510, 304, "  vs Adam+L2 on CIFAR-10 & ImageNet32x32", 12, C.sub);
      var r7 = TX(g, 510, 334, "• AdamWR (warm restarts): same error", 13, C.ink);
      var r8 = TX(g, 510, 356, "  up to 10× faster (first restart)", 13, C.ink);
      var r9 = TX(g, 510, 392, "• 1800-epoch 'standard Adam' (L2): still", 12, C.sub);
      var r10 = TX(g, 510, 410, "  worse than AdamW, 18× fewer epochs", 12, C.sub);
      var els = [lp, lpt, ga, bandA, la, la2, gb, bandB, lb, lb2, la3, la4, la5, rp, rpt, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(lp, seg(t, 0, 0.1)); fade(lpt, seg(t, 0.02, 0.11));
          fade(ga, seg(t, 0.08, 0.16)); bandA.setAttribute("opacity", 0.45 * seg(t, 0.14, 0.22)); fade(la, seg(t, 0.18, 0.26)); fade(la2, seg(t, 0.22, 0.3));
          fade(gb, seg(t, 0.26, 0.34)); bandB.setAttribute("opacity", 0.45 * seg(t, 0.32, 0.4)); fade(lb, seg(t, 0.36, 0.44)); fade(lb2, seg(t, 0.4, 0.48));
          fade(la3, seg(t, 0.44, 0.52)); fade(la4, seg(t, 0.48, 0.56)); fade(la5, seg(t, 0.52, 0.6));
          fade(rp, seg(t, 0.54, 0.62)); fade(rpt, seg(t, 0.56, 0.64));
          fade(r1, seg(t, 0.6, 0.66)); fade(r2, seg(t, 0.63, 0.69)); fade(r3, seg(t, 0.66, 0.72)); fade(r4, seg(t, 0.69, 0.75));
          fade(r5, seg(t, 0.74, 0.8)); fade(r6, seg(t, 0.77, 0.82));
          fade(r7, seg(t, 0.8, 0.85)); fade(r8, seg(t, 0.83, 0.88)); fade(r9, seg(t, 0.86, 0.91)); fade(r10, seg(t, 0.89, 0.94));
        }
      };
    }
  );

  // Scene 5: the complete recipe — normalized decay + schedules + adoption
  step(
    "The full recipe: normalized weight decay, cosine annealing with warm restarts — and the world adopted it.",
    "λ = λ_norm·√(b/(BT)) transfers across budgets (Appendix B.1); AdamWR = AdamW + cosine schedule with restarts.",
    function (g) {
      var b1 = box(g, 50, 120, 270, 250, C.blue);
      var t1 = TX(g, 185, 150, "Normalized weight decay", 15, C.blue, 700, "middle");
      var f1 = TX(g, 185, 186, "λ = λ_norm·√(b / (B·T))", 16, C.ink, 700, "middle");
      var s1 = TX(g, 185, 216, "b = batch size", 12, C.sub, 400, "middle");
      var s2 = TX(g, 185, 238, "B = total training points", 12, C.sub, 400, "middle");
      var s3 = TX(g, 185, 260, "T = total epochs", 12, C.sub, 400, "middle");
      var s4 = TX(g, 185, 296, "one λ_norm (0.025, 0.05) works", 12, C.teal, 600, "middle");
      var s5 = TX(g, 185, 318, "across budgets & datasets", 12, C.teal, 600, "middle");
      var b2 = box(g, 345, 120, 270, 250, C.purple);
      var t2 = TX(g, 480, 150, "Cosine + warm restarts", 15, C.purple, 700, "middle");
      var f2 = TX(g, 480, 186, "ηₜ = 0.5 + 0.5·cos(πT_cur/Tᵢ)", 15, C.ink, 700, "middle");
      var s6 = TX(g, 480, 216, "AdamWR = AdamW + schedule", 12, C.sub, 400, "middle");
      var s7 = TX(g, 480, 244, "restarts drop the error sharply", 12, C.sub, 400, "middle");
      var s8 = TX(g, 480, 272, "same final error up to 10× sooner", 13, C.gold, 700, "middle");
      var s9 = TX(g, 480, 300, "better anytime performance;", 12, C.sub, 400, "middle");
      var s10 = TX(g, 480, 322, "closes most of the Adam–SGDWR gap", 12, C.sub, 400, "middle");
      var b3 = box(g, 640, 120, 270, 250, C.teal, "#0f1a17");
      var t3 = TX(g, 775, 150, "Adoption", 15, C.teal, 700, "middle");
      var s11 = TX(g, 775, 182, "PyTorch • TensorFlow • fast.ai", 13, C.ink, 600, "middle");
      var s12 = TX(g, 775, 212, "Transformer SOTA on NLU", 12, C.sub, 400, "middle");
      var s13 = TX(g, 775, 232, "(Radford et al. 2018)", 12, C.dim, 400, "middle");
      var s14 = TX(g, 775, 262, "EEG: 73.68% vs 71.37%", 12, C.sub, 400, "middle");
      var s15 = TX(g, 775, 282, "72.04% vs 61.34% (ResNet)", 12, C.sub, 400, "middle");
      var s16 = TX(g, 775, 312, "WIDER FACE: ~10× faster", 12, C.sub, 400, "middle");
      var s17 = TX(g, 775, 332, "predictions at SOTA level", 12, C.dim, 400, "middle");
      var strip = box(g, 240, 400, 480, 56, C.gold, "#1a170e");
      var stx = TX(g, 480, 434, "The default optimizer for Transformers today", 15, C.gold, 700, "middle");
      var els = [b1, t1, f1, s1, s2, s3, s4, s5, b2, t2, f2, s6, s7, s8, s9, s10, b3, t3, s11, s12, s13, s14, s15, s16, s17, strip, stx];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(b1, seg(t, 0, 0.1)); fade(t1, seg(t, 0.02, 0.11)); fade(f1, seg(t, 0.06, 0.15));
          fade(s1, seg(t, 0.12, 0.18)); fade(s2, seg(t, 0.15, 0.21)); fade(s3, seg(t, 0.18, 0.24)); fade(s4, seg(t, 0.22, 0.28)); fade(s5, seg(t, 0.25, 0.31));
          fade(b2, seg(t, 0.3, 0.4)); fade(t2, seg(t, 0.32, 0.41)); fade(f2, seg(t, 0.36, 0.45));
          fade(s6, seg(t, 0.42, 0.48)); fade(s7, seg(t, 0.45, 0.51)); fade(s8, seg(t, 0.48, 0.54)); fade(s9, seg(t, 0.52, 0.58)); fade(s10, seg(t, 0.55, 0.61));
          fade(b3, seg(t, 0.6, 0.7)); fade(t3, seg(t, 0.62, 0.71)); fade(s11, seg(t, 0.66, 0.72));
          fade(s12, seg(t, 0.7, 0.75)); fade(s13, seg(t, 0.72, 0.77)); fade(s14, seg(t, 0.75, 0.8)); fade(s15, seg(t, 0.77, 0.82)); fade(s16, seg(t, 0.8, 0.85)); fade(s17, seg(t, 0.82, 0.87));
          fade(strip, seg(t, 0.86, 0.93)); fade(stx, seg(t, 0.88, 0.95));
        }
      };
    }
  );

  // Scene 6: headline
  step(
    "Headline: a one-line change — decay outside the moments — buys 15% relative test-error improvement.",
    "Decoupled weight decay: λ free from α, better generalization at matched training loss, adopted everywhere.",
    function (g) {
      var big = TX(g, 480, 224, "15%", 84, C.gold, 800, "middle");
      var sub1 = TX(g, 480, 264, "relative test-error improvement over Adam + L2", 18, C.ink, 600, "middle");
      var sub2 = TX(g, 480, 292, "CIFAR-10 and ImageNet32x32, at default learning rate 0.001", 14, C.sub, 400, "middle");
      var eq = TX(g, 480, 350, "θ ← θ − ηₜ ( αm̂/(√v̂+ε) + λθ )", 24, C.teal, 700, "middle");
      var eqs = TX(g, 480, 378, "the whole method: one added term, outside the moments", 13, C.sub, 400, "middle");
      var b1 = TX(g, 480, 424, "λ decoupled from α   •   better generalization   •   default optimizer for Transformers", 14, C.ink, 600, "middle");
      var l1 = S("line", { x1: 180, y1: 240, x2: 300, y2: 240, stroke: C.gold, "stroke-width": 2 }, g);
      var l2 = S("line", { x1: 660, y1: 240, x2: 780, y2: 240, stroke: C.gold, "stroke-width": 2 }, g);
      var els = [big, sub1, sub2, eq, eqs, b1, l1, l2];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          var e1 = seg(t, 0, 0.25);
          fade(big, e1);
          big.setAttribute("font-size", 60 + 24 * e1);
          fade(l1, seg(t, 0.15, 0.35)); fade(l2, seg(t, 0.15, 0.35));
          fade(sub1, seg(t, 0.2, 0.38)); fade(sub2, seg(t, 0.26, 0.44));
          fade(eq, seg(t, 0.4, 0.6)); fade(eqs, seg(t, 0.5, 0.68));
          fade(b1, seg(t, 0.66, 0.86));
        }
      };
    }
  );

  window.PaperAnim = { mount: mount };
})();