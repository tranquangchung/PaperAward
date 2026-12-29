/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ===== scene 1: the grounding problem ===== */
  step("Which video segment does this sentence describe?",
    "Every action sentence has to point at the pixels that show it.", function (g) {
      var sents = ["cut the tomato", "heat the pan", "stir the sauce"];
      var cols = [C.teal, C.orange, C.blue];
      var chipY = [140, 210, 280];
      for (var i = 0; i < 3; i++) {
        box(g, 40, chipY[i], 220, 48, cols[i], "", 0);
        TX(g, 150, chipY[i] + 30, sents[i], { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      }
      box(g, 320, 130, 590, 210, C.line, "", 0);
      TX(g, 340, 160, "video timeline (elementary timeframes)", { fill: C.sub, "font-size": 14 });
      var segs = [];
      for (var j = 0; j < 12; j++) {
        segs.push(S("rect", { x: 340 + j * 46, y: 195, width: 42, height: 40, fill: "#141b23", stroke: C.dim, rx: 4 }, g));
      }
      var ranges = [[2, 4], [5, 7], [8, 11]];
      var hi = [];
      for (var k = 0; k < 3; k++) {
        var hg = S("g", { opacity: 0 }, g);
        for (var m = ranges[k][0]; m < ranges[k][1]; m++) {
          S("rect", { x: 340 + m * 46, y: 195, width: 42, height: 40, fill: cols[k], opacity: 0.85, rx: 4 }, hg);
        }
        var ag = S("g", { opacity: 0 }, g);
        arrow(ag, 262, chipY[k] + 24, 340 + ranges[k][0] * 46 + 40, 215, cols[k]);
        hi.push({ hg: hg, ag: ag });
      }
      var st1 = TX(g, 340, 290, "8,818 low-level segments  -  26 tasks  -  127 videos", { fill: C.sub, "font-size": 15, opacity: 0 });
      var st2 = TX(g, 340, 316, "average 42 segments per video; ~20 sentences describe each video", { fill: C.dim, "font-size": 13, opacity: 0 });
      return { update: function (t) {
        for (var q = 0; q < 3; q++) {
          var lt = ease(clamp(t * 3 - q * 0.55, 0, 1));
          hi[q].hg.setAttribute("opacity", lt);
          hi[q].ag.setAttribute("opacity", lt);
        }
        var s = ease(clamp(t * 2.2 - 1.2, 0, 1));
        st1.setAttribute("opacity", s);
        st2.setAttribute("opacity", s);
      } };
    });

  /* ===== scene 2: corpus pipeline ===== */
  step("TACOS: workers type sentences while pausing the video",
    "Typing start is used as an approximate end timestamp: pause-onset alignment.", function (g) {
      var srcs = [["MPII timeframes", "manual low-level annotation"],
                  ["127 kitchen videos", "26 distinct cooking tasks"],
                  ["Mechanical Turk", "one sentence per pause"]];
      var sy = [130, 210, 290];
      var sgs = [];
      for (var i = 0; i < 3; i++) {
        var gg = S("g", { opacity: 0 }, g);
        box(gg, 40, sy[i], 260, 60, C.blue, "", 0);
        TX(gg, 170, sy[i] + 26, srcs[i][0], { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
        TX(gg, 170, sy[i] + 46, srcs[i][1], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        sgs.push(gg);
      }
      var ag = S("g", { opacity: 0 }, g);
      for (var a = 0; a < 3; a++) arrow(ag, 304, sy[a] + 30, 396, 215, C.dim);
      var mid = S("g", { opacity: 0 }, g);
      box(mid, 400, 170, 190, 90, C.line, "", 0);
      TX(mid, 495, 208, "timestamp", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      TX(mid, 495, 232, "alignment", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      var ag2 = S("g", { opacity: 0 }, g);
      arrow(ag2, 594, 215, 668, 215, C.teal);
      var tac = S("g", { opacity: 0 }, g);
      box(tac, 672, 140, 250, 150, C.teal, "", 0);
      TX(tac, 797, 178, "TACOS corpus", { fill: C.teal, "font-size": 19, "text-anchor": "middle", "font-weight": 800 });
      TX(tac, 797, 214, "2,540 sentences", { fill: C.ink, "font-size": 24, "text-anchor": "middle", "font-weight": 800 });
      TX(tac, 797, 244, "20 per video x 127 videos", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(tac, 797, 266, "$3,353 paid over 3.5 weeks", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      var note = TX(g, 40, 400, "US-only workers, 75% approval rate, $1.20 per task - clean timestamps without manual frame labeling", { fill: C.dim, "font-size": 14, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) sgs[i].setAttribute("opacity", ease(clamp(t * 3.4 - i * 0.4, 0, 1)));
        ag.setAttribute("opacity", ease(clamp(t * 2.6 - 1.1, 0, 1)));
        mid.setAttribute("opacity", ease(clamp(t * 2.6 - 1.3, 0, 1)));
        ag2.setAttribute("opacity", ease(clamp(t * 2.6 - 1.5, 0, 1)));
        tac.setAttribute("opacity", ease(clamp(t * 2.6 - 1.7, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2.2 - 1.6, 0, 1)));
      } };
    });

  /* ===== scene 3: ASim ratings ===== */
  step("ASim: 900 sentence pairs rated 1-5 by three annotators",
    "Inter-annotator agreement rho = 0.73 is the ceiling every model faces.", function (g) {
      var base = 400, top = 140, per = 52; /* px per rating unit */
      for (var v = 1; v <= 5; v++) {
        S("line", { x1: 110, y1: base - v * per, x2: 700, y2: base - v * per, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 96, base - v * per + 5, String(v), { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      }
      S("line", { x1: 110, y1: base, x2: 700, y2: base, stroke: C.sub, "stroke-width": 2 }, g);
      var bars = [
        { x: 160, val: 4.19, col: C.teal, lab: "SAME ACTIVITY" },
        { x: 380, val: 3.27, col: C.blue, lab: "COMPLETE DATASET" },
        { x: 600, val: 2.20, col: C.red, lab: "DIFF. ACTIVITY" }
      ];
      var rects = [], vals = [];
      for (var i = 0; i < 3; i++) {
        rects.push(S("rect", { x: bars[i].x, y: base, width: 110, height: 0, fill: bars[i].col, opacity: 0.85, rx: 4 }, g));
        vals.push(TX(g, bars[i].x + 55, base - 10, bars[i].val.toFixed(2), { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        TX(g, bars[i].x + 55, base + 26, bars[i].lab, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      }
      var box1 = S("g", { opacity: 0 }, g);
      box(box1, 730, 150, 190, 170, C.line, "", 0);
      TX(box1, 825, 182, "900 pairs", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      TX(box1, 825, 210, "3 raters, scale 1-5", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(box1, 825, 244, "agreement rho:", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(box1, 825, 272, "0.73 overall", { fill: C.teal, "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
      TX(box1, 825, 298, "0.43 same-verb", { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
      var note = TX(g, 110, 452, "same-activity pairs rate 4.19 vs 2.20 for different activity - the gold standard separates how actions are performed", { fill: C.dim, "font-size": 14, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var h = bars[i].val * per * ease(clamp(t * 2.4 - i * 0.35, 0, 1));
          rects[i].setAttribute("height", h);
          rects[i].setAttribute("y", base - h);
          vals[i].setAttribute("y", base - h - 10);
          vals[i].setAttribute("opacity", ease(clamp(t * 2.4 - i * 0.35 - 0.3, 0, 1)));
        }
        box1.setAttribute("opacity", ease(clamp(t * 2.2 - 1.2, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
      } };
    });

  /* ===== scene 4: three model families ===== */
  step("Three families of action-similarity models",
    "Text models know the words; video models know the movement; mixing wins overall.", function (g) {
      var fams = [
        { x: 40, col: C.blue, head: "TEXT", rows: [["Jaccard overlap", 0.25], ["contextualized vecs", 0.27], ["text combined", 0.36]] },
        { x: 350, col: C.teal, head: "VIDEO", rows: [["raw DT vectors", 0.35], ["attribute classifier", 0.44], ["video combined", 0.44]] },
        { x: 660, col: C.orange, head: "MIXED", rows: [["all unsupervised", 0.48], ["all combined", 0.55], ["", 0]] }
      ];
      var rows = [], fgs = [];
      for (var f = 0; f < 3; f++) {
        var F = fams[f];
        var fg = S("g", { opacity: 0 }, g);
        fgs.push(fg);
        box(fg, F.x, 130, 260, 300, F.col, "", 0);
        TX(fg, F.x + 130, 166, F.head, { fill: F.col, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
        for (var r = 0; r < F.rows.length; r++) {
          if (!F.rows[r][0]) continue;
          var ry = 200 + r * 74;
          TX(fg, F.x + 18, ry, F.rows[r][0], { fill: C.sub, "font-size": 13 });
          S("rect", { x: F.x + 18, y: ry + 10, width: 190, height: 14, fill: "#141b23", stroke: C.line, rx: 3 }, fg);
          var bw = 190 * (F.rows[r][1] / 0.6);
          var br = S("rect", { x: F.x + 18, y: ry + 10, width: 0, height: 14, fill: F.col, opacity: 0.85, rx: 3 }, fg);
          var bt = TX(fg, F.x + 18 + bw + 8, ry + 22, F.rows[r][1].toFixed(2), { fill: C.ink, "font-size": 14, "font-weight": 700, opacity: 0 });
          rows.push({ br: br, bt: bt, bw: bw, d: f * 0.3 + r * 0.15 });
        }
      }
      var note = TX(g, 480, 462, "overall Spearman rho against ASim human ratings", { fill: C.dim, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var f = 0; f < 3; f++) fgs[f].setAttribute("opacity", ease(clamp(t * 3 - f * 0.3, 0, 1)));
        for (var i = 0; i < rows.length; i++) {
          var lt = ease(clamp(t * 2.6 - rows[i].d, 0, 1));
          rows[i].br.setAttribute("width", rows[i].bw * lt);
          rows[i].bt.setAttribute("opacity", lt);
        }
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
      } };
    });

  /* ===== scene 5: Figure 6 overall results ===== */
  step("Overall ranking: mixed models lead, humans cap the scale",
    "ALL COMBINED 0.55 vs TEXT 0.27, VIDEO 0.44, UPPER BOUND (humans) 0.73.", function (g) {
      var data = [["Jaccard", 0.25, C.dim], ["Textual vectors", 0.27, C.blue], ["Text combined", 0.36, C.blue],
                  ["Visual raw", 0.35, C.teal], ["Visual classifier", 0.44, C.teal], ["Video combined", 0.44, C.teal],
                  ["All unsupervised", 0.48, C.orange], ["ALL COMBINED", 0.55, C.orange], ["UPPER BOUND", 0.73, C.violet]];
      var x0 = 230, scale = 540;
      var brs = [], bts = [];
      for (var i = 0; i < data.length; i++) {
        var y = 128 + i * 36;
        TX(g, x0 - 12, y + 17, data[i][0], { fill: data[i][2], "font-size": 14, "text-anchor": "end", "font-weight": i === 7 || i === 8 ? 800 : 400 });
        brs.push(S("rect", { x: x0, y: y, width: 0, height: 24, fill: data[i][2], opacity: 0.8, rx: 3 }, g));
        bts.push(TX(g, x0 + 8, y + 17, data[i][1].toFixed(2), { fill: C.ink, "font-size": 14, "font-weight": 700, opacity: 0 }));
      }
      S("line", { x1: x0, y1: 120, x2: x0, y2: 452, stroke: C.line, "stroke-width": 1 }, g);
      var cb = S("g", { opacity: 0 }, g);
      box(cb, 680, 140, 240, 120, C.teal, "", 0);
      TX(cb, 800, 170, "SAME OBJECT", { fill: C.teal, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
      TX(cb, 800, 198, "visual 0.60  vs  text 0.30", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
      TX(cb, 800, 226, "video wins the what-vs-how split", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var cb2 = S("g", { opacity: 0 }, g);
      box(cb2, 680, 280, 240, 120, C.red, "", 0);
      TX(cb2, 800, 310, "SAME VERB", { fill: C.red, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
      TX(cb2, 800, 338, "visual -0.08  vs  text 0.25", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
      TX(cb2, 800, 366, "pixels cannot see verb fine print", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < data.length; i++) {
          var lt = ease(clamp(t * 2.8 - i * 0.12, 0, 1));
          var w = data[i][1] * scale * lt;
          brs[i].setAttribute("width", w);
          bts[i].setAttribute("x", x0 + w + 8);
          bts[i].setAttribute("opacity", lt);
        }
        cb.setAttribute("opacity", ease(clamp(t * 2.2 - 1.4, 0, 1)));
        cb2.setAttribute("opacity", ease(clamp(t * 2.2 - 1.6, 0, 1)));
      } };
    });

  /* ===== scene 6: headline counters ===== */
  step("Headline: language says what, vision shows how",
    "First sentence-aligned video corpus plus a human-rated similarity benchmark.", function (g) {
      var head = TX(g, 480, 160, "Grounding actions: combine text and video", { fill: C.ink, "font-size": 26, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var sub = TX(g, 480, 198, "ALL COMBINED rho = 0.55 overall, vs 0.27 text-only and 0.44 video-only", { fill: C.sub, "font-size": 16, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 250, "0.55 reaches three quarters of the human ceiling 0.73 - and vision does the heavy lifting", { fill: C.dim, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "cooking videos" },
        { x: 480, c: C.blue, label: "aligned sentences" },
        { x: 780, c: C.orange, label: "ASim rated pairs" }
      ]);
      cnt.set(["127", "2,540", "900"]);
      return { update: function (t) {
        head.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 3 - 0.15, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2.5 - 0.4, 0, 1)));
        cnt.hide(ease(clamp(t * 2.5 - 0.8, 0, 1)));
      } };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Grounding sentences in cooking video", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TACOS aligns 2,540 sentences with 127 cooking videos; ASim rates 900 action-sentence pairs 1-5.",
      { "font-size": 17, fill: C.sub });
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