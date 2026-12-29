/* PaperAward animation — HippoRAG 2: RAG to memory,
   id: hipporag2-icml2025.  Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — vector RAG cannot associate */
  step("Step 1: a single-shot embedding search matches surface wording. A multi-hop question needs a path between facts that never share tokens, so the answer passage never surfaces.",
    "Vector similarity sees surface overlap; association needs paths across passages.",
    function (g) {
      TX(g, 40, 128, "Vector RAG sees surface overlap, not links", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var qg = S("g", {}, g);
      S("rect", { x: 60, y: 180, width: 330, height: 96, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, qg);
      TX(qg, 80, 212, "Query", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(qg, 80, 238, "\"Physicist who decoded the CMB -", { "font-size": 14.5, fill: C.ink });
      TX(qg, 80, 258, "where did they study?\"", { "font-size": 14.5, fill: C.ink });
      var p1 = S("g", {}, g);
      S("rect", { x: 560, y: 160, width: 340, height: 84, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, p1);
      TX(p1, 580, 190, "Passage A: CMB anisotropy surveys…", { "font-size": 14.5, fill: C.sub });
      TX(p1, 580, 214, "(shares \"CMB\", \"physicist\")", { "font-size": 13, fill: C.dim });
      var p2 = S("g", {}, g);
      S("rect", { x: 560, y: 290, width: 340, height: 84, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, p2);
      TX(p2, 580, 320, "Passage B: biography — studied at…", { "font-size": 14.5, fill: C.ink });
      TX(p2, 580, 344, "(the answer lives here)", { "font-size": 13, fill: C.teal });
      var a1 = arrow(g, 396, 210, 552, 196, C.blue);
      var a1t = TX(g, 410, 180, "high similarity", { "font-size": 13, fill: C.blue });
      var a2 = arrow(g, 396, 250, 552, 316, C.dim);
      var xx = S("g", {}, g);
      S("line", { x1: 460, y1: 268, x2: 488, y2: 296, stroke: C.red, "stroke-width": 3 }, xx);
      S("line", { x1: 488, y1: 268, x2: 460, y2: 296, stroke: C.red, "stroke-width": 3 }, xx);
      var note = TX(g, 560, 420, "No shared tokens → no path → Passage B missed", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      return {
        update: function (t) {
          p2.setAttribute("opacity", ease(clamp(t * 1.4 - 0.2, 0, 1)));
          a1.setAttribute("opacity", ease(clamp(t * 1.6 - 0.3, 0, 1)));
          a1t.setAttribute("opacity", ease(clamp(t * 1.6 - 0.3, 0, 1)));
          a2.setAttribute("opacity", ease(clamp(t * 1.6 - 0.5, 0, 1)));
          xx.setAttribute("opacity", ease(clamp(t * 1.6 - 0.7, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 1.5 - 0.8, 0, 1)));
        }
      };
    });

  /* Scene 2 — offline open KG */
  step("Step 2: offline, an LLM extracts open triples from every passage; phrases become concept nodes, passages become passage nodes, near-duplicate phrases get synonym edges - one open graph, built once.",
    "Offline: OpenIE triples + synonym edges + passage nodes — one open KG, built once.",
    function (g) {
      TX(g, 40, 128, "Offline: build one open knowledge graph", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var pg = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 170, width: 200, height: 96, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, pg);
      TX(pg, 80, 200, "Corpus passages", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("line", { x1: 80, y1: 216, x2: 240, y2: 216, stroke: C.line, "stroke-width": 2 }, pg);
      S("line", { x1: 80, y1: 232, x2: 220, y2: 232, stroke: C.line, "stroke-width": 2 }, pg);
      S("line", { x1: 80, y1: 248, x2: 234, y2: 248, stroke: C.line, "stroke-width": 2 }, pg);
      var lg = S("g", { opacity: 0 }, g);
      arrow(lg, 266, 218, 330, 218, C.sub);
      S("rect", { x: 338, y: 184, width: 170, height: 68, rx: 10, fill: "#131a22", stroke: C.purple, "stroke-width": 1.5 }, lg);
      TX(lg, 356, 212, "OpenIE LLM", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(lg, 356, 234, "(subject, rel, object)", { "font-size": 12.5, fill: C.dim });
      var kg = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 170, width: 340, height: 120, rx: 10, fill: "#10161d", stroke: C.line, "stroke-width": 1 }, kg);
      var nodes = [[620, 210], [740, 196], [840, 230], [700, 260], [620, 262]];
      S("line", { x1: 632, y1: 214, x2: 726, y2: 200, stroke: C.line, "stroke-width": 1.5 }, kg);
      S("line", { x1: 754, y1: 204, x2: 830, y2: 222, stroke: C.line, "stroke-width": 1.5 }, kg);
      S("line", { x1: 700, y1: 214, x2: 702, y2: 248, stroke: C.line, "stroke-width": 1.5 }, kg);
      S("line", { x1: 638, y1: 222, x2: 688, y2: 252, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, kg);
      S("rect", { x: 806, y: 244, width: 76, height: 34, rx: 6, fill: "#1a232e", stroke: C.blue, "stroke-width": 1.5 }, kg);
      TX(kg, 818, 266, "passage", { "font-size": 12.5, fill: C.blue });
      S("line", { x1: 806, y1: 254, x2: 716, y2: 262, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, kg);
      for (var i = 0; i < nodes.length; i++) {
        S("circle", { cx: nodes[i][0], cy: nodes[i][1], r: 14, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, kg);
      }
      TX(kg, 578, 308, "phrase nodes (concepts)", { "font-size": 12.5, fill: C.teal });
      TX(kg, 750, 308, "— dashed: synonym / contains", { "font-size": 12.5, fill: C.dim });
      var ex = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 350, width: 840, height: 60, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ex);
      TX(ex, 84, 386, "triples:  (George Gamow, studied at, ...)   ·   (CMB, analyzed by, physicist)   ·   ...", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          pg.setAttribute("opacity", ease(clamp(t * 1.8, 0, 1)));
          lg.setAttribute("opacity", ease(clamp(t * 1.8 - 0.25, 0, 1)));
          kg.setAttribute("opacity", ease(clamp(t * 1.8 - 0.5, 0, 1)));
          ex.setAttribute("opacity", ease(clamp(t * 1.7 - 0.75, 0, 1)));
        }
      };
    });

  /* Scene 3 — query-to-triple linking + recognition memory */
  step("Step 3: at query time the whole query embeds and matches top-k triples; an LLM pass (recognition memory) drops surface-similar but irrelevant triples before anything seeds the walk.",
    "LLM recognition memory drops irrelevant triples; empty filter → fallback to pure embedding retrieval.",
    function (g) {
      TX(g, 40, 128, "Link the query to triples, then filter", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var qg = S("g", {}, g);
      S("rect", { x: 60, y: 190, width: 220, height: 150, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, qg);
      TX(qg, 80, 222, "Query q", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(qg, 80, 250, "embed whole query,", { "font-size": 13.5, fill: C.sub });
      TX(qg, 80, 270, "match vs every", { "font-size": 13.5, fill: C.sub });
      TX(qg, 80, 290, "triple in the KG", { "font-size": 13.5, fill: C.sub });
      var trs = [
        ["(physicist, analyzed, CMB)", 1],
        ["(survey, telescope, cosmic…)", 0],
        ["(Gamow, studied at, MIT)", 1],
        ["(paper, author, committee)", 0],
        ["(physicist, attended, Penn)", 1]
      ];
      var rows = [], keep = [], drop = [];
      for (var i = 0; i < trs.length; i++) {
        var rg = S("g", { opacity: 0 }, g);
        var y = 176 + i * 52;
        S("rect", { x: 360, y: y, width: 330, height: 40, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.2 }, rg);
        TX(rg, 378, y + 26, trs[i][0], { "font-size": 13.5, fill: C.ink });
        var mk = S("g", { opacity: 0 }, rg);
        if (trs[i][1]) {
          S("circle", { cx: 668, cy: y + 20, r: 12, fill: C.teal, opacity: 0.25 }, mk);
          TX(mk, 661, y + 26, "✓", { "font-size": 15, "font-weight": 700, fill: C.teal });
        } else {
          S("line", { x1: 660, y1: y + 12, x2: 676, y2: y + 28, stroke: C.red, "stroke-width": 2.5 }, mk);
          S("line", { x1: 676, y1: y + 12, x2: 660, y2: y + 28, stroke: C.red, "stroke-width": 2.5 }, mk);
        }
        rows.push(rg); keep.push(mk);
      }
      var fl = S("g", { opacity: 0 }, g);
      arrow(fl, 286, 250, 352, 240, C.sub);
      S("rect", { x: 720, y: 190, width: 180, height: 76, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, fl);
      TX(fl, 738, 220, "LLM filter", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(fl, 738, 244, "recognition memory", { "font-size": 12.5, fill: C.dim });
      arrow(fl, 700, 228, 714, 228, C.orange);
      var ft = TX(g, 360, 460, "top-k → filtered set T′ seeds the walk (empty T′ → embedding-only fallback)", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            rows[i].setAttribute("opacity", ease(clamp(t * 1.8 - i * 0.1, 0, 1)));
            keep[i].setAttribute("opacity", ease(clamp(t * 1.7 - 0.7, 0, 1)));
          }
          fl.setAttribute("opacity", ease(clamp(t * 1.7 - 0.55, 0, 1)));
          ft.setAttribute("opacity", ease(clamp(t * 1.6 - 0.85, 0, 1)));
        }
      };
    });
  /* Scene 4 — seeds + Personalized PageRank */
  step("Step 4: up to five phrase nodes - scored by the average score of their filtered triples - dominate the seeds; every passage node gets a faint reset of similarity x 0.05, then PPR spreads mass along edges.",
    "Phrase-node seeds dominate PPR; passage nodes get reset = similarity × 0.05 (Table 5).",
    function (g) {
      TX(g, 40, 128, "Personalized PageRank spreads from seeds", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var kg = S("g", {}, g);
      var edges = [[240, 260, 420, 200], [240, 260, 420, 320], [420, 200, 600, 170], [420, 320, 600, 350], [420, 200, 600, 350], [420, 320, 600, 170]];
      var eg = [];
      for (var i = 0; i < edges.length; i++) {
        var e = S("line", { x1: edges[i][0], y1: edges[i][1], x2: edges[i][2], y2: edges[i][3], stroke: C.line, "stroke-width": 2 }, kg);
        eg.push(e);
      }
      var seed = S("g", {}, kg);
      S("circle", { cx: 240, cy: 260, r: 44, fill: C.teal, opacity: 0.18 }, seed);
      S("circle", { cx: 240, cy: 260, r: 24, fill: "#131a22", stroke: C.teal, "stroke-width": 2.5 }, seed);
      TX(seed, 208, 266, "phrase", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var mid = [[420, 200], [420, 320]];
      var mg = [];
      for (var j = 0; j < 2; j++) {
        var m = S("g", { opacity: 0 }, kg);
        S("circle", { cx: mid[j][0], cy: mid[j][1], r: 18, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, m);
        TX(m, mid[j][0] - 24, mid[j][1] + 40, "phrase", { "font-size": 12, fill: C.blue });
        mg.push(m);
      }
      var pas = [[600, 170, "passage #17", 1], [600, 350, "passage #83", 0]];
      var pg2 = [];
      for (var k = 0; k < 2; k++) {
        var p = S("g", { opacity: 0 }, kg);
        S("rect", { x: pas[k][0] - 30, y: pas[k][1] - 22, width: 130, height: 44, rx: 8, fill: "#1a232e", stroke: pas[k][3] ? C.teal : C.dim, "stroke-width": 2 }, p);
        TX(p, pas[k][0] - 18, pas[k][1] + 5, pas[k][2], { "font-size": 13, "font-weight": pas[k][3] ? 700 : 400, fill: pas[k][3] ? C.teal : C.sub });
        if (pas[k][3]) TX(p, pas[k][0] + 112, pas[k][1] + 5, "← top-5", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
        pg2.push(p);
      }
      var ring = S("circle", { cx: 240, cy: 260, r: 24, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, kg);
      var lb = S("g", { opacity: 0 }, g);
      TX(lb, 760, 200, "seed score:", { "font-size": 14, fill: C.sub });
      TX(lb, 760, 224, "phrase = avg of its", { "font-size": 13.5, fill: C.ink });
      TX(lb, 760, 244, "filtered-triple scores", { "font-size": 13.5, fill: C.ink });
      TX(lb, 760, 284, "passage reset =", { "font-size": 14, fill: C.sub });
      TX(lb, 760, 308, "sim(q, u) × w,  w = 0.05", { "font-size": 13.5, fill: C.ink });
      return {
        update: function (t) {
          var rr = 24 + ease(clamp(t * 1.3, 0, 1)) * 120;
          ring.setAttribute("r", rr);
          ring.setAttribute("opacity", 0.5 * (1 - ease(clamp(t * 1.3, 0, 1))));
          var m = ease(clamp(t * 1.6 - 0.25, 0, 1));
          mg[0].setAttribute("opacity", m); mg[1].setAttribute("opacity", m);
          var eo = ease(clamp(t * 1.6 - 0.35, 0, 1));
          for (var i = 0; i < eg.length; i++) eg[i].setAttribute("stroke", eo > 0.5 ? "#3a6f60" : C.line);
          var po = ease(clamp(t * 1.6 - 0.55, 0, 1));
          pg2[0].setAttribute("opacity", po); pg2[1].setAttribute("opacity", po);
          lb.setAttribute("opacity", ease(clamp(t * 1.6 - 0.75, 0, 1)));
        }
      };
    });

  /* Scene 5 — results */
  step("Step 5: with a 7B reader-side embedding model and Llama-3.3-70B-Instruct answering, HippoRAG 2 lifts average passage recall@5 to 78.2 and QA F1 to 59.8 - the only method ahead on factual, sense-making, and associative QA at once.",
    "HippoRAG 2 leads on all three memory dimensions (Tables 2–3, Llama-3.3-70B reader).",
    function (g) {
      TX(g, 40, 128, "Wins on all three memory dimensions", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var groups = [
        { x: 140, label: "recall@5 (avg)", a: 73.4, b: 78.2 },
        { x: 480, label: "QA F1 (avg)", a: 57.0, b: 59.8 }
      ];
      var base = 430, hmax = 220, scale = hmax / 100;
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var gx = groups[i].x;
        S("line", { x1: gx - 40, y1: base, x2: gx + 260, y2: base, stroke: C.line, "stroke-width": 2 }, g);
        TX(g, gx - 40, base + 30, groups[i].label, { "font-size": 15, "font-weight": 700, fill: C.sub });
        var b1 = S("rect", { x: gx, y: base, width: 90, height: 0, rx: 4, fill: C.blue, opacity: 0.9 }, g);
        var b2 = S("rect", { x: gx + 120, y: base, width: 90, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g);
        var t1 = TX(g, gx + 12, base - 10, "", { "font-size": 16, "font-weight": 700, fill: C.blue });
        var t2 = TX(g, gx + 132, base - 10, "", { "font-size": 16, "font-weight": 700, fill: C.teal });
        bars.push([b1, b2, t1, t2, groups[i]]);
      }
      TX(g, 60, 190, "NV-Embed-v2 (7B)", { "font-size": 14, fill: C.blue });
      S("rect", { x: 34, y: 178, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 250, 190, "HippoRAG 2", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 224, y: 178, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var ex = TX(g, 620, 180, "+9.5 F1 on 2Wiki", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var ex2 = TX(g, 620, 208, "+3.1 F1 on LV-Eval", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var ex3 = TX(g, 620, 244, "ablation: query-to-triple linking", { "font-size": 13.5, fill: C.sub });
      var ex4 = TX(g, 620, 266, "87.1 vs 59.6 avg recall@5 (Table 4)", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 1.5 - i * 0.15, 0, 1));
            var b = bars[i], gr = b[4];
            var h1 = gr.a * scale * e, h2 = gr.b * scale * e;
            b[0].setAttribute("height", h1); b[0].setAttribute("y", base - h1);
            b[1].setAttribute("height", h2); b[1].setAttribute("y", base - h2);
            b[2].textContent = e > 0.9 ? gr.a.toFixed(1) : "";
            b[2].setAttribute("y", base - h1 - 10);
            b[3].textContent = e > 0.9 ? gr.b.toFixed(1) : "";
            b[3].setAttribute("y", base - h2 - 10);
          }
          var eo = ease(clamp(t * 1.5 - 0.6, 0, 1));
          ex.setAttribute("opacity", eo); ex2.setAttribute("opacity", eo);
          ex3.setAttribute("opacity", ease(clamp(t * 1.5 - 0.75, 0, 1)));
          ex4.setAttribute("opacity", ease(clamp(t * 1.5 - 0.75, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline: continual learning without weight updates */
  step("Step 6: partitioning NQ and MuSiQue into four growing corpus segments, HippoRAG 2's edge over NV-Embed-v2 stays consistent - knowledge enters through the graph, so the frozen model keeps improving.",
    "Gains persist as the corpus grows — new passages extend the graph, not the weights.",
    function (g) {
      TX(g, 40, 128, "Continual learning without touching weights", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cg = S("g", {}, g);
      var x0 = 100, y0 = 400, w = 380, h = 170;
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 2 }, cg);
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 2 }, cg);
      for (var i = 1; i <= 4; i++) {
        var xx = x0 + (w / 4) * i;
        S("line", { x1: xx, y1: y0 - 4, x2: xx, y2: y0 + 4, stroke: C.dim, "stroke-width": 2 }, cg);
        TX(cg, xx - 10, y0 + 26, "S" + i, { "font-size": 13, fill: C.dim });
      }
      TX(cg, x0 - 8, y0 - h - 12, "F1", { "font-size": 13, fill: C.dim });
      TX(cg, x0 + 150, y0 + 52, "corpus segments (NQ + MuSiQue, Figure 3)", { "font-size": 13, fill: C.dim });
      var l1 = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 3 }, cg);
      var l2 = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, cg);
      var dot1 = S("circle", { cx: x0, cy: y0 - 40, r: 5, fill: C.blue }, cg);
      var dot2 = S("circle", { cx: x0, cy: y0 - 60, r: 5, fill: C.teal }, cg);
      var p1 = [[0, 120], [1, 126], [2, 130], [3, 133]];
      var p2 = [[0, 148], [1, 156], [2, 161], [3, 165]];
      function pts(arr, e) {
        var out = [];
        var n = arr.length - 1, f = clamp(e, 0, 1) * n, i0 = Math.min(Math.floor(f), n - 1), fr = f - i0;
        for (var i = 0; i <= i0; i++) out.push((x0 + (w / 3) * i) + "," + (y0 - arr[i][1]));
        var x = x0 + (w / 3) * (i0 + fr), y = y0 - (arr[i0][1] + (arr[i0 + 1][1] - arr[i0][1]) * fr);
        out.push(x + "," + y);
        return { pts: out.join(" "), x: x, y: y };
      }
      var rg = S("g", { opacity: 0 }, g);
      TX(rg, 560, 210, "No retraining, no fine-tuning:", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(rg, 560, 242, "new passages are OpenIE-indexed", { "font-size": 14.5, fill: C.sub });
      TX(rg, 560, 266, "into the same open KG,", { "font-size": 14.5, fill: C.sub });
      TX(rg, 560, 290, "PPR walks the grown graph.", { "font-size": 14.5, fill: C.sub });
      TX(rg, 560, 340, "HippoRAG 2 keeps its edge", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(rg, 560, 364, "over NV-Embed-v2 in every segment.", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 400, width: 360, height: 56, rx: 10, fill: C.teal, opacity: 0.12 }, head);
      TX(head, 578, 426, "Memory grows with the corpus -", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(head, 578, 446, "the model stays frozen.", { "font-size": 16, "font-weight": 800, fill: C.teal });
      return {
        update: function (t) {
          var r1 = pts(p1, ease(clamp(t * 1.4, 0, 1)));
          l1.setAttribute("points", r1.pts);
          var r2 = pts(p2, ease(clamp(t * 1.4 - 0.1, 0, 1)));
          l2.setAttribute("points", r2.pts);
          dot1.setAttribute("cx", r1.x); dot1.setAttribute("cy", r1.y);
          dot2.setAttribute("cx", r2.x); dot2.setAttribute("cy", r2.y);
          rg.setAttribute("opacity", ease(clamp(t * 1.5 - 0.4, 0, 1)));
          head.setAttribute("opacity", ease(clamp(t * 1.5 - 0.7, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HippoRAG 2: From RAG to Memory", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "An open knowledge graph plus Personalized PageRank gives LLMs associative, continually growing memory.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();