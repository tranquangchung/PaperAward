/* llm-judge-survey-emnlp2025 — animated explainer for
 * "From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge".
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/llm-judge-survey-emnlp2025.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fade(node, t0, t1, t) { node.setAttribute("opacity", ease(clamp((t - t0) / (t1 - t0), 0, 1))); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1 — from generation to judgment ---------- */
  step("Humans grade open-ended answers but it is slow and costly \u2014 so we hand the red pen to an LLM.",
    "LLM-as-a-judge \u00b7 Li et al., EMNLP 2025 \u00b7 the first systematic survey of the field",
    function (g) {
      TX(g, 60, 130, "THE OLD WAY", { "font-size": 14, "font-weight": 700, fill: C.dim });
      S("rect", { x: 60, y: 144, width: 250, height: 88, rx: 10, fill: "#1a222c", stroke: C.grey }, g);
      TX(g, 84, 178, "Human raters", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 84, 204, "gold standard \u00b7 slow \u00b7 costly", { "font-size": 14, fill: C.sub });
      TX(g, 60, 292, "THE NEW WAY", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var cand = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 306, width: 150, height: 52, rx: 8, fill: "#171c23", stroke: C.blue }, cand);
      TX(cand, 78, 338, "answer C\u2081", { "font-size": 16, fill: C.ink });
      var cand2 = S("rect", { x: 60, y: 366, width: 150, height: 52, rx: 8, fill: "#171c23", stroke: C.blue }, g);
      TX(g, 78, 398, "answer C\u2082", { "font-size": 16, fill: C.ink });
      var arrow1 = S("line", { x1: 216, y1: 360, x2: 300, y2: 360, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)", opacity: 0 }, g);
      var judge = S("g", { opacity: 0 }, g);
      S("rect", { x: 306, y: 306, width: 220, height: 112, rx: 12, fill: "#12241f", stroke: C.teal }, judge);
      TX(judge, 330, 344, "LLM judge", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(judge, 330, 372, "prompted or tuned", { "font-size": 14, fill: C.sub });
      TX(judge, 330, 396, "reads answers, not vibes", { "font-size": 14, fill: C.sub });
      var arrow2 = S("line", { x1: 530, y1: 360, x2: 614, y2: 360, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)", opacity: 0 }, g);
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 306, width: 280, height: 112, rx: 12, fill: "#1a222c", stroke: C.purple }, out);
      TX(out, 646, 344, "judgment R", { "font-size": 20, "font-weight": 800, fill: C.purple });
      TX(out, 646, 374, "R = J(C\u2081, \u2026, C\u2099)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(out, 646, 400, "score \u00b7 ranking \u00b7 selection", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 434, width: 840, height: 44, rx: 8, fill: "#171c23", stroke: C.line }, note);
      TX(note, 84, 462, "Same models that generate text now grade it \u2014 cheap, fast, and full of subtle biases.", { "font-size": 16, fill: C.orange });
      return {
        update: function (t) {
          fade(cand, 0.05, 0.25, t);
          fade(arrow1, 0.25, 0.4, t);
          fade(judge, 0.35, 0.55, t);
          fade(arrow2, 0.55, 0.7, t);
          fade(out, 0.65, 0.85, t);
          fade(note, 0.85, 1, t);
          cand2.setAttribute("opacity", ease(clamp((t - 0.1) / 0.2, 0, 1)));
        }
      };
    });

  /* ---------- scene 2 — three input formats ---------- */
  step("How many candidates does the judge see at once? One, two, or many \u2014 point-wise, pair-wise, list-wise.",
    "input formats \u00b7 Section 2 \u00b7 n = number of candidates in the prompt",
    function (g) {
      function panel(x0, title, sub, color, chips) {
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0, y: 130, width: 260, height: 250, rx: 12, fill: "#151b22", stroke: color }, pg);
        TX(pg, x0 + 20, 164, title, { "font-size": 18, "font-weight": 800, fill: color });
        TX(pg, x0 + 20, 188, sub, { "font-size": 13, fill: C.dim });
        for (var i = 0; i < chips.length; i++) {
          var cx = x0 + 20 + (i % 3) * 76, cy = 206 + Math.floor(i / 3) * 46;
          S("rect", { x: cx, y: cy, width: 66, height: 36, rx: 7, fill: "#1a222c", stroke: C.grey }, pg);
          TX(pg, cx + 33, cy + 23, chips[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        }
        S("line", { x1: x0 + 130, y1: 316, x2: x0 + 130, y2: 344, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, pg);
        return pg;
      }
      var p1 = panel(60, "point-wise", "n = 1 \u00b7 grade one answer", C.blue, ["C\u2081"]);
      var p2 = panel(350, "pair-wise", "n = 2 \u00b7 pick the better", C.teal, ["C\u2081", "C\u2082"]);
      var p3 = panel(640, "list-wise", "n > 2 \u00b7 rank them all", C.orange, ["C\u2081", "C\u2082", "C\u2083", "C\u2084"]);
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 412, width: 840, height: 52, rx: 10, fill: "#231820", stroke: C.red }, warn);
      TX(warn, 84, 444, "\u26a0 more candidates in one prompt \u2192 more room for position bias", { "font-size": 16, fill: C.red });
      return {
        update: function (t) {
          fade(p1, 0.05, 0.25, t);
          fade(p2, 0.25, 0.45, t);
          fade(p3, 0.45, 0.65, t);
          fade(warn, 0.7, 0.9, t);
        }
      };
    });

  /* ---------- scene 3 — three output formats ---------- */
  step("What comes back? A score per answer, a full ranking, or a chosen winner set \u2014 the judge's output contract.",
    "output formats \u00b7 score {C: S} \u00b7 ranking \u227b \u00b7 selection \u00b7 toy scores for illustration",
    function (g) {
      function card(x0, title, color) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0, y: 130, width: 260, height: 240, rx: 12, fill: "#151b22", stroke: color }, cg);
        TX(cg, x0 + 20, 164, title, { "font-size": 18, "font-weight": 800, fill: color });
        return cg;
      }
      var sc = card(60, "score", C.blue);
      var s1 = TX(sc, 80, 214, "C\u2081 : 8 / 10", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var s2 = TX(sc, 80, 248, "C\u2082 : 6 / 10", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(sc, 80, 300, "R = {C\u2081:S\u2081, \u2026, C\u2099:S\u2099}", { "font-size": 16, fill: C.sub });
      TX(sc, 80, 330, "needs anchored rubrics", { "font-size": 13, fill: C.dim });
      var rk = card(350, "ranking", C.teal);
      var r1 = TX(rk, 370, 220, "C\u2081 \u227b C\u2082 \u227b C\u2083", { "font-size": 24, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(rk, 370, 262, "best \u2192 worst, one context", { "font-size": 14, fill: C.sub });
      TX(rk, 370, 300, "R = {C\u1d62 \u227b \u22ef \u227b C\u2c7c}", { "font-size": 16, fill: C.sub });
      TX(rk, 370, 330, "no cross-call scale drift", { "font-size": 13, fill: C.dim });
      var sl = card(640, "selection", C.purple);
      var w1 = TX(sl, 660, 220, "{C\u2081, C\u2083} \u227b {C\u2082, C\u2084}", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(sl, 660, 262, "winners vs the rest", { "font-size": 14, fill: C.sub });
      TX(sl, 660, 300, "reranking \u00b7 tournaments", { "font-size": 14, fill: C.sub });
      TX(sl, 660, 330, "Self-RAG style filtering", { "font-size": 13, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 408, width: 840, height: 56, rx: 10, fill: "#171c23", stroke: C.line }, note);
      TX(note, 84, 432, "Scores judge in isolation \u2014 simple but drifting.", { "font-size": 15, fill: C.sub });
      TX(note, 84, 454, "Rankings and selections compare inside one prompt \u2014 stable, but position-sensitive.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade(sc, 0.05, 0.2, t);
          fade(rk, 0.25, 0.4, t);
          fade(sl, 0.45, 0.6, t);
          s1.setAttribute("opacity", ease(clamp((t - 0.12) / 0.12, 0, 1)));
          s2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.12, 0, 1)));
          r1.setAttribute("opacity", ease(clamp((t - 0.32) / 0.15, 0, 1)));
          w1.setAttribute("opacity", ease(clamp((t - 0.52) / 0.15, 0, 1)));
          fade(note, 0.68, 0.9, t);
        }
      };
    });

  /* ---------- scene 4 — what to judge: attributes ---------- */
  step("Judging isn't one number: a judge can score helpfulness, safety, correctness, logic \u2014 and weight each differently.",
    "judging attributes \u00b7 Section 3 \u00b7 what the evaluation actually measures",
    function (g) {
      var attrs = [
        ["Helpfulness", C.teal], ["Safety", C.red], ["Correctness", C.blue],
        ["Logic", C.purple], ["Relevance", C.orange], ["Fluency", C.sub]
      ];
      var chips = [];
      for (var i = 0; i < attrs.length; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var x0 = 60 + col * 290, y0 = 140 + row * 86;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0, y: y0, width: 268, height: 68, rx: 10, fill: "#151b22", stroke: attrs[i][1] }, cg);
        TX(cg, x0 + 20, y0 + 30, attrs[i][0], { "font-size": 18, "font-weight": 800, fill: attrs[i][1] });
        TX(cg, x0 + 20, y0 + 54, "asked for in the prompt, scored per answer", { "font-size": 12, fill: C.dim });
        chips.push(cg);
      }
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 840, height: 110, rx: 12, fill: "#1a222c", stroke: C.line }, note);
      TX(note, 84, 364, "Same judge, different weights, different conclusions:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(note, 84, 392, "a safety-first judge rejects; a helpfulness-first judge passes.", { "font-size": 15, fill: C.sub });
      TX(note, 84, 418, "Attributes make the rubric explicit instead of a vague \"overall quality\" score.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) fade(chips[i], 0.05 + i * 0.09, 0.18 + i * 0.09, t);
          fade(note, 0.72, 0.92, t);
        }
      };
    });

  /* ---------- scene 5 — building a judge: tuning vs prompting ---------- */
  step("Two ways to build a judge: tune the model on judgments, or prompt it \u2014 with rubrics, swap checks, or agent debate.",
    "judging methods \u00b7 Section 4 \u00b7 tuning vs prompting",
    function (g) {
      TX(g, 60, 132, "TUNING", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var tun = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 146, width: 400, height: 130, rx: 12, fill: "#12241f", stroke: C.teal }, tun);
      TX(tun, 84, 180, "fine-tune the judge", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(tun, 84, 208, "SFT on judgment data (CritiqueLLM style)", { "font-size": 14, fill: C.sub });
      TX(tun, 84, 232, "preference learning on human choices (DPO style)", { "font-size": 14, fill: C.sub });
      TX(tun, 84, 256, "meta-rewarding: the judge grades its own grader", { "font-size": 14, fill: C.sub });
      TX(g, 60, 312, "PROMPTING", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var pro = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 326, width: 400, height: 130, rx: 12, fill: "#152232", stroke: C.blue }, pro);
      TX(pro, 84, 360, "prompt engineering", { "font-size": 19, "font-weight": 800, fill: C.blue });
      TX(pro, 84, 384, "rubric bands: 0\u201325 poor, 25\u201350 fair,", { "font-size": 13, fill: C.sub });
      TX(pro, 84, 404, "50\u201375 good, 75\u2013100 excellent", { "font-size": 13, fill: C.sub });
      TX(pro, 84, 428, "swap positions, re-judge, keep the stable verdict", { "font-size": 14, fill: C.sub });
      TX(pro, 84, 448, "multi-agent debate before a verdict", { "font-size": 14, fill: C.sub });
      var side = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 146, width: 400, height: 310, rx: 12, fill: "#171c23", stroke: C.line }, side);
      TX(side, 524, 180, "MT-Bench recipe", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var b1 = TX(side, 524, 216, "1. ask for score 1\u201310 + reasons", { "font-size": 15, fill: C.sub });
      var b2 = TX(side, 524, 246, "2. swap A and B, re-run", { "font-size": 15, fill: C.sub });
      var b3 = TX(side, 524, 276, "3. same winner? keep verdict", { "font-size": 15, fill: C.sub });
      var b4 = TX(side, 524, 306, "4. flipped? call it a TIE", { "font-size": 15, fill: C.orange });
      TX(side, 524, 346, "Reference-guided grading can check", { "font-size": 14, fill: C.dim });
      TX(side, 524, 370, "math/physics answers against a solution.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade(tun, 0.05, 0.22, t);
          fade(pro, 0.25, 0.42, t);
          fade(side, 0.45, 0.6, t);
          fade(b1, 0.55, 0.62, t); fade(b2, 0.62, 0.69, t);
          fade(b3, 0.69, 0.76, t); fade(b4, 0.76, 0.85, t);
        }
      };
    });

  /* ---------- scene 6 — headline: biases and the fix protocol ---------- */
  step("Judges drift: longer, more confident, differently-ordered answers win. Swap, anchor, and verify \u2014 or don't trust the gavel.",
    "the survey's message \u00b7 biases \u00b7 mitigations \u00b7 benchmarks: agreement, position, separability",
    function (g) {
      TX(g, 60, 130, "BIASES THE SURVEY NAMES", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var biases = ["position: first answer wins", "length: longer beats better", "self-preference: likes its own style", "authority + format polish"];
      var bl = [];
      for (var i = 0; i < biases.length; i++) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: 144 + i * 44, width: 400, height: 36, rx: 8, fill: "#231820", stroke: C.red }, bg);
        TX(bg, 80, 168 + i * 44, "\u26a0 " + biases[i], { "font-size": 15, fill: C.ink });
        bl.push(bg);
      }
      TX(g, 520, 130, "MITIGATIONS FROM THE PAPERS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var fix = ["swap positions \u2192 keep stable verdicts", "explicit rubric bands in the prompt", "multi-agent debate / meta-rewarding", "human\u2013LLM co-judgement on hard cases"];
      var fl = [];
      for (var j = 0; j < fix.length; j++) {
        var fg = S("g", { opacity: 0 }, g);
        S("rect", { x: 520, y: 144 + j * 44, width: 380, height: 36, rx: 8, fill: "#12241f", stroke: C.teal }, fg);
        TX(fg, 540, 168 + j * 44, "\u2714 " + fix[j], { "font-size": 15, fill: C.ink });
        fl.push(fg);
      }
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 348, width: 840, height: 110, rx: 12, fill: "#1a222c", stroke: C.purple }, head);
      TX(head, 84, 382, "Scoreboard: judge\u2013human agreement (\u03ba), position consistency, separability.", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(head, 84, 410, "851 citations in one year \u2014 and the survey's open problems are still open.", { "font-size": 15, fill: C.sub });
      TX(head, 84, 436, "LLM-as-a-judge: powerful gavel, needs a rulebook.", { "font-size": 15, fill: C.purple });
      return {
        update: function (t) {
          for (var i = 0; i < bl.length; i++) fade(bl[i], 0.05 + i * 0.08, 0.16 + i * 0.08, t);
          for (var j = 0; j < fl.length; j++) fade(fl[j], 0.4 + j * 0.08, 0.5 + j * 0.08, t);
          fade(head, 0.78, 0.95, t);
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "When LLMs grade LLMs", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LLM-as-a-judge: one model, a prompt, and the gavel \u2014 formats, methods, biases, and fixes.", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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