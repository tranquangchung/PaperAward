/* RLPrompt (arXiv 2205.12548, EMNLP 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rlprompt-emnlp2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — the problem: soft vs discrete ============ */
  step("Soft prompts train by gradients but are unreadable and model-locked.",
    "Discrete prompts are readable and portable - but the token space is astronomically large.",
    function (g) {
      TX(g, 240, 140, "soft prompts (embeddings)", { "font-size": 16, fill: C.blue, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 70, y: 154, width: 340, height: 150, rx: 10, fill: "#12181f", stroke: C.line }, g);
      var soft = ["gradient-tuned: easy to optimize", "not interpretable: gibberish vectors", "one LM only: locked to its latent space", "needs gradients: no API-only use"];
      var marks = [["\u2713", C.teal], ["\u2717", C.red], ["\u2717", C.red], ["\u2717", C.red]];
      for (var i = 0; i < 4; i++) {
        TX(g, 92, 184 + i * 32, marks[i][0], { "font-size": 15, fill: marks[i][1], "font-weight": 800 });
        TX(g, 116, 184 + i * 32, soft[i], { "font-size": 13, fill: C.sub });
      }
      var right = S("g", {}, g);
      TX(right, 720, 140, "discrete prompts (tokens)", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 550, y: 154, width: 340, height: 150, rx: 10, fill: "#12181f", stroke: C.line }, right);
      var disc = ["readable: real words you can inspect", "portable: paste into any LM", "gradient-free: black-box scoring only", "but search space is the killer"];
      var marks2 = [["\u2713", C.teal], ["\u2713", C.teal], ["\u2713", C.teal], ["!", C.orange]];
      for (var j = 0; j < 4; j++) {
        TX(right, 572, 184 + j * 32, marks2[j][0], { "font-size": 15, fill: marks2[j][1], "font-weight": 800 });
        TX(right, 596, 184 + j * 32, disc[j], { "font-size": 13, fill: C.sub });
      }
      TX(g, 480, 350, "max over z in V\u1d40 of  R( y\u2097\u2098(z, x) )", { "font-size": 19, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 386, "T = 5 tokens from a 50k vocab  \u2192  50,000\u2075 \u2248 3 \u00d7 10\u00b2\u00b3 candidate strings", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 428, "RLPrompt: search it systematically with reinforcement learning.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { right.setAttribute("opacity", 0.25 + 0.75 * ease(t)); } };
    });

  /* ============ scene 2 — architecture ============ */
  step("Policy = frozen distilGPT-2 + a tiny task MLP; the task LM is a black box.",
    "Only 3.1M MLP parameters are trained (3.8% of the policy LM); no gradient ever touches the task LM.",
    function (g) {
      S("rect", { x: 60, y: 150, width: 250, height: 190, rx: 12, fill: "none", stroke: C.line, "stroke-dasharray": "5 4" }, g);
      TX(g, 185, 140, "policy \u03c0\u03b8", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 85, y: 170, width: 200, height: 52, rx: 8, fill: "#12181f", stroke: C.red }, g);
      TX(g, 185, 192, "task MLP \u03b8", { "font-size": 14, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 185, 212, "2048 hidden, 3.1M trained", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 85, y: 262, width: 200, height: 52, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 185, 284, "distilGPT-2", { "font-size": 14, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 185, 304, "82M params, frozen", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 185, y1: 262, x2: 185, y2: 226, stroke: C.dim, "stroke-width": 1.5 }, g);
      var toks = S("g", {}, g);
      var names = ["z\u2081", "z\u2082", "z\u2083", "\u2026", "z\u209c"];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 360 + i * 52, y: 218, width: 44, height: 40, rx: 7, fill: "#12181f", stroke: C.teal }, toks);
        TX(toks, 382 + i * 52, 244, names[i], { "font-size": 15, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      }
      TX(g, 464, 202, "sample prompt tokens, one by one", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 310, y1: 238, x2: 352, y2: 238, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: 640, y: 190, width: 250, height: 120, rx: 10, fill: "#12181f", stroke: C.violet, "stroke-dasharray": "6 4" }, g);
      TX(g, 765, 222, "frozen task LM", { "font-size": 15, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 765, 248, "RoBERTa-large (classification)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 765, 270, "GPT-2 (style transfer)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 765, 296, "queried like an oracle", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 618, y1: 238, x2: 634, y2: 238, stroke: C.dim, "stroke-width": 1.5 }, g);
      var rew = S("g", {}, g);
      S("rect", { x: 690, y: 350, width: 150, height: 44, rx: 8, fill: "#12181f", stroke: C.orange }, rew);
      TX(rew, 765, 378, "reward R (scalar)", { "font-size": 14, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 765, y1: 310, x2: 765, y2: 344, stroke: C.orange, "stroke-width": 1.5 }, rew);
      S("path", { d: "M 690 372 Q 300 420 195 320", fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, rew);
      TX(rew, 420, 408, "on-policy soft Q-learning: update only \u03b8", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 458, "Any black-box scorer works - even one behind an API.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { toks.setAttribute("opacity", ease(t)); rew.setAttribute("opacity", ease(Math.max(0, t * 1.6 - 0.6))); } };
    });

  /* ============ scene 3 — reward shaping ============ */
  step("Reward shaping is the difference between training and collapse.",
    "Classification: piecewise correctness-weighted class gap. Style transfer: content + style, z-scored per input.",
    function (g) {
      TX(g, 240, 136, "classification reward", { "font-size": 15, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 60, y: 150, width: 360, height: 210, rx: 10, fill: "#12181f", stroke: C.line }, g);
      TX(g, 80, 180, "Gap\u2093(c) = P\u2093(c) \u2212 max\u209c\u2260\u209c P\u2093(c\u2032)", { "font-size": 14, fill: C.ink });
      var bars = S("g", {}, g);
      S("rect", { x: 100, y: 210, width: 90, height: 66, rx: 4, fill: C.teal }, bars);
      S("rect", { x: 210, y: 240, width: 90, height: 36, rx: 4, fill: C.dim }, bars);
      TX(bars, 145, 268, "0.62", { "font-size": 13, fill: "#0e1217", "font-weight": 800, "text-anchor": "middle" });
      TX(bars, 255, 268, "0.31", { "font-size": 13, fill: "#0e1217", "font-weight": 800, "text-anchor": "middle" });
      TX(bars, 145, 292, "chosen", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(bars, 255, 292, "runner-up", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 80, 322, "Correct = 1 \u2192 R = \u03bb\u2082 \u00b7 Gap   (\u03bb\u2082 = 200)", { "font-size": 13.5, fill: C.teal });
      TX(g, 80, 344, "incorrect \u2192 R = \u03bb\u2081 \u00b7 Gap   (\u03bb\u2081 = 180)", { "font-size": 13.5, fill: C.red });
      TX(g, 720, 136, "style-transfer reward", { "font-size": 15, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 540, y: 150, width: 360, height: 210, rx: 10, fill: "#12181f", stroke: C.line }, g);
      TX(g, 560, 180, "R(x, y, s) = Content(x, y) + Style(y, s)", { "font-size": 14, fill: C.ink });
      TX(g, 560, 208, "Content: CLIP-based alignment (CTC)", { "font-size": 12.5, fill: C.sub });
      TX(g, 560, 230, "Style: fine-tuned BERT classifiers", { "font-size": 12.5, fill: C.sub });
      TX(g, 560, 262, "z-score(z, x) = (R\u2093 \u2212 mean) / stdev", { "font-size": 14, fill: C.violet, "font-weight": 800 });
      TX(g, 560, 286, "over prompts sampled for the SAME input", { "font-size": 12.5, fill: C.sub });
      TX(g, 560, 322, "scales differ wildly across inputs -", { "font-size": 13, fill: C.red });
      TX(g, 560, 344, "without z-score, RL training collapsed.", { "font-size": 13, fill: C.red });
      TX(g, 480, 412, "z-score = 5 runs of validation reward, stable across seeds; raw reward diverged (Figures 3, 6).", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { bars.setAttribute("opacity", ease(t)); } };
    });
  /* ============ scene 4 — training loop ============ */
  step("On-policy soft Q-learning: sample, score, shape, update - 6K to 12K steps.",
    "One RTX 3090: ~10 h with distilGPT-2, up to a day with GPT-2-xl.",
    function (g) {
      function chip(x, label, sub, col) {
        S("rect", { x: x, y: 150, width: 200, height: 64, rx: 9, fill: "#12181f", stroke: col }, g);
        TX(g, x + 100, 176, label, { "font-size": 13.5, fill: col, "font-weight": 800, "text-anchor": "middle" });
        TX(g, x + 100, 198, sub, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      chip(50, "1 sample prompts", "4 per input, top-50, logit \u221210", C.teal);
      chip(280, "2 query frozen LM", "black-box, no gradients", C.violet);
      chip(510, "3 shape reward", "gap weights / z-score", C.orange);
      chip(740, "4 SQL update", "policy \u03b8 toward high reward", C.red);
      S("line", { x1: 250, y1: 182, x2: 276, y2: 182, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 480, y1: 182, x2: 506, y2: 182, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 710, y1: 182, x2: 736, y2: 182, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("path", { d: "M 840 214 Q 840 262 480 262 Q 150 262 150 218", fill: "none", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 254, "repeat for 6K steps (lr 1e-4) or 12K steps (lr 5e-5)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var curve = S("g", {}, g);
      S("line", { x1: 120, y1: 440, x2: 860, y2: 440, stroke: C.line, "stroke-width": 1.5 }, curve);
      S("line", { x1: 120, y1: 440, x2: 120, y2: 300, stroke: C.line, "stroke-width": 1.5 }, curve);
      TX(curve, 110, 300, "val reward", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
      TX(curve, 860, 458, "training steps", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
      var pts1 = "120,430 220,410 320,398 420,388 520,380 620,374 720,370 860,366";
      var pts2 = "120,430 220,418 320,426 420,414 520,432 620,428 720,434 860,430";
      S("polyline", { points: pts2, fill: "none", stroke: C.violet, "stroke-width": 2 }, curve);
      var live = S("polyline", { points: pts1, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, curve);
      TX(curve, 640, 350, "with z-score: stable climb", { "font-size": 12.5, fill: C.orange });
      TX(curve, 380, 452, "raw reward: collapse", { "font-size": 12.5, fill: C.violet });
      var dot = S("circle", { cx: 120, cy: 430, r: 5, fill: C.orange }, curve);
      return {
        update: function (t) {
          var x = 120 + t * 740;
          var y = 430 - ease(t) * 64;
          dot.setAttribute("cx", x); dot.setAttribute("cy", y);
          var n = Math.max(2, Math.round(t * 8));
          var all = pts1.split(" ");
          live.setAttribute("points", all.slice(0, n).join(" "));
        }
      };
    });

  /* ============ scene 5 — few-shot results bars ============ */
  step("Few-shot average over 7 datasets: RL beats gradients and prior search.",
    "RoBERTa-large task LM, 16+16 examples per class, Table 2.",
    function (g) {
      TX(g, 480, 132, "average accuracy (%) across SST-2, Yelp P., MR, CR, SST-5, Yelp, AG's News", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var rows = [["AutoPrompt", 56.7, C.dim], ["Manual Prompt", 68.6, C.dim], ["Prompt Tuning", 69.2, C.dim], ["Fine-Tuning", 69.5, C.dim], ["GrIPS", 69.4, C.dim], ["BB Mixed-50soft", 74.7, C.blue], ["RLPrompt (5 tokens)", 75.8, C.teal]];
      var bars = S("g", {}, g);
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 42;
        var w = (rows[i][1] - 50) * 12.5;
        TX(bars, 225, y + 22, rows[i][0], { "font-size": 13, fill: C.ink, "text-anchor": "end" });
        S("rect", { x: 240, y: y, width: w, height: 28, rx: 5, fill: rows[i][2] }, bars);
        TX(bars, 240 + w + 10, y + 20, String(rows[i][1]), { "font-size": 14, fill: rows[i][2], "font-weight": 800 });
      }
      TX(g, 480, 470, "RLPrompt wins with 2-5 token strings - the policy costs 10 h of one GPU, then the MLP is thrown away.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { bars.setAttribute("opacity", ease(t)); } };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Four numbers that say it - and one surprise: gibberish prompts transfer.",
    "Prompts learned on small LMs reach large LMs at equal or better accuracy.",
    function (g) {
      TX(g, 480, 160, "Few-shot classification and style transfer", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 196, "75.8 avg over 7 datasets (beats 74.7 best baseline, 69.5 fine-tuning)  \u00b7  J = 61.4 on Yelp with frozen GPT-2-xl", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 250, "Transfer and cost", { "font-size": 16, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 286, "small-to-large transfer keeps 80+ accuracy  \u00b7  only 3.1M trained parameters  \u00b7  learned beats manual verbalizers", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 386, "the four numbers to remember", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 120, c: C.teal, label: "few-shot avg, 7 datasets" },
        { x: 360, c: C.orange, label: "TST joint score J" },
        { x: 600, c: C.violet, label: "best transfer accuracy" },
        { x: 840, c: C.blue, label: "trained policy params" }
      ]);
      counters.set(["75.8", "61.4", "90.7", "3.1M"]);
      return { update: function (t) { counters.hide(ease(t)); } };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RLPrompt: RL finds discrete prompts", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A frozen distilGPT-2 + tiny MLP proposes prompts; the frozen task LM scores them black-box.",
      { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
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