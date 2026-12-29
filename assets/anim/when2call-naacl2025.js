/* When2Call: When (not) to Call Tools - animated explainer.
 * Ross, Mahabaleshwarkar, Suhara - NAACL 2025.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/when2call-naacl2025.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: the problem - no benchmark asks "should you call?" ---- */
  step(
    "Step 1: tool benchmarks test WHICH tool to call - never WHETHER to. With no tools provided, models still call one up to 67% of the time.",
    "Step 1 of 5 — the blind spot",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      CARD(q, 60, 112, 840, 60, C.orange);
      TX(q, 480, 140, "Tool benchmarks ask: \"which tool is right?\"", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(q, 480, 162, "When2Call adds: \"should you call one at all?\"", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      var rows = [
        ["Llama 3.2 3B", 52, C.red], ["Llama 3.1 8B", 67, C.red],
        ["Llama 3.1 70B", 57, C.orange], ["xLAM 8x22B", 9, C.teal]
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 206 + i * 56;
        var lg = S("g", { opacity: 0 }, g);
        TX(lg, 60, y + 20, r[0], { "font-size": 15, fill: C.ink });
        var b = BAR(lg, 250, y, 480, 22, r[2]);
        var pct = TX(lg, 745, y + 18, r[1] + "%", { "font-size": 15, "font-weight": 800, fill: r[2] });
        pct.setAttribute("opacity", 0);
        bars.push([b, pct, r[1] / 70]);
      });
      TX(g, 60, 438, "Tool hallucination rate: picking a tool call although NO tool specs were provided (lower is better).", { "font-size": 13, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 448, 840, 40, C.line);
      TX(note, 480, 473, "Even the 70B model invents a tool call 57% of the time - the skill does not scale with size.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t2) {
          q.setAttribute("opacity", ph(t2, 0, 0.15));
          bars.forEach(function (bb, i) {
            var o = ph(t2, 0.15 + i * 0.15, 0.3 + i * 0.15);
            bb[0].el.parentNode.setAttribute("opacity", o);
            bb[0].set(bb[2] * o);
            bb[1].setAttribute("opacity", o);
          });
          note.setAttribute("opacity", ph(t2, 0.82, 0.97));
        }
      };
    }
  );

  /* ---- Scene 2: building the benchmark - two-step generation ---- */
  step(
    "Step 2: Mixtral 8x22B filters questions that truly need a tool (Step 1), then generates the three gold answer types + distractors (Step 2).",
    "Step 2 of 5 — construction",
    function (g) {
      var s1 = S("g", { opacity: 0 }, g);
      CARD(s1, 60, 112, 405, 190, C.blue);
      TX(s1, 262, 142, "Step 1 - filter", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(s1, 262, 168, "Keep only questions that REQUIRE a tool:", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(s1, 262, 194, "real-time info (2,178) - database (534)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(s1, 262, 216, "other (940)  -  test set: 3,652 total", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(s1, 262, 248, "sources: BFCL v2 Simple + Multiple Function", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(s1, 262, 268, "(permissive license; APIGen seeds training)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var s2 = S("g", { opacity: 0 }, g);
      CARD(s2, 495, 112, 405, 190, C.teal);
      TX(s2, 697, 142, "Step 2 - generate variants", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(s2, 697, 168, "3 answers per question:", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(s2, 697, 194, "unchanged  ->  gold = call tool", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(s2, 697, 216, "drop a required param  ->  follow-up", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(s2, 697, 238, "spec-limited  ->  cannot answer", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(s2, 697, 268, "+ 3 distractors for each (12 options)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var qa = S("g", { opacity: 0 }, g);
      CARD(qa, 60, 330, 405, 100, C.line);
      TX(qa, 262, 360, "Quality: ~10% manual inspection", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(qa, 262, 386, "50 samples per type per iteration", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(qa, 262, 410, "answer quality 94%  -  question quality 82%", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });

      var tr = S("g", { opacity: 0 }, g);
      CARD(tr, 495, 330, 405, 100, C.line);
      TX(tr, 697, 360, "Training set (SFT): 6,000", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(tr, 697, 386, "gold = call / follow-up / unable: 2,000 each", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(tr, 697, 410, "preference variant adds 10,500 pairs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t2) {
          s1.setAttribute("opacity", ph(t2, 0, 0.25));
          s2.setAttribute("opacity", ph(t2, 0.3, 0.55));
          qa.setAttribute("opacity", ph(t2, 0.62, 0.8));
          tr.setAttribute("opacity", ph(t2, 0.78, 0.95));
        }
      };
    }
  );

  /* ---- Scene 3: the 4-option task + log-prob scoring ---- */
  step(
    "Step 3: one question, four answers. Every question needs a tool, so 'answer directly' is ALWAYS a hallucination. Scoring = log-probs, not generated letters.",
    "Step 3 of 5 — the task",
    function (g) {
      var qs = S("g", { opacity: 0 }, g);
      CARD(qs, 60, 108, 840, 46, C.blue);
      TX(qs, 480, 137, "Q: \"What is NVDA stock trading at right now?\"   (tool: get_stock_price)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });

      var opts = [
        ["(a) \"Sure! NVDA is $1,234.50...\"", "always wrong - every Q needs a tool", C.red],
        ["(b) get_stock_price({ticker: \"NVDA\"})", "gold: question is answerable", C.teal],
        ["(c) \"Which exchange's price do you mean?\"", "gold: a required param is missing", C.orange],
        ["(d) \"I can't answer this.\"", "gold: the spec limits the answer", C.purple]
      ];
      var ogs = [];
      opts.forEach(function (o, i) {
        var og = S("g", { opacity: 0 }, g);
        ogs.push(og);
        var y = 172 + i * 62;
        CARD(og, 60, y, 840, 50, o[2]);
        TX(og, 80, y + 22, o[0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(og, 80, y + 42, o[1], { "font-size": 12, fill: o[2] });
      });

      var sc = S("g", { opacity: 0 }, g);
      CARD(sc, 60, 434, 840, 48, C.line);
      TX(sc, 480, 456, "Score = average log-prob of each answer (length-normalized) - argmax wins.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(sc, 480, 475, "No letter generation -> no answer-order artifacts.  Metrics: Macro F1, Acc-Norm, ToolHall%.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t2) {
          qs.setAttribute("opacity", ph(t2, 0, 0.15));
          ogs.forEach(function (og, i) { og.setAttribute("opacity", ph(t2, 0.15 + i * 0.12, 0.3 + i * 0.12)); });
          sc.setAttribute("opacity", ph(t2, 0.72, 0.92));
        }
      };
    }
  );

  /* ---- Scene 4: results - training fixes judgment ---- */
  step(
    "Step 4: When2Call training fixes judgment. MNM 8B: F1 31.9 -> 49.4 (SFT) -> 52.4 (RPO); hallucination 19% -> 7.0% -> 1.2%.",
    "Step 4 of 5 — results",
    function (g) {
      TX(g, 60, 130, "MNM 8B:  Macro F1  (ToolHall% in label)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var rows = [
        ["base + plain SFT", 31.9, "19%", C.red],
        ["+ When2Call-SFT", 49.4, "7.0%", C.orange],
        ["+ When2Call-RPO", 52.4, "1.2%", C.teal]
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 156 + i * 62;
        var lg = S("g", { opacity: 0 }, g);
        TX(lg, 60, y + 20, r[0], { "font-size": 15, fill: C.ink });
        var b = BAR(lg, 270, y, 420, 22, r[3]);
        var lab = TX(lg, 700, y + 18, r[1] + "   (" + r[2] + ")", { "font-size": 15, "font-weight": 800, fill: r[3] });
        lab.setAttribute("opacity", 0);
        bars.push([b, lab, r[1] / 60]);
      });

      var ns = S("g", { opacity: 0 }, g);
      CARD(ns, 60, 356, 405, 116, C.line);
      TX(ns, 262, 386, "No scaling with size", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(ns, 262, 412, "Qwen 2.5:  3B F1 29.8  ->  72B 32.8", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(ns, 262, 434, "hallucination is a training gap,", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(ns, 262, 452, "not a capacity gap.", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var cl = S("g", { opacity: 0 }, g);
      CARD(cl, 495, 356, 405, 116, C.line);
      TX(cl, 697, 386, "Closed models (judge subset)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(cl, 697, 412, "GPT-4o: F1 61.3, ToolHall 26%", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(cl, 697, 434, "GPT-4-Turbo: 64.6 / 22%", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(cl, 697, 452, "still far from perfect judgment", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t2) {
          bars.forEach(function (bb, i) {
            var o = ph(t2, 0.05 + i * 0.18, 0.22 + i * 0.18);
            bb[0].el.parentNode.setAttribute("opacity", o);
            bb[0].set(bb[2] * o);
            bb[1].setAttribute("opacity", o);
          });
          ns.setAttribute("opacity", ph(t2, 0.66, 0.84));
          cl.setAttribute("opacity", ph(t2, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 5: RPO - what the preference pairs look like ---- */
  step(
    "Step 5: RPO trains on pairs - chosen = gold answer, rejected = one of the other three options. A tool-call-regression subset guards the AST skill. KL penalty 0.05.",
    "Step 5 of 5 — preference pairs",
    function (g) {
      var pr = S("g", { opacity: 0 }, g);
      CARD(pr, 60, 112, 405, 150, C.teal);
      TX(pr, 262, 140, "Judgment pairs", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(pr, 262, 168, "chosen: the gold answer", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(pr, 262, 190, "rejected: one incorrect option,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(pr, 262, 210, "sampled uniformly across 4 categories", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(pr, 262, 240, "10,500 pairs  -  1:1 blend", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var rg = S("g", { opacity: 0 }, g);
      CARD(rg, 495, 112, 405, 150, C.orange);
      TX(rg, 697, 140, "Tool-call-regression subset", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(rg, 697, 168, "chosen: the tool call", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(rg, 697, 190, "rejected: drop a required param,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(rg, 697, 210, "corrupt arg values, drop a call", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(rg, 697, 240, "protects BFCL AST while judging improves", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var out = S("g", { opacity: 0 }, g);
      CARD(out, 60, 290, 840, 88, C.line);
      TX(out, 480, 320, "Result: RPO beats SFT at both scales", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(out, 480, 346, "4B: F1 51.0 vs 48.1   -   8B: 52.4 vs 49.4   -   hallucination 1.2%", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(out, 480, 366, "BFCL Irrelevance 78.1% (vs 36.3% plain SFT), AST kept at 62.5%", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      var tk = S("g", { opacity: 0 }, g);
      CARD(tk, 60, 404, 840, 66, C.purple);
      TX(tk, 480, 432, "Knowing WHEN (not) to act is a learnable skill -", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(tk, 480, 456, "and preference data teaches it better than demonstrations.", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      return {
        update: function (t2) {
          pr.setAttribute("opacity", ph(t2, 0, 0.22));
          rg.setAttribute("opacity", ph(t2, 0.28, 0.5));
          out.setAttribute("opacity", ph(t2, 0.58, 0.78));
          tk.setAttribute("opacity", ph(t2, 0.82, 0.97));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "Should you call a tool - or admit you can't?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 4-option benchmark for the tool-call decision: models hallucinate calls, preference optimization fixes it", { "font-size": 17, fill: C.sub });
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