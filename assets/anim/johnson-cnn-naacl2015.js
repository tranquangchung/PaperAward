/* Johnson & Zhang CNN (arXiv 1412.1058, NAACL 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/johnson-cnn-naacl2015.js"></script>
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
  /* ---------- scene 1: bow loses word order ---------- */
  step("Bag-of-words keeps which words appear and deletes the order they appear in.", "Johnson & Zhang (arXiv 1412.1058, NAACL 2015)", function (g) {
    var s1 = S("g", {}, g), s2 = S("g", {}, g), ar = S("g", {}, g), bag = S("g", {}, g);
    var words1 = ["I", "love", "it"], words2 = ["it", "love", "I"], i;
    function chip(parent, x, y, w, label, col) {
      var r = S("rect", { x: x, y: y, width: w, height: 40, rx: 7, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, parent);
      TX(parent, x + w / 2, y + 26, label, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      return r;
    }
    for (i = 0; i < 3; i++) {
      chip(s1, 90 + i * 110, 140, 96, words1[i], C.teal);
      chip(s2, 90 + i * 110, 216, 96, words2[i], C.blue);
      TX(s1, 90 + i * 110 + 48, 128, String(i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(s2, 90 + i * 110 + 48, 204, String(i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    TX(s1, 470, 166, "\u201cI love it\u201d", { "font-size": 15, fill: C.sub });
    TX(s2, 470, 242, "\u201cit love I\u201d", { "font-size": 15, fill: C.sub });
    arrow(ar, 600, 160, 680, 210, C.dim);
    arrow(ar, 600, 236, 680, 222, C.dim);
    chip(bag, 690, 180, 210, "{ I:1, it:1, love:1 }", C.orange);
    TX(bag, 795, 252, "identical for both sentences", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 90, 320, "bow1: one |V|-dim count vector; bow3: triples of words.", { "font-size": 16, fill: C.ink });
    TX(g, 90, 350, "n-gram fixes explode: features grow with the square or cube of vocabulary size.", { "font-size": 15, fill: C.sub });
    TX(g, 90, 380, "This paper: skip pre-trained vectors and n-grams, feed one-hot word pixels to a CNN.", { "font-size": 15, fill: C.teal });
    return { update: function (t) {
      s1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      s2.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
      ar.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
      bag.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)));
    } };
  });

  /* ---------- scene 2: seq-CNN over one-hot pixels ---------- */
  step("seq-CNN slides stride-1 filters over regions of consecutive one-hot word vectors.", "region dim = p|V| \u2014 exact word order preserved", function (g) {
    var cols = S("g", {}, g), win = S("g", {}, g), right = S("g", {}, g), i, j;
    var nWords = 7, x0 = 70, pitch = 62, chH = 22, chW = 26, y0 = 130;
    var filled = [2, 5, 1, 4, 0, 3, 6];
    for (i = 0; i < nWords; i++) {
      S("rect", { x: x0 + i * pitch, y: y0 - 22, width: chW, height: 14, rx: 3, fill: "#141b23", stroke: C.line }, cols);
      TX(cols, x0 + i * pitch + chW / 2, y0 - 12, "w" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      for (j = 0; j < 5; j++) {
        S("rect", { x: x0 + i * pitch, y: y0 + j * chH, width: chW, height: chH - 3, rx: 3,
          fill: filled[i] === j ? C.teal : "#141b23", stroke: filled[i] === j ? C.teal : C.line, "stroke-width": 1.2 }, cols);
      }
    }
    TX(cols, x0, y0 + 5 * chH + 66, "one-hot pixels", { "font-size": 13, fill: C.sub });
    var W = chW * 3 + pitch;
    S("rect", { x: x0, y: y0 - 4, width: W, height: 5 * chH + 8, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2.2 }, win);
    TX(win, x0 + W / 2, y0 + 5 * chH + 46, "region of p = 3 words", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    box(right, 640, 140, 260, 70, C.blue, "r\u2113(x)  =  p|V| dims", 16);
    arrow(right, 560, 180, 630, 178, C.dim);
    box(right, 640, 240, 260, 60, C.teal, "unit = \u03c3(W\u00b7r\u2113(x) + b)", 16);
    arrow(right, 770, 212, 770, 236, C.dim);
    var bars = S("g", {}, right), rects = [], k;
    for (k = 0; k < 5; k++) {
      rects.push(S("rect", { x: 660 + k * 46, y: 400, width: 30, height: 0, rx: 3, fill: C.violet }, bars));
    }
    TX(right, 770, 434, "1000 rectifier units per layer", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var hs = [18, 64, 40, 8, 30];
    return { update: function (t) {
      var slide = ease(clamp(t * 2 - 0.4, 0, 1)) * (nWords - 3) * pitch;
      win.setAttribute("transform", "translate(" + slide + ",0)");
      for (k = 0; k < 5; k++) {
        var hh = hs[k] * ease(clamp(t * 3 - 1.2 - k * 0.15, 0, 1));
        rects[k].setAttribute("height", hh);
        rects[k].setAttribute("y", 400 - hh);
      }
    } };
  });

  /* ---------- scene 3: bow-CNN bag conversion ---------- */
  step("bow-CNN collapses each region to a bag-of-words vector, cutting region dim from p|V| to |V|.", "the price: word order inside the region is forgotten", function (g) {
    var left = S("g", {}, g), mid = S("g", {}, g), right = S("g", {}, g), i;
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 42, rx: 7, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, parent);
      TX(parent, x + w / 2, y + 27, label, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    S("rect", { x: 80, y: 130, width: 240, height: 90, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, left);
    chip(left, 96, 152, 96, "I", C.teal);
    chip(left, 208, 152, 96, "love", C.teal);
    TX(left, 200, 250, "region: \u201cI love\u201d", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(left, 200, 280, "seq-CNN keeps it: 2|V| dims", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    arrow(mid, 350, 176, 470, 176, C.violet);
    TX(mid, 410, 160, "bag-convert", { "font-size": 14, fill: C.violet, "text-anchor": "middle" });
    var cells = ["0", "0", "1", "0", "1"];
    var vlbl = ["don't", "hate", "I", "it", "love"];
    var rects = [];
    for (i = 0; i < 5; i++) {
      var on = cells[i] === "1";
      rects.push(S("rect", { x: 500 + i * 80, y: 150, width: 68, height: 52, rx: 6,
        fill: on ? "#1d3a30" : "#141b23", stroke: on ? C.teal : C.line, "stroke-width": 1.6 }, right));
      TX(right, 500 + i * 80 + 34, 183, cells[i], { "font-size": 18, fill: on ? C.teal : C.dim, "text-anchor": "middle", "font-weight": 700 });
      TX(right, 500 + i * 80 + 34, 226, vlbl[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    TX(right, 700, 260, "bow vector: |V| dims, vocabulary marked", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 90, 340, "Vocab capped at 30K words; a region of 3 words would be 90K dims in seq-CNN.", { "font-size": 15, fill: C.ink });
    TX(g, 90, 370, "bow-CNN keeps the same model at |V| dims per region \u2014 that is why big vocabularies are trainable.", { "font-size": 15, fill: C.sub });
    TX(g, 90, 400, "RCV1 topic setup: region 20, variable stride, average pooling \u2014 bags fit best there.", { "font-size": 15, fill: C.teal });
    return { update: function (t) {
      left.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      mid.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
      for (i = 0; i < 5; i++) rects[i].setAttribute("opacity", ease(clamp(t * 3 - 1 - i * 0.2, 0, 1)));
    } };
  });
  /* ---------- scene 4: dynamic pooling ---------- */
  step("Dynamic pooling fixes the number of units and sizes each pooling window per document.", "short and long documents yield the same fixed-size feature vector", function (g) {
    var rows = S("g", {}, g), out = S("g", {}, g), i;
    function docRow(y, n, col) {
      var pitch = 52, chW = 40;
      for (i = 0; i < n; i++) {
        S("rect", { x: 90 + i * pitch, y: y, width: chW, height: 34, rx: 4, fill: "#141b23", stroke: col, "stroke-width": 1.4 }, rows);
      }
      S("rect", { x: 84, y: y - 6, width: n * pitch - 6, height: 46, rx: 7, fill: "none", stroke: C.orange, "stroke-width": 2 }, rows);
      TX(rows, 84 + (n * pitch - 6) / 2, y + 60, n + " words, window covers all", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      arrow(rows, 90 + n * pitch + 6, y + 17, 560, y + 17, C.dim);
    }
    docRow(140, 5, C.teal);
    docRow(250, 8, C.blue);
    for (i = 0; i < 4; i++) {
      S("rect", { x: 600, y: 150 + i * 44, width: 130, height: 32, rx: 6, fill: "#1d3a30", stroke: C.teal, "stroke-width": 1.5 }, out);
      TX(out, 665, 150 + i * 44 + 22, "unit " + (i + 1), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    }
    arrow(out, 740, 215, 800, 215, C.dim);
    TX(out, 850, 200, "fixed 4 units", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(out, 850, 226, "for any length", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 90, 380, "Pooling region size depends on the document; the unit count never does.", { "font-size": 15, fill: C.ink });
    TX(g, 90, 410, "Sentiment configs use small fixed regions; RCV1 uses variable stride \u2265 2 with 10 average-pool units.", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      rows.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      out.setAttribute("opacity", ease(clamp(t * 3 - 1, 0, 1)));
    } };
  });

  /* ---------- scene 5: parallel layers stack up ---------- */
  step("seq2-bow-CNN runs two region sizes in parallel and adds a whole-document bag-of-words layer.", "IMDB error: 8.39 \u2192 8.04 \u2192 7.67 as layers are added", function (g) {
    var i, flow = S("g", {}, g);
    box(flow, 60, 200, 130, 56, C.blue, "document", 15);
    arrow(flow, 200, 214, 262, 172, C.dim);
    arrow(flow, 200, 242, 262, 284, C.dim);
    box(flow, 270, 140, 190, 62, C.teal, "conv+pool region 2", 14);
    box(flow, 270, 254, 190, 62, C.teal, "conv+pool region 3", 14);
    TX(flow, 365, 132, "1000 units", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(flow, 365, 336, "1000 units", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(flow, 470, 172, 532, 214, C.dim);
    arrow(flow, 470, 284, 532, 242, C.dim);
    box(flow, 540, 196, 110, 62, C.violet, "concat", 14);
    arrow(flow, 660, 227, 722, 227, C.dim);
    box(flow, 730, 190, 190, 74, C.orange, "doc bow3 layer", 15);
    TX(flow, 825, 286, "20 neurons, whole doc", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var chain = ["seq-CNN 8.39", "seq2-CNN 8.04", "seq2-bow 7.67"], nodes = [];
    for (i = 0; i < 3; i++) {
      nodes.push(box(g, 130 + i * 290, 380, 220, 46, i === 2 ? C.teal : C.line, chain[i], 15));
      if (i < 2) arrow(g, 355 + i * 290, 403, 415 + i * 290, 403, C.dim);
    }
    TX(g, 480, 458, "Table 2, IMDB test error (%)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return { update: function (t) {
      flow.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      for (i = 0; i < 3; i++) nodes[i].setAttribute("opacity", ease(clamp(t * 3 - 1 - i * 0.5, 0, 1)));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("One-hot CNNs beat every bag-of-n-gram baseline on IMDB, Elec, and RCV1.", "Table 2 \u00b7 seq2-bow-CNN (sentiment) and bow-CNN (topic)", function (g) {
    var top = S("g", {}, g);
    TX(top, 480, 150, "25K training samples, vocabulary capped at 30K", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
    TX(top, 480, 186, "no pre-trained word vectors \u2014 filters learn the embeddings from scratch", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(top, 480, 240, "bow-CNN also tops RCV1 multi-label topic classification:", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    box(top, 250, 262, 200, 54, C.line, "best SVM  81.6 / 60.7", 15);
    box(top, 510, 262, 200, 54, C.teal, "bow-CNN  84.0 / 64.8", 15);
    TX(top, 480, 345, "micro-F / macro-F (Table 4)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var ctr = makeCounters(g, [
      { x: 150, c: C.teal, label: "IMDB error %" },
      { x: 380, c: C.blue, label: "Elec error %" },
      { x: 610, c: C.violet, label: "RCV1 micro-F" },
      { x: 840, c: C.orange, label: "vocab cap" }
    ]);
    return { update: function (t) {
      top.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)));
      var v = ease(clamp(t * 2.5 - 0.8, 0, 1));
      ctr.hide(v);
      ctr.set([String((7.67 * v).toFixed(2)), String((7.14 * v).toFixed(2)), String((84.0 * v).toFixed(1)), v > 0.99 ? "30K" : String(Math.round(30000 * v))]);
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
    TX(svg, 40, 54, "One-hot CNNs read text like images", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One-hot word pixels go straight into CNNs; a bag-of-words twist keeps 30K vocabularies trainable.",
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