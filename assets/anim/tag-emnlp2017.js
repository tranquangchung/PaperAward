/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  step("Slot filling asks: which relations hold between entities in this news sentence?",
    "The task · one sentence, many candidate triples", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 120, width: 560, height: 110, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, a);
    TX(a, 60, 152, "Penner is survived by his brother, John, a copy", { fill: C.ink, "font-size": 15 });
    TX(a, 60, 174, "editor at the Times, and his former wife, Times", { fill: C.ink, "font-size": 15 });
    TX(a, 60, 196, "sportswriter Lisa Dillman.", { fill: C.ink, "font-size": 15 });
    TX(a, 66, 218, "Mike Penner", { fill: C.blue, "font-size": 14, "font-weight": 700 });
    TX(a, 388, 218, "Lisa Dillman", { fill: C.red, "font-size": 14, "font-weight": 700 });
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 640, y: 120, width: 280, height: 250, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, b);
    TX(b, 662, 152, "Triples to extract", { fill: C.teal, "font-size": 17, "font-weight": 800 });
    var rows = [["Penner", "per:spouse", "Lisa Dillman"], ["Penner", "per:siblings", "John Penner"],
                ["Lisa Dillman", "per:title", "Sportswriter"], ["John Penner", "per:employee_of", "LA Times"]];
    for (var i = 0; i < 4; i++) {
      TX(b, 662, 186 + i * 34, rows[i][0], { fill: C.ink, "font-size": 13 });
      TX(b, 662, 200 + i * 34, rows[i][1], { fill: C.dim, "font-size": 12 });
      TX(b, 790, 186 + i * 34, rows[i][2], { fill: C.sub, "font-size": 12.5 });
    }
    TX(b, 662, 344, "42 relation types (TAC KBP)", { fill: C.sub, "font-size": 13 });
    var c = S("g", null, g); gs.push(c);
    S("rect", { x: 40, y: 280, width: 560, height: 90, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, c);
    TX(c, 60, 312, "The 2015 TAC KBP winner MISSED per:spouse.", { fill: C.orange, "font-size": 16, "font-weight": 800 });
    TX(c, 60, 338, "Patterns: 85.3 precision but only 23.4 recall.", { fill: C.sub, "font-size": 14 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 430, "Old extractors ignore where entities sit, and training data", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 40, 452, "was tiny (SemEval: 10,717) or noisy (31% of distant labels wrong).", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("TAG: every word also carries its distance to the subject and to the object.",
    "Figure 2 · position-aware neural sequence model", function (g) {
    var gs = [];
    var toks = S("g", null, g); gs.push(toks);
    var words = ["Mike", "and", "Lisa", "got", "married"];
    var pos = [["0", "-2"], ["1", "-1"], ["2", "0"], ["3", "1"], ["4", "2"]];
    var xs = [130, 290, 450, 610, 790];
    for (var i = 0; i < 5; i++) {
      S("rect", { x: xs[i] - 48, y: 250, width: 96, height: 34, rx: 8, fill: C.slate, stroke: i === 0 ? C.blue : (i === 2 ? C.red : C.line), "stroke-width": 2 }, toks);
      TX(toks, xs[i] - words[i].length * 4, 272, words[i], { fill: C.ink, "font-size": 15, "font-weight": 700 });
      S("rect", { x: xs[i] - 44, y: 306, width: 88, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "4 3" }, toks);
      TX(toks, xs[i] - 10, 328, pos[i][0], { fill: C.teal, "font-size": 14 });
      TX(toks, xs[i] - 10, 350, pos[i][1], { fill: C.orange, "font-size": 14 });
      if (i < 4) arrow(toks, xs[i] + 50, 267, xs[i + 1] - 52, 267, C.dim);
    }
    TX(toks, 60, 332, "to subj", { fill: C.teal, "font-size": 12.5 });
    TX(toks, 60, 352, "to obj", { fill: C.orange, "font-size": 12.5 });
    TX(toks, 108, 246, "subject", { fill: C.blue, "font-size": 12.5, "font-weight": 700 });
    TX(toks, 428, 246, "object", { fill: C.red, "font-size": 12.5, "font-weight": 700 });
    var enc = S("g", null, g); gs.push(enc);
    for (var j = 0; j < 5; j++) {
      S("rect", { x: xs[j] - 30, y: 168, width: 60, height: 32, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, enc);
      TX(enc, xs[j] - 14, 190, "h" + (j + 1), { fill: C.blue, "font-size": 14, "font-weight": 700 });
      arrow(enc, xs[j], 244, xs[j], 206, C.dim);
      if (j < 4) arrow(enc, xs[j] + 32, 184, xs[j + 1] - 34, 184, C.sub);
    }
    TX(enc, 40, 150, "2-layer LSTM", { fill: C.sub, "font-size": 13 });
    var att = S("g", null, g); gs.push(att);
    S("rect", { x: 848, y: 168, width: 52, height: 32, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, att);
    TX(att, 864, 190, "q", { fill: C.orange, "font-size": 15, "font-weight": 800 });
    arrow(att, 822, 184, 842, 184, C.orange, true);
    S("rect", { x: 430, y: 108, width: 52, height: 30, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, att);
    TX(att, 446, 130, "z", { fill: C.red, "font-size": 15, "font-weight": 800 });
    for (var k = 0; k < 5; k++) {
      arrow(att, xs[k], 162, 440 + (k % 3) * 14, 142, C.dim, k > 0);
    }
    TX(att, 240, 130, "a1 ... an  (attention)", { fill: C.dim, "font-size": 12.5 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 420, "Eq. (1): position = distance to nearest entity edge, 0 inside the span.", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(n, 40, 448, "Words near the entities get near-zero positions - strong relation clues.", { fill: C.sub, "font-size": 14.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Attention scores each word against the whole sentence AND both distances.",
    "Eq. (3)-(4) · the position-aware attention score", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 130, width: 880, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, a);
    TX(a, 90, 172, "u(i) = v transp tanh( Wh h(i) + Wq q + Ws ps(i) + Wo po(i) )", { fill: C.ink, "font-size": 19, "font-weight": 700 });
    var cards = S("g", null, g); gs.push(cards);
    var inputs = [["h(i)", "what the word saw so far", C.blue], ["q", "summary of the whole sentence", C.orange],
                  ["ps(i)", "distance to the subject", C.teal], ["po(i)", "distance to the object", C.violet]];
    for (var i = 0; i < 4; i++) {
      var x = 60 + i * 218;
      S("rect", { x: x, y: 230, width: 196, height: 96, rx: 10, fill: "none", stroke: inputs[i][2], "stroke-width": 2 }, cards);
      TX(cards, x + 16, 262, inputs[i][0], { fill: inputs[i][2], "font-size": 18, "font-weight": 800 });
      TX(cards, x + 16, 288, inputs[i][1].split(" ").slice(0, 3).join(" "), { fill: C.sub, "font-size": 13 });
      TX(cards, x + 16, 306, inputs[i][1].split(" ").slice(3).join(" "), { fill: C.sub, "font-size": 13 });
    }
    var sm = S("g", null, g); gs.push(sm);
    S("rect", { x: 40, y: 356, width: 880, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, sm);
    TX(sm, 90, 392, "a(i) = softmax(u)(i)      then      z = SUM a(i) h(i)   ->   FC + softmax over 42 relations", { fill: C.ink, "font-size": 16.5, "font-weight": 700 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 462, "q makes every score sentence-aware; positions mark the entity neighborhoods.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The model is only as good as its data: TACRED is crowd-annotated and negative-heavy.",
    "TACRED · 119,474 supervised examples for TAC KBP relations", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 120, width: 420, height: 260, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, a);
    TX(a, 62, 154, "TACRED (Mechanical Turk)", { fill: C.teal, "font-size": 18, "font-weight": 800 });
    var st = [["119,474", "examples, 42 relations"], ["78.7%", "negative (no-relation) examples"],
              ["36.2", "avg sentence length (SemEval: 19.1)"], ["75,050 / 25,764 / 18,660", "train (2009-12) / dev (2013) / test (2014)"]];
    for (var i = 0; i < 4; i++) {
      TX(a, 62, 192 + i * 46, st[i][0], { fill: C.ink, "font-size": 17, "font-weight": 800 });
      TX(a, 62, 210 + i * 46, st[i][1], { fill: C.sub, "font-size": 13.5 });
    }
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 500, y: 120, width: 420, height: 260, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, b);
    TX(b, 522, 154, "Why it works for slot filling", { fill: C.orange, "font-size": 18, "font-weight": 800 });
    var pts = ["Entities masked as <NER>-SUBJ tokens:", "type info in, name-memorization out.",
               "POS + NER embedding channels added.", "All negatives annotated, so the model",
               "stops firing on non-relation text."];
    for (var j = 0; j < 5; j++) {
      TX(b, 522, 194 + j * 30, pts[j], { fill: j === 0 ? C.ink : C.sub, "font-size": 14, "font-weight": j === 0 ? 700 : 400 });
    }
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 424, "More negatives -> higher hop-0 precision, recall unchanged;", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 40, 446, "cutting negatives from 100% to 20% drops hop-all F1 by ~10 (Figure 4).", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("On TACRED, position-aware attention beats every prior architecture.",
    "Table 4 · test F1, micro-averaged over instances", function (g) {
    var gs = [];
    var bars = S("g", null, g); gs.push(bars);
    var vals = [["LR", 57.5], ["SDP-LSTM", 58.2], ["CNN", 59.2], ["CNN-PE", 61.1], ["LSTM", 61.5], ["TAG", 65.4], ["TAG ens.", 67.0]];
    for (var i = 0; i < 7; i++) {
      var x = 90 + i * 118, h = (vals[i][1] - 50) * 11.5;
      var col = i === 5 ? C.teal : (i === 6 ? C.teal : (i === 0 ? C.dim : C.slate));
      S("rect", { x: x, y: 470 - h, width: 64, height: h, rx: 4, fill: col, stroke: i >= 5 ? C.teal : C.line, "stroke-width": i >= 5 ? 2 : 1 }, bars);
      TX(bars, x + 8, 458 - h, vals[i][1].toFixed(1), { fill: i >= 5 ? C.teal : C.sub, "font-size": 14, "font-weight": i >= 5 ? 800 : 400 });
      var parts = vals[i][0].split(" ");
      TX(bars, x + 4, 492, parts[0], { fill: C.ink, "font-size": 12.5 });
      if (parts.length > 1) TX(bars, x + 4, 508, parts.slice(1).join(" "), { fill: C.ink, "font-size": 12.5 });
    }
    S("line", { x1: 60, y1: 470, x2: 930, y2: 470, stroke: C.line, "stroke-width": 2 }, bars);
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 170, "TAG 65.4:  +3.9 over plain LSTM, +7.9 over LR", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 40, 140, "5-run majority-vote ensemble: 67.0 F1.", { fill: C.teal, "font-size": 15.5, "font-weight": 700 });
    var note = S("g", null, g); gs.push(note);
    TX(note, 560, 152, "CNN = precision, RNN = recall;", { fill: C.sub, "font-size": 13.5 });
    TX(note, 560, 172, "TAG wins on 30 of 41 slot types.", { fill: C.sub, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: swapping in TAG lifts TAC KBP 2015 slot filling from 22.2 to 26.7 F1.",
    "Table 5 · official cold-start evaluation, +4.5 absolute", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    TX(a, 60, 240, "22.2", { fill: C.dim, "font-size": 56, "font-weight": 800 });
    TX(a, 230, 236, "->", { fill: C.sub, "font-size": 40 });
    TX(a, 320, 240, "26.7", { fill: C.teal, "font-size": 56, "font-weight": 800 });
    TX(a, 500, 224, "+4.5 absolute hop-all F1", { fill: C.teal, "font-size": 18, "font-weight": 800 });
    TX(a, 500, 250, "vs the 2015 winning system", { fill: C.sub, "font-size": 14.5 });
    var cards = S("g", null, g); gs.push(cards);
    var cs = [["hop-0  35.3", "TAG + patterns, P 40.2 / R 31.5"], ["hop-1  17.8", "chained predictions improve too"],
              ["ablation  66.2", "attention ~1.5 F1, position term ~1 F1"]];
    for (var i = 0; i < 3; i++) {
      var x = 60 + i * 300;
      S("rect", { x: x, y: 300, width: 280, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, cards);
      TX(cards, x + 16, 330, cs[i][0], { fill: C.ink, "font-size": 16, "font-weight": 800 });
      TX(cards, x + 16, 356, cs[i][1], { fill: C.sub, "font-size": 13 });
    }
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 440, "Only the relation extractor was swapped into Stanford's winning pipeline.", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 40, 464, "TACRED + position-aware attention: recall 23.4 -> 63.2 on TACRED, SOTA on KBP.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "TAG: Position-aware Attention and Supervised Data Improve Slot Filling", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. - EMNLP 2017: LSTM + position-aware attention + TACRED lift TAC KBP slot filling 22.2 -> 26.7 F1", { "font-size": 16, fill: C.sub });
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
