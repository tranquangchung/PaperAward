/* glue-emnlp2018 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/glue-emnlp2018.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* small helpers built on the scaffold */
  function arrow(g, x1, y1, x2, y2, col, w) {
    col = col || C.dim;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), a = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
         " L" + (x2 - a * Math.cos(ang - 0.5)) + " " + (y2 - a * Math.sin(ang - 0.5)) +
         " L" + (x2 - a * Math.cos(ang + 0.5)) + " " + (y2 - a * Math.sin(ang + 0.5)) + " Z",
      fill: col
    }, g);
  }
  function panel(g, x, y, w, h, stroke) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26",
      stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }

  /* ============ scene 1 — nine tasks, one benchmark ============ */
  step("GLUE bundles nine English sentence tasks into one comparable benchmark.",
    "sizes range from 634 examples (WNLI) to 393k (MNLI) — six task types, all scored the same way",
    function (g) {
      var tasks = [
        ["CoLA", "linguistic acceptability", C.orange],
        ["SST-2", "sentiment", C.teal],
        ["MRPC", "paraphrase", C.blue],
        ["QQP", "question paraphrase", C.blue],
        ["STS-B", "sentence similarity", C.purple],
        ["MNLI", "entailment, 3 classes", C.teal],
        ["QNLI", "question vs answer", C.teal],
        ["RTE", "entailment", C.teal],
        ["WNLI", "coreference resolution", C.red]
      ];
      var boxes = [], i;
      for (i = 0; i < 9; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = 80 + col * 280, y = 116 + row * 104;
        var b = panel(g, x, y, 250, 86, tasks[i][2]);
        TX(g, x + 18, y + 34, tasks[i][0], { "font-size": 23, "font-weight": 800, fill: C.ink });
        TX(g, x + 18, y + 62, tasks[i][1], { "font-size": 14, fill: C.sub });
        boxes.push(b);
      }
      var note = TX(g, 80, 462, "4 of the 9 test sets keep labels private — score them on gluebenchmark.com",
        { "font-size": 17, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < 9; i++) {
            boxes[i].setAttribute("opacity", ease(clamp((t - i * 0.055) / 0.35)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.62) / 0.3)));
        }
      };
    });

  /* ============ scene 2 — the shared baseline ============ */
  step("One baseline encoder serves all nine tasks: encode each sentence, combine, classify.",
    "pair tasks build [u; v; |u−v|; u*v] from a shared 2-layer BiLSTM — the upgrades (ELMo, CoVe, attention) cross with it",
    function (g) {
      var gA = panel(g, 60, 150, 170, 56, C.teal);
      TX(g, 78, 184, "sentence A", { "font-size": 15, fill: C.sub });
      var gB = panel(g, 60, 300, 170, 56, C.teal);
      TX(g, 78, 334, "sentence B", { "font-size": 15, fill: C.sub });
      var enc = panel(g, 60, 225, 170, 56, C.teal);
      TX(g, 78, 250, "shared BiLSTM", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 78, 270, "encoder (2 layers)", { "font-size": 12, fill: C.dim });
      arrow(g, 230, 178, 292, 240, C.dim);
      arrow(g, 230, 328, 292, 268, C.dim);
      TX(g, 300, 210, "u", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(g, 300, 320, "v", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var pb = panel(g, 340, 190, 260, 140, C.orange);
      TX(g, 362, 226, "[u; v; |u−v|; u*v]", { "font-size": 21, "font-weight": 800, fill: C.orange });
      TX(g, 362, 254, "concat · difference · product", { "font-size": 13, fill: C.sub });
      TX(g, 362, 276, "then a 2-layer BiLSTM over", { "font-size": 13, fill: C.sub });
      TX(g, 362, 296, "the combined representation", { "font-size": 13, fill: C.sub });
      arrow(g, 600, 260, 660, 260, C.dim);
      var mp = panel(g, 665, 210, 130, 100, C.blue);
      TX(g, 685, 250, "MLP", { "font-size": 19, "font-weight": 800, fill: C.blue });
      TX(g, 685, 274, "512 units", { "font-size": 13, fill: C.sub });
      var heads = ["CoLA", "SST-2", "NLI", "STS-B", "...", "WNLI"];
      var hs = [], i;
      for (i = 0; i < 6; i++) {
        var y = 118 + i * 62;
        var h = panel(g, 830, y, 84, 42, C.grey);
        TX(g, 846, y + 27, heads[i], { "font-size": 14, "font-weight": 700, fill: C.sub });
        arrow(g, 795, 260, 828, y + 21, C.dim, 1.5);
        hs.push(h);
      }
      return {
        update: function (t) {
          var k = ease(clamp(t / 0.5));
          pb.setAttribute("opacity", k);
          for (var i = 0; i < 6; i++) hs[i].setAttribute("opacity", ease(clamp((t - 0.4 - i * 0.07) / 0.25)));
        }
      };
    });

  /* ============ scene 3 — multi-task beats single-task ============ */
  step("Sharing parameters across tasks raises the aggregate: Avg 66.5 → 70.0 with attention + ELMo (Table 4).",
    "single-task Avg vs multi-task Avg — +ELMo and +Attn,ELMo improve when trained jointly (+CoVe variants do not)",
    function (g) {
      legend(g, [
        { c: C.grey, label: "single-task" },
        { c: C.teal, label: "multi-task" }
      ], 126);
      var groups = [["BiLSTM", 63.9, 64.2], ["+ELMo", 66.4, 67.7], ["+Attn", 63.9, 65.6], ["+Attn,ELMo", 66.5, 70.0]];
      var base = 410, scale = 3.6;
      var bars = [], labs = [], i;
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < 4; i++) {
        var gx = 130 + i * 200;
        var b1 = S("rect", { x: gx, y: base, width: 56, height: 0, rx: 4, fill: C.grey }, g);
        var b2 = S("rect", { x: gx + 68, y: base, width: 56, height: 0, rx: 4, fill: C.teal }, g);
        var l1 = TX(g, gx + 28, base - groups[i][1] * scale - 8, groups[i][1].toFixed(1),
          { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var l2 = TX(g, gx + 96, base - groups[i][2] * scale - 8, groups[i][2].toFixed(1),
          { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(g, gx + 62, 442, groups[i][0], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        bars.push([b1, b2]); labs.push([l1, l2]);
      }
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var k = ease(clamp((t - i * 0.12) / 0.4));
            var v1 = groups[i][1] * scale * k, v2 = groups[i][2] * scale * k;
            bars[i][0].setAttribute("height", v1);
            bars[i][0].setAttribute("y", base - v1);
            bars[i][1].setAttribute("height", v2);
            bars[i][1].setAttribute("y", base - v2);
            labs[i][0].setAttribute("opacity", k);
            labs[i][1].setAttribute("opacity", k);
          }
        }
      };
    });

  /* ============ scene 4 — the diagnostic set ============ */
  step("The 1,100-example diagnostic set scores R₃: the best total is 28 — still poor in absolute terms.",
    "R₃ between gold and predicted labels ×100 · UQuant up to 85, but Restrictivity goes negative (−26)",
    function (g) {
      var cats = [
        ["All", 28, C.ink], ["LS", 30, C.sub], ["PAS", 35, C.sub], ["L", 23, C.sub],
        ["K", 14, C.sub], ["UQuant", 85, C.teal], ["MNeg", 20, C.sub], ["2Neg", 42, C.sub],
        ["Coref", 33, C.sub], ["Restr", -26, C.red], ["Down", -3, C.red]
      ];
      TX(g, 80, 126, "best model (+Attn, ELMo, single-task) — Table 5, fine-grained columns",
        { "font-size": 15, fill: C.sub });
      var zeroY = 330, sc = 2.0; /* R3 -30..85 */
      S("line", { x1: 80, y1: zeroY, x2: 900, y2: zeroY, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 82, zeroY - 6, "0", { "font-size": 13, fill: C.dim });
      var bars = [], labs = [], i;
      for (i = 0; i < cats.length; i++) {
        var x = 104 + i * 73;
        var v = Math.abs(cats[i][1]) * sc;
        var yTop = cats[i][1] >= 0 ? zeroY - v : zeroY + v;
        var b = S("rect", { x: x, y: zeroY, width: 46, height: 0, rx: 3, fill: cats[i][2] }, g);
        var l = TX(g, x + 23, cats[i][1] >= 0 ? yTop - 8 : yTop + 18,
          (cats[i][1] > 0 ? "+" : "") + cats[i][1],
          { "font-size": 15, "font-weight": 700, fill: cats[i][2], "text-anchor": "middle" });
        TX(g, x + 23, 442, cats[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push({ b: b, yTop: yTop, v: Math.abs(v) }); labs.push(l);
      }
      return {
        update: function (t) {
          for (var i = 0; i < cats.length; i++) {
            var k = ease(clamp((t - i * 0.05) / 0.4));
            var e = bars[i];
            e.b.setAttribute("height", e.v * k);
            e.b.setAttribute("y", cats[i][1] >= 0 ? zeroY - e.v * k : zeroY);
            labs[i].setAttribute("opacity", k);
          }
        }
      };
    });

  /* ============ scene 5 — the ungameable leaderboard ============ */
  step("Four test sets hide their labels: submit predictions, get a score back — max 2 per day.",
    "gluebenchmark.com holds the private labels, so a system cannot tune against the test set",
    function (g) {
      var steps = [
        ["train", "train on the\npublic dev sets", C.blue],
        ["predict", "predict labels for the\nhidden test set", C.teal],
        ["upload", "upload CSV to\ngluebenchmark.com", C.orange],
        ["score", "scored vs private\nlabels, ranked", C.purple]
      ];
      var panels = [], i;
      for (i = 0; i < 4; i++) {
        var x = 70 + i * 218;
        var p = panel(g, x, 150, 190, 120, steps[i][2]);
        var lines = steps[i][1].split("\n");
        TX(g, x + 16, 182, steps[i][0].toUpperCase(), { "font-size": 14, "font-weight": 800, fill: steps[i][2] });
        TX(g, x + 16, 212, lines[0], { "font-size": 15, fill: C.ink });
        TX(g, x + 16, 234, lines[1], { "font-size": 15, fill: C.sub });
        panels.push(p);
        if (i < 3) arrow(g, x + 192, 210, x + 216, 210, C.dim);
      }
      var lock = panel(g, 70, 300, 822, 74, C.line);
      TX(g, 92, 330, "labels stay private — no test-set tuning, no leaderboard overfitting",
        { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 92, 356, "submissions capped at 2 per day; dev-set scores shown immediately",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            panels[i].setAttribute("opacity", ease(clamp((t - i * 0.15) / 0.3)));
          }
          lock.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3)));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Best baseline: multi-task + Attn + ELMo, Avg 70.0 — and no model beats the majority class on WNLI.",
    "“solving GLUE is beyond the capabilities of current models and methods” — Wang et al., 2018",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best Avg (multi-task)" },
        { x: 480, c: C.orange, label: "WNLI: no model > 65.1" },
        { x: 760, c: C.red, label: "best diagnostic R₃ ×100" }
      ]);
      var quote = TX(g, 480, 190, "“These early results indicate that solving GLUE is beyond",
        { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var quote2 = TX(g, 480, 222, "the capabilities of current models and methods.”",
        { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 258, "— Wang et al., GLUE, 2018", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var bar = S("rect", { x: 130, y: 300, width: 0, height: 34, rx: 6, fill: C.teal, opacity: 0.25 }, g);
      var barTx = TX(g, 140, 323, "multi-task Avg 64.2 → 70.0 (+5.8 from sharing one encoder)",
        { "font-size": 16, "font-weight": 700, fill: C.teal });
      barTx.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var k = ease(clamp(t / 0.6));
          ctr.set([(63.9 + (70.0 - 63.9) * k).toFixed(1), "65.1", fmt(28 * k)]);
          quote.setAttribute("opacity", ease(clamp((t - 0.1) / 0.3)));
          quote2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3)));
          var w = 700 * ease(clamp((t - 0.35) / 0.4));
          bar.setAttribute("width", w);
          barTx.setAttribute("opacity", w > 500 ? 1 : 0);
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
    TX(svg, 40, 54, "How GLUE became the NLP benchmark", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nine tasks, one score, private labels — plus diagnostics that exposed 2018 models' blind spots.", { "font-size": 17, fill: C.sub });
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
