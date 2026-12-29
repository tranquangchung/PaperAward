(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); if (attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); } if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var t = S("text", a, parent); t.textContent = str; return t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) { return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g); }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)), fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: whole-model overview ----
  step("One model: two levels of attention over a whole document", "Hierarchical encoder + section/word attention + pointer-generator decoder.", function (g) {
    var doc = BOX(g, 40, 140, 190, 250, C.blue);
    TX(g, 135, 170, "article", { fill: C.blue, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    var secs = [];
    var sn = ["section 1 · intro", "section 2 · methods", "section 3 · results", "…"];
    for (var i = 0; i < 4; i++) {
      var sb = BOX(g, 60, 190 + i * 46, 150, 34, C.line, "#10161d");
      TX(g, 135, 212 + i * 46, sn[i], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      secs.push(sb);
    }
    var enc = BOX(g, 300, 200, 180, 130, C.teal);
    TX(g, 390, 232, "hierarchical", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 390, 254, "encoder", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 390, 284, "BiLSTM words →", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    TX(g, 390, 302, "BiLSTM sections", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var dec = BOX(g, 550, 200, 190, 130, C.orange);
    TX(g, 645, 232, "decoder", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 645, 260, "section attention β", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    TX(g, 645, 282, "word attention α", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    TX(g, 645, 308, "pointer-generator", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var sum = BOX(g, 810, 165, 110, 200, C.teal);
    TX(g, 865, 195, "summary", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    var sl = [];
    for (var r = 0; r < 5; r++) {
      var ln = S("rect", { x: 828, y: 215 + r * 26, width: 74 - (r % 2) * 18, height: 8, rx: 4, fill: C.line }, g);
      sl.push(ln);
    }
    var arrows = [
      ARR(g, 235, 265, 295, 265, C.dim),
      ARR(g, 485, 265, 545, 265, C.dim),
      ARR(g, 745, 265, 805, 265, C.dim)
    ];
    var note = BOX(g, 230, 400, 500, 56, C.line, "#10161d");
    TX(g, 480, 424, "flat attention must average over thousands of words;", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(g, 480, 444, "this model attends to sections first, words inside them", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    var all = [doc, enc, dec, sum, note].concat(secs, sl, arrows);
    return {
      update: function (t) {
        doc.setAttribute("opacity", clamp(t * 6, 0, 1));
        for (var i = 0; i < secs.length; i++) secs[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.05) / 0.15, 0, 1));
        var o = clamp((t - 0.3) / 0.15, 0, 1);
        enc.setAttribute("opacity", o); dec.setAttribute("opacity", clamp((t - 0.45) / 0.15, 0, 1));
        sum.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
        for (var r = 0; r < sl.length; r++) sl[r].setAttribute("opacity", clamp((t - 0.65 - r * 0.04) / 0.12, 0, 1));
        for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp((t - 0.35 - j * 0.12) / 0.15, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 2: hierarchical encoder ----
  step("Hierarchical encoder: words, sections, document", "Word BiLSTMs inside each section; a section-level BiLSTM reads the section states.", function (g) {
    var docbar = BOX(g, 60, 80, 840, 54, C.teal);
    TX(g, 480, 105, "section-level BiLSTM (green in the paper) over section states", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 480, 125, "reads the document the way a reader skims: section by section", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var states = [];
    var groups = [];
    var gcols = [C.blue, C.blue, C.blue];
    var gx = [70, 350, 630];
    for (var s = 0; s < 3; s++) {
      var gb = BOX(g, gx[s], 200, 260, 190, gcols[s]);
      TX(g, gx[s] + 130, 228, "section " + (s + 1) + " · word-level BiLSTM", { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      var cells = [];
      for (var w = 0; w < 5; w++) {
        var cell = S("rect", { x: gx[s] + 18 + w * 46, y: 250, width: 38, height: 30, rx: 6, fill: "#10161d", stroke: C.line }, g);
        TX(g, gx[s] + 37 + w * 46, 270, "w" + (s * 5 + w + 1), { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
        cells.push(cell);
      }
      var st = BOX(g, gx[s] + 85, 320, 90, 40, C.teal, "#10161d");
      TX(g, gx[s] + 130, 345, "h" + ["₁", "₂", "₃"][s], { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      groups.push({ gb: gb, cells: cells, st: st });
      states.push(st);
    }
    var ups = [];
    for (var k = 0; k < 3; k++) {
      ups.push(ARR(g, gx[k] + 130, 315, gx[k] + 130, 288, C.dim));
      ups.push(ARR(g, gx[k] + 130, 196, gx[k] + 130, 140, C.teal));
    }
    var cap = TX(g, 60, 440, "long docs are split into ≤500-token sections; the doc attends to ≤4 sections per window", { fill: C.dim, "font-size": 13 });
    var cap2 = TX(g, 60, 464, "each section state hₜ encodes one coherent chunk — the unit attention will later pick from", { fill: C.dim, "font-size": 13 });
    return {
      update: function (t) {
        docbar.setAttribute("opacity", clamp(t * 4, 0, 1));
        for (var s = 0; s < 3; s++) {
          var go = clamp((t - 0.1 - s * 0.1) / 0.15, 0, 1);
          groups[s].gb.setAttribute("opacity", go);
          for (var w = 0; w < groups[s].cells.length; w++) groups[s].cells[w].setAttribute("opacity", go);
        }
        for (var j = 0; j < ups.length; j++) ups[j].setAttribute("opacity", clamp((t - 0.3 - j * 0.05) / 0.15, 0, 1));
        for (var i = 0; i < states.length; i++) states[i].setAttribute("opacity", clamp((t - 0.4 - i * 0.08) / 0.15, 0, 1));
        var c = clamp((t - 0.7) / 0.15, 0, 1);
        cap.setAttribute("opacity", c); cap2.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 3: two-level attention ----
  step("Section attention β first, word attention α inside it", "The decoder state scores sections; the chosen section's words are then weighted.", function (g) {
    var st = BOX(g, 40, 230, 150, 80, C.orange);
    TX(g, 115, 262, "decoder state", { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 115, 286, "sₜ from last step", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var betaBars = [], betaLabs = [];
    var sn = ["intro", "methods", "results"];
    for (var i = 0; i < 3; i++) {
      var by = 150 + i * 78;
      var b = S("rect", { x: 250, y: by, width: 40, height: 44, rx: 6, fill: C.teal, opacity: 0.25 }, g);
      betaBars.push(b);
      betaLabs.push(TX(g, 300, by + 28, sn[i] + "  →  β score", { fill: C.sub, "font-size": 13 }));
      ARR(g, 195, 270, 245, by + 22, C.dim);
    }
    var pick = BOX(g, 470, 130, 240, 240, C.teal);
    TX(g, 590, 160, "chosen section expands", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    var cells = [], alphas = [];
    for (var w = 0; w < 4; w++) {
      var cell = S("rect", { x: 490 + w * 52, y: 185, width: 44, height: 44, rx: 8, fill: "#10161d", stroke: C.line }, g);
      TX(g, 512 + w * 52, 212, "w" + (w + 1), { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      cells.push(cell);
      alphas.push(TX(g, 512 + w * 52, 252, "α" + (w + 1), { fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0 }));
    }
    var cv = BOX(g, 490, 280, 200, 60, C.blue, "#10161d");
    TX(g, 590, 305, "context vector cₜ", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 590, 327, "weighted sum of word states", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    ARR(g, 590, 235, 590, 275, C.dim);
    ARR(g, 715, 250, 790, 250, C.dim);
    var out = BOX(g, 795, 210, 125, 80, C.orange);
    TX(g, 857, 242, "next word ŷ", { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 857, 266, "via predict net", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    var note = TX(g, 40, 430, "β is computed with the coverage vector; α re-scores words inside the selected section only", { fill: C.dim, "font-size": 13 });
    return {
      update: function (t) {
        st.setAttribute("opacity", clamp(t * 5, 0, 1));
        var hot = 1;
        for (var i = 0; i < 3; i++) {
          var o = clamp((t - 0.1 - i * 0.08) / 0.15, 0, 1);
          betaLabs[i].setAttribute("opacity", o);
          var boost = i === hot ? 0.55 + 0.45 * Math.abs(Math.sin(t * 6)) : 0.2;
          betaBars[i].setAttribute("opacity", o * boost);
        }
        var po = clamp((t - 0.4) / 0.15, 0, 1);
        pick.setAttribute("opacity", po);
        for (var w = 0; w < 4; w++) {
          var cw = clamp((t - 0.45 - w * 0.05) / 0.15, 0, 1);
          cells[w].setAttribute("opacity", po * cw);
          var hi = w === 1;
          alphas[w].setAttribute("opacity", clamp((t - 0.55 - w * 0.06) / 0.15, 0, 1) * (hi ? 0.5 + 0.5 * Math.abs(Math.sin(t * 6)) : 0.5));
          if (hi) { alphas[w].setAttribute("fill", C.teal); cells[w].setAttribute("stroke", C.teal); }
        }
        cv.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
        out.setAttribute("opacity", clamp((t - 0.78) / 0.15, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.85) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 4: coverage + copy gate ----
  step("Coverage vector and the copy gate stop repetition", "covₜ accumulates past attention; the pointer decides copy-vs-generate per step.", function (g) {
    TX(g, 60, 100, "coverage: remember where you already looked", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(g, 60, 124, "covₜ = sum of α over all previous decoding steps", { fill: C.dim, "font-size": 13 });
    var rows = [];
    for (var r = 0; r < 3; r++) {
      var row = [];
      for (var w = 0; w < 8; w++) {
        var cell = S("rect", { x: 60 + w * 44, y: 150 + r * 40, width: 38, height: 32, rx: 6, fill: "#10161d", stroke: C.line }, g);
        row.push(cell);
      }
      TX(g, 428, 172 + r * 40, "step " + (r + 1), { fill: C.dim, "font-size": 12 });
      rows.push(row);
    }
    var hot = [[2, 5], [2, 5, 6], [3, 5, 6]];
    for (var rr = 0; rr < 3; rr++) {
      for (var hh = 0; hh < hot[rr].length; hh++) {
        rows[rr][hot[rr][hh]].setAttribute("data-hot", "1");
      }
    }
    var gate = BOX(g, 560, 120, 340, 240, C.orange);
    TX(g, 730, 152, "pointer-generator gate", { fill: C.orange, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 730, 178, "p(z=1) = σ(linear(hₜ, cₜ, x′ₜ))", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var gen = BOX(g, 590, 210, 130, 60, C.blue, "#10161d");
    TX(g, 655, 235, "generate", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 655, 255, "from vocabulary", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    var cp = BOX(g, 750, 210, 130, 60, C.teal, "#10161d");
    TX(g, 815, 235, "copy", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 815, 255, "word from source", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    ARR(g, 690, 195, 655, 205, C.dim);
    ARR(g, 770, 195, 815, 205, C.dim);
    var ex = TX(g, 590, 310, "rare drug names, numbers, quotes get copied,", { fill: C.sub, "font-size": 13 });
    var ex2 = TX(g, 590, 332, "never mangled by the vocabulary", { fill: C.sub, "font-size": 13 });
    var band = BOX(g, 60, 390, 840, 60, C.line, "#10161d");
    TX(g, 480, 414, "high coverage on a word → its α is pushed down at the next step", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 480, 436, "the model is told what it already read, so it moves on", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var r = 0; r < 3; r++) {
          var reveal = clamp((t - r * 0.18) / 0.15, 0, 1);
          for (var w = 0; w < 8; w++) {
            var cell = rows[r][w];
            var isHot = cell.getAttribute("data-hot") === "1";
            var base = 1;
            cell.setAttribute("opacity", reveal);
            if (isHot) {
              var acc = 0;
              for (var q = 0; q <= r; q++) { for (var hh = 0; hh < hot[q].length; hh++) if (hot[q][hh] === w) acc += 1; }
              var f = clamp(acc / 3, 0, 1);
              cell.setAttribute("fill", "rgb(" + Math.round(lerp(16, 45, f)) + "," + Math.round(lerp(22, 212, f)) + "," + Math.round(lerp(29, 167, f)) + ")");
              cell.setAttribute("stroke", f > 0.6 ? C.teal : C.line);
            }
          }
        }
        var go = clamp((t - 0.5) / 0.15, 0, 1);
        gate.setAttribute("opacity", go);
        var flip = Math.sin(t * 5) > 0;
        gen.setAttribute("opacity", go * (flip ? 1 : 0.45));
        cp.setAttribute("opacity", go * (flip ? 0.45 : 1));
        ex.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
        ex2.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
        band.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 5: headline ROUGE results ----
  step("Headline: beats pointer-generator on ROUGE-1/2/L", "Gains hold on both arXiv and PubMed abstract summarization (Tables 2–3).", function (g) {
    var base = 400, scale = 6.5;
    function chart(x0, name, rows) {
      TX(g, x0, 96, name, { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, x0, 118, "ROUGE F-measure vs the pointer-generator baseline", { fill: C.dim, "font-size": 12 });
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < 4; i++) {
        var x = x0 + i * 92, h = rows[i][1] * scale;
        var b = S("rect", { x: x, y: base, width: 58, height: 0, rx: 4, fill: rows[i][2] }, g);
        bars.push(b);
        vals.push(TX(g, x + 29, base - h - 10, rows[i][1].toFixed(2), { fill: rows[i][2], "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, x + 29, base + 22, rows[i][0], { fill: C.sub, "font-size": 11, "text-anchor": "middle" }));
      }
      S("line", { x1: x0 - 10, y1: base, x2: x0 + 4 * 92, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      return { bars: bars, vals: vals };
    }
    var ax = chart(70, "arXiv dataset", [
      ["R-1 base", 32.06, C.dim], ["R-1 ours", 35.80, C.teal],
      ["R-L base", 9.04, C.dim], ["R-L ours", 11.05, C.blue]
    ]);
    var pm = chart(520, "PubMed dataset", [
      ["R-1 base", 35.86, C.dim], ["R-1 ours", 38.93, C.teal],
      ["R-L base", 10.22, C.dim], ["R-L ours", 15.37, C.blue]
    ]);
    var lg = TX(g, 70, 460, "■ baseline = Pntr-Gen    ■ ours = hierarchical + two-level attention", { fill: C.sub, "font-size": 12 });
    var hl = TX(g, 520, 460, "biggest gap: PubMed ROUGE-L 10.22 → 15.37 (+5.15)", { fill: C.teal, "font-size": 13, "font-weight": 700, opacity: 0 });
    var all = ax.bars.concat(ax.vals, pm.bars, pm.vals);
    return {
      update: function (t) {
        var groups = [ax, pm];
        for (var gi = 0; gi < 2; gi++) {
          for (var i = 0; i < 4; i++) {
            var idx = gi * 4 + i;
            var p = ease(clamp((t - 0.08 * idx) / 0.4, 0, 1));
            var data = groups[gi];
            var v = [32.06, 35.80, 9.04, 11.05, 35.86, 38.93, 10.22, 15.37][idx];
            var h = v * scale * p;
            data.bars[i].setAttribute("y", base - h);
            data.bars[i].setAttribute("height", h);
            data.vals[i].setAttribute("opacity", clamp((t - 0.25 - 0.08 * idx) / 0.15, 0, 1));
          }
        }
        lg.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
        hl.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) { el._pwaDestroy(); }
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.sub, "font-size": 14 });
    wrap.appendChild(svg);
    el.appendChild(wrap);
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var q = parseInt(params.get("step"), 10);
    if (q >= 1 && q <= STEPS.length) idx = q - 1;
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      footerTx.textContent = s.footer;
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.update(1); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();