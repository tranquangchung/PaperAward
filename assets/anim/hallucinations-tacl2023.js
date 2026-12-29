/* hallucinations-tacl2023 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/hallucinations-tacl2023.js"></script>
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

  /* ============ scene 1 - two flavors of hallucination ============ */
  step("Hallucinations come in two flavors; the audit covers the biggest multilingual translation models yet.",
        "Section 1 · taxonomy", function (g) {
      S("rect", { x: 52, y: 126, width: 320, height: 52, rx: 9, fill: "#151c24", stroke: C.blue, opacity: 0 }, g);
      TX(g, 212, 147, "Source (English)", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 212, 165, "\"The report was published.\"", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("path", { d: "M 212 178 L 212 202 M 208 196 L 212 202 L 216 196", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 52, y: 206, width: 396, height: 118, rx: 10, fill: "#151c24", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 250, 230, "Detached — fluent, unrelated", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var det = ["NMT invents content: a Tamil sentence about cooking", "ChatGPT even refuses: \"no way to translate it\"", "detected by ALTI+ (low source attention)"];
      for (var i = 0; i < 3; i++) TX(g, 72, 258 + i * 22, det[i], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 476, y: 206, width: 396, height: 118, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 674, 230, "Oscillatory — stuck in a loop", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 674, 258, "\"the the the report report report\"", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var osc = ["repeats words and phrases from the source", "detected by TNG (top n-gram gap)"];
      for (var j = 0; j < 2; j++) TX(g, 674, 284 + j * 22, osc[j], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 90, y: 352, width: 780, height: 58, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 375, "M2M-100: 418M / 1.2B / 12B  ·  SMaLL100: 330M distilled  ·  ChatGPT  ·  GPT-4", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 397, "100+ language pairs  ·  FLORES-101, TICO medical, WMT  ·  64 + 25 + 18 directions", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 456, "Do hallucinations survive inside 12B multilingual models — across 100+ languages?", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - detectors, human-validated ============ */
  step("Cheap automatic detectors, human-validated, let the audit cover 100+ language pairs.",
        "Sections 4.1 · 5.1 · Table 6", function (g) {
      S("rect", { x: 52, y: 128, width: 396, height: 196, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 250, 152, "Under perturbation — two rules", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var per = ["perturb: misspell · insert tokens · casing", "plus a Whisper ASR cascade (drop WER over 100)", "rule 1: clean spBLEU above 9 (top 20% of sources)", "rule 2: perturbed spBLEU below 3 → flag"];
      for (var i = 0; i < 4; i++) TX(g, 72, 182 + i * 24, per[i], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 250, 296, "31 out-of-English pairs (Table 1)", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 52, y: 348, width: 396, height: 48, rx: 9, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, opacity: 0 }, g);
      TX(g, 250, 370, "Human check: 223 flagged translations", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 250, 387, "87% confirmed detached from the source", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("rect", { x: 476, y: 128, width: 396, height: 196, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 674, 152, "Natural — two detectors", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      var nat = ["ALTI+: low source-prefix attention → detached", "flagged at the lowest 0.02% of WMT scores", "TNG: top n-gram gap of 2 at n = 4 → oscillatory", "TNG needs no model internals at all"];
      for (var j = 0; j < 4; j++) TX(g, 496, 182 + j * 24, nat[j], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 674, 296, "GPT excluded from ALTI+ (no internals)", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 448, "Detectors validated against human annotation before measuring anything.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - where hallucinations concentrate ============ */
  step("Rates collapse with resources — but out-of-English directions and toxic data keep hurting.",
        "Table 2 · Table 3 · Section 5.2", function (g) {
      var baseY = 396, groups = [["M2M (S)", 90, C.blue, [15.20, 0.254, 0.025], ["15.20", "0.25", "0.03"]], ["M2M (L)", 320, C.teal, [11.22, 0.034, 0.000], ["11.22", "0.03", "0.00"]]];
      TX(g, 290, 148, "English-centric hallucination rate (%) — low → high resource", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      for (var gi = 0; gi < 2; gi++) {
        var name = groups[gi][0], gx = groups[gi][1], col = groups[gi][2], vals = groups[gi][3], labs = groups[gi][4];
        for (var b = 0; b < 3; b++) {
          var h = Math.max(vals[b] <= 0 ? 2 : 4, Math.sqrt(vals[b]) * 52);
          S("rect", { x: gx + b * 64, y: baseY - h, width: 48, height: h, rx: 4, fill: col, "fill-opacity": 0.75, opacity: 0 }, g);
          TX(g, gx + b * 64 + 24, baseY - h - 8, labs[b], { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
          TX(g, gx + b * 64 + 24, baseY + 18, ["low", "mid", "high"][b], { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        }
        TX(g, gx + 88, baseY + 40, name, { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: col, opacity: 0 });
      }
      S("line", { x1: 70, y1: baseY, x2: 520, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("rect", { x: 570, y: 132, width: 338, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 739, 158, "Out of English is worse (Table 3)", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 590, 186, "M2M (S):  en→xx 6.152%   vs  xx→en 1.756%", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 590, 208, "M2M (L):  en→xx 3.169%   vs  xx→en 2.483%", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 590, 230, "90%+ of off-target hallucinations: out of English", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("line", { x1: 590, y1: 248, x2: 888, y2: 248, stroke: C.line, opacity: 0 }, g);
      TX(g, 590, 272, "Toxicity leaks from training data", { "font-size": 12, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 590, 294, "over 1 in 8 Tamil hallucinations are toxic", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 590, 314, "matching training references exactly", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 590, 334, "not reduced by scaling; copied by distillation", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "Medical (TICO) data does NOT make hallucinations worse — deltas near zero.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - same-family fallbacks fail on detached ============ */
  step("Same-family fallbacks fix loops but not inventions: detached hallucinations are sticky.",
        "Figure 4 · Section 6.1", function (g) {
      S("rect", { x: 52, y: 140, width: 400, height: 196, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 252, 166, "Reversal rate, same-family fallbacks", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 72, 208, "Oscillatory", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 165, y: 194, width: 245, height: 22, rx: 5, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g);
      TX(g, 400, 209, "≈90%", { "font-size": 11.5, "font-weight": 800, "text-anchor": "end", fill: "#06251c", opacity: 0 });
      TX(g, 72, 252, "Detached", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 165, y: 238, width: 68, height: 22, rx: 5, fill: C.red, "fill-opacity": 0.75, opacity: 0 }, g);
      TX(g, 245, 253, "≈25%", { "font-size": 11.5, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 252, 300, "fallbacks: M2M siblings + SMaLL100", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 476, y: 140, width: 396, height: 196, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 674, 166, "Distillation helps — a little", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var dsl = ["SMaLL100 (330M): 2.35% low-resource rate", "its teacher M2M (L) (12B): 11.22%", "shallow 3-layer decoder → more source reliance", "yet it copies its teacher's toxic hallucinations"];
      for (var i = 0; i < 4; i++) TX(g, 496, 196 + i * 26, dsl[i], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 480, 392, "Detached hallucinations are sticky: siblings share the training data, so fallbacks re-invent the same content.", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 480, 452, "Scaling up within a family is not a mitigation strategy.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline: diverse fallbacks ============ */
  step("The fix: a fallback trained differently — quality jumps, oscillations vanish.",
        "Figure 5 · Section 6.2", function (g) {
      var cards = [
        ["80–95", "COMET-22 after fallback", "NLLB / GPT lift low-resource quality from ~30–55", C.teal],
        ["0.0–0.2%", "TNG rate in fallbacks", "oscillatory hallucinations almost eliminated", C.blue],
        ["87%", "flags were real", "human-validated precision behind all numbers", C.purple]
      ];
      for (var i = 0; i < 3; i++) {
        var cx = 60 + i * 280;
        S("rect", { x: cx, y: 136, width: 256, height: 150, rx: 10, fill: "#151c24", stroke: cards[i][3], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, cx + 128, 172, cards[i][0], { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: cards[i][3], opacity: 0 });
        TX(g, cx + 128, 200, cards[i][1], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        var words = cards[i][2].split(" ");
        var mid = Math.ceil(words.length / 2), l1 = words.slice(0, mid).join(" "), l2 = words.slice(mid).join(" ");
        TX(g, cx + 128, 232, l1, { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (l2) TX(g, cx + 128, 250, l2, { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, cx + 128, 274, "Guerreiro et al. · TACL 2023", { "font-size": 9.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 110, y: 316, width: 740, height: 56, rx: 9, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, opacity: 0 }, g);
      TX(g, 480, 340, "Scale within a family cannot fix hallucinations. A different model can.", { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 360, "different data, different procedure — that is what makes a fallback diverse", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "M2M-100 · SMaLL100 · ChatGPT · GPT-4 · NLLB — 100+ language pairs audited.", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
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
    TX(svg, 40, 54, "Hallucinations in Large Multilingual Translation Models", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nuno M. Guerreiro, Duarte M. Alves, Jonas Waldendorf, et al. · Inst. Telecom Lisbon / Unbabel / Edinburgh · TACL 2023", { "font-size": 12.5, fill: C.sub });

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