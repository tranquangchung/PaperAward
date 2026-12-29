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

  // scene 1: the problem - functional vs formal competence
  function scene1(root) {
    const g = el("g", {}, root);
    const llm = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 160, width: 240, height: 160, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 2 }, llm);
    TX(190, 210, "Multilingual LLM", { fill: C.ink, "font-size": 19, "font-weight": 800, "text-anchor": "middle" }, llm);
    TX(190, 240, "trained on ~100 languages", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, llm);
    TX(190, 264, "but how well does it", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, llm);
    TX(190, 284, "actually know each one?", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, llm);
    const tested = el("g", { opacity: 0 }, g);
    el("rect", { x: 390, y: 130, width: 500, height: 86, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, tested);
    TX(410, 160, "TESTED: functional competence", { fill: C.green, "font-size": 14, "font-weight": 800 }, tested);
    TX(410, 184, "perplexity, translation, summarization, task benchmarks", { fill: C.dim, "font-size": 13 }, tested);
    TX(410, 204, "- mixes grammar with world knowledge, coarse and aggregate", { fill: C.dim, "font-size": 12 }, tested);
    const untested = el("g", { opacity: 0 }, g);
    el("rect", { x: 390, y: 240, width: 500, height: 86, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, untested);
    TX(410, 270, "UNTESTED: formal competence", { fill: C.red, "font-size": 14, "font-weight": 800 }, untested);
    TX(410, 294, "which constructions does the model master, per language?", { fill: C.dim, "font-size": 13 }, untested);
    TX(410, 314, "minimal-pair tests exist almost only for English", { fill: C.dim, "font-size": 12 }, untested);
    const ar = el("g", { opacity: 0 }, g);
    arrow(315, 240, 382, 240, C.dim, ar);
    const b = banner(g, "Grammar needs its own test", "a benchmark that isolates rules from content - in ~100 languages at once", C.teal, 436);
    return {
      update: function (t) {
        fade(llm, t, 0.05, 0.22);
        fade(ar, t, 0.2, 0.32);
        fade(tested, t, 0.28, 0.45);
        fade(untested, t, 0.45, 0.62);
        fade(b, t, 0.72, 0.88);
      }
    };
  }

  // scene 2: the four-stage pipeline
  function scene2(root) {
    const g = el("g", {}, root);
    const stages = [
      ["1", "Candidates", "nsubj NOUN-VERB", "filters on UD", C.green],
      ["2", "Validate", "agreement real?", "Eq. 1 + binomial test", C.amber],
      ["3", "Inflect", "flip one feature", "UniMorph forms", C.blue],
      ["4", "Balance", "100 pairs / cond.", "inverse-prob. sampling", C.violet]
    ];
    const sgs = stages.map(function (s, i) {
      const sg = el("g", { opacity: 0 }, g);
      const x = 62 + i * 218;
      el("rect", { x: x, y: 150, width: 190, height: 130, rx: 10, fill: C.panel, stroke: s[4], "stroke-width": 1.5 }, sg);
      el("rect", { x: x + 14, y: 164, width: 26, height: 26, rx: 13, fill: s[4] }, sg);
      TX(x + 27, 182, s[0], { fill: C.bg, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(x + 95, 218, s[1], { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(x + 95, 242, s[2], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, sg);
      TX(x + 95, 262, s[3], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, sg);
      if (i < 3) arrow(x + 194, 215, x + 214, 215, C.line, sg);
      return sg;
    });
    const inp = el("g", { opacity: 0 }, g);
    el("rect", { x: 200, y: 300, width: 260, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, inp);
    TX(330, 320, "Universal Dependencies", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, inp);
    TX(330, 336, "167 treebank languages", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, inp);
    const inp2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 560, y: 300, width: 200, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, inp2);
    TX(660, 320, "UniMorph", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, inp2);
    TX(660, 336, "inflection tables", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, inp2);
    arrow(330, 298, 200, 284, C.line, inp);
    arrow(660, 298, 700, 284, C.line, inp2);
    const out = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 100, width: 700, height: 36, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, out);
    TX(480, 124, "128,321 minimal pairs \u00b7 101 languages \u00b7 fully automatic", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, out);
    const b = banner(g, "One pipeline, any language with a treebank", "from 1.4 million raw candidates down to 100 balanced pairs per agreement condition", C.green, 436);
    return {
      update: function (t) {
        sgs.forEach(function (sg, i) { fade(sg, t, 0.05 + i * 0.12, 0.2 + i * 0.12); });
        fade(inp, t, 0.15, 0.3);
        fade(inp2, t, 0.35, 0.5);
        fade(out, t, 0.55, 0.72);
        fade(b, t, 0.75, 0.9);
      }
    };
  }

  // scene 3: agreement validation via Equation 1
  function scene3(root) {
    const g = el("g", {}, root);
    const box = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 120, width: 820, height: 120, rx: 10, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, box);
    TX(480, 152, "Is the agreement real? Collocation frequency test", { fill: C.amber, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, box);
    TX(480, 186, "P(agr = x | nom = x, order)  \u2248  1   ?", { fill: C.ink, "font-size": 22, "font-weight": 800, "text-anchor": "middle" }, box);
    TX(480, 216, "count both forms in a large corpus of the language; keep the pair only if", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, box);
    TX(480, 234, "the agreement form is overwhelmingly likely with that context (binomial test)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, box);
    const rows = [
      ["French", "la maison bleue", "agreement obligatory", C.green, "keep"],
      ["Dutch", "de rode auto", "agreement obligatory", C.green, "keep"],
      ["Turkish", "k\u0131rm\u0131z araba", "adjective never agrees", C.red, "different condition"]
    ];
    const rgs = rows.map(function (r, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 270 + i * 44;
      el("rect", { x: 70, y: y, width: 820, height: 36, rx: 6, fill: C.panel2 }, rg);
      TX(90, y + 24, r[0], { fill: C.ink, "font-size": 14, "font-weight": 700 }, rg);
      TX(220, y + 24, '"' + r[1] + '"', { fill: C.dim, "font-size": 13 }, rg);
      TX(560, y + 24, r[2], { fill: r[3], "font-size": 13 }, rg);
      TX(860, y + 24, r[4], { fill: r[3], "font-size": 12, "font-weight": 700, "text-anchor": "end" }, rg);
      return rg;
    });
    const b = banner(g, "Conditions verified per language, not copied over", "23 agreement phenomena \u00b7 only where the pattern genuinely holds in that language", C.blue, 436);
    return {
      update: function (t) {
        fade(box, t, 0.05, 0.22);
        rgs.forEach(function (rg, i) { fade(rg, t, 0.25 + i * 0.12, 0.4 + i * 0.12); });
        fade(b, t, 0.7, 0.86);
      }
    };
  }

  // scene 4: the evaluation loop
  function scene4(root) {
    const g = el("g", {}, root);
    const pair = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 130, width: 330, height: 64, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, pair);
    TX(255, 158, "Elle est partie", { fill: C.green, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, pair);
    TX(255, 178, "grammatical  (feminine participle)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pair);
    const pair2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 214, width: 330, height: 64, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, pair2);
    TX(255, 242, "Elle est parti", { fill: C.red, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, pair2);
    TX(255, 262, "ungrammatical  (masculine participle)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pair2);
    const arrowg = el("g", { opacity: 0 }, g);
    arrow(428, 203, 540, 203, C.dim, arrowg);
    TX(484, 190, "1 feature differs", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, arrowg);
    const model = el("g", { opacity: 0 }, g);
    el("rect", { x: 550, y: 150, width: 150, height: 106, rx: 10, fill: C.panel2, stroke: C.violet, "stroke-width": 2 }, model);
    TX(625, 195, "Model M", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, model);
    TX(625, 218, "P(s+) vs P(s\u2212)", { fill: C.violet, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, model);
    TX(625, 238, "same content,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, model);
    TX(625, 252, "grammar only", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, model);
    const scores = el("g", { opacity: 0 }, g);
    el("rect", { x: 740, y: 130, width: 170, height: 146, rx: 8, fill: C.panel, stroke: C.line }, scores);
    TX(825, 158, "Score", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, scores);
    TX(825, 186, "Acc: P(s+) > P(s\u2212)?", { fill: C.blue, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, scores);
    TX(825, 204, "counted over all pairs", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, scores);
    TX(825, 232, "\u0394: log-ratio margin", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, scores);
    TX(825, 250, "how strongly correct", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, scores);
    const ar2 = el("g", { opacity: 0 }, g);
    arrow(704, 203, 736, 203, C.dim, ar2);
    const b = banner(g, "Chance level is 50%", "128,321 pairs, balanced by design, so accuracy is directly comparable across 101 languages", C.amber, 436);
    return {
      update: function (t) {
        fade(pair, t, 0.05, 0.2);
        fade(pair2, t, 0.15, 0.3);
        fade(arrowg, t, 0.28, 0.4);
        fade(model, t, 0.35, 0.5);
        fade(ar2, t, 0.48, 0.58);
        fade(scores, t, 0.55, 0.7);
        fade(b, t, 0.74, 0.9);
      }
    };
  }

  // scene 5: size helps, post-training hurts
  function scene5(root) {
    const g = el("g", {}, root);
    const axes = el("g", { opacity: 0 }, g);
    el("line", { x1: 110, y1: 380, x2: 480, y2: 380, stroke: C.line, "stroke-width": 1.5 }, axes);
    el("line", { x1: 110, y1: 380, x2: 110, y2: 140, stroke: C.line, "stroke-width": 1.5 }, axes);
    TX(295, 404, "model size (parameters, log scale)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, axes);
    TX(78, 260, "Acc %", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, axes);
    const fams = [
      ["Llama3", C.blue, 0.12],
      ["Qwen3", C.violet, 0.32],
      ["Gemma3", C.green, 0.52],
      ["OLMo2", C.amber, 0.72]
    ];
    const famGs = [];
    fams.forEach(function (f, i) {
      const gg = el("g", { opacity: 0 }, g);
      famGs.push(gg);
      const pts = [[130 + f[2] * 300, 300], [240 + f[2] * 250, 230]];
      el("line", { x1: pts[0][0], y1: pts[0][1], x2: pts[1][0], y2: pts[1][1], stroke: f[1], "stroke-width": 2.5 }, gg);
      el("circle", { cx: pts[0][0], cy: pts[0][1], r: 5, fill: f[1] }, gg);
      el("circle", { cx: pts[1][0], cy: pts[1][1], r: 5, fill: f[1] }, gg);
      TX(pts[0][0], pts[0][1] + 22, f[0], { fill: f[1], "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gg);
    });
    const beta = el("g", { opacity: 0 }, g);
    el("rect", { x: 530, y: 140, width: 380, height: 110, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, beta);
    TX(720, 172, "Bigger helps", { fill: C.blue, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, beta);
    TX(720, 200, "size:  \u03b2 = +4.30  (t = 15.88)", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, beta);
    TX(720, 226, "Llama3 8B \u2192 70B:  86.9% \u2192 90.2%", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, beta);
    const pt = el("g", { opacity: 0 }, g);
    el("rect", { x: 530, y: 264, width: 380, height: 110, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, pt);
    TX(720, 296, "Chat hurts grammar", { fill: C.red, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, pt);
    TX(720, 324, "post-training:  \u03b2 = \u22123.29  (t = \u22126.47)", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pt);
    TX(720, 350, "chat models score below their base versions", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, pt);
    const b = banner(g, "One regression, R\u00b2 = 0.936", "two forces fight: more parameters raise accuracy, alignment training lowers it", C.teal, 436);
    return {
      update: function (t) {
        fade(axes, t, 0.05, 0.18);
        famGs.forEach(function (fg, i) { fade(fg, t, 0.15 + i * 0.09, 0.28 + i * 0.09); });
        fade(beta, t, 0.5, 0.66);
        fade(pt, t, 0.62, 0.78);
        fade(b, t, 0.8, 0.92);
      }
    };
  }

  // scene 6: headline - tiny Goldfish beats giants on some languages
  function scene6(root) {
    const g = el("g", {}, root);
    const rows = [
      ["Goldfish-125M", 93.8, C.teal, "14/101 best"],
      ["Llama3-70B base", 90.2, C.blue, "2/101 best"],
      ["Gemma3-27B base", 90.2, C.green, "3/101 best"],
      ["Llama3-8B base", 86.9, C.dim, "0/101 best"]
    ];
    const zeroX = 250, scale = 15;
    const rowGs = rows.map(function (r, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 130 + i * 66;
      const w = (r[1] - 80) * scale;
      TX(238, y + 24, r[0], { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "end" }, rg);
      el("rect", { x: zeroX, y: y, width: w, height: 34, rx: 4, fill: r[2], opacity: 0.85 }, rg);
      TX(zeroX + w + 10, y + 23, r[1].toFixed(1) + "   " + r[3], { fill: C.ink, "font-size": 13, "font-weight": 700 }, rg);
      return rg;
    });
    el("line", { x1: zeroX, y1: 122, x2: zeroX, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(zeroX + 8, 416, "avg accuracy over languages it is evaluated on (Table 3)", { fill: C.dim, "font-size": 12 }, g);
    const call = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 130, width: 270, height: 160, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, call);
    TX(775, 168, "Goldfish-125M", { fill: C.teal, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, call);
    TX(775, 200, "beats 70B LLMs on", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, call);
    TX(775, 232, "14 languages", { fill: C.ink, "font-size": 22, "font-weight": 800, "text-anchor": "middle" }, call);
    TX(775, 262, "of 101, vs 2\u20133 for the giants", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, call);
    const b = banner(g, "Small and focused > big and broad", "a 125M monolingual model trained on grammar can top LLMs 560x its size on their own turf", C.teal, 436);
    return {
      update: function (t) {
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.06 + i * 0.11, 0.2 + i * 0.11); });
        fade(call, t, 0.52, 0.68);
        fade(b, t, 0.74, 0.9);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Do multilingual LLMs know grammar?",
      subtitle: "Benchmarks measure functional competence - translating, summarizing - but formal competence is tested only for English",
      footer: "Minimal pairs isolate grammar from content, yet before MultiBLiMP they existed almost only for English",
      caption: "Multilingual LLMs can translate and summarize across ~100 languages, but those tests mix grammar with world knowledge. Formal competence - knowing which constructions a language actually has - had minimal-pair tests for almost only English."
    },
    {
      build: scene2,
      title: "A fully automatic creation pipeline",
      subtitle: "Four stages from Universal Dependencies treebanks: candidates, validation, inflection, balancing",
      footer: "1.4M raw candidates distilled to 128,321 minimal pairs across 101 languages, 100 per agreement condition",
      caption: "Stage 1 extracts nsubj noun-verb candidates from 167 UD treebanks. Stage 2 validates that agreement is real. Stage 3 flips one feature with UniMorph inflection tables. Stage 4 samples down to at most 100 pairs per condition, inverse to natural frequency."
    },
    {
      build: scene3,
      title: "Validating agreement with corpus statistics",
      subtitle: "Keep a pattern only if a large corpus shows the agreeing form is near-certain in that context",
      footer: "Each condition tested per language with a binomial test; optional-agreement languages get separate conditions",
      caption: "Equation 1 asks: given a noun phrase, how likely is the agreeing adjective or participle? French 'la maison bleue' passes; Turkish red cars never agree, so that pattern belongs to a different condition. 23 phenomena checked language by language."
    },
    {
      build: scene4,
      title: "The evaluation: one feature at a time",
      subtitle: "Each pair differs in exactly one grammatical feature; the model must prefer the grammatical sentence",
      footer: "Accuracy = share of pairs where P(grammatical) > P(ungrammatical); delta measures the log-probability margin",
      caption: "For 'Elle est partie' vs 'Elle est parti', only gender differs. A model that knows French agrees scores both. Averaged over 128,321 balanced pairs, chance is 50% - so scores are directly comparable across all 101 languages."
    },
    {
      build: scene5,
      title: "Size helps, chat training hurts",
      subtitle: "Regressing accuracy on size and post-training: two forces with opposite signs",
      footer: "Llama3 8B \u2192 70B: 86.9% \u2192 90.2%; but chat versions consistently score below their base counterparts",
      caption: "Figure 6: within model families, bigger is better (beta +4.30) and accuracy rises with size for Llama3, Qwen3, Gemma3 and OLMo2. But instruction tuning lowers formal-grammar accuracy (beta -3.29) - alignment trades rule knowledge for helpfulness."
    },
    {
      build: scene6,
      title: "Headline: 125M beats 70B on some languages",
      subtitle: "Average MultiBLiMP accuracy from Table 3, plus how many of the 101 languages each model wins",
      footer: "Monolingual Goldfish-125M is significantly best on 14 languages - more than any LLM, including Llama3-70B",
      caption: "The headline: Goldfish-125M, a tiny monolingual model, is significantly the best on 14 of 101 languages - versus 2 for Llama3-70B. On the languages it was built for, focused grammar training beats hundreds of billions of parameters."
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
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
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
