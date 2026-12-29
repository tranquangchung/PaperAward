/* Subword regularization (ACL 2018, P18-1007) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/subwordreg-acl2018.js"></script>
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
  /* ---- scene 1: one sentence, many cuts ---- */
  step("NMT trains on ONE cut per sentence - subword regularization samples many",
    "Subword segmentation: one surface form, many valid cuts",
    function (g) {
      TX(g, 480, 112, "unbelievable - how many cuts?",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 140, "A deterministic tokenizer commits to one; sampling keeps them all",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      function piece(par, x, y, w, str, col) {
        S("rect", { x: x, y: y - 20, width: w, height: 32, rx: 6,
          fill: C.line, stroke: col, "stroke-width": 1.5 }, par);
        TX(par, x + w / 2, y + 2, str,
          { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      }
      var rows = [
        { y: 200, col: C.teal, note: "BPE commits to this cut",
          ps: [["un", 40], ["bel", 46], ["iev", 46], ["able", 56]] },
        { y: 268, col: C.orange, note: "sampling draws it too",
          ps: [["un", 40], ["be", 36], ["liev", 52], ["able", 56]] },
        { y: 336, col: C.dim, note: "even char-like cuts get mass",
          ps: [["u", 28], ["n", 28], ["bel", 46], ["iev", 46], ["able", 56]] }
      ];
      var groups = [];
      rows.forEach(function (r, i) {
        var rg = S("g", { opacity: 0 }, g);
        groups.push(rg);
        var x = 170;
        r.ps.forEach(function (p) { piece(rg, x, r.y, p[1], p[0], r.col); x += p[1] + 6; });
        TX(rg, x + 24, r.y + 2, r.note, { "font-size": 15, fill: r.col });
      });
      TX(g, 480, 402, "Training sees row 1 only - the encoder never learns what 'liev' means",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (rg, i) { rg.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
        }
      };
    });

  /* ---- scene 2: unigram LM lattice ---- */
  step("A unigram LM turns cutting into a path problem; EM sums over all paths",
    "Unigram model P(x) = product of p(x_i), pruned to 80% of subwords",
    function (g) {
      TX(g, 480, 112, "The segmentation lattice of one word",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var chars = ["u", "n", "b", "e", "l", "i", "e", "v", "a", "b", "l", "e"];
      var xs = chars.map(function (c, i) { return 120 + i * 62; });
      chars.forEach(function (c, i) {
        S("circle", { cx: xs[i], cy: 250, r: 15, fill: C.line, stroke: C.sub }, g);
        TX(g, xs[i], 256, c, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      });
      var edges = [
        [0, 1, "un", ".09", C.teal], [2, 4, "bel", ".12", C.teal],
        [5, 7, "iev", ".08", C.teal], [8, 11, "able", ".10", C.teal],
        [2, 3, "be", ".07", C.orange], [4, 7, "liev", ".06", C.orange]
      ];
      var eg = [];
      edges.forEach(function (e, ei) {
        var cy = (ei === 4 || ei === 5) ? 150 : 178;
        var p = S("path", {
          d: "M " + xs[e[0]] + " 236 Q " + ((xs[e[0]] + xs[e[1]]) / 2) + " " + cy + " " + xs[e[1]] + " 236",
          fill: "none", stroke: e[4], "stroke-width": 2, opacity: 0
        }, g);
        eg.push(p);
        TX(g, (xs[e[0]] + xs[e[1]]) / 2, cy - 16, e[2] + " p=" + e[3],
          { "font-size": 12, fill: e[4], "text-anchor": "middle" });
      });
      TX(g, 480, 320, "Viterbi picks the best path; EM fits p so that ALL paths' mass sums right",
        { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 350, "L = sum_s log sum_{x in S(X)} P(x)   -   prune bottom 20% by likelihood loss",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 396, "Teal = Viterbi cut (un|bel|iev|able), orange = an equally useful sample",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          eg.forEach(function (p, i) { p.setAttribute("opacity", clamp(e * 8 - i, 0, 1)); });
        }
      };
    });

  /* ---- scene 3: alpha is a temperature ---- */
  step("alpha is a temperature over the l-best list: 0 uniform, large alpha = Viterbi",
    "Sampling distribution p(x_i)^alpha / sum_j p(x_j)^alpha over l best cuts",
    function (g) {
      TX(g, 480, 112, "Sampling sharpness is one knob",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var base = [0.31, 0.22, 0.18, 0.13, 0.09, 0.07];
      var baseY = 380, maxH = 190;
      var bars = [], vals = [];
      base.forEach(function (p, i) {
        var x = 170 + i * 112;
        bars.push(S("rect", { x: x, y: baseY, width: 68, height: 2, rx: 4,
          fill: i === 0 ? C.teal : C.blue }, g));
        TX(g, x + 34, baseY + 24, "x" + (i + 1),
          { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        vals.push(TX(g, x + 34, baseY - 8, "",
          { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      });
      var atx = TX(g, 480, 170, "alpha = 0.05",
        { "font-size": 20, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 210, "p = [.31 .22 .18 .13 .09 .07] on the l-best list",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 430, "alpha = 0: every candidate equally likely  |  alpha large: only x1 survives",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var a = lerp(0.05, 1.0, e);
          var w = base.map(function (p) { return Math.pow(p, a); });
          var tot = w.reduce(function (s, v) { return s + v; }, 0);
          atx.textContent = "alpha = " + a.toFixed(2);
          bars.forEach(function (r, i) {
            var q = w[i] / tot;
            var h = clamp(q * 520, 4, maxH);
            r.setAttribute("height", h);
            r.setAttribute("y", baseY - h);
            vals[i].setAttribute("y", baseY - h - 8);
            vals[i].textContent = Math.round(q * 100) + "%";
          });
        }
      };
    });
  /* ---- scene 4: resample at every update ---- */
  step("k=1: draw a fresh segmentation before every parameter update",
    "On-the-fly subword sampling = virtual data augmentation",
    function (g) {
      TX(g, 480, 112, "One update, one fresh cut",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var cuts = [
        ["un", "bel", "iev", "able"],
        ["un", "be", "liev", "able"],
        ["u", "n", "bel", "iev", "able"],
        ["un", "bel", "iev", "abl", "e"],
        ["unb", "el", "iev", "able"],
        ["un", "bel", "ie", "v", "able"]
      ];
      var slots = [];
      cuts.forEach(function (c, i) {
        var sg = S("g", { opacity: 0.25 }, g);
        slots.push(sg);
        var y = 170 + i * 42;
        TX(sg, 96, y + 2, "upd " + (i + 1), { "font-size": 13, fill: C.sub });
        var x = 160;
        c.forEach(function (p) {
          var w = 11 * p.length + 16;
          S("rect", { x: x, y: y - 15, width: w, height: 26, rx: 5,
            fill: C.line, stroke: C.dim }, sg);
          TX(sg, x + w / 2, y + 3, p,
            { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
          x += w + 5;
        });
      });
      box(g, 560, 240, 170, 70, C.blue, "NMT encoder", 17);
      var ag = S("g", {}, g);
      arrow(ag, 400, 275, 552, 275, C.teal);
      arrow(ag, 738, 275, 820, 275, C.orange);
      TX(g, 828, 280, "grad", { "font-size": 15, fill: C.orange });
      TX(g, 480, 428, "L_marginal(theta) ~ (1/k^2) sum_i sum_j log P(y_j | x_i; theta),  k = 1",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 452, "Resampling each step makes the SGD average track the marginal",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var hot = Math.floor(ease(t) * 6) % 6;
          slots.forEach(function (sg, i) {
            sg.setAttribute("opacity", i === hot ? 1 : 0.25);
          });
        }
      };
    });

  /* ---- scene 5: results bars ---- */
  step("BLEU: sampling beats the fixed cut in-domain and hugely out-of-domain",
    "GNMT, case-sensitive BLEU; bars grow from 10 to measured score",
    function (g) {
      TX(g, 480, 108, "Where the extra cut pays off",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 136, "blue = BPE baseline, teal = subword regularization (l = 64, alpha = 0.1)",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var groups = [
        { lab: "en→vi (in)", a: 25.61, b: 27.68 },
        { lab: "en→zh (in)", a: 16.70, b: 19.36 },
        { lab: "de→en (in)", a: 28.01, b: 28.83 },
        { lab: "patent de→en", a: 22.74, b: 32.66 }
      ];
      var baseY = 400;
      var rects = [], labs = [];
      groups.forEach(function (gr, i) {
        var x0 = 130 + i * 190;
        [gr.a, gr.b].forEach(function (v, j) {
          var h = (v - 10) * 10;
          var r = S("rect", { x: x0 + j * 56, y: baseY, width: 44, height: 0,
            rx: 4, fill: j === 0 ? C.blue : C.teal }, g);
          rects.push({ r: r, h: h, d: i * 0.12 + j * 0.05 });
          labs.push(TX(g, x0 + j * 56 + 22, baseY - 8, v.toFixed(2),
            { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        });
        TX(g, x0 + 50, baseY + 24, gr.lab,
          { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, 480, 452, "Table 3 (in-domain) and Table 4 (patent, 2k sentences): same model, sampled cuts",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          rects.forEach(function (o, i) {
            var e = clamp((ease(t) - o.d) * 3, 0, 1);
            var h = o.h * ease(e);
            o.r.setAttribute("height", h);
            o.r.setAttribute("y", baseY - h);
            labs[i].setAttribute("y", baseY - h - 6);
            labs[i].setAttribute("opacity", e);
          });
        }
      };
    });

  /* ---- scene 6: headline ---- */
  step("Segmentation is a latent variable - sample it at every training step",
    "Subword regularization: no architecture change, free robustness",
    function (g) {
      TX(g, 480, 160, "Sample the cut, not the sentence.",
        { "font-size": 34, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 200, "Unigram LM + EM + pruning + on-the-fly sampling",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 246, "n-best rescoring only pays off when SR is on (Table 3)",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, label: "in-domain BLEU gain" },
        { x: 480, c: C.orange, label: "patent de→en gain" },
        { x: 790, c: C.blue, label: "pairs significantly better" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cnt.set(e > 0.55 ? ["+1–2 BLEU", "+9.9 BLEU", "14 of 15"] : ["", "", ""]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Subword regularization: sample every cut", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A unigram LM samples subword segmentations at every training step: +1-2 BLEU, more out-of-domain.",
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