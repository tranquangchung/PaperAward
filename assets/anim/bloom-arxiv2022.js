/* BLOOM: A 176B-Parameter Open-Access Multilingual Language Model
   BigScience Workshop - arXiv 2211.05100 - 7 scenes.
   All numbers from the paper: Sec 3-4, Figs 2-3, 5-7, 9, 11, 13, Tables 3, 4, 6, 9. */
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
  step("ROOTS pools 498 datasets into 1.61 TB: 46 natural + 13 programming languages, ~341B tokens.",
    "Sources: Fig 2-3, Sec 3.1. Sourcing: crowdsourced collections + pseudo-crawl + GitHub code; processing: dedup + PII removal.",
    function (g) {
      heading(g, "One open corpus: ROOTS");
      var bars = [];
      bars.push(hbar(g, 60, 170, 350, 26, C.teal, "Indo-European + Sino-Tibetan", "1321.89 GB"));
      bars.push(hbar(g, 60, 240, 350, 26, C.blue, "Indonesian", "18 GB"));
      bars.push(hbar(g, 60, 310, 350, 26, C.orange, "Niger-Congo subset", "0.4 GB"));
      card(g, 560, 150, 340, 210, C.teal, "The corpus", [
        "498 Hugging Face datasets",
        "1.61 terabytes of text",
        "46 natural languages",
        "13 programming languages",
        "~341B tokens available"
      ]);
      card(g, 560, 380, 340, 96, C.blue, "Trained on", [
        "366B tokens (Table 3)",
        "+25B repeated-data tokens"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          bars[0].set(e, tt > 0.4);
          bars[1].set(e * 0.0136, tt > 0.6);
          bars[2].set(Math.max(e * 0.0003, 0.004), tt > 0.8);
        }
      };
    });

  step("Decoder-only Transformer: 70 layers, 112 heads, ALiBi replaces learned positions.",
    "Sources: Fig 5, Table 3, Sec 3.2.3. Embedding LayerNorm added for fp16 stability.",
    function (g) {
      heading(g, "Architecture: ×70 decoder blocks + ALiBi");
      card(g, 50, 150, 300, 250, C.teal, "BLOOM-176B", [
        "176,247M parameters",
        "70 layers · hidden 14336",
        "112 attention heads",
        "vocab 250,680 (+200 reserved)",
        "sequence length 2048",
        "GELU · tied embeddings",
        "bfloat16 mixed precision"
      ]);
      TX(g, 400, 175, "M(i,j) = −m_h · (i − j)", { "font-size": 17, fill: C.ink, "font-weight": 600 });
      TX(g, 400, 200, "m_h = 2^(−8h/n),  n = 112 heads", { "font-size": 15, fill: C.sub });
      var cells = [];
      function mask(x0, y0, steep, label) {
        TX(g, x0, y0 - 10, label, { "font-size": 14, fill: C.sub });
        for (var i = 0; i < 5; i++) {
          for (var j = 0; j <= i; j++) {
            var d = i - j;
            var op = steep ? Math.max(0.15, 1 - d * 0.22) : 0.85;
            cells.push({ n: S("rect", { x: x0 + j * 34, y: y0 + i * 30, width: 30, height: 26, rx: 4, fill: C.blue, opacity: 0 }, g), op: op });
          }
        }
      }
      mask(410, 240, true, "head 1 — steep decay");
      mask(640, 240, false, "head 112 — near-uniform");
      TX(g, 400, 425, "Fixed penalty per step of distance:", { "font-size": 14, fill: C.dim });
      TX(g, 400, 448, "nearby tokens win; no position is learned.", { "font-size": 14, fill: C.dim });
      return {
        update: function (tt) {
          var k = tt * cells.length;
          for (var i = 0; i < cells.length; i++) {
            cells[i].n.setAttribute("opacity", i < k ? cells[i].op : 0);
          }
        }
      };
    });

  step("384 A100s act as one model: DP 8 × TP 4 × PP 12; one replica spans 48 GPUs.",
    "Sources: Fig 6, Sec 3.3-3.4. Jean Zay (IDRIS/CNRS): 48 nodes × 8 A100-80GB + 4 spares; Megatron-DeepSpeed + ZeRO-1.",
    function (g) {
      heading(g, "3D parallelism on 384 GPUs");
      var nodes = [];
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 8; c++) {
          nodes.push(S("rect", { x: 60 + c * 52, y: 160 + r * 46, width: 44, height: 36, rx: 5, fill: "#141a22", stroke: C.line, "stroke-width": 1.5, opacity: 0.25 }, g));
        }
      }
      TX(g, 60, 460, "48 nodes × 8 A100-80GB — lit nodes = replicas in flight", { "font-size": 14, fill: C.dim });
      card(g, 520, 150, 390, 150, C.blue, "One replica = 48 GPUs", [
        "tensor parallel 4 (within node)",
        "pipeline parallel 12 layer groups",
        "data parallel 8 replicas",
        "ZeRO-1: shard optimizer states only"
      ]);
      card(g, 520, 320, 390, 156, C.teal, "Throughput & cost", [
        "156 of 312 TFLOPs peak per GPU",
        "1,082,990 compute-hours",
        "~3.5 months wall-clock",
        "checkpoints every 3 hours"
      ]);
      return {
        update: function (tt) {
          var k = tt * nodes.length;
          for (var i = 0; i < nodes.length; i++) {
            nodes[i].setAttribute("opacity", i < k ? 1 : 0.25);
            nodes[i].setAttribute("stroke", i < k ? C.teal : C.line);
          }
        }
      };
    });

  step("float16 diverged irreversibly at 104B; bfloat16 mixed precision held the 176B run.",
    "Sources: Sec 3.2.3, 3.4. One loss spike only; fp32 gradient accumulation and softmax; fused kernels for LayerNorm/softmax/GeLU.",
    function (g) {
      heading(g, "Precision: the run that did not diverge");
      function curve(x0, y0, w, h, col, diverge) {
        S("rect", { x: x0, y: y0, width: w, height: h, rx: 8, fill: "none", stroke: C.line }, g);
        var pts = [];
        for (var i = 0; i <= 40; i++) {
          var t = i / 40;
          var y;
          if (diverge) {
            y = t < 0.55 ? t * 0.55 : 0.55 + (t - 0.55) * 3.2;
          } else {
            y = 0.55 - 0.4 * Math.sqrt(t) + (Math.abs(t - 0.6) < 0.05 ? 0.28 * (1 - Math.abs(t - 0.6) / 0.05) : 0);
          }
          pts.push((x0 + 8 + t * (w - 16)) + "," + (y0 + h - 8 - clamp(y, 0, 1) * (h - 16)));
        }
        var pl = S("polyline", { points: "", fill: "none", stroke: col, "stroke-width": 2.5 }, g);
        return { pl: pl, pts: pts };
      }
      var c1 = curve(60, 150, 400, 110, C.red, true);
      TX(g, 60, 140, "104B pilot — float16 on V100: divergence", { "font-size": 14, fill: C.red });
      var c2 = curve(60, 320, 400, 110, C.teal, false);
      TX(g, 60, 310, "176B final — bfloat16: one spike, recovered", { "font-size": 14, fill: C.teal });
      card(g, 500, 150, 410, 150, C.sub, "Reliability log", [
        "1–2 GPU failures per week (spares auto-failover)",
        "PyTorch dataloader deadlock + disk: 5–10h down",
        "exactly one loss spike, model recovered"
      ]);
      card(g, 500, 320, 410, 110, C.blue, "Stability choices", [
        "bfloat16 + fp32 accum & softmax",
        "extra LayerNorm after embeddings"
      ]);
      return {
        update: function (tt) {
          var k1 = Math.floor(tt * c1.pts.length);
          c1.pl.setAttribute("points", c1.pts.slice(0, Math.max(2, k1)).join(" "));
          var k2 = Math.floor(tt * c2.pts.length);
          c2.pl.setAttribute("points", c2.pts.slice(0, Math.max(2, k2)).join(" "));
        }
      };
    });

  step("With the right prompt, 1-shot WMT'14 reaches 34.22 BLEU en→fr — still under supervised M2M-100.",
    "Sources: Table 6, Fig 7, Sec 4.2-4.3. Prompts from promptsource; failure modes: over-generation, wrong language.",
    function (g) {
      heading(g, "Evaluation: prompts, not finetuning");
      var sc = 45;
      var bars = [];
      bars.push(hbar(g, 60, 180, 400, 26, C.dim, "BLOOM-176B, 0-shot en→fr", "21.96"));
      bars.push(hbar(g, 60, 250, 400, 26, C.teal, "BLOOM-176B, 1-shot en→fr", "34.22"));
      bars.push(hbar(g, 60, 320, 400, 26, C.blue, "M2M-100 (supervised)", "43.8"));
      TX(g, 60, 380, "fr→en: 26.79 (0-shot) → 35.42 (1-shot) BLEU", { "font-size": 14, fill: C.sub });
      card(g, 520, 160, 390, 200, C.teal, "SuperGLUE one-shot", [
        "ahead of OPT-175B: Ax-b, CB, WSC, WiC",
        "matches OPT on the rest",
        "above chance: BoolQ, CB",
        "multilinguality did not cost English"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          bars[0].set(e * 21.96 / sc, tt > 0.35);
          bars[1].set(e * 34.22 / sc, tt > 0.6);
          bars[2].set(e * 43.8 / sc, tt > 0.85);
        }
      };
    });

  step("HumanEval pass@1: 15.52% — behind code-finetuned Codex, ahead of GPT-NeoX-20B; xP3 finetuning lifts zero-shot.",
    "Sources: Table 9, Fig 11, Sec 4.5, 4.7. xP3: 83 datasets, 46 languages, 16 tasks, 13B tokens at LR 2e-5.",
    function (g) {
      heading(g, "Code gap, finetuning lift");
      var sc = 30;
      var bars = [];
      bars.push(hbar(g, 60, 180, 320, 24, C.teal, "BLOOM-176B", "15.52%"));
      bars.push(hbar(g, 60, 236, 320, 24, C.blue, "GPT-NeoX-20B", "15.4%"));
      bars.push(hbar(g, 60, 292, 320, 24, C.orange, "Codex-2.5B", "21.36%"));
      bars.push(hbar(g, 60, 348, 320, 24, C.red, "Codex-12B", "28.81%"));
      TX(g, 60, 410, "HumanEval pass@1 (Table 9)", { "font-size": 14, fill: C.dim });
      card(g, 500, 160, 410, 230, C.teal, "BLOOMZ = BLOOM + xP3", [
        "83 datasets · 46 languages · 16 tasks",
        "13B tokens, LR 2e-5, wd 1e-4",
        "plateau after 1–6B finetuning tokens",
        "pretrained BLOOM ≈ random baselines",
        "(33% XNLI, 50% XWinograd)",
        "BLOOMZ far above — and above T0"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          var vals = [15.52, 15.4, 21.36, 28.81];
          for (var i = 0; i < 4; i++) {
            var f = clamp(e * 1.4 - i * 0.12, 0, 1);
            bars[i].set(f * vals[i] / sc, f > 0.9);
          }
        }
      };
    });

  step("Headline: a fully-open 176B multilingual model at 25 t CO2eq — 20× cleaner than GPT-3's training bill.",
    "Sources: Table 4, Sec 3.4.4. France grid 57 vs 231 gCO2eq/kWh; total BigScience footprint ~81 t incl. idle + manufacturing.",
    function (g) {
      heading(g, "Headline: open, and measurably cheaper");
      var sc = 520;
      var bars = [];
      bars.push(hbar(g, 60, 170, 420, 26, C.red, "GPT-3 175B — 1,287 MWh", "502 t"));
      bars.push(hbar(g, 60, 236, 420, 26, C.orange, "Gopher 280B — 1,066 MWh", "352 t"));
      bars.push(hbar(g, 60, 302, 420, 26, C.blue, "OPT 175B — 324 MWh", "70 t"));
      bars.push(hbar(g, 60, 368, 420, 26, C.teal, "BLOOM 176B — 433 MWh", "25 t"));
      TX(g, 60, 430, "Training CO2eq (Table 4); MWh in labels", { "font-size": 14, fill: C.dim });
      card(g, 540, 170, 370, 190, C.teal, "What 'open' included", [
        "weights + tokenizer + code",
        "ROOTS corpus + sourcing logs",
        "training chronicles of failures",
        "evaluation prompts (promptsource)"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          var vals = [502, 352, 70, 25];
          for (var i = 0; i < 4; i++) {
            var f = clamp(e * 1.5 - i * 0.15, 0, 1);
            bars[i].set(f * vals[i] / sc, f > 0.9);
          }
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
    TX(svg, 40, 54, "BLOOM: The 176B Open Multilingual Model", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "BigScience Workshop, arXiv 2022 — 59 languages, 384 A100s, bfloat16, and a published carbon bill.",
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