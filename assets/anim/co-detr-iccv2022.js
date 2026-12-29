(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* Scene 1 - the problem: one-to-one matching starves the encoder */
  step("DETR matches each ground-truth box to exactly one query - so the shared encoder sees gradients from only ~88 boxes per image.", "DETR: end-to-end, NMS-free, but slow to converge", function (g) {
    var img = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 150, width: 240, height: 180, rx: 8, fill: "#16324f", stroke: C.line }, img);
    S("rect", { x: 60, y: 260, width: 240, height: 70, rx: 8, fill: "#1d4032" }, img);
    S("circle", { cx: 120, cy: 200, r: 18, fill: C.orange }, img);
    var b1 = S("rect", { x: 95, y: 175, width: 60, height: 70, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, img);
    var b2 = S("rect", { x: 200, y: 215, width: 70, height: 60, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, img);
    TX(img, 180, 360, "COCO image: ~88 boxes", { "text-anchor": "middle", "font-size": 15, fill: C.sub });

    var mid = S("g", { opacity: 0 }, g);
    S("rect", { x: 380, y: 170, width: 180, height: 140, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, mid);
    TX(mid, 470, 205, "Transformer", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    TX(mid, 470, 230, "encoder", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    TX(mid, 470, 262, "shared features", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    S("line", { x1: 300, y1: 240, x2: 374, y2: 240, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, mid);

    var qs = S("g", { opacity: 0 }, g);
    var qcols = [C.teal, C.purple];
    var names = ["query 42", "query 137"];
    for (var i = 0; i < 2; i++) {
      S("rect", { x: 640, y: 185 + i * 60, width: 130, height: 36, rx: 6, fill: "#131a22", stroke: qcols[i], "stroke-width": 2 }, qs);
      TX(qs, 705, 208 + i * 60, names[i], { "text-anchor": "middle", "font-size": 14, fill: qcols[i] });
    }
    S("line", { x1: 560, y1: 220, x2: 634, y2: 205, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, qs);
    S("line", { x1: 560, y1: 260, x2: 634, y2: 265, stroke: C.purple, "stroke-width": 2, "marker-end": "url(#arrP)" }, qs);
    TX(qs, 705, 320, "300 queries,", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    TX(qs, 705, 340, "Hungarian 1-to-1", { "text-anchor": "middle", "font-size": 14, fill: C.dim });

    var warn = S("g", { opacity: 0 }, g);
    TX(warn, 100, 420, "Only one query per box gets a gradient:", { "font-size": 17, fill: C.ink, "font-weight": 700 });
    TX(warn, 100, 448, "encoder features stay weak - Deformable-DETR converges slowly", { "font-size": 15, fill: C.red });
    return { update: function (t) {
      img.setAttribute("opacity", ease(t * 3));
      mid.setAttribute("opacity", ease(t * 3 - 0.6));
      qs.setAttribute("opacity", ease(t * 3 - 1.1));
      warn.setAttribute("opacity", ease(t * 2 - 1.4));
    } };
  });

  /* Scene 2 - the fix: auxiliary one-to-many heads on the shared encoder */
  step("Attach several one-to-many heads to the same encoder. Each head assigns labels its own way - ATSS, Faster R-CNN, RetinaNet...", "Auxiliary heads supervise the encoder densely; they are deleted at inference", function (g) {
    var pipe = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 235, width: 130, height: 60, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, pipe);
    TX(pipe, 135, 271, "Backbone", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
    S("line", { x1: 200, y1: 265, x2: 244, y2: 265, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, pipe);
    S("rect", { x: 250, y: 235, width: 140, height: 60, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, pipe);
    TX(pipe, 320, 262, "Encoder", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(pipe, 320, 283, "(shared)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    S("rect", { x: 250, y: 165, width: 140, height: 44, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, pipe);
    TX(pipe, 320, 192, "1-to-1 decoder", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    S("line", { x1: 320, y1: 235, x2: 320, y2: 213, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, pipe);
    return { update: function (t) { pipe.setAttribute("opacity", ease(t * 3)); } };
  });

  step("An adapter builds a feature pyramid; each auxiliary head sees it and predicts with classic one-to-many assignment (many positives per box).", "Six heads tested - diverse heads beat six copies of one head", function (g) {
    var heads = ["ATSS", "Faster R-CNN", "RetinaNet", "FCOS", "Deformable", "DINO"];
    var colr = [C.teal, C.blue, C.purple, C.orange, C.red, C.sub];
    var base = S("g", { opacity: 0 }, g);
    S("rect", { x: 430, y: 250, width: 110, height: 40, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, base);
    TX(base, 485, 275, "adapter", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    S("line", { x1: 390, y1: 265, x2: 424, y2: 270, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, base);
    var hs = S("g", { opacity: 0 }, g);
    for (var i = 0; i < heads.length; i++) {
      var y = 130 + i * 58;
      S("line", { x1: 540, y1: 270, x2: 594, y2: y + 20, stroke: colr[i], "stroke-width": 1.6, opacity: 0.8 }, hs);
      S("rect", { x: 600, y: y, width: 190, height: 40, rx: 8, fill: "#131a22", stroke: colr[i], "stroke-width": 2 }, hs);
      TX(hs, 695, y + 25, "head: " + heads[i], { "text-anchor": "middle", "font-size": 14, fill: colr[i] });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 90, 400, "one-to-many: each box gets", { "font-size": 14, fill: C.dim });
    TX(note, 90, 422, "many positive predictions", { "font-size": 14, fill: C.dim });
    TX(note, 90, 452, "heads are training-only:", { "font-size": 15, "font-weight": 800, fill: C.red });
    TX(note, 90, 474, "deleted at inference", { "font-size": 14, fill: C.dim });
    return { update: function (t) {
      base.setAttribute("opacity", ease(t * 3));
      hs.setAttribute("opacity", ease(t * 2 - 0.5));
      note.setAttribute("opacity", ease(t * 2 - 1.2));
    } };
  });

  /* Scene 3 - customized positive queries feed the real decoder */
  step("The auxiliary heads' confident boxes become extra decoder queries: content = box embedding + encoder features sampled at those coordinates.", "Eq. 4: Q = Linear(PE(B)) + Linear(E(F, coords))", function (g) {
    var a = S("g", { opacity: 0 }, g);
    S("rect", { x: 80, y: 150, width: 200, height: 90, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, a);
    TX(a, 180, 182, "aux head boxes", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 700 });
    TX(a, 180, 208, "positives  B\u1D56\u1D52\u02E2", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    var b = S("g", { opacity: 0 }, g);
    S("rect", { x: 80, y: 290, width: 200, height: 90, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, b);
    TX(b, 180, 322, "encoder features", { "text-anchor": "middle", "font-size": 15, fill: C.blue, "font-weight": 700 });
    TX(b, 180, 348, "sampled at those coords", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var m = S("g", { opacity: 0 }, g);
    S("line", { x1: 280, y1: 195, x2: 374, y2: 260, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, m);
    S("line", { x1: 280, y1: 335, x2: 374, y2: 290, stroke: C.blue, "stroke-width": 2, "marker-end": "url(#arrB)" }, m);
    S("rect", { x: 380, y: 235, width: 230, height: 80, rx: 10, fill: "#182430", stroke: C.purple, "stroke-width": 2.5 }, m);
    TX(m, 495, 268, "customized", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.purple });
    TX(m, 495, 294, "positive queries", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.purple });
    var dec = S("g", { opacity: 0 }, g);
    S("line", { x1: 610, y1: 275, x2: 694, y2: 275, stroke: C.purple, "stroke-width": 2.5, "marker-end": "url(#arrP)" }, dec);
    S("rect", { x: 700, y: 225, width: 190, height: 100, rx: 10, fill: "#131a22", stroke: C.ink, "stroke-width": 2 }, dec);
    TX(dec, 795, 258, "1-to-1 decoder", { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-weight": 700 });
    TX(dec, 795, 284, "300 + positive", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    TX(dec, 795, 304, "queries", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var why = S("g", { opacity: 0 }, g);
    TX(why, 120, 440, "High-quality queries let the decoder reach a good solution early - and the encoder gets dense, clean gradients too.", { "font-size": 16, fill: C.sub });
    return { update: function (t) {
      a.setAttribute("opacity", ease(t * 3));
      b.setAttribute("opacity", ease(t * 2 - 0.3));
      m.setAttribute("opacity", ease(t * 2 - 0.7));
      dec.setAttribute("opacity", ease(t * 2 - 1.1));
      why.setAttribute("opacity", ease(t * 2 - 1.4));
    } };
  });

  /* Scene 4 - the joint training objective */
  step("One loss trains everything: 1-to-1 decoder + 1.0 x each auxiliary decoder + 2.0 x each auxiliary head. The heads only exist to teach the encoder.", "L = L(1v1 dec) + 1.0 SUM L(aux dec) + 2.0 SUM L(aux head)", function (g) {
    var rows = [
      { y: 150, w: 380, c: C.ink, t: "L(1-to-1 decoder)", s: "matching loss - the model you keep", fill: "#131a22" },
      { y: 240, w: 300, c: C.orange, t: "1.0 x L(aux decoder i)", s: "decoder loss per aux branch", fill: "#131a22" },
      { y: 330, w: 300, c: C.red, t: "2.0 x L(aux head i)", s: "head loss per aux branch, weight x2", fill: "#131a22" }
    ];
    var gs = S("g", { opacity: 0 }, g);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      S("rect", { x: 80, y: r.y, width: r.w, height: 62, rx: 8, fill: r.fill, stroke: r.c, "stroke-width": 2 }, gs);
      TX(gs, 100, r.y + 26, r.t, { "font-size": 16, fill: r.c, "font-weight": 700 });
      TX(gs, 100, r.y + 48, r.s, { "font-size": 13, fill: C.dim });
    }
    var pl = S("g", { opacity: 0 }, g);
    TX(pl, 480, 250, "+", { "font-size": 26, "font-weight": 800, fill: C.sub });
    TX(pl, 480, 340, "+", { "font-size": 26, "font-weight": 800, fill: C.sub });
    S("line", { x1: 500, y1: 280, x2: 584, y2: 280, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, pl);
    S("rect", { x: 590, y: 240, width: 260, height: 80, rx: 10, fill: "#182430", stroke: C.teal, "stroke-width": 2.5 }, pl);
    TX(pl, 720, 272, "sum over all", { "text-anchor": "middle", "font-size": 16, fill: C.teal, "font-weight": 800 });
    TX(pl, 720, 298, "layers + branches", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 800 });
    var hint = S("g", { opacity: 0 }, g);
    TX(hint, 80, 445, "Aux branches teach shared features; at test time only the 1-to-1 path remains - zero extra cost.", { "font-size": 16, fill: C.sub });
    return { update: function (t) {
      gs.setAttribute("opacity", ease(t * 3));
      pl.setAttribute("opacity", ease(t * 2 - 0.6));
      hint.setAttribute("opacity", ease(t * 2 - 1.3));
    } };
  });

  /* Scene 5 - headline results */
  step("Result: Deformable-DETR jumps 37.1 to 42.9 AP in 12 epochs (+5.8), and Co-DETR's 304M-param ViT-L tops COCO test-dev at 66.0 AP - beating 3.0B InternImage-G.", "All numbers from the paper, COCO val / test-dev", function (g) {
    var ax = S("g", { opacity: 0 }, g);
    TX(ax, 90, 130, "ResNet-50, COCO val (AP)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    /* 12 epochs: base 37.1 vs 42.9 */
    var bars = [
      { x: 110, base: 37.1, new: 42.9, lab: "12 epochs" },
      { x: 330, base: 43.3, new: 46.8, lab: "36 epochs" }
    ];
    var scale = 5.5, y0 = 400;
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var hb = (b.base - 30) * scale, hn = (b.new - 30) * scale;
      S("rect", { x: b.x, y: y0 - hb, width: 56, height: hb, fill: C.grey }, ax);
      var nb = S("rect", { x: b.x + 70, y: y0 - hn, width: 56, height: hn, fill: C.teal }, ax);
      nb.setAttribute("transform-origin", (b.x + 98) + " " + y0);
      TX(ax, b.x + 28, y0 + 24, b.lab, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var tBase = TX(ax, b.x + 28, y0 - hb - 8, String(b.base), { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var tNew = TX(ax, b.x + 98, y0 - hn - 10, String(b.new), { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal });
      var delta = TX(ax, b.x + 63, y0 - hn - 42, "+" + (Math.round((b.new - b.base) * 10) / 10), { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.orange });
      b._bars = [nb, tBase, tNew, delta];
    }
    S("line", { x1: 90, y1: y0, x2: 470, y2: y0, stroke: C.line, "stroke-width": 2 }, ax);
    var lg = S("g", { opacity: 0 }, g);
    S("rect", { x: 110, y: 445, width: 14, height: 14, fill: C.grey }, lg);
    TX(lg, 132, 457, "baseline", { "font-size": 13, fill: C.sub });
    S("rect", { x: 230, y: 445, width: 14, height: 14, fill: C.teal }, lg);
    TX(lg, 252, 457, "Co-DETR", { "font-size": 13, fill: C.sub });
    TX(lg, 132, 479, "also: DINO Swin-L 58.5 -> 59.5", { "font-size": 13, fill: C.dim });

    var hero = S("g", { opacity: 0 }, g);
    S("rect", { x: 530, y: 150, width: 350, height: 250, rx: 14, fill: "#182430", stroke: C.teal, "stroke-width": 2.5 }, hero);
    TX(hero, 705, 195, "COCO test-dev 2022", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
    TX(hero, 705, 262, "66.0 AP", { "text-anchor": "middle", "font-size": 48, "font-weight": 800, fill: C.teal });
    TX(hero, 705, 300, "ViT-L, 304M params", { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-weight": 700 });
    TX(hero, 705, 340, "beats InternImage-G:", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    TX(hero, 705, 364, "65.5 AP with 3.0B params (10x)", { "text-anchor": "middle", "font-size": 15, fill: C.orange, "font-weight": 700 });
    var tail = S("g", { opacity: 0 }, g);
    TX(tail, 530, 445, "Better assignment beats a bigger backbone.", { "font-size": 17, "font-weight": 700, fill: C.ink });
    return { update: function (t) {
      ax.setAttribute("opacity", ease(t * 3));
      for (var i = 0; i < bars.length; i++) {
        var bb = bars[i]._bars, k = ease(t * 2 - 0.4);
        bb[0].setAttribute("opacity", k);
        bb[1].setAttribute("opacity", k);
        bb[2].setAttribute("opacity", ease(t * 2 - 0.7));
        bb[3].setAttribute("opacity", ease(t * 2 - 1.0));
      }
      lg.setAttribute("opacity", ease(t * 2 - 0.9));
      hero.setAttribute("opacity", ease(t * 2 - 1.1));
      tail.setAttribute("opacity", ease(t * 2 - 1.5));
    } };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "Co-DETR: Collaborative Hybrid Assignments", {"font-size": 28, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "Zong, Song, Liu - ICCV 2022 - arXiv 2211.12860 - train many-to-many, infer one-to-one", {"font-size": 17, fill: C.sub});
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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