/* MV-RNN (EMNLP 2012) - why addition fails, matrix composition, negation flip, recursion, results */
(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
          teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#3d4956" };
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function fade(el, t01) { el.setAttribute("opacity", String(clamp(t01, 0, 1))); }
function arrow(g, x1, y1, x2, y2, col, dash) {
  var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
  if (dash) ln.setAttribute("stroke-dasharray", dash);
  var ang = Math.atan2(y2 - y1, x2 - x1);
  S("polygon", { points: "0,-4 9,0 0,4", fill: col || C.dim,
    transform: "translate(" + x2 + "," + y2 + ") rotate(" + (ang * 180 / Math.PI) + ")" }, g);
}
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function bar(g, x, y, w0, h, col) {
  return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
}

var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* Scene 1: addition cannot negate */
step("Baseline: vector addition cannot flip sentiment", "Sentiment axis 0 = negative, 1 = positive; score g(x) clips to [0, 1]", function (g) {
  TX(g, 40, 120, "Words as numbers on one axis:  annoying = 0.2,  awesome = 0.9,  not = -0.5 (a shift)", { fill: C.ink, "font-size": 17 });
  var rows = [
    { l: "annoying", v: 0.2, w: "0.2", col: C.red },
    { l: "awesome", v: 0.9, w: "0.9", col: C.teal },
    { l: "not annoying  (0.2 - 0.5)", v: 0.0, w: "0.0", col: C.red },
    { l: "not awesome  (0.9 - 0.5)", v: 0.4, w: "0.4", col: C.orange }
  ];
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 150 + i * 62;
    TX(g, 60, y + 24, rows[i].l, { fill: C.sub, "font-size": 16 });
    bars.push(bar(g, 360, y, 480 * rows[i].v, 32, rows[i].col));
    var lab = TX(g, 366, y + 24, rows[i].w, { fill: C.ink, "font-size": 16, "font-weight": 700 });
    fade(lab, 0);
    bars[i]._lab = lab;
  }
  var q = TX(g, 60, 428, "Problem: \"not awesome\" (0.4) still scores above \"not annoying\" (0.0).", { fill: C.orange, "font-size": 17 });
  var q2 = TX(g, 60, 458, "Adding -0.5 lowers every score - it can never raise a negative one.", { fill: C.sub, "font-size": 16 });
  fade(q, 0); fade(q2, 0);
  return { update: function (t) {
    for (var i = 0; i < bars.length; i++) {
      var u = ease((t * 4 - i * 0.6) / 1.2);
      bars[i].setAttribute("width", String(480 * rows[i].v * u));
      bars[i]._lab.setAttribute("x", String(366 + 480 * rows[i].v * u));
      fade(bars[i]._lab, u);
    }
    fade(q, ease((t - 0.75) / 0.2)); fade(q2, ease((t - 0.85) / 0.15));
  } };
});

/* Scene 2: the MV-RNN composition rule */
step("The MV-RNN rule: one word's matrix transforms the other's vector", "Same parameters everywhere: W and W_M are shared by every node of every tree", function (g) {
  var pL = panel(g, 60, 115, 380, 130, C.blue);
  TX(g, 80, 145, "left child", { fill: C.blue, "font-size": 15 });
  TX(g, 80, 175, "vector  a  (n x 1)", { fill: C.ink, "font-size": 17 });
  TX(g, 80, 205, "matrix  A  (n x n)", { fill: C.ink, "font-size": 17 });
  var pR = panel(g, 520, 115, 380, 130, C.orange);
  TX(g, 540, 145, "right child", { fill: C.orange, "font-size": 15 });
  TX(g, 540, 175, "vector  b  (n x 1)", { fill: C.ink, "font-size": 17 });
  TX(g, 540, 205, "matrix  B  (n x n)", { fill: C.ink, "font-size": 17 });
  var pc = panel(g, 280, 300, 400, 120, C.teal);
  var f1 = TX(g, 300, 332, "p = g( W [ B a ; A b ] )", { fill: C.teal, "font-size": 20, "font-weight": 700 });
  var f2 = TX(g, 300, 366, "P = W_M [ A ; B ]", { fill: C.teal, "font-size": 20, "font-weight": 700 });
  var note = TX(g, 300, 398, "vector + matrix out, same size in - recurse anywhere", { "font-size": 14 });
  arrow(g, 250, 180, 380, 300, C.blue);
  arrow(g, 710, 180, 580, 300, C.orange);
  var hi = TX(g, 60, 465, "Cross-coupling: a passes through B's matrix, b through A's. A matrix can negate, attenuate, sharpen.", { fill: C.ink, "font-size": 16 });
  fade(pc, 0); fade(f1, 0); fade(f2, 0); fade(note, 0); fade(hi, 0);
  return { update: function (t) {
    var u = ease((t - 0.25) / 0.4);
    fade(pc, u); fade(f1, u); fade(f2, ease((t - 0.4) / 0.3)); fade(note, ease((t - 0.55) / 0.25));
    fade(hi, ease((t - 0.7) / 0.3));
  } };
});

/* Scene 3: negation with a matrix */
step("Negation: 'not' gets a matrix, and the order flips correctly", "1-D toy numbers from the site's toy example; the real model learns these in n dimensions", function (g) {
  TX(g, 40, 118, "'not' = vector +0.5 (adds a little) and matrix A = -1 (negates what it meets)", { fill: C.ink, "font-size": 17 });
  var rows = [
    { l: "not annoying   g( 0.5 + (-1)(0.2) )", v: 0.3, w: "0.3", col: C.teal },
    { l: "not awesome    g( 0.5 + (-1)(0.9) )", v: 0.0, w: "0.0", col: C.red }
  ];
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 150 + i * 62;
    TX(g, 60, y + 24, rows[i].l, { fill: C.sub, "font-size": 16 });
    bars.push(bar(g, 420, y, Math.max(480 * rows[i].v, 0.001), 32, rows[i].col));
    var lab = TX(g, 426, y + 24, rows[i].w, { fill: C.ink, "font-size": 16, "font-weight": 700 });
    fade(lab, 0);
    bars[i]._lab = lab;
  }
  var add = TX(g, 60, 300, "Additive baseline gave:  not annoying 0.0  <  not awesome 0.4   (inverted)", { fill: C.dim, "font-size": 16 });
  var good = TX(g, 60, 345, "Matrix gives:  not annoying 0.3  >  not awesome 0.0   (correct)", { fill: C.teal, "font-size": 18, "font-weight": 700 });
  var why = TX(g, 60, 400, "Why: -1 maps +0.2 to -0.2 but +0.9 to -0.9 - the gap widens and the weak word wins.", { fill: C.sub, "font-size": 15 });
  fade(add, 0); fade(good, 0); fade(why, 0);
  return { update: function (t) {
    for (var i = 0; i < bars.length; i++) {
      var u = ease((t * 3.4 - i * 0.7) / 1.2);
      bars[i].setAttribute("width", String(Math.max(480 * rows[i].v * u, 0.001)));
      bars[i]._lab.setAttribute("x", String(426 + 480 * rows[i].v * u));
      fade(bars[i]._lab, u);
    }
    fade(add, ease((t - 0.45) / 0.2)); fade(good, ease((t - 0.6) / 0.2)); fade(why, ease((t - 0.8) / 0.2));
  } };
});

/* Scene 4: recursion over the tree */
step("Recursion: the same two rules run at every node of the parse tree", "Cross-entropy is applied at every node, so each intermediate phrase must itself be meaningful", function (g) {
  TX(g, 300, 118, "\"the movie was not great\"", { fill: C.ink, "font-size": 19, "font-weight": 700 });
  function node(x, y, lab, col) {
    var c = S("circle", { cx: x, cy: y, r: 26, fill: "none", stroke: col, "stroke-width": 2 }, g);
    TX(g, x, y + 5, lab, { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    return c;
  }
  function edge(x1, y1, x2, y2) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 2 }, g);
  }
  /* edges connect the node positions below (drawn first, nodes on top) */
  edge(315, 150, 180, 230); edge(315, 150, 450, 230);
  edge(180, 230, 115, 320); edge(180, 230, 245, 320);
  edge(450, 230, 385, 320); edge(450, 230, 515, 320);
  var nodes = [
    { c: node(315, 150, "p", C.teal), e: 0 },
    { c: node(180, 230, "(p,P)", C.blue), e: 1 },
    { c: node(450, 230, "(p,P)", C.orange), e: 1 },
    { c: node(115, 320, "the", C.gray), e: 2 },
    { c: node(245, 320, "movie", C.gray), e: 2 },
    { c: node(385, 320, "was", C.gray), e: 2 },
    { c: node(515, 320, "not", C.red), e: 2 }
  ];
  var cap = TX(g, 640, 150, "bottom-up:", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  var c1 = TX(g, 640, 180, "1. leaves get learned v_w, M_w", { "font-size": 15 });
  var c2 = TX(g, 640, 208, "2. compose: p = g(W[Ba; Ab])", { "font-size": 15 });
  var c3 = TX(g, 640, 236, "3. compose matrices: P = W_M[A; B]", { "font-size": 15 });
  var c4 = TX(g, 640, 264, "4. repeat until the root", { "font-size": 15 });
  var loss = TX(g, 640, 310, "loss = sum over nodes of", { fill: C.sub, "font-size": 15 });
  var loss2 = TX(g, 640, 336, "cross-entropy(softmax(p), label)", { fill: C.teal, "font-size": 15 });
  var note = TX(g, 60, 420, "Every internal phrase gets its own vector and matrix - the model's full 'semantic space'.", { fill: C.sub, "font-size": 16 });
  [cap, c1, c2, c3, c4, loss, loss2, note].forEach(function (e) { fade(e, 0); });
  nodes.forEach(function (n) { fade(n.c, 0); });
  return { update: function (t) {
    for (var i = 0; i < nodes.length; i++) fade(nodes[i].c, ease((t * 5 - nodes[i].e * 1.2) / 0.9));
    fade(cap, ease((t - 0.15) / 0.2));
    fade(c1, ease((t - 0.25) / 0.2)); fade(c2, ease((t - 0.4) / 0.2));
    fade(c3, ease((t - 0.55) / 0.2)); fade(c4, ease((t - 0.7) / 0.2));
    fade(loss, ease((t - 0.8) / 0.2)); fade(loss2, ease((t - 0.85) / 0.2)); fade(note, ease((t - 0.9) / 0.2));
  } };
});

/* Scene 5: headline results */
step("Headline: one model, no hand-crafted features, state of the art", "All numbers from the paper (Socher et al., EMNLP 2012)", function (g) {
  TX(g, 40, 116, "MR sentiment accuracy (%)  —  2,000 test reviews", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var mr = [
    { l: "MV-RNN (this paper)", v: 79.0, col: C.teal },
    { l: "Recursive AutoEncoder", v: 77.7, col: C.gray },
    { l: "Tree-CRF", v: 77.3, col: C.gray },
    { l: "Linear MVR", v: 77.1, col: C.gray }
  ];
  var mb = [];
  for (var i = 0; i < mr.length; i++) {
    var y = 132 + i * 34;
    TX(g, 60, y + 17, mr[i].l, { fill: mr[i].col === C.teal ? C.teal : C.sub, "font-size": 14 });
    mb.push(bar(g, 300, y, 300 * (mr[i].v - 70) / 10, 20, mr[i].col));
    var t1 = TX(g, 306 + 300 * (mr[i].v - 70) / 10, y + 16, mr[i].v.toFixed(1), { fill: C.ink, "font-size": 14, "font-weight": 700 });
    mb[i]._lab = t1;
  }
  TX(g, 640, 116, "KL divergence (lower = better)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var kl = [
    { l: "MV-RNN", v: 0.091, col: C.teal },
    { l: "Linear MVR", v: 0.092, col: C.gray },
    { l: "RNN", v: 0.093, col: C.gray },
    { l: "Uniform (baseline)", v: 0.327, col: C.red }
  ];
  var kb = [];
  for (var j = 0; j < kl.length; j++) {
    var y2 = 132 + j * 34;
    TX(g, 640, y2 + 17, kl[j].l, { fill: kl[j].col === C.teal ? C.teal : (kl[j].col === C.red ? C.red : C.sub), "font-size": 14 });
    kb.push(bar(g, 800, y2, 110 * kl[j].v / 0.327, 20, kl[j].col));
    var t2 = TX(g, 806 + 110 * kl[j].v / 0.327, y2 + 16, String(kl[j].v), { fill: C.ink, "font-size": 14, "font-weight": 700 });
    kb[j]._lab = t2;
  }
  TX(g, 40, 290, "SemEval-2010 restaurant F1 (%)  —  features matter less than the model", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var se = [
    { l: "MV-RNN, no extra features", v: 79.1, col: C.blue },
    { l: "Rink & Harabagiu (long feature set)", v: 82.2, col: C.gray },
    { l: "MV-RNN + POS, WordNet, NER", v: 82.4, col: C.teal }
  ];
  var sb = [];
  for (var k = 0; k < se.length; k++) {
    var y3 = 306 + k * 34;
    TX(g, 60, y3 + 17, se[k].l, { fill: se[k].col === C.gray ? C.sub : se[k].col, "font-size": 14 });
    sb.push(bar(g, 380, y3, 520 * (se[k].v - 74) / 9, 20, se[k].col));
    var t3 = TX(g, 386 + 520 * (se[k].v - 74) / 9, y3 + 16, se[k].v.toFixed(1), { fill: C.ink, "font-size": 14, "font-weight": 700 });
    sb[k]._lab = t3;
  }
  var kick = TX(g, 40, 435, "Beats every feature-engineered baseline with NO features, then hits 82.4 SOTA with three.", { fill: C.teal, "font-size": 17, "font-weight": 700 });
  fade(kick, 0);
  /* unified animation list: {bar, lab, bx, frac, maxw, delay} */
  var anim5 = [];
  function reg(list, rows, bx, maxw, scale, off, d0) {
    for (var i = 0; i < list.length; i++) {
      anim5.push({ bar: list[i], lab: list[i]._lab, bx: bx,
        frac: (rows[i].v - off) / scale, maxw: maxw, delay: d0 + (i % 4) * 0.12 });
    }
  }
  reg(mb, mr, 300, 300, 10, 70, 0);
  reg(kb, kl, 800, 110, 0.327, 0, 0.15);
  reg(sb, se, 380, 520, 9, 74, 0.3);
  return { update: function (t) {
    for (var i = 0; i < anim5.length; i++) {
      var a = anim5[i];
      var u = ease((t * 3.2 - a.delay) / 1.1);
      var w = a.maxw * a.frac * u;
      a.bar.setAttribute("width", String(Math.max(w, 0.001)));
      a.lab.setAttribute("x", String(a.bx + 6 + w));
      fade(a.lab, u);
    }
    fade(kick, ease((t - 0.75) / 0.25));
  } };
});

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
    TX(svg, 40, 54, "MATRIX-VECTOR RECURSIVE NN", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Matrix composition lets a recursive neural net learn 'not' - and win sentiment tasks feature-free", { "font-size": 17, fill: C.sub });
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