/* iTransformer (ICLR 2024) — Liu et al. (THU; arXiv 2310.06625).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/itransformer-iclr2024.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }  /* ---------- scene 1: the problem — temporal tokens mix sensors ---------- */
  step("One token per timestamp fuses unrelated sensors",
    "Simultaneous readings are not simultaneous events; sensors differ in units and lag each other.",
    function (g) {
      var pL = panel(g, 60, 130, 280, 300, { title: "Input  X in R^(T x N)" });
      TX(pL, 96, 178, "variates →", { "font-size": 14, fill: C.dim });
      TX(pL, 70, 210, "time", { "font-size": 14, fill: C.dim, transform: "rotate(-90 70 210)" });
      var cells = [], hiCol = 2, hlRect = null;
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 4; c++) {
          var v = 0.12 + 0.5 * pr(r * 7 + c * 13 + 3);
          cells.push(S("rect", { x: 96 + c * 52, y: 190 + r * 36, width: 50, height: 34,
            fill: "rgba(90,167,240," + (0.10 + 0.35 * v).toFixed(2) + ")",
            stroke: C.line, "stroke-width": 1 }, pL));
        }
      }
      hlRect = S("rect", { x: 96 + hiCol * 52, y: 190, width: 50, height: 216, rx: 4,
        fill: "rgba(244,88,122,0.18)", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, pL);
      var colLab = TX(pL, 96, 424, "one column = one timestamp", { "font-size": 14, fill: C.red, opacity: 0 });
      var ar = arrow(g, 360, 280, 180, C.red);
      var pR = panel(g, 560, 130, 340, 300, { title: "Temporal token at step t" });
      var vals = ["s1", "s2", "s3", "s4"];
      var vcells = [], vlabs = [];
      for (var i = 0; i < 4; i++) {
        vcells.push(S("rect", { x: 640, y: 190 + i * 46, width: 180, height: 40, rx: 6,
          fill: "rgba(244,88,122,0.16)", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, pR));
        vlabs.push(TX(pR, 730, 216 + i * 46, "all variates of t:  " + vals[i] + " …", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var warn = TX(pR, 730, 402, "mixed units · misaligned events", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          hlRect.setAttribute("opacity", ease(t * 2.5));
          colLab.setAttribute("opacity", ease(t * 2));
          var e1 = ease((t - 0.25) / 0.3); ar.grow(e1);
          for (var i = 0; i < 4; i++) {
            var e = ease((t - 0.45 - i * 0.08) / 0.25);
            vcells[i].setAttribute("opacity", e);
            vlabs[i].setAttribute("opacity", e);
          }
          warn.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  /* ---------- scene 2: the inversion — transpose the matrix ---------- */
  step("Transpose: one token per variate series",
    "Each token holds a whole lookback series; temporal order lives inside it, no position encoding.",
    function (g) {
      var pL = panel(g, 60, 130, 280, 300, { title: "Input  X in R^(T x N)" });
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 4; c++) {
          var v = 0.12 + 0.5 * pr(r * 7 + c * 13 + 3);
          S("rect", { x: 96 + c * 52, y: 190 + r * 36, width: 50, height: 34,
            fill: "rgba(90,167,240," + (0.10 + 0.35 * v).toFixed(2) + ")",
            stroke: C.line, "stroke-width": 1 }, pL);
        }
      }
      var hlRect = S("rect", { x: 96, y: 190 + 2 * 36, width: 208, height: 34, rx: 4,
        fill: "rgba(45,212,167,0.20)", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var rowLab = TX(g, 96, 452, "one row = one variate's whole history", { "font-size": 14, fill: C.teal, opacity: 0 });
      var ar = arrow(g, 360, 280, 180, C.teal);
      var transLab = TX(g, 400, 262, "transpose", { "font-size": 15, fill: C.teal, opacity: 0 });
      var pR = panel(g, 560, 130, 340, 300, { title: "N variate tokens" });
      var bars = [], labels = [];
      for (var i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 585, y: 180 + i * 52, width: 290, height: 38, rx: 8,
          fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, pR));
        labels.push(TX(pR, 730, 205 + i * 52, "series " + (i + 1) + "  →  MLP  →  D-dim token",
          { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var note = TX(pR, 730, 410, "no positional embedding needed", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          hlRect.setAttribute("opacity", ease(t * 2.5));
          rowLab.setAttribute("opacity", ease(t * 2));
          var e1 = ease((t - 0.25) / 0.3); ar.grow(e1);
          transLab.setAttribute("opacity", ease((t - 0.3) / 0.25));
          for (var i = 0; i < 4; i++) {
            var e = ease((t - 0.45 - i * 0.09) / 0.25);
            bars[i].setAttribute("opacity", e);
            labels[i].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  /* ---------- scene 3: one inverted block ---------- */
  step("Attention correlates variates; FFN encodes series",
    "Residual links + LayerNorm after each sublayer — LayerNorm is per-token (Eq. 2).",
    function (g) {
      var p1 = panel(g, 40, 130, 200, 300, { title: "tokens  H" });
      var toks = [];
      for (var i = 0; i < 4; i++) {
        toks.push(S("rect", { x: 60, y: 190 + i * 56, width: 160, height: 36, rx: 6,
          fill: "rgba(90,167,240,0.14)", stroke: C.blue, "stroke-width": 1.5 }, p1));
        TX(p1, 140, 214 + i * 56, "variate " + (i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      var a1 = arrow(g, 250, 280, 55, C.teal);
      var p2 = panel(g, 310, 130, 290, 300, { title: "self-attention over variates" });
      var heat = [], corr = [[0.9, 0.6, -0.4, 0.2], [0.6, 0.9, -0.2, 0.5], [-0.4, -0.2, 0.9, -0.5], [0.2, 0.5, -0.5, 0.9]];
      var hx = 310 + (290 - 176) / 2, hy = 185;
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var v = corr[r][c], av = Math.abs(v);
          heat.push(S("rect", { x: hx + c * 44, y: hy + r * 44, width: 42, height: 42,
            fill: v >= 0 ? "rgba(45,212,167," + (0.12 + 0.75 * av).toFixed(2) + ")"
                         : "rgba(244,88,122," + (0.12 + 0.75 * av).toFixed(2) + ")",
            stroke: C.line, "stroke-width": 1, opacity: 0 }, p2));
        }
      }
      var cap2 = TX(p2, 455, 390, "score A(i,j) ∝ sensor correlation", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a2 = arrow(g, 610, 280, 55, C.orange);
      var p3 = panel(g, 670, 130, 250, 300, { title: "feed-forward per token" });
      S("rect", { x: 695, y: 185, width: 200, height: 30, rx: 6, fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 1.5 }, p3);
      TX(p3, 795, 206, "series representation", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      sarr(p3, 795, 220, 795, 258, C.orange, 2.5).grow(1);
      S("rect", { x: 695, y: 262, width: 200, height: 52, rx: 8, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, p3);
      TX(p3, 795, 294, "FFN (shared MLP)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      sarr(p3, 795, 318, 795, 352, C.orange, 2.5).grow(1);
      S("rect", { x: 695, y: 356, width: 200, height: 30, rx: 6, fill: "rgba(245,166,35,0.14)", stroke: C.orange, "stroke-width": 1.5 }, p3);
      TX(p3, 795, 377, "encoded for forecasting", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          a1.grow(ease((t - 0.1) / 0.25));
          a2.grow(ease((t - 0.55) / 0.25));
          for (var i = 0; i < heat.length; i++) {
            heat[i].setAttribute("opacity", ease((t - 0.25 - i * 0.02) / 0.2));
          }
          cap2.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });  /* ---------- scene 4: stack L blocks and project to the future ---------- */
  step("Stack L blocks, project tokens to the future",
    "Generation is delegated to linear layers — as DLinear and TiDE showed.",
    function (g) {
      var p1 = panel(g, 60, 130, 260, 300, { title: "L inverted blocks" });
      var blocks = [], bnames = [], bfns = [];
      for (var i = 0; i < 3; i++) {
        blocks.push(S("rect", { x: 90, y: 180 + i * 68, width: 200, height: 52, rx: 8,
          fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, p1));
        bnames.push(TX(p1, 190, 202 + i * 68, "block " + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        bfns.push(TX(p1, 190, 222 + i * 68, "attn  +  FFN", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var xL = TX(p1, 300, 300, "× L", { "font-size": 18, fill: C.teal, "font-weight": 700, opacity: 0 });
      var a1 = arrow(g, 330, 280, 50, C.teal);
      var p2 = panel(g, 390, 130, 210, 300, { title: "Projection" });
      S("rect", { x: 415, y: 240, width: 160, height: 60, rx: 8, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, p2);
      TX(p2, 495, 266, "MLP", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(p2, 495, 288, "D dims → S steps", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a2 = arrow(g, 610, 280, 50, C.orange);
      var p3 = panel(g, 670, 130, 250, 300, { title: "Forecast  Ŷ in R^(S x N)" });
      var fut = S("rect", { x: 700, y: 175, width: 190, height: 225, rx: 6, fill: "none",
        stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, p3);
      var ocells = [];
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 4; c++) {
          var v = 0.15 + 0.6 * pr(r * 11 + c * 5 + 40);
          ocells.push(S("rect", { x: 706 + c * 46, y: 182 + r * 35, width: 42, height: 30,
            fill: "rgba(45,212,167," + (0.10 + 0.45 * v).toFixed(2) + ")",
            stroke: C.line, "stroke-width": 1, opacity: 0 }, p3));
        }
      }
      var futLab = TX(p3, 795, 424, "dashed future = generated S steps", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease((t - 0.05 - i * 0.1) / 0.2);
            blocks[i].setAttribute("opacity", e);
            bnames[i].setAttribute("opacity", e);
            bfns[i].setAttribute("opacity", e);
          }
          xL.setAttribute("opacity", ease((t - 0.35) / 0.2));
          a1.grow(ease((t - 0.45) / 0.2));
          a2.grow(ease((t - 0.6) / 0.2));
          fut.setAttribute("opacity", ease((t - 0.65) / 0.2));
          futLab.setAttribute("opacity", ease((t - 0.7) / 0.2));
          for (var k = 0; k < ocells.length; k++) {
            ocells[k].setAttribute("opacity", ease((t - 0.7 - k * 0.006) / 0.15));
          }
        }
      };
    });

  /* ---------- scene 5: headline result ---------- */
  step("Inverted vanilla Transformer = new state of the art",
    "Traffic MSE 0.428 — and every attention variant improves when inverted (Table 2).",
    function (g) {
      var pL = panel(g, 50, 130, 560, 320, { title: "Traffic dataset — MSE (lower is better)" });
      var data = [["DLinear", 0.625, C.dim], ["Crossformer", 0.550, C.dim], ["PatchTST", 0.481, C.blue], ["iTransformer", 0.428, C.teal]];
      var bars = [], vlab = [];
      for (var i = 0; i < data.length; i++) {
        TX(pL, 190, 200 + i * 58 + 22, data[i][0], { "font-size": 16, fill: data[i][2] === C.dim ? C.sub : C.ink, "text-anchor": "end", "font-weight": data[i][2] === C.teal ? 700 : 400 });
        bars.push(S("rect", { x: 200, y: 200 + i * 58, width: 2, height: 32, rx: 5,
          fill: data[i][2] === C.dim ? "#3a4552" : data[i][2], opacity: data[i][2] === C.teal ? 0.95 : 0.65 }, pL));
        vlab.push(TX(pL, 210, 223 + i * 58, "", { "font-size": 16, fill: C.ink, opacity: 0 }));
      }
      var pR = panel(g, 640, 130, 280, 320, { title: "The inversion is free" });
      var lines = ["ECL: Transformer", "  0.277 → 0.178 (Table 2)", "PEMS: 0.119 vs 0.217", "  (PatchTST, Table 1)", "Lookback 720 finally", "  helps (Figure 6)"];
      var lts = [];
      for (var j = 0; j < lines.length; j++) {
        lts.push(TX(pR, 665, 190 + j * 34, lines[j], { "font-size": 15, fill: j % 2 === 0 ? C.sub : C.ink, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease((t - 0.08 - i * 0.12) / 0.28);
            var w = (data[i][1] / 0.7) * 380 * e;
            bars[i].setAttribute("width", Math.max(2, w));
            vlab[i].setAttribute("x", 210 + w + 8);
            vlab[i].textContent = data[i][1].toFixed(3);
            vlab[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          for (var j = 0; j < lts.length; j++) {
            lts[j].setAttribute("opacity", ease((t - 0.5 - j * 0.06) / 0.2));
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "iTransformer: Inverted Transformers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al.: transpose the matrix — one token per variate series; attention correlates sensors", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();