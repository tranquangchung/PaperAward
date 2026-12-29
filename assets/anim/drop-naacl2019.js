/* DROP: A Reading Comprehension Benchmark Requiring Discrete Reasoning Over Paragraphs (NAACL 2019)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/drop-naacl2019.js"></script>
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
  /* ---------- scene 1: extraction vs computation ---------- */
  step("Extraction vs computation: the gap DROP measures",
    "SQuAD-style QA copies spans; every DROP answer must be computed from them",
    function (g) {
      TX(g, 60, 134, "SQuAD STYLE:  \"Which river is longer?\"", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 60, y: 146, width: 560, height: 44, rx: 6, fill: "#141a21", stroke: C.line }, g);
      TX(g, 76, 174, "The Nile runs 6,853 km; the Amazon runs 6,400 km.", { "font-size": 13, fill: C.ink }, g);
      var h1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 76, y: 200, width: 64, height: 26, rx: 4, fill: "#141a21", stroke: C.teal }, h1);
      TX(h1, 86, 218, "6,853", { "font-size": 12.5, fill: C.teal }, h1);
      var h2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 152, y: 200, width: 64, height: 26, rx: 4, fill: "#141a21", stroke: C.teal }, h2);
      TX(h2, 162, 218, "6,400", { "font-size": 12.5, fill: C.teal }, h2);
      var hlab = TX(g, 232, 218, "spans a model can copy", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var chipA = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 146, width: 240, height: 56, rx: 6, fill: "#141a21", stroke: C.teal }, chipA);
      TX(chipA, 676, 170, "A: \"Nile\"  - just copy", { "font-size": 12.5, fill: C.ink }, chipA);
      TX(chipA, 676, 190, "the span is in the text", { "font-size": 11, fill: C.dim }, chipA);
      var div = S("line", { x1: 60, y1: 268, x2: 900, y2: 268, stroke: C.line, opacity: 0 }, g);
      var dropT = TX(g, 60, 296, "DROP:  \"How much longer is the Nile?\"", { "font-size": 13, fill: C.red, "font-weight": 700, opacity: 0 });
      S("rect", { x: 60, y: 308, width: 560, height: 60, rx: 6, fill: "#141a21", stroke: C.line }, g);
      TX(g, 76, 344, "6,853  -  6,400  =  ", { "font-size": 15, fill: C.ink }, g);
      var ans = TX(g, 200, 344, "453 km", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
      var stamp = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 308, width: 240, height: 60, rx: 6, fill: "#141a21", stroke: C.red }, stamp);
      TX(stamp, 676, 332, "453 is NOWHERE in", { "font-size": 12.5, fill: C.red }, stamp);
      TX(stamp, 676, 352, "the text - compute it", { "font-size": 12.5, fill: C.red }, stamp);
      var note = TX(g, 60, 412, "DROP answers are assembled from pieces of the passage plus an operation - never copied whole.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        h1.setAttribute("opacity", clamp((t - 0.05) * 5, 0, 1));
        h2.setAttribute("opacity", clamp((t - 0.15) * 5, 0, 1));
        hlab.setAttribute("opacity", clamp((t - 0.22) * 5, 0, 1));
        chipA.setAttribute("opacity", clamp((t - 0.30) * 4, 0, 1));
        div.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        dropT.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        ans.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        stamp.setAttribute("opacity", clamp((t - 0.78) * 5, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.88) * 5, 0, 1));
      } };
    });

  /* ---------- scene 2: adversarial crowdsource loop ---------- */
  step("The model sits inside the crowdsource loop",
    "Sec 3.1: a worker may submit only questions a live BiDAF answers incorrectly",
    function (g) {
      TX(g, 60, 134, "ADVERSARIAL COLLECTION - MECHANICAL TURK", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var wk = S("g", {}, g);
      S("rect", { x: 60, y: 160, width: 200, height: 84, rx: 6, fill: "#141a21", stroke: C.line }, wk);
      TX(wk, 76, 186, "Worker reads a", { "font-size": 12.5, fill: C.ink }, wk);
      TX(wk, 76, 206, "passage, writes a", { "font-size": 12.5, fill: C.ink }, wk);
      TX(wk, 76, 226, "question + answer", { "font-size": 12.5, fill: C.ink }, wk);
      S("line", { x1: 260, y1: 202, x2: 330, y2: 202, stroke: C.sub, "stroke-width": 2 }, g);
      var bd = S("g", {}, g);
      S("rect", { x: 330, y: 160, width: 220, height: 84, rx: 6, fill: "#141a21", stroke: C.orange }, bd);
      TX(bd, 346, 186, "LIVE BiDAF predicts", { "font-size": 12.5, fill: C.orange, "font-weight": 700 }, bd);
      TX(bd, 346, 206, "on the HIT screen -", { "font-size": 12.5, fill: C.sub }, bd);
      TX(bd, 346, 226, "the worker sees it", { "font-size": 12.5, fill: C.sub }, bd);
      S("line", { x1: 550, y1: 185, x2: 620, y2: 178, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 550, y1: 219, x2: 620, y2: 262, stroke: C.sub, "stroke-width": 2 }, g);
      var acc = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 150, width: 280, height: 56, rx: 6, fill: "#141a21", stroke: C.teal }, acc);
      TX(acc, 636, 172, "BiDAF wrong  ->  ACCEPT", { "font-size": 12.5, fill: C.teal, "font-weight": 700 }, acc);
      TX(acc, 636, 192, "hard for a real system", { "font-size": 11, fill: C.dim }, acc);
      var rej = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 240, width: 280, height: 56, rx: 6, fill: "#141a21", stroke: C.red }, rej);
      TX(rej, 636, 262, "BiDAF right  ->  reject", { "font-size": 12.5, fill: C.red, "font-weight": 700 }, rej);
      TX(rej, 636, 282, "worker rewrites", { "font-size": 11, fill: C.dim }, rej);
      var loop = S("polyline", { points: "760,296 760,330 160,330 160,248", fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var loopT = TX(g, 400, 322, "rewrite", { "font-size": 11, fill: C.red, opacity: 0 });
      var st1 = TX(g, 60, 384, "$5 per HIT   |   ~$60,000 budget   |   96,567 QA pairs   |   ~7,000 passages", { "font-size": 13, fill: C.ink, opacity: 0 });
      var st2 = TX(g, 60, 414, "Filtering scores finished questions after the fact; here the model shapes them as they are written.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        acc.setAttribute("opacity", clamp((t - 0.45) * 4, 0, 1));
        rej.setAttribute("opacity", clamp((t - 0.60) * 4, 0, 1));
        loop.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        loopT.setAttribute("opacity", clamp((t - 0.78) * 4, 0, 1));
        st1.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
        st2.setAttribute("opacity", clamp((t - 0.92) * 5, 0, 1));
      } };
    });

  /* ---------- scene 3: what answers demand ---------- */
  step("What the answers demand: numbers and operations",
    "Tables 2-3: 66.1% of answers are NUMBER; the average question needs 2.18 spans",
    function (g) {
      TX(g, 60, 134, "ANSWER TYPES (Table 3, % of answers)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rows = [["NUMBER", 66.1], ["PERSON", 12.2], ["OTHER", 9.4], ["OTHER ENTITIES", 7.3], ["VERB PHRASE", 3.5], ["DATE", 1.5]];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 44;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 12, fill: C.sub }, g);
        var b = S("rect", { x: 230, y: y, width: 0, height: 22, rx: 3, fill: i === 0 ? C.teal : C.blue, opacity: i === 0 ? 0.9 : 0.55 }, g);
        var v = TX(g, 238, y + 16, "", { "font-size": 12, fill: C.ink, opacity: 0 });
        bars.push({ b: b, v: v, w: rows[i][1], val: rows[i][1] });
      }
      var ops = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 146, width: 280, height: 180, rx: 6, fill: "#141a21", stroke: C.line }, ops);
      TX(ops, 636, 172, "OPERATIONS NEEDED", { "font-size": 12, fill: C.teal, "font-weight": 700 }, ops);
      var chips = ["+ / -", "min / max", "count", "select", "compare", "sort"];
      for (var c = 0; c < chips.length; c++) {
        var cx = 636 + (c % 2) * 134, cy = 186 + Math.floor(c / 2) * 42;
        S("rect", { x: cx, y: cy, width: 124, height: 32, rx: 16, fill: "#0e1217", stroke: C.orange }, ops);
        TX(ops, cx + 14, cy + 21, chips[c], { "font-size": 12, fill: C.orange }, ops);
      }
      var spanBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 344, width: 280, height: 84, rx: 6, fill: "#141a21", stroke: C.line }, spanBox);
      TX(spanBox, 636, 370, "avg 2.18 spans / answer", { "font-size": 12.5, fill: C.ink, "font-weight": 700 }, spanBox);
      TX(spanBox, 636, 392, "passages average 213 words and", { "font-size": 11, fill: C.dim }, spanBox);
      TX(spanBox, 636, 408, "carry ~14 questions each", { "font-size": 11, fill: C.dim }, spanBox);
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = clamp((t - 0.08 - i * 0.09) * 4, 0, 1);
          bars[i].b.setAttribute("width", bars[i].w * 4.6 * p);
          bars[i].v.setAttribute("x", 238 + bars[i].w * 4.6 * p);
          bars[i].v.textContent = bars[i].val.toFixed(1);
          bars[i].v.setAttribute("opacity", p);
        }
        ops.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        spanBox.setAttribute("opacity", clamp((t - 0.80) * 4, 0, 1));
      } };
    });

  /* ---------- scene 4: NAQANet heads ---------- */
  step("NAQANet: QANet plus four reasoning heads",
    "Sec 6, Eqs 1-9: spans, paragraph pooling, count, sign, type - trained with weak supervision",
    function (g) {
      var body = S("g", {}, g);
      S("rect", { x: 60, y: 170, width: 220, height: 130, rx: 6, fill: "#141a21", stroke: C.line }, body);
      TX(body, 76, 198, "QANet body", { "font-size": 13, fill: C.ink, "font-weight": 700 }, body);
      TX(body, 76, 222, "attention maps", { "font-size": 11.5, fill: C.sub }, body);
      TX(body, 76, 240, "M0  M1  M2", { "font-size": 12.5, fill: C.blue }, body);
      TX(body, 76, 262, "encoder unchanged", { "font-size": 11, fill: C.dim }, body);
      var pool = S("g", {}, g);
      S("rect", { x: 350, y: 186, width: 190, height: 98, rx: 6, fill: "#141a21", stroke: C.orange }, pool);
      TX(pool, 366, 212, "paragraph attn", { "font-size": 12, fill: C.orange, "font-weight": 700 }, pool);
      TX(pool, 366, 232, "αP  (Eq 3)", { "font-size": 11.5, fill: C.sub }, pool);
      TX(pool, 366, 252, "pool -> hP (Eq 4)", { "font-size": 11.5, fill: C.sub }, pool);
      S("line", { x1: 280, y1: 220, x2: 350, y2: 228, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 280, y1: 250, x2: 350, y2: 244, stroke: C.sub, "stroke-width": 2 }, g);
      var heads = [];
      var hnames = [["span start / end", "Eq 1-2, 5-6"], ["count 0-9", "Eq 7"], ["sign + / - / 0", "Eq 8"], ["type: span/date/number", "Eq 9"]];
      for (var i = 0; i < 4; i++) {
        var y = 124 + i * 58;
        var hb = S("g", { opacity: 0 }, g);
        S("rect", { x: 620, y: y, width: 280, height: 48, rx: 6, fill: "#141a21", stroke: C.teal }, hb);
        TX(hb, 636, y + 20, hnames[i][0], { "font-size": 12.5, fill: C.ink, "font-weight": 700 }, hb);
        TX(hb, 636, y + 37, hnames[i][1], { "font-size": 11, fill: C.teal }, hb);
        S("line", { x1: 540, y1: 200 + i * 20, x2: 620, y2: y + 24, stroke: C.line, "stroke-width": 1.5 }, hb);
        heads.push(hb);
      }
      var weak = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 360, width: 840, height: 96, rx: 6, fill: "#141a21", stroke: C.line }, weak);
      TX(weak, 76, 386, "WEAK SUPERVISION - the program is never annotated", { "font-size": 12.5, fill: C.teal, "font-weight": 700 }, weak);
      TX(weak, 76, 408, "Given the gold answer, every span/count/sign combination that evaluates to it is valid;", { "font-size": 12, fill: C.sub }, weak);
      TX(weak, 76, 426, "training maximizes the marginal likelihood of that set. Add/sub of <= 2 numbers -> exact.", { "font-size": 12, fill: C.sub }, weak);
      return { update: function (t) {
        for (var i = 0; i < heads.length; i++) {
          heads[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.13) * 4, 0, 1));
        }
        weak.setAttribute("opacity", clamp((t - 0.78) * 4, 0, 1));
      } };
    });


  /* ---------- scene 5: Table 4 bars ---------- */
  step("Test F1: every 2019 system under 33, humans at 96.42",
    "Table 4 (test F1): BERT lands 32.70 - over 50 absolute points below its SQuAD score",
    function (g) {
      TX(g, 60, 134, "TEST F1 (Table 4)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rows = [["BiDAF", 27.49, C.blue], ["QANet", 28.36, C.blue], ["QANet + ELMo", 29.67, C.blue],
                  ["BERT", 32.70, C.orange], ["NAQANet + Count", 32.75, C.blue],
                  ["NAQANet Complete", 47.01, C.teal], ["Human", 96.42, C.teal]];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 154 + i * 44;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 12.5, fill: C.sub }, g);
        var b = S("rect", { x: 240, y: y, width: 0, height: 22, rx: 3, fill: rows[i][2], opacity: 0.85 }, g);
        var v = TX(g, 248, y + 16, "", { "font-size": 12.5, fill: C.ink, opacity: 0 });
        bars.push({ b: b, v: v, w: rows[i][1] });
      }
      var note = TX(g, 60, 470, "Heuristic and parsing baselines (Majority, Q-only, Syn Dep, OpenIE, SRL) stay in single digits - omitted for space.", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = clamp((t - 0.06 - i * 0.10) * 4, 0, 1);
          bars[i].b.setAttribute("width", bars[i].w * 4.6 * p);
          bars[i].v.setAttribute("x", 248 + bars[i].w * 4.6 * p);
          bars[i].v.textContent = bars[i].w.toFixed(2);
          bars[i].v.setAttribute("opacity", p);
        }
        note.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("Extraction alone cannot answer questions that must be computed",
    "Dua et al., NAACL 2019 - the benchmark that made numerical reasoning over text measurable",
    function (g) {
      var big = TX(g, 480, 190, "", { "font-size": 40, fill: C.ink, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      big.textContent = "47.01  vs  96.42";
      var bigs = TX(g, 480, 220, "best 2019 system (test F1)   -   humans", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cards = [];
      var cdata = [["96,567", "QA pairs"], ["~7,000", "Wikipedia passages"], ["66.1%", "answers are NUMBER"], ["0.74", "validator agreement kappa"]];
      for (var i = 0; i < 4; i++) {
        var x = 75 + i * 210;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 262, width: 190, height: 84, rx: 6, fill: "#141a21", stroke: C.line }, cg);
        TX(cg, x + 95, 296, cdata[i][0], { "font-size": 21, fill: C.teal, "font-weight": 700, "text-anchor": "middle" }, cg);
        TX(cg, x + 95, 322, cdata[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" }, cg);
        cards.push(cg);
      }
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 130, y: 386, width: 700, height: 58, rx: 6, fill: "#141a21", stroke: C.orange }, ban);
      TX(ban, 480, 412, "Reading is not done when the span is found -", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }, ban);
      TX(ban, 480, 432, "it is done when the numbers are added up.", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 }, ban);
      return { update: function (t) {
        big.setAttribute("opacity", clamp(t * 3, 0, 1));
        bigs.setAttribute("opacity", clamp((t - 0.12) * 4, 0, 1));
        for (var i = 0; i < cards.length; i++) {
          cards[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.10) * 4, 0, 1));
        }
        ban.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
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
TX(svg, 40, 54, "DROP: A Reading Comprehension Benchmark Requiring Discrete Reasoning Over Paragraphs", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Dua et al. - NAACL 2019 - 96,567 questions whose answers must be computed, not copied", { "font-size": 15, fill: C.sub });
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
