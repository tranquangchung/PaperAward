/* Phi-3 Technical Report (arXiv 2024) — animation */
(function () {
  "use strict";
  var C = { bg: "#0e1217", panel: "#16202b", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;
  var SVGNS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(g, x, y, str, size, fill, anchor, weight) {
    var t = S("text", { x: x, y: y, "font-size": size || 14, fill: fill || C.ink, "text-anchor": anchor || "middle", "font-family": "system-ui, sans-serif", "font-weight": weight || 400 }, g);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, label, lcol) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
    if (label) TX(g, x + w / 2, y + 24, label, 14, lcol || C.sub, "middle", 600);
  }

  /* ---------------- Scene 1: the data recipe ---------------- */
  step("Raw web text is filtered by educational level; larger LLMs write synthetic reasoning data.",
    "Section 2: data recipe — 'textbook-quality' filtering + synthetic data",
    function (g) {
      panel(g, 40, 110, 250, 120, "Raw web data");
      TX(g, 165, 165, "open internet", 13, C.sub);
      TX(g, 165, 188, "mostly English", 13, C.sub);
      TX(g, 165, 211, "3.3T tokens target (mini)", 12, C.dim);

      var filt = panel(g, 355, 110, 250, 120, "Filter by educational level", C.teal);
      var fT1 = TX(g, 480, 165, "keep textbook-quality text", 13, C.ink);
      var fT2 = TX(g, 480, 188, "drop low-value facts", 13, C.sub);
      var fT3 = TX(g, 480, 211, "(a search engine can supply those)", 12, C.dim);

      var syn = panel(g, 355, 270, 250, 120, "Synthetic data", C.purple);
      var sT1 = TX(g, 660 - 180, 325, "larger LLMs generate", 13, C.ink);
      var sT2 = TX(g, 480, 348, "logic, math, niche skills", 13, C.sub);
      var sT3 = TX(g, 480, 371, "textbook-style exercises", 12, C.dim);

      var a1 = S("path", { d: "M290 170 L345 170", stroke: C.line, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
      var a2 = S("path", { d: "M605 330 L680 330", stroke: C.line, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
      var a3 = S("path", { d: "M480 230 L480 262", stroke: C.line, "stroke-width": 2, fill: "none" }, g);

      var note = TX(g, 790, 180, "phi-2 (2.7B) matched", 13, C.orange, "middle", 600);
      var note2 = TX(g, 790, 202, "models 25x larger", 13, C.orange, "middle", 600);
      var note3 = TX(g, 790, 232, "trained on regular data —", 12, C.dim, "middle");
      var note4 = TX(g, 790, 252, "the recipe's prior proof", 12, C.dim, "middle");

      return {
        update: function (t) {
          var e = ease(seg(t, 0, 0.5));
          fT1.setAttribute("opacity", e); fT2.setAttribute("opacity", e); fT3.setAttribute("opacity", e);
          a1.setAttribute("opacity", e); a2.setAttribute("opacity", e); a3.setAttribute("opacity", e);
          var e2 = ease(seg(t, 0.45, 0.9));
          sT1.setAttribute("opacity", e2); sT2.setAttribute("opacity", e2); sT3.setAttribute("opacity", e2);
          var e3 = ease(seg(t, 0.7, 1));
          note.setAttribute("opacity", e3); note2.setAttribute("opacity", e3); note3.setAttribute("opacity", e3); note4.setAttribute("opacity", e3);
        }
      };
    });

  /* ---------------- Scene 2: two-phase pretraining ---------------- */
  step("Phase 1 (mostly web) builds knowledge; phase 2 (filtered web + synthetic) builds reasoning.",
    "Section 2.3-2.4: two disjoint sequential phases; 'data optimal regime'",
    function (g) {
      panel(g, 60, 120, 380, 150, "Phase 1", C.blue);
      var p1a = TX(g, 250, 170, "mostly filtered web data", 14, C.ink);
      var p1b = TX(g, 250, 196, "goal: general knowledge", 13, C.sub);
      var p1c = TX(g, 250, 220, "and language understanding", 13, C.sub);
      var p1d = TX(g, 250, 248, "phi-3-mini: 3.3T tokens total", 12, C.dim);

      panel(g, 520, 120, 380, 150, "Phase 2", C.purple);
      var p2a = TX(g, 710, 170, "heavily filtered web subset", 14, C.ink);
      var p2b = TX(g, 710, 196, "+ synthetic reasoning data", 13, C.sub);
      var p2c = TX(g, 710, 220, "goal: logical reasoning,", 13, C.sub);
      var p2d = TX(g, 710, 240, "niche skills", 13, C.sub);

      var arrow = S("path", { d: "M440 195 L510 195", stroke: C.teal, "stroke-width": 3, fill: "none", "marker-end": "url(#arr)" }, g);
      var arrowTx = TX(g, 477, 178, "disjoint", 11, C.teal, "middle");

      panel(g, 180, 320, 600, 90, "Why phases?");
      var w1 = TX(g, 480, 362, "Web coverage = cheap world knowledge; synthetic text = reasoning patterns", 13, C.ink);
      var w2 = TX(g, 480, 386, "web rarely contains. The report calls this the 'data optimal regime' (aspirational).", 12, C.dim);

      return {
        update: function (t) {
          var e1 = ease(seg(t, 0, 0.4));
          p1a.setAttribute("opacity", e1); p1b.setAttribute("opacity", e1); p1c.setAttribute("opacity", e1); p1d.setAttribute("opacity", e1);
          var e2 = ease(seg(t, 0.35, 0.7));
          arrow.setAttribute("opacity", e2); arrowTx.setAttribute("opacity", e2);
          p2a.setAttribute("opacity", e2); p2b.setAttribute("opacity", e2); p2c.setAttribute("opacity", e2); p2d.setAttribute("opacity", e2);
          var e3 = ease(seg(t, 0.7, 1));
          w1.setAttribute("opacity", e3); w2.setAttribute("opacity", e3);
        }
      };
    });

  /* ---------------- Scene 3: post-training + safety DR-x ---------------- */
  step("SFT then DPO, then safety testing: harmful-continuation DR-3 drops from 22.33% (Mistral) to 0.75%.",
    "Section 4, Table 1: DR-x = % of samples with harm severity >= x (0-7 scale); lower is better",
    function (g) {
      panel(g, 60, 105, 380, 110, "Post-training", C.teal);
      var s1 = TX(g, 250, 150, "SFT: curated math, code, conversation,", 12, C.ink);
      var s2 = TX(g, 250, 170, "identity, safety (English-only start)", 12, C.sub);
      var s3 = TX(g, 250, 196, "DPO: unwanted outputs used as 'rejected'", 12, C.orange);

      panel(g, 500, 105, 400, 110, "RAI test", C.purple);
      var r1 = TX(g, 700, 150, "GPT-4 simulates multi-turn conversations", 12, C.ink);
      var r2 = TX(g, 700, 170, "in 5 harm categories; severity rated 0-7", 12, C.sub);
      var r3 = TX(g, 700, 196, "red team: 'significant decrease' of harmful rates", 12, C.dim);

      // bar chart: harmful continuation DR-3
      TX(g, 480, 258, "Harmful content continuation — DR-3 (%, lower is better)", 14, C.sub, "middle", 600);
      var bars = [
        { name: "Mistral 7B", val: 22.33, col: C.red },
        { name: "phi-2", val: 2.93, col: C.grey },
        { name: "Gemma 7B", val: 1.28, col: C.grey },
        { name: "phi-3-mini-4k", val: 0.75, col: C.teal }
      ];
      var maxV = 25, x0 = 180, bw = 110, gap = 45, y0 = 460;
      var items = [];
      bars.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        var h = (b.val / maxV) * 160;
        var rect = S("rect", { x: x, y: y0, width: bw, height: 0.01, rx: 4, fill: b.col, opacity: 0.9 }, g);
        var vt = TX(g, x + bw / 2, y0 - 8, "", 13, C.ink, "middle", 600);
        TX(g, x + bw / 2, y0 + 22, b.name, 12, i === 3 ? C.teal : C.sub, "middle");
        items.push({ rect: rect, vt: vt, h: h, x: x });
      });

      return {
        update: function (t) {
          var e1 = ease(seg(t, 0, 0.3));
          s1.setAttribute("opacity", e1); s2.setAttribute("opacity", e1); s3.setAttribute("opacity", e1);
          var e2 = ease(seg(t, 0.25, 0.5));
          r1.setAttribute("opacity", e2); r2.setAttribute("opacity", e2); r3.setAttribute("opacity", e2);
          items.forEach(function (it, i) {
            var e = ease(seg(t, 0.4 + i * 0.12, 0.62 + i * 0.12));
            var h = it.h * e;
            it.rect.setAttribute("y", y0 - h);
            it.rect.setAttribute("height", Math.max(h, 0.01));
            it.vt.setAttribute("y", y0 - h - 8);
            it.vt.textContent = (bars[i].val * e).toFixed(bars[i].val < 10 ? 2 : 1) + "%";
          });
        }
      };
    });

  /* ---------------- Scene 4: benchmark averages ---------------- */
  step("At 3.8B parameters, phi-3-mini's 20-benchmark average (71.2) beats Mixtral 8x7B (69.9).",
    "Section 3: same pipeline, few-shot prompts at temperature 0; preview models marked",
    function (g) {
      TX(g, 480, 118, "20-benchmark average (higher is better)", 15, C.sub, "middle", 600);
      var rows = [
        { name: "GPT-3.5", val: 75.3, col: C.orange },
        { name: "phi-3-small 7B (preview)", val: 74.9, col: C.blue },
        { name: "phi-3-medium 14B (preview)", val: 78.2, col: C.blue },
        { name: "phi-3-mini 3.8B", val: 71.2, col: C.teal },
        { name: "Mixtral 8x7B (45B total)", val: 69.9, col: C.grey },
        { name: "Llama-3-Instruct 8B", val: 68.0, col: C.grey },
        { name: "Mistral 7B", val: 61.0, col: C.grey }
      ];
      // sort by value desc for display
      rows.sort(function (a, b) { return b.val - a.val; });
      var x0 = 320, maxV = 80, barH = 26, gap = 14, y0 = 150;
      var items = [];
      rows.forEach(function (r, i) {
        var y = y0 + i * (barH + gap);
        TX(g, x0 - 12, y + barH / 2 + 5, r.name, 12, r.col === C.teal ? C.teal : C.sub, "end");
        var w = (r.val / maxV) * 520;
        var rect = S("rect", { x: x0, y: y, width: 0.01, height: barH, rx: 5, fill: r.col, opacity: r.col === C.teal ? 0.95 : 0.75 }, g);
        var vt = TX(g, x0 + 8, y + barH / 2 + 5, "", 13, C.ink, "start", 600);
        items.push({ rect: rect, vt: vt, w: w, val: r.val });
      });
      var note = TX(g, 480, 440, "phi-3-mini also leads on GSM-8K (82.5 vs Mistral 7B's 46.4) and MT-Bench (8.38 vs GPT-3.5's 8.35).", 13, C.sub);
      var note2 = TX(g, 480, 464, "Weakest spot: TriviaQA 64.0 — small factual capacity, fixable with search augmentation (Figure 4).", 12, C.dim);

      return {
        update: function (t) {
          items.forEach(function (it, i) {
            var e = ease(seg(t, 0.05 + i * 0.08, 0.35 + i * 0.08));
            var w = it.w * e;
            it.rect.setAttribute("width", Math.max(w, 0.01));
            it.vt.setAttribute("x", x0 + w + 8);
            it.vt.textContent = (it.val * e).toFixed(1);
          });
          var e2 = ease(seg(t, 0.75, 1));
          note.setAttribute("opacity", e2); note2.setAttribute("opacity", e2);
        }
      };
    });

  /* ---------------- Scene 5: headline — on-device ---------------- */
  step("Headline: a 4-bit phi-3-mini (~1.8 GB) runs offline on an iPhone at over 12 tokens per second.",
    "Figure 1 + Abstract: MMLU 68.8, MT-Bench 8.38 — GPT-3.5-class quality, 3.8B parameters",
    function (g) {
      panel(g, 60, 120, 360, 260, "On-device (Figure 1)", C.teal);
      var l1 = TX(g, 240, 175, "iPhone 14 (A16 Bionic)", 15, C.ink, "middle", 600);
      var l2 = TX(g, 240, 205, "4-bit quantized phi-3-mini", 13, C.sub);
      var l3 = TX(g, 240, 228, "~1.8 GB, fully offline", 13, C.sub);
      var tok = TX(g, 240, 290, "0", 42, C.teal, "middle", 700);
      var tokTx = TX(g, 240, 320, "tokens / second", 14, C.sub);

      panel(g, 480, 120, 420, 260, "Quality at 3.8B parameters", C.blue);
      var q1 = TX(g, 690, 175, "MMLU (5-shot): 68.8", 15, C.ink);
      var q2 = TX(g, 690, 205, "GSM-8K (0-shot CoT): 82.5", 15, C.ink);
      var q3 = TX(g, 690, 235, "MT-Bench: 8.38  (GPT-3.5: 8.35)", 15, C.ink);
      var q4 = TX(g, 690, 265, "20-benchmark avg: 71.2  (GPT-3.5: 75.3)", 14, C.sub);
      var q5 = TX(g, 690, 305, "Harmful-continuation DR-3: 0.75%", 14, C.teal);
      var q6 = TX(g, 690, 328, "(phi-2: 2.93%, Mistral 7B: 22.33%)", 12, C.dim);

      var big = TX(g, 480, 440, "Data quality, not scale, is the lever at mini size.", 17, C.orange, "middle", 700);

      return {
        update: function (t) {
          var e = ease(seg(t, 0.1, 0.7));
          tok.textContent = Math.round(12 * e) + "+";
          var e2 = ease(seg(t, 0.5, 0.9));
          q5.setAttribute("opacity", e2); q6.setAttribute("opacity", e2);
          var e3 = ease(seg(t, 0.75, 1));
          big.setAttribute("opacity", e3);
        }
      };
    });

  /* ---------------- mount ---------------- */
  function mount(el) {
    el.innerHTML = "";
    var params = new URLSearchParams(window.location.search);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px;display:block" });
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.line }, mk);

    var titleTx = TX(svg, 480, 50, "Phi-3: Textbook-Quality Data at Phone Size", 22, C.ink, "middle", 700);
    var subTx = TX(svg, 480, 78, "Microsoft — arXiv 2024 (2404.14219)", 14, C.sub);
    var capTx = TX(svg, 480, 496, "", 15, C.ink);
    var footTx = TX(svg, 480, 522, "", 13, C.dim);

    var sceneG = null;
    var cur = 0, prog = 0, upd = null;
    var staticMode = params.get("t") === "1" ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function showScene(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      if (sceneG) sceneG.remove();
      sceneG = S("g", {}, svg);
      svg.appendChild(capTx); svg.appendChild(footTx);
      upd = STEPS[cur].build(sceneG);
      capTx.textContent = STEPS[cur].caption;
      footTx.textContent = STEPS[cur].footer;
      prog = 0;
      if (staticMode) { upd.update(1); }
    }

    showScene(params.get("step") ? parseInt(params.get("step"), 10) : 0);

    var ctl = document.createElement("div");
    ctl.style.cssText = "display:flex;gap:8px;justify-content:center;margin-top:10px";
    var prev = document.createElement("button");
    prev.textContent = "Prev"; prev.className = "pwa-ctl";
    var next = document.createElement("button");
    next.textContent = "Next"; next.className = "pwa-ctl";
    ctl.appendChild(prev); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(ctl);
    prev.onclick = function () { showScene(cur - 1); };
    next.onclick = function () { showScene(cur + 1); };

    var last = null, raf = null;
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!staticMode) {
        prog += dt / DUR;
        if (prog >= 1) {
          if (cur < STEPS.length - 1 && prog >= 1 + HOLD / DUR) { showScene(cur + 1); }
          else { prog = Math.min(prog, 1); }
        }
        if (upd) upd.update(Math.min(prog, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }

  window.PaperAnim = { mount: mount };
})();