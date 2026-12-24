/* data2vec: one recipe for every modality — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/data2vec-icml2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

step("one clip, two views", "student hides spans of frames; the EMA teacher sees the whole clip", function (g) {
  var i;
  var spans = [[2, 11], [15, 21], [28, 35]];
  function hid(i) { for (var s = 0; s < 3; s++) if (i >= spans[s][0] && i <= spans[s][1]) return true; return false; }
  TX(g, 100, 132, "student: spans of frames go dark", { "font-size": 15, fill: C.sub });
  var vis = [], msk = [];
  for (i = 0; i < 50; i++) {
    S("rect", { x: 100 + i * 15, y: 148, width: 13, height: 26, rx: 3, fill: "#131a22", stroke: C.line }, g);
    if (hid(i)) msk.push(S("rect", { x: 100 + i * 15, y: 148, width: 13, height: 26, rx: 3, fill: "#131a22", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
    else vis.push(S("rect", { x: 100 + i * 15, y: 148, width: 13, height: 26, rx: 3, fill: C.teal, opacity: 0 }, g));
  }
  TX(g, 100, 216, "teacher: all 50 frames stay visible", { "font-size": 15, fill: C.sub });
  var tch = [];
  for (i = 0; i < 50; i++) {
    S("rect", { x: 100 + i * 15, y: 232, width: 13, height: 26, rx: 3, fill: "#131a22", stroke: C.line }, g);
    tch.push(S("rect", { x: 100 + i * 15, y: 232, width: 13, height: 26, rx: 3, fill: C.blue, opacity: 0 }, g));
  }
  var note = TX(g, 100, 300, "full context makes the targets richer and more stable", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "frames in 1 s (50 Hz)" }, { x: 480, c: C.red, label: "hidden frames (spans)" }, { x: 780, c: C.teal, label: "span start prob" }]);
  return {
    update: function (t) {
      for (i = 0; i < vis.length; i++) vis[i].setAttribute("opacity", ease((t - 0.05 - i * 0.006) / 0.12).toFixed(2));
      for (i = 0; i < tch.length; i++) tch[i].setAttribute("opacity", ease((t - 0.15 - i * 0.006) / 0.12).toFixed(2));
      for (i = 0; i < msk.length; i++) msk[i].setAttribute("opacity", ease((t - 0.55) / 0.2).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
      ct.set(["50", "25", "0.065"]);
    }
  };
});
step("average the teacher top layers", "targets = normalized mean of the teacher top K=8 block outputs", function (g) {
  var i, r, c;
  TX(g, 100, 132, "teacher encoder: 24 blocks", { "font-size": 15, fill: C.sub });
  var ov = [];
  for (r = 0; r < 4; r++) for (c = 0; c < 6; c++) {
    S("rect", { x: 100 + c * 48, y: 148 + r * 44, width: 40, height: 36, rx: 5, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
    if (r * 6 + c >= 16) ov.push(S("rect", { x: 100 + c * 48, y: 148 + r * 44, width: 40, height: 36, rx: 5, fill: C.teal, opacity: 0 }, g));
  }
  var note = TX(g, 100, 352, "top-layer-only targets lose information - averaging wins in every modality", { "font-size": 15, fill: C.dim, opacity: 0 });
  var flow = S("g", { opacity: 0 }, g);
  var a1 = arrow(flow, 404, 226, 26, C.dim);
  S("rect", { x: 444, y: 190, width: 150, height: 72, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, flow);
  TX(flow, 519, 220, "average", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(flow, 519, 246, "top K=8", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
  var a2 = arrow(flow, 602, 226, 26, C.dim);
  S("rect", { x: 640, y: 172, width: 240, height: 108, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, flow);
  TX(flow, 760, 204, "768-dim target", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(flow, 760, 228, "instance norm, per frame", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var rnd = mulberry32(11), cells = [], vcols = ["#2dd4a7", "#5aa7f0", "#f5a623", "#9aa8b6"];
  for (i = 0; i < 8; i++) cells.push(S("rect", { x: 676 + i * 22, y: 244, width: 18, height: 16, rx: 3, fill: vcols[Math.floor(rnd() * 4)], opacity: 0 }, flow));
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "blocks in teacher" }, { x: 480, c: C.teal, label: "K averaged (speech)" }, { x: 780, c: C.orange, label: "dims per target" }]);
  return {
    update: function (t) {
      for (i = 0; i < 8; i++) ov[i].setAttribute("opacity", (0.85 * ease((t - 0.1 - i * 0.05) / 0.15)).toFixed(2));
      flow.setAttribute("opacity", ease((t - 0.5) / 0.2).toFixed(2));
      a1.grow(ease((t - 0.5) / 0.15));
      a2.grow(ease((t - 0.6) / 0.15));
      for (i = 0; i < 8; i++) cells[i].setAttribute("opacity", ease((t - 0.62 - i * 0.02) / 0.12).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
      ct.set(["24", "8", "768"]);
    }
  };
});
step("regression, not classification", "the student predicts teacher vectors at hidden frames - no codebook anywhere", function (g) {
  var i;
  var rnd = mulberry32(7);
  var spans = [[2, 11], [15, 21], [28, 35]];
  function hid(i) { for (var s = 0; s < 3; s++) if (i >= spans[s][0] && i <= spans[s][1]) return true; return false; }
  TX(g, 100, 132, "student input (the holes stay holes)", { "font-size": 15, fill: C.sub });
  for (i = 0; i < 50; i++) {
    S("rect", { x: 100 + i * 15, y: 148, width: 13, height: 26, rx: 3, fill: hid(i) ? "#131a22" : C.teal, stroke: hid(i) ? C.red : C.line, "stroke-width": hid(i) ? 1.5 : 1 }, g);
  }
  TX(g, 100, 234, "teacher targets (768-dim each frame)", { "font-size": 15, fill: C.sub });
  TX(g, 560, 234, "orange rings: loss only here", { "font-size": 14, fill: C.dim });
  var cols = ["#2dd4a7", "#5aa7f0", "#f5a623"], pred = [];
  for (i = 0; i < 50; i++) {
    S("rect", { x: 100 + i * 15, y: 250, width: 13, height: 26, rx: 3, fill: cols[Math.floor(rnd() * 3)], opacity: 0.55, stroke: C.line }, g);
    if (hid(i)) pred.push(S("rect", { x: 98 + i * 15, y: 248, width: 17, height: 30, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
  }
  var loss = TX(g, 100, 322, "L2 loss at the 25 hidden frames - predictions vs targets", { "font-size": 15, fill: C.sub, opacity: 0 });
  var f = TX(g, 100, 354, "toy: off 0.4 per dim -> 768 x 0.4^2 ≈ 123 (toy numbers)", { "font-size": 15, fill: C.orange, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "off per dim (toy)" }, { x: 480, c: C.blue, label: "dims per target" }, { x: 780, c: C.teal, label: "L2 loss (toy)" }]);
  return {
    update: function (t) {
      for (i = 0; i < pred.length; i++) pred[i].setAttribute("opacity", ease((t - 0.3 - i * 0.02) / 0.15).toFixed(2));
      loss.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      f.setAttribute("opacity", ease((t - 0.72) / 0.15).toFixed(2));
      ct.set(["0.4", "768", "123"]);
    }
  };
});
step("the teacher chases the student", "teacher weights = EMA of student weights, tau ramped to 0.9999", function (g) {
  var i;
  S("rect", { x: 100, y: 130, width: 780, height: 210, rx: 10, fill: "#131a22", stroke: C.line }, g);
  S("circle", { cx: 124, cy: 156, r: 5, fill: C.teal }, g);
  TX(g, 138, 161, "student weights drift", { "font-size": 14, fill: C.sub });
  S("circle", { cx: 360, cy: 156, r: 5, fill: C.orange }, g);
  TX(g, 374, 161, "teacher = EMA copy, lags a hair", { "font-size": 14, fill: C.sub });
  TX(g, 640, 161, "w <- 0.9999 w + 0.0001 w_s", { "font-size": 14, fill: C.dim });
  var ps = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
  var pt = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0.9 }, g);
  var note = TX(g, 100, 372, "a lagging target keeps the model from collapsing to a constant", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "EMA tau (ramped)" }, { x: 480, c: C.blue, label: "student share per step" }, { x: 780, c: C.teal, label: "codebooks needed" }]);
  function ys(x, t, ph, amp) { return 245 + amp * Math.sin((x - 130) / 85 + t * 2.2 - ph); }
  return {
    update: function (t) {
      var s = "", k = "", x;
      for (x = 130; x <= 850; x += 10) {
        s += x + "," + ys(x, t, 0, 52).toFixed(1) + " ";
        k += x + "," + ys(x, t, 1.0, 48).toFixed(1) + " ";
      }
      ps.setAttribute("points", s);
      pt.setAttribute("points", k);
      note.setAttribute("opacity", ease((t - 0.6) / 0.2).toFixed(2));
      ct.set(["0.9999", "0.0001", "0"]);
    }
  };
});
step("10 minutes of labels: new speech SOTA", "fine-tune the encoder on a tiny labeled set - the targets are dropped", function (g) {
  var i;
  TX(g, 100, 126, "LibriSpeech test-other WER, 10 min of labels (lower is better)", { "font-size": 15, fill: C.sub });
  var rows = [["wav2vec 2.0 Base", 15.6, C.dim], ["HuBERT Base", 15.3, C.dim], ["data2vec Base", 12.3, C.teal]];
  var bars = [], vals = [];
  S("line", { x1: 300, y1: 140, x2: 300, y2: 276, stroke: C.line, "stroke-width": 1.5 }, g);
  for (i = 0; i < 3; i++) {
    var y = 150 + i * 44;
    TX(g, 288, y + 18, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.dim ? C.sub : C.ink, "text-anchor": "end" });
    bars.push(S("rect", { x: 300, y: y, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g));
    vals.push(TX(g, 312, y + 19, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: rows[i][2] }));
  }
  var note = TX(g, 100, 322, "same recipe at Large scale (LL-60K): 8.4 WER vs 10.3 for wav2vec 2.0", { "font-size": 15, fill: C.dim, opacity: 0 });
  var note2 = TX(g, 100, 352, "one algorithm, one objective - speech, vision, text", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "WER @ 10 min labels" }, { x: 480, c: C.blue, label: "rel. better than w2v2" }, { x: 780, c: C.orange, label: "WER, Large LL-60K" }]);
  return {
    update: function (t) {
      for (i = 0; i < 3; i++) {
        var w = rows[i][1] / 16 * 380 * ease((t - 0.1 - i * 0.15) / 0.25);
        bars[i].setAttribute("width", w.toFixed(1));
        vals[i].setAttribute("x", (310 + w).toFixed(1));
      }
      note.setAttribute("opacity", ease((t - 0.62) / 0.15).toFixed(2));
      note2.setAttribute("opacity", ease((t - 0.78) / 0.15).toFixed(2));
      ct.set(["12.3", "20%", "8.4"]);
    }
  };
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
    TX(svg, 40, 54, "data2vec: one recipe for every modality", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hide part of the input and predict what a slower EMA copy represents about all of it.", { "font-size": 17, fill: C.sub });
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