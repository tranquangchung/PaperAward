/* mmvet-icml2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fedrep-icml2021.js.
 * Usage: <script src="assets/anim/mmvet-icml2024.js"></script>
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

  /* ============ scene 1 - single-capability benchmarks miss the point ============ */
  step("Step 1 - The gap MM-Vet fills (Figure 1). Classic benchmarks each test one or two capabilities: VQA v2 asks 'Is the boy happy?' (recognition only), COCO captioning adds language generation, TextVQA adds OCR. Real tasks don't come that way: 'What will the girl on the right write on the board?' needs recognition, spatial awareness, OCR and math at once. MM-Vet defines six core capabilities and builds questions that integrate them.",
    "1/6 old tests one skill; MM-Vet tests the INTEGRATION of six",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var old = [
        { x: 60, name: "VQA v2", q: "\u201cIs the boy happy?\u201d", caps: ["Rec"], col: C.grey },
        { x: 250, name: "COCO caption", q: "GT: the man at bat readies", q2: "to swing at the pitch\u2026", caps: ["Rec", "Gen"], col: C.grey },
        { x: 440, name: "TextVQA", q: "\u201cLargest denomination?\u201d", caps: ["Rec", "OCR"], col: C.grey }
      ];
      a.push(TX(g, 60, 120, "classic VL benchmarks: one or two capabilities", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < old.length; i++) {
        var o = old[i];
        a.push(S("rect", { x: o.x, y: 134, width: 170, height: 150, rx: 10, fill: "rgba(61,73,86,0.25)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, o.x + 85, 160, o.name, { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, o.x + 85, o.q2 ? 184 : 190, o.q, { "font-size": o.q2 ? 11.5 : 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (o.q2) a.push(TX(g, o.x + 85, 202, o.q2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        for (var j = 0; j < o.caps.length; j++) {
          a.push(S("rect", { x: o.x + 30 + j * 58, y: 236, width: 52, height: 24, rx: 12, fill: "none", stroke: C.sub, "stroke-width": 1.2, opacity: 0 }, g));
          a.push(TX(g, o.x + 56 + j * 58, 252, o.caps[j], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        }
      }
      /* MM-Vet card */
      a.push(S("rect", { x: 650, y: 118, width: 250, height: 182, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 775, 144, "MM-Vet (Ours)", { "font-size": 14.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 775, 172, "\u201cWhat will the girl on the right", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 775, 190, "write on the board?\u201d  GT: 14", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var mcaps = ["Rec", "Spat", "OCR", "Math"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 668 + (i % 2) * 112, y: 210 + Math.floor(i / 2) * 34, width: 96, height: 26, rx: 13, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 716 + (i % 2) * 112, 228 + Math.floor(i / 2) * 34, mcaps[i], { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      arrow(628, 208, 646, 208, C.teal, g);
      /* bottom takeaway */
      a.push(S("rect", { x: 100, y: 330, width: 760, height: 88, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 362, "insight: generalist ability = mastering + integrating core capabilities", { "font-size": 15.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 392, "MM-Vet: 6 core capabilities \u2192 16 integrated tasks, 200 images, 218 questions", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 2 - six capabilities, real proportions (Figure 2a) ============ */
  step("Step 2 - The taxonomy, with real proportions (Figure 2a). Recognition appears in 68.8% of samples, OCR in 44.0, knowledge in 38.5, language generation in 36.7, spatial awareness in 34.4, math in 11.9. The bars sum to more than 100% because most samples need several capabilities at once. Panel (b) splits the same 218 samples into 16 capability integrations; the biggest, recognition + knowledge + generation, covers 28.4% — that's the 'explain the meme' family of questions.",
    "2/6 six core capabilities; most samples need 2+ of them",
    function (g) {
      var a = [], i;
      var rows = [
        { l: "Rec  (recognition)", v: 68.8, c: C.teal },
        { l: "OCR", v: 44.0, c: C.blue },
        { l: "Know (knowledge)", v: 38.5, c: C.purple },
        { l: "Gen  (lang. generation)", v: 36.7, c: C.orange },
        { l: "Spat (spatial awareness)", v: 34.4, c: C.red },
        { l: "Math", v: 11.9, c: C.grey }
      ];
      var x0 = 330, wmax = 430, y = 120;
      a.push(TX(g, x0, 104, "share of the 218 samples needing each capability (Figure 2a, %)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], yy = y + i * 46;
        a.push(TX(g, 60, yy + 16, r.l, { "font-size": 14, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: x0, y: yy, width: wmax * r.v / 80, height: 22, rx: 3, fill: r.c, opacity: 0 }, g));
        a.push(TX(g, x0 + wmax * r.v / 80 + 10, yy + 16, String(r.v), { "font-size": 14, "font-weight": 700, fill: r.c, opacity: 0 }));
      }
      a.push(TX(g, 60, 416, "sums > 100%: most samples require more than one capability", { "font-size": 13.5, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 60, 442, "16 integrations (Fig. 2b): top = Rec+Know+Gen at 28.4% (meme questions)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - the GPT-4 judge pipeline ============ */
  step("Step 3 - How an open-ended answer gets scored (Section 3.2, Table 1). The image and question go to any system under test — an end-to-end LMM or a tool-using agent — and a free-form prediction comes back. A few-shot prompt filled with Q, ground truth G and prediction P is sent to GPT-4: seven grading examples (five short-answer, two long-answer) teach it the 0.0-1.0 scale, including AND/OR ground truths and partial credit ('x = -1' vs '-1 or -5' earns 0.5). GPT-4 still varies at temperature 0, so every sample is judged five times and averaged.",
    "3/6 judge pipeline: LMM answers freely, GPT-4 grades 0\u21921, five runs averaged",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var stations = [
        { x: 110, t: "1  image + question", d: "from MM-Vet sample", col: C.blue },
        { x: 330, t: "2  model answers", d: "LMM or tool agent", col: C.teal },
        { x: 550, t: "3  GPT-4 judge", d: "Q, G, P + 7 examples", col: C.orange },
        { x: 790, t: "4  score s_i", d: "0.0 ... 1.0, \u00d75 runs", col: C.purple }
      ];
      a.push(S("line", { x1: 70, y1: 210, x2: 890, y2: 210, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < stations.length; i++) {
        var st = stations[i];
        a.push(S("circle", { cx: st.x, cy: 210, r: 26, fill: "rgba(14,18,23,1)", stroke: st.col, "stroke-width": 2, opacity: 0 }, g));
        a.push(TX(g, st.x, 216, String(i + 1), { "font-size": 18, "font-weight": 800, fill: st.col, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, st.x, 152, st.t, { "font-size": 15, "font-weight": 700, fill: st.col, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, st.x, 258, st.d, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) arrow(st.x + 30, 210, stations[i + 1].x - 32, 210, C.dim, g);
      }
      /* judge prompt detail */
      a.push(S("rect", { x: 90, y: 296, width: 780, height: 92, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 110, 324, "judge prompt: scale 0.0 (totally wrong) \u2192 1.0 (totally right);  AND / OR  ground-truth operators", { "font-size": 13.5, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 110, 350, "7 examples: 5 short-answer + 2 long-answer, incl. partial credit ('x = -1' vs '-1 or -5' \u2192 0.5)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 110, 374, "why: one unified rubric scores every answer style — a word or a paragraph", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* aggregation banner */
      a.push(S("rect", { x: 220, y: 414, width: 520, height: 40, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 440, "S = (\u03a3 s_i / N) \u00d7 100%    S_c = (\u03a3 s_i / N_c) \u00d7 100%,  i \u2208 C", { "font-size": 15.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ scene 4 - one sample, four capabilities ============ */
  step("Step 4 - Anatomy of one sample (Figure 1). The blackboard image comes with the question 'What will the girl on the right write on the board?' — ground truth 14. Answering it requires recognizing the genders of the three kids (recognition), locating the queried girl on the right (spatial awareness), reading the scene text she is writing (OCR), and finally calculating the result (math). One sample, four capability chips lit at once; across 218 samples every pair and triple shows up — 16 integrations in total.",
    "4/6 one sample \u2192 up to 4 capabilities lit at once",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* board sketch on the left */
      a.push(S("rect", { x: 60, y: 130, width: 300, height: 170, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 210, 156, "the image", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 90, y: 170, width: 150, height: 80, rx: 4, fill: "#12241c", stroke: C.grey, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 165, 202, "3 \u00d7 3 =", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 165, 232, "7 \u00d7 2 =", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(S("circle", { cx: 295, cy: 195, r: 16, fill: "none", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("path", { d: "M 295 211 L 295 250 M 295 220 L 270 240 M 295 220 L 320 240 M 295 250 L 278 280 M 295 250 L 312 280", stroke: C.sub, "stroke-width": 1.5, fill: "none", opacity: 0 }, g));
      a.push(TX(g, 210, 322, "\u201cWhat will the girl on the right write?", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 210, 342, "on the board?\u201d  ground truth: 14", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      /* reasoning chain on the right */
      var chain = [
        { t: "Rec", d: "recognize the three kids\u2019 genders", col: C.teal },
        { t: "Spat", d: "locate the girl on the right", col: C.red },
        { t: "OCR", d: "read the text she writes", col: C.blue },
        { t: "Math", d: "calculate the result \u2192 14", col: C.orange }
      ];
      for (i = 0; i < chain.length; i++) {
        var ch = chain[i], yy = 130 + i * 62;
        a.push(S("rect", { x: 470, y: yy, width: 420, height: 46, rx: 8, fill: "rgba(61,73,86,0.2)", stroke: ch.col, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 490, yy + 29, ch.t, { "font-size": 15, "font-weight": 800, fill: ch.col, opacity: 0 }));
        a.push(TX(g, 560, yy + 29, ch.d, { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        if (i < 3) arrow(680, yy + 46, 680, yy + 60, C.dim, g);
        arrow(366, yy + 23, 464, yy + 23, C.dim, g);
      }
      a.push(S("rect", { x: 90, y: 396, width: 780, height: 62, rx: 10, fill: "rgba(90,167,240,0.07)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 422, "every capability is a chip that can light up; 218 samples light up 16 different combinations", { "font-size": 14.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 446, "GT source: 155 human-annotated + 50 collected from the internet (VCR, ChestX-ray14)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - the leaderboard (Table 2 + Table 5) ============ */
  step("Step 5 - The leaderboard (Tables 2 and 5). End-to-end open-source LMMs top out low: MiniGPT-4-8B 22.1, InstructBLIP-8B 26.2, LLaVA-13B 32.5-32.9 (swapping LLaMA-1 for LLaMA-2 alone adds +8.3 recognition points; the 336px variant adds +8.4 on recognition and spatial), LLaMA-Adapter v2 31.4. Tool-using MM-ReAct with GPT-4 reaches 44.6 — tools win big on OCR (65.7) and math (69.2). GPT-4V with detail enabled scores 67.7. Even then, 32 points short of 100%.",
    "5/6 leaderboard: tools help most; GPT-4V leads at 67.7",
    function (g) {
      var a = [], i;
      var rows = [
        { l: "MM-ReAct (GPT-4, tools)", v: 44.6, c: C.orange },
        { l: "LLaVA-13B (LLaMA-2)", v: 32.9, c: C.teal },
        { l: "LLaVA-13B (336px)", v: 32.5, c: C.teal },
        { l: "LLaMA-Adapter v2", v: 31.4, c: C.teal },
        { l: "InstructBLIP-8B", v: 26.2, c: C.teal },
        { l: "MiniGPT-4-8B", v: 22.1, c: C.teal },
        { l: "GPT-4V (detail enabled)", v: 67.7, c: C.purple }
      ];
      var x0 = 350, wmax = 480, y = 108;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], yy = y + i * 46;
        a.push(TX(g, 60, yy + 16, r.l, { "font-size": 14, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: x0, y: yy, width: wmax * r.v / 100, height: 22, rx: 3, fill: r.c, opacity: 0 }, g));
        a.push(TX(g, x0 + wmax * r.v / 100 + 10, yy + 16, String(r.v), { "font-size": 14, "font-weight": 700, fill: r.c, opacity: 0 }));
      }
      a.push(TX(g, 60, 442, "orange = tool-using agent; teal = end-to-end open LMM; purple = GPT-4V (Table 5)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline results ============ */
  step("Step 6 - The headline. GPT-4V 67.7, MM-ReAct-GPT-4 44.6, best open model LLaVA-13B 32.9 — integrated capability is hard, and nobody is close to 100. The ranking rests on a trustworthy ruler: the GPT-4 judge deviates from human graders by only 0.042 on 138 objective questions (Table 6), better than every open LLM judge tested, and adding more judges only hurts (Table 7). Per-capability winners split: LLaVA wins recognition (39.2), MM-ReAct wins OCR (65.7), generation (35.0), spatial (56.8) and math (69.2).",
    "6/6 even GPT-4V is 32.3 points from perfect — integration is the hard part",
    function (g) {
      var a = [], i;
      var cards = [
        { x: 90, v: "67.7", l: "GPT-4V (Table 5)", c: C.purple },
        { x: 390, v: "44.6", l: "MM-ReAct + GPT-4 (Table 2)", c: C.orange },
        { x: 690, v: "32.9", l: "LLaVA-13B, best open (Table 2)", c: C.teal }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        a.push(S("rect", { x: cd.x, y: 120, width: 240, height: 130, rx: 12, fill: "rgba(61,73,86,0.2)", stroke: cd.c, "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, cd.x + 120, 190, cd.v, { "font-size": 44, "font-weight": 800, fill: cd.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cd.x + 120, 228, cd.l, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("rect", { x: 90, y: 286, width: 840, height: 66, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 510, 314, "trustworthy ruler: GPT-4 judge vs humans \u0394 = 0.042 on 138 objective questions (Table 6)", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 510, 338, "per-capability winners: Rec LLaVA 39.2 · OCR 65.7 · Know LLaMA-Adapter 31.4 · Gen 35.0 · Spat 56.8 · Math 69.2", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 90, y: 384, width: 840, height: 58, rx: 10, fill: "rgba(244,88,122,0.07)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 510, 410, "the gap: best system is still 32.3 points short of 100% integrated capability", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 510, 432, "code: github.com/yuweihao/MM-Vet · judge: huggingface.co/spaces/whyu/MM-Vet_Evaluator", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "MM-Vet: Evaluating Large Multimodal Models for Integrated Capabilities", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yu, Yang, Li, Wang, Wang, Lin, Liu, Wang · ICML 2024", { "font-size": 17, fill: C.sub });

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