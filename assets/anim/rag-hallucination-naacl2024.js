/* rag-hallucination-naacl2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/rag-hallucination-naacl2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 13, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#ragArr)"
    }, g);
  }
  /* horizontal bar pair: before (red) over after (teal) */
  function barPair(g, x, y, w, label, vBefore, vAfter, maxV, scale) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b1 = S("rect", { x: x, y: y, width: 0, height: 14, rx: 3, fill: C.red }, grp);
    var b2 = S("rect", { x: x, y: y + 20, width: 0, height: 14, rx: 3, fill: C.teal }, grp);
    var l1 = TX(grp, x + w + 8, y + 12, "", { fill: C.red, "font-size": 12 });
    var l2 = TX(grp, x + w + 8, y + 32, "", { fill: C.teal, "font-size": 12 });
    var px = w / maxV;
    if (vAfter == null) { b2.setAttribute("display", "none"); l2.setAttribute("display", "none"); }
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b1.setAttribute("width", Math.max(0, vBefore * px * u));
      b2.setAttribute("width", Math.max(0, vAfter * px * u));
      l1.textContent = vBefore.toFixed(scale);
      if (vAfter != null) l2.textContent = vAfter.toFixed(scale);
    };
    return grp;
  }

  /* ============ scene 1: the task & the hallucination problem ============ */
  step("Step 1 — a plain-language requirement must become executable workflow JSON; every name must exist.",
    "Without retrieval the 7B model invents names: 13.7% of steps, 20.6% of tables (Human Eval).",
    function (g) {
      var req = card(g, 40, 110, 280, 150, "Requirement (natural language)", C.blue);
      line(req, 52, 150, "\u201CCreate a flow that runs every day", { "font-size": 13 });
      line(req, 52, 172, "at midnight, then find all the newly", { "font-size": 13 });
      line(req, 52, 194, "created problem records for the past", { "font-size": 13 });
      line(req, 52, 216, "day. If they are not assigned,", { "font-size": 13 });
      line(req, 52, 238, "assign to level 1 triage group.\u201D", { "font-size": 13 });

      var js = card(g, 350, 110, 260, 150, "Workflow JSON (ground truth)", C.teal);
      line(js, 362, 150, "{ trigger: { type: daily },", { "font-size": 13, fill: C.ink });
      line(js, 362, 172, "  steps: look_up_records  (1)", { "font-size": 13, fill: C.ink });
      line(js, 362, 194, "  FOREACH (2), IF (parent 2),", { "font-size": 13, fill: C.ink });
      line(js, 362, 216, "  update_record (parent 3) }", { "font-size": 13, fill: C.ink });
      line(js, 362, 244, "parent links nest logic steps", { "font-size": 12, fill: C.dim });

      var bad = card(g, 640, 110, 280, 150, "Hallucination (no RAG, 7B)", C.red);
      line(bad, 652, 150, "\u201Csend_notification\u201D not in lexicon", { "font-size": 13, fill: C.red });
      line(bad, 652, 178, "tens of thousands of valid step /", { "font-size": 13 });
      line(bad, 652, 200, "table names, per-customer\u2026", { "font-size": 13 });
      line(bad, 652, 228, "one fake name breaks execution", { "font-size": 13, fill: C.orange });

      var stat = S("g", { opacity: 0 }, g);
      TX(stat, 350, 330, "Hallucinated names in generated workflows:", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var bars1 = [
        barPair(stat, 350, 356, 300, "Hallucinated Steps (HS)", 13.7, null, 25, 1),
        barPair(stat, 350, 416, 300, "Hallucinated Tables (HT)", 20.6, null, 25, 1)
      ];
      TX(stat, 700, 356, "% of names invented", { fill: C.dim, "font-size": 12 });
      TX(stat, 700, 386, "(StarCoderBase-7B, no retriever)", { fill: C.dim, "font-size": 12 });
      TX(stat, 700, 416, "up to 21% across sizes", { fill: C.dim, "font-size": 12 });

      return {
        update: function (t) {
          req.setAttribute("opacity", win(t, 0, 0.25));
          js.setAttribute("opacity", win(t, 0.15, 0.4));
          bad.setAttribute("opacity", win(t, 0.35, 0.6));
          stat.setAttribute("opacity", win(t, 0.55, 0.7));
          bars1.forEach(function (b, i) { b.__set(win(t, 0.6 + i * 0.1, 0.85 + i * 0.1)); });
        }
      };
    });

  /* ============ scene 2: architecture (Figure 2) ============ */
  step("Step 2 — the query feeds both the retriever and the LLM; retrieved names join the prompt.",
    "Figure 2: step-name and table-name FAISS indices are built once per deployment.",
    function (g) {
      var user = card(g, 50, 220, 140, 80, null, C.blue);
      TX(user, 62, 252, "User", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(user, 62, 276, "requirement", { "font-size": 13 });

      var ret = card(g, 280, 210, 200, 100, "Retriever", C.purple);
      TX(ret, 292, 252, "110M siamese encoder", { "font-size": 13 });
      TX(ret, 292, 274, "mean pool + L2 norm", { "font-size": 13 });

      var llm = card(g, 570, 210, 170, 100, "LLM", C.teal);
      TX(llm, 582, 252, "fine-tuned", { "font-size": 13 });
      TX(llm, 582, 274, "StarCoderBase", { "font-size": 13 });

      var out = card(g, 810, 230, 110, 60, null, C.ink);
      TX(out, 822, 256, "Workflow", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(out, 822, 276, "JSON", { fill: C.ink, "font-size": 13, "font-weight": 700 });

      var i1 = card(g, 255, 380, 115, 62, null, C.grey);
      TX(i1, 265, 404, "FAISS index", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      TX(i1, 265, 424, "step names", { "font-size": 12 });
      var i2 = card(g, 380, 380, 115, 62, null, C.grey);
      TX(i2, 390, 404, "FAISS index", { fill: C.ink, "font-size": 12, "font-weight": 700 });
      TX(i2, 390, 424, "table names", { "font-size": 12 });

      var a1 = arrow(g, 195, 245, 272, 245, C.blue);
      var a2 = arrow(g, 195, 285, 562, 285, C.blue);
      var a3 = arrow(g, 485, 245, 562, 245, C.purple);
      var a4 = arrow(g, 745, 260, 802, 260, C.teal);
      var a5 = arrow(g, 300, 375, 340, 315, C.grey);
      var a6 = arrow(g, 430, 375, 400, 315, C.grey);
      var lab = TX(g, 525, 196, "top-K existing names", { fill: C.purple, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var lab2 = TX(g, 330, 200, "user query", { fill: C.blue, "font-size": 13, "font-weight": 700, opacity: 0 });

      return {
        update: function (t) {
          user.setAttribute("opacity", win(t, 0, 0.2));
          ret.setAttribute("opacity", win(t, 0.1, 0.3));
          llm.setAttribute("opacity", win(t, 0.2, 0.4));
          out.setAttribute("opacity", win(t, 0.5, 0.65));
          i1.setAttribute("opacity", win(t, 0.25, 0.45));
          i2.setAttribute("opacity", win(t, 0.3, 0.5));
          a1.setAttribute("opacity", win(t, 0.15, 0.3));
          a2.setAttribute("opacity", win(t, 0.35, 0.5));
          a3.setAttribute("opacity", win(t, 0.55, 0.7));
          a4.setAttribute("opacity", win(t, 0.65, 0.8));
          a5.setAttribute("opacity", win(t, 0.4, 0.55));
          a6.setAttribute("opacity", win(t, 0.45, 0.6));
          lab.setAttribute("opacity", win(t, 0.6, 0.75));
          lab2.setAttribute("opacity", win(t, 0.2, 0.35));
        }
      };
    });

  /* ============ scene 3: training the retriever ============ */
  step("Step 3 — one encoder embeds query + names; contrastive loss with three negative strategies.",
    "Table 3: fine-tuning beats size — 110M mpnet 0.425 \u2192 0.743 step R@15; GTR-T5 xxl (4.8B): 0.561.",
    function (g) {
      var enc = card(g, 40, 120, 270, 160, "Siamese encoder", C.purple);
      line(enc, 52, 156, "all-mpnet-base-v2 (110M)", { "font-size": 13 });
      line(enc, 52, 182, "query q  \u2192  v_q", { "font-size": 13, fill: C.ink });
      line(enc, 52, 206, "step name s  \u2192  v_s", { "font-size": 13, fill: C.ink });
      line(enc, 52, 230, "table t  \u2192  v_t", { "font-size": 13, fill: C.ink });
      line(enc, 52, 256, "mean pool \u2192 L2 normalize (Eq. 2)", { "font-size": 12, fill: C.dim });

      var loss = card(g, 340, 120, 320, 160, "Contrastive loss (Eq. 3)", C.teal);
      line(loss, 352, 160, "L = \u00bd ( Y\u00b7D\u00b2 + (1\u2212Y)\u00b7max(0, \u00bd\u2212D)\u00b2 )", { "font-size": 15, fill: C.ink });
      line(loss, 352, 188, "D = 1 \u2212 cos(v_q, v_s)", { "font-size": 14, fill: C.ink });
      line(loss, 352, 218, "positives (Y=1): pull D \u2192 0", { "font-size": 13 });
      line(loss, 352, 242, "negatives (Y=0): push past D = \u00bd", { "font-size": 13 });
      line(loss, 352, 266, "past the margin: no more penalty", { "font-size": 12, fill: C.dim });

      var neg = card(g, 690, 120, 230, 160, "Negative sampling", C.orange);
      line(neg, 702, 156, "random pairs", { "font-size": 13 });
      line(neg, 702, 180, "BM25 hard negatives", { "font-size": 13 });
      line(neg, 702, 204, "ANCE hard negatives", { "font-size": 13 });
      line(neg, 702, 232, "combined \u2192 best", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      var dat = card(g, 40, 320, 400, 90, null, C.blue);
      TX(dat, 52, 348, "Training data: ~15,000 query\u2013step pairs", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(dat, 52, 374, "+ ~1,500 query\u2013table pairs from ~4,000 deployed workflows", { "font-size": 13 });
      TX(dat, 52, 396, "+ ~1,000 deterministic samples", { "font-size": 13 });

      var res = card(g, 480, 320, 440, 90, null, C.teal);
      TX(res, 492, 348, "Step Recall@15 / Table Recall@10 (Human Eval)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(res, 492, 374, "mpnet raw 0.425 / 0.170   \u2192   +All negatives 0.743 / 0.766", { "font-size": 13, fill: C.teal });
      TX(res, 492, 396, "gtr-t5 base 0.505 \u2192 xxl 4.8B 0.561: scale alone doesn't help", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          enc.setAttribute("opacity", win(t, 0, 0.25));
          loss.setAttribute("opacity", win(t, 0.15, 0.4));
          neg.setAttribute("opacity", win(t, 0.3, 0.55));
          dat.setAttribute("opacity", win(t, 0.5, 0.7));
          res.setAttribute("opacity", win(t, 0.65, 0.85));
        }
      };
    });

  /* ============ scene 4: prompt augmentation — copy vs invent ============ */
  step("Step 4 — suggestions are prepended to the prompt; the LLM is trained to copy them.",
    "Figure 3: red = expected output; underlined = taken from retriever. Frequent steps (IF/FOREACH) are excluded.",
    function (g) {
      var pr = card(g, 40, 120, 440, 210, "Prompt given to the LLM", C.blue);
      line(pr, 52, 156, "<|system|>  Tables: [problem] Steps:", { "font-size": 13, fill: C.purple });
      line(pr, 52, 180, "[look_up_records] [update_record] [send_slack_message]", { "font-size": 13, fill: C.purple });
      line(pr, 52, 208, "<|user|>  Create a flow that runs every day at midnight\u2026", { "font-size": 13, fill: C.ink });
      line(pr, 52, 236, "top-K suggestions precede the query", { "font-size": 13, fill: C.teal });
      line(pr, 52, 260, "IF / FOREACH excluded \u2192 LLM must know them", { "font-size": 13, fill: C.orange });
      line(pr, 52, 296, "greedy decoding at inference", { "font-size": 12, fill: C.dim });

      var out = card(g, 520, 120, 400, 210, "Generated JSON (7B + RAG)", C.teal);
      line(out, 532, 156, "{ trigger: { type: daily },", { "font-size": 13, fill: C.ink });
      line(out, 532, 180, "  steps: look_up_records", { "font-size": 13, fill: C.teal });
      line(out, 532, 204, "  FOREACH, IF, update_record,", { "font-size": 13, fill: C.ink });
      line(out, 532, 228, "  send_slack_message }", { "font-size": 13, fill: C.teal });
      line(out, 532, 258, "every name suggested \u2192 every name copied", { "font-size": 13, fill: C.teal });
      line(out, 532, 292, "training assumes 100% retriever recall", { "font-size": 12, fill: C.dim });

      var err = card(g, 40, 360, 880, 96, null, C.orange);
      TX(err, 52, 390, "Figure 4, case (b): retriever missed send_slack_message", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(err, 52, 416, "\u2192 the LLM fell back to a plausible but WRONG generic name: send_notification.", { "font-size": 13, fill: C.red });
      TX(err, 52, 440, "Retrieval errors are bounded by what the index contains \u2014 hallucination is not eliminated, it is replaced by a lookup miss.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          pr.setAttribute("opacity", win(t, 0, 0.3));
          out.setAttribute("opacity", win(t, 0.25, 0.55));
          err.setAttribute("opacity", win(t, 0.55, 0.8));
        }
      };
    });

  /* ============ scene 5: OOD generalization without retraining ============ */
  step("Step 5 — a new customer = new indices only; no retraining. Tested on 5 out-of-domain splits.",
    "Table 5: OOD average — hallucinated tables 42.8% \u2192 6.6%; trigger exact match 0.544 \u2192 0.647.",
    function (g) {
      var how = card(g, 40, 115, 380, 170, "Deployment = index swap", C.purple);
      line(how, 52, 152, "1. rebuild FAISS indices on the", { "font-size": 13 });
      line(how, 52, 176, "   customer's step/table names", { "font-size": 13 });
      line(how, 52, 204, "2. feed them to the frozen LLM", { "font-size": 13 });
      line(how, 52, 232, "no retraining, no fine-tuning", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      line(how, 52, 262, "7\u201376% of steps unseen in training", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 310, 380, 100, null, C.blue);
      TX(note, 52, 340, "Why it generalizes:", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 366, "the LLM learned the SCHEMA and the copy", { "font-size": 13 });
      TX(note, 52, 390, "behavior; names come from the index.", { "font-size": 13 });

      var b1 = barPair(g, 460, 150, 320, "Hallucinated Tables (HT)", 42.8, 6.6, 45, 1);
      var b2 = barPair(g, 460, 240, 320, "Trigger Exact Match", 0.544, 0.647, 0.75, 3);
      var b3 = barPair(g, 460, 330, 320, "Hallucinated Steps (HS)", 2.0, 1.8, 45, 1);
      var lg = TX(g, 460, 118, "\u25a0 no-RAG", { fill: C.red, "font-size": 12 });
      var lg2 = TX(g, 528, 118, "\u25a0 RAG-7B", { fill: C.teal, "font-size": 12 });
      var lg3 = TX(g, 600, 118, "\u2014 OOD average", { fill: C.dim, "font-size": 12 });

      return {
        update: function (t) {
          how.setAttribute("opacity", win(t, 0, 0.25));
          note.setAttribute("opacity", win(t, 0.2, 0.45));
          lg.setAttribute("opacity", win(t, 0.3, 0.5));
          [b1, b2, b3].forEach(function (b, i) {
            b.setAttribute("opacity", win(t, 0.35 + i * 0.12, 0.55 + i * 0.12));
            b.__set(win(t, 0.4 + i * 0.12, 0.7 + i * 0.12));
          });
        }
      };
    });

  /* ============ scene 6: headline results ============ */
  step("Step 6 — retrieval cuts hallucinated names ~7\u00d7; 7B is the best size/cost trade-off.",
    "3B + RAG matches 15.5B without RAG (HS 1.7% vs 1.6%); StarCoderBase-7B is the sweet spot.",
    function (g) {
      TX(g, 480, 122, "Human Eval: 7B no-RAG \u2192 7B with RAG", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var b1 = barPair(g, 60, 165, 320, "Hallucinated Steps (HS, %)", 13.7, 1.9, 25, 1);
      var b2 = barPair(g, 60, 255, 320, "Hallucinated Tables (HT, %)", 20.6, 4.2, 25, 1);
      var b3 = barPair(g, 60, 345, 320, "OOD HT avg (%)", 42.8, 6.6, 45, 1);
      TX(g, 60, 425, "red = before, teal = after", { fill: C.dim, "font-size": 12 });

      var big = card(g, 520, 130, 400, 120, null, C.teal);
      TX(big, 535, 165, "A 3B model with RAG", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(big, 535, 190, "matches a 15.5B model", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(big, 535, 215, "without retrieval", { fill: C.ink, "font-size": 16, "font-weight": 700 });

      var tbl = card(g, 520, 270, 400, 150, "Table 4 highlights", C.blue);
      line(tbl, 532, 316, "7B: EM 0.664, HS 0.019, HT 0.042", { "font-size": 13 });
      line(tbl, 532, 338, "3B: HS 0.017, HT 0.030 (cheapest)", { "font-size": 13 });
      line(tbl, 532, 360, "15.5B: HT 0.016 (largest)", { "font-size": 13 });
      line(tbl, 532, 386, "no-RAG 7B: HT 0.206 \u2192 RAG: 0.042", { "font-size": 13, fill: C.teal });
      line(tbl, 532, 408, "\u2248 7\u00d7 fewer hallucinated tables", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      return {
        update: function (t) {
          [b1, b2, b3].forEach(function (b, i) {
            b.setAttribute("opacity", win(t, 0.05 + i * 0.12, 0.25 + i * 0.12));
            b.__set(win(t, 0.1 + i * 0.12, 0.4 + i * 0.12));
          });
          big.setAttribute("opacity", win(t, 0.4, 0.6));
          tbl.setAttribute("opacity", win(t, 0.55, 0.8));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;overflow:hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", {
      id: "ragArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "Reducing Hallucination in Structured Outputs via RAG", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "B\u00e9chard \u00b7 Marquez Ayala \u2014 ServiceNow \u00b7 NAACL 2024 \u00b7 grounding LLM generation in real names", { "font-size": 15 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var len = scenes.length;

    var stx = null;
    stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#0b0e12;border-top:1px solid #27313d}" +
      ".pwa-ctl button{min-height:44px;padding:0 14px;border:none;border-radius:8px;background:#3d4956;color:#eef3f8;font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#0e1217;font-weight:700}" +
      ".pwa-ctl .pwa-cap{flex:1;color:#9aa8b6;font-size:13px;min-width:0}" +
      ".pwa-ctl .pwa-ind{color:#66737f;font-size:12px;white-space:nowrap}";
    document.head.appendChild(stx);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav">\u2190 Prev</button>' +
      '<button class="pwa-play">Pause</button>' +
      '<button class="pwa-nav">Next \u2192</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    root.appendChild(bar);
    var btns = bar.querySelectorAll("button");
    var capTx = bar.querySelector(".pwa-cap");
    var indTx = bar.querySelector(".pwa-ind");

    var q = new URLSearchParams(location.search);
    var qs = parseInt(q.get("step") || "", 10);
    var idx = (!isNaN(qs) && qs >= 1 && qs <= len) ? qs - 1 : 0;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var playing = isNaN(qs) && !reduced;
    var t = isNaN(qs) ? 0 : 1;
    btns[1].textContent = playing ? "Pause" : "Play";

    btns[0].addEventListener("click", function () { if (idx > 0) { idx--; t = 1; } render(); });
    btns[2].addEventListener("click", function () { if (idx < len - 1) { idx++; t = 1; } render(); });
    btns[1].addEventListener("click", function () { playing = !playing; btns[1].textContent = playing ? "Pause" : "Play"; render(); });

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var tt = clamp(t, 0, 1);
      scenes[idx].api.update(tt);
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + len;
    }

    var last = null, raf = 0;
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % len; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (stx && stx.parentNode) stx.parentNode.removeChild(stx);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();