/* sent2vec-naacl2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/sent2vec-naacl2018.js"></script>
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

  /* local helpers for this paper's scenes */
  function bx(g, x, y, w, h, stroke, fill) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c24",
      stroke: stroke || C.line, "stroke-opacity": 0.6, opacity: 0 }, g);
  }
  function circ(g, cx, cy, kind) {
    var a = { cx: cx, cy: cy, r: 12, opacity: 0 };
    if (kind === "o") { a.fill = C.teal; }
    else if (kind === "i") { a.fill = C.teal; a["fill-opacity"] = 0.18; a.stroke = C.teal; a["stroke-opacity"] = 0.8; }
    else { a.fill = "none"; a.stroke = C.line; }
    S("circle", a, g);
  }

  /* ============ scene 1 - the problem: embeddings cost too much ============ */
  step("In 2017 every strong unsupervised sentence embedding was expensive: autoencoders, GPU-days of sequential training, or word-level contexts.",
        "§1 · the problem", function (g) {
      var a = [], arrow = arrowFn(a);
      bx(g, 40, 120, 280, 150);
      TX(g, 60, 148, "AUTOENCODERS · SAE / SDAE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 178, "reconstruct word bags", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 60, 200, "slow training, weak", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 60, 222, "on similarity (.26 avg)", { "font-size": 13, fill: C.sub, opacity: 0 });
      bx(g, 340, 120, 280, 150);
      TX(g, 360, 148, "SKIPTHOUGHT · 2016", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 360, 178, "336 GPU-hours + autoencoder", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 360, 200, "great supervised (83.8)", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 360, 222, "but .42 on similarity", { "font-size": 13, fill: C.sub, opacity: 0 });
      bx(g, 640, 120, 280, 150);
      TX(g, 660, 148, "C-BOW · HILL ET AL.", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 660, 178, "average skip-gram vectors", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 660, 200, "cheap but word-level", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 660, 222, "contexts, no phrases", { "font-size": 13, fill: C.sub, opacity: 0 });
      arrow(180, 272, 400, 330, C.dim, g);
      arrow(480, 272, 480, 330, C.dim, g);
      arrow(780, 272, 560, 330, C.dim, g);
      bx(g, 240, 332, 480, 96, C.red);
      TX(g, 480, 362, "Nothing was fast, unsupervised AND strong:", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 386, "no parser, no GPU farm, no reconstruction target —", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 408, "and phrase-level composition like 'not good'", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "Tables 1–3 · accuracy, Spearman correlation, and training hours of each family", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - one bilinear score ============ */
  step("The model is one matrix product: a target word vector dotted with the sentence's source-vector context, scored by a logistic loss.",
        "Eq. 1 · bilinear score", function (g) {
      var a = [], arrow = arrowFn(a);
      bx(g, 60, 130, 250, 110);
      TX(g, 80, 158, "TARGET WORD", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      circ(g, 100, 196, "o");
      TX(g, 122, 201, "u(wt)  ∈ R^h", { "font-size": 14, fill: C.ink, opacity: 0 });
      bx(g, 360, 130, 300, 110);
      TX(g, 380, 158, "CONTEXT = REST OF SENTENCE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 380, 186, "bag of n-grams → V ι", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 380, 210, "v(S \\ wt)", { "font-size": 14, fill: C.ink, opacity: 0 });
      arrow(312, 185, 356, 185, C.teal, g);
      arrow(664, 185, 706, 185, C.teal, g);
      bx(g, 710, 130, 190, 110, C.teal);
      TX(g, 805, 172, "uᵀv → ℓ(x)", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 805, 200, "ℓ = log(1+e⁻ˣ)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      bx(g, 60, 290, 840, 108);
      TX(g, 80, 318, "NEGATIVE SAMPLING · 10 PER POSITIVE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      circ(g, 110, 360, "o"); TX(g, 130, 365, "true pair: pull together", { "font-size": 13, fill: C.sub, opacity: 0 });
      arrow(330, 360, 400, 360, C.orange, g);
      circ(g, 430, 360, "i"); TX(g, 452, 365, "w′ ~ qn(w) ∝ √f(w): push apart", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 80, 386, "frequent targets down-weighted:  qp(w) = min(1, √(t/f) + t/f)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 480, 442, "No softmax, no recursion: every update is two lookups and a dot product", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - sentence = average of n-gram vectors ============ */
  step("A sentence embedding is just the mean of the source vectors of all its n-grams — unigrams and bigrams together.",
        "Eq. 2 · n-gram averaging", function (g) {
      var a = [], arrow = arrowFn(a), i;
      bx(g, 250, 116, 460, 46, C.teal);
      TX(g, 480, 145, "'The food was not good'", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var uni = ["the", "food", "was", "not", "good"];
      var bi = ["the food", "food was", "was not", "not good"];
      for (i = 0; i < 5; i++) {
        bx(g, 60 + i * 172, 200, 152, 40);
        TX(g, 136 + i * 172, 225, uni[i], { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        arrow(136 + i * 172, 242, 300 + i * 60, 300, C.dim, g);
      }
      for (i = 0; i < 4; i++) {
        bx(g, 146 + i * 172, 262, 152, 40, C.blue);
        TX(g, 222 + i * 172, 287, bi[i], { "font-size": 13, "text-anchor": "middle", fill: C.blue, opacity: 0 });
        arrow(222 + i * 172, 304, 330 + i * 60, 340, C.dim, g);
      }
      bx(g, 250, 330, 460, 60);
      TX(g, 480, 355, "v(S) = (1/|R(S)|) · V ι(R(S))", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 378, "9 vectors in, one vector out — |S|·h flops", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(480, 392, 480, 416, C.teal, g);
      bx(g, 330, 418, 300, 44, C.teal);
      TX(g, 480, 446, "sentence embedding v(S)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 130, 446, "bigram 'not good'", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      TX(g, 130, 466, "carries the negation", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - the CPU recipe ============ */
  step("Three corpora, plain SGD, two cheap regularizers: bigram dropout and L1 soft-thresholding. Everything fits on one CPU node.",
        "§4 · training recipe", function (g) {
      var i;
      var corp = [["Toronto books", "0.9B words · 70M sentences"], ["Wikipedia sentences", "1.7B words"], ["Tweets", "19.7B words"]];
      for (i = 0; i < 3; i++) {
        bx(g, 60 + i * 290, 120, 270, 84);
        TX(g, 80 + i * 290, 148, corp[i][0].toUpperCase(), { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
        TX(g, 80 + i * 290, 176, corp[i][1], { "font-size": 14, fill: C.ink, opacity: 0 });
      }
      var bullets = [
        "SGD, linearly decaying learning rate · 10 negatives per positive",
        "dropout: drop K bigrams per step (never unigrams — short sentences)",
        "L1 soft-threshold after each step: sparsity, higher h, small boost",
        "700-dim vectors (600 wiki) · 3–13 epochs · 24 CPU cores, no GPU"
      ];
      for (i = 0; i < 4; i++) {
        circ(g, 90, 250 + i * 40, "i");
        TX(g, 116, 255 + i * 40, bullets[i], { "font-size": 13.5, fill: C.sub, opacity: 0 });
      }
      bx(g, 60, 420, 840, 56, C.teal);
      TX(g, 480, 455, "1–6.5 hours on one 30-thread node → embeddings you can retrain per corpus", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - macro average vs the clock ============ */
  step("Macro average over supervised + unsupervised suites: Sent2Vec on tweets beats every unsupervised baseline at a fraction of the hours.",
        "Table 3 · quality vs time", function (g) {
      var vals = [75.9, 75.6, 74.0, 70.2, 70.0, 63.1];
      var names = ["S2V tw u+bi", "S2V tw uni", "S2V books", "C-BOW", "FastSent", "SkipThought"];
      var hrs = ["6.5h", "3h", "1h", "2h", "2h", "336h GPU"];
      var i, x, h;
      S("line", { x1: 60, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-opacity": 0.8, opacity: 0 }, g);
      for (i = 0; i < 6; i++) {
        x = 70 + i * 140; h = vals[i] * 3.2;
        S("rect", { x: x, y: 430 - h, width: 90, height: h, rx: 6,
          fill: i < 3 ? C.teal : C.grey, "fill-opacity": i < 3 ? 0.85 : 0.5,
          stroke: i === 5 ? C.red : "none", "stroke-opacity": 0.9, opacity: 0 }, g);
        TX(g, x + 45, 424 - h, vals[i].toFixed(1), { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 45, 452, names[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 45, 470, hrs[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      TX(g, 480, 130, "macro average (supervised + unsupervised), Table 3", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 156, "teal = Sent2Vec on CPU · grey = CPU baselines · red outline = GPU-trained", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline ============ */
  step("Simple wins: an average of n-gram vectors trained in CPU-hours matches deep models on similarity and nearly on supervised tasks.",
        "§6 · takeaway", function (g) {
      bx(g, 60, 130, 260, 150);
      TX(g, 80, 160, "HOURS, NOT GPU-DAYS", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 80, 190, "3–6.5 CPU-hours on 19.7B", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 80, 212, "tweets vs 336 GPU-hours", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 80, 234, "for SkipThought", { "font-size": 13, fill: C.sub, opacity: 0 });
      bx(g, 350, 130, 260, 150);
      TX(g, 370, 160, "N-GRAM AVERAGING", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 370, 190, "'not good' gets its own", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 370, 212, "vector; phrases survive", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 370, 234, "the unigram average", { "font-size": 13, fill: C.sub, opacity: 0 });
      bx(g, 640, 130, 260, 150);
      TX(g, 660, 160, "LEARNED DOWN-WEIGHTING", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 660, 190, "norms peak at mid-frequency", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 660, 212, "words (Luhn 1958) — no", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 660, 234, "static weighting needed", { "font-size": 13, fill: C.sub, opacity: 0 });
      bx(g, 60, 320, 840, 70, C.teal);
      TX(g, 480, 352, "Sent2Vec: .65/.68 unsupervised average, 82.0 supervised —", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 376, "best unsupervised similarity, 3.8 pts over C-BOW supervised on books", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "Average the n-grams. Match the deep nets.", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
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
    TX(svg, 40, 54, "Unsupervised Learning of Sentence Embeddings using Compositional n-Gram Features", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Matteo Pagliardini, Prakhar Gupta, Martin Jaggi · EPFL · NAACL 2018", { "font-size": 17, fill: C.sub });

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