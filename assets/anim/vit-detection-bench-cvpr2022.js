(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 14, "font-family": "ui-sans-serif, system-ui, sans-serif" }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    var p1 = [x2 - ah * Math.cos(ang - 0.4), y2 - ah * Math.sin(ang - 0.4)];
    var p2 = [x2 - ah * Math.cos(ang + 0.4), y2 - ah * Math.sin(ang + 0.4)];
    S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;
  var INITS = ["Random", "Supervised", "MoCo v3", "BEiT", "MAE"];
  var INIT_FILL = ["#1a222c", "#16283c", "#16283c", "#0f2f28", "#0f2f28"];
  var INIT_STROKE = [C.dim, C.blue, C.blue, C.teal, C.teal];
  var BAR_X = [120, 270, 420, 570, 720], BAR_W = 90, BASE_Y = 430, AP_PX = 35, AP_MIN = 44;
  function chartBase(g, scName) {
    TX(g, 40, 92, scName, { fill: C.ink, "font-size": 17, "font-weight": 700 });
    [44, 46, 48, 50, 52].forEach(function (ap) {
      var y = BASE_Y - (ap - AP_MIN) * AP_PX;
      S("line", { x1: 100, y1: y, x2: 850, y2: y, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
      TX(g, 92, y + 4, String(ap), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    });
    TX(g, 92, 130, "APbox", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    S("line", { x1: 100, y1: BASE_Y, x2: 850, y2: BASE_Y, stroke: C.dim, "stroke-width": 1.5 }, g);
  }
  function bars(g, vals) {
    var rects = [], labs = [];
    vals.forEach(function (ap, i) {
      var h = (ap - AP_MIN) * AP_PX;
      var r = S("rect", { x: BAR_X[i], y: BASE_Y, width: BAR_W, height: 0, rx: 4, fill: INIT_FILL[i], stroke: INIT_STROKE[i], "stroke-width": 1.5 }, g);
      var v = TX(g, BAR_X[i] + BAR_W / 2, BASE_Y - h - 8, ap.toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var n = TX(g, BAR_X[i] + BAR_W / 2, BASE_Y + 22, INITS[i], { "font-size": 13, "font-weight": 700, fill: INIT_STROKE[i], "text-anchor": "middle" });
      rects.push({ r: r, h: h }); labs.push(v);
    });
    return { rects: rects, labs: labs };
  }

  // ---- Step 1: one fixed recipe, five initializations ----
  step("One fixed recipe, five different initializations", "Everything except the initialization is held fixed: same detector, same data, same schedule, same tuning grid — so any AP difference is attributable to the pretraining of the backbone.", function (g) {
    var rec = BOX(g, 70, 110, 350, 320, C.blue);
    var recL = [
      TX(g, 92, 146, "The fixed recipe (all five runs)", { fill: C.blue, "font-size": 16, "font-weight": 700 }),
      TX(g, 92, 190, "Mask R-CNN + FPN, ViT backbone"),
      TX(g, 92, 224, "COCO · LSJ scale · 1024×1024"),
      TX(g, 92, 258, "AdamW · half-period cosine LR"),
      TX(g, 92, 292, "≤100 epochs of fine-tuning"),
      TX(g, 92, 326, "Same 3×3 lr/wd + drop-path grid"),
      TX(g, 92, 380, "…only the weights entering", { fill: C.dim, "font-size": 13 }),
      TX(g, 92, 400, "step 1 change between runs", { fill: C.dim, "font-size": 13 })
    ];
    var chips = [], arrows = [];
    var labels = ["1 · Random init (from scratch)", "2 · Supervised pretraining (DeiT)", "3 · MoCo v3 (contrastive)", "4 · BEiT (dVAE mask targets)", "5 · MAE (pixel mask targets)"];
    labels.forEach(function (s, i) {
      var y = 112 + i * 64;
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, 580, y, 310, 48, INIT_STROKE[i], INIT_FILL[i]);
      TX(grp, 600, y + 30, s, { fill: C.ink, "font-size": 14, "font-weight": 600 });
      chips.push(grp);
      arrows.push(ARR(g, 430, 270, 574, y + 24, C.dim));
      arrows[i].setAttribute("opacity", 0);
    });
    return {
      update: function (t) {
        var te = ease(t);
        rec.setAttribute("opacity", clamp(te / 0.2, 0, 1));
        recL.forEach(function (e, i) { e.setAttribute("opacity", clamp((te - 0.05 - i * 0.02) / 0.15, 0, 1)); });
        chips.forEach(function (c, i) {
          var p = clamp((te - 0.25 - i * 0.1) / 0.3, 0, 1);
          c.setAttribute("opacity", p);
          arrows[i].setAttribute("opacity", p);
        });
      }
    };
  });

  // ---- Step 2: ViT-B results (Table 1, APbox) ----
  step("ViT-B: masking-based pretraining already leads", "COCO val2017 APbox, ViT-B, FPN. MAE reaches 50.3 vs 48.9 for random init and 47.9 for supervised — the paper notes the supervised and MoCo v3 inits underperform random here.", function (g) {
    chartBase(g, "COCO APbox — ViT-B (Table 1)");
    var b = bars(g, [48.9, 47.9, 47.9, 49.8, 50.3]);
    var note = TX(g, 120, 130, "MAE − random: +1.4 AP · MAE − supervised: +2.4 AP", { fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        b.rects.forEach(function (r, i) {
          var p = clamp((te - i * 0.12) / 0.5, 0, 1);
          r.r.setAttribute("height", r.h * p);
          r.r.setAttribute("y", BASE_Y - r.h * p);
        });
        b.labs.forEach(function (l, i) { l.setAttribute("opacity", clamp((te - 0.55 - i * 0.06) / 0.2, 0, 1)); });
        note.setAttribute("opacity", clamp((te - 0.8) / 0.2, 0, 1));
      }
    };
  });
  // ---- Step 3: ViT-L results — the gap widens (Table 1) ----
  step("ViT-L: the masking-based gap grows", "Same recipe at ViT-L. MAE and BEiT hit 53.3 APbox: +2.6 over random init and +4.0 over supervised, versus +1.4 / +2.4 at ViT-B — the advantage of masking grows with model scale.", function (g) {
    chartBase(g, "COCO APbox — ViT-L (Table 1)");
    var b = bars(g, [50.7, 49.3, 49.3, 53.3, 53.3]);
    var nb = BOX(g, 104, 108, 330, 62, C.teal, "#0f2f28");
    var n1 = TX(g, 120, 132, "MAE − Supervised init:", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    var n2 = TX(g, 120, 156, "ViT-B  +2.4 AP    →    ViT-L  +4.0 AP", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    nb.setAttribute("opacity", 0); n1.setAttribute("opacity", 0); n2.setAttribute("opacity", 0);
    return {
      update: function (t) {
        var te = ease(t);
        b.rects.forEach(function (r, i) {
          var p = clamp((te - i * 0.12) / 0.5, 0, 1);
          r.r.setAttribute("height", r.h * p);
          r.r.setAttribute("y", BASE_Y - r.h * p);
        });
        b.labs.forEach(function (l, i) { l.setAttribute("opacity", clamp((te - 0.55 - i * 0.06) / 0.2, 0, 1)); });
        var p = clamp((te - 0.8) / 0.2, 0, 1);
        nb.setAttribute("opacity", p); n1.setAttribute("opacity", p); n2.setAttribute("opacity", p);
      }
    };
  });

  // ---- Step 4: windowed attention + 4 global blocks ----
  step("Why it transfers: windowed attention, with 4 global blocks", "Architecture detail behind the backbone: most blocks run 14×14 windowed attention; 4 global blocks (every 3rd, spaced d/4) let all tokens talk, placed to coincide with FPN resampling levels.", function (g) {
    TX(g, 185, 116, "Windowed — tokens attend only in 14×14", { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    BOX(g, 90, 134, 190, 190, C.blue);
    TX(g, 90, 116 + 218, "", {});
    var wdots = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) wdots.push([112 + c * 48, 160 + r * 48]);
    [[0, 1], [0, 4], [1, 5], [4, 5], [6, 7], [5, 9], [10, 11], [10, 14], [12, 13], [13, 15], [8, 12], [3, 7]].forEach(function (pr) {
      S("line", { x1: wdots[pr[0]][0], y1: wdots[pr[0]][1], x2: wdots[pr[1]][0], y2: wdots[pr[1]][1], stroke: C.blue, "stroke-width": 1, opacity: 0.45 }, g);
    });
    wdots.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 7, fill: "#16283c", stroke: C.blue, "stroke-width": 1.5 }, g); });
    TX(g, 90, 352, "cheap: attention cost ∝ window size²", { "font-size": 12, fill: C.dim });

    TX(g, 655, 116, "Global — every token attends to every token", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    BOX(g, 560, 134, 190, 190, C.teal);
    var gdots = [];
    for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) gdots.push([595 + c2 * 60, 174 + r2 * 55]);
    var glines = [];
    for (var i2 = 0; i2 < 9; i2++) for (var j2 = i2 + 1; j2 < 9; j2++) {
      glines.push(S("line", { x1: gdots[i2][0], y1: gdots[i2][1], x2: gdots[j2][0], y2: gdots[j2][1], stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
    }
    gdots.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 8, fill: "#0f2f28", stroke: C.teal, "stroke-width": 1.5 }, g); });
    TX(g, 560, 352, "expensive, but only 4 of the 12 blocks", { "font-size": 12, fill: C.dim });

    var blocks = [];
    TX(g, 90, 392, "12-block ViT backbone:", { "font-size": 13, fill: C.sub });
    for (var k = 0; k < 12; k++) {
      var isG = (k % 3 === 2);
      var bx = 90 + k * 66;
      var bb = BOX(g, bx, 404, 54, 44, isG ? C.teal : C.blue, isG ? "#0f2f28" : "#16283c");
      bb.setAttribute("opacity", 0);
      var bl = TX(g, bx + 27, 431, isG ? "G" : "W", { "font-size": 15, "font-weight": 700, fill: isG ? C.teal : C.blue, "text-anchor": "middle", opacity: 0 });
      blocks.push([bb, bl]);
    }
    var cap = TX(g, 90, 474, "W = windowed   G = global (4 of 12, spaced d/4 apart, aligned with FPN resampling)", { "font-size": 12, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        glines.forEach(function (l, i) { l.setAttribute("opacity", clamp((te - 0.15 - (i % 12) * 0.02) / 0.3, 0, 0.4)); });
        blocks.forEach(function (pr, i) {
          var p = clamp((te - 0.35 - i * 0.04) / 0.2, 0, 1);
          pr[0].setAttribute("opacity", p); pr[1].setAttribute("opacity", p);
        });
        cap.setAttribute("opacity", clamp((te - 0.85) / 0.15, 0, 1));
      }
    };
  });
  // ---- Step 5: longer MAE pretraining keeps helping (Figure 3) ----
  step("Longer MAE pretraining helps — then plateaus", "Figure 3: fine-tuned APbox (ViT-L) vs MAE pretraining length. 100 → 800 epochs moves 50.1 → 53.3, with gains slowing after ~400 epochs. The paper cautions MAE results were still improving at publication time.", function (g) {
    var pts = [[100, 50.1], [200, 51.5], [400, 52.7], [600, 53.1], [800, 53.3]];
    function px(ep) { return 140 + (ep - 100) / 700 * 700; }
    function py(ap) { return 430 - (ap - 49.5) * 70; }
    [50, 51, 52, 53].forEach(function (ap) {
      var y = py(ap);
      S("line", { x1: 120, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
      TX(g, 112, y + 4, ap.toFixed(1), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    });
    S("line", { x1: 120, y1: BASE_Y, x2: 880, y2: BASE_Y, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 60, 160, "AP", { "font-size": 12, fill: C.dim });
    pts.forEach(function (p) { TX(g, px(p[0]), 456, String(p[0]), { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); });
    TX(g, 500, 480, "MAE pretraining epochs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var segs = [], dots = [], vls = [];
    for (var i = 0; i < 4; i++) {
      segs.push(S("line", { x1: px(pts[i][0]), y1: py(pts[i][1]), x2: px(pts[i][0]), y2: py(pts[i][1]), stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g));
    }
    pts.forEach(function (p, i) {
      dots.push(S("circle", { cx: px(p[0]), cy: py(p[1]), r: 6, fill: "#0f2f28", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      vls.push(TX(g, px(p[0]), py(p[1]) - 14, p[1].toFixed(1), { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    });
    var note = TX(g, 600, 285, "plateau ≈ 53.3 APbox", { fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        segs.forEach(function (s, i) {
          var p = clamp((te * 5 - i) / 1, 0, 1);
          var x1 = px(pts[i][0]), y1 = py(pts[i][1]), x2 = px(pts[i + 1][0]), y2 = py(pts[i + 1][1]);
          s.setAttribute("x2", x1 + (x2 - x1) * p);
          s.setAttribute("y2", y1 + (y2 - y1) * p);
        });
        dots.forEach(function (d, i) { d.setAttribute("opacity", clamp((te * 5 - i + 0.6) / 0.4, 0, 1)); });
        vls.forEach(function (v, i) { v.setAttribute("opacity", clamp((te * 5 - i + 0.4) / 0.4, 0, 1)); });
        note.setAttribute("opacity", clamp((te - 0.85) / 0.15, 0, 1));
      }
    };
  });

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.style.width = "100%";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.style.width = "100%";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 12, fill: C.bg }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
    var footerG = S("g", {}, svg);
    function setFooter(str) {
      while (footerG.firstChild) footerG.removeChild(footerG.firstChild);
      var words = str.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        if ((cur + " " + w).trim().length > 110) { lines.push(cur.trim()); cur = w; }
        else cur += " " + w;
      });
      if (cur.trim()) lines.push(cur.trim());
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(footerG, 40, 514 + j * 17, ln, { fill: C.sub, "font-size": 13 });
      });
    }
    var bar = document.createElement("div");
    bar.style.display = "flex";
    bar.style.gap = "8px";
    bar.style.alignItems = "center";
    bar.style.marginTop = "10px";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.background = "#141b23";
      b.style.color = "#eef3f8";
      b.style.border = "1px solid #27313d";
      b.style.borderRadius = "8px";
      b.style.padding = "6px 14px";
      b.style.fontSize = "13px";
      b.style.cursor = "pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev");
    var pauseB = btn("Pause");
    var nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.color = "#9aa8b6";
    cnt.style.fontSize = "12px";
    cnt.style.marginLeft = "auto";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    el.appendChild(wrap);

    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var q = /(?:\?|&)step=(\d+)/.exec(location.search);
    if (q) { idx = parseInt(q[1], 10) - 1; if (idx < 0) idx = 0; playing = false; pauseB.textContent = "Play"; }
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      setFooter(s.footer);
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || reduced) cur.update(1);
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      if (!playing || reduced) { cur.update(1); return; }
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (now - t0 > DUR + HOLD) show(idx + 1);
      } else {
        cur.update(t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();