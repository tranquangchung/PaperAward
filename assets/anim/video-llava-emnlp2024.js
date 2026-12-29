/* Video-LLaVA: Learning United Visual Representation by Alignment Before Projection (Lin et al. - EMNLP 2024) - 5 scenes.
   All numbers from the paper (ACL 2024.emnlp-main.342 / arXiv 2311.10122): Tables 2, 3, 5, 6, Sections 3-4. */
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
  /* ---- scene 1: paradigm map ---- */
  step("Six LVLM paradigms, compared in Fig. 1 of the paper.",
    "Where the alignment happens decides the design",
    function (g) {
      heading(g, "Three ways to feed two modalities to one LLM");
      var c1 = card(g, 40, 150, 280, 170, C.dim, "Separated encoders",
        ["MiniGPT-4 · InstructionBLIP", "Video-ChatGPT · Video-LLaMA", "two feature spaces;", "the LLM must reconcile", "them by itself"]);
      var c2 = card(g, 340, 150, 280, 170, C.blue, "Cache-select",
        ["ImageBind-LLM · LLaMA-Adapter", "a cache DB stores", "image features;", "video queries pick", "image features"]);
      var c3 = card(g, 640, 150, 280, 170, C.teal, "United, pre-aligned",
        ["Video-LLaVA (ours)", "encoders aligned to", "language space FIRST;", "then ONE shared", "projection into the LLM"]);
      TX(g, 480, 372, "Fig. 1 groups six designs; the dashed united box on the right is this paper.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 400, "Separated: image and video tokens arrive in different dialects.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 428, "United: both already live in the text-aligned space.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          c3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        }
      };
    });
  /* ---- scene 2: alignment before projection ---- */
  step("Both encoders are language-aligned before the single projection.",
    "Eq. 1:  Z_V = f_P( f_V(X_V) ),  Z_T = f_T(X_T)",
    function (g) {
      heading(g, "Alignment lives in the encoders, not in the LLM");
      var b1 = card(g, 40, 150, 250, 86, C.blue, "Image encoder",
        ["OpenCLIP-L/14 init", "(LanguageBind)"]);
      var b2 = card(g, 40, 262, 250, 86, C.teal, "Video encoder",
        ["aligned on 3M video-text", "pairs from VIDAL-10M"]);
      TX(g, 320, 200, "→", { "font-size": 26, fill: C.sub, "text-anchor": "middle" });
      TX(g, 320, 312, "→", { "font-size": 26, fill: C.sub, "text-anchor": "middle" });
      TX(g, 420, 186, "same language-aligned", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 420, 208, "space (emergent", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 420, 230, "alignment)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 420, 300, "→", { "font-size": 26, fill: C.sub, "text-anchor": "middle" });
      TX(g, 668, 268, "→", { "font-size": 26, fill: C.sub, "text-anchor": "middle" });
      var b3 = card(g, 450, 240, 200, 86, C.orange, "Share projection",
        ["2-layer MLP + GeLU", "(Eq. 1, f_P)"]);
      var b4 = card(g, 690, 180, 230, 110, C.dim, "Vicuna-7B v1.5",
        ["word-embedding space", "Eq. 2: next-token", "prediction over X_A"]);
      TX(g, 480, 396, "Image 224×224  ·  video: 8 uniform frames — same visual token shape, mixed in one batch.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 424, "No image-video pair ever enters Video-LLaVA's training data.", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          b1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.25, 0, 1)));
          b3.setAttribute("opacity", ease(clamp((t - 0.4) / 0.25, 0, 1)));
          b4.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
        }
      };
    });
  /* ---- scene 3: two-stage data mix ---- */
  step("Stage 1 pretrains on captions; stage 2 instruction-tunes on QA data.",
    "Section 4.1.1 — 558K + 702K pairs, then 665K + 100K instructions",
    function (g) {
      heading(g, "The data mix, in thousands of samples");
      var rows = [
        { lab: "Stage 1 · LAION-CC-SBU image-text (BLIP captions)", v: "558K", frac: 0.795, col: C.blue },
        { lab: "Stage 1 · Valley video-text (WebVid source)", v: "702K", frac: 1.0, col: C.teal },
        { lab: "Stage 2 · LLaVA-1.5 image instructions", v: "665K", frac: 0.947, col: C.orange },
        { lab: "Stage 2 · Video-ChatGPT video instructions", v: "100K", frac: 0.142, col: C.red }
      ];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        bars.push(hbar(g, 250, 160 + i * 62, 480, 26, rows[i].col, rows[i].lab, rows[i].v));
      }
      TX(g, 480, 434, "Stage 1: one epoch, batch 256  ·  Stage 2: batch 128  ·  lr 1e-3, warmup ratio 0.03", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 460, "Multi-turn history packed as Concat(prev question, prev answer, new question) — Eq. 3.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            bars[i].set(rows[i].frac * ease(clamp((t - i * 0.16) / 0.4, 0, 1)), t > 0.4 + i * 0.16);
          }
        }
      };
    });
  /* ---- scene 4: video QA results ---- */
  step("Accuracy on the four video QA sets, gpt-3.5-turbo judge.",
    "Table 2 — Video-LLaVA (teal) vs Video-ChatGPT (dim) vs Chat-UniVi (blue)",
    function (g) {
      heading(g, "Video question answering: accuracy");
      var groups = [
        { ds: "MSVD-QA", vals: [["Video-ChatGPT", 64.9, C.dim], ["Chat-UniVi", 65.0, C.blue], ["Video-LLaVA", 70.7, C.teal]] },
        { ds: "MSRVTT-QA", vals: [["Video-ChatGPT", 49.3, C.dim], ["Chat-UniVi", 54.6, C.blue], ["Video-LLaVA", 59.2, C.teal]] },
        { ds: "TGIF-QA", vals: [["Video-ChatGPT", 51.4, C.dim], ["Chat-UniVi", 60.3, C.blue], ["Video-LLaVA", 70.0, C.teal]] },
        { ds: "ActivityNet-QA", vals: [["Video-ChatGPT", 35.2, C.dim], ["Chat-UniVi", 45.8, C.blue], ["Video-LLaVA", 45.3, C.teal]] }
      ];
      var bars = [];
      for (var gi = 0; gi < 4; gi++) {
        var y0 = 148 + gi * 82;
        TX(g, 150, y0 + 14, groups[gi].ds, { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "end" });
        for (var vi = 0; vi < 3; vi++) {
          var by = y0 + vi * 24, bcol = groups[gi].vals[vi][2];
          S("rect", { x: 280, y: by, width: 400, height: 18, rx: 5, fill: C.line }, g);
          var bfill = S("rect", { x: 280, y: by, width: 0, height: 18, rx: 5, fill: bcol }, g);
          TX(g, 270, by + 13, groups[gi].vals[vi][0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
          var bval = TX(g, 690, by + 13, String(groups[gi].vals[vi][1]), { "font-size": 15, "font-weight": 700, fill: bcol });
          bval.setAttribute("opacity", 0);
          bars.push({ f: bfill, fr: groups[gi].vals[vi][1] / 75, i: gi * 3 + vi, v: bval });
        }
      }
      TX(g, 480, 480, "Bar length = accuracy / 75.   Gains over Video-ChatGPT: +5.8 MSVD · +9.9 MSRVTT · +18.6 TGIF · +10.1 ActivityNet.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            bars[k].f.setAttribute("width", Math.max(0, 400 * bars[k].fr * ease(clamp((t - bars[k].i * 0.05) / 0.4, 0, 1))));
            if (t > 0.4 + bars[k].i * 0.05) bars[k].v.setAttribute("opacity", 1);
          }
        }
      };
    });
  /* ---- scene 5: headline ---- */
  step("What the two ablations and the main table add up to.",
    "Tables 5 & 6 + Table 2 — the paper's three claims",
    function (g) {
      heading(g, "Headline numbers");
      var tiles = [
        { x: 40, col: C.teal, t: "+18.6", l: "TGIF-QA accuracy", s: "51.4 → 70.0 vs ChatGPT" },
        { x: 270, col: C.orange, t: "+5.9", l: "MSVD-QA accuracy", s: "joint image+video tuning" },
        { x: 500, col: C.blue, t: "+4.2", l: "LLaVA-W accuracy", s: "united vs separated-CLIP" },
        { x: 730, col: C.red, t: "84.4", l: "POPE score", s: "least object hallucination" }
      ];
      var grps = [];
      for (var i = 0; i < 4; i++) {
        grps.push(card(g, tiles[i].x, 150, 205, 108, tiles[i].col, tiles[i].t,
          [tiles[i].l, tiles[i].s]));
      }
      TX(g, 480, 310, "One 7B model wins on 4 video QA sets and 8 of 9 image benchmarks.", { "font-size": 16, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 344, "Video-only ablation drops every set: 64.8 → 70.7 MSVD-QA when images join (Table 6).", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 372, "Honest gap: Chat-UniVi stays +0.5 ahead on ActivityNet-QA (45.8 vs 45.3).", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 400, "Alignment before projection — not scale — is the lever.", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            grps[i].setAttribute("opacity", ease(clamp((t - i * 0.15) / 0.3, 0, 1)));
          }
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
    TX(svg, 40, 54, "Video-LLaVA: United Vision", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lin et al., EMNLP 2024 — align image and video to language space before projection; joint training wins.",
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