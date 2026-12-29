/* mtrag-tacl2025.js - step-by-step animation.
 * Paper: "mtRAG: A Multi-Turn Conversational Benchmark for Evaluating
 * Retrieval-Augmented Generation Systems"
 * Katsis, Rosenthal, Fadnis, Gunasekara, Lee, Popa, Shah, Zhu, Contractor,
 * Danilevsky. TACL 2025 (arXiv:2501.03468).
 * Human-written multi-turn RAG benchmark: 110 conversations, 842 tasks;
 * retrieval multi-turn tax; IDK-conditioned scoring; human eval.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with distilling-step-by-step-acl2023.js.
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
  /* ---- Scene 1: the multi-turn gap ---- */
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }
  step(
    "Step 1: RAG is usually evaluated one question at a time - but real users chat. A follow-up like 'and its address?' is meaningless to a single-turn retriever.",
    "Step 1 of 6 — the gap: single-turn benchmarks miss real conversations",
    function (g) {
      var st = S("g", {}, g);
      CARD(st, 60, 108, 400, 130, C.teal);
      TX(st, 76, 132, "SINGLE-TURN RAG (what we measure today)", { "font-size": 12, fill: C.teal });
      TX(st, 76, 158, "Q: What is the headquarters of Apple Inc?", { "font-size": 14.5, fill: C.ink });
      TX(st, 76, 182, "-> retrieve, answer. Easy.", { "font-size": 14.5, fill: C.sub });
      TX(st, 76, 210, "Benchmarks: one self-contained question.", { "font-size": 14, fill: C.dim });

      var mt = S("g", {}, g);
      CARD(mt, 500, 108, 400, 130, C.red);
      TX(mt, 516, 132, "MULTI-TURN (what users actually do)", { "font-size": 12, fill: C.red });
      TX(mt, 516, 156, "U: Who is the CEO of Apple Inc?", { "font-size": 14.5, fill: C.ink });
      TX(mt, 516, 178, "U: and its address?", { "font-size": 14.5, "font-weight": 800, fill: C.red });
      TX(mt, 516, 206, "Alone, 'and its address?' retrieves nothing.", { "font-size": 13.5, fill: C.sub });

      var fix = S("g", {}, g);
      CARD(fix, 60, 262, 840, 74, C.blue);
      TX(fix, 76, 286, "THE FIX INSIDE MT-RAG", { "font-size": 12, fill: C.blue });
      TX(fix, 76, 310, "Every task is labelled standalone vs non-standalone, and retrieval is tested two ways:", { "font-size": 15, fill: C.ink });
      TX(fix, 76, 330, "last turn as-is, or a contextual query rewrite that fills in 'its'.", { "font-size": 15, fill: C.ink });

      var note = TX(g, 60, 376, "mtRAG = the first fully human-written multi-turn RAG benchmark:", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var note2 = TX(g, 60, 402, "110 conversations, 842 tasks, four document corpora, built through real chat sessions with a live RAG system.", { "font-size": 15.5, fill: C.sub });
      return {
        update: function (t) {
          op(st, ph(t, 0.02, 0.18));
          op(mt, ph(t, 0.22, 0.38));
          op(fix, ph(t, 0.42, 0.58));
          op(note, ph(t, 0.62, 0.78));
          op(note2, ph(t, 0.74, 0.9));
        }
      };
    }
  );

  /* ---- Scene 2: creation loop with a live RAG system ---- */
  step(
    "Step 2: annotators chat with a LIVE RAG system (ELSER + Mixtral 8x7B) over four corpora - most turns come out broken and need repair.",
    "Step 2 of 6 — creation: chat with a real RAG system, repair the mess",
    function (g) {
      var flow = S("g", {}, g);
      CARD(flow, 60, 108, 240, 110, C.grey);
      TX(flow, 76, 132, "ANNOTATOR", { "font-size": 12, fill: C.sub });
      TX(flow, 76, 156, "types a question", { "font-size": 14.5, fill: C.ink });
      TX(flow, 76, 178, "about a domain topic", { "font-size": 14.5, fill: C.ink });
      var a1 = ARR(flow, 310, 163, 350, 163, C.line);

      var sys = S("g", {}, g);
      CARD(sys, 355, 108, 250, 110, C.blue);
      TX(sys, 371, 132, "LIVE RAG SYSTEM", { "font-size": 12, fill: C.blue });
      TX(sys, 371, 154, "ELSERv1 retriever (ES 8.10)", { "font-size": 13.5, fill: C.ink });
      TX(sys, 371, 174, "+ Mixtral 8x7B generator", { "font-size": 13.5, fill: C.ink });
      TX(sys, 371, 196, "answers from the corpus", { "font-size": 13.5, fill: C.sub });
      var a2 = ARR(flow, 615, 163, 655, 163, C.line);

      var loop = S("g", {}, g);
      CARD(loop, 660, 108, 240, 110, C.teal);
      TX(loop, 676, 132, "CHAT CONTINUES", { "font-size": 12, fill: C.teal });
      TX(loop, 676, 156, "follow-ups, corrections,", { "font-size": 13.5, fill: C.ink });
      TX(loop, 676, 176, "tangents - like a real user", { "font-size": 13.5, fill: C.ink });
      TX(loop, 676, 200, "over 4 corpora", { "font-size": 13.5, fill: C.sub });

      var repair = S("g", {}, g);
      CARD(repair, 60, 248, 400, 86, C.orange);
      TX(repair, 76, 272, "TURN REPAIR", { "font-size": 12, fill: C.orange });
      var bar = BAR(repair, 76, 284, 260, 14, C.orange); bar.set(0);
      var rv = TX(repair, 350, 296, "0%", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(repair, 76, 320, "of generated turns needed fixing before use", { "font-size": 13.5, fill: C.sub });

      var edit = S("g", {}, g);
      CARD(edit, 500, 248, 400, 86, C.purple);
      TX(edit, 516, 272, "ANNOTATOR EDITING", { "font-size": 12, fill: C.purple });
      var bar2 = BAR(edit, 516, 284, 260, 14, C.purple); bar2.set(0);
      var ev = TX(edit, 790, 296, "0%", { "font-size": 16, "font-weight": 800, fill: C.purple });
      TX(edit, 516, 320, "of turns were edited, not just repaired", { "font-size": 13.5, fill: C.sub });

      var note = TX(g, 60, 372, "The benchmark is not scripted: conversations emerge from people actually conversing with a working RAG stack.", { "font-size": 15.5, fill: C.ink });
      var note2 = TX(g, 60, 398, "That messiness is the point - real follow-ups are ambiguous, elliptical and occasionally wrong.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          op(flow, ph(t, 0.02, 0.14));
          op(sys, ph(t, 0.1, 0.22));
          op(loop, ph(t, 0.18, 0.3));
          var f1 = ph(t, 0.34, 0.5);
          op(repair, f1); bar.set(0.921 * f1); rv.textContent = Math.round(92.1 * f1) + "%";
          var f2 = ph(t, 0.46, 0.62);
          op(edit, f2); bar2.set(0.607 * f2); ev.textContent = Math.round(60.7 * f2) + "%";
          op(note, ph(t, 0.68, 0.84));
          op(note2, ph(t, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 3: labels, review, tasks ---- */
  step(
    "Step 3: every turn gets quality labels (FANC, diversity, answerability, standalone); reviewers cut 126 raw conversations down to 110 with 842 tasks.",
    "Step 3 of 6 — curate: label, review, keep 110 / 842",
    function (g) {
      var dims = S("g", {}, g);
      TX(dims, 60, 122, "DIMENSION LABELS ON EVERY TURN", { "font-size": 12, fill: C.dim });
      var labels = [
        ["FANC quality", "Faithful / Appropriate / Natural / Complete", C.teal],
        ["Diversity", "topic + interaction variety", C.blue],
        ["Answerability", "answerable / partial / unanswerable", C.orange],
        ["Standalone?", "can it be answered with no history?", C.purple]
      ];
      for (var i = 0; i < labels.length; i++) {
        var y = 132 + i * 58;
        CARD(dims, 60, y, 400, 50, labels[i][2]);
        TX(dims, 76, y + 21, labels[i][0], { "font-size": 14.5, "font-weight": 800, fill: labels[i][2] });
        TX(dims, 76, y + 41, labels[i][1], { "font-size": 12.5, fill: C.sub });
      }

      var rev = S("g", {}, g);
      CARD(rev, 500, 138, 400, 160, C.line);
      TX(rev, 516, 162, "REVIEW", { "font-size": 12, fill: C.dim });
      TX(rev, 516, 186, "126 raw conversations", { "font-size": 15.5, fill: C.ink });
      var ar = ARR(rev, 560, 198, 560, 222, C.dim);
      TX(rev, 516, 244, "110 kept", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(rev, 516, 270, "-> 842 answerable tasks total", { "font-size": 15, fill: C.ink });
      TX(rev, 516, 292, "(unanswerable + conversational tasks kept too)", { "font-size": 12.5, fill: C.dim });

      var note = S("g", {}, g);
      TX(note, 60, 390, "Unanswerable questions are first-class citizens:", { "font-size": 15.5, "font-weight": 800, fill: C.ink });
      TX(note, 60, 416, "a RAG system that cannot say 'I don't know' will hallucinate - mtRAG measures exactly that.", { "font-size": 15, fill: C.sub });
      TX(note, 60, 448, "The 842 tasks drive every retrieval and generation experiment that follows.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          op(dims, ph(t, 0.02, 0.2));
          op(rev, ph(t, 0.26, 0.46));
          op(note, ph(t, 0.56, 0.76));
        }
      };
    }
  );

  /* ---- Scene 4: retrieval - the multi-turn tax ---- */
  step(
    "Step 4: retrieval takes a 'multi-turn tax' - R@5 is 0.89 on turn 1 but 0.47 later; query rewriting helps, and ELSER beats BM25 and BGE.",
    "Step 4 of 6 — retrieval: later turns are much harder",
    function (g) {
      var ex = S("g", {}, g);
      CARD(ex, 60, 108, 430, 116, C.blue);
      TX(ex, 76, 132, "QUERY REWRITING (QR) IN ACTION", { "font-size": 12, fill: C.blue });
      TX(ex, 76, 156, "U: and its address?", { "font-size": 14.5, fill: C.red });
      TX(ex, 76, 180, "QR -> 'What is the address of Apple Inc?'", { "font-size": 14.5, fill: C.teal });
      TX(ex, 76, 206, "Last Turn (LT) sends the raw follow-up; QR fills it in.", { "font-size": 12.5, fill: C.sub });

      var panel = S("g", {}, g);
      CARD(panel, 510, 108, 390, 116, C.line);
      TX(panel, 526, 132, "ELSER + QR BEATS...", { "font-size": 12, fill: C.dim });
      TX(panel, 526, 156, "BM25 and BGE-base by 1.5x (Table 3)", { "font-size": 14, fill: C.ink });
      TX(panel, 526, 178, "QR consistently > LT, all metrics, all models", { "font-size": 13, fill: C.ink });

      TX(g, 60, 262, "R@5 BY TURN (Table 4, ELSER + QR)", { "font-size": 12, fill: C.dim });
      var l1 = TX(g, 60, 296, "Turn 1 (102 tasks)", { "font-size": 14.5, fill: C.ink });
      var b1 = BAR(g, 250, 282, 480, 16, C.teal); b1.set(0);
      var v1 = TX(g, 744, 296, "0", { "font-size": 15, "font-weight": 800, fill: C.teal });
      var l2 = TX(g, 60, 336, "> Turn 1 (675 tasks)", { "font-size": 14.5, fill: C.ink });
      var b2 = BAR(g, 250, 322, 480, 16, C.red); b2.set(0);
      var v2 = TX(g, 744, 336, "0", { "font-size": 15, "font-weight": 800, fill: C.red });

      var note = S("g", {}, g);
      TX(note, 60, 380, "Non-standalone questions stay hard (0.42) even after rewriting.", { "font-size": 15.5, fill: C.ink });
      TX(note, 60, 406, "Two open problems: multi-turn retrieval, and ellipsis-heavy questions.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          op(ex, ph(t, 0.02, 0.16));
          op(panel, ph(t, 0.14, 0.28));
          var f1 = ph(t, 0.32, 0.48);
          op(l1, f1); b1.set(0.89 * f1); v1.textContent = (0.89 * f1).toFixed(2);
          op(l2, f1);
          var f2 = ph(t, 0.46, 0.62);
          op(b2.el, f2); b2.set(0.47 * f2); v2.textContent = (0.47 * f2).toFixed(2);
          op(note, ph(t, 0.7, 0.88));
        }
      };
    }
  );

  /* ---- Scene 5: generation - nine LLMs fall short ---- */
  step(
    "Step 5: nine LLMs, three retrieval settings. Human reference answers score ~0.86 RB_llm; full RAG drops the best models to ~0.4 - and unanswerable questions expose hallucinations.",
    "Step 5 of 6 — generation: even GPT-4o stays far below references",
    function (g) {
      TX(g, 60, 122, "RB_llm WITH IDK-CONDITIONED METRICS (Table 5)", { "font-size": 12, fill: C.dim });
      var rows = [
        ["Reference (human)", 0.86, 0.67, C.teal],
        ["GPT-4o", 0.69, 0.65, C.blue],
        ["Command-R+ (104B)", 0.69, 0.66, C.blue],
        ["Qwen 2.5 (72B)", 0.65, 0.71, C.blue]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 140 + i * 42;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 14.5, fill: C.ink });
        var b = BAR(g, 280, y, 420, 14, rows[i][3]); b.set(0);
        var v = TX(g, 712, y + 14, "0", { "font-size": 13.5, "font-weight": 800, fill: rows[i][3] });
        rows[i].b = b; rows[i].v = v;
      }
      TX(g, 280, 322, "bar = RB_llm with REFERENCE passages (Table 5)", { "font-size": 12.5, fill: C.dim });

      var idk = S("g", {}, g);
      CARD(idk, 60, 348, 840, 78, C.orange);
      TX(idk, 76, 372, "IDK CONDITIONING", { "font-size": 12, fill: C.orange });
      var bar3 = BAR(idk, 76, 384, 300, 14, C.orange); bar3.set(0);
      var iv = TX(idk, 390, 396, "0%", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(idk, 76, 416, "An 'I Don't Know' judge (>97% accurate) gates every metric - bluster scores near zero.", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = ph(t, 0.04 + i * 0.1, 0.16 + i * 0.1);
            rows[i].b.set(rows[i][1] * f);
            rows[i].v.textContent = (rows[i][1] * f).toFixed(2);
          }
          var f3 = ph(t, 0.56, 0.78);
          op(idk, f3); bar3.set(0.972 * f3); iv.textContent = Math.round(97.2 * f3) + "%";
        }
      };
    }
  );

  /* ---- Scene 6: human eval + the synthetic follow-up ---- */
  step(
    "Step 6: on 159 human-rated tasks, annotators prefer references 59.3% of the time and RB_alg separates them instantly (0.97 vs ~0.46); mtRAG-S adds 200 synthetic conversations.",
    "Step 6 of 6 — humans confirm: references win, LLMs lag",
    function (g) {
      TX(g, 60, 122, "HUMAN EVAL, 159 TASKS (Table 6) - WIN-RATE VS REFERENCES", { "font-size": 12, fill: C.dim });
      var rows = [
        ["References", 59.3, C.teal],
        ["GPT-4o", 47.8, C.blue],
        ["Llama 3.1 405B", 47.4, C.blue]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 140 + i * 40;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 14.5, fill: C.ink });
        var b = BAR(g, 250, y, 380, 14, rows[i][2]); b.set(0);
        var v = TX(g, 644, y + 14, "0", { "font-size": 13.5, "font-weight": 800, fill: rows[i][2] });
        rows[i].b = b; rows[i].v = v;
      }

      var sep = S("g", {}, g);
      CARD(sep, 60, 278, 460, 86, C.line);
      TX(sep, 76, 302, "RB_alg SEPARATES THEM", { "font-size": 12, fill: C.dim });
      TX(sep, 76, 326, "References 0.97", { "font-size": 15.5, "font-weight": 800, fill: C.teal });
      TX(sep, 76, 350, "GPT-4o 0.46 / Llama 0.49", { "font-size": 15.5, fill: C.blue });

      var syn = S("g", {}, g);
      CARD(syn, 545, 278, 355, 86, C.purple);
      TX(syn, 561, 302, "mtRAG-S (SYNTHETIC EXTENSION)", { "font-size": 12, fill: C.purple });
      TX(syn, 561, 326, "200 LLM-generated conversations", { "font-size": 14, fill: C.ink });
      TX(syn, 561, 350, "shorter, less diverse than human chats", { "font-size": 13, fill: C.sub });

      var note = TX(g, 60, 404, "Takeaway: automated metrics alone mislead - IDK-conditioned scoring plus human judgment is what exposes multi-turn failures.", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = ph(t, 0.04 + i * 0.1, 0.16 + i * 0.1);
            rows[i].b.set((rows[i][1] / 60) * f);
            rows[i].v.textContent = (rows[i][1] * f).toFixed(1);
          }
          op(sep, ph(t, 0.44, 0.62));
          op(syn, ph(t, 0.56, 0.74));
          op(note, ph(t, 0.76, 0.94));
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
    TX(svg, 40, 54, "mtRAG: the multi-turn RAG test", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Human-written multi-turn RAG benchmark: 110 chats, 842 tasks; R@5 drops 0.89 -> 0.47 after turn 1.", { "font-size": 17, fill: C.sub });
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