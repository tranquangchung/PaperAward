/* roleplay-naacl2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/roleplay-naacl2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - zero-shot fails, in-role ChatGPT succeeds ============ */
  step("Same question, same ChatGPT: plain zero-shot adds feet to inches; the math-teacher persona converts units and gets it right.",
        "Figure 1 · Table 2", function (g) {
      S("rect", { x: 40, y: 110, width: 420, height: 300, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 138, "ZERO-SHOT", { "font-size": 13, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 60, 166, "Xavier was 4 feet tall and grew 3 inches.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 186, "Cole was 50 inches tall and grew 2 inches.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 206, "What is the difference between their heights?", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 226, width: 380, height: 96, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 76, 252, "4 ft + 3 in = 7 in ... Cole: 50 + 2 = 52 in", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 76, 274, "52 − 7 = 45 inches", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 76, 302, "feet treated as inches — wrong", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 340, width: 120, height: 40, rx: 8, fill: C.red, "fill-opacity": 0.15, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 120, 366, "✗ wrong", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 500, y: 110, width: 420, height: 300, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 138, "ROLE-PLAY (math teacher)", { "font-size": 13, "font-weight": 800, fill: C.teal, opacity: 0 });
      S("rect", { x: 520, y: 152, width: 380, height: 62, rx: 8, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 536, 174, "User: You are an excellent math teacher and", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 536, 192, "always teach students correctly. I am your student.", { "font-size": 12, fill: C.ink, opacity: 0 });
      S("rect", { x: 520, y: 226, width: 380, height: 96, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 536, 252, "1 foot = 12 in → Xavier: 48 + 3 = 51 in", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 536, 274, "Cole: 50 + 2 = 52 in → 52 − 51 = 1 inch", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 536, 302, "step-by-step reasoning inside the persona", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 340, width: 120, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 580, 366, "✓ correct", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Same trick lifts AQuA 53.5 → 63.8 and Last Letter 23.8 → 84.2 with ChatGPT (Table 2).", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the two-stage framework ============ */
  step("Stage 1 builds one role-play prompt per task; Stage 2 replays it as fixed history and answers each question with a single API call.",
        "Figure 2 · Section 3", function (g) {
      S("rect", { x: 40, y: 116, width: 420, height: 290, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 60, 144, "STAGE 1 · PROMPT CONSTRUCTION", { "font-size": 13, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 60, 166, "once per task", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 184, width: 380, height: 66, rx: 8, fill: C.orange, "fill-opacity": 0.1, stroke: C.orange, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 76, 210, "User: [Role-Setting Prompt]", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 76, 232, "assigns a task-advantaged role", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 262, width: 380, height: 66, rx: 8, fill: C.orange, "fill-opacity": 0.1, stroke: C.orange, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 76, 288, "Assistant: [Role-Feedback Prompt]", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 76, 310, "sampled acceptances → keep the best one", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 116, width: 420, height: 290, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 520, 144, "STAGE 2 · QUESTION ANSWERING", { "font-size": 13, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 520, 166, "per question", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 184, width: 380, height: 112, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 536, 210, "User: [Role-Setting Prompt]", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 536, 232, "Assistant: [Role-Feedback Prompt]", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 536, 254, "User: [Question]", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 536, 278, "fixed prefix replayed as history", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 308, width: 380, height: 66, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 536, 334, "Assistant: [Answer]", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 536, 356, "in-character, step by step", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var aw = [], arrow = arrowFn(aw);
      arrow(464, 260, 496, 260, C.orange, g);
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Pinning the first round means answering costs ONE API call per question — no multi-turn sampling at inference.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - stage 1: build the immersion ============ */
  step("Three moves build the task prompt: a role-setting design, sampled acceptances, and one pinned winner — immersion, not length, drives the gain.",
        "Section 3.1 · Tables 1, 5, 12", function (g) {
      var rows = [
        ["1", "Design the role-setting prompt", "“From now on, you are an excellent math teacher and always teach your students math problems correctly. I am one of your students.”", C.orange],
        ["2", "Sample role-feedback prompts", "The model acknowledges the role, e.g. “That’s great to hear! As your math teacher, I’ll do my best to explain math concepts correctly…”", C.blue],
        ["3", "Fix the most immersive reply", "One reply is pinned for all questions of the task; all six arithmetic datasets share this math-teacher prompt pair.", C.teal]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 116 + i * 100;
        S("rect", { x: 40, y: y, width: 880, height: 86, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        S("circle", { cx: 78, cy: y + 43, r: 17, fill: rows[i][3], "fill-opacity": 0.15, stroke: rows[i][3], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, 78, y + 49, rows[i][0], { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: rows[i][3], opacity: 0 });
        TX(g, 112, y + 32, rows[i][1], { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
        TX(g, 112, y + 58, rows[i][2], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        TX(g, 112, y + 76, "", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 40, y: 424, width: 880, height: 62, rx: 8, fill: C.red, "fill-opacity": 0.1, stroke: C.red, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 448, "Immersion, not length: a 473-char generic reply scores 72.4 on Letter vs 84.2 for the 214-char immersive one.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 470, "Pick an advantaged role: math teacher 63.8 vs math rookie 45.3 on AQuA; disadvantaged roles fall below zero-shot.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - implicit CoT trigger ============ */
  step("Where CoT never appears, role-play unlocks it like “think step by step”; where CoT already happens, only role-play keeps improving.",
        "Table 2 · Table 3 · Appendix B.1", function (g) {
      S("rect", { x: 40, y: 116, width: 430, height: 280, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "CoT NEVER appears zero-shot", { "font-size": 13, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 60, 166, "Last Letter · Coin Flip · Tracking Objects", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 200, "Both methods trigger CoT from scratch:", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 60, 230, "Letter:  23.8 zero-shot → 53.2 (ZS-CoT)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 252, "Letter:  → 84.2 (Role-Play)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 60, 282, "In-character, ChatGPT enumerates every", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 60, 300, "letter one by one and concatenates correctly,", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 60, 318, "while zero-shot CoT drops letters (Table 3).", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 116, width: 430, height: 280, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 144, "CoT ALREADY happens zero-shot", { "font-size": 13, "font-weight": 800, fill: C.blue, opacity: 0 });
      TX(g, 510, 166, "arithmetic · commonsense · Date", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 510, 200, "“Let’s think step by step” adds nothing…", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 510, 230, "AQuA:  53.5 zero-shot · 53.9 ZS-CoT", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 510, 260, "…but the persona still helps:", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 510, 290, "AQuA:  → 63.8 (Role-Play)", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 510, 320, "role immersion reinforces and improves", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 510, 338, "the step-by-step process it already uses", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 424, width: 880, height: 62, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 448, "Role-play prompting = an implicit CoT trigger that generates a MORE effective chain of thought.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 470, "It outperforms Zero-Shot-CoT on 9 of 12 datasets and Few-Shot-CoT on 6 of 12 — while staying fully zero-shot.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline results ============ */
  step("The biggest gains land where reasoning is hardest: Last Letter +60.4 points, Object +29.0, SVAMP +8.5, AQuA +10.3.",
        "Table 2 · ChatGPT, temperature 0", function (g) {
      var data = [["Letter", 23.8, 84.2], ["Object", 38.7, 67.7], ["SVAMP", 75.3, 83.8], ["AQuA", 53.5, 63.8]];
      TX(g, 60, 130, "Zero-shot vs Role-Play accuracy (%)", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 });
      var base = 420, scale = 3.1;
      for (var i = 0; i < 4; i++) {
        var cx = 110 + i * 140;
        var h0 = data[i][1] * scale, h1 = data[i][2] * scale;
        S("rect", { x: cx - 42, y: base - h0, width: 38, height: h0, rx: 4, fill: C.grey, opacity: 0 }, g);
        S("rect", { x: cx + 4, y: base - h1, width: 38, height: h1, rx: 4, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, cx - 23, base - h0 - 8, String(data[i][1]), { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, cx + 23, base - h1 - 8, String(data[i][2]), { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        TX(g, cx, 442, data[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      S("line", { x1: 50, y1: 420, x2: 600, y2: 420, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("rect", { x: 630, y: 116, width: 290, height: 84, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 650, 146, "10 / 12", { "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 650, 172, "datasets beaten vs zero-shot", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 630, y: 212, width: 290, height: 84, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 650, 242, "9 / 12", { "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 650, 268, "beaten vs Zero-Shot-CoT", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 630, y: 308, width: 290, height: 84, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 650, 338, "6 / 12", { "font-size": 24, "font-weight": 800, fill: C.blue, opacity: 0 });
      TX(g, 650, 364, "datasets beaten vs Few-Shot-CoT", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 480, 478, "Gains transfer to Llama 2-Chat 7B–70B and Vicuna-33B (Tables 6, 13) and survive self-consistency (Table 9).", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Better Zero-Shot Reasoning with Role-Play Prompting", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Aobo Kong, Shiwan Zhao, Hao Chen, et al. · Nankai University / Lenovo Research · NAACL 2024", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();