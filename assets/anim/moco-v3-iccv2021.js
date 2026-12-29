// MoCo v3 (Chen, Xie, He — ICCV 2021): stable contrastive training of ViTs.
// Six scenes: batch-size instability, layer-1 gradient spikes, frozen patch
// projection, the MoCo v3 loop, framework comparison (Table 4), scaling.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f9a8d4", panel: "#141b23"
  };

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, opts) {
    opts = opts || {};
    var el = S("text", {
      x: x, y: y, "font-size": opts.fs || 16, "font-weight": opts.w || 400,
      fill: opts.fill || C.ink, "text-anchor": opts.anchor || "start",
      "font-family": "ui-sans-serif, system-ui, sans-serif"
    }, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  // fade([{at, els: [flat list]}], t)
  function fade(list, t) {
    for (var i = 0; i < list.length; i++) {
      var a = ease((t - list[i].at) * 4);
      var els = list[i].els;
      for (var j = 0; j < els.length; j++) els[j].setAttribute("opacity", a);
    }
  }
  function panel(g, x, y, w, h, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10,
      fill: fill || C.panel, stroke: C.line, "stroke-width": 1 }, g);
  }
  function chip(g, x, y, str, color, fs) {
    fs = fs || 13;
    var w = str.length * fs * 0.62 + 22;
    var el = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: fs + 14, rx: (fs + 14) / 2,
      fill: "none", stroke: color, "stroke-width": 1.4 }, el);
    TX(el, x + 11, y + fs + 3, str, { fs: fs, fill: color });
    return el;
  }
  function arrow(g, x1, y1, x2, y2, color, mid, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
      "stroke-width": 1.8, "marker-end": "url(#" + mid + ")",
      "stroke-dasharray": dash || "none" }, g);
  }
  function polyline(g, pts, color, width) {
    var s = "";
    for (var i = 0; i < pts.length; i++)
      s += (i ? " " : "") + pts[i][0].toFixed(1) + "," + pts[i][1].toFixed(1);
    return S("polyline", { points: s, fill: "none", stroke: color,
      "stroke-width": width || 2.4, "stroke-linecap": "round",
      "stroke-linejoin": "round" }, g);
  }

  // ---- Scene 1: batch size is not a dial (Fig. 1) ----
  function s1(g, t) {
    var x0 = 90, y0 = 400, x1 = 560, y1 = 150;
    S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, x1, y0 + 24, "epochs →", { fs: 13, fill: C.dim, anchor: "end" });
    TX(g, x0 - 10, y1 - 12, "linear acc (%)", { fs: 13, fill: C.dim, anchor: "start" });
    function yy(v) { return y0 - (v - 67) / 8 * (y0 - y1); }
    var ticks = [68, 70, 72, 74];
    for (var i = 0; i < ticks.length; i++) {
      S("line", { x1: x0, y1: yy(ticks[i]), x2: x1, y2: yy(ticks[i]),
        stroke: C.line, "stroke-width": 0.6, opacity: 0.5 }, g);
      TX(g, x0 - 8, yy(ticks[i]) + 4, String(ticks[i]), { fs: 12, fill: C.dim, anchor: "end" });
    }
    var data = [
      { l: "1024", v: 71.5, c: C.blue }, { l: "2048", v: 72.6, c: C.teal },
      { l: "4096", v: 72.2, c: C.purple }, { l: "6144", v: 69.7, c: C.red, slow: true }
    ];
    var n = 26, cnt = Math.max(2, Math.round(t * n));
    for (var d = 0; d < data.length; d++) {
      var pts = [];
      for (var k = 0; k < n; k++) {
        var u = k / (n - 1);
        var rise = data[d].slow ? ease(Math.pow(u, 1.7)) : ease(u);
        var v = 68.4 + (data[d].v - 68.4) * rise;
        if (data[d].slow) v += 0.3 * Math.sin(k * 1.9);
        pts.push([x0 + 10 + u * (x1 - x0 - 24), yy(v)]);
      }
      polyline(g, pts.slice(0, cnt), data[d].c, d === 3 ? 2.8 : 2.2);
    }
    var lg = [];
    for (var m = 0; m < data.length; m++) {
      var ly = 175 + m * 36;
      lg.push(S("rect", { x: 620, y: ly, width: 14, height: 14, rx: 3, fill: data[m].c }, g));
      lg.push(TX(g, 644, ly + 12, "batch " + data[m].l + "  →  " + data[m].v.toFixed(1), { fs: 14, fill: C.sub }));
    }
    fade([{ at: 0.15, els: lg }], t);
    var warn = chip(g, 110, 158, "bigger batch ≠ better", C.red, 14);
    fade([{ at: 0.8, els: [warn] }], t);
  }

  // ---- Scene 2: gradient spikes are born in layer 1 ----
  function s2(g, t) {
    TX(g, 60, 130, "gradient ℓ∞ through a 12-layer ViT (schematic)", { fs: 15, fill: C.sub });
    var heights = [64, 40, 32, 26, 22, 19, 16, 14, 12, 10, 9, 8];
    var at = [0.12, 0.30, 0.36, 0.42, 0.50, 0.545, 0.59, 0.635, 0.68, 0.725, 0.77, 0.815];
    var groups = [];
    for (var i = 0; i < 12; i++) {
      var bx = 60 + i * 70, by = 230;
      var hgt = heights[i] * ease((t - at[i]) * 5);
      if (hgt > 0.5) {
        groups.push(S("rect", { x: bx + 22, y: by - hgt, width: 18, height: hgt,
          rx: 3, fill: C.red, opacity: 0.85 }, g));
      }
      var blk = S("rect", { x: bx, y: by, width: 62, height: 84, rx: 8,
        fill: C.panel, stroke: (t >= at[i] ? C.red : C.line), "stroke-width": 1.4 }, g);
      TX(g, bx + 31, by + 47, "L" + (i + 1), { fs: 13, fill: C.sub, anchor: "middle" });
      if (i === 0) TX(g, bx + 31, by + 106, "patch proj", { fs: 12, fill: C.red, anchor: "middle" });
      if (blk) groups.push(blk);
    }
    var flow = S("g", {}, g);
    arrow(flow, 110, 196, 850, 172, C.purple, "arrP", "7 6");
    TX(flow, 480, 158, "spikes appear first in layer 1, reach later layers late",
      { fs: 14, fill: C.purple, anchor: "middle" });
    fade([{ at: 0.62, els: [flow] }], t);
    var fix = chip(g, 60, 380, "Fix: freeze layer 1 — random projection, stop-gradient", C.teal, 14);
    var also = TX(g, 60, 424, "same fix lifts SimCLR +0.8, BYOL +1.3, SwAV +0.6 (ViT-B)", { fs: 13, fill: C.dim });
    fade([{ at: 0.8, els: [fix] }, { at: 0.88, els: [also] }], t);
  }
  // ---- Scene 3: learned vs frozen patch projection (Fig. 5) ----
  function s3(g, t) {
    var lrs = [
      { l: "lr 0.5e-4", c: C.blue, LV: 70.4, RV: 70.8 },
      { l: "lr 1.0e-4", c: C.teal, LV: 72.2, RV: 72.8 },
      { l: "lr 1.5e-4", c: C.orange, LV: 71.7, RV: 73.4 }
    ];
    function chart(px, right) {
      panel(g, px, 130, 400, 250);
      TX(g, px + 20, 160, right ? "Frozen random projection" : "Learned projection",
        { fs: 16, w: 700, fill: right ? C.teal : C.ink });
      TX(g, px + 20, 182, right ? "monotone — best at the highest lr" : "unstable once lr rises",
        { fs: 12.5, fill: right ? C.teal : C.red });
      var x0 = px + 46, y0 = 350, x1 = px + 380, y1 = 200;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.2 }, g);
      function yy(v) { return y0 - (v - 69) / 5.5 * (y0 - y1); }
      var n = 24, cnt = Math.max(2, Math.round(t * n));
      for (var d = 0; d < lrs.length; d++) {
        var v0 = right ? lrs[d].RV : lrs[d].LV;
        var pts = [];
        for (var k = 0; k < n; k++) {
          var u = k / (n - 1);
          var v = 69.3 + (v0 - 69.3) * ease(u);
          if (!right && d === 2) v += 0.9 * Math.sin(k * 2.3) * u;
          pts.push([x0 + 8 + u * (x1 - x0 - 20), yy(v)]);
        }
        polyline(g, pts.slice(0, cnt), lrs[d].c, d === 2 ? 2.6 : 2);
        if (cnt >= n) TX(g, x1 - 14, yy(v0) + 4, String(v0.toFixed(1)),
          { fs: 12, fill: lrs[d].c, anchor: "end" });
      }
      TX(g, x0, y0 + 20, "epochs (100)", { fs: 11.5, fill: C.dim });
    }
    chart(60, false);
    chart(500, true);
    var win = chip(g, 250, 404, "frozen wins at every lr:  +0.4 / +0.6 / +1.7", C.teal, 14);
    fade([{ at: 0.82, els: [win] }], t);
  }

  // ---- Scene 4: the MoCo v3 loop ----
  function s4(g, t) {
    var g1 = [], g2 = [], g3 = [], g4 = [];
    // image + two augmented views
    var img = S("g", {}, g);
    S("rect", { x: 56, y: 226, width: 76, height: 60, rx: 8, fill: C.panel, stroke: C.line }, img);
    TX(img, 94, 261, "image", { fs: 13, fill: C.sub, anchor: "middle" });
    var c1 = S("g", {}, g);
    S("rect", { x: 176, y: 176, width: 72, height: 48, rx: 8, fill: C.panel, stroke: C.blue }, c1);
    TX(c1, 212, 205, "view 1", { fs: 13, fill: C.blue, anchor: "middle" });
    var c2 = S("g", {}, g);
    S("rect", { x: 176, y: 288, width: 72, height: 48, rx: 8, fill: C.panel, stroke: C.blue }, c2);
    TX(c2, 212, 317, "view 2", { fs: 13, fill: C.blue, anchor: "middle" });
    arrow(img, 134, 244, 172, 208, C.sub, "arrS");
    arrow(img, 134, 270, 172, 306, C.sub, "arrS");
    g1.push(img, c1, c2);
    // query encoder
    var fq = S("g", {}, g);
    S("rect", { x: 296, y: 216, width: 176, height: 80, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.6 }, fq);
    TX(fq, 384, 246, "fθ  query encoder", { fs: 15, w: 700, fill: C.teal, anchor: "middle" });
    TX(fq, 384, 268, "backbone + proj head", { fs: 12, fill: C.sub, anchor: "middle" });
    TX(fq, 384, 286, "+ prediction head", { fs: 12, fill: C.sub, anchor: "middle" });
    arrow(fq, 252, 200, 292, 236, C.sub, "arrS");
    arrow(fq, 252, 312, 292, 276, C.sub, "arrS");
    g2.push(fq);
    // momentum key encoder
    var fk = S("g", {}, g);
    S("rect", { x: 296, y: 116, width: 176, height: 64, rx: 10, fill: C.panel, stroke: C.purple, "stroke-width": 1.6 }, fk);
    TX(fk, 384, 142, "fξ  key encoder", { fs: 15, w: 700, fill: C.purple, anchor: "middle" });
    TX(fk, 384, 164, "EMA m = 0.99 · no pred head", { fs: 12, fill: C.sub, anchor: "middle" });
    var ema = S("g", {}, g);
    arrow(ema, 384, 214, 384, 182, C.purple, "arrP", "6 5");
    TX(ema, 396, 202, "θ → ξ slowly", { fs: 12, fill: C.purple });
    g3.push(fk, ema);
    // symmetrized InfoNCE
    var loss = S("g", {}, g);
    S("rect", { x: 560, y: 208, width: 240, height: 96, rx: 10, fill: C.panel, stroke: C.orange, "stroke-width": 1.6 }, loss);
    TX(loss, 680, 238, "symmetrized InfoNCE", { fs: 15.5, w: 700, fill: C.orange, anchor: "middle" });
    TX(loss, 680, 262, "batch 4096 · τ = 0.2", { fs: 12.5, fill: C.sub, anchor: "middle" });
    TX(loss, 680, 282, "loss scaled by 2τ", { fs: 12.5, fill: C.sub, anchor: "middle" });
    arrow(loss, 476, 246, 556, 250, C.teal, "arrT");
    arrow(loss, 476, 152, 566, 214, C.purple, "arrP", "6 5");
    TX(loss, 500, 176, "stop-grad", { fs: 11.5, fill: C.purple });
    g4.push(loss);
    // removed queue
    var q = S("g", {}, g);
    S("rect", { x: 560, y: 356, width: 240, height: 46, rx: 8, fill: "none", stroke: C.dim, "stroke-dasharray": "5 5" }, q);
    TX(q, 680, 385, "memory queue (MoCo v1/v2)", { fs: 13, fill: C.dim, anchor: "middle" });
    S("line", { x1: 572, y1: 362, x2: 788, y2: 396, stroke: C.red, "stroke-width": 2.4 }, q);
    S("line", { x1: 788, y1: 362, x2: 572, y2: 396, stroke: C.red, "stroke-width": 2.4 }, q);
    var qnote = TX(g, 560, 428, "4096 in-batch negatives are enough — queue gone", { fs: 12.5, fill: C.dim });
    fade([{ at: 0.05, els: g1 }, { at: 0.25, els: g2 }, { at: 0.45, els: g3 },
      { at: 0.6, els: g4 }, { at: 0.78, els: [q, qnote] }], t);
  }

  // ---- Scene 5: framework comparison (Table 4) ----
  function s5(g, t) {
    var fws = [
      { n: "MoCo v3", c: C.teal, R: 73.8, S: 72.5, B: 76.5 },
      { n: "SimCLR", c: C.blue, R: 70.4, S: 69.0, B: 73.9 },
      { n: "BYOL", c: C.purple, R: 74.3, S: 71.0, B: 73.9 },
      { n: "SwAV", c: C.orange, R: 71.8, S: 67.1, B: 71.6 }
    ];
    var groups = [
      { l: "R-50 · 800-ep", k: "R", cx: 200 },
      { l: "ViT-S/16 · 300-ep", k: "S", cx: 480 },
      { l: "ViT-B/16 · 300-ep", k: "B", cx: 760 }
    ];
    var y0 = 400;
    S("line", { x1: 60, y1: y0, x2: 900, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    function yy(v) { return y0 - (v - 64) * (236 / 14); }
    for (var gi = 0; gi < groups.length; gi++) {
      var gx = groups[gi].cx - 107;
      for (var fi = 0; fi < fws.length; fi++) {
        var v = fws[fi][groups[gi].k];
        var grow = ease(clamp(t * 1.25 - gi * 0.12 - fi * 0.03, 0, 1));
        var h = (y0 - yy(v)) * grow;
        S("rect", { x: gx + fi * 56, y: y0 - h, width: 46, height: h, rx: 4,
          fill: fws[fi].c, opacity: 0.9 }, g);
        if (grow > 0.95) TX(g, gx + fi * 56 + 23, yy(v) - 7, v.toFixed(1),
          { fs: 12, fill: fws[fi].c, anchor: "middle" });
      }
      TX(g, groups[gi].cx, y0 + 24, groups[gi].l, { fs: 13.5, fill: C.sub, anchor: "middle" });
    }
    var leg = [];
    for (var li = 0; li < fws.length; li++) {
      var lx = 596 + li * 82;
      leg.push(S("rect", { x: lx, y: 122, width: 13, height: 13, rx: 3, fill: fws[li].c }, g));
      leg.push(TX(g, lx + 18, 133, fws[li].n, { fs: 12.5, fill: C.sub }));
    }
    fade([{ at: 0.1, els: leg }], t);
    var note = chip(g, 60, 122, "ViT-B: MoCo v3 76.5 vs 73.9 best rival", C.teal, 13.5);
    var caveat = TX(g, 60, 168, "(BYOL still leads on R-50: 74.3)", { fs: 12.5, fill: C.dim });
    fade([{ at: 0.8, els: [note] }, { at: 0.88, els: [caveat] }], t);
  }

  // ---- Scene 6: scaling the recipe (Fig. 8 table) ----
  function s6(g, t) {
    var series = [
      { n: "ViT baseline", c: C.blue, V: [73.4, 76.7, 77.6, 78.1] },
      { n: "ViT-BN", c: C.purple, V: [74.1, 77.5, 78.6, 79.1] },
      { n: "ViT-BN/7", c: C.teal, V: [77.0, 79.5, 81.0, null] }
    ];
    var models = ["ViT-S", "ViT-B", "ViT-L", "ViT-H"];
    var cxs = [180, 396, 612, 828];
    var y0 = 400;
    S("line", { x1: 60, y1: y0, x2: 900, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    function yy(v) { return y0 - (v - 72) * (230 / 10.5); }
    for (var mi = 0; mi < 4; mi++) {
      var gx = cxs[mi] - 74;
      for (var si = 0; si < 3; si++) {
        var v = series[si].V[mi];
        var grow = ease(clamp(t * 1.3 - mi * 0.1 - si * 0.04, 0, 1));
        if (v == null) {
          if (grow > 0.5) {
            S("rect", { x: gx + si * 52, y: yy(73), width: 42, height: 6, rx: 2,
              fill: "none", stroke: C.dim, "stroke-dasharray": "4 4" }, g);
            TX(g, gx + si * 52 + 21, yy(73) - 8, "–", { fs: 13, fill: C.dim, anchor: "middle" });
          }
          continue;
        }
        var h = (y0 - yy(v)) * grow;
        S("rect", { x: gx + si * 52, y: y0 - h, width: 42, height: h, rx: 4,
          fill: series[si].c, opacity: 0.9 }, g);
        if (grow > 0.95) TX(g, gx + si * 52 + 21, yy(v) - 7, v.toFixed(1),
          { fs: 11.5, fill: series[si].c, anchor: "middle" });
      }
      TX(g, cxs[mi], y0 + 24, models[mi], { fs: 13.5, fill: C.sub, anchor: "middle" });
    }
    var leg = [];
    for (var li = 0; li < series.length; li++) {
      var lx = 560 + li * 118;
      leg.push(S("rect", { x: lx, y: 122, width: 13, height: 13, rx: 3, fill: series[li].c }, g));
      leg.push(TX(g, lx + 18, 133, series[li].n, { fs: 12.5, fill: C.sub }));
    }
    fade([{ at: 0.1, els: leg }], t);
    var ft = chip(g, 60, 120, "fine-tune: ViT-B 83.2 · ViT-L 84.1", C.teal, 13.5);
    var sup = TX(g, 60, 166, "ViT-L self-supervised 77.6 > supervised ViT-L 76.5", { fs: 13, fill: C.sub });
    fade([{ at: 0.8, els: [ft] }, { at: 0.88, els: [sup] }], t);
  }
  var STEPS = [
    { cap: "More batch ≠ better: accuracy dips past 2048",
      foot: "Fig. 1 — MoCo v3, ViT-B/16, 100-epoch ImageNet, AdamW, lr=1.0e-4. Final linear probe: 1024→71.5, 2048→72.6, 4096→72.2, 6144→69.7.",
      build: s1 },
    { cap: "The instability is born in layer 1",
      foot: "Sec. 4.1 — gradient spikes appear first in the patch-projection layer and propagate to later layers; freezing it stops the cascade.",
      build: s2 },
    { cap: "Freeze the patch projection — every learning rate works",
      foot: "Fig. 5 — frozen random projection beats learned at lr 0.5/1.0/1.5e-4 (70.8/72.8/73.4 vs 70.4/72.2/71.7); SimCLR, BYOL and SwAV improve too.",
      build: s3 },
    { cap: "The whole recipe: two views, two encoders, one loss",
      foot: "MoCo v3 — symmetrized in-batch InfoNCE, batch 4096, τ = 0.2, loss ×2τ, momentum m = 0.99, no memory queue.",
      build: s4 },
    { cap: "On ViT, MoCo v3 beats every rival framework",
      foot: "Table 4 — ImageNet linear probe; R-50 rows use the improved implementation of [13]; all models see two 224×224 crops.",
      build: s5 },
    { cap: "Scale it: self-supervised ViTs keep climbing",
      foot: "Fig. 8 table — linear probe. BN = ViT-BN backbone; /7 = 7×7 patches. Fine-tuning: ViT-B 83.2, ViT-L 84.1.",
      build: s6 }
  ];

  var DUR = 2600, HOLD = 500;

  function mount(rootEl) {
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%",
      style: "display:block;font-family:ui-sans-serif,system-ui,sans-serif;" }, wrap);
    var defs = S("defs", {}, svg);
    var mids = [["arrS", C.sub], ["arrT", C.teal], ["arrR", C.red],
      ["arrP", C.purple], ["arrB", C.blue]];
    for (var mi = 0; mi < mids.length; mi++) {
      var mk = S("marker", { id: mids[mi][0], viewBox: "0 0 10 10", refX: 9, refY: 5,
        markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: mids[mi][1] }, mk);
    }
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MoCo v3 — stable contrastive training of ViTs", { fs: 33, w: 800 });
    var subTx = TX(svg, 40, 84, "", { fs: 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fs: 15, fill: C.dim });
    var stage = S("g", {}, svg);

    var q = new URLSearchParams(location.search);
    var sp = parseInt(q.get("step"), 10);
    if (!sp || sp < 1) sp = 1;
    var reduced = false;
    try { reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    var play = { playing: !reduced, idx: clamp(sp - 1, 0, STEPS.length - 1), last: 0, raf: 0 };

    function draw(idx, t) {
      while (stage.lastChild) stage.removeChild(stage.lastChild);
      var st = STEPS[idx];
      st.build(stage, clamp(t, 0, 1));
      subTx.textContent = "Scene " + (idx + 1) + " / " + STEPS.length + " — " + st.cap;
      footerTx.textContent = st.foot;
    }
    function frame(ts) {
      if (!play.playing) return;
      if (!play.last) play.last = ts;
      var e = ts - play.last;
      if (e >= DUR + HOLD) {
        play.idx = (play.idx + 1) % STEPS.length;
        play.last = ts;
        draw(play.idx, 0);
      } else {
        draw(play.idx, Math.min(1, e / DUR));
      }
      play.raf = requestAnimationFrame(frame);
    }
    function goto(idx) {
      play.idx = clamp(idx, 0, STEPS.length - 1);
      play.last = 0;
      draw(play.idx, play.playing ? 0 : 1);
      if (play.playing && !play.raf) play.raf = requestAnimationFrame(frame);
    }
    function btn(label, color, x, fn) {
      var b = S("g", { cursor: "pointer" }, svg);
      S("rect", { x: x, y: 452, width: 110, height: 32, rx: 8, fill: "none",
        stroke: color, "stroke-width": 1.5 }, b);
      var tx = TX(b, x + 55, 473, label, { fs: 14.5, w: 600, fill: color, anchor: "middle" });
      b.onclick = fn;
      return tx;
    }
    btn("◀ Prev", "#3b82f6", 600, function () { goto(play.idx - 1); });
    var pauseTx = btn(play.playing ? "Pause" : "Play", "#2dd4bf", 720, function () {
      play.playing = !play.playing;
      pauseTx.textContent = play.playing ? "Pause" : "Play";
      play.last = 0;
      if (play.playing) { play.raf = requestAnimationFrame(frame); }
      else { cancelAnimationFrame(play.raf); play.raf = 0; draw(play.idx, 1); }
    });
    btn("Next ▶", "#3b82f6", 840, function () { goto(play.idx + 1); });

    rootEl.appendChild(wrap);
    draw(play.idx, play.playing ? 0 : 1);
    if (play.playing) play.raf = requestAnimationFrame(frame);
    rootEl._pwaDestroy = function () {
      play.playing = false;
      if (play.raf) cancelAnimationFrame(play.raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    };
  }

  window.PaperAnim = { mount: mount };
})();