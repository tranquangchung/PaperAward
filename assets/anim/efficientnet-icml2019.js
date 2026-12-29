/* EfficientNet: Rethinking Model Scaling for CNNs (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* staggered fade for many elements (head's fade() only handles <=6 groups) */
function fadeN(gs, t) {
  var n = gs.length, i, st;
  for (i = 0; i < n; i++) {
    st = n > 1 ? (i / (n - 1)) * 0.7 : 0;
    gs[i].setAttribute("opacity", ease(clamp((t - st) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: single-dimension scaling saturates ---- */
step("Scene 1 - Grow depth, width or resolution ALONE: accuracy rises, then flat-lines (Observation 1, Fig. 4).",
  "Tan & Le (ICML 2019): the problem with single-dimension scaling",
  function (g) {
    var titles = ["grow depth (layers)", "grow width (channels)", "grow resolution (input)"];
    var px = [60, 350, 640], i, p, gp = [];
    for (i = 0; i < 3; i++) {
      p = px[i];
      var pg = S("g", {}, g);
      TX(pg, p + 130, 136, titles[i], { fill: C.ink, "font-weight": 700, "font-size": 16, "text-anchor": "middle" });
      S("rect", { x: p, y: 150, width: 260, height: 190, rx: 8, fill: "#141b23", stroke: C.line }, pg);
      S("line", { x1: p + 10, y1: 330, x2: p + 250, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, pg);
      S("line", { x1: p + 10, y1: 330, x2: p + 10, y2: 160, stroke: C.dim, "stroke-width": 1.5 }, pg);
      S("polyline", {
        points: (p + 15) + ",322 " + (p + 75) + ",225 " + (p + 135) + ",190",
        fill: "none", stroke: C.blue, "stroke-width": 3
      }, pg);
      S("polyline", {
        points: (p + 135) + ",190 " + (p + 195) + ",180 " + (p + 248) + ",177",
        fill: "none", stroke: C.orange, "stroke-width": 4
      }, pg);
      TX(pg, p + 190, 168, "saturates", { fill: C.orange, "font-size": 13 });
      TX(pg, p + 130, 356, "capacity / compute  →", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      gp.push(pg);
    }
    var note = TX(g, 40, 420, "Observation 1: every single dimension plateaus - grow all three TOGETHER instead.",
      { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        fadeN(gp, ease(clamp(t / 0.7, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 2: compound coefficient ---- */
step("Scene 2 - One coefficient phi scales all three at once: d = a^phi, w = b^phi, r = g^phi, so FLOPS grows as 2^phi.",
  "One knob controls depth, width and resolution together",
  function (g) {
    var chips = [
      ["depth   d = α^φ   (α = 1.2)", 140],
      ["width   w = β^φ   (β = 1.1)", 202],
      ["resolution   r = γ^φ   (γ = 1.15)", 264]
    ];
    var gs = [], i;
    for (i = 0; i < 3; i++) {
      var cg = S("g", {}, g);
      S("rect", { x: 50, y: chips[i][1], width: 350, height: 50, rx: 10, fill: "#141b23", stroke: C.line }, cg);
      TX(cg, 70, chips[i][1] + 32, chips[i][0], { fill: C.ink, "font-size": 16 });
      gs.push(cg);
    }
    var eq = S("g", {}, g);
    TX(eq, 50, 360, "α · β² · γ² ≈ 2   ⇒   FLOPS ≈ d·w²·r² ≈ 2^φ", { fill: C.teal, "font-size": 18, "font-weight": 700 });
    TX(eq, 50, 420, "each +1 in phi doubles the compute budget", { fill: C.sub, "font-size": 15 });
    gs.push(eq);

    var stacks = [[560, 40, 7], [690, 56, 9], [830, 76, 11]];
    for (i = 0; i < 3; i++) {
      var sg = S("g", {}, g), cx = stacks[i][0], bw = stacks[i][1], nb = stacks[i][2], j;
      for (j = 0; j < nb; j++) {
        S("rect", {
          x: cx - bw / 2, y: 430 - 22 - j * 28, width: bw, height: 22, rx: 4,
          fill: "#1b2530", stroke: j === nb - 1 ? C.teal : C.line, "stroke-width": j === nb - 1 ? 2 : 1
        }, sg);
      }
      TX(sg, cx, 458, "φ = " + (i + 1), { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      gs.push(sg);
    }
    return {
      update: function (t) { fadeN(gs, ease(clamp(t / 0.85, 0, 1))); }
    };
  });/* ---- Scene 3: MBConv + squeeze-excite block ---- */
step("Scene 3 - The MBConv block: 1x1 expand, depthwise conv, squeeze-excite gate, 1x1 project.",
  "The workhorse block NAS finds; skip when stride = 1 and channels match",
  function (g) {
    var gs = [];
    function box(x, w, label, sub, hot) {
      var b = S("g", {}, g);
      S("rect", { x: x, y: 190, width: w, height: 64, rx: 10, fill: hot ? "#12312a" : "#141b23", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1 }, b);
      TX(b, x + w / 2, 218, label, { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(b, x + w / 2, 240, sub, { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      return b;
    }
    gs.push(box(50, 110, "input", "C × H × W", false));
    gs.push(box(215, 125, "1×1 expand", "× t channels", false));
    gs.push(box(395, 140, "depthwise", "3×3 or 5×5", false));
    gs.push(box(590, 110, "SE gate", "squeeze-excite", true));
    gs.push(box(755, 130, "1×1 project", "→ output C′", false));

    var ag = S("g", {}, g);
    arrow(ag, 162, 222, 213, 222, C.sub);
    arrow(ag, 342, 222, 393, 222, C.sub);
    arrow(ag, 537, 222, 588, 222, C.sub);
    arrow(ag, 702, 222, 753, 222, C.sub);
    gs.push(ag);

    var sg = S("g", {}, g);
    arrow(sg, 645, 306, 645, 262, C.orange);
    TX(sg, 645, 330, "GAP → FC → ReLU → FC → Sigmoid", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
    TX(sg, 645, 352, "channel weights in 0..1 re-scale features", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    gs.push(sg);

    var kg = S("g", {}, g);
    S("path", { d: "M 105 188 L 105 140 L 820 140 L 820 186", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, kg);
    S("polygon", { points: "820,192 815,180 825,180", fill: C.dim }, kg);
    TX(kg, 462, 130, "skip connection when stride = 1 and C_in = C_out", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    gs.push(kg);

    var note = TX(g, 40, 420, "MBConv keeps accuracy high while FLOPS stay low - the unit every EfficientNet is built from.",
      { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        fadeN(gs, ease(clamp(t / 0.75, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 4: NAS objective + search once, scale anywhere ---- */
step("Scene 4 - NAS maximizes ACC(m) × [FLOPS(m)/T]^w with w = -0.07 and budget T = 400M: search once small, transfer to all sizes.",
  "EfficientNet-B0 from the search; B1-B7 just increase phi",
  function (g) {
    var gs = [];
    var fg = S("g", {}, g);
    S("rect", { x: 50, y: 140, width: 400, height: 190, rx: 12, fill: "#141b23", stroke: C.line }, fg);
    TX(fg, 70, 178, "NAS objective (Eq. 6)", { fill: C.dim, "font-size": 14 });
    TX(fg, 70, 226, "ACC(m) × [ FLOPS(m) / T ]^w", { fill: C.teal, "font-size": 22, "font-weight": 800 });
    TX(fg, 70, 266, "w = −0.07    ·    T = 400 MFLOPs", { fill: C.ink, "font-size": 16 });
    TX(fg, 70, 300, "accuracy up, FLOPS over budget T penalized", { fill: C.sub, "font-size": 14 });
    gs.push(fg);

    function fbox(x, y, w, h, label, sub) {
      var b = S("g", {}, g);
      S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23", stroke: C.line }, b);
      TX(b, x + w / 2, y + (sub ? 20 : h / 2 + 5), label, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      if (sub) TX(b, x + w / 2, y + 38, sub, { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      return b;
    }
    gs.push(fbox(520, 140, 210, 46, "small proxy model", null));
    var a1 = S("g", {}, g);
    arrow(a1, 625, 188, 625, 226, C.sub);
    gs.push(a1);
    gs.push(fbox(520, 228, 210, 46, "search the rule", "α, β, γ + kernel sizes"));
    var a2 = S("g", {}, g);
    arrow(a2, 625, 276, 625, 314, C.sub);
    gs.push(a2);
    var bg = S("g", {}, g);
    S("rect", { x: 520, y: 316, width: 210, height: 46, rx: 9, fill: "#12312a", stroke: C.teal, "stroke-width": 2 }, bg);
    TX(bg, 625, 344, "EfficientNet-B0", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" });
    arrow(bg, 732, 339, 776, 339, C.teal);
    S("rect", { x: 778, y: 316, width: 132, height: 46, rx: 9, fill: "#141b23", stroke: C.line }, bg);
    TX(bg, 844, 344, "B1 … B7 via φ", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    gs.push(bg);

    var note = TX(g, 40, 430, "Search once on the smallest model - the compound rule then transfers to every size for free.",
      { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        fadeN(gs, ease(clamp(t / 0.8, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.82) / 0.18, 0, 1)));
      }
    };
  });/* ---- Scene 5: Table 3 - compound beats single-dimension scaling ---- */
step("Scene 5 - Table 3: on MobileNetV2, compound scaling hits 77.4% vs 76.8 (depth x4), 76.4 (width x2), 74.8 (resolution x2).",
  "The same pattern holds on MobileNetV1 and ResNet-50",
  function (g) {
    var head = TX(g, 40, 130, "MobileNetV2 baseline, ImageNet top-1 (Table 3)", { fill: C.ink, "font-weight": 700, "font-size": 18 });
    var rows = [
      ["baseline", 72.0, C.slate],
      ["×4 depth", 76.8, C.blue],
      ["×2 width", 76.4, C.blue],
      ["×2 resolution", 74.8, C.blue],
      ["compound (ours)", 77.4, C.teal]
    ];
    var gs = [head], i, y;
    for (i = 0; i < rows.length; i++) {
      y = 165 + i * 52;
      var rg = S("g", {}, g);
      TX(rg, 60, y + 21, rows[i][0], { fill: rows[i][2] === C.teal ? C.teal : C.sub, "font-size": 16, "font-weight": rows[i][2] === C.teal ? 800 : 400 });
      S("rect", { x: 320, y: y, width: (rows[i][1] - 70) * 60, height: 30, rx: 5, fill: rows[i][2] }, rg);
      TX(rg, 320 + (rows[i][1] - 70) * 60 + 10, y + 21, rows[i][1].toFixed(1) + "%", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      gs.push(rg);
    }
    var note = TX(g, 40, 445, "ResNet-50 too: 76.0% → 78.8% with compound scaling - the rule generalizes across baselines.",
      { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        fadeN(gs, ease(clamp(t / 0.7, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.78) / 0.22, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline result ---- */
step("Scene 6 - Headline: EfficientNet-B7 reaches 84.3% top-1 with 66M params - 8.4x fewer and 6.1x faster than GPipe.",
  "State of the art in 2019, from a scaling rule instead of a bigger search space",
  function (g) {
    var gs = [];
    var r1 = S("g", {}, g);
    TX(r1, 40, 150, "B7: 84.3% top-1 / 97.0% top-5 - only 66M params, 37B FLOPS (Table 2)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(r1, 40, 190, "GPipe matches the accuracy with 557M params and 19.0s latency; B7 does it in 3.1s (CPU, batch 1, latency table)", { fill: C.sub, "font-size": 15 });
    TX(r1, 40, 230, "B1 (78.8%) already beats ResNet-152 (77.8%) at 0.098s per image", { fill: C.sub, "font-size": 15 });
    gs.push(r1);

    var cg = S("g", {}, g);
    var cnt = makeCounters(cg, [
      { x: 200, c: C.teal, label: "B7 ImageNet top-1 (%)" },
      { x: 520, c: C.orange, label: "faster than GPipe (×)" },
      { x: 800, c: C.blue, label: "fewer params than GPipe (×)" }
    ]);
    gs.push(cg);
    return {
      update: function (t) {
        fadeN(gs, ease(clamp(t / 0.5, 0, 1)));
        var k = ease(clamp((t - 0.3) / 0.7, 0, 1));
        cnt.set([(84.3 * k).toFixed(1) + "%", (6.1 * k).toFixed(1) + "×", (8.4 * k).toFixed(1) + "×"]);
        cnt.hide(ease(clamp((t - 0.25) / 0.2, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "EfficientNet: Rethinking Model Scaling for CNNs", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tan & Le (ICML 2019): one compound coefficient scales depth, width and resolution together", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
