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
    TX(svg, 40, 54, "van den Oord et al. 2017 (NeurIPS): VQ-VAE, discrete latents", 22, C.ink, 800);
    TX(svg, 40, 84, "The latent is an index into a learned codebook: nearest-neighbour lookup + straight-through gradients + a three-term loss", 15, C.sub);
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

  // Scene 1: the problem — powerful decoders ignore continuous latents (posterior collapse)
  step(
    "The problem: give a VAE a powerful decoder and it starts ignoring the latent entirely — posterior collapse.",
    "Continuous VAEs on raw images/audio collapse; VQ-VAE instead forces discrete choices from a learned codebook.",
    function (g) {
      var left = box(g, 50, 112, 420, 180, C.red, "#1a1216");
      var lt = TX(g, 70, 142, "Continuous VAE + big decoder", 16, C.ink, 700);
      var l1 = TX(g, 70, 172, "decoder can reconstruct from the past alone", 13, C.sub);
      var l2 = TX(g, 70, 198, "KL pushes q(z|x) toward the prior → z ≈ noise", 13, C.sub);
      var l3 = TX(g, 70, 224, "✗ posterior collapse: latents carry no information", 13, C.red, 600);
      var l4 = TX(g, 70, 250, "(PixelCNN / WaveNet priors make it worse)", 13, C.dim);
      var right = box(g, 490, 112, 420, 180, C.teal, "#0f1a17");
      var rt = TX(g, 510, 142, "VQ-VAE: discrete latents", 16, C.ink, 700);
      var r1 = TX(g, 510, 172, "z is an INDEX k ∈ {1,…,K} into a codebook e", 13, C.teal, 600);
      var r2 = TX(g, 510, 198, "one-hot posterior q(z=k|x) at the nearest code", 13, C.ink);
      var r3 = TX(g, 510, 224, "✓ nothing to collapse: the choice is discrete", 13, C.teal, 600);
      var r4 = TX(g, 510, 250, "✓ KL = log K, a constant — no gradient pressure", 13, C.teal, 600);
      var fix = box(g, 140, 320, 680, 130, C.gold, "#171408");
      var ft = TX(g, 480, 352, "The fix in one line", 17, C.gold, 800, "middle");
      var f1 = TX(g, 480, 382, "z_q(x) = e_k  where  k = argmin_j ‖ z_e(x) − e_j ‖₂   (Eq. 1–2)", 15, C.ink, 600, "middle");
      var f2 = TX(g, 480, 410, "learned embeddings, nearest-neighbour lookup, indices as latents", 13, C.sub, 400, "middle");
      var ar = arrowLine(g, 700, 292, 700, 320, C.gold);
      var els = [left, lt, l1, l2, l3, l4, right, rt, r1, r2, r3, r4, fix, ft, f1, f2, ar];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(left, seg(t, 0, 0.12)); fade(lt, seg(t, 0.02, 0.13));
          fade(l1, seg(t, 0.08, 0.18)); fade(l2, seg(t, 0.14, 0.24));
          fade(l3, seg(t, 0.2, 0.3)); fade(l4, seg(t, 0.26, 0.34));
          fade(right, seg(t, 0.36, 0.48)); fade(rt, seg(t, 0.38, 0.49));
          fade(r1, seg(t, 0.44, 0.54)); fade(r2, seg(t, 0.5, 0.6));
          fade(r3, seg(t, 0.56, 0.66)); fade(r4, seg(t, 0.62, 0.7));
          fade(ar, seg(t, 0.72, 0.78)); reveal(ar, seg(t, 0.72, 0.8));
          fade(fix, seg(t, 0.76, 0.86)); fade(ft, seg(t, 0.78, 0.88));
          fade(f1, seg(t, 0.82, 0.92)); fade(f2, seg(t, 0.86, 0.95));
        }
      };
    }
  );

  // Scene 2: quantisation — encoder output snaps to nearest codebook entry
  step(
    "Quantise: the encoder output z_e(x) is replaced by its nearest neighbour in the codebook — a hard, discrete choice.",
    "Eq. 1: q(z=k|x) is one-hot at argmin_j ‖z_e(x)−e_j‖₂.  Eq. 2: z_q(x) = e_k.  The argmin has no useful gradient.",
    function (g) {
      var enc = box(g, 50, 140, 180, 120, C.blue);
      var et = TX(g, 140, 176, "Encoder", 16, C.ink, 700, "middle");
      var e2 = TX(g, 140, 204, "CNN / strided convs", 12, C.sub, 400, "middle");
      var e3 = TX(g, 140, 232, "→ z_e(x) ∈ ℝᴴˣᵂ", 13, C.blue, 600, "middle");
      var zb = box(g, 300, 160, 150, 80, C.orange, "#171208");
      var zt = TX(g, 375, 190, "z_e(x)", 15, C.ink, 700, "middle");
      var z2 = TX(g, 375, 214, "continuous", 12, C.orange, 400, "middle");
      var cb = box(g, 530, 110, 300, 300, C.purple, "#140f1c");
      var ct = TX(g, 680, 138, "codebook  e ∈ ℝᴷˣᴰ", 15, C.purple, 700, "middle");
      var codes = [];
      var pos = [[570, 170], [570, 230], [570, 290], [570, 350], [660, 200], [660, 290], [660, 380], [750, 245]];
      for (var i = 0; i < 8; i++) {
        var dot = S("circle", { cx: pos[i][0], cy: pos[i][1], r: 16, fill: "#1d1526", stroke: C.purple, "stroke-width": 1.5 }, g);
        var lab = TX(g, pos[i][0], pos[i][1] + 5, "e" + (i + 1), 12, C.sub, 600, "middle");
        codes.push([dot, lab]);
      }
      var zq = box(g, 530, 440, 300, 44, C.teal, "#0f1a17", 6);
      var qt = TX(g, 680, 468, "z_q(x) = e₃  →  discrete code 3", 14, C.teal, 700, "middle");
      var a1 = arrowLine(g, 230, 200, 296, 200, C.dim);
      var a2 = arrowLine(g, 450, 200, 526, 290, C.dim);
      var a3 = arrowLine(g, 680, 410, 680, 436, C.teal);
      var note = TX(g, 50, 420, "each of the H×W latent positions", 13, C.sub);
      var note2 = TX(g, 50, 444, "picks its own nearest code — the map", 13, C.sub);
      var note3 = TX(g, 50, 468, "is a hard lookup, not a transform", 13, C.dim);
      var els = [enc, et, e2, e3, zb, zt, z2, cb, ct, a1, a2, a3, zq, qt, note, note2, note3];
      els.forEach(function (e) { fade(e, 0); });
      codes.forEach(function (p) { fade(p[0], 0); fade(p[1], 0); });
      return {
        update: function (t) {
          fade(enc, seg(t, 0, 0.1)); fade(et, seg(t, 0.02, 0.11));
          fade(e2, seg(t, 0.05, 0.14)); fade(e3, seg(t, 0.08, 0.17));
          fade(a1, seg(t, 0.14, 0.2)); reveal(a1, seg(t, 0.14, 0.2));
          fade(zb, seg(t, 0.18, 0.26)); fade(zt, seg(t, 0.2, 0.28)); fade(z2, seg(t, 0.22, 0.3));
          fade(cb, seg(t, 0.28, 0.38)); fade(ct, seg(t, 0.3, 0.39));
          fade(a2, seg(t, 0.34, 0.42)); reveal(a2, seg(t, 0.34, 0.42));
          for (var i = 0; i < codes.length; i++) {
            var f = seg(t, 0.4 + i * 0.02, 0.46 + i * 0.02);
            fade(codes[i][0], f); fade(codes[i][1], f);
          }
          var win = seg(t, 0.66, 0.78);
          codes[2][0].setAttribute("fill", "#2dd4a7");
          codes[2][0].setAttribute("stroke", C.gold);
          codes[2][0].setAttribute("stroke-width", 1 + 2.5 * win);
          codes[2][1].setAttribute("fill", "#0e1217");
          codes[2][1].setAttribute("font-weight", 800);
          fade(zq, seg(t, 0.74, 0.84)); fade(qt, seg(t, 0.76, 0.86));
          fade(a3, seg(t, 0.78, 0.84)); reveal(a3, seg(t, 0.78, 0.84));
          fade(note, seg(t, 0.5, 0.6)); fade(note2, seg(t, 0.54, 0.64)); fade(note3, seg(t, 0.58, 0.68));
        }
      };
    }
  );

  // Scene 3: straight-through estimator — gradients copy through the argmin
  step(
    "Train it: pass the gradient through the quantiser unchanged — pretend the argmin is the identity map.",
    "∇_z L at the decoder input is copied to z_e(x); the encoder learns while the lookup stays discrete. The argmin's own derivative is zero almost everywhere.",
    function (g) {
      var enc = box(g, 60, 200, 170, 100, C.blue);
      var et = TX(g, 145, 232, "Encoder", 15, C.ink, 700, "middle");
      var e2 = TX(g, 145, 258, "z_e(x)", 14, C.blue, 600, "middle");
      var quant = box(g, 330, 190, 190, 120, C.purple, "#140f1c");
      var qt = TX(g, 425, 222, "nearest neighbour", 14, C.purple, 700, "middle");
      var q2 = TX(g, 425, 248, "k = argmin_j ‖z_e − e_j‖", 13, C.sub, 400, "middle");
      var q3 = TX(g, 425, 278, "∂k/∂z_e ≈ 0 (no gradient)", 12, C.red, 600, "middle");
      var zq = box(g, 330, 350, 190, 60, C.teal, "#0f1a17", 6);
      var zt = TX(g, 425, 386, "z_q = e_k", 14, C.teal, 700, "middle");
      var dec = box(g, 620, 190, 200, 120, C.orange);
      var dt = TX(g, 720, 222, "Decoder", 15, C.ink, 700, "middle");
      var d2 = TX(g, 720, 248, "reconstruction x̂", 14, C.orange, 600, "middle");
      var d3 = TX(g, 720, 278, "∇_z L w.r.t. z_q", 13, C.sub, 400, "middle");
      var af = arrowLine(g, 230, 250, 326, 250, C.dim);
      var af2 = arrowLine(g, 520, 250, 616, 250, C.dim);
      var af3 = arrowLine(g, 425, 310, 425, 346, C.dim);
      var ab = arrowLine(g, 616, 288, 524, 288, C.gold);
      var ab2 = arrowLine(g, 326, 288, 234, 288, C.gold);
      var bl = TX(g, 425, 160, "backward pass: copy ∇_z L unchanged", 14, C.gold, 700, "middle");
      var note = TX(g, 60, 450, "the straight-through estimator makes the hard quantizer trainable:", 13, C.sub);
      var note2 = TX(g, 60, 472, "the encoder feels the decoder's loss as if the lookup never happened", 13, C.dim);
      var els = [enc, et, e2, quant, qt, q2, q3, zq, zt, dec, dt, d2, d3, af, af2, af3, ab, ab2, bl, note, note2];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(enc, seg(t, 0, 0.09)); fade(et, seg(t, 0.02, 0.1)); fade(e2, seg(t, 0.04, 0.12));
          fade(af, seg(t, 0.1, 0.16)); reveal(af, seg(t, 0.1, 0.16));
          fade(quant, seg(t, 0.14, 0.23)); fade(qt, seg(t, 0.16, 0.24));
          fade(q2, seg(t, 0.19, 0.27)); fade(q3, seg(t, 0.22, 0.3));
          fade(af3, seg(t, 0.24, 0.3)); reveal(af3, seg(t, 0.24, 0.3));
          fade(zq, seg(t, 0.28, 0.35)); fade(zt, seg(t, 0.3, 0.37));
          fade(af2, seg(t, 0.34, 0.42)); reveal(af2, seg(t, 0.34, 0.42));
          fade(dec, seg(t, 0.4, 0.48)); fade(dt, seg(t, 0.42, 0.5));
          fade(d2, seg(t, 0.45, 0.53)); fade(d3, seg(t, 0.48, 0.56));
          fade(ab, seg(t, 0.58, 0.66)); reveal(ab, seg(t, 0.58, 0.66));
          fade(ab2, seg(t, 0.64, 0.72)); reveal(ab2, seg(t, 0.64, 0.72));
          fade(bl, seg(t, 0.68, 0.76));
          fade(note, seg(t, 0.78, 0.86)); fade(note2, seg(t, 0.82, 0.9));
        }
      };
    }
  );

  // Scene 4: the three-term loss
  step(
    "One objective trains everything: reconstruction, VQ, and commitment — no KL pressure needed.",
    "L = log p(x | z_q(x))  +  ‖sg[z_e(x)] − e‖²₂  +  β‖z_e(x) − sg[e]‖²₂,   β = 0.25.   sg = stop-gradient (identity forward, zero derivative).",
    function (g) {
      var title = TX(g, 480, 136, "L  =  reconstruction  +  VQ  +  commitment", 18, C.ink, 800, "middle");
      var t1 = box(g, 60, 165, 270, 150, C.orange, "#171208");
      var h1 = TX(g, 195, 195, "log p(x | z_q(x))", 15, C.orange, 700, "middle");
      var b1 = TX(g, 195, 226, "reconstruction", 13, C.ink, 600, "middle");
      var s1 = TX(g, 195, 254, "trains decoder + encoder", 12, C.sub, 400, "middle");
      var s2 = TX(g, 195, 276, "(gradients copied straight through)", 11, C.dim, 400, "middle");
      var t2 = box(g, 345, 165, 270, 150, C.purple, "#140f1c");
      var h2 = TX(g, 480, 195, "‖sg[z_e] − e‖²₂", 15, C.purple, 700, "middle");
      var b2 = TX(g, 480, 226, "VQ term — moves the codebook", 13, C.ink, 600, "middle");
      var s3 = TX(g, 480, 254, "codes get no reconstruction gradient;", 12, C.sub, 400, "middle");
      var s4 = TX(g, 480, 276, "this term pulls used codes to z_e", 12, C.sub, 400, "middle");
      var t3 = box(g, 630, 165, 270, 150, C.teal, "#0f1a17");
      var h3 = TX(g, 765, 195, "β‖z_e − sg[e]‖²₂", 15, C.teal, 700, "middle");
      var b3 = TX(g, 765, 226, "commitment — β = 0.25", 13, C.ink, 600, "middle");
      var s5 = TX(g, 765, 254, "keeps encoder outputs from drifting", 12, C.sub, 400, "middle");
      var s6 = TX(g, 765, 276, "away from their assigned codes", 12, C.sub, 400, "middle");
      var kl = box(g, 60, 350, 840, 66, C.slate, "#12161b", 6);
      var k1 = TX(g, 480, 378, "KL term = log K — constant under a uniform prior and one-hot posteriors", 14, C.slate, 600, "middle");
      var k2 = TX(g, 480, 402, "no gradient, no pressure: the usual VAE regulariser is simply not needed here", 12, C.dim, 400, "middle");
      var note = TX(g, 480, 452, "sg[z] is the identity in the forward pass but has zero derivative — each term only trains its own side", 13, C.sub, 400, "middle");
      var els = [title, t1, h1, b1, s1, s2, t2, h2, b2, s3, s4, t3, h3, b3, s5, s6, kl, k1, k2, note];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(title, seg(t, 0, 0.1));
          fade(t1, seg(t, 0.08, 0.18)); fade(h1, seg(t, 0.1, 0.19));
          fade(b1, seg(t, 0.13, 0.22)); fade(s1, seg(t, 0.16, 0.25)); fade(s2, seg(t, 0.18, 0.27));
          fade(t2, seg(t, 0.3, 0.4)); fade(h2, seg(t, 0.32, 0.41));
          fade(b2, seg(t, 0.35, 0.44)); fade(s3, seg(t, 0.38, 0.47)); fade(s4, seg(t, 0.4, 0.49));
          fade(t3, seg(t, 0.52, 0.62)); fade(h3, seg(t, 0.54, 0.63));
          fade(b3, seg(t, 0.57, 0.66)); fade(s5, seg(t, 0.6, 0.69)); fade(s6, seg(t, 0.62, 0.71));
          fade(kl, seg(t, 0.72, 0.82)); fade(k1, seg(t, 0.74, 0.84)); fade(k2, seg(t, 0.77, 0.86));
          fade(note, seg(t, 0.86, 0.94));
        }
      };
    }
  );

  // Scene 5: two-stage generation — fit an autoregressive prior over the codes, then sample
  step(
    "Generate in two stages: train the VQ-VAE first, then fit a PixelCNN / WaveNet prior over the code grids.",
    "Fitting the prior AFTER training avoids posterior collapse; ancestral sampling from the prior gives new images, speech and video latents.",
    function (g) {
      var s1 = box(g, 50, 130, 260, 160, C.blue);
      var h1 = TX(g, 180, 160, "Stage 1 — VQ-VAE", 15, C.ink, 700, "middle");
      var a1 = TX(g, 180, 188, "encoder → codes → decoder", 12, C.sub, 400, "middle");
      var a2 = TX(g, 180, 210, "learns codebook + reconstructions", 12, C.sub, 400, "middle");
      var a3 = TX(g, 180, 240, "data = real images / audio", 11, C.dim, 400, "middle");
      var codes = box(g, 350, 140, 200, 145, C.purple, "#140f1c");
      var h2 = TX(g, 450, 170, "discrete grids", 14, C.purple, 700, "middle");
      var cells = [];
      var gvals = ["3", "7", "1", "5", "0", "7", "2", "4", "1", "6", "3", "0"];
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 4; c++) {
          var cx = 380 + c * 40, cy = 186 + r * 28;
          var cell = S("rect", { x: cx, y: cy, width: 34, height: 20, rx: 4, fill: "#1d1526", stroke: C.purple, "stroke-width": 1 }, g);
          var cl = TX(g, cx + 17, cy + 15, gvals[r * 4 + c], 11, C.sub, 600, "middle");
          cells.push([cell, cl]);
        }
      }
      var s2 = box(g, 600, 130, 310, 160, C.teal, "#0f1a17");
      var h3 = TX(g, 755, 160, "Stage 2 — autoregressive prior", 15, C.teal, 700, "middle");
      var b1 = TX(g, 755, 188, "PixelCNN (images, video)", 12, C.ink, 400, "middle");
      var b2 = TX(g, 755, 210, "WaveNet (audio)", 12, C.ink, 400, "middle");
      var b3 = TX(g, 755, 240, "fitted on the code grids only", 11, C.dim, 400, "middle");
      var af = arrowLine(g, 310, 210, 346, 210, C.dim);
      var af2 = arrowLine(g, 554, 210, 596, 210, C.dim);
      var samp = box(g, 300, 340, 360, 60, C.gold, "#171408", 6);
      var st = TX(g, 480, 366, "sample: draw k₁ ~ p(k₁), k₂ ~ p(k₂ | k₁), …", 13, C.gold, 600, "middle");
      var st2 = TX(g, 480, 388, "decode z_q grids → novel images, speech, video", 12, C.sub, 400, "middle");
      var ar = arrowLine(g, 755, 292, 755, 368, C.gold);
      var ar2 = arrowLine(g, 755, 370, 662, 370, C.gold);
      var note = TX(g, 50, 450, "the prior never sees raw data during VQ-VAE training — representations are learned first, collapse cannot sneak in", 13, C.sub);
      var els = [s1, h1, a1, a2, a3, codes, h2, s2, h3, b1, b2, b3, af, af2, samp, st, st2, ar, ar2, note];
      els.forEach(function (e) { fade(e, 0); });
      cells.forEach(function (p) { fade(p[0], 0); fade(p[1], 0); });
      return {
        update: function (t) {
          fade(s1, seg(t, 0, 0.1)); fade(h1, seg(t, 0.02, 0.11));
          fade(a1, seg(t, 0.06, 0.14)); fade(a2, seg(t, 0.09, 0.17)); fade(a3, seg(t, 0.12, 0.2));
          fade(af, seg(t, 0.18, 0.24)); reveal(af, seg(t, 0.18, 0.24));
          fade(codes, seg(t, 0.22, 0.3)); fade(h2, seg(t, 0.24, 0.32));
          for (var i = 0; i < cells.length; i++) {
            var f = seg(t, 0.28 + i * 0.012, 0.33 + i * 0.012);
            fade(cells[i][0], f); fade(cells[i][1], f);
          }
          fade(af2, seg(t, 0.48, 0.54)); reveal(af2, seg(t, 0.48, 0.54));
          fade(s2, seg(t, 0.52, 0.62)); fade(h3, seg(t, 0.54, 0.63));
          fade(b1, seg(t, 0.58, 0.66)); fade(b2, seg(t, 0.61, 0.69)); fade(b3, seg(t, 0.64, 0.72));
          fade(ar, seg(t, 0.72, 0.78)); reveal(ar, seg(t, 0.72, 0.78));
          fade(ar2, seg(t, 0.76, 0.82)); reveal(ar2, seg(t, 0.76, 0.82));
          fade(samp, seg(t, 0.8, 0.88)); fade(st, seg(t, 0.82, 0.9)); fade(st2, seg(t, 0.85, 0.93));
          fade(note, seg(t, 0.9, 0.97));
        }
      };
    }
  );

  // Scene 6: headline — one tokenizer, three domains; numbers on CIFAR10
  step(
    "Headline: discrete latents match continuous VAE likelihoods on CIFAR10 — and one tokenizer serves images, audio and video.",
    "4.67 vs 4.51 bits/dim (VAE/VImCo); unsupervised phoneme-like units reach 49.3% accuracy on a 460-speaker dataset; PixelCNN prior samples on ImageNet.",
    function (g) {
      var title = TX(g, 480, 132, "One idea, three domains", 19, C.ink, 800, "middle");
      var c1 = box(g, 50, 160, 270, 170, C.blue);
      var h1 = TX(g, 185, 190, "Images", 15, C.blue, 700, "middle");
      var i1 = TX(g, 185, 218, "CIFAR10: 4.67 bits/dim", 13, C.ink, 600, "middle");
      var i2 = TX(g, 185, 240, "(VAE: 4.51, VIMCO: 5.14)", 11, C.sub, 400, "middle");
      var i3 = TX(g, 185, 266, "ImageNet 128²: 42.6× compression,", 12, C.sub, 400, "middle");
      var i4 = TX(g, 185, 286, "clean reconstructions, K = 512", 12, C.sub, 400, "middle");
      var i5 = TX(g, 185, 312, "PixelCNN prior → samples (Figure 3)", 11, C.dim, 400, "middle");
      var c2 = box(g, 345, 160, 270, 170, C.teal);
      var h2 = TX(g, 480, 190, "Audio (VCTK)", 15, C.teal, 700, "middle");
      var a1 = TX(g, 480, 218, "64× downsampling, 25 Hz latents", 13, C.ink, 600, "middle");
      var a2 = TX(g, 480, 240, "128 codes → 41 phoneme-like units", 12, C.sub, 400, "middle");
      var a3 = TX(g, 480, 266, "49.3% accuracy vs 7.2% (random)", 12, C.teal, 600, "middle");
      var a4 = TX(g, 480, 288, "unsupervised, no phoneme labels", 12, C.sub, 400, "middle");
      var a5 = TX(g, 480, 312, "WaveNet prior → new speech", 11, C.dim, 400, "middle");
      var c3 = box(g, 640, 160, 270, 170, C.purple);
      var h3 = TX(g, 775, 190, "Video (DM Lab)", 15, C.purple, 700, "middle");
      var v1 = TX(g, 775, 218, "84² frames → 21²×1 latents", 13, C.ink, 600, "middle");
      var v2 = TX(g, 775, 240, "3 latents/step, 27 bits/step", 12, C.sub, 400, "middle");
      var v3 = TX(g, 775, 266, "imagine continuations from", 12, C.sub, 400, "middle");
      var v4 = TX(g, 775, 286, "a single observed frame", 12, C.sub, 400, "middle");
      var v5 = TX(g, 775, 312, "no reward signal used", 11, C.dim, 400, "middle");
      var fix = box(g, 140, 360, 680, 90, C.gold, "#171408");
      var f1 = TX(g, 480, 392, "Discrete tokens became the standard interface:", 14, C.gold, 700, "middle");
      var f2 = TX(g, 480, 418, "VQ-GAN images · SoundStream / EnCodec audio · transformers over code grids", 13, C.ink, 600, "middle");
      var els = [title, c1, h1, i1, i2, i3, i4, i5, c2, h2, a1, a2, a3, a4, a5, c3, h3, v1, v2, v3, v4, v5, fix, f1, f2];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(title, seg(t, 0, 0.1));
          fade(c1, seg(t, 0.08, 0.18)); fade(h1, seg(t, 0.1, 0.19));
          fade(i1, seg(t, 0.13, 0.22)); fade(i2, seg(t, 0.16, 0.25));
          fade(i3, seg(t, 0.19, 0.28)); fade(i4, seg(t, 0.22, 0.31)); fade(i5, seg(t, 0.25, 0.34));
          fade(c2, seg(t, 0.32, 0.42)); fade(h2, seg(t, 0.34, 0.43));
          fade(a1, seg(t, 0.37, 0.46)); fade(a2, seg(t, 0.4, 0.49));
          fade(a3, seg(t, 0.43, 0.52)); fade(a4, seg(t, 0.46, 0.55)); fade(a5, seg(t, 0.49, 0.58));
          fade(c3, seg(t, 0.56, 0.66)); fade(h3, seg(t, 0.58, 0.67));
          fade(v1, seg(t, 0.61, 0.7)); fade(v2, seg(t, 0.64, 0.73));
          fade(v3, seg(t, 0.67, 0.76)); fade(v4, seg(t, 0.7, 0.79)); fade(v5, seg(t, 0.73, 0.82));
          fade(fix, seg(t, 0.82, 0.9)); fade(f1, seg(t, 0.84, 0.92)); fade(f2, seg(t, 0.87, 0.95));
        }
      };
    }
  );

  window.PaperAnim = { mount: mount };
})();