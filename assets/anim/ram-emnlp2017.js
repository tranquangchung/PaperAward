/* PaperAward animation - RAM: Recurrent Attention Network on Memory (EMNLP 2017).
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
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

  /* ---- RAM Scene 1: one sentence, two targets, two verdicts ---- */
  step("One sentence, two opinion targets, two verdicts. RAM stores every word in one memory, then lets attention read it once per target.",
    "Task: aspect-based sentiment - decide the polarity of each target inside the sentence.",
    function (g) {
      TX(g, 40, 128, "One sentence, two targets, two verdicts", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "'The software is welcomed, but the windows are disappointing.'", { "font-size": 16, fill: C.sub });
      var toks = ["The", "software", "is", "welcomed,", "but", "the", "windows", "are", "disappointing."];
      var x0 = 52, cw = 94, ch = 40, cy = 200;
      var cells = [];
      for (var i = 0; i < toks.length; i++) {
        var x = x0 + i * cw;
        var box = S("rect", { x: x + 2, y: cy, width: cw - 4, height: ch, rx: 8, fill: "#141a21", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        var tx = TX(g, x + cw / 2, cy + 25, toks[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        cells.push({ box: box, tx: tx, x: x });
      }
      var chipW = [
        { i: 1, label: "+ positive", col: C.teal },
        { i: 6, label: "- negative", col: C.red }
      ];
      var chips = [];
      chipW.forEach(function (c) {
        var cx = x0 + c.i * cw + cw / 2;
        var rect = S("rect", { x: cx - 46, y: cy + ch + 22, width: 92, height: 30, rx: 15, fill: "none", stroke: c.col, "stroke-width": 2, opacity: 0 }, g);
        var lab = TX(g, cx, cy + ch + 43, c.label, { "font-size": 15, fill: c.col, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        chips.push({ rect: rect, lab: lab, i: c.i });
      });
      var note = TX(g, 480, 340, "One BLSTM memory holds every word. Attention decides what each target reads.", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 372, "A single attention pass would average both verdicts away.", { "font-size": 16, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          cells.forEach(function (c, k) {
            var a = ease(clamp(t * 9 - k * 0.55, 0, 1));
            c.box.setAttribute("opacity", a);
            c.tx.setAttribute("opacity", a);
          });
          var tc = ease(clamp(t * 9 - 5.5, 0, 1));
          chips[0].rect.setAttribute("stroke", C.teal); chips[0].rect.setAttribute("opacity", tc); chips[0].lab.setAttribute("opacity", tc);
          var wc = ease(clamp(t * 9 - 6.2, 0, 1));
          chips[1].rect.setAttribute("opacity", wc); chips[1].lab.setAttribute("opacity", wc);
          var n1 = ease(clamp(t * 2.2 - 0.5, 0, 1));
          note.setAttribute("opacity", n1);
          note2.setAttribute("opacity", ease(clamp(t * 2.2 - 0.9, 0, 1)));
        }
      };
    });

  /* ---- RAM Scene 2: position-weighted memory ---- */
  step("Each memory slice is scaled by a triangular weight $w_t$ that peaks at the target, and tagged with a signed offset $u_t$ that says which side of the target it sat on.",
    "Position weighting: near the target, memory stays loud; far away, it fades.",
    function (g) {
      TX(g, 40, 128, "Position-weighted memory", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Target: 'windows' (position 7 of 9). Weight w_t = 1 - |t - tau| / t_max;  offset u_t = (t - tau) / t_max keeps the side.", { "font-size": 15, fill: C.sub });
      var toks = ["The", "software", "is", "welcomed,", "but", "the", "windows", "are", "disappointing."];
      var x0 = 52, cw = 94, cy = 186;
      for (var i = 0; i < toks.length; i++) {
        TX(g, x0 + i * cw + cw / 2, cy + 20, toks[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var tau = 6, tmax = 9;
      var base = 442, maxH = 150, bw = 40;
      var bars = [];
      for (var j = 0; j < toks.length; j++) {
        var w = 1 - Math.abs(j - tau) / tmax;
        var h = w * maxH;
        var x = x0 + j * cw + (cw - bw) / 2;
        var col = j === tau ? C.teal : (j < tau ? C.orange : C.blue);
        var bar = S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: col, opacity: 0.9 }, g);
        var val = TX(g, x + bw / 2, base - 6, w.toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push({ bar: bar, val: val, base: base, h: h, j: j });
      }
      S("line", { x1: 48, y1: base, x2: 912, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var sig = TX(g, 240, 470, "u_t < 0  (before target)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var sig2 = TX(g, 720, 470, "u_t > 0  (after target)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var tauLab = TX(g, x0 + tau * cw + cw / 2, 236, "tau", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          bars.forEach(function (b, k) {
            var a = ease(clamp(t * 7 - k * 0.4, 0, 1));
            b.bar.setAttribute("height", b.h * a);
            b.bar.setAttribute("y", b.base - b.h * a);
            b.val.setAttribute("opacity", a);
            b.val.setAttribute("y", b.base - b.h * a - 6);
          });
          var s = ease(clamp(t * 2 - 0.8, 0, 1));
          sig.setAttribute("opacity", s);
          sig2.setAttribute("opacity", s);
          tauLab.setAttribute("opacity", ease(clamp(t * 2.4 - 1.1, 0, 1)));
        }
      };
    });

  /* ---- RAM Scene 3: recurrent attention rounds + GRU episode ---- */
  step("Reading is recurrent: round 1 reads with an empty episode, a GRU folds the read into a new episode, and round 2 attends conditioned on it. Two rounds specialize on before/after evidence.",
    "Recurrent attention: each round reads the memory once, guided by the previous episode.",
    function (g) {
      TX(g, 40, 128, "Reading rounds and the GRU episode", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Episode e0 starts as zeros; every read is summarized into the next round.", { "font-size": 15, fill: C.sub });
      var toks = ["The", "software", "is", "welcomed,", "but", "the", "windows", "are", "disappointing."];
      var cw = 66, x0 = 40, ch = 28;
      function row(y) {
        var cells = [];
        for (var i = 0; i < toks.length; i++) {
          var x = x0 + i * cw;
          var r = S("rect", { x: x + 1, y: y, width: cw - 2, height: ch, rx: 5, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, g);
          TX(g, x + cw / 2, y + 18, toks[i].replace(/[,.]$/, ""), { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
          cells.push(r);
        }
        return cells;
      }
      var r1 = row(196), r2 = row(316);
      var h1 = S("rect", { x: x0 + 8 * cw + 1, y: 196, width: cw - 2, height: ch, rx: 5, fill: C.red, opacity: 0 }, g);
      var h2 = S("rect", { x: x0 + 3 * cw + 1, y: 316, width: cw - 2, height: ch, rx: 5, fill: C.orange, opacity: 0 }, g);
      function gru(y, col) {
        var c = S("circle", { cx: 720, cy: y + ch / 2, r: 26, fill: "none", stroke: col, "stroke-width": 2 }, g);
        TX(g, 720, y + ch / 2 + 5, "GRU", { "font-size": 12, fill: col, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: 644, y1: y + ch / 2, x2: 690, y2: y + ch / 2, stroke: C.line, "stroke-width": 2 }, g);
        S("line", { x1: 750, y1: y + ch / 2, x2: 790, y2: y + ch / 2, stroke: C.line, "stroke-width": 2 }, g);
        return c;
      }
      gru(196, C.blue); gru(316, C.blue);
      var lab1 = TX(g, 48, 262, "Round 1 (e0 = 0): attends 'disappointing' -> reads a negative summary.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var lab2 = TX(g, 48, 382, "Round 2 (on e1): attends 'welcomed', which sits BEFORE 'windows'.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ep1 = TX(g, 800, 218, "e1 = 'negative'", { "font-size": 14, fill: C.red, "font-weight": 700, opacity: 0 });
      var ep2 = TX(g, 800, 338, "final episode", { "font-size": 14, fill: C.ink, "font-weight": 700, opacity: 0 });
      var verdict = TX(g, 480, 452, "GRU combines both reads: a positive word before the target lowers it -> verdict for 'windows': negative.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          h1.setAttribute("opacity", ease(clamp(t * 2.4 - 0.2, 0, 1)));
          lab1.setAttribute("opacity", ease(clamp(t * 2.4 - 0.35, 0, 1)));
          ep1.setAttribute("opacity", ease(clamp(t * 2.4 - 0.6, 0, 1)));
          h2.setAttribute("opacity", ease(clamp(t * 2.4 - 1.0, 0, 1)));
          lab2.setAttribute("opacity", ease(clamp(t * 2.4 - 1.15, 0, 1)));
          ep2.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1)));
          verdict.setAttribute("opacity", ease(clamp(t * 1.8 - 1.3, 0, 1)));
        }
      };
    });

  /* ---- RAM Scene 4: same memory, second target ---- */
  step("Switch the target to 'software' and the position weights slide over: 'welcomed' becomes the loud slice and the same memory now yields a positive verdict.",
    "One memory, two readings: the target moves the weights, the verdicts flip.",
    function (g) {
      TX(g, 40, 128, "Same memory, second target", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Target 'windows' reads the evidence after it; target 'software' reads the evidence before it.", { "font-size": 15, fill: C.sub });
      var toks = ["The", "software", "is", "welcomed", "but", "the", "windows", "are", "disap."];
      function panel(px, tau, hi, col, verdict, vcol) {
        S("rect", { x: px, y: 186, width: 420, height: 260, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, px + 210, 216, "target: " + hi, { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 700 });
        var cw = 44, x0 = px + 12, cy = 232, ch = 26, cells = [];
        for (var i = 0; i < toks.length; i++) {
          var x = x0 + i * cw;
          var r = S("rect", { x: x + 1, y: cy, width: cw - 2, height: ch, rx: 4, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, g);
          var tl = toks[i].replace(/[,.]$/, "");
          TX(g, x + cw / 2, cy + 17, tl.length > 6 ? tl.slice(0, 5) + "…" : tl, { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
          cells.push(r);
        }
        var base = 384, maxH = 74, bw = 26;
        var bars = [];
        for (var j = 0; j < toks.length; j++) {
          var w = 1 - Math.abs(j - tau) / 9;
          var x2 = x0 + j * cw + (cw - bw) / 2;
          var bcol = j === tau ? C.teal : (j < tau ? C.orange : C.blue);
          var bar = S("rect", { x: x2, y: base, width: bw, height: 0, rx: 3, fill: bcol, opacity: 0.9 }, g);
          bars.push({ bar: bar, h: w * maxH, base: base });
        }
        S("line", { x1: px + 12, y1: base, x2: px + 408, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        var chip = S("rect", { x: px + 130, y: 402, width: 160, height: 30, rx: 15, fill: "none", stroke: vcol, "stroke-width": 2, opacity: 0 }, g);
        var lab = TX(g, px + 210, 422, verdict, { "font-size": 14, fill: vcol, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        return { cells: cells, bars: bars, chip: chip, lab: lab, tau: tau };
      }
      var A = panel(48, 6, "windows", C.red, "'windows': negative", C.red);
      var B = panel(492, 1, "software", C.teal, "'software': positive", C.teal);
      function run(p, t0, t) {
        var a = ease(clamp(t * 2 - t0, 0, 1));
        p.bars.forEach(function (b, k) {
          var s = ease(clamp(t * 2.2 - t0 - k * 0.12, 0, 1));
          b.bar.setAttribute("height", b.h * s);
          b.bar.setAttribute("y", b.base - b.h * s);
        });
        p.chip.setAttribute("opacity", a);
        p.lab.setAttribute("opacity", a);
      }
      return {
        update: function (t) { run(A, 0.2, t); run(B, 0.9, t); }
      };
    });

  /* ---- RAM Scene 5: headline results ---- */
  step("Headline result: RAM-3AL-NT beats TD-LSTM and MemNet on all four benchmark datasets, reaching 0.8023 accuracy on Restaurant14.",
    "Accuracy on the four standard datasets (paper Table 2).",
    function (g) {
      TX(g, 40, 128, "Accuracy: RAM vs TD-LSTM vs MemNet", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var legend = [
        { lab: "RAM-3AL-NT", col: C.teal, x: 40 },
        { lab: "TD-LSTM", col: C.blue, x: 220 },
        { lab: "MemNet", col: C.orange, x: 380 }
      ];
      legend.forEach(function (l) {
        S("rect", { x: l.x, y: 162, width: 16, height: 16, rx: 3, fill: l.col }, g);
        TX(g, l.x + 24, 175, l.lab, { "font-size": 15, fill: C.sub });
      });
      var data = [
        { name: "Laptop14", vals: [0.7449, 0.7183, 0.7033] },
        { name: "Restaurant14", vals: [0.8023, 0.78, 0.7816] },
        { name: "Tweets", vals: [0.6936, 0.6662, 0.685] },
        { name: "Comments", vals: [0.7389, 0.7275, 0.6247] }
      ];
      var cols = [C.teal, C.blue, C.orange];
      var base = 448, top = 0.85, bot = 0.55, maxH = 240;
      var bars = [];
      data.forEach(function (d, gi) {
        var cx = 165 + gi * 220;
        TX(g, cx, 474, d.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        d.vals.forEach(function (v, k) {
          var x = cx - 75 + k * 52;
          var h = (v - bot) / (top - bot) * maxH;
          var bar = S("rect", { x: x, y: base, width: 44, height: 0, rx: 3, fill: cols[k] }, g);
          var val = TX(g, x + 22, base - 6, v.toFixed(4), { "font-size": 12, fill: k === 0 ? C.ink : C.dim, "text-anchor": "middle", opacity: 0, "font-weight": k === 0 ? 700 : 400 });
          bars.push({ bar: bar, val: val, h: h, base: base, gi: gi, k: k });
        });
      });
      S("line", { x1: 48, y1: base, x2: 912, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var a = ease(clamp(t * 6 - b.gi * 0.8 - b.k * 0.25, 0, 1));
            b.bar.setAttribute("height", b.h * a);
            b.bar.setAttribute("y", b.base - b.h * a);
            b.val.setAttribute("opacity", a);
            b.val.setAttribute("y", b.base - b.h * a - 6);
          });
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
    TX(svg, 40, 54, "RAM: Recurrent Attention over Memory", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "RAM (EMNLP 2017) · Chen, Sun, Bing, Yang - Tencent AI Lab", { "font-size": 17, fill: C.sub });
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
