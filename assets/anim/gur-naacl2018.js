/* Annotation Artifacts in NLI Data (Gururangan et al. - NAACL 2018) - 5 scenes.
   All numbers from the paper (N18-2017): Tables 2, 4, 5; Figure 1; Sections 2-4. */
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
  /* ---- scene 1: the collection pipeline leaks labels ---- */
  step("Annotation artifacts: crowdworkers write hypotheses while seeing the target label.", "Gururangan et al., NAACL 2018 — the audit that showed SNLI could be gamed.", function (g, t) {
    heading(g, "How SNLI was collected");
    var p = card(g, 40, 150, 400, 110, C.blue, "Premise", ["\"A woman selling bamboo sticks and other", "things at a market.\" (image caption)"]);
    var w = card(g, 490, 150, 430, 110, C.orange, "Worker also sees the target label", ["\"write a sentence that is TRUE\" / \"maybe\" /", "\"FALSE\" given the premise"]);
    arrow(g, 440, 205, 490, 205, C.sub);
    var chips = [["entailment", C.teal], ["neutral", C.orange], ["contradiction", C.red]];
    for (var i = 0; i < 3; i++) {
      var cx = 130 + i * 260;
      var box = S("rect", {x: cx, y: 320, width: 210, height: 44, rx: 8, fill: "none", stroke: chips[i][1], "stroke-width": 1.5}, g);
      TX(g, cx + 105, 347, chips[i][0], {fill: chips[i][1], "text-anchor": "middle", "font-size": 15, "font-weight": 600});
      arrow(g, cx + 105, 364, cx + 105, 400, C.dim);
    }
    var leak = TX(g, 480, 428, "The label strategy leaks into the written hypothesis: negation, purpose clauses, place words.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    S("line", {x1: 40, y1: 300, x2: 920, y2: 300, stroke: C.line, "stroke-width": 1}, g);
    return { update: function (tt) {
      p.setAttribute("opacity", clamp(tt * 3));
      w.setAttribute("opacity", clamp(tt * 3 - 0.4));
      leak.setAttribute("opacity", clamp(tt * 2 - 1.2));
    } };
  });

  /* ---- scene 2: premise-oblivious probe ---- */
  step("A fastText classifier that never sees the premise still predicts the label.", "Table 2 — hypothesis-only accuracy vs majority baseline.", function (g, t) {
    heading(g, "Premise-oblivious fastText");
    var c = card(g, 40, 145, 880, 60, C.blue, "Input: hypothesis only", ["the premise is removed; if accuracy stays high, the label is on the surface of the text"]);
    var rows = [["SNLI", 34.3, 67.0], ["MultiNLI matched", 35.4, 53.9], ["MultiNLI mismatched", 35.2, 52.3]];
    var bars = [];
    for (var r = 0; r < 3; r++) {
      var y0 = 240 + r * 74;
      TX(g, 200, y0 + 20, rows[r][0], {"text-anchor": "end", fill: C.sub, "font-size": 15});
      for (var k = 0; k < 2; k++) {
        var v = rows[r][k + 1];
        var yy = y0 + (k === 0 ? 0 : 30);
        S("rect", {x: 220, y: yy, width: 400, height: 22, rx: 4, fill: C.line}, g);
        var f = S("rect", {x: 220, y: yy, width: 0, height: 22, rx: 4, fill: k === 0 ? C.dim : C.teal}, g);
        TX(g, 634, yy + 16, (k === 0 ? "majority " : "fastText ") + v.toFixed(1), {fill: k === 0 ? C.sub : C.ink, "font-size": 14});
        bars.push({f: f, frac: v / 70, k: r * 2 + k});
      }
    }
    var note = TX(g, 480, 488, "67.0% of SNLI is solvable with zero understanding of the premise.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      c.setAttribute("opacity", clamp(tt * 3));
      for (var i = 0; i < bars.length; i++) {
        bars[i].f.setAttribute("width", Math.max(0, 400 * bars[i].frac * ease(clamp((tt - 0.15 - i * 0.08) / 0.35, 0, 1))));
      }
      note.setAttribute("opacity", clamp(tt * 2 - 1.2));
    } };
  });

  /* ---- scene 3: lexical artifacts by PMI ---- */
  step("PMI(word, class) names the artifact words behind each label.", "Table 4 — top-5 words; percentage = share of that class's training hypotheses.", function (g, t) {
    heading(g, "What the artifact words look like");
    var cols = [
      [C.teal, "entailment", ["outdoors  2.8%", "outside  8.0%", "animal  0.7%", "least  0.2%", "instrument  0.5%"], "scene descriptions"],
      [C.orange, "neutral", ["because  4.1%", "many  2.2%", "most  1.8%", "also  1.4%", "popular  0.7%"], "purpose / vagueness"],
      [C.red, "contradiction", ["no  7.6%", "never  5.0%", "any  4.1%", "sleeping  3.2%", "nothing  1.4%"], "negation"]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 300;
      var cd = card(g, x, 150, 280, 250, cols[i][0], cols[i][1], cols[i][2]);
      TX(g, x + 140, 425, cols[i][3], {"text-anchor": "middle", fill: C.dim, "font-size": 13.5});
    }
    var f = TX(g, 480, 470, "PMI(w, c) = log p(w, c) / [p(w,.) p(.,c)]   with add-100 smoothing", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
    return { update: function (tt) {
      f.setAttribute("opacity", clamp(tt * 2 - 0.8));
    } };
  });

  /* ---- scene 4: structural artifacts ---- */
  step("Length and overlap leak too — artifacts that survive paraphrase.", "Figure 1 and Section 3 — structural statistics over SNLI.", function (g, t) {
    heading(g, "Structure: length and containment");
    var a = card(g, 40, 150, 420, 150, C.orange, "Hypothesis length", ["entailment: 60% are <= 7 tokens (peak at 7)", "neutral: median 9 tokens, fatter right tail", ">= 12 tokens: half are neutral"]);
    var b = card(g, 500, 150, 420, 150, C.blue, "Premise containment", ["8.8% of entailed hypotheses are fully", "contained in the premise (bag of words)", "vs only 0.2% for neutral / contradiction"]);
    arrow(g, 250, 300, 250, 340, C.dim);
    arrow(g, 710, 300, 710, 340, C.dim);
    var c1 = card(g, 40, 340, 880, 100, C.red, "Why it matters", ["a model can classify by length and word overlap alone — no inference over the premise ever happens", "these patterns match the label instructions workers were given"]);
    return { update: function (tt) {
      a.setAttribute("opacity", clamp(tt * 3));
      b.setAttribute("opacity", clamp(tt * 3 - 0.3));
      c1.setAttribute("opacity", clamp(tt * 2 - 1));
    } };
  });

  /* ---- scene 5: Easy/Hard re-evaluation headline ---- */
  step("On the Hard split, every strong NLI model loses 13-17 points.", "Table 5 — DAM / ESIM / DIIN retrained normally, scored on Full vs Hard (SNLI).", function (g, t) {
    heading(g, "Easy / Hard split re-evaluation (SNLI)");
    var rows = [["DAM", 84.7, 69.4], ["ESIM", 85.8, 71.3], ["DIIN", 86.5, 72.7]];
    var bars = [];
    for (var r = 0; r < 3; r++) {
      var y0 = 165 + r * 92;
      TX(g, 190, y0 + 34, rows[r][0], {"text-anchor": "end", fill: C.ink, "font-size": 17, "font-weight": 600});
      for (var k = 0; k < 2; k++) {
        var v = rows[r][k + 1];
        var yy = y0 + k * 36;
        S("rect", {x: 210, y: yy, width: 420, height: 26, rx: 4, fill: C.line}, g);
        var f = S("rect", {x: 210, y: yy, width: 0, height: 26, rx: 4, fill: k === 0 ? C.blue : C.red}, g);
        TX(g, 644, yy + 18, (k === 0 ? "Full " : "Hard ") + v.toFixed(1), {fill: k === 0 ? C.sub : C.ink, "font-size": 14});
        bars.push({f: f, frac: (v - 50) / 45, k: r * 2 + k});
      }
    }
    var tile = S("rect", {x: 210, y: 452, width: 700, height: 46, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5}, g);
    var msg = TX(g, 560, 481, "Most headline accuracy came from Easy, artifact-driven examples.", {"text-anchor": "middle", fill: C.teal, "font-size": 15.5, "font-weight": 600});
    return { update: function (tt) {
      for (var i = 0; i < bars.length; i++) {
        bars[i].f.setAttribute("width", Math.max(0, 420 * bars[i].frac * ease(clamp((tt - 0.1 - i * 0.07) / 0.35, 0, 1))));
      }
      msg.setAttribute("opacity", clamp(tt * 2 - 1.1));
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
    TX(svg, 40, 54, "Annotation Artifacts in NLI Data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gururangan et al., NAACL 2018 — hypotheses carry the label; the Hard split exposes it.",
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