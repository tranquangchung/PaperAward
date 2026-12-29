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
  step("One prompt, two bios: the same atomic-fact checklist gives very different scores.",
    "Figure 1 · FActScore in one picture: 66.7% vs 10.0% on 'Tell me a bio of Bridget Moynahan'", function (g) {
    var gs = [];
    var pr = S("g", null, g); gs.push(pr);
    S("rect", { x: 40, y: 124, width: 300, height: 56, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, pr);
    TX(pr, 58, 148, "prompt", { fill: C.blue, "font-size": 12, "font-weight": 800 });
    TX(pr, 58, 170, "Tell me a bio of Bridget Moynahan.", { fill: C.ink, "font-size": 13.5, "font-weight": 700 });
    var rows = [
      { y: 200, name: "ChatGPT", col: C.teal, facts: ["American. ✓", "actress. ✓", "Grey's Anatomy. ✗", "I, Robot. ✓"], pct: "66.7%" },
      { y: 330, name: "StableLM", col: C.red, facts: ["American. ✓", "filmmaker. ✗", "General Hospital. ✗", "Charles Kelly. ✗"], pct: "10.0%" }
    ];
    rows.forEach(function (r) {
      var b = S("g", null, g); gs.push(b);
      S("rect", { x: 40, y: r.y, width: 880, height: 108, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, b);
      TX(b, 58, r.y + 26, r.name, { fill: r.col, "font-size": 15, "font-weight": 800 });
      TX(b, 58, r.y + 50, "atomic facts:", { fill: C.sub, "font-size": 12 });
      var x2 = 150;
      r.facts.forEach(function (f) {
        TX(b, x2, r.y + 50, f, { fill: f.indexOf("✓") >= 0 ? C.teal : C.red, "font-size": 12.5 });
        x2 += 128;
      });
      TX(b, 58, r.y + 84, "vs English Wikipedia:", { fill: C.sub, "font-size": 12 });
      TX(b, 780, r.y + 66, r.pct, { fill: r.col, "font-size": 30, "font-weight": 800 });
    });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 470, "Old metrics: both get 0.0 (one wrong sentence each).  FActScore: 66.7 vs 10.0.", { fill: C.ink, "font-size": 15.5, "font-weight": 800 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Generations are split into atomic facts, then every fact gets a verdict vs Wikipedia.",
    "Section 3 · annotation pipeline: InstructGPT drafts, humans revise and label", function (g) {
    var gs = [];
    var gen = S("g", null, g); gs.push(gen);
    S("rect", { x: 40, y: 130, width: 250, height: 110, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, gen);
    TX(gen, 58, 158, "generation", { fill: C.blue, "font-size": 12.5, "font-weight": 800 });
    TX(gen, 58, 182, "'She is best known for her roles", { fill: C.ink, "font-size": 12 });
    TX(gen, 58, 200, "in Grey's Anatomy, I, Robot and", { fill: C.ink, "font-size": 12 });
    TX(gen, 58, 218, "Blue Bloods...'", { fill: C.ink, "font-size": 12 });
    var a1 = S("g", null, g); gs.push(a1);
    arrow(a1, 295, 175, 350, 175, C.sub);
    S("rect", { x: 355, y: 130, width: 250, height: 110, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, a1);
    TX(a1, 373, 158, "decompose", { fill: C.violet, "font-size": 12.5, "font-weight": 800 });
    TX(a1, 373, 182, "InstructGPT drafts atomic", { fill: C.ink, "font-size": 12.5 });
    TX(a1, 373, 200, "facts; humans revise them", { fill: C.ink, "font-size": 12.5 });
    TX(a1, 373, 222, "agreement 96%", { fill: C.teal, "font-size": 12.5, "font-weight": 700 });
    var a2 = S("g", null, g); gs.push(a2);
    arrow(a2, 610, 175, 665, 175, C.sub);
    S("rect", { x: 670, y: 130, width: 250, height: 110, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, a2);
    TX(a2, 688, 158, "label vs knowledge source C", { fill: C.orange, "font-size": 12.5, "font-weight": 800 });
    TX(a2, 688, 182, "Supported / Not-supported", { fill: C.ink, "font-size": 12.5 });
    TX(a2, 688, 200, "/ Irrelevant (excluded)", { fill: C.ink, "font-size": 12.5 });
    TX(a2, 688, 222, "agreement 90% / 88%", { fill: C.teal, "font-size": 12.5, "font-weight": 700 });
    var cost = S("g", null, g); gs.push(cost);
    S("rect", { x: 40, y: 280, width: 880, height: 96, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, cost);
    TX(cost, 58, 308, "human cost per generation", { fill: C.sub, "font-size": 13 });
    TX(cost, 58, 336, "$4  paid on Upwork ($15-25/hr)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(cost, 420, 308, "why automate?", { fill: C.sub, "font-size": 13 });
    TX(cost, 420, 336, "the 13-LM study = 6,500 generations = $26K by hand", { fill: C.orange, "font-size": 15, "font-weight": 800 });
    var n2 = S("g", null, g); gs.push(n2);
    TX(n2, 40, 420, "3 assumptions: support is undebatable, facts weigh equally,", { fill: C.ink, "font-size": 14 });
    TX(n2, 40, 444, "and the source contains no conflicting information.", { fill: C.ink, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The score is just the supported fraction — partial credit by construction.",
    "Equations · f(y) and FActScore(M)", function (g) {
    var gs = [];
    var chk = S("g", null, g); gs.push(chk);
    S("rect", { x: 40, y: 124, width: 430, height: 200, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, chk);
    TX(chk, 58, 150, "checklist for one generation", { fill: C.sub, "font-size": 12.5 });
    var marks = [1, 1, 1, 0, 1, 1, 0, 1, 0, 1];
    marks.forEach(function (m, i) {
      var col = i % 2, row = Math.floor(i / 2);
      TX(chk, 60 + col * 200, 180 + row * 28, "atomic fact " + (i + 1), { fill: C.ink, "font-size": 13 });
      TX(chk, 220 + col * 200, 180 + row * 28, m ? "✓" : "✗", { fill: m ? C.teal : C.red, "font-size": 15, "font-weight": 800 });
    });
    var eq = S("g", null, g); gs.push(eq);
    S("rect", { x: 500, y: 124, width: 420, height: 90, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, eq);
    TX(eq, 518, 152, "f(y) = (1/|A_y|)  Σ  1[a supported by C]", { fill: C.ink, "font-size": 16, "font-weight": 700, "font-family": "monospace" });
    TX(eq, 518, 182, "one verdict per fact, then average the checkmarks", { fill: C.sub, "font-size": 12.5 });
    S("rect", { x: 500, y: 234, width: 420, height: 90, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, eq);
    TX(eq, 518, 262, "FActScore(M) = E[ f(M_x) | M_x responds ]", { fill: C.ink, "font-size": 16, "font-weight": 700, "font-family": "monospace" });
    TX(eq, 518, 292, "average over prompts; abstentions reported separately", { fill: C.sub, "font-size": 12.5 });
    var t1 = S("g", null, g); gs.push(t1);
    var sys = [["InstructGPT", "42.5", C.slate], ["ChatGPT", "58.3", C.blue], ["PerplexityAI", "71.5", C.teal]];
    sys.forEach(function (s, i) {
      var y = 370 + i * 34;
      TX(t1, 60, y, s[0], { fill: C.ink, "font-size": 14 });
      S("rect", { x: 250, y: y - 14, width: Number(s[1]) * 4.6, height: 18, rx: 4, fill: s[2] }, t1);
      TX(t1, 258 + Number(s[1]) * 4.6, y, s[1] + "%", { fill: s[2], "font-size": 14, "font-weight": 800 });
    });
    TX(t1, 700, 404, "Table 1 · human-annotated", { fill: C.sub, "font-size": 12.5 });
    TX(t1, 700, 428, "search access ≠ grounding", { fill: C.orange, "font-size": 12.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Humans don't scale, so retrieval + a strong LM labels facts instead — and it works.",
    "Table 3 · estimator error rates (ChatGPT-based variants)", function (g) {
    var gs = [];
    var ret = S("g", null, g); gs.push(ret);
    S("rect", { x: 40, y: 124, width: 250, height: 70, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ret);
    TX(ret, 58, 150, "atomic fact", { fill: C.ink, "font-size": 13, "font-weight": 700 });
    TX(ret, 58, 174, "+ retrieved Wikipedia passages", { fill: C.teal, "font-size": 12.5 });
    arrow(ret, 295, 159, 350, 159, C.sub);
    TX(ret, 300, 140, "Retrieve", { fill: C.sub, "font-size": 11.5 });
    var lm = S("g", null, g); gs.push(lm);
    S("rect", { x: 355, y: 124, width: 220, height: 70, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, lm);
    TX(lm, 373, 150, "ChatGPT labels support", { fill: C.ink, "font-size": 13, "font-weight": 700 });
    TX(lm, 373, 174, "(+ NP masked-LM ensemble)", { fill: C.violet, "font-size": 12.5 });
    var bars = [
      { name: "No-context LM", er: 39.6, col: C.red, rank: "✗", note: "82.1 vs true 58.3" },
      { name: "Retrieve→LM", er: 5.1, col: C.teal, rank: "✓", note: "ranking preserved" },
      { name: "Retrieve→LM+NP", er: 5.2, col: C.teal, rank: "✓", note: "removes ChatGPT bias" }
    ];
    bars.forEach(function (b, i) {
      var y = 240 + i * 66;
      var bb = S("g", null, g); gs.push(bb);
      TX(bb, 60, y + 4, b.name, { fill: C.ink, "font-size": 14, "font-weight": 700 });
      S("rect", { x: 250, y: y - 12, width: Math.max(b.er * 7, 6), height: 20, rx: 4, fill: b.col }, bb);
      TX(bb, 545, y + 4, "ER " + b.er + "%", { fill: b.col, "font-size": 13.5, "font-weight": 800 });
      TX(bb, 690, y + 4, "ranking " + b.rank, { fill: b.rank === "✓" ? C.teal : C.red, "font-size": 14, "font-weight": 800 });
      TX(bb, 790, y + 4, b.note, { fill: C.sub, "font-size": 11.5 });
    });
    var n3 = S("g", null, g); gs.push(n3);
    TX(n3, 40, 462, "No evidence, no grounding: 39.6% of supported facts mislabeled without retrieval.", { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("With the estimator validated, 13 subjects get one comparable factuality number.",
    "Figure 3 + Table 5 · humans and 12 LMs on the same checklist", function (g) {
    var gs = [];
    var hd = S("g", null, g); gs.push(hd);
    TX(hd, 40, 140, "estimated FActScore ranking (ChatGPT rater)", { fill: C.sub, "font-size": 13 });
    var subs = [
      ["Human", 95, C.orange], ["GPT-4", 73, C.teal], ["ChatGPT", 72, C.teal],
      ["Alpaca 65B", 55, C.blue], ["InstructGPT", 53, C.blue], ["Vicuna 13B", 47, C.blue],
      ["Alpaca 7B", 40, C.blue], ["Vicuna 7B", 39, C.blue], ["MPT-Chat 7B", 30, C.slate],
      ["StableLM 7B", 17, C.red]
    ];
    var rows = S("g", null, g); gs.push(rows);
    subs.forEach(function (s, i) {
      var y = 165 + i * 27;
      TX(rows, 60, y + 10, s[0], { fill: C.ink, "font-size": 12.5 });
      S("rect", { x: 180, y: y, width: s[1] * 3.1, height: 14, rx: 3, fill: s[2] }, rows);
    });
    var side = S("g", null, g); gs.push(side);
    S("rect", { x: 560, y: 160, width: 360, height: 240, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, side);
    TX(side, 580, 190, "what the ranking says", { fill: C.sub, "font-size": 12.5 });
    TX(side, 580, 218, "all LMs: far less factual", { fill: C.red, "font-size": 13.5, "font-weight": 700 });
    TX(side, 580, 238, "than a human writer", { fill: C.red, "font-size": 13.5, "font-weight": 700 });
    TX(side, 580, 266, "GPT-4: 60.8 facts / response,", { fill: C.ink, "font-size": 13 });
    TX(side, 580, 286, "ChatGPT: 37.0 — public models:", { fill: C.ink, "font-size": 13 });
    TX(side, 580, 306, "Vicuna 51, Alpaca ~17 facts", { fill: C.ink, "font-size": 13 });
    TX(side, 580, 334, "two estimators agree:", { fill: C.sub, "font-size": 13 });
    TX(side, 580, 360, "Pearson r = 0.99", { fill: C.teal, "font-size": 17, "font-weight": 800 });
    var n4 = S("g", null, g); gs.push(n4);
    TX(n4, 40, 470, "Factuality also decays: rarer entities and later positions score lower (Figure 2).", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: a validated, automated fine-grained factuality metric anyone can run.",
    "Min et al. · EMNLP 2023 · pip install factscore", function (g) {
    var gs = [];
    var big = S("g", null, g); gs.push(big);
    TX(big, 480, 200, "6,500 generations · 13 subjects", { fill: C.ink, "font-size": 30, "font-weight": 800, "text-anchor": "middle" });
    TX(big, 480, 240, "scored automatically — worth $26K in human annotation", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
    var cards = [
      { x: 60, t: "r = 0.99", d: "estimator ranking", d2: "matches human judges", col: C.teal },
      { x: 370, t: "ER ~5%", d: "with retrieval vs 39.6%", d2: "without it", col: C.blue },
      { x: 680, t: "humans win", d: "every LM is less", d2: "factual than a human", col: C.orange }
    ];
    cards.forEach(function (cd) {
      var cc = S("g", null, g); gs.push(cc);
      S("rect", { x: cd.x, y: 280, width: 240, height: 130, rx: 10, fill: "none", stroke: cd.col, "stroke-width": 2 }, cc);
      TX(cc, cd.x + 20, 316, cd.t, { fill: cd.col, "font-size": 22, "font-weight": 800 });
      TX(cc, cd.x + 20, 346, cd.d, { fill: C.ink, "font-size": 13.5 });
      TX(cc, cd.x + 20, 368, cd.d2, { fill: C.ink, "font-size": 13.5 });
    });
    var f = S("g", null, g); gs.push(f);
    TX(f, 480, 460, "pip install factscore  ·  github.com/shmsw25/FActScore", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "FActScore: Fine-grained Atomic Evaluation of Factual Precision", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Min et al. - EMNLP 2023: share of atomic facts Wikipedia supports; ChatGPT judges at r=0.99", { "font-size": 16, fill: C.sub });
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
