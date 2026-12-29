/* PaperAward animation — LAMBADA: Word Prediction Requiring a Broad Discourse Context (ACL 2016), id: lambada-acl2016
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scenes ---- */
  /* ---- Scene 1: the task ---- */
  step("A toy LAMBADA item: the last sentence alone gives no clue, but the whole story points to 'passport'.",
    "The final sentence gives no clue - only the story does. LAMBADA keeps exactly such items.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · The task: guess the last word", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lines = [
        "Lena had lost her passport at the border and spent a week",
        "without papers. The embassy clerk finally slid a new document",
        "across the counter and said the wait was over."
      ];
      var lns = [];
      for (var i = 0; i < lines.length; i++) {
        lns.push(TX(g, 60, 178 + i * 27, lines[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      var endL = TX(g, 60, 292, "Lena grabbed her", { "font-size": 18, fill: C.ink, opacity: 0 });
      var box = S("rect", { x: 224, y: 273, width: 64, height: 27, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var blank = TX(g, 256, 292, "___", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var endR = TX(g, 304, 292, "and left.", { "font-size": 18, fill: C.ink, opacity: 0 });
      var rowA = S("g", { opacity: 0 }, g);
      TX(rowA, 60, 356, "sentence-only model  →", { "font-size": 15.5, fill: C.sub });
      TX(rowA, 300, 356, "'bag'   'phone'   'coat'", { "font-size": 16, fill: C.ink });
      TX(rowA, 600, 356, "✗  misses", { "font-size": 16, "font-weight": 700, fill: C.red });
      var rowB = S("g", { opacity: 0 }, g);
      TX(rowB, 60, 402, "reader of the story  →", { "font-size": 15.5, fill: C.sub });
      TX(rowB, 300, 402, "'passport'", { "font-size": 16.5, "font-weight": 700, fill: C.ink });
      TX(rowB, 600, 402, "✓  correct", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var tail = TX(g, 60, 452, "LAMBADA keeps items like row B - guessable with the discourse, not from the sentence.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < lns.length; i++) lns[i].setAttribute("opacity", ease(clamp((t - i * 0.08) * 3, 0, 1)));
          var p2 = ease(clamp((t - 0.28) * 3, 0, 1));
          box.setAttribute("opacity", p2);
          blank.setAttribute("opacity", p2);
          endL.setAttribute("opacity", p2);
          endR.setAttribute("opacity", p2);
          rowA.setAttribute("opacity", ease(clamp((t - 0.5) * 3.4, 0, 1)));
          rowB.setAttribute("opacity", ease(clamp((t - 0.66) * 3.4, 0, 1)));
          tail.setAttribute("opacity", ease(clamp((t - 0.82) * 4, 0, 1)));
        }
      };
    });

  /* ---- Scene 2: funnel overview ---- */
  step("The pipeline: 465M words of novels narrow to 10,022 filtered passages.",
    "About 1 in 25 candidates survives every gate; each accepted item costs $1.24.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · From 465M words to 10,022", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var widths = [800, 640, 460, 280, 220];
      var labels = [
        "BookCorpus · 5,325 novels · 465M words",
        "Candidate passages: context + final sentence",
        "Auto filter: 4 language models",
        "Three human guessing stages",
        "LAMBADA · 10,022"
      ];
      var cols = [C.blue, C.blue, C.teal, C.teal, C.teal];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var w = widths[i], x = 480 - w / 2, y = 158 + i * 58;
        var r = S("rect", { x: 480, y: y, width: 0, height: 42, rx: 8, fill: cols[i], opacity: 0.85 }, g);
        var tx = TX(g, 480, y + 27, labels[i], { "font-size": 14.5, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
        bars.push({ r: r, x: x, w: w, tx: tx });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - i * 0.13) * 2.4, 0, 1));
            bars[i].r.setAttribute("x", 480 - bars[i].w * pp / 2);
            bars[i].r.setAttribute("width", bars[i].w * pp);
            bars[i].tx.setAttribute("opacity", pp);
          }
        }
      };
    });

  /* ---- Scene 3: the five gates ---- */
  step("Five gates: one automatic (4 language models) and three human guessing stages, keeping ~1 in 25.",
    "Stage 3 is the core: if the last sentence gives the word away, the item is discarded.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · Two gates, then three human gates", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var xs = [50, 232, 414, 596, 778];
      var tags = ["GATE 0 · AUTO", "STAGE 1 · CROWD", "STAGE 2 · CROWD", "STAGE 3 · CROWD", "SURVIVORS"];
      var vals = ["4 LMs", "−84-86%", "−6-7%", "−3-5%", "1 in 25"];
      var vcols = [C.blue, C.red, C.red, C.red, C.teal];
      var notes = [["drop if any", "p ≥ 0.00175"], ["guess from", "whole passage"], ["second subject", "confirms"], ["sentence-only", "guesses fail"], ["$1.24 per", "accepted item"]];
      var grps = [];
      for (var i = 0; i < 5; i++) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i], y: 190, width: 146, height: 150, rx: 12, fill: "#131a22", stroke: vcols[i], "stroke-width": 1.5 }, grp);
        TX(grp, xs[i] + 73, 220, tags[i], { "font-size": 11.5, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
        TX(grp, xs[i] + 73, 268, vals[i], { "font-size": 24, "font-weight": 800, fill: vcols[i], "text-anchor": "middle" });
        TX(grp, xs[i] + 73, 300, notes[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(grp, xs[i] + 73, 318, notes[i][1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        grps.push(grp);
        if (i < 4) {
          var ar = S("path", { d: "M " + (xs[i] + 150) + " 265 L " + (xs[i + 1] - 6) + " 265", stroke: C.line, "stroke-width": 2, fill: "none", "marker-end": "none", opacity: 0 }, g);
          grps.push(ar);
        }
      }
      TX(g, 480, 400, "Dropped share shown per gate; the automatic gate uses probability, the human gates use guessing games.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note = grps[grps.length - 1];
      return {
        update: function (t) {
          for (var i = 0; i < grps.length; i++) {
            var el = grps[i];
            el.setAttribute("opacity", ease(clamp((t - i * 0.1) * 2.6, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });
  /* ---- Scene 4: where the answer lives ---- */
  step("Targets sit in the discourse (>80% in context, <15% in the read sentence) and are mostly nouns.",
    "Proper and common nouns dominate: the story names them; the last sentence rarely does.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · The answer lives in the discourse", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 70, 172, "Where the target word appears", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 70, 212, "found in the full context", { "font-size": 13.5, fill: C.sub });
      var barA = S("rect", { x: 70, y: 224, width: 0, height: 34, rx: 6, fill: C.teal, opacity: 0.9 }, g);
      var valA = TX(g, 384, 248, ">80%", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 70, 300, "in the sentence humans read", { "font-size": 13.5, fill: C.sub });
      var barB = S("rect", { x: 70, y: 312, width: 0, height: 34, rx: 6, fill: C.red, opacity: 0.9 }, g);
      var valB = TX(g, 138, 336, "<15%", { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 });
      S("line", { x1: 520, y1: 430, x2: 910, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 545, 172, "Target part-of-speech (LAMBADA)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var pos = [
        { lab: "proper n.", v: 48, txt: "48%", col: C.blue },
        { lab: "common n.", v: 37, txt: "37%", col: C.blue },
        { lab: "verbs", v: 7.7, txt: "7.7%", col: C.orange },
        { lab: "pronouns", v: 0.3, txt: "0.3%", col: C.dim }
      ];
      var vbars = [];
      for (var i = 0; i < pos.length; i++) {
        var bx = 545 + i * 92, h = Math.max(pos[i].v / 48 * 200, 3);
        var r = S("rect", { x: bx, y: 430, width: 56, height: 0, rx: 5, fill: pos[i].col, opacity: 0.9 }, g);
        var vt = TX(g, bx + 28, 430 - h - 8, pos[i].txt, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 28, 452, pos[i].lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        vbars.push({ r: r, vt: vt, h: h, bx: bx });
      }
      return {
        update: function (t) {
          var pA = ease(clamp((t - 0.1) * 2.6, 0, 1));
          barA.setAttribute("width", 300 * pA);
          valA.setAttribute("opacity", pA);
          var pB = ease(clamp((t - 0.3) * 2.6, 0, 1));
          barB.setAttribute("width", 56 * pB);
          valB.setAttribute("opacity", pB);
          for (var i = 0; i < vbars.length; i++) {
            var pp = ease(clamp((t - 0.15 - i * 0.12) * 2.6, 0, 1));
            vbars[i].r.setAttribute("height", vbars[i].h * pp);
            vbars[i].r.setAttribute("y", 430 - vbars[i].h * pp);
            vbars[i].vt.setAttribute("opacity", pp);
            vbars[i].vt.setAttribute("y", 430 - vbars[i].h - 8);
          }
        }
      };
    });

  /* ---- Scene 5: LAMBADA vs control ---- */
  step("Same models on both sets: filtered passages collapse to ~0%, unfiltered ones stay normal.",
    "Identical models: up to 21.9% on unfiltered passages, ~0% on the filtered ones.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · LAMBADA vs control: the collapse", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 606, y: 146, width: 16, height: 16, rx: 4, fill: C.teal }, g);
      TX(g, 630, 159, "control (unfiltered)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 790, y: 146, width: 16, height: 16, rx: 4, fill: C.red }, g);
      TX(g, 814, 159, "LAMBADA", { "font-size": 13, fill: C.sub });
      S("line", { x1: 100, y1: 440, x2: 880, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { name: "LSTM", lam: 0, ctl: 21.9 },
        { name: "N-Gram + cache", lam: 0.1, ctl: 19.1 },
        { name: "Sup-CBOW", lam: 0, ctl: 3.5 }
      ];
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var cx = 230 + i * 250;
        var specs = [
          { x: cx - 66, v: groups[i].lam, col: C.red, txt: groups[i].lam + "%" },
          { x: cx + 8, v: groups[i].ctl, col: C.teal, txt: groups[i].ctl + "%" }
        ];
        for (var j = 0; j < 2; j++) {
          var s = specs[j];
          var h = Math.max(s.v * 11.4, 3);
          var r = S("rect", { x: s.x, y: 440, width: 58, height: 0, rx: 5, fill: s.col, opacity: 0.9 }, g);
          var vt = TX(g, s.x + 29, 440 - h - 10, s.txt, { "font-size": 16, "font-weight": 700, fill: s.col, "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, vt: vt, h: h, bx: s.x });
        }
        TX(g, cx, 468, groups[i].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - i * 0.07) * 2.2, 0, 1));
            bars[i].r.setAttribute("height", bars[i].h * pp);
            bars[i].r.setAttribute("y", 440 - bars[i].h * pp);
            bars[i].vt.setAttribute("opacity", pp);
            bars[i].vt.setAttribute("y", 440 - bars[i].h - 10);
          }
        }
      };
    });

  /* ---- Scene 6: headline ---- */
  step("Headline: every 2016 system scores near 0% - LAMBADA measured what language models could not do.",
    "Table 1: strict accuracy near 0% for all ten systems, vs up to 21.9% on the control set.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · The headline result", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cards = [
        { cx: 200, big: "≈ 0%", bigCol: C.red, bigSize: 42, l1: "strict accuracy, LSTM and", l2: "most 2016 models on LAMBADA" },
        { cx: 480, big: "324 vs 12", bigCol: C.orange, bigSize: 32, l1: "LSTM median rank: LAMBADA", l2: "vs control - it ranks the word poorly" },
        { cx: 760, big: "1 in 25", bigCol: C.teal, bigSize: 38, l1: "candidates survive all five", l2: "automatic and human gates" }
      ];
      var grps = [];
      for (var i = 0; i < 3; i++) {
        var c = cards[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: c.cx - 128, y: 180, width: 256, height: 176, rx: 14, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, c.cx, 252, c.big, { "font-size": c.bigSize, "font-weight": 800, fill: c.bigCol, "text-anchor": "middle" });
        TX(grp, c.cx, 296, c.l1, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(grp, c.cx, 314, c.l2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        grps.push(grp);
      }
      var tail = TX(g, 480, 424, "The bottleneck was broad discourse context - not vocabulary.", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < grps.length; i++) {
            grps[i].setAttribute("opacity", ease(clamp((t - 0.08 - i * 0.14) * 2.8, 0, 1)));
          }
          tail.setAttribute("opacity", ease(clamp((t - 0.62) * 3.2, 0, 1)));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "LAMBADA: guessing words from discourse", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LAMBADA (ACL 2016) · Paperno et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
