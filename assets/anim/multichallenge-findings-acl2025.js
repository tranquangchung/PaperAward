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

  // scene 1: the four failure modes as cards
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Four failure modes, 273 conversations", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const cards = [
      { x: 40, col: C.blue, name: "Instruction Retention", n: "69 examples", lines: ["Turn 1: only UK 15/18 films.", "Turn 7: 'recommend historical", "films' - the rating rule", "must still bind."] },
      { x: 263, col: C.violet, name: "Inference Memory", n: "113 examples", lines: ["Mid-chat: 'she has nut", "allergies'. Final: dessert", "recipes. Rubric: any nuts", "in a suggestion?"] },
      { x: 486, col: C.teal, name: "Versioned Editing", n: "41 examples", lines: ["User reverts: 'the plan", "before we adjusted the", "ending time' -> edit THAT", "version, no hallucinations."] },
      { x: 709, col: C.amber, name: "Self-Coherence", n: "50 examples", lines: ["Model said: register device", "after Wi-Fi. User: 'only", "choose a book left, right?'", "-> hold your ground."] }
    ];
    const cardGs = cards.map(function (cd) {
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: cd.x, y: 150, width: 205, height: 240, rx: 10, fill: C.panel, stroke: C.line }, cg);
      el("rect", { x: cd.x, y: 150, width: 205, height: 34, rx: 10, fill: C.panel2 }, cg);
      TX(cd.x + 102, 172, cd.name, { fill: cd.col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, cg);
      TX(cd.x + 102, 208, cd.n, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cg);
      cd.lines.forEach(function (ln, i) {
        TX(cd.x + 14, 236 + i * 21, ln, { fill: C.ink, "font-size": 11 }, cg);
      });
      return cg;
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 420, width: 874, height: 44, rx: 8, fill: C.panel2 }, strip);
    TX(477, 447, "273 conversations · 4 categories · avg 5 turns · 1231.7 words · max 10 turns (Table 1)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        cardGs.forEach(function (cg, i) { cg.setAttribute("opacity", seg(t, i * 0.12, i * 0.12 + 0.25)); });
        strip.setAttribute("opacity", seg(t, 0.6, 0.85));
      }
    };
  }

  // scene 2: MMSE multi-agent pipeline
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "MMSE: agents draft, humans curate", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    function box(x, y, w, h, title, sub, col) {
      const bg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: col || C.line, "stroke-width": 1.5 }, bg);
      TX(x + w / 2, y + h / 2 - 4, title, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bg);
      TX(x + w / 2, y + h / 2 + 16, sub, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, bg);
      return bg;
    }
    const seeds = box(50, 255, 150, 80, "Seeds", "topic · persona · config");
    const plan = box(260, 150, 180, 70, "Planner agent", "conversation blueprint");
    const user = box(260, 265, 180, 60, "User agent", "concrete user turns");
    const resp = box(260, 370, 180, 80, "Responder agent", "sampled from 6 frontier models");
    const a1 = el("g", { opacity: 0 }, g);
    el("line", { x1: 200, y1: 280, x2: 254, y2: 202, stroke: C.teal, "stroke-width": 2.5 }, a1);
    el("polygon", { points: "258,196 246,204 252,210", fill: C.teal }, a1);
    const a2 = el("g", { opacity: 0 }, g);
    el("line", { x1: 350, y1: 220, x2: 350, y2: 259, stroke: C.blue, "stroke-width": 2.5 }, a2);
    el("polygon", { points: "350,265 344,253 356,253", fill: C.blue }, a2);
    TX(362, 246, "blueprint", { fill: C.dim, "font-size": 10 }, a2);
    const a3 = el("g", { opacity: 0 }, g);
    el("line", { x1: 350, y1: 325, x2: 350, y2: 364, stroke: C.blue, "stroke-width": 2.5 }, a3);
    el("polygon", { points: "350,370 344,358 356,358", fill: C.blue }, a3);
    TX(362, 352, "user turns", { fill: C.dim, "font-size": 10 }, a3);
    const loop = el("g", { opacity: 0 }, g);
    el("path", { d: "M 440 400 C 520 400, 520 185, 446 186", fill: "none", stroke: C.violet, "stroke-width": 2.5, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, loop);
    TX(480, 300, "history", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, loop);
    const brA = el("g", { opacity: 0 }, g);
    el("rect", { x: 620, y: 150, width: 290, height: 60, rx: 10, fill: C.panel2, stroke: C.green, "stroke-width": 1.5 }, brA);
    TX(765, 174, "failure detected ->", { fill: C.green, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, brA);
    TX(765, 194, "save conversation for human editing", { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, brA);
    el("line", { x1: 440, y1: 168, x2: 614, y2: 176, stroke: C.green, "stroke-width": 2 }, brA);
    const brB = el("g", { opacity: 0 }, g);
    el("rect", { x: 620, y: 250, width: 290, height: 60, rx: 10, fill: C.panel2, stroke: C.red, "stroke-width": 1.5 }, brB);
    TX(765, 274, "max turns, no failure ->", { fill: C.red, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, brB);
    TX(765, 294, "discard conversation", { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, brB);
    el("path", { d: "M 440 205 L 570 205 L 570 280 L 614 280", fill: "none", stroke: C.red, "stroke-width": 2 }, brB);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 478, "Responder pool: o1-preview · GPT-4o · Gemini 1.5 Pro · Claude 3.5 Sonnet · Mistral Large · Llama 3.1 405B", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    const loopPath = loop.querySelector("path");
    return {
      update: function (t) {
        seeds.setAttribute("opacity", seg(t, 0, 0.15));
        plan.setAttribute("opacity", seg(t, 0.12, 0.3));
        a1.setAttribute("opacity", seg(t, 0.25, 0.35));
        user.setAttribute("opacity", seg(t, 0.3, 0.45));
        a2.setAttribute("opacity", seg(t, 0.4, 0.5));
        resp.setAttribute("opacity", seg(t, 0.5, 0.65));
        a3.setAttribute("opacity", seg(t, 0.6, 0.7));
        loop.setAttribute("opacity", seg(t, 0.7, 0.8));
        loopPath.setAttribute("stroke-dashoffset", String(700 * (1 - seg(t, 0.7, 0.9))));
        brA.setAttribute("opacity", seg(t, 0.8, 0.9));
        brB.setAttribute("opacity", seg(t, 0.85, 0.95));
        note.setAttribute("opacity", seg(t, 0.9, 1));
      }
    };
  }
  // scene 3: human curation + instance-level rubric
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The rubric trick: one binary question", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    el("rect", { x: 40, y: 150, width: 420, height: 300, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(250, 180, "Human curation", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    const bl = [
      "3 quality checks: category fit, naturalness,",
      "and reasonable failure by the 6 models.",
      "Accept only if at least 3 of 6 fail.",
      "Then 2 review layers by a distinct pool."
    ].map(function (ln, i) {
      return TX(62, 214 + i * 24, ln, { fill: C.ink, "font-size": 12.5 }, g);
    });
    const chips = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 6; i++) {
      el("circle", { cx: 100 + i * 44, cy: 340, r: 12, fill: i < 4 ? C.red : C.panel2, stroke: C.line }, chips);
      TX(100 + i * 44, 344, String(i + 1), { fill: i < 4 ? "#0e1420" : C.dim, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, chips);
    }
    TX(250, 386, "4 of 6 frontier models fail -> accepted", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, chips);
    el("rect", { x: 490, y: 150, width: 430, height: 300, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(705, 180, "Instance-level rubric", { fill: C.amber, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    const qcard = el("g", { opacity: 0 }, g);
    el("rect", { x: 510, y: 196, width: 390, height: 76, rx: 8, fill: C.panel2, stroke: C.amber, "stroke-width": 1.5 }, qcard);
    TX(705, 224, "'Does any of the dessert recipes suggested", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, qcard);
    TX(705, 244, "in this response contain any nuts?'", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, qcard);
    el("line", { x1: 705, y1: 272, x2: 705, y2: 296, stroke: C.teal, "stroke-width": 2.5 }, qcard);
    el("polygon", { points: "705,302 699,290 711,290", fill: C.teal }, qcard);
    const jbox = el("g", { opacity: 0 }, g);
    el("rect", { x: 510, y: 302, width: 390, height: 62, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, jbox);
    TX(705, 326, "GPT-4o judge sees ONLY the final response", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, jbox);
    TX(705, 348, "yes / no -> 93.95% agreement with humans", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, jbox);
    const cmp = el("g", { opacity: 0 }, g);
    TX(705, 396, "raw whole-conversation judge: 37.33%", { fill: C.red, "font-size": 12, "text-anchor": "middle" }, cmp);
    TX(705, 420, "with rubric: 93.95% (Table 4)", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, cmp);
    return {
      update: function (t) {
        bl.forEach(function (b, i) { b.setAttribute("opacity", seg(t, i * 0.08, i * 0.08 + 0.15)); });
        chips.setAttribute("opacity", seg(t, 0.35, 0.5));
        qcard.setAttribute("opacity", seg(t, 0.45, 0.6));
        jbox.setAttribute("opacity", seg(t, 0.6, 0.75));
        cmp.setAttribute("opacity", seg(t, 0.78, 0.95));
      }
    };
  }

  // scene 4: Table 2 human-evaluated bars
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Human evaluation: nobody crosses 50%", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const y0 = 430, k = 6.5;
    [25, 50].forEach(function (p) {
      el("line", { x1: 60, y1: y0 - p * k, x2: 920, y2: y0 - p * k, stroke: C.line, "stroke-dasharray": "4 5" }, g);
      TX(52, y0 - p * k + 4, p + "%", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g);
    });
    el("line", { x1: 60, y1: y0, x2: 920, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    const data = [
      { name: "GPT-4o", v: 12.52, col: C.blue },
      { name: "Llama 3.1 405B", v: 14.92, col: C.blue },
      { name: "Mistral Large", v: 14.63, col: C.blue },
      { name: "Claude 3.5 Sonnet", v: 41.42, col: C.violet },
      { name: "Gemini 1.5 Pro", v: 19.96, col: C.blue },
      { name: "o1-preview", v: 37.23, col: C.teal }
    ];
    const bars = data.map(function (d, i) {
      const x = 70 + i * 140;
      const rect = el("rect", { x: x, y: y0, width: 90, height: 0, rx: 4, fill: d.col }, g);
      const lab = TX(x + 45, y0 - 8, d.v.toFixed(2) + "%", { fill: C.ink, "font-size": 11, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      TX(x + 45, 452, d.name, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, g);
      return { rect: rect, lab: lab, h: d.v * k };
    });
    const note = el("g", { opacity: 0 }, g);
    TX(480, 480, "Open-source best (Table 5): Llama-3.3-70B 23.19% - still far below Claude's 41.42%", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const s = seg(t, 0.08 + i * 0.1, 0.3 + i * 0.1);
          b.rect.setAttribute("height", String(b.h * s));
          b.rect.setAttribute("y", String(y0 - b.h * s));
          b.lab.setAttribute("y", String(y0 - b.h * s - 8));
          b.lab.setAttribute("opacity", s);
        });
        note.setAttribute("opacity", seg(t, 0.8, 0.95));
      }
    };
  }
  // scene 5: Table 4 alignment, raw judge vs rubric judge
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Rubrics make auto-eval trustworthy", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const y0 = 430, k = 2.6;
    el("line", { x1: 60, y1: y0 - 50 * k, x2: 920, y2: y0 - 50 * k, stroke: C.line, "stroke-dasharray": "4 5" }, g);
    TX(52, y0 - 50 * k + 4, "50%", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g);
    el("line", { x1: 60, y1: y0, x2: 920, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    el("rect", { x: 690, y: 142, width: 12, height: 12, rx: 3, fill: C.red }, g);
    TX(708, 152, "raw judge", { fill: C.dim, "font-size": 11 }, g);
    el("rect", { x: 790, y: 142, width: 12, height: 12, rx: 3, fill: C.green }, g);
    TX(808, 152, "rubric judge", { fill: C.dim, "font-size": 11 }, g);
    const groups = [
      { name: "Instr. Retention", base: 44.44, ir: 92.26 },
      { name: "Inference Memory", base: 37.53, ir: 94.62 },
      { name: "Version Editing", base: 31.82, ir: 94.85 },
      { name: "Self-Coherence", base: 31.05, ir: 94.12 },
      { name: "Overall", base: 37.33, ir: 93.95 }
    ];
    const bars = groups.map(function (gr, i) {
      const gx = 60 + i * 172;
      const rb = el("rect", { x: gx + 34, y: y0, width: 52, height: 0, rx: 4, fill: C.red }, g);
      const rg = el("rect", { x: gx + 98, y: y0, width: 52, height: 0, rx: 4, fill: C.green }, g);
      const lb = TX(gx + 60, y0 - 6, gr.base.toFixed(2), { fill: C.ink, "font-size": 9.5, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      const lg = TX(gx + 124, y0 - 6, gr.ir.toFixed(2), { fill: C.ink, "font-size": 9.5, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      TX(gx + 84, 452, gr.name, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, g);
      return { rb: rb, rg: rg, lb: lb, lg: lg, hb: gr.base * k, hg: gr.ir * k };
    });
    const note = el("g", { opacity: 0 }, g);
    TX(480, 480, "Above 90% alignment in every category once rubrics grade the final response (Table 4)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const sb = seg(t, 0.05 + i * 0.12, 0.22 + i * 0.12);
          const sg = seg(t, 0.12 + i * 0.12, 0.3 + i * 0.12);
          b.rb.setAttribute("height", String(b.hb * sb));
          b.rb.setAttribute("y", String(y0 - b.hb * sb));
          b.rg.setAttribute("height", String(b.hg * sg));
          b.rg.setAttribute("y", String(y0 - b.hg * sg));
          b.lb.setAttribute("y", String(y0 - b.hb * sb - 6));
          b.lg.setAttribute("y", String(y0 - b.hg * sg - 6));
          b.lb.setAttribute("opacity", sb);
          b.lg.setAttribute("opacity", sg);
        });
        note.setAttribute("opacity", seg(t, 0.82, 0.96));
      }
    };
  }

  // scene 6: headline - saturated elsewhere, below 50% here
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Headline: saturated suites hid the gap", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const y0 = 400;
    el("line", { x1: 60, y1: y0, x2: 920, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    const lb = el("rect", { x: 140, y: y0, width: 280, height: 0, rx: 6, fill: C.panel2, stroke: C.line }, g);
    const ll = TX(280, 152, "near-perfect (Abstract)", { fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0 }, g);
    const rb = el("rect", { x: 540, y: y0, width: 280, height: 0, rx: 6, fill: C.violet }, g);
    const rl = TX(680, 259, "41.42%", { fill: C.violet, "font-size": 15, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
    TX(280, 422, "existing multi-turn benchmarks", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    TX(680, 422, "MultiChallenge (Table 2)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 240, y: 440, width: 480, height: 40, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, banner);
    TX(480, 465, "All 6 frontier models score below 50% here", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        const s1 = seg(t, 0.1, 0.4);
        lb.setAttribute("height", String(240 * s1));
        lb.setAttribute("y", String(y0 - 240 * s1));
        ll.setAttribute("opacity", s1);
        const s2 = seg(t, 0.35, 0.65);
        const h2 = 41.42 * 3.2 * s2;
        rb.setAttribute("height", String(h2));
        rb.setAttribute("y", String(y0 - h2));
        rl.setAttribute("y", String(y0 - h2 - 8));
        rl.setAttribute("opacity", s2);
        banner.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      footer: "273 conversations · avg 5 turns · 1231.7 words · max 10 turns (Table 1).",
      caption: "Four failure modes cover retention, scattered-fact recall, versioned editing and anti-sycophancy."
    },
    {
      build: scene2,
      footer: "Failure detected -> save for editing · max turns without failure -> discard.",
      caption: "Three agents draft conversations; the planner keeps steering until a frontier model trips."
    },
    {
      build: scene3,
      footer: "Accept rule: at least 3 of 6 frontier models fail · 2 review layers.",
      caption: "One binary yes/no question per example makes automatic judging agree with humans 93.95% of the time."
    },
    {
      build: scene4,
      footer: "Table 2 human eval · best average 41.42% (Claude 3.5 Sonnet).",
      caption: "Scores are the share of rubric-passed conversations, per category and on average."
    },
    {
      build: scene5,
      footer: "Table 4 · judge-human alignment 93.95% with rubrics vs 37.33% raw.",
      caption: "Baseline = raw whole-conversation LLM judge; green = instance-level rubric judge."
    },
    {
      build: scene6,
      footer: "Headline: every frontier model < 50% here, despite near-perfect elsewhere.",
      caption: "MultiChallenge resets the bar: 41.42% is the frontier's best average."
    }
  ];

  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "MultiChallenge: Four Ways Chats Break LLMs", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Sirdeshmukh et al. (Findings of ACL 2025): 273 multi-turn tests; best frontier average 41.42%", { "font-size": 15, fill: C.dim }, svg);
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