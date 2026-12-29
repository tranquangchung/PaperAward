/* BoolQ (NAACL 2019) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function bar(g, x, y, h, color) {
    return S('rect', { x: x, y: y, width: 0, height: h, rx: 4, fill: color }, g);
  }
  /* horizontal bar row: label, animated bar, value text */
  function row(g, list, label, y, w, color, valStr, opts) {
    opts = opts || {};
    var lx = opts.lx || 40, bw = opts.bw || 220;
    TX(g, lx, y + 16, label, { fill: C.ink, 'font-size': 15, 'text-anchor': opts.anchorEnd ? 'end' : 'start' });
    var r = bar(g, bw, y, 22, color);
    var v = TX(g, bw + w + 10, y + 16, valStr, { fill: opts.vcolor || C.sub, 'font-size': 15 });
    list.push({ r: r, w: w, el: v, a: opts.a || 0.1, b: opts.b || 0.6 });
    return r;
  }
  function updRows(list, t) {
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      it.r.setAttribute('width', ease(seg(t, it.a, it.b)) * it.w);
    }
  }

  /* ---------- Scene 1: mining the dataset ---------- */
  step(
    "BoolQ mines 16k naturally-occurring yes/no questions from Google search - the first word must be a verb like 'does' or 'is'.",
    "13k mined from search + 3k from NQ train; 62.31% of labels are 'yes'.",
    function (g) {
      chrome(g, "Mining Questions People Actually Ask", "Two-word questions, 108-token passports");
      var fades = [], rows = [];
      TX(g, 40, 122, "A question qualifies only if its first word is:", { fill: C.sub, 'font-size': 15 });
      var words = ["did", "do", "does", "is", "are", "was", "were", "have", "has", "can", "could", "will", "would"];
      for (var i = 0; i < words.length; i++) {
        var cx = 40 + (i % 4) * 100, cy = 136 + Math.floor(i / 4) * 40;
        var r = S('rect', { x: cx, y: cy, width: 88, height: 30, rx: 6, fill: '#1b2530', stroke: C.line }, g);
        A(r, 0.05 + i * 0.025, 0.15 + i * 0.025); fades.push(r);
        var tx = TX(g, cx + 44, cy + 20, words[i], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
        A(tx, 0.05 + i * 0.025, 0.15 + i * 0.025); fades.push(tx);
      }
      var mined = TX(g, 40, 330, "13k questions mined from search", { fill: C.teal, 'font-size': 17, 'font-weight': 700 });
      A(mined, 0.45, 0.6); fades.push(mined);
      TX(g, 40, 362, "Question length", { fill: C.sub, 'font-size': 14 });
      rows.push({ r: bar(g, 180, 348, 18, C.teal), w: 8.9 * 3.2, el: null, a: 0.5, b: 0.75 });
      var qv = TX(g, 180 + 8.9 * 3.2 + 8, 362, "8.9 tokens", { fill: C.teal, 'font-size': 14 });
      A(qv, 0.7, 0.85); fades.push(qv);
      TX(g, 40, 398, "Passage length", { fill: C.sub, 'font-size': 14 });
      rows.push({ r: bar(g, 180, 384, 18, C.blue), w: 108 * 3.2, el: null, a: 0.55, b: 0.85 });
      var pv = TX(g, 180 + 108 * 3.2 + 8, 398, "108 tokens", { fill: C.blue, 'font-size': 14 });
      A(pv, 0.8, 0.95); fades.push(pv);
      var note = TX(g, 40, 448, "The answer hides in a long passage, not the question.", { fill: C.dim, 'font-size': 15 });
      A(note, 0.85, 1); fades.push(note);

      TX(g, 560, 122, "How the 16k was built", { fill: C.sub, 'font-size': 15 });
      var b1 = bar(g, 560, 136, 26, C.teal), b2 = bar(g, 560 + 234, 136, 26, C.blue);
      var l1 = TX(g, 560 + 117, 154, "13k mined", { 'text-anchor': 'middle', fill: '#04231c', 'font-size': 14, 'font-weight': 700 });
      var l2 = TX(g, 560 + 234 + 27, 154, "3k NQ", { 'text-anchor': 'middle', fill: '#0b1526', 'font-size': 13, 'font-weight': 700 });
      var l3 = TX(g, 560 + 288 + 12, 154, "= 16k", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      A(l1, 0.4, 0.55); A(l2, 0.45, 0.6); A(l3, 0.5, 0.65); fades.push(l1, l2, l3);

      TX(g, 560, 200, "Splits", { fill: C.sub, 'font-size': 15 });
      var s1 = bar(g, 560, 214, 26, C.teal), s2 = bar(g, 560 + 188, 214, 26, C.blue), s3 = bar(g, 560 + 252, 214, 26, C.gray);
      var sl1 = TX(g, 560 + 94, 232, "9.4k train", { 'text-anchor': 'middle', fill: '#04231c', 'font-size': 13, 'font-weight': 700 });
      var sl2 = TX(g, 560 + 188 + 32, 232, "3.2k dev", { 'text-anchor': 'middle', fill: '#0b1526', 'font-size': 12, 'font-weight': 700 });
      var sl3 = TX(g, 560 + 252 + 32, 232, "3.2k test", { 'text-anchor': 'middle', fill: '#10141a', 'font-size': 12, 'font-weight': 700 });
      A(sl1, 0.5, 0.65); A(sl2, 0.55, 0.7); A(sl3, 0.6, 0.75); fades.push(sl1, sl2, sl3);

      TX(g, 560, 278, "Labels", { fill: C.sub, 'font-size': 15 });
      var y1 = bar(g, 560, 292, 26, C.teal), y2 = bar(g, 560 + 150, 292, 26, C.gray);
      var yl1 = TX(g, 560 + 75, 310, "62.31% yes", { 'text-anchor': 'middle', fill: '#04231c', 'font-size': 13, 'font-weight': 700 });
      var yl2 = TX(g, 560 + 150 + 45, 310, "37.69% no", { 'text-anchor': 'middle', fill: '#10141a', 'font-size': 13, 'font-weight': 700 });
      A(yl1, 0.6, 0.75); A(yl2, 0.65, 0.8); fades.push(yl1, yl2);

      TX(g, 560, 356, "Quality audit", { fill: C.sub, 'font-size': 15 });
      var aud = TX(g, 560, 380, "90% agreement on 110 examples", { fill: C.teal, 'font-size': 16, 'font-weight': 700 });
      A(aud, 0.75, 0.9); fades.push(aud);

      return {
        update: function (t) {
          fadeAll(fades, t);
          var e = ease(seg(t, 0.3, 0.6));
          b1.setAttribute('width', e * 234); b2.setAttribute('width', e * 54);
          var e2 = ease(seg(t, 0.45, 0.75));
          s1.setAttribute('width', e2 * 188); s2.setAttribute('width', e2 * 64); s3.setAttribute('width', e2 * 64);
          var e3 = ease(seg(t, 0.55, 0.85));
          y1.setAttribute('width', e3 * 150); y2.setAttribute('width', e3 * 90);
          updRows(rows, t);
        }
      };
    });

  /* ---------- Scene 2: why matching is not enough ---------- */
  step(
    "Annotators label why each item is hard: only 38.7% is pure paraphrase matching - the rest needs real inference.",
    "Other inference (25.9%), by-example (11.8%), factual, implicit and missing mentions make up the rest.",
    function (g) {
      chrome(g, "Why Yes/No Is Harder Than It Looks", "Reasoning types behind the 16k questions (dev set)");
      var data = [
        ["Paraphrasing", 38.7, C.teal], ["Other Inference", 25.9, C.blue],
        ["By Example", 11.8, C.gray], ["Factual", 8.5, C.gray],
        ["Implicit", 8.5, C.gray], ["Missing Mention", 6.6, C.gray]
      ];
      var rows = [], fades = [];
      for (var i = 0; i < data.length; i++) {
        var y = 126 + i * 46;
        TX(g, 40, y + 16, data[i][0], { fill: C.ink, 'font-size': 15 });
        var w = data[i][1] * 14.5;
        rows.push({ r: bar(g, 240, y, 22, data[i][2]), w: w, a: 0.1 + i * 0.07, b: 0.35 + i * 0.07 });
        var v = TX(g, 240 + w + 10, y + 16, data[i][1].toFixed(1) + "%", { fill: C.sub, 'font-size': 15 });
        A(v, 0.3 + i * 0.07, 0.45 + i * 0.07); fades.push(v);
      }
      var chip = S('rect', { x: 240, y: 414, width: 620, height: 46, rx: 8, fill: '#1b2530', stroke: C.line }, g);
      var ctxt = TX(g, 550, 443, "38.7% is surface matching; 61.3% needs inference", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      A(chip, 0.7, 0.85); A(ctxt, 0.7, 0.85); fades.push(chip, ctxt);
      return {
        update: function (t) { fadeAll(fades, t); updRows(rows, t); }
      };
    });
  /* ---------- Scene 3: the transfer race ---------- */
  step(
    "Transfer race on dev: MultiNLI (75.57) beats every other source - RACE, SQuAD2, NQ, QNLI - on the same BERT_L encoder.",
    "Majority-class baseline: 62.17. Recurrent-only baseline: 69.60.",
    function (g) {
      chrome(g, "The Transfer Race", "Dev accuracy by transfer source (same BERT_L encoder unless noted)");
      var data = [
        ["Majority class", 62.17, C.gray], ["RACE", 68.40, C.gray],
        ["Recurrent baseline", 69.60, C.gray], ["SQuAD2", 69.83, C.gray],
        ["QNLI", 71.36, C.blue], ["NQ Long", 72.78, C.blue],
        ["MultiNLI", 75.57, C.teal], ["BERT_L (no transfer)", 76.90, C.orange]
      ];
      var rows = [], fades = [];
      for (var i = 0; i < data.length; i++) {
        var y = 116 + i * 44;
        var w = data[i][1] * 7.0;
        rows.push({ r: bar(g, 260, y, 24, data[i][2]), w: w, a: 0.08 + i * 0.06, b: 0.3 + i * 0.06 });
        TX(g, 40, y + 17, data[i][0], { fill: C.ink, 'font-size': 15 });
        var v = TX(g, 260 + w + 10, y + 17, data[i][1].toFixed(2), { fill: data[i][2] === C.teal ? C.teal : C.sub, 'font-size': 15, 'font-weight': data[i][2] === C.teal ? 700 : 400 });
        A(v, 0.25 + i * 0.06, 0.4 + i * 0.06); fades.push(v);
      }
      var tag = TX(g, 260 + 75.57 * 7.0 + 62, 116 + 6 * 44 + 17, "<- best", { fill: C.teal, 'font-size': 14 });
      A(tag, 0.75, 0.9); fades.push(tag);
      return { update: function (t) { fadeAll(fades, t); updRows(rows, t); } };
    });

  /* ---------- Scene 4: contradiction ablation ---------- */
  step(
    "Ablating MultiNLI classes: removing contradiction examples costs the most - 75.57 drops to 72.85.",
    "Contradiction examples are where the 'no' signal lives.",
    function (g) {
      chrome(g, "Where the 'No' Signal Lives", "MultiNLI transfer, dev accuracy, classes removed one at a time (262k examples each)");
      var data = [
        ["all examples", 75.57, C.teal, ""],
        ["w/o neutral", 74.83, C.blue, "-0.74"],
        ["w/o entailment", 72.95, C.blue, "-2.62"],
        ["w/o contradiction", 72.85, C.red, "-2.72"]
      ];
      var rows = [], fades = [];
      for (var i = 0; i < data.length; i++) {
        var y = 130 + i * 56;
        var w = (data[i][1] - 60) * 25;
        rows.push({ r: bar(g, 280, y, 26, data[i][2]), w: w, a: 0.1 + i * 0.1, b: 0.35 + i * 0.1 });
        TX(g, 40, y + 18, data[i][0], { fill: C.ink, 'font-size': 16 });
        var v = TX(g, 280 + w + 10, y + 18, data[i][1].toFixed(2), { fill: data[i][2] === C.red ? C.red : C.sub, 'font-size': 16, 'font-weight': data[i][2] === C.red ? 700 : 400 });
        A(v, 0.3 + i * 0.1, 0.45 + i * 0.1); fades.push(v);
        if (data[i][3]) {
          var d = TX(g, 280 + w + 70, y + 18, data[i][3], { fill: C.red, 'font-size': 14 });
          A(d, 0.45 + i * 0.1, 0.6 + i * 0.1); fades.push(d);
        }
      }
      var chip = S('rect', { x: 280, y: 380, width: 560, height: 46, rx: 8, fill: '#1b2530', stroke: C.line }, g);
      var ctxt = TX(g, 560, 409, "Contradictions carry the biggest single drop", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      A(chip, 0.75, 0.9); A(ctxt, 0.75, 0.9); fades.push(chip, ctxt);
      var ax = TX(g, 280, 456, "Bar scale starts at 60 to make the gaps visible", { fill: C.dim, 'font-size': 13 });
      A(ax, 0.1, 0.25); fades.push(ax);
      return { update: function (t) { fadeAll(fades, t); updRows(rows, t); } };
    });
  /* ---------- Scene 5: sample efficiency ---------- */
  step(
    "Sample efficiency: MultiNLI adds 5-6 points for ELMo and about 10 points for BERT_L at 1k training examples.",
    "At few examples, Recurrent+MultiNLI even beats plain BERT_L.",
    function (g) {
      chrome(g, "Sample Efficiency", "Dev accuracy vs number of training examples (schematic of Figure 2)");
      var X0 = 140, X1 = 880, Y0 = 140, Y1 = 420;
      S('line', { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, 'stroke-width': 1 }, g);
      S('line', { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, 'stroke-width': 1 }, g);
      TX(g, X0, Y1 + 26, "few examples", { fill: C.dim, 'font-size': 14 });
      TX(g, X1, Y1 + 26, "many examples", { fill: C.dim, 'font-size': 14, 'text-anchor': 'end' });
      var leg = [["ELMo", C.gray], ["ELMo+MultiNLI", C.teal], ["BERT_L", C.blue], ["BERT_L+MultiNLI", C.orange]];
      var fades = [];
      for (var i = 0; i < leg.length; i++) {
        var lx = X0 + i * 190;
        S('line', { x1: lx, y1: 112, x2: lx + 26, y2: 112, stroke: leg[i][1], 'stroke-width': 3 }, g);
        var lt = TX(g, lx + 32, 117, leg[i][0], { fill: C.sub, 'font-size': 14 });
        A(lt, 0.05, 0.15); fades.push(lt);
      }
      function curve(fx, fy, color, a, b) {
        var pts = [];
        for (var k = 0; k < fx.length; k++) {
          pts.push((X0 + fx[k] * (X1 - X0)).toFixed(1) + "," + (Y1 - fy[k] * (Y1 - Y0)).toFixed(1));
        }
        var pl = S('polyline', { points: pts.join(" "), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        var len = 0;
        try { len = pl.getTotalLength(); } catch (e) { len = 1000; }
        pl.setAttribute('stroke-dasharray', len);
        pl._len = len; pl._a = a; pl._b = b;
        return pl;
      }
      var curves = [
        curve([0, .15, .3, .5, .7, .85, 1], [.18, .30, .40, .47, .52, .55, .57], C.gray, 0.12, 0.3),
        curve([0, .15, .3, .5, .7, .85, 1], [.24, .38, .49, .56, .60, .63, .64], C.teal, 0.26, 0.44),
        curve([0, .15, .3, .5, .7, .85, 1], [.30, .44, .55, .63, .68, .71, .72], C.blue, 0.42, 0.6),
        curve([0, .15, .3, .5, .7, .85, 1], [.40, .56, .68, .75, .79, .81, .82], C.orange, 0.56, 0.74)
      ];
      var an1 = TX(g, X0 + 0.42 * (X1 - X0), Y1 - 0.32 * (Y1 - Y0), "MultiNLI: +5-6 pts for ELMo", { fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      A(an1, 0.5, 0.65); fades.push(an1);
      var an2 = TX(g, X0 + 0.34 * (X1 - X0), Y1 - 0.9 * (Y1 - Y0), "about +10 pts at 1k examples", { fill: C.orange, 'font-size': 15, 'font-weight': 700 });
      A(an2, 0.7, 0.85); fades.push(an2);
      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var k = 0; k < curves.length; k++) {
            var c = curves[k];
            var p = ease(seg(t, c._a, c._b));
            c.setAttribute('stroke-dashoffset', c._len * (1 - p));
          }
        }
      };
    });

  /* ---------- Scene 6: headline ---------- */
  step(
    "Headline: BERT_L + MultiNLI reaches 80.43 test accuracy - strong for a yes/no task, but humans sit near 90.",
    "Majority-class baseline: 62.31. The gap to humans is about 10 points.",
    function (g) {
      chrome(g, "80.43 - and a 10-point gap to humans", "Test accuracy, BoolQ");
      var fades = [], rows = [];
      var big = TX(g, 480, 190, "80.43", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 84, 'font-weight': 800 });
      A(big, 0.05, 0.3); fades.push(big);
      var sub = TX(g, 480, 226, "BERT_L + MultiNLI transfer", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20 });
      A(sub, 0.2, 0.4); fades.push(sub);
      var sub2 = TX(g, 480, 252, "still about 10 points below the human estimate", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 15 });
      A(sub2, 0.3, 0.45); fades.push(sub2);
      var data = [
        ["Humans", 90, C.gray, "≈ 90"],
        ["BERT_L+MultiNLI", 80.43, C.teal, "80.43"],
        ["BERT_L", 76.70, C.blue, "76.70"],
        ["Recurrent+MultiNLI", 74.24, C.blue, "74.24"],
        ["Majority class", 62.31, C.gray, "62.31"]
      ];
      for (var i = 0; i < data.length; i++) {
        var y = 292 + i * 38;
        var w = data[i][1] * 6.5;
        TX(g, 250, y + 16, data[i][0], { fill: C.ink, 'font-size': 15, 'text-anchor': 'end' });
        rows.push({ r: bar(g, 270, y, 22, data[i][2]), w: w, a: 0.35 + i * 0.08, b: 0.6 + i * 0.08 });
        var v = TX(g, 270 + w + 10, y + 16, data[i][3], { fill: data[i][2] === C.teal ? C.teal : C.sub, 'font-size': 15, 'font-weight': data[i][2] === C.teal ? 700 : 400 });
        A(v, 0.55 + i * 0.08, 0.7 + i * 0.08); fades.push(v);
      }
      return { update: function (t) { fadeAll(fades, t); updRows(rows, t); } };
    });
  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();