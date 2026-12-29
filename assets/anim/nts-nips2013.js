/* NTN (NIPS 2013, papers.nips.cc) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nts-nips2013.js"></script>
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
  /* ============ scene 1 — the task: complete the knowledge base ============ */
  step("A knowledge base stores facts (e1, R, e2); the NTN predicts which missing triplets are true, using only recorded facts.",
    "Entities become averages of their word vectors, so 'Bengal tiger' borrows strength from 'cat' and 'dog' facts.",
    function (g) {
      TX(g, 60, 122, "Predict missing facts from the facts you have", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 60, 150, 220, 100, C.blue, "Knowledge Base");
      TX(g, 170, 272, "112,581 train triplets", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      box(g, 60, 290, 220, 70, C.orange, "e1, e2 word vectors");
      arrow(g, 290, 200, 380, 200, C.teal);
      arrow(g, 290, 325, 380, 240, C.teal);
      box(g, 390, 170, 190, 80, C.violet, "NTN scorer  g(e1,R,e2)");
      arrow(g, 590, 210, 670, 210, C.teal);
      box(g, 680, 150, 220, 60, C.teal, "query triplet");
      TX(g, 790, 232, "(Bengal tiger, has part, tail)", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 790, 254, "? true or not", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      TX(g, 60, 380, "One relation R owns one tensor; every triplet of R is scored by the same scorer.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "Test negatives are hard swaps inside the answer set, not obvious fakes.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "train triplets" },
        { x: 480, c: C.violet, label: "entities" },
        { x: 720, c: C.red, label: "relations" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(112581 * e).toLocaleString("en-US"), Math.round(38696 * e).toLocaleString("en-US"), String(Math.round(11 * e))]);
        }
      };
    });

  /* ============ scene 2 — bilinear tensor slices ============ */
  step("The relation tensor W_R has k = 4 slices; each slice multiplies the two entity vectors: h_i = e1^T W[i] e2.",
    "Multiplicative interaction is the point: a distance or single-layer model never lets e1 and e2 touch.",
    function (g) {
      TX(g, 60, 122, "Each slice is a bilinear expert", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 120, 150, 150, 56, C.blue, "e1  (Bengal tiger)");
      box(g, 690, 150, 150, 56, C.blue, "e2  (tail)");
      var sl = [];
      for (var i = 0; i < 4; i++) {
        sl.push(box(g, 150 + i * 180, 250, 130, 70, C.violet, "slice " + (i + 1)));
        arrow(g, 195, 210, 195 + i * 180, 246, C.dim);
        arrow(g, 765, 210, 235 + i * 180, 246, C.dim);
        TX(g, 215 + i * 180, 344, "h" + (i + 1) + " = e1^T W[" + (i + 1) + "] e2", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      }
      TX(g, 60, 380, "Slice 1 may learn 'animal parts', slice 2 'vehicle parts' - the readout decides who to trust.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "Bilinear model = the special case k = 1, V = 0, b = 0, identity activation.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var on = t > (i + 0.15) / 4;
            sl[i].setAttribute("stroke-width", on ? 3.2 : 1.6);
            sl[i].setAttribute("fill", on ? "#241a30" : "#141b23");
          }
        }
      };
    });

  /* ============ scene 3 — readout to one score ============ */
  step("The k slice outputs plus a linear term go through tanh, and u_R reads them out as one scalar confidence.",
    "g = u_R^T tanh( e1^T W[1:k] e2 + V[e1;e2] + b ): interaction terms and main effects in one layer.",
    function (g) {
      TX(g, 60, 122, "From k experts to one number", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 60, 160, 170, 90, C.violet, "k slices  h_1..h_k");
      box(g, 60, 270, 170, 60, C.blue, "V[e1;e2] + b");
      arrow(g, 240, 205, 300, 205, C.teal);
      arrow(g, 240, 300, 300, 225, C.teal);
      box(g, 310, 180, 110, 70, C.orange, "tanh");
      arrow(g, 430, 215, 490, 215, C.teal);
      box(g, 500, 180, 110, 70, C.blue, "u_R^T");
      arrow(g, 620, 215, 680, 215, C.teal);
      box(g, 690, 170, 150, 90, C.teal, "g(e1,R,e2)");
      var bar = S("rect", { x: 700, y: 330, width: 130, height: 10, fill: C.teal, rx: 3 }, g);
      TX(g, 765, 360, "score grows with t", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 60, 380, "Higher g means the pair fits the relation; a per-relation threshold T_R turns g into yes/no.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "Trained by ranking true triplets above corrupted ones by a margin of 1.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bar.setAttribute("width", String(10 + 120 * e));
        }
      };
    });
  /* ============ scene 4 — margin training against corruptions ============ */
  step("Training is contrastive: each true triplet must outscore C corrupted triplets by a margin of 1, plus L2.",
    "Minibatched L-BFGS for 500 iterations; the tensor gradient is u_j f'(z_j) e1 e2^T per slice j.",
    function (g) {
      TX(g, 60, 122, "Rank true facts above fakes", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var bt = box(g, 80, 150, 240, 60, C.teal, "true:  (cat, has part, tail)");
      var bc = box(g, 80, 240, 240, 60, C.red, "corrupt:  (cat, has part, eye)");
      TX(g, 200, 322, "swap one entity at random", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      arrow(g, 340, 180, 410, 180, C.teal);
      arrow(g, 340, 270, 410, 200, C.red);
      box(g, 420, 150, 200, 80, C.violet, "g(true) - g(corrupt)");
      TX(g, 520, 252, ">= 1  or pay hinge loss", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      arrow(g, 630, 190, 680, 190, C.teal);
      box(g, 690, 150, 190, 80, C.blue, "L-BFGS, 500 iters");
      TX(g, 60, 380, "J = sum over triplets and corruptions of max(0, 1 - g(true) + g(corrupt)) + lambda ||Omega||^2.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "lambda = 0.0001; AdaGrad performed slightly worse than L-BFGS here.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var on = t > 0.35;
          bt.setAttribute("stroke-width", on ? 3.2 : 1.6);
          bc.setAttribute("stroke-width", on ? 3.2 : 1.6);
        }
      };
    });

  /* ============ scene 5 — model comparison ============ */
  step("Every weaker interaction scheme loses: average accuracy runs 64.7 (distance) to 88.1 (NTN).",
    "Table 2, %, WordNet / Freebase: distance 68.3/61.0, Hadamard 80.0/68.8, single layer 76.0/85.3, bilinear 84.1/87.7, NTN 86.2/90.0.",
    function (g) {
      TX(g, 60, 122, "Average accuracy by scoring model", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var names = ["Distance", "Hadamard", "SingleLayer", "Bilinear", "NTN"];
      var accs = [64.7, 74.4, 80.7, 85.9, 88.1];
      var cols = [C.dim, C.orange, C.blue, C.violet, C.teal];
      var base = 370;
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var x = 110 + i * 160;
        var h = (accs[i] - 55) * 4.2;
        bars.push(S("rect", { x: x, y: base - h, width: 90, height: h, fill: cols[i], rx: 4 }, g));
        TX(g, x + 45, base - h - 10, String(accs[i]), { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(g, x + 45, base + 22, names[i], { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      }
      S("line", { x1: 90, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 432, "NTN is >= 2 points over bilinear and 4 over single layer on both datasets.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 5; i++) {
            var h = (accs[i] - 55) * 4.2 * Math.min(1, e * 5 - i * 0.6);
            if (h < 0) h = 0;
            bars[i].setAttribute("height", String(h));
            bars[i].setAttribute("y", String(base - h));
          }
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: 86.2% on WordNet and 90.0% on Freebase relation classification, with word-vector entities.",
    "Even with randomly initialized word vectors the NTN reaches 84.7 / 88.9 - reasoning without external text.",
    function (g) {
      TX(g, 60, 122, "Reasoning over the database alone", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 80, 150, 250, 70, C.blue, "Florence + historian (train)");
      box(g, 80, 240, 250, 70, C.teal, "male + Italy (inferred)");
      arrow(g, 340, 185, 430, 250, C.red);
      TX(g, 470, 175, "multi-hop at inference:", { "font-size": 15, fill: C.sub });
      TX(g, 470, 197, "Florence is in Italy;", { "font-size": 15, fill: C.sub });
      TX(g, 470, 219, "Francesco is a male Italian name.", { "font-size": 15, fill: C.sub });
      TX(g, 470, 250, "Word vectors bridge the two facts -", { "font-size": 15, fill: C.dim });
      TX(g, 470, 272, "no external corpus consulted at test time.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "WordNet accuracy" },
        { x: 480, c: C.blue, label: "Freebase accuracy" },
        { x: 720, c: C.violet, label: "tensor slices" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([(86.2 * e).toFixed(1) + "%", (90.0 * e).toFixed(1) + "%", String(Math.round(4 * e))]);
        }
      };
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
    TX(svg, 40, 54, "NTN: tensors reason over knowledge bases", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "k bilinear slices score relation triplets: 86.2% WordNet, 90.0% Freebase.",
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
