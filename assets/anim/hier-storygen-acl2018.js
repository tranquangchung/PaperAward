/* assets/anim/hier-storygen-acl2018.js - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/edm-neurips2022.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/edm-neurips2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  /* ================= scene 1 — the flat model drifts ================= */
  step(
    "A plain seq2seq trained on prompt-story pairs learns the easy thing: local word statistics. The prompt-story link is subtler, so the input is ignored and the model degenerates into a language model that drifts away from its premise.",
    "flat seq2seq: fluent prose, drifting plot",
    function (g) {
      TX(g, 80, 140, "prompt", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var p = S("rect", { x: 80, y: 154, width: 250, height: 86, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 96, 186, "Gates of Hell", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 96, 212, "(writing prompt)", { "font-size": 13, fill: C.dim });
      var s = S("rect", { x: 420, y: 154, width: 460, height: 86, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 436, 178, "generated story (~734 words)", { "font-size": 13, fill: C.sub });
      var guide = S("line", { x1: 436, y1: 210, x2: 864, y2: 210, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      var drift = S("polyline", { points: "436,210 500,206 560,214 620,200 680,224 740,206 800,244 864,236", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      var l1 = TX(g, 80, 300, "Local word statistics are much easier to fit than the subtle", { "font-size": 15, fill: C.sub });
      var l2 = TX(g, 80, 324, "prompt-to-story link, so gradient descent takes the easy route:", { "font-size": 15, fill: C.sub });
      var l3 = TX(g, 80, 348, "the seq2seq ignores its input and becomes a fluent language model.", { "font-size": 15, fill: C.sub });
      var l4 = TX(g, 80, 384, "Two fixes in this paper: generate a premise first (hierarchy),", { "font-size": 14, fill: C.dim });
      var l5 = TX(g, 80, 406, "and fuse a second model onto a frozen one (fusion).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          p.setAttribute("opacity", clamp(t * 3, 0, 1));
          s.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          guide.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          drift.setAttribute("opacity", clamp(t * 2.6 - 1.0, 0, 1));
          l1.setAttribute("opacity", clamp(t * 2.6 - 1.2, 0, 1));
          l2.setAttribute("opacity", clamp(t * 2.6 - 1.5, 0, 1));
          l3.setAttribute("opacity", clamp(t * 2.6 - 1.8, 0, 1));
          l4.setAttribute("opacity", clamp(t * 2.6 - 2.1, 0, 1));
          l5.setAttribute("opacity", clamp(t * 2.6 - 2.3, 0, 1));
        }
      };
    });

  /* ================= scene 2 — WritingPrompts ================= */
  step(
    "Three years of the Reddit forum r/WritingPrompts, scraped through the official API: 303,358 human-written stories, each paired with the premise it answers. Stories average 734.5 words - long enough to break plain recurrent memory.",
    "WritingPrompts: 303,358 stories, avg 734.5 words",
    function (g) {
      TX(g, 80, 136, "r/WritingPrompts (official API, 3 years)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var p = S("rect", { x: 80, y: 152, width: 330, height: 70, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 94, 178, "prompt: Gates of Hell", { "font-size": 15, fill: C.ink });
      TX(g, 94, 202, "avg 28.4 words", { "font-size": 13, fill: C.dim });
      var st = S("rect", { x: 80, y: 238, width: 330, height: 130, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 94, 262, "story response", { "font-size": 13, fill: C.sub });
      var wl = [], i;
      for (i = 0; i < 6; i++) wl.push(S("line", { x1: 94, y1: 282 + i * 14, x2: 394 - (i % 3) * 60, y2: 282 + i * 14, stroke: C.dim, "stroke-width": 2 }, g));
      var rows = [
        ["303,358 stories", "272,600 train / 15,620 val / 15,138 test"],
        ["avg story 734.5 words", "capped at 1000 words for training"],
        ["200M story words", "7.7M prompt words"],
        ["vocab 19,025 / 104,960", "words seen at least 10 times"]
      ];
      var rts = [];
      for (i = 0; i < rows.length; i++) {
        rts.push(TX(g, 480, 168 + i * 52, rows[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink }));
        rts.push(TX(g, 480, 190 + i * 52, rows[i][1], { "font-size": 13, fill: C.dim }));
      }
      var n1 = TX(g, 80, 404, "Cleaned: bot posts, deleted posts, announcements and stories under 30 words removed.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          p.setAttribute("opacity", clamp(t * 3, 0, 1));
          st.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          for (var i = 0; i < wl.length; i++) wl[i].setAttribute("opacity", clamp(t * 2.8 - 0.5 - i * 0.12, 0, 1));
          for (var k = 0; k < rts.length; k++) rts[k].setAttribute("opacity", clamp(t * 2.6 - 0.4 - Math.floor(k / 2) * 0.35, 0, 1));
          n1.setAttribute("opacity", clamp(t * 2.6 - 1.8, 0, 1));
        }
      };
    });

  /* ================= scene 3 — gated multi-scale attention ================= */
  step(
    "Convolutions see a bounded window, so the decoder gets self-attention. Three twists: queries, keys and values come from GLU-gated networks; each head reads a differently downsampled copy of the past; and every step may attend to a learned zero instead.",
    "heads at three time-scales; gated q,k,v; optional zero-attention",
    function (g) {
      TX(g, 80, 132, "past generated tokens", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var toks = [], i;
      for (i = 0; i < 16; i++) {
        toks.push(S("rect", { x: 80 + i * 52, y: 146, width: 44, height: 26, rx: 4, fill: "rgba(90,167,240,0.12)", stroke: C.line, "stroke-width": 1 }, g));
      }
      var heads = [
        [210, "head 1: every token", 1, C.blue],
        [272, "head 2: every 2nd", 2, C.purple],
        [334, "head 3: every 3rd", 3, C.orange]
      ];
      var groups = [], hi;
      for (hi = 0; hi < heads.length; hi++) {
        var h = heads[hi], grp = [];
        for (i = 0; i < 16; i += h[2]) {
          grp.push(S("circle", { cx: 102 + i * 52, cy: h[0], r: 6, fill: h[3], opacity: 0.85 }, g));
          if (i > 0) grp.push(S("line", { x1: 80 + i * 52 + 22, y1: 176, x2: 102 + i * 52, y2: h[0] - 8, stroke: C.line, "stroke-width": 1 }, g));
        }
        grp.push(S("rect", { x: 76, y: h[0] - 12, width: 170, height: 20, rx: 4, fill: C.bg }, g));
        grp.push(TX(g, 80, h[0] + 6, h[1], { "font-size": 13, fill: h[3] }));
        groups.push(grp);
      }
      var n1 = TX(g, 80, 386, "q, k, v are gated GLU networks, not linear projections: gating adds fine-grained selection", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 80, 408, "(ablation: 38.91 -> 37.94 test ppl). Attention is past-only; a learned zero vector is optional.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < toks.length; i++) toks[i].setAttribute("opacity", clamp(t * 3 - i * 0.06, 0, 1));
          for (var k = 0; k < groups.length; k++) {
            var o = clamp(t * 2.8 - 0.8 - k * 0.5, 0, 1);
            for (var i = 0; i < groups[k].length; i++) groups[k][i].setAttribute("opacity", o);
          }
          n1.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2.6 - 1.9, 0, 1));
        }
      };
    });

  /* ================= scene 4 — the fusion gate ================= */
  step(
    "Fusion trains a second Conv seq2seq on top of a frozen pretrained one. At every layer the two hidden states are concatenated, a sigmoid gate reads them, and the gate scales the pair element-wise. Boosting view: model two spends its capacity on conditioning.",
    "gate g = sigmoid(W [h_train ; h_pre] + b) mixes two models per layer",
    function (g) {
      TX(g, 80, 140, "frozen pretrained", { "font-size": 13, fill: C.teal });
      var m1 = S("rect", { x: 80, y: 152, width: 240, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 94, 180, "Conv seq2seq + SA", { "font-size": 15, fill: C.ink });
      TX(g, 94, 202, "134.7M params, fixed", { "font-size": 12, fill: C.dim });
      TX(g, 80, 252, "trainable", { "font-size": 13, fill: C.orange });
      var m2 = S("rect", { x: 80, y: 264, width: 240, height: 64, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 94, 292, "Conv seq2seq + SA", { "font-size": 15, fill: C.ink });
      TX(g, 94, 314, "learns the prompt link", { "font-size": 12, fill: C.dim });
      var gt = S("rect", { x: 390, y: 200, width: 250, height: 80, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 404, 228, "g = sigmoid(W[;] + b)", { "font-size": 15, fill: C.purple });
      TX(g, 404, 252, "element-wise rescale", { "font-size": 13, fill: C.dim });
      var a1 = arrow(g, 324, 184, 386, 216, C.dim);
      var a2 = arrow(g, 324, 296, 386, 264, C.dim);
      var fo = S("rect", { x: 700, y: 200, width: 180, height: 80, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 714, 228, "fused h", { "font-size": 15, fill: C.ink });
      TX(g, 714, 250, "FC + GLU + LayerNorm", { "font-size": 12, fill: C.dim });
      var a3 = arrow(g, 644, 240, 696, 240, C.dim);
      var n1 = TX(g, 80, 372, "Figure 8: the gate leans on the pretrained model for generic words, on the trainable one for prompt words.", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 80, 396, "Fusion beats a 270.3M ensemble with 255.4M params: 36.56 vs 36.93 test perplexity.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          m1.setAttribute("opacity", clamp(t * 3, 0, 1));
          m2.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          gt.setAttribute("opacity", clamp(t * 2.8 - 0.7, 0, 1));
          var o1 = clamp(t * 2.8 - 0.9, 0, 1);
          a1[0].setAttribute("opacity", o1); a1[1].setAttribute("opacity", o1);
          var o2 = clamp(t * 2.8 - 1.1, 0, 1);
          a2[0].setAttribute("opacity", o2); a2[1].setAttribute("opacity", o2);
          fo.setAttribute("opacity", clamp(t * 2.8 - 1.3, 0, 1));
          var o3 = clamp(t * 2.8 - 1.5, 0, 1);
          a3[0].setAttribute("opacity", o3); a3[1].setAttribute("opacity", o3);
          n1.setAttribute("opacity", clamp(t * 2.6 - 1.8, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2.6 - 2.1, 0, 1));
        }
      };
    });

  /* ================= scene 5 — Table 3: perplexity ================= */
  step(
    "Test perplexity on WritingPrompts: plain Conv seq2seq 45.54; with gated multi-scale self-attention 37.94; the fusion model 36.56 - better than a 270.3M-parameter ensemble at 255.4M. About nine points better than the plain baseline.",
    "Table 3: fusion 36.56 beats the 270.3M ensemble (36.93)",
    function (g) {
      TX(g, 80, 126, "test perplexity, WritingPrompts", { "font-size": 15, fill: C.sub });
      var base = 400, scale = 5.2;
      var defs = [
        [170, 45.54, "113.0M", "Conv seq2seq", C.gray],
        [360, 37.94, "134.7M", "+ gated SA", C.blue],
        [550, 36.93, "270.3M", "ensemble", C.purple],
        [740, 36.56, "255.4M", "fusion", C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        var d = defs[i], h = d[1] * scale;
        bars.push(S("rect", { x: d[0] - 55, y: base, width: 110, height: 0, rx: 4, fill: d[4], opacity: 0.85 }, g));
        labs.push(TX(g, d[0], base - h - 22, String(d[1]), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        labs.push(TX(g, d[0], base - h - 6, d[2] + " params", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
        labs.push(TX(g, d[0], 386, d[3], { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" }));
      }
      S("line", { x1: 90, y1: 400, x2: 820, y2: 400, stroke: C.sub, "stroke-width": 1.5 }, g);
      var n1 = TX(g, 90, 488, "Fusion wins on relevance too: +7% human pairing accuracy over the non-fused model.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "stories" },
        { x: 400, c: C.teal, label: "avg words" },
        { x: 630, c: C.orange, label: "fused ppl" },
        { x: 850, c: C.purple, label: "ppl cut" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp(t * 2.4 - i * 0.3, 0, 1));
            var h = defs[i][1] * scale * e;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            labs[i * 3].setAttribute("opacity", e);
            labs[i * 3 + 1].setAttribute("opacity", e);
            labs[i * 3 + 2].setAttribute("opacity", clamp(t * 2.4 - i * 0.3, 0, 1));
          }
          n1.setAttribute("opacity", clamp(t * 2.8 - 1.4, 0, 1));
          ctr.set([
            t > 0.3 ? "303,358" : "-",
            t > 0.5 ? "734.5" : "-",
            t > 0.7 ? "36.56" : "-",
            t > 0.85 ? "-9" : "-"
          ]);
        }
      };
    });

  /* ================= scene 6 — headline: hierarchy wins 2:1 ================= */
  step(
    "The headline human study: 400 blind pairs, five judges each. Stories written premise-first by the hierarchical fusion model are preferred 67.32% of the time to 32.68% for flat language-model stories - roughly two to one.",
    "Table 4: hierarchical 67.32% vs language model 32.68%",
    function (g) {
      TX(g, 80, 126, "blind human preference (400 pairs)", { "font-size": 15, fill: C.sub });
      var base = 400, scale = 3.4;
      var defs = [
        [200, 32.68, "language model", C.gray],
        [420, 67.32, "hierarchical", C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 2; i++) {
        var d = defs[i], h = d[1] * scale;
        bars.push(S("rect", { x: d[0] - 70, y: base, width: 140, height: 0, rx: 4, fill: d[3], opacity: 0.85 }, g));
        labs.push(TX(g, d[0], base - h - 12, d[1] + "%", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        labs.push(TX(g, d[0], 386, d[2], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" }));
      }
      S("line", { x1: 90, y1: 400, x2: 530, y2: 400, stroke: C.sub, "stroke-width": 1.5 }, g);
      var up = S("path", { d: "M 230 280 Q 300 210 360 170", fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
      var upl = TX(g, 240, 200, "2 : 1", { "font-size": 18, "font-weight": 800, fill: C.red });
      var r1 = TX(g, 560, 150, "also in this paper:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 560, 180, "fusion lifts human prompt-pairing accuracy by 7%", { "font-size": 13, fill: C.sub });
      var r3 = TX(g, 560, 202, "and matches KNN retrieval while generating", { "font-size": 13, fill: C.sub });
      var r4 = TX(g, 560, 224, "unlimited unique stories.", { "font-size": 13, fill: C.sub });
      var r5 = TX(g, 560, 262, "copy check (500 stories): fusion shares 8.9 words", { "font-size": 13, fill: C.dim });
      var r6 = TX(g, 560, 284, "with training stories; KNN copies all 150.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "stories" },
        { x: 400, c: C.teal, label: "avg words" },
        { x: 630, c: C.orange, label: "fused ppl" },
        { x: 850, c: C.red, label: "hierarchy pref." }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp(t * 2.4 - i * 0.4, 0, 1));
            var h = defs[i][1] * scale * e;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            labs[i * 2].setAttribute("opacity", e);
            labs[i * 2 + 1].setAttribute("opacity", clamp(t * 2.4 - i * 0.4, 0, 1));
          }
          var u = clamp(t * 2.6 - 1.2, 0, 1);
          up.setAttribute("opacity", u); upl.setAttribute("opacity", u);
          r1.setAttribute("opacity", clamp(t * 3.2 - 1.2, 0, 1));
          r2.setAttribute("opacity", clamp(t * 3.2 - 1.5, 0, 1));
          r3.setAttribute("opacity", clamp(t * 3.2 - 1.8, 0, 1));
          r4.setAttribute("opacity", clamp(t * 3.2 - 2.1, 0, 1));
          r5.setAttribute("opacity", clamp(t * 3.2 - 2.4, 0, 1));
          r6.setAttribute("opacity", clamp(t * 3.5 - 2.7, 0, 1));
          ctr.set([
            t > 0.3 ? "303,358" : "-",
            t > 0.5 ? "734.5" : "-",
            t > 0.7 ? "36.56" : "-",
            t > 0.85 ? "67.3%" : "-"
          ]);
        }
      };
    });
  /* ============ mount ============ */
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
    TX(svg, 40, 54, "STAY ON TOPIC: HIERARCHICAL STORY GENERATION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fan, Lewis & Dauphin (ACL 2018): premise-first writing + a fusion gate; humans preferred hierarchy 67.3% vs 32.7%", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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