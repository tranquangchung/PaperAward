/* ROME (NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rome-neurips2022.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: the state grid — where could a fact live? ---------- */
  step("ROME studies one question: where does GPT store a fact? It views the network as a grid of hidden states, rows = tokens, columns = layers. Every cell h_i^(l) is built from the layer below plus attention plus the MLP - and the fact 'The Space Needle is located in the city of -> Seattle' is stored somewhere in this grid.",
    "states h_i^(l): rows = tokens, columns = layers (48 in GPT-2 XL)",
    function (g) {
      panel(g, 40, 110, 560, 330, "The grid of hidden states", C.blue);
      var toks = ["The", "Space", "Needle", "is", "city", "of"];
      var cells = [];
      TX(g, 60, 160, "tokens", { "font-size": 13, fill: C.dim });
      for (var c = 0; c < 6; c++) TX(g, 210 + c * 62, 160, "L" + (c + 1), { "font-size": 13, fill: C.dim });
      for (var r = 0; r < 6; r++) {
        var subj = r === 2;
        TX(g, 60, 196 + r * 38, toks[r], { "font-size": 14, fill: subj ? C.teal : C.sub, "font-weight": subj ? 700 : 400 });
        for (var c2 = 0; c2 < 6; c2++) {
          var v = 0.25 + 0.55 * Math.abs(Math.sin(r * 1.7 + c2 * 0.9));
          cells.push({ n: S("rect", { x: 200 + c2 * 62, y: 178 + r * 38, width: 54, height: 30, rx: 5,
            fill: subj ? "rgba(45,212,167," + (0.15 + 0.5 * v).toFixed(2) + ")" : "rgba(90,167,240," + (0.10 + 0.35 * v).toFixed(2) + ")",
            stroke: subj ? C.teal : C.line, "stroke-width": subj ? 1.6 : 1 }, g), c: c2, r: r });
        }
      }
      TX(g, 60, 420, "teal row = subject token 'Needle'  (48 layers shown schematically)", { "font-size": 13, fill: C.dim });
      panel(g, 640, 110, 280, 330, "output: next-object logits", C.teal);
      var objs = [["Seattle", 0.98, C.teal], ["Portland", 0.01, C.dim], ["Rome", 0.005, C.dim]];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y0 = 200 + i * 70;
        TX(g, 660, y0 - 8, objs[i][0], { "font-size": 15, fill: objs[i][2], "font-weight": 700 });
        S("rect", { x: 660, y: y0, width: 240, height: 16, rx: 4, fill: C.line }, g);
        bars.push({ n: S("rect", { x: 660, y: y0, width: 0, height: 16, rx: 4, fill: objs[i][2] }, g), w: 240 * objs[i][1] });
        TX(g, 660, y0 + 34, "P = " + objs[i][1].toFixed(2), { "font-size": 13, fill: C.dim });
      }
      arrow(g, 604, 275, 636, 275, C.dim);
      return { update: function (t) {
        for (var i = 0; i < cells.length; i++) {
          cells[i].n.setAttribute("opacity", clamp(t * 9 - cells[i].c * 1.3 - cells[i].r * 0.12, 0, 1));
        }
        var e = ease(clamp(t * 1.6 - 0.9, 0, 1));
        for (var j = 0; j < bars.length; j++) bars[j].n.setAttribute("width", bars[j].w * e);
      } };
    });

  /* ---------- scene 2: causal tracing — clean vs corrupted run ---------- */
  step("Causal tracing runs G twice. Clean run: the model predicts Seattle with probability 0.98. Corrupted run: right after embedding, Gaussian noise is added to the subject-token embeddings - the subject is obfuscated, and the prediction collapses to 0.03. The gap tells us the subject's information got destroyed somewhere downstream.",
    "corrupt the subject embedding: h(0) <- h(0) + eps,  eps ~ N(0, nu^2)",
    function (g) {
      panel(g, 40, 110, 420, 300, "(a) clean run", C.teal);
      panel(g, 500, 110, 420, 300, "(b) corrupted run", C.red);
      var toks = ["The", "Space", "Needle", "is", "in", "downtown"];
      function prompt(x0, corrupt) {
        var chips = [];
        for (var i = 0; i < toks.length; i++) {
          var hot = corrupt && i === 2;
          chips.push(S("rect", { x: x0 + i * 64, y: 160, width: 58, height: 34, rx: 7,
            fill: hot ? "rgba(244,88,122,0.25)" : "rgba(90,167,240,0.12)",
            stroke: hot ? C.red : C.line, "stroke-width": hot ? 2 : 1 }, g));
          TX(g, x0 + i * 64 + 29, 182, toks[i], { "font-size": 12, fill: hot ? C.red : C.sub, "text-anchor": "middle" });
        }
        if (corrupt) TX(g, x0 + 2 * 64 + 29, 216, "h(0) + eps", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
        return chips;
      }
      prompt(60, false);
      var chips2 = prompt(520, true);
      function bar(x0, label, color) {
        S("rect", { x: x0, y: 260, width: 340, height: 20, rx: 5, fill: C.line }, g);
        var b = S("rect", { x: x0, y: 260, width: 0, height: 20, rx: 5, fill: color }, g);
        TX(g, x0, 246, label, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var val = TX(g, x0 + 348, 276, "", { "font-size": 15, fill: color, "font-weight": 700 });
        return { b: b, val: val };
      }
      var barA = bar(60, "P[Seattle]", C.teal);
      var barB = bar(520, "P[Seattle]", C.red);
      panel(g, 40, 424, 880, 62, "", C.dim);
      TX(g, 480, 452, "the corrupted run cannot find the subject - so the fact's computation must depend on it", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 474, "next: patch single states back one at a time to see WHICH ones matter", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(clamp(t * 1.5 - 0.35, 0, 1));
        barA.b.setAttribute("width", 333 * ease(clamp(t * 2, 0, 1)));
        barA.val.textContent = "0.98";
        barB.b.setAttribute("width", lerp(333, 10, e));
        barB.val.textContent = (0.98 - 0.95 * e).toFixed(2);
        for (var i = 0; i < chips2.length; i++) {
          if (i === 2) chips2[i].setAttribute("opacity", 0.75 + 0.25 * Math.sin(t * 25));
        }
      } };
    });

  /* ---------- scene 3: patch one state back — the indirect effect ---------- */
  step("Corrupted-with-restoration: run on the noisy embeddings, but copy ONE clean state back in. Patching a single mid-layer state at the subject token restores most of the probability - the indirect effect of that one state is large. Repeat over every state and every position, averaged over 1000 statements, and you get a map of where the fact lives.",
    "patch one mid-layer state at the subject -> prediction returns",
    function (g) {
      panel(g, 40, 110, 460, 330, "corrupted grid + one patched cell", C.blue);
      var cells = [];
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        var patch = r === 2 && c === 2;
        cells.push(S("rect", { x: 150 + c * 52, y: 180 + r * 40, width: 46, height: 32, rx: 5,
          fill: patch ? "rgba(45,212,167,0.55)" : "rgba(244,88,122,0.14)",
          stroke: patch ? C.teal : C.line, "stroke-width": patch ? 2 : 1 }, g));
      }
      TX(g, 60, 205, "Needle", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 245, "tokens", { "font-size": 13, fill: C.dim });
      TX(g, 150, 168, "layers L1 ... L6", { "font-size": 13, fill: C.dim });
      box(g, 150, 400, 130, 30, "clean h(2,3)", C.teal, 13);
      arrow(g, 282, 415, 330, 415, C.teal);
      arrow(g, 330, 415, 330, 300, C.teal);
      var pulse = S("circle", { cx: 330, cy: 415, r: 6, fill: C.teal }, g);
      TX(g, 360, 420, "copy the clean state in", { "font-size": 13, fill: C.dim });
      panel(g, 540, 110, 380, 330, "P[Seattle]", C.teal);
      S("rect", { x: 580, y: 380, width: 300, height: 24, rx: 6, fill: C.line }, g);
      var bar = S("rect", { x: 580, y: 380, width: 9, height: 24, rx: 6, fill: C.teal }, g);
      var val = TX(g, 580, 360, "0.03", { "font-size": 26, fill: C.red, "font-weight": 800 });
      TX(g, 580, 428, "corrupted: 0.03", { "font-size": 13, fill: C.dim });
      TX(g, 760, 428, "patched: 0.95", { "font-size": 13, fill: C.teal });
      TX(g, 730, 200, "one state,", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 730, 230, "one position,", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 730, 260, "most of the fact", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        var e = ease(clamp(t * 1.6 - 0.45, 0, 1));
        bar.setAttribute("width", lerp(9, 285, e));
        val.textContent = (0.03 + 0.92 * e).toFixed(2);
        val.setAttribute("fill", e > 0.5 ? C.teal : C.red);
        var u = (t * 1.2) % 1;
        pulse.setAttribute("cx", u < 0.5 ? lerp(330, 330, u * 2) : 330);
        pulse.setAttribute("cy", u < 0.5 ? 415 : lerp(415, 276, (u - 0.5) * 2));
      } };
    });

  /* ---------- scene 4: the AIE heatmap — an early site in the MLPs ---------- */
  step("Averaged over 1000 statements, the per-state indirect effects peak at an early site: mid-layer MLPs at the last subject token. The MLP-only map carries 6.6% of the effect there versus 1.6% for attention-only patches - the fact is stored in the MLPs, which is exactly the key-value memory ROME can edit.",
    "early site: mid-layer MLPs @ last subject token - AIE 8.7%",
    function (g) {
      panel(g, 40, 110, 520, 330, "AIE heatmap (layers x positions)", C.purple);
      var heat = [];
      for (var r = 0; r < 10; r++) for (var c = 0; c < 8; c++) {
        var d = Math.abs(r - 4) + Math.abs(c - 2) * 1.4;
        var v = Math.max(0, 1 - d / 5) * (0.5 + 0.5 * Math.abs(Math.sin(r * 2.1 + c)));
        heat.push({ n: S("rect", { x: 170 + c * 44, y: 175 + r * 26, width: 38, height: 22, rx: 4,
          fill: "rgba(244,88,122," + (0.08 + 0.8 * v).toFixed(2) + ")", stroke: C.line }, g), r: r, c: c });
      }
      S("rect", { x: 256, y: 277, width: 42, height: 26, rx: 5, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 60, 190, "L1-5", { "font-size": 13, fill: C.dim });
      TX(g, 60, 290, "L6-24", { "font-size": 13, fill: C.dim });
      TX(g, 60, 400, "L25-48", { "font-size": 13, fill: C.dim });
      TX(g, 170, 163, "pos: tokens of the statement", { "font-size": 13, fill: C.dim });
      TX(g, 300, 460, "peak: mid layers, last subject token", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      panel(g, 600, 110, 320, 330, "path-specificity at the peak", C.orange);
      function vbar(x0, label, pct, color, hmax) {
        S("rect", { x: x0, y: 400, width: 70, height: 4, fill: C.line }, g);
        var b = S("rect", { x: x0, y: 400, width: 70, height: 0, fill: color }, g);
        TX(g, x0 + 35, 424, label, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var t2 = TX(g, x0 + 35, 392 - hmax, pct, { "font-size": 15, fill: color, "text-anchor": "middle", "font-weight": 700 });
        return { b: b, h: hmax, t: t2 };
      }
      var b1 = vbar(640, "MLP-only", "6.6%", C.teal, 150);
      var b2 = vbar(760, "attention", "1.6%", C.orange, 36);
      TX(g, 905, 470, "", { "font-size": 12 });
      TX(g, 760, 175, "MLP carries 4x", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 760, 200, "the effect", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < heat.length; i++) {
          heat[i].n.setAttribute("opacity", clamp(t * 12 - heat[i].r * 0.7, 0, 1));
        }
        var e = ease(clamp(t * 1.5 - 0.6, 0, 1));
        b1.b.setAttribute("height", b1.h * e); b1.b.setAttribute("y", 400 - b1.h * e);
        b2.b.setAttribute("height", b2.h * e); b2.b.setAttribute("y", 400 - b2.h * e);
      } };
    });

  /* ---------- scene 5: the rank-one edit — write k* -> v* ---------- */
  step("ROME edits the early site directly. The key k* is the mean MLP activation at the subject token over 50 sampled contexts; the value v* = 'Paris' is found by optimizing object probability plus a KL term that keeps the model's sense of what the subject IS. One rank-one update, W + Lambda (C^-1 k*)^T, writes the new fact into a single MLP layer - no retraining, and the old facts stay.",
    "ROME: W <- W + Lambda (C^-1 k*)^T  writes  k* -> 'Paris'",
    function (g) {
      panel(g, 40, 110, 300, 330, "MLP at the early site", C.teal);
      box(g, 70, 150, 240, 40, "a_i + h_i", C.line, 14);
      arrow(g, 190, 192, 190, 214, C.dim);
      box(g, 70, 216, 240, 40, "W_fc,  sigma(.)", C.line, 14);
      arrow(g, 190, 258, 190, 280, C.dim);
      var kbox = box(g, 70, 282, 240, 44, "k*  (mean activation)", C.teal, 14);
      arrow(g, 190, 328, 190, 350, C.dim);
      box(g, 70, 352, 240, 40, "W_proj  ->  m_i", C.line, 14);
      TX(g, 190, 420, "key collected from 50 contexts", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 344, 304, 420, 304, C.purple);
      var token = S("rect", { x: 424, y: 284, width: 120, height: 40, rx: 9, fill: "rgba(192,132,252,0.15)", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 484, 310, "v* = Paris", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 484, 350, "value: object prob + essence KL", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 548, 304, 610, 304, C.purple);
      panel(g, 612, 110, 308, 330, "rank-one update", C.purple);
      TX(g, 766, 180, "W_hat = W + Lambda (C^-1 k*)^T", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 766, 220, "Lambda = (v* - W k*) /", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 766, 244, "((C^-1 k*)^T k*)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 766, 290, "C = K K^T pre-cached:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 766, 312, "old keys keep their values", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 766, 334, "one layer, one MLP edited", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 766, 356, "seconds, no GPU training", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(clamp(t * 1.5 - 0.4, 0, 1));
        token.setAttribute("opacity", 0.3 + 0.7 * e);
        kbox.setAttribute("stroke-width", 1.8 + 1.4 * (0.5 + 0.5 * Math.sin(t * 14)));
      } };
    });

  /* ---------- scene 6: results — effective, specific, general ---------- */
  step("The edited GPT-2 XL is tested head to head. On zsRE zero-shot relation extraction, ROME reaches 99.8 efficacy - matching fine-tuning - while keeping specificity at the base level. On COUNTERFACT's never-seen counterfactual statements it scores S = 89.2, ahead of fine-tuning (65.1), constrained FT (66.9), and MEND (57.9), with neighborhood specificity 75.4 versus fine-tuning's 40.4.",
    "zsRE efficacy 99.8  |  COUNTERFACT S = 89.2, NS = 75.4",
    function (g) {
      panel(g, 40, 110, 420, 330, "zsRE: efficacy, GPT-2 XL", C.teal);
      panel(g, 500, 110, 420, 330, "COUNTERFACT: score S", C.purple);
      function bars(x0, data, hmax) {
        var out = [];
        for (var i = 0; i < data.length; i++) {
          var x = x0 + i * ((360 - data.length * 20) / (data.length - 1));
          var b = S("rect", { x: x, y: 400, width: 44, height: 0, rx: 5, fill: data[i][2] }, g);
          var t1 = TX(g, x + 22, 392, data[i][1].toFixed(1), { "font-size": 14, fill: data[i][2], "text-anchor": "middle", "font-weight": 700 });
          TX(g, x + 22, 420, data[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          out.push({ b: b, t: t1, h: hmax * data[i][1] / 100 });
        }
        S("line", { x1: x0 - 10, y1: 400, x2: x0 + 370, y2: 400, stroke: C.line }, g);
        return out;
      }
      var s1 = bars(70, [["base", 22.2, C.dim], ["FT", 99.6, C.orange], ["FT+L", 92.3, C.orange], ["ROME", 99.8, C.teal]], 220);
      var s2 = bars(530, [["base", 30.5, C.dim], ["FT", 65.1, C.orange], ["FT+L", 66.9, C.orange], ["MEND", 57.9, C.orange], ["ROME", 89.2, C.teal]], 220);
      TX(g, 250, 462, "ROME matches fine-tuning on a seen-style benchmark", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 462, "ROME wins on unseen counterfactuals (NS 75.4 vs 40.4)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(clamp(t * 1.4 - 0.25, 0, 1));
        var all = s1.concat(s2);
        for (var i = 0; i < all.length; i++) {
          var h = all[i].h * e;
          all[i].b.setAttribute("height", h);
          all[i].b.setAttribute("y", 400 - h);
          all[i].t.setAttribute("y", 392 - h);
        }
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "ROME: locating and editing a fact inside a GPT", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Causal tracing finds the early-site MLP that stores 'Space Needle -> Seattle'; a rank-one update rewrites it to Paris", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();