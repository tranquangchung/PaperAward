/* GPT-NER: Named Entity Recognition via Large Language Models (NAACL 2023) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/gpt-ner-naacl2023.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  /* ---- Scene 1: NER as text generation ---- */
  step("NER as text generation: frozen GPT-3 copies the sentence and marks every entity",
    "Problem · classic NER fine-tunes a big model per dataset; GPT-NER trains nothing",
    function (g) {
      var a = box(g, 250, 120, 460, 80, "Input sentence\nChina says TaiWan spoils atmosphere for talks .", C.blue, 14);
      var ar1 = arrow(g, 480, 200, 480, 238, C.teal);
      var b = box(g, 250, 240, 460, 58, "GPT-3 — frozen, zero task training", C.orange, 15);
      var ar2 = arrow(g, 480, 298, 480, 338, C.teal);
      var c = box(g, 130, 340, 700, 92, "Output: copy the sentence, wrap each entity\n@@China## says @@TaiWan## spoils atmosphere for talks .", C.teal, 14);
      var note = TX(g, 480, 462, "Entity types are just names typed into the prompt", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(a, e > 0.02 ? 1 : 0);
          show(ar1, e > 0.15 ? 1 : 0);
          show(b, e > 0.25 ? 1 : 0);
          show(ar2, e > 0.45 ? 1 : 0);
          show(c, e > 0.55 ? 1 : 0);
          show(note, e > 0.8 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 2: the prompt is three parts ---- */
  step("The prompt is three parts: task description, retrieved demos, input sentence",
    "Prompt · the demos show the @@ ## marking style the model must copy",
    function (g) {
      var p1 = box(g, 110, 115, 740, 64, "1. Task description\nLabel location entities in the given sentence", C.red, 13.5);
      var p2 = box(g, 110, 197, 740, 118, "2. Few-shot demonstrations\nInput: Only France and Britain backed Fischler's proposal .\nOutput: Only @@France## and @@Britain## backed Fischler's proposal .", C.orange, 12.5);
      var p3 = box(g, 110, 333, 740, 106, "3. Input sentence\nInput: China says TaiWan spoils atmosphere for talks .\nOutput: @@China## says @@TaiWan## spoils atmosphere for talks .", C.blue, 12.5);
      return {
        update: function (e) {
          show(p1, e > 0.02 ? 1 : 0);
          show(p2, e > 0.25 ? 1 : 0);
          show(p3, e > 0.5 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 3: entity-level datastore + kNN ---- */
  step("Retrieval is keyed by entity, not by sentence, so demos share the query entity",
    "Method · a fine-tuned tagger builds the datastore offline; kNN finds nearest demos",
    function (g) {
      var tag = box(g, 60, 130, 290, 58, "Fine-tuned NER tagger\nbuilt offline, training set", C.dim, 13);
      var ar0 = arrow(g, 205, 188, 205, 226, C.dim);
      var ds = box(g, 60, 228, 290, 110, "Datastore (entity → sentence)\nWhite House (ORG) → ...\nWashington (LOC) → ...", C.blue, 12.5);
      var q = box(g, 430, 130, 220, 58, "Query entity\nWashington (LOC)", C.orange, 13.5);
      var ar1 = arrow(g, 350, 159, 428, 159, C.dim);
      var kn = box(g, 720, 130, 190, 58, "kNN search", C.teal, 14);
      var ar2 = arrow(g, 650, 159, 718, 159, C.dim);
      var ar3 = arrow(g, 815, 188, 815, 372, C.teal);
      var demo = box(g, 140, 374, 680, 92, "Retrieved demonstration\nInput: White House sits in Washington .\nOutput: @@White House## sits in @@Washington## .", C.teal, 12.5);
      return {
        update: function (e) {
          show(tag, e > 0.02 ? 1 : 0);
          show(ar0, e > 0.12 ? 1 : 0);
          show(ds, e > 0.18 ? 1 : 0);
          show(ar1, e > 0.3 ? 1 : 0);
          show(q, e > 0.36 ? 1 : 0);
          show(ar2, e > 0.5 ? 1 : 0);
          show(kn, e > 0.56 ? 1 : 0);
          show(ar3, e > 0.7 ? 1 : 0);
          show(demo, e > 0.76 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 4: generation, then self-verification ---- */
  step("Generation first: a yes/no prompt re-checks each candidate, denials are dropped",
    "Self-verification · each extracted word is re-asked whether it is really that entity",
    function (g) {
      var top = box(g, 180, 120, 600, 60, "Extracted candidates get re-checked", C.orange, 15);
      var ar1 = arrow(g, 300, 180, 292, 222, C.teal);
      var ar2 = arrow(g, 660, 180, 668, 222, C.red);
      var v1 = box(g, 120, 224, 340, 128, "\"Britain\" a Location entity?\nGPT-3: Yes\n→ kept", C.teal, 13.5);
      var v2 = box(g, 500, 224, 340, 128, "\"Hendrix\" a Location entity?\nGPT-3: No\n→ dropped", C.red, 13.5);
      var note = TX(g, 480, 410, "Figure 3 example: \"Rare Hendrix song sells for $ 17\"", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(top, e > 0.02 ? 1 : 0);
          show(ar1, e > 0.2 ? 1 : 0);
          show(v1, e > 0.28 ? 1 : 0);
          show(ar2, e > 0.5 ? 1 : 0);
          show(v2, e > 0.58 ? 1 : 0);
          show(note, e > 0.78 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 5: output-format ablation ---- */
  step("Output format decides success: the @@ ## markers beat tag schemes by far",
    "Ablation · English CoNLL2003, 100 training sentences, 32 shots, F1",
    function (g) {
      var note = TX(g, 480, 140, "Same GPT-3, same demos — only the output format changes", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var base = 420, maxV = 100, maxH = 250;
      var specs = [
        [180, C.dim, 29.75, "BMES"],
        [410, C.orange, 38.73, "Entity+Pos."],
        [640, C.teal, 92.68, "@@ ## format"]
      ];
      var bars = specs.map(function (s) {
        var b = bar(g, s[0], base, 120, s[1], s[2], maxV, maxH, String(s[2]));
        var lb = TX(g, s[0] + 60, base + 24, s[3], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return { b: b, lb: lb };
      });
      return {
        update: function (e) {
          show(note, e > 0.02 ? 1 : 0);
          for (var i = 0; i < bars.length; i++) {
            var p = clamp((e - 0.1 - 0.15 * i) / 0.35, 0, 1);
            show([bars[i].b.rect, bars[i].b.val, bars[i].lb], p > 0 ? 1 : 0);
            bars[i].b.set(p);
          }
        }
      };
    });

  /* ---- Scene 6: headline results, Table 2 ---- */
  step("Full CoNLL2003: entity-level retrieval plus self-verification closes the gap to SOTA",
    "Table 2 · English CoNLL2003 test F1 — zero task-specific training",
    function (g) {
      var base = 420, maxV = 100, maxH = 250;
      var specs = [
        [100, C.dim, 72.62, "Random"],
        [265, C.orange, 84.36, "Sentence"],
        [430, C.blue, 89.97, "Entity"],
        [595, C.teal, 90.91, "Entity+SV"],
        [760, C.sub, 94.6, "SOTA ACE"]
      ];
      var bars = specs.map(function (s) {
        var b = bar(g, s[0], base, 100, s[1], s[2], maxV, maxH, String(s[2]));
        var lb = TX(g, s[0] + 50, base + 24, s[3], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return { b: b, lb: lb };
      });
      var note = TX(g, 480, 464, "90.91 F1 with no training vs 94.6 SOTA (ACE + document context)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < bars.length; i++) {
            var p = clamp((e - 0.05 - 0.1 * i) / 0.4, 0, 1);
            show([bars[i].b.rect, bars[i].b.val, bars[i].lb], p > 0 ? 1 : 0);
            bars[i].b.set(p);
          }
          show(note, e > 0.72 ? 1 : 0);
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GPT-NER: NER via Large Language Models", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Copy the sentence, mark entities with @@ ## · NAACL 2023 · Wang et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();