/* Experts, Errors, and Context (TACL 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/replug-naacl2024.js.
 * Usage: <script src="assets/anim/human-eval-mt-tacl2021.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
/* ---------- Scene 1: crowd vs expert disagree ---------- */
step("two rankings of the same Zh\u2192En systems", "the crowd's 9th-place system is the experts' 2nd best", function (g) {
  var hdr = S("g", { opacity: 0 }, g);
  TX(hdr, 90, 60, "WMT crowd rank (Zh\u2192En)", { "font-size": 19, "font-weight": 700, fill: C.red });
  TX(hdr, 560, 60, "Expert MQM rank (Zh\u2192En)", { "font-size": 19, "font-weight": 700, fill: C.teal });
  var rows = [
    ["VolcTrans", "1", "3"], ["WeChat_AI", "2", "4"], ["Tencent", "3", "5"],
    ["Human-B", "9", "2"], ["Online-B", "5", "10"]
  ];
  var marks = [];
  rows.forEach(function (r, i) {
    var y = 90 + i * 62;
    var row = S("g", { opacity: 0 }, g);
    TX(row, 90, y + 20, r[0], { "font-size": 17, fill: C.ink });
    var c1 = TX(row, 400, y + 20, "#" + r[1], { "font-size": 17, fill: C.red, "font-weight": 700 });
    var c2 = TX(row, 560, y + 20, r[1] === "9" ? "#2" : "#" + r[2], { "font-size": 17, fill: C.teal, "font-weight": 700 });
    marks.push({ row: row, y: y, name: r[0] });
  });
  var hl = S("rect", { x: 70, y: 0, width: 640, height: 44, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
  var note = S("g", { opacity: 0 }, g);
  TX(note, 90, 415, "Human-B: 9th of 10 by crowd score (\u22120.029), 2nd by MQM (3.62).", { "font-size": 16, fill: C.orange });
  TX(note, 90, 440, "System-level WMT vs MQM rank correlation on Zh\u2192En is negative.", { "font-size": 15, fill: C.sub });
  return {
    update: function (t) {
      var e = ease(t);
      hdr.setAttribute("opacity", clamp(e * 3, 0, 1));
      marks.forEach(function (m, i) {
        var a = clamp((e - 0.1 * i) * 4, 0, 1);
        m.row.setAttribute("opacity", a);
        m.row.setAttribute("transform", "translate(0," + (1 - a) * 10 + ")");
      });
      var hy = 90 + 3 * 62 - 12;
      hl.setAttribute("y", hy);
      hl.setAttribute("opacity", clamp((e - 0.7) * 5, 0, 1));
      note.setAttribute("opacity", clamp((e - 0.8) * 5, 0, 1));
    }
  };
});

/* ---------- Scene 2: MQM marks errors ---------- */
step("experts mark error spans, not vibes", "every error gets a category and a severity", function (g) {
  var src = S("g", { opacity: 0 }, g);
  TX(src, 70, 62, "Source (Zh):", { "font-size": 15, fill: C.dim });
  TX(src, 190, 62, "Ta shuoming le yi qie.   (Chinese source)", { "font-size": 17, fill: C.ink });
  TX(src, 70, 96, "Reference:", { "font-size": 15, fill: C.dim });
  TX(src, 190, 96, "He explained everything.", { "font-size": 17, fill: C.sub });
  var out = S("g", { opacity: 0 }, g);
  TX(out, 70, 140, "MT output:", { "font-size": 15, fill: C.dim });
  TX(out, 190, 140, "He said everything .", { "font-size": 17, fill: C.ink });
  var spans = [
    { x: 190, w: 66, col: C.red, lab: "Accuracy \u00b7 Major (w = 5)", lx: 186, ly: 174 },
    { x: 300, w: 20, col: C.orange, lab: "Punctuation \u00b7 Minor (w = 0.1)", lx: 186, ly: 196 }
  ];
  var sp = [];
  spans.forEach(function (s) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: s.x - 3, y: 124, width: s.w + 6, height: 24, rx: 4, fill: s.col, opacity: 0.18 }, grp);
    S("rect", { x: s.x - 3, y: 124, width: s.w + 6, height: 24, rx: 4, fill: "none", stroke: s.col, "stroke-width": 1.5 }, grp);
    TX(grp, s.lx, s.ly, s.lab, { "font-size": 14, fill: s.col });
    sp.push({ grp: grp, x: s.x });
  });
  var cats = S("g", { opacity: 0 }, g);
  TX(cats, 70, 238, "Categories:", { "font-size": 15, fill: C.dim });
  var chips = ["Accuracy", "Fluency", "Terminology", "Style", "Locale", "Non-translation"];
  var cx = 190;
  chips.forEach(function (ch) {
    var w = ch.length * 8.4 + 20;
    S("rect", { x: cx, y: 224, width: w, height: 24, rx: 12, fill: "#171c23", stroke: C.line }, cats);
    TX(cats, cx + 10, 240, ch, { "font-size": 13, fill: C.sub });
    cx += w + 10;
  });
  var sev = S("g", { opacity: 0 }, g);
  TX(sev, 70, 276, "Severities:", { "font-size": 15, fill: C.dim });
  [["Major \u2014 hinders understanding", C.red], ["Minor \u2014 annoys, understandable", C.orange], ["Neutral \u2014 not counted", C.grey]].forEach(function (s, i) {
    TX(sev, 190 + i * 0, 302 + i * 26, s[0], { "font-size": 14, fill: s[1] });
  });
  var rules = S("g", { opacity: 0 }, g);
  TX(rules, 70, 398, "Rules: max 5 errors per segment; at most one Non-translation.", { "font-size": 15, fill: C.sub });
  TX(rules, 70, 422, "6 professional native speakers rate every segment (round-robin).", { "font-size": 15, fill: C.sub });
  return {
    update: function (t) {
      var e = ease(t);
      src.setAttribute("opacity", clamp(e * 4, 0, 1));
      out.setAttribute("opacity", clamp((e - 0.15) * 4, 0, 1));
      sp.forEach(function (s, i) { s.grp.setAttribute("opacity", clamp((e - 0.3 - 0.12 * i) * 5, 0, 1)); });
      cats.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
      sev.setAttribute("opacity", clamp((e - 0.62) * 4, 0, 1));
      rules.setAttribute("opacity", clamp((e - 0.78) * 5, 0, 1));
    }
  };
});

/* ---------- Scene 3: weights and score ---------- */
step("turning error marks into a score", "weight by repair cost, average over raters", function (g) {
  var rows = [
    ["Major \u00b7 Non-translation", "25", C.red, 480],
    ["Major \u00b7 other category", "5", C.red, 96],
    ["Minor \u00b7 other category", "1", C.orange, 19],
    ["Minor \u00b7 Fluency / Punctuation", "0.1", C.orange, 2],
    ["Neutral", "0", C.grey, 0]
  ];
  var bars = [];
  TX(g, 70, 62, "Weight w(e):", { "font-size": 15, fill: C.dim });
  rows.forEach(function (r, i) {
    var y = 88 + i * 44;
    var row = S("g", { opacity: 0 }, g);
    TX(row, 70, y + 20, r[0], { "font-size": 16, fill: C.ink });
    var bw = Math.max(r[3], 2);
    S("rect", { x: 430, y: y + 4, width: bw, height: 22, rx: 4, fill: r[2], opacity: 0.75 }, row);
    TX(row, 430 + bw + 10, y + 21, r[1], { "font-size": 16, fill: r[2], "font-weight": 700 });
    bars.push(row);
  });
  var ex = S("g", { opacity: 0 }, g);
  TX(ex, 70, 322, "One segment, one rater: 1 Major Accuracy (5) + 2 Minor Fluency (1+1) \u21d2 score = 7.", { "font-size": 16, fill: C.sub });
  var formula = S("g", { opacity: 0 }, g);
  S("rect", { x: 70, y: 350, width: 820, height: 52, rx: 10, fill: "#171c23", stroke: C.line }, formula);
  TX(formula, 90, 383, "s_seg = (1 / |R|) \u00b7 \u03a3_r \u03a3_e w(e)   \u2014 0 = perfect, 25 = one Major Non-translation", { "font-size": 17, fill: C.teal, "font-family": "monospace" });
  var note = S("g", { opacity: 0 }, g);
  TX(note, 70, 432, "Rater scores are averaged, so segment scores stay on a 0\u201325 scale.", { "font-size": 15, fill: C.dim });
  return {
    update: function (t) {
      var e = ease(t);
      bars.forEach(function (b, i) {
        var a = clamp((e - 0.08 * i) * 5, 0, 1);
        b.setAttribute("opacity", a);
      });
      ex.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
      formula.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
      note.setAttribute("opacity", clamp((e - 0.85) * 5, 0, 1));
    }
  };
});

/* ---------- Scene 4: study scale ---------- */
step("the study itself", "2 re-annotated WMT test sets, 5 rating protocols", function (g) {
  var boxes = [
    { x: 70, y: 62, w: 400, h: 150, t: "En\u2192De test set", l: ["1,418 segments \u00b7 130 documents", "10 systems incl. references", "3 English reference translations"], col: C.blue },
    { x: 490, y: 62, w: 400, h: 150, t: "Zh\u2192En test set", l: ["2,000 segments \u00b7 155 documents", "10 systems incl. references", "2 English reference translations"], col: C.purple }
  ];
  var bs = [];
  boxes.forEach(function (b, i) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 12, fill: "#171c23", stroke: b.col, "stroke-width": 1.5 }, grp);
    TX(grp, b.x + 18, b.y + 30, b.t, { "font-size": 18, "font-weight": 700, fill: b.col });
    b.l.forEach(function (ln, j) { TX(grp, b.x + 18, b.y + 62 + j * 26, ln, { "font-size": 15, fill: C.sub }); });
    bs.push(grp);
  });
  var pro = S("g", { opacity: 0 }, g);
  S("rect", { x: 70, y: 232, width: 820, height: 84, rx: 12, fill: "#171c23", stroke: C.teal, "stroke-width": 1.5 }, pro);
  TX(pro, 88, 262, "6 professional native speakers \u00b7 round-robin pairs", { "font-size": 18, "font-weight": 700, fill: C.teal });
  TX(pro, 88, 292, "reliability bands: \u00b120% (En\u2192De), \u00b130% (Zh\u2192En) from bootstrap over their ratings", { "font-size": 15, fill: C.sub });
  var prot = S("g", { opacity: 0 }, g);
  var chips = ["MQM", "pSQM", "cSQM", "WMT crowd", "segment-level"];
  var cx = 70;
  chips.forEach(function (ch) {
    var w = ch.length * 9.4 + 24;
    S("rect", { x: cx, y: 340, width: w, height: 28, rx: 14, fill: "#171c23", stroke: C.line }, prot);
    TX(prot, cx + 12, 359, ch, { "font-size": 14, fill: C.ink });
    cx += w + 12;
  });
  var q = S("g", { opacity: 0 }, g);
  TX(q, 70, 412, "Question: does the crowd ranking agree with the professional MQM ranking?", { "font-size": 17, fill: C.orange, "font-weight": 700 });
  return {
    update: function (t) {
      var e = ease(t);
      bs.forEach(function (b, i) { b.setAttribute("opacity", clamp((e - 0.1 * i) * 4, 0, 1)); });
      pro.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
      prot.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
      q.setAttribute("opacity", clamp((e - 0.8) * 5, 0, 1));
    }
  };
});

/* ---------- Scene 5: correlation showdown ---------- */
step("do automatic metrics follow the experts?", "Pearson r at system level, against MQM vs against WMT", function (g) {
  var data = [
    { name: "En\u2192De (English refs)", wmt: 0.539, mqm: 0.883 },
    { name: "Zh\u2192En (English refs)", wmt: 0.318, mqm: 0.551 }
  ];
  var hdr = S("g", { opacity: 0 }, g);
  TX(hdr, 70, 62, "metric correlation with human scores (system level)", { "font-size": 17, fill: C.sub });
  S("rect", { x: 620, y: 48, width: 16, height: 12, rx: 3, fill: C.teal }, hdr);
  TX(hdr, 644, 60, "vs MQM", { "font-size": 14, fill: C.sub });
  S("rect", { x: 730, y: 48, width: 16, height: 12, rx: 3, fill: C.red }, hdr);
  TX(hdr, 754, 60, "vs WMT crowd", { "font-size": 14, fill: C.sub });
  var pairs = [];
  data.forEach(function (d, i) {
    var y0 = 100 + i * 140;
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, 70, y0 + 18, d.name, { "font-size": 17, "font-weight": 700, fill: C.ink });
    [["MQM-anchored", d.mqm, C.teal], ["WMT-anchored", d.wmt, C.red]].forEach(function (b, j) {
      var y = y0 + 34 + j * 36;
      TX(grp, 70, y + 20, b[0], { "font-size": 14, fill: C.dim });
      var bw = b[1] * 520;
      S("rect", { x: 260, y: y + 6, width: 520, height: 20, rx: 4, fill: C.line, opacity: 0.5 }, grp);
      S("rect", { x: 260, y: y + 6, width: bw, height: 20, rx: 4, fill: b[2], opacity: 0.85 }, grp);
      TX(grp, 260 + bw + 10, y + 21, b[1].toFixed(3), { "font-size": 15, fill: b[2], "font-weight": 700 });
    });
    pairs.push(grp);
  });
  var note = S("g", { opacity: 0 }, g);
  TX(note, 70, 400, "Almost every automatic metric (BLEU, chrF, COMET, BLEURT, ...) correlates", { "font-size": 15, fill: C.sub });
  TX(note, 70, 424, "better with MQM than with the crowd \u2014 and embedding metrics beat the crowd too.", { "font-size": 15, fill: C.sub });
  return {
    update: function (t) {
      var e = ease(t);
      hdr.setAttribute("opacity", clamp(e * 3, 0, 1));
      pairs.forEach(function (p, i) { p.setAttribute("opacity", clamp((e - 0.12 * i) * 4, 0, 1)); });
      note.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
    }
  };
});

/* ---------- Scene 6: headline MQM bars ---------- */
step("the headline result: MQM ranks humans at the top", "En\u2192De MQM segment scores, lower is better", function (g) {
  var bars = [
    ["Human-B", 0.75, 1, C.teal], ["Human-A", 0.91, 2, C.teal],
    ["Human-P", 1.41, 3, C.teal], ["Tohoku-AIP-NTT", 2.02, 4, C.blue],
    ["Online-B", 2.48, 9, C.grey], ["Online-A", 2.99, 10, C.grey]
  ];
  TX(g, 70, 62, "MQM score per segment (0\u201325 scale, lower = better)", { "font-size": 17, fill: C.sub });
  var rows = [];
  bars.forEach(function (b, i) {
    var y = 96 + i * 48;
    var row = S("g", { opacity: 0 }, g);
    TX(row, 70, y + 20, b[0], { "font-size": 16, fill: C.ink });
    TX(row, 240, y + 20, "#" + b[2], { "font-size": 13, fill: C.dim });
    var bw = b[1] * 160;
    S("rect", { x: 290, y: y + 4, width: bw, height: 22, rx: 4, fill: b[3], opacity: 0.85 }, row);
    TX(row, 290 + bw + 10, y + 21, b[1].toFixed(2), { "font-size": 15, fill: b[3], "font-weight": 700 });
    rows.push(row);
  });
  var win = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 86, width: 700, height: 148, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, win);
  TX(win, 620, 110, "all three humans", { "font-size": 15, fill: C.teal });
  TX(win, 620, 132, "beat every MT system", { "font-size": 15, fill: C.teal });
  var take = S("g", { opacity: 0 }, g);
  TX(take, 70, 412, "Humans are underestimated by the crowd; on En\u2192De MT makes ~4x more", { "font-size": 15, fill: C.orange });
  TX(take, 70, 436, "Accuracy errors and ~28x more Non-translation errors than the humans.", { "font-size": 15, fill: C.orange });
  return {
    update: function (t) {
      var e = ease(t);
      rows.forEach(function (r, i) {
        var a = clamp((e - 0.09 * i) * 4, 0, 1);
        r.setAttribute("opacity", a);
        r.setAttribute("transform", "translate(0," + (1 - a) * 8 + ")");
      });
      win.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
      take.setAttribute("opacity", clamp((e - 0.85) * 5, 0, 1));
    }
  };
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
    TX(svg, 40, 54, "Experts, Errors, and Context: human eval for MT", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A large-scale study of how professionals and crowds rate machine translation (TACL 2021).", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none", transform: "translate(0,46)" }, svg);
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