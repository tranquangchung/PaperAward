/* Geng et al. (arXiv 2311.08298, NAACL 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/geng-calibsurvey-naacl2024.js"></script>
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
  /* ============ scene 1: the overconfidence problem ============ */
  step("An LLM answers with 95% confidence - and is wrong. Confidence must rank answers AND match reality: a 70% score right 70% of the time.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var llm = box(g, 70, 200, 170, 90, C.blue, "LLM", 20);
    var q = TX(g, 70, 160, "Q: Capital of Australia?", { fill: C.ink, fs: 20, "font-weight": 700 });
    var c1 = box(g, 330, 130, 300, 74, C.red, "Sydney", 20);
    var c2 = box(g, 330, 260, 300, 74, C.teal, "Canberra", 20);
    var x1 = TX(g, 650, 175, "wrong", { fill: C.red, fs: 18, "font-weight": 700 });
    var x2 = TX(g, 650, 305, "correct", { fill: C.teal, fs: 18, "font-weight": 700 });
    var b1 = S("rect", { x: 330, y: 214, width: 300, height: 16, fill: "#141b23", stroke: C.line }, g);
    var f1 = S("rect", { x: 330, y: 214, width: 10, height: 16, fill: C.red }, g);
    var b2 = S("rect", { x: 330, y: 344, width: 300, height: 16, fill: "#141b23", stroke: C.line }, g);
    var f2 = S("rect", { x: 330, y: 344, width: 10, height: 16, fill: C.teal }, g);
    var t1 = TX(g, 645, 228, "conf 0.95", { fill: C.red, fs: 16 });
    var t2 = TX(g, 645, 358, "conf 0.62", { fill: C.teal, fs: 16 });
    var note = TX(g, 70, 400, "Absolute calibration: P(correct | conf = q) = q", { fill: C.sub, fs: 17 });
    var a1 = arw(g, 240, 230, 330, 167, C.red);
    var a2 = arw(g, 240, 260, 330, 297, C.teal);
    var nodes = [llm, q, c1, c2, x1, x2, b1, f1, b2, f2, t1, t2, note, a1, a2];
    function arw(par, x1, y1, x2, y2, col) { var gg = S("g", {}, par); arrow(gg, x1, y1, x2, y2, col); return gg; }
    return { update: function (t) {
      var o = [ease(clamp(t * 3, 0, 1)), ease(clamp(t * 3 - 0.3, 0, 1)), ease(clamp(t * 3 - 0.6, 0, 1)), ease(clamp(t * 3 - 0.9, 0, 1))];
      llm.setAttribute("opacity", o[0]); q.setAttribute("opacity", o[0]);
      c1.setAttribute("opacity", o[1]); x1.setAttribute("opacity", o[1]); b1.setAttribute("opacity", o[1]);
      f1.setAttribute("width", 285 * ease(clamp(t * 2.4 - 0.5, 0, 1))); t1.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
      c2.setAttribute("opacity", o[2]); x2.setAttribute("opacity", o[2]); b2.setAttribute("opacity", o[2]);
      f2.setAttribute("width", 186 * ease(clamp(t * 2.4 - 0.8, 0, 1))); t2.setAttribute("opacity", ease(clamp(t * 3 - 1.1, 0, 1)));
      a1.setAttribute("opacity", o[1]); a2.setAttribute("opacity", o[2]);
      note.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
    } };
  });

  /* ============ scene 2: white-box estimators ============ */
  step("White-box methods read the model from inside: token logits and entropy, probes on internal states, or semantic clusters of equivalent answers.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var h = TX(g, 70, 130, "White-box: logits / internal states / semantics", { fill: C.ink, fs: 22, "font-weight": 700 });
    var p1 = box(g, 70, 170, 250, 250, C.blue, "", 1);
    var h1 = TX(g, 90, 208, "logit-based", { fill: C.blue, fs: 18, "font-weight": 700 });
    var bars = [], vals = [0.72, 0.18, 0.06, 0.04], labs = ["0.72", "0.18", "0.06", "0.04"];
    for (var i = 0; i < 4; i++) {
      bars.push(S("rect", { x: 100 + i * 55, y: 380, width: 34, height: 4, fill: C.blue }, g));
      bars.push(TX(g, 100 + i * 55, 368 - vals[i] * 160, labs[i], { fill: C.sub, fs: 14 }));
    }
    var p2 = box(g, 355, 170, 250, 250, C.violet, "", 1);
    var h2 = TX(g, 375, 208, "internal state", { fill: C.violet, fs: 18, "font-weight": 700 });
    var ell = S("ellipse", { cx: 480, cy: 300, rx: 80, ry: 55, fill: "none", stroke: C.violet, "stroke-dasharray": "5 4" }, g);
    var dotIn = S("circle", { cx: 465, cy: 295, r: 7, fill: C.violet }, g);
    var dotOut = S("circle", { cx: 585, cy: 380, r: 7, fill: C.red }, g);
    var pk = TX(g, 370, 400, "P(IK) probe / Mahalanobis", { fill: C.sub, fs: 14 });
    var p3 = box(g, 640, 170, 250, 250, C.teal, "", 1);
    var h3 = TX(g, 660, 208, "semantics", { fill: C.teal, fs: 18, "font-weight": 700 });
    var cl = [[700, 260], [725, 285], [695, 305], [800, 360], [830, 340]];
    var dots = [];
    for (var j = 0; j < 5; j++) dots.push(S("circle", { cx: cl[j][0], cy: cl[j][1], r: 8, fill: j < 3 ? C.teal : C.orange }, g));
    var ln = S("path", { d: "M700 260 L725 285 L695 305 Z", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    var sem = TX(g, 655, 400, "entailment clusters", { fill: C.sub, fs: 14 });
    return { update: function (t) {
      h.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      var o2 = ease(clamp(t * 3 - 0.4, 0, 1)), o3 = ease(clamp(t * 3 - 0.8, 0, 1));
      p1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      h1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      for (var i = 0; i < bars.length; i += 2) {
        var k = ease(clamp(t * 2.6 - i * 0.08, 0, 1));
        bars[i].setAttribute("height", Math.max(4, vals[i / 2] * 160 * k));
        bars[i].setAttribute("y", 380 - Math.max(4, vals[i / 2] * 160 * k));
        bars[i + 1].setAttribute("opacity", k);
      }
      p2.setAttribute("opacity", o2); ell.setAttribute("opacity", o2); pk.setAttribute("opacity", o2); h2.setAttribute("opacity", o2);
      dotIn.setAttribute("opacity", o2);
      var mv = ease(clamp(t * 2.2 - 0.6, 0, 1));
      dotOut.setAttribute("opacity", mv);
      dotOut.setAttribute("cx", 465 + 120 * mv); dotOut.setAttribute("cy", 295 + 85 * mv);
      p3.setAttribute("opacity", o3); sem.setAttribute("opacity", o3); h3.setAttribute("opacity", o3);
      for (var j = 0; j < 5; j++) dots[j].setAttribute("opacity", ease(clamp(t * 3 - 1.0 - j * 0.1, 0, 1)));
      ln.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
    } };
  });

  /* ============ scene 3: black-box estimators ============ */
  step("Black-box methods see only text: verbalized confidence words, consistency across sampled answers (SelfCheckGPT), or a white-box surrogate standing in.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var h = TX(g, 70, 130, "Black-box: language / consistency / surrogate", { fill: C.ink, fs: 22, "font-weight": 700 });
    var p1 = box(g, 70, 170, 250, 250, C.orange, "", 1);
    var h1 = TX(g, 90, 208, "verbalized", { fill: C.orange, fs: 18, "font-weight": 700 });
    var bub = S("rect", { x: 95, y: 230, width: 200, height: 44, rx: 10, fill: "#141b23", stroke: C.orange }, g);
    var b1t = TX(g, 110, 258, "\"most probably\"", { fill: C.ink, fs: 16 });
    var bub2 = S("rect", { x: 95, y: 300, width: 200, height: 44, rx: 10, fill: "#141b23", stroke: C.orange }, g);
    var b2t = TX(g, 110, 328, "\"85%\"", { fill: C.ink, fs: 16 });
    var p2 = box(g, 355, 170, 250, 250, C.blue, "", 1);
    var h2 = TX(g, 375, 208, "consistency", { fill: C.blue, fs: 18, "font-weight": 700 });
    var s1 = box(g, 380, 240, 200, 40, C.teal, "sample A", 15);
    var s2 = box(g, 380, 292, 200, 40, C.teal, "sample A'", 15);
    var s3 = box(g, 380, 344, 200, 40, C.red, "sample B (off)", 15);
    var agr = TX(g, 370, 402, "2 of 3 agree -> low conf", { fill: C.sub, fs: 14 });
    var p3 = box(g, 640, 170, 250, 250, C.violet, "", 1);
    var h3 = TX(g, 660, 208, "surrogate", { fill: C.violet, fs: 18, "font-weight": 700 });
    var bb = box(g, 665, 240, 200, 44, C.dim, "black-box LLM", 15);
    var wb = box(g, 665, 320, 200, 44, C.violet, "white-box proxy", 15);
    var sa = arw(g, 765, 284, 765, 320, C.violet);
    var mix = TX(g, 655, 402, "proxy logits + own words", { fill: C.sub, fs: 14 });
    function arw(par, x1, y1, x2, y2, col) { var gg = S("g", {}, par); arrow(gg, x1, y1, x2, y2, col); return gg; }
    return { update: function (t) {
      h.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      p1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      h1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      bub.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1))); b1t.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1)));
      bub2.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1))); b2t.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
      var o2 = ease(clamp(t * 3 - 0.8, 0, 1));
      p2.setAttribute("opacity", o2); h2.setAttribute("opacity", o2); s1.setAttribute("opacity", o2); s2.setAttribute("opacity", ease(clamp(t * 3 - 1.0, 0, 1)));
      s3.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1))); agr.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      var o3 = ease(clamp(t * 3 - 1.2, 0, 1));
      p3.setAttribute("opacity", o3); h3.setAttribute("opacity", o3); bb.setAttribute("opacity", o3); wb.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
      sa.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1))); mix.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)));
    } };
  });
  /* ============ scene 4: ECE and the binned gap ============ */
  step("ECE sorts answers into confidence bins and averages |accuracy - confidence| weighted by bin size. The last bin is the disaster: 90% sure, right 55%.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var h = TX(g, 70, 130, "Expected calibration error: binned gap between confidence and accuracy", { fill: C.ink, fs: 20, "font-weight": 700 });
    var base = 420, sc = 260;
    var groups = [[240, 0.25, 0.30], [480, 0.50, 0.45], [720, 0.90, 0.55]];
    var rects = [], gaps = [], blabs = [];
    for (var i = 0; i < 3; i++) {
      var cx = groups[i][0], cf = groups[i][1], ac = groups[i][2];
      rects.push(S("rect", { x: cx - 46, y: base, width: 40, height: 4, fill: C.teal }, g));
      rects.push(S("rect", { x: cx + 6, y: base, width: 40, height: 4, fill: C.orange }, g));
      var gap = Math.abs(cf - ac);
      gaps.push(TX(g, cx - 30, base - Math.max(cf, ac) * sc - 16, (cf > ac ? "+" : "-") + gap.toFixed(2), { fill: cf > ac ? C.red : C.teal, fs: 16, "font-weight": 700 }));
      blabs.push(TX(g, cx - 46, base + 22, "bin " + (i + 1), { fill: C.sub, fs: 14 }));
      blabs.push(TX(g, cx - 46, base + 41, "conf " + cf.toFixed(2), { fill: C.teal, fs: 13 }));
      blabs.push(TX(g, cx - 46, base + 59, "acc " + ac.toFixed(2), { fill: C.orange, fs: 13 }));
    }
    var ax = S("line", { x1: 110, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var lg = TX(g, 110, 170, "teal = mean confidence", { fill: C.teal, fs: 15 });
    var lg2 = TX(g, 110, 194, "orange = accuracy in bin", { fill: C.orange, fs: 15 });
    var fml = TX(g, 110, 226, "ECE = sum_m (|B_m| / N) * |acc(B_m) - conf(B_m)|", { fill: C.sub, fs: 15 });
    return { update: function (t) {
      h.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      ax.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      lg.setAttribute("opacity", ease(clamp(t * 3 - 0.2, 0, 1)));
      lg2.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1)));
      for (var i = 0; i < 3; i++) {
        var k = ease(clamp(t * 2.4 - i * 0.5, 0, 1));
        var hc = groups[i][1] * sc * k, ha = groups[i][2] * sc * k;
        rects[i * 2].setAttribute("height", Math.max(4, hc)); rects[i * 2].setAttribute("y", base - Math.max(4, hc));
        rects[i * 2 + 1].setAttribute("height", Math.max(4, ha)); rects[i * 2 + 1].setAttribute("y", base - Math.max(4, ha));
        gaps[i].setAttribute("opacity", ease(clamp(t * 3 - 1.2 - i * 0.3, 0, 1)));
        for (var j = 3; j < 6; j++) blabs[i * 3 + (j - 3)].setAttribute("opacity", k);
      }
      fml.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
    } };
  });

  /* ============ scene 5: two calibration branches ============ */
  step("Calibration splits by task. Generation fixes token-level overconfidence; in-context classification removes label, prior and option-position bias instead.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var h = TX(g, 70, 130, "Two calibration objectives, two recipe tables", { fill: C.ink, fs: 22, "font-weight": 700 });
    var pg = box(g, 70, 165, 400, 290, C.blue, "", 1);
    var pc = box(g, 510, 165, 400, 290, C.orange, "", 1);
    var hg = TX(g, 90, 202, "generation quality", { fill: C.blue, fs: 18, "font-weight": 700 });
    var hc = TX(g, 530, 202, "classification bias", { fill: C.orange, fs: 18, "font-weight": 700 });
    var gen = ["learnable temperature T", "graduated label smoothing", "SLiC: m sampled sequences", "CPMI-based decoding"];
    var cls = ["contextual prior [N/A]", "domain-context prior", "PMIDC surface forms", "PriDE option-position"];
    var chips = [], i;
    for (i = 0; i < 4; i++) {
      chips.push(box(g, 95, 225 + i * 56, 350, 42, C.line, gen[i], 15));
      chips.push(box(g, 535, 225 + i * 56, 350, 42, C.line, cls[i], 15));
    }
    return { update: function (t) {
      h.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      pg.setAttribute("opacity", ease(clamp(t * 3, 0, 1))); hg.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      pc.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1))); hc.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1)));
      for (i = 0; i < 8; i++) chips[i].setAttribute("opacity", ease(clamp(t * 3 - 0.6 - i * 0.25, 0, 1)));
    } };
  });

  /* ============ scene 6: the map in numbers ============ */
  step("The survey's map in numbers: 7 confidence-estimation studies, 16 calibration studies, 4 Venn zones - feeding hallucination detection, abstention and data selection.", "Survey of Confidence Estimation and Calibration in LLMs - NAACL 2024", function (g) {
    var h = TX(g, 70, 130, "From taxonomy to deployment", { fill: C.ink, fs: 24, "font-weight": 700 });
    var note = TX(g, 70, 162, "Open fronts: benchmarks, multimodal LLMs, human variation", { fill: C.sub, fs: 15 });
    var apps = ["hallucination detection", "selective generation", "uncertainty-guided data"];
    var chips = [];
    for (var i = 0; i < 3; i++) chips.push(box(g, 90 + i * 280, 192, 250, 60, C.teal, apps[i], 16));
    var ar = [];
    for (i = 0; i < 3; i++) { var gg = S("g", {}, g); arrow(gg, 215 + i * 280, 252, 215 + i * 280, 400, C.dim); ar.push(gg); }
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "confidence studies (Table 1)" },
      { x: 480, c: C.blue, label: "calibration studies (Table 2)" },
      { x: 720, c: C.violet, label: "Venn taxonomy zones" }
    ]);
    cnt.set([7, 16, 4]);
    return { update: function (t) {
      h.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      for (var i = 0; i < 3; i++) {
        var o = ease(clamp(t * 3 - i * 0.3, 0, 1));
        chips[i].setAttribute("opacity", o); ar[i].setAttribute("opacity", o);
      }
      cnt.hide(ease(clamp(t * 2.5 - 0.8, 0, 1)));
    } };
  });
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Confidence & calibration for LLMs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One taxonomy maps every way LLMs measure - and fix - how sure they are.",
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