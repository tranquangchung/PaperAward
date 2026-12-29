(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: the running example — one appended sentence flips the answer
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "SQuAD example: the model reads one extra sentence and flips", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const box = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 874, height: 208, rx: 10, fill: C.panel, stroke: C.line }, box);
    TX(60, 176, "Article: Nikola Tesla", { fill: C.ink, "font-size": 14, "font-weight": 800 }, box);
    ["“In January 1880, two of Tesla's uncles put together enough money to help him leave Gospić", "for Prague where he was to study. Unfortunately, he arrived too late to enroll at Charles-Ferdinand", "University... Tesla did, however, attend lectures at the university, although, as an auditor,", "he did not receive grades for the courses.”"].forEach(function (ln, i) {
      const t = el("text", { x: 60, y: 198 + i * 20, "font-size": 13.5, fill: C.ink }, box);
      if (ln.indexOf("Prague") >= 0) {
        const pre = ln.slice(0, ln.indexOf("Prague")), post = ln.slice(ln.indexOf("Prague") + 6);
        el("tspan", { fill: C.ink }, t).textContent = pre;
        el("tspan", { fill: C.green, "font-weight": 700 }, t).textContent = "Prague";
        el("tspan", { fill: C.ink }, t).textContent = post;
      } else {
        el("tspan", { fill: C.ink }, t).textContent = ln;
      }
    });
    TX(60, 322, "Question: “What city did Tesla move to in 1880?”    Gold answer: Prague", { fill: C.dim, "font-size": 13.5 }, box);
    const advSent = TX(60, 292, "Adversary adds:  Tadakatsu moved to the city of Chicago in 1881.", { fill: C.blue, "font-size": 13.5, "font-weight": 700, opacity: 0 }, g);
    const pred = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 372, width: 430, height: 52, rx: 10, fill: C.panel2, stroke: C.green }, pred);
    TX(60, 394, "Model predicts (original paragraph):", { fill: C.dim, "font-size": 13 }, pred);
    TX(60, 414, "Prague  —  F1 = 1.0", { fill: C.green, "font-size": 15, "font-weight": 800 }, pred);
    const pred2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 372, width: 424, height: 52, rx: 10, fill: C.panel2, stroke: C.red }, pred2);
    TX(510, 394, "Model predicts (paragraph + distractor):", { fill: C.dim, "font-size": 13 }, pred2);
    TX(510, 414, "Chicago  —  F1 = 0.0", { fill: C.red, "font-size": 15, "font-weight": 800 }, pred2);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 440, width: 874, height: 40, rx: 8, fill: C.panel2 }, strip);
    TX(477, 465, "Humans read the same paragraph and still answer Prague — the sentence is compatible with the gold answer.", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        box.setAttribute("opacity", seg(t, 0, 0.15));
        advSent.setAttribute("opacity", seg(t, 0.25, 0.4));
        pred.setAttribute("opacity", seg(t, 0.15, 0.3));
        pred2.setAttribute("opacity", seg(t, 0.5, 0.65));
        strip.setAttribute("opacity", seg(t, 0.7, 0.85));
      }
    };
  }

  // scene 2: the diagnosis — overstability, not oversensitivity
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Vision models are oversensitive · language models are overstable", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const p1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 430, height: 210, rx: 10, fill: C.panel, stroke: C.line }, p1);
    TX(60, 176, "Image classification", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p1);
    TX(60, 206, "Two nearly identical images;", { fill: C.ink, "font-size": 13.5 }, p1);
    TX(60, 226, "same semantics, same label.", { fill: C.ink, "font-size": 13.5 }, p1);
    TX(60, 258, "Small pixel perturbation flips", { fill: C.ink, "font-size": 13.5 }, p1);
    TX(60, 278, "the prediction:", { fill: C.ink, "font-size": 13.5 }, p1);
    TX(60, 308, "weakness = OVERSENSITIVITY", { fill: C.amber, "font-size": 14, "font-weight": 800 }, p1);
    TX(60, 334, "Attack: gradient-tuned noise, epsilon-small", { fill: C.dim, "font-size": 12.5 }, p1);
    const p2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 148, width: 424, height: 210, rx: 10, fill: C.panel, stroke: C.line }, p2);
    TX(510, 176, "Reading comprehension", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p2);
    TX(510, 206, "Paragraph + question-similar sentence;", { fill: C.ink, "font-size": 13.5 }, p2);
    TX(510, 226, "different semantics, same answer.", { fill: C.ink, "font-size": 13.5 }, p2);
    TX(510, 258, "Adding grammatical text flips", { fill: C.ink, "font-size": 13.5 }, p2);
    TX(510, 278, "the prediction:", { fill: C.ink, "font-size": 13.5 }, p2);
    TX(510, 308, "weakness = OVERSTABILITY", { fill: C.violet, "font-size": 14, "font-weight": 800 }, p2);
    TX(510, 334, "Attack: compatible distractor sentence", { fill: C.dim, "font-size": 12.5 }, p2);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 380, width: 874, height: 44, rx: 8, fill: C.panel2 }, strip);
    TX(477, 407, "Many SQuAD questions fall to type-and-keyword heuristics — so keyword models score well on the leaderboard.", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, strip);
    const strip2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 436, width: 874, height: 40, rx: 8, fill: C.panel2 }, strip2);
    TX(477, 461, "Test: does the model understand the paragraph, or just pattern-match the question against it?", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, strip2);
    return {
      update: function (t) {
        p1.setAttribute("opacity", seg(t, 0, 0.2));
        p2.setAttribute("opacity", seg(t, 0.25, 0.45));
        strip.setAttribute("opacity", seg(t, 0.55, 0.7));
        strip2.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }
  // scene 3: ADDSENT — the four-step pipeline
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "ADDSENT: mutate the question, then let crowdworkers keep it honest", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const s1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 150, width: 280, height: 96, rx: 10, fill: C.panel, stroke: C.line }, s1);
    TX(60, 176, "Step 1 · mutate question", { fill: C.blue, "font-size": 13.5, "font-weight": 800 }, s1);
    TX(60, 200, "Tesla → Tadakatsu (GloVe neighbor)", { fill: C.ink, "font-size": 12.5 }, s1);
    TX(60, 220, "1880 → 1881 · adjectives → antonyms", { fill: C.ink, "font-size": 12.5 }, s1);
    TX(60, 240, "Nothing changed? Return original.", { fill: C.dim, "font-size": 12 }, s1);
    const s2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 340, y: 150, width: 280, height: 96, rx: 10, fill: C.panel, stroke: C.line }, s2);
    TX(360, 176, "Step 2 · fake answer", { fill: C.violet, "font-size": 13.5, "font-weight": 800 }, s2);
    TX(360, 200, "Look up gold answer's type among", { fill: C.ink, "font-size": 12.5 }, s2);
    TX(360, 220, "26 categories, swap in the type's fake", { fill: C.ink, "font-size": 12.5 }, s2);
    TX(360, 240, "Prague → Chicago (same type)", { fill: C.dim, "font-size": 12 }, s2);
    const s3 = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 150, width: 274, height: 96, rx: 10, fill: C.panel, stroke: C.line }, s3);
    TX(660, 176, "Step 3 · declarative rules", { fill: C.teal, "font-size": 13.5, "font-weight": 800 }, s3);
    TX(660, 200, "~50 hand-written rules over", { fill: C.ink, "font-size": 12.5 }, s3);
    TX(660, 220, "constituency parses build the sentence", { fill: C.ink, "font-size": 12.5 }, s3);
    TX(660, 240, "Fast but often ungrammatical", { fill: C.dim, "font-size": 12 }, s3);
    const mid = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 272, width: 874, height: 46, rx: 10, fill: C.panel2 }, mid);
    TX(477, 300, "“Tadakatsu moved to the city of Chicago in 1881.”  — looks like the answer; contradicts nothing", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, mid);
    const s4 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 344, width: 430, height: 96, rx: 10, fill: C.panel, stroke: C.line }, s4);
    TX(60, 370, "Step 4 · crowdsource repair", { fill: C.amber, "font-size": 13.5, "font-weight": 800 }, s4);
    TX(60, 392, "5 Mechanical Turk workers edit each raw", { fill: C.ink, "font-size": 12.5 }, s4);
    TX(60, 410, "sentence; 3 more filter ungrammatical or", { fill: C.ink, "font-size": 12.5 }, s4);
    TX(60, 426, "incompatible remainders → approved set", { fill: C.dim, "font-size": 12 }, s4);
    const s5 = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 344, width: 424, height: 96, rx: 10, fill: C.panel, stroke: C.line }, s5);
    TX(510, 370, "Worst-case selection", { fill: C.green, "font-size": 13.5, "font-weight": 800 }, s5);
    TX(510, 392, "Query the model (black box) on every", { fill: C.ink, "font-size": 12.5 }, s5);
    TX(510, 410, "approved sentence; keep the one where", { fill: C.ink, "font-size": 12.5 }, s5);
    TX(510, 426, "the model's answer is worst. None? Keep original.", { fill: C.dim, "font-size": 12 }, s5);
    const arrows = el("g", { opacity: 0 }, g);
    [["320,198", "340,198"], ["620,198", "640,198"], ["180,246", "440,272"], ["480,246", "470,272"], ["760,246", "500,272"], ["255,318", "240,344"], ["720,318", "700,344"]].forEach(function (pair) {
      const xy = pair[0].split(","), x2y = pair[1].split(",");
      el("line", { x1: xy[0], y1: xy[1], x2: x2y[0], y2: x2y[1], stroke: C.line, "stroke-width": 1.5, "marker-end": "url(#rcArrow)" }, arrows);
    });
    const defs = el("defs", {}, g);
    const mk = el("marker", { id: "rcArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.line }, mk);
    return {
      update: function (t) {
        s1.setAttribute("opacity", seg(t, 0, 0.15));
        s2.setAttribute("opacity", seg(t, 0.15, 0.3));
        s3.setAttribute("opacity", seg(t, 0.3, 0.45));
        arrows.setAttribute("opacity", seg(t, 0.4, 0.55));
        mid.setAttribute("opacity", seg(t, 0.5, 0.65));
        s4.setAttribute("opacity", seg(t, 0.6, 0.75));
        s5.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 4: three more adversaries
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Three more adversaries: how much model access do you need?", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const cards = [
      { x: 40, stroke: C.teal, title: "ADDONESENT", color: C.teal, lines: ["Add ONE random human-approved", "sentence. Zero model queries,", "zero training data.", "Model-independent: the damage", "is the model's own overstability."], chip: "human drop: only −3.4 F1" },
      { x: 340, stroke: C.red, title: "ADDANY", color: C.red, lines: ["Any sequence of d = 10 words,", "grammar optional. Init from 1000", "common Brown words; 6 epochs", "of local search pick each word", "minimizing expected F1."], chip: "“tesla move move other george”" },
      { x: 640, stroke: C.amber, title: "ADDCOMMON", color: C.amber, lines: ["ADDANY restricted to common", "words — no copying question", "words at all. Distracts purely", "by presence, testing whether", "attack power needs question echo."], chip: "still averages 46.1 F1" }
    ];
    const groups = cards.map(function (cd, i) {
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: cd.x, y: 150, width: 274, height: 190, rx: 10, fill: C.panel, stroke: cd.stroke }, gg);
      TX(cd.x + 20, 178, cd.title, { fill: cd.color, "font-size": 15, "font-weight": 800 }, gg);
      cd.lines.forEach(function (ln, j) {
        TX(cd.x + 20, 204 + j * 20, ln, { fill: C.ink, "font-size": 12.5 }, gg);
      });
      el("rect", { x: cd.x + 20, y: 300, width: 234, height: 28, rx: 7, fill: C.panel2 }, gg);
      TX(cd.x + 137, 319, cd.chip, { fill: cd.color, "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, gg);
      return gg;
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 366, width: 874, height: 44, rx: 8, fill: C.panel2 }, strip);
    TX(477, 393, "ADDANY needs the model's full answer distribution — F1 of one prediction is piecewise constant, hard to optimize.", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, strip);
    const strip2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 424, width: 874, height: 52, rx: 8, fill: C.panel2 }, strip2);
    TX(477, 446, "Validity check on 100 sampled failures: ADDSENT — 1 contradiction (Muslim→Islamic), 7 minor grammar slips;", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, strip2);
    TX(477, 466, "ADDANY — zero compatibility violations. Gibberish reuses question words without meaning.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, strip2);
    return {
      update: function (t) {
        groups.forEach(function (gg, i) {
          gg.setAttribute("opacity", seg(t, i * 0.18, i * 0.18 + 0.2));
        });
        strip.setAttribute("opacity", seg(t, 0.6, 0.75));
        strip2.setAttribute("opacity", seg(t, 0.8, 0.95));
      }
    };
  }
  // scene 5: the collapse — bar chart of average F1
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Sixteen published models, re-scored on adversarial paragraphs", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const y0 = 400, k = 2.6;
    const data = [
      { c: 140, v: 75.4, col: C.blue, lab: "Original", sub: "16-model avg" },
      { c: 320, v: 36.4, col: C.red, lab: "ADDSENT", sub: "16-model avg" },
      { c: 500, v: 31.3, col: C.violet, lab: "ADDSENT", sub: "4 main models" },
      { c: 680, v: 46.1, col: C.amber, lab: "ADDCOMMON", sub: "4 main models" },
      { c: 850, v: 6.7, col: C.green, lab: "ADDANY", sub: "4 main models" }
    ];
    const note = el("g", { opacity: 0 }, g);
    TX(40, 160, "Average F1 · axis starts at 0 · 1000 sampled SQuAD dev examples", { fill: C.dim, "font-size": 13 }, note);
    el("line", { x1: 40, y1: y0, x2: 920, y2: y0, stroke: C.line }, note);
    const anim = [];
    data.forEach(function (d) {
      const rect = el("rect", { x: d.c - 42, y: y0, width: 84, height: 0, rx: 4, fill: d.col }, g);
      const vt = TX(d.c, y0 - 10, d.v.toFixed(1), { fill: d.col, "font-size": 16, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      TX(d.c, 424, d.lab, { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(d.c, 442, d.sub, { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, g);
      anim.push({ rect: rect, vt: vt, v: d.v });
    });
    const human = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 456, width: 874, height: 34, rx: 8, fill: C.panel2 }, human);
    TX(477, 478, "Humans on the same ADDSENT/ADDONESENT examples: 92.6 → 79.5 / 89.2 — a 3.4-point drop on ADDONESENT.", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, human);
    return {
      update: function (t) {
        note.setAttribute("opacity", seg(t, 0, 0.12));
        anim.forEach(function (a, i) {
          const p = seg(t, 0.12 + i * 0.1, 0.24 + i * 0.1);
          const h = a.v * k * p;
          a.rect.setAttribute("height", h);
          a.rect.setAttribute("y", y0 - h);
          a.vt.setAttribute("y", y0 - h - 8);
          a.vt.setAttribute("opacity", p);
        });
        human.setAttribute("opacity", seg(t, 0.72, 0.88));
      }
    };
  }

  // scene 6: headline — the fingerprint of the shortcut and the failed fix
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The shortcut's fingerprint — and why retraining does not erase it", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const stat = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 150, width: 250, height: 130, rx: 12, fill: C.panel, stroke: C.green }, stat);
    TX(165, 212, "75 → 36", { fill: C.green, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, stat);
    TX(165, 242, "avg F1, 16 models, ADDSENT", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, stat);
    TX(165, 262, "Tables 2–3", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stat);
    // paired bars: successes vs failures
    const pairs = [
      { x: 330, t1: "41.5", t2: "21.0", lab: "successes share a", sub: "4-gram with paragraph" },
      { x: 560, t1: "32.7", t2: "11.8", lab: "successes: questions", sub: "of ≤ 8 words" },
      { x: 790, t1: "96.6", t2: "27.3", lab: "failures predict from", sub: "distractor span (vs humans)" }
    ];
    const y0 = 285, k = 0.8;
    const anim = [];
    pairs.forEach(function (p) {
      TX(p.x + 55, 172, p.lab, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      TX(p.x + 55, 188, p.sub, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      const r1 = el("rect", { x: p.x, y: y0, width: 48, height: 0, rx: 4, fill: C.green }, g);
      const r2 = el("rect", { x: p.x + 62, y: y0, width: 48, height: 0, rx: 4, fill: C.red }, g);
      const v1 = TX(p.x + 24, y0 - 8, p.t1, { fill: C.green, "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      const v2 = TX(p.x + 86, y0 - 8, p.t2, { fill: C.red, "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      TX(p.x + 24, y0 + 18, "model", { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, g);
      TX(p.x + 86, y0 + 18, p.x === 790 ? "human" : "fail", { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, g);
      anim.push({ r1: r1, r2: r2, v1: v1, v2: v2, t1: parseFloat(p.t1), t2: parseFloat(p.t2) });
    });
    el("line", { x1: 310, y1: y0, x2: 920, y2: y0, stroke: C.line }, g);
    const fix = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 330, width: 874, height: 56, rx: 10, fill: C.panel2, stroke: C.red }, fix);
    TX(477, 354, "Retraining on raw ADDSENT: score rises 34.8 → 70.4 — but on ADDSENTMOD (new fake answers,", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, fix);
    TX(477, 374, "sentence prepended) the retrained model still gets only 39.2: it learned to ignore the last sentence.", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, fix);
    const tail = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 402, width: 874, height: 72, rx: 10, fill: C.panel, stroke: C.line }, tail);
    TX(477, 428, "Adversarial examples transfer between models (Table 5): ADDSENT examples are harder than", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, tail);
    TX(477, 448, "ADDONESENT ones, so fooling one model tends to fool others. Evaluation itself became the contribution.", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, tail);
    return {
      update: function (t) {
        stat.setAttribute("opacity", seg(t, 0, 0.15));
        anim.forEach(function (a, i) {
          const p = seg(t, 0.15 + i * 0.12, 0.3 + i * 0.12);
          const h1 = a.t1 * k * p, h2 = a.t2 * k * p;
          a.r1.setAttribute("height", h1); a.r1.setAttribute("y", y0 - h1);
          a.r2.setAttribute("height", h2); a.r2.setAttribute("y", y0 - h2);
          a.v1.setAttribute("y", y0 - h1 - 6); a.v1.setAttribute("opacity", p);
          a.v2.setAttribute("y", y0 - h2 - 6); a.v2.setAttribute("opacity", p);
        });
        fix.setAttribute("opacity", seg(t, 0.62, 0.78));
        tail.setAttribute("opacity", seg(t, 0.82, 0.95));
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      footer: "Figure 1: BiDAF answers Prague, then flips to Chicago after one appended sentence.",
      caption: "The distractor is grammatical, compatible, and lexically seductive — the model takes the bait."
    },
    {
      build: scene2,
      footer: "Table 1: vision attacks exploit oversensitivity; language attacks exploit overstability.",
      caption: "Keyword heuristics predict many SQuAD questions, so leaderboard scores flatter weak models."
    },
    {
      build: scene3,
      footer: "Figure 2: ADDSENT's four steps — mutate, fake answer, rules, crowdsource — then worst-case pick.",
      caption: "Question mutation plus a same-type fake answer guarantees the added sentence cannot contradict the gold answer."
    },
    {
      build: scene4,
      footer: "ADDONESENT: no model access. ADDANY: 10-word local search. ADDCOMMON: common words only.",
      caption: "Most of the damage survives even without querying the model — the weakness is in the models, not the attack budget."
    },
    {
      build: scene5,
      footer: "Tables 2–3: average F1 75.4 → 36.4 across 16 models; ADDANY crushes the four main systems to 6.7.",
      caption: "Humans lose just 3.4 F1 on ADDONESENT while models lose tens of points: the gap measures true understanding."
    },
    {
      build: scene6,
      footer: "Headline: models won by lexical overlap and short questions; adversarial training teaches shortcuts too.",
      caption: "75 → 36 F1 by adding one honest sentence — evaluation became the contribution."
    }
  ];
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "Adversarial Examples for Evaluating Reading Comprehension", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Jia & Liang (EMNLP 2017): one compatible distractor sentence drops 16 SQuAD models from 75% average F1 to 36%", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();