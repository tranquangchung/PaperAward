/* PaperAward animation — How Transferable Are Features in Deep Neural Networks? (NIPS 2014), id: feature-transfer-nips2014
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: split ImageNet, train baseA and baseB ---- */
  step("Split ImageNet in half and train an 8-layer net on each half: baseA and baseB.",
    "Sec. 4.1: random A/B splits of ImageNet - 500 classes each, four independent splits.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · two halves of ImageNet", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var items = [];
      function fade(el, at) { items.push({ el: el, at: at }); }
      var topR = S("rect", { x: 180, y: 146, width: 600, height: 36, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var topT = TX(g, 480, 170, "ImageNet ILSVRC2012 · 1,000 classes", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      fade(topR, 0); fade(topT, 0);
      var ar1 = S("line", { x1: 330, y1: 184, x2: 285, y2: 204, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var ar2 = S("line", { x1: 630, y1: 184, x2: 675, y2: 204, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      fade(ar1, 0.1); fade(ar2, 0.1);
      var taR = S("rect", { x: 100, y: 208, width: 360, height: 34, rx: 8, fill: "#12233a", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var taT = TX(g, 280, 231, "Task A · 500 classes", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var tbR = S("rect", { x: 500, y: 208, width: 360, height: 34, rx: 8, fill: "#332413", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var tbT = TX(g, 680, 231, "Task B · 500 classes", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      fade(taR, 0.18); fade(taT, 0.18); fade(tbR, 0.22); fade(tbT, 0.22);
      for (var i = 0; i < 8; i++) {
        var ax = 100 + i * 45, bx = 500 + i * 45;
        fade(S("rect", { x: ax, y: 262, width: 40, height: 26, rx: 5, fill: "#12233a", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g), 0.3 + i * 0.04);
        fade(TX(g, ax + 20, 280, "L" + (i + 1), { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 }), 0.3 + i * 0.04);
        fade(S("rect", { x: bx, y: 262, width: 40, height: 26, rx: 5, fill: "#332413", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g), 0.3 + i * 0.04);
        fade(TX(g, bx + 20, 280, "L" + (i + 1), { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 }), 0.3 + i * 0.04);
      }
      fade(TX(g, 280, 318, "baseA · 8-layer CNN", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }), 0.62);
      fade(TX(g, 680, 318, "baseB · 8-layer CNN", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }), 0.62);
      var cs = makeCounters(g, [{ x: 480, y: 420, ly: 446, to: 0.625, from: 0, c: C.orange, fmt: function (v) { return v.toFixed(3); }, label: "baseB top-1 accuracy = from-scratch baseline" }]);
      return {
        update: function (t) {
          for (var j = 0; j < items.length; j++) items[j].el.setAttribute("opacity", clamp((t - items[j].at) * 5, 0, 1));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 2: copy the first n layers, frozen vs fine-tuned ---- */
  step("Frozen copies expose what transfers; fine-tuning asks whether the initialization still matters. n sweeps 1..7.",
    "Sec. 4.1: BnB freezes the copies, BnB+ retrains everything; both directions, n = 1..7.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · copy the first n layers", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "Treatment network, trained on target task B:", { "font-size": 15, fill: C.sub });
      var overs = [];
      for (var i = 0; i < 8; i++) {
        var x = 90 + i * 98;
        S("rect", { x: x, y: 172, width: 86, height: 32, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 43, 194, "L" + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        overs.push(S("rect", { x: x, y: 172, width: 86, height: 32, rx: 6, fill: "#12233a", stroke: C.blue, "stroke-width": 1.8, opacity: 0 }, g));
      }
      var cp = TX(g, 220, 228, "copied from baseA", { "font-size": 13, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var rd = TX(g, 580, 228, "random init", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var cs = makeCounters(g, [{ x: 480, y: 284, ly: 308, to: 7, from: 0, fmt: function (v) { return String(Math.round(v)); }, label: "n layers copied (sweep)" }]);
      var pEls = [];
      function panel(x, col, title, lines) {
        pEls.push(S("rect", { x: x, y: 318, width: 380, height: 160, rx: 10, fill: "#141b23", stroke: col, "stroke-width": 1.5, opacity: 0 }, g));
        pEls.push(TX(g, x + 190, 348, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
        for (var j = 0; j < lines.length; j++)
          pEls.push(TX(g, x + 24, 378 + j * 26, lines[j], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      panel(70, C.blue, "BnB · copied layers FROZEN", ["copied layers locked;", "only random upper layers learn.", "Exposes co-adaptation and generality."]);
      panel(510, C.teal, "BnB+ · ALL layers fine-tune", ["every layer keeps training", "on the target task.", "Does the initialization still matter?"]);
      return {
        update: function (t) {
          var nShown = 1 + Math.round(clamp(t * 1.3, 0, 1) * 6);
          for (var i = 0; i < 8; i++) overs[i].setAttribute("opacity", i < nShown ? 1 : 0);
          cp.setAttribute("opacity", clamp(t * 4 - 0.1, 0, 1));
          rd.setAttribute("opacity", clamp(t * 4 - 0.2, 0, 1));
          updateCounters(cs, t);
          for (var k = 0; k < pEls.length; k++) pEls[k].setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 3: accuracy vs copied depth ---- */
  step("Accuracy vs copied depth n: BnB dips at layers 4-5 (co-adaptation); AnB falls steadily (specificity).",
    "Fig. 2: frozen dip at layers 4-5 = co-adaptation; steady AnB drop = task specificity.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · accuracy vs copied depth", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 140, y1: 424, x2: 760, y2: 424, stroke: C.line, "stroke-width": 1.5 }, g);
      var baseLn = S("line", { x1: 140, y1: 170, x2: 760, y2: 170, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 }, g);
      var baseTx = TX(g, 690, 160, "baseB 0.625", { "font-size": 14, fill: C.dim, opacity: 0 });
      for (var n = 1; n <= 7; n++) TX(g, 160 + (n - 1) * 98, 446, String(n), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 450, 472, "copied layers n", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var anb = [[160, 172], [258, 176], [356, 200], [454, 240], [552, 280], [650, 300], [748, 312]];
      var bnb = [[160, 170], [258, 171], [356, 190], [454, 202], [552, 200], [650, 184], [748, 174]];
      function mkPath(pts, col) {
        var dd = "M " + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L ");
        var p = S("path", { d: dd, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
        var len = p.getTotalLength();
        p.setAttribute("stroke-dasharray", len);
        p.setAttribute("stroke-dashoffset", len);
        return { p: p, len: len };
      }
      var pa = mkPath(anb, C.red), pb = mkPath(bnb, C.blue);
      var dots = [];
      for (var i = 0; i < 7; i++) {
        dots.push(S("circle", { cx: bnb[i][0], cy: bnb[i][1], r: 4, fill: C.blue, opacity: 0 }, g));
        dots.push(S("circle", { cx: anb[i][0], cy: anb[i][1], r: 4, fill: C.red, opacity: 0 }, g));
      }
      var an1 = TX(g, 478, 234, "co-adaptation dip", { "font-size": 14, fill: C.blue, opacity: 0 });
      var ar1 = S("line", { x1: 476, y1: 228, x2: 458, y2: 208, stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g);
      var an2 = TX(g, 585, 262, "specificity: steady drop", { "font-size": 14, fill: C.red, opacity: 0 });
      var lg = [];
      lg.push(S("line", { x1: 790, y1: 196, x2: 816, y2: 196, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, g));
      lg.push(TX(g, 824, 201, "baseB", { "font-size": 13, fill: C.sub }));
      lg.push(S("line", { x1: 790, y1: 224, x2: 816, y2: 224, stroke: C.blue, "stroke-width": 2.5 }, g));
      lg.push(TX(g, 824, 229, "BnB (same task)", { "font-size": 13, fill: C.sub }));
      lg.push(S("line", { x1: 790, y1: 252, x2: 816, y2: 252, stroke: C.red, "stroke-width": 2.5 }, g));
      lg.push(TX(g, 824, 257, "AnB (transfer)", { "font-size": 13, fill: C.sub }));
      TX(g, 824, 285, "(fine-tuned + versions", { "font-size": 12, fill: C.dim });
      TX(g, 824, 303, "recover the curves)", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var pbp = ease(clamp(t * 1.5, 0, 1)), pap = ease(clamp((t - 0.2) * 1.5, 0, 1));
          pb.p.setAttribute("stroke-dashoffset", pb.len * (1 - pbp));
          pa.p.setAttribute("stroke-dashoffset", pa.len * (1 - pap));
          for (var j = 0; j < dots.length; j++) dots[j].setAttribute("opacity", clamp((t - 0.45 - Math.floor(j / 2) * 0.05) * 5, 0, 1));
          baseLn.setAttribute("opacity", clamp(t * 3, 0, 1));
          baseTx.setAttribute("opacity", clamp(t * 3, 0, 1));
          an1.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
          ar1.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
          an2.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
        }
      };
    });

  /* ---- Scene 4: random-weight controls ---- */
  step("Control: replace the first layers with random untrained weights and retrain on the target.",
    "Sec. 4.3: random first layers collapse - near chance (1/500) by layer 3.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · random-weight controls", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 166, "Accuracy when the first n layers start as random, untrained weights (schematic):", { "font-size": 14, fill: C.sub });
      var vals = [0.50, 0.32, 0.06, 0.03, 0.02, 0.01, 0.01];
      var base = 400, scale = 340;
      S("line", { x1: 80, y1: base, x2: 800, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < 7; i++) {
        var x = 110 + i * 96;
        bars.push(S("rect", { x: x, y: base, width: 64, height: 0, rx: 4, fill: i < 2 ? C.blue : C.red, opacity: 0.9 }, g));
        TX(g, x + 32, 424, "n=" + (i + 1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var ch = S("line", { x1: 80, y1: 398, x2: 756, y2: 398, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var cht = TX(g, 762, 402, "chance = 1/500", { "font-size": 12, fill: C.orange, opacity: 0 });
      var an1 = TX(g, 480, 200, "layers 3+: near chance", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var an2 = TX(g, 480, 232, "with 3 random layers, training loss failed to converge", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var h = vals[i] * scale * ease(clamp((t - i * 0.08) * 1.6, 0, 1));
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
          }
          var lo = clamp((t - 0.5) * 3, 0, 1);
          ch.setAttribute("opacity", lo);
          cht.setAttribute("opacity", lo);
          an1.setAttribute("opacity", clamp((t - 0.65) * 4, 0, 1));
          an2.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    });

  /* ---- Scene 5: similar vs dissimilar tasks ---- */
  step("The same test on a hard split: man-made vs natural ImageNet classes.",
    "Fig. 3: final-layer drop is 8% across similar tasks, 25% across dissimilar ones.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · similar vs dissimilar tasks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 166, "Final-layer transfer drop, normalized (Fig. 3, bottom):", { "font-size": 15, fill: C.sub });
      var base = 400, scale = 7;
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var defs = [
        { x: 230, v: 8, col: C.teal, lab: "similar tasks", sub: "random A/B split" },
        { x: 580, v: 25, col: C.red, lab: "dissimilar tasks", sub: "man-made vs natural" }
      ];
      var bars = [], valsT = [];
      for (var i = 0; i < 2; i++) {
        var d = defs[i];
        bars.push(S("rect", { x: d.x, y: base, width: 130, height: 0, rx: 4, fill: d.col, opacity: 0.9 }, g));
        valsT.push(TX(g, d.x + 65, base - 10, "+0%", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        TX(g, d.x + 65, 426, d.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, d.x + 65, 448, d.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var note = TX(g, 280, 210, "distant tasks lose 3x more at the final layer", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var p = ease(clamp((t - i * 0.12) * 1.5, 0, 1));
            var h = defs[i].v * scale * p;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            valsT[i].setAttribute("y", base - h - 8);
            valsT[i].textContent = "+" + Math.round(defs[i].v * p) + "%";
          }
          note.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline — transfer beats scratch ---- */
  step("Headline: fine-tuning transferred features beats training from scratch.",
    "Table 1: AnB+ beats from-scratch training by 1.6-2.1% - transfer pays off.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · headline: transfer beats scratch", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 480, 172, "AnB+ generalizes better than training from scratch", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var base = 400, scale = 60;
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { c: 240, a: 1.6, b: 1.4, lab: "1-7" },
        { c: 480, a: 1.8, b: 1.4, lab: "3-7" },
        { c: 720, a: 2.1, b: 1.7, lab: "5-7" }
      ];
      var bars = [], valsT = [];
      for (var i = 0; i < 3; i++) {
        var gp = groups[i];
        bars.push(S("rect", { x: gp.c - 76, y: base, width: 70, height: 0, rx: 4, fill: C.orange, opacity: 0.9 }, g));
        bars.push(S("rect", { x: gp.c + 6, y: base, width: 70, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g));
        valsT.push(TX(g, gp.c - 41, base - 10, "+0.0%", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
        valsT.push(TX(g, gp.c + 41, base - 10, "+0.0%", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
        TX(g, gp.c, 426, gp.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 480, 450, "layers kept from base (1-7, 3-7, 5-7)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var lgA = S("rect", { x: 240, y: 466, width: 14, height: 14, rx: 3, fill: C.orange, opacity: 0 }, g);
      var lgAt = TX(g, 262, 478, "AnB+ vs baseB (scratch)", { "font-size": 13, fill: C.sub, opacity: 0 });
      var lgB = S("rect", { x: 520, y: 466, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lgBt = TX(g, 542, 478, "AnB+ vs BnB+", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var gp = groups[Math.floor(i / 2)];
            var v = (i % 2 === 0) ? gp.a : gp.b;
            var h = v * scale * ease(clamp((t - i * 0.06) * 1.4, 0, 1));
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
          }
          for (var j = 0; j < valsT.length; j++) {
            var gi = Math.floor(j / 2);
            var v2 = (j % 2 === 0) ? groups[gi].a : groups[gi].b;
            var p = ease(clamp((t - j * 0.06) * 1.4, 0, 1));
            valsT[j].setAttribute("y", base - v2 * scale * p - 8);
            valsT[j].textContent = "+" + (v2 * p).toFixed(1) + "%";
          }
          var lo = clamp((t - 0.7) * 4, 0, 1);
          lgA.setAttribute("opacity", lo); lgAt.setAttribute("opacity", lo);
          lgB.setAttribute("opacity", lo); lgBt.setAttribute("opacity", lo);
        }
      };
    });

  /* ---- mount ---- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How Transferable Are Features in Deep Networks?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yosinski, Clune, Bengio, Lipson · NIPS 2014", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous scene");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Pause or play animation");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next scene");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();