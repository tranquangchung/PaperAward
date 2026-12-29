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
    attrs = attrs || {};
    var t = S("text", { x: x, y: y }, parent);
    if (attrs.fill !== undefined) t.setAttribute("fill", attrs.fill);
    if (attrs["font-size"] !== undefined) t.setAttribute("font-size", attrs["font-size"]);
    if (attrs["font-weight"] !== undefined) t.setAttribute("font-weight", attrs["font-weight"]);
    if (attrs["text-anchor"] !== undefined) t.setAttribute("text-anchor", attrs["text-anchor"]);
    if (attrs["font-style"] !== undefined) t.setAttribute("font-style", attrs["font-style"]);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6" };

  function arrow(g, x1, y1, x2, y2, color, w) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var p = "M" + x2 + " " + y2 +
      " L" + (x2 - hl * Math.cos(a - 0.42)) + " " + (y2 - hl * Math.sin(a - 0.42)) +
      " L" + (x2 - hl * Math.cos(a + 0.42)) + " " + (y2 - hl * Math.sin(a + 0.42)) + " Z";
    S("path", { d: p, fill: color }, g);
  }

  function box(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c25", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }

  /* Draw a row of colored text parts at (x,y). Returns the end-x. */
  function seg(parent, x, y, parts, size) {
    var t = S("text", { x: x, y: y, "font-size": size || 17 }, parent);
    for (var i = 0; i < parts.length; i++) {
      var ts = S("tspan", { fill: parts[i][1] || C.ink }, t);
      var s = parts[i][0];
      if (i === 0) s = s.replace(/^ +/, "\u00a0");
      if (i === parts.length - 1) s = s.replace(/ +$/, "\u00a0");
      ts.textContent = s;
    }
    var len = t.getComputedTextLength();
    return x + len + 14;
  }

  function makeCounters(parent, defs) {
    var items = [], i;
    for (i = 0; i < defs.length; i++) {
      var d = defs[i];
      var big = TX(parent, d.x, 442, "0", { "font-size": 40, "font-weight": 800, fill: d.color, "text-anchor": "middle" });
      var lab = TX(parent, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      items.push({ big: big, lab: lab, d: d });
    }
    return {
      set: function (vals) {
        for (var i = 0; i < items.length; i++) {
          var it = items[i], v = vals[i];
          if (it.d.prefix) it.big.textContent = it.d.prefix + fmt(v) + (it.d.suffix || "");
          else it.big.textContent = fmt(v) + (it.d.suffix || "");
        }
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;
  /* ── Scene 1: standard FT vs prompt-based FT ── */
  step("Standard fine-tuning bolts a new output head onto RoBERTa — with only 16 training examples per class it overfits.",
    "Standard FT: new 2,048-param softmax head; prompt FT: reuse the LM's own vocab via [MASK]",
    function (g) {
      var gL = S("g", {}, g), gR = S("g", {}, g), i;
      box(gL, 40, 110, 420, 280, C.line);
      box(gR, 500, 110, 420, 280, C.line);
      TX(gL, 60, 140, "Standard fine-tuning", { "font-size": 20, "font-weight": 700, fill: C.red });
      TX(gR, 520, 140, "Prompt-based fine-tuning (LM-BFF)", { "font-size": 20, "font-weight": 700, fill: C.teal });
      var encL = box(gL, 90, 300, 320, 56, C.blue, "#12202e");
      TX(gL, 250, 334, "RoBERTa-large encoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      var head = box(gL, 150, 190, 200, 52, C.red, "#2a1520");
      TX(gL, 250, 212, "NEW softmax head", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(gL, 250, 231, "2 × 1,024 weights", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(gL, 250, 298, 250, 244, C.blue, 2);
      TX(gL, 250, 275, "[CLS] vector", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var warn = TX(gL, 250, 175, "16 examples/class → overfits", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      var encR = box(gR, 550, 300, 320, 56, C.blue, "#12202e");
      TX(gR, 710, 334, "RoBERTa-large (frozen-ish)", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      var maskTok = TX(gR, 604, 226, "It was ", { "font-size": 18, fill: C.ink });
      var maskBox = S("rect", { x: 676, y: 202, width: 86, height: 34, rx: 6, fill: "#0f2a22", stroke: C.teal, "stroke-width": 2 }, gR);
      var maskTx = TX(gR, 719, 226, "[MASK]", { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      var afterTok = TX(gR, 772, 226, " .", { "font-size": 18, fill: C.ink });
      TX(gR, 710, 275, "answer = reuse LM head → \"great\" / \"terrible\"", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var note = TX(gR, 710, 175, "no new output layer — same vocab weights", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var parts = [gL.children[0], gL.children[1], gL.children[2], gL.children[3], gL.children[4], gL.children[5], gL.children[6],
        gR.children[0], gR.children[1], gR.children[2], gR.children[3], gR.children[4], gR.children[5]];
      return {
        update: function (t) {
          var e = ease(clamp(t, 0, 1));
          warn.setAttribute("opacity", clamp(t * 2 - 0.4, 0, 1));
          note.setAttribute("opacity", clamp(t * 2 - 0.7, 0, 1));
          maskBox.setAttribute("opacity", e);
          maskTx.setAttribute("opacity", e);
        }
      };
    });

  /* ── Scene 2: Eq.1 — cloze softmax over label words ── */
  step("The prompt turns classification into a cloze question: probability of each label word in the [MASK] slot (Eq. 1).",
    "Eq. 1: P(label) = softmax over label words only — no training of a new head needed to read it",
    function (g) {
      var tokRow = S("g", {}, g);
      var x = seg(tokRow, 60, 150, [["Input:  ", C.sub], ["\"<S1> It was ", C.ink], ["[MASK]", C.teal], [".\"", C.ink]], 20);
      TX(g, 60, 200, "Encoder predicts the masked token across RoBERTa's 50,265-word vocab:", { "font-size": 17, fill: C.sub });
      var eqTx = TX(g, 480, 248, "P(l | x)  =  softmax( w\u1d65 · h[MASK] )   over label words l only", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      /* bars for the two label words */
      var barG = S("g", {}, g);
      var labels = [["\"great\"", 0.83, C.teal], ["\"terrible\"", 0.09, C.red], ["other 50,263 words", 0.08, C.dim]];
      var y0 = 292, bh = 34, i;
      var bars = [], txts = [];
      for (i = 0; i < labels.length; i++) {
        var by = y0 + i * 52;
        TX(barG, 280, by + 23, labels[i][0], { "font-size": 16, fill: labels[i][2], "text-anchor": "end" });
        var bar = S("rect", { x: 295, y: by, width: 10, height: bh, rx: 5, fill: labels[i][2] }, barG);
        var pct = TX(barG, 315, by + 23, "", { "font-size": 16, fill: C.ink });
        bars.push(bar); txts.push(pct);
      }
      TX(g, 480, 470, "SST-2: pick the higher label word — the whole \"model\" is 2 vocabulary rows", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var maxW = 470;
      return {
        update: function (t) {
          var i;
          for (i = 0; i < labels.length; i++) {
            var ti = clamp(t * 1.6 - 0.3 - i * 0.15, 0, 1);
            var e = ease(ti);
            bars[i].setAttribute("width", Math.max(2, labels[i][1] * maxW * e));
            txts[i].textContent = Math.round(labels[i][1] * 100 * e) + "%";
          }
          eqTx.setAttribute("opacity", clamp(t * 2, 0, 1));
        }
      };
    });

  /* ── Scene 3: label-word search (Eq. 3) ── */
  step("No hand-designed templates: score every token in the vocab with a frozen LM, keep the top-K as label words (Eq. 3).",
    "Label-word search: 38K candidate tokens × 16 examples → rank by average log-likelihood, keep top 16",
    function (g) {
      TX(g, 60, 135, "For each candidate word w and example x:", { "font-size": 18, fill: C.sub });
      var eq = TX(g, 480, 185, "score(w)  =  (1/|D\u1da0|) Σ log P( w | prompt(x), w )      keep top-K", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      /* vocab pool */
      var pool = S("g", {}, g);
      var words = ["am", "is", "the", "awful", "great", "a", "of", "and", "terrible", "to", ",", "the-", "wonderful", "in", "for", "perfect", "bad", "it", "that", "..."];
      var chipX = 60, chipY = 220, row = 0, chips = [];
      for (var i = 0; i < words.length; i++) {
        var wlen = words[i].length * 10 + 18;
        if (chipX + wlen > 900) { chipX = 60; row++; }
        var ch = box(pool, chipX, chipY + row * 44, wlen, 34, C.line, "#141b24");
        var wt = TX(pool, chipX + wlen / 2, chipY + row * 44 + 22, words[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        chips.push({ ch: ch, wt: wt });
        chipX += wlen + 10;
      }
      TX(g, 480, 400, "38,240 unigram candidates ranked → SST-2 keeps:  wonderful · amazing · great · perfect · beautiful · …", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var keepIdx = [4, 12, 15, 8];
      return {
        update: function (t) {
          eq.setAttribute("opacity", clamp(t * 2, 0, 1));
          for (var i = 0; i < chips.length; i++) {
            var ti = clamp(t * 1.8 - i * 0.05, 0, 1);
            var e = ease(ti);
            var kept = keepIdx.indexOf(i) >= 0;
            var col = kept ? C.teal : C.dim;
            chips[i].ch.setAttribute("stroke", col);
            chips[i].wt.setAttribute("fill", kept && e > 0.6 ? C.ink : C.sub);
            chips[i].ch.setAttribute("opacity", kept ? 1 : 1 - 0.5 * e);
          }
        }
      };
    });

  /* ── Scene 4: T5 template generation (Eq. 4) ── */
  step("Or generate templates: T5 is fine-tuned to write fill-in-the-blank prompts, beam search proposes 100 candidates (Eq. 4).",
    "Template generation: train T5 on (label word, example) pairs to emit cloze questions; beam width 100, rank by LM score",
    function (g) {
      TX(g, 60, 135, "Training T5 (Eq. 4):  maximize  log P( template y | example x, label word w )", { "font-size": 19, fill: C.ink, "font-weight": 600 });
      TX(g, 60, 175, "Input to T5:  \"[label word = good]  [example] This movie was great!\"  →  T5 writes:", { "font-size": 16, fill: C.sub });
      var beams = [
        "\"A film that is [MASK] .  This movie was great!\"",
        "\"This movie was [MASK] . What a film!\"",
        "\"I thought this movie would be [MASK] !\"",
        "\"Overall the movie was [MASK] .\""
      ];
      var i, rows = [];
      for (i = 0; i < beams.length; i++) {
        var y = 215 + i * 48;
        var b = box(g, 80, y, 640, 38, i === 0 ? C.teal : C.line, "#131a23");
        var t2 = TX(g, 96, y + 25, beams[i], { "font-size": 16, fill: i === 0 ? C.ink : C.sub });
        TX(g, 740, y + 25, i === 0 ? "best" : "", { "font-size": 14, fill: C.teal });
        rows.push({ b: b, t: t2 });
      }
      TX(g, 480, 432, "Beam width 100 → 100 templates; each scored by Eq. 1 on the dev set, best kept.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var noteT = TX(g, 480, 462, "Auto prompts reach manual quality: SST-2 92.3 vs 92.7  ·  TREC 88.2 vs 84.8", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var ti = clamp(t * 1.9 - i * 0.2, 0, 1);
            rows[i].b.setAttribute("opacity", ease(ti));
            rows[i].t.setAttribute("opacity", ease(ti));
          }
          noteT.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });
  /* ── Scene 5: demonstrations (in-context examples) ── */
  step("Demonstrations: concatenate one labeled example per class; SBERT ranks train examples and the most similar top 50% win.",
    "Selective demonstrations: embed candidates with SBERT, keep the top 50% most similar to the test example per class",
    function (g) {
      TX(g, 60, 130, "Test example:  \"This movie was great!\"   →   prompt with 2 demonstrations (one per class):", { "font-size": 17, fill: C.ink });
      var demo1 = box(g, 60, 150, 400, 62, C.teal, "#10231d");
      seg(g, 76, 176, [["pos:  ", C.teal], ["\"What a nasty plot!\"", C.ink]], 16);
      TX(g, 76, 200, "→ terrible", { "font-size": 15, fill: C.sub });
      var demo2 = box(g, 480, 150, 400, 62, C.blue, "#12202e");
      seg(g, 496, 176, [["neg:  ", C.blue], ["\"It was awesome!\"", C.ink]], 16);
      TX(g, 496, 200, "→ great", { "font-size": 15, fill: C.sub });
      var q = box(g, 270, 240, 420, 54, C.orange, "#241d10");
      TX(g, 480, 263, "\"This movie was great!\"  →  [MASK]", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 284, "one example per label, closest to the test point", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* similarity ranking */
      TX(g, 60, 340, "SBERT similarity of 16 training candidates to the test example:", { "font-size": 16, fill: C.sub });
      var sims = [0.91, 0.87, 0.72, 0.66, 0.41, 0.22];
      var names = ["#3", "#7", "#11", "#2", "#15", "#9"];
      var i, bars = [];
      for (i = 0; i < sims.length; i++) {
        var y = 356 + i * 22, keep = i < 3;
        TX(g, 130, y + 14, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var bar = S("rect", { x: 145, y: y, width: 10, height: 16, rx: 4, fill: keep ? C.teal : C.dim }, g);
        var v = TX(g, 145 + sims[i] * 480 + 8, y + 14, "", { "font-size": 13, fill: keep ? C.ink : C.dim });
        bars.push({ bar: bar, v: v, sim: sims[i], keep: keep, maxW: 480 });
      }
      TX(g, 700, 372, "top 50%", { "font-size": 14, fill: C.teal });
      var eff = TX(g, 480, 490 - 4, "", { "font-size": 0, fill: C.bg });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var ti = clamp(t * 1.7 - i * 0.1, 0, 1);
            var e = ease(ti);
            bars[i].bar.setAttribute("width", Math.max(2, bars[i].sim * bars[i].maxW * e));
            bars[i].v.textContent = bars[i].sim.toFixed(2);
            bars[i].v.setAttribute("opacity", ti);
          }
          eff.setAttribute("opacity", 0);
        }
      };
    });

  /* ── Scene 6: headline result ── */
  step("Headline: 16 labeled examples per class beat 100,000-example fine-tuning on 4 of 8 tasks — +11% average, +30% on SNLI.",
    "Table 3, RoBERTa-large, K=16: SST-2 92.7 · SNLI 48.4→77.5 · MNLI 70.0 · STS-B 76.4",
    function (g) {
      TX(g, 480, 128, "Low-resource accuracy (K = 16 examples per class)", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var rows = [
        ["SST-2", 63.0, 92.7, 95.0],
        ["SNLI", 48.4, 77.5, 92.6],
        ["TREC", 84.8, 89.4, 89.8],
        ["STS-B", 53.5, 76.4, 91.3]
      ];
      var x0 = 220, maxW = 380, i;
      var maxVal = 100;
      TX(g, x0 - 12, 168, "FT (100k)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 - 12, 188, "manual prompt", { "font-size": 14, fill: C.red, "text-anchor": "end" });
      TX(g, x0 - 12, 208, "LM-BFF full", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var barsG = S("g", {}, g), valTx = [];
      for (i = 0; i < rows.length; i++) {
        var yBase = 212 + i * 58;
        TX(g, 60, yBase + 30, rows[i][0], { "font-size": 17, "font-weight": 700, fill: C.ink });
        var vals = [rows[i][1], rows[i][2], rows[i][3]];
        var cols = [C.dim, C.red, C.teal];
        for (var j = 0; j < 3; j++) {
          var by = yBase + j * 18 - 6;
          var bar = S("rect", { x: x0, y: by, width: 4, height: 14, rx: 4, fill: cols[j], opacity: j === 1 ? 0.85 : 1 }, barsG);
          var vt = TX(barsG, x0 + 10, by + 13, "", { "font-size": 13, fill: cols[j] === C.dim ? C.sub : C.ink });
          valTx.push({ bar: bar, vt: vt, val: vals[j], row: i, col: j });
        }
      }
      var hl1 = TX(g, 480, 450, "manual prompt alone:  +11% average over fine-tuning", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 600 });
      var hl2 = TX(g, 480, 478, "SNLI:  48.4  →  77.5   (+30 points)", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < valTx.length; i++) {
            var it = valTx[i];
            var ti = clamp(t * 1.8 - it.row * 0.15 - it.col * 0.08, 0, 1);
            var e = ease(ti);
            it.bar.setAttribute("width", Math.max(3, it.val / maxVal * maxW * e));
            it.vt.textContent = (it.val * e).toFixed(1);
            it.vt.setAttribute("x", x0 + it.val / maxVal * maxW * e + 10);
          }
          hl1.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
          hl2.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
        }
      };
    });

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "LM-BFF: Few-shot Learning with Prompts", { "font-size": 31, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "Gao, Fisch & Chen \u00b7 ACL 2021 \u2014 reframe classification as cloze, and 16 examples beat 100k labels", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();