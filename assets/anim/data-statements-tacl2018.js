(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: undocumented dataset vs documented dataset
  function scene1(root) {
    const g = el("g", {}, root);
    const gL = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 110, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.red }, gL);
    TX(260, 140, "Undocumented dataset", { fill: C.red, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gL);
    const left = ["Who spoke?            unknown", "How was it selected?      unknown", "Who labeled it?           unknown", "So who can it help?       guesswork"];
    left.forEach(function (s, i) { TX(85, 182 + i * 42, s, { fill: C.ink, "font-size": 13.5 }, gL); });
    const gR = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 110, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, gR);
    TX(700, 140, "Dataset with a statement", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gR);
    const right = ["Why it was collected, by whom", "Language variety: a BCP-47 tag", "Speaker and annotator demographics", "Provenance: how it was gathered"];
    right.forEach(function (s, i) { TX(525, 182 + i * 42, s, { fill: C.ink, "font-size": 13.5 }, gR); });
    const ban = banner(g, "Bias: systematic, unfair discrimination", "A dataset encodes its makers' social position - undocumented, that position stays invisible", C.amber, 384);
    return {
      update: function (t) {
        fade(gL, t, 0.0, 0.2);
        fade(gR, t, 0.3, 0.5);
        fade(ban, t, 0.62, 0.78);
      }
    };
  }

  // scene 2: three hidden roles
  function scene2(root) {
    const g = el("g", {}, root);
    const cols = [
      ["Curator", C.blue, ["Chose where data comes from", "Scraped ~19,000 tweets", "Twitter API, late 2015", "One TV show = 23% of data"]],
      ["Speakers", C.teal, ["Produced the actual language", "Mostly Danish L1 crowdworkers", "Ages 20-40, 3 men, 15 women", "Their dialect becomes \"the language\""]],
      ["Annotators", C.violet, ["Assigned every label", "1,065 crowdworkers + 18 experts", "Labels = their own judgments", "Disagreement stays unrecorded"]]
    ];
    const cgs = cols.map(function (col, i) {
      const gg = el("g", { opacity: 0 }, g);
      const x = 70 + i * 285;
      el("rect", { x: x, y: 110, width: 265, height: 180, rx: 10, fill: C.panel, stroke: col[1], "stroke-width": 1.5 }, gg);
      TX(x + 132, 138, col[0], { fill: col[1], "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gg);
      col[2].forEach(function (s, j) { TX(x + 16, 170 + j * 30, s, { fill: C.ink, "font-size": 11.5 }, gg); });
      arrow(x + 132, 292, 480, 330, col[1], gg);
      return gg;
    });
    const gSys = el("g", { opacity: 0 }, g);
    el("rect", { x: 280, y: 334, width: 400, height: 46, rx: 8, fill: C.panel2, stroke: C.ink }, gSys);
    TX(480, 363, "a model trained on this data", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, gSys);
    const ban = banner(g, "Three sources of bias", "Pre-existing social bias + technical bias + emergent bias, each traced to a human choice", C.amber, 404);
    return {
      update: function (t) {
        cgs.forEach(function (gg, i) { fade(gg, t, 0.02 + i * 0.1, 0.14 + i * 0.1); });
        fade(gSys, t, 0.42, 0.56);
        fade(ban, t, 0.64, 0.8);
      }
    };
  }

  // scene 3: the long-form schema A-I
  function scene3(root) {
    const g = el("g", {}, root);
    const items = [
      ["A", "Curation - why it was collected", C.blue],
      ["B", "Language - BCP-47 variety tag", C.blue],
      ["C", "Speakers - demographics of producers", C.teal],
      ["D", "Annotators - who labeled, their training", C.teal],
      ["E", "Speech situation - time, place, modality", C.violet],
      ["F", "Text - genre and topic profile", C.violet],
      ["G", "Recording quality - channel, noise", C.amber],
      ["H", "Other - anything else relevant", C.amber],
      ["I", "Provenance - full collection appendix", C.green]
    ];
    const igs = items.map(function (it, i) {
      const gg = el("g", { opacity: 0 }, g);
      const col2 = i < 5 ? 0 : 1;
      const row = i < 5 ? i : i - 5;
      const x = 70 + col2 * 420;
      const y = 118 + row * 50;
      el("rect", { x: x, y: y, width: 44, height: 40, rx: 6, fill: C.panel2, stroke: it[2] }, gg);
      TX(x + 22, y + 26, it[0], { fill: it[2], "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, gg);
      el("rect", { x: x + 52, y: y, width: 348, height: 40, rx: 6, fill: C.panel, stroke: C.line }, gg);
      TX(x + 66, y + 25, it[1], { fill: C.ink, "font-size": 12.5 }, gg);
      return gg;
    });
    const ban = banner(g, "Nine categories, written with the dataset in hand", "2-3 hours to complete - the same rigor CONSORT brought to clinical-trial reports", C.green, 400);
    return {
      update: function (t) {
        igs.forEach(function (gg, i) { fade(gg, t, 0.02 + i * 0.07, 0.1 + i * 0.07); });
        fade(ban, t, 0.72, 0.88);
      }
    };
  }

  // scene 4: two case studies
  function scene4(root) {
    const g = el("g", {}, root);
    const gL = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 110, width: 400, height: 260, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, gL);
    TX(260, 140, "Hate speech Twitter annotations", { fill: C.blue, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gL);
    const left = ["~19,000 tweets scraped, late 2015", "Tweets span Apr 2013 - Dec 2015", "1,065 crowdworkers + 18 experts", "Experts: 3 men, 15 women, Danish L1", "~23% react to one Australian TV show"];
    left.forEach(function (s, i) { TX(85, 180 + i * 36, s, { fill: C.ink, "font-size": 13 }, gL); });
    const gR = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 110, width: 400, height: 260, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gR);
    TX(700, 140, "Voices from the Rwanda Tribunal", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gR);
    const right = ["49 video interviews, 50-60 hours", "Autumn 2008, Arusha, Tanzania", "13 women and 36 men interviewed", "7 interviewers: white, native US English", "Exactly 2 words redacted, 38s untranscribed"];
    right.forEach(function (s, i) { TX(525, 180 + i * 36, s, { fill: C.ink, "font-size": 13 }, gR); });
    const ban = banner(g, "Documented, the gaps become findings", "Nearly a quarter of one famous corpus was reaction to a single TV show - invisible without a statement", C.amber, 396);
    return {
      update: function (t) {
        fade(gL, t, 0.0, 0.2);
        fade(gR, t, 0.28, 0.48);
        fade(ban, t, 0.6, 0.78);
      }
    };
  }

  // scene 5: long form -> short form workflow
  function scene5(root) {
    const g = el("g", {}, root);
    const gL = el("g", { opacity: 0 }, g);
    el("rect", { x: 80, y: 130, width: 340, height: 120, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, gL);
    TX(250, 162, "LONG FORM", { fill: C.blue, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gL);
    TX(250, 190, "2-3 hours, with the dataset", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, gL);
    TX(250, 212, "all nine categories A-I, + provenance", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gL);
    arrow(424, 190, 496, 190, C.green, g);
    const gS = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 130, width: 380, height: 120, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, gS);
    TX(690, 162, "SHORT FORM", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gS);
    TX(690, 190, "60-100 words + a pointer", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, gS);
    TX(690, 212, "required in every paper using the data", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gS);
    const gP = el("g", { opacity: 0 }, g);
    el("rect", { x: 180, y: 290, width: 600, height: 52, rx: 8, fill: C.panel2, stroke: C.line }, gP);
    TX(480, 312, "published alongside the paper", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gP);
    TX(480, 332, "long form exempt from page limits - reviewers and readers both see it", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gP);
    arrow(690, 252, 690, 272, C.dim, gP);
    arrow(690, 272, 560, 288, C.dim, gP);
    const ban = banner(g, "Reviewers check the statement like a methods section", "Authors answer for how the data was made - or admit what they do not know", C.amber, 380);
    return {
      update: function (t) {
        fade(gL, t, 0.0, 0.18);
        fade(gS, t, 0.24, 0.42);
        fade(gP, t, 0.48, 0.64);
        fade(ban, t, 0.7, 0.86);
      }
    };
  }

  // scene 6: DiseaseAlert value scenario
  function scene6(root) {
    const g = el("g", {}, root);
    const steps = [
      ["Big U Hospital builds a Twitter disease early-warning system", C.blue],
      ["Deployed in Abuja, Nigeria, to catch outbreaks early", C.teal],
      ["Third-party language ID was trained on edited US/UK English only", C.amber],
      ["Regional tweets get discarded - the system goes silent", C.red]
    ];
    const sgs = steps.map(function (s, i) {
      const gg = el("g", { opacity: 0 }, g);
      const y = 116 + i * 68;
      el("rect", { x: 180, y: y, width: 600, height: 48, rx: 8, fill: C.panel, stroke: s[1], "stroke-width": 1.5 }, gg);
      TX(480, y + 30, s[0], { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, gg);
      if (i < 3) arrow(480, y + 50, 480, y + 64, C.dim, gg);
      return gg;
    });
    const ban = banner(g, "A failure a data statement would predict", "One line about the language-ID training data flags the risk before deployment", C.amber, 400);
    return {
      update: function (t) {
        sgs.forEach(function (gg, i) { fade(gg, t, 0.04 + i * 0.14, 0.16 + i * 0.14); });
        fade(ban, t, 0.68, 0.84);
      }
    };
  }

  // scene 7: headline tiles
  function scene7(root) {
    const g = el("g", {}, root);
    const tiles = [
      ["A-I", "Nine long-form documentation categories", C.blue],
      ["60-100 w", "Short form required in every paper", C.green],
      ["3 roles", "Curator, speaker, annotator - all documented", C.violet],
      ["CONSORT", "The goal: standard reporting for NLP data", C.amber]
    ];
    const tgs = tiles.map(function (tl, i) {
      const gg = el("g", { opacity: 0 }, g);
      const tx = 80 + (i % 2) * 420;
      const ty = 116 + Math.floor(i / 2) * 126;
      el("rect", { x: tx, y: ty, width: 380, height: 106, rx: 10, fill: C.panel, stroke: tl[2], "stroke-width": 1.5 }, gg);
      TX(tx + 30, ty + 52, tl[0], { fill: tl[2], "font-size": 34, "font-weight": 800 }, gg);
      TX(tx + 30, ty + 82, tl[1], { fill: C.ink, "font-size": 14 }, gg);
      return gg;
    });
    const ban = banner(g, "Know your data - or know its limits", "Document who made the data, or state what remains unknown; either way, generalization stops being a leap", C.green, 386);
    return {
      update: function (t) {
        tgs.forEach(function (gg, i) { fade(gg, t, 0.04 + i * 0.12, 0.18 + i * 0.12); });
        fade(ban, t, 0.66, 0.84);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Undocumented data fails in silent ways",
      subtitle: "A dataset that never says who made it hides whose language the model learned - and whose it skipped",
      footer: "Bias = systematic unfair discrimination; it enters through undocumented human choices",
      caption: "Sentiment and detection models break on communities they never saw because nobody recorded who produced the training data. This paper proposes making that provenance a required, standardized part of every paper."
    },
    {
      build: scene2,
      title: "Three hidden roles shape every dataset",
      subtitle: "Curator picks the source, speakers produce the language, annotators assign labels - each injects a social position",
      footer: "Hate-speech corpus: one Australian TV show drove ~23% of the tweets; workers were mostly Danish",
      caption: "Case-study facts: ~19,000 tweets scraped in late 2015, labeled by 1,065 crowdworkers and 18 experts, mostly Danish first-language speakers aged 20-40 - and nearly a quarter reacted to a single TV show."
    },
    {
      build: scene3,
      title: "The long form: nine categories, A to I",
      subtitle: "Curation, language variety, speakers, annotators, speech situation, text, recording quality, other, provenance",
      footer: "Like CONSORT for clinical trials (begun 1993, endorsed by 70 medical journals), but for datasets",
      caption: "The schema covers why data was curated, the language variety as a BCP-47 tag, speaker and annotator demographics, the recording situation, and a full provenance appendix. Writing it takes 2-3 hours with the dataset open."
    },
    {
      build: scene4,
      title: "Two case studies, two hidden stories",
      subtitle: "The schema applied to a Twitter hate-speech corpus and the Rwanda Tribunal interviews surfaces what papers hide",
      footer: "Rwanda corpus: 49 interviews, 50-60 hours, 7 interviewers - all white, native US English speakers",
      caption: "Both well-known corpora look very different once documented: one tweet set skewed by a TV show, one interview set shaped by seven interviewers of one background, with exactly two words redacted and 38 seconds left untranslated."
    },
    {
      build: scene5,
      title: "One long form, one short form per paper",
      subtitle: "The long form is written with the dataset; every paper carries a 60-100-word short form plus a pointer",
      footer: "Page-limit exemption for the long form so the full statement never gets squeezed out",
      caption: "The workflow: authors spend 2-3 hours completing the nine-category statement, then embed a short form in the paper itself, with the long form published alongside - exempt from page limits, checkable by reviewers."
    },
    {
      build: scene6,
      title: "Scenario: disease alerts go silent in Abuja",
      subtitle: "DiseaseAlert deploys a Twitter early-warning system abroad and a training-data gap silences it",
      footer: "A third-party language ID trained on edited US/UK English discarded the regional tweets it met",
      caption: "The paper's value scenario: Big U Hospital's Twitter disease early-warning system fails in Abuja because its third-party language identifier was trained only on highly edited US/UK English - a gap a data statement would expose before deployment."
    },
    {
      build: scene7,
      title: "Data statements: CONSORT for NLP",
      subtitle: "Standard dataset reporting becomes normal science - predictable generalization, inclusive catalogs, no silent failures",
      footer: "Recommendations: short forms required at publication; an ACL working group; funding-agency data plans",
      caption: "The proposal's payoff: predictable generalization claims, datasets mappable into inclusive catalogs, and standardized reporting - with explicit caution against premature standardization before the community converges on practices."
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
