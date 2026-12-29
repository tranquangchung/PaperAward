(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = {x: x, y: y, fill: C.sub, "font-size": 16};
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  function heading(g, str) {
    TX(g, 480, 118, str, {"font-size": 17, "font-weight": 600, "text-anchor": "middle", fill: C.ink});
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", {x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6}, g);
    var tx = TX(g, cx, cy + 1, label, {"font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
    return {el: el, tx: tx};
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6}, g);
    TX(g, x + w / 2, y + 26, title, {"font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle"});
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, fill: "none", "marker-end": "url(#pwaArr)"};
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", {x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line}, g);
    var el = S("rect", {x: x, y: y, width: 0, height: h, rx: h / 2, fill: col}, g);
    return {el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * frac)); }};
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- Scene 1: the feature-engineering bottleneck ----
  step(
    "Scene 1 - The bottleneck: hand-crafted feature templates vs one learned vector per word.",
    "Before: dozens of sparse features per decision. After: one BiLSTM vector per word.",
    function (g) {
      heading(g, "2015: the decoders were solved - the features were not");
      panel(g, 40, 140, 420, 300, "Hand-crafted features", C.red);
      var feats = ["w(i-2) = the", "dist = 3", "POS(i+1) = VBZ", "parent = fox", "bigram(brown,fox)", "label = nsubj"];
      var chipsL = [];
      for (var i = 0; i < feats.length; i++) {
        var cx = 150 + (i % 2) * 200, cy = 200 + Math.floor(i / 2) * 56;
        var ch = chip(g, cx, cy, 176, 34, feats[i], C.red, 13);
        ch.el.setAttribute("opacity", 0);
        ch.tx.setAttribute("opacity", 0);
        chipsL.push(ch);
      }
      var noteL = S("g", {opacity: 0}, g);
      TX(noteL, 250, 402, "re-engineered for every", {"font-size": 14, "text-anchor": "middle", fill: C.dim});
      TX(noteL, 250, 422, "language and treebank", {"font-size": 14, "text-anchor": "middle", fill: C.dim});

      panel(g, 500, 140, 420, 300, "Learned features", C.teal);
      var words1 = ["the", "fox", "jumped", "over", "the", "lazy", "dog"];
      var gW = S("g", {opacity: 0}, g);
      for (var j = 0; j < words1.length; j++) chip(gW, 540 + j * 56, 205, 52, 26, words1[j], C.line, 12);
      var gArr = S("g", {opacity: 0}, g);
      arrow(gArr, 708, 228, 708, 268, C.teal);
      var gV = S("g", {opacity: 0}, g);
      chip(gV, 710, 300, 330, 44, "v_i = BiLSTM(x_1..x_n, i)", C.teal, 15);
      TX(gV, 710, 348, "whole-sentence context, no fixed window", {"font-size": 13, "text-anchor": "middle", fill: C.dim});
      TX(gV, 710, 370, "trained end-to-end with the parser", {"font-size": 13, "text-anchor": "middle", fill: C.dim});

      var nL = chipsL.length;
      return {update: function (t) {
        for (var i = 0; i < nL; i++) {
          var o = seg(t, 0.04 + i * 0.05, 0.16 + i * 0.05);
          chipsL[i].el.setAttribute("opacity", o);
          chipsL[i].tx.setAttribute("opacity", o);
        }
        noteL.setAttribute("opacity", seg(t, 0.3, 0.4));
        gW.setAttribute("opacity", seg(t, 0.44, 0.6));
        gArr.setAttribute("opacity", seg(t, 0.58, 0.7));
        gV.setAttribute("opacity", seg(t, 0.66, 0.86));
      }};
    }
  );

  // ---- Scene 2: the BiLSTM feature vector ----
  step(
    "Scene 2 - A 2-layer BiLSTM turns each word into a context vector v_i.",
    "Every v_i sees the whole sentence - the parser reads only 4 vectors per move or 2 per arc.",
    function (g) {
      heading(g, "Input x_i = word + POS embeddings; output v_i = one context vector per word");
      var words = ["the", "fox", "jumped", "over", "the", "lazy", "dog"];
      var gWords = S("g", {opacity: 0}, g);
      for (var j = 0; j < 7; j++) chip(gWords, 120 + j * 120, 170, 104, 34, words[j], C.line, 15);

      var gX = S("g", {opacity: 0}, g);
      for (var j = 0; j < 7; j++) {
        arrow(gX, 120 + j * 120, 188, 120 + j * 120, 222, C.dim);
        chip(gX, 120 + j * 120, 240, 64, 26, "x_" + (j + 1), C.dim, 12);
      }

      var gF = S("g", {opacity: 0}, g);
      for (var j = 0; j < 7; j++) arrow(gF, 120 + j * 120, 254, 120 + j * 120, 288, C.dim);
      S("rect", {x: 80, y: 292, width: 800, height: 30, rx: 15, fill: "none", stroke: C.blue, "stroke-width": 1.6}, gF);
      TX(gF, 480, 308, "LSTM forward (reads left to right)", {"font-size": 13, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
      var gB = S("g", {opacity: 0}, g);
      S("rect", {x: 80, y: 334, width: 800, height: 30, rx: 15, fill: "none", stroke: C.teal, "stroke-width": 1.6}, gB);
      TX(gB, 480, 350, "LSTM backward (reads right to left)", {"font-size": 13, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});

      var gV = S("g", {opacity: 0}, g);
      for (var j = 0; j < 7; j++) arrow(gV, 120 + j * 120, 366, 120 + j * 120, 398, C.dim);
      var vchips = [];
      for (var j = 0; j < 7; j++) {
        var ch = chip(gV, 120 + j * 120, 420, 88, 34, "v_" + (j + 1), C.teal, 14);
        vchips.push(ch);
      }
      var note = TX(g, 480, 472, "2 layers, both directions: no hand-picked windows, no sparse features", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        gWords.setAttribute("opacity", seg(t, 0.05, 0.2));
        gX.setAttribute("opacity", seg(t, 0.18, 0.32));
        gF.setAttribute("opacity", seg(t, 0.3, 0.45));
        gB.setAttribute("opacity", seg(t, 0.42, 0.57));
        gV.setAttribute("opacity", seg(t, 0.58, 0.72));
        for (var j = 0; j < 7; j++) {
          var o = seg(t, 0.62 + j * 0.03, 0.74 + j * 0.03);
          vchips[j].el.setAttribute("opacity", o);
          vchips[j].tx.setAttribute("opacity", o);
        }
        note.setAttribute("opacity", seg(t, 0.86, 1));
      }};
    }
  );

  // ---- Scene 3: transition parser scoring ----
  step(
    "Scene 3 - The transition parser scores every legal move from four vectors and takes the argmax.",
    "phi(c) concatenates 4 vectors; one MLP scores all moves; the argmax is applied greedily.",
    function (g) {
      heading(g, "One configuration: stack + buffer -> one MLP -> best move");
      var gStack = S("g", {opacity: 0}, g);
      TX(gStack, 130, 145, "stack", {"font-size": 14, "text-anchor": "middle", fill: C.sub});
      var st = [["over", C.orange, 170], ["jumped", C.blue, 208], ["fox", C.teal, 246]];
      for (var i = 0; i < st.length; i++) {
        chip(gStack, 130, st[i][2], 150, 30, st[i][0], st[i][1], 14);
      }
      TX(gStack, 130, 288, "...", {"font-size": 16, "text-anchor": "middle", fill: C.dim});
      var gBuf = S("g", {opacity: 0}, g);
      TX(gBuf, 375, 145, "buffer", {"font-size": 14, "text-anchor": "middle", fill: C.sub});
      var buf = [["the", C.red, 280], ["lazy", C.line, 375], ["dog", C.line, 470], ["ROOT", C.line, 565]];
      for (var i = 0; i < buf.length; i++) chip(gBuf, buf[i][2], 170, 78, 30, buf[i][0], buf[i][1], 14);

      var gArr = S("g", {opacity: 0}, g);
      arrow(gArr, 205, 170, 272, 308, C.orange);
      arrow(gArr, 205, 208, 258, 320, C.blue);
      arrow(gArr, 205, 246, 256, 338, C.teal);
      arrow(gArr, 280, 186, 322, 292, C.red);
      var gMlp = S("g", {opacity: 0}, g);
      S("ellipse", {cx: 330, cy: 330, rx: 78, ry: 36, fill: "#131a22", stroke: C.blue, "stroke-width": 1.8}, gMlp);
      TX(gMlp, 330, 331, "MLP", {"font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
      var phiTx = TX(g, 330, 398, "phi(c) = v_over + v_jumped + v_fox + v_the", {"font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0});

      panel(g, 640, 150, 280, 240, "Transition scores", C.blue);
      var rows = [["LeftArc", 0.82, C.teal], ["RightArc", 0.31, C.blue], ["Shift", 0.55, C.blue]];
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 196 + i * 52;
        TX(g, 665, y, rows[i][0], {"font-size": 14, fill: rows[i][2] === C.teal ? C.ink : C.sub});
        var v = TX(g, 895, y, rows[i][1].toFixed(2), {"font-size": 14, fill: C.ink, "text-anchor": "end", opacity: 0});
        vals.push(v);
        var bar = hbar(g, 665, y + 10, 230, 10, rows[i][2]);
        bar.el.setAttribute("opacity", 0);
        bars.push(bar);
      }
      var hi = S("rect", {x: 652, y: 178, width: 256, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.8, opacity: 0}, g);

      return {update: function (t) {
        gStack.setAttribute("opacity", seg(t, 0.05, 0.2));
        gBuf.setAttribute("opacity", seg(t, 0.12, 0.27));
        gArr.setAttribute("opacity", seg(t, 0.3, 0.45));
        gMlp.setAttribute("opacity", seg(t, 0.42, 0.55));
        phiTx.setAttribute("opacity", seg(t, 0.5, 0.62));
        for (var i = 0; i < 3; i++) {
          var o = seg(t, 0.6 + i * 0.07, 0.72 + i * 0.07);
          bars[i].el.setAttribute("opacity", o);
          vals[i].setAttribute("opacity", o);
          bars[i].set(rows[i][1] * seg(t, 0.6 + i * 0.07, 0.78 + i * 0.07));
        }
        hi.setAttribute("opacity", seg(t, 0.86, 0.96));
      }};
    }
  );

  // ---- Scene 4: graph parser ----
  step(
    "Scene 4 - The graph parser scores each arc from 2 vectors; shared weights make n-squared scoring cheap.",
    "Shared arc weights turn n^2 matrix-vector products into 2n matvecs plus n^2 additions.",
    function (g) {
      heading(g, "Graph parser: score every arc with 2 vectors, decode with Eisner");
      var words = ["the", "fox", "jumped", "over", "the", "lazy", "dog"];
      var gWords = S("g", {opacity: 0}, g);
      for (var j = 0; j < 7; j++) chip(gWords, 120 + j * 120, 280, 104, 34, words[j], C.line, 15);

      var arcs = [
        ["det", 240, 120, 180, 218, "det"],
        ["nsubj", 360, 240, 300, 218, "nsubj"],
        ["prep", 360, 480, 420, 218, "prep"],
        ["pobj", 480, 840, 660, 210, "pobj"],
        ["amod", 840, 720, 780, 218, "amod"]
      ];
      var gArcs = S("g", {opacity: 0}, g);
      for (var i = 0; i < arcs.length; i++) {
        var a = arcs[i];
        S("path", {d: "M" + a[1] + " 263 Q" + a[3] + " " + a[4] + " " + a[2] + " 263", fill: "none", stroke: C.teal, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, gArcs);
        TX(gArcs, a[3], a[4] - 4, a[0], {"font-size": 12, "text-anchor": "middle", fill: C.sub});
      }
      var gRoot = S("g", {opacity: 0}, g);
      TX(gRoot, 360, 330, "ROOT", {"font-size": 13, "text-anchor": "middle", fill: C.orange});
      arrow(gRoot, 360, 320, 360, 299, C.orange, true);

      panel(g, 60, 370, 400, 110, "Arc score", C.teal);
      var gPanel = S("g", {opacity: 0}, g);
      chip(gPanel, 150, 428, 80, 30, "v_h", C.teal, 14);
      chip(gPanel, 245, 428, 80, 30, "v_m", C.orange, 14);
      arrow(gPanel, 290, 428, 320, 428, C.dim);
      chip(gPanel, 385, 428, 110, 34, "MLP", C.blue, 14);
      TX(gPanel, 260, 464, "score(h,m) = MLP(v_h + v_m)", {"font-size": 13, "text-anchor": "middle", fill: C.sub});

      var gSpeed = S("g", {opacity: 0}, g);
      TX(gSpeed, 520, 395, "shared MLP weights across all n^2 arcs:", {"font-size": 14, fill: C.sub});
      TX(gSpeed, 520, 420, "W * (v_h + v_m) = W1*v_h + W2*v_m", {"font-size": 14, fill: C.ink});
      TX(gSpeed, 520, 445, "n^2 matvecs -> 2n matvecs + n^2 additions", {"font-size": 13, fill: C.dim});

      return {update: function (t) {
        gWords.setAttribute("opacity", seg(t, 0.05, 0.2));
        gArcs.setAttribute("opacity", seg(t, 0.2, 0.55));
        gRoot.setAttribute("opacity", seg(t, 0.5, 0.62));
        gPanel.setAttribute("opacity", seg(t, 0.62, 0.78));
        gSpeed.setAttribute("opacity", seg(t, 0.8, 0.95));
      }};
    }
  );

  // ---- Scene 5: training + results ----
  step(
    "Scene 5 - Loss-augmented hinge training end-to-end; results match feature-based state of the art.",
    "Loss-augmented hinge training + 4 vectors = parity with hand-engineered SOTA on PTB.",
    function (g) {
      heading(g, "Structured training closes the loop - and the numbers follow");

      panel(g, 40, 130, 430, 250, "Structured hinge training", C.orange);
      var gLeft = S("g", {opacity: 0}, g);
      chip(gLeft, 150, 195, 150, 32, "gold tree T*", C.teal, 14);
      chip(gLeft, 350, 195, 160, 32, "best-wrong tree", C.red, 14);
      TX(gLeft, 350, 224, "(loss-augmented)", {"font-size": 11, "text-anchor": "middle", fill: C.dim});
      arrow(gLeft, 150, 212, 215, 266, C.dim);
      arrow(gLeft, 350, 212, 290, 266, C.dim);
      chip(gLeft, 255, 285, 170, 34, "hinge margin", C.orange, 14);
      arrow(gLeft, 255, 302, 255, 328, C.dim);
      TX(gLeft, 255, 352, "gradients: MLP -> BiLSTM -> embeddings", {"font-size": 13, "text-anchor": "middle", fill: C.sub});

      panel(g, 500, 130, 420, 250, "English UAS (PTB test)", C.teal);
      var gRight = S("g", {opacity: 0}, g);
      var rows = [
        ["This work - graph (no emb.)", 93.1, C.teal],
        ["This work - transition + emb.", 93.6, C.teal],
        ["Dyer et al. 2015 (emb.)", 93.1, C.blue],
        ["Weiss et al. 2015 (beam)", 94.0, C.orange]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 190 + i * 46;
        TX(gRight, 525, y, rows[i][0], {"font-size": 13, fill: C.sub});
        TX(gRight, 895, y, rows[i][1].toFixed(1), {"font-size": 13, fill: C.ink, "text-anchor": "end"});
        var bar = hbar(gRight, 525, y + 8, 280, 10, rows[i][2]);
        bar.el.setAttribute("opacity", 0);
        rows[i].bar = bar;
      }
      var note = TX(g, 480, 432, "93.1 UAS with no external embeddings - parity with the best feature-based parsers of 2016", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        gLeft.setAttribute("opacity", seg(t, 0.05, 0.5));
        gRight.setAttribute("opacity", seg(t, 0.45, 0.75));
        for (var i = 0; i < rows.length; i++) {
          var f = (rows[i][1] - 88) / 6.5;
          rows[i].bar.el.setAttribute("opacity", seg(t, 0.5 + i * 0.07, 0.6 + i * 0.07));
          rows[i].bar.set(f * seg(t, 0.5 + i * 0.07, 0.66 + i * 0.07));
        }
        note.setAttribute("opacity", seg(t, 0.86, 1));
      }};
    }
  );

  // ---- Mount ----
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }

    el.style.cssText = "background:#0e1217;border:1px solid #27313d;border-radius:14px;padding:10px 10px 6px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";

    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.display = "block";
    el.appendChild(svg);

    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);

    TX(svg, 40, 54, "Chen & Manning 2016 - BiLSTM Dependency Parsing", {"font-size": 30, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "One learned vector per word powers both a transition parser and a graph parser", {"font-size": 17, fill: C.sub});
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
    var footerTx = TX(svg, 40, 522, "", {"font-size": 16, fill: C.dim});

    var scenes = STEPS.map(function (st) {
      var g = S("g", {display: "none"}, svg);
      st._api = st.build(g);
      return {g: g, st: st};
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:6px}" +
      ".pwa-ctl button{width:44px;height:44px;border-radius:10px;border:1px solid #27313d;background:#131a22;color:#eef3f8;font-size:16px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6 !important;color:#fff !important;border-color:#3b82f6 !important;width:74px !important;font-weight:600}" +
      ".pwa-play{background:#2dd4bf !important;color:#04231c !important;border-color:#2dd4bf !important;font-weight:700}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0}";
    el.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);

    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      if (cls) b.className = cls;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("< Prev", "pwa-nav", function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var bPlay = btn("Pause", "pwa-play", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });
    var bNext = btn("Next >", "pwa-nav", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f;white-space:nowrap;margin-left:auto";
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;

    try {
      var q = new URLSearchParams(window.location.search);
      var s = parseInt(q.get("step"), 10);
      if (s >= 1 && s <= scenes.length) { idx = s - 1; t = 1; playing = false; }
    } catch (e) {}

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      var st = scenes[idx].st;
      st._api.update(Math.max(0, Math.min(1, t)));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? "14" : "16");
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
        render();
      }
      raf = requestAnimationFrame(tick);
    }

    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }

    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = { mount: mount };
})();