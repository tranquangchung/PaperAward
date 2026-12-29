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
  const TITLE = "Story Cloze Test";
  const SUB = "50k everyday stories, a binary ending choice - and why shallow models sat near coin flip";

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

  // scene 1: the old test could be gamed
  function scene1(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Script learning had no honest yardstick", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 400, height: 210, rx: 10, fill: C.panel, stroke: C.line }, left);
    TX(80, 182, "Old test: Narrative Cloze", { fill: C.blue, "font-size": 16, "font-weight": 700 }, left);
    TX(80, 212, "Predict the held-out event in a chain:", { fill: C.dim, "font-size": 14 }, left);
    el("rect", { x: 80, y: 228, width: 360, height: 44, rx: 8, fill: C.panel2 }, left);
    TX(95, 255, "{X threw, pulled X, told X, ???, X completed}", { fill: C.ink, "font-size": 13 }, left);
    TX(80, 302, "Frequency trick: always answer 'X said'", { fill: C.dim, "font-size": 14 }, left);
    TX(80, 324, "- an extremely strong baseline.", { fill: C.dim, "font-size": 14 }, left);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 150, width: 400, height: 210, rx: 10, fill: C.panel, stroke: C.line }, right);
    TX(520, 182, "The problem", { fill: C.red, "font-size": 16, "font-weight": 700 }, right);
    TX(520, 212, "Models score high by gaming the test:", { fill: C.dim, "font-size": 14 }, right);
    TX(520, 234, "parroting corpus frequency, not learning", { fill: C.dim, "font-size": 14 }, right);
    TX(520, 256, "commonsense about how events unfold.", { fill: C.dim, "font-size": 14 }, right);
    TX(520, 296, "Higher scores no longer meant deeper", { fill: C.red, "font-size": 14 }, right);
    TX(520, 318, "understanding - so progress stalled.", { fill: C.red, "font-size": 14 }, right);
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 180, y: 392, width: 600, height: 52, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 414, "What is needed: an evaluation that rewards", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 434, "commonsense - a corpus AND a new test.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(left, t, 0.15, 0.4); fade(right, t, 0.45, 0.7); fade(banner, t, 0.75, 0.95);
      }
    };
  }

  // scene 2: ROCStories pipeline
  function scene2(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "ROCStories: crowdsource 50k five-sentence stories", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const boxes = [
      { x: 60, w: 270, t: "AMT prompt", l1: "coherent story, clear beginning", l2: "and ending, 70 chars / sentence", col: C.blue },
      { x: 365, w: 270, t: "Quality control", l1: "qualification test + per-story", l2: "feedback + bonuses for writers", col: C.violet },
      { x: 670, w: 230, t: "49,255 approved", l1: "932 workers - 26 cents", l2: "per story (Table 2)", col: C.green }
    ];
    const bxs = boxes.map(function (bx) {
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: bx.x, y: 150, width: bx.w, height: 108, rx: 10, fill: C.panel, stroke: bx.col }, gg);
      TX(bx.x + bx.w / 2, 178, bx.t, { fill: bx.col, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(bx.x + bx.w / 2, 204, bx.l1, { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      TX(bx.x + bx.w / 2, 224, bx.l2, { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return gg;
    });
    const arrows = el("g", { opacity: 0 }, g);
    el("line", { x1: 332, y1: 204, x2: 360, y2: 204, stroke: C.dim, "stroke-width": 2 }, arrows);
    el("polygon", { points: "360,199 370,204 360,209", fill: C.dim }, arrows);
    el("line", { x1: 637, y1: 204, x2: 665, y2: 204, stroke: C.dim, "stroke-width": 2 }, arrows);
    el("polygon", { points: "665,199 675,204 665,209", fill: C.dim }, arrows);
    const story = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 288, width: 720, height: 156, rx: 10, fill: C.panel, stroke: C.line }, story);
    TX(140, 316, "A real story from the corpus (Table 1):", { fill: C.teal, "font-size": 13.5, "font-weight": 700 }, story);
    const lines = [
      "Miley was in middle school. She usually got good grades in school.",
      "Once Miley made a mistake and cheated in one of her exams.",
      "She tried to hide the truth from her parents.",
      "After her parents found out, they grounded her for a month."
    ];
    lines.forEach(function (ln, i) { TX(140, 342 + i * 22, ln, { fill: C.ink, "font-size": 13.5 }, story); });
    TX(140, 432, "Every link between these sentences is causal or temporal commonsense.", { fill: C.dim, "font-size": 12.5, "font-style": "italic" }, story);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15);
        bxs.forEach(function (gg, i) { fade(gg, t, 0.12 + i * 0.16, 0.28 + i * 0.16); });
        fade(arrows, t, 0.4, 0.55); fade(story, t, 0.6, 0.9);
      }
    };
  }

  // scene 3: the Story Cloze Test
  function scene3(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Story Cloze: four sentences, two endings, one right", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const ctx = el("g", { opacity: 0 }, g);
    el("rect", { x: 150, y: 146, width: 660, height: 148, rx: 10, fill: C.panel, stroke: C.line }, ctx);
    TX(170, 172, "Context:", { fill: C.blue, "font-size": 13.5, "font-weight": 700 }, ctx);
    const clines = [
      "Tom and Sheryl have been together for two years. One day, they went to",
      "a carnival together. He won her several stuffed bears, and bought her",
      "funnel cakes. When they reached the Ferris wheel, he got down on one knee."
    ];
    clines.forEach(function (ln, i) { TX(170, 196 + i * 22, ln, { fill: C.ink, "font-size": 13.5 }, ctx); });
    const ends = el("g", { opacity: 0 }, g);
    el("rect", { x: 150, y: 312, width: 320, height: 88, rx: 10, fill: C.panel, stroke: C.green }, ends);
    TX(310, 338, "Right ending", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, ends);
    TX(310, 362, "'Tom asked Sheryl to marry him.'", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, ends);
    TX(310, 384, "what a carnival proposal suggests", { fill: C.dim, "font-size": 11.5, "font-style": "italic", "text-anchor": "middle" }, ends);
    el("rect", { x: 490, y: 312, width: 320, height: 88, rx: 10, fill: C.panel, stroke: C.red }, ends);
    TX(650, 338, "Wrong ending", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, ends);
    TX(650, 362, "'He wiped mud off of his boot.'", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, ends);
    TX(650, 384, "sensible on its own - but no carnival link", { fill: C.dim, "font-size": 11.5, "font-style": "italic", "text-anchor": "middle" }, ends);
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 160, y: 420, width: 640, height: 50, rx: 8, fill: C.panel2 }, banner);
    TX(480, 441, "Both endings must share a character and read realistically alone,", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 460, "so keyword overlap and frequency baselines have no lever.", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(ctx, t, 0.15, 0.45); fade(ends, t, 0.5, 0.8); fade(banner, t, 0.8, 1);
      }
    };
  }

  // scene 4: double verification funnel
  function scene4(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Double verification keeps only unambiguous cases", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const stages = [
      { x: 70, y: 170, w: 250, t: "13,500 cases", l: "first four sentences shown;", col: C.blue },
      { x: 360, y: 205, w: 250, t: "27,000 full stories", l: "3 workers rate each {-1, 0, 1}", col: C.violet },
      { x: 650, y: 240, w: 240, t: "3,742 verified", l: "right = all 1s, wrong = all 0s", col: C.green }
    ];
    const bxs = stages.map(function (st) {
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: st.x, y: st.y, width: st.w, height: 96, rx: 10, fill: C.panel, stroke: st.col }, gg);
      TX(st.x + st.w / 2, st.y + 30, st.t, { fill: st.col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(st.x + st.w / 2, st.y + 56, st.l, { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      TX(st.x + st.w / 2, st.y + 76, st.col === C.green ? "split into validation + test" : "", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return gg;
    });
    const arrows = el("g", { opacity: 0 }, g);
    el("line", { x1: 322, y1: 218, x2: 356, y2: 240, stroke: C.dim, "stroke-width": 2 }, arrows);
    el("polygon", { points: "352,244 360,248 352,234", fill: C.dim }, arrows);
    el("line", { x1: 612, y1: 253, x2: 646, y2: 275, stroke: C.dim, "stroke-width": 2 }, arrows);
    el("polygon", { points: "642,279 650,283 642,269", fill: C.dim }, arrows);
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 160, y: 380, width: 640, height: 76, rx: 8, fill: C.panel2 }, note);
    TX(480, 406, "Boundary cases are removed, so accuracy measures understanding,", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, note);
    TX(480, 428, "not annotation noise - and humans reach 1.0 by construction.", { fill: C.amber, "font-size": 13.5, "text-anchor": "middle" }, note);
    TX(480, 448, "Original test stories are removed from the ROCStories corpus.", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15);
        bxs.forEach(function (gg, i) { fade(gg, t, 0.12 + i * 0.18, 0.3 + i * 0.18); });
        fade(arrows, t, 0.4, 0.6); fade(note, t, 0.7, 0.95);
      }
    };
  }

  // scene 5: baselines near coin flip
  function scene5(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Test-set accuracy: everyone hovers near 0.5", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const models = [
      { n: "Constant", v: 0.513, col: C.red },
      { n: "Frequency", v: 0.520, col: C.blue },
      { n: "N-gram", v: 0.494, col: C.blue },
      { n: "GenSim", v: 0.539, col: C.blue },
      { n: "Skip-th.", v: 0.522, col: C.blue },
      { n: "Chains", v: 0.494, col: C.blue },
      { n: "DSSM", v: 0.585, col: C.green }
    ];
    const y0 = 430, x0 = 110, bw = 74, gap = 30;
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 90, y1: y0, x2: 880, y2: y0, stroke: C.line, "stroke-width": 1.5 }, ax);
    const randY = y0 - (0.5 - 0.45) * 700;
    el("line", { x1: 90, y1: randY, x2: 880, y2: randY, stroke: C.amber, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, ax);
    TX(884, randY + 4, "coin flip", { fill: C.amber, "font-size": 12 }, ax);
    const bars = models.map(function (m, i) {
      const x = x0 + i * (bw + gap);
      const gg = el("g", { opacity: 0 }, g);
      const b = bar(gg, x, bw, y0, 1, m.col);
      const vTx = TX(x + bw / 2, y0 - 10, "", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(x + bw / 2, y0 + 20, m.n, { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, gg);
      return { b: b, vTx: vTx, m: m };
    });
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(ax, t, 0.1, 0.3);
        bars.forEach(function (bb, i) {
          const p = seg(t, 0.25 + i * 0.08, 0.5 + i * 0.08);
          fade(bb.b.rect.parentNode, t, 0.25 + i * 0.08, 0.4 + i * 0.08);
          const h = (bb.m.v - 0.45) * 700 * p;
          bb.b.set(h);
          bb.vTx.setAttribute("y", y0 - h - 8);
          bb.vTx.textContent = p > 0.6 ? bb.m.v.toFixed(3) : "";
        });
      }
    };
  }

  // scene 6: headline
  function scene6(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Best of 2016: only 7.2 points above coin flip", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const models = [
      { n: "Constant-choose-first", v: 0.513, col: C.red },
      { n: "DSSM (best model)", v: 0.585, col: C.green },
      { n: "Human", v: 1.0, col: C.blue }
    ];
    const y0 = 420, x0 = 170, bw = 110, gap = 100;
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 120, y1: y0, x2: 850, y2: y0, stroke: C.line, "stroke-width": 1.5 }, ax);
    const bars = models.map(function (m, i) {
      const x = x0 + i * (bw + gap);
      const gg = el("g", { opacity: 0 }, g);
      const b = bar(gg, x, bw, y0, 1, m.col);
      const vTx = TX(x + bw / 2, y0 - 10, "", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, gg);
      TX(x + bw / 2, y0 + 22, m.n, { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return { b: b, vTx: vTx, m: m };
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 140, y: 152, width: 680, height: 58, rx: 8, fill: C.panel2, stroke: C.amber }, banner);
    TX(480, 175, "Why event models fail: 'go to a homeless shelter' and 'go to the beach'", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 196, "look identical once events shrink to verbs + syntax. Richer semantics needed.", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(ax, t, 0.1, 0.25);
        bars.forEach(function (bb, i) {
          const p = seg(t, 0.2 + i * 0.12, 0.45 + i * 0.12);
          fade(bb.b.rect.parentNode, t, 0.2 + i * 0.12, 0.35 + i * 0.12);
          const h = (bb.m.v - 0.45) / 0.55 * 170 * p;
          bb.b.set(h);
          bb.vTx.setAttribute("y", y0 - h - 8);
          bb.vTx.textContent = p > 0.6 ? bb.m.v.toFixed(3) : "";
        });
        fade(banner, t, 0.7, 0.9);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "The Old Test Could Be Gamed",
      subtitle: "Narrative cloze scored high with frequency tricks - no real commonsense learned",
      footer: "Frequency baselines ('always say X said') were extremely strong (Section 1).",
      caption: "The narrative cloze test rewarded corpus-frequency tricks, so the field lacked an honest measure of story understanding."
    },
    {
      build: scene2,
      title: "ROCStories: 50k Everyday Stories",
      subtitle: "Crowdsourced with strict prompts and quality control for causal, temporal everyday events",
      footer: "49,255 approved of 49,895 submissions from 932 workers (Table 2).",
      caption: "ROCStories: five-sentence daily-life stories whose sentence links are causal and temporal commonsense."
    },
    {
      build: scene3,
      title: "Story Cloze: Pick the Right Ending",
      subtitle: "Four sentences, two sensible endings - choose the one that truly follows",
      footer: "Right ending ~ entailment, wrong ending ~ contradiction (Section 4.1).",
      caption: "The Story Cloze Test: a carnival proposal story with a right and a deliberately plausible wrong ending."
    },
    {
      build: scene4,
      title: "Double Verification: Clean Cases Only",
      subtitle: "Three raters per assembled story removed every boundary case",
      footer: "Final set doubly verified: 3,742 cases, split into validation and test.",
      caption: "Two-step quality control narrows 13,500 collected cases to 3,742 unambiguous, human-verified ones."
    },
    {
      build: scene5,
      title: "Ten Baselines Near Coin Flip",
      subtitle: "Test-set accuracy: shallow and deep 2016 models all sit within a few points of 0.5",
      footer: "Accuracies from Table 6 (test set).",
      caption: "From frequency heuristics to DSSM, every model stays close to the 0.5 coin-flip line on the test set."
    },
    {
      build: scene6,
      title: "Headline: Only +7.2 Over Coin Flip",
      subtitle: "DSSM reaches 0.585 while humans hit 1.0 - richer event semantics are missing",
      footer: "Table 6: DSSM 0.585 vs constant-choose-first 0.513; humans 1.0.",
      caption: "The best 2016 model beat constant-choose-first by just 7.2 points - the task demanded deeper understanding."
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