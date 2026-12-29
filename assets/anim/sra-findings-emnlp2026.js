/* Skill Retrieval Augmentation for Agentic AI (Su et al. - Findings of EMNLP 2026) - 5 scenes.
   All numbers from the paper (ACL 2026.findings-emnlp.1955 / arXiv 2604.24594): Tables 2, 4, 5, 6, Figures 1-3. */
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
  /* ---- scene 1: scale vs context ---- */
  step("The corpus holds 26,262 skills; the context holds a few.",
    "Scale vs context",
    function (g) {
      heading(g, "Skill libraries outgrow the context window");
      var c1 = card(g, 40, 150, 300, 180, C.dim, "Skill corpus C",
        ["26,262 skills", "only 2.4% gold", "crawled from GitHub,", "Skills.sh, HF Hub", "sparse + heterogeneous"]);
      var c2 = card(g, 620, 150, 300, 180, C.teal, "Agent context",
        ["128K tokens", "a few skills at most", "k << N", "listing all skills:", "infeasible"]);
      var ar = arrow(g, 360, 240, 600, 240, C.blue);
      TX(g, 480, 226, "retrieve top-k", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var b1 = TX(g, 480, 390, "Expose many candidates and distractors degrade skill selection.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var b2 = TX(g, 480, 420, "SRA decouples capability scale from context size (Eq. 3-5).", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          ar.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });
  /* ---- scene 2: three stages ---- */
  step("Retrieve, incorporate, apply - Eq. 3, 4, 5 of the paper.",
    "Three stages, three failure points",
    function (g) {
      heading(g, "One query walks three stages");
      var s1 = card(g, 40, 150, 270, 180, C.blue, "1 - Skill retrieval",
        ["L_k = R(q, C)", "ranked candidates", "BM25 / BGE / hybrid", "or LLM rerank", "k << N = 26,262"]);
      var s2 = card(g, 345, 150, 270, 180, C.orange, "2 - Incorporation",
        ["S~ = I(q, L_k; M)", "model sees metadata,", "picks one skill,", "full content loaded;", "or on-demand catalog"]);
      var s3 = card(g, 650, 150, 270, 180, C.teal, "3 - Application",
        ["a_hat = F(q, S~; M)", "reason + act with", "activated skills in", "context window;", "final answer"]);
      var a1 = arrow(g, 315, 240, 340, 240, C.sub);
      var a2 = arrow(g, 620, 240, 645, 240, C.sub);
      var loop = TX(g, 480, 380, "Iterative agents re-retrieve while reasoning and acting (blue loop, Fig. 1).", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var fail = TX(g, 480, 415, "Failure can arise at ANY stage - aggregate scores hide which one broke.", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      return {
        update: function (t) {
          s1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          a1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          s2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          a2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          s3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          loop.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          fail.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });
  /* ---- scene 3: end-task gains ---- */
  step("Table 2 averages over six datasets: oracle vs direct vs LLM Selection.",
    "SRA helps, but far below oracle",
    function (g) {
      heading(g, "Oracle lifts every model; selection closes part of the gap");
      var leg = [["LLM Direct", C.red, 250], ["LLM Selection", C.blue, 420], ["Oracle Skill", C.teal, 620]];
      for (var li = 0; li < 3; li++) {
        S("rect", { x: leg[li][2], y: 128, width: 14, height: 14, rx: 3, fill: leg[li][1] }, g);
        TX(g, leg[li][2] + 20, 140, leg[li][0], { "font-size": 14, fill: C.sub });
      }
      var groups = [
        { m: "Llama-3.1-8B", vals: [[29.8, C.red], [37.0, C.blue], [44.5, C.teal]], labs: ["Direct", "Select", "Oracle"] },
        { m: "Qwen3-32B", vals: [[50.8, C.red], [62.4, C.blue], [67.2, C.teal]], labs: ["Direct", "Select", "Oracle"] },
        { m: "Qwen3-235B", vals: [[53.3, C.red], [62.8, C.blue], [67.5, C.teal]], labs: ["Direct", "Select", "Oracle"] }
      ];
      var bars = [];
      for (var gi = 0; gi < 3; gi++) {
        var y0 = 175 + gi * 100;
        TX(g, 150, y0 + 38, groups[gi].m, { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "end" });
        for (var vi = 0; vi < 3; vi++) {
          var by = y0 + vi * 24, col = groups[gi].vals[vi][1];
          S("rect", { x: 280, y: by, width: 400, height: 18, rx: 5, fill: C.line }, g);
          var bf = S("rect", { x: 280, y: by, width: 0, height: 18, rx: 5, fill: col }, g);
          TX(g, 270, by + 13, groups[gi].labs[vi], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
          var bv = TX(g, 690, by + 13, String(groups[gi].vals[vi][0]), { "font-size": 15, "font-weight": 700, fill: col });
          bv.setAttribute("opacity", 0);
          bars.push({ f: bf, fr: groups[gi].vals[vi][0] / 75, i: gi * 3 + vi, v: bv });
        }
      }
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            bars[k].f.setAttribute("width", Math.max(0, 400 * bars[k].fr * ease(clamp((t - bars[k].i * 0.05) / 0.4, 0, 1))));
            if (t > 0.4 + bars[k].i * 0.05) bars[k].v.setAttribute("opacity", 1);
          }
        }
      };
    });
  /* ---- scene 4: loading ignores gold ---- */
  step("Table 4: load rate with vs without gold in BM25 top-50.",
    "Loading is relevance-blind",
    function (g) {
      heading(g, "Agents load skills even when nothing useful was retrieved");
      S("rect", { x: 250, y: 128, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 270, 140, "gold in top-50", { "font-size": 14, fill: C.sub });
      S("rect", { x: 430, y: 128, width: 14, height: 14, rx: 3, fill: C.orange }, g);
      TX(g, 450, 140, "no gold in top-50", { "font-size": 14, fill: C.sub });
      var groups = [
        { m: "Llama-8B", a: 73.7, b: 64.1 },
        { m: "Qwen3-235B", a: 57.8, b: 35.3 },
        { m: "GLM-5.1", a: 43.5, b: 8.2 },
        { m: "GPT-5.4", a: 36.6, b: 3.6 }
      ];
      var bars = [];
      for (var gi = 0; gi < 4; gi++) {
        var y0 = 170 + gi * 76;
        TX(g, 150, y0 + 22, groups[gi].m, { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "end" });
        var pair = [[groups[gi].a, C.teal], [groups[gi].b, C.orange]];
        for (var vi = 0; vi < 2; vi++) {
          var by = y0 + vi * 24, col = pair[vi][1];
          S("rect", { x: 280, y: by, width: 400, height: 18, rx: 5, fill: C.line }, g);
          var bf = S("rect", { x: 280, y: by, width: 0, height: 18, rx: 5, fill: col }, g);
          TX(g, 270, by + 13, vi === 0 ? "with" : "without", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
          var bv = TX(g, 690, by + 13, pair[vi][0] + "%", { "font-size": 15, "font-weight": 700, fill: col });
          bv.setAttribute("opacity", 0);
          bars.push({ f: bf, fr: pair[vi][0] / 80, i: gi * 2 + vi, v: bv });
        }
      }
      var note = TX(g, 480, 480, "Llama-8B loads 73.7% with gold vs 64.1% without: a 9.6 pp gap.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            bars[k].f.setAttribute("width", Math.max(0, 400 * bars[k].fr * ease(clamp((t - bars[k].i * 0.04) / 0.4, 0, 1))));
            if (t > 0.4 + bars[k].i * 0.04) bars[k].v.setAttribute("opacity", 1);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });
  /* ---- scene 5: headline ---- */
  step("Tables 5-6: need-awareness is ~0; reranking still helps.",
    "Incorporation is the bottleneck",
    function (g) {
      heading(g, "Retrieval works; incorporation does not");
      var tiles = [
        { x: 40, v: "36.9% = 36.9%", col: C.teal, l: ["load rate: solvable", "vs unsolvable tasks", "delta +0.1 pp (Table 5)"] },
        { x: 340, v: "62.8 vs 56.2", col: C.blue, l: ["LLM Selection vs", "Full-Skill Injection,", "Qwen3-235B avg (Table 2)"] },
        { x: 640, v: "+6.4 pp", col: C.orange, l: ["BM25+rerank vs BM25:", "56.2 to 62.6 on", "Qwen3-235B (Table 6)"] }
      ];
      var tgs = [];
      for (var ti = 0; ti < 3; ti++) {
        var T = tiles[ti];
        var grp = S("g", {}, g);
        S("rect", { x: T.x, y: 160, width: 280, height: 150, rx: 12, fill: "#131a22", stroke: C.line }, grp);
        TX(grp, T.x + 20, 215, T.v, { "font-size": 26, "font-weight": 800, fill: T.col });
        for (var li = 0; li < 3; li++) {
          TX(grp, T.x + 20, 250 + li * 22, T.l[li], { "font-size": 13.5, fill: C.sub });
        }
        tgs.push(grp);
      }
      var p1 = TX(g, 480, 370, "Agents load skills at the same rate whether or not a gold skill was retrieved,", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var p2 = TX(g, 480, 400, "and whether or not the task needs one - skill-loading hallucination.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var p3 = TX(g, 480, 440, "Scalable skill augmentation needs need-aware incorporation, not better recall alone.", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            tgs[i].setAttribute("opacity", ease(clamp((t - i * 0.12) / 0.3, 0, 1)));
          }
          p1.setAttribute("opacity", ease(clamp((t - 0.4) / 0.2, 0, 1)));
          p2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          p3.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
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
    TX(svg, 40, 54, "Skill Retrieval Augmentation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Su et al., Findings of EMNLP 2026 — skills as retrievable docs; knowing when to load is the bottleneck.",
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