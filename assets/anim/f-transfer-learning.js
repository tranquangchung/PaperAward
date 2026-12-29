/* Transfer learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-multi-head-attention.js.
 * Usage: <script src="assets/anim/f-transfer-learning.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — pretrain on source, then freeze the backbone ============ */
  step("Pretrain every layer on 100k source labels, then freeze the backbone: only the purple head (2056 params) ever sees the 120 target labels.",
    "frozen layers get zero gradient — the target data only trains the head",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 180, width: 150, height: 44, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, src);
      TX(src, 165, 200, "source data", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(src, 165, 216, "100k labels", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var labs = ["layer 1 · edges", "layer 2 · textures", "layer 3 · parts", "layer 4 · concepts"];
      var chips = [], i;
      for (i = 0; i < 4; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 330, y: 120 + i * 52, width: 190, height: 40, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, cg);
        TX(cg, 425, 145 + i * 52, labs[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        chips.push(cg);
      }
      var frost = [];
      for (i = 0; i < 3; i++) {
        frost.push(S("rect", {
          x: 330, y: 120 + i * 52, width: 190, height: 40, rx: 8,
          fill: C.grey, stroke: C.sub, "stroke-width": 1.5, opacity: 0
        }, g));
      }
      var frostTx = TX(g, 545, 200, "frozen", { "font-size": 14, "font-weight": 800, fill: C.sub, opacity: 0 });
      var aSrc = makeArrow(g, C.teal, 2);
      var aDown = makeArrow(g, C.teal, 2);
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 330, width: 190, height: 40, rx: 8, fill: "#101820", stroke: C.purple, "stroke-width": 2 }, head);
      TX(head, 425, 348, "new head", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(head, 425, 364, "2056 params", { "font-size": 12, fill: C.purple, "text-anchor": "middle" });
      var tgt = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 330, width: 190, height: 44, rx: 8, fill: "#101820", stroke: C.blue, "stroke-width": 2 }, tgt);
      TX(tgt, 755, 350, "target data", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(tgt, 755, 366, "120 labels", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var aTgt = makeArrow(g, C.blue, 2);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "source labels" },
        { x: 480, c: C.orange, label: "backbone params" },
        { x: 720, c: C.purple, label: "trainable on target" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          src.setAttribute("opacity", ap(e, 0.02));
          aSrc.set(240, 202, 240 + 86 * clamp(e * 3 - 0.1, 0, 1), 202);
          for (var i = 0; i < 4; i++) chips[i].setAttribute("opacity", ap(e, 0.1 + i * 0.1));
          head.setAttribute("opacity", ap(e, 0.55));
          tgt.setAttribute("opacity", ap(e, 0.62));
          aTgt.set(660, 352, 660 - 136 * clamp(e * 2.5 - 1.4, 0, 1), 352);
          aDown.set(425, 316, 425, 316 + 12 * clamp(e * 2.5 - 1.2, 0, 1));
          for (var j = 0; j < 3; j++) frost[j].setAttribute("opacity", 0.45 * ap(e, 0.72 + j * 0.05));
          frostTx.setAttribute("opacity", ap(e, 0.8));
          ctr.set([e > 0.2 ? "100k" : "…", e > 0.45 ? "1.2M" : "…", e > 0.7 ? "2056" : "…"]);
        }
      };
    });

  /* ============ scene 2 — same 120 labels, three strategies ============ */
  step("Same 120 labels, three strategies: from scratch memorizes noise (0.41); frozen features plus a probe reach 0.87; gradual unfreeze reaches 0.93.",
    "probe = one linear solve; fine-tune = probe first, then small steps on the backbone",
    function (g) {
      var bars = [
        { x: 255, h: 90, c: C.grey, v: "0.41", lab: "from scratch" },
        { x: 435, h: 191, c: C.blue, v: "0.87", lab: "frozen + probe" },
        { x: 615, h: 205, c: C.teal, v: "0.93", lab: "fine-tune" }
      ];
      S("line", { x1: 220, y1: 380, x2: 740, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var rects = [], vls = [], i;
      for (i = 0; i < bars.length; i++) {
        rects.push(S("rect", {
          x: bars[i].x, y: 380, width: 90, height: 0, rx: 4, fill: bars[i].c
        }, g));
        vls.push(TX(g, bars[i].x + 45, 380 - bars[i].h - 10, bars[i].v, {
          "font-size": 20, "font-weight": 800, fill: bars[i].c === C.grey ? C.sub : bars[i].c,
          "text-anchor": "middle", opacity: 0
        }));
        TX(g, bars[i].x + 45, 402, bars[i].lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var notes = ["same 120 labels", "same 8 classes", "only training differs"];
      var nls = [];
      for (i = 0; i < notes.length; i++) {
        nls.push(TX(g, 790, 160 + i * 30, notes[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "target labels" },
        { x: 480, c: C.teal, label: "classes" },
        { x: 660, c: C.purple, label: "probe params" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var p = ease(clamp((e - 0.08 - i2 * 0.14) * 2.2, 0, 1));
            rects[i2].setAttribute("height", bars[i2].h * p);
            rects[i2].setAttribute("y", 380 - bars[i2].h * p);
            vls[i2].setAttribute("opacity", ap(e, 0.2 + i2 * 0.14));
          }
          for (i2 = 0; i2 < 3; i2++) nls[i2].setAttribute("opacity", ap(e, 0.5 + i2 * 0.08));
          ctr.set([e > 0.25 ? "120" : "…", e > 0.4 ? "8" : "…", e > 0.55 ? "2056" : "…"]);
        }
      };
    });

  /* ============ scene 3 — layer-wise learning rates ============ */
  step("Fine-tuning staggers the learning rate: the head moves at 1e-3, every layer below it 30% slower, so early features barely bend.",
    "γ = 0.7 per layer — by layer 1 the step is over 4× smaller than at the head",
    function (g) {
      var hs = [43, 62, 88, 180];
      var vs = ["0.24η", "0.34η", "0.49η", "1.0η"];
      var cs = [C.grey, C.blue, C.blue, C.orange];
      var xs = [245, 385, 525, 665];
      S("line", { x1: 200, y1: 380, x2: 780, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 480, 120, "η(l) = η · γ^(L−l)    with η = 1e-3, γ = 0.7", {
        "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      });
      var rects = [], vls = [], i;
      for (i = 0; i < 4; i++) {
        rects.push(S("rect", { x: xs[i], y: 380, width: 70, height: 0, rx: 4, fill: cs[i] }, g));
        vls.push(TX(g, xs[i] + 35, 380 - hs[i] - 10, vs[i], {
          "font-size": 15, "font-weight": 700, fill: cs[i] === C.grey ? C.sub : cs[i],
          "text-anchor": "middle", opacity: 0
        }));
        TX(g, xs[i] + 35, 402, i === 3 ? "layer 4 · head" : "layer " + (i + 1), {
          "font-size": 14, fill: C.sub, "text-anchor": "middle"
        });
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "head lr η" },
        { x: 500, c: C.blue, label: "γ per layer" },
        { x: 700, c: C.sub, label: "first-layer lr" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var p = ease(clamp((e - 0.1 - i2 * 0.12) * 2.4, 0, 1));
            rects[i2].setAttribute("height", hs[i2] * p);
            rects[i2].setAttribute("y", 380 - hs[i2] * p);
            vls[i2].setAttribute("opacity", ap(e, 0.25 + i2 * 0.12));
          }
          ctr.set([e > 0.4 ? "1e-3" : "…", e > 0.55 ? "0.7" : "…", e > 0.7 ? "2.4e-4" : "…"]);
        }
      };
    });

  /* ============ scene 4 — domain shift and importance weights ============ */
  step("Target (blue) sits right of source (teal): the weight e^(x−0.5) grows past the overlap, so a source sample at x=3 counts 12× while one at x=0 counts 0.6×.",
    "reweighting turns source risk into target risk — the weights need no target labels",
    function (g) {
      function gauss(x, mu) { return Math.exp(-(x - mu) * (x - mu) / 2) / Math.sqrt(2 * Math.PI); }
      function px(x) { return 140 + (x + 2.5) * 60; }
      function py(d) { return 340 - d * 420; }
      S("line", { x1: 120, y1: 340, x2: 520, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      var ps = [], pt = [], x;
      for (x = -2.5; x <= 3.501; x += 0.1) {
        ps.push(px(x).toFixed(1) + "," + py(gauss(x, 0)).toFixed(1));
        pt.push(px(x).toFixed(1) + "," + py(gauss(x, 1)).toFixed(1));
      }
      var cS = S("polyline", { points: ps.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var cT = S("polyline", { points: pt.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g);
      var lg1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 545, y1: 165, x2: 575, y2: 165, stroke: C.teal, "stroke-width": 3 }, lg1);
      TX(lg1, 583, 170, "source (day)", { "font-size": 14, fill: C.sub });
      var lg2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 545, y1: 190, x2: 575, y2: 190, stroke: C.blue, "stroke-width": 3 }, lg2);
      TX(lg2, 583, 195, "target (night)", { "font-size": 14, fill: C.sub });
      var fml = TX(g, 750, 120, "w(x) = p_t(x) / p_s(x) = e^(x−0.5)", {
        "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0
      });
      var wv = [0.61, 1.65, 4.48, 12.2];
      var wxs = [640, 700, 760, 820];
      S("line", { x1: 620, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      var wrects = [], wvls = [], i;
      for (i = 0; i < 4; i++) {
        var h = wv[i] * 14;
        wrects.push(S("rect", { x: wxs[i], y: 340, width: 44, height: 0, rx: 3, fill: C.orange }, g));
        wvls.push(TX(g, wxs[i] + 22, 340 - h - 8, String(wv[i]), {
          "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0
        }));
        TX(g, wxs[i] + 22, 360, "x=" + i, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "target labels needed" },
        { x: 480, c: C.orange, label: "reweight formula" },
        { x: 720, c: C.blue, label: "domains merged" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          var p = clamp(e * 2 - 0.1, 0, 1);
          cS.setAttribute("opacity", ap(e, 0.05));
          cS.setAttribute("stroke-dasharray", 620);
          cS.setAttribute("stroke-dashoffset", 620 * (1 - p));
          cT.setAttribute("opacity", ap(e, 0.15));
          cT.setAttribute("stroke-dasharray", 620);
          cT.setAttribute("stroke-dashoffset", 620 * (1 - p));
          lg1.setAttribute("opacity", ap(e, 0.35));
          lg2.setAttribute("opacity", ap(e, 0.42));
          fml.setAttribute("opacity", ap(e, 0.5));
          for (i2 = 0; i2 < 4; i2++) {
            var q = ease(clamp((e - 0.5 - i2 * 0.09) * 2.6, 0, 1));
            wrects[i2].setAttribute("height", wv[i2] * 14 * q);
            wrects[i2].setAttribute("y", 340 - wv[i2] * 14 * q);
            wvls[i2].setAttribute("opacity", ap(e, 0.62 + i2 * 0.09));
          }
          ctr.set([e > 0.6 ? "0" : "…", e > 0.7 ? "e^(x−0.5)" : "…", e > 0.8 ? "2" : "…"]);
        }
      };
    });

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
    TX(svg, 40, 54, "Transfer learning: freeze, probe, unfreeze", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One pretraining run buys reusable features; the target task pays only for new ones.", { "font-size": 17, fill: C.sub });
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