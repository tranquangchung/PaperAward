/* LlamaFactory: Unified Efficient Fine-Tuning of 100+ Language Models (ACL 2024)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/llamafactory-acl2024.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via update(f) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* ============ scene 1 — the problem: methods x pipelines ============ */
  step("Fine-tuning in 2024 meant choosing one of many efficient methods (LoRA, QLoRA, GaLore, freeze) AND one of many pipelines (Pre-train, SFT, RLHF, DPO) - and every pair had its own codebase.",
    "n methods x m pipelines = n x m custom scripts. LlamaFactory's bet: make methods and pipelines independent.",
    function (g) {
      heading(g, "The combinatorial problem before LlamaFactory");
      var methods = ["LoRA", "QLoRA", "DoRA / PiSSA", "GaLore / BAdam", "freeze-tuning"];
      var pipes = ["Pre-train", "SFT", "RLHF", "DPO"];
      var mx = 545, py = 190, cw = 150, ch = 30, gap = 44;
      TX(g, 215, py - 16, "efficient methods", { "font-size": 14, fill: C.blue, "text-anchor": "end" });
      var cells = [];
      var i, j;
      for (i = 0; i < methods.length; i++) {
        TX(g, 215, py + i * gap + ch / 2 + 5, methods[i],
          { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        for (j = 0; j < pipes.length; j++) {
          var cell = S("g", null, g);
          var cx = mx + (j - 1.5) * (cw + 10);
          S("rect", { x: cx - cw / 2 + 8, y: py + i * gap, width: cw - 16, height: ch, rx: 6,
            fill: "none", stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, cell);
          TX(cell, cx, py + i * gap + ch / 2 + 5, "own script", { "font-size": 12,
            fill: C.red, "text-anchor": "middle" });
          cells.push({ el: cell, t: 0.25 + 0.09 * (i * 4 + j) / 20 });
        }
      }
      for (j = 0; j < pipes.length; j++) {
        TX(g, mx + (j - 1.5) * (cw + 10), py - 16, pipes[j],
          { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      }
      var eq = TX(g, 480, 462, "20 combinations = 20 codebases to maintain",
        { "font-size": 18, "font-weight": "700", fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < cells.length; k++) cells[k].el.setAttribute("opacity", seg(t, cells[k].t, cells[k].t + 0.12));
          eq.setAttribute("opacity", seg(t, 0.75, 0.9));
        }
      };
    });

  /* ============ scene 2 — architecture ============ */
  step("LlamaFactory splits fine-tuning into three swappable modules. The Model Loader handles the model, the Data Worker standardizes data, and the Trainer composes any method with any pipeline; LlamaBoard sits on top as a codeless UI.",
    "Methods replace default Trainer components; data arrives in one schema. n + m instead of n x m.",
    function (g) {
      heading(g, "Three modules, one config");
      /* LlamaBoard */
      var lb = panel(g, 250, 140, 460, 56, "", C.orange);
      TX(lb, 480, 174, "LlamaBoard - configure codelessly, monitor live",
        { "font-size": 16, "font-weight": "700", fill: C.orange, "text-anchor": "middle" });

      /* Trainer */
      var tr = panel(g, 170, 212, 620, 116, "Trainer", C.blue);
      chip(tr, 320, 256, 130, 30, "LoRA / PiSSA", C.teal, 13);
      chip(tr, 320, 290, 130, 30, "GaLore / BAdam", C.teal, 13);
      TX(tr, 480, 283, "+", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
      chip(tr, 640, 256, 120, 30, "SFT / Pre-train", C.blue, 13);
      chip(tr, 640, 290, 120, 30, "RLHF / DPO", C.blue, 13);

      /* Model Loader + Data Worker */
      var ml = panel(g, 120, 352, 330, 80, "Model Loader", C.teal);
      TX(ml, 285, 414, "registry -> load -> quantize -> adapters", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var dw = panel(g, 510, 352, 330, 80, "Data Worker", C.teal);
      TX(dw, 675, 414, "any format -> one standard schema", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      /* inputs */
      var mIn = chip(g, 285, 452, 200, 30, "Pre-trained LLM (100+)", C.sub, 13);
      var dIn = chip(g, 675, 452, 200, 30, "Datasets (alpaca, ...)", C.sub, 13);

      var a1 = arrow(g, 285, 448, 285, 436, C.dim);
      var a2 = arrow(g, 675, 448, 675, 436, C.dim);
      var a3 = arrow(g, 285, 350, 300, 332, C.dim);
      var a4 = arrow(g, 675, 350, 660, 332, C.dim);
      var a5 = arrow(g, 430, 210, 430, 200, C.dim);
      var a6 = arrow(g, 530, 200, 530, 210, C.dim, "5 5");

      var flow = [mIn, dIn, ml, dw, tr, lb];
      var arrows = [a1, a2, a3, a4, a5, a6];
      return {
        update: function (t) {
          var order = [0, 2, 3, 1, 4, 5];
          for (var k = 0; k < flow.length; k++) {
            flow[k].setAttribute("opacity", seg(t, 0.05 + 0.1 * order[k], 0.18 + 0.1 * order[k]));
          }
          for (var q = 0; q < arrows.length; q++) {
            arrows[q].setAttribute("opacity", seg(t, 0.5 + 0.07 * q, 0.62 + 0.07 * q));
          }
        }
      };
    });

  /* ============ scene 3 — one config through the pipeline ============ */
  step("The user story: pick a model in the registry, quantize it, attach LoRA adapters, feed a standardized dataset, and launch - every stage is one key in a YAML file or one field in the LlamaBoard form.",
    "Seven steps from model name to monitored fine-tune; the Trainer swaps in your method by replacing default components.",
    function (g) {
      heading(g, "One config, seven steps");
      var rows = [
        ["1", "registry lookup", "Llama2-7B known architecture", C.blue],
        ["2", "load + patch", "Auto-classes, RoPE scale, bf16", C.blue],
        ["3", "quantize + adapters", "4-bit NF4 + LoRA adapters", C.teal],
        ["4", "data align", "ShareGPT json -> one schema", C.teal],
        ["5", "method + approach", "LoRA replaces default components", C.orange],
        ["6", "train loop", "checkpointing + flash attention + Unsloth", C.orange],
        ["7", "monitor", "LlamaBoard live loss -> eval, merge, deploy", C.teal]
      ];
      var y0 = 150, rh = 46;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var row = S("g", null, g);
        S("circle", { cx: 130, cy: y0 + i * rh + 14, r: 13, fill: "none",
          stroke: rows[i][3], "stroke-width": 1.6 }, row);
        TX(row, 130, y0 + i * rh + 19, rows[i][0], { "font-size": 14, fill: rows[i][3],
          "text-anchor": "middle", "font-weight": "700" });
        TX(row, 160, y0 + i * rh + 19, rows[i][1], { "font-size": 16, "font-weight": "700", fill: C.ink });
        TX(row, 400, y0 + i * rh + 19, rows[i][2], { "font-size": 14, fill: C.sub });
        bars.push({ el: row, t: 0.06 + 0.1 * i });
      }
      var yaml = S("g", null, g);
      S("rect", { x: 640, y: 150, width: 270, height: 220, rx: 10, fill: "#131a22",
        stroke: C.line, "stroke-width": 1.4 }, yaml);
      var lines = ["model_name: Llama-2-7B", "quantization_bit: 4", "finetuning_type: lora", "lora_rank: 128", "dataset: identity", "stage: sft", "bf16: true"];
      for (var k = 0; k < lines.length; k++) {
        TX(yaml, 660, 182 + k * 26, lines[k], { "font-size": 14, fill: k % 2 ? C.sub : C.teal,
          "font-family": "ui-monospace, monospace" });
      }
      arrow(g, 615, 260, 636, 260, C.dim, "4 4");
      TX(g, 480, 470, "config in -> tuned model out (adapters merge back for inference)",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = seg(t, bars[k].t, bars[k].t + 0.1);
            bars[k].el.setAttribute("opacity", f);
            bars[k].el.setAttribute("transform", "translate(" + (1 - f) * -14 + ",0)");
          }
          yaml.setAttribute("opacity", seg(t, 0.78, 0.94));
        }
      };
    });

  /* ============ scene 4 — memory bars from Table 4 ============ */
  step("What the framework buys, in bytes. On one A100 40GB, training-recorded memory for Llama2-7B: full fine-tuning needs 6.74 GB, while QLoRA needs just 0.32 GB - a 21x reduction within 0.35 perplexity.",
    "Table 4: QLoRA lowest memory, LoRA fastest (16.3 tok/s), FT best PPL; at 13B only QLoRA/LoRA/GaLore fit.",
    function (g) {
      heading(g, "Llama2-7B on one A100 40GB (Table 4)");
      var data = [
        ["Full-tuning", 6.74, "38.7 tok/s - PPL 5.56", C.red],
        ["GaLore", 6.74, "15.4 tok/s - PPL 5.88", C.orange],
        ["Freeze", 0.61, "15.7 tok/s - PPL 6.59", C.blue],
        ["LoRA", 0.32, "16.3 tok/s - PPL 5.81", C.teal],
        ["QLoRA", 0.32, "7.5 tok/s - PPL 5.91", C.teal]
      ];
      var x = 220, wFull = 540, y0 = 165, rh = 60;
      var maxV = 6.74;
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        TX(g, x - 14, y0 + i * rh + 20, data[i][0], { "font-size": 16, "font-weight": "700",
          fill: C.ink, "text-anchor": "end" });
        var b = hbar(g, x, y0 + i * rh, wFull * (data[i][1] / maxV), 26, data[i][3]);
        var lab = TX(g, x + wFull * (data[i][1] / maxV) + 12, y0 + i * rh + 19,
          data[i][1].toFixed(2) + " GB", { "font-size": 15, "font-weight": "700", fill: data[i][3] });
        var sub = TX(g, x + 6, y0 + i * rh + 45, data[i][2], { "font-size": 12.5, fill: C.dim });
        bars.push({ b: b, lab: lab, sub: sub, t: 0.1 + 0.13 * i });
      }
      S("line", { x1: x, y1: y0 - 8, x2: x, y2: y0 + 5 * rh - 18, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 480, 466, "18 bytes/param in mixed precision -> as low as 0.6 bytes/param with 4-bit + adapters",
        { "font-size": 16, "font-weight": "600", fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = seg(t, bars[k].t, bars[k].t + 0.14);
            bars[k].b.set(f);
            bars[k].lab.setAttribute("opacity", f);
            bars[k].sub.setAttribute("opacity", seg(t, bars[k].t + 0.08, bars[k].t + 0.18));
          }
          note.setAttribute("opacity", seg(t, 0.82, 0.95));
        }
      };
    });

  /* ============ scene 5 — quality holds: Table 5 ============ */
  step("Does efficiency cost quality? Averaged ROUGE on three summarization tasks (Table 5): for most of the eight models, LoRA beats or matches full fine-tuning - Mistral-7B reaches 25.0 vs 21.9.",
    "LoRA/QLoRA give the best averaged ROUGE in most model-task cells - the cheap path is also the winning path.",
    function (g) {
      heading(g, "Averaged ROUGE: baseline vs FT vs LoRA (Table 5, selected models)");
      var models = [
        ["Mistral-7B", 12.69, 21.91, 24.96],
        ["Llama3-8B", 11.08, 23.28, 25.18],
        ["Yi-6B", 16.14, 23.06, 24.22],
        ["Qwen2-7B", 16.37, 23.32, 24.39]
      ];
      var x = 190, wFull = 580, y0 = 160, rh = 78, maxV = 30;
      var legend = [["Baseline", C.dim], ["Full-tuning (FT)", C.blue], ["LoRA", C.teal]];
      for (var l = 0; l < legend.length; l++) {
        S("rect", { x: 280 + l * 170, y: 130, width: 14, height: 14, rx: 3, fill: legend[l][1] }, g);
        TX(g, 302 + l * 170, 142, legend[l][0], { "font-size": 13, fill: C.sub });
      }
      var bars = [];
      for (var i = 0; i < models.length; i++) {
        TX(g, x - 14, y0 + i * rh + 34, models[i][0], { "font-size": 16, "font-weight": "700",
          fill: C.ink, "text-anchor": "end" });
        var vals = [models[i][1], models[i][2], models[i][3]];
        var cols = [C.dim, C.blue, C.teal];
        var rowBars = [];
        for (var j = 0; j < 3; j++) {
          var b = hbar(g, x, y0 + i * rh + j * 22, wFull * (vals[j] / maxV), 16, cols[j]);
          var lab = TX(g, x + wFull * (vals[j] / maxV) + 10, y0 + i * rh + j * 22 + 13,
            vals[j].toFixed(1), { "font-size": 12.5, "font-weight": "700", fill: cols[j] });
          rowBars.push({ b: b, lab: lab, t: 0.08 + 0.06 * i + 0.03 * j });
        }
        bars.push(rowBars);
      }
      S("line", { x1: x, y1: y0 - 8, x2: x, y2: y0 + 4 * rh - 24, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 480, 472, "2,000 train / 1,000 test examples per task; averaged over ROUGE-1, ROUGE-2, ROUGE-L",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            for (var j = 0; j < bars[i].length; j++) {
              var f = seg(t, bars[i][j].t, bars[i][j].t + 0.12);
              bars[i][j].b.set(f);
              bars[i][j].lab.setAttribute("opacity", f);
            }
          }
          note.setAttribute("opacity", seg(t, 0.85, 0.97));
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "LlamaFactory", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zheng et al., ACL 2024 - one config fine-tunes 100+ LLMs via swappable modules.",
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
