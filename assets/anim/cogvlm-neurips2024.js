/* CogVLM: Visual Expert for Pretrained Language Models (NeurIPS 2024) - 5-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }
  /* horizontal bar row: label, gray baseline bar, teal CogVLM bar, value labels */
  function barRow(g, y, label, vBase, vCog, max, fmt) {
    var lab = TX(g, 40, y + 14, label, { fill: C.sub, 'font-size': 15, 'font-weight': 600 });
    var x0 = 300, wmax = 520, bh = 16;
    var r1 = S('rect', { x: x0, y: y, width: 0, height: bh, rx: 4, fill: C.gray }, g);
    var r2 = S('rect', { x: x0, y: y + bh + 5, width: 0, height: bh, rx: 4, fill: C.teal }, g);
    var t1 = TX(g, 0, y + 13, "", { fill: C.sub, 'font-size': 13 });
    var t2 = TX(g, 0, y + bh + 18, "", { fill: C.teal, 'font-size': 13, 'font-weight': 700 });
    var w1 = wmax * (vBase / max), w2 = wmax * (vCog / max);
    return {
      els: [lab, r1, r2, t1, t2],
      update: function (t, p) {
        var e = ease(seg(t, p, p + 0.3));
        r1.setAttribute('width', (w1 * e).toFixed(1));
        r2.setAttribute('width', (w2 * e).toFixed(1));
        t1.setAttribute('x', (x0 + w1 * e + 8).toFixed(1));
        t1.textContent = fmt(vBase);
        t2.setAttribute('x', (x0 + w2 * e + 8).toFixed(1));
        t2.textContent = fmt(vCog);
      }
    };
  }

  /* ---------- Scene 1: the dilemma ---------- */
  step(
    "Bolt vision onto a frozen LLM two obvious ways - and both fail. Adapters train too little and underfit; training the LLM itself on image data makes it forget text, with MMLU crashing to 24.9 by step 2,500.",
    "NeurIPS 2024 - the visual expert sits between underfitting adapters and forgetting joint training.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      var fade = [];
      fade.push(A(TX(g, 80, 175, "Two ways to fuse, both broken", { fill: C.ink, 'font-size': 40, 'font-weight': 800 }), 0.0, 0.15));
      var chips = [
        ["Adapter-only (140M trainable): underfits - COCO CIDEr only 131.2", C.orange],
        ["Train the LLM on images: forgets text - MMLU drops to 24.9 at 2,500 steps", C.red],
        ["CogVLM: a visual expert - deep weights for images, LLM untouched", C.teal]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 225 + i * 62;
        var grp = S('g', {}, g);
        box(grp, 80, y - 26, 800, 44, '#1b2530', C.line);
        TX(grp, 100, y + 3, chips[i][0], { fill: chips[i][1], 'font-size': 17, 'font-weight': 600 });
        fade.push(A(grp, 0.2 + i * 0.18, 0.35 + i * 0.18));
      }
      var src = A(TX(g, 80, 440, "Evidence: Figure 3 (MMLU collapse) and Table 4 (adapter ablation)", { fill: C.dim, 'font-size': 14 }), 0.75, 0.9);
      fade.push(src);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );

  /* ---------- Scene 2: input pipeline ---------- */
  step(
    "An image goes through a frozen EVA2-CLIP-E ViT, then a two-layer SwiGLU adapter maps patch features into word-embedding space. Every image token shares ONE RoPE position id, dodging distance attenuation and query bias.",
    "Stage 1 pretraining: image + question -> caption; adapter then full model with the visual expert.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "From pixels to tokens", "frozen ViT -> SwiGLU adapter -> one token sequence");
      var fade = [];
      var im = S('g', {}, g);
      box(im, 60, 140, 150, 70, '#1b2530', C.orange);
      TX(im, 85, 172, "Image", { fill: C.orange, 'font-size': 18, 'font-weight': 700 });
      TX(im, 85, 196, "any photo", { fill: C.sub, 'font-size': 13 });
      var a1 = A(arrow(g, 210, 175, 255, 175, C.gray), 0.1, 0.2);
      var vi = S('g', {}, g);
      box(vi, 260, 140, 210, 70, '#1b2530', C.blue);
      TX(vi, 280, 172, "EVA2-CLIP-E ViT", { fill: C.blue, 'font-size': 17, 'font-weight': 700 });
      TX(vi, 280, 196, "frozen, final layer removed", { fill: C.sub, 'font-size': 13 });
      var a2 = A(arrow(g, 470, 175, 515, 175, C.gray), 0.2, 0.3);
      var ad = S('g', {}, g);
      box(ad, 520, 140, 200, 70, '#1b2530', C.teal);
      TX(ad, 540, 172, "SwiGLU adapter", { fill: C.teal, 'font-size': 17, 'font-weight': 700 });
      TX(ad, 540, 196, "2-layer MLP -> embed space", { fill: C.sub, 'font-size': 13 });
      var tx = S('g', {}, g);
      box(tx, 60, 300, 230, 70, '#1b2530', C.blue);
      TX(tx, 80, 332, "Question text", { fill: C.blue, 'font-size': 17, 'font-weight': 700 });
      TX(tx, 80, 356, "\"What color is the dog?\"", { fill: C.sub, 'font-size': 13 });
      var a3 = A(arrow(g, 720, 185, 780, 225, C.gray), 0.35, 0.5);
      var a4 = A(arrow(g, 290, 320, 775, 265, C.gray), 0.4, 0.55);
      var cc = S('g', {}, g);
      box(cc, 785, 200, 140, 110, '#132029', C.ink);
      TX(cc, 805, 245, "concat", { fill: C.ink, 'font-size': 18, 'font-weight': 800 });
      TX(cc, 805, 268, "one sequence,", { fill: C.sub, 'font-size': 13 });
      TX(cc, 805, 286, "causal mask", { fill: C.sub, 'font-size': 13 });
      var n1 = A(TX(g, 60, 420, "All image tokens share ONE position id - no RoPE distance attenuation, no bias toward the lower image", { fill: C.dim, 'font-size': 15 }), 0.6, 0.8);
      fade.push(im, a1, vi, a2, ad, tx, a3, a4, cc, n1);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );

  /* ---------- Scene 3: the visual expert ---------- */
  step(
    "Inside every Transformer layer, image tokens get copied Q/K/V and FFN weights (the expert W_I) while text tokens keep the original LLM weights (W_T). One attention pass still runs over the concatenation - doubling parameters but not FLOPs per token.",
    "Q = concat(X_I W_I^Q, X_T W_T^Q); remove the image and the base LLM runs bit-identical.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "The visual expert", "deep weights for image tokens, frozen-path weights for text");
      var fade = [];
      var strip = S('g', {}, g);
      box(strip, 300, 118, 260, 26, '#233042', C.orange);
      TX(strip, 315, 136, "image tokens", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      box(strip, 580, 118, 180, 26, '#233042', C.blue);
      TX(strip, 595, 136, "text tokens", { fill: C.blue, 'font-size': 14, 'font-weight': 700 });
      var lb = S('g', {}, g);
      box(lb, 60, 190, 840, 240, '#10161d', C.line);
      TX(lb, 80, 218, "Transformer layer (x N)", { fill: C.dim, 'font-size': 14 });
      var aI = A(arrow(g, 430, 144, 320, 250, C.orange), 0.15, 0.3);
      var aT = A(arrow(g, 670, 144, 640, 250, C.blue), 0.2, 0.35);
      var ex = S('g', {}, g);
      box(ex, 120, 255, 330, 90, '#12251f', C.teal);
      TX(ex, 140, 285, "Q/K/V + FFN  = W_I (expert)", { fill: C.teal, 'font-size': 18, 'font-weight': 800 });
      TX(ex, 140, 310, "expert copies of LLM weights", { fill: C.sub, 'font-size': 13 });
      TX(ex, 140, 328, "trainable - see images deeply", { fill: C.sub, 'font-size': 13 });
      var lm = S('g', {}, g);
      box(lm, 510, 255, 330, 90, '#141d2b', C.blue);
      TX(lm, 530, 285, "Q/K/V + FFN  = W_T (LLM)", { fill: C.blue, 'font-size': 18, 'font-weight': 800 });
      TX(lm, 530, 310, "original LLM weights", { fill: C.sub, 'font-size': 13 });
      TX(lm, 530, 328, "text behavior unchanged", { fill: C.sub, 'font-size': 13 });
      var at = S('g', {}, g);
      box(at, 210, 365, 520, 44, '#132029', C.ink);
      TX(at, 230, 393, "one attention: Q = concat(X_I W_I^Q, X_T W_T^Q)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var n1 = A(TX(g, 60, 462, "2x parameters, same FLOPs per token - each token uses only its own branch", { fill: C.dim, 'font-size': 15 }), 0.55, 0.75);
      fade.push(strip, aI, aT, ex, lm, at, n1);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );

  /* ---------- Scene 4: ablation ---------- */
  step(
    "The ablation earns the design: adapter-only reaches COCO CIDEr 131.2, the LLM trained without the expert 140.3, the expert in every 4th layer 138.7 - the full visual expert scores 142.8, the best of every variant.",
    "Table 4, 6,000 iterations, batch 8,192 - gray = variant, teal = full CogVLM.",
    function (svg) {
      var g = S('g', {}, svg);
      chrome(g, "Why every layer needs an expert", "COCO captioning CIDEr (higher = better)");
      var r1 = barRow(g, 130, "Adapter only (140M)", 131.2, 142.8, 150, function (v) { return v.toFixed(1); });
      var r2 = barRow(g, 215, "LLM trained, no expert", 140.3, 142.8, 150, function (v) { return v.toFixed(1); });
      var r3 = barRow(g, 300, "Expert every 4th layer", 138.7, 142.8, 150, function (v) { return v.toFixed(1); });
      var leg = TX(g, 300, 395, "gray = ablation variant    teal = CogVLM full expert", { fill: C.dim, 'font-size': 14 });
      var note = A(TX(g, 40, 440, "Sparsifying the expert hurts; training the LLM without it collapses MMLU (Figure 3)", { fill: C.dim, 'font-size': 15 }), 0.6, 0.85);
      return { update: function (t) { r1.update(t, 0.1); r2.update(t, 0.3); r3.update(t, 0.5); leg.setAttribute('opacity', ease(seg(t, 0.7, 0.85))); fadeAll([note], t); } };
    }
  );

  /* ---------- Scene 5: headline ---------- */
  step(
    "The payoff: state of the art among generalists on seven LVLM benchmarks - MM-Vet 51.1 and MMBench 77.6 - grounding competitive with specialists (RefCOCOg 90.79), at just 230.1 PFLOPS-days of pretraining.",
    "Tables 2, 3, 8 - deep visual fusion, cheap to train, text ability preserved by construction.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "CogVLM in three numbers", "NeurIPS 2024 - visual expert for pretrained LLMs");
      var tiles = [
        ["51.1", "MM-Vet - best among generalists", C.teal],
        ["90.79", "RefCOCOg test - grounding SOTA", C.blue],
        ["230.1", "PFLOPS-days pretraining", C.orange]
      ];
      var fade = [];
      for (var i = 0; i < 3; i++) {
        var x = 70 + i * 285;
        var tl = S('g', {}, g);
        box(tl, x, 170, 250, 160, '#1b2530', C.line);
        TX(tl, x + 25, 245, tiles[i][0], { fill: tiles[i][2], 'font-size': 36, 'font-weight': 800 });
        TX(tl, x + 25, 285, tiles[i][1], { fill: C.sub, 'font-size': 15 });
        fade.push(A(tl, 0.1 + i * 0.2, 0.3 + i * 0.2));
      }
      var sub = A(TX(g, 70, 390, "MM-Vet +15.7 and MMBench +9.9 over LLaVA-1.5-13B, with a 7B backbone.", { fill: C.dim, 'font-size': 16 }), 0.7, 0.9);
      fade.push(sub);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );
  function mount(el) {
    var svg = S('svg', { viewBox: '0 0 960 540', width: '100%' });
    svg.style.background = C.bg;
    svg.style.display = 'block';
    var cap = document.createElement('div');
    cap.style.fontSize = '16px';
    cap.style.color = C.ink;
    cap.style.marginTop = '10px';
    cap.style.minHeight = '44px';
    var ctl = document.createElement('div');
    ctl.className = 'pwa-ctl';
    ctl.style.display = 'flex';
    ctl.style.gap = '10px';
    ctl.style.marginTop = '8px';
    var btnCss = 'min-width:44px;min-height:44px;border:none;border-radius:8px;font:15px sans-serif;font-weight:700;cursor:pointer;';
    function mkBtn(txt, bg, fg) {
      var b = document.createElement('button');
      b.textContent = txt;
      b.setAttribute('style', btnCss + 'background:' + bg + ';color:' + fg + ';');
      ctl.appendChild(b);
      return b;
    }
    var prevB = mkBtn('Prev', '#3b82f6', '#fff');
    var playB = mkBtn('Play', '#2dd4bf', '#04231c');
    var nextB = mkBtn('Next', '#3b82f6', '#fff');
    el.appendChild(svg);
    el.appendChild(cap);
    el.appendChild(ctl);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, last = null;
    try {
      var q = new URLSearchParams(location.search).get('step');
      if (q !== null) {
        var n = parseInt(q, 10);
        if (n >= 0 && n < STEPS.length) { idx = n; t = 1; }
      }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) t = 1;
    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var st = STEPS[idx];
      cur = st.build(svg) || { update: function () {} };
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = st.footer;
      cap.textContent = st.caption;
      cur.update(t);
      playB.textContent = playing ? 'Pause' : 'Play';
    }
    function tick(now) {
      if (!playing) return;
      if (last === null) last = now;
      var dt = now - last;
      last = now;
      if (t < 1) {
        t = Math.min(1, t + dt / DUR);
        draw();
        requestAnimationFrame(tick);
        return;
      }
      setTimeout(function () {
        if (!playing) return;
        idx = (idx + 1) % STEPS.length;
        t = 0;
        last = null;
        draw();
        requestAnimationFrame(tick);
      }, HOLD);
    }
    function play() {
      playing = true;
      last = null;
      if (t >= 1) { t = 0; }
      playB.textContent = 'Pause';
      requestAnimationFrame(tick);
    }
    function pause() { playing = false; playB.textContent = 'Play'; }
    prevB.onclick = function () { pause(); idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; draw(); };
    nextB.onclick = function () { pause(); idx = (idx + 1) % STEPS.length; t = 1; draw(); };
    playB.onclick = function () { if (playing) pause(); else play(); };
    draw();
  }

  window.PaperAnim = { mount: mount };
})();