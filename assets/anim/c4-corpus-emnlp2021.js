/* Documenting Large Webtext Corpora: A Case Study on the Colossal Clean Crawled Corpus (Dodge et al. - EMNLP 2021) - 5 scenes.
   All numbers from the paper (arXiv 2104.08758 / 2021.emnlp-main.98): Table 1-2, Sections 3-6, Figures 2, 5. */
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
  /* ---- scene 1: from snapshot to C4.EN ---- */
  step("Six filters shrink the April 2019 Common Crawl snapshot to C4.EN.",
    "Table 1 — sizes of the three hosted C4 versions",
    function (g) {
      heading(g, "Filtering: 1.4T tokens in, 156B tokens out");
      var rows = [
        { name: "NOCLEAN (unfiltered)", docs: "1.1B documents", tok: "1.4T tokens", frac: 1.0, col: C.dim },
        { name: "NOBLOCKLIST", docs: "395M documents", tok: "198B tokens", frac: 0.376, col: C.blue },
        { name: "C4.EN (full pipeline)", docs: "365M documents · 305 GB", tok: "156B tokens", frac: 0.334, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 165 + i * 72;
        bars.push(hbar(g, 120, y, 560, 26, rows[i].col,
          rows[i].name + "  —  " + rows[i].docs, rows[i].tok));
      }
      TX(g, 120, 372, "bar widths on a square-root scale", { "font-size": 12, fill: C.dim });
      TX(g, 480, 402, "Filters applied, in order:", { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 428, "line: terminal punctuation + ≥ 3 words    ·    doc: ≥ 5 sentences    ·    drop “Lorem ipsum”", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 452, "blocklist (~100k documents excluded)    ·    langdetect English ≥ 0.99", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            bars[i].set(ease(clamp((t - i * 0.14) / 0.45, 0, 1)), t > 0.45 + i * 0.14);
          }
        }
      };
    });
  /* ---- scene 2: what is inside C4.EN ---- */
  step("Dataset-level stats: what does C4.EN actually contain?",
    "Section 3 — websites, dates, geolocation",
    function (g) {
      heading(g, "Inside C4.EN: patents, recent web, US-heavy");
      var c1 = card(g, 40, 150, 280, 196, C.blue, "Websites",
        ["patents.google.com is #1", "patents.com also top-10", ">10% of patent text comes", "from non-English offices", "(machine-translated)"]);
      var c2 = card(g, 340, 150, 280, 196, C.teal, "Dates",
        ["92% of a 1M-URL sample", "was written 2011–2019", "only ~65% of URLs indexed", "by the Internet Archive", "before the snapshot"]);
      var c3 = card(g, 640, 150, 280, 196, C.orange, "Geography",
        ["US: 51.3% of 175k URLs", "India: 3.4%", "Pakistan: 0.06%", "Nigeria: 0.03%", "Philippines: 0.1%"]);
      TX(g, 480, 396, ".mil: 33,874,654 tokens from 58,394 URLs   ·   .mod.uk: 1,224,576 tokens from 2,873 URLs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 424, "More than 365M distinct domains — generic TLDs (.com) dominate.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          c3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        }
      };
    });
  /* ---- scene 3: contamination ---- */
  step("Instance audit 1: benchmark test sets leaking into C4.EN.",
    "Table 2 — exact-match contamination (% of test samples)",
    function (g) {
      heading(g, "Contamination: up to 53.6% of QNLI sentences appear verbatim");
      var rows = [
        { name: "QNLI — sentence", v: 53.6, col: C.red },
        { name: "TIFU — short answer", v: 24.88, col: C.orange },
        { name: "STS-B — input / output", v: 18.6, col: C.orange },
        { name: "XSum — summary", v: 15.49, col: C.orange },
        { name: "MNLI — hyp / prem", v: 15.2, col: C.orange },
        { name: "CoLA — sentence", v: 14.4, col: C.orange },
        { name: "AMR-to-text", v: 10.43, col: C.blue },
        { name: "BoolQ — passage", v: 2.4, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 210, 148 + i * 41, 500, 18, rows[i].col,
          rows[i].name, rows[i].v + "%"));
      }
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            bars[i].set(ease(clamp((t - i * 0.09) / 0.35, 0, 1)), t > 0.3 + i * 0.09);
          }
        }
      };
    });
  /* ---- scene 4: the blocklist backfires ---- */
  step("Instance audit 2: the blocklist targets identity terms and dialects.",
    "Section 5 — clusters, PMI, dialect topic model",
    function (g) {
      heading(g, "The blocklist removes LGBTQ+ and dialect text first");
      TX(g, 60, 165, "Clustering the ~100k excluded documents", { "font-size": 15, "font-weight": 600, fill: C.ink });
      TX(g, 60, 195, "(k-means, k = 50, TF-IDF + PCA):", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 225, "16 of 50 clusters are sexual —", { "font-size": 14, fill: C.red, "font-weight": 600 });
      TX(g, 60, 249, "31% of all exclusions.", { "font-size": 14, fill: C.red, "font-weight": 600 });
      TX(g, 60, 285, "50-document manual sample:", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 309, "only 22% of “lesbian” and 36% of", { "font-size": 14, fill: C.ink });
      TX(g, 60, 333, "“gay” mentions are non-offensive", { "font-size": 14, fill: C.ink });
      TX(g, 60, 369, "PMI(identity, filtered) is positive", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 393, "for exactly these terms (Fig. 5).", { "font-size": 13.5, fill: C.sub });
      TX(g, 560, 165, "Dialect-aligned text removed", { "font-size": 15, "font-weight": 600, fill: C.ink });
      var dr = [
        { name: "AAE", v: 42, col: C.red },
        { name: "Hispanic-aligned", v: 32, col: C.orange },
        { name: "other", v: 7.2, col: C.blue },
        { name: "WAE (White-aligned English)", v: 6.2, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < dr.length; i++) {
        bars.push(hbar(g, 560, 190 + i * 62, 260, 20, dr[i].col,
          dr[i].name, dr[i].v + "%"));
      }
      TX(g, 480, 462, "Result: C4.EN ends up 97.8% WAE — 0.07% AAE, 0.09% Hispanic-aligned.", { "font-size": 14.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < dr.length; i++) {
            bars[i].set(ease(clamp((t - 0.15 - i * 0.12) / 0.4, 0, 1)), t > 0.5 + i * 0.12);
          }
        }
      };
    });
  /* ---- scene 5: headline ---- */
  step("The takeaway: document all three levels, skip the blocklist.",
    "Section 6 — recommendations for corpus releases",
    function (g) {
      heading(g, "Document everything — and drop the blocklist");
      var tiles = [
        { n: "365M", l: "documents in C4.EN", col: C.teal },
        { n: "156B", l: "tokens (SpaCy count)", col: C.blue },
        { n: "53.6%", l: "worst contamination (QNLI)", col: C.red },
        { n: "42%", l: "AAE text removed", col: C.orange }
      ];
      var tg = [];
      for (var i = 0; i < 4; i++) {
        tg.push(card(g, 40 + i * 220, 148, 205, 88, tiles[i].col, tiles[i].n, [tiles[i].l]));
      }
      TX(g, 480, 282, "Three documentation levels:", { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 310, "provenance   ·   dataset statistics   ·   instance-level audits", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 356, "→  Host NOCLEAN and NOBLOCKLIST so filter effects stay measurable", { "font-size": 14, fill: C.sub });
      TX(g, 60, 384, "→  Report contamination before benchmarking on a corpus", { "font-size": 14, fill: C.sub });
      TX(g, 60, 412, "→  Don’t blocklist-filter: harms fall on LGBTQ+ and AAE communities", { "font-size": 14, fill: C.red });
      TX(g, 480, 462, "C4 pretrained T5 and the Switch Transformer — documentation is how we audit it.", { "font-size": 14.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            tg[i].setAttribute("opacity", ease(clamp((t - i * 0.12) / 0.3, 0, 1)));
          }
        }
      };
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
    TX(svg, 40, 54, "C4: Documenting Web Corpora", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dodge et al., EMNLP 2021 — documenting C4: contamination, blocklist bias, and dialect skew.",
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