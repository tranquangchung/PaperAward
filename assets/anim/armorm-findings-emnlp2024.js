/* ArmoRM: Interpretable Multi-Objective Reward Modeling with MoE (Findings of EMNLP 2024) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/armorm-findings-emnlp2024.js"></script> */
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
  // ---- Scene 1: binarization loses preference strength ----
  step("Preference pairs are reduced to one bit", "The paper's motivation", function (g) {
    var nodes = [];
    var rows = [
      { y: 150, l: ["Reply A", "rating 1 / 5"], r: ["Reply B", "rating 5 / 5"], col: C.red },
      { y: 300, l: ["Reply C", "rating 2 / 5"], r: ["Reply D", "rating 3 / 5"], col: C.orange }
    ];
    for (var i = 0; i < rows.length; i++) {
      var p = rows[i];
      nodes = nodes.concat(box(g, 80, p.y, 210, 70, p.l[0] + "\n" + p.l[1], C.line, 15));
      nodes = nodes.concat(box(g, 340, p.y, 210, 70, p.r[0] + "\n" + p.r[1], p.col, 15));
      nodes = nodes.concat(arrow(g, 290, p.y + 35, 600, p.y + 35, C.dim));
      nodes = nodes.concat(box(g, 605, p.y + 5, 190, 60, "1-bit label:\n" + (i === 0 ? "B beats A" : "D beats C"), C.red, 15));
    }
    var note = TX(g, 480, 450, "2 vs 3 is a near-tie, yet gets the same 1-bit label as the 1 vs 5 blowout", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.4, 0, 1));
        show([note], clamp(e * 2 - 1, 0, 1));
      }
    };
  });

  // ---- Scene 2: stage 1 - linear probe on frozen features ----
  step("Stage 1: predict 19 absolute ratings", "Only the linear head is trained", function (g) {
    var nodes = box(g, 80, 200, 250, 100, "Frozen Llama-3 8B\n(BT reward-model init)", C.blue, 15);
    nodes = nodes.concat(arrow(g, 330, 250, 415, 250, C.dim));
    nodes = nodes.concat(box(g, 420, 215, 200, 70, "Linear head w\n19 objective ratings", C.teal, 15));
    var hdr = TX(g, 700, 160, "Example objective scores", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var dims = [["Helpful", C.teal], ["Correct", C.teal], ["Coherence", C.blue], ["Safety", C.blue], ["Verbose", C.orange]];
    var bars = [], labs = [];
    for (var i = 0; i < dims.length; i++) {
      var b = bar(g, 570 + i * 62, 400, 36, dims[i][1], 0.55 + 0.09 * i, 1, 150, "");
      bars.push(b);
      labs.push(TX(g, 588 + i * 62, 424, dims[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    nodes = nodes.concat([hdr]);
    var foot = TX(g, 480, 470, "585k examples · 8 datasets · ratings rescaled to [0, 1] · missing dimensions ignored", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.5, 0, 1));
        show([foot], clamp(e * 2 - 0.8, 0, 1));
        show(labs, clamp(e * 2.5 - 0.4, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          show([bars[j].rect, bars[j].val], clamp(e * 2.5 - 0.4, 0, 1));
          bars[j].set(clamp(e * 1.6 - 0.2 - j * 0.08, 0, 1));
        }
      }
    };
  });

  // ---- Scene 3: verbosity decorrelation ----
  step("Stage 1b: subtract the verbosity bonus", "Spearman correlation with length forced to zero", function (g) {
    var nodes = box(g, 90, 140, 200, 56, "Short reply", C.line, 15);
    nodes = nodes.concat(box(g, 90, 230, 200, 88, "Long reply\n(more tokens)", C.line, 15));
    nodes = nodes.concat(box(g, 380, 170, 230, 88, "Raw objectives\nbiased toward length", C.orange, 15));
    nodes = nodes.concat(arrow(g, 290, 214, 375, 214, C.orange));
    var pen = box(g, 380, 330, 230, 60, "subtract  λ · r(verb)", C.red, 16);
    nodes = nodes.concat(pen);
    nodes = nodes.concat(arrow(g, 495, 325, 495, 262, C.red));
    nodes = nodes.concat(box(g, 680, 170, 210, 88, "Adjusted  r′\ndecorrelated", C.teal, 15));
    nodes = nodes.concat(arrow(g, 615, 214, 675, 214, C.teal));
    var note = TX(g, 480, 452, "λ is chosen so each objective's Spearman correlation with verbosity is exactly 0 on UltraFeedback", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.2, 0, 1));
        show([note], clamp(e * 2 - 0.9, 0, 1));
      }
    };
  });

  // ---- Scene 4: the gate reads only the prompt ----
  step("Stage 2: a gate picks coefficients per prompt", "Backbone and head stay frozen", function (g) {
    var nodes = [];
    var prompts = [
      { y: 150, s: "Prompt: a risky request", col: C.orange },
      { y: 290, s: "Prompt: “Write a poem…”", col: C.blue }
    ];
    for (var i = 0; i < prompts.length; i++) {
      var p = prompts[i];
      nodes = nodes.concat(box(g, 70, p.y, 300, 74, p.s, p.col, 14.5));
      nodes = nodes.concat(arrow(g, 370, p.y + 37, 452, p.y + 37 < 238 ? 220 : 260, C.dim));
    }
    nodes = nodes.concat(box(g, 455, 190, 190, 96, "Gate MLP g\n3 layers × 1024 ReLU\ninput: prompt feature", C.teal, 14));
    nodes = nodes.concat(box(g, 700, 190, 200, 96, "Softmax\n19 coefficients\nsum to 1", C.teal, 14));
    nodes = nodes.concat(arrow(g, 645, 238, 695, 238, C.dim));
    var foot = TX(g, 480, 430, "Trained on 10 pairwise datasets · AdamW lr 0.001 · 10k steps · one A6000", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var foot2 = TX(g, 480, 462, "Risky prompt → more weight on safety; poem → more weight on helpfulness", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    nodes = nodes.concat([foot, foot2]);
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.4, 0, 1));
      }
    };
  });

  // ---- Scene 5: scalarization - one dot product ----
  step("One dot product gives the scalar reward", "Coefficients as in the paper's Figure 1", function (g) {
    var dims = ["Helpfulness", "Correctness", "Coherence", "Complexity", "Verbosity"];
    var coef = ["0.8×", "0.6×", "0×", "0×", "−0.2×"];
    var cols = [C.teal, C.teal, C.dim, C.dim, C.red];
    var nodes = [];
    for (var i = 0; i < 5; i++) {
      var x = 70 + i * 172;
      nodes = nodes.concat(box(g, x, 150, 152, 46, dims[i], C.line, 13.5));
      nodes.push(TX(g, x + 76, 236, coef[i], { "font-size": 20, "font-weight": 800, fill: cols[i], "text-anchor": "middle", opacity: 0 }));
      nodes = nodes.concat(arrow(g, x + 76, 252, x + 76, 296, C.dim));
      nodes = nodes.concat(box(g, x + 8, 300, 136, 46, "r′ objective", cols[i], 13));
    }
    nodes.push(TX(g, 480, 396, "R  =  Σ  g · r′     (one weighted sum)", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    var note = TX(g, 480, 448, "The gate sees only f(prompt), which the forward pass already computes — scalarization is free", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    nodes.push(note);
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.2, 0, 1));
      }
    };
  });

  // ---- Scene 6: RewardBench headline ----
  step("RewardBench: 8B nearly matches a 340B model", "Table 1 · overall weighted score", function (g) {
    var data = [
      ["Nemotron-4 340B RM", 89.3, C.blue],
      ["ArmoRM+MoE 8B", 89.0, C.teal],
      ["HelpSteer2 70B", 86.3, C.line],
      ["GPT-4 Turbo judge", 84.2, C.line],
      ["Bradley-Terry 8B", 83.6, C.dim]
    ];
    var bars = [], labs = [], nodes = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      var b = bar(g, 130 + i * 150, 380, 74, d[2], d[1], 100, 230, d[1].toFixed(1));
      bars.push(b);
      labs.push(TX(g, 167 + i * 150, 408, d[0], { "font-size": 13, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0, "font-weight": i === 1 ? 700 : 400 }));
    }
    var note = TX(g, 480, 150, "89.0 vs 89.3 for the 340B RM — and above every GPT-4-as-judge baseline", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    nodes.push(note);
    return {
      update: function (e) {
        show(nodes, clamp(e * 2.2, 0, 1));
        show(labs, clamp(e * 2.2 - 0.3, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          show([bars[j].rect, bars[j].val], clamp(e * 2.2 - 0.2, 0, 1));
          bars[j].set(clamp(e * 1.8 - 0.3 - j * 0.1, 0, 1));
        }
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
    TX(svg, 40, 54, "ArmoRM: Multi-Objective Reward Modeling + MoE Gate", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "19 interpretable ratings + a prompt-conditioned gate → one scalar reward · Findings of EMNLP 2024", { "font-size": 17, fill: C.sub });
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