/* SAPBERT: Self-Alignment Pretraining for Biomedical Entity Representations (NAACL 2021)
 * — Liu, Shareghi, Meng, Basaldella, Collier.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/sapbert-naacl2021.js"></script>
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
  /* ---------- scene 1: one drug, many names ---------- */
  step("One drug is named Hydroxychloroquine in a guideline, HCQ in a forum post and Plaquenil on a prescription. A language model pretrained with masked language modelling never learns they are one thing - in PUBMEDBERT's embedding space the names of a single concept scatter across the cloud.",
    "MLM learns context, not synonymy - names of one concept stay far apart",
    function (g) {
      var pL = panel(g, 40, 110, 380, 340, { title: "the same drug, three names" });
      var names = [
        { t: "Hydroxychloroquine", s: "formal name" },
        { t: "HCQ", s: "abbreviation" },
        { t: "Plaquenil", s: "tradename" }
      ];
      for (var i = 0; i < 3; i++) {
        var cy = 180 + i * 66;
        S("rect", { x: 70, y: cy, width: 320, height: 50, rx: 10, fill: "#1a222c", stroke: C.red, "stroke-width": 1.5 }, pL);
        S("circle", { cx: 92, cy: cy + 25, r: 6, fill: C.red }, pL);
        TX(pL, 110, cy + 22, names[i].t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(pL, 110, cy + 40, names[i].s, { "font-size": 12, fill: C.dim });
      }
      var noteL = TX(pL, 230, 420, "to a text model: three unrelated strings", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var pR = panel(g, 450, 110, 470, 340, { title: "PUBMEDBERT embedding space (t-SNE)", tcolor: C.dim });
      var reds = [[500, 180], [560, 390], [620, 220], [700, 410], [760, 170], [830, 330], [880, 200], [520, 300], [660, 330], [800, 425], [590, 155], [730, 265], [850, 150], [540, 430], [770, 330], [640, 290]];
      var blues = [[620, 180], [645, 200], [628, 160], [658, 185], [612, 200]];
      var teals = [[830, 255], [848, 272], [832, 292], [808, 268], [852, 250]];
      var dots = [];
      function scatter(list, col, r) {
        for (var j = 0; j < list.length; j++) {
          dots.push(S("circle", { cx: list[j][0], cy: list[j][1], r: r || 5, fill: col, opacity: 0 }, pR));
        }
      }
      scatter(reds, C.red);
      scatter(blues, C.blue);
      scatter(teals, C.teal);
      var tagB = TX(pR, 634, 224, "concept B", { "font-size": 11, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var tagT = TX(pR, 830, 315, "concept C", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var bracket = sarr(pR, 505, 172, 758, 163, C.orange, 2.5);
      var tagA = TX(pR, 632, 148, "same drug - far apart", { "font-size": 12.5, "text-anchor": "middle", "font-weight": 700, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          noteL.setAttribute("opacity", String(clamp((e - 0.25) * 3, 0, 1)));
          for (var d = 0; d < dots.length; d++) {
            dots[d].setAttribute("opacity", String(clamp((e - 0.15 - 0.02 * d) * 4, 0, 1) * 0.9));
          }
          tagB.setAttribute("opacity", String(clamp((e - 0.55) * 3, 0, 1)));
          tagT.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          bracket.grow(clamp((e - 0.65) * 3, 0, 1));
          tagA.setAttribute("opacity", String(clamp((e - 0.8) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: supervision from UMLS ---------- */
  step("UMLS already encodes the answer: 4M+ concepts and 10M+ synonyms from 150+ vocabularies, each concept tagged with a CUI. SAPBERT extracts 9,712,959 name-to-CUI entries, then pre-builds 11,792,953 positive name pairs offline, capping each concept at 50 pairs so hub concepts cannot hog a batch.",
    "free supervision: names sharing a CUI are positives, built offline",
    function (g) {
      var pU = panel(g, 40, 106, 880, 92, { title: "UMLS 2020AA - the knowledge base as training data", tcolor: C.blue });
      TX(pU, 480, 162, "4M+ concepts  ·  10M+ synonyms  ·  150+ vocabularies", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var p1 = panel(g, 40, 214, 420, 160, { title: "1.  entries: name -> CUI", tcolor: C.blue });
      TX(p1, 70, 272, "Remdesivir  ->  C4726677", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(p1, 70, 300, "English names from MRCONSO.RFF", { "font-size": 12.5, fill: C.sub });
      TX(p1, 70, 320, "+ drug tradenames from MRREL.RRF", { "font-size": 12.5, fill: C.sub });
      var n1 = TX(p1, 70, 352, "total: 9,712,959 entries", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var p2 = panel(g, 490, 214, 430, 160, { title: "2.  positive pairs (offline)", tcolor: C.teal });
      TX(p2, 520, 272, "(hcq, hydroxychloroquine)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(p2, 520, 300, "same CUI  =>  positive;  everything", { "font-size": 12.5, fill: C.sub });
      TX(p2, 520, 320, "else in the batch is a negative", { "font-size": 12.5, fill: C.sub });
      var n2 = TX(p2, 520, 352, "11,792,953 pairs - cap 50 per concept", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var p3 = panel(g, 40, 390, 880, 74, {});
      var t3 = TX(p3, 480, 420, "batch: 256 sampled pairs = 512 names", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(p3, 480, 444, "the cap keeps hub concepts from dominating every gradient step", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var a1 = sarr(g, 250, 374, 250, 390, C.dim, 2.5);
      var a2 = sarr(g, 700, 374, 700, 390, C.dim, 2.5);
      return {
        update: function (t) {
          var e = ease(t);
          n1.setAttribute("opacity", String(clamp((e - 0.3) * 3, 0, 1)));
          n2.setAttribute("opacity", String(clamp((e - 0.45) * 3, 0, 1)));
          a1.grow(clamp((e - 0.55) * 3, 0, 1));
          a2.grow(clamp((e - 0.55) * 3, 0, 1));
          t3.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: online hard-pair mining ---------- */
  step("Easy pairs waste gradient. Within each batch, SAPBERT scores all 512 names pairwise and keeps only triplets that violate the margin rule: the negative is closer to the anchor than the positive, by margin lambda. Mining this way costs nothing extra - and switching it off loses 14.9 Acc@1 on COMETA.",
    "mine the confusions the model actually makes - margin rule, Eq. 1",
    function (g) {
      var pM = panel(g, 40, 106, 380, 300, { title: "similarity matrix S per batch" });
      var cells = [], targets = [], cellN = 9, cw = 26, ox = 100, oy = 146;
      var hot = [[2, 5], [5, 2], [1, 7], [7, 1], [3, 6], [6, 3], [4, 8], [8, 4]];
      for (var r = 0; r < cellN; r++) {
        for (var c2 = 0; c2 < cellN; c2++) {
          var isDiag = r === c2;
          var isHot = false;
          for (var h = 0; h < hot.length; h++) if (hot[h][0] === r && hot[h][1] === c2) isHot = true;
          var col = isDiag ? C.teal : (isHot ? C.orange : "#1a222c");
          cells.push(S("rect", { x: ox + c2 * cw, y: oy + r * cw, width: cw - 3, height: cw - 3, rx: 3, fill: col, opacity: 0 }, pM));
          targets.push(isDiag ? 0.9 : (isHot ? 1 : 0.8));
        }
      }
      var capM = TX(pM, 230, 398, "teal: positives (same CUI)   orange: hard negatives", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var pE = panel(g, 450, 106, 470, 150, { title: "the margin rule (Eq. 1)", tcolor: C.orange });
      eqLine(pE, 480, 176, [
        { t: "|| f(a) - f(n) ||  <  || f(a) - f(p) || + " }, { t: "λ", m: "sup" }
      ], { "font-size": 19 });
      var ruleT = TX(pE, 480, 216, "keep the triplet only while the negative is closer", { "font-size": 13, fill: C.sub, opacity: 0 });
      var pK = panel(g, 450, 272, 470, 134, {});
      var easy = S("g", { opacity: 0 }, pK);
      S("rect", { x: 474, y: 290, width: 422, height: 40, rx: 8, fill: "#1a222c", stroke: C.line, "stroke-width": 1.2 }, easy);
      TX(easy, 490, 315, "easy pair  (already separated)  ->  dropped", { "font-size": 13, fill: C.dim });
      var hard = S("g", { opacity: 0 }, pK);
      S("rect", { x: 474, y: 338, width: 422, height: 40, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, hard);
      TX(hard, 490, 363, "hard pair  (HCQ vs Plaquenil confusion)  ->  kept", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var ab = TX(g, 685, 438, "mining off: -14.9 Acc@1 (COMETA zeroshot)", { "font-size": 13.5, "text-anchor": "middle", "font-weight": 700, fill: C.red, opacity: 0 });
      var aM = sarr(g, 420, 250, 450, 250, C.dim, 2.5);
      return {
        update: function (t) {
          var e = ease(t);
          var base = clamp((e - 0.1) * 2, 0, 1);
          var hotE = clamp((e - 0.5) * 3, 0, 1);
          for (var d = 0; d < cells.length; d++) {
            var o = targets[d];
            if (o === 1) o = hotE;
            cells[d].setAttribute("opacity", String(base * o));
          }
          capM.setAttribute("opacity", String(clamp((e - 0.4) * 3, 0, 1)));
          aM.grow(clamp((e - 0.3) * 3, 0, 1));
          ruleT.setAttribute("opacity", String(clamp((e - 0.45) * 3, 0, 1)));
          easy.setAttribute("opacity", String(clamp((e - 0.55) * 3, 0, 1)));
          hard.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
          ab.setAttribute("opacity", String(clamp((e - 0.82) * 4, 0, 1)));
        }
      };
    });  /* ---------- scene 4: multi-similarity loss ---------- */
  step("The mined triplets feed a multi-similarity loss: it pulls same-concept names together and pushes hard negatives away, with alpha weighting positives, beta weighting negatives and epsilon keeping training stable. One epoch over the pairs - about 50k steps, five hours on a single GPU - is all it takes.",
    "pull the synonyms, push the confusions - one epoch is enough",
    function (g) {
      var pC = panel(g, 40, 106, 880, 290, { title: "multi-similarity loss (Eq. 2) on the mined triplets", tcolor: C.teal });
      var anchor = S("circle", { cx: 300, cy: 270, r: 11, fill: C.blue }, pC);
      TX(pC, 300, 300, "anchor  a", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      var pos = S("circle", { cx: 140, cy: 170, r: 9, fill: C.teal }, pC);
      var neg = S("circle", { cx: 470, cy: 200, r: 9, fill: C.red }, pC);
      var posTag = TX(pC, 250, 226, "positive p  (same CUI)", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var negTag = TX(pC, 762, 148, "hard negative n", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      var pullA = sarr(pC, 165, 185, 262, 240, C.teal, 3);
      var pushA = sarr(pC, 500, 205, 700, 160, C.red, 3);
      var chips = ["alpha: weights positives", "beta: weights negatives", "epsilon: stability offset"];
      var cgs = [];
      for (var i = 0; i < 3; i++) {
        var cx = 120 + i * 260;
        var grp = S("g", { opacity: 0 }, pC);
        S("rect", { x: cx, y: 336, width: 236, height: 36, rx: 18, fill: "#1a222c", stroke: C.line, "stroke-width": 1.2 }, grp);
        TX(grp, cx + 118, 359, chips[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        cgs.push(grp);
      }
      var pB = panel(g, 40, 412, 880, 60, {});
      TX(pB, 480, 436, "informative pairs get more gradient - easy ones fade out automatically", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(pB, 480, 458, "batch: 256 pairs (512 names)   ·   1 epoch ~ 50k steps   ·   ~ 5 hours on one GPU", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var pe = ease(clamp((t - 0.15) / 0.5, 0, 1));
          pos.setAttribute("cx", String(lerp(140, 262, pe)));
          pos.setAttribute("cy", String(lerp(170, 246, pe)));
          neg.setAttribute("cx", String(lerp(470, 748, pe)));
          neg.setAttribute("cy", String(lerp(200, 152, pe)));
          pullA.grow(clamp((e - 0.2) * 2.5, 0, 1));
          pushA.grow(clamp((e - 0.2) * 2.5, 0, 1));
          posTag.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          negTag.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
          for (var m = 0; m < cgs.length; m++) cgs[m].setAttribute("opacity", String(clamp((e - 0.7 - 0.06 * m) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: results ---------- */
  step("The payoff is across the board: vanilla BERT jumps 67.6 to 91.6 Acc@1 on NCBI, PUBMEDBERT 77.8 to 92.0. Against supervised pipelines SAPBERT is significantly better on 5 of 6 datasets and ties on BC5CDR-c. Switch mining off and COMETA zeroshot falls 14.9 points.",
    "every base model improves - and beats supervised pipelines",
    function (g) {
      var pL = panel(g, 40, 106, 430, 310, { title: "NCBI entity linking (Acc@1)" });
      var baseY = 370;
      var bars = [];
      function bar(x, v, col, label) {
        var h = v * 2.4;
        var rect = S("rect", { x: x, y: baseY, width: 46, height: 0, rx: 4, fill: col }, pL);
        var tx2 = TX(pL, x + 23, baseY - 8, label, { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        bars.push({ rect: rect, tx: tx2, h: h });
      }
      bar(80, 67.6, "#3a4654", "67.6");
      bar(134, 91.6, C.teal, "91.6");
      bar(230, 77.8, "#3a4654", "77.8");
      bar(284, 92.0, C.teal, "92.0");
      S("line", { x1: 62, y1: baseY, x2: 350, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, pL);
      TX(pL, 107, 390, "BERT", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(pL, 280, 390, "PUBMEDBERT", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      var leg = TX(pL, 205, 408, "grey: base MLM      teal: + SAPBERT", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var pR = panel(g, 500, 106, 420, 150, { title: "vs supervised SOTA", tcolor: C.teal });
      var r1 = TX(pR, 524, 168, "significantly better on 5 of 6 datasets", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var r2 = TX(pR, 524, 196, "ties on BC5CDR-c:  96.5 vs 96.6", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var pM = panel(g, 500, 272, 420, 144, { title: "mining ablation (COMETA zeroshot)" });
      var mOn = S("rect", { x: 592, y: 320, width: 0, height: 22, rx: 4, fill: C.teal }, pM);
      var mOff = S("rect", { x: 592, y: 352, width: 0, height: 22, rx: 4, fill: C.red }, pM);
      var mT1 = TX(pM, 700, 336, "", { "font-size": 13, fill: C.teal });
      var mT2 = TX(pM, 620, 368, "", { "font-size": 13, fill: C.red });
      TX(pM, 524, 336, "mining on", { "font-size": 11.5, fill: C.dim });
      TX(pM, 524, 368, "mining off", { "font-size": 11.5, fill: C.dim });
      var noteM = TX(pM, 710, 400, "-14.9 Acc@1 without mining", { "font-size": 12.5, "text-anchor": "middle", "font-weight": 700, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var b = 0; b < bars.length; b++) {
            var be = ease(clamp((t - 0.1 - 0.08 * b) / 0.4, 0, 1));
            bars[b].rect.setAttribute("height", String(bars[b].h * be));
            bars[b].rect.setAttribute("y", String(baseY - bars[b].h * be));
            bars[b].tx.setAttribute("opacity", String(be));
          }
          r1.setAttribute("opacity", String(clamp((e - 0.5) * 3, 0, 1)));
          r2.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          var me = ease(clamp((t - 0.55) / 0.3, 0, 1));
          mOn.setAttribute("width", String(220 * me));
          mOff.setAttribute("width", String(171 * me));
          mT1.textContent = me > 0.9 ? "67.2" : "";
          mT2.textContent = me > 0.9 ? "52.3" : "";
          mT1.setAttribute("x", String(592 + 220 * me + 8));
          mT2.setAttribute("x", String(592 + 171 * me + 8));
          noteM.setAttribute("opacity", String(clamp((e - 0.85) * 4, 0, 1)));
          leg.setAttribute("opacity", String(clamp((e - 0.75) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Self-alignment in one picture: UMLS supplies the synonyms, mining supplies the difficulty, and one five-hour epoch turns naming chaos into compact clusters - after which biomedical entity linking is just a nearest-neighbour lookup.",
    "SAPBERT: synonymy pretraining - entity linking becomes a lookup",
    function (g) {
      var tiles = [
        { big: "4M+", s1: "UMLS concepts", s2: "10M+ synonyms, 150+ vocabs", col: C.blue },
        { big: "91.6", s1: "NCBI Acc@1", s2: "up from 67.6 (BERT)", col: C.teal },
        { big: "5 of 6", s1: "beat SOTA (signif.)", s2: "tie 96.5 vs 96.6", col: C.orange },
        { big: "5 hrs", s1: "one epoch, one GPU", s2: "mining off: -14.9", col: C.red }
      ];
      var tgs = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: 205, height: 240, rx: 12, fill: "#141b23", stroke: tiles[i].col, "stroke-width": 1.8 }, grp);
        TX(grp, x + 102, 200, tiles[i].big, { "font-size": 44, "font-weight": 800, "text-anchor": "middle", fill: tiles[i].col });
        TX(grp, x + 102, 240, tiles[i].s1, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(grp, x + 102, 264, tiles[i].s2, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        tgs.push(grp);
      }
      var pB = panel(g, 40, 400, 880, 64, {});
      var bTx = TX(pB, 480, 438, "synonymy pretraining makes entity linking a nearest-neighbour lookup", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var m = 0; m < tgs.length; m++) tgs[m].setAttribute("opacity", String(clamp((e - 0.1 - 0.12 * m) * 3, 0, 1)));
          bTx.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "SAPBERT: Self-Alignment Pretraining", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Liu et al. — NAACL 2021 — pretrain BERT on UMLS synonyms so entity linking becomes a nearest-neighbour lookup", { "font-size": 14, fill: C.sub });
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
