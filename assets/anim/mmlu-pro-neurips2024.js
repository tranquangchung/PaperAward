/* MMLU-Pro (NeurIPS 2024) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/mmlu-pro-neurips2024.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

  /* delta bar: positive grows up from baseY, negative grows down */
  function dbar(g, x, baseY, w, col, val, s, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var lab = TX(g, x + w / 2, baseY, txt, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = Math.abs(val) * s;
    var up = val >= 0;
    function set(e) {
      var hh = h * ease(e);
      if (up) { r.setAttribute("y", baseY - hh); lab.setAttribute("y", baseY - hh - 6); }
      else { r.setAttribute("height", hh); lab.setAttribute("y", baseY + hh + 15); }
      r.setAttribute("height", hh);
    }
    return { rect: r, lab: lab, set: set };
  }

  /* scene 1: MMLU is saturated */
  step("By March 2023 frontier models all sat at 86-87% on MMLU — the benchmark stopped ranking them.",
    "source: arXiv 2406.01574 — abstract",
    function (g) {
      var baseY = 420, rects = [], labs = [], annos = [];
      annos.push(TX(g, 480, 135, "The whole frontier crowds the top few points", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      /* zoomed axis 80 -> 90 */
      var axis = S("line", { x1: 150, y1: baseY, x2: 820, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      annos.push(axis);
      var ticks = [80, 82, 84, 86, 88, 90];
      for (var i = 0; i < ticks.length; i++) {
        var ty = baseY - (ticks[i] - 80) * 25;
        annos.push(S("line", { x1: 144, y1: ty, x2: 150, y2: ty, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
        annos.push(TX(g, 136, ty + 5, String(ticks[i]), { "font-size": 13, "text-anchor": "end" }));
      }
      annos.push(TX(g, 480, 478, "accuracy (%) — axis starts at 80", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      annos[annos.length - 1].setAttribute("opacity", 0);
      var data = [["GPT-4\n(Mar 2023)", 86.4, C.blue], ["GPT-4-Turbo", 86.5, C.blue], ["GPT-4o", 87.4, C.teal]];
      var bs = [];
      for (var j = 0; j < data.length; j++) {
        var x = 240 + j * 220;
        var b = bar(g, x, baseY, 90, data[j][2], data[j][1] - 80, 10, 250, data[j][1] + "%");
        bs.push(b);
        rects.push(b.rect); labs.push(b.val);
        var nm = data[j][0].split("\n");
        for (var k = 0; k < nm.length; k++) {
          var nt = TX(g, x + 45, baseY + 24 + k * 16, nm[k], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
          annos.push(nt);
        }
      }
      var note = TX(g, 480, 165, "spread across frontier models: about 1 point", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      annos.push(note);
      return {
        update: function (e) {
          show(rects, ease(e * 4));
          show(labs, ease(e * 3 - 0.5));
          var v = clamp(e * 1.6 - 0.1, 0, 1);
          for (var i2 = 0; i2 < bs.length; i2++) bs[i2].set(v);
          show(annos, ease(e * 2 - 0.7));
        }
      };
    });

  /* scene 2: four design fixes */
  step("Four fixes target the weaknesses: 10 options, 14 deep subjects, easy questions dropped, richer distractors.",
    "source: arXiv 2406.01574 — Sec. 2 dataset construction",
    function (g) {
      var cards = [
        [120, 140, "More options", "4 → 10", "guess chance drops from 25% to 10%", C.teal],
        [540, 140, "Fewer, deeper subjects", "57 → 14", "12,032 questions across 14 disciplines", C.blue],
        [120, 320, "Easy questions removed", "−5,886", "screened by 8 weak models first", C.orange],
        [540, 320, "Richer distractors", "GPT-4-Turbo", "hard wrong options, generated + vetted", C.red]
      ];
      var groups = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], nodes = [];
        nodes.push(box(g, c[0], c[1], 300, 140, "", c[5])[0]);
        nodes.push(TX(g, c[0] + 150, c[1] + 34, c[2], { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        nodes.push(TX(g, c[0] + 150, c[1] + 80, c[3], { "font-size": 30, "font-weight": 800, fill: c[5], "text-anchor": "middle", opacity: 0 }));
        nodes.push(TX(g, c[0] + 150, c[1] + 114, c[4], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        groups.push(nodes);
      }
      return {
        update: function (e) {
          for (var i = 0; i < groups.length; i++) show(groups[i], ease(e * 2 - i * 0.35));
        }
      };
    });

  /* scene 3: expert audit — wrong "correct" options */
  step("A second Gemini pass plus experts found 1,953 options marked wrong in MMLU that were actually correct.",
    "source: arXiv 2406.01574 — Table 1 (audit)",
    function (g) {
      var left = [], right = [], bottom = [];
      left.push(TX(g, 250, 170, "MMLU", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      left.push(TX(g, 250, 252, "1,953", { "font-size": 54, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      left.push(TX(g, 250, 290, "distractors that were actually", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      left.push(TX(g, 250, 310, "the right answer (false negatives)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      right.push(TX(g, 710, 170, "TheoremQA", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      right.push(TX(g, 710, 252, "5", { "font-size": 54, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      right.push(TX(g, 710, 290, "same check — MMLU-Pro was", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      right.push(TX(g, 710, 310, "rebuilt to avoid it", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var div = S("line", { x1: 480, y1: 150, x2: 480, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      bottom.push(div);
      bottom.push(TX(g, 480, 395, "audit also caught 350 wrong answers in MMLU", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      bottom.push(TX(g, 250, 440, "83% of reviewed questions keep", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      bottom.push(TX(g, 250, 460, "all 10 options (avg 9.47)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      bottom.push(TX(g, 710, 440, "experts + Gemini-1.5-Pro", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      bottom.push(TX(g, 710, 460, "verified every answer key", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return {
        update: function (e) {
          show(left, ease(e * 2.2));
          show(right, ease(e * 2.2 - 0.4));
          show(bottom, ease(e * 2 - 0.8));
        }
      };
    });

  /* scene 4: CoT bonus flips */
  step("On MMLU, chain-of-thought adds almost nothing; on MMLU-Pro it is worth up to +19 points.",
    "source: arXiv 2406.01574 — Table 3 (CoT − Direct)",
    function (g) {
      var baseY = 310, s = 6; /* 6 px per point */
      var zero = S("line", { x1: 120, y1: baseY, x2: 840, y2: baseY, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var t1 = TX(g, 480, 145, "accuracy gain from chain-of-thought prompting (points)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var lg1 = TX(g, 700, 180, "MMLU", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var sq1 = S("rect", { x: 668, y: 169, width: 14, height: 14, fill: C.blue, rx: 2, opacity: 0 }, g);
      var lg2 = TX(g, 780, 180, "MMLU-Pro", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 });
      var sq2 = S("rect", { x: 748, y: 169, width: 14, height: 14, fill: C.orange, rx: 2, opacity: 0 }, g);
      var groups = [
        ["GPT-4o", 1.5, 19.1, 240],
        ["GPT-4-Turbo", -0.2, 15.3, 480],
        ["Llama-3-8B", -3.9, 3.9, 720]
      ];
      var bars = [], names = [];
      for (var i = 0; i < groups.length; i++) {
        var cx = groups[i][3], x0 = cx - 40;
        var b1 = dbar(g, x0, baseY, 34, C.blue, groups[i][1], s, (groups[i][1] > 0 ? "+" : "") + groups[i][1]);
        var b2 = dbar(g, x0 + 46, baseY, 34, C.orange, groups[i][2], s, "+" + groups[i][2]);
        bars.push(b1, b2);
        names.push(TX(g, cx, 395, groups[i][0], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var note = TX(g, 480, 445, "reasoning headroom: MMLU-Pro questions need it, MMLU answers barely", { "font-size": 14.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show([zero, t1, lg1, sq1, lg2, sq2, note], ease(e * 2.5));
          show(names, ease(e * 2.5 - 0.4));
          var v = clamp(e * 1.6 - 0.1, 0, 1);
          for (var i = 0; i < bars.length; i++) { bars[i].set(v); show([bars[i].rect, bars[i].lab], ease(e * 3)); }
        }
      };
    });

  /* scene 5: headline — Table 2 */
  step("Headline: GPT-4o leads MMLU-Pro at 72.6% — and models that tied on MMLU now spread about 10 points.",
    "source: arXiv 2406.01574 — Table 2 (5-shot CoT accuracy)",
    function (g) {
      var baseY = 420, rects = [], labs = [], names = [], bs = [];
      var data = [["GPT-4o", 72.6, C.teal, "72.6%"], ["Gemini-\n1.5-Pro", 69.0, C.blue, "69.0%"], ["Claude-\n3-Opus", 68.5, C.blue, "68.5%"], ["GPT-4-\nTurbo", 63.7, C.blue, "63.7%"], ["Gemini-\n1.5-Flash", 59.1, C.blue, "59.1%"], ["Llama-\n3-70B", 56.2, C.blue, "56.2%"]];
      for (var i = 0; i < data.length; i++) {
        var x = 130 + i * 120;
        var b = bar(g, x, baseY, 56, data[i][2], data[i][1], 80, 250, data[i][3]);
        rects.push(b.rect); labs.push(b.val); bs.push(b);
        var nm = data[i][0].split("\n");
        for (var k = 0; k < nm.length; k++) {
          names.push(TX(g, x + 28, baseY + 22 + k * 15, nm[k], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var ax = S("line", { x1: 110, y1: baseY, x2: 870, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var note = TX(g, 480, 135, "27.4 points of headroom above the best model", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 484, "MMLU spread across frontier models ~4 points  →  MMLU-Pro spread ~10 points", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show([ax, note], ease(e * 3));
          show(rects, ease(e * 4));
          show(labs, ease(e * 3 - 0.5));
          show(names, ease(e * 2.5 - 0.3));
          var v = clamp(e * 1.5, 0, 1);
          for (var i2 = 0; i2 < bs.length; i2++) bs[i2].set(v);
          show(note2, ease(e * 2 - 1.0));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MMLU-Pro", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "10 choices, 14 subjects, reasoning-first — beyond the MMLU saturation ceiling", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();
