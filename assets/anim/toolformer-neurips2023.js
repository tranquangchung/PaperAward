/* assets/anim/toolformer-neurips2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove/longformer lineage).
 * Usage: <script src="assets/anim/toolformer-neurips2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  /* rounded chip with centered text; returns the chip rect */
  function chip(g, x, y, w, h, fill, stroke, label, lsize, lcol) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke || C.line }, g);
    TX(g, x + w / 2, y + h / 2 + (lsize || 14) * 0.36, label, {
      "font-size": lsize || 14, fill: lcol || C.ink, "text-anchor": "middle", "font-weight": 700
    });
    return r;
  }

  /* ================= scene 1 — a sealed box: the LM cannot reach outside ================= */
  step(
    "GPT-J 6.7B knows a lot but is sealed: it cannot compute exactly, fetch a law text, or check a date. Faced with an illustrative 'The name derives from “la tortuga”, the Spanish word for ___' it can only guess from weights: ASDiv 7.5, T-REx 31.9, Dateset 3.9.",
    "A sealed LM guesses: 7.5 on ASDiv math, 31.9 on T-REx facts, 3.9 on Dateset",
    function (g) {
      TX(g, 60, 126, "ONE MODEL, NO OUTSIDE WORLD", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      chip(g, 60, 140, 520, 42, "#121a24", C.line, "“la tortuga”, the Spanish word for ___", 17, C.ink);
      chip(g, 60, 208, 200, 40, "#16202b", C.blue, "GPT-J 6.7B weights", 15, C.ink);
      var guess = TX(g, 300, 234, "guess: memorized patterns only", { "font-size": 15, fill: C.red, "font-weight": 700 });
      arrow(g, 268, 228, 292, 228, C.red);
      TX(g, 620, 126, "TOOLS THAT COULD HELP — NOT CONNECTED", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var tools = ["QA (Atlas)", "WikiSearch", "Calculator", "Calendar", "MT (NLLB)"];
      var locked = [];
      for (var i = 0; i < 5; i++) {
        locked.push(chip(g, 620, 140 + i * 52, 280, 40, "#121a24", C.gray, tools[i] + "  · locked", 15, C.sub));
      }
      var note = TX(g, 60, 300, "no interface exists: the model cannot ask for a result", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 60, 328, "prompting a big model helps — 6.7B has no such skill", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "ASDiv, GPT-J (EM)" },
        { x: 480, c: C.red, label: "T-REx LAMA, GPT-J (EM)" },
        { x: 780, c: C.red, label: "Dateset temporal QA, GPT-J (EM)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          guess.setAttribute("opacity", e > 0.25 ? 1 : 0);
          for (i = 0; i < 5; i++) locked[i].setAttribute("opacity", e > 0.15 * (i + 1) ? 1 : 0.15);
          note.setAttribute("opacity", e > 0.5 ? 1 : 0);
          note2.setAttribute("opacity", e > 0.7 ? 1 : 0);
          ctr.set([e > 0.6 ? "7.5" : "—", e > 0.75 ? "31.9" : "—", e > 0.9 ? "3.9" : "—"]);
        }
      };
    });

  /* ================= scene 2 — steps 1-2: the model picks where and what ================= */
  step(
    "Step 1: a prompt P(x) asks the model where a call could help; positions with p_i above the threshold are kept. Step 2: at each kept position the model samples up to m candidate calls, API name and arguments included, each closed by </API>.",
    "Step 1–2 (illustrative example): score every position for emitting <API>, then sample candidate calls",
    function (g) {
      TX(g, 60, 122, "STEP 1: WHERE WOULD A CALL HELP?", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var toks = ["The", "name", "derives", "from", "“la", "tortuga”,", "the", "Spanish", "word", "for"];
      var xs = 60, i;
      for (i = 0; i < toks.length; i++) {
        var w = 14 + toks[i].length * 9;
        chip(g, xs, 136, w, 34, "#121a24", C.line, toks[i], 14, C.ink);
        xs += w + 6;
      }
      var kept = [chip(g, 300, 182, 150, 32, "#123528", C.teal, "p = 0.31 ✓ keep", 14, C.teal),
                  chip(g, 640, 182, 150, 32, "#2a1420", C.red, "p = 0.04 ✗ drop", 14, C.red)];
      TX(g, 60, 236, "p_i = p_M( <API> | P(x), x_1..i-1 )   — keep positions with p_i > τ_s", { "font-size": 15, fill: C.sub });
      TX(g, 60, 274, "STEP 2: SAMPLE UP TO m = 3 CANDIDATE CALLS PER POSITION", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var cands = [
        "<API>MT(\"tortuga\")</API>",
        "<API>MT(\"la tortuga\")</API>",
        "<API>QA(\"tortuga en español\")</API>"
      ];
      var cchips = [];
      for (i = 0; i < 3; i++) cchips.push(chip(g, 60 + i * 285, 288, 280, 40, "#16202b", C.blue, cands[i], 12, C.ink));
      var note = TX(g, 60, 360, "the model chooses the tool AND its input; wrong candidates die in the next step, not here", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "positions kept (p_i > τ_s)" },
        { x: 480, c: C.blue, label: "candidate calls sampled" },
        { x: 780, c: C.orange, label: "human labels used so far" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 2; i++) kept[i].setAttribute("opacity", e > 0.2 + i * 0.15 ? 1 : 0);
          for (i = 0; i < 3; i++) cchips[i].setAttribute("opacity", e > 0.45 + i * 0.12 ? 1 : 0);
          note.setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.4 ? "2" : "—", e > 0.75 ? "3" : "—", e > 0.9 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 3 — step 3: real tools execute the candidates ================= */
  step(
    "Step 3: every candidate goes to its real tool — Atlas QA on NQ, BM25 Wikipedia search, a four-operation calculator, a calendar, NLLB-600M translation — and comes back with a real result r.",
    "Step 3: execute every candidate with the real tool to obtain result r",
    function (g) {
      TX(g, 60, 126, "STEP 3: EXECUTE WITH THE REAL TOOL", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var cands = ["MT(\"tortuga\")", "MT(\"la tortuga\")", "QA(\"tortuga en español\")"];
      var res = ["→ turtle", "→ turtle", "→ tortuga = turtle"];
      var rows = [], i;
      for (i = 0; i < 3; i++) {
        var y = 150 + i * 74;
        rows.push(chip(g, 60, y, 220, 44, "#16202b", C.blue, cands[i], 14, C.ink));
        rows.push(chip(g, 400, y, 240, 44, "#121a24", C.line, ["NLLB MT 600M", "NLLB MT 600M", "Atlas QA (NQ)"][i], 15, C.sub));
        rows.push(chip(g, 760, y, 150, 44, "#123528", C.teal, res[i], 14, C.teal));
        arrow(g, 288, y + 22, 392, y + 22, C.gray);
        arrow(g, 648, y + 22, 752, y + 22, C.teal);
      }
      var note = TX(g, 60, 380, "results are plain text, so they can be spliced back into the sentence like any tokens", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "tools available" },
        { x: 480, c: C.blue, label: "candidates executed" },
        { x: 780, c: C.teal, label: "real results returned" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp(e * 3 - i, 0, 1);
            rows[i * 3].setAttribute("opacity", f > 0 ? 1 : 0);
            rows[i * 3 + 1].setAttribute("opacity", f > 0.3 ? 1 : 0);
            rows[i * 3 + 2].setAttribute("opacity", f > 0.6 ? 1 : 0);
          }
          note.setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.3 ? "5" : "—", e > 0.6 ? "3" : "—", e > 0.9 ? "3" : "—"]);
        }
      };
    });

  /* ================= scene 4 — steps 4-5: the loss filter says keep or discard ================= */
  step(
    "Steps 4–5: for each call compare the best loss without the result, L_i^-, against the loss with it, L_i^+, on the weighted next tokens. Keep only if the gain passes τ_f: +5.49 survives, −1.23 is discarded (real scores from the paper's example table).",
    "Step 4–5: keep a call only if L_i⁻ − L_i⁺ ≥ τ_f — the model grades its own tool use",
    function (g) {
      TX(g, 60, 122, "STEP 4: LOSS DIFFERENCE ON THE NEXT TOKENS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 60, 152, "L_i(z) = −Σ_j w_{j−i} · log p_M(x_j | z, x_1..j-1),   w_t ∝ max(0, 1 − 0.2·t)", { "font-size": 15, fill: C.sub });
      /* number line from -2 to 6 mapped to x 120..880 */
      var x0 = 120, x1 = 880, y0 = 250;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
      function px(v) { return x0 + (v + 2) / 8 * (x1 - x0); }
      var ticks = [-2, 0, 2, 4, 6], i;
      for (i = 0; i < 5; i++) {
        S("line", { x1: px(ticks[i]), y1: y0 - 6, x2: px(ticks[i]), y2: y0 + 6, stroke: C.gray, "stroke-width": 2 }, g);
        TX(g, px(ticks[i]), y0 + 26, String(ticks[i]), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var tau = S("line", { x1: px(0.5), y1: y0 - 14, x2: px(0.5), y2: y0 + 14, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, px(0.5), y0 - 22, "τ_f = 0.5", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var mA = dot(g, px(5.49), y0, 9, C.teal);
      var mB = dot(g, px(-1.23), y0, 9, C.red);
      var lA = TX(g, px(5.49), y0 - 24, "+5.49 KEEP", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var lB = TX(g, px(-1.23), y0 - 24, "−1.23 discard", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      chip(g, 120, 300, 340, 44, "#123528", C.teal, "e(c, r): call with real result", 15, C.teal);
      chip(g, 500, 300, 380, 44, "#121a24", C.line, "min( no call , bare call ) = L_i⁻", 15, C.sub);
      var note = TX(g, 60, 376, "the competitor is the best no-result insertion, so only real information clears the bar", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "filter threshold τ_f" },
        { x: 480, c: C.teal, label: "kept call (gain ≥ τ_f)" },
        { x: 780, c: C.red, label: "discarded call (gain < τ_f)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var a = clamp(e * 2, 0, 1), b = clamp(e * 2 - 0.6, 0, 1);
          mA.setAttribute("opacity", a); mB.setAttribute("opacity", b);
          lA.setAttribute("opacity", a > 0.9 ? 1 : 0); lB.setAttribute("opacity", b > 0.9 ? 1 : 0);
          note.setAttribute("opacity", e > 0.8 ? 1 : 0);
          ctr.set([e > 0.2 ? "0.5" : "—", e > 0.55 ? "5.49" : "—", e > 0.85 ? "−1.23" : "—"]);
        }
      };
    });

  /* ================= scene 5 — step 6: interleave and fine-tune ================= */
  step(
    "Step 6: surviving calls are inserted inline, giving x*, and GPT-J 6.7B is fine-tuned on the interleaved corpus with the ordinary next-token loss — batch 128, lr 1e-5, 10% warmup. One pass, zero labels, five tools merged.",
    "Step 6: one ordinary fine-tuning pass on x* installs tool use into the weights",
    function (g) {
      TX(g, 60, 126, "STEP 6: INTERLEAVE, THEN ONE FINE-TUNING PASS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 60, 158, "original text:", { "font-size": 15, fill: C.dim });
      chip(g, 60, 170, 840, 40, "#121a24", C.line, "The name derives from “la tortuga”, the Spanish word for ___", 15, C.ink);
      TX(g, 60, 246, "interleaved training text x*:", { "font-size": 15, fill: C.dim });
      chip(g, 60, 258, 470, 40, "#121a24", C.line, "The name derives from “la tortuga”,", 15, C.ink);
      var ins = chip(g, 538, 258, 362, 40, "#123528", C.teal, "for <API> MT(\"tortuga\") → turtle </API>", 14, C.teal);
      var box = chip(g, 60, 330, 560, 46, "#16202b", C.blue, "fine-tune GPT-J 6.7B on corpus C* of x*", 16, C.ink);
      TX(g, 60, 404, "LM loss • batch 128 • lr 1e-5 • warmup 10% — nothing else changes", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "fine-tuning passes" },
        { x: 480, c: C.teal, label: "human-annotated examples" },
        { x: 780, c: C.blue, label: "tools merged into one corpus" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ins.setAttribute("opacity", e > 0.3 ? 1 : 0);
          box.setAttribute("opacity", e > 0.55 ? 1 : 0);
          ctr.set([e > 0.7 ? "1" : "—", e > 0.8 ? "0" : "—", e > 0.9 ? "5" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline results ================= */
  step(
    "Headline: with self-taught calls, GPT-J jumps from 7.5 to 40.4 on ASDiv, 31.9 to 53.5 on T-REx and 3.9 to 27.3 on Dateset. Switch calls off at test time and it falls back to 34.9 / 14.8 — and 98.1% of LAMA calls use the QA tool.",
    "Self-taught tool use: ASDiv 7.5→40.4, T-REx 31.9→53.5, Dateset 3.9→27.3 on GPT-J 6.7B",
    function (g) {
      TX(g, 60, 122, "GPT-J 6.7B: WITHOUT CALLS vs WITH TOOLFORMER CALLS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var names = ["ASDiv", "T-REx", "Dateset"];
      var base = ["7.5", "31.9", "3.9"], top = ["40.4", "53.5", "27.3"];
      var bb = [], tb = [], bv = [], tv = [], i;
      var scaleY = 210 / 60, bx = 90, ybase = 380;
      for (i = 0; i < 3; i++) {
        var x = bx + i * 160;
        bb.push(S("rect", { x: x, y: ybase, width: 52, height: 0, fill: C.gray, rx: 4 }, g));
        tb.push(S("rect", { x: x + 60, y: ybase, width: 52, height: 0, fill: C.teal, rx: 4 }, g));
        bv.push(TX(g, x + 26, ybase - parseFloat(base[i]) * scaleY - 8, base[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 }));
        tv.push(TX(g, x + 86, ybase - parseFloat(top[i]) * scaleY - 8, top[i], { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 }));
        TX(g, x + 56, 404, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: ybase, x2: 560, y2: ybase, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 600, 140, "CALLS OFF AT TEST TIME", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var off1 = chip(g, 600, 156, 300, 40, "#2a1420", C.red, "T-REx  53.5 → 34.9", 15, C.ink);
      var off2 = chip(g, 600, 208, 300, 40, "#2a1420", C.red, "ASDiv  40.4 → 14.8", 15, C.ink);
      TX(g, 600, 286, "AND THE MODEL PICKS THE RIGHT TOOL", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var use = chip(g, 600, 302, 300, 40, "#123528", C.teal, "98.1% of LAMA calls: QA", 15, C.teal);
      var use2 = chip(g, 600, 354, 300, 40, "#123528", C.teal, "97.9% of math calls: calc", 15, C.teal);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ASDiv with Toolformer" },
        { x: 480, c: C.teal, label: "T-REx with Toolformer" },
        { x: 780, c: C.blue, label: "LAMA calls using QA tool" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp(e * 2.4 - i * 0.5, 0, 1);
            var h1 = parseFloat(base[i]) * scaleY * f, h2 = parseFloat(top[i]) * scaleY * f;
            bb[i].setAttribute("height", h1); bb[i].setAttribute("y", ybase - h1);
            tb[i].setAttribute("height", h2); tb[i].setAttribute("y", ybase - h2);
            bv[i].setAttribute("opacity", f > 0.9 ? 1 : 0); tv[i].setAttribute("opacity", f > 0.9 ? 1 : 0);
          }
          off1.setAttribute("opacity", e > 0.5 ? 1 : 0);
          off2.setAttribute("opacity", e > 0.62 ? 1 : 0);
          use.setAttribute("opacity", e > 0.74 ? 1 : 0);
          use2.setAttribute("opacity", e > 0.86 ? 1 : 0);
          ctr.set([e > 0.5 ? "40.4" : "—", e > 0.65 ? "53.5" : "—", e > 0.85 ? "98.1%" : "—"]);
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
    TX(svg, 40, 54, "TOOLFORMER: LANGUAGE MODELS TEACH THEMSELVES TO USE TOOLS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Self-supervised loop: propose calls, run real tools, keep calls that cut the model's own loss", { "font-size": 16, fill: C.sub });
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