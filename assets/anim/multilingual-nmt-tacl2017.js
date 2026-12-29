/* Multilingual Neural Machine Translation System: Enabling Zero-Shot Translation (TACL 2017)
 * — Johnson, Schuster, Le, Krikun, Wu, ... Hughes, Dean. Google Brain / Google Research.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/multilingual-nmt-tacl2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* ---------- scene 1: the per-pair zoo problem ---------- */
  step("Back in 2016: one model per language pair meant a quadratic zoo",
    "100 languages, one model per pair - serving and retraining costs explode",
    function (g) {
      var langs = ["En", "De", "Fr", "Es", "Pt", "Ja", "Ko", "Tr", "Ru", "Zh"];
      var cx = 250, cy = 300, R = 175;
      var pos = [];
      langs.forEach(function (L, i) {
        var a = (i / langs.length) * Math.PI * 2 - Math.PI / 2;
        pos.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
      });
      var lines = [];
      for (var i = 0; i < langs.length; i++) {
        for (var j = i + 1; j < langs.length; j++) {
          lines.push(S("line", {
            x1: pos[i][0], y1: pos[i][1], x2: pos[j][0], y2: pos[j][1],
            stroke: C.line, "stroke-width": 1.2, opacity: 0
          }, g));
        }
      }
      var dots = [];
      langs.forEach(function (L, i) {
        var d = S("g", { opacity: 0 }, g);
        S("circle", { cx: pos[i][0], cy: pos[i][1], r: 21, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, d);
        TX(d, pos[i][0], pos[i][1] + 5, L, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        dots.push(d);
      });
      TX(g, 720, 122, "every arrow = a separately trained,",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 720, 140, "served, updated NMT model",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cards = [
        { big: "100", lab: "languages in production", col: C.blue },
        { big: "200+", lab: "hub models already served", col: C.orange },
        { big: "pairs²", lab: "models at 100 languages", col: C.red }
      ];
      var cardEls = [];
      cards.forEach(function (cd, i) {
        var x = 540, y = 150 + i * 95;
        var p = panel(g, x, y, 360, 78, { stroke: cd.col, tcolor: cd.col });
        TX(p, x + 24, y + 48, cd.big, { "font-size": 26, "font-weight": 800, fill: cd.col });
        TX(p, x + 150, y + 47, cd.lab, { "font-size": 15, fill: C.sub });
        p.setAttribute("opacity", 0);
        cardEls.push(p);
      });
      var qTx = TX(g, 720, 452, "what if ONE model spoke them all?",
        { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return {
        update: function (e) {
          dots.forEach(function (d, i) {
            d.setAttribute("opacity", String(clamp(e * 4 - i * 0.25, 0, 1)));
          });
          lines.forEach(function (ln, i) {
            ln.setAttribute("opacity", String(clamp(e * 2.2 - 0.6, 0, 1) * 0.9));
          });
          cardEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.5, 0, 1)));
          });
          qTx.setAttribute("opacity", String(clamp((e - 0.7) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: the <2es> token trick ---------- */
  step("The whole architecture change: one token naming the target language",
    "shared 32k wordpieces - the model is otherwise standard GNMT: 8-layer LSTM, 1024 nodes, 255M params",
    function (g) {
      /* input sentence */
      var inp = panel(g, 60, 118, 330, 78, { title: "input (one batch, many languages)" });
      var tok = TX(inp, 84, 176, "<2es>", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(inp, 160, 176, "How are you?", { "font-size": 17, fill: C.ink });
      /* shared vocab */
      var voc = panel(g, 60, 210, 330, 114, { title: "shared 32k wordpiece vocabulary" });
      var chips = ["<2es>", "<2ja>", "<2ko>", "How", " are", " you", "?", ".", "…"];
      chips.forEach(function (c, i) {
        var x = 78 + (i % 5) * 62, y = 268 + Math.floor(i / 5) * 30;
        var ch = S("g", {}, voc);
        S("rect", { x: x, y: y - 17, width: 56, height: 23, rx: 6,
          fill: c === "<2es>" ? "#123328" : "#1a232e", stroke: c === "<2es>" ? C.teal : C.line }, ch);
        TX(ch, x + 28, y, c, { "font-size": 12, "text-anchor": "middle", fill: c === "<2es>" ? C.teal : C.sub });
      });
      /* encoder */
      var enc = panel(g, 450, 120, 200, 250, { title: "encoder", tcolor: C.blue });
      var eb = [];
      for (var i = 0; i < 8; i++) {
        eb.push(S("rect", { x: 478, y: 160 + i * 25, width: 144, height: 14, rx: 4,
          fill: C.blue, opacity: 0.35 + i * 0.07 }, enc));
      }
      TX(enc, 550, 358, "8 LSTM layers", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* attention */
      var attTx = TX(g, 700, 250, "attention", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var attAr1 = sarr(g, 660, 220, 745, 220, C.orange, 2.5);
      var attAr2 = sarr(g, 745, 240, 660, 240, C.orange, 2.5);
      /* decoder */
      var dec = panel(g, 780, 120, 130, 250, { title: "decoder", tcolor: C.teal });
      var db = [];
      for (var k = 0; k < 8; k++) {
        db.push(S("rect", { x: 798, y: 160 + k * 25, width: 94, height: 14, rx: 4,
          fill: C.teal, opacity: 0.35 + k * 0.07 }, dec));
      }
      /* output sentence */
      var outTx = TX(g, 845, 393, "output: ¿Cómo estás?", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var flow = sarr(g, 400, 152, 442, 180, C.sub, 2.5);
      var flow2 = sarr(g, 400, 260, 442, 230, C.sub, 2.5);
      var flow3 = sarr(g, 660, 290, 772, 290, C.sub, 2.5);
      /* bottom chips */
      var chips2 = [
        { t: "255M params (single-pair size)", col: C.blue },
        { t: "1024 nodes", col: C.sub },
        { t: "one target token per sentence", col: C.teal }
      ];
      var chipEls = [];
      chips2.forEach(function (c, i) {
        var x = 60 + i * 295;
        var p = panel(g, x, 400, 280, 56, { stroke: c.col });
        TX(p, x + 140, 434, c.t, { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
        p.setAttribute("opacity", 0);
        chipEls.push(p);
      });
      return {
        update: function (e) {
          var a1 = clamp(e * 3, 0, 1);
          tok.setAttribute("opacity", String(clamp(e * 5, 0, 1)));
          flow.grow(a1); flow2.grow(a1); flow3.grow(clamp(e * 3 - 0.6, 0, 1));
          attAr1.grow(clamp(e * 3 - 0.8, 0, 1)); attAr2.grow(clamp(e * 3 - 0.8, 0, 1));
          chipEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - 1.2 - i * 0.3, 0, 1)));
          });
          outTx.setAttribute("opacity", String(clamp(e * 3 - 1.6, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: many-to-one wins, one-to-many pays ---------- */
  step("Many-to-one is a free win; one-to-many costs the decoder",
    "Table 1 and Table 2 - BLEU differences, multilingual minus single-pair baselines",
    function (g) {
      function diffPanel(x, title, tcol, rows) {
        var p = panel(g, x, 110, 420, 340, { title: title, tcolor: tcol, stroke: tcol });
        var zero = x + 250;
        S("line", { x1: zero, y1: 150, x2: zero, y2: 420, stroke: C.dim, "stroke-width": 1.5 }, p);
        var sc = 55, bars = [];
        rows.forEach(function (r, i) {
          var y = 172 + i * 66;
          TX(p, x + 18, y - 8, r.n, { "font-size": 14, fill: C.sub });
          var w = r.v * sc;
          var bar = S("rect", {
            x: r.v >= 0 ? zero : zero, y: y, width: 0, height: 20, rx: 4,
            fill: r.v >= 0 ? C.teal : C.red
          }, p);
          var tx2 = TX(p, 0, y + 15, r.s, { "font-size": 14, "font-weight": 700, fill: r.v >= 0 ? C.teal : C.red });
          if (r.v < 0) tx2.setAttribute("text-anchor", "end");
          bars.push({ bar: bar, tx: tx2, zero: zero, w: w, sc: r.v >= 0 ? 1 : -1 });
        });
        return { p: p, bars: bars };
      }
      var left = diffPanel(60, "many-to-one: shared TARGET side", C.teal, [
        { n: "French→English", v: 1.27, s: "+1.27" },
        { n: "Portuguese→English", v: 0.79, s: "+0.79" },
        { n: "Spanish→English", v: 0.73, s: "+0.73" },
        { n: "Japanese→English", v: 0.46, s: "+0.46" }
      ]);
      var right = diffPanel(510, "one-to-many: shared SOURCE side", C.orange, [
        { n: "English→Spanish", v: 0.90, s: "+0.90" },
        { n: "English→Japanese", v: 0.07, s: "+0.07" },
        { n: "English→French", v: -2.11, s: "-2.11" },
        { n: "English→German", v: -2.06, s: "-2.06" }
      ]);
      var note = TX(g, 480, 478, "every multilingual model here has the SAME parameter budget as one baseline",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (e) {
          [left, right].forEach(function (side, si) {
            side.bars.forEach(function (b, i) {
              var t = clamp(e * 2.4 - i * 0.3 - si * 0.15, 0, 1);
              var w = Math.abs(b.w) * ease(t);
              b.bar.setAttribute("x", String(b.sc > 0 ? b.zero : b.zero - w));
              b.bar.setAttribute("width", String(Math.max(0.01, w)));
              b.tx.setAttribute("x", String(b.sc > 0 ? b.zero + w + 8 : b.zero - w - 8));
              b.tx.setAttribute("opacity", String(t));
            });
          });
          note.setAttribute("opacity", String(clamp((e - 0.7) * 4, 0, 1)));
        }
      };
    });  /* ---------- scene 4: the 12-pair large-scale run ---------- */
  step("Scale it up: 12 production pairs, one model, one twelfth of the training",
    "Table 4 - average relative BLEU gap vs the sum of twelve dedicated models shrinks with size",
    function (g) {
      /* left: twelve small squares -> one big square */
      var pL = panel(g, 60, 110, 400, 286, { title: "12 dedicated models" });
      var sqs = [];
      for (var i = 0; i < 12; i++) {
        var x = 80 + (i % 6) * 60, y = 150 + Math.floor(i / 6) * 34;
        var s = S("rect", { x: x, y: y, width: 50, height: 26, rx: 6, fill: "#1a232e", stroke: C.blue, opacity: 0 }, pL);
        sqs.push(s);
      }
      var totTx = TX(pL, 260, 232, "255M each - 3B parameters total", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var big = S("rect", { x: 200, y: 276, width: 120, height: 58, rx: 12, fill: "#123328", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var bigTx = TX(g, 260, 312, "1 model", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var bigTx2 = TX(g, 260, 258, "", { "font-size": 16, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var bigTx3 = TX(g, 260, 366, "255M - 650M parameters", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var merge = sarr(g, 260, 244, 260, 268, C.teal, 3);
      /* right: gap bars by model size */
      var pR = panel(g, 510, 110, 410, 250, { title: "avg BLEU gap vs dedicated (Table 4)", tcolor: C.orange });
      var sizes = [
        { n: "255M", v: 5.6, col: C.red },
        { n: "367M", v: 4.7, col: C.orange },
        { n: "499M", v: 3.1, col: C.orange },
        { n: "650M", v: 2.5, col: C.teal }
      ];
      var bars = [];
      sizes.forEach(function (s, i) {
        var y = 165 + i * 44;
        TX(pR, 528, y + 15, s.n, { "font-size": 14, fill: C.sub });
        var bar = S("rect", { x: 590, y: y, width: 0.01, height: 22, rx: 5, fill: s.col }, pR);
        var tx = TX(pR, 0, y + 16, "-" + s.v + "%", { "font-size": 14, "font-weight": 700, fill: s.col });
        bars.push({ bar: bar, tx: tx, w: s.v * 42 });
      });
      var chips = [
        { t: "training time: 1/12 of the dedicated sum", col: C.teal },
        { t: "each pair still sees 1/12 of its own data", col: C.sub }
      ];
      var chipEls = [];
      chips.forEach(function (c, i) {
        var x = 60 + i * 455;
        var p = panel(g, x, 404, 425, 48, { stroke: c.col });
        TX(p, x + 212, 434, c.t, { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        p.setAttribute("opacity", 0);
        chipEls.push(p);
      });
      var punch = TX(g, 480, 476, "a single 255M model doing the job of twelve 3B-worth of models",
        { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return {
        update: function (e) {
          sqs.forEach(function (s, i) { s.setAttribute("opacity", String(clamp(e * 4 - i * 0.15, 0, 1))); });
          totTx.setAttribute("opacity", String(clamp(e * 3 - 1, 0, 1)));
          merge.grow(clamp(e * 2.5 - 0.8, 0, 1));
          [big, bigTx, bigTx2, bigTx3].forEach(function (n, i) {
            n.setAttribute("opacity", String(clamp(e * 2.5 - 1.3 - i * 0.1, 0, 1)));
          });
          bars.forEach(function (b, i) {
            var t = clamp(e * 2.4 - i * 0.3, 0, 1);
            b.bar.setAttribute("width", String(Math.max(0.01, b.w * ease(t))));
            b.tx.setAttribute("x", String(590 + b.w * ease(t) + 8));
            b.tx.setAttribute("opacity", String(t));
          });
          chipEls.forEach(function (p, i) { p.setAttribute("opacity", String(clamp(e * 3 - 1.6 - i * 0.3, 0, 1))); });
          punch.setAttribute("opacity", String(clamp((e - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: zero-shot Portuguese to Spanish ---------- */
  step("The headline: Portuguese to Spanish with zero Spanish-Portuguese data",
    "Table 5 - a model trained only on Pt→En and En→Es decodes Pt→Es directly",
    function (g) {
      var rows = [
        { n: "(a) PBMT via English", v: 28.99, col: C.dim, tag: "two hops" },
        { n: "(b) NMT via English", v: 30.91, col: C.dim, tag: "two hops" },
        { n: "(c) NMT on real Pt→Es data", v: 31.50, col: C.blue, tag: "reference" },
        { n: "(d) Model 1 zero-shot (Pt→En, En→Es)", v: 21.62, col: C.orange, tag: "one hop" },
        { n: "(e) Model 2 zero-shot (En↔{Es,Pt})", v: 24.75, col: C.orange, tag: "one hop" },
        { n: "(f) Model 2 + small dose of real data", v: 31.77, col: C.teal, tag: "best" }
      ];
      var x0 = 320, wmax = 500, vmax = 35;
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 128 + i * 52;
        TX(g, 40, y + 16, r.n, { "font-size": 14.5, fill: C.sub });
        var bar = S("rect", { x: x0, y: y, width: 0.01, height: 24, rx: 5, fill: r.col }, g);
        var tx = TX(g, 0, y + 17, "", { "font-size": 14, "font-weight": 700, fill: r.col });
        var tg = TX(g, 905, y + 17, r.tag, { "font-size": 12.5, "text-anchor": "end", fill: C.dim });
        bars.push({ bar: bar, tx: tx, tg: tg, w: (r.v / vmax) * wmax, s: r.v });
      });
      var note = TX(g, 480, 462, "one hop, half the decode time - and after a tiny dose of real data: best of all",
        { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return {
        update: function (e) {
          bars.forEach(function (b, i) {
            var t = clamp(e * 2.2 - i * 0.22, 0, 1);
            var w = b.w * ease(t);
            b.bar.setAttribute("width", String(Math.max(0.01, w)));
            b.tx.setAttribute("x", String(x0 + w + 8));
            b.tx.setAttribute("opacity", String(t));
            b.tx.textContent = b.s.toFixed(2);
            b.tg.setAttribute("opacity", String(t * 0.9));
          });
          note.setAttribute("opacity", String(clamp((e - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: the interlingua + headline ---------- */
  step("Why it works: the languages meet in a shared interlingua",
    "t-SNE of sentence embeddings: clusters follow meaning, and inside each cluster the source language is visible",
    function (g) {
      var tiles = [
        { big: "1", small: "model for 100 languages", col: C.teal },
        { big: "255M", small: "vs 3B of dedicated models", col: C.blue },
        { big: "24.75", small: "Pt→Es zero-shot BLEU", col: C.orange },
        { big: "9,978", small: "steps in the t-SNE map", col: C.sub }
      ];
      var tileEls = [];
      tiles.forEach(function (t, i) {
        var x = 60 + i * 220, y = 110;
        var p = panel(g, x, y, 200, 130, { stroke: t.col, tcolor: t.col });
        TX(p, x + 100, y + 62, t.big, { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: t.col });
        TX(p, x + 100, y + 98, t.small, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        p.setAttribute("opacity", 0);
        tileEls.push(p);
      });
      /* mini t-SNE: three intermixed clusters */
      var pL = panel(g, 60, 270, 440, 165, { title: "74 sentences, 6 directions, 9,978 embeddings" });
      var rng = 0;
      function rnd() { rng = (rng * 9301 + 49297) % 233280; return rng / 233280; }
      var pts = [];
      [[110, 340], [230, 375], [350, 330]].forEach(function (c, ci) {
        var cols = [C.blue, C.teal, C.orange];
        for (var i = 0; i < 34; i++) {
          var px = c[0] + (rnd() - 0.5) * 70, py = c[1] + (rnd() - 0.5) * 55;
          var dot = S("circle", { cx: px, cy: py, r: 3.2, fill: cols[(i + ci) % 3], opacity: 0 }, pL);
          pts.push(dot);
        }
      });
      TX(pL, 280, 425, "one color per sentence - languages share a cluster",
        { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* right: separation stat */
      var pR = panel(g, 530, 270, 390, 165, { stroke: C.red });
      TX(pR, 725, 316, "zero-shot output sits apart:", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(pR, 725, 352, "Pearson -0.42", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      TX(pR, 725, 386, "embedding distance from trained pairs", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(pR, 725, 410, "vs zero-shot BLEU quality", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var banner = panel(g, 60, 455, 860, 34, { fill: "#12202b", stroke: C.teal, rx: 8 });
      TX(banner, 490, 478, "unrelated languages too: Es→Ja bridged 18.00, zero-shot 9.14 - still real translation, in one hop",
        { "font-size": 14.5, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (e) {
          tileEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3.5 - i * 0.4, 0, 1)));
          });
          pts.forEach(function (d, i) {
            d.setAttribute("opacity", String(clamp(e * 2.5 - i * 0.012, 0, 1)));
          });
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "One Model to Translate Them All - Google, 2017", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Johnson et al. — TACL 2017 — one token, one vocabulary, one 255M model for 100 languages", { "font-size": 14, fill: C.sub });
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
