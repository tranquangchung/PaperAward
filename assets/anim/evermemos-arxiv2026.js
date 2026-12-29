/* PaperAward animation — EverMemOS: A Self-Organizing Memory Operating System,
   id: evermemos-arxiv2026. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function lerp(a, b, t) { return a + (b - a) * t; }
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
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("One query about a drink: flat memory quotes one old snippet; EverMemOS reconstructs episodes, profile and foresight.",
    "Fig 2: fragment QA suggests IPAs; reconstructive recollection recalls the antibiotics and avoids alcohol.",
    function (g) {
      head(g, "Same query, two memories");
      var hist = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 880, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, hist);
      TX(hist, 60, 176, "History:  last month - 'I love grabbing a cold beer, specifically IPAs.'", { "font-size": 15 });
      TX(hist, 60, 200, "last week - 'Terrible toothache. Dentist prescribed antibiotics for 2 weeks.'", { "font-size": 15 });
      var q = chip(g, 300, 226, 360, 40, "Query: 'A drink for movie night?'", C.orange);
      var left = S("g", {}, g);
      S("rect", { x: 40, y: 286, width: 430, height: 190, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, left);
      TX(left, 60, 316, "Flat memory store", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(left, 60, 344, "Retrieves one fragment:", { "font-size": 14, fill: C.sub });
      S("rect", { x: 60, y: 356, width: 390, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1 }, left);
      TX(left, 72, 383, "'User expressed a strong preference for IPAs...'", { "font-size": 14, fill: C.ink });
      TX(left, 60, 428, "Answer: 'craft beer variety pack!'", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(left, 60, 452, "toothache and antibiotics never retrieved", { "font-size": 13, fill: C.dim });
      var right = S("g", {}, g);
      S("rect", { x: 490, y: 286, width: 430, height: 190, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, right);
      TX(right, 510, 316, "EverMemOS", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(right, 510, 344, "Reconstructs: retrieved episodes + profile", { "font-size": 14, fill: C.sub });
      TX(right, 510, 368, "+ time-bounded foresight (antibiotics valid)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 510, y: 380, width: 390, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1 }, right);
      TX(right, 522, 407, "'Avoid alcohol. How about refreshing mocktails?'", { "font-size": 14, fill: C.ink });
      TX(right, 510, 452, "conflicting evidence resolved before answering", { "font-size": 13, fill: C.dim });
      var a1 = arrow(g, 250, 266, 250, 282, C.red);
      var a2 = arrow(g, 700, 266, 700, 282, C.teal);
      return {
        update: function (t) {
          hist.setAttribute("opacity", ease(t / 0.2));
          q.setAttribute("opacity", ease((t - 0.15) / 0.15));
          left.setAttribute("opacity", ease((t - 0.3) / 0.2));
          a1.setAttribute("opacity", ease((t - 0.3) / 0.2));
          right.setAttribute("opacity", ease((t - 0.55) / 0.2));
          a2.setAttribute("opacity", ease((t - 0.55) / 0.2));
        }
      };
    });

  step("Phase I segments the stream at semantic boundaries, then writes each episode as a structured MemCell.",
    "Table 3: semantic boundaries beat fixed cuts and even oracle session splits (89.78 vs 87.66).",
    function (g) {
      head(g, "Phase I: Episodic Trace Formation");
      var dlg = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 300, height: 96, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, dlg);
      TX(dlg, 56, 190, "User: 'Sprained my ankle at", { "font-size": 14, fill: C.ink });
      TX(dlg, 56, 212, "badminton. Doctor says rest", { "font-size": 14, fill: C.ink });
      TX(dlg, 56, 234, "two weeks.'", { "font-size": 14, fill: C.ink });
      var seg = S("g", {}, g);
      S("rect", { x: 380, y: 172, width: 190, height: 72, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, seg);
      TX(seg, 475, 200, "boundary detector", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(seg, 475, 224, "topic ends here  ✓", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var cards = S("g", {}, g);
      var cE = S("g", {}, cards);
      S("rect", { x: 620, y: 150, width: 300, height: 56, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, cE);
      TX(cE, 636, 172, "Episode E", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(cE, 636, 194, "third-person narrative of the event", { "font-size": 13 });
      var cF = S("g", {}, cards);
      S("rect", { x: 620, y: 214, width: 300, height: 56, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, cF);
      TX(cF, 636, 236, "Atomic Facts F", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(cF, 636, 258, "ankle injury; date; 2-week rest", { "font-size": 13 });
      var cP = S("g", {}, cards);
      S("rect", { x: 620, y: 278, width: 300, height: 56, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, cP);
      TX(cP, 636, 300, "Foresight P", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(cP, 636, 322, "no badminton until  [Tue, Tue+14d]", { "font-size": 13 });
      var a1 = arrow(g, 344, 208, 376, 208, C.sub);
      var a2 = arrow(g, 574, 208, 616, 178, C.sub);
      var a3 = arrow(g, 574, 208, 616, 242, C.sub);
      var a4 = arrow(g, 574, 208, 616, 306, C.sub);
      var tuple = S("g", {}, g);
      S("rect", { x: 40, y: 360, width: 880, height: 64, rx: 10, fill: "none", stroke: C.ink, "stroke-width": 2 }, tuple);
      TX(tuple, 480, 388, "MemCell  c = (E, F, P, M)", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(tuple, 480, 412, "narrative + checkable facts + expiring plans + metadata", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 40, 460, "One coherent episode per MemCell - retrieval later gets the whole story, not a keyword hit.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          dlg.setAttribute("opacity", ease(t / 0.2));
          seg.setAttribute("opacity", ease((t - 0.15) / 0.15));
          a1.setAttribute("opacity", ease((t - 0.25) / 0.1));
          cE.setAttribute("opacity", ease((t - 0.35) / 0.15));
          a2.setAttribute("opacity", ease((t - 0.35) / 0.1));
          cF.setAttribute("opacity", ease((t - 0.5) / 0.15));
          a3.setAttribute("opacity", ease((t - 0.5) / 0.1));
          cP.setAttribute("opacity", ease((t - 0.65) / 0.15));
          a4.setAttribute("opacity", ease((t - 0.65) / 0.1));
          tuple.setAttribute("opacity", ease((t - 0.8) / 0.15));
          note.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });

  step("Phase II clusters each new MemCell into the nearest thematic scene when similarity exceeds tau, else starts one.",
    "Scene summaries (not raw turns) drive recency-aware profile updates with conflict tracking.",
    function (g) {
      head(g, "Phase II: Semantic Consolidation");
      var scA = S("g", {}, g);
      S("ellipse", { cx: 170, cy: 230, rx: 120, ry: 70, fill: "none", stroke: C.teal, "stroke-width": 2 }, scA);
      TX(scA, 170, 176, "MemScene: health & habits", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("circle", { cx: 130, cy: 220, r: 8, fill: C.teal }, scA);
      S("circle", { cx: 170, cy: 245, r: 8, fill: C.teal }, scA);
      S("circle", { cx: 210, cy: 215, r: 8, fill: C.teal }, scA);
      S("circle", { cx: 165, cy: 205, r: 4, fill: C.dim }, scA);
      var scB = S("g", {}, g);
      S("ellipse", { cx: 170, cy: 380, rx: 120, ry: 62, fill: "none", stroke: C.blue, "stroke-width": 2 }, scB);
      TX(scB, 170, 336, "MemScene: travel planning", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("circle", { cx: 140, cy: 375, r: 8, fill: C.blue }, scB);
      S("circle", { cx: 195, cy: 390, r: 8, fill: C.blue }, scB);
      var nw = S("g", {}, g);
      S("circle", { cx: 380, cy: 250, r: 10, fill: C.orange }, nw);
      TX(nw, 380, 232, "new MemCell c", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var a1 = arrow(g, 366, 244, 296, 232, C.orange);
      var lab = TX(g, 330, 210, "sim(c, mu) > tau", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var ass = S("g", {}, g);
      S("rect", { x: 330, y: 280, width: 250, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, ass);
      TX(ass, 455, 307, "assimilate into scene A", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var alt = TX(g, 330, 350, "else: instantiate a new MemScene", { "font-size": 14, fill: C.dim });
      var prof = S("g", {}, g);
      S("rect", { x: 640, y: 180, width: 280, height: 120, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, prof);
      TX(prof, 660, 210, "User Profile", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(prof, 660, 236, "explicit facts + implicit traits", { "font-size": 13 });
      TX(prof, 660, 258, "recency-aware updates,", { "font-size": 13 });
      TX(prof, 660, 278, "conflict tracking", { "font-size": 13 });
      var summ = S("g", {}, g);
      S("rect", { x: 640, y: 340, width: 280, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, summ);
      TX(summ, 660, 366, "scene summary updated", { "font-size": 13, fill: C.sub });
      TX(summ, 660, 388, "(incremental - no reprocessing)", { "font-size": 13, fill: C.dim });
      var a2 = arrow(g, 780, 336, 780, 304, C.purple);
      var note = TX(g, 40, 460, "Thematic structure grows online as dialogue arrives; scenes stay internally consistent in time.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          scA.setAttribute("opacity", ease(t / 0.2));
          scB.setAttribute("opacity", ease(t / 0.2));
          nw.setAttribute("opacity", ease((t - 0.2) / 0.15));
          a1.setAttribute("opacity", ease((t - 0.35) / 0.15));
          lab.setAttribute("opacity", ease((t - 0.4) / 0.15));
          ass.setAttribute("opacity", ease((t - 0.55) / 0.15));
          alt.setAttribute("opacity", ease((t - 0.65) / 0.15));
          summ.setAttribute("opacity", ease((t - 0.75) / 0.12));
          a2.setAttribute("opacity", ease((t - 0.8) / 0.1));
          prof.setAttribute("opacity", ease((t - 0.85) / 0.12));
          note.setAttribute("opacity", ease((t - 0.92) / 0.08));
        }
      };
    });

  step("Phase III fuses dense and BM25 rankings over atomic facts, scores scenes by their best fact, and filters stale plans.",
    "Sufficiency check rewrites the query and retries when context is not yet necessary and sufficient.",
    function (g) {
      head(g, "Phase III: Reconstructive Recollection");
      var q = chip(g, 40, 156, 200, 44, "query q", C.orange);
      var rrf = S("g", {}, g);
      S("rect", { x: 280, y: 150, width: 200, height: 56, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, rrf);
      TX(rrf, 380, 174, "dense + BM25", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(rrf, 380, 196, "fused by RRF over facts", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var sc = S("g", {}, g);
      S("rect", { x: 520, y: 150, width: 200, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, sc);
      TX(sc, 620, 174, "scene score", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(sc, 620, 196, "= max relevance of its cells", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var pk = S("g", {}, g);
      S("rect", { x: 760, y: 150, width: 160, height: 56, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, pk);
      TX(pk, 840, 174, "top-N scenes", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(pk, 840, 196, "pool + rerank K", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a0 = arrow(g, 244, 178, 276, 178, C.sub);
      var a1 = arrow(g, 484, 178, 516, 178, C.sub);
      var a2 = arrow(g, 724, 178, 756, 178, C.sub);
      var ff = S("g", {}, g);
      S("rect", { x: 40, y: 250, width: 430, height: 120, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, ff);
      TX(ff, 60, 280, "Foresight filtering: keep p if", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(ff, 60, 302, "t_now in [t_start, t_end]", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 316, width: 390, height: 22, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1 }, ff);
      TX(ff, 70, 332, "valid: 'no badminton until Tue+14d'   keep", { "font-size": 12, fill: C.teal });
      S("rect", { x: 60, y: 342, width: 390, height: 22, rx: 6, fill: "none", stroke: C.red, "stroke-width": 1 }, ff);
      TX(ff, 70, 358, "expired: ' flu last week'              drop", { "font-size": 12, fill: C.red });
      var suf = S("g", {}, g);
      S("rect", { x: 500, y: 250, width: 420, height: 120, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, suf);
      TX(suf, 520, 280, "Sufficiency check", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(suf, 520, 304, "Is this context necessary and sufficient?", { "font-size": 13, fill: C.sub });
      TX(suf, 520, 328, "no  -> rewrite query, retrieve again", { "font-size": 13, fill: C.orange });
      TX(suf, 520, 350, "yes -> episodes + profile + foresight", { "font-size": 13, fill: C.teal });
      var a3 = arrow(g, 840, 210, 840, 246, C.sub);
      var note = TX(g, 40, 420, "Chat mode adds the User Profile; benchmark mode uses retrieved episodes alone.", { "font-size": 14, fill: C.dim });
      var note2 = TX(g, 40, 448, "2.3-2.8K tokens per query sit on the accuracy-cost frontier (Fig 6).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          q.setAttribute("opacity", ease(t / 0.15));
          a0.setAttribute("opacity", ease((t - 0.1) / 0.1));
          rrf.setAttribute("opacity", ease((t - 0.15) / 0.15));
          a1.setAttribute("opacity", ease((t - 0.3) / 0.1));
          sc.setAttribute("opacity", ease((t - 0.35) / 0.15));
          a2.setAttribute("opacity", ease((t - 0.5) / 0.1));
          pk.setAttribute("opacity", ease((t - 0.55) / 0.15));
          a3.setAttribute("opacity", ease((t - 0.6) / 0.1));
          ff.setAttribute("opacity", ease((t - 0.65) / 0.15));
          suf.setAttribute("opacity", ease((t - 0.8) / 0.15));
          note.setAttribute("opacity", ease((t - 0.9) / 0.08));
          note2.setAttribute("opacity", ease((t - 0.94) / 0.06));
        }
      };
    });

  step("Lifecycle structure wins exactly where fragment retrieval fails: multi-hop, temporal, and update questions.",
    "LoCoMo 93.05 vs 85.22 (+9.2%); LongMemEval 83.00 vs 77.80 (+6.7%); remove structure and accuracy collapses.",
    function (g) {
      head(g, "Judge memory by its structure");
      var l1 = S("g", {}, g);
      S("rect", { x: 40, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, l1);
      TX(l1, 60, 186, "LoCoMo (GPT-4.1-mini)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(l1, 60, 226, "93.05", { "font-size": 30, "font-weight": 800, fill: C.ink });
      TX(l1, 60, 254, "vs Zep 85.22  (+9.2%)", { "font-size": 14, fill: C.sub });
      TX(l1, 60, 274, "multi-hop +12.1%, temporal +16.1%", { "font-size": 12, fill: C.dim });
      var l2 = S("g", {}, g);
      S("rect", { x: 340, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, l2);
      TX(l2, 360, 186, "LongMemEval", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(l2, 360, 226, "83.00", { "font-size": 30, "font-weight": 800, fill: C.ink });
      TX(l2, 360, 254, "vs MemOS 77.80  (+6.7%)", { "font-size": 14, fill: C.sub });
      TX(l2, 360, 274, "knowledge update +20.6%", { "font-size": 12, fill: C.dim });
      var ab = S("g", {}, g);
      S("rect", { x: 640, y: 156, width: 280, height: 130, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, ab);
      TX(ab, 660, 186, "Ablation collapse (LoCoMo)", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(ab, 660, 214, "full            93.05", { "font-size": 14, fill: C.ink });
      TX(ab, 660, 236, "- MemScenes     89.16", { "font-size": 14, fill: C.sub });
      TX(ab, 660, 258, "- MemCells      81.82", { "font-size": 14, fill: C.sub });
      TX(ab, 660, 280, "- memory         0.52", { "font-size": 14, fill: C.red });
      var r1 = S("g", {}, g);
      S("rect", { x: 40, y: 320, width: 880, height: 70, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, r1);
      TX(r1, 60, 350, "Recipe:  FORM traces (E, F, P, M)   ->   CONSOLIDATE into scenes + profile   ->   RECOLLECT", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(r1, 60, 374, "structure at write time is what makes recall coherent at read time", { "font-size": 13, fill: C.sub });
      var r2 = TX(g, 40, 430, "Semantic segmentation beats oracle session boundaries; N=K=10 saturates the frontier.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          l1.setAttribute("opacity", ease(t / 0.25));
          l2.setAttribute("opacity", ease((t - 0.25) / 0.25));
          ab.setAttribute("opacity", ease((t - 0.5) / 0.25));
          r1.setAttribute("opacity", ease((t - 0.75) / 0.15));
          r2.setAttribute("opacity", ease((t - 0.9) / 0.1));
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
    TX(svg, 40, 54, "EverMemOS: Memory as a Lifecycle", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fragment stores retrieve snippets; a lifecycle forms scenes, evolves profiles, and reconstructs context.", { "font-size": 16, fill: C.sub });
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