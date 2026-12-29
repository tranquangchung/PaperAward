(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: two roles, one text ---------- */
  step(
    "Two crowdworkers share one Wikipedia section. The student sees only the title and first paragraph; the teacher sees all 401 tokens on average and answers with spans.",
    "Asymmetric information: the student must ask to find out - every question is information-seeking by design.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "One section, two workers, asymmetric information", { "font-size": 16, fill: C.sub }), 0, 0.12);
      // student card
      A(S("rect", { x: 70, y: 158, width: 350, height: 220, rx: 12, fill: "#121a23", stroke: C.blue, "stroke-width": 1.6 }, g), 0.05, 0.18);
      A(TX(g, 90, 190, "STUDENT", { "font-size": 17, "font-weight": 800, fill: C.blue }), 0.1, 0.22);
      A(TX(g, 90, 212, "sees: section title + first paragraph", { "font-size": 13, fill: C.dim }), 0.14, 0.26);
      A(TX(g, 90, 244, "Daffy Duck - Origin & History", { "font-size": 14.5, "font-weight": 700, fill: C.ink }), 0.2, 0.32);
      A(TX(g, 90, 268, "Donald Duck's rival first appeared", { "font-size": 13, fill: C.gray }), 0.24, 0.36);
      A(TX(g, 90, 288, "in Porky's Duck Hunt (1937). He was", { "font-size": 13, fill: C.gray }), 0.26, 0.38);
      A(TX(g, 90, 308, "...", { "font-size": 15, fill: C.dim }), 0.28, 0.4);
      A(S("rect", { x: 82, y: 326, width: 326, height: 34, rx: 8, fill: "#1a1420", stroke: C.red, "stroke-width": 1, "stroke-dasharray": "4 4" }, g), 0.32, 0.44);
      A(TX(g, 245, 348, "blind to the rest of the section", { "font-size": 13, fill: C.red, "text-anchor": "middle" }), 0.36, 0.48);
      // teacher card
      A(S("rect", { x: 540, y: 158, width: 350, height: 220, rx: 12, fill: "#121a23", stroke: C.orange, "stroke-width": 1.6 }, g), 0.05, 0.18);
      A(TX(g, 560, 190, "TEACHER", { "font-size": 17, "font-weight": 800, fill: C.orange }), 0.1, 0.22);
      A(TX(g, 560, 212, "sees: the whole section text", { "font-size": 13, fill: C.dim }), 0.14, 0.26);
      for (var i = 0; i < 7; i++) {
        A(S("rect", { x: 560, y: 232 + i * 17, width: 240 + ((i * 37) % 90), height: 7, rx: 3.5, fill: C.gray, opacity: 0.55 }, g), 0.18 + i * 0.02, 0.3 + i * 0.02);
      }
      A(S("rect", { x: 552, y: 326, width: 326, height: 34, rx: 8, fill: "#1c1812", stroke: C.orange, "stroke-width": 1 }, g), 0.32, 0.44);
      A(TX(g, 715, 348, "401 tokens on average per section", { "font-size": 13, fill: C.orange, "text-anchor": "middle" }), 0.36, 0.48);
      // question arrow
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "q1a", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.teal }, mk);
      A(S("path", { d: "M 425 265 L 532 265", stroke: C.teal, "stroke-width": 2.2, fill: "none", "marker-end": "url(#q1a)" }, g), 0.42, 0.56);
      A(TX(g, 478, 252, "asks", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" }), 0.46, 0.58);
      A(S("path", { d: "M 532 292 L 428 292", stroke: C.gray, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4", "marker-end": "url(#q1a)" }, g), 0.5, 0.64);
      A(TX(g, 480, 312, "answers with a span", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }), 0.54, 0.66);
      // bottom stats
      A(S("line", { x1: 70, y1: 402, x2: 890, y2: 402, stroke: C.line, "stroke-width": 1.2 }, g), 0.62, 0.72);
      var stats = [[170, "13,594", "dialogs"], [420, "98,407", "questions"], [690, "8,854", "sections"]];
      for (var j = 0; j < stats.length; j++) {
        A(TX(g, stats[j][0], 445, stats[j][1], { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.66 + j * 0.06, 0.8 + j * 0.06);
        A(TX(g, stats[j][0], 470, stats[j][2], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.7 + j * 0.06, 0.84 + j * 0.06);
      }
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
        }
      };
    });

  /* ---------- Scene 2: one real dialog ---------- */
  step(
    "A real dialog from Figure 1. The student asks; the teacher replies with a text span, a dialog act (No), or No answer when the section does not say.",
    "Free-form questions, not span-selected: phrasing depends on the dialog, so the student must rephrase across turns.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 126, "Student: Daffy Duck - Origin & History  (Figure 1)", { "font-size": 15, fill: C.sub }), 0, 0.1);
      function row(y, who, txt, col, tag, a, b) {
        var isS = who === "S";
        var bx = isS ? 70 : 400, bw = isS ? 300 : 420;
        A(S("rect", { x: bx, y: y, width: bw, height: 40, rx: 10, fill: "#16202b", stroke: col, "stroke-width": 1.4 }, g), a, b);
        if (isS) {
          A(TX(g, bx + 14, y + 16, "student", { "font-size": 10.5, "font-weight": 700, fill: col }), a, b);
          A(TX(g, bx + 14, y + 33, txt, { "font-size": 13.5, fill: C.ink }), a + 0.02, b + 0.02);
        } else {
          A(TX(g, 300, y + 26, "teacher", { "font-size": 12, "font-weight": 700, fill: col }), a, b);
          A(TX(g, bx + 14, y + 26, txt, { "font-size": 14.5, fill: C.ink }), a + 0.02, b + 0.02);
        }
        if (tag) {
          A(S("rect", { x: bx + bw + 10, y: y + 8, width: tag[1], height: 24, rx: 7, fill: "#1a1420", stroke: tag[0], "stroke-width": 1.2 }, g), b, b + 0.08);
          A(TX(g, bx + bw + 10 + tag[1] / 2, y + 25, tag[2], { "font-size": 12.5, "font-weight": 700, fill: tag[0], "text-anchor": "middle" }), b + 0.02, b + 0.1);
        }
      }
      row(142, "S", "What is the origin of Daffy Duck?", C.blue, null, 0.06, 0.14);
      row(196, "T", "first appeared in Porky's Duck Hunt", C.teal, [C.teal, 52, "span"], 0.16, 0.26);
      row(250, "S", "What was he like in that episode?", C.blue, null, 0.3, 0.38);
      row(304, "T", "assertive, unrestrained, combative", C.teal, [C.teal, 52, "span"], 0.4, 0.5);
      row(358, "S", "Was he the star?", C.blue, null, 0.52, 0.6);
      row(412, "T", "No, barely more than a bit player", C.teal, [C.red, 46, "No"], 0.62, 0.72);
      A(TX(g, 480, 478, "and later: \"Who was the star?\"  ->  No answer   |   answers stay under 30 tokens", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.78, 0.92);
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
        }
      };
    });

  /* ---------- Scene 3: what makes it hard ---------- */
  step(
    "Why QuAC is hard: 20.2% of questions have no answer in the section, 25.8% are yes/no, questions average 6.5 tokens, and dialogs run 7.2 questions each.",
    "QuAC pairs free-form questions with no-answers, yes/no acts, and follow-up encouragement.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "Four numbers that make QuAC hard", { "font-size": 16, fill: C.sub }), 0, 0.12);
      var tiles = [
        ["20.2%", "of questions are", "unanswerable", C.red],
        ["25.8%", "of questions are", "yes / no questions", C.orange],
        ["6.5", "tokens per question", "on average", C.blue],
        ["7.2", "questions per", "dialog on average", C.teal]
      ];
      for (var i = 0; i < tiles.length; i++) {
        var tx = 70 + i * 215;
        A(S("rect", { x: tx, y: 165, width: 195, height: 150, rx: 12, fill: "#121a23", stroke: C.line, "stroke-width": 1.4 }, g), 0.06 + i * 0.07, 0.2 + i * 0.07);
        A(TX(g, tx + 97, 225, tiles[i][0], { "font-size": 40, "font-weight": 800, fill: tiles[i][3], "text-anchor": "middle" }), 0.12 + i * 0.07, 0.28 + i * 0.07);
        A(TX(g, tx + 97, 258, tiles[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.16 + i * 0.07, 0.32 + i * 0.07);
        A(TX(g, tx + 97, 278, tiles[i][2], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.18 + i * 0.07, 0.34 + i * 0.07);
      }
      A(S("line", { x1: 70, y1: 350, x2: 890, y2: 350, stroke: C.line, "stroke-width": 1.2 }, g), 0.45, 0.55);
      A(TX(g, 480, 385, "Follow-up turns add context but also pronouns:", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.55, 0.68);
      A(TX(g, 480, 412, "\"Was he the star?\" only makes sense after the previous answer", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" }), 0.62, 0.75);
      A(TX(g, 480, 436, "Teacher answers also carry dialog acts: inform, confirm, and encouragement", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.72, 0.85);
      A(TX(g, 480, 462, "should keep asking   /   could keep asking   /   should not keep asking", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" }), 0.8, 0.94);
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
        }
      };
    });

  /* ---------- Scene 4: context helps ---------- */
  step(
    "Feeding the model the previous dialog turns helps a lot: BiDAF++ test F1 climbs from 50.2 with no context to 59.0 with one turn and 60.1 with two.",
    "Test F1: BiDAF++ 50.2 -> 59.0 with one previous turn -> 60.1 with two turns of dialog context.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "BiDAF++ test F1 vs. dialog context (Table 4)", { "font-size": 16, fill: C.sub }), 0, 0.12);
      var rows = [
        ["no context", 50.2, C.blue],
        ["+ 1 previous turn", 59.0, C.teal],
        ["+ 2 previous turns", 60.1, C.green]
      ];
      var fills = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 185 + i * 72;
        A(TX(g, 70, y + 24, rows[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink }), 0.06 + i * 0.08, 0.2 + i * 0.08);
        A(S("rect", { x: 300, y: y, width: 440, height: 34, rx: 6, fill: "#121a23", stroke: C.line, "stroke-width": 1 }, g), 0.1 + i * 0.08, 0.24 + i * 0.08);
        fills.push(A(S("rect", { x: 302, y: y + 2, width: 0, height: 30, rx: 5, fill: rows[i][2], opacity: 0.85 }, g), 0.14 + i * 0.08, 0.3 + i * 0.08));
        A(TX(g, 760, y + 24, rows[i][1].toFixed(1), { "font-size": 20, "font-weight": 800, fill: rows[i][2] }), 0.3 + i * 0.1, 0.46 + i * 0.1);
      }
      A(TX(g, 70, 432, "bar length = test F1 (dev F1 with 2 turns: 60.6)", { "font-size": 13.5, fill: C.dim }), 0.55, 0.68);
      A(S("rect", { x: 560, y: 400, width: 330, height: 56, rx: 10, fill: "#121a23", stroke: C.teal, "stroke-width": 1.4 }, g), 0.68, 0.8);
      A(TX(g, 725, 425, "+9.9 F1", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.72, 0.84);
      A(TX(g, 725, 447, "from two turns of dialog context", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.76, 0.88);
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
          for (var i = 0; i < fills.length; i++) {
            var w = 436 * (rows[i][1] / 70);
            fills[i].setAttribute("width", w * ease(seg(t, 0.2 + i * 0.1, 0.5 + i * 0.1)));
          }
        }
      };
    });

  /* ---------- Scene 5: headline ---------- */
  step(
    "Headline: even with two turns of context, the best model reaches 60.1 test F1 while humans reach 81.1 - a 20-point gap on information-seeking questions.",
    "Choi et al., QuAC: Question Answering in Context. EMNLP 2018 (arXiv:1808.07036).",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 480, 140, "Even with context, 20 F1 short of humans.", { "font-size": 31, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.04, 0.18);
      A(S("rect", { x: 330, y: 155, width: 300, height: 3, rx: 1.5, fill: C.teal }, g), 0.14, 0.26);
      var bars = [
        [70, 31.5, C.gray, "TM (no ctx)"],
        [238, 50.2, C.blue, "BiDAF++"],
        [406, 60.1, C.teal, "+2 ctx"],
        [574, 72.7, C.orange, "Gold sent"],
        [742, 81.1, C.green, "Human"]
      ];
      var base = 470, sc = 3.2, rects = [];
      A(S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g), 0.16, 0.28);
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], h = bars[i][1] * sc;
        rects.push(A(S("rect", { x: bx, y: base, width: 100, height: 0, rx: 5, fill: bars[i][2], opacity: 0.85 }, g), 0.2 + i * 0.07, 0.34 + i * 0.07));
        A(TX(g, bx + 50, base - h - 12, bars[i][1].toFixed(1), { "font-size": 19, "font-weight": 800, fill: bars[i][2], "text-anchor": "middle" }), 0.3 + i * 0.07, 0.44 + i * 0.07);
        A(TX(g, bx + 50, 490, bars[i][3], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }), 0.34 + i * 0.07, 0.48 + i * 0.07);
      }
      // human-level reference + gap
      A(S("line", { x1: 60, y1: base - 81.1 * sc, x2: 900, y2: base - 81.1 * sc, stroke: C.green, "stroke-width": 1.2, "stroke-dasharray": "6 5", opacity: 0.6 }, g), 0.62, 0.74);
      A(TX(g, 66, base - 81.1 * sc - 8, "Human 81.1", { "font-size": 12.5, fill: C.green }), 0.66, 0.78);
      A(S("rect", { x: 70, y: 240, width: 200, height: 88, rx: 12, fill: "#1a1420", stroke: C.red, "stroke-width": 1.5 }, g), 0.72, 0.84);
      A(TX(g, 170, 282, "-20 F1", { "font-size": 32, "font-weight": 800, fill: C.red, "text-anchor": "middle" }), 0.76, 0.88);
      A(TX(g, 170, 310, "best model vs. human (test)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }), 0.8, 0.92);
      A(TX(g, 480, 190, "test F1 - gold sentence = gold-span retrieval on the gold sentence", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.84, 0.96);
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
          for (var i = 0; i < rects.length; i++) {
            var h = bars[i][1] * sc * ease(seg(t, 0.2 + i * 0.07, 0.52 + i * 0.07));
            rects[i].setAttribute("height", Math.max(h, 0.01));
            rects[i].setAttribute("y", base - h);
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "QuAC: Question Answering in Context", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Choi et al., EMNLP 2018 - 98,407 information-seeking questions with dialog context", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = "<style>.pwa-ctl{margin-top:10px}.pwa-ctl .row{display:flex;gap:8px;align-items:center;min-height:44px}.pwa-ctl button{cursor:pointer;border:none;border-radius:8px;padding:8px 16px;font-size:14px;font-weight:600;color:#fff}.pwa-ctl .pwa-nav{background:#3b82f6}.pwa-ctl .pwa-play{background:#2dd4bf;color:#06281f}.pwa-ctl .cap{margin-top:8px;font-size:14px;line-height:1.5;color:#c6d0da;min-height:42px}.pwa-ctl .ind{margin-top:4px;font-size:12px;color:#66737f;text-align:right}</style>" +
      '<div class="row"><button class="pwa-nav pwa-prev" type="button">&#8592; Prev</button><button class="pwa-play" type="button">Play</button><button class="pwa-nav pwa-next" type="button">Next &#8594;</button></div><div class="cap"></div><div class="ind"></div>';
    root.appendChild(ctl);
    var capEl = ctl.querySelector(".cap"), indEl = ctl.querySelector(".ind"), playBtn = ctl.querySelector(".pwa-play");
    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var qs = new URLSearchParams(window.location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= scenes.length) { idx = stepN - 1; t = 1; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capEl.textContent = scenes[idx].st.caption;
      indEl.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playBtn.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!playing) return;
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
      raf = requestAnimationFrame(tick);
    }
    ctl.querySelector(".pwa-prev").addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    ctl.querySelector(".pwa-next").addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    playBtn.addEventListener("click", function () { playing = !playing; last = 0; if (playing && t >= 1) t = 0; if (playing) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); render(); });
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.parentNode && root.parentNode.removeChild(root); };
    render();
  }
  window.PaperAnim = { mount: mount };
})();