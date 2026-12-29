/* StarCoder: may the source be with you! (BigCode, arXiv 2305.06161)
   6 scenes: data pipeline, templates+FIM, scale, Python results, DS-1000, scaling.
   All numbers from the paper: Sec 3-6, Figs 1-2, Tables 12-15. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* S1 — the governed corpus */
  step("The Stack v1.2: 6.4 TB of permissively licensed GitHub code, filtered to 815 GB and 1T tokens, with opt-outs and PII redaction.",
    "Source: Sec 3, Table 6. 44 people had opted out at processing time; PII redaction took 800 GPU-hours over the 815 GB corpus.",
    function (g) {
      heading(g, "From 6.4 TB of GitHub to 1T tokens");
      var b1 = hbar(g, 60, 150, 350, 34, C.blue, "The Stack v1.2: raw permissive code", "6.4 TB");
      var b2 = hbar(g, 60, 220, 350, 34, C.teal, "after filtering + dedup + PII", "815 GB");
      var b3 = hbar(g, 60, 290, 350, 34, C.orange, "training mixture, 80+ languages", "1T tok");
      card(g, 540, 122, 360, 138, C.teal, "Governance, not just data", [
        "permissive licenses only",
        "\u201cAm I in The Stack?\u201d tool",
        "44 opt-outs honoured",
        "decontaminated: 558 Py files"
      ]);
      card(g, 540, 280, 360, 100, C.orange, "PII redaction", [
        "StarEncoder: 1.1B NER encoder",
        "6 classes; 800 GPU-hours"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          b1.set(e, true);
          b2.set(Math.max(e * 0.13, 0.02), tt > 0.3);
          b3.set(Math.max(e * 0.16, 0.02), tt > 0.55);
        }
      };
    });

  /* S2 — templates + FIM */
  step("Each file gets a repo/file/stars prefix (dropped w.p. 0.2) and half the time is fill-in-the-middle: prefix, suffix, middle.",
    "Source: Sec 4. Star buckets: 0, 1-10, 10-100, 100-1000, 1000+. FIM rate 0.5; PSM and SPMv2 each w.p. 0.5.",
    function (g) {
      heading(g, "What the model actually sees");
      TX(g, 60, 140, "before", { "font-size": 15, fill: C.sub });
      var blocks = [];
      var defs = [["repo + file + stars", C.blue, 150], ["code: middle", C.teal, 190], ["code: suffix", C.dim, 110]];
      var xs = 60;
      for (var i = 0; i < 3; i++) {
        var t = S("text", { x: xs + 8, y: 178, "font-size": 12, fill: C.ink }, g);
        t.textContent = defs[i][0];
        blocks.push(S("rect", { x: xs, y: 150, width: defs[i][2], height: 40, rx: 5, fill: defs[i][1], opacity: 0.75 }, g));
        xs += defs[i][2] + 8;
      }
      TX(g, 60, 250, "after (PSM, w.p. 0.5)", { "font-size": 15, fill: C.sub });
      var blocks2 = [];
      var xs2 = 60;
      var defs2 = [["repo + file + stars (drop p=0.2)", C.blue, 230], ["code: suffix", C.dim, 110], ["code: middle", C.teal, 190]];
      for (var j = 0; j < 3; j++) {
        var t2 = S("text", { x: xs2 + 8, y: 288, "font-size": 12, fill: C.ink }, g);
        t2.textContent = defs2[j][0];
        blocks2.push(S("rect", { x: xs2, y: 260, width: defs2[j][2], height: 40, rx: 5, fill: defs2[j][1], opacity: 0.75 }, g));
        xs2 += defs2[j][2] + 8;
      }
      arrow(g, 300, 196, 300, 254, C.orange);
      card(g, 60, 340, 380, 122, C.teal, "Why FIM", [
        "completion in practice = fix the gap",
        "rate 0.5; PSM / SPMv2 each 0.5",
        "model still sees full code"
      ]);
      card(g, 480, 340, 420, 122, C.blue, "Why the template", [
        "repo + file + bucketed stars help context",
        "prefixes dropped independently, p=0.2,",
        "so the model works without metadata"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var i = 0; i < 3; i++) {
            blocks2[i].setAttribute("opacity", (0.75 * e).toFixed(2));
            blocks[i].setAttribute("opacity", (0.75 * (1 - e * 0.6)).toFixed(2));
          }
        }
      };
    });

  /* S3 — architecture and training scale */
  step("StarCoderBase: 15.5B params, MQA + FlashAttention, 8K context; trained 250k iters x 4M tokens on 512 A100 80GB GPUs.",
    "Source: Sec 5, Tables 10-11. BF16 costs ~10% throughput vs FP16 but was kept for stability. Adam: b2=0.95, wd 0.1.",
    function (g) {
      heading(g, "15.5B parameters on 512 A100s");
      card(g, 50, 130, 400, 144, C.blue, "Architecture (Table 11)", [
        "40 layers, 48 heads, hidden 6144",
        "MQA: one shared key/value head",
        "vocab 49,152 (byte-level BPE)",
        "8192 context + FlashAttention"
      ]);
      card(g, 50, 292, 400, 122, C.teal, "Training recipe", [
        "250k iters x 4M tokens = 1T",
        "cos LR 3e-4 \u2192 3e-5, warmup 2k",
        "BF16, Megatron 3D parallelism"
      ]);
      var dots = [];
      for (var r = 0; r < 16; r++) {
        for (var c = 0; c < 32; c++) {
          dots.push(S("rect", { x: 520 + c * 12, y: 140 + r * 12, width: 8, height: 8, rx: 1.5, fill: C.orange, opacity: 0 }, g));
        }
      }
      TX(g, 712, 375, "512 x A100 80GB  (64 nodes)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 712, 397, "tensor + pipeline rank 4, data parallel 32", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 452, "StarCoder = StarCoderBase + 8.5k steps on 35B Python tokens", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (tt) {
          var vis = Math.floor(tt * dots.length);
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", i < vis ? 0.85 : 0);
        }
      };
    });
  /* S4 — Table 12: HumanEval + MBPP bars */
  step("Python pass@1 (Table 12): StarCoder scores 33.6 HumanEval / 52.7 MBPP, matching closed code-cushman-001 (33.5 / 45.9).",
    "Source: Table 12. pass@1, single sample, judged by unit tests.",
    function (g) {
      heading(g, "Python: matching the closed frontier");
      var maxV = 60, x0 = 300, wMax = 480;
      function bar(y, color, label, v, showAt) {
        var w = (v / maxV) * wMax;
        var rect = S("rect", { x: x0, y: y, width: 0, height: 26, rx: 4, fill: color, opacity: 0.85 }, g);
        TX(g, x0 - 12, y + 18, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "end" });
        var vt = S("text", { x: x0 + 10, y: y + 18, "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }, g);
        vt.textContent = String(v);
        return { rect: rect, vt: vt, w: w, showAt: showAt };
      }
      var bars = [];
      var row = 0;
      function group(title, vals) {
        TX(g, 60, 150 + row * 16, title, { "font-size": 14, "font-weight": 700, fill: C.sub });
      }
      TX(g, 60, 150, "HumanEval", { "font-size": 14, "font-weight": 700, fill: C.sub });
      bars.push(bar(162, C.teal, "StarCoder 15.5B", 33.6, 0.05));
      bars.push(bar(194, C.blue, "CodeGen-Mono 16B", 29.3, 0.2));
      bars.push(bar(226, C.dim, "LLaMA-65B", 23.7, 0.35));
      bars.push(bar(258, C.orange, "code-cushman-001 (closed)", 33.5, 0.5));
      TX(g, 60, 312, "MBPP", { "font-size": 14, "font-weight": 700, fill: C.sub });
      bars.push(bar(324, C.teal, "StarCoder 15.5B", 52.7, 0.62));
      bars.push(bar(356, C.blue, "CodeGen-Mono 16B", 35.3, 0.74));
      bars.push(bar(388, C.orange, "code-cushman-001 (closed)", 45.9, 0.86));
      return {
        update: function (tt) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var local = Math.max(0, Math.min(1, (tt - b.showAt) / 0.14));
            b.rect.setAttribute("width", (b.w * ease(local)).toFixed(1));
            b.vt.setAttribute("opacity", local > 0.9 ? 1 : 0);
            b.vt.setAttribute("x", (x0 + b.w + 10).toFixed(1));
          }
        }
      };
    });

  /* S5 — DS-1000 + breadth */
  step("DS-1000 (completion, 40 samples): StarCoder 26.0 overall vs 18.1 for code-cushman-001. And it leads 19-language MultiPL-E too.",
    "Source: Tables 13, 15, 19.",
    function (g) {
      heading(g, "Beyond puzzles: real data-science tasks");
      var maxV = 30, x0 = 300, wMax = 460;
      function bar(y, color, label, v, showAt) {
        var w = (v / maxV) * wMax;
        var rect = S("rect", { x: x0, y: y, width: 0, height: 26, rx: 4, fill: color, opacity: 0.85 }, g);
        TX(g, x0 - 12, y + 18, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "end" });
        var vt = S("text", { x: x0 + 10, y: y + 18, "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }, g);
        vt.textContent = String(v);
        return { rect: rect, vt: vt, w: w, showAt: showAt };
      }
      TX(g, 60, 150, "DS-1000 completion pass@1", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var bars = [];
      bars.push(bar(162, C.teal, "StarCoder", 26.0, 0.05));
      bars.push(bar(194, C.blue, "StarCoderBase", 23.8, 0.2));
      bars.push(bar(226, C.orange, "code-cushman-001", 18.1, 0.35));
      card(g, 60, 290, 400, 122, C.teal, "19 languages (MultiPL-E)", [
        "beats open models per language,",
        "sometimes by more than 2x",
        "Swift: strong without training data"
      ]);
      card(g, 500, 290, 400, 122, C.orange, "Safety & types", [
        "lowest insecure-completion rate",
        "among models with >95% valid code",
        "TypeScript types beat InCoder"
      ]);
      return {
        update: function (tt) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var local = Math.max(0, Math.min(1, (tt - b.showAt) / 0.16));
            b.rect.setAttribute("width", (b.w * ease(local)).toFixed(1));
            b.vt.setAttribute("opacity", local > 0.9 ? 1 : 0);
            b.vt.setAttribute("x", (x0 + b.w + 10).toFixed(1));
          }
        }
      };
    });

  /* S6 — headline: scaling curve */
  step("Figure 2: pass@1 rises with log dataset size (R2 0.399 to 0.510) and high-resource languages still climb at 1T tokens - train longer.",
    "Source: Fig 2, Sec 6.1. Linear fit excludes leftmost checkpoint (transfer learning breaks linearity). Dashed segment = extrapolation.",
    function (g) {
      heading(g, "The scaling curve is still climbing");
      S("line", { x1: 120, y1: 430, x2: 640, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 120, y1: 150, x2: 120, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 380, 458, "log(deduplicated dataset size)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 108, 290, "pass@1", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var pts = [[150, 380], [240, 340], [330, 305], [420, 275], [510, 250], [590, 232]];
      var poly = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var fit = S("line", { x1: 165, y1: 392, x2: 610, y2: 218, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "7 7", opacity: 0 }, g);
      var dots = [];
      var labels = ["600B", "700B", "800B", "900B", "1000B"];
      for (var i = 0; i < pts.length; i++) {
        var d = S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: C.teal, opacity: 0 }, g);
        dots.push(d);
      }
      TX(g, 590, 212, "1000B", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }, g);
      var lb = g.lastChild;
      card(g, 660, 145, 250, 142, C.teal, "Read the slope", [
        "doubling data \u2248 constant gain",
        "R\u00b2 = 0.399 \u2192 0.510",
        "high-resource languages",
        "still rising at 1T tokens"
      ]);
      card(g, 660, 305, 250, 100, C.orange, "Headline", [
        "HumanEval 33.6 / MBPP 52.7",
        "open, and governed"
      ]);
      return {
        update: function (tt) {
          var n = Math.max(1, Math.floor(tt * pts.length));
          var str = "";
          for (var i = 0; i < n; i++) str += pts[i][0] + "," + pts[i][1] + " ";
          poly.setAttribute("points", str);
          for (var j = 0; j < dots.length; j++) dots[j].setAttribute("opacity", j < n ? 1 : 0);
          fit.setAttribute("opacity", tt > 0.65 ? 0.9 : 0);
          lb.setAttribute("opacity", tt > 0.8 ? 1 : 0);
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "StarCoder: May the Source Be With You", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "BigCode 2023 — 15.5B open code LLM on 1T governed tokens; matches code-cushman-001.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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