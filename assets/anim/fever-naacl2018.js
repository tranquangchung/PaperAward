/* FEVER: a Large-scale Dataset for Fact Extraction and VERification (NAACL 2018)
 * — Thorne, Vlachos, Christodoulopoulos, Mittal.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/fever-naacl2018.js"></script>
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
  /* ---------- scene 1: verification != entailment ---------- */
  step("In textual entailment the passage is handed to the model. In fact verification the system must find it: retrieve candidate pages from Wikipedia, pick the evidence sentences, then judge. FEVER makes this concrete with 185,445 human-verified claims - like this one needing two pages to settle.",
    "entailment is given the evidence; verification must find it",
    function (g) {
      var pL = panel(g, 40, 110, 400, 340, { title: "Textual entailment (old task)", tcolor: C.dim });
      TX(pL, 70, 168, "premise (given):", { "font-size": 13, "font-weight": 700, fill: C.sub });
      S("rect", { x: 70, y: 180, width: 340, height: 64, rx: 10, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, pL);
      TX(pL, 86, 206, "\"Kauai is the oldest Hawaiian", { "font-size": 14, fill: C.ink });
      TX(pL, 86, 228, "Island.\"  - handed to you.", { "font-size": 14, fill: C.ink });
      TX(pL, 70, 282, "hypothesis: \"Fiji's largest", { "font-size": 13, fill: C.sub });
      TX(pL, 70, 302, "island is Kauai.\"", { "font-size": 13, fill: C.sub });
      var noteL = TX(pL, 240, 360, "one judgment, no search", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var pR = panel(g, 470, 110, 450, 340, { title: "Fact verification (FEVER)", tcolor: C.teal });
      S("rect", { x: 500, y: 150, width: 390, height: 66, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, pR);
      TX(pR, 516, 176, "claim: \"The Rodney King riots took place", { "font-size": 14, fill: C.ink });
      TX(pR, 516, 198, "in the most populous county in the USA.\"", { "font-size": 14, fill: C.ink });
      var chips = [
        { x: 500, t: "[wiki/Los Angeles Riots]", s: "riots ... in Los Angeles County" },
        { x: 500, t: "[wiki/Los Angeles County]", s: "most populous county in the USA" }
      ];
      var cgs = [];
      for (var i = 0; i < 2; i++) {
        var c = chips[i];
        var grp = S("g", { opacity: 0 }, pR);
        S("rect", { x: c.x, y: 238 + i * 62, width: 390, height: 52, rx: 10, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, grp);
        TX(grp, c.x + 16, 258 + i * 62, c.t, { "font-size": 12.5, "font-weight": 700, fill: C.blue });
        TX(grp, c.x + 16, 278 + i * 62, c.s, { "font-size": 13, fill: C.sub });
        cgs.push(grp);
      }
      var verdict = TX(pR, 695, 392, "verdict: SUPPORTED  (two pages, must be retrieved)", { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: C.teal, opacity: 0 });
      var a1 = sarr(g, 440, 280, 470, 280, C.dim, 3);
      return {
        update: function (t) {
          var e = ease(t);
          noteL.setAttribute("opacity", String(clamp((e - 0.3) * 3, 0, 1)));
          for (var m = 0; m < cgs.length; m++) cgs[m].setAttribute("opacity", String(clamp((e - 0.35 - 0.2 * m) * 3, 0, 1)));
          verdict.setAttribute("opacity", String(clamp((e - 0.75) * 3, 0, 1)));
          a1.grow(clamp((e - 0.2) * 2, 0, 1));
        }
      };
    });

  /* ---------- scene 2: the claim factory ---------- */
  step("Claims are manufactured, not crawled: from intro sentences of ~50,000 popular pages, annotators write single-fact claims using a dictionary of linked terms, then mutate each claim six ways - paraphrase, negation, substitution, generalize, specify. Output: 185,445 claims averaging 9.4 tokens.",
    "controlled mutations make claims hard without leaving Wikipedia",
    function (g) {
      var pS = panel(g, 40, 106, 880, 108, { title: "1.  source: a Wikipedia intro sentence (June 2017 dump, ~50,000 pages)", tcolor: C.blue });
      TX(pS, 480, 168, "\"The 1992 Los Angeles riots ... occurred in Los Angeles County, California in April and May 1992.\"", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var pD = panel(g, 40, 228, 400, 130, { title: "2.  dictionary", tcolor: C.blue });
      TX(pD, 70, 282, "hyperlinked terms in the sentence", { "font-size": 14, fill: C.sub });
      TX(pD, 70, 306, "+ the first sentence of each", { "font-size": 14, fill: C.sub });
      TX(pD, 70, 330, "linked page - controlled extra knowledge", { "font-size": 14, fill: C.sub });
      var pC = panel(g, 470, 228, 450, 130, { title: "3.  human claims + 6 mutations", tcolor: C.teal });
      var muts = ["paraphrase", "negation", "~similar entity", "~dissimilar entity", "more general", "more specific"];
      for (var i = 0; i < 6; i++) {
        var mx = 492 + (i % 3) * 145, my = 268 + Math.floor(i / 3) * 40;
        S("rect", { x: mx, y: my, width: 135, height: 30, rx: 15, fill: "#12241f", stroke: C.teal, "stroke-width": 1.2 }, pC);
        TX(pC, mx + 67, my + 20, muts[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.teal });
      }
      var pN = panel(g, 40, 372, 880, 92, {});
      var note = TX(pN, 480, 410, "trivial \"not\" negations discouraged in the interface;", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var note2 = TX(pN, 480, 436, "an ontology diagram defined what \"similar entity\" means - claims average 9.4 tokens", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var a1 = sarr(g, 480, 214, 480, 228, C.dim, 2.5);
      var a2 = sarr(g, 480, 358, 480, 372, C.dim, 2.5);
      return {
        update: function (t) {
          var e = ease(t);
          note.setAttribute("opacity", String(clamp((e - 0.5) * 3, 0, 1)));
          note2.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
          a1.grow(clamp((e - 0.25) * 2, 0, 1));
          a2.grow(clamp((e - 0.45) * 2, 0, 1));
        }
      };
    });

  /* ---------- scene 3: labeling and validation ---------- */
  step("Fifty annotators label every claim SUPPORTED, REFUTED or NOTENOUGHINFO and must select the evidence sentences that justify the label - from main and linked pages, or any page added by URL. Quality is measured three ways, and the numbers explain the dataset's honest noise.",
    "labels plus citations - and a measured estimate of how complete they are",
    function (g) {
      var pL = panel(g, 40, 110, 430, 350, { title: "Task 2: label + evidence", tcolor: C.blue });
      S("rect", { x: 70, y: 156, width: 370, height: 44, rx: 9, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, pL);
      TX(pL, 84, 184, "claim: \"Shakira is Canadian.\"", { "font-size": 14, fill: C.ink });
      var sents = [
        { t: "\"Shakira is a Colombian singer ...\"", hit: false },
        { t: "\"She was denied Canadian citizenship.\"", hit: true }
      ];
      var sgs = [];
      for (var i = 0; i < 2; i++) {
        var s = sents[i];
        var grp = S("g", { opacity: 0 }, pL);
        S("rect", { x: 70, y: 216 + i * 50, width: 370, height: 40, rx: 9, fill: s.hit ? "#12241f" : "#1a222c", stroke: s.hit ? C.teal : C.line, "stroke-width": 1.5 }, grp);
        TX(grp, 84, 241 + i * 50, s.t, { "font-size": 13.5, fill: s.hit ? C.ink : C.sub });
        sgs.push(grp);
      }
      var btns = [
        { t: "SUPPORTED", col: C.teal }, { t: "REFUTED", col: C.red }, { t: "NOTENOUGHINFO", col: C.orange }
      ];
      var bgs = [];
      for (var k = 0; k < 3; k++) {
        var b = btns[k];
        var bg = S("g", { opacity: 0 }, pL);
        S("rect", { x: 70 + k * 128, y: 336, width: 118, height: 36, rx: 18, fill: "#1a222c", stroke: b.col, "stroke-width": 1.5 }, bg);
        TX(bg, 129 + k * 128, 359, b.t, { "font-size": 10.5, "text-anchor": "middle", "font-weight": 700, fill: b.col });
        bgs.push(bg);
      }
      TX(pL, 255, 404, "colombian != refutes canadian:", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(pL, 255, 424, "no explicit evidence -> NOTENOUGHINFO", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      var pR = panel(g, 500, 110, 420, 350, { title: "three validation layers", tcolor: C.teal });
      var rows = [
        { a: "5 annotators x 4% of claims", b: "Fleiss κ = 0.6841" },
        { a: "1% super-annotators (no time limit)", b: "precision 95.42%, recall 72.36%" },
        { a: "authors re-annotate 227 examples", b: "91.2% correct (mostly weak evidence)" }
      ];
      var rgs = [];
      for (var m = 0; m < 3; m++) {
        var r = rows[m];
        var grp = S("g", { opacity: 0 }, pR);
        S("rect", { x: 528, y: 160 + m * 88, width: 364, height: 72, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, grp);
        TX(grp, 544, 188 + m * 88, r.a, { "font-size": 13.5, fill: C.sub });
        TX(grp, 544, 214 + m * 88, r.b, { "font-size": 15, "font-weight": 700, fill: C.teal });
        rgs.push(grp);
      }
      var a1 = sarr(g, 470, 280, 500, 280, C.dim, 3);
      return {
        update: function (t) {
          var e = ease(t);
          for (var m = 0; m < sgs.length; m++) sgs[m].setAttribute("opacity", String(clamp((e - 0.1 - 0.1 * m) * 3, 0, 1)));
          for (var k = 0; k < bgs.length; k++) bgs[k].setAttribute("opacity", String(clamp((e - 0.4 - 0.1 * k) * 3, 0, 1)));
          for (var q = 0; q < rgs.length; q++) rgs[q].setAttribute("opacity", String(clamp((e - 0.45 - 0.15 * q) * 3, 0, 1)));
          a1.grow(clamp((e - 0.3) * 2, 0, 1));
        }
      };
    });  /* ---------- scene 4: the pipeline ---------- */
  step("The baseline is a pipeline: DrQA's TF-IDF ranks pages, top sentences are selected, and a decomposable attention model reads claim against evidence. Oracle probes locate the damage: entailment is nearly solved given gold sentences - retrieval and selection are where claims get lost.",
    "k = 5 pages, l = 5 sentences, then decomposable attention decides",
    function (g) {
      var boxes = [
        { x: 40, w: 150, t1: "claim", t2: "text to verify", col: C.ink },
        { x: 230, w: 190, t1: "document retrieval", t2: "DrQA TF-IDF, top k = 5", col: C.blue },
        { x: 460, w: 190, t1: "sentence selection", t2: "TF-IDF, top l = 5", col: C.blue },
        { x: 690, w: 130, t1: "RTE", t2: "decomposable attn.", col: C.teal },
        { x: 838, w: 82, t1: "label", t2: "+ evidence", col: C.teal }
      ];
      var bgs = [];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: 150, width: b.w, height: 86, rx: 12, fill: "#141b23", stroke: b.col, "stroke-width": 1.8 }, grp);
        TX(grp, b.x + b.w / 2, 186, b.t1, { "font-size": 14.5, "text-anchor": "middle", "font-weight": 700, fill: b.col });
        TX(grp, b.x + b.w / 2, 210, b.t2, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        bgs.push(grp);
      }
      var arrows = [];
      var xs = [[190, 230], [420, 460], [650, 690], [820, 838]];
      for (var j = 0; j < xs.length; j++) arrows.push(sarr(g, xs[j][0], 193, xs[j][1], 193, C.dim, 2.5));
      var probes = [
        { y: 264, lab: "retrieval oracle (k = 5): 70.20% accuracy, 55.30% of claims fully supported" },
        { y: 288, lab: "after sentence selection (DrQA): 44.22% still fully supported" },
        { y: 312, lab: "RTE oracle with gold evidence (DA): 88.00% - judgment itself is close to solved" }
      ];
      var pgs = [];
      for (var m = 0; m < probes.length; m++) {
        var p = probes[m];
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 480, p.y, p.lab, { "font-size": 13, "text-anchor": "middle", fill: C.orange });
        pgs.push(grp);
      }
      var pN = panel(g, 40, 320, 880, 140, { title: "NOTENOUGHINFO has no gold evidence - training simulates it", tcolor: C.orange });
      var l1 = TX(pN, 480, 376, "NEARESTP: sample a sentence from the top-ranked retrieved page", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var l2 = TX(pN, 480, 404, "RANDOMS: sample uniformly at random from Wikipedia", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var l3 = TX(pN, 480, 434, "RANDOMS wins the oracle (88.00 vs 80.82) but loses badly in the real pipeline", { "font-size": 13.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < bgs.length; k++) bgs[k].setAttribute("opacity", String(clamp((e - 0.05 - 0.1 * k) * 3, 0, 1)));
          for (var q = 0; q < arrows.length; q++) arrows[q].grow(clamp((e - 0.15 - 0.1 * q) * 3, 0, 1));
          for (var m = 0; m < pgs.length; m++) pgs[m].setAttribute("opacity", String(clamp((e - 0.4 - 0.1 * m) * 3, 0, 1)));
          l1.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          l2.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
          l3.setAttribute("opacity", String(clamp((e - 0.8) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: the evidence wall ---------- */
  step("Here is the wall. On dev, the best pipeline scores 52.09% ignoring evidence but 32.57% when gold evidence is demanded; on the hidden test set, 50.91% versus 31.87%. Evidence precision is a brutal 10.79% - and auditing 961 failures shows most never retrieved the right sentences.",
    "labels are half-guessable; the evidence is where systems break",
    function (g) {
      var pL = panel(g, 40, 110, 430, 200, { title: "dev set: evidence requirement", tcolor: C.blue });
      var bars = [
        { y: 168, lab: "DA / NEARESTP, labels only", v: 52.09, col: C.dim },
        { y: 236, lab: "DA / NEARESTP, + evidence", v: 32.57, col: C.teal }
      ];
      var brs = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var grp = S("g", { opacity: 0 }, pL);
        TX(grp, 70, b.y - 6, b.lab, { "font-size": 13, fill: C.sub });
        var wBar = S("rect", { x: 70, y: b.y, width: 0, height: 30, rx: 6, fill: b.col, opacity: 0.85 }, grp);
        var vTx = TX(grp, 78, b.y + 21, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        brs.push({ g: grp, bar: wBar, tx: vTx, v: b.v, bx: 70 });
      }
      var pR = panel(g, 500, 110, 420, 200, { title: "test set (hidden)", tcolor: C.teal });
      var bars2 = [
        { y: 168, lab: "labels only (NoScoreEv)", v: 50.91, col: C.dim },
        { y: 236, lab: "with evidence (ScoreEv)", v: 31.87, col: C.teal }
      ];
      var brs2 = [];
      for (var j = 0; j < bars2.length; j++) {
        var b2 = bars2[j];
        var grp = S("g", { opacity: 0 }, pR);
        TX(grp, 530, b2.y - 6, b2.lab, { "font-size": 13, fill: C.sub });
        var wBar = S("rect", { x: 530, y: b2.y, width: 0, height: 30, rx: 6, fill: b2.col, opacity: 0.85 }, grp);
        var vTx = TX(grp, 538, b2.y + 21, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        brs2.push({ g: grp, bar: wBar, tx: vTx, v: b2.v, bx: 530 });
      }
      var pB = panel(g, 40, 330, 880, 130, { title: "manual audit of 961 wrong test predictions", tcolor: C.orange });
      var segs = [
        { w: 58.27, lab: "58.27%  no correct evidence found", col: C.red },
        { w: 28.51, lab: "28.51%  right label, bad evidence", col: C.orange },
        { w: 13.84, lab: "13.84% RTE", col: C.blue }
      ];
      var cx = 70;
      var sg = [];
      for (var m = 0; m < segs.length; m++) {
        var s = segs[m];
        var wPix = s.w * 8.2;
        var grp = S("g", { opacity: 0 }, pB);
        S("rect", { x: cx, y: 380, width: wPix, height: 34, rx: 6, fill: s.col, opacity: 0.8 }, grp);
        TX(grp, cx + wPix / 2, 402, s.lab, { "font-size": 11.5, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 });
        sg.push(grp);
        cx += wPix + 6;
      }
      var evLine = TX(pB, 480, 442, "evidence retrieval on test: recall 45.89%, precision 10.79%, F1 17.47%", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      function animBars(list, e) {
        for (var i2 = 0; i2 < list.length; i2++) {
          var it = list[i2];
          var w = Math.max(0, it.v * 5.2 * clamp((e - 0.15) * 2, 0, 1));
          it.bar.setAttribute("width", String(w));
          it.tx.textContent = it.v.toFixed(2) + "%";
          it.tx.setAttribute("x", String(it.bx + w + 8));
        }
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < brs.length; k++) brs[k].g.setAttribute("opacity", String(clamp((e - 0.05) * 3, 0, 1)));
          for (var k2 = 0; k2 < brs2.length; k2++) brs2[k2].g.setAttribute("opacity", String(clamp((e - 0.1) * 3, 0, 1)));
          animBars(brs, e); animBars(brs2, e);
          for (var m = 0; m < sg.length; m++) sg[m].setAttribute("opacity", String(clamp((e - 0.45 - 0.1 * m) * 3, 0, 1)));
          evLine.setAttribute("opacity", String(clamp((e - 0.8) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline numbers ---------- */
  step("The scoreboard: 185,445 claims with gold evidence launched the field. The lesson outlived the TF-IDF baseline - RTE on given evidence was already solved at 88.00%, while the full pipeline managed 31.87%, because finding the evidence, not judging it, is the hard part.",
    "the hard part of fact verification is finding the evidence",
    function (g) {
      var tiles = [
        { big: "185,445", sub1: "claims, gold evidence", sub2: "3 labels, sentence-level", col: C.blue },
        { big: "88.00%", sub1: "oracle RTE accuracy", sub2: "DA with gold evidence", col: C.teal },
        { big: "31.87%", sub1: "test accuracy, w/ evidence", sub2: "the baseline's verdict", col: C.orange },
        { big: "58.27%", sub1: "failures: no evidence", sub2: "retrieval is the bottleneck", col: C.red }
      ];
      var tg = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225;
        var t = tiles[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: 205, height: 240, rx: 12, fill: "#141b23", stroke: t.col, "stroke-width": 2 }, grp);
        TX(grp, x + 102, 200, t.big, { "font-size": t.big.length > 6 ? 34 : 44, "text-anchor": "middle", "font-weight": 800, fill: t.col });
        TX(grp, x + 102, 240, t.sub1, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(grp, x + 102, 264, t.sub2, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        tg.push(grp);
      }
      var p = panel(g, 40, 400, 880, 64, {});
      var line = TX(p, 480, 438, "50.91% on labels alone - demanding citations drops the score by 19 points; that gap is the research agenda", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) tg[k].setAttribute("opacity", String(clamp((e - 0.1 - 0.15 * k) * 3, 0, 1)));
          line.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "FEVER: Fact Extraction and VERification", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Thorne et al. — NAACL 2018 — retrieve the evidence, then judge the claim: 185,445 claims and one hard lesson", { "font-size": 14, fill: C.sub });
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
