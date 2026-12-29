/* LightRAG: Simple and Fast Retrieval-Augmented Generation - animated explainer.
 * Zirui Guo, Lianghao Xia, Yanhua Yu, Tu Ao, Chao Huang - EMNLP 2024.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/low-rank-multimodal-fusion-acl2018.js.
 * Usage: <script src="assets/anim/lightrag-emnlp2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: the problem — two failure modes ---- */
  step(
    "Step 1: The problem. Flat RAG retrieves chunks by similarity, so it sees specifics but misses themes spread across the corpus. GraphRAG fixes that with community summaries, but every query drags hundreds of reports through hundreds of API calls. LightRAG wants both: the big picture at near-flat cost.",
    "Step 1 of 6 — Two failure modes",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      CARD(left, 50, 118, 420, 250, C.line);
      TX(left, 72, 150, "Naive RAG: specifics only", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(left, 72, 186, "query -> top-k similar chunks", { "font-size": 14, fill: C.sub });
      TX(left, 72, 212, "[chunk] aphids reduce yield...", { "font-size": 14, fill: C.dim });
      TX(left, 72, 238, "[chunk] spray schedule...", { "font-size": 14, fill: C.dim });
      TX(left, 72, 276, "answers the question in front of it,", { "font-size": 14, fill: C.sub });
      TX(left, 72, 300, "never the pattern across 2M tokens.", { "font-size": 14, fill: C.sub });

      var right = S("g", { opacity: 0 }, g);
      CARD(right, 500, 118, 420, 250, C.line);
      TX(right, 522, 150, "GraphRAG: themes, at a cost", { "font-size": 16, "font-weight": 800, fill: C.blue });
      TX(right, 522, 186, "community detection + reports", { "font-size": 14, fill: C.sub });
      TX(right, 522, 212, "610 community reports ~ 610k tokens", { "font-size": 14, fill: C.dim });
      TX(right, 522, 238, "hundreds of API calls per query", { "font-size": 14, fill: C.dim });
      TX(right, 522, 276, "sees the whole corpus,", { "font-size": 14, fill: C.sub });
      TX(right, 522, 300, "but re-traverses it every time.", { "font-size": 14, fill: C.sub });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 390, 870, 56, C.line);
      TX(note, 485, 414, "LightRAG's bet: index the graph ONCE, then answer from a keyword-indexed graph", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(note, 485, 436, "one cheap query retrieves specifics AND themes.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          left.setAttribute("opacity", ph(t, 0, 0.28));
          right.setAttribute("opacity", ph(t, 0.38, 0.64));
          note.setAttribute("opacity", ph(t, 0.74, 0.95));
        }
      };
    }
  );

  /* ---- Scene 2: indexing — recognition over chunks ---- */
  step(
    "Step 2: Indexing, part one (Recog). The corpus is chunked at 1200 tokens and every chunk goes through one LLM call that extracts entities and relations - crop rotation, aphids, pesticide - and unions them across the whole corpus into raw sets V and E.",
    "Step 2 of 6 — Recog: entities + relations per chunk",
    function (g) {
      var chunks = S("g", { opacity: 0 }, g);
      CARD(chunks, 50, 130, 240, 220, C.line);
      TX(chunks, 72, 162, "Chunks (1200 tok)", { "font-size": 15, "font-weight": 800, fill: C.ink });
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 72, y: 180 + i * 30, width: 196, height: 22, rx: 5, fill: "#1a2430", stroke: C.line }, chunks);
        TX(chunks, 84, 196 + i * 30, "chunk " + (i + 1) + "  ...text...", { "font-size": 12, fill: C.dim });
      }

      var llm = S("g", { opacity: 0 }, g);
      CARD(llm, 370, 190, 190, 100, C.purple);
      TX(llm, 465, 226, "LLM  Recog(.)", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(llm, 465, 252, "1 pass per chunk", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(llm, 465, 272, "gleaning = 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var out = S("g", { opacity: 0 }, g);
      CARD(out, 640, 130, 280, 220, C.line);
      TX(out, 662, 162, "Raw sets: union over chunks", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(out, 662, 198, "V: crop rotation, aphid, pesticide,", { "font-size": 13, fill: C.teal });
      TX(out, 662, 220, "    spray schedule, yield, ...", { "font-size": 13, fill: C.teal });
      TX(out, 662, 254, "E: aphid damages crop,", { "font-size": 13, fill: C.orange });
      TX(out, 662, 276, "    spray targets aphid, ...", { "font-size": 13, fill: C.orange });
      TX(out, 662, 316, "duplicates and noise included", { "font-size": 12, fill: C.dim });

      var arrow = S("g", { opacity: 0 }, g);
      ARR(arrow, 296, 240, 362, 240, C.sub);
      ARR(arrow, 566, 240, 632, 240, C.sub);
      return {
        update: function (t) {
          chunks.setAttribute("opacity", ph(t, 0, 0.25));
          llm.setAttribute("opacity", ph(t, 0.32, 0.55));
          arrow.setAttribute("opacity", ph(t, 0.5, 0.7));
          out.setAttribute("opacity", ph(t, 0.62, 0.9));
        }
      };
    }
  );

  /* ---- Scene 3: profiling + dedupe — the keyed graph ---- */
  step(
    "Step 3: Indexing, part two (Prof + Dedupe). Each entity and relation gets a profile: an LLM-written paragraph plus extracted keywords, which become the vector-searchable keys. Dedupe merges redundant entries, so the corpus collapses into one graph - not one graph per document.",
    "Step 3 of 6 — Prof + Dedupe: one keyed graph",
    function (g) {
      var card = S("g", { opacity: 0 }, g);
      CARD(card, 50, 125, 330, 215, C.line);
      TX(card, 72, 156, "Prof writes a profile", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(card, 72, 186, "entity: aphid", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(card, 72, 210, "summary: sap-sucking pest that...", { "font-size": 12, fill: C.sub });
      TX(card, 72, 240, "keys: pest, insect, crop damage,", { "font-size": 12, fill: C.orange });
      TX(card, 72, 260, "        vineyard, spraying", { "font-size": 12, fill: C.orange });
      TX(card, 72, 296, "keys are embedded for search;", { "font-size": 12, fill: C.dim });
      TX(card, 72, 316, "values are kept for reading.", { "font-size": 12, fill: C.dim });

      var ded = S("g", { opacity: 0 }, g);
      CARD(ded, 420, 125, 210, 215, C.line);
      TX(ded, 442, 156, "Dedupe merges", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(ded, 442, 190, "\"aphid bug\"", { "font-size": 13, fill: C.dim });
      TX(ded, 442, 212, "\"grape aphid\"", { "font-size": 13, fill: C.dim });
      TX(ded, 442, 234, "\"phylloxera\"", { "font-size": 13, fill: C.dim });
      ARR(ded, 470, 250, 470, 272, C.sub);
      TX(ded, 442, 300, "-> one \"aphid\" card", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      var graph = S("g", { opacity: 0 }, g);
      CARD(graph, 670, 125, 250, 215, C.line);
      TX(graph, 692, 156, "Graph D-hat (V, E)", { "font-size": 15, "font-weight": 800, fill: C.ink });
      var nodes = [[750, 210], [850, 200], [800, 270], [880, 300], [720, 300]];
      var edges = [[0, 1], [0, 2], [2, 1], [2, 3], [0, 4], [4, 2]];
      for (var e = 0; e < edges.length; e++) {
        var a = nodes[edges[e][0]], b = nodes[edges[e][1]];
        S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.grey, "stroke-width": 1.5 }, graph);
      }
      var cols = [C.teal, C.teal, C.orange, C.teal, C.teal];
      for (var n = 0; n < nodes.length; n++) {
        S("circle", { cx: nodes[n][0], cy: nodes[n][1], r: 11, fill: "#131a22", stroke: cols[n], "stroke-width": 2 }, graph);
      }
      TX(graph, 692, 330, "teal = entities, orange = relations", { "font-size": 11, fill: C.dim });

      var arrow = S("g", { opacity: 0 }, g);
      ARR(arrow, 386, 232, 414, 232, C.sub);
      ARR(arrow, 636, 232, 664, 232, C.sub);
      return {
        update: function (t) {
          card.setAttribute("opacity", ph(t, 0, 0.26));
          ded.setAttribute("opacity", ph(t, 0.34, 0.58));
          arrow.setAttribute("opacity", ph(t, 0.55, 0.72));
          graph.setAttribute("opacity", ph(t, 0.66, 0.92));
        }
      };
    }
  );

  /* ---- Scene 4: dual-level retrieval ---- */
  step(
    "Step 4: Dual-level retrieval. The LLM decomposes the query into low-level keywords (specifics: \"aphid control methods\") and high-level keywords (themes: \"crop protection trends\"). Each level does vector matching against the matching key space - entities for local, relations for global.",
    "Step 4 of 6 — Dual-level: specifics + themes",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      CARD(q, 50, 150, 260, 130, C.line);
      TX(q, 72, 182, "Query", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(q, 72, 210, "\"How should vineyards in", { "font-size": 13, fill: C.sub });
      TX(q, 72, 230, "this region handle aphids,", { "font-size": 13, fill: C.sub });
      TX(q, 72, 250, "and what are the trends?\"", { "font-size": 13, fill: C.sub });

      var split = S("g", { opacity: 0 }, g);
      CARD(split, 370, 118, 260, 90, C.teal);
      TX(split, 392, 148, "Local keywords k(l)", { "font-size": 14, "font-weight": 800, fill: C.teal });
      TX(split, 392, 172, "\"aphid\", \"spray schedule\"", { "font-size": 12, fill: C.sub });
      TX(split, 392, 194, "-> vector match on ENTITY keys", { "font-size": 12, fill: C.dim });
      CARD(split, 370, 228, 260, 90, C.purple);
      TX(split, 392, 258, "Global keywords k(g)", { "font-size": 14, "font-weight": 800, fill: C.purple });
      TX(split, 392, 282, "\"pest management trends\"", { "font-size": 12, fill: C.sub });
      TX(split, 392, 304, "-> vector match on RELATION keys", { "font-size": 12, fill: C.dim });

      var hits = S("g", { opacity: 0 }, g);
      CARD(hits, 690, 118, 230, 200, C.line);
      TX(hits, 712, 148, "Retrieved set", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(hits, 712, 180, "entities: aphid,", { "font-size": 13, fill: C.teal });
      TX(hits, 712, 200, "          spray schedule", { "font-size": 13, fill: C.teal });
      TX(hits, 712, 232, "relations: spray targets", { "font-size": 13, fill: C.purple });
      TX(hits, 712, 252, "           pest, ...", { "font-size": 13, fill: C.purple });
      TX(hits, 712, 292, "small: a few cards,", { "font-size": 12, fill: C.dim });
      TX(hits, 712, 310, "not 610 reports", { "font-size": 12, fill: C.dim });

      var arrow = S("g", { opacity: 0 }, g);
      ARR(arrow, 316, 195, 362, 168, C.teal);
      ARR(arrow, 316, 240, 362, 268, C.purple);
      ARR(arrow, 636, 163, 682, 180, C.teal);
      ARR(arrow, 636, 273, 682, 256, C.purple);
      return {
        update: function (t) {
          q.setAttribute("opacity", ph(t, 0, 0.24));
          split.setAttribute("opacity", ph(t, 0.3, 0.55));
          arrow.setAttribute("opacity", ph(t, 0.5, 0.7));
          hits.setAttribute("opacity", ph(t, 0.62, 0.9));
        }
      };
    }
  );

  /* ---- Scene 5: one-hop expansion + single call ---- */
  step(
    "Step 5: One hop, then one call. Every retrieved node's one-hop neighborhood joins the candidate set, so multi-hop facts come along without iterative search. Retrieved values, neighbors, and a few raw chunks go into a SINGLE LLM call, which writes the answer.",
    "Step 5 of 6 — One-hop expansion, one generation call",
    function (g) {
      var core = S("g", { opacity: 0 }, g);
      CARD(core, 50, 150, 300, 190, C.line);
      TX(core, 72, 182, "Matched nodes", { "font-size": 15, "font-weight": 800, fill: C.ink });
      S("circle", { cx: 150, cy: 240, r: 14, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, core);
      TX(core, 176, 246, "aphid", { "font-size": 13, fill: C.teal });
      S("circle", { cx: 280, cy: 290, r: 14, fill: "#131a22", stroke: C.orange, "stroke-width": 2 }, core);
      TX(core, 130, 300, "spray targets pest", { "font-size": 13, fill: C.orange });
      TX(core, 72, 330, "+ raw chunks near hits", { "font-size": 12, fill: C.dim });

      var hop = S("g", { opacity: 0 }, g);
      S("circle", { cx: 110, cy: 300, r: 10, fill: "#131a22", stroke: C.grey, "stroke-width": 2 }, hop);
      S("circle", { cx: 210, cy: 200, r: 10, fill: "#131a22", stroke: C.grey, "stroke-width": 2 }, hop);
      S("line", { x1: 150, y1: 240, x2: 112, y2: 296, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 3" }, hop);
      S("line", { x1: 150, y1: 240, x2: 206, y2: 206, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 3" }, hop);
      TX(hop, 60, 130, "one hop: neighbors N(v), N(e) join in", { "font-size": 14, fill: C.teal, "font-weight": 700 });

      var call = S("g", { opacity: 0 }, g);
      CARD(call, 430, 170, 220, 130, C.purple);
      TX(call, 540, 208, "ONE LLM call", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(call, 540, 238, "values + neighbors", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(call, 540, 258, "+ chunks -> answer", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      var ans = S("g", { opacity: 0 }, g);
      CARD(ans, 710, 170, 210, 130, C.line);
      TX(ans, 732, 204, "Answer", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(ans, 732, 232, "\"Rotate crops, time sprays", { "font-size": 12, fill: C.sub });
      TX(ans, 732, 250, "to aphid peaks; regionally", { "font-size": 12, fill: C.sub });
      TX(ans, 732, 268, "the trend is biocontrol...\"", { "font-size": 12, fill: C.sub });

      var arrow = S("g", { opacity: 0 }, g);
      ARR(arrow, 356, 235, 422, 235, C.sub);
      ARR(arrow, 656, 235, 702, 235, C.teal);
      return {
        update: function (t) {
          core.setAttribute("opacity", ph(t, 0, 0.26));
          hop.setAttribute("opacity", ph(t, 0.32, 0.56));
          call.setAttribute("opacity", ph(t, 0.54, 0.74));
          ans.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 6: results — quality up, cost down ---- */
  step(
    "Step 6: What it buys. On UltraDomain, LightRAG beats Naive RAG, RQ-RAG, and HyDE on every dataset (up to 82.5% win rate) and GraphRAG on three of four. At Legal scale a query costs under 100 tokens and one API call instead of ~610,000 tokens and hundreds of calls - and updates merge into the graph instead of dismantling it.",
    "Step 6 of 6 — Quality up, cost down",
    function (g) {
      var table = S("g", { opacity: 0 }, g);
      CARD(table, 50, 120, 470, 220, C.line);
      TX(table, 72, 150, "Overall win rate vs Naive RAG (%)", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(table, 72, 182, "vs Naive RAG", { "font-size": 12, fill: C.dim });
      TX(table, 240, 182, "Agri  CS  Legal  Mix", { "font-size": 12, fill: C.dim });
      var rows = [["HyDE wins", "23 / 36 / 28 / 43"], ["GraphRAG wins", "44 / 46 / 46 / 52"], ["LightRAG wins", "67 / 65 / 83 / 62"]];
      for (var i = 0; i < 3; i++) {
        TX(table, 72, 212 + i * 30, rows[i][0], { "font-size": 12, fill: i === 2 ? C.teal : C.sub, "font-weight": i === 2 ? 800 : 400 });
        TX(table, 290, 212 + i * 30, rows[i][1], { "font-size": 13, fill: i === 2 ? C.teal : C.sub });
      }
      TX(table, 72, 312, "(LightRAG overall win rate per dataset; vs Naive RAG,", { "font-size": 11, fill: C.dim });
      TX(table, 72, 330, "RQ-RAG, and HyDE it wins every dataset)", { "font-size": 11, fill: C.dim });

      var cost = S("g", { opacity: 0 }, g);
      CARD(cost, 560, 120, 360, 100, C.line);
      TX(cost, 582, 148, "Per query (Legal scale)", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(cost, 582, 176, "GraphRAG: ~610k tokens, 100s of calls", { "font-size": 12, fill: C.orange });
      TX(cost, 582, 200, "LightRAG: <100 tokens, 1 call", { "font-size": 12, fill: C.teal, "font-weight": 700 });

      var upd = S("g", { opacity: 0 }, g);
      CARD(upd, 560, 240, 360, 100, C.line);
      TX(upd, 582, 268, "Adding new documents", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(upd, 582, 296, "GraphRAG: community structure rebuilt", { "font-size": 12, fill: C.orange });
      TX(upd, 582, 320, "LightRAG: graph merges in place", { "font-size": 12, fill: C.teal, "font-weight": 700 });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 366, 870, 58, C.line);
      TX(note, 485, 390, "Ablations: drop high-level keywords and the theme answers collapse;", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 412, "drop the raw chunks and quality holds - the graph carries the corpus.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          table.setAttribute("opacity", ph(t, 0, 0.3));
          cost.setAttribute("opacity", ph(t, 0.38, 0.6));
          upd.setAttribute("opacity", ph(t, 0.55, 0.75));
          note.setAttribute("opacity", ph(t, 0.78, 0.95));
        }
      };
    }
  );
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
    TX(svg, 40, 54, "LightRAG: simple and fast RAG", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One LLM-built, keyword-keyed entity-relation graph; dual-level retrieval in a single call.", { "font-size": 16, fill: C.sub });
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