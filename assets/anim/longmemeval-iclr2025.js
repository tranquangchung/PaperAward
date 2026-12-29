/* LongMemEval (arXiv 2410.10813, ICLR 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/longmemeval-iclr2025.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — the exam ============ */
  step("LongMemEval probes long-term interactive memory: 500 questions in 7 types over 5 core abilities, with histories that grow from ~50 sessions (~115k tokens) to 500 sessions (~1.5M tokens).",
    "500 questions \u00B7 7 types \u00B7 5 abilities \u00B7 LongMemEval-S ~115k tokens \u00B7 LongMemEval-M ~1.5M tokens",
    function (g) {
      TX(g, 60, 126, "7 question types", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var types = [
        ["single-session user", "recall what the user said once"],
        ["single-session assistant", "recall what the assistant said"],
        ["single-session preference", "use user info to personalize"],
        ["multi-session", "aggregate facts across sessions"],
        ["knowledge update", "spot life changes, drop stale facts"],
        ["temporal reasoning", "use timestamps and time phrases"],
        ["abstention (30)", "false-premise traps: refuse to guess"]
      ];
      var rows = [];
      types.forEach(function (tp, i) {
        var y = 152 + i * 34;
        var r = S("rect", { x: 60, y: y - 15, width: 430, height: 27, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        var t1 = TX(g, 72, y + 4, tp[0], { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
        var t2 = TX(g, 478, y + 4, tp[1], { "font-size": 12, fill: C.sub, "text-anchor": "end", opacity: 0 });
        rows.push([r, t1, t2]);
      });
      TX(g, 60, 408, "5 abilities:  IE \u00B7 MR \u00B7 TR \u00B7 KU \u00B7 ABS", { "font-size": 13.5, fill: C.dim });

      TX(g, 530, 126, "freely scalable histories", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var sBox = S("rect", { x: 530, y: 144, width: 370, height: 104, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
      var sT1 = TX(g, 546, 170, "LongMemEval-S", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      var sT2 = TX(g, 546, 192, "~50 sessions \u00B7 ~115k tokens / question", { "font-size": 13, fill: C.sub, opacity: 0 });
      var mBox = S("rect", { x: 530, y: 264, width: 370, height: 130, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var mT1 = TX(g, 546, 290, "LongMemEval-M", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      var mT2 = TX(g, 546, 312, "500 sessions \u00B7 ~1.5M tokens / question", { "font-size": 13, fill: C.sub, opacity: 0 });
      var fades = [sBox, mBox, sT1, sT2, mT1, mT2];
      var ticks = [];
      for (var i = 0; i < 20; i++) {
        ticks.push(S("rect", { x: 546 + i * 17, y: 208, width: 12, height: 26, rx: 2, fill: C.blue, opacity: 0 }, g));
        fades.push(ticks[i]);
      }
      var mticks = [];
      for (i = 0; i < 20; i++) {
        var m = S("rect", { x: 546 + i * 17, y: 330, width: 12, height: 26, rx: 2, fill: C.orange, opacity: 0 }, g);
        mticks.push(m);
        fades.push(m);
      }
      var needle = S("rect", { x: 546 + 11 * 17, y: 330, width: 12, height: 26, rx: 2, fill: C.teal, opacity: 0 }, g);
      var note = TX(g, 546, 380, "needles: facts planted indirectly inside the haystack", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      fades.push(needle);
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, j) {
            var o = clamp(e * 2.6 - 0.35 - j * 0.09, 0, 1);
            r.forEach(function (n) { n.setAttribute("opacity", o); });
          });
          var o2 = clamp(e * 2.4 - 0.9, 0, 1);
          fades.forEach(function (k, j) {
            if (k !== needle && ticks.indexOf(k) < 0 && mticks.indexOf(k) < 0) k.setAttribute("opacity", o2);
          });
          ticks.forEach(function (k, j) { k.setAttribute("opacity", clamp(o2 * 2 - j * 0.05, 0, 0.85)); });
          mticks.forEach(function (k, j) { k.setAttribute("opacity", clamp(o2 * 2 - j * 0.05, 0, 0.85)); });
          needle.setAttribute("opacity", clamp(o2 * 3 - 2.2, 0, 1));
          note.setAttribute("opacity", clamp(o2 * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — curation: needles in haystacks ============ */
  step("Questions are curated, not crawled: a 164-attribute ontology (5 categories) seeds background paragraphs and evidence 'needles', woven into timestamped sessions inside an expandable haystack of irrelevant chats.",
    "curation: attribute \u2192 background \u2192 evidence \u2192 question \u00B7 ~400 expert-hours + 150-person study",
    function (g) {
      TX(g, 60, 128, "(a) question construction", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var aBoxes = [
        "164 attributes \u00B7 5 categories",
        "attribute background (LLM)",
        "evidence statements (needles)",
        "question + gold answer"
      ];
      var aR = [];
      aBoxes.forEach(function (lab, i) {
        aR.push(box(g, 60, 146 + i * 62, 250, 42, i === 3 ? C.teal : C.blue, lab, 12.5));
      });
      for (var i = 0; i < 3; i++) arrow(g, 185, 190 + i * 62, 185, 204 + i * 62, C.dim);

      TX(g, 350, 128, "(b) evidence sessions", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var bR = [];
      var dates = ["2024/5/1", "2024/5/3", "2024/5/20"];
      dates.forEach(function (d, j) {
        bR.push(box(g, 350, 146 + j * 62, 250, 42, C.violet, "user \u2194 assistant LLM  \u00B7  " + d, 12));
      });
      TX(g, 350, 380, "needle mentioned mid-chat, dates from metadata", { "font-size": 12, fill: C.dim });

      TX(g, 640, 128, "(c) history construction", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cBox = S("rect", { x: 640, y: 146, width: 260, height: 168, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var hay = [];
      for (i = 0; i < 12; i++) {
        hay.push(S("rect", { x: 656 + (i % 6) * 40, y: 166 + Math.floor(i / 6) * 62, width: 32, height: 46, rx: 4, fill: "#1b2430", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      }
      hay[3].setAttribute("fill", C.teal);
      hay[9].setAttribute("fill", C.teal);
      var cN1 = TX(g, 640, 340, "haystack of irrelevant sessions \u2014", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var cN2 = TX(g, 640, 360, "extendable at will (no length cap)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var noteA = TX(g, 60, 430, "quality control: ~400 expert-hours of curation + a 150-participant commercial study", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          aR.forEach(function (r, j) { r.setAttribute("opacity", clamp(e * 3 - j * 0.35, 0, 1)); });
          bR.forEach(function (r, j) { r.setAttribute("opacity", clamp(e * 3 - 0.6 - j * 0.35, 0, 1)); });
          var oc = clamp(e * 3 - 1.4, 0, 1);
          cBox.setAttribute("opacity", oc);
          hay.forEach(function (k, j) { k.setAttribute("opacity", clamp(oc * 2 - j * 0.06, 0, 1)); });
          cN1.setAttribute("opacity", clamp(oc * 2 - 0.5, 0, 1));
          cN2.setAttribute("opacity", clamp(oc * 2 - 0.7, 0, 1));
          noteA.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
        }
      };
    });
  /* ============ scene 3 — one framework, three stages ============ */
  step("One framework unifies memory systems into three stages \u2014 indexing, retrieval, reading \u2014 each with design choices the paper sweeps: value granularity, key expansion, time-aware queries, and reading format.",
    "index: value + key \u00B7 retrieve: dense top-k + time filter \u00B7 read: Chain-of-Note + JSON",
    function (g) {
      var cols = [
        { x: 60, w: 280, name: "INDEXING", color: C.blue, cards: [["value granularity", "session vs round units"], ["key expansion", "K = V  vs  K = V + fact"]] },
        { x: 380, w: 260, name: "RETRIEVAL", color: C.violet, cards: [["dense top-k", "Stella V5 retriever"], ["time-aware query", "LLM date range + filter"]] },
        { x: 680, w: 220, name: "READING", color: C.orange, cards: [["Chain-of-Note", "notes vs direct answer"], ["JSON format", "structured vs prose"]] }
      ];
      var els = [];
      cols.forEach(function (col) {
        els.push(box(g, col.x, 140, col.w, 42, col.color, col.name, 15));
        col.cards.forEach(function (cd, j) {
          var y = 204 + j * 70;
          var r = S("rect", { x: col.x, y: y, width: col.w, height: 54, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g);
          var t1 = TX(g, col.x + 14, y + 22, cd[0], { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
          var t2 = TX(g, col.x + 14, y + 42, cd[1], { "font-size": 12, fill: C.sub, opacity: 0 });
          els.push(r, t1, t2);
        });
      });
      els.push(TX(g, 60, 346, "winning stack  \u2192", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
      var chips = [];
      var chipDefs = [["round \u00B7 K = V + fact", 60, 200], ["time-aware QE", 300, 160], ["CoN + JSON", 500, 160]];
      chipDefs.forEach(function (cd) {
        var r = S("rect", { x: cd[1], y: 358, width: cd[2], height: 36, rx: 18, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
        var t = TX(g, cd[1] + cd[2] / 2, 381, cd[0], { "font-size": 13, fill: C.teal, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
        chips.push(r, t);
        els.push(r, t);
      });
      var note = TX(g, 60, 424, "each choice is swept independently; the winners combine into the strongest memory stack", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      els.push(note);
      return {
        update: function (t) {
          var e = ease(t);
          els.forEach(function (n, j) {
            if (n.hasAttribute && n.hasAttribute("opacity")) n.setAttribute("opacity", clamp(e * 3 - 0.4 - j * 0.05, 0, 1));
          });
        }
      };
    });

  /* ============ scene 4 — the sweep: Tables 3 and 4 ============ */
  step("The sweep (LongMemEval-M, GPT-4o reader): fact-expanded keys lift QA accuracy from 0.615 to 0.714; time-aware retrieval lifts temporal recall@5 from 0.421 to 0.526 at round granularity.",
    "Table 3: QA top-5 \u00B7 Table 4: temporal recall@5 \u00B7 fact keys +9.4% recall@k, +5.4% QA",
    function (g) {
      TX(g, 60, 128, "QA accuracy, top-5 (Table 3)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var bars3 = [
        ["round \u00B7 K=V", 0.615, C.blue],
        ["round \u00B7 K=V+fact", 0.657, C.teal],
        ["session \u00B7 K=V", 0.670, C.blue],
        ["session \u00B7 K=V+fact", 0.714, C.teal]
      ];
      var b3 = [];
      bars3.forEach(function (r, i) {
        var y = 150 + i * 52;
        TX(g, 60, y + 17, r[0], { "font-size": 12.5, fill: C.sub });
        b3.push(S("rect", { x: 230, y: y, width: 0.1, height: 24, rx: 5, fill: r[2], opacity: 0.9 }, g));
        b3.push(TX(g, 230 + (r[1] - 0.5) * 900 + 10, y + 17, r[1].toFixed(3), { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }));
      });
      var n3 = TX(g, 60, 372, "fact-expanded keys: +9.4% recall@k and +5.4% final accuracy", { "font-size": 12.5, fill: C.sub, opacity: 0 });

      TX(g, 540, 128, "temporal subset, recall@5 (Table 4)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var groups = [
        { name: "round", y: 150, vals: [0.421, 0.451, 0.526], labs: ["K=V", "+QE", "+fact+QE"] },
        { name: "session", y: 262, vals: [0.639, 0.654, 0.722], labs: ["K=V", "+QE", "+fact+QE"] }
      ];
      var b4 = [];
      groups.forEach(function (gp) {
        TX(g, 540, gp.y + 14, gp.name, { "font-size": 13, fill: C.ink, "font-weight": 700 });
        gp.vals.forEach(function (v, j) {
          var y = gp.y + 24 + j * 27;
          TX(g, 616, y + 13, gp.labs[j], { "font-size": 10.5, fill: C.dim });
          b4.push(S("rect", { x: 700, y: y, width: 0.1, height: 18, rx: 4, fill: j === 2 ? C.teal : C.violet, opacity: 0.9 }, g));
          b4.push(TX(g, 700 + v * 220 + 8, y + 13, v.toFixed(3), { "font-size": 11.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
        });
      });
      var n4 = TX(g, 540, 372, "time-aware QE: +11.3% recall (round) \u00B7 +6.8% (session)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          b3.forEach(function (n, j) {
            if (n.tagName === "rect") {
              n.setAttribute("width", Math.max(0.1, (bars3[j >> 1][1] - 0.5) * 900 * clamp(e * 1.8 - (j >> 1) * 0.25, 0, 1)));
            } else n.setAttribute("opacity", clamp(e * 2.2 - 0.6 - (j >> 1) * 0.25, 0, 1));
          });
          b4.forEach(function (n, j) {
            var gi = Math.floor(j / 6), p = (j % 6) >> 1;
            if (n.tagName === "rect") {
              n.setAttribute("width", Math.max(0.1, groups[gi].vals[p] * 220 * clamp(e * 1.8 - gi * 0.3, 0, 1)));
            } else n.setAttribute("opacity", clamp(e * 2.2 - 0.6 - gi * 0.3 - p * 0.1, 0, 1));
          });
          n3.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          n4.setAttribute("opacity", clamp(e * 2.4 - 1.7, 0, 1));
        }
      };
    });
  /* ============ scene 5 — headline: assistants collapse (Figure 3a) ============ */
  step("The headline: same GPT-4o brain, very different memory. Offline reading of the full history scores 0.9184, but ChatGPT reaches 0.5773 (\u221237%) and Coze 0.3299 (\u221264%).",
    "Figure 3a: online memory vs offline reading of the complete history (GPT-4o judge, 97%+ agreement)",
    function (g) {
      TX(g, 60, 128, "accuracy on LongMemEval \u2014 offline reading vs commercial assistants", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [
        ["offline reading \u00B7 GPT-4o", 0.9184, C.teal, ""],
        ["ChatGPT \u00B7 GPT-4o-mini", 0.7113, C.blue, ""],
        ["ChatGPT \u00B7 GPT-4o", 0.5773, C.orange, "  (\u221237%)"],
        ["Coze \u00B7 GPT-4o", 0.3299, C.red, "  (\u221264%)"],
        ["Coze \u00B7 GPT-3.5-turbo", 0.2474, C.red, ""]
      ];
      var rects = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 152 + i * 46;
        TX(g, 60, y + 18, r[0], { "font-size": 13, fill: C.sub });
        rects.push(S("rect", { x: 290, y: y, width: 0.1, height: 26, rx: 6, fill: r[2], opacity: 0.9 }, g));
        vals.push(TX(g, 290 + r[1] * 560 + 10, y + 18, r[1].toFixed(4) + r[3], { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
      });
      var note = TX(g, 60, 404, "ChatGPT overwrites old facts; Coze misses indirectly-stated information \u2014 memory, not the LLM, is the bottleneck", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "offline GPT-4o ceiling" },
        { x: 480, c: C.orange, label: "ChatGPT drop" },
        { x: 740, c: C.red, label: "Coze drop" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          rects.forEach(function (r, j) {
            r.setAttribute("width", Math.max(0.1, rows[j][1] * 560 * clamp(e * 1.9 - j * 0.18, 0, 1)));
          });
          vals.forEach(function (v, j) { v.setAttribute("opacity", clamp(e * 2.4 - 0.5 - j * 0.18, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
          var oc = clamp(e * 2.4 - 1.7, 0, 1);
          ctr.hide(1 - oc);
          ctr.set(["0.9184", "\u221237%", "\u221264%"]);
        }
      };
    });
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
    TX(svg, 40, 54, "LongMemEval: the memory exam", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "500 questions, up to 1.5M tokens: assistants lose 37-64% vs offline reading.",
      { "font-size": 17, fill: C.sub });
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
