/* react-iclr2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTreact-iclr2023.js"></script>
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

    /* ============ scene 1 — two failure modes ============ */
  step("Reason-only hallucinates; act-only cannot plan. One prompt can carry both.",
    "CoT never checks facts · Act-only loops on hallucinated actions · ReAct = thought + act + observe",
    function (g) {
      S("rect", { x: 60, y: 130, width: 380, height: 130, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 80, 162, "Chain-of-thought only", { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(g, 80, 190, "reasons over parametric memory,", { "font-size": 15, fill: C.dim });
      TX(g, 80, 212, "never checks facts —", { "font-size": 15, fill: C.dim });
      TX(g, 80, 234, "confidently invents them", { "font-size": 15, fill: C.red });
      S("rect", { x: 520, y: 130, width: 380, height: 130, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 540, 162, "Act only", { "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(g, 540, 190, "gathers facts from the world", { "font-size": 15, fill: C.dim });
      TX(g, 540, 212, "but cannot reason over the", { "font-size": 15, fill: C.dim });
      TX(g, 540, 234, "trajectory — loops", { "font-size": 15, fill: C.dim });
      S("path", { d: "M250 260 L420 320", stroke: C.orange, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M710 260 L540 320", stroke: C.blue, "stroke-width": 2, fill: "none" }, g);
      S("rect", { x: 330, y: 310, width: 300, height: 56, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 480, 336, "ReAct: interleave both", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 480, 358, "frozen model · 1–2 examples", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "CoT failure" },
        { x: 480, c: C.blue, label: "Act-only failure" },
        { x: 780, c: C.teal, label: "trained agents needed" }
      ]);
      return { update: function (t) { ctr.set(["hallucination", "no plan", "0"]); } };
    });

  /* ============ scene 2 — thoughts are actions ============ */
  step("The action space grows to Â = A ∪ L: a thought touches nothing, it just joins the context.",
    "context(t+1) = (c_t, thought) for language actions · (c_t, action, observation) for environment actions",
    function (g) {
      S("rect", { x: 330, y: 120, width: 300, height: 46, rx: 8, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 480, 148, "LLM emits next line", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      S("path", { d: "M400 166 L220 210", stroke: C.purple, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M560 166 L740 210", stroke: C.blue, "stroke-width": 2, fill: "none" }, g);
      TX(g, 100, 208, "language action L", { "font-size": 14, fill: C.purple });
      TX(g, 660, 200, "environment action A", { "font-size": 14, fill: C.blue });
      S("rect", { x: 60, y: 215, width: 330, height: 110, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 80, 245, "thought", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 80, 272, "no environment call,", { "font-size": 15, fill: C.dim });
      TX(g, 80, 294, "no observation — just", { "font-size": 15, fill: C.dim });
      TX(g, 80, 316, "appended to context", { "font-size": 15, fill: C.dim });
      S("rect", { x: 570, y: 215, width: 330, height: 110, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 590, 245, "search / lookup / …", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 590, 272, "environment executes,", { "font-size": 15, fill: C.dim });
      TX(g, 590, 294, "observation returns and", { "font-size": 15, fill: C.dim });
      TX(g, 590, 316, "lands in the same prompt", { "font-size": 15, fill: C.dim });
      TX(g, 60, 370, "QA trajectories strictly alternate: thought → act → observe; long games place thoughts sparsely", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "thoughts in Â" },
        { x: 480, c: C.blue, label: "observations fed back" },
        { x: 780, c: C.teal, label: "models or prompts" }
      ]);
      return { update: function (t) { ctr.set(["A ∪ L", "100%", "1"]); } };
    });

  /* ============ scene 3 — toy trajectory ============ */
  step("Toy trace: each observation deletes one guess from the next thought.",
    "Question: \"Did the director of Movie X also star in Movie Y?\" — toy steps, max 7 per question",
    function (g) {
      var rows = [
        ["Q", "Did the director of X also star in Y?", C.ink],
        ["T", "Find Movie X's director first.", C.purple],
        ["A", "search[Movie X]", C.blue],
        ["O", "\"…directed by Director A…\"", C.teal],
        ["T", "Now check Movie Y's cast.", C.purple],
        ["A", "lookup[Movie Y, Director A]", C.blue],
        ["O", "\"…Movie Y stars Director A…\"", C.teal],
        ["F", "\"Yes.\"", C.orange]
      ];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 128 + i * 33;
        els.push(S("rect", { x: 60, y: y, width: 34, height: 24, rx: 5, fill: "#1a222c", stroke: rows[i][2] }, g));
        els.push(TX(g, 77, y + 17, rows[i][0], { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: rows[i][2] }));
        els.push(TX(g, 108, y + 17, rows[i][1], { "font-size": 15, fill: rows[i][0] === "O" ? C.teal : C.sub }));
      }
      TX(g, 560, 150, "T = thought", { "font-size": 14, fill: C.purple });
      TX(g, 560, 174, "A = action", { "font-size": 14, fill: C.blue });
      TX(g, 560, 198, "O = observation", { "font-size": 14, fill: C.teal });
      TX(g, 560, 222, "F = final answer", { "font-size": 14, fill: C.orange });
      TX(g, 560, 270, "no second search → the", { "font-size": 15, fill: C.dim });
      TX(g, 560, 292, "reasoner would have", { "font-size": 15, fill: C.dim });
      TX(g, 560, 314, "guessed from memory", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "grounding steps" },
        { x: 480, c: C.orange, label: "max steps" },
        { x: 780, c: C.blue, label: "few-shot examples" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 30 - i, 0, 1));
          ctr.set([fmt(2), fmt(7), "1–2"]);
        }
      };
    });

  /* ============ scene 4 — grounding pays ============ */
  step("Fresh observations cut hallucinated successes from 14% to 6% — and the loop can be internalized.",
    "finetuning on 3,000 ReAct trajectories makes PaLM-8B beat all PaLM-62B prompting variants",
    function (g) {
      var b1 = S("rect", { x: 60, y: 160, width: 0, height: 30, rx: 6, fill: C.red }, g);
      var b2 = S("rect", { x: 60, y: 230, width: 0, height: 30, rx: 6, fill: C.teal }, g);
      TX(g, 60, 148, "hallucinated success — reasoning only", { "font-size": 15, fill: C.dim });
      TX(g, 60, 218, "hallucinated success — ReAct", { "font-size": 15, fill: C.dim });
      var l1 = TX(g, 66, 182, "", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      var l2 = TX(g, 66, 252, "", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 500, y: 150, width: 400, height: 80, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 520, 180, "3,000 ReAct trajectories", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 520, 208, "finetuned → PaLM-8B beats PaLM-62B prompts", { "font-size": 14, fill: C.dim });
      S("rect", { x: 500, y: 250, width: 400, height: 80, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 520, 280, "3–5 samples ≈ CoT-SC (21)", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 520, 308, "observation-grounded traces feed the answerer", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "hallucination before" },
        { x: 480, c: C.teal, label: "hallucination after" },
        { x: 780, c: C.blue, label: "finetune trajectories" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w1 = 14 * 16 * clamp(e * 3, 0, 1), w2 = 6 * 16 * clamp(e * 3 - 1.5, 0, 1);
          b1.setAttribute("width", w1);
          b2.setAttribute("width", w2);
          l1.textContent = "14%"; l1.setAttribute("x", 66 + w1 + 8);
          l2.textContent = "6%"; l2.setAttribute("x", 66 + w2 + 8);
          l1.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["14%", "6%", "3,000"]);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("ReAct then CoT-SC tops HotpotQA at 35.1 EM — and Fever at 62.0 accuracy.",
    "PaLM-540B prompting · HotpotQA EM left, Fever accuracy highlighted right",
    function (g) {
      var rows = [
        ["Standard", 28.7, C.grey], ["CoT", 29.4, C.grey], ["CoT-SC (21)", 33.4, C.blue],
        ["Act-only", 25.7, C.grey], ["ReAct", 27.4, C.teal], ["ReAct + CoT-SC", 35.1, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 6; i++) {
        TX(g, 40, 164 + i * 44, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 280, y: 148 + i * 44, width: 0, height: 18, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 286, 162 + i * 44, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 280, 420, "HotpotQA EM", { "font-size": 15, fill: C.dim });
      S("rect", { x: 620, y: 160, width: 280, height: 120, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 760, 205, "62.0", { "font-size": 34, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 760, 238, "Fever accuracy,", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 760, 260, "ReAct + CoT-SC", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "HotpotQA EM" },
        { x: 480, c: C.blue, label: "Fever, CoT-SC (21)" },
        { x: 780, c: C.orange, label: "samples for ReAct answer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 6; i++) {
            var w = (rows[i][1] - 20) * 10 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 286 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.4, 0, 1));
          }
          ctr.set(["35.1", "60.4", "3–5"]);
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
    TX(svg, 40, 54, "How ReAct grounds reasoning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One model interleaves thoughts and actions in a single prompt \u2014 every fresh observation corrects the next guess.", { "font-size": 17, fill: C.sub });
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