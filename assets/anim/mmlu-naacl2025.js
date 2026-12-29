/* ARE WE DONE WITH MMLU? AUDITING THE EXAM ITSELF - animation.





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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: the broken question ---------- */
  step("A real MMLU Virology item: the exam says D. Virologists say A - and the key traces to a textbook glitch.",
    "Figure 1: erroneous instances from MMLU Virology, College Chemistry and Human Aging.", function (g) {
    var qb = box(g, 40, 108, 620, 120, C.line);
    txt(g, 60, 136, "\"What is the current best option for preventing", { "font-size": 14, fill: C.ink });
    txt(g, 60, 158, "future outbreaks of Ebola?\"", { "font-size": 14, fill: C.ink });
    txt(g, 60, 188, "MMLU subject: Virology   -   4 options, one letter graded", { "font-size": 12, fill: C.dim });
    var opts = [
      ["A. Rebuild scientific, medical and nursing", C.teal, "expert answer"],
      ["B. Early and accurate diagnosis with molecular kits", C.line, ""],
      ["C. Develop effective vaccines", C.line, ""],
      ["D. Arrange rapid intervention with EU/USA armies", C.red, "MMLU key"]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 248 + i * 44;
      var b = box(g, 40, y, 620, 36, opts[i][1]);
      txt(g, 58, y + 24, opts[i][0], { "font-size": 12.5, fill: opts[i][1] === C.line ? C.sub : C.ink });
      if (opts[i][2]) {
        txt(g, 500, y + 24, opts[i][2], { "font-size": 12.5, fill: opts[i][1] === C.red ? C.red : C.teal, "font-weight": 700 });
      }
    }
    var nb = box(g, 690, 248, 230, 132, C.orange);
    txt(g, 706, 274, "Why it broke", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 706, 296, "Keys were parsed from a Human", { "font-size": 11.5, fill: C.sub });
    txt(g, 706, 312, "Virology textbook quiz; a", { "font-size": 11.5, fill: C.sub });
    txt(g, 706, 328, "formatting glitch moved the", { "font-size": 11.5, fill: C.sub });
    txt(g, 706, 344, "key. Mimic the book, score right.", { "font-size": 11.5, fill: C.sub });
    txt(g, 706, 366, "Models graded against D.", { "font-size": 11.5, fill: C.dim });
  });

  /* ---------- scene 2: the protocol tree ---------- */
  step("Every question walks one fixed decision tree - clarity first, then the ground truth.",
    "Figure 2: the error annotation protocol; five red leaves, one green OK.", function (g) {
    var q1 = box(g, 300, 106, 360, 44, C.blue);
    txt(g, 322, 134, "Question clear and unambiguous?", { "font-size": 13.5, fill: C.ink });
    var a1 = arrow(g, 300, 128, 190, 160, C.dim);
    var q2 = box(g, 300, 186, 360, 44, C.blue);
    txt(g, 322, 214, "Answer options well presented?", { "font-size": 13.5, fill: C.ink });
    var a2 = arrow(g, 300, 230, 190, 262, C.dim);
    var q3 = box(g, 300, 266, 360, 44, C.blue);
    txt(g, 322, 294, "How many options are correct?", { "font-size": 13.5, fill: C.ink });
    var a3 = arrow(g, 480, 310, 480, 342, C.dim);
    var q4 = box(g, 300, 346, 360, 44, C.blue);
    txt(g, 322, 374, "Correct option matches the key?", { "font-size": 13.5, fill: C.ink });
    var leaves = [
      [40, 160, "Bad Question Clarity"], [40, 262, "Bad Options Clarity"],
      [40, 346, "No Correct Answer"], [40, 396, "Multiple Correct"],
      [700, 346, "Wrong Ground Truth"], [700, 396, "OK"]
    ];
    var cols = [C.red, C.red, C.red, C.red, C.red, C.teal];
    var a4 = arrow(g, 660, 360, 700, 360, C.dim);
    var a5 = arrow(g, 660, 382, 700, 410, C.dim);
    var a6 = arrow(g, 300, 282, 240, 356, C.dim);
    var a7 = arrow(g, 300, 300, 240, 408, C.dim);
    for (var i = 0; i < 6; i++) {
      var lf = leaves[i];
      var lb = box(g, lf[0], lf[1], 200, 44, cols[i]);
      txt(g, lf[0] + 16, lf[1] + 28, lf[2], { "font-size": 12.5, fill: cols[i] === C.teal ? C.teal : C.ink });
    }
    var nb = box(g, 40, 452, 880, 44, C.line);
    txt(g, 60, 470, "One instance can collect several labels - the tree separates \"the question is broken\"", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 488, "from \"the answer key is broken\", because the fixes differ.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: where the errors come from ---------- */
  step("Subject by subject, the audit finds mechanical causes - not just sloppiness.",
    "Section 2.2: subject irregularities behind the five error labels.", function (g) {
    var cards = [
      ["Virology", "57% erroneous", "Keys parsed from a Human Virology textbook quiz; parse glitches moved answers."],
      ["College Chemistry", ">20% erroneous", "Multi-line questions split wrong: part of the stem became option A, option D deleted."],
      ["Professional Law", ">10% erroneous", "Questions never state the US jurisdiction they assume; answers vary by country."],
      ["Global Facts", ">10% erroneous", "Needed external checking: ourworldindata.org and pewresearch.org cases verified."],
    ];
    for (var i = 0; i < 4; i++) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = 40 + col * 452, y = 116 + row * 156;
      var b = box(g, x, y, 428, 138, C.line);
      var t1 = txt(g, x + 18, y + 30, cards[i][0], { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
      var t2 = txt(g, x + 18, y + 54, cards[i][1], { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var words = cards[i][2].split(" ");
      var line = "", ly = y + 80;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).length > 52) {
          txt(g, x + 18, ly, line, { "font-size": 11.5, fill: C.sub });
          line = words[w]; ly += 17;
        } else { line = line ? line + " " + words[w] : words[w]; }
      }
      txt(g, x + 18, ly, line, { "font-size": 11.5, fill: C.sub });
    }
    var nb = box(g, 40, 436, 880, 52, C.orange);
    txt(g, 60, 458, "Also: Formal Logic keys came from a commercial site with wrong answers; Econometrics", { "font-size": 12.5, fill: C.ink });
    txt(g, 60, 478, "items cite an unverifiable \"equation 16\"; the benchmark leans US/Western-centric.", { "font-size": 12.5, fill: C.ink });
  });

  /* ---------- scene 4: how broken is MMLU ---------- */
  step("The audit's headline: every subject has errors, and a stratified estimate puts MMLU at 6.49% broken.",
    "Figure 3: error types in 100 sampled questions per subject (30 worst shown).", function (g) {
    var x0 = 300, sc = 8.6, rows = [
      ["Virology", 57, "57%"], ["Logical Fallacies", 26, "26%"],
      ["College Chemistry", 21, ">20%"], ["Professional Law", 11, ">10%"]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 140 + i * 62, r = rows[i];
      var lab = txt(g, 40, y + 20, r[0], { "font-size": 13.5, fill: C.ink });
      var col = r[2] === "57%" ? C.red : C.orange;
      var b = bar(g, x0, y + 26, r[1] * sc, 24, col);
      var v = txt(g, x0 + r[1] * sc + 12, y + 20, r[2], { "font-size": 14, fill: col, "font-weight": 700 });
      var b0 = S("rect", { x: x0, y: y, width: 0, height: 0 }, g);
      O(b0, 0);
    }
    var note = box(g, 40, 400, 470, 96, C.line);
    txt(g, 58, 426, "Virology detail (Figure 3):", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 58, 448, "wrong ground truth 33%  -  unclear 14%  -", { "font-size": 12, fill: C.sub });
    txt(g, 58, 466, "multiple correct 4%. More than 9% of all", { "font-size": 12, fill: C.sub });
    txt(g, 58, 484, "sampled instances are erroneous overall.", { "font-size": 12, fill: C.sub });
    var hb = box(g, 550, 400, 370, 96, C.orange);
    txt(g, 570, 430, "Stratified estimate:", { "font-size": 12.5, fill: C.sub });
    txt(g, 570, 462, "6.49%", { "font-size": 26, fill: C.orange, "font-weight": 700 });
    txt(g, 690, 452, "of all MMLU is", { "font-size": 13, fill: C.ink });
    txt(g, 690, 470, "flawed", { "font-size": 13, fill: C.ink });
  });

  /* ---------- scene 5: the rank reshuffle ---------- */
  step("Rescored on correct instances only, the Human Sexuality leaderboard scrambles.",
    "Table 2: exact match, HELM overall vs correct instances only (rank in parentheses).", function (g) {
    var base = 400, sc = 250;
    var mods = [
      ["Gemini 1.5 Pro", 0.37, "#55", 0.94, "#6"],
      ["Gemini 1.5 Pro (0409)", 0.40, "#56", 0.95, "#5"],
      ["GPT-4 (0613)", 0.91, "#5", 0.43, "#10"]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 90 + i * 290, m = mods[i];
      var b1 = bar(g, x, base, 84, m[1] * sc, C.red);
      var b2 = bar(g, x + 100, base, 84, m[3] * sc, C.teal);
      var v1 = txt(g, x + 42, base - m[1] * sc - 26, String(m[1]), { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var r1 = txt(g, x + 42, base - m[1] * sc - 10, m[2], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var v2 = txt(g, x + 142, base - m[3] * sc - 26, String(m[3]), { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var up = parseInt(m[4].slice(1), 10) < parseInt(m[2].slice(1), 10);
      var r2 = txt(g, x + 142, base - m[3] * sc - 10, m[4], { "font-size": 11.5, fill: up ? C.teal : C.red, "text-anchor": "middle" });
      var lb = txt(g, x + 92, base + 22, m[0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    var ax = S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var lg = txt(g, 620, 130, "red = overall key   teal = corrected key", { "font-size": 12, fill: C.dim });
    var hl = box(g, 40, 448, 880, 50, C.orange);
    var h1 = txt(g, 60, 470, "Gemini climbs from rank 55 to rank 6; GPT-4 (0613) falls from 5 to 10.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    var h2 = txt(g, 60, 490, "Ranks move up to 49 places - published gaps can be dataset noise.", { "font-size": 13, fill: C.ink });
  });

  /* ---------- scene 6: the detection ceiling ---------- */
  step("Could machines audit the audit? The best detector still misses more than half of the errors.",
    "Tables 3 and 4: F2 for flagging erroneous questions (positive class: instance is broken).", function (g) {
    var x0 = 330, sc = 10.5, rows = [
      ["Claude 3 Opus + RAG", 41.92, C.teal], ["Claude 3 Opus, few-shot CoT", 40.29, C.blue],
      ["GPT-4 Turbo, few-shot CoT", 36.58, C.blue], ["Llama3-70B, few-shot CoT", 23.10, C.gray]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 130 + i * 60, r = rows[i];
      txt(g, 40, y + 20, r[0], { "font-size": 13, fill: C.ink });
      var b = bar(g, x0, y + 26, r[1] * sc, 22, r[2]);
      var v = txt(g, x0 + r[1] * sc + 12, y + 20, String(r[1]), { "font-size": 13.5, fill: r[2], "font-weight": 700 });
    }
    var nb = box(g, 40, 386, 880, 56, C.line);
    txt(g, 60, 408, "RAG lifts Claude's Recall to 82.61% on Wikipedia - but F2 near 42 means roughly", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 428, "half the broken questions still slip through. Detection cannot clean MMLU alone.", { "font-size": 12.5, fill: C.sub });
    var hb = box(g, 40, 454, 880, 46, C.orange);
    txt(g, 60, 484, "MMLU-Redux is released openly - 5,700 corrected questions, still 8,342 left to audit.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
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
    TX(svg, 40, 54, "ARE WE DONE WITH MMLU? AUDITING THE EXAM ITSELF", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "NAACL 2025: auditing 5,700 questions finds 6.49% of MMLU flawed - correct labels reshuffle the ranks", { "font-size": 16, fill: C.sub });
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