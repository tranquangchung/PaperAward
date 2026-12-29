/* Problems in Current Text Simplification Research / Newsela (Xu, Callison-Burch & Napoles - TACL 2015) - 5 scenes.
   All numbers from the paper (aclanthology Q15-1021): Section 2 audit; Tables 1-5; Figures 1-3. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the unverified benchmark ---- */
  step("A benchmark nobody had checked", "Text simplification ran on PWKP - Simple vs Normal Wikipedia sentence pairs.", function (g, t) {
    heading(g, "The unverified benchmark");
    card(g, 60, 150, 260, 200, C.blue, "PWKP (2010)", ["~108,000 auto-aligned pairs", "from Simple vs Normal", "Wikipedia - written by", "volunteers with no goal,", "articles often stubs."]);
    card(g, 350, 150, 260, 200, C.orange, "Symptoms, unconnected", ["22% of test sentences", "left unchanged by a grammar", "model; a careful alignment", "still held 27% identical", "pairs."]);
    card(g, 640, 150, 260, 200, C.teal, "The question", ["Nobody verified that the", "'simple' side is actually", "simpler - until 200 pairs", "were pulled out and", "checked by hand."]);
    arrow(g, 322, 250, 348, 250, C.sub);
    arrow(g, 612, 250, 638, 250, C.sub);
    TX(g, 480, 420, "Every simplification system since 2010 trained and tested on this corpus.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "This paper measures the data itself, then replaces it.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: the audit ---- */
  step("The audit: 200 hand-checked pairs", "17% not aligned, 33% not simpler, 50% real simplification (Section 2, Table 1).", function (g, t) {
    heading(g, "Half the benchmark needed no simplifying");
    var rows = [
      ["Not aligned", "17%", 17, C.red],
      ["Not simpler", "33%", 33, C.orange],
      ["Real simplification", "50%", 50, C.teal]
    ];
    var bars = [];
    var W = 480, x0 = 300;
    for (var i = 0; i < 3; i++) {
      var y = 165 + i * 64;
      TX(g, x0 - 14, y + 18, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: x0, y: y, width: W, height: 28, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 28, fill: rows[i][3] }, g));
      TX(g, x0 + W + 16, y + 19, rows[i][1], { fill: C.ink, "font-size": 14, "font-weight": 700 });
    }
    TX(g, 480, 415, "One-to-many splitting cases are only 6.1% of the corpus and were set aside.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 447, "Alignment across the two Wikipedias tops out near F1 0.712 (Hwang et al., 2015).", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 3; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][2] / 60 * ease(clamp((tt - 0.1 - i * 0.15) / 0.35, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 3: Newsela's design ---- */
  step("Newsela: professional rewrites", "1,130 news articles, each rewritten 4 times for grade levels (Tables 3-4).", function (g, t) {
    heading(g, "One article, four grade levels");
    var levels = [
      ["Original", "23.23", C.dim],
      ["Simp-1", "19.44", C.dim],
      ["Simp-2", "16.60", C.sub],
      ["Simp-3", "14.11", C.sub],
      ["Simp-4", "11.91", C.teal]
    ];
    var boxes = [];
    for (var i = 0; i < 5; i++) {
      var x = 60 + i * 178;
      S("rect", { x: x, y: 170, width: 150, height: 92, rx: 10, fill: "none", stroke: levels[i][2], "stroke-width": 2 }, g);
      TX(g, x + 75, 205, levels[i][0], { "text-anchor": "middle", fill: levels[i][2], "font-size": 16, "font-weight": 700 });
      TX(g, x + 75, 232, levels[i][1], { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 600 });
      if (i < 4) boxes.push(S("path", { d: "M " + (x + 150) + " 216 L " + (x + 178) + " 216", stroke: C.sub, "stroke-width": 2, fill: "none" }, g));
    }
    TX(g, 480, 296, "words per sentence, Original through Simp-4 (most simplified)", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    TX(g, 480, 330, "Simp-4 nearly halves sentence length and shortens words: 4.32 -> 4.02 chars.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 440, "Editors target US grade levels grounded in Lexile scores - a defined reader.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "At Simp-4, 68% of sampled pairs are deletion + paraphrase (Figure 1).", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 4; i++) {
          var e = ease(clamp((tt - 0.15 - i * 0.15) / 0.3, 0, 1));
          boxes[i].setAttribute("opacity", e);
        }
      }
    };
  });

  /* ---- scene 4: the instruments ---- */
  step("Corpus instruments agree", "Vocabulary matrices (Tables 2, 5) and surface statistics (Table 4).", function (g, t) {
    heading(g, "Five instruments, one verdict");
    TX(g, 240, 165, "Vocabulary removed by 'simplification'", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
    var left = [
      ["PWKP", "18%", 18, C.sub],
      ["Newsela", "50.8%", 50.8, C.teal]
    ];
    var lb = [];
    for (var i = 0; i < 2; i++) {
      var y = 195 + i * 62;
      TX(g, 190, y + 18, left[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: 200, y: y, width: 240, height: 26, fill: C.sub, opacity: 0.15 }, g);
      lb.push(S("rect", { x: 200, y: y, width: 0, height: 26, fill: left[i][3] }, g));
      TX(g, 452, y + 18, left[i][1], { fill: C.ink, "font-size": 13, "font-weight": 700 });
    }
    TX(g, 700, 165, "Words per sentence, orig. to most simple", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
    var right = [
      ["PWKP N", 24.49, C.dim],
      ["PWKP S", 18.93, C.sub],
      ["News O", 23.23, C.dim],
      ["News S4", 11.91, C.teal]
    ];
    var rb = [];
    for (var j = 0; j < 4; j++) {
      var y2 = 188 + j * 50;
      TX(g, 630, y2 + 17, right[j][0], { "text-anchor": "end", fill: C.ink, "font-size": 12, "font-weight": 600 });
      S("rect", { x: 640, y: y2, width: 200, height: 24, fill: C.sub, opacity: 0.15 }, g);
      rb.push(S("rect", { x: 640, y: y2, width: 0, height: 24, fill: right[j][2] }, g));
      TX(g, 852, y2 + 17, String(right[j][1]), { fill: C.ink, "font-size": 12, "font-weight": 700 });
    }
    TX(g, 480, 420, "Removed Newsela words are rare (mean freq 2.6); the 583 it adds are abbreviations and informal terms.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Log-odds z-scores and a compression-ratio plot (bell vs stub-spike) say the same thing.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 2; i++) {
          lb[i].setAttribute("width", Math.max(0, 240 * left[i][2] / 60 * ease(clamp((tt - 0.1 - i * 0.15) / 0.35, 0, 1))));
        }
        for (var j = 0; j < 4; j++) {
          rb[j].setAttribute("width", Math.max(0, 200 * right[j][1] / 26 * ease(clamp((tt - 0.15 - j * 0.12) / 0.35, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("Drop the broken benchmark", "Share of sampled pairs that genuinely simplify (Tables 1 and Figure 1).", function (g, t) {
    heading(g, "Measure your data before you trust it");
    var rows = [
      ["PWKP: real simplifications", "50%", 50, C.sub],
      ["Newsela Simp-4: del+paraphrase", "68%", 68, C.teal]
    ];
    var bars = [];
    var W = 420, x0 = 340;
    for (var i = 0; i < 2; i++) {
      var y = 180 + i * 66;
      TX(g, x0 - 14, y + 19, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: x0, y: y, width: W, height: 28, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 28, fill: rows[i][3] }, g));
      TX(g, x0 + W + 16, y + 19, rows[i][1], { fill: C.ink, "font-size": 14, "font-weight": 700 });
    }
    TX(g, 480, 380, "Evaluate by target grade level (Lexile), not one 100-sentence test set.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 416, "Score splitting, deletion, and paraphrase separately.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "Data first - a benchmark you never audit is a benchmark you cannot trust.", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
    return {
      update: function (tt) {
        for (var i = 0; i < 2; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][2] / 80 * ease(clamp((tt - 0.1 - i * 0.18) / 0.35, 0, 1))));
        }
      } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Problems in Current Text Simplification Research", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xu, Callison-Burch & Napoles, TACL 2015 — Simple Wikipedia failed as simplification data; Newsela replaces it.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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