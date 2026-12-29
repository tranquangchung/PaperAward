/* The Truth of Varying Shades: Analyzing Language in Fake News and Political Fact-Checking (EMNLP 2017)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rashkin-emnlp2017.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* ============ step 1 - corpus + 2x2 news taxonomy ============ */
  step("Before this paper nobody compared deception types as language styles. The authors assemble 92,496 documents from 8 sources and place them on a 2x2 map of author intent vs information quality.",
    "92,496 documents, 8 sources: trusted news wires, satire (Onion, Clickhole), hoax (DC Gazette), propaganda (Activist, Natural News).",
    function (g) {
      heading(g, "Four kinds of bogus news, one balanced corpus");
      var rows = [
        ["Trusted news", "AP wire stories (Gigaword, American News)", C.teal],
        ["Satire", "The Onion, Borowitz, Clickhole", C.orange],
        ["Hoax", "DC Gazette (DNC-leak hoax)", C.red],
        ["Propaganda", "Activist Post, Natural News", C.blue]
      ];
      var pL = panel(g, 40, 145, 400, 300, "Corpus: 92,496 documents", C.line);
      rows.forEach(function (r, i) {
        var y = 205 + i * 58;
        var grp = S("g", { opacity: 0 }, pL);
        S("rect", { x: 24, y: y - 18, width: 10, height: 36, rx: 3, fill: r[2] }, grp);
        TX(grp, 48, y - 2, r[0], { "font-size": 16, "font-weight": "700", fill: C.ink });
        TX(grp, 48, y + 18, r[1], { "font-size": 13, fill: C.sub });
      });
      var leftGroups = pL.querySelectorAll("g g");
      /* 2x2 map */
      var gx = 520, gy = 155, gw = 360, gh = 260;
      var map = S("g", null, g);
      TX(map, gx + gw / 2, 452, "Intention of author", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(map, gx + 60, 470, "to deceive", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(map, gx + gw - 60, 470, "no desire to deceive", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var yl = TX(map, gx - 18, gy + gh / 2, "Information quality", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      yl.setAttribute("transform", "rotate(-90 " + (gx - 18) + " " + (gy + gh / 2) + ")");
      S("line", { x1: gx, y1: gy + gh / 2, x2: gx + gw, y2: gy + gh / 2, stroke: C.line, "stroke-width": 1.5 }, map);
      S("line", { x1: gx + gw / 2, y1: gy, x2: gx + gw / 2, y2: gy + gh, stroke: C.line, "stroke-width": 1.5 }, map);
      TX(map, gx + gw / 2 - 6, gy + 16, "trustworthy", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(map, gx + gw / 2 + 6, gy + gh - 6, "fake", { "font-size": 12, fill: C.dim });
      var quads = [
        ["Hoax", gx + gw * 0.25, gy + gh * 0.28, C.red],
        ["Trusted News", gx + gw * 0.75, gy + gh * 0.28, C.teal],
        ["Propaganda", gx + gw * 0.25, gy + gh * 0.78, C.blue],
        ["Satire", gx + gw * 0.75, gy + gh * 0.78, C.orange]
      ];
      quads.forEach(function (q) { TX(map, q[1], q[2], q[0], { "font-size": 15, "font-weight": "700", fill: q[3], "text-anchor": "middle" }); });
      var aD = arrow(g, 452, 270, 486, 270, C.dim, "4 4");
      var aD2 = arrow(g, 452, 300, 486, 300, C.dim);
      return {
        update: function (t) {
          for (var i = 0; i < leftGroups.length; i++) {
            leftGroups[i].setAttribute("opacity", seg(t, 0.05 + i * 0.09, 0.25 + i * 0.09));
          }
          map.setAttribute("opacity", seg(t, 0.45, 0.7));
          aD.setAttribute("opacity", seg(t, 0.5, 0.65));
          aD2.setAttribute("opacity", seg(t, 0.6, 0.75));
        }
      };
    });

  /* ============ step 2 - lexicon ratios ============ */
  step("Counting word categories per 1,000 words separates the types. Fake news swears 7x more and addresses the reader as 'you' 6.7x more; trusted news counts numbers and hedges less.",
    "Fake/trusted ratio per 1,000 words (Table 2). Bars above 1.0 = more common in fake news.",
    function (g) {
      heading(g, "Which words mark deception? LIWC + custom lexicons");
      var data = [
        ["Swear words", 7.00, C.red],
        ["2nd-person 'you'", 6.73, C.red],
        ["Modal adverbs", 2.63, C.orange],
        ["Action adverbs", 2.18, C.orange],
        ["Hedges ('suggests')", 1.19, C.blue],
        ["Numbers", 0.43, C.teal]
      ];
      var x0 = 250, wFull = 520, scale = wFull / 7.2;
      var oneX = x0 + 1.0 * scale;
      var one = S("line", { x1: oneX, y1: 150, x2: oneX, y2: 452, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var oneTx = TX(g, oneX, 145, "1.0 = same rate", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bars = [];
      data.forEach(function (d, i) {
        var y = 165 + i * 47;
        var grp = S("g", null, g);
        TX(grp, x0 - 14, y + 17, d[0], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var b = hbar(grp, x0, y, d[1] * scale, 24, d[2]);
        var vt = TX(grp, x0 + d[1] * scale + 10, y + 17, d[1].toFixed(2) + "x", { "font-size": 14, "font-weight": "700", fill: d[2] });
        bars.push({ b: b, vt: vt, t0: 0.08 + i * 0.1 });
      });
      return {
        update: function (t) {
          var f = seg(t, 0.02, 0.15);
          one.setAttribute("opacity", f); oneTx.setAttribute("opacity", f);
          bars.forEach(function (o) {
            var f2 = seg(t, o.t0, o.t0 + 0.28);
            o.b.set(f2);
            o.vt.setAttribute("opacity", seg(t, o.t0 + 0.2, o.t0 + 0.35));
          });
        }
      };
    });

  /* ============ step 3 - style vs topic ============ */
  step("Is this style or leftover topic? A tf-idf model predicts the source at 0.91 in-domain, and still 0.65 on sources never seen in training - the top words are style cues, not entities.",
    "Source prediction, macro-F1 (Table 3). Out-of-domain 0.65 vs 0.26 random: style survives topic.",
    function (g) {
      heading(g, "Word choice carries style even across topics");
      var data = [
        ["Random baseline", 0.26, C.dim],
        ["In-domain (dev)", 0.91, C.teal],
        ["Out-of-domain sources", 0.65, C.orange]
      ];
      var x0 = 260, wFull = 480;
      var bars = [];
      data.forEach(function (d, i) {
        var y = 170 + i * 52;
        var grp = S("g", null, g);
        TX(grp, x0 - 14, y + 18, d[0], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var b = hbar(grp, x0, y, wFull * d[1], 26, d[2]);
        var vt = TX(grp, x0 + wFull * d[1] + 10, y + 18, d[1].toFixed(2), { "font-size": 14, "font-weight": "700", fill: d[2] });
        bars.push({ b: b, vt: vt, t0: 0.06 + i * 0.12 });
      });
      var note = S("g", { opacity: 0 }, g);
      var np = panel(g, 120, 340, 720, 118, "Top n-grams are style cues, not names", C.line);
      var lines = [
        ["satire:", "'reportedly', 'confirmed'", C.orange],
        ["hoax:", "'breaking', 'video', 'trump'", C.red],
        ["propaganda:", "'truth', 'freedom', 'vaccines', 'syria'", C.blue]
      ];
      lines.forEach(function (l, i) {
        TX(np, 150, 385 + i * 24, l[0], { "font-size": 14, "font-weight": "700", fill: l[2] });
        TX(np, 290, 385 + i * 24, l[1], { "font-size": 14, fill: C.sub });
      });
      return {
        update: function (t) {
          bars.forEach(function (o) {
            var f = seg(t, o.t0, o.t0 + 0.3);
            o.b.set(f);
            o.vt.setAttribute("opacity", seg(t, o.t0 + 0.22, o.t0 + 0.38));
          });
          note.setAttribute("opacity", seg(t, 0.55, 0.75));
        }
      };
    });

  /* ============ step 4 - the PolitiFact pipeline ============ */
  step("The style lens transfers to fact-checking: 10,483 PolitiFact statements are harvested down to 4,366 quotes from political speech, featurized with tf-idf plus LIWC, and fed to NB, MaxEnt and an LSTM.",
    "4,366 quotes, six truth levels (Pants-on-fire just 7%); the 2-class version splits 62/38 true vs false.",
    function (g) {
      heading(g, "From fake-news style to PolitiFact truthfulness");
      var flow = [
        ["10,483 statements", "politicized items on PolitiFact", C.line, 120],
        ["4,366 quotes", "spoken by politicians or camps", C.blue, 330],
        ["features", "tf-idf n-grams +/- 73 LIWC", C.orange, 540],
        ["NB / MaxEnt / LSTM", "GloVe-initialized, fine-tuned", C.teal, 770]
      ];
      var chips = [];
      flow.forEach(function (f) {
        var grp = S("g", { opacity: 0 }, g);
        chip(grp, f[3], 195, 180, 46, f[0], f[2] === C.line ? C.sub : f[2], 15);
        TX(grp, f[3], 232, f[1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        chips.push(grp);
      });
      var arrs = [];
      [210, 420, 630].forEach(function (x) { arrs.push(arrow(g, x, 195, x + 42, 195, C.dim)); });
      /* six-level truth distribution */
      var dist = S("g", { opacity: 0 }, g);
      var dp = panel(g, 90, 255, 780, 220, "Truth-o-meter labels of the 4,366 quotes", C.line);
      var lv = [["True", 20, C.teal], ["Mostly True", 21, C.teal], ["Half True", 21, C.orange],
        ["Mostly False", 14, C.orange], ["False", 17, C.red], ["Pants on Fire", 7, C.red]];
      var bars4 = [];
      lv.forEach(function (d, i) {
        var y = 292 + i * 28;
        TX(dp, 250, y + 13, d[0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        var b = hbar(dp, 265, y, d[1] * 18, 16, d[2]);
        var vt = TX(dp, 265 + d[1] * 18 + 10, y + 13, d[1] + "%", { "font-size": 12, "font-weight": "700", fill: d[2] });
        bars4.push({ b: b, vt: vt, t0: 0.35 + i * 0.08 });
      });
      return {
        update: function (t) {
          chips.forEach(function (c2, i) { c2.setAttribute("opacity", seg(t, 0.04 + i * 0.1, 0.2 + i * 0.1)); });
          arrs.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.16 + i * 0.1, 0.3 + i * 0.1)); });
          dist.setAttribute("opacity", seg(t, 0.3, 0.45));
          bars4.forEach(function (o) {
            var f = seg(t, o.t0, o.t0 + 0.22);
            o.b.set(f);
            o.vt.setAttribute("opacity", seg(t, o.t0 + 0.16, o.t0 + 0.3));
          });
        }
      };
    });

  /* ============ step 5 - test results ============ */
  step("On held-out test quotes, LIWC features lift the linear models well above the majority baseline, while the plain LSTM does just as well alone - its embeddings already encode the style.",
    "2-class test macro-F1 (Table 6). LIWC helps NB/MaxEnt; for the LSTM it slightly hurts (0.56 to 0.52).",
    function (g) {
      heading(g, "Two-class truthfulness, test set");
      var data = [
        ["Majority class", 0.39, C.dim],
        ["MaxEnt + LIWC", 0.55, C.blue],
        ["NB + LIWC", 0.56, C.blue],
        ["LSTM (text)", 0.56, C.teal],
        ["LSTM + LIWC", 0.52, C.orange]
      ];
      var x0 = 260, wFull = 480, scale = wFull / 0.7;
      var bars = [];
      data.forEach(function (d, i) {
        var y = 165 + i * 54;
        var grp = S("g", null, g);
        TX(grp, x0 - 14, y + 19, d[0], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var b = hbar(grp, x0, y, d[1] * scale, 26, d[2]);
        var vt = TX(grp, x0 + d[1] * scale + 10, y + 19, d[1].toFixed(2), { "font-size": 14, "font-weight": "700", fill: d[2] });
        bars.push({ b: b, vt: vt, t0: 0.06 + i * 0.11 });
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 462, "Six-way macro-F1 tops out near 0.21-0.22: the in-between shades are still hard.",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          bars.forEach(function (o) {
            var f = seg(t, o.t0, o.t0 + 0.3);
            o.b.set(f);
            o.vt.setAttribute("opacity", seg(t, o.t0 + 0.22, o.t0 + 0.38));
          });
          note.setAttribute("opacity", seg(t, 0.7, 0.85));
        }
      };
    });

  /* ============ mount ============ */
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "The Truth of Varying Shades", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rashkin et al., EMNLP 2017 - style signatures of fake news, transferred to PolitiFact truthfulness.",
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