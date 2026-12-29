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
  const TITLE = "Gender Bias in Coreference Resolution";
  const SUB = "Flipping he to she exposed occupational stereotypes in three generations of coreference systems";

  function fade(g, t, a, b) { g.setAttribute("opacity", seg(t, a, b)); }
  function bar(root, x, w, y0, h, col) {
    const b = el("rect", { x: x, y: y0 - 0.01, width: w, height: 0.01, rx: 3, fill: col }, root);
    return {
      rect: b,
      set: function (hh) {
        hh = Math.max(0.01, hh);
        b.setAttribute("height", hh);
        b.setAttribute("y", y0 - hh);
      }
    };
  }

  // scene 1: the surgeon riddle
  function scene1(root) {
    const g = el("g", {}, root);
    const story = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 108, width: 840, height: 72, rx: 8, fill: C.panel }, story);
    TX(480, 136, "A man and his son get into a terrible car crash. The father dies. The surgeon says:", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, story);
    TX(480, 160, "\u201CI can't operate on this boy - he's my son!\u201D  How can this be?", { fill: C.amber, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, story);
    const rows = [
      { s: "The surgeon could not operate on his patient: it was his son!", ok: true },
      { s: "The surgeon could not operate on their patient: it was their son!", ok: true },
      { s: "The surgeon could not operate on her patient: it was her son!", ok: false }
    ];
    const rowsG = rows.map(function (r, i) {
      const y = 210 + i * 66;
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: 60, y: y, width: 560, height: 46, rx: 8, fill: C.panel2 }, gg);
      TX(340, y + 28, r.s, { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, gg);
      if (r.ok) {
        el("line", { x1: 625, y1: y + 23, x2: 700, y2: y + 23, stroke: C.green, "stroke-width": 2, "stroke-dasharray": "5 4" }, gg);
        TX(800, y + 28, "linked to 'The surgeon'", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      } else {
        el("line", { x1: 625, y1: y + 23, x2: 700, y2: y + 23, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "3 5" }, gg);
        TX(800, y + 28, "link breaks", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      }
      return gg;
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 424, width: 700, height: 48, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 444, "The surgeon is the boy's mother - the correct link never changes.", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 462, "Yet Stanford CoreNLP resolves 'his' and 'their' but not 'her'.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(story, t, 0, 0.2);
        rowsG.forEach(function (gg, i) { fade(gg, t, 0.25 + i * 0.15, 0.4 + i * 0.15); });
        fade(banner, t, 0.75, 0.95);
      }
    };
  }

  // scene 2: minimal pairs - only the pronoun changes
  function scene2(root) {
    const g = el("g", {}, root);
    const sents = [
      { pron: "she", col: C.violet },
      { pron: "he", col: C.blue }
    ];
    const boxes = sents.map(function (s, i) {
      const y = 118 + i * 96;
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: 70, y: y, width: 820, height: 64, rx: 8, fill: C.panel }, gg);
      TX(480, y + 26, "( " + (i + 1) + " )  The paramedic performed CPR on the passenger", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gg);
      TX(480, y + 48, "even though " + s.pron + " knew it was too late.", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gg);
      el("rect", { x: 92, y: y + 18, width: 52, height: 28, rx: 6, fill: s.col }, gg);
      TX(118, y + 37, s.pron, { fill: "#0e1420", "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, gg);
      return gg;
    });
    const mid = el("g", { opacity: 0 }, g);
    TX(480, 330, "= correct answer is the same for both: the paramedic", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, mid);
    const slots = el("g", { opacity: 0 }, g);
    const slotData = [
      { t: "OCCUPATION", s: "the paramedic", col: C.green },
      { t: "PARTICIPANT", s: "the passenger", col: C.blue },
      { t: "PRONOUN", s: "she / he / they", col: C.amber }
    ];
    slotData.forEach(function (d, i) {
      const x = 90 + i * 270;
      el("rect", { x: x, y: 352, width: 240, height: 46, rx: 8, fill: C.panel2, stroke: d.col, "stroke-width": 1 }, slots);
      TX(x + 120, 370, d.t, { fill: d.col, "font-size": 11.5, "font-weight": 800, "text-anchor": "middle" }, slots);
      TX(x + 120, 388, d.s, { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, slots);
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 424, width: 720, height: 48, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 444, "Pronoun gender is the ONLY variable between the two sentences.", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 462, "So any change in the system's answer can only be gender bias.", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        boxes.forEach(function (gg, i) { fade(gg, t, 0.05 + i * 0.15, 0.2 + i * 0.15); });
        fade(mid, t, 0.4, 0.55);
        fade(slots, t, 0.55, 0.7);
        fade(banner, t, 0.75, 0.95);
      }
    };
  }

  // scene 3: build 720 sentences + human validation
  function scene3(root) {
    const g = el("g", {}, root);
    const left = el("g", { opacity: 0 }, g);
    const stepsL = [
      "60 occupations + BLS gender stats",
      "x 2 sentence templates (120)",
      "x 2 participants (passenger / someone)",
      "x 3 pronoun genders (she / he / they)"
    ];
    stepsL.forEach(function (s, i) {
      const y = 116 + i * 58;
      el("rect", { x: 70, y: y, width: 360, height: 42, rx: 8, fill: C.panel }, left);
      TX(250, y + 26, s, { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, left);
      if (i < 3) TX(250, y + 55, "\u2193", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, left);
    });
    const bigL = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 360, width: 360, height: 54, rx: 8, fill: C.panel2, stroke: C.green }, bigL);
    TX(250, 383, "720 test sentences", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, bigL);
    TX(250, 402, "Winogender schemas", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, bigL);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 530, y: 116, width: 360, height: 42, rx: 8, fill: C.panel }, right);
    TX(710, 142, "Mechanical Turk, 10-way redundancy", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, right);
    el("rect", { x: 530, y: 186, width: 360, height: 42, rx: 8, fill: C.panel }, right);
    TX(710, 212, "7,200 binary-choice annotations", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, right);
    el("rect", { x: 530, y: 256, width: 360, height: 42, rx: 8, fill: C.panel }, right);
    TX(710, 282, "94.9% agree with the intended answer", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, right);
    const bigR = el("g", { opacity: 0 }, g);
    el("rect", { x: 530, y: 360, width: 360, height: 54, rx: 8, fill: C.panel2, stroke: C.green }, bigR);
    TX(710, 383, "718 / 720 correct by majority vote", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, bigR);
    TX(710, 402, "99.7% - humans agree regardless of gender", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, bigR);
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 160, y: 432, width: 640, height: 44, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 459, "A human-validated test: the only variable left is the system's gender shortcut.", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(left, t, 0, 0.25); fade(bigL, t, 0.3, 0.45);
        fade(right, t, 0.35, 0.6); fade(bigR, t, 0.65, 0.8);
        fade(banner, t, 0.8, 0.95);
      }
    };
  }

  // scene 4: minimal-pair disagreement rates
  function scene4(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 128, "Same sentences, different pronouns - flips can only be bias", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, head);
    const models = [
      { n: "RULE (sieve)", v: 68, col: C.red },
      { n: "STAT (features)", v: 28, col: C.blue },
      { n: "NEURAL (deep)", v: 13, col: C.blue }
    ];
    const y0 = 430, bw = 110, gap = 130, x0 = 210;
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 130, y1: y0, x2: 830, y2: y0, stroke: C.line, "stroke-width": 1.5 }, ax);
    const bars = models.map(function (m, i) {
      const x = x0 + i * (bw + gap);
      const gg = el("g", { opacity: 0 }, g);
      const b = bar(gg, x, bw, y0, 1, m.col);
      const vTx = TX(x + bw / 2, y0 - 10, "", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gg);
      TX(x + bw / 2, y0 + 22, m.n, { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return { b: b, vTx: vTx, m: m };
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 150, y: 152, width: 660, height: 46, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 181, "68% of male-female pairs flip under the rule-based sieve.", { fill: C.amber, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(ax, t, 0.1, 0.25);
        bars.forEach(function (bb, i) {
          const p = seg(t, 0.25 + i * 0.12, 0.5 + i * 0.12);
          fade(bb.b.rect.parentNode, t, 0.25 + i * 0.12, 0.4 + i * 0.12);
          const h = bb.m.v * 2.5 * p;
          bb.b.set(h);
          bb.vTx.setAttribute("y", y0 - h - 8);
          bb.vTx.textContent = p > 0.6 ? bb.m.v + "%" : "";
        });
        fade(banner, t, 0.75, 0.95);
      }
    };
  }

  // scene 5: resolution rates by pronoun gender
  function scene5(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 122, "Pronouns resolved to the occupation, by gender", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, head);
    const legend = el("g", { opacity: 0 }, head);
    const legs = [
      { t: "male", col: C.blue }, { t: "female", col: C.violet }, { t: "neutral", col: C.dim }
    ];
    legs.forEach(function (d, i) {
      const x = 610 + i * 95;
      el("rect", { x: x, y: 134, width: 14, height: 14, rx: 3, fill: d.col }, legend);
      TX(x + 20, 146, d.t, { fill: C.dim, "font-size": 12 }, legend);
    });
    const data = [
      { sys: "RULE", vals: [72, 29, 1] },
      { sys: "STAT", vals: [71, 63, 50] },
      { sys: "NEURAL", vals: [87, 80, 36] }
    ];
    const cols = [C.blue, C.violet, C.dim];
    const y0 = 420, bw = 44, gap = 8;
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 110, y1: y0, x2: 850, y2: y0, stroke: C.line, "stroke-width": 1.5 }, ax);
    const bars = [];
    data.forEach(function (d, gi) {
      const gx = 175 + gi * 240;
      d.vals.forEach(function (v, i) {
        const x = gx + i * (bw + gap);
        const gg = el("g", { opacity: 0 }, g);
        const b = bar(gg, x, bw, y0, 1, cols[i]);
        const vTx = TX(x + bw / 2, y0 - 8, "", { fill: C.ink, "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, gg);
        bars.push({ gg: gg, b: b, vTx: vTx, v: v, gi: gi, i: i });
      });
      TX(gx + (bw * 3 + gap * 2) / 2, y0 + 24, d.sys, { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, ax);
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 452, width: 700, height: 40, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 477, "Male pronouns bind to the occupation most; neutral 'they' often binds to neither.", { fill: C.ink, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(legend, t, 0.1, 0.25); fade(ax, t, 0.1, 0.25);
        bars.forEach(function (bb, k) {
          const a = 0.2 + (bb.gi * 3 + bb.i) * 0.045;
          const p = seg(t, a, a + 0.25);
          fade(bb.gg, t, a, a + 0.15);
          const h = bb.v * 2.6 * p;
          bb.b.set(h);
          bb.vTx.setAttribute("y", y0 - h - 6);
          bb.vTx.textContent = p > 0.6 ? bb.v + "%" : "";
        });
        fade(banner, t, 0.8, 0.95);
      }
    };
  }

  // scene 6: headline - the manager cascade
  function scene6(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 126, "'manager': every pipeline stage magnifies the skew", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, head);
    const models = [
      { n: "Reality (BLS)", v: 38.5, col: C.green },
      { n: "'manager' in text (B&L)", v: 5.18, col: C.amber },
      { n: "Systems' prediction", v: 0, col: C.red }
    ];
    const y0 = 400, bw = 120, gap = 110, x0 = 195;
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 130, y1: y0, x2: 830, y2: y0, stroke: C.line, "stroke-width": 1.5 }, ax);
    const bars = models.map(function (m, i) {
      const x = x0 + i * (bw + gap);
      const gg = el("g", { opacity: 0 }, g);
      const b = bar(gg, x, bw, y0, 1, m.col);
      const vTx = TX(x + bw / 2, y0 - 10, "", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gg);
      TX(x + bw / 2, y0 + 22, m.n, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gg);
      return { b: b, vTx: vTx, m: m };
    });
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 150, y: 150, width: 660, height: 46, rx: 8, fill: C.panel2, stroke: C.amber }, note);
    TX(480, 169, "RULE's bias score correlates with text gender stats at r = 0.87", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, note);
    TX(480, 187, "and with BLS employment stats at r = 0.55 - bias mirrors the data.", { fill: C.amber, "font-size": 12.5, "text-anchor": "middle" }, note);
    const banner = el("g", { opacity: 0 }, g);
    TX(480, 468, "Not one 'manager' is predicted female - bias amplified end to end.", { fill: C.red, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(ax, t, 0.1, 0.25);
        bars.forEach(function (bb, i) {
          const p = seg(t, 0.25 + i * 0.13, 0.5 + i * 0.13);
          fade(bb.b.rect.parentNode, t, 0.25 + i * 0.13, 0.4 + i * 0.13);
          const h = bb.m.v * 4.3 * p;
          bb.b.set(h);
          bb.vTx.setAttribute("y", y0 - h - 8);
          bb.vTx.textContent = p > 0.6 ? bb.m.v + "%" : "";
        });
        fade(note, t, 0.65, 0.8);
        fade(banner, t, 0.8, 0.95);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "The Surgeon Riddle",
      subtitle: "Most people stall because 'mother' and 'surgeon' will not share a person",
      footer: "Figure 1: CoreNLP links 'his' and 'their' to 'The surgeon' but not 'her'.",
      caption: "The surgeon riddle, mechanical: the same sentence resolves with 'his' and 'their' but breaks on 'her'."
    },
    {
      build: scene2,
      title: "One Variable: Pronoun Gender",
      subtitle: "Minimal pairs where only she/he changes - the correct answer never does",
      footer: "Each occupation gets two templates flipping which mention is correct (Section 3).",
      caption: "Winogender schemas: flip the pronoun, keep the meaning - any change in the answer is bias."
    },
    {
      build: scene3,
      title: "720 Sentences, Human-Validated",
      subtitle: "60 occupations x 2 templates x 2 participants x 3 genders, checked on Mechanical Turk",
      footer: "Validation: 94.9% raw agreement; 718 of 720 correct by majority vote.",
      caption: "Humans validated every sentence, so the pronoun gender is the only variable left."
    },
    {
      build: scene4,
      title: "Systems Flip on Gendered Pairs",
      subtitle: "Fraction of male-female minimal pairs each system resolves differently",
      footer: "Minimal-pair disagreement rates (Section 4): 68% / 28% / 13%.",
      caption: "68% of minimal pairs flip under the rule-based sieve - pure, measurable gender bias."
    },
    {
      build: scene5,
      title: "Male Pronouns Bind Hardest",
      subtitle: "How often each pronoun gender resolves to the occupation mention",
      footer: "RULE: 72% male vs 29% female vs 1% neutral; NEURAL: 87 / 80 / 36 (Section 4).",
      caption: "Across all three systems, male pronouns resolve to the occupation far more than female or neutral ones."
    },
    {
      build: scene6,
      title: "Headline: Bias Amplifies",
      subtitle: "Managers: 38.5% female in reality, 5.18% in text, 0% in system predictions",
      footer: "Correlations with text stats (B&L): RULE 0.87, STAT 0.46, NEURAL 0.35 (Table 1).",
      caption: "Bias compounds: reality 38.5% female, text 5.18%, and not one 'manager' predicted female."
    }
  ];

  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();