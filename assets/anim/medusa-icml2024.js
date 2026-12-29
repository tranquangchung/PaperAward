/* Medusa: Multiple Decoding Heads (ICML 2024)
 * — Cai, Li, Geng, Peng, Lee, Chen & Dao.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/medusa-icml2024.js"></script>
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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
  /* ---------- scene 1: the bottleneck ---------- */
  step("Vanilla decoding streams the whole backbone for every single token.",
    "Medusa §1 / App. B: acceleration rate is 1.0 for standard auto-regressive decoding",
    function (gr) {
      panel(gr, 60, 130, 300, 250, { title: "Backbone weights in HBM", stroke: C.line });
      var rows = [];
      for (var r = 0; r < 5; r++) {
        rows.push(S("rect", { x: 90, y: 170 + r * 38, width: 240, height: 26, rx: 5,
          fill: "#1b2530", stroke: C.line }, gr));
      }
      TX(gr, 210, 410, "memory-bandwidth bound", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      var toks = ["The", "capital", "of", "France", "is", "Paris"];
      var cols = [], boxes = [];
      for (var i = 0; i < 6; i++) {
        var x = 420 + i * 85;
        boxes.push(S("rect", { x: x, y: 150, width: 70, height: 46, rx: 8,
          fill: "#141b23", stroke: C.line }, gr));
        TX(gr, x + 35, 178, "pass " + (i + 1), { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        cols.push(TX(gr, x + 35, 250, toks[i], { "text-anchor": "middle", fill: C.ink,
          "font-size": 17, "font-weight": 700, opacity: 0 }));
        if (i > 0) arrow(gr, x - 18, 173, 16, C.dim, 2).grow(1);
      }
      var rate = TX(gr, 420, 320, "rate = 1.0 token per step", { fill: C.orange, "font-size": 18, "font-weight": 700 });
      var note = TX(gr, 420, 352, "one weight-load per token — the GPU mostly waits", { fill: C.sub, "font-size": 14 });
      var big = arrow(gr, 370, 255, 40, C.red, 3);
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var e = ease(clamp(t * 7 - i, 0, 1));
            cols[i].setAttribute("opacity", e);
            boxes[i].setAttribute("stroke", e > 0.5 ? C.blue : C.line);
          }
          rate.setAttribute("opacity", ease(clamp(t * 7 - 5, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 7 - 5.5, 0, 1)));
          big.grow(ease(clamp(t * 3, 0, 1)));
          for (var r2 = 0; r2 < rows.length; r2++)
            rows[r2].setAttribute("opacity", 0.5 + 0.5 * ease(clamp(t * 2 - r2 * 0.1, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: five heads guess ahead ---------- */
  step("Medusa adds tiny single-layer heads on the last hidden state; head k reads t+k+1.",
    "Medusa §2.1.1 / Fig. 1: heads are one FFN layer + residual, SiLU, initialized to the LM head",
    function (gr) {
      panel(gr, 60, 130, 220, 120, { title: "Backbone", stroke: C.blue });
      TX(gr, 170, 178, "last hidden", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      eqLine(gr, 158, 208, [{ t: "h" }, { t: "t", m: "sub" }], { fill: C.ink });
      var cards = [
        ["LM head", "t+1", "It · I · As", C.blue],
        ["Medusa head 1", "t+2", "is · ' · the", C.teal],
        ["Medusa head 2", "t+3", "difficult · is · '", C.teal],
        ["Medusa head 3", "t+4", "not · difficult · a", C.teal],
        ["heads 4-5", "t+5 · t+6", "trained, pruned away when unused", C.dim]
      ];
      var cardEls = [], arrows = [];
      for (var i = 0; i < cards.length; i++) {
        var y = 110 + i * 68;
        var p = panel(gr, 400, y, 500, 58, { stroke: cards[i][3] === C.dim ? C.line : cards[i][3] });
        TX(gr, 420, y + 25, cards[i][0], { fill: cards[i][3], "font-size": 15, "font-weight": 700 });
        TX(gr, 420, y + 46, "predicts " + cards[i][1], { fill: C.dim, "font-size": 12 });
        cardEls.push(TX(gr, 640, y + 37, cards[i][2], { fill: C.ink, "font-size": 16 }));
        arrows.push(sarr(gr, 285, 190, 395, y + 29, C.dim, 2));
      }
      eqLine(gr, 60, 470, [
        { t: "p" }, { t: "(k)", m: "sup" }, { t: "t", m: "sub" },
        { t: " = softmax(W" }, { t: "(k)", m: "sup" }, { t: "2", m: "sub" },
        { t: " · (SiLU(W" }, { t: "(k)", m: "sup" }, { t: "1", m: "sub" },
        { t: " · h" }, { t: "t", m: "sub" }, { t: ") + h" }, { t: "t", m: "sub" }, { t: "))" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < cardEls.length; i++) {
            var e = ease(clamp(t * 6 - i, 0, 1));
            cardEls[i].setAttribute("opacity", e);
            arrows[i].grow(e);
          }
        }
      };
    });

  /* ---------- scene 3: tree attention ---------- */
  step("Top predictions form a candidate tree; one masked pass scores every branch at once.",
    "Medusa §2.1.2 / Fig. 6: optimized tree for Vicuna-7B has 64 nodes, depth 4",
    function (gr) {
      var N = [[480, 128], [300, 205], [480, 205], [660, 205],
        [240, 290], [360, 290], [480, 290], [600, 290], [720, 290],
        [300, 372], [420, 372], [540, 372], [660, 372]];
      var E = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7],
        [3, 7], [3, 8], [4, 9], [4, 10], [5, 11], [6, 11], [6, 12], [7, 12]];
      var red = [[0, 2], [2, 6], [6, 11]];
      var redSet = {};
      for (var q = 0; q < red.length; q++) redSet[red[q][0] + "-" + red[q][1]] = 1;
      var edges = [];
      for (var e2 = 0; e2 < E.length; e2++) {
        var a = N[E[e2][0]], b = N[E[e2][1]];
        var isRed = redSet[E[e2][0] + "-" + E[e2][1]];
        edges.push(sarr(gr, a[0], a[1] + 10, b[0], b[1] - 12, isRed ? C.red : C.line, isRed ? 3 : 1.5));
      }
      var dots = [];
      for (var i = 0; i < N.length; i++) {
        var onRed = i === 0 || i === 2 || i === 6 || i === 11;
        dots.push(S("circle", { cx: N[i][0], cy: N[i][1], r: 10,
          fill: onRed ? "#123128" : "#141b23", stroke: onRed ? C.red : C.line, "stroke-width": 1.5 }, gr));
      }
      TX(gr, 480, 112, "ctx", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var rt = [[498, 200, "It"], [498, 285, "is"], [438, 367, "difficult"]];
      for (var r2 = 0; r2 < rt.length; r2++)
        TX(gr, rt[r2][0], rt[r2][1], rt[r2][2], { fill: C.red, "font-size": 15, "font-weight": 700 });
      panel(gr, 60, 420, 380, 60, { stroke: C.line });
      TX(gr, 250, 445, "mask: a candidate sees only its ancestors", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      TX(gr, 250, 466, "one forward pass scores all candidates", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gr, 700, 445, "64 nodes · depth 4", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      TX(gr, 700, 468, "red = path that was right", { fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          for (var i = 0; i < edges.length; i++)
            edges[i].grow(ease(clamp(t * 5 - i * 0.12, 0, 1)));
          for (var d = 0; d < dots.length; d++)
            dots[d].setAttribute("opacity", ease(clamp(t * 6 - d * 0.05, 0, 1)));
        }
      };
    });

  /* ---------- scene 4: typical acceptance ---------- */
  step("Typical acceptance keeps confident tokens and drops uncertain ones.",
    "Medusa §2.3.1 / Fig. 5: threshold swept from 0.01 up to 0.25 on MT-Bench writing+roleplay",
    function (gr) {
      eqLine(gr, 60, 130, [
        { t: "p" }, { t: "orig", m: "sub" }, { t: "(x" }, { t: "n+k", m: "sub" },
        { t: " | x" }, { t: "1…n+k−1", m: "sub" }, { t: " > min(ε, δ · e" },
        { t: "−H", m: "sup" }, { t: ")" }
      ]);
      panel(gr, 70, 160, 470, 300, { stroke: C.line });
      var ptsB = [], ptsO = [];
      for (var i = 0; i <= 40; i++) {
        var x = 100 + i * 10.5;
        var yb = 220 + i * 2.2 + 22 * Math.sin(i * 0.55);
        var yo = 420 - i * 4.4 + 30 * Math.sin(i * 0.8 + 1.2);
        ptsB.push(x.toFixed(1) + "," + clamp(yb, 185, 440).toFixed(1));
        ptsO.push(x.toFixed(1) + "," + clamp(yo, 185, 440).toFixed(1));
      }
      var cB = S("polyline", { points: ptsB.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, gr);
      var cO = S("polyline", { points: ptsO.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, gr);
      S("line", { x1: 90, y1: 445, x2: 530, y2: 445, stroke: C.line }, gr);
      TX(gr, 95, 476, "0.01", { fill: C.dim, "font-size": 13 });
      TX(gr, 505, 476, "0.25", { fill: C.dim, "font-size": 13 });
      TX(gr, 300, 476, "posterior threshold ε", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(gr, 570, 200, "acc. rate", { fill: C.blue, "font-size": 14 });
      TX(gr, 570, 224, "MT-Bench score", { fill: C.orange, "font-size": 14 });
      var notes = [
        "first token: greedy, always accepted",
        "confident (low H): loose bar",
        "uncertain: entropy-scaled δ·e^-H",
        "emit the longest accepted prefix"
      ];
      var nl = [];
      for (var n2 = 0; n2 < notes.length; n2++)
        nl.push(TX(gr, 570, 280 + n2 * 40, notes[n2], { fill: C.sub, "font-size": 15 }));
      return {
        update: function (t) {
          cB.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
          cO.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
          for (var n = 0; n < nl.length; n++)
            nl[n].setAttribute("opacity", ease(clamp(t * 5 - n - 1, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: speedup ladder ---------- */
  step("Each ingredient pays: heads, then tree attention, then the optimized tree, then joint training.",
    "Medusa Table 3: ~1.5x → ~1.9x → ~2.2x → ~2.8x; Fig. 3a: 2.18x/2.33x (M1), 2.83x (M2)",
    function (gr) {
      var vals = [
        ["vanilla", 1.0, C.dim], ["heads", 1.5, C.blue], ["+tree attn", 1.9, C.blue],
        ["+opt. tree", 2.2, C.teal], ["MEDUSA-2", 2.8, C.teal]
      ];
      var base = 440, scale = 95;
      S("line", { x1: 90, y1: base - 1.0 * scale, x2: 880, y2: base - 1.0 * scale,
        stroke: C.dim, "stroke-dasharray": "6 6" }, gr);
      TX(gr, 890, base - 1.0 * scale + 5, "1.0x", { fill: C.dim, "font-size": 13 });
      var bars = [], labs = [], vl = [];
      for (var i = 0; i < vals.length; i++) {
        var x = 130 + i * 155, h = vals[i][1] * scale;
        bars.push(S("rect", { x: x, y: base, width: 90, height: 0, rx: 6, fill: vals[i][2] }, gr));
        labs.push(TX(gr, x + 45, base + 26, vals[i][0], { "text-anchor": "middle", fill: C.sub, "font-size": 14 }));
        vl.push(TX(gr, x + 45, base - h - 10, vals[i][1].toFixed(1) + "x",
          { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 }));
      }
      TX(gr, 130, 150, "speedup = acceleration rate / overhead", { fill: C.sub, "font-size": 16 });
      TX(gr, 130, 176, "wall-time, MT-Bench, batch size 1", { fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 5 - i * 0.8, 0, 1));
            var h = vals[i][1] * scale * e;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            vl[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: lossless 2.2x with frozen backbone; 2.3-2.8x with joint fine-tuning.",
    "Medusa abstract: over 2.2x (M1) and 2.3-2.8x (M2) without compromising generation quality",
    function (gr) {
      var big = TX(gr, 480, 200, "2.2× lossless · 2.3–2.8× with MEDUSA-2",
        { "text-anchor": "middle", fill: C.ink, "font-size": 34, "font-weight": 800 });
      var sub = TX(gr, 480, 240, "no draft model · no serving-stack change · one GPU to train",
        { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
      var chips = [
        ["quality 6.18 vs 6.17", C.teal], ["overhead 1.18–1.27×", C.blue],
        ["5 heads × 1 layer", C.orange], ["~5 h on one A100", C.teal]
      ];
      var cs = [];
      for (var i = 0; i < chips.length; i++) {
        var x = 105 + i * 195;
        var p = S("g", {}, gr);
        S("rect", { x: x, y: 300, width: 175, height: 52, rx: 12,
          fill: "#141b23", stroke: chips[i][1], "stroke-width": 1.5 }, p);
        TX(p, x + 87, 332, chips[i][0], { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
        cs.push(p);
      }
      TX(gr, 480, 420, "Vicuna-7B/13B · Zephyr-7B · Vicuna-33B — MT-Bench judged by GPT-4",
        { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          big.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          sub.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
          for (var i = 0; i < cs.length; i++)
            cs[i].setAttribute("opacity", ease(clamp(t * 5 - i - 1, 0, 1)));
        }
      };
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Medusa: Multiple Decoding Heads", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Cai et al. — ICML 2024 — five heads guess ahead; one tree-attention pass verifies; 2.2-2.8x faster", { "font-size": 14, fill: C.sub });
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
