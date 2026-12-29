/* OpenVE-3M: Instruction-Guided Video Editing Dataset
   He, Wang, Zhang et al. (Zhejiang Univ + ByteDance) - ECCV 2026 - 5 scenes.
   All numbers from the paper (arxiv 2512.07826): Tables 1-4, Figs 1-7, Sec 2-4. */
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
  // ---- Scene 1: the IVE data gap ----
  step(
    "Image editing grew on big open datasets. Video editing had none.",
    "He et al. - Zhejiang University + ByteDance, ECCV 2026",
    function (g) {
      var a = card(g, 45, 120, 390, 240, C.line, "The data gap (before)", [
        "InsViE-1M: 1M pairs, 4 cat., 4.4 words",
        "Senorita-2M: 2M pairs, 6 cat., 3.6 words",
        "Ditto-1M: 1M pairs, 3 cat., 17.1 words",
        "style-transfer heavy, 1-point failures",
        "VIVID-10M: ships masks, not videos"
      ]);
      var b = card(g, 515, 120, 390, 240, C.line, "OpenVE-3M (this paper)", [
        "3M pairs, 8 balanced categories",
        "40.6-word instructions",
        "3.86 / 5 quality (VLM judge)",
        "every pair filtered by a VLM",
        "1280x720, 65-129 frames"
      ]);
      var badge = TX(g, 480, 415, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var sub = TX(g, 480, 448, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var vs = TX(g, 480, 240, "vs", { "text-anchor": "middle", fill: C.dim, "font-size": 22, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          badge.textContent = k > 0.5 ? "OpenVE-3M - built by a pipeline of models" : "";
          sub.textContent = k > 0.8 ? "long instructions + real edits + quality filtering" : "";
        }
      };
    }
  );

  // ---- Scene 2: three-stage pipeline ----
  step(
    "One pre-processing pass feeds a taxonomy-guided generator; a VLM filter keeps only the good pairs.",
    "Sec. 2 - Figs. 4, 7",
    function (g) {
      card(g, 35, 130, 270, 230, C.line, "1 - Pre-process", [
        "1M videos: Open-Sora-Plan,",
        "OpenViD-HD, UltraVideo",
        "Qwen2.5-VL: captions + objects",
        "depth, Canny, SAM2 masks, DAM"
      ]);
      card(g, 345, 130, 270, 230, C.line, "2 - Generate pairs", [
        "GPT-4o: long instructions",
        "FLUX-Kontext edits frame 1",
        "Wan re-renders under Canny",
        "Seedance: multi-shot, creative"
      ]);
      card(g, 655, 130, 270, 230, C.line, "3 - VLM filter", [
        "score 1-5 on 3 axes:",
        "compliance - fidelity - quality",
        "judge: InternVL3.5-38B",
        "keep score >= 3 of 5"
      ]);
      arrow(g, 305, 245, 345, 245, C.dim);
      arrow(g, 615, 245, 655, 245, C.dim);
      var res = TX(g, 480, 420, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var stat = TX(g, 480, 452, "", { "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.8, 0, 1);
          res.textContent = k > 0.5 ? "OpenVE-3M: 3M pairs - 8 balanced categories - 40.6-word instructions" : "";
          stat.textContent = k > 0.8 ? "pipeline 8x faster: SageAttention-2 + 10 steps, 50 min to 6 min per 81-frame video" : "";
        }
      };
    }
  );

  // ---- Scene 3: the 8-category taxonomy ----
  step(
    "Eight edit types: six must match the source frame-by-frame, two break alignment on purpose.",
    "Table 1, Fig. 3",
    function (g) {
      card(g, 35, 115, 430, 250, C.teal, "Spatially-aligned (SA) - 6 categories", [
        "Global style: 18 styles x time x weather",
        "Background change: IoU > 0.95 mask check",
        "Local change: object swaps via DAM text",
        "Local remove / add: video inpainting",
        "Subtitles: 3 positions x 3 operations"
      ]);
      card(g, 495, 115, 430, 250, C.orange, "Non-spatially-aligned (NSA) - 2 categories", [
        "Camera multi-shot: 6 shot transitions,",
        "generated natively by Seedance",
        "Creative: subject kept, actions differ;",
        "pair any two generated videos"
      ]);
      var chips = ["style", "background", "local change", "remove", "add", "subtitles", "multi-shot", "creative"];
      chips.forEach(function (c, i) {
        var x = 40 + i * 112;
        S("rect", { x: x, y: 400, width: 102, height: 30, rx: 15, fill: C.bg, stroke: i < 6 ? C.teal : C.orange, "stroke-width": 1.5 }, g);
        TX(g, x + 51, 420, c, { "text-anchor": "middle", fill: C.ink, "font-size": 11 });
      });
      var note = TX(g, 480, 470, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.6, 0, 1);
          note.textContent = k > 0.6 ? "balanced: every category is 6.6 - 15.9% of the 3M pairs" : "";
        }
      };
    }
  );

  // ---- Scene 4: OpenVE-Edit architecture ----
  step(
    "The MLLM reads video and instruction together; a zero-initialized MoE-Connector routes edit types to experts.",
    "Sec. 3 - Fig. 5, Eqs. 1-2",
    function (g) {
      var inb = S("rect", { x: 25, y: 225, width: 120, height: 80, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 85, 258, "video frames", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
      TX(g, 85, 278, "+ instruction", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
      var ml = S("rect", { x: 175, y: 225, width: 150, height: 80, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 250, 252, "MLLM", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": "bold" });
      TX(g, 250, 272, "Qwen2.5-VL-3B", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      TX(g, 250, 290, "joint read", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      var moe = S("rect", { x: 360, y: 225, width: 180, height: 80, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 450, 248, "MoE-Connector", { "text-anchor": "middle", fill: C.blue, "font-size": 14, "font-weight": "bold" });
      TX(g, 450, 268, "512 queries - 6 experts", { "text-anchor": "middle", fill: C.sub, "font-size": 11 });
      TX(g, 450, 288, "W_o zero-initialized", { "text-anchor": "middle", fill: C.teal, "font-size": 11 });
      var um = S("rect", { x: 575, y: 120, width: 150, height: 44, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 650, 140, "umT5 instruction", { "text-anchor": "middle", fill: C.ink, "font-size": 12 });
      TX(g, 650, 156, "features", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      var vae = S("rect", { x: 360, y: 360, width: 180, height: 44, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 450, 380, "VAE latents (+ noise)", { "text-anchor": "middle", fill: C.ink, "font-size": 12 });
      TX(g, 450, 396, "channel-concat", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      var dit = S("rect", { x: 575, y: 225, width: 150, height: 80, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 650, 252, "DiT", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": "bold" });
      TX(g, 650, 272, "Wan2.2-TI2V-5B", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      TX(g, 650, 290, "cross-attention", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      var outb = S("rect", { x: 760, y: 225, width: 170, height: 80, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 845, 258, "edited video", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": "bold" });
      TX(g, 845, 278, "up to 720P", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      arrow(g, 145, 265, 175, 265, C.dim);
      arrow(g, 325, 265, 360, 265, C.dim);
      arrow(g, 540, 265, 575, 265, C.dim);
      arrow(g, 725, 265, 760, 265, C.teal);
      arrow(g, 650, 164, 650, 225, C.dim);
      arrow(g, 450, 360, 585, 305, C.dim);
      var eq = TX(g, 480, 445, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      var note = TX(g, 480, 475, "", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          var seq = [inb, ml, moe, um, vae, dit, outb];
          seq.forEach(function (b, i) {
            b.setAttribute("opacity", clamp(k * (seq.length + 2) - i * 0.6, 0.15, 1));
          });
          eq.textContent = k > 0.75 ? "Y = W_o( MoE-Dec( Q_l, MoE-Enc( H ) ) )    (Eq. 1)" : "";
          note.textContent = k > 0.9 ? "token-concat with umT5 - W_o starts at zero, so training is undisturbed" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline ----
  step(
    "OpenVE-Bench overall score: the 5B model beats every open-source model, up to 14B.",
    "Tables 2-3 - Seed1.6-VL judge, 1-5 scale",
    function (g) {
      var data = [
        ["Senorita (5B, its data)", 1.90, C.dim],
        ["Lucy-Edit (5B)", 1.95, C.dim],
        ["DITTO (14B)", 2.06, C.dim],
        ["VideoCoF (14B)", 2.24, C.dim],
        ["ICVE (13B)", 2.25, C.dim],
        ["OpenVE-Edit (5B)", 2.41, C.teal],
        ["Runway Aleph (closed)", 3.50, C.dim]
      ];
      var x0 = 300, W = 420, y0 = 130, sp = 44, h = 20, max = 3.5;
      var bars = [];
      data.forEach(function (d, i) {
        TX(g, x0 - 12, y0 + i * sp + 15, d[0], { "text-anchor": "end", fill: d[2] === C.dim ? C.sub : C.ink, "font-size": 14 });
        bars.push({
          r: S("rect", { x: x0, y: y0 + i * sp, width: 0, height: h, rx: 4, fill: d[2] }, g),
          t: TX(g, x0 + 8, y0 + i * sp + 15, "", { fill: C.ink, "font-size": 13, "font-weight": "bold" }),
          v: d[1], c: d[2]
        });
      });
      var big = TX(g, 480, 460, "", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": "bold" });
      var sub = TX(g, 480, 492, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          bars.forEach(function (b, i) {
            var grow = clamp(k * (bars.length + 1) - i * 0.5, 0, 1);
            b.r.setAttribute("width", b.v / max * W * grow);
            b.t.setAttribute("x", x0 + b.v / max * W * grow + 8);
            b.t.textContent = grow > 0.95 ? b.v.toFixed(2) : "";
          });
          big.textContent = k > 0.9 ? "5B beats every open-source model - the data is the difference" : "";
          sub.textContent = k > 0.95 ? "same architecture trained on Senorita-2M scores 1.54, on OpenVE-3M 2.41" : "";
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
    TX(svg, 40, 54, "OpenVE-3M: Instruction-Guided Video Editing", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "He et al., ECCV 2026 — 3M VLM-filtered video-edit pairs; a 5B model beats all open-source models.",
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