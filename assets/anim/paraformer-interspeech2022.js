/* paraformer-interspeech2022 — animated explainer for Gao, Zhang, McLoughlin, Yan,
 * Interspeech 2022, "Paraformer: Fast and Accurate Parallel Transformer for
 * Non-autoregressive End-to-End Speech Recognition" (arXiv 2206.08317).
 * Scenes: 1 the five-module pipeline; 2 CIF slicing; 3 the substitution blow-up;
 * 4 the glancing sampler; 5 MWER negatives; 6 headline speed/accuracy.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  function makeCounters(parent, defs) {
    var g = S("g", {}, parent);
    var bigs = defs.map(function (d) {
      var t = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
      TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return t;
    });
    return {
      set: function (vals) { bigs.forEach(function (b, i) { b.textContent = vals[i]; }); },
      hide: function (v) { bigs[v].textContent = ""; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ SCENE 1: the five-module pipeline ============ */
  step("Five modules: encoder, CIF predictor, sampler, parallel bi-decoder, joint loss.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var b1 = box(g, 40, 250, 110, 56, ["fbanks", "X"]);
      var b2 = box(g, 190, 250, 150, 56, ["Encoder", "SAN-M / Conformer"]);
      var b3 = box(g, 390, 160, 150, 56, ["Predictor", "CIF conv", "N' and Ea"], C.purple);
      var b4 = box(g, 390, 330, 150, 56, ["Sampler", "training only"], C.orange);
      var b5 = box(g, 590, 240, 170, 64, ["Parallel", "bi-decoder"], C.teal);
      var b6 = box(g, 800, 250, 120, 56, ["all tokens", "one pass"], C.teal);
      var a1 = arrow(g, 150, 278, 186, 278);
      var a2 = arrow(g, 300, 250, 400, 216, C.purple);
      var a3 = arrow(g, 340, 282, 586, 276);
      var a4 = arrow(g, 465, 216, 465, 326, C.orange);
      var a5 = arrow(g, 540, 190, 600, 242, C.purple);
      var a6 = arrow(g, 540, 356, 600, 308, C.orange);
      var a7 = arrow(g, 760, 272, 796, 276, C.teal);
      TX(g, 352, 240, "H", { "font-size": 15, fill: C.ink });
      TX(g, 475, 275, "Ea", { "font-size": 15, fill: C.purple });
      TX(g, 552, 352, "Es", { "font-size": 15, fill: C.orange });
      TX(g, 352, 300, "H", { "font-size": 15, fill: C.ink });
      var n1 = TX(g, 60, 130, "Training: pass 1 drafts Y' without gradients; the sampler swaps some acoustic slots", { "font-size": 16 });
      var n2 = TX(g, 60, 154, "for true character embeddings; pass 2 trains. Inference: sampler off, one pass.", { "font-size": 16 });
      var n3 = TX(g, 60, 430, "Losses: cross-entropy on tokens + MAE on the token count + MWER on word error.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var f1 = fade(t, 0, 0.12), f2 = fade(t, 0.08, 0.2), f3 = fade(t, 0.16, 0.28), f4 = fade(t, 0.24, 0.36), f5 = fade(t, 0.32, 0.44), f6 = fade(t, 0.4, 0.52);
          b1.forEach(function (e) { e.setAttribute("opacity", f1); });
          b2.forEach(function (e) { e.setAttribute("opacity", f2); });
          b3.forEach(function (e) { e.setAttribute("opacity", f3); });
          b4.forEach(function (e) { e.setAttribute("opacity", f4); });
          b5.forEach(function (e) { e.setAttribute("opacity", f5); });
          b6.forEach(function (e) { e.setAttribute("opacity", f6); });
          a1.setAttribute("opacity", f2); a2.setAttribute("opacity", f3); a3.setAttribute("opacity", f3);
          a4.setAttribute("opacity", f4); a5.setAttribute("opacity", f5); a6.setAttribute("opacity", f5); a7.setAttribute("opacity", f6);
          var fn = fade(t, 0.55, 0.75);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
          var fl = fade(t, 0.7, 0.9);
          n3.setAttribute("opacity", fl);
        }
      };
    });

  /* ============ SCENE 2: CIF slicing ============ */
  step("CIF accumulates frame weights and fires an acoustic embedding each time it crosses a threshold.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var al = [0.3, 0.5, 0.3, 0.6, 0.4, 0.9, 0.2, 0.6];
      var x0 = 100, cw = 70, gp = 10, y0 = 250;
      var cells = [], labs = [];
      for (var i = 0; i < 8; i++) {
        cells.push(S("rect", { x: x0 + i * (cw + gp), y: y0, width: cw, height: 44, rx: 4, fill: C.grey, opacity: 0 }, g));
        labs.push(TX(g, x0 + i * (cw + gp) + cw / 2, y0 + 28, "x" + al[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 60, y0 + 28, "H", { "font-size": 16, fill: C.sub });
      TX(g, 60, y0 + 62, "alpha", { "font-size": 15, fill: C.purple });
      /* cumulative path */
      var cum = [], s = 0;
      for (var j = 0; j < 8; j++) { s += al[j]; cum.push(s); }
      var d = "M" + x0 + " 210";
      for (var k = 0; k < 8; k++) d += " L" + (x0 + k * (cw + gp) + cw / 2) + " " + (210 - cum[k] * 26);
      var path = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var thr = S("line", { x1: x0 - 20, y1: 184, x2: x0 + 8 * (cw + gp), y2: 184, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 5", opacity: 0 }, g);
      TX(g, x0 + 8 * (cw + gp) + 8, 180, "beta = 1", { "font-size": 14, fill: C.dim, opacity: 0 });
      var thrTx = g.lastChild;
      /* fire points at cumulative 1, 2, 3 */
      var fires = [];
      [2, 4, 5].forEach(function (i, idx) {
        var cy = 210 - cum[i] * 26;
        fires.push(S("circle", { cx: x0 + i * (cw + gp) + cw / 2, cy: cy, r: 6, fill: C.teal, opacity: 0 }, g));
        fires.push(S("rect", { x: x0 + i * (cw + gp) + cw / 2 - 24, y: cy - 40, width: 48, height: 28, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
        fires.push(TX(g, x0 + i * (cw + gp) + cw / 2, cy - 21, "Ea" + (idx + 1), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 60, 350, "Sum of weights = 3.8 predicts the token count; MAE loss |N - sum alpha| calibrates it.", { "font-size": 16 });
      var n2 = TX(g, 60, 376, "Dynamic beta = sum / ceil(sum) = 0.95 makes the fire count match the predicted count.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var fc = fade(t, 0, 0.2);
          cells.forEach(function (e) { e.setAttribute("opacity", fc); });
          labs.forEach(function (e) { e.setAttribute("opacity", fc); });
          var fp = fade(t, 0.15, 0.45);
          path.setAttribute("opacity", fp); thr.setAttribute("opacity", fp); thrTx.setAttribute("opacity", fp);
          fires.forEach(function (e, i) {
            e.setAttribute("opacity", fade(t, 0.3 + i * 0.08, 0.42 + i * 0.08));
          });
          var fn = fade(t, 0.6, 0.8);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 3: the substitution blow-up ============ */
  step("On 20,000 hours, vanilla NAR does not drop or add tokens - it substitutes them.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var groups = [
        { name: "insertion", v: [0.012, 0.017, 0.014] },
        { name: "deletion", v: [0.021, 0.019, 0.018] },
        { name: "substitution", v: [0.065, 0.086, 0.071] }
      ];
      var cols = [C.blue, C.orange, C.grey];
      var names = ["AR", "vanilla NAR", "Paraformer"];
      var base = 400, sc = 2600;
      var bars = [], gl = [];
      groups.forEach(function (gr, gi) {
        var gx = 170 + gi * 250;
        gl.push(TX(g, gx + 85, 428, gr.name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
        gr.v.forEach(function (v, si) {
          var h = v * sc;
          bars.push(S("rect", { x: gx + si * 58, y: base - h, width: 44, height: h, rx: 3, fill: cols[si], opacity: 0 }, g));
          bars.push(TX(g, gx + si * 58 + 22, base - h - 8, v.toFixed(3), { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        });
      });
      names.forEach(function (nm, i) {
        S("rect", { x: 60 + i * 150, y: 140, width: 18, height: 14, rx: 3, fill: cols[i] }, g);
        TX(g, 86 + i * 150, 152, nm, { "font-size": 15, fill: C.sub });
      });
      var n1 = TX(g, 60, 200, "Conditional independence: a token cannot borrow context,", { "font-size": 16 });
      var n2 = TX(g, 60, 224, "so context-dependent words get swapped. GLM sampling cuts", { "font-size": 16 });
      var n3 = TX(g, 60, 248, "substitution from 0.086 to 0.071 - most of the gain (Figure 1).", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          bars.forEach(function (e, i) {
            e.setAttribute("opacity", fade(t, 0.05 + (i / bars.length) * 0.5, 0.2 + (i / bars.length) * 0.5));
          });
          gl.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.1, 0.3)); });
          var fn = fade(t, 0.55, 0.8);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn); n3.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 4: the glancing sampler ============ */
  step("Training only: reveal a few true tokens so the parallel decoder finally sees context.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var Y = ["ta", "shi", "re", "re", "ma"];
      var Yp = ["ta", "leng", "re", "re", "ma"];
      var swap = [1, 2];
      var x0 = 220, cw = 90, gp = 14;
      function row(y, vals, lab, style) {
        TX(g, 60, y + 26, lab, { "font-size": 15, fill: C.sub });
        var out = [];
        vals.forEach(function (v, i) {
          var col = style(i);
          out.push(S("rect", { x: x0 + i * (cw + gp), y: y, width: cw, height: 40, rx: 6, fill: "#141b23", stroke: col, "stroke-width": 2, opacity: 0 }, g));
          out.push(TX(g, x0 + i * (cw + gp) + cw / 2, y + 26, v, { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        });
        return out;
      }
      var r1 = row(150, Y, "target Y", function () { return C.line; });
      var r2 = row(230, Yp, "draft Y'", function (i) { return Y[i] === Yp[i] ? C.line : C.red; });
      var r3 = row(320, ["Ea", "Ec", "Ec", "Ea", "Ea"], "semantic Es", function (i) { return swap.indexOf(i) >= 0 ? C.teal : C.blue; });
      var n1 = TX(g, 60, 430, "d = Hamming(Y, Y') = 2  ->  swap ceil(lambda * d) = 2 slots with true embeddings Ec.", { "font-size": 16, fill: C.ink });
      var n2 = TX(g, 60, 456, "Pass 2 predicts the swapped tokens conditioned on the rest: that is the glancing context.", { "font-size": 16 });
      var n3 = TX(g, 770, 345, "inactive at", { "font-size": 14, fill: C.dim });
      var n4 = TX(g, 770, 365, "inference", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          r1.forEach(function (e) { e.setAttribute("opacity", fade(t, 0, 0.15)); });
          r2.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.15, 0.35)); });
          r3.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.35, 0.6)); });
          var fx = fade(t, 0.55, 0.75);
          n1.setAttribute("opacity", fx); n2.setAttribute("opacity", fx);
          n3.setAttribute("opacity", fx); n4.setAttribute("opacity", fx);
        }
      };
    });

  /* ============ SCENE 5: MWER negative sampling ============ */
  step("Greedy NAR has one path, so MWER fabricates wrong candidates by masking top-1 tokens.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var toks = ["t1", "t2", "t3", "t4", "t5"];
      var cells = [];
      toks.forEach(function (tk, i) {
        var masked = i === 2;
        cells.push(S("rect", { x: 70 + i * 74, y: 190, width: 62, height: 40, rx: 6, fill: "#141b23", stroke: masked ? C.teal : C.line, "stroke-width": 2, opacity: 0 }, g));
        cells.push(TX(g, 70 + i * 74 + 31, 216, masked ? "[M]" : tk, { "font-size": 15, fill: masked ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 }));
      });
      var t1 = TX(g, 70, 165, "greedy hypothesis (top-1 tokens)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var a1 = arrow(g, 260, 250, 260, 285, C.teal);
      var t2 = TX(g, 90, 310, "mask one top-1 token at random -> negative candidate", { "font-size": 15, fill: C.sub, opacity: 0 });
      var b1 = box(g, 520, 160, 380, 70, ["L_total = gamma * L_CE + L_MAE + L_Nwerr"], C.teal);
      var b2 = box(g, 520, 250, 380, 56, ["L_MAE: |N - sum alpha| keeps the count honest"], C.line);
      var b3 = box(g, 520, 320, 380, 56, ["MWER: rank by word error, not likelihood"], C.line);
      return {
        update: function (t) {
          cells.forEach(function (e) { e.setAttribute("opacity", fade(t, 0, 0.2)); });
          t1.setAttribute("opacity", fade(t, 0, 0.2));
          var fa = fade(t, 0.25, 0.45);
          a1.setAttribute("opacity", fa); t2.setAttribute("opacity", fa);
          var fb = fade(t, 0.45, 0.7);
          b1.forEach(function (e) { e.setAttribute("opacity", fb); });
          var fc = fade(t, 0.6, 0.85);
          b2.forEach(function (e) { e.setAttribute("opacity", fc); });
          b3.forEach(function (e) { e.setAttribute("opacity", fc); });
        }
      };
    });

  /* ============ SCENE 6: headline ============ */
  step("Same accuracy as AR at a fraction of the decode time, on benchmarks and at 20,000 hours.",
    "Gao, Zhang, McLoughlin, Yan — Interspeech 2022",
    function (g) {
      var base = 400;
      TX(g, 240, 150, "CER test, AISHELL-1 (%)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 640, 150, "RTF on V100", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var cer = [{ x: 110, v: 5.2, c: C.grey, n: "AR" }, { x: 210, v: 5.3, c: C.grey, n: "vanilla" }, { x: 310, v: 5.2, c: C.teal, n: "Paraformer" }];
      var rtf = [{ x: 560, v: 0.210, c: C.grey, n: "AR" }, { x: 660, v: 0.0168, c: C.teal, n: "Paraformer" }];
      var bars = [];
      cer.forEach(function (b) {
        var h = b.v * 34;
        bars.push(S("rect", { x: b.x, y: base - h, width: 60, height: h, rx: 3, fill: b.c, opacity: 0 }, g));
        bars.push(TX(g, b.x + 30, base - h - 8, b.v.toFixed(1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        bars.push(TX(g, b.x + 30, 424, b.n, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      rtf.forEach(function (b) {
        var h = b.v * 900;
        bars.push(S("rect", { x: b.x, y: base - h, width: 60, height: Math.max(h, 3), rx: 3, fill: b.c, opacity: 0 }, g));
        bars.push(TX(g, b.x + 30, base - Math.max(h, 3) - 8, b.v.toFixed(4), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        bars.push(TX(g, b.x + 30, 424, b.n, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 60, 462, "Industrial 20,000 h: far-field 14.07 vs 13.76 CER.", { "font-size": 15 });
      var n2 = TX(g, 60, 484, "Paraformer-63M beats AR-41M: 6.0% rel, 7.4x faster.", { "font-size": 15 });
      var counters = makeCounters(g, [
        { x: 770, c: C.teal, label: "CER, AR 5.2" },
        { x: 890, c: C.teal, label: "faster than AR" }
      ]);
      return {
        update: function (t) {
          bars.forEach(function (e, i) {
            e.setAttribute("opacity", fade(t, 0.05 + (i / bars.length) * 0.45, 0.2 + (i / bars.length) * 0.45));
          });
          var fn = fade(t, 0.5, 0.7);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
          counters.set(fn > 0.6 ? ["5.2", "12.5x"] : ["", ""]);
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Paraformer", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gao, Zhang, McLoughlin, Yan, Interspeech 2022 — can one parallel pass match an AR transformer?",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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