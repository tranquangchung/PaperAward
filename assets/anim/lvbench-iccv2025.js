/* LVBench animation - construction pipeline and evaluation of hour-long video understanding */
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
  function fadeE(els, t, k) {
    var a = ease(clamp(t * 3 - k, 0, 1));
    els.forEach(function (el) { el.setAttribute("opacity", a); });
  }

  /* ---- scene 1: the length gap ---- */
  step("Prior video benchmarks average around ten minutes; LVBench videos average 4,101 seconds — about four times longer.",
    "103 videos · 117 total hours · minimum 30 minutes each · six YouTube categories",
    function (g) {
      var e = [];
      e.push(TX(g, 60, 122, "The length gap in video understanding", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      e.push(TX(g, 60, 168, "Prior sets: LongVideoBench, MovieChat, MoVQA, Video-MME", { "font-size": 15, fill: C.sub }));
      var bar1 = S("rect", { x: 60, y: 180, width: 0, height: 32, rx: 4, fill: C.dim }, g);
      var v1 = TX(g, 146, 202, "avg ≈10 min", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      e.push(bar1, v1);
      e.push(TX(g, 60, 258, "LVBench: 103 YouTube videos", { "font-size": 15, fill: C.sub }));
      var bar2 = S("rect", { x: 60, y: 270, width: 0, height: 32, rx: 4, fill: C.teal }, g);
      var v2 = TX(g, 74, 292, "avg 4,101 s ≈ 68 min", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      e.push(bar2, v2);
      e.push(TX(g, 60, 348, "≈4× longer than prior benchmarks — short-clip tricks stop working", { "font-size": 16, fill: C.orange, "font-weight": 700 }));
      e.push(TX(g, 60, 376, "Sports · Documentary · Event Records · Lifestyle · TV Shows · Cartoon", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "total video hours" },
        { x: 480, c: C.blue, label: "videos kept" },
        { x: 740, c: C.orange, label: "questions / hour" }
      ]);
      return {
        update: function (t) {
          fadeE(e.slice(0, 3), t, 0);
          bar1.setAttribute("width", 74 * ease(clamp(t * 3, 0, 1)));
          bar2.setAttribute("width", 500 * ease(clamp(t * 3 - 0.3, 0, 1)));
          v2.setAttribute("x", 74 + 500 * ease(clamp(t * 3 - 0.3, 0, 1)));
          fadeE(e.slice(3, 9), t, 0.5);
          ctr.set(["117 h", "103", "24"]);
        }
      };
    });

  /* ---- scene 2: construction pipeline ---- */
  step("From ~500 candidate videos to 1,549 questions: five quality filters, three annotation stages, one leakage filter.",
    "Every video must test all six capabilities; clue durations are hand-marked",
    function (g) {
      var e = [];
      function row(y, items, color) {
        items.forEach(function (it, i) {
          var b = box(g, it[0], y, it[1], 52, color, null);
          e.push(b);
          e.push(TX(g, it[0] + 12, y + 22, it[2], { "font-size": 14, fill: C.ink, "font-weight": 700 }));
          e.push(TX(g, it[0] + 12, y + 42, it[3], { "font-size": 12, fill: C.sub }));
          if (i < items.length - 1) arrow(g, it[0] + it[1] + 4, y + 26, items[i + 1][0] - 6, y + 26, C.dim);
        });
      }
      row(120, [[60, 210, "~500 YouTube videos", "six content categories"],
                [320, 190, "5 quality criteria", "protagonist · coherence · density"],
                [560, 210, "103 videos · 117 h", "720p+ · modality-independent"]], C.blue);
      row(210, [[60, 210, "Stage 1: watch all", "events, entities, causality"],
                [320, 190, "Stage 2: questions", "≈24 per hour of video"],
                [560, 210, "Stage 3: answers", "4 options + clue duration"]], C.violet);
      var b7 = box(g, 60, 310, 400, 56, C.orange, null);
      e.push(b7);
      e.push(TX(g, 74, 332, "Leakage filter", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      e.push(TX(g, 74, 352, "drop q if GLM-4 and GPT-4 both answer right", { "font-size": 12, fill: C.sub }));
      arrow(g, 470, 338, 540, 338, C.teal);
      var b8 = box(g, 550, 310, 220, 56, C.teal, null);
      e.push(b8);
      e.push(TX(g, 564, 332, "1,549 QA pairs", { "font-size": 15, fill: C.ink, "font-weight": 800 }));
      e.push(TX(g, 564, 352, "final benchmark", { "font-size": 12, fill: C.sub }));
      arrow(g, 660, 178, 660, 200, C.dim);
      arrow(g, 660, 268, 660, 300, C.dim);
      var ctr = makeCounters(g, [
        { x: 220, c: C.dim, label: "candidates" },
        { x: 480, c: C.blue, label: "videos kept" },
        { x: 740, c: C.teal, label: "QA pairs final" }
      ]);
      return {
        update: function (t) {
          fadeE(e.slice(0, 12), t, 0);
          fadeE(e.slice(12, 18), t, 0.4);
          fadeE(e.slice(18), t, 0.8);
          ctr.set(["500", "103", "1,549"]);
        }
      };
    });

  /* ---- scene 3: six capabilities ---- */
  step("Question share per capability (Figure 2): entity recognition and event understanding dominate; summarization is rarest.",
    "ER 43.6 · EU 41.9 · KIR 18.7 · TG 14.2 · Rea 12.9 · Sum 3.7 (percent)",
    function (g) {
      var e = [];
      var data = [["ER · Entity Recognition", 43.6, C.blue], ["EU · Event Understanding", 41.9, C.blue],
                  ["KIR · Key Info Retrieval", 18.7, C.violet], ["TG · Temporal Grounding", 14.2, C.violet],
                  ["Rea · Reasoning", 12.9, C.orange], ["Sum · Summarization", 3.7, C.red]];
      var bars = [], vals = [];
      data.forEach(function (d, i) {
        var y = 130 + i * 44;
        e.push(TX(g, 60, y + 18, d[0], { "font-size": 14, fill: C.sub }));
        bars.push(S("rect", { x: 330, y: y, width: 0, height: 26, rx: 4, fill: d[2] }, g));
        vals.push(TX(g, 336, y + 18, "", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      });
      e.push(bars[0], vals[0]);
      data.forEach(function (d, i) { if (i > 0) { e.push(bars[i], vals[i]); } });
      e.push(TX(g, 60, 410, "Each video must include questions on all six capabilities", { "font-size": 14, fill: C.teal }));
      return {
        update: function (t) {
          data.forEach(function (d, i) {
            var w = d[1] * 9.5 * ease(clamp(t * 3 - i * 0.12, 0, 1));
            bars[i].setAttribute("width", w);
            vals[i].textContent = d[1].toFixed(1) + "%";
            vals[i].setAttribute("x", 336 + w);
          });
          fadeE(e.slice(0, 6), t, 0);
          fadeE(e.slice(-1), t, 0.8);
        }
      };
    });

  /* ---- scene 4: leaderboard ---- */
  step("Accuracy on LVBench (Table 2): the best model reaches 67.4% while humans reach 94.4% — a 27-point gap.",
    "Gemini-2.5-Pro leads 26 models; open-source bests lag by more than 20 points",
    function (g) {
      var e = [];
      var rows = [["Human", 94.4, C.violet], ["Gemini-2.5-Pro", 67.4, C.teal], ["Seed1.5-VL-Thinking", 64.6, C.blue],
                  ["GPT-4.1", 60.1, C.blue], ["GPT-4o", 48.9, C.blue], ["Qwen2.5-VL-72B", 44.0, C.blue],
                  ["Gemini-1.5-Pro", 33.1, C.dim], ["TimeChat", 22.3, C.dim]];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 112 + i * 36;
        e.push(TX(g, 60, y + 18, r[0], { "font-size": 14, fill: C.sub }));
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 24, rx: 4, fill: r[2] }, g));
        vals.push(TX(g, 256, y + 17, "", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      });
      e.push(bars[0], vals[0]);
      rows.forEach(function (r, i) { if (i > 0) { e.push(bars[i], vals[i]); } });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var w = r[1] * 5.2 * ease(clamp(t * 3 - i * 0.1, 0, 1));
            bars[i].setAttribute("width", w);
            vals[i].textContent = r[1].toFixed(1);
            vals[i].setAttribute("x", 256 + w);
          });
          fadeE(e.slice(0, 8), t, 0);
        }
      };
    });

  /* ---- scene 5: frame density ---- */
  step("Frame budget is the story: 1 frame → 8 frames helps modestly, but 50 frames → real-time 1 FPS jumps sharply (Figure 4).",
    "Values read from Figure 4 (≈, approximate); 0 frames lands near chance level",
    function (g) {
      var e = [];
      e.push(TX(g, 60, 116, "Gemini-2.5-Pro accuracy vs input frames (values ≈ read from Figure 4)", { "font-size": 14, fill: C.sub }));
      var cols = [["0", 25.4, C.dim, "≈25*"], ["1", 33.4, C.blue, "≈33"], ["4", 38.9, C.blue, "≈39"],
                  ["8", 41.3, C.blue, "≈41"], ["50", 49.8, C.orange, "≈50"], ["1 FPS", 67.4, C.teal, "67.4"]];
      var base = 400, bars = [], tops = [];
      cols.forEach(function (c, i) {
        var x = 80 + i * 118;
        bars.push(S("rect", { x: x, y: base, width: 76, height: 0, rx: 4, fill: c[2] }, g));
        tops.push(TX(g, x + 38, base - 8, c[3], { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }));
        e.push(TX(g, x + 38, 428, c[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      });
      e.push(bars[0], tops[0]);
      cols.forEach(function (c, i) { if (i > 0) { e.push(bars[i], tops[i]); } });
      e.push(TX(g, 60, 462, "*0 frames ≈ random guessing — the questions genuinely need the visuals", { "font-size": 14, fill: C.red }));
      return {
        update: function (t) {
          cols.forEach(function (c, i) {
            var h = c[1] * 3.8 * ease(clamp(t * 3 - i * 0.12, 0, 1));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            tops[i].setAttribute("y", base - h - 8);
          });
          fadeE(e.slice(0, 7), t, 0);
          fadeE(e.slice(-1), t, 0.9);
        }
      };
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
    TX(svg, 40, 54, "LVBench: The Hour-Long Video Exam", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al., ICCV 2025 — 103 videos, 117 hours, 1,549 filtered questions",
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