/* Rubin, Herzig & Berant (arXiv 2112.08633, NAACL 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rubin-epr-naacl2022.js"></script>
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
  var FOOTER = "Rubin, Herzig & Berant - Learning To Retrieve Prompts for In-Context Learning (NAACL 2022)";

  // ---- Scene 1: the prompt-choice problem ----
  step("Same frozen LM, same question - the prompt examples decide the answer.", FOOTER,
    function (g) {
      var qg = S("g", {}, g);
      TX(qg, 40, 128, "TEST INPUT (BREAK)", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      box(qg, 40, 142, 270, 54, C.line, "\u201cthis film was terrible\u201d", 15);
      TX(qg, 40, 232, "Inference LM: GPT-NEO 2.7B (frozen)", { "font-size": 14, fill: C.sub });
      var ag = S("g", {}, g);
      TX(ag, 380, 128, "PROMPT A - BM25 SURFACE MATCH", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      box(ag, 380, 142, 320, 54, C.line, "amazing & hilarious \u2192 comedy(great)", 13);
      arrow(ag, 310, 169, 380, 169, C.dim);
      box(ag, 740, 142, 180, 54, C.red, "\u2717 comedy(...)", 16);
      var bg = S("g", {}, g);
      TX(bg, 380, 252, "PROMPT B - EPR: MAKES GOLD LIKELY", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      box(bg, 380, 266, 320, 54, C.line, "terrible & dull \u2192 tragedy(bad)", 13);
      arrow(bg, 310, 293, 380, 293, C.dim);
      box(bg, 740, 266, 180, 54, C.teal, "\u2713 tragedy(...)", 16);
      var ng = S("g", {}, g);
      TX(ng, 40, 380, "Usefulness is behavioral, not visual: score examples by the", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(ng, 40, 406, "probability they give the GOLD output - that is EPR's training signal.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          qg.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
          ag.setAttribute("opacity", ease(clamp(t * 4 - 1, 0, 1)));
          bg.setAttribute("opacity", ease(clamp(t * 4 - 2, 0, 1)));
          ng.setAttribute("opacity", ease(clamp(t * 4 - 3, 0, 1)));
        }
      };
    });

  // ---- Scene 2: label candidates with the scoring LM (Figure 2) ----
  step("Training: BM25 proposes 50 candidates; GPT-NEO grades them by Prob(y | candidate, x).", FOOTER,
    function (g) {
      var lg = S("g", {}, g);
      TX(lg, 40, 128, "TRAINING EXAMPLE", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      box(lg, 40, 142, 300, 48, C.line, "x: the show was great and funny", 13);
      box(lg, 40, 200, 300, 48, C.line, "y: comedy(great, film)", 13);
      arrow(lg, 190, 248, 190, 282, C.dim);
      box(lg, 40, 282, 300, 48, C.blue, "BM25 over targets \u2192 50 candidates", 13);
      var rg = S("g", {}, g);
      TX(rg, 420, 128, "SCORING LM: GPT-NEO 2.7B", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      TX(rg, 420, 158, "s(\u0113) = Prob(y | \u0113, x)", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var bars = [];
      var rows = [
        ["+ amazing & hilarious \u2192 comedy(...)", 0.92, C.teal],
        ["+ wonderful picture \u2192 comedy(...)", 0.87, C.teal],
        ["... 40 more candidates ...", 0.4, C.dim],
        ["\u2212 awful mess \u2192 comedy(...)", 0.05, C.red],
        ["\u2212 confusing plot \u2192 drama(...)", 0.02, C.red]
      ];
      rows.forEach(function (r, i) {
        var y = 190 + i * 42;
        var b = S("g", {}, rg);
        bars.push(b);
        TX(b, 420, y, r[0], { "font-size": 13, fill: C.sub });
        S("rect", { x: 420, y: y + 8, width: 340 * r[1], height: 12, rx: 3, fill: r[2] }, b);
        TX(b, 775, y + 19, r[1].toFixed(2), { "font-size": 13, fill: C.ink, "font-weight": 700 });
      });
      var kg = S("g", {}, g);
      box(kg, 420, 412, 220, 44, C.teal, "top-5 = positives", 14);
      box(kg, 660, 412, 260, 44, C.red, "bottom-5 = hard negatives", 14);
      return {
        update: function (t) {
          lg.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          rg.setAttribute("opacity", ease(clamp(t * 3 - 1, 0, 1)));
          bars.forEach(function (n, i) { n.setAttribute("opacity", ease(clamp(t * 4 - 1.5 - i * 0.3, 0, 1))); });
          kg.setAttribute("opacity", ease(clamp(t * 3 - 2, 0, 1)));
        }
      };
    });

  // ---- Scene 3: contrastive training of the dual encoder ----
  step("A BERT dual encoder learns the LM's taste: pull positives in, push negatives out.", FOOTER,
    function (g) {
      var eg = S("g", {}, g);
      box(eg, 40, 140, 250, 46, C.blue, "E_X \u2014 BERT base (query x)", 13);
      box(eg, 40, 206, 250, 46, C.violet, "E_P \u2014 BERT base (prompt e)", 13);
      arrow(eg, 290, 163, 360, 200, C.dim);
      arrow(eg, 290, 229, 360, 216, C.dim);
      TX(eg, 60, 300, "sim(x, e) = E_X(x)^T E_P(e)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(eg, 60, 330, "DPR-style loss, k = 5 each side", { "font-size": 14, fill: C.sub });
      var sg = S("g", {}, g);
      S("circle", { cx: 690, cy: 240, r: 9, fill: C.ink }, sg);
      TX(sg, 690, 218, "x_i", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var pos = [[600, 170], [780, 180], [640, 320], [770, 310], [560, 250]];
      var neg = [[860, 150], [520, 380], [870, 360], [500, 150], [830, 400]];
      var pg = [], ng = [];
      pos.forEach(function (p) {
        var c = S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.teal }, sg);
        pg.push(c);
      });
      neg.forEach(function (p) {
        var c = S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.red }, sg);
        ng.push(c);
      });
      var lg2 = S("g", {}, g);
      TX(lg2, 420, 448, "green: the loss keeps e_i^+ near x_i", { "font-size": 14, fill: C.teal });
      TX(lg2, 420, 472, "red: hard negatives pushed away; in-batch negatives \u2192 ~B\u00B2 pairs", { "font-size": 14, fill: C.red });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3, 0, 1));
          eg.setAttribute("opacity", e);
          sg.setAttribute("opacity", ease(clamp(t * 3 - 1, 0, 1)));
          var m = ease(clamp(t * 3 - 1.5, 0, 1));
          pg.forEach(function (c, i) {
            var dx = 690 - pos[i][0], dy = 240 - pos[i][1];
            c.setAttribute("cx", pos[i][0] + dx * 0.35 * m);
            c.setAttribute("cy", pos[i][1] + dy * 0.35 * m);
          });
          ng.forEach(function (c, i) {
            var dx = 690 - neg[i][0], dy = 240 - neg[i][1];
            c.setAttribute("cx", clamp(neg[i][0] + dx * -0.12 * m, 440, 900));
            c.setAttribute("cy", clamp(neg[i][1] + dy * -0.12 * m, 130, 415));
          });
          lg2.setAttribute("opacity", ease(clamp(t * 3 - 2, 0, 1)));
        }
      };
    });
  // ---- Scene 4: inference - one vector search fills the prompt ----
  step("Inference: one FAISS search ranks examples; the context window is filled greedily.", FOOTER,
    function (g) {
      var nodes = [];
      function node(x, y, w, h, color, label, fs) {
        var n = S("g", {}, g);
        box(n, x, y, w, h, color, label, fs);
        nodes.push(n);
        return n;
      }
      function arw(x1, y1, x2, y2, color) {
        var n = S("g", {}, g);
        arrow(n, x1, y1, x2, y2, color);
        nodes.push(n);
      }
      node(40, 150, 160, 50, C.line, "x_test", 15);
      arw(200, 175, 240, 175, C.dim);
      node(240, 150, 150, 50, C.blue, "E_X encode", 13);
      arw(390, 175, 430, 175, C.dim);
      var fx = node(430, 128, 170, 94, C.violet, "FAISS index", 14);
      TX(fx, 515, 200, "all training embeddings", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arw(600, 175, 640, 175, C.dim);
      node(640, 150, 140, 50, C.teal, "top-L search", 13);
      arw(780, 175, 810, 175, C.dim);
      node(810, 138, 110, 74, C.orange, "fill C=2048", 12);
      arw(865, 212, 865, 250, C.dim);
      node(790, 250, 150, 50, C.blue, "greedy decode \u2192 \u0177", 14);
      var cg = S("g", {}, g);
      TX(cg, 40, 330, "Test-time cost:", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      box(cg, 40, 348, 250, 44, C.line, "1 vector search", 14);
      box(cg, 310, 348, 210, 44, C.line, "1 LM call", 14);
      box(cg, 540, 348, 250, 44, C.line, "0 fine-tuning of the LM", 14);
      TX(cg, 40, 440, "No candidate-scoring loop at test time - unlike BRUTEFORCE (7.7 on BREAK).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          nodes.forEach(function (n, i) { n.setAttribute("opacity", ease(clamp(t * 7 - i * 0.5, 0, 1))); });
          cg.setAttribute("opacity", ease(clamp(t * 3 - 2, 0, 1)));
        }
      };
    });

  // ---- Scene 5: one small scorer labels for much bigger LMs (Table 5) ----
  step("One GPT-NEO-scored EPR index helps GPT-3, CODEX and GPT-J alike (BREAK, Table 5).", FOOTER,
    function (g) {
      var lgd = S("g", {}, g);
      S("rect", { x: 420, y: 118, width: 16, height: 16, rx: 3, fill: C.dim }, lgd);
      TX(lgd, 444, 131, "best baseline", { "font-size": 14, fill: C.sub });
      S("rect", { x: 600, y: 118, width: 16, height: 16, rx: 3, fill: C.teal }, lgd);
      TX(lgd, 624, 131, "EPR", { "font-size": 14, fill: C.sub });
      var pairs = [
        ["GPT-3 175B", 21.3, 25.3],
        ["CODEX", 24.5, 29.5],
        ["GPT-J 6B", 26.7, 31.5]
      ];
      var base = 400, scale = 7.6;
      var bars = [];
      pairs.forEach(function (pr, i) {
        var x0 = 120 + i * 280;
        var grp = S("g", {}, g);
        bars.push(grp);
        var b1 = S("rect", { x: x0, y: base, width: 70, height: 0, fill: C.dim }, grp);
        var b2 = S("rect", { x: x0 + 90, y: base, width: 70, height: 0, fill: C.teal }, grp);
        var t1 = TX(grp, x0 + 35, base - pr[1] * scale - 8, pr[1].toFixed(1), { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        var t2 = TX(grp, x0 + 125, base - pr[2] * scale - 8, pr[2].toFixed(1), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, x0 + 80, base + 28, pr[0], { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        grp._b = [b1, b2]; grp._t = [t1, t2]; grp._pr = pr; grp._x = x0;
      });
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 80, 118, "BREAK dev LF-EM", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          lgd.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          bars.forEach(function (grp, i) {
            var m = ease(clamp(t * 3 - 0.5 - i * 0.4, 0, 1));
            var pr = grp._pr;
            grp._b[0].setAttribute("height", pr[1] * scale * m);
            grp._b[0].setAttribute("y", base - pr[1] * scale * m);
            grp._b[1].setAttribute("height", pr[2] * scale * m);
            grp._b[1].setAttribute("y", base - pr[2] * scale * m);
            grp._t[0].setAttribute("opacity", m);
            grp._t[1].setAttribute("opacity", m);
          });
        }
      };
    });

  // ---- Scene 6: headline numbers ----
  step("EPR beats every baseline with the same LM - and lifts 175B models too.", FOOTER,
    function (g) {
      TX(g, 480, 150, "Dev results, GPT-NEO inference (Table 2)", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 480, 184, "EPR vs best baseline:  31.9 vs 26.0  ·  64.2 vs 57.0  ·  54.3 vs 51.4", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 230, "One-shot BREAK: 23.0 vs CBR 14.5 (+8.5)  ·  ANYCORRECT-ORACLE 53.6", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "BREAK dev LF-EM" },
        { x: 380, c: C.teal, label: "MTOP dev EM" },
        { x: 600, c: C.teal, label: "SMCALFLOW dev EM" },
        { x: 810, c: C.orange, label: "one-shot gain vs CBR" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 3, 0, 1));
          ctr.hide(e);
          ctr.set(["31.9", "64.2", "54.3", "+8.5"]);
        }
      };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Learning to retrieve prompts", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A small LM grades prompt candidates; a BERT retriever learns which examples actually help.",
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