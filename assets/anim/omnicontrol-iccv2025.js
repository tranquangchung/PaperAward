/* Conservative Q-Learning for Offline RL (NeurIPS 2020) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/conservative-q-learning-neurips2020.js"></script> */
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
/* OminiControl (ICCV 2025) — scene definitions. Assembled into assets/anim/omnicontrol-iccv2025.js */

function appear(nodes, u, a, b) { show(nodes, clamp((u - a) / (b - a), 0, 1)); }

/* ---------- Scene 1: extra parameters (Table 1) ---------- */
step("Controlling a DiT usually bolts on big extra weights. This paper asks: how little can a control mechanism add?",
  "Table 1 — extra parameters when controlling FLUX.1", function (g) {
    var baseY = 400, maxH = 250, maxV = 3300;
    S("line", { x1: 80, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    var data = [
      { x: 140, v: 3300, col: C.red, top: "3,300M", n1: "ControlNetPro", n2: "27.5% of base" },
      { x: 340, v: 918, col: C.red, top: "918M", n1: "IP-Adapter", n2: "7.6%" },
      { x: 540, v: 612, col: C.orange, top: "612M", n1: "FLUX Tools", n2: "5.1%" },
      { x: 740, v: 14.5, col: C.teal, top: "14.5M", n1: "OminiControl", n2: "~0.1%" }
    ];
    var bars = data.map(function (d) {
      var b = bar(g, d.x, baseY, 110, d.col, d.v, maxV, maxH, d.top);
      var l1 = TX(g, d.x + 55, baseY + 26, d.n1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, d.x + 55, baseY + 46, d.n2, { "font-size": 13, fill: d.col === C.teal ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
      return { b: b, l1: l1, l2: l2 };
    });
    return {
      update: function (u) {
        for (var i = 0; i < bars.length; i++) {
          var e = clamp((u - i * 0.1) / 0.45, 0, 1);
          bars[i].b.set(e);
          show(bars[i].b.rect, e > 0 ? 1 : 0);
          show(bars[i].b.val, e > 0.05 ? 1 : 0);
          appear([bars[i].l1, bars[i].l2], u, 0.4, 0.7);
        }
      }
    };
  });

/* ---------- Scene 2: reuse the base model's own parts ---------- */
step("OminiControl reuses the base model's own frozen VAE and text encoder — no new encoders are trained.",
  "§3.1 — the minimal architecture", function (g) {
    var bImg = box(g, 60, 150, 220, 90, "Condition image\nedge / depth / mask / gray", C.orange);
    var bVae = box(g, 360, 150, 220, 90, "Base VAE encoder\nfrozen, unchanged", C.blue);
    var bTok = box(g, 660, 150, 220, 90, "Condition tokens c_I", C.teal);
    var bTxt = box(g, 60, 300, 220, 70, "Text prompt", C.orange);
    var bEnc = box(g, 360, 300, 220, 70, "Base text encoder\nfrozen, unchanged", C.blue);
    var bTtok = box(g, 660, 300, 220, 70, "Text tokens C_T", C.teal);
    var a1 = arrow(g, 280, 195, 360, 195, C.dim);
    var a2 = arrow(g, 580, 195, 660, 195, C.dim);
    var a3 = arrow(g, 280, 335, 360, 335, C.dim);
    var a4 = arrow(g, 580, 335, 660, 335, C.dim);
    var n1 = TX(g, 480, 432, "The only trainable parts: LoRA (rank 4) inside attention blocks.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 456, "Their weights start at 0 for non-condition tokens.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (u) {
        appear([bImg[0], bImg[1]], u, 0.0, 0.2);
        appear(a1, u, 0.15, 0.3); appear([bVae[0], bVae[1]], u, 0.2, 0.4);
        appear(a2, u, 0.35, 0.5); appear([bTok[0], bTok[1]], u, 0.4, 0.6);
        appear([bTxt[0], bTxt[1]], u, 0.1, 0.25);
        appear(a3, u, 0.25, 0.4); appear([bEnc[0], bEnc[1]], u, 0.3, 0.45);
        appear(a4, u, 0.45, 0.6); appear([bTtok[0], bTtok[1]], u, 0.5, 0.65);
        appear([n1, n2], u, 0.7, 0.9);
      }
    };
  });

/* ---------- Scene 3: one unified sequence ---------- */
step("Condition and text tokens join the image tokens in ONE sequence, so every block's attention sees them all.",
  "§3.2 — unified sequence vs. direct adding", function (g) {
    var head = TX(g, 480, 140, "One sequence for every DiT block:  [ X ; C_T ; C_I ]", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cells = [], i;
    for (i = 0; i < 14; i++) cells.push(S("rect", { x: 83 + i * 40, y: 200, width: 34, height: 34, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
    for (i = 0; i < 3; i++) cells.push(S("rect", { x: 83 + (14 + i) * 40, y: 200, width: 34, height: 34, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
    for (i = 0; i < 3; i++) cells.push(S("rect", { x: 83 + (17 + i) * 40, y: 200, width: 34, height: 34, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
    var lX = TX(g, 360, 264, "noisy image tokens X", { "font-size": 13, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var lT = TX(g, 700, 264, "text C_T", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var lI = TX(g, 820, 264, "cond. C_I", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var ar = arrow(g, 480, 242, 480, 316, C.dim);
    var bBlocks = box(g, 280, 320, 400, 64, "Every DiT block\nfull self-attention over the joint sequence", C.teal);
    var note = TX(g, 480, 432, "Injecting condition only into early blocks is not enough: F1 drops 0.38 → 0.23 (Table 3).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (u) {
        appear(head, u, 0.0, 0.15);
        for (var k = 0; k < cells.length; k++) appear(cells[k], u, 0.1 + k * 0.02, 0.2 + k * 0.02);
        appear([lX, lT, lI], u, 0.45, 0.6);
        appear(ar, u, 0.55, 0.7);
        appear([bBlocks[0], bBlocks[1]], u, 0.65, 0.8);
        appear(note, u, 0.8, 0.95);
      }
    };
  });

/* ---------- Scene 4: the position rule ---------- */
step("The only task-specific choice: where condition tokens sit. Aligned tasks share image positions; inpainting shifts them.",
  "§3.2, Fig 3b — shared vs. shifted positions (toy: 8 cells stand in for the 32×32 grid)", function (g) {
    var pA = box(g, 70, 130, 380, 270, "", C.blue);
    var pB = box(g, 510, 130, 380, 270, "", C.teal);
    var tA = TX(g, 260, 162, "Aligned tasks (colorization, depth)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var tB = TX(g, 700, 162, "Inpainting (non-aligned)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var sA = TX(g, 260, 186, "Δ = (0, 0): positions shared", { "font-size": 13, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var sB = TX(g, 700, 186, "Δ = (0, 32): shifted by one grid band", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    function row(x0, y, col, labels) {
      var rs = [], ls = [];
      for (var k = 0; k < 8; k++) {
        rs.push(S("rect", { x: x0 + k * 36, y: y, width: 30, height: 30, rx: 4, fill: "none", stroke: col, "stroke-width": 1.5, opacity: 0 }, g));
        ls.push(TX(g, x0 + k * 36 + 15, y + 46, labels[k], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      return rs.concat(ls);
    }
    var idx = ["0", "1", "2", "3", "4", "5", "6", "7"];
    var sh = ["32", "33", "34", "35", "36", "37", "38", "39"];
    var rA1 = row(119, 210, C.blue, idx);
    var rA2 = row(119, 280, C.teal, idx);
    var rB1 = row(559, 210, C.blue, idx);
    var rB2 = row(559, 280, C.teal, sh);
    var con = [];
    for (var k = 0; k < 7; k++) {
      con.push(arrow(g, 119 + k * 36 + 33, 246, 119 + k * 36 + 33, 272, C.dim));
      con.push(arrow(g, 559 + k * 36 + 33, 246, 559 + k * 36 + 33, 272, C.dim));
    }
    var note = TX(g, 480, 440, "Same tokens, same blocks — only the position encoding changes with the task (Fig 5).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (u) {
        appear([pA[0], pB[0]], u, 0.0, 0.12);
        appear([tA, tB], u, 0.08, 0.2);
        appear([sA, sB], u, 0.15, 0.28);
        appear(rA1.concat(rB1), u, 0.25, 0.45);
        appear(rA2.concat(rB2), u, 0.4, 0.6);
        appear(con, u, 0.55, 0.75);
        appear(note, u, 0.78, 0.92);
      }
    };
  });

/* ---------- Scene 5: the gamma dial ---------- */
step("A test-time dial: add log(γ) to attention logits between image and condition tokens — γ = 0 removes the condition.",
  "§3.3, Eq. 5–6, Fig 9 — condition strength", function (g) {
    var mx = 110, my = 170, cell = 26;
    var cap = TX(g, mx + 78, my - 14, "attention: rows & cols = X then C_I", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var bias = [], plain = [];
    for (var r = 0; r < 6; r++) {
      for (var c = 0; c < 6; c++) {
        var isB = (r < 3 && c >= 3) || (r >= 3 && c < 3);
        var rect = S("rect", { x: mx + c * cell, y: my + r * cell, width: cell - 3, height: cell - 3, rx: 3, fill: isB ? C.teal : "none", stroke: isB ? "none" : C.line, "stroke-width": 1, opacity: isB ? 0 : 1 }, g);
        if (isB) bias.push(rect); else plain.push(rect);
      }
    }
    var trk = S("line", { x1: 380, y1: 250, x2: 700, y2: 250, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
    var ticks = [];
    var tk = [[380, "0 — off"], [540, "1 — as trained"], [700, "2 — boost"]];
    for (var q = 0; q < tk.length; q++) {
      ticks.push(S("line", { x1: tk[q][0], y1: 244, x2: tk[q][0], y2: 256, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      ticks.push(TX(g, tk[q][0], 278, tk[q][1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var mark = S("circle", { cx: 380, cy: 250, r: 7, fill: C.teal, opacity: 0 }, g);
    var gt = TX(g, 380, 224, "γ = 0.0", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var st = [
      TX(g, 830, 190, "γ = 0: condition removed", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 830, 230, "γ = 1: exactly as trained", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 830, 270, "γ > 1: condition boosted", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 })
    ];
    var note = TX(g, 480, 400, "Bias blocks glow as γ grows — one dial at inference, no retraining (Fig 9).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (u) {
        appear(cap, u, 0.0, 0.1);
        var gm = ease(clamp(u / 0.8, 0, 1));
        for (var k = 0; k < bias.length; k++) bias[k].setAttribute("opacity", 0.12 + 0.78 * gm);
        appear([trk].concat(ticks), u, 0.1, 0.3);
        show(mark, u > 0.15 ? 1 : 0);
        show(gt, u > 0.15 ? 1 : 0);
        var gv = 2 * gm;
        mark.setAttribute("cx", 380 + 160 * gm);
        gt.setAttribute("x", 380 + 160 * gm);
        gt.textContent = "γ = " + gv.toFixed(1);
        appear([st[0]], u, 0.2, 0.35);
        appear([st[1]], u, 0.45, 0.6);
        appear([st[2]], u, 0.7, 0.85);
        appear(note, u, 0.85, 1.0);
      }
    };
  });

/* ---------- Scene 6: headline result — colorization MSE ---------- */
step("Headline: on colorization, OminiControl cuts MSE-to-condition from 994 to 73 — with ~0.1% extra parameters.",
  "Table 2 — colorization track, 5,000 COCO 2017 val images", function (g) {
    var baseY = 400, maxH = 230, maxV = 994;
    S("line", { x1: 180, y1: baseY, x2: 780, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    var b1 = bar(g, 250, baseY, 140, C.red, 994, maxV, maxH, "994");
    var b2 = bar(g, 560, baseY, 140, C.teal, 73, maxV, maxH, "73");
    var l1 = TX(g, 320, baseY + 26, "ControlNetPro", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var l2 = TX(g, 630, baseY + 26, "OminiControl", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var f1 = TX(g, 320, baseY + 46, "FID 30.38", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var f2 = TX(g, 630, baseY + 46, "FID 10.37", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var big = TX(g, 480, 210, "13.6× lower MSE", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 470, "MSE to the conditioning image (lower is better). Same training data, same base model.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (u) {
        var e1 = clamp(u / 0.4, 0, 1);
        b1.set(e1);
        show(b1.rect, e1 > 0 ? 1 : 0); show(b1.val, e1 > 0.05 ? 1 : 0);
        var e2 = clamp((u - 0.25) / 0.4, 0, 1);
        b2.set(e2);
        show(b2.rect, e2 > 0 ? 1 : 0); show(b2.val, e2 > 0.05 ? 1 : 0);
        appear([l1, f1], u, 0.35, 0.5);
        appear([l2, f2], u, 0.55, 0.7);
        appear(big, u, 0.7, 0.85);
        appear(note, u, 0.82, 0.95);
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
    TX(svg, 40, 54, "OminiControl: Minimal Control for DiTs", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Condition tokens join the DiT’s own attention · ICCV 2025 · Tan, Liu, Yang, Xue, Wang", { "font-size": 17, fill: C.sub });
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