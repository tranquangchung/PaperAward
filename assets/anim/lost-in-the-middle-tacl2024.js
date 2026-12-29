/* PaperAward animation — Lost in the Middle (TACL 2024), id: lost-in-the-middle-tacl2024
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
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
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }

  /* Scene 1 — the two baselines (Table 1) */
  step("Baselines: the model answers from memory (56.0%) or with the right document in context (88.6%).",
    "GPT-3.5-Turbo (16K), Table 1: closed-book 56.0% vs. oracle 88.6% — a 32.6-point gap retrieval must earn.",
    function (g) {
      TX(g, 40, 128, "The test: hide the right Wikipedia page in a stack of 20 documents", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* prompt sketch */
      S("rect", { x: 40, y: 160, width: 360, height: 200, rx: 10, fill: "#131c26", stroke: C.line }, g);
      TX(g, 60, 192, "Here are 20 documents:", { "font-size": 15, fill: C.sub });
      var docs = [];
      for (var i = 0; i < 7; i++) {
        docs.push(S("rect", { x: 60, y: 206 + i * 17, width: 320, height: 11, rx: 3, fill: C.line }, g));
      }
      var hot = S("rect", { x: 60, y: 206 + 3 * 17, width: 190, height: 11, rx: 3, fill: C.orange, opacity: 0 }, g);
      TX(g, 60, 348, "Question: When was … born?", { "font-size": 15, fill: C.sub });
      var hotLbl = TX(g, 262, 267, "← the right doc", { "font-size": 12, fill: C.orange, opacity: 0 });
      /* bars */
      var BX = 480, BW = 420, by = [{ y: 190, v: 56.0, col: C.blue, name: "closed-book — no documents" },
        { y: 270, v: 88.6, col: C.teal, name: "oracle — right document, end of prompt" }];
      var bars = [], vals = [], names = [];
      for (var b = 0; b < 2; b++) {
        names.push(TX(g, BX, by[b].y - 12, by[b].name, { "font-size": 15, fill: C.sub }));
        bars.push(S("rect", { x: BX, y: by[b].y, width: 0, height: 30, rx: 6, fill: by[b].col }, g));
        vals.push(TX(g, BX, by[b].y + 22, "", { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var gap = TX(g, BX, 350, "gap = 32.6 points retrieval must earn", { "font-size": 15, fill: C.orange, opacity: 0 });
      var note = TX(g, 40, 440, "GPT-3.5-Turbo scores below closed-book once the answer sits mid-context (next scene).", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          hot.setAttribute("opacity", t > 0.15 ? 1 : 0);
          hotLbl.setAttribute("opacity", t > 0.2 ? 1 : 0);
          var e = ease(clamp((t - 0.3) / 0.4, 0, 1));
          for (var i = 0; i < 2; i++) {
            bars[i].setAttribute("width", by[i].v / 100 * BW * e);
            vals[i].textContent = by[i].v.toFixed(1) + "%";
            vals[i].setAttribute("x", BX + by[i].v / 100 * BW * e + 10);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          gap.setAttribute("opacity", t > 0.75 ? 1 : 0);
          note.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — the U-curve (Figure 5) */
  step("Move the right document across the context: accuracy traces a U — strong at the ends, weak in the middle.",
    "Figure 5: primacy + recency bias; mid-context drop >20 points — worst case falls below closed-book.",
    function (g) {
      var gg = S("g", {}, g);
      TX(gg, 40, 128, "Accuracy vs. position of the relevant document (GPT-3.5-Turbo, 20 documents)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var PX = 120, PY = 170, PW = 740, PH = 250;
      /* axes */
      S("line", { x1: PX, y1: PY + PH, x2: PX + PW, y2: PY + PH, stroke: C.line, "stroke-width": 2 }, gg);
      S("line", { x1: PX, y1: PY, x2: PX, y2: PY + PH, stroke: C.line, "stroke-width": 2 }, gg);
      function yFor(v) { return PY + PH - (v - 20) / 70 * PH; }
      for (var tk = 20; tk <= 80; tk += 20) {
        TX(gg, PX - 12, yFor(tk) + 5, tk + "%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
        S("line", { x1: PX, y1: yFor(tk), x2: PX + PW, y2: yFor(tk), stroke: C.line, "stroke-width": 1, opacity: 0.5 }, gg);
      }
      TX(gg, PX + PW / 2, PY + PH + 26, "position of the relevant document  (1 = first, 20 = last)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* schematic U-curve consistent with Figure 5 */
      var vs = [78, 74, 70, 66, 62, 58, 55, 52, 50, 49, 48, 49, 50, 52, 55, 58, 62, 66, 71, 78];
      var d = "";
      for (var i = 0; i < vs.length; i++) {
        var x = PX + (i + 0.5) / vs.length * PW, y = yFor(vs[i]);
        d += (i ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
      }
      var curve = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 3.5, "stroke-linecap": "round" }, gg);
      var len = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", len);
      curve.setAttribute("stroke-dashoffset", len);
      /* closed-book dashed line at 56.1 */
      var cb = S("line", { x1: PX, y1: yFor(56.1), x2: PX + PW, y2: yFor(56.1), stroke: C.red, "stroke-width": 2, "stroke-dasharray": "8 6", opacity: 0 }, gg);
      var cbT = TX(gg, PX + PW - 6, yFor(56.1) - 10, "closed-book 56.1%", { "font-size": 14, fill: C.red, "text-anchor": "end", opacity: 0 });
      /* annotations */
      var ann = S("g", { opacity: 0 }, gg);
      TX(ann, PX + 40, PY + 20, "primacy bias", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(ann, PX + PW - 40, PY + 20, "recency bias", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      TX(ann, PX + PW / 2, yFor(48) + 34, "mid-context: >20 points worse", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var warn = TX(gg, PX + PW / 2, 478, "Worst case: 20- and 30-document settings score below closed-book — the document hurts.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.6, 0, 1));
          curve.setAttribute("stroke-dashoffset", len * (1 - e));
          cb.setAttribute("opacity", t > 0.6 ? 1 : 0);
          cbT.setAttribute("opacity", t > 0.65 ? 1 : 0);
          ann.setAttribute("opacity", t > 0.75 ? 1 : 0);
          warn.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — key-value retrieval task (Figure 7) */
  step("Synthetic key–value task: fetch the value of a key buried in 140 pairs — the worst model scores 45.6%.",
    "Figure 7: worst case 45.6%; Claude-1.3 nearly perfect at every length — others struggle at 140/300 pairs.",
    function (g) {
      TX(g, 40, 128, "Task: “What is the value of Key 20?” — buried in 140 key–value pairs", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* pair list */
      var LX = 60, LY = 160;
      var rows = [];
      var tgtBase = null;
      for (var i = 0; i < 12; i++) {
        var isTarget = i === 8;
        var r = S("rect", { x: LX, y: LY + i * 21, width: 300, height: 15, rx: 3, fill: isTarget ? C.orange : C.line, opacity: isTarget ? 0 : 0.8 }, g);
        rows.push(r);
        var bt = TX(g, LX + 8, LY + i * 21 + 12, "Key " + (i * 12 + 1) + ": …  →  value", { "font-size": 12, fill: isTarget ? C.ink : C.dim });
        if (isTarget) tgtBase = bt;
      }
      var tgt = rows[8];
      TX(g, LX + 8, LY + 8 * 21 + 12, "Key 97: 44034  →  ??", { "font-size": 12, fill: C.ink, opacity: 0 });
      var tgtLbl = g.childNodes[g.childNodes.length - 1];
      TX(g, LX, LY + 12 * 21 + 24, "… 140 pairs, key at a swept position", { "font-size": 13, fill: C.dim });
      /* model bars */
      var BX = 440;
      TX(g, BX, 176, "accuracy — worst position, 140 pairs", { "font-size": 15, fill: C.sub });
      var data = [
        { name: "Worst case — any evaluated model", v: 45.6, col: C.red, lbl: "45.6%" },
        { name: "Claude-1.3 — all context lengths", v: 100, col: C.teal, lbl: "nearly perfect" }
      ];
      var bars = [], vals = [];
      for (var b = 0; b < 2; b++) {
        TX(g, BX, 216 + b * 86, data[b].name, { "font-size": 15, fill: C.ink });
        S("rect", { x: BX, y: 228 + b * 86, width: 420, height: 28, rx: 6, fill: "#131c26", stroke: C.line }, g);
        bars.push(S("rect", { x: BX, y: 228 + b * 86, width: 0, height: 28, rx: 6, fill: data[b].col }, g));
        vals.push(TX(g, BX, 249 + b * 86, "", { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, BX, 440, "Claude-1.3 does nearly perfectly at every length; every other model", { "font-size": 15, fill: C.dim });
      var note2 = TX(g, BX, 462, "struggles — especially with 140 or 300 key–value pairs.", { "font-size": 15, fill: C.dim });
      note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          tgt.setAttribute("opacity", t > 0.1 ? 1 : 0);
          tgtBase.setAttribute("opacity", t > 0.15 ? 0 : 1);
          tgtLbl.setAttribute("opacity", t > 0.15 ? 1 : 0);
          var e = ease(clamp((t - 0.3) / 0.45, 0, 1));
          for (var i = 0; i < 2; i++) {
            bars[i].setAttribute("width", 420 * data[i].v / 100 * e);
            vals[i].textContent = data[i].lbl;
            vals[i].setAttribute("x", BX + 420 * data[i].v / 100 * e - (i === 1 ? 148 : -10));
            vals[i].setAttribute("fill", i === 1 ? "#04231c" : C.ink);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          note.setAttribute("opacity", t > 0.8 ? 1 : 0);
          note2.setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — query-aware contextualization fix (§4.2) */
  step("The fix: put the query at both ends — every model becomes near-perfect, even at 300 pairs.",
    "§4.2: query at both ends → all models near-perfect; GPT-3.5-Turbo (16K) perfect at 300 pairs.",
    function (g) {
      TX(g, 40, 128, "One-line fix: put the query at the start too, so every pair is read query-aware", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* prompt sketch: [Q] pairs [Q] */
      var PX = 60, PY = 160;
      var q1 = S("rect", { x: PX, y: PY, width: 330, height: 34, rx: 8, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, PX + 165, PY + 23, "“What is the value of Key 97?”", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      var mid = S("rect", { x: PX, y: PY + 44, width: 330, height: 110, rx: 8, fill: "#131c26", stroke: C.line }, g);
      for (var i = 0; i < 5; i++) S("rect", { x: PX + 14, y: PY + 58 + i * 19, width: 300, height: 11, rx: 3, fill: C.line }, g);
      var q2 = S("rect", { x: PX, y: PY + 164, width: 330, height: 34, rx: 8, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, PX + 165, PY + 187, "“What is the value of Key 97?”", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      /* before/after bars */
      var BX = 470;
      TX(g, BX, 176, "worst-case accuracy (140 pairs)", { "font-size": 15, fill: C.sub });
      S("rect", { x: BX, y: 200, width: 420, height: 28, rx: 6, fill: "#131c26", stroke: C.line }, g);
      var before = S("rect", { x: BX, y: 200, width: 0, height: 28, rx: 6, fill: C.red }, g);
      var beforeV = TX(g, BX, 221, "", { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, BX, 194, "query only at the end", { "font-size": 13, fill: C.dim });
      TX(g, BX, 284, "query at start AND end", { "font-size": 13, fill: C.dim });
      S("rect", { x: BX, y: 290, width: 420, height: 28, rx: 6, fill: "#131c26", stroke: C.line }, g);
      var after = S("rect", { x: BX, y: 290, width: 0, height: 28, rx: 6, fill: C.teal }, g);
      var afterV = TX(g, BX, 311, "", { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, BX, 372, "All models near-perfect at 75, 140 and 300 pairs;", { "font-size": 15, fill: C.sub });
      TX(note, BX, 394, "GPT-3.5-Turbo (16K): perfect accuracy at 300 pairs.", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var caveat = S("g", { opacity: 0 }, g);
      TX(caveat, BX, 444, "But on multi-document QA the fix barely helps —", { "font-size": 15, fill: C.orange });
      TX(caveat, BX, 466, "the U-curve stays (§4.2, Fig. 9).", { "font-size": 15, fill: C.orange });
      caveat.setAttribute("opacity", 0);
      return {
        update: function (t) {
          q1.setAttribute("opacity", t > 0.05 ? 1 : 0.25);
          q2.setAttribute("opacity", t > 0.2 ? 1 : 0.25);
          var e1 = ease(clamp((t - 0.3) / 0.3, 0, 1));
          before.setAttribute("width", 420 * 45.6 / 100 * e1);
          beforeV.textContent = "45.6%";
          beforeV.setAttribute("x", BX + 420 * 45.6 / 100 * e1 + 10);
          beforeV.setAttribute("opacity", e1 > 0.85 ? 1 : 0);
          var e2 = ease(clamp((t - 0.55) / 0.3, 0, 1));
          after.setAttribute("width", 420 * e2);
          afterV.textContent = "~100%";
          afterV.setAttribute("x", BX + 420 * e2 + 10);
          afterV.setAttribute("opacity", e2 > 0.85 ? 1 : 0);
          note.setAttribute("opacity", t > 0.8 ? 1 : 0);
          caveat.setAttribute("opacity", t > 0.88 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — headline: documents can hurt; extra docs barely help */
  step("Headline: retrieval can actively hurt — and past ~20 documents, adding more barely helps the reader.",
    "Figure 5 + §5: mid-context below closed-book (56.1%); 50 vs 20 docs adds only ~1.5% / ~1%.",
    function (g) {
      TX(g, 40, 128, "Two takeaways for every retrieval-augmented system", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* Panel A: mid-context below closed-book */
      TX(g, 40, 170, "1) Right doc, mid-context: worse than memory", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var AX = 70, AW = 320;
      TX(g, AX, 198, "closed-book — no documents", { "font-size": 13, fill: C.dim });
      S("rect", { x: AX, y: 204, width: AW, height: 24, rx: 6, fill: "#131c26", stroke: C.line }, g);
      var bBook = S("rect", { x: AX, y: 204, width: 0, height: 24, rx: 6, fill: C.blue }, g);
      var vBook = TX(g, AX, 221, "", { "font-size": 15, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, AX, 254, "right document in the middle (20–30 docs)", { "font-size": 13, fill: C.dim });
      S("rect", { x: AX, y: 260, width: AW, height: 24, rx: 6, fill: "#131c26", stroke: C.line }, g);
      var bMid = S("rect", { x: AX, y: 260, width: 0, height: 24, rx: 6, fill: C.red }, g);
      var vMid = TX(g, AX, 277, "", { "font-size": 15, "font-weight": 800, fill: C.ink, opacity: 0 });
      var noteA = S("g", { opacity: 0 }, g);
      TX(noteA, AX, 322, "20- and 30-document QA score below the", { "font-size": 15, fill: C.sub });
      TX(noteA, AX, 344, "closed-book line — the document HURTS.", { "font-size": 15, "font-weight": 700, fill: C.red });
      /* divider */
      S("line", { x1: 480, y1: 150, x2: 480, y2: 370, stroke: C.line, "stroke-width": 1 }, g);
      /* Panel B: saturation */
      TX(g, 510, 170, "2) Reader saturates long before the retriever", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 510, 202, "Going from 20 to 50 retrieved documents:", { "font-size": 15, fill: C.sub });
      var bigA = TX(g, 510, 252, "~+1.5%", { "font-size": 30, "font-weight": 800, fill: C.teal, opacity: 0 });
      var bigB = TX(g, 510, 312, "~+1%", { "font-size": 30, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 700, 246, "GPT-3.5-Turbo", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 700, 306, "Claude-1.3", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var noteB = S("g", { opacity: 0 }, g);
      TX(noteB, 510, 356, "Extra context costs latency and money —", { "font-size": 15, fill: C.sub });
      TX(noteB, 510, 378, "the reader stops using it (Figure 11).", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 40, 432, "Design rule: rank the right document first, or place the answer at the very start or end of the context.", { "font-size": 16, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.35, 0, 1));
          bBook.setAttribute("width", AW * 56.1 / 100 * e1);
          vBook.textContent = "56.1%";
          vBook.setAttribute("x", AX + AW * 56.1 / 100 * e1 + 10);
          vBook.setAttribute("opacity", e1 > 0.85 ? 1 : 0);
          var e2 = ease(clamp((t - 0.3) / 0.35, 0, 1));
          bMid.setAttribute("width", AW * 0.44 * e2);
          vMid.textContent = "< 56.1%";
          vMid.setAttribute("x", AX + AW * 0.44 * e2 + 10);
          vMid.setAttribute("opacity", e2 > 0.85 ? 1 : 0);
          noteA.setAttribute("opacity", t > 0.7 ? 1 : 0);
          bigA.setAttribute("opacity", t > 0.5 ? 1 : 0);
          bigB.setAttribute("opacity", t > 0.62 ? 1 : 0);
          noteB.setAttribute("opacity", t > 0.78 ? 1 : 0);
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
    TX(svg, 40, 54, "Lost in the Middle: where a document sits matters", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Language models use context best at the start and the end — the middle gets ignored.", { "font-size": 17, fill: C.sub });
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