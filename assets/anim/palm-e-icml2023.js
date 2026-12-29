// PaLM-E: an embodied multimodal language model (Driess et al., ICML 2023).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "PaLM-E: robot sensors become tokens in one LLM";
  var SUBTITLE = "Images, robot states, and 3D scene slots join text in a single multimodal sentence.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ── Scene 1 — Multimodal sentence ──────────────────────────────────────────
  step("Three modalities enter as tokens: ViT patches, state vectors, OSRT slots — mixed with text.",
    "Frozen ViT + learned affine ψ map images and 3D slots into the LLM's embedding space.",
    function (g) {
      var cards = [
        { y: 130, t: "Camera image", s: "ViT-4B patches → ψ", col: C.teal },
        { y: 255, t: "Robot state", s: "MLP encoder", col: C.blue },
        { y: 380, t: "3D depth scan", s: "OSRT slots → MLP", col: C.purple }
      ];
      var cardsG = cards.map(function (c) {
        var r = S("rect", { x: 40, y: c.y, width: 215, height: 90, rx: 10, fill: "#131a22", stroke: C.line }, g);
        var t1 = TX(g, 58, c.y + 32, c.t, { "font-size": 17, "font-weight": 700, fill: C.ink });
        var t2 = TX(g, 58, c.y + 58, c.s, { "font-size": 14, fill: c.col });
        var mid = c.y + 45;
        var a = S("path", { d: "M255," + mid + " C 295," + mid + " 300,148 326,148", stroke: c.col, "stroke-width": 2, fill: "none" }, g);
        return { r: r, t1: t1, t2: t2, a: a };
      });
      var toks = [
        { l: "OSRT×3", c: C.purple }, { l: "state", c: C.blue }, { l: "img", c: C.teal },
        { l: "img", c: C.teal }, { l: "img", c: C.teal }, { l: "…", c: C.teal },
        { l: "\"pick the", c: C.orange }, { l: "cube\"", c: C.orange }
      ];
      var trow = [];
      toks.forEach(function (tk, i) {
        var x = 330 + i * 62;
        var rect = S("rect", { x: x, y: 130, width: 56, height: 36, rx: 6, fill: tk.c, opacity: 0.18, stroke: tk.c }, g);
        var tx = TX(g, x + 28, 153, tk.l, { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        trow.push({ r: rect, t: tx, i: i });
      });
      var strip = TX(g, 330, 196, "one multimodal sentence", { "font-size": 14, fill: C.dim });
      var arrIn = S("path", { d: "M570,168 L 570,276", stroke: C.line, "stroke-width": 2, fill: "none" }, g);
      var palm = S("rect", { x: 280, y: 280, width: 430, height: 96, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
      var palmT1 = TX(g, 495, 318, "PaLM decoder", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var palmT2 = TX(g, 495, 348, "frozen = soft prompting  ·  or finetuned", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var out = TX(g, 495, 420, "answer · plan · subgoal (1 Hz → RT-1 low-level 5 Hz)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var api = { update: function (t) {
        cardsG.forEach(function (o, i) {
          var p = ease(clamp((t - 0.04 - i * 0.07) / 0.13, 0, 1));
          o.r.setAttribute("opacity", p);
          o.t1.setAttribute("opacity", p);
          o.t2.setAttribute("opacity", p);
          o.a.setAttribute("opacity", 0.55 * p);
        });
        trow.forEach(function (o) {
          var p = ease(clamp((t - 0.28 - o.i * 0.05) / 0.12, 0, 1));
          o.r.setAttribute("opacity", 0.18 + 0.82 * p);
          o.t.setAttribute("opacity", p);
          o.r.setAttribute("transform", "translate(" + ((1 - p) * -24) + ",0)");
        });
        strip.setAttribute("opacity", ease(clamp((t - 0.68) / 0.1, 0, 1)));
        var pp = ease(clamp((t - 0.72) / 0.12, 0, 1));
        palm.setAttribute("opacity", pp);
        palmT1.setAttribute("opacity", pp);
        palmT2.setAttribute("opacity", pp);
        arrIn.setAttribute("opacity", pp);
        out.setAttribute("opacity", ease(clamp((t - 0.84) / 0.12, 0, 1)));
        var pulse = 1 + 0.02 * Math.sin(t * 20);
        palm.setAttribute("transform", "translate(495,328) scale(" + pulse + ") translate(-495,-328)");
      } };
      return api;
    });

  // ── Scene 2 — Family sizes and freezing ────────────────────────────────────
  step("One recipe, three sizes: pair a frozen PaLM with a ViT; freeze or finetune the LLM.",
    "PaLM-E-12B = 8B + ViT-4B · 84B = 62B + 22B · 562B = 540B + 22B.",
    function (g) {
      var sizes = [
        { x: 45, n: "PaLM-E-12B", d: "PaLM 8B  +  ViT 4B" },
        { x: 350, n: "PaLM-E-84B", d: "PaLM 62B +  ViT 22B" },
        { x: 655, n: "PaLM-E-562B", d: "PaLM 540B +  ViT 22B" }
      ];
      var cards = sizes.map(function (s) {
        var r = S("rect", { x: s.x, y: 140, width: 262, height: 108, rx: 12, fill: "#131a22", stroke: C.line }, g);
        TX(g, s.x + 20, 178, s.n, { "font-size": 20, "font-weight": 800, fill: C.ink });
        TX(g, s.x + 20, 210, s.d, { "font-size": 15, fill: C.teal });
        return { r: r };
      });
      var modes = [
        { x: 120, t: "LLM frozen", s: "sensors act as learned prompts (soft prompting)", col: C.blue },
        { x: 505, t: "LLM finetuned", s: "train on the full data mixture — only 8.9% embodied", col: C.orange }
      ];
      var boxes = modes.map(function (m) {
        var r = S("rect", { x: m.x, y: 320, width: 335, height: 84, rx: 12, fill: "#131a22", stroke: m.col, "stroke-width": 2 }, g);
        TX(g, m.x + 20, 352, m.t, { "font-size": 18, "font-weight": 800, fill: m.col });
        TX(g, m.x + 20, 380, m.s, { "font-size": 13.5, fill: C.sub });
        var ln = S("line", { x1: m.x + 167, y1: 248, x2: m.x + 167, y2: 318, stroke: m.col, "stroke-width": 2, opacity: 0.5 }, g);
        return { r: r, ln: ln };
      });
      var note = TX(g, 120, 452, "Pretraining + full-mixture transfer is what makes 1% task data work (next scenes).", { "font-size": 14.5, fill: C.dim });
      var api = { update: function (t) {
        cards.forEach(function (c, i) {
          var p = ease(clamp((t - 0.06 - i * 0.1) / 0.14, 0, 1));
          c.r.setAttribute("opacity", p);
          c.r.setAttribute("transform", "translate(0," + ((1 - p) * 18) + ")");
        });
        boxes.forEach(function (b, i) {
          var p = ease(clamp((t - 0.42 - i * 0.12) / 0.14, 0, 1));
          b.r.setAttribute("opacity", p); b.ln.setAttribute("opacity", 0.5 * p);
        });
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.12, 0, 1)));
      } };
      return api;
    });

  // Shared animated bar chart (values on a 0–100 scale).
  function bars(g, items, opt) {
    var out = [];
    S("line", { x1: opt.x0 - 14, y1: opt.base, x2: opt.x1 + 14, y2: opt.base, stroke: C.line, "stroke-width": 1.5 }, g);
    items.forEach(function (it, i) {
      var x = opt.x0 + i * (opt.w + opt.gap);
      var r = S("rect", { x: x, y: opt.base, width: opt.w, height: 0, rx: 4, fill: it.col }, g);
      var vt = TX(g, x + opt.w / 2, opt.base - 10, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      it.label.forEach(function (ln, j) {
        TX(g, x + opt.w / 2, opt.base + 24 + j * 18, ln, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      });
      out.push({ r: r, vt: vt, i: i, v: it.v });
    });
    return { update: function (t) {
      out.forEach(function (o) {
        var p = ease(clamp((t - 0.12 - o.i * 0.08) / 0.26, 0, 1));
        var h = o.v / 100 * opt.hmax * p;
        o.r.setAttribute("y", opt.base - h);
        o.r.setAttribute("height", Math.max(h, o.v > 0 ? 0 : 0));
        o.vt.textContent = (o.v * p).toFixed(1);
        o.vt.setAttribute("y", opt.base - h - 10);
        o.vt.setAttribute("opacity", p);
      });
    } };
  }

  // ── Scene 3 — TAMP transfer with 1% data ───────────────────────────────────
  step("With just 1% task data, transfer from the web-scale mixture doubles planning success.",
    "TAMP mean over the two task families p1, p2 (Figure 3): frozen full-mixture 74.3 vs single-robot 31.8.",
    function (g) {
      TX(g, 480, 126, "TAMP planning — 1% data (320 examples/task), mean of p1 & p2", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var api = bars(g, [
        { label: ["no", "pretraining"], v: 42.9, col: "#4a5661" },
        { label: ["frozen", "single robot"], v: 31.8, col: C.red },
        { label: ["frozen", "full mixture"], v: 74.3, col: C.blue },
        { label: ["finetuned", "single robot"], v: 48.6, col: C.orange },
        { label: ["finetuned", "full mixture"], v: 94.9, col: C.teal }
      ], { x0: 92, w: 132, gap: 36, base: 396, hmax: 226, x1: 892 });
      var hl = TX(g, 480, 462, "Full-mixture transfer: 31.8 → 74.3 frozen, up to 94.9 finetuned", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) { api.update(t); hl.setAttribute("opacity", ease(clamp((t - 0.72) / 0.12, 0, 1))); } };
    });

  // ── Scene 4 — OSRT slots beat SayCan on real robots ────────────────────────
  step("Frozen PaLM-E with OSRT 3D slots plans for real robots — 82.5 / 76.2 vs SayCan's 38.7 / 33.3.",
    "Planning accuracy on two real-world task families (Table 1): p1 = kitchen-style, p2 = table-setting style.",
    function (g) {
      TX(g, 480, 126, "Real-robot planning accuracy, 1% data (Table 1)", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var groups = [
        { name: "SayCan (oracle)", p1: 38.7, p2: 33.3, col: "#4a5661" },
        { name: "ViT-4B · single robot", p1: 30.6, p2: 32.9, col: C.blue },
        { name: "ViT-4B · full mixture", p1: 74.1, p2: 74.6, col: C.blue },
        { name: "OSRT · PaLM-E", p1: 82.5, p2: 76.2, col: C.teal }
      ];
      var base = 396, hmax = 226, bars2 = [];
      groups.forEach(function (gp, gi) {
        var x = 78 + gi * 212;
        [gp.p1, gp.p2].forEach(function (v, k) {
          var bx = x + k * 84;
          var r = S("rect", { x: bx, y: base, width: 70, height: 0, rx: 4, fill: gp.col, stroke: gi === 3 ? C.teal : "none", "stroke-width": gi === 3 ? 1.5 : 0 }, g);
          var vt = TX(g, bx + 35, base - 10, "", { "font-size": 15, "font-weight": 800, fill: gi === 3 ? C.teal : C.ink, "text-anchor": "middle" });
          bars2.push({ r: r, vt: vt, v: v, gi: gi, k: k });
        });
        TX(g, x + 77, base + 26, gp.name.split(" · ")[0], { "font-size": 13, "font-weight": gi === 3 ? 800 : 400, fill: gi === 3 ? C.teal : C.sub, "text-anchor": "middle" });
        if (gp.name.indexOf(" · ") > -1) TX(g, x + 77, base + 44, gp.name.split(" · ")[1], { "font-size": 12.5, fill: gi === 3 ? C.teal : C.dim, "text-anchor": "middle" });
      });
      TX(g, 78, 470, "■ p1", { "font-size": 13, fill: C.teal });
      TX(g, 140, 470, "■ p2", { "font-size": 13, fill: C.blue });
      return { update: function (t) {
        bars2.forEach(function (o) {
          var p = ease(clamp((t - 0.1 - o.gi * 0.1 - o.k * 0.04) / 0.22, 0, 1));
          var h = o.v / 100 * hmax * p;
          o.r.setAttribute("y", base - h);
          o.r.setAttribute("height", h);
          o.vt.textContent = (o.v * p).toFixed(1);
          o.vt.setAttribute("y", base - h - 8);
          o.vt.setAttribute("opacity", p);
        });
      } };
    });

  // ── Scene 5 — Language-Table few-shot planning ─────────────────────────────
  step("Frozen LLMs and PaLI score 0 on Language-Table; 12B finetuned hits 80, and 84B reaches 90.",
    "Language-Table Task 1 success rate (Table 2): the model must say what to place, from camera images alone.",
    function (g) {
      TX(g, 480, 126, "Language-Table Task 1 — success rate (%)", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var api = bars(g, [
        { label: ["SayCan"], v: 0.0, col: "#4a5661" },
        { label: ["PaLI"], v: 0.0, col: "#4a5661" },
        { label: ["12B · scratch", "single robot"], v: 50.0, col: C.orange },
        { label: ["12B · frozen", "full mixture"], v: 20.0, col: C.blue },
        { label: ["12B · finetuned", "full mixture"], v: 80.0, col: C.teal },
        { label: ["84B", "full mixture"], v: 90.0, col: C.teal }
      ], { x0: 92, w: 108, gap: 32, base: 396, hmax: 226, x1: 888 });
      var hl = TX(g, 480, 464, "0.0 → 90.0: transfer + finetuning + scale unlock zero-shot robot language", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) { api.update(t); hl.setAttribute("opacity", ease(clamp((t - 0.75) / 0.12, 0, 1))); } };
    });

  // ── Scene 6 — Headline: scale erases forgetting ────────────────────────────
  step("Headline: adding embodiment initially wrecks language skills — scale makes forgetting vanish (87.3% → 3.9%).",
    "Relative NLG forgetting vs inherited PaLM after adding embodied data, paired by model size.",
    function (g) {
      TX(g, 480, 128, "Scaling away catastrophic forgetting", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var cards = [
        { x: 75, v: "87.3%", pair: "PaLM 8B → 12B", col: C.red },
        { x: 385, v: "61.6%", pair: "62B → 84B", col: C.orange },
        { x: 695, v: "3.9%", pair: "540B → 562B", col: C.teal }
      ];
      var cg = cards.map(function (c, i) {
        var r = S("rect", { x: c.x, y: 168, width: 265, height: 128, rx: 12, fill: "#131a22", stroke: c.col, "stroke-width": 1.5 }, g);
        var big = TX(g, c.x + 132, 226, c.v, { "font-size": 44, "font-weight": 800, fill: c.col, "text-anchor": "middle" });
        TX(g, c.x + 132, 256, c.pair, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, c.x + 132, 280, "NLG forgetting", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return { r: r, big: big };
      });
      var arrows = [
        TX(g, 362, 240, "→", { "font-size": 30, fill: C.dim, "text-anchor": "middle" }),
        TX(g, 672, 240, "→", { "font-size": 30, fill: C.dim, "text-anchor": "middle" })
      ];
      var cap = TX(g, 480, 344, "Embodied transfer costs language skill — until the model is big enough to keep both.", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var s1 = TX(g, 480, 396, "PaLM-E-562B keeps general vision-language power: VQAv2 80.0 · OK-VQA 66.1 · COCO 138.7", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      var s2 = TX(g, 480, 428, "…while one 12B model drives real mobile-manipulation robots: F1 0.91 in-domain, 0.87 OOD", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        cg.forEach(function (o, i) {
          var p = ease(clamp((t - 0.08 - i * 0.14) / 0.16, 0, 1));
          o.r.setAttribute("opacity", p);
          o.big.setAttribute("opacity", p);
          o.r.setAttribute("transform", "translate(0," + ((1 - p) * 16) + ")");
        });
        arrows.forEach(function (a, i) {
          a.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.14) / 0.12, 0, 1)));
        });
        cap.setAttribute("opacity", ease(clamp((t - 0.55) / 0.12, 0, 1)));
        s1.setAttribute("opacity", ease(clamp((t - 0.68) / 0.12, 0, 1)));
        s2.setAttribute("opacity", ease(clamp((t - 0.78) / 0.12, 0, 1)));
      } };
    });

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);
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
      var dt = ts - last;
      last = ts;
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();