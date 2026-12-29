/* kepler-tacl2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/kepler-tacl2021.js"></script>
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

  /* ============ scene 1 - two worlds ============ */
  step("Knowledge graphs and language models solve the same problem in isolation — until one model has to do both.",
        "Section 1 · Figure 1", function (g) {
      S("rect", { x: 52, y: 140, width: 396, height: 168, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 250, 168, "Knowledge Embedding (KE)", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      var kl = ["Entities = free vectors keyed by ID", "Facts stored as triplets (h, r, t)", "Fast graph reasoning, queryable", "Dies on entities unseen at training"];
      for (var i = 0; i < 4; i++) TX(g, 76, 200 + i * 26, kl[i], { "font-size": 12.5, fill: i === 3 ? C.red : C.sub, opacity: 0 });
      S("rect", { x: 512, y: 140, width: 396, height: 168, rx: 10, fill: "#151c24", stroke: C.green || "#5aa7f0", "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 710, 168, "Pre-trained LM (PLM)", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var pl = ["Reads billions of words of text", "Deep syntax + semantic understanding", "Best NLP tasks with fine-tuning", "No explicit store of curated facts"];
      for (var j = 0; j < 4; j++) TX(g, 536, 200 + j * 26, pl[j], { "font-size": 12.5, fill: j === 3 ? C.red : C.sub, opacity: 0 });
      TX(g, 480, 215, "vs", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 90, y: 336, width: 780, height: 64, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 360, "The bolted-together fix: an entity linker maps mentions to KG IDs before the PLM reads them.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 384, "Costs: a second model, extra training stages, extra inference latency — and the linker still fumbles unseen names.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "Can ONE pre-trained model hold both worlds natively?", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the framework ============ */
  step("KEPLER: give every entity a textual identity — encode its description, train one encoder with two losses.",
        "Figure 2 · Sections 2-3", function (g) {
      S("rect", { x: 60, y: 128, width: 400, height: 52, rx: 9, fill: C.purple, "fill-opacity": 0.14, stroke: C.purple, opacity: 0 }, g);
      TX(g, 260, 150, "KG triplet: (Johannes Kepler, occupation, Astronomer)", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 260, 170, "descriptions fetched from Wikipedia", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 200, width: 400, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 260, 222, "h = E<s>(text_h)   ·   t = E<s>(text_t)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 260, 242, "RoBERTaBASE encoder · <s> vector = entity embedding", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 272, width: 400, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 260, 294, "score: d(h, t) = ‖h + r − t‖₁", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 260, 314, "TransE geometry · 1 negative per positive · margin γ = 4", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("path", { d: "M 260 252 L 260 270 M 256 264 L 260 270 L 264 264", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("path", { d: "M 260 180 L 260 198 M 256 192 L 260 198 L 264 192", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 520, y: 200, width: 380, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 222, "\"… Kepler <mask> to have had an epiphany…\"", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 242, "raw Wikipedia + BookCorpus text, 15% of subwords masked", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 520, y: 272, width: 380, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 294, "predict the masked tokens (MLM)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 314, "cross-entropy, 80/10/10 replacement policy", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 160, "SAME encoder, different batch", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("rect", { x: 150, y: 360, width: 660, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.55, opacity: 0 }, g);
      TX(g, 480, 384, "L = L(KE) + L(MLM)", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 406, "graph geometry and language stay aligned in one set of weights", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 456, "No entity linker anywhere: entity vectors are computed from text on the fly.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - Wikidata5M ============ */
  step("The testbed: Wikidata5M — millions of entities, each aligned to a Wikipedia description.",
        "Section 3 · Table 3", function (g) {
      var stats = [["4,594,485", "entities"], ["822", "relations"], ["20,624,575", "triplets"]];
      for (var i = 0; i < 3; i++) {
        TX(g, 70, 176 + i * 62, stats[i][0], { "font-size": 26, "font-weight": 800, fill: C.teal, opacity: 0 });
        TX(g, 70, 200 + i * 62, stats[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      TX(g, 70, 356, "July 2019 Wikidata + Wikipedia dump;", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 70, 376, "top categories: Human 33.0%, Taxon 7.9%.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 70, 396, "description = first section of the aligned page.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 136, width: 390, height: 120, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 715, 162, "Transductive split", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 715, 188, "hold out TRIPLETS; entities seen in training", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 715, 210, "20,614,279 train · 5,163 val · 5,133 test", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 715, 232, "classic knowledge-embedding protocol", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 276, width: 390, height: 120, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 715, 302, "Inductive split  (the hard one)", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 715, 328, "hold out ENTITIES: 7,475 test entities", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 715, 350, "disjoint from the 4.58M training entities", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 715, 372, "the realistic setting: the KG keeps growing", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 150, y: 420, width: 660, height: 50, rx: 9, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 480, 442, "ID-based models cannot even form a hypothesis about a test entity.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 462, "Text-based ones just read the description.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - results ============ */
  step("Two bar charts: knowledge helps relation extraction, and text embeddings dominate inductive link prediction.",
        "Tables 5 · 9a · 9b", function (g) {
      var tac = [["Our RoBERTa", 70.2, C.dim], ["KnowBert", 70.9, C.blue], ["KEPLER-Wiki", 72.0, C.teal], ["KEPLER-KE", 62.0, C.red]];
      TX(g, 240, 132, "TACRED relation extraction (F-1 %)", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("line", { x1: 100, y1: 400, x2: 400, y2: 400, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var i = 0; i < 4; i++) {
        var bx = 120 + i * 74, bh = (tac[i][1] - 55) * 6.4;
        S("rect", { x: bx, y: 400 - bh, width: 48, height: bh, rx: 4, fill: tac[i][2], opacity: 0 }, g);
        TX(g, bx + 24, 392 - bh, tac[i][1].toFixed(1), { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: tac[i][2], opacity: 0 });
        TX(g, bx + 24, 420, tac[i][0], { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var ind = [["DKRL", 23.1, C.blue], ["RoBERTa", 7.4, C.dim], ["KEPLER-Wiki", 35.1, C.teal], ["KEPLER-Cond", 40.2, C.purple]];
      TX(g, 720, 132, "Inductive link prediction (MRR %)", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("line", { x1: 560, y1: 400, x2: 890, y2: 400, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var j = 0; j < 4; j++) {
        var cx = 576 + j * 82, ch = ind[j][1] * 5.4;
        S("rect", { x: cx, y: 400 - ch, width: 52, height: ch, rx: 4, fill: ind[j][2], opacity: 0 }, g);
        TX(g, cx + 26, 392 - ch, ind[j][1].toFixed(1), { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: ind[j][2], opacity: 0 });
        TX(g, cx + 26, 420, ind[j][0], { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 480, 462, "GLUE unchanged (MNLI 87.2/86.5 vs 87.1/86.8): the KE loss adds facts without eroding language.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline ============ */
  step("The headline: descriptions beat IDs — graph knowledge without the entity linker.",
        "Tables 5 · 9b · 12", function (g) {
      var cards = [["+1.8 F-1", "TACRED 72.0 vs 70.2", "best of all compared models,", "and GLUE held steady", C.teal],
                   ["40.2 MRR", "inductive link prediction", "vs 23.1 for DKRL,", "vs 7.4 for plain RoBERTa", C.purple],
                   ["0 s", "entity linking time", "vs 780 s for ERNIE;", "fastest fine-tune and inference too", C.orange]];
      for (var i = 0; i < 3; i++) {
        var x = 52 + i * 296;
        S("rect", { x: x, y: 150, width: 272, height: 150, rx: 10, fill: "#151c24", stroke: cards[i][4], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, x + 136, 188, cards[i][0], { "font-size": 27, "font-weight": 800, "text-anchor": "middle", fill: cards[i][4], opacity: 0 });
        TX(g, x + 136, 214, cards[i][1], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 136, 242, cards[i][2], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 136, 262, cards[i][3], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 136, 284, cards[i][0] === "0 s" ? "ERNIE 780 s · KnowBert 190 s" : "KEPLER vs baselines", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 90, y: 350, width: 780, height: 90, rx: 12, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.55, opacity: 0 }, g);
      TX(g, 480, 384, "One encoder, two losses: L = L(KE) + L(MLM).", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 412, "Entities live in text, not in lookup tables — so unseen entities, new facts,", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 432, "and language tasks all work with zero extra inference cost.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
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
    TX(svg, 40, 54, "KEPLER: A Unified Model for Knowledge Embedding and Pre-trained Language Representation", { "font-size": 13.5, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiaozhi Wang, Tianyu Gao, Zhaocheng Zhu, et al. · Tsinghua / Princeton / Mila · TACL 2021", { "font-size": 14, fill: C.sub });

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