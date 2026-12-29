/* A Persona-Based Neural Conversation Model (ACL 2016) - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ernie-acl2019.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("2019: BERT reads text alone",
    "the knowledge graph sits right there - unused",
    function (g) {
      TX(g, 60, 140, "the text", { "font-size": 14, fill: C.sub });
      TX(g, 60, 172, "Steve Jobs founded Apple in Cupertino.", { "font-size": 15, fill: C.ink });
      var chips = [["Steve Jobs", 70, 105], ["Apple", 190, 62], ["Cupertino", 265, 96]];
      chips.forEach(function (c, i) {
        S("rect", { x: c[1], y: 190, width: c[2], height: 30, rx: 6, fill: C.line, "fill-opacity": 0.7 }, g);
        TX(g, c[1] + c[2] / 2, 210, c[0], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      });
      S("rect", { x: 60, y: 250, width: 400, height: 64, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
      TX(g, 80, 276, "BERT's view: tokens only", { "font-size": 14, fill: C.ink });
      TX(g, 80, 300, "[Steve] [Jobs] [founded] [Apple] [in] [Cupertino]", { "font-size": 12, fill: C.sub });
      var gap = TX(g, 60, 356, "no path from KG facts to the representation", { "font-size": 14, fill: C.red, opacity: 0 });
      S("rect", { x: 520, y: 140, width: 410, height: 150, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
      TX(g, 540, 168, "knowledge graph: Wikidata", { "font-size": 14, fill: C.teal });
      TX(g, 540, 196, "Steve Jobs - founder of -> Apple Inc.", { "font-size": 13, fill: C.ink });
      TX(g, 540, 218, "Apple Inc. - headquarters -> Cupertino", { "font-size": 13, fill: C.ink });
      TX(g, 540, 246, "frozen TransE vectors: e1, e2, e3", { "font-size": 13, fill: C.sub });
      TX(g, 540, 272, "5,040,986 entities / 24,267,796 triples", { "font-size": 12, fill: C.dim });
      var q = TX(g, 60, 424, "what if the model could read both at once?", { "font-size": 15, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        gap.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        q.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
      } };
    });
  step("Link mentions, fetch frozen vectors",
    "entity alignment turns text into (token, entity) pairs",
    function (g) {
      var boxes = [["corpus text", 60, 170], ["entity linker", 300, 170], ["Wikidata", 540, 170]];
      boxes.forEach(function (b) {
        S("rect", { x: b[1], y: 150, width: b[2], height: 56, rx: 10, fill: C.line, "fill-opacity": 0.55 }, g);
        TX(g, b[1] + b[2] / 2, 184, b[0], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      });
      [[230, 300], [470, 540]].forEach(function (a) {
        S("line", { x1: a[0], y1: 178, x2: a[1], y2: 178, stroke: C.sub, "stroke-width": 2 }, g);
        S("path", { d: "M " + (a[1] - 10) + " 172 L " + a[1] + " 178 L " + (a[1] - 10) + " 184", fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      });
      S("rect", { x: 60, y: 270, width: 380, height: 120, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
      TX(g, 80, 298, "TransE on the Wikidata sample", { "font-size": 14, fill: C.teal });
      TX(g, 80, 324, "entity + relation vectors from KG triples", { "font-size": 13, fill: C.ink });
      TX(g, 80, 348, "FROZEN during ERNIE training", { "font-size": 13, fill: C.red });
      TX(g, 80, 372, "a stable external memory", { "font-size": 12, fill: C.dim });
      var wh = TX(g, 500, 300, "why freeze?", { "font-size": 14, fill: C.ink, opacity: 0 });
      var wh2 = TX(g, 500, 326, "all learning happens in the fusion", { "font-size": 13, fill: C.sub, opacity: 0 });
      var wh3 = TX(g, 500, 348, "modules - the knowledge side never", { "font-size": 13, fill: C.sub, opacity: 0 });
      var wh4 = TX(g, 500, 370, "drifts or forgets", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note = TX(g, 60, 436, "sentences with fewer than 3 aligned entities are dropped", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        [wh, wh2, wh3, wh4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
      } };
    });
  step("One aggregator: two streams, one fusion state",
    "the K-Encoder layer that fuses text and knowledge",
    function (g) {
      TX(g, 60, 136, "tokens - MH-ATT, 12 heads", { "font-size": 13, fill: C.sub });
      var toks = ["w1", "w2", "w3", "w4"];
      toks.forEach(function (w, i) {
        S("rect", { x: 60 + i * 110, y: 150, width: 90, height: 36, rx: 6, fill: C.blue, "fill-opacity": 0.55 }, g);
        TX(g, 105 + i * 110, 173, w, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      });
      TX(g, 60, 256, "entities - MH-ATT, 4 heads", { "font-size": 13, fill: C.sub });
      var ents = ["e1", "e2", "e3"];
      ents.forEach(function (e, i) {
        S("rect", { x: 60 + i * 110, y: 270, width: 90, height: 36, rx: 6, fill: C.teal, "fill-opacity": 0.55 }, g);
        TX(g, 105 + i * 110, 293, e, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      });
      S("line", { x1: 105, y1: 186, x2: 700, y2: 224, stroke: C.blue, "stroke-width": 2 }, g);
      S("line", { x1: 215, y1: 186, x2: 700, y2: 226, stroke: C.blue, "stroke-width": 2 }, g);
      S("line", { x1: 105, y1: 270, x2: 700, y2: 234, stroke: C.teal, "stroke-width": 2 }, g);
      S("line", { x1: 215, y1: 270, x2: 700, y2: 232, stroke: C.teal, "stroke-width": 2 }, g);
      var hj = S("circle", { cx: 730, cy: 228, r: 30, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, g);
      var hjt = TX(g, 730, 234, "h_j", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var o1 = S("line", { x1: 760, y1: 216, x2: 490, y2: 180, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var o2 = S("line", { x1: 760, y1: 240, x2: 490, y2: 282, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var eq = TX(g, 60, 360, "h_j = GELU( W_t w~j + W_e e~k + b )", { "font-size": 15, fill: C.ink, opacity: 0 });
      var eq2 = TX(g, 60, 386, "w_j and e_k BOTH update from the same h_j - knowledge flows both ways", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note = TX(g, 60, 430, "unaligned tokens: the entity term drops out - a plain update, like BERT", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        hj.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        hjt.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        [o1, o2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [eq, eq2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });
  step("dEA: repair the alignment",
    "a denoising task that forces the model to USE the knowledge",
    function (g) {
      TX(g, 60, 140, "tokens", { "font-size": 13, fill: C.sub });
      var toks = ["Steve Jobs", "founded", "Apple", "in", "Cupertino"];
      var tw = [96, 70, 62, 34, 92], tx = 60;
      toks.forEach(function (w, i) {
        S("rect", { x: tx, y: 152, width: tw[i], height: 32, rx: 6, fill: C.blue, "fill-opacity": 0.55 }, g);
        TX(g, tx + tw[i] / 2, 173, w, { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        tx += tw[i] + 10;
      });
      TX(g, 60, 220, "entities", { "font-size": 13, fill: C.sub });
      var ents = [["e1", 60, 50], ["e2", 226, 50], ["e3", 400, 50]];
      ents.forEach(function (e, i) {
        var masked = i === 1;
        S("rect", { x: e[1], y: 232, width: e[2], height: 32, rx: 6, fill: masked ? C.red : C.teal, "fill-opacity": masked ? 0.5 : 0.55 }, g);
        TX(g, e[1] + e[2] / 2, 253, masked ? "[MASK]" : e[0], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      });
      var qq = TX(g, 60, 300, "which entity belongs to 'Apple'?", { "font-size": 14, fill: C.ink, opacity: 0 });
      var sm = TX(g, 60, 326, "softmax over {e1, e2, e3} only - not all of Wikidata", { "font-size": 13, fill: C.sub, opacity: 0 });
      var corrupt = TX(g, 60, 372, "5% swapped entities   |   15% masked alignments   |   80% kept", { "font-size": 13, fill: C.orange, opacity: 0 });
      var loss = TX(g, 60, 412, "L = L_MLM + L_NSP + L_dEA", { "font-size": 16, fill: C.teal, opacity: 0 });
      var bars = [["e1", 0.1, C.dim], ["e2", 0.8, C.teal], ["e3", 0.1, C.dim]];
      var bn = [];
      bars.forEach(function (b, i) {
        var y = 150 + i * 56;
        var r = S("rect", { x: 620, y: y, width: 0, height: 26, rx: 4, fill: b[2], "fill-opacity": 0.75 }, g);
        var lb = TX(g, 620, y - 6, b[0], { "font-size": 12, fill: C.sub });
        var pv = TX(g, 830, y + 18, String(b[1]), { "font-size": 13, fill: C.ink });
        bn.push([r, pv, b[1]]);
      });
      TX(g, 620, 130, "p(e_j | w_i) for 'Apple'", { "font-size": 13, fill: C.sub });
      return { update: function (t) {
        [qq, sm].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1)); });
        corrupt.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        loss.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        bn.forEach(function (b, i) {
          var p = clamp((t - 0.2 - i * 0.1) * 2.5, 0, 1);
          b[0].setAttribute("width", b[2] * 190 * p);
          b[1].setAttribute("opacity", p);
        });
      } };
    });
  step("Fine-tune with mark tokens",
    "the entity stream stays; only the readout changes",
    function (g) {
      TX(g, 60, 140, "input format (relation classification)", { "font-size": 13, fill: C.sub });
      var chips = [["[CLS]", 40, C.dim], ["Steve Jobs", 66, C.blue], ["[HD]", 66, C.teal], ["founded", 70, C.blue], ["Apple", 62, C.blue], ["[TL]", 50, C.teal], ["in", 34, C.blue], ["Cupertino", 92, C.blue], ["[SEP]", 56, C.dim]];
      var cx = 60;
      chips.forEach(function (c) {
        var isMark = c[0] === "[HD]" || c[0] === "[TL]";
        S("rect", { x: cx, y: 156, width: c[1], height: 32, rx: 6, fill: isMark ? C.teal : (c[2] === C.dim ? C.line : c[2]), "fill-opacity": isMark ? 0.7 : 0.5 }, g);
        TX(g, cx + c[1] / 2, 177, c[0], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        cx += c[1] + 8;
      });
      S("line", { x1: 60, y1: 210, x2: 60, y2: 250, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 60, y: 250, width: 120, height: 44, rx: 8, fill: C.line, "fill-opacity": 0.55 }, g);
      TX(g, 120, 277, "[CLS] vector", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 180, y1: 272, x2: 250, y2: 272, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 250, y: 250, width: 130, height: 44, rx: 8, fill: C.line, "fill-opacity": 0.55 }, g);
      TX(g, 315, 277, "classifier", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 380, y1: 272, x2: 440, y2: 272, stroke: C.sub, "stroke-width": 2 }, g);
      var lbl = TX(g, 450, 278, "founder", { "font-size": 15, fill: C.teal });
      var ab = TX(g, 60, 340, "entity stream stays at fine-tuning too:", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ab2 = TX(g, 60, 366, "FewRel F1  88.32  ->  85.79  without it (Table 7)", { "font-size": 14, fill: C.orange, opacity: 0 });
      var hp = TX(g, 60, 412, "hyper-params: batch 32 - lr 5e-5 / 3e-5 / 2e-5 - 3 to 10 epochs", { "font-size": 12, fill: C.dim, opacity: 0 });
      var ent = TX(g, 60, 436, "entity typing uses the same trick with a single [ENT] mark", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        [ab, ab2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1)); });
        [hp, ent].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
      } };
    });
  step("Headline: knowledge pays where data is scarce",
    "big wins on knowledge tasks - GLUE stays at BERT level",
    function (g) {
      TX(g, 60, 140, "ERNIE vs BERT - ERNIE teal, BERT dim", { "font-size": 13, fill: C.sub });
      var pairs = [["FIGER acc", 52.04, 57.19], ["FewRel F1", 84.89, 88.32], ["TACRED F1", 66.00, 67.97]];
      var pn = [];
      pairs.forEach(function (p, i) {
        var y = 170 + i * 84;
        TX(g, 60, y + 16, p[0], { "font-size": 14, fill: C.ink });
        var b1 = S("rect", { x: 200, y: y, width: 0, height: 20, rx: 3, fill: C.dim, "fill-opacity": 0.8 }, g);
        var b2 = S("rect", { x: 200, y: y + 24, width: 0, height: 20, rx: 3, fill: C.teal, "fill-opacity": 0.9 }, g);
        var v1 = TX(g, 0, y + 15, p[1].toFixed(2), { "font-size": 12, fill: C.sub });
        var v2 = TX(g, 0, y + 39, p[2].toFixed(2), { "font-size": 12, fill: C.teal });
        pn.push([b1, b2, v1, v2, p]);
      });
      var gp = S("rect", { x: 600, y: 160, width: 330, height: 150, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
      var gt = TX(g, 620, 190, "GLUE: parity check", { "font-size": 14, fill: C.teal });
      var g1 = TX(g, 620, 218, "MNLI 84.0/83.2  vs  84.6/83.4", { "font-size": 13, fill: C.ink });
      var g2 = TX(g, 620, 240, "QQP 71.2 = 71.2    SST-2 93.5 = 93.5", { "font-size": 13, fill: C.ink });
      var g3 = TX(g, 620, 268, "RTE +2.4, CoLA +0.2; STS-B -2.6, MRPC -0.7", { "font-size": 12, fill: C.dim });
      var g4 = TX(g, 620, 292, "knowledge fusion costs nothing on plain tasks", { "font-size": 12, fill: C.dim });
      var big = TX(g, 480, 420, "add the graph, not just the corpus - knowledge helps when labels are scarce or noisy.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        pn.forEach(function (r, i) {
          var p = clamp((t - i * 0.15) * 2.5, 0, 1);
          var s = 3.6;
          r[0].setAttribute("width", r[4][1] * s * p);
          r[1].setAttribute("width", r[4][2] * s * p);
          r[2].setAttribute("x", 200 + r[4][1] * s * p + 8);
          r[3].setAttribute("x", 200 + r[4][2] * s * p + 8);
        });
        [gp, gt, g1, g2, g3, g4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        big.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
TX(svg, 40, 54, "ERNIE: Knowledge-Enhanced Pre-Training", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. - ACL 2019", { "font-size": 16, fill: C.sub });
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
