/* musique-tacl2021.js - step-by-step animation.
 * Paper: "MuSiQue: Multihop Questions via Single-hop Question Composition"
 * Trivedi, Balasubramanian, Khot, Sabharwal. TACL 2021 (vol 9, pp 539-554).
 * Composes 2-4 hop questions from single-hop pairs; Disconnection Filter;
 * MuSiQue-Ans 24,814 questions; DiRe-style shortcut scores collapse.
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
  /* ---- Scene 1: the cheat problem ---- */
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }
  step(
    "Step 1: on HotpotQA a 'multihop' question can often be answered by the LAST hop alone - the model skips the reasoning it never had to do.",
    "Step 1 of 6 — the cheat problem: one hop is not enough to prove",
    function (g) {
      var ctx = S("g", {}, g);
      CARD(ctx, 60, 108, 840, 84, C.blue);
      TX(ctx, 76, 132, "CONTEXT (one paragraph)", { "font-size": 12, fill: C.dim });
      TX(ctx, 76, 156, "The satirical novel 'Catch-22' was written by Joseph Heller. 'Sinister Street'", { "font-size": 15.5, fill: C.ink });
      TX(ctx, 76, 178, "was written by Compton Mackenzie.  (only ONE satirical novel appears)", { "font-size": 15.5, fill: C.ink });

      var q = S("g", {}, g);
      CARD(q, 60, 208, 840, 56, C.line);
      TX(q, 76, 232, "COMPOSED QUESTION", { "font-size": 12, fill: C.dim });
      TX(q, 76, 254, "What is the genre of the novel written by the author born in New York?", { "font-size": 16, fill: C.ink });

      var cheat = S("g", {}, g);
      CARD(cheat, 60, 280, 840, 64, C.red);
      TX(cheat, 76, 304, "THE CHEAT", { "font-size": 12, fill: C.red });
      TX(cheat, 76, 328, "Only one satirical novel is mentioned, so the model answers 'satirical' from hop 2 alone.", { "font-size": 15.5, fill: C.ink });

      var l1 = TX(g, 60, 386, "DiRe (HotpotQA):", { "font-size": 15, fill: C.sub });
      var bar1 = BAR(g, 250, 372, 420, 16, C.red); bar1.set(0);
      var v1 = TX(g, 684, 386, "68.8 with hop 1 free", { "font-size": 13.5, fill: C.red });
      var note = TX(g, 60, 428, "DiRe = the score a model gets when it is handed the first hop's answer without computing it.", { "font-size": 14.5, fill: C.sub });
      var note2 = TX(g, 60, 452, "On HotpotQA most of that 'reasoning' score was pure shortcut.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          op(ctx, ph(t, 0.02, 0.18));
          op(q, ph(t, 0.2, 0.34));
          op(cheat, ph(t, 0.38, 0.54));
          var f = ph(t, 0.58, 0.74);
          op(l1, f); op(v1, f); bar1.set(0.688 * f);
          op(note, ph(t, 0.76, 0.9));
          op(note2, ph(t, 0.86, 1.0));
        }
      };
    }
  );

  /* ---- Scene 2: compose bottom-up through bridge entities ---- */
  step(
    "Step 2: MuSiQue builds questions bottom-up - pairs of single-hop questions linked by a shared entity, from a pool where 5 strong models already fail.",
    "Step 2 of 6 — composition: bridge entities link the hops",
    function (g) {
      var pool = TX(g, 60, 122, "POOL: 21,020 single-hop questions where 5 strong QA models (RoBERTa x2 seeds, Longformer x2 seeds, UnifiedQA) all FAIL", { "font-size": 14, fill: C.sub });

      var q1 = S("g", {}, g);
      CARD(q1, 60, 150, 250, 92, C.teal);
      TX(q1, 74, 174, "Q1", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(q1, 74, 196, "In which country was the", { "font-size": 13.5, fill: C.ink });
      TX(q1, 74, 214, "drummer of the band born?", { "font-size": 13.5, fill: C.ink });
      TX(q1, 74, 234, "a1 = Germany", { "font-size": 14, "font-weight": 800, fill: C.orange });

      var q2 = S("g", {}, g);
      CARD(q2, 355, 150, 250, 92, C.teal);
      TX(q2, 369, 174, "Q2", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(q2, 369, 196, "What is the capital city", { "font-size": 13.5, fill: C.ink });
      TX(q2, 369, 214, "of Germany?", { "font-size": 13.5, fill: C.ink });
      TX(q2, 369, 234, "a2 = Berlin", { "font-size": 14, "font-weight": 800, fill: C.orange });

      var q3 = S("g", {}, g);
      CARD(q3, 650, 150, 250, 92, C.teal);
      TX(q3, 664, 174, "Q3", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(q3, 664, 196, "In which year did Berlin", { "font-size": 13.5, fill: C.ink });
      TX(q3, 664, 214, "host the Summer Olympics?", { "font-size": 13.5, fill: C.ink });
      TX(q3, 664, 234, "a3 = 1936", { "font-size": 14, "font-weight": 800, fill: C.orange });

      var e1 = S("g", {}, g);
      ARR(e1, 312, 196, 351, 196, C.orange, 3);
      TX(e1, 275, 264, "bridge: a1 in Q2", { "font-size": 12.5, fill: C.orange });
      var e2 = S("g", {}, g);
      ARR(e2, 607, 196, 646, 196, C.orange, 3);
      TX(e2, 566, 264, "bridge: a2 in Q3", { "font-size": 12.5, fill: C.orange });

      var chk = S("g", {}, g);
      CARD(chk, 60, 300, 840, 64, C.blue);
      TX(chk, 76, 324, "IDENTITY CHECKS (block false bridges)", { "font-size": 12, fill: C.blue });
      TX(chk, 76, 348, "same entity type + same first Wikipedia result + same Wikification - so 'Ford' the car never means 'Ford' the president.", { "font-size": 14, fill: C.ink });

      var n1 = TX(g, 60, 400, "Rules: a1 named in Q2, a2 absent from Q1, paragraphs differ. Humans later prune only 8% of pairs here (S7) -", { "font-size": 14.5, fill: C.sub });
      var n2 = TX(g, 60, 424, "so S2 does its job; the real filtering happens next. Sub-questions capped at 10 tokens; 6 DAG shapes; 24,814 questions.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          op(pool, ph(t, 0.02, 0.16));
          op(q1, ph(t, 0.14, 0.28));
          op(e1, ph(t, 0.3, 0.4));
          op(q2, ph(t, 0.34, 0.48));
          op(e2, ph(t, 0.5, 0.6));
          op(q3, ph(t, 0.54, 0.68));
          op(chk, ph(t, 0.7, 0.84));
          op(n1, ph(t, 0.84, 0.94));
          op(n2, ph(t, 0.9, 1.0));
        }
      };
    }
  );

  /* ---- Scene 3: the Disconnection Filter ---- */
  step(
    "Step 3: the Disconnection Filter enforces the MuSiQue condition with probe models - any pair a model can shortcut is deleted before humans see it.",
    "Step 3 of 6 — the Disconnection Filter: only necessary hops survive",
    function (g) {
      var eq = S("g", {}, g);
      CARD(eq, 60, 104, 840, 84, C.purple);
      TX(eq, 76, 128, "MuSiQue CONDITION (Eqn 2)", { "font-size": 12, fill: C.purple });
      TX(eq, 76, 152, "M(q_i with a_j masked ; 20-paragraph context)  !=  a_i     AND     M(q_i ; no context)  !=  a_i", { "font-size": 15.5, fill: C.ink });
      TX(eq, 76, 176, "a masked hop with full evidence must fail, and a context-free question must fail too", { "font-size": 13, fill: C.sub });

      var pr = S("g", {}, g);
      CARD(pr, 60, 204, 840, 60, C.blue);
      TX(pr, 76, 228, "PROBES", { "font-size": 12, fill: C.blue });
      TX(pr, 76, 250, "2 Longformer-Large per 5-fold split, gold paragraph + 9 BM25/Elasticsearch distractors, hand-tuned thresholds.", { "font-size": 14, fill: C.ink });

      var h = S("g", {}, g);
      TX(h, 60, 302, "HEAD must fail:", { "font-size": 14, fill: C.sub });
      var hb = BAR(h, 220, 288, 380, 16, C.teal); hb.set(0);
      var hv = TX(h, 614, 302, "mean answer F1 < 0.5   (74.5% of heads pass)", { "font-size": 13.5, fill: C.teal });

      var tl = S("g", {}, g);
      TX(tl, 60, 342, "TAIL must fail:", { "font-size": 14, fill: C.sub });
      var tb = BAR(tl, 220, 328, 380, 16, C.orange); tb.set(0);
      var tv = TX(tl, 614, 342, "F1 <= 0.25, or <= 0.75 w/ supp < 1.0", { "font-size": 13.5, fill: C.orange });

      var n1 = TX(g, 60, 400, "Only 26.5% of tails survive the first pass - most pairs still let a model answer hop 2 without hop 1.", { "font-size": 14.5, fill: C.sub });
      var n2 = TX(g, 60, 424, "Re-checking the final data keeps 79.0% of tails and 87.7% of heads - the condition holds end-to-end.", { "font-size": 14.5, fill: C.dim });
      var n3 = TX(g, 60, 448, "Thresholds tuned by eye: string-overlap gives 'President Barack Obama' 0.8 credit vs 'Barack Obama'.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          op(eq, ph(t, 0.02, 0.18));
          op(pr, ph(t, 0.2, 0.34));
          var f = ph(t, 0.38, 0.54); op(h, f); hb.set(0.745 * f);
          var f2 = ph(t, 0.5, 0.66); op(tl, f2); tb.set(0.265 * f2);
          op(n1, ph(t, 0.7, 0.82));
          op(n2, ph(t, 0.8, 0.9));
          op(n3, ph(t, 0.88, 1.0));
        }
      };
    }
  );

  /* ---- Scene 4: hard contexts and leakage-free splits ---- */
  step(
    "Step 4: each question gets 20 paragraphs - gold plus 18 positive distractors from other filtered questions - and splits are made sub-question-disjoint.",
    "Step 4 of 6 — contexts that hide the shortcut",
    function (g) {
      var title = TX(g, 60, 122, "CONTEXT = 20 PARAGRAPHS", { "font-size": 13, "font-weight": 800, fill: C.blue });
      var grid = S("g", {}, g);
      for (var r = 0; r < 4; r++) {
        for (var cix = 0; cix < 5; cix++) {
          var idx = r * 5 + cix;
          var gold = (idx === 2 || idx === 11);
          S("rect", { x: 60 + cix * 88, y: 140 + r * 52, width: 78, height: 42, rx: 6,
            fill: gold ? "#123f33" : "#131a22", stroke: gold ? C.teal : C.grey, "stroke-width": 1.5 }, grid);
          TX(grid, 74 + cix * 88, 166 + r * 52, gold ? "GOLD" : "distract", { "font-size": 11.5, fill: gold ? C.teal : C.dim });
        }
      }
      var leg = S("g", {}, g);
      TX(leg, 520, 160, "2 gold paragraphs (teal)", { "font-size": 14, fill: C.teal });
      TX(leg, 520, 186, "18 positive distractors (grey):", { "font-size": 14, fill: C.sub });
      TX(leg, 520, 208, "gold paragraphs of OTHER filtered", { "font-size": 13.5, fill: C.dim });
      TX(leg, 520, 228, "single-hop questions, with the", { "font-size": 13.5, fill: C.dim });
      TX(leg, 520, 248, "intermediate answers removed -", { "font-size": 13.5, fill: C.dim });
      TX(leg, 520, 268, "they match the style of real evidence.", { "font-size": 13.5, fill: C.dim });

      var sp = S("g", {}, g);
      CARD(sp, 60, 356, 840, 84, C.line);
      TX(sp, 76, 380, "SPLITS: greedy min-overlap, never random", { "font-size": 12.5, fill: C.blue });
      TX(sp, 76, 404, "Random splits leak sub-questions across train/test: with random splits the 1-Para artifact soars to 85.1 F1", { "font-size": 14.5, fill: C.ink });
      TX(sp, 76, 426, "and end-to-end EE hits 87.3 - the 'reasoning' was mostly memorized hops. Ablation Table 6.", { "font-size": 14.5, fill: C.sub });
      var n = TX(g, 60, 468, "With positive distractors, C-only support F1 drops to 34.6 (vs 77.7 with plain Wikipedia distractors).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          op(title, ph(t, 0.02, 0.12));
          op(grid, ph(t, 0.1, 0.42));
          op(leg, ph(t, 0.34, 0.52));
          op(sp, ph(t, 0.56, 0.74));
          op(n, ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 5: the human-machine gap triples ---- */
  step(
    "Step 5: on MuSiQue-Ans humans hit 78.0 answer-F1 while the best model reaches 49.8 - a ~28-point gap, triple HotpotQA's.",
    "Step 5 of 6 — results: a 28-point gap, growing with depth",
    function (g) {
      var rows = [
        { label: "Human", v: 78.0, col: C.teal, note: "78.0" },
        { label: "EX(SA) best model", v: 49.8, col: C.blue, note: "49.8" },
        { label: "EE end-to-end", v: 42.3, col: C.purple, note: "42.3" }
      ];
      var groups = [];
      for (var i = 0; i < rows.length; i++) {
        var grp = S("g", {}, g);
        TX(grp, 60, 150 + i * 62, rows[i].label, { "font-size": 15, fill: C.sub });
        var b = BAR(grp, 260, 136 + i * 62, 460, 18, rows[i].col); b.set(0);
        var v = TX(grp, 734, 150 + i * 62, rows[i].note + " An", { "font-size": 15, "font-weight": 800, fill: rows[i].col });
        groups.push({ g: grp, b: b, v: rows[i].v });
      }
      var gap = S("g", {}, g);
      CARD(gap, 260, 336, 460, 40, C.red);
      TX(gap, 276, 362, "gap ~28 pts  (vs ~10 HotpotQA, ~5 2Wiki)", { "font-size": 14.5, "font-weight": 800, fill: C.red });
      var hop = S("g", {}, g);
      TX(hop, 60, 416, "The gap GROWS with depth - EX(SA) answer-F1 by hop count:", { "font-size": 14.5, fill: C.sub });
      TX(hop, 60, 444, "2-hop 57.9   ->   3-hop 47.9   ->   4-hop 28.1      (EE stays stuck near 42%)", { "font-size": 15, "font-weight": 800, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            var f = ph(t, 0.04 + i * 0.14, 0.18 + i * 0.14);
            groups[i].g.setAttribute("opacity", f.toFixed(3));
            groups[i].b.set((groups[i].v / 100) * f);
          }
          op(gap, ph(t, 0.52, 0.68));
          var f2 = ph(t, 0.72, 0.9);
          op(hop, f2);
        }
      };
    }
  );

  /* ---- Scene 6: shortcuts collapse ---- */
  step(
    "Step 6: every shortcut score collapses on MuSiQue - DiRe 68.8 to 37.8, the 1-Para artifact 64.8 to 32.0, context-only support 92.0 to 50.0.",
    "Step 6 of 6 — shortcuts collapse; real chaining is the only way",
    function (g) {
      var rows = [
        { label: "DiRe cheatability", a: 68.8, from: "HotpotQA", b: 37.8 },
        { label: "1-Para artifact F1", a: 64.8, from: "HotpotQA", b: 32.0 },
        { label: "C-only support Sp", a: 92.0, from: "2Wiki", b: 50.0 }
      ];
      var groups = [];
      for (var i = 0; i < rows.length; i++) {
        var grp = S("g", {}, g);
        var y = 140 + i * 74;
        TX(grp, 60, y + 14, rows[i].label, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var ba = BAR(grp, 300, y, 300, 14, C.grey); ba.set(0);
        var va = TX(grp, 612, y + 13, rows[i].a.toFixed(1) + "  (" + rows[i].from + ")", { "font-size": 13, fill: C.dim });
        var bb = BAR(grp, 300, y + 22, 300, 14, C.teal); bb.set(0);
        var vb = TX(grp, 612, y + 35, rows[i].b.toFixed(1) + "  (MuSiQue)", { "font-size": 13, fill: C.teal });
        groups.push({ g: grp, ba: ba, bb: bb, a: rows[i].a, b: rows[i].b });
      }
      var n = S("g", {}, g);
      CARD(n, 60, 380, 840, 64, C.line);
      TX(n, 76, 404, "Ablation (Table 6): drop the Disconnection Filter and EE jumps 42.3 -> 60.6 F1;", { "font-size": 14.5, fill: C.ink });
      TX(n, 76, 428, "random splits and both EE (87.3) and 1-Para (85.1) soar - construction steps earn their place.", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            var f = ph(t, 0.04 + i * 0.16, 0.2 + i * 0.16);
            groups[i].g.setAttribute("opacity", f.toFixed(3));
            groups[i].ba.set((groups[i].a / 100) * f);
            groups[i].bb.set((groups[i].b / 100) * f);
          }
          op(n, ph(t, 0.66, 0.86));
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
    TX(svg, 40, 54, "Multihop questions that cannot be skipped", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Compose single-hop questions into 2-4 hop chains, filter every shortcut - the human gap triples to ~28 F1.", { "font-size": 17, fill: C.sub });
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