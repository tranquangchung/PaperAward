/* t5-closedbook-emnlp2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/rag-neurips2020.js.
 * Usage: <script src="assets/anim/t5-closedbook-emnlp2020.js"></script>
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
  function fade(node, t0, t1, t) { node.setAttribute("opacity", ease(clamp((t - t0) / (t1 - t0), 0, 1))); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* vertical bar chart helper: defs [{label, v, c}], returns updater */
  function vbars(g, defs, o) {
    var bars = [], i;
    for (i = 0; i < defs.length; i++) {
      var d = defs[i], x = o.x0 + i * (o.w + o.gap);
      var r = S("rect", { x: x, y: o.yBase, width: o.w, height: 0, rx: 4, fill: d.c }, g);
      var vt = TX(g, x + o.w / 2, o.yBase - 8, d.v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: d.c, "text-anchor": "middle", opacity: 0 });
      TX(g, x + o.w / 2, o.yBase + 22, d.label, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      bars.push({ r: r, vt: vt, v: d.v });
    }
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp(t * (bars.length + 1) - i, 0, 1));
          var h = bars[i].v / o.max * o.hMax * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", o.yBase - h);
          bars[i].vt.setAttribute("y", o.yBase - h - 8);
          bars[i].vt.setAttribute("opacity", p);
        }
      }
    };
  }

  /* ============ scene 1 — the closed-book exam ============ */
  step("Fine-tune T5 on question \u2192 answer pairs and it must recall from weights alone \u2014 no passages, no retriever.",
    "closed-book QA \u00b7 the question is the only input \u00b7 example from Figure 1 of the paper",
    function (g) {
      TX(g, 80, 132, "FINE-TUNING: QUESTION ONLY", { "font-size": 14, "font-weight": 700, fill: C.dim });
      S("rect", { x: 80, y: 146, width: 280, height: 92, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 102, 180, "When was Franklin D.", { "font-size": 16, fill: C.ink });
      TX(g, 102, 204, "Roosevelt born?", { "font-size": 16, fill: C.ink });
      S("line", { x1: 364, y1: 192, x2: 416, y2: 192, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 420, y: 146, width: 150, height: 92, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 448, 180, "T5-11B", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(g, 436, 204, "recall from weights", { "font-size": 13, fill: C.sub });
      S("line", { x1: 574, y1: 192, x2: 626, y2: 192, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var ans = S("rect", { x: 630, y: 146, width: 250, height: 92, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      var ansTx = TX(g, 656, 206, "1882", { "font-size": 40, "font-weight": 800, fill: C.teal, opacity: 0 });
      var noDoc = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 274, width: 800, height: 64, rx: 10, fill: "#171c23", stroke: C.line }, noDoc);
      TX(noDoc, 104, 312, "\u2716  no Wikipedia \u00b7 no retriever \u00b7 no passages \u2014 just a question and 11B parameters", { "font-size": 16, fill: C.red });
      TX(g, 80, 382, "SAME TRICK AS PRE-TRAINING, NEW EXAM:", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var ex = TX(g, 80, 410, "President Franklin <M> born <M> January 1882.   \u2192   fill the <M> spans", { "font-size": 16, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          fade(ans, 0.35, 0.6, t);
          ansTx.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          fade(noDoc, 0.6, 0.8, t);
          fade(ex, 0.75, 0.95, t);
        }
      };
    });

  /* ============ scene 2 — scale: Natural Questions ============ */
  step("Exact Match on Natural Questions climbs with every doubling of T5 \u2014 memory pays interest.",
    "Table 1 \u00b7 exact match, no retrieval \u00b7 task prefix + question as input, literal answer as output",
    function (g) {
      S("line", { x1: 120, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var b = vbars(g, [
        { label: "T5-Base 220M", v: 25.9, c: C.grey },
        { label: "T5-Large", v: 28.5, c: C.blue },
        { label: "T5-3B", v: 30.4, c: C.purple },
        { label: "T5-11B", v: 32.6, c: C.teal }
      ], { x0: 200, yBase: 400, w: 90, gap: 70, max: 40, hMax: 220 });
      TX(g, 120, 150, "Natural Questions \u2014 exact match", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 120, 178, "each size step adds points with zero extra data", { "font-size": 15, fill: C.dim });
      return { update: b.update };
    });

  /* ============ scene 3 — scale: TriviaQA test ============ */
  step("On TriviaQA-test the climb is steeper \u2014 and 100k extra steps of salient-span masking push 11B to 60.5.",
    "Table 1 \u00b7 exact match on the TriviaQA blind test set \u00b7 orange = T5-11B continued with SSM pre-training",
    function (g) {
      S("line", { x1: 120, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var b = vbars(g, [
        { label: "Base", v: 29.1, c: C.grey },
        { label: "Large", v: 35.9, c: C.blue },
        { label: "3B", v: 43.4, c: C.purple },
        { label: "11B", v: 50.1, c: C.teal },
        { label: "11B + SSM", v: 60.5, c: C.orange }
      ], { x0: 160, yBase: 400, w: 96, gap: 56, max: 70, hMax: 230 });
      TX(g, 120, 150, "TriviaQA (blind test) \u2014 exact match", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 120, 178, "29.1 \u2192 50.1 from scale alone; +10.4 more from SSM", { "font-size": 15, fill: C.dim });
      return { update: b.update };
    });

  /* ============ scene 4 — salient span masking ============ */
  step("SSM mines Wikipedia sentences full of entities and dates, masks them, and trains T5 to reconstruct them.",
    "salient span masking (from Guu et al. 2020) \u00b7 +100,000 pre-training steps before fine-tuning on QA",
    function (g) {
      TX(g, 80, 140, "1 \u00b7 BERT MINES ENTITY- AND DATE-RICH SENTENCES", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var sentY = 168;
      S("rect", { x: 80, y: sentY, width: 800, height: 56, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      var hlE = S("rect", { x: 218, y: sentY + 12, width: 204, height: 32, rx: 6, fill: C.teal, opacity: 0 }, g);
      var hlD = S("rect", { x: 528, y: sentY + 12, width: 150, height: 32, rx: 6, fill: C.orange, opacity: 0 }, g);
      TX(g, 100, sentY + 35, "President", { "font-size": 16, fill: C.sub });
      TX(g, 226, sentY + 35, "Franklin D. Roosevelt", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 436, sentY + 35, "was born in", { "font-size": 16, fill: C.sub });
      TX(g, 536, sentY + 35, "January 1882", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 686, sentY + 35, ".", { "font-size": 16, fill: C.sub });
      TX(g, 80, 262, "2 \u00b7 MASK THE SALIENT SPANS \u2192 CONTINUE PRE-TRAINING", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var masked = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 290, width: 800, height: 56, rx: 10, fill: "#1a222c", stroke: C.orange }, masked);
      TX(masked, 100, 325, "President  <M>  was born in  <M> .", { "font-size": 17, "font-weight": 700, fill: C.orange });
      var ctr = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 380, width: 380, height: 52, rx: 10, fill: "#1a222c", stroke: C.teal }, ctr);
      TX(ctr, 104, 412, "+100,000 pre-training steps", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("line", { x1: 464, y1: 406, x2: 516, y2: 406, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, ctr);
      S("rect", { x: 520, y: 380, width: 360, height: 52, rx: 10, fill: "#1a222c", stroke: C.line }, ctr);
      TX(ctr, 544, 412, "then fine-tune on question \u2192 answer", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade(hlE, 0.05, 0.25, t); fade(hlD, 0.2, 0.4, t);
          fade(masked, 0.45, 0.65, t);
          fade(ctr, 0.65, 0.85, t);
        }
      };
    });

  /* ============ scene 5 — what SSM buys on XXL ============ */
  step("On T5.1.1-XXL, SSM is worth +2.4 on NQ, +7.2 on WebQuestions and +9.1 on TriviaQA-test \u2014 free lunch.",
    "Table 1 \u00b7 grey = plain XXL fine-tune \u00b7 teal = same model after 100k SSM steps",
    function (g) {
      var pairs = [
        { ds: "Natural Questions", a: 32.8, b: 35.2, d: "+2.4" },
        { ds: "WebQuestions", a: 35.6, b: 42.8, d: "+7.2" },
        { ds: "TriviaQA test", a: 52.5, b: 61.6, d: "+9.1" }
      ];
      var rects = [], vts = [], i;
      for (i = 0; i < pairs.length; i++) {
        var x = 170 + i * 250, p = pairs[i];
        TX(g, x + 60, 160, p.ds, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var r1 = S("rect", { x: x, y: 400, width: 52, height: 0, rx: 4, fill: C.grey }, g);
        var r2 = S("rect", { x: x + 66, y: 400, width: 52, height: 0, rx: 4, fill: C.teal }, g);
        var v1 = TX(g, x + 26, 392, p.a.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var v2 = TX(g, x + 92, 392, p.b.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        var dt = TX(g, x + 60, 190, p.d, { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
        rects.push([r1, r2]); vts.push([v1, v2]);
        var dl = dt; (function (dl) { dl._y = 190; })(dt);
        pairs[i]._dt = dt;
      }
      S("line", { x1: 120, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 120, 440, "\u25a0 plain XXL", { "font-size": 14, fill: C.grey });
      TX(g, 250, 440, "\u25a0 XXL + SSM", { "font-size": 14, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < pairs.length; i++) {
            var p = pairs[i], q = ease(clamp(t * 4 - i * 0.7, 0, 1));
            var h1 = p.a / 70 * 210 * q, h2 = p.b / 70 * 210 * q;
            rects[i][0].setAttribute("height", h1); rects[i][0].setAttribute("y", 400 - h1);
            rects[i][1].setAttribute("height", h2); rects[i][1].setAttribute("y", 400 - h2);
            vts[i][0].setAttribute("y", 400 - h1 - 8); vts[i][0].setAttribute("opacity", q);
            vts[i][1].setAttribute("y", 400 - h2 - 8); vts[i][1].setAttribute("opacity", q);
            var dl = p._dt; dl.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
          }
        }
      };
    });

  /* ============ scene 6 — headline: memory vs library ============ */
  step("Headline: XXL + SSM beats the best open-book DPR baselines on WebQuestions and lands within reach on NQ and TriviaQA.",
    "Table 1 \u00b7 closed-book XXL+SSM vs best published open-book retriever systems \u00b7 exact match",
    function (g) {
      var rows = [
        { ds: "WebQuestions", closed: 42.8, open: 42.4, win: true, note: "closed-book WINS" },
        { ds: "Natural Questions", closed: 35.2, open: 41.5, win: false, note: "\u22126.3" },
        { ds: "TriviaQA (dev)", closed: 51.9, open: 57.9, win: false, note: "\u22126.0" }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 92, r = rows[i];
        TX(g, 80, y + 16, r.ds, { "font-size": 17, "font-weight": 700, fill: C.ink });
        var b1 = S("rect", { x: 80, y: y + 26, width: 0, height: 20, rx: 3, fill: C.teal }, g);
        var v1 = TX(g, 90, y + 41, r.closed.toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
        var b2 = S("rect", { x: 80, y: y + 50, width: 0, height: 20, rx: 3, fill: C.grey }, g);
        var v2 = TX(g, 0, y + 65, r.open.toFixed(1) + " best open-book", { "font-size": 14, fill: C.sub, opacity: 0 });
        var nt = TX(g, 700, y + 46, r.note, { "font-size": 18, "font-weight": 800, fill: r.win ? C.teal : C.orange, opacity: 0 });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, nt: nt, r: r, y: y });
      }
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 424, width: 800, height: 52, rx: 10, fill: "#1a222c", stroke: C.orange }, strip);
      TX(strip, 104, 456, "Parameters alone are a real knowledge base \u2014 the gap to retrieval keeps shrinking.", { "font-size": 16, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var B = bars[i], q = ease(clamp(t * 3 - i * 0.5, 0, 1));
            B.b1.setAttribute("width", B.r.closed / 70 * 560 * q);
            B.b2.setAttribute("width", B.r.open / 70 * 560 * q);
            B.v1.setAttribute("x", 88 + B.r.closed / 70 * 560 * q + 8);
            B.v1.setAttribute("opacity", q);
            B.v2.setAttribute("x", 88 + B.r.open / 70 * 560 * q + 8);
            B.v2.setAttribute("opacity", q);
            B.nt.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          }
          fade(strip, 0.7, 0.9, t);
        }
      };
    });

  /* ---------- runtime ---------- */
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "How much knowledge fits in 11B parameters?", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "T5 closed-book QA: scale up, add salient span masking, and answer with no documents at all.", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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