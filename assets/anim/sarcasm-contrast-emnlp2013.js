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

  // scene 1: the running example tweet and its two halves
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One tweet, two opposite readings", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const card = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 165, width: 700, height: 84, rx: 12, fill: C.panel, stroke: C.line }, card);
    const tw = el("text", { x: 480, y: 216, "font-size": 22, "text-anchor": "middle" }, card);
    const parts = [
      ["I ", C.ink, 400], ["love", C.green, 800], [" waiting forever", C.ink, 400],
      [" for the doctor ", C.ink, 400], ["#sarcasm", C.dim, 400]
    ];
    parts.forEach(function (p) {
      const ts = el("tspan", { fill: p[1], "font-weight": p[2] }, tw);
      ts.textContent = p[0];
    });
    TX(480, 238, "Figure 2 of the paper", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, card);
    const chipA = el("g", { opacity: 0 }, g);
    el("rect", { x: 165, y: 285, width: 260, height: 46, rx: 9, fill: C.panel2, stroke: C.green }, chipA);
    TX(295, 313, "positive sentiment: “love”", { fill: C.green, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, chipA);
    const chipB = el("g", { opacity: 0 }, g);
    el("rect", { x: 520, y: 285, width: 320, height: 46, rx: 9, fill: C.panel2, stroke: C.red }, chipB);
    TX(680, 313, "negative situation: “waiting forever”", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, chipB);
    const lines = el("g", { opacity: 0 }, g);
    TX(480, 392, "A sentiment lexicon sees only “love” and scores the tweet positive.", { fill: C.dim, "font-size": 15, "text-anchor": "middle" }, lines);
    TX(480, 418, "But praise aimed at waiting forever for the doctor is sarcasm, not affection.", { fill: C.ink, "font-size": 15, "text-anchor": "middle" }, lines);
    return {
      update: function (t) {
        card.setAttribute("opacity", seg(t, 0, 0.25));
        chipA.setAttribute("opacity", seg(t, 0.3, 0.55));
        chipB.setAttribute("opacity", seg(t, 0.45, 0.7));
        lines.setAttribute("opacity", seg(t, 0.65, 0.9));
      }
    };
  }

  // scene 2: sentiment-only lexicons fail (Table 2 + base rate)
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Why lexicons alone fail (Table 2)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const ANIM_ROWS = [];
    function panel(x, title, col, rows, note) {
      const pg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 150, width: 270, height: 235, rx: 10, fill: C.panel, stroke: C.line }, pg);
      TX(x + 135, 180, title, { fill: col, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pg);
      rows.forEach(function (r, i) {
        const y = 212 + i * 62;
        TX(x + 20, y, r.label, { fill: C.dim, "font-size": 12 }, pg);
        const bar = el("rect", { x: x + 20, y: y + 8, width: 0, height: 18, rx: 4, fill: r.col }, pg);
        const vt = TX(x + 26 + r.val * 2.0, y + 22, r.txt, { fill: r.col, "font-size": 13, "font-weight": 700 }, pg);
        vt.setAttribute("opacity", 0);
        ANIM_ROWS.push({ bar: bar, vt: vt, w: r.val * 2.0 });
      });
      TX(x + 135, 362, note, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pg);
      return pg;
    }
    const pA = panel(40, "Positive-sentiment only", C.blue, [
      { label: "recall", val: 77, txt: "75-78%", col: C.green },
      { label: "precision", val: 34, txt: "30-34%", col: C.red }
    ], "flags sincere praise too");
    const pB = panel(343, "Negative-sentiment only", C.red, [
      { label: "recall", val: 34, txt: "24-34%", col: C.amber },
      { label: "precision", val: 24, txt: "22-24%", col: C.red }
    ], "no better than random guessing");
    const pC = el("g", { opacity: 0 }, g);
    el("rect", { x: 646, y: 150, width: 270, height: 235, rx: 10, fill: C.panel, stroke: C.line }, pC);
    TX(781, 180, "Base rate", { fill: C.amber, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pC);
    TX(781, 262, "23%", { fill: C.amber, "font-size": 44, "font-weight": 800, "text-anchor": "middle" }, pC);
    TX(781, 300, "742 of 3,200 test tweets", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, pC);
    TX(781, 320, "are sarcastic", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, pC);
    TX(781, 356, "a random labeler scores 23%", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pC);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 412, width: 876, height: 44, rx: 8, fill: C.panel2 }, strip);
    TX(478, 440, "Words alone cannot see the contrast between the two halves.", { fill: C.ink, "font-size": 15, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        [pA, pB, pC].forEach(function (pg, i) { pg.setAttribute("opacity", seg(t, i * 0.12, i * 0.12 + 0.3)); });
        strip.setAttribute("opacity", seg(t, 0.6, 0.85));
        const grow = seg(t, 0.2, 0.8);
        ANIM_ROWS.forEach(function (r) {
          r.bar.setAttribute("width", (r.w * grow).toFixed(1));
          r.vt.setAttribute("opacity", grow > 0.6 ? 1 : 0);
        });
      }
    };
  }
  // scene 3: bootstrapping pipeline on the example tweet
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Bootstrapping: learn what follows “love”", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const boxes = [
      { x: 40, head: "1 · seed + corpus", col: C.green, lines: ["seed word: “love”", "35,000 #sarcasm tweets", "+ 140,000 random ones"] },
      { x: 268, head: "2 · harvest", col: C.blue, lines: ["n-grams (1-3 words)", "immediately after", "a positive phrase"] },
      { x: 496, head: "3 · POS filter", col: C.violet, lines: ["V unigrams · 7 bigram", "patterns · 20 trigram", "patterns"] },
      { x: 724, head: "4 · score + select", col: C.amber, lines: ["P(sar | follows)", "freq >= 3 · prob >= .80", "keep top 20 per round"] }
    ];
    const boxGs = boxes.map(function (b) {
      const bg = el("g", { opacity: 0 }, g);
      el("rect", { x: b.x, y: 158, width: 196, height: 122, rx: 10, fill: C.panel, stroke: C.line }, bg);
      TX(b.x + 98, 182, b.head, { fill: b.col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
      b.lines.forEach(function (ln, i) {
        TX(b.x + 98, 208 + i * 20, ln, { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, bg);
      });
      return bg;
    });
    const arrows = el("g", { opacity: 0 }, g);
    [240, 468, 696].forEach(function (x) {
      el("line", { x1: x - 22, y1: 219, x2: x + 14, y2: 219, stroke: C.dim, "stroke-width": 2 }, arrows);
      el("polygon", { points: (x + 14) + ",213 " + (x + 24) + ",219 " + (x + 14) + ",225", fill: C.dim }, arrows);
    });
    const loop = el("g", { opacity: 0 }, g);
    el("path", { d: "M 822 288 L 822 322 L 138 322 L 138 292", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, loop);
    el("polygon", { points: "132,294 138,282 144,294", fill: C.teal }, loop);
    TX(480, 344, "add the phrase, then re-harvest · stop when nothing new passes", { fill: C.teal, "font-size": 13, "text-anchor": "middle" }, loop);
    TX(480, 380, "On the example tweet, “waiting forever for” fails the POS filter:", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const chips = [
      { x: 105, w: 190, phrase: "“waiting”", status: "added to the list", col: C.green },
      { x: 380, w: 220, phrase: "“waiting forever”", status: "removed: subsumed", col: C.amber },
      { x: 685, w: 200, phrase: "“waiting forever for”", status: "no POS match", col: C.red }
    ];
    const chipGs = chips.map(function (ch) {
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: ch.x, y: 396, width: ch.w, height: 52, rx: 9, fill: C.panel2, stroke: ch.col }, cg);
      TX(ch.x + ch.w / 2, 418, ch.phrase, { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, cg);
      TX(ch.x + ch.w / 2, 438, ch.status, { fill: ch.col, "font-size": 12, "text-anchor": "middle" }, cg);
      return cg;
    });
    return {
      update: function (t) {
        boxGs.forEach(function (bg, i) { bg.setAttribute("opacity", seg(t, i * 0.1, i * 0.1 + 0.2)); });
        arrows.setAttribute("opacity", seg(t, 0.3, 0.5));
        loop.setAttribute("opacity", seg(t, 0.5, 0.7));
        chipGs.forEach(function (cg, i) { cg.setAttribute("opacity", seg(t, 0.65 + i * 0.1, 0.85 + i * 0.1)); });
      }
    };
  }

  // scene 4: the learned phrase lists (Table 1)
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The learned phrase lists (Table 1)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const cols = [
      { x: 40, name: "Positive verb phrases", n: 26, col: C.green, words: ["missed", "loves", "enjoy", "cant wait", "excited", "get", "appreciate", "loving", "really like", "..."] },
      { x: 343, name: "Positive predicatives", n: 20, col: C.blue, words: ["great", "so much fun", "good", "so happy", "better", "my favorite thing", "cool", "funny", "..."] },
      { x: 646, name: "Negative situations", n: 239, col: C.red, words: ["being ignored", "waiting", "waking up early", "fighting", "crying", "doing homework", "being ditched", "getting yelled", "..."] }
    ];
    const colGs = cols.map(function (cd) {
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: cd.x, y: 150, width: 273, height: 268, rx: 10, fill: C.panel, stroke: C.line }, cg);
      el("rect", { x: cd.x, y: 150, width: 273, height: 40, rx: 10, fill: C.panel2 }, cg);
      TX(cd.x + 136, 176, cd.name + " · " + cd.n, { fill: cd.col, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, cg);
      cd.words.forEach(function (w, i) {
        TX(cd.x + 24, 214 + i * 21, w, { fill: C.ink, "font-size": 13 }, cg);
      });
      return cg;
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 436, width: 879, height: 42, rx: 8, fill: C.panel2 }, strip);
    TX(479, 462, "Harvests alternate between the two sides until no new phrases can be learned", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        colGs.forEach(function (cg, i) { cg.setAttribute("opacity", seg(t, i * 0.15, i * 0.15 + 0.3)); });
        strip.setAttribute("opacity", seg(t, 0.6, 0.85));
      }
    };
  }
  // scene 5: the ordered-contrast rule and the precision ladder
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The contrast rule: praise, then complaint", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const rule = el("g", { opacity: 0 }, g);
    el("rect", { x: 150, y: 148, width: 220, height: 44, rx: 9, fill: C.panel2, stroke: C.green }, rule);
    TX(260, 175, "[+ positive verb phrase]", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, rule);
    el("line", { x1: 378, y1: 170, x2: 462, y2: 170, stroke: C.dim, "stroke-width": 2 }, rule);
    el("polygon", { points: "462,164 474,170 462,176", fill: C.dim }, rule);
    TX(420, 158, "within 5 words", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, rule);
    el("rect", { x: 482, y: 148, width: 220, height: 44, rx: 9, fill: C.panel2, stroke: C.red }, rule);
    TX(592, 175, "[− negative situation]", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, rule);
    el("line", { x1: 710, y1: 170, x2: 758, y2: 170, stroke: C.dim, "stroke-width": 2 }, rule);
    el("polygon", { points: "758,164 770,170 758,176", fill: C.dim }, rule);
    TX(838, 176, "sarcastic", { fill: C.amber, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, rule);
    TX(60, 232, "precision on the test set (%)", { fill: C.dim, "font-size": 12 }, g);
    const y0 = 440, k = 2.6;
    const bars = [
      { cx: 165, v: 23, col: C.line, lab: ["neg.-sentiment", "only"], vt: "23%" },
      { cx: 375, v: 34, col: C.amber, lab: ["pos.-sentiment", "only"], vt: "34%" },
      { cx: 585, v: 56, col: C.blue, lab: ["both, any", "order"], vt: "56%" },
      { cx: 795, v: 70, col: C.green, lab: ["both, ordered", "≤ 5 words"], vt: "70%" }
    ];
    const barEls = bars.map(function (b) {
      const rect = el("rect", { x: b.cx - 45, y: y0, width: 90, height: 0, rx: 4, fill: b.col }, g);
      const vt = TX(b.cx, y0 - b.v * k - 8, b.vt, { fill: b.col === C.line ? C.dim : b.col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
      vt.setAttribute("opacity", 0);
      TX(b.cx, y0 + 20, b.lab[0], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      TX(b.cx, y0 + 36, b.lab[1], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      return { rect: rect, vt: vt, v: b.v };
    });
    return {
      update: function (t) {
        rule.setAttribute("opacity", seg(t, 0, 0.25));
        barEls.forEach(function (b, i) {
          const gr = seg(t, 0.25 + i * 0.12, 0.45 + i * 0.12);
          b.rect.setAttribute("height", (b.v * k * gr).toFixed(1));
          b.rect.setAttribute("y", (y0 - b.v * k * gr).toFixed(1));
          b.vt.setAttribute("y", (y0 - b.v * k * gr - 8).toFixed(1));
          b.vt.setAttribute("opacity", gr > 0.7 ? 1 : 0);
        });
      }
    };
  }

  // scene 6: headline - ordering lifts precision, hybrid lifts F
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Headline: 70% precision, hybrid F = 51%", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const stat = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 150, width: 390, height: 140, rx: 10, fill: C.panel, stroke: C.green }, stat);
    TX(235, 212, "56%  →  70%", { fill: C.green, "font-size": 36, "font-weight": 800, "text-anchor": "middle" }, stat);
    TX(235, 242, "precision: unordered → ordered contrast", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, stat);
    TX(235, 264, "recall cost only 2 points: 11% → 9%", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, stat);
    const sig = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 310, width: 390, height: 110, rx: 10, fill: C.panel, stroke: C.line }, sig);
    TX(235, 348, "Contrast ∪ SVM beats SVM alone", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, sig);
    TX(235, 376, "paired bootstrap · 1 million samples", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, sig);
    TX(235, 398, "statistically significant, p < .01", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, sig);
    const legend = el("g", { opacity: 0 }, g);
    el("rect", { x: 560, y: 146, width: 14, height: 14, rx: 3, fill: C.violet }, legend);
    TX(580, 158, "SVM", { fill: C.dim, "font-size": 13 }, legend);
    el("rect", { x: 650, y: 146, width: 14, height: 14, rx: 3, fill: C.green }, legend);
    TX(670, 158, "Contrast ∪ SVM", { fill: C.dim, "font-size": 13 }, legend);
    const y0 = 420, k = 3.6;
    const pairs = [
      { gx: 545, label: "recall %", vals: [39, 44] },
      { gx: 735, label: "F score %", vals: [48, 51] }
    ];
    const pairEls = [];
    pairs.forEach(function (p) {
      p.vals.forEach(function (v, i) {
        const x = p.gx + i * 62;
        const rect = el("rect", { x: x, y: y0, width: 52, height: 0, rx: 4, fill: i === 0 ? C.violet : C.green }, g);
        const vt = TX(x + 26, y0 - v * k - 6, String(v), { fill: i === 0 ? C.violet : C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, g);
        vt.setAttribute("opacity", 0);
        pairEls.push({ rect: rect, vt: vt, v: v, y0: y0, k: k });
      });
      TX(p.gx + 57, y0 + 20, p.label, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 452, width: 880, height: 34, rx: 8, fill: C.panel2 }, strip);
    TX(480, 474, "Flagged: “I love waiting forever for the doctor #sarcasm” — praise precedes the complaint", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        stat.setAttribute("opacity", seg(t, 0, 0.25));
        sig.setAttribute("opacity", seg(t, 0.15, 0.4));
        legend.setAttribute("opacity", seg(t, 0.3, 0.5));
        pairEls.forEach(function (b, i) {
          const gr = seg(t, 0.35 + i * 0.1, 0.6 + i * 0.1);
          b.rect.setAttribute("height", (b.v * b.k * gr).toFixed(1));
          b.rect.setAttribute("y", (b.y0 - b.v * b.k * gr).toFixed(1));
          b.vt.setAttribute("y", (b.y0 - b.v * b.k * gr - 6).toFixed(1));
          b.vt.setAttribute("opacity", gr > 0.7 ? 1 : 0);
        });
        strip.setAttribute("opacity", seg(t, 0.75, 0.95));
      }
    };
  }
  const STEPS = [
    {
      build: scene1,
      footer: "Figure 2: “I love waiting forever for the doctor #sarcasm” — the paper’s running example",
      caption: "Sarcasm here is a contrast: “love” is praise, but what follows it is a complaint."
    },
    {
      build: scene2,
      footer: "Table 2: sentiment-only lexicons reach high recall but low precision; negative words look random",
      caption: "Positive words over-flag (30-34% precision); negative words score near the 23% base rate."
    },
    {
      build: scene3,
      footer: "Bootstrap from one seed word: harvest, filter by POS, score P(sarcastic | follows)",
      caption: "Candidates following “love” are scored; the top phrases pass .80 and enter the list."
    },
    {
      build: scene4,
      footer: "Table 1: 26 positive verb phrases, 20 predicatives, 239 negative situations",
      caption: "Bootstrapping alternates the two sides until no new phrases can be learned."
    },
    {
      build: scene5,
      footer: "Table 2: ordering praise within 5 words before the complaint lifts precision to 70%",
      caption: "The same contrast without the order constraint only reaches 56% precision."
    },
    {
      build: scene6,
      footer: "Table 2: hybrid (Contrast ∪ SVM) recall 44%, F 51%, significantly better than SVM alone",
      caption: "The contrast lexicons catch sarcasm the SVM misses; unioning them lifts F to 51%."
    }
  ];

  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "Sarcasm as Contrast: Praise vs. Complaint", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Riloff et al. (EMNLP 2013): bootstrapped praise-vs-complaint lexicons; ordered contrast hits 70% precision", { "font-size": 15, fill: C.dim }, svg);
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