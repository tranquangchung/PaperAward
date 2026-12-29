/* PaperAward animation — Generative Pretraining From Pixels (ICML 2020),
   id: igpt-icml2020.  Engine: vanilla JS + inline SVG, 6 scenes. */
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
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — image becomes a sentence of pixels */
  step("First the reshape: a raw image is resized to a low resolution, its pixel colors are discretized (512 k-means clusters, or a tiny VQ-VAE), then flattened in raster order into one 1D sequence.",
    "Resize → discretize → flatten: the image becomes a sentence of pixel tokens, exactly like a language model's input.",
    function (g) {
      TX(g, 40, 128, "An image is a sentence of pixels", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var pal = [C.teal, C.blue, C.purple, C.orange];
      var cells = [];
      var grid = S("g", {}, g);
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var v = (r * 5 + c * 3 + ((r * c) % 4)) % 4;
          cells.push(S("rect", { x: 70 + c * 15, y: 160 + r * 15, width: 13, height: 13, rx: 2, fill: pal[v], opacity: 0 }, grid));
        }
      }
      S("rect", { x: 70, y: 160, width: 120, height: 120, rx: 4, fill: "none", stroke: C.line, "stroke-width": 1.5 }, grid);
      var l1 = TX(g, 70, 306, "raw image → resize (IR)", { "font-size": 14, fill: C.sub });
      arrow(g, 210, 220, 268, 220, C.dim);
      var toks = [];
      var row = S("g", {}, g);
      for (var i = 0; i < 12; i++) {
        toks.push(S("rect", { x: 290 + i * 20, y: 208, width: 16, height: 24, rx: 3, fill: pal[i % 4], opacity: 0 }, row));
      }
      var l2 = TX(g, 290, 306, "k-means k=512 / VQ-VAE", { "font-size": 14, fill: C.sub });
      arrow(g, 552, 220, 610, 220, C.dim);
      var strip = S("g", {}, g);
      var words = ["x₁", "x₂", "x₃", "…", "xₙ₋₁", "xₙ"];
      var stripToks = [];
      for (var w = 0; w < words.length; w++) {
        stripToks.push(TX(strip, 630 + w * 46, 226, words[w], { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      var l3 = TX(g, 630, 306, "raster order → 1D sequence", { "font-size": 14, fill: C.sub });
      var note = TX(g, 70, 372, "Then: L × GPT-2 blocks (pre-LN, residual) → predict pixel logits", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp(e * 2.2 - i / cells.length * 1.2, 0, 0.9));
          l1.setAttribute("opacity", clamp(t * 4, 0, 1));
          for (var j = 0; j < toks.length; j++) toks[j].setAttribute("opacity", clamp(e * 2 - j / toks.length, 0, 1));
          l2.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          for (var k = 0; k < stripToks.length; k++) stripToks[k].setAttribute("opacity", clamp(e * 2 - 0.6 - k * 0.08, 0, 1));
          l3.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
          note.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
        }
      };
    });

  /* Scene 2 — the two objectives: AR vs BERT */
  step("Two objectives compete, one per run. Auto-regressive: read tokens left to right and predict each next token from everything before it (causal mask). BERT-style: hide 15% of tokens, keep the rest visible, and score only the hidden ones.",
    "AR scores every token in raster order; BERT scores only the ~15% masked positions.",
    function (g) {
      TX(g, 40, 128, "Two ways to 'predict the next'", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 172, "AR — next-pixel prediction", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var arToks = [], arQ = [];
      for (var i = 0; i < 16; i++) {
        arToks.push(S("rect", { x: 60 + i * 34, y: 186, width: 28, height: 30, rx: 4, fill: C.teal, opacity: 0.15 }, g));
        arQ.push(TX(g, 74 + i * 34, 207, "?", { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var arLbl = TX(g, 60, 244, "p(xᵢ | x₁ … xᵢ₋₁) — causal mask over attention logits", { "font-size": 14, fill: C.sub });
      TX(g, 60, 300, "BERT — masked-pixel prediction", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var masked = [1, 4, 7, 10, 13];
      var bToks = [];
      for (var j = 0; j < 16; j++) {
        var isM = masked.indexOf(j) >= 0;
        bToks.push(S("rect", { x: 60 + j * 34, y: 314, width: 28, height: 30, rx: 4, fill: isM ? C.red : C.blue, opacity: isM ? 0.25 : 0.85 }, g));
      }
      var bLbl = TX(g, 60, 372, "score only masked positions i ∈ M,  P(i ∈ M) = 0.15 — visible context stays", { "font-size": 14, fill: C.sub });
      var pulse = TX(g, 60, 420, "one objective per pre-training run", { "font-size": 15, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var reveal = Math.floor(clamp(t * 1.6, 0, 1) * 16);
          for (var i = 0; i < 16; i++) {
            arToks[i].setAttribute("opacity", i < reveal ? 0.85 : 0.15);
            arQ[i].setAttribute("opacity", i < reveal ? 0 : 0.9);
          }
          arLbl.setAttribute("opacity", clamp(t * 3, 0, 1));
          var ph = 0.55 + 0.45 * Math.sin(t * Math.PI * 4);
          for (var m = 0; m < masked.length; m++) bToks[masked[m]].setAttribute("opacity", 0.35 + 0.5 * ph);
          bLbl.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          pulse.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1));
        }
      };
    });

  /* Scene 3 — where the features live: middle layers */
  step("Probe every layer: for these generative models the best linear-probe features sit in the middle of the network and decay toward the top — the opposite of supervised nets, whose best features sit in the penultimate layer.",
    "Best features are unimodal in depth: mid-network wins; the penultimate layer is not where the payoff lives.",
    function (g) {
      TX(g, 40, 128, "Where do the features live?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var x0 = 120, y0 = 430, w = 700, h = 240;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + w / 2, y0 + 30, "layer index  l  =  0 … L", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 44, y0 - h / 2, "probe acc", { "font-size": 14, fill: C.sub, transform: "rotate(-90 44 " + (y0 - h / 2) + ")" });
      function curvePt(u, peak) { var v = 1 - Math.pow(Math.abs(u - peak) / (peak > 0.5 ? 1 - peak + 0.35 : peak + 0.35), 1.6); return clamp(v, 0, 1); }
      var gen = "", sup = "", gl = 0, ppx = 0, ppy = 0;
      for (var i = 0; i <= 40; i++) {
        var u = i / 40;
        var gx = x0 + u * w, gy = y0 - 30 - curvePt(u, 0.45) * (h - 60);
        gen += (i ? " L " : "M ") + gx + " " + gy;
        if (i) { gl += Math.sqrt((gx - ppx) * (gx - ppx) + (gy - ppy) * (gy - ppy)); }
        ppx = gx; ppy = gy;
        sup += (i ? " L " : "M ") + (x0 + u * w) + " " + (y0 - 20 - curvePt(u, 0.92) * (h - 90) * 0.9);
      }
      var genP = S("path", { d: gen, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var supP = S("path", { d: sup, fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      gl = gl + 4;
      genP.setAttribute("stroke-dasharray", gl); genP.setAttribute("stroke-dashoffset", gl);
      var mk = S("circle", { cx: x0, cy: y0, r: 7, fill: C.teal, opacity: 0 }, g);
      var mkTx = TX(g, x0, y0 - 18, "", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var lg1 = TX(g, 560, 180, "generative (iGPT)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var lg2 = TX(g, 560, 206, "supervised transfer", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          genP.setAttribute("stroke-dashoffset", gl * (1 - clamp(e * 1.4, 0, 1)));
          lg1.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          lg2.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          var u = clamp((t - 0.35) / 0.5, 0, 1);
          var px = x0 + u * w, py = y0 - 30 - curvePt(u, 0.45) * (h - 60);
          mk.setAttribute("cx", px); mk.setAttribute("cy", py);
          mk.setAttribute("opacity", t > 0.3 ? 1 : 0);
          mkTx.setAttribute("x", px); mkTx.setAttribute("y", py - 18);
          mkTx.textContent = u >= 0.4 && u <= 0.55 ? "peak: middle layer" : "";
          mkTx.setAttribute("opacity", t > 0.3 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — the scale ladder: bigger generative model, better features */
  step("Capacity is the lever. At the same validation loss, iGPT-L's representations beat iGPT-M's, which beat iGPT-S's. ImageNet linear probes: 41.9% → 54.5% → 60.3% from 76M to 1.4B parameters.",
    "At matched validation loss, larger generative models yield better features: 41.9% → 54.5% → 60.3%.",
    function (g) {
      TX(g, 40, 128, "Scale is the lever", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 420, bars = [
        { x: 160, w: 110, h: 96, col: C.dim, name: "iGPT-S", prm: "76M · L=24 · d=512", val: "41.9%" },
        { x: 400, w: 110, h: 148, col: C.blue, name: "iGPT-M", prm: "455M · L=36 · d=1024", val: "54.5%" },
        { x: 640, w: 110, h: 196, col: C.teal, name: "iGPT-L", prm: "1.4B · L=48 · d=1536", val: "60.3%" }
      ];
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var rects = [], vals = [], names = [], prms = [];
      for (var i = 0; i < bars.length; i++) {
        rects.push(S("rect", { x: bars[i].x, y: base, width: bars[i].w, height: 0, rx: 4, fill: bars[i].col, opacity: 0.9 }, g));
        vals.push(TX(g, bars[i].x + bars[i].w / 2, base - 12, "", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        names.push(TX(g, bars[i].x + bars[i].w / 2, base + 30, bars[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        prms.push(TX(g, bars[i].x + bars[i].w / 2, base + 54, bars[i].prm, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var cap = TX(g, 480, 172, "ImageNet linear probe accuracy at MR 32²×3", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 204, "same recipe, same data — only the model grows", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          cap.setAttribute("opacity", clamp(t * 3, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.28, 0, 1));
            rects[i].setAttribute("height", bars[i].h * e);
            rects[i].setAttribute("y", base - bars[i].h * e);
            vals[i].setAttribute("y", base - bars[i].h * e - 12);
            vals[i].textContent = bars[i].val;
            vals[i].setAttribute("opacity", e);
            names[i].setAttribute("opacity", clamp(e * 1.5, 0, 1));
            prms[i].setAttribute("opacity", clamp(e * 1.5 - 0.4, 0, 1));
          }
        }
      };
    });

  /* Scene 5 — AR vs BERT: probes favor AR, fine-tuning closes the gap */
  step("The headline ablation (Figure 4, iGPT-L at 32²×3): on best-layer linear probes AR beats BERT by over 1% on CIFAR-10 and 6% on ImageNet — but after full fine-tuning the two are nearly tied.",
    "Probes: AR leads (ImageNet ≈ 6%). Fine-tune: 99.0 vs 98.6 CIFAR-10, 66.3 vs 66.5 ImageNet — near tie.",
    function (g) {
      TX(g, 40, 128, "AR vs BERT: the gap moves with the protocol", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 420;
      var groups = [
        { gx: 430, label: "CIFAR-10 fine-tune", ar: 99.0, bert: 98.6, note: "tie" },
        { gx: 700, label: "ImageNet fine-tune", ar: 66.3, bert: 66.5, note: "tie" }
      ];
      for (var gi = 0; gi < groups.length; gi++) {
        var gr = groups[gi];
        S("line", { x1: gr.gx - 40, y1: base, x2: gr.gx + 220, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        var hAr = (gr.ar - 60) * 4.0, hBe = (gr.bert - 60) * 4.0;
        var rAr = S("rect", { x: gr.gx, y: base, width: 80, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g);
        var rBe = S("rect", { x: gr.gx + 110, y: base, width: 80, height: 0, rx: 4, fill: C.orange, opacity: 0.9 }, g);
        var vAr = TX(g, gr.gx + 40, base - 12, gr.ar.toFixed(1) + "%", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var vBe = TX(g, gr.gx + 150, base - 12, gr.bert.toFixed(1) + "%", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(g, gr.gx + 95, base + 30, gr.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var tie = TX(g, gr.gx + 95, base + 58, "≈ tie after fine-tuning", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        (function (rA, rB, vA, vB, hA, hB, ti) {
          ti._set = function (e) {
            rA.setAttribute("height", hA * e); rA.setAttribute("y", base - hA * e);
            rB.setAttribute("height", hB * e); rB.setAttribute("y", base - hB * e);
            vA.setAttribute("y", base - hA * e - 12); vB.setAttribute("y", base - hB * e - 12);
            vA.setAttribute("opacity", e); vB.setAttribute("opacity", e);
            ti.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          };
        })(rAr, rBe, vAr, vBe, hAr, hBe, tie);
        gr._bars = [rAr, rBe, vAr, vBe, tie];
      }
      var probeTx = TX(g, 60, 170, "linear probes (best layer):  AR > BERT by >1% (CIFAR-10), ≈6% (ImageNet)", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ftTx = TX(g, 60, 200, "fine-tuning lets BERT catch up — the representation gap is protocol-dependent", { "font-size": 14, fill: C.sub, opacity: 0 });
      var legend = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 226, width: 16, height: 16, rx: 3, fill: C.teal }, legend);
      TX(legend, 84, 239, "AR (iGPT-L)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 210, y: 226, width: 16, height: 16, rx: 3, fill: C.orange }, legend);
      TX(legend, 234, 239, "BERT (iGPT-L)", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          probeTx.setAttribute("opacity", clamp(t * 3, 0, 1));
          ftTx.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          legend.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
          for (var gi = 0; gi < groups.length; gi++) {
            var e = ease(clamp(t * 1.7 - gi * 0.3, 0, 1));
            var b = groups[gi]._bars;
            b[0].setAttribute("height", (groups[gi].ar - 60) * 4.0 * e);
            b[0].setAttribute("y", base - (groups[gi].ar - 60) * 4.0 * e);
            b[1].setAttribute("height", (groups[gi].bert - 60) * 4.0 * e);
            b[1].setAttribute("y", base - (groups[gi].bert - 60) * 4.0 * e);
            b[2].setAttribute("y", base - (groups[gi].ar - 60) * 4.0 * e - 12);
            b[3].setAttribute("y", base - (groups[gi].bert - 60) * 4.0 * e - 12);
            b[2].setAttribute("opacity", e); b[3].setAttribute("opacity", e);
            b[4].setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          }
        }
      };
    });

  /* Scene 6 — headline: pixel prediction is a vision pre-trainer */
  step("The payoff, without a single ImageNet label: iGPT-L linear probes reach 96.3% on CIFAR-10 and 97.1% on STL-10 — beating supervised ImageNet transfer — and full fine-tuning hits 99.0% on CIFAR-10, tying the best supervised model.",
    "No labels at pre-training time; middle-layer probes beat supervised transfer; fine-tuning ties the best.",
    function (g) {
      TX(g, 40, 128, "Pixel prediction is a vision pre-trainer", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var big = TX(g, 480, 226, "96.3%  CIFAR-10 linear probe", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var sub = TX(g, 480, 266, "vs 94% supervised ResNet-152 transfer · 91.2% unsupervised AMDIM-L", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var rows = [
        ["STL-10 probe (IR 96²×3)", "97.1%"],
        ["CIFAR-10 fine-tune", "99.0% — ties GPipe"],
        ["ImageNet fine-tune (MR 48²)", "72.6%"],
        ["CIFAR-100 probe", "82.8%"]
      ];
      var rws = [];
      for (var i = 0; i < rows.length; i++) {
        var rw = S("g", { opacity: 0 }, g);
        S("rect", { x: 220, y: 300 + i * 40, width: 520, height: 32, rx: 6, fill: "#12161c", stroke: C.line, "stroke-width": 1 }, rw);
        TX(rw, 238, 322 + i * 40, rows[i][0], { "font-size": 15, fill: C.sub });
        TX(rw, 722, 322 + i * 40, rows[i][1], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
        rws.push(rw);
      }
      return {
        update: function (t) {
          big.setAttribute("opacity", clamp(t * 2.5, 0, 1));
          sub.setAttribute("opacity", clamp(t * 2.5 - 0.3, 0, 1));
          for (var i = 0; i < rws.length; i++) rws[i].setAttribute("opacity", clamp(t * 2.2 - 0.5 - i * 0.18, 0, 1));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Generative Pretraining From Pixels", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Images as pixel sequences: GPT-2 pre-trained on next-pixel or masked-pixel prediction.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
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
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();