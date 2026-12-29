/* Hallucination — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-hallucination.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — a confident, wrong token ---------- */
  step("Scene 1 — \"capital of Australia?\": the plausible token wins the softmax and loses to the facts.",
    "Fluency is the training objective; truth is only a correlation in the data.",
    function (g) {
      TX(g, 60, 140, "Q: \"What is the capital of Australia?\"   logits over a toy vocab:", { "font-size": 16, fill: C.ink });
      var rows = [
        { l: "Sydney   (z = 2.2)", s: 0.7765, c: C.red, tag: "✗ decoded — hallucination" },
        { l: "Canberra (z = 0.4)", s: 0.1284, c: C.teal, tag: "✓ the gold answer" },
        { l: "Melbourne(z = 0.1)", s: 0.0951, c: C.grey, tag: "" }
      ];
      var bars = [], scores = [], tags = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 168 + i * 58;
        TX(g, 60, y + 20, rows[i].l, { "font-size": 15, "font-family": MONO, fill: C.sub });
        S("rect", { x: 330, y: y, width: 430, height: 26, rx: 5, fill: C.line }, g);
        bars.push(S("rect", { x: 330, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: 0.9 }, g));
        scores.push(TX(g, 910, y + 19, rows[i].s.toFixed(4), {
          "font-size": 16, "font-family": MONO, "font-weight": 700, fill: rows[i].c,
          "text-anchor": "end", opacity: 0
        }));
        if (rows[i].tag) {
          tags.push(TX(g, 330, y + 44, rows[i].tag, {
            "font-size": 14, "font-weight": 700, fill: rows[i].c === C.red ? C.red : C.teal, opacity: 0
          }));
        }
      }
      var note = TX(g, 60, 362, "gold token cost:  −ln 0.1284 = 2.05 nats — the model paid it, then answered anyway", {
        "font-size": 15, "font-family": MONO, fill: C.dim, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.red, label: "p(Sydney) — wrong, but confident", fs: 30 },
        { x: 480, c: C.teal, label: "p(Canberra) — the truth", fs: 30 },
        { x: 780, c: C.orange, label: "nats paid for the gold token", fs: 30 }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.8, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", (430 * rows[i].s * p).toFixed(1));
            bars[i].setAttribute("opacity", clamp(t * 5, 0, 1));
            scores[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.12) * 6, 0, 1));
          }
          for (var j = 0; j < tags.length; j++) tags[j].setAttribute("opacity", clamp((t - 0.72) * 6, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.85) * 7, 0, 1));
          counters.set(["0.7765", "0.1284", "2.05"]);
        }
      };
    });

  /* ---------- scene 2 — errors compound ---------- */
  step("Scene 2 — every generated token re-enters the context: with 90% reliability per step, truth decays.",
    "Long answers hallucinate more — not because the model degrades, but because there are more chances.",
    function (g) {
      /* axes */
      S("line", { x1: 120, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 140, x2: 120, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 108, 384, "0", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(g, 108, 264, "0.5", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(g, 108, 144, "1.0", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      S("line", { x1: 116, y1: 260, x2: 120, y2: 260, stroke: C.dim }, g);
      S("line", { x1: 116, y1: 140, x2: 120, y2: 140, stroke: C.dim }, g);
      TX(g, 500, 400, "generated tokens  T  →", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 150, 132, "P(answer still on track)", { "font-size": 14, fill: C.dim });
      function px(T) { return 120 + 38 * T; }
      function py(P) { return 380 - 240 * P; }
      function curve(base, color, dash) {
        var pts = [];
        for (var T = 0; T <= 20; T++) pts.push(px(T).toFixed(1) + "," + py(Math.pow(base, T)).toFixed(1));
        var pl = S("polyline", {
          points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 3,
          "stroke-dasharray": dash || "none"
        }, g);
        return pl;
      }
      var c95 = curve(0.95, C.blue, "6 5");
      var c90 = curve(0.9, C.orange);
      var d10 = S("circle", { cx: px(10), cy: py(0.3487), r: 7, fill: C.orange, opacity: 0 }, g);
      var d20 = S("circle", { cx: px(20), cy: py(0.1216), r: 7, fill: C.orange, opacity: 0 }, g);
      var l1 = TX(g, px(10) + 12, py(0.3487) - 10, "T=10:  0.9¹⁰ = 0.35", { "font-size": 14, "font-family": MONO, fill: C.orange, opacity: 0 });
      var l2 = TX(g, px(20) - 8, py(0.1216) - 12, "T=20: 0.12", { "font-size": 14, "font-family": MONO, fill: C.orange, "text-anchor": "end", opacity: 0 });
      TX(g, 660, 168, "0.95ᵀ (blue, dashed)", { "font-size": 14, fill: C.blue });
      TX(g, 660, 190, "0.9ᵀ  (orange)", { "font-size": 14, fill: C.orange });
      var counters = makeCounters(g, [
        { x: 180, c: C.sub, label: "reliability per token", fs: 32 },
        { x: 480, c: C.orange, label: "still true after 10 tokens", fs: 32 },
        { x: 780, c: C.red, label: "still true after 20 tokens", fs: 32 }
      ]);
      return {
        update: function (t) {
          d10.setAttribute("opacity", clamp((t - 0.55) * 6, 0, 1));
          l1.setAttribute("opacity", clamp((t - 0.6) * 6, 0, 1));
          d20.setAttribute("opacity", clamp((t - 0.75) * 6, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.8) * 6, 0, 1));
          counters.set(["0.9", "0.35", "0.12"]);
        }
      };
    });

  /* ---------- scene 3 — calibration: stated confidence vs accuracy ---------- */
  step("Scene 3 — a reliability diagram: at high confidence the dots fall below the perfect line.",
    "Confidence is a feature, not a guarantee — ECE measures the gap.",
    function (g) {
      var X = function (c) { return 160 + 560 * c; };
      var Y = function (a) { return 380 - 240 * a; };
      S("line", { x1: X(0), y1: 380, x2: X(1), y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X(0), y1: Y(1), x2: X(0), y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X(0) - 12, 384, "0", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(g, X(1), 400, "1", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, X(0.5), 400, "0.5", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 250, 132, "accuracy", { "font-size": 14, fill: C.dim });
      S("line", { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "7 6" }, g);
      TX(g, X(0.62), Y(0.55), "perfect calibration", { "font-size": 13, fill: C.dim, transform: "rotate(23 " + X(0.62) + " " + Y(0.55) + ")" });
      var bins = [
        { c: 0.70, a: 0.65, n: "bin 0.6–0.8" },
        { c: 0.85, a: 0.70, n: "bin 0.8–0.9" },
        { c: 0.93, a: 0.62, n: "bin 0.9–1.0" }
      ];
      var dots = [], stems = [], labs = [], i;
      for (i = 0; i < bins.length; i++) {
        stems.push(S("line", {
          x1: X(bins[i].c), y1: 380, x2: X(bins[i].c), y2: Y(bins[i].a),
          stroke: C.teal, "stroke-width": 1, opacity: 0
        }, g));
        dots.push(S("circle", { cx: X(bins[i].c), cy: Y(bins[i].a), r: 8, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, X(bins[i].c), 398 + (i === 1 ? 16 : 0), (bins[i].c - bins[i].a).toFixed(2), {
          "font-size": 13, "font-family": MONO, fill: C.sub, "text-anchor": "middle", opacity: 0
        }));
      }
      for (i = 0; i < bins.length; i++) {
        labs.push(TX(g, 185, 152 + i * 26, bins[i].n + ":  says " + bins[i].c.toFixed(2) + ", right " + bins[i].a.toFixed(2), {
          "font-size": 14, "font-family": MONO, fill: C.sub, opacity: 0
        }));
      }
      var ece = TX(g, 620, 176, "ECE = ⅓(0.05 + 0.15 + 0.31) = 0.17", {
        "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.teal, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.orange, label: "stated confidence, top bin", fs: 30 },
        { x: 480, c: C.teal, label: "actual accuracy, top bin", fs: 30 },
        { x: 780, c: C.purple, label: "expected calibration error", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            var o = clamp((t - 0.25 - i * 0.18) * 6, 0, 1);
            dots[i].setAttribute("opacity", o);
            stems[i].setAttribute("opacity", o);
            labs[i].setAttribute("opacity", o);
            labs[i + 3].setAttribute("opacity", o);
          }
          ece.setAttribute("opacity", clamp((t - 0.8) * 6, 0, 1));
          counters.set(["0.93", "0.62", "0.17"]);
        }
      };
    });

  /* ---------- scene 4 — three levers against hallucination ---------- */
  step("Scene 4 — mitigations attack the causes: ground the tokens, check consistency, verify the facts.",
    "No single fix removes hallucination; together they shrink it.",
    function (g) {
      var cards = [
        { x: 60, c: C.blue, t: "1 · GROUND", l1: "retrieve evidence,", l2: "condition tokens on it", l3: "RAG: facts get sources" },
        { x: 370, c: C.orange, t: "2 · CONSISTENCY", l1: "sample the question n ways;", l2: "disagreement flags risk", l3: "cheap, model-internal" },
        { x: 680, c: C.teal, t: "3 · VERIFY", l1: "split into atomic facts,", l2: "check each vs a knowledge base", l3: "FActScore-style" }
      ];
      var gs = [], i;
      for (i = 0; i < cards.length; i++) {
        var k = cards[i];
        var gc = S("g", { opacity: 0 }, g);
        gs.push(gc);
        S("rect", { x: k.x, y: 150, width: 280, height: 176, rx: 10, fill: "#131a22", stroke: k.c, "stroke-width": 1.5 }, gc);
        TX(gc, k.x + 140, 182, k.t, { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: k.c });
        TX(gc, k.x + 140, 216, k.l1, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(gc, k.x + 140, 240, k.l2, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(gc, k.x + 140, 280, k.l3, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      var note = TX(g, 480, 368, "hallucination is a spectrum: unsupported ≠ useless — measure it, don't just fear it", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "retrieval grounds tokens", fs: 28 },
        { x: 480, c: C.orange, label: "self-consistency screens", fs: 28 },
        { x: 780, c: C.teal, label: "atomic facts get checked", fs: 28 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp((t - i * 0.22) * 5, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 6, 0, 1));
          counters.set(["ground", "vote", "verify"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Hallucination: fluent, confident, wrong", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Why plausible decoding produces false facts — and the three levers that fight it.", { "font-size": 17, fill: C.sub });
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