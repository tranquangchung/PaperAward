/* How Multilingual is Multilingual BERT? (Pires, Schlinger, Garrette, ACL 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/multilingual-bert-acl2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: the model and the question ---------- */
  step("mBERT shared a wordpiece vocabulary across 104 languages, and everyone assumed that made it multilingual. Nobody had measured what the representation actually held.", "", function (g) {
    panel(g, 40, 110, 430, 300, "EN-BERT vs mBERT");
    bullets(g, 62, 160, [
      "EN-BERT: English Wikipedia only",
      "mBERT: same 12-layer transformer,",
      "but wordpieces learned from",
      "Wikipedia of 104 languages",
      "",
      "no language marker",
      "no translation-pair loss",
      "nothing aligns the languages"
    ], C.sub, 14, 28);
    TX(g, 62, 388, "multilinguality assumed, never measured", { "font-size": 14, "font-weight": 700, fill: C.orange });

    panel(g, 500, 110, 420, 300, "The audit question", C.teal);
    S("rect", { x: 522, y: 150, width: 160, height: 52, rx: 8, fill: C.bg, stroke: C.blue }, g);
    TX(g, 602, 172, "fine-tune on A", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 602, 190, "(e.g. EN tagging)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 686, 176, 738, 176, C.teal);
    S("rect", { x: 742, y: 150, width: 150, height: 52, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 817, 172, "test on B", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 817, 190, "(never seen)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    bullets(g, 522, 240, [
      "Is cross-lingual transfer...",
      "...real shared structure,",
      "or just memorized wordpieces?",
      "",
      "And is the feature space",
      "even aligned across languages?"
    ], C.sub, 14, 26);
    TX(g, 522, 388, "two probes: behavior and space", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "104 languages, one BERT - but how multilingual is it, really?",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: overlap probe ---------- */
  step("If transfer were vocabulary memorization, zero-shot NER F1 should track entity wordpiece overlap. It doesn't: mBERT stays flat even at zero overlap.", "", function (g) {
    panel(g, 40, 110, 520, 300, "F1 vs wordpiece overlap (Figure 1)");
    /* axes: x = overlap 0..40%, y = F1 0..90 */
    var ox = 90, oy = 380, pw = 430, ph = 230;
    S("line", { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, ox + pw / 2, 410, "entity wordpiece overlap (%)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 58, oy - ph / 2, "F1", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var blue = [[0,52],[1,45],[1,60],[2,68],[2,73],[3,55],[4,70],[5,64],[6,72],[8,76],[10,70],[12,78],[14,72],[15,66]];
    var red = [[0,3],[1,5],[2,2],[3,8],[4,25],[5,13],[6,30],[7,20],[8,35],[10,22],[12,15],[14,42],[16,28],[18,38],[20,45],[22,33],[25,48],[28,55],[30,42],[32,60],[35,52],[38,62]];
    var i, pt;
    for (i = 0; i < blue.length; i++) {
      pt = blue[i];
      S("circle", { cx: ox + pt[0] / 40 * pw, cy: oy - pt[1] / 90 * ph, r: 3.5, fill: C.blue, opacity: 0.9 }, g);
    }
    for (i = 0; i < red.length; i++) {
      pt = red[i];
      S("circle", { cx: ox + pt[0] / 40 * pw, cy: oy - pt[1] / 90 * ph, r: 3.5, fill: C.red, opacity: 0.9 }, g);
    }
    TX(g, ox + 150, oy - ph + 24, "mBERT: flat", { "font-size": 14, "font-weight": 700, fill: C.blue });
    TX(g, ox + 240, oy - 40, "EN-BERT: dies", { "font-size": 14, "font-weight": 700, fill: C.red });

    panel(g, 580, 110, 340, 300, "Reading the plot", C.teal);
    bullets(g, 600, 160, [
      "EN-BERT needs shared pieces:",
      "near zero across scripts",
      "mBERT: F1 40-70% even at",
      "almost no lexical overlap",
      "",
      "Stronger: Urdu to Hindi POS",
      "reaches 91.1% with zero",
      "shared script"
    ], C.sub, 14, 28);
    TX(g, 600, 388, "not vocabulary memorization", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Flat F1 at zero overlap: mBERT learned something deeper than pieces.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: typology ceiling ---------- */
  step("What does limit transfer is grammar, not script: matching word order transfers far better than mismatched, and shared WALS features predict accuracy.", "", function (g) {
    panel(g, 40, 110, 470, 300, "Macro-avg POS accuracy (Table 5)");
    TX(g, 275, 158, "fine-tune row, eval column", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    hbar(g, 330, 175, 130, 81.55, 100, C.teal, "SVO -> SVO");
    hbar(g, 330, 211, 130, 66.52, 100, C.orange, "SVO -> SOV");
    hbar(g, 330, 247, 130, 63.98, 100, C.red, "SOV -> SVO");
    hbar(g, 330, 283, 130, 64.22, 100, C.red, "SOV -> SOV");
    bullets(g, 62, 340, [
      "matching word order: +15 accuracy points",
      "mBERT maps structures onto new vocabularies"
    ], C.sub, 13, 26);

    panel(g, 530, 110, 390, 300, "Script vs word order", C.purple);
    hbar(g, 700, 170, 170, 91.10, 100, C.teal, "UR -> HI (script)");
    hbar(g, 700, 206, 170, 49.40, 100, C.red, "EN -> JA (order)");
    bullets(g, 552, 250, [
      "Arabic script to Devanagari: fine",
      "English to Japanese: 49.4%",
      "same-ish scripts, different order",
      "accuracy rises with shared WALS",
      "word-order features (Figure 2)"
    ], C.sub, 14, 26);
    TX(g, 552, 388, "reordering is the bottleneck", { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "mBERT can map structure to new words - it cannot reorder them.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 4: code-switching and transliteration ---------- */
  step("Code-switched Hindi/English: monolingual supervision nearly matches code-switched supervision on corrected text, but collapses on transliterated input.", "", function (g) {
    panel(g, 40, 110, 880, 290, "Code-switched Hindi/English POS accuracy (Table 6)");
    hbar(g, 360, 170, 380, 86.59, 100, C.teal, "mono-trained, corrected");
    hbar(g, 360, 206, 380, 50.41, 100, C.red, "mono-trained, transliterated");
    hbar(g, 360, 242, 380, 90.56, 100, C.blue, "CS-trained, corrected");
    hbar(g, 360, 278, 380, 85.64, 100, C.blue, "CS-trained, transliterated");
    bullets(g, 62, 345, [
      "dedicated transliteration-aware models beat mBERT on romanized input (77.40)",
      "transfer needs pretraining coverage of the target's surface form"
    ], C.sub, 13, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Pretraining coverage, not grammar, is what touches romanized text.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 5: the space probe ---------- */
  step("The deepest probe: translate English sentences by the mean EN-DE vector and see if the true German pair is the nearest neighbor. Mid layers say yes; the spaces stay offset.", "", function (g) {
    panel(g, 40, 110, 560, 300, "Nearest-neighbor translation (Figure 3)");
    var ox = 100, oy = 375, pw = 460, ph = 200;
    S("line", { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, ox + pw / 2, 405, "layer", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    /* 50% reference line: acc 20..80 mapped to oy..oy-ph */
    var y50 = oy - (50 - 20) / 60 * ph;
    S("line", { x1: ox, y1: y50, x2: ox + pw, y2: y50, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 5" }, g);
    TX(g, ox + pw + 4, y50 + 5, "50%", { "font-size": 12, fill: C.dim });
    var curve = [31, 40, 58, 66, 71, 74, 76, 73, 68, 66, 65, 64];
    var pts = [], i;
    for (i = 0; i < curve.length; i++) {
      pts.push((ox + (i + 0.5) / 12 * pw) + "," + (oy - (curve[i] - 20) / 60 * ph));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
    TX(g, ox + 25, 165, "EN-DE, mean-vector shift", { "font-size": 14, "font-weight": 700, fill: C.blue });
    TX(g, ox + 320, 320, "peak ~L8", { "font-size": 13, fill: C.sub });

    panel(g, 620, 110, 300, 300, "What it means", C.purple);
    bullets(g, 640, 160, [
      "one mean vector = linear shift",
      "mid layers: > 50% retrieval",
      "a shared subspace exists",
      "",
      "bottom: token-level, per language",
      "top: LM needs language-specific",
      "information",
      "",
      "spaces offset, not aligned"
    ], C.sub, 14, 26);
    TX(g, 640, 388, "parallel, not merged", { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "A shared subspace - and languages that stay apart.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["104 languages, one vocabulary", "Transfer beats memorization", "Typology sets the ceiling", "Code-switch yes, translit no", "The spaces never merge"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  How Multilingual is Multilingual BERT? (Pires, Schlinger, Garrette, ACL 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();