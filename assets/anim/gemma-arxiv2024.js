(function () {
  var C = {bg:"#0e1217",panel:"#16202b",ink:"#eef3f8",sub:"#9aa8b6",dim:"#66737f",line:"#27313d",teal:"#2dd4a7",red:"#f4587a",orange:"#f5a623",blue:"#5aa7f0",purple:"#c084fc",grey:"#3d4956"};
  var DUR = 2600, HOLD = 500;
  function S(tag, attrs, parent) { var el = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var el = S("text", a, parent); el.textContent = str; return el; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // Scene 1: two model cards, Table 1 config
  step("Two sizes, one recipe: Gemma 2B and 7B", "Table 1 — model configuration", function (g) {
    var cards = [];
    [[300, "Gemma 2B", C.blue, [["Layers", "18"], ["d_model", "2048"], ["FFN hidden", "32,768"], ["Attention heads", "8"], ["KV heads", "1"], ["Context", "8,192 tokens"]]],
      [660, "Gemma 7B", C.teal, [["Layers", "28"], ["d_model", "3072"], ["FFN hidden", "49,152"], ["Attention heads", "16"], ["KV heads", "16"], ["Context", "8,192 tokens"]]]
    ].forEach(function (spec) {
      var x = spec[0], name = spec[1], col = spec[2], rows = spec[3];
      var card = S("rect", {x: x - 130, y: 120, width: 260, height: 320, rx: 10, fill: C.panel, stroke: col, "stroke-width": 1.5}, g);
      var ttl = TX(g, x, 155, name, {fill: col, "font-size": 22, "font-weight": "bold", "text-anchor": "middle"});
      cards.push(card, ttl);
      rows.forEach(function (r, i) {
        var y = 195 + i * 38;
        var lbl = TX(g, x - 110, y, r[0], {fill: C.sub, "font-size": 15});
        var val = TX(g, x + 110, y, r[1], {fill: C.ink, "font-size": 15, "font-weight": "bold", "text-anchor": "end"});
        var ln = S("line", {x1: x - 110, y1: y + 8, x2: x + 110, y2: y + 8, stroke: C.line}, g);
        cards.push(lbl, val, ln);
      });
    });
    var foot1 = TX(g, 480, 470, "Both: vocab 256,128 · head size 256 · shared input/output embeddings", {fill: C.dim, "font-size": 14, "text-anchor": "middle"});
    cards.push(foot1);
    return { update: function (t) {
      var p = seg(t, 0.05, 0.9);
      var vis = Math.floor(p * cards.length);
      cards.forEach(function (el, i) { el.setAttribute("opacity", i < vis ? 1 : 0); });
    } };
  });

  // Scene 2: architecture stack of one decoder layer
  step("Cheap refinements inside every layer", "Transformer decoder layer — Gemma changes marked", function (g) {
    var bx = 300, bw = 360;
    var blocks = [
      ["Shared input embedding", C.grey],
      ["RMSNorm (sublayer input)", C.blue],
      ["Multi-query attention + RoPE", C.teal],
      ["RMSNorm (sublayer input)", C.blue],
      ["GeGLU feed-forward", C.purple]
    ];
    var els = [];
    blocks.forEach(function (b, i) {
      var y = 430 - i * 66;
      var r = S("rect", {x: bx, y: y, width: bw, height: 46, rx: 8, fill: C.panel, stroke: b[1], "stroke-width": 1.5}, g);
      var tx = TX(g, bx + bw / 2, y + 29, b[0], {fill: C.ink, "font-size": 17, "text-anchor": "middle", "font-weight": i === 2 || i === 4 ? "bold" : "normal"});
      var ar = S("path", {d: "M" + (bx + bw / 2) + " " + (y - 18) + " L" + (bx + bw / 2) + " " + (y - 4), stroke: C.dim, fill: "none", "marker-end": "url(#arr)"}, g);
      els.push(r, tx, ar);
    });
    var notes = [
      [700, 205, "Gemma 2B: only 1 KV head\n→ far smaller KV cache", C.teal],
      [700, 290, "RoPE in every layer;\nGemma keeps MHA at 7B", C.blue],
      [90, 290, "GeGLU replaces\nstandard ReLU MLP", C.purple]
    ];
    notes.forEach(function (n) {
      var lines = n[2].split("\n");
      var r = S("rect", {x: n[0] - 8, y: n[1] - 24, width: 240, height: 52, rx: 8, fill: "none", stroke: n[3], "stroke-width": 1, "stroke-dasharray": "4 3"}, g);
      var t1 = TX(g, n[0] + 112, n[1] - 4, lines[0], {fill: n[3], "font-size": 14, "text-anchor": "middle"});
      var t2 = TX(g, n[0] + 112, n[1] + 16, lines[1], {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
      els.push(r, t1, t2);
    });
    return { update: function (t) {
      els.forEach(function (el, i) { el.setAttribute("opacity", t > (i / els.length) * 0.9 ? 1 : 0); });
    } };
  });

  // Scene 3: training pipeline
  step("Up to 6T tokens on TPUv5e pods", "Pretraining → SFT → RLHF pipeline", function (g) {
    var stages = [
      ["Web + math + code", "filter & stage\nmixture", C.blue],
      ["Pretrain 2B", "2 pods · 512 chips\n3T tokens", C.teal],
      ["Pretrain 7B", "16 pods · 4,096 chips\n6T tokens", C.teal],
      ["SFT", "judge-selected\ninstruction data", C.orange],
      ["RLHF", "single reward model\nfor all sizes", C.purple]
    ];
    var els = [];
    stages.forEach(function (s, i) {
      var x = 60 + i * 185;
      var r = S("rect", {x: x, y: 190, width: 160, height: 110, rx: 10, fill: C.panel, stroke: s[2], "stroke-width": 1.5}, g);
      var t = TX(g, x + 80, 228, s[0], {fill: s[2], "font-size": 16, "font-weight": "bold", "text-anchor": "middle"});
      var lines = s[1].split("\n");
      var d = TX(g, x + 80, 258, lines[0], {fill: C.sub, "font-size": 12.5, "text-anchor": "middle"});
      var d2 = TX(g, x + 80, 276, lines[1] || "", {fill: C.sub, "font-size": 12.5, "text-anchor": "middle"});
      els.push(r, t, d, d2);
      if (i < 4) els.push(S("path", {d: "M" + (x + 160) + " 245 L" + (x + 185) + " 245", stroke: C.dim, fill: "none", "marker-end": "url(#arr)"}, g));
    });
    var f1 = TX(g, 480, 350, "Sharded: ZeRO-3-style model+data sharding across pods", {fill: C.ink, "font-size": 16, "text-anchor": "middle"});
    var f2 = TX(g, 480, 385, "Jax · Pathways · GSPMD · MegaScale XLA compiler", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
    var f3 = TX(g, 480, 435, "≈131 tCO₂eq total emissions for both models", {fill: C.dim, "font-size": 14, "text-anchor": "middle"});
    els.push(f1, f2, f3);
    return { update: function (t) {
      els.forEach(function (el, i) { el.setAttribute("opacity", t > (i / els.length) * 0.9 ? 1 : 0); });
    } };
  });

  // Scene 4: math + coding bars (Table 6)
  step("The gap is widest in math and coding", "Table 6 excerpt — pass rates / maj@1 (%)", function (g) {
    var data = [
      ["GSM8K (maj@1)", [["LLaMA-2 7B", 14.6, C.grey], ["LLaMA-2 13B", 28.7, C.grey], ["Mistral 7B", 35.4, C.orange], ["Gemma 7B", 46.4, C.teal]]],
      ["MATH (4-shot)", [["LLaMA-2 7B", 2.5, C.grey], ["LLaMA-2 13B", 3.9, C.grey], ["Mistral 7B", 12.7, C.orange], ["Gemma 7B", 24.3, C.teal]]]
    ];
    var els = [];
    var bars = [];
    data.forEach(function (grp, gi) {
      var y0 = 145 + gi * 163;
      var gl = TX(g, 60, y0 - 18, grp[0], {fill: C.ink, "font-size": 16, "font-weight": "bold"});
      els.push(gl);
      grp[1].forEach(function (b, i) {
        var y = y0 + i * 34;
        var w = (b[1] / 50) * 560;
        var lbl = TX(g, 245, y + 18, b[0], {fill: b[2] === C.teal ? C.ink : C.sub, "font-size": 14, "text-anchor": "end", "font-weight": b[2] === C.teal ? "bold" : "normal"});
        var bar = S("rect", {x: 255, y: y + 4, width: 0, height: 20, rx: 4, fill: b[2]}, g);
        var val = TX(g, 260, y + 19, String(b[1]), {fill: C.ink, "font-size": 14, "font-weight": "bold"});
        els.push(lbl, bar, val);
        bars.push([bar, val, w, b[1]]);
      });
    });
    var note = TX(g, 480, 470, "HumanEval (pass@1): Gemma 7B 32.3 vs Mistral 26.2 vs LLaMA-2 13B 18.3", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
    els.push(note);
    return { update: function (t) {
      els.forEach(function (el, i) { el.setAttribute("opacity", t > (i / els.length) * 0.8 ? 1 : 0); });
      bars.forEach(function (b, i) {
        var p = seg(t, 0.2 + i * 0.05, 0.65 + i * 0.05);
        b[0].setAttribute("width", b[2] * p);
        b[1].setAttribute("x", 260 + b[2] * p + 6);
        b[1].setAttribute("opacity", p > 0.15 ? 1 : 0);
      });
    } };
  });

  // Scene 5: headline — 18-task average + human win rates
  step("Headline: beats same-sized open models overall", "Table 6 average over 18 academic tasks; Tables 5 & 7 win rates", function (g) {
    var data = [["Gemma 7B", 56.9, C.teal], ["Mistral 7B", 54.5, C.orange], ["LLaMA-2 13B", 52.4, C.grey], ["LLaMA-2 7B", 46.9, C.grey]];
    var els = [];
    var bars = [];
    data.forEach(function (b, i) {
      var y = 165 + i * 62;
      var w = ((b[1] - 40) / 20) * 480;
      var lbl = TX(g, 240, y + 26, b[0], {fill: b[2] === C.teal ? C.ink : C.sub, "font-size": 16, "text-anchor": "end", "font-weight": b[2] === C.teal ? "bold" : "normal"});
      var bar = S("rect", {x: 250, y: y + 8, width: 0, height: 28, rx: 5, fill: b[2]}, g);
      var val = TX(g, 255, y + 28, String(b[1]), {fill: C.ink, "font-size": 16, "font-weight": "bold"});
      els.push(lbl, bar, val);
      bars.push([bar, val, w, b[1]]);
    });
    var h1 = TX(g, 480, 435, "Wins on 11 of 18 tasks vs same-sized open baselines", {fill: C.ink, "font-size": 18, "font-weight": "bold", "text-anchor": "middle"});
    var h2 = TX(g, 480, 465, "Human preference vs Mistral 7B v0.2 Instruct: 61.2% instruction-following · 63.5% safety", {fill: C.sub, "font-size": 13.5, "text-anchor": "middle"});
    els.push(h1, h2);
    return { update: function (t) {
      els.forEach(function (el, i) { el.setAttribute("opacity", t > (i / els.length) * 0.7 ? 1 : 0); });
      bars.forEach(function (b, i) {
        var p = seg(t, 0.15 + i * 0.08, 0.6 + i * 0.08);
        b[0].setAttribute("width", b[2] * p);
        b[1].setAttribute("x", 256 + b[2] * p + 6);
        b[1].setAttribute("opacity", p > 0.15 ? 1 : 0);
      });
    } };
  });

  function mount(el) {
    var svg = S("svg", {viewBox: "0 0 960 540", width: "100%", role: "img"});
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "arr", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var titleTx = TX(svg, 480, 50, "Gemma: Open Models Based on Gemini Technology", {fill: C.ink, "font-size": 24, "font-weight": "bold", "text-anchor": "middle"});
    TX(svg, 480, 78, "Google DeepMind, 2024 — arXiv 2403.08295", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
    var scene = S("g", {}, svg);
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line}, svg);
    var footTx = TX(svg, 480, 522, "", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
    el.appendChild(svg);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    var bPrev = document.createElement("b"); bPrev.textContent = "‹";
    var lbl = document.createElement("span");
    var bNext = document.createElement("b"); bNext.textContent = "›";
    ctl.appendChild(bPrev); ctl.appendChild(lbl); ctl.appendChild(bNext);
    el.appendChild(ctl);
    var params = new URLSearchParams(window.location.search);
    var cur = clamp((parseInt(params.get("step"), 10) || 1) - 1, 0, STEPS.length - 1);
    var staticFrame = params.get("t") === "1";
    var raf = 0, t0 = 0, live = null;
    function render(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      scene.innerHTML = "";
      var st = STEPS[cur];
      live = st.build(scene);
      footTx.textContent = st.footer;
      lbl.textContent = (cur + 1) + " / " + STEPS.length + " · " + st.caption;
      if (staticFrame) { live.update(1); return; }
      cancelAnimationFrame(raf);
      t0 = performance.now();
      var tick = function (now) {
        var e = now - t0;
        if (e > DUR + HOLD) { render((cur + 1) % STEPS.length); return; }
        live.update(clamp(e / DUR, 0, 1));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { render(cur - 1); };
    bNext.onclick = function () { render(cur + 1); };
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) staticFrame = true;
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    render(cur);
  }
  window.PaperAnim = { mount: mount };
})();