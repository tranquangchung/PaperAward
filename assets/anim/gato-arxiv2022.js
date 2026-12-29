(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217",ink:"#eef3f8",sub:"#9aa8b6",dim:"#66737f",line:"#27313d",teal:"#2dd4a7",red:"#f4587a",orange:"#f5a623",blue:"#5aa7f0",purple:"#c084fc",pink:"#f9a8d4",panel:"#141b23"};
  var DUR = 2600, HOLD = 500;

  function S(g, tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); g.appendChild(e); return e; }
  function TX(g, x, y, s, o) { o = o || {}; var t = S(g, "text", {x:x, y:y, fill:o.fill||C.ink, "font-size":o.fs||16, "font-family":"'Segoe UI',system-ui,sans-serif", "text-anchor":o.anchor||"start", "font-weight":o.wt||"normal"}); t.textContent = s; return t; }
  function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * (2 - x); }
  function fade(els, a) { a = Math.max(0, Math.min(1, a)); for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", a.toFixed(3)); }
  function ap(v, a, b) { return ease((v - a) / (b - a)); }
  function panel(g, x, y, w, h, fill) { return S(g, "rect", {x:x, y:y, width:w, height:h, rx:8, fill:fill||C.panel, stroke:C.line, "stroke-width":1}); }
  function arr(g, x1, y1, x2, y2, col, mid) { return S(g, "line", {x1:x1, y1:y1, x2:x2, y2:y2, stroke:col, "stroke-width":2, "marker-end":"url(#"+mid+")"}); }
  function cell(g, x, y, w, h, col) { return S(g, "rect", {x:x, y:y, width:w, height:h, rx:4, fill:col, stroke:"none"}); }

  var STEPS = [
    {
      cap: "One net, many bodies — 604 tasks, one set of weights",
      foot: "Sec. 1 · Fig. 1",
      build: function (g, t) {
        var e = [];
        var bodies = [["Atari games", C.blue], ["Image captioning", C.purple], ["Dialogue", C.pink], ["Real robot arm", C.orange]];
        for (var i = 0; i < 4; i++) {
          var a = ap(t, 0.02 + i * 0.08, 0.22 + i * 0.08);
          var y = 128 + i * 66;
          var p = panel(g, 60, y, 230, 48); var tx = TX(g, 175, y + 30, bodies[i][0], {fill: bodies[i][1], fs: 16, anchor: "middle", wt: "600"});
          var ar = arr(g, 295, y + 24, 400, 280, bodies[i][1], "arrS");
          fade([p, tx, ar], a); e.push(p, tx, ar);
        }
        var ab = ap(t, 0.42, 0.6);
        var box = panel(g, 400, 200, 240, 130, "#182230");
        var bt = TX(g, 520, 250, "Gato", {fill: C.teal, fs: 30, anchor: "middle", wt: "700"});
        var bs = TX(g, 520, 282, "1.2B decoder-only transformer", {fill: C.sub, fs: 14, anchor: "middle"});
        var bw = TX(g, 520, 306, "same weights everywhere", {fill: C.dim, fs: 13, anchor: "middle"});
        fade([box, bt, bs, bw], ab); e.push(box, bt, bs, bw);
        var as = ap(t, 0.62, 0.85);
        var s1 = TX(g, 700, 180, "604", {fill: C.teal, fs: 44, wt: "700"});
        var s1b = TX(g, 700, 208, "distinct tasks", {fill: C.sub, fs: 15});
        var s2 = TX(g, 700, 268, "4", {fill: C.blue, fs: 44, wt: "700"});
        var s2b = TX(g, 700, 296, "embodiments: game, text, robot", {fill: C.sub, fs: 15});
        var s3 = TX(g, 700, 356, "1", {fill: C.orange, fs: 44, wt: "700"});
        var s3b = TX(g, 700, 384, "set of weights, trained fully offline", {fill: C.sub, fs: 15});
        fade([s1, s1b, s2, s2b, s3, s3b], as); e.push(s1, s1b, s2, s2b, s3, s3b);
        fade(e, ease(t * 1.6));
      }
    },
    {
      cap: "Every modality becomes tokens",
      foot: "Sec. 2 · Fig. 2",
      build: function (g, t) {
        var e = [];
        var rows = [
          ["text", "SentencePiece subwords", "id ∈ [0, 32000)"],
          ["image", "16×16 patches, raster order", "pixels ÷ 4 → ResNet block"],
          ["discrete", "Atari buttons, flat integers", "id ∈ [0, 1024)"],
          ["continuous", "mu-law, 1024 uniform bins", "id ∈ [32000, 33024)"]
        ];
        var cols = [C.blue, C.purple, C.orange, C.teal];
        for (var i = 0; i < 4; i++) {
          var a = ap(t, 0.03 + i * 0.1, 0.25 + i * 0.1);
          var y = 118 + i * 72;
          var lb = TX(g, 60, y + 22, rows[i][0], {fill: cols[i], fs: 17, wt: "700"});
          var ar = arr(g, 160, y + 16, 230, y + 16, C.dim, "arrS");
          var de = TX(g, 245, y + 12, rows[i][1], {fill: C.sub, fs: 14});
          var de2 = TX(g, 245, y + 32, rows[i][2], {fill: C.dim, fs: 13});
          e.push(lb, ar, de, de2);
          var sx = 560, cells = [];
          if (i === 0) { for (var k = 0; k < 7; k++) cells.push(cell(g, sx + k * 32, y, 26, 26, C.blue)); }
          if (i === 1) { for (var r2 = 0; r2 < 2; r2++) for (var c2 = 0; c2 < 3; c2++) cells.push(cell(g, sx + c2 * 24, y - 4 + r2 * 24, 20, 20, C.purple)); }
          if (i === 2) { var nums = ["0","77","255"]; for (var k3 = 0; k3 < 3; k3++) { cells.push(cell(g, sx + k3 * 44, y, 38, 26, C.orange)); cells.push(TX(g, sx + k3 * 44 + 19, y + 18, nums[k3], {fill: "#0e1217", fs: 13, anchor: "middle", wt: "600"})); } }
          if (i === 3) { for (var k4 = 0; k4 < 10; k4++) cells.push(cell(g, sx + k4 * 26, y, 22, 26, k4 < 5 ? C.blue : C.teal)); }
          fade(cells, a); e = e.concat(cells);
          fade(e, ease(t * 1.6));
        }
        var an = ap(t, 0.6, 0.9);
        var note = TX(g, 60, 430, "timestep = observation tokens → separator → action tokens;  episodes concatenated in time order", {fill: C.sub, fs: 15});
        fade([note], an);
        fade(e, ease(t * 1.6));
      }
    },
    {
      cap: "Loss only on text and logged actions",
      foot: "Sec. 3 · Eq. 1–2",
      build: function (g, t) {
        var e = [];
        var seq = ["o","o","|","a","o","o","|","a","w","w","w"];
        var colOf = {o: C.dim, "|": C.line, a: C.teal, w: C.blue};
        var cells = [];
        for (var i = 0; i < seq.length; i++) {
          var x = 80 + i * 62, y = 130;
          var c = seq[i] === "|" ? S(g, "rect", {x: x + 24, y: y, width: 4, height: 34, fill: C.line}) : cell(g, x, y, 52, 34, colOf[seq[i]]);
          cells.push(c);
          if (seq[i] === "a" || seq[i] === "w") { var lb = TX(g, x + 26, y + 58, "mask 1", {fill: seq[i] === "a" ? C.teal : C.blue, fs: 12, anchor: "middle"}); cells.push(lb); }
          if (seq[i] === "o") { var lb2 = TX(g, x + 26, y + 58, "mask 0", {fill: C.dim, fs: 12, anchor: "middle"}); cells.push(lb2); }
        }
        var lg = TX(g, 80, 230, "obs", {fill: C.dim, fs: 13});
        var la = TX(g, 140, 230, "action (logged)", {fill: C.teal, fs: 13});
        var lw = TX(g, 290, 230, "text", {fill: C.blue, fs: 13});
        e = e.concat(cells, [lg, la, lw]);
        fade(e, ap(t, 0.05, 0.4));
        var aq = ap(t, 0.4, 0.65);
        var eq = TX(g, 80, 300, "L(θ, B) = − Σ  m(b,l) · log p_θ(sₗ | s₁ … sₗ₋₁)", {fill: C.ink, fs: 22, wt: "600"});
        var eqs = TX(g, 80, 330, "m(b,l) = 1 only for text and the agent's own logged actions", {fill: C.sub, fs: 15});
        fade([eq, eqs], aq); e.push(eq, eqs);
        var ach = ["24 layers", "embedding 2048", "FFN hidden 8196", "~1.2B params"];
        var ac = [];
        for (var j = 0; j < 4; j++) {
          var x2 = 80 + j * 185;
          ac.push(S(g, "rect", {x: x2, y: 375, width: 170, height: 40, rx: 20, fill: "none", stroke: C.purple, "stroke-width": 1.5}));
          ac.push(TX(g, x2 + 85, 400, ach[j], {fill: C.purple, fs: 14, anchor: "middle"}));
        }
        fade(ac, ap(t, 0.6, 0.9)); e = e.concat(ac);
        fade(e, ease(t * 1.6));
      }
    },
    {
      cap: "One offline run: 16×16 TPU v3, 1M steps, ~4 days",
      foot: "Sec. 3 · Table 1",
      build: function (g, t) {
        var e = [];
        var stats = [["16 × 16", "TPU v3 slice"], ["1M", "training steps"], ["512", "batch size"], ["1024", "sequence length"], ["~4 days", "total wall time"]];
        for (var i = 0; i < stats.length; i++) {
          var a = ap(t, 0.02 + i * 0.07, 0.2 + i * 0.07);
          var y = 120 + i * 58;
          var v = TX(g, 60, y + 24, stats[i][0], {fill: C.teal, fs: 26, wt: "700"});
          var k = TX(g, 185, y + 24, stats[i][1], {fill: C.sub, fs: 16});
          fade([v, k], a); e.push(v, k);
        }
        var ab = ap(t, 0.35, 0.6);
        var bx = 560, bw2 = 330, by = 150;
        var ttl = TX(g, bx, by - 12, "data mix (training tokens)", {fill: C.sub, fs: 15});
        var bar1 = S(g, "rect", {x: bx, y: by, width: bw2 * 0.853, height: 34, rx: 6, fill: C.teal});
        var bar2 = S(g, "rect", {x: bx + bw2 * 0.853 + 4, y: by, width: bw2 * 0.147 - 4, height: 34, rx: 6, fill: C.purple});
        var l1 = TX(g, bx, by + 60, "control 85.3%", {fill: C.teal, fs: 15, wt: "600"});
        var l1b = TX(g, bx, by + 82, "596 tasks · 63M episodes · ~1.5T tokens", {fill: C.sub, fs: 13});
        var l2 = TX(g, bx + 190, by + 60, "vision-language 14.7%", {fill: C.purple, fs: 15, wt: "600"});
        fade([ttl, bar1, bar2, l1, l1b, l2], ab); e.push(ttl, bar1, bar2, l1, l1b, l2);
        var af = ap(t, 0.6, 0.9);
        var f1 = TX(g, 60, 430, "episodes filtered to ≥ 80% of expert return;  best checkpoint chosen by held-out behavior cloning", {fill: C.sub, fs: 15});
        fade([f1], af); e.push(f1);
        fade(e, ease(t * 1.6));
      }
    },
    {
      cap: "450 of 604 tasks above 50% of expert",
      foot: "Sec. 4 · Fig. 5 · Tables 2–3",
      build: function (g, t) {
        var e = [];
        var a1 = ap(t, 0.02, 0.3);
        var big = TX(g, 80, 200, "450 / 604", {fill: C.teal, fs: 56, wt: "700"});
        var sub = TX(g, 80, 235, "tasks where Gato scores > 50% of expert return", {fill: C.sub, fs: 16});
        var sub2 = TX(g, 80, 262, "(50 rollouts per task · 100% = expert, 0% = random)", {fill: C.dim, fs: 14});
        fade([big, sub, sub2], a1); e.push(big, sub, sub2);
        var a2 = ap(t, 0.3, 0.55);
        var at1 = TX(g, 80, 322, "Atari:  23 games ≥ human level", {fill: C.blue, fs: 19, wt: "600"});
        var at1b = TX(g, 80, 350, "11 games > 2× human", {fill: C.blue, fs: 19, wt: "600"});
        var at2 = TX(g, 80, 380, "online RL specialists still win, but Gato is close, per game", {fill: C.dim, fs: 14});
        fade([at1, at1b, at2], a2); e.push(at1, at1b, at2);
        var a3 = ap(t, 0.55, 0.9);
        var bars = [["generalization", 50.2, 49.0], ["mastery", 75.6, 74.6]];
        var ry = 140, rx = 560;
        var hd = TX(g, rx, ry - 14, "robot manipulation · avg over 5 groups", {fill: C.sub, fs: 15});
        fade([hd], a3); e.push(hd);
        for (var i = 0; i < 2; i++) {
          var y = ry + i * 130;
          var lb = TX(g, rx, y + 12, bars[i][0], {fill: C.ink, fs: 15, wt: "600"});
          var wG = bars[i][1] * 3.4, wB = bars[i][2] * 3.4;
          var g1 = S(g, "rect", {x: rx, y: y + 22, width: wG, height: 22, rx: 4, fill: C.teal});
          var v1 = TX(g, rx + wG + 8, y + 38, bars[i][1] + "%", {fill: C.teal, fs: 14, wt: "600"});
          var g2 = S(g, "rect", {x: rx, y: y + 50, width: wB, height: 22, rx: 4, fill: C.orange});
          var v2 = TX(g, rx + wB + 8, y + 66, bars[i][2] + "%", {fill: C.orange, fs: 14, wt: "600"});
          var n1 = TX(g, rx, y + 92, "Gato (no fine-tuning)  vs  BC-IMP behavior-cloned specialist", {fill: C.dim, fs: 12});
          fade([lb, g1, v1, g2, v2, n1], a3); e.push(lb, g1, v1, g2, v2, n1);
        }
        fade(e, ease(t * 1.6));
      }
    },
    {
      cap: "Headline: scale keeps helping — and it distills into specialists",
      foot: "Sec. 4 · Fig. 8 · Fig. 10 · Sec. 5",
      build: function (g, t) {
        var e = [];
        var models = [["79M", 60], ["364M", 105], ["1.18B", 165]];
        var bx = 90, by = 380;
        var ax = S(g, "line", {x1: bx - 20, y1: by, x2: bx + 480, y2: by, stroke: C.line, "stroke-width": 1.5});
        var ttl = TX(g, bx - 20, 130, "same data, bigger model → better (Fig. 8)", {fill: C.sub, fs: 15});
        fade([ax, ttl], ap(t, 0.02, 0.2)); e.push(ax, ttl);
        for (var i = 0; i < 3; i++) {
          var a = ap(t, 0.1 + i * 0.12, 0.3 + i * 0.12);
          var x = bx + i * 150, h = models[i][1];
          var b = S(g, "rect", {x: x, y: by - h, width: 90, height: h, rx: 4, fill: i === 2 ? C.teal : C.blue});
          var lb = TX(g, x + 45, by - h - 10, models[i][0], {fill: i === 2 ? C.teal : C.blue, fs: 17, anchor: "middle", wt: "700"});
          fade([b, lb], a); e.push(b, lb);
        }
        var ar = ap(t, 0.45, 0.7);
        var p1 = panel(g, 620, 140, 290, 88);
        var t1 = TX(g, 640, 170, "96.6%", {fill: C.orange, fs: 22, wt: "700"});
        var t1b = TX(g, 726, 168, "Meta-World (50 tasks)", {fill: C.sub, fs: 14});
        var t1c = TX(g, 640, 200, "79M specialist distilled from Gato", {fill: C.dim, fs: 13});
        var p2 = panel(g, 620, 244, 290, 88);
        var t2 = TX(g, 640, 274, "44 games", {fill: C.purple, fs: 22, wt: "700"});
        var t2b = TX(g, 770, 272, "Atari superhuman", {fill: C.sub, fs: 14});
        var t2c = TX(g, 640, 304, "1.18B Atari specialist (Fig. 10)", {fill: C.dim, fs: 13});
        fade([p1, t1, t1b, t1c, p2, t2, t2b, t2c], ar); e.push(p1, t1, t1b, t1c, p2, t2, t2b, t2c);
        var af = ap(t, 0.7, 0.95);
        var fin = TX(g, 90, 460, "One network. 604 tasks. Scale is the lever.", {fill: C.ink, fs: 26, wt: "700"});
        fade([fin], af); e.push(fin);
        fade(e, ease(t * 1.6));
      }
    }
  ];

  var root, svg, gEl, titleTx, subTx, footerTx, idx = 0, playing = true, t0 = 0;

  function frame(ts) {
    if (!t0) t0 = ts;
    var el = ts - t0;
    var st = STEPS[idx];
    var t = playing ? Math.min(1, el / DUR) : 1;
    while (gEl.firstChild) gEl.removeChild(gEl.firstChild);
    titleTx.textContent = st.cap;
    footerTx.textContent = st.foot;
    st.build(gEl, t);
    if (playing && el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = 0; }
    requestAnimationFrame(frame);
  }

  function mount(host) {
    root = document.createElement("div");
    root.style.background = C.bg; root.style.borderRadius = "10px";
    svg = S(root, "svg", {viewBox: "0 0 960 540", width: "100%"});
    host.appendChild(root);
    var defs = S(svg, "defs", {});
    var mids = [["arrS", C.teal], ["arrB", C.blue], ["arrO", C.orange], ["arrP", C.purple], ["arrR", C.red], ["arrT", C.pink]];
    for (var i = 0; i < mids.length; i++) {
      var mk = S(defs, "marker", {id: mids[i][0], viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse"});
      S(mk, "path", {d: "M0,0 L10,5 L0,10 z", fill: mids[i][1]});
    }
    titleTx = TX(svg, 40, 54, "", {fs: 24, wt: "700"});
    subTx = TX(svg, 40, 84, "Gato — A Generalist Agent (arXiv 2022)", {fill: C.dim, fs: 15});
    S(svg, "line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1});
    footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
    gEl = S(svg, "g", {});
    var m = /[?&]step=(\d+)/.exec(window.location.search);
    if (m) { var stp = parseInt(m[1], 10); if (stp >= 1 && stp <= STEPS.length) { idx = stp - 1; playing = false; } }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
    requestAnimationFrame(frame);
  }

  window.PaperAnim = {mount: mount};
})();