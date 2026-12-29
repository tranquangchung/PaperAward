/* energy-policy-acl2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/energy-policy-acl2019.js"></script>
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

  /* ============ scene 1 - the problem: nobody measured the bill ============ */
  step("By 2019, SOTA NLP needed GPU clusters for days — yet papers reported accuracy only, never energy, carbon or cost.",
        "Table 4 · one model vs full R&D", function (g) {
      TX(g, 480, 132, "Deep learning's accuracy gains ride on huge compute budgets. What do those budgets cost?", { "font-size": 14.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 158, width: 420, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 186, "WHAT THE AUTHORS MEASURE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 218, "Energy — kilowatt-hours incl. datacenter PUE", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 246, "Carbon — lbs CO2e via the EPA grid factor", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 274, "Dollars — cloud compute + electricity", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 302, "Time — GPU-hours, and years of R&D", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 344, "Models: Transformer, ELMo, BERT,", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 364, "GPT-2, NAS — plus one full research project.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 158, width: 420, height: 116, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 186, "Training ONE model (LISA case study)", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 520, 224, "120 GPU-hours · $52–$175", { "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 520, 252, "relatively inexpensive", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 500, y: 292, width: 420, height: 116, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 320, "Full R&D: 4,789 jobs over 172 days", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 520, 358, "239,942 GPU-hours · $103k–$350k", { "font-size": 18, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 520, 386, "≈ 27 years of one GPU, running constantly", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Tuning and experimentation — not the published run — dominate the bill.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - method: watts to carbon ============ */
  step("Method: sample real power draw, scale by the paper's hours and GPUs, then multiply by PUE and the EPA grid factor.",
        "Eq. 1–2 · measurement pipeline", function (g) {
      var boxes = [["Sample power", "nvidia-smi + RAPL", C.blue], ["Scale to run", "hours × GPUs", C.blue], ["× PUE 1.58", "datacenter overhead", C.blue], ["× 0.954 lb/kWh", "EPA US grid", C.blue]];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 228;
        S("rect", { x: x, y: 116, width: 200, height: 76, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 100, 146, boxes[i][0], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: boxes[i][2], opacity: 0 });
        TX(g, x + 100, 172, boxes[i][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 3) TX(g, x + 214, 160, "→", { "font-size": 20, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      TX(g, 480, 248, "p_t  =  1.58 · (p_c + p_r + g · p_g) / 1000", { "font-size": 21, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 278, "CO2e  =  0.954 · p_t", { "font-size": 21, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 312, "p_c CPU watts · p_r DRAM watts · p_g one GPU's watts · g number of GPUs · 1.58 = PUE", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 130, y: 344, width: 700, height: 64, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 370, "Example — BERT base on 64 V100s:  12,041.51 W × 79 h", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 394, "→ 1,507 kWh·PUE  →  1,438 lbs CO2e  →  $3,751–$12,571 cloud", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 446, "TPU power draw was never published — so TPU rows get dollars only.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - cost of one training run ============ */
  step("One training run, priced: NAS dwarfs everything — 626,155 lbs CO2e, thousands of times a single Transformer.",
        "Table 3 · CO2e in lbs, log scale", function (g) {
      TX(g, 480, 128, "Carbon of ONE training run (lbs CO2e, log scale)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var data = [["T2T base", 26, C.teal], ["T2T big", 192, C.teal], ["ELMo", 262, C.blue], ["BERT base", 1438, C.orange], ["NAS", 626155, C.red]];
      var labels = ["26", "192", "262", "1,438", "626,155"];
      for (var i = 0; i < 5; i++) {
        var x = 110 + i * 165, hh = Math.log10(data[i][1]) * 48;
        S("rect", { x: x, y: 450 - hh, width: 120, height: hh, rx: 4, fill: data[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, x + 60, 442 - hh, labels[i], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: data[i][2], opacity: 0 });
        TX(g, x + 60, 472, data[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 90, y1: 450, x2: 900, y2: 450, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 480, 200, "NAS: +0.1 BLEU (29.7 En→De) for ≥ $150k of on-demand compute", { "font-size": 13.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - vs familiar consumption ============ */
  step("Set against daily life: one pipeline model is 39 lbs CO2e; its full tuning and experimentation, 78,468 lbs.",
        "Table 1 · lbs CO2e, log scale", function (g) {
      TX(g, 480, 128, "Training cost vs familiar consumption (lbs CO2e, log scale)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var data = [["NLP pipeline", 39, C.teal], ["…w/ tuning", 78468, C.orange], ["NY↔SF flight", 1984, C.grey], ["human year", 11023, C.grey], ["car lifetime", 126000, C.grey]];
      var labels = ["39", "78,468", "1,984", "11,023", "126,000"];
      for (var i = 0; i < 5; i++) {
        var x = 110 + i * 165, hh = Math.log10(data[i][1]) * 46;
        S("rect", { x: x, y: 450 - hh, width: 120, height: hh, rx: 4, fill: data[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, x + 60, 442 - hh, labels[i], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: i < 2 ? data[i][2] : C.sub, opacity: 0 });
        TX(g, x + 60, 472, data[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 90, y1: 450, x2: 900, y2: 450, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 480, 160, "The same NLP pipeline: 39 lbs as one model → 78,468 lbs after tuning and experiments", { "font-size": 13.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 480, 184, "≈ 2,000× more carbon for the research process around one model", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - the LISA case study ============ */
  step("Case study — LISA (EMNLP 2018 Best Long Paper): 172 days of logs reveal 4,789 jobs and 27 GPU-years.",
        "Table 4 · the cost of development", function (g) {
      var tiles = [["172", "days of training logs", C.blue], ["123", "hyperparameter grid searches", C.blue], ["4,789", "training jobs (3 min–9 days)", C.purple], ["9,998", "GPU-days ≈ 27 years", C.red]];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 228;
        S("rect", { x: x, y: 112, width: 200, height: 84, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 100, 148, tiles[i][0], { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][2], opacity: 0 });
        TX(g, x + 100, 178, tiles[i][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var rows = [["Scope", "GPU-hrs", "Cloud (USD)", "Electric"], ["One model", "120", "$52–$175", "$5"], ["One tune · 24 jobs", "2,880", "$1,238–$4,205", "$118"], ["Full R&D · 4,789 jobs", "239,942", "$103k–$350k", "$9,870"]];
      var colx = [180, 420, 560, 800];
      for (var r = 0; r < 4; r++) {
        var y = 250 + r * 44;
        if (r > 0) S("line", { x1: 160, y1: y - 28, x2: 880, y2: y - 28, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        for (var c = 0; c < 4; c++) {
          TX(g, colx[c], y, rows[r][c], { "font-size": 14, "font-weight": r === 0 ? 700 : (r === 3 ? 800 : 400), "text-anchor": c === 0 ? "start" : "middle", fill: r === 0 ? C.dim : (r === 3 && c >= 2 ? C.red : C.ink), opacity: 0 });
        }
      }
      S("line", { x1: 160, y1: 382, x2: 880, y2: 382, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      TX(g, 480, 432, "Hardware mix: Titan X 72% · M40 28% — about 60 GPUs running constantly for 6 months.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 458, "Buying ~58 GPUs outright: $145k — about half the on-demand cloud bill.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("Headline: report the full cost — one model is cheap, the research around it is not.",
        "§5 · three recommendations", function (g) {
      var cards = [["78,468 lbs", "CO2e: NLP pipeline with tuning", C.orange], ["626,155 lbs", "CO2e: NAS for +0.1 BLEU", C.red], ["27 GPU-years", "LISA full R&D (4,789 jobs)", C.red], ["1,438 lbs", "BERT base ≈ trans-American flight", C.orange]];
      for (var i = 0; i < 4; i++) {
        var x = 40 + (i % 2) * 450, y = 112 + Math.floor(i / 2) * 108;
        S("rect", { x: x, y: y, width: 430, height: 92, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 24, y + 40, cards[i][0], { "font-size": 26, "font-weight": 800, fill: cards[i][2], opacity: 0 });
        TX(g, x + 24, y + 68, cards[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 340, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 368, "Recommendation: report retraining time and hyperparameter sensitivity.", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 412, "Plus: equitable academic access to compute · efficient algorithms and tuning tools.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 438, "Every coefficient documented — swap in regional grids or measured TPU power easily.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 464, "aclanthology.org/P19-1355 · arxiv 1906.02243", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Energy and Policy Considerations for Deep Learning in NLP", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Emma Strubell, Ananya Ganesh, Andrew McCallum · UMass Amherst · ACL 2019", { "font-size": 17, fill: C.sub });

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