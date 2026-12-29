/* Code Llama: Open Foundation Models for Code (Meta, arXiv 2308.12950)
   6 scenes: specialization cascade, data mix, infilling, RoPE retuning, self-instruct, results.
   All numbers from the paper: Sec 2, Tables 1-7, Figures 2/4/5/9. */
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
  /* S1 — specialization cascade */
  step("Code Llama starts from Llama 2 weights, not from scratch: 500B code tokens, then optional Python, long-context and instruction branches.",
    "Source: Fig 2, Sec 2. 70B gets 1T code tokens and no LCFT; 34B ships without infilling.",
    function (g) {
      heading(g, "Specialize, don't restart: one base model, four cheap stages");
      var base = card(g, 50, 180, 200, 111, C.blue, "Llama 2", ["7B / 13B / 34B / 70B", "2T tokens, incl. 80B code"]);
      var a1 = arrow(g, 254, 235, 320, 235, C.dim);
      var mid = card(g, 324, 150, 260, 177, C.teal, "Code training", [
        "500B tokens (70B: 1T)",
        "85% code / 8% code-NL / 7% NL",
        "FIM infilling: 7B/13B/70B",
        "4,096-token sequences"
      ]);
      var b1 = arrow(g, 588, 190, 654, 168, C.orange);
      var b2 = arrow(g, 588, 240, 654, 262, C.orange);
      var b3 = arrow(g, 588, 290, 654, 356, C.orange);
      var py = card(g, 658, 130, 252, 77, C.orange, "Python branch", ["+100B tokens, 75% Python"]);
      var lc = card(g, 658, 228, 252, 99, C.orange, "Long-context (LCFT)", ["16,384-token sequences", "RoPE base 10k -> 1M"]);
      var ins = card(g, 658, 348, 252, 99, C.orange, "Instruction FT", ["RLHF V5 + ~14k self-instruct", "rehearsal 6% code / 2% NL"]);
      var els = [base, a1[0], a1[1], mid, b1[0], b1[1], b2[0], b2[1], b3[0], b3[1], py, lc, ins];
      return {
        update: function (tt) {
          var on = [0.0, 0.15, 0.3, 0.45, 0.55, 0.65];
          base.setAttribute("opacity", tt > on[0] ? 1 : 0.1);
          a1[0].setAttribute("opacity", tt > on[1] ? 1 : 0); a1[1].setAttribute("opacity", tt > on[1] ? 1 : 0);
          mid.setAttribute("opacity", tt > on[1] ? 1 : 0.1);
          b1[0].setAttribute("opacity", tt > on[2] ? 1 : 0); b1[1].setAttribute("opacity", tt > on[2] ? 1 : 0);
          py.setAttribute("opacity", tt > on[2] ? 1 : 0.1);
          b2[0].setAttribute("opacity", tt > on[3] ? 1 : 0); b2[1].setAttribute("opacity", tt > on[3] ? 1 : 0);
          lc.setAttribute("opacity", tt > on[3] ? 1 : 0.1);
          b3[0].setAttribute("opacity", tt > on[4] ? 1 : 0); b3[1].setAttribute("opacity", tt > on[4] ? 1 : 0);
          ins.setAttribute("opacity", tt > on[4] ? 1 : 0.1);
        }
      };
    });

  /* S2 — dataset mix */
  step("The code training mix is 85% deduplicated public code, 8% code-related language, 7% plain language — epochs 2.03, 1.39, 0.01.",
    "Source: Table 1. Llama 2 BPE tokenizer reused; 859 TB code + 78 TB code-NL + 3.5 TB natural language.",
    function (g) {
      heading(g, "85% code, 8% code-related language, 7% language");
      var b1 = hbar(g, 140, 165, 560, 26, C.teal, "public code (deduped)", "85%");
      var b2 = hbar(g, 140, 225, 560, 26, C.blue, "language about code (Q&A)", "8%");
      var b3 = hbar(g, 140, 285, 560, 26, C.orange, "plain natural language", "7%");
      card(g, 140, 340, 640, 111, C.ink, "Epochs and volume", [
        "code: 2.03 epochs over 859 TB   code-NL: 1.39 over 78 TB   NL: 0.01 over 3.5 TB",
        "the 7% language share keeps instruction-following alive during code training"
      ]);
      return {
        update: function (tt) {
          b1.set(0.85 * Math.min(1, tt / 0.25), tt > 0.3);
          b2.set(0.08 * Math.min(1, (tt - 0.3) / 0.2), tt > 0.55);
          b3.set(0.07 * Math.min(1, (tt - 0.6) / 0.15), tt > 0.8);
        }
      };
    });

  /* S3 — infilling */
  step("Infilling reorders each document: with probability 0.9 a split point gives prefix/middle/suffix, half formatted PSM, half SPM.",
    "Source: Sec 2.3, Table 5. Four special tokens mark the span; FIM costs only 0.6-1.1 pp average pass@k.",
    function (g) {
      heading(g, "One document, three pieces, two directions");
      TX(g, 80, 158, "document", { "font-size": 14, fill: C.sub });
      var p = S("rect", { x: 80, y: 168, width: 200, height: 36, rx: 5, fill: C.blue, opacity: 0.85 }, g);
      var m = S("rect", { x: 292, y: 168, width: 150, height: 36, rx: 5, fill: C.orange, opacity: 0.85 }, g);
      var s = S("rect", { x: 454, y: 168, width: 180, height: 36, rx: 5, fill: C.teal, opacity: 0.85 }, g);
      TX(g, 180, 192, "prefix", { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 367, 192, "middle", { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 544, 192, "suffix", { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 454, 230, "split prob 0.9", { "font-size": 13, fill: C.dim });
      arrow(g, 367, 214, 367, 244, C.dim);
      TX(g, 80, 272, "PSM (half):", { "font-size": 14, fill: C.sub });
      var p2 = S("rect", { x: 80, y: 282, width: 200, height: 34, rx: 5, fill: C.blue, opacity: 0.85 }, g);
      var s2 = S("rect", { x: 292, y: 282, width: 180, height: 34, rx: 5, fill: C.teal, opacity: 0.85 }, g);
      var m2 = S("rect", { x: 500, y: 282, width: 150, height: 34, rx: 5, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 180, 304, "prefix", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 382, 304, "suffix", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 575, 304, "predict", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 80, 352, "SPM (half):", { "font-size": 14, fill: C.sub });
      var s3 = S("rect", { x: 80, y: 362, width: 180, height: 34, rx: 5, fill: C.teal, opacity: 0.85 }, g);
      var p3 = S("rect", { x: 272, y: 362, width: 200, height: 34, rx: 5, fill: C.blue, opacity: 0.85 }, g);
      var m3 = S("rect", { x: 500, y: 362, width: 150, height: 34, rx: 5, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 170, 384, "suffix", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 372, 384, "prefix", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 575, 384, "predict", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
      card(g, 672, 168, 240, 133, C.ink, "Trained jointly", [
        "4 special tokens mark span",
        "next-token loss kept too",
        "cost: 0.6-1.1 pp pass@k"
      ]);
      var all = [p, m, s, p2, s2, m2, s3, p3, m3];
      return {
        update: function (tt) {
          for (var i = 0; i < all.length; i++) all[i].setAttribute("opacity", tt > i * 0.08 ? 0.85 : 0.08);
        }
      };
    });

  /* S4 — RoPE retuning */
  step("Long-context fine-tuning raises the RoPE base period from 10,000 to 1,000,000, slowing rotations so attention reaches ~100k tokens.",
    "Source: Sec 2.4, Fig 4a. theta_i = theta^(-2i/d); LCFT: lr 2e-5, ~10k steps on 16,384-token sequences.",
    function (g) {
      heading(g, "Retune the clock, not the architecture");
      var b1 = hbar(g, 200, 165, 620, 26, C.dim, "Llama 2 sequences", "4,096");
      var b2 = hbar(g, 200, 225, 620, 26, C.blue, "LCFT fine-tuning length", "16,384");
      var b3 = hbar(g, 200, 285, 620, 26, C.teal, "stable extrapolation", "~100,000");
      card(g, 200, 345, 620, 111, C.orange, "Why raising theta works", [
        "theta: 10,000 -> 1,000,000  slows every rotation angle n*theta_i",
        "less bias toward short distances; perplexity on >=50 kB files still falls at 100k (Fig 4a)"
      ]);
      return {
        update: function (tt) {
          b1.set(Math.max(0.02, 4096 / 100000), tt > 0.2);
          b2.set(Math.max(0.05, 16384 / 100000), tt > 0.45);
          b3.set(Math.min(1, (tt - 0.6) / 0.3), tt > 0.9);
        }
      };
    });

  /* S5 — self-instruct funnel */
  step("Self-instruct data: Llama 2 70B writes 62k interview-style questions; Code Llama 7B samples solutions; unit tests keep ~14k triplets.",
    "Source: Sec 2.5. Each question gets generated unit tests and 10 Python solutions; the first passing one is kept.",
    function (g) {
      heading(g, "Let the unit tests grade the model's own solutions");
      var b1 = hbar(g, 160, 165, 600, 28, C.blue, "questions generated by Llama 2 70B", "62,000");
      var b2 = hbar(g, 160, 227, 600, 28, C.teal, "after de-duplication", "~52,000");
      var b3 = hbar(g, 160, 289, 600, 28, C.orange, "kept triplets (question, tests, solution)", "~14,000");
      card(g, 160, 350, 600, 111, C.ink, "Filtering recipe", [
        "sample 10 Python solutions per question with Code Llama 7B",
        "keep the first solution that passes all generated tests",
        "then instruction-tune on RLHF V5 + these triplets (~5B tokens)"
      ]);
      return {
        update: function (tt) {
          b1.set(Math.min(1, tt / 0.3), tt > 0.32);
          b2.set(0.839 * Math.min(1, (tt - 0.35) / 0.25), tt > 0.62);
          b3.set(0.226 * Math.min(1, (tt - 0.65) / 0.25), tt > 0.92);
        }
      };
    });

  /* S6 — headline results */
  step("Headline: Code Llama - Instruct 70B reaches 67.8% HumanEval pass@1 and 45.9% MultiPL-E average — every open baseline stays near 40%.",
    "Source: Tables 2, 4. Python 7B (38.4%) already beats Llama 2 70B (30.5%); baselines: code-cushman 33.5%, GPT-3.5 48.1%.",
    function (g) {
      heading(g, "HumanEval pass@1 (zero-shot, greedy)");
      var b1 = hbar(g, 240, 160, 540, 26, C.dim, "Llama 2 7B", "12.2%");
      var b2 = hbar(g, 240, 212, 540, 26, C.blue, "Code Llama 7B", "33.5%");
      var b3 = hbar(g, 240, 264, 540, 26, C.teal, "Code Llama - Python 7B", "38.4%");
      var b4 = hbar(g, 240, 316, 540, 26, C.orange, "Code Llama - Instruct 70B", "67.8%");
      card(g, 240, 372, 540, 111, C.ink, "And multilingually (Table 4)", [
        "MultiPL-E avg pass@1: Code Llama 7B 26.3% > StarCoder 15.5B 25.0%",
        "Instruct 70B: 67.8% HumanEval, 62.2% MBPP, 45.9% MultiPL-E"
      ]);
      return {
        update: function (tt) {
          b1.set(0.18 * Math.min(1, tt / 0.18), tt > 0.2);
          b2.set(0.494 * Math.min(1, (tt - 0.22) / 0.18), tt > 0.42);
          b3.set(0.566 * Math.min(1, (tt - 0.44) / 0.18), tt > 0.64);
          b4.set(Math.min(1, (tt - 0.66) / 0.24), tt > 0.92);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Code Llama: Open Foundation Models for Code", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Roziere et al., Meta 2023 — 500B code tokens on Llama 2; infilling, 100k context, 67% HumanEval.",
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