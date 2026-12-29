/* BLIP (Li et al., ICML 2022): Bootstrapping Language-Image Pre-training - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/blip-icml2022.js"></script>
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
  /* ---------- Scene 1: the noisy web-text problem ---------- */
  step("Scene 1 - Web images come with noisy alt-text: it misses objects, or matches the image barely. Training on it raw hurts.",
    "Figure 4: the filter accepts (green) captions that match the image and rejects (red) the noisy web text",
    function (g) {
      TX(g, 40, 118, "The problem: 129M image-text pairs, much of it noisy", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* image card */
      var ix = 70, iy = 150;
      S("rect", { x: ix, y: iy, width: 220, height: 150, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, g);
      S("circle", { cx: ix + 60, cy: iy + 45, r: 18, fill: C.orange, opacity: 0.85 }, g);
      S("polygon", { points: (ix + 10) + "," + (iy + 140) + " " + (ix + 95) + "," + (iy + 70) + " " + (ix + 160) + "," + (iy + 140), fill: C.teal, opacity: 0.7 }, g);
      S("polygon", { points: (ix + 110) + "," + (iy + 140) + " " + (ix + 175) + "," + (iy + 90) + " " + (ix + 210) + "," + (iy + 140), fill: C.blue, opacity: 0.7 }, g);
      TX(g, ix + 110, iy + 172, "web image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* noisy alt text */
      var t1 = TX(g, ix + 260, iy + 60, "\"click here for more...\"", { "font-size": 16, fill: C.red, "font-style": "italic" });
      var t2 = TX(g, ix + 260, iy + 88, "\"photo\"  /  \"untitled\"  /  \"\"", { "font-size": 16, fill: C.red, "font-style": "italic" });
      var bad = TX(g, ix + 260, iy + 124, "x  misses surfboard and sunset", { "font-size": 14, fill: C.dim });
      var groups = [t1, t2, bad];
      fade(groups, 1);
      arrow(g, ix + 480, iy + 80, ix + 560, iy + 80, C.sub);
      /* synthetic caption card */
      var dx = 580;
      S("rect", { x: dx, y: iy, width: 310, height: 150, rx: 10, fill: "#12251f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, dx + 155, iy + 30, "BLIP captioner (decoder)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var c1 = TX(g, dx + 20, iy + 66, "\"a person rides a surfboard\"", { "font-size": 15, fill: C.teal });
      var c2 = TX(g, dx + 20, iy + 92, "\"the sun sets over the lake\"", { "font-size": 15, fill: C.teal });
      var c3 = TX(g, dx + 20, iy + 118, "1 fresh caption per image", { "font-size": 15, fill: C.teal });
      fade([c1, c2, c3], 1);
      var note = TX(g, 40, 360, "BLIP's fix: a captioner writes fresh captions, a filter deletes pairs where image and text disagree.", { "font-size": 16, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) { note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1))); }
      };
    });

  /* ---------- Scene 2: MED - one model, three modes ---------- */
  step("Scene 2 - MED: a single vision-language transformer runs as encoder, image-grounded text encoder, or decoder - one objective each.",
    "Table 3: all parameters shared except self-attention - TR@1 78.4 vs 77.3 when everything is shared",
    function (g) {
      TX(g, 40, 118, "MED: 3 modes, 1 set of weights (all but self-attention shared)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var modes = [
        { x: 60,  name: "Unimodal encoder", blocks: ["SA", "SA"], obj: "ITC - image-text contrastive", oc: C.blue },
        { x: 360, name: "Image-grounded text encoder", blocks: ["SA", "SA + CA"], obj: "ITM - image-text matching", oc: C.teal },
        { x: 660, name: "Image-grounded decoder", blocks: ["C-SA", "CA"], obj: "LM - language modeling", oc: C.violet }
      ];
      var panels = modes.map(function (m, mi) {
        var pg = S("g", {}, g);
        S("rect", { x: m.x, y: 140, width: 240, height: 240, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1 }, pg);
        TX(pg, m.x + 120, 166, m.name, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        /* image strip + text strip */
        S("rect", { x: m.x + 20, y: 182, width: 200, height: 26, rx: 5, fill: "#1d2b3a" }, pg);
        TX(pg, m.x + 120, 200, "image tokens (ViT)", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
        S("rect", { x: m.x + 20, y: 214, width: 200, height: 26, rx: 5, fill: "#2a2333" }, pg);
        TX(pg, m.x + 120, 232, "text tokens (BERT)", { "font-size": 13, fill: C.violet, "text-anchor": "middle" });
        var blocks = m.blocks.map(function (b, bi) {
          var y = 252 + bi * 40;
          var ca = b.indexOf("CA") >= 0;
          S("rect", { x: m.x + 20, y: y, width: 200, height: 32, rx: 5, fill: ca ? "#12352b" : "#1a2530", stroke: ca ? C.teal : C.slate, "stroke-width": 1.2 }, pg);
          TX(pg, m.x + 120, y + 21, b, { "font-size": 14, "font-weight": 700, fill: ca ? C.teal : C.sub, "text-anchor": "middle" });
          if (ca) { S("line", { x1: m.x + 40, y1: y + 32, x2: m.x + 40, y2: y - 12, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "3,3" }, pg); }
          return y;
        });
        var ob = TX(pg, m.x + 120, 360, m.obj, { "font-size": 14, "font-weight": 700, fill: m.oc, "text-anchor": "middle" });
        return { pg: pg, ob: ob };
      });
      var hi = S("rect", { x: 60, y: 140, width: 240, height: 240, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      var note = TX(g, 40, 412, "ITC matches pairs; ITM scores a pair; LM captions - same weights, only attention differs.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var seg = ease(clamp(t * 3, 0, 2.999));
          var mi = Math.min(2, Math.floor(seg));
          hi.setAttribute("x", modes[mi].x);
          panels.forEach(function (p, i) { p.ob.setAttribute("opacity", i === mi ? 1 : 0.25); });
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });  /* ---------- Scene 3: CapFilt bootstrapping loop ---------- */
  step("Scene 3 - CapFilt: pretrain, finetune captioner and filter on 14M clean pairs, regenerate captions, drop bad pairs, pretrain again.",
    "Table 1: captioner alone +0.7 TR@1, filter alone +1.3, both +2.2 over no bootstrapping (78.4 to 80.6)",
    function (g) {
      TX(g, 40, 118, "CapFilt: the bootstrapping loop", { "font-size": 19, "font-weight": 700, fill: C.ink });
      function box(x, y, w, h, title, sub, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#131c26", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 24, title, { "font-size": 15, "font-weight": 700, fill: col, "text-anchor": "middle" });
        TX(g, x + w / 2, y + 46, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var b1 = S("g", {}, g), b2 = S("g", {}, g), b3 = S("g", {}, g), b4 = S("g", {}, g);
      /* move boxes into their groups */
      var tmp = g;
      g = b1; box(50, 150, 200, 62, "1  Pretrain on web", "14M noisy pairs, 3 modes", C.blue); g = tmp;
      g = b2; box(300, 150, 200, 62, "2  Finetune on COCO", "captioner = decoder, filter = encoder", C.orange); g = tmp;
      g = b3; box(550, 150, 190, 62, "3  Caption the web", "nucleus sampling, p = 0.9", C.violet); g = tmp;
      g = b4; box(790, 150, 130, 62, "4  Filter", "drop unmatched pairs", C.red); g = tmp;
      arrow(g, 250, 181, 298, 181, C.sub);
      arrow(g, 500, 181, 548, 181, C.sub);
      arrow(g, 740, 181, 788, 181, C.sub);
      arrow(g, 855, 212, 855, 250, C.sub);
      arrow(g, 790, 280, 150, 280, C.teal, "6,4");
      var loopTx = TX(g, 470, 270, "clean corpus: web text T_w + synthetic T_s", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* caption examples */
      var e1 = TX(g, 300, 330, "\"a woman walks two dogs past parked cars\"", { "font-size": 15, fill: C.teal });
      var e2 = TX(g, 300, 358, "\"click here to see more photos\"", { "font-size": 15, fill: C.red });
      var k1 = TX(g, 640, 330, "accepted by filter", { "font-size": 14, fill: C.teal });
      var k2 = TX(g, 640, 358, "rejected in BOTH T_w and T_s", { "font-size": 14, fill: C.red });
      var note = TX(g, 40, 412, "Both modules start from the same pretrained model, so the loop only needs a small human-annotated set (COCO).", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var seq = [b1, b2, b3, b4];
      return {
        update: function (t) {
          seq.forEach(function (bgrp, i) { bgrp.setAttribute("opacity", ease(clamp((t - i * 0.14) / 0.12, 0, 1))); });
          loopTx.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          [e1, k1].forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.6) / 0.12, 0, 1))); });
          [e2, k2].forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.68) / 0.12, 0, 1))); });
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- Scene 4: diversity beats fidelity (Table 2 + 4) ---------- */
  step("Scene 4 - Counter-intuitive: nucleus sampling gives noisier captions (25% vs 19%) yet trains a BETTER model than beam search.",
    "Table 2: COCO TR@1 80.6 (nucleus, p=0.9) vs 79.6 (beam) - and shared-vs-decoupled matters too (Table 4)",
    function (g) {
      TX(g, 40, 118, "Why noisy is fine: diversity wins", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "beam search", noise: 19, tr: 79.6, c: C.blue },
        { name: "nucleus, p = 0.9", noise: 25, tr: 80.6, c: C.teal }
      ];
      var x0 = 250, sc = 12, y0 = 150, bh = 26, gap = 46;
      TX(g, x0 - 12, 140, "", {});
      rows.forEach(function (r, i) {
        var y = y0 + i * (bh * 2 + gap + bh);
        TX(g, x0 - 12, y + 18, r.name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var b1 = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 4, fill: C.orange }, g);
        var l1 = TX(g, x0 + 8, y + 18, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        var b2 = S("rect", { x: x0, y: y + bh + 8, width: 0, height: bh, rx: 4, fill: r.c }, g);
        var l2 = TX(g, x0 + 8, y + bh + 26, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        r._b = [b1, b2]; r._l = [l1, l2]; r._y = y;
      });
      var lg = TX(g, 40, 380, "orange = noise in captions (%)    blue/teal = COCO TR@1 (scale starts at 75)", { "font-size": 14, fill: C.sub });
      var note = TX(g, 40, 406, "Beam search repeats safe phrases; nucleus adds varied wording - and the filter", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 40, 428, "still removes the mismatched pairs, so more diversity is pure upside.", { "font-size": 15, fill: C.sub });
      [lg, note, note2].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var q = ease(clamp((t - i * 0.15) / 0.35, 0, 1));
            var w1 = r.noise * 19 * q, w2 = (r.tr - 75) * 60 * q;
            r._b[0].setAttribute("width", w1);
            r._l[0].setAttribute("x", x0 + w1 + 8);
            r._l[0].textContent = q > 0.5 ? r.noise + "%" : "";
            r._b[1].setAttribute("width", w2);
            r._l[1].setAttribute("x", x0 + w2 + 8);
            r._l[1].textContent = q > 0.5 ? r.tr.toFixed(1) : "";
          });
          [lg, note, note2].forEach(function (n, i) { n.setAttribute("opacity", ease(clamp((t - 0.55 - i * 0.05) / 0.12, 0, 1))); });
        }
      };
    });  /* ---------- Scene 5: every ingredient adds up (Table 1) ---------- */
  step("Scene 5 - Stacked up on COCO retrieval TR@1: captioner, filter, LAION-400M, and a bigger ViT each add more.",
    "Table 1: 78.4 -> 80.6 (CapFilt) -> 81.9 (+LAION, ViT-B) -> 82.4 (ViT-L/16, 129M pairs)",
    function (g) {
      TX(g, 40, 118, "COCO TR@1: what each ingredient buys", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "no bootstrapping", v: 78.4, c: C.slate },
        { name: "+ captioner only", v: 79.1, c: C.blue },
        { name: "+ filter only", v: 79.7, c: C.blue },
        { name: "+ both (CapFilt)", v: 80.6, c: C.teal },
        { name: "+ LAION-400M (ViT-B)", v: 81.9, c: C.teal },
        { name: "ViT-L/16, 129M pairs", v: 82.4, c: C.violet }
      ];
      var x0 = 320, sc = 14, y0 = 140, bh = 28, gap = 14;
      var bars = rows.map(function (r, i) {
        var y = y0 + i * (bh + gap);
        TX(g, x0 - 12, y + 20, r.name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var bar = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 4, fill: r.c }, g);
        var lab = TX(g, x0 + 8, y + 20, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
        return { bar: bar, lab: lab, r: r };
      });
      var note = TX(g, 40, 430, "Bar lengths start at 75, not 0 - the spread looks bigger than it is; every step still helps.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var q = ease(clamp((t - i * 0.09) / 0.3, 0, 1));
            var w = (b.r.v - 75) * sc * q;
            b.bar.setAttribute("width", Math.max(0, w));
            b.lab.setAttribute("x", x0 + Math.max(0, w) + 8);
            b.lab.textContent = q > 0.5 ? b.r.v.toFixed(1) : "";
          });
        }
      };
    });

  /* ---------- Scene 6: headline scorecard ---------- */
  step("Scene 6 - One pretrained model, SOTA or near-SOTA on six tasks - retrieval, captioning, VQA, visual dialogue, and zero-shot video.",
    "Tables 5-11: beats ALBEF, SimVLM and LEMON; zero-shot video retrieval R@1 43.3 vs 18.7 for FiT",
    function (g) {
      TX(g, 40, 118, "BLIP headline results (ViT-B/16, 129M pairs)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var items = [
        { y: 150, task: "COCO retrieval", res: "TR@1 81.9  vs ALBEF 77.6", c: C.teal },
        { y: 196, task: "COCO captioning", res: "CIDEr 131.4  vs LEMON 133.3 (ViT-L: 136.7)", c: C.teal },
        { y: 242, task: "VQA v2 test-std", res: "78.2  vs SimVLM 1.8B: 78.1", c: C.teal },
        { y: 288, task: "Zero-shot video retrieval", res: "R@1 43.3  vs FiT finetuned 30.9", c: C.violet },
        { y: 334, task: "Zero-shot video QA", res: "MSRVTT 19.2  vs VQA-T 2.9", c: C.violet }
      ];
      var rows = items.map(function (r, i) {
        var rg = S("g", {}, g);
        TX(rg, 60, r.y + 18, r.task, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(rg, 330, r.y + 18, r.res, { "font-size": 16, fill: r.c });
        return rg;
      });
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "COCO TR@1 (vs 77.6 ALBEF)" },
        { x: 520, c: C.teal, label: "COCO CIDEr" },
        { x: 800, c: C.violet, label: "VQA v2 test-std" }
      ]);
      ctrs.hide(0);
      var note = TX(g, 40, 396, "Same-scale check: BLIP at 14M pairs already hits TR@1 80.6 vs ALBEF 77.6 (Table 5).", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          rows.forEach(function (rg, i) { rg.setAttribute("opacity", ease(clamp((t - i * 0.1) / 0.15, 0, 1))); });
          ctrs.set(["81.9", "131.4", "78.2"]);
          ctrs.hide(ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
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
    TX(svg, 40, 54, "BLIP: Bootstrapping Language-Image Pre-training", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al. (ICML 2022): one model, three objectives - plus synthetic captions that clean the web", { "font-size": 16, fill: C.sub });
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
