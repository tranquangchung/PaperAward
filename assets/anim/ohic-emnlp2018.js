/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("A captioner invents a bench that is not in the photo, and CIDEr rewards it.",
    "Figure 1 · the hallucination problem", function (g) {
    var gs = [];
    var ph = S("g", null, g); gs.push(ph);
    S("rect", { x: 40, y: 120, width: 300, height: 200, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, ph);
    S("circle", { cx: 130, cy: 200, r: 34, fill: "none", stroke: C.blue, "stroke-width": 2 }, ph);
    S("circle", { cx: 240, cy: 200, r: 34, fill: "none", stroke: C.blue, "stroke-width": 2 }, ph);
    S("rect", { x: 150, y: 170, width: 14, height: 40, fill: "none", stroke: C.sub, "stroke-width": 2 }, ph);
    TX(ph, 60, 290, "photo: two women on phones", { fill: C.sub, "font-size": 13 });
    TX(ph, 60, 310, "no bench anywhere", { fill: C.orange, "font-size": 13, "font-weight": 700 });
    var nb = S("g", null, g); gs.push(nb);
    S("rect", { x: 380, y: 120, width: 540, height: 96, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, nb);
    TX(nb, 400, 148, "NBT: A woman talking on a cell phone while sitting on a", { fill: C.ink, "font-size": 14.5 });
    TX(nb, 400, 148, "", {});
    TX(nb, 852, 148, "bench.", { fill: C.red, "font-size": 14.5, "font-weight": 800 });
    TX(nb, 400, 172, "CIDEr 0.87   METEOR 0.23   SPICE 0.22", { fill: C.sub, "font-size": 13.5 });
    TX(nb, 400, 196, "CHAIRs 1.00   CHAIRi 0.33", { fill: C.red, "font-size": 14, "font-weight": 800 });
    var td = S("g", null, g); gs.push(td);
    S("rect", { x: 380, y: 232, width: 540, height: 88, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, td);
    TX(td, 400, 260, "TopDown: A woman is talking on a cell phone.", { fill: C.ink, "font-size": 14.5 });
    TX(td, 400, 284, "CIDEr 0.54   METEOR 0.26   SPICE 0.13", { fill: C.sub, "font-size": 13.5 });
    TX(td, 400, 308, "CHAIRs 0.00   CHAIRi 0.00", { fill: C.teal, "font-size": 14, "font-weight": 800 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 380, "The hallucinating caption scores HIGHER on CIDEr: 0.87 vs 0.54.", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(n, 40, 408, "Reference-similarity metrics cannot see invented objects at all.", { fill: C.sub, "font-size": 14.5 });
    TX(n, 40, 448, "Across nine captioning models, 7.4% to 17.7% of Karpathy Test", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(n, 40, 470, "captions mention an object that is not in the image.", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("CHAIR: compare mentioned objects against what is actually in the image.",
    "Section 2.1 · the metric, two sources of truth", function (g) {
    var gs = [];
    var m = S("g", null, g); gs.push(m);
    S("rect", { x: 40, y: 120, width: 260, height: 150, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, m);
    TX(m, 60, 148, "caption tokens", { fill: C.blue, "font-size": 14, "font-weight": 700 });
    var words = ["woman", "talking", "phone", "bench"];
    for (var i = 0; i < 4; i++) TX(m, 60, 176 + i * 24, words[i] + (i === 3 ? "  <- object!" : ""), { fill: i === 3 ? C.red : C.ink, "font-size": 13.5, "font-weight": i === 3 ? 800 : 400 });
    var t = S("g", null, g); gs.push(t);
    S("rect", { x: 350, y: 120, width: 260, height: 150, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, t);
    TX(t, 370, 148, "truth object set", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    TX(t, 370, 176, "segmentation labels:", { fill: C.sub, "font-size": 13 });
    TX(t, 370, 198, "{ woman, cell phone }", { fill: C.ink, "font-size": 13.5 });
    TX(t, 370, 226, "union ref-caption objects", { fill: C.sub, "font-size": 13 });
    TX(t, 370, 248, "(synonym map, 'hot dog' guard)", { fill: C.dim, "font-size": 12.5 });
    var h = S("g", null, g); gs.push(h);
    S("rect", { x: 660, y: 120, width: 260, height: 150, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, h);
    TX(h, 680, 148, "hallucinated", { fill: C.red, "font-size": 14, "font-weight": 700 });
    TX(h, 680, 176, "mentioned - truth", { fill: C.sub, "font-size": 13 });
    TX(h, 680, 204, "{ bench }", { fill: C.red, "font-size": 16, "font-weight": 800 });
    arrow(h, 306, 195, 344, 195, C.dim);
    arrow(h, 616, 195, 654, 195, C.dim);
    var f = S("g", null, g); gs.push(f);
    S("rect", { x: 40, y: 300, width: 880, height: 120, rx: 12, fill: "none", stroke: C.line, "stroke-width": 2 }, f);
    TX(f, 60, 332, "CHAIRi = |{hallucinated objects}| / |{all objects mentioned}|", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(f, 60, 362, "CHAIRs = |{sentences with a hallucinated object}| / |{all sentences}|", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(f, 60, 396, "Lower is better. No object detector needed at test time.", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 456, "Both truth sources matter: humans say 'table' for coffee tables (segmentation misses them)", { fill: C.sub, "font-size": 13.5 });
    TX(n, 40, 476, "and omit visible objects (captions miss them); using only one source inflates CHAIR.", { fill: C.sub, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Why do errors happen? Score them against an image-only and a text-only model.",
    "Sections 2.2-2.3 · image vs language consistency", function (g) {
    var gs = [];
    var c = S("g", null, g); gs.push(c);
    S("rect", { x: 40, y: 120, width: 880, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c);
    TX(c, 60, 146, "Generated caption: A plate of food with broccoli and a", { fill: C.ink, "font-size": 15 });
    TX(c, 560, 146, "fork.", { fill: C.red, "font-size": 15, "font-weight": 800 });
    TX(c, 60, 170, "Figure 2: the invented 'fork' is a language-prior error.", { fill: C.dim, "font-size": 12.5 });
    var im = S("g", null, g); gs.push(im);
    S("rect", { x: 40, y: 204, width: 430, height: 110, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, im);
    TX(im, 60, 232, "Image model  (multi-label, shares visual features)", { fill: C.blue, "font-size": 14, "font-weight": 700 });
    TX(im, 60, 258, "predicts: bowl, broccoli, carrot, dining table", { fill: C.ink, "font-size": 13.5 });
    TX(im, 60, 288, "IM(c) = average of P(w | I) over objects", { fill: C.sub, "font-size": 13.5 });
    var lm = S("g", null, g); gs.push(lm);
    S("rect", { x: 490, y: 204, width: 430, height: 110, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, lm);
    TX(lm, 510, 232, "Language model  (LSTM on MSCOCO captions)", { fill: C.orange, "font-size": 14, "font-weight": 700 });
    TX(lm, 510, 258, "next after 'broccoli and a': fork, spoon, bowl", { fill: C.ink, "font-size": 13.5 });
    TX(lm, 510, 288, "LM(c) = average of 1 / R(w_t) over objects", { fill: C.sub, "font-size": 13.5 });
    var d = S("g", null, g); gs.push(d);
    TX(d, 40, 356, "High IM consistency: the caption errs like the image model (misread image).", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(d, 40, 382, "High LM consistency: the caption errs like a text model (language prior).", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 430, "During training, errors start LM-consistent and end IM-consistent:", { fill: C.sub, "font-size": 14 });
    TX(n, 40, 452, "models learn fluent language first, visual grounding later.", { fill: C.sub, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The audit: attention and conv features cut hallucination; SC training raises it.",
    "Table 1 · CHAIRs on Karpathy Test, beam 5", function (g) {
    var gs = [];
    var bars = S("g", null, g); gs.push(bars);
    var rows = [["LRCN", 17.7, C.slate], ["FC", 15.4, C.slate], ["Att2In", 10.8, C.slate],
                ["TD-SC", 13.6, C.red], ["TopDown", 8.4, C.teal], ["TD-BB", 8.3, C.teal],
                ["NBT", 7.4, C.teal], ["GAN", 10.7, C.slate], ["GAN-L", 8.2, C.teal]];
    var x0 = 70, bw = 60, gap = 95;
    S("line", { x1: 50, y1: 480, x2: 920, y2: 480, stroke: C.line, "stroke-width": 2 }, bars);
    for (var i = 0; i < 9; i++) {
      var v = rows[i][1], hgt = v * 12, x = x0 + i * gap;
      S("rect", { x: x, y: 480 - hgt, width: bw, height: hgt, rx: 4, fill: rows[i][2] }, bars);
      TX(bars, x + 14, 468 - hgt, String(v), { fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      TX(bars, x + 2, 500, rows[i][0], { fill: C.sub, "font-size": 11.5 });
    }
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 140, "CHAIRs (% of sentences hallucinating), lower is better:", { fill: C.ink, "font-size": 15.5, "font-weight": 800 });
    TX(n, 40, 166, "Teal = best-in-family; red = self-critical TopDown: CIDEr 107.6 -> 117.2", { fill: C.sub, "font-size": 13.5 });
    TX(n, 40, 186, "but CHAIRs 8.4 -> 13.6. GAN loss lowers CHAIRs 10.7 -> 8.2 while dropping", { fill: C.sub, "font-size": 13.5 });
    TX(n, 40, 206, "CIDEr 100.4 -> 79.3: human-like text hallucinates less.", { fill: C.sub, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Deconstructing TopDown: it is the conv features, not the attention.",
    "Table 3 · CHAIRs on deconstructed TopDown", function (g) {
    var gs = [];
    var bars = S("g", null, g); gs.push(bars);
    var rows = [["TopDown", 10.8, C.teal], ["NoAtt", 14.2, C.teal], ["NoConv", 25.7, C.red], ["Single", 25.7, C.red], ["FC", 23.6, C.red]];
    var x0 = 90, bw = 70, gap = 170;
    S("line", { x1: 60, y1: 470, x2: 920, y2: 470, stroke: C.line, "stroke-width": 2 }, bars);
    for (var i = 0; i < 5; i++) {
      var v = rows[i][1], hgt = v * 8, x = x0 + i * gap;
      S("rect", { x: x, y: 470 - hgt, width: bw, height: hgt, rx: 5, fill: rows[i][2] }, bars);
      TX(bars, x + 16, 458 - hgt, String(v), { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(bars, x + 2, 492, rows[i][0], { fill: C.sub, "font-size": 13 });
    }
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 140, "Removing convolutional features (NoConv, SingleLayer) pushes CHAIRs to 25.7,", { fill: C.ink, "font-size": 15.5, "font-weight": 800 });
    TX(n, 40, 166, "near FC's 23.6; removing attention (NoAtt 14.2) hurts only mildly.", { fill: C.ink, "font-size": 15.5, "font-weight": 800 });
    TX(n, 40, 196, "Much of the gain is spatial conv features with locality, not attention itself;", { fill: C.sub, "font-size": 13.5 });
    TX(n, 40, 218, "per-step image input beats init-only (FC, SingleLayer).", { fill: C.sub, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Hallucination is everywhere, grows out of distribution, and CHAIR catches it.",
    "Headline · the paper's three numbers", function (g) {
    var gs = [];
    var hl = S("g", null, g); gs.push(hl);
    TX(hl, 40, 160, "7.4% - 17.7%", { fill: C.teal, "font-size": 44, "font-weight": 800 });
    TX(hl, 40, 196, "of captions on the Karpathy Test set mention an object", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(hl, 40, 220, "that is not in the image.", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    var c1 = S("g", null, g); gs.push(c1);
    S("rect", { x: 40, y: 260, width: 280, height: 130, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, c1);
    TX(c1, 60, 292, "Out of distribution", { fill: C.orange, "font-size": 15, "font-weight": 800 });
    TX(c1, 60, 320, "TopDown CHs 8.4 -> 11.3", { fill: C.ink, "font-size": 14 });
    TX(c1, 60, 342, "on Robust; 8.4 -> 12.1 on", { fill: C.sub, "font-size": 13 });
    TX(c1, 60, 362, "Novel Object split.", { fill: C.sub, "font-size": 13 });
    var c2 = S("g", null, g); gs.push(c2);
    S("rect", { x: 340, y: 260, width: 280, height: 130, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, c2);
    TX(c2, 360, 292, "Metrics miss it", { fill: C.red, "font-size": 15, "font-weight": 800 });
    TX(c2, 360, 320, "SC: CIDEr 107.6 -> 117.2", { fill: C.ink, "font-size": 14 });
    TX(c2, 360, 342, "while CHAIRs 8.4 -> 13.6;", { fill: C.sub, "font-size": 13 });
    TX(c2, 360, 362, "SPICE r with 1-CHs: 0.318.", { fill: C.sub, "font-size": 13 });
    var c3 = S("g", null, g); gs.push(c3);
    S("rect", { x: 640, y: 260, width: 280, height: 130, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, c3);
    TX(c3, 660, 292, "CHAIR complements", { fill: C.teal, "font-size": 15, "font-weight": 800 });
    TX(c3, 660, 320, "Human corr (CIDEr):", { fill: C.ink, "font-size": 14 });
    TX(c3, 660, 342, "0.282 alone -> 0.322 with", { fill: C.sub, "font-size": 13 });
    TX(c3, 660, 362, "(1 - CHAIRi) added.", { fill: C.sub, "font-size": 13 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 440, "Dining table is the most-hallucinated object; hallucinated words appear near sentence end", { fill: C.sub, "font-size": 13.5 });
    TX(n, 40, 462, "(avg position 6 of 9) and one hallucination triggers the next (47.3% of the time).", { fill: C.sub, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Object Hallucination in Image Captioning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rohrbach et al. - EMNLP 2018: CHAIR metric shows 7.4-17.7% of captions invent objects; CIDEr-optimizing models hallucinate more", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
