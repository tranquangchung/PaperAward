/* MixLLM: Dynamic Routing in Mixed Large Language Models — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/lora-iclr2022.js.
 * Usage: <script src="assets/anim/mixllm-naacl2025.js"></script>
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

/* ---------- Scene 1: the routing problem ---------- */
step("one stream of queries, thirteen candidate LLMs", "RouterBench: 36,497 queries over 8 NLP datasets — no single model wins on quality AND cost AND latency", function (g) {
  var qs = S("g", { opacity: 0 }, g);
  S("rect", { x: 50, y: 140, width: 260, height: 150, rx: 10, fill: "#171c23", stroke: C.blue, "stroke-width": 1.5 }, qs);
  TX(qs, 70, 170, "query stream Q", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(qs, 70, 198, "n = 1, 2, 3, ...", { "font-size": 14, fill: C.ink });
  TX(qs, 70, 224, "\"Prove the intermediate", { "font-size": 14, fill: C.sub });
  TX(qs, 70, 246, "value theorem...\"", { "font-size": 14, fill: C.sub });
  TX(qs, 70, 272, "\"Translate this patent\"", { "font-size": 14, fill: C.sub });
  var a1 = arrow(g, 318, 215, 70, C.dim);
  var pick = S("g", { opacity: 0 }, g);
  S("rect", { x: 396, y: 190, width: 150, height: 52, rx: 10, fill: "#12291f", stroke: C.teal, "stroke-width": 1.5 }, pick);
  TX(pick, 410, 212, "meta decision maker", { "font-size": 11, fill: C.teal, "font-weight": 700 });
  TX(pick, 416, 232, "pick m* per query", { "font-size": 13, fill: C.sub });
  var models = [
    { name: "GPT-4o", q: 100, cost: "$0.20 / q", y: 130, col: C.red },
    { name: "Claude 3.5", q: 82, cost: "$0.15 / q", y: 192, col: C.orange },
    { name: "Mistral 7B", q: 45, cost: "$0.02 / q", y: 254, col: C.blue }
  ];
  var bars = [];
  models.forEach(function (m) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: 600, y: m.y, width: 310, height: 52, rx: 8, fill: "#171c23", stroke: C.line }, grp);
    TX(grp, 614, m.y + 22, m.name, { "font-size": 15, fill: m.col, "font-weight": 700 });
    TX(grp, 614, m.y + 42, "quality " + m.q + "%  ·  " + m.cost, { "font-size": 13, fill: C.sub });
    var bw = S("rect", { x: 810, y: m.y + 14, width: 0, height: 24, rx: 4, fill: m.col, opacity: 0.55 }, grp);
    bars.push({ grp: grp, bw: bw, w: 86 * m.q / 100 });
  });
  TX(g, 600, 336, "...and 10 more candidates join the pool", { "font-size": 13, fill: C.dim, opacity: 0.9 });
  var a2 = arrow(g, 552, 215, 42, C.dim);
  var foot = TX(g, 50, 386, "Trade-off: strongest answers cost the most money and the most waiting time.", { "font-size": 16, fill: C.ink });
  return {
    update: function (t) {
      qs.setAttribute("opacity", ease(t / 0.25).toFixed(2));
      a1.grow(ease((t - 0.2) / 0.2));
      pick.setAttribute("opacity", ease((t - 0.32) / 0.2).toFixed(2));
      a2.grow(ease((t - 0.4) / 0.2));
      for (var i = 0; i < 3; i++) {
        var e = ease((t - 0.5 - i * 0.1) / 0.18);
        bars[i].grp.setAttribute("opacity", e.toFixed(2));
        bars[i].bw.setAttribute("width", (bars[i].w * e).toFixed(1));
      }
      foot.setAttribute("opacity", ease((t - 0.8) / 0.2).toFixed(2));
    }
  };
});

/* ---------- Scene 2: tag-enhanced embeddings ---------- */
step("tag-enhanced embeddings group queries by domain", "BERT query embedding + InsTag's 6000+ tags, fine-tuned with intra-domain and inter-domain losses — no labels", function (g) {
  var q = S("g", { opacity: 0 }, g);
  S("rect", { x: 50, y: 200, width: 220, height: 64, rx: 10, fill: "#171c23", stroke: C.blue, "stroke-width": 1.5 }, q);
  TX(q, 70, 226, "query: \"alimony in", { "font-size": 14, fill: C.ink });
  TX(q, 70, 248, "Texas...\"", { "font-size": 14, fill: C.ink });
  var a1 = arrow(g, 276, 232, 56, C.dim);
  var mix = S("g", { opacity: 0 }, g);
  S("rect", { x: 340, y: 186, width: 190, height: 92, rx: 10, fill: "#171c23", stroke: C.purple, "stroke-width": 1.5 }, mix);
  TX(mix, 358, 212, "embedding = BERT(q)", { "font-size": 13, fill: C.purple });
  TX(mix, 358, 234, "⊕ InsTag tags: alimony,", { "font-size": 13, fill: C.sub });
  TX(mix, 358, 254, "divorce, Texas, legal…", { "font-size": 13, fill: C.sub });
  var a2 = arrow(g, 536, 232, 56, C.dim);
  /* scatter of 20 domains, three highlighted */
  var cloud = S("g", { opacity: 0 }, g);
  var pts = [
    [640, 180, C.red], [676, 200, C.red], [700, 172, C.red], [724, 198, C.red],
    [648, 244, C.teal], [682, 258, C.teal], [712, 240, C.teal],
    [668, 300, C.orange], [700, 312, C.orange], [736, 296, C.orange],
    [770, 200, C.grey], [782, 250, C.grey], [760, 320, C.grey], [800, 290, C.grey],
    [620, 214, C.grey], [640, 330, C.grey], [820, 230, C.grey]
  ];
  var dots = [];
  pts.forEach(function (p) {
    var d = S("circle", { cx: p[0], cy: p[1], r: 5, fill: p[2], opacity: 0.85 }, cloud);
    dots.push(d);
  });
  TX(cloud, 616, 158, "queries cluster into ~20 domains", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  TX(cloud, 744, 160, "legal", { "font-size": 13, fill: C.red });
  TX(cloud, 630, 284, "math", { "font-size": 13, fill: C.teal });
  TX(cloud, 664, 340, "finance", { "font-size": 13, fill: C.orange });
  var foot = TX(g, 50, 400, "GPT-4's routing errors cluster in the legal and math domains — the tags expose that structure.", { "font-size": 16, fill: C.ink });
  return {
    update: function (t) {
      q.setAttribute("opacity", ease(t / 0.22).toFixed(2));
      a1.grow(ease((t - 0.15) / 0.18));
      mix.setAttribute("opacity", ease((t - 0.28) / 0.2).toFixed(2));
      a2.grow(ease((t - 0.42) / 0.18));
      for (var i = 0; i < dots.length; i++) {
        dots[i].setAttribute("opacity", (0.85 * ease((t - 0.5 - i * 0.02) / 0.15)).toFixed(2));
      }
      foot.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 3: per-LLM predictors ---------- */
step("predict quality, length and cost for every candidate", "Random-forest quality regressor per LLM; a tiny length regressor (<2 MB) feeds the cost formula", function (g) {
  var rows = [
    { name: "GPT-4o", q: 100, c: 100, qc: C.red },
    { name: "Claude 3.5 Sonnet", q: 82, c: 75, qc: C.orange },
    { name: "Mistral 7B Instruct", q: 45, c: 9, qc: C.blue }
  ];
  var head = TX(g, 50, 150, "for query n and candidate l:", { "font-size": 15, fill: C.sub });
  var f = TX(g, 50, 186, "quality  p̂ = f_RF(x, l)      cost  c = p_in·len_in + p_out·len_out", { "font-size": 17, fill: C.ink, "font-family": "ui-monospace,monospace" });
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 220 + i * 74;
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, 50, y + 16, r.name, { "font-size": 15, fill: r.qc, "font-weight": 700 });
    TX(grp, 50, y + 38, "quality", { "font-size": 12, fill: C.dim });
    var b1 = S("rect", { x: 130, y: y + 26, width: 0, height: 14, rx: 4, fill: r.qc, opacity: 0.85 }, grp);
    TX(grp, 50, y + 62, "cost", { "font-size": 12, fill: C.dim });
    var b2 = S("rect", { x: 130, y: y + 52, width: 0, height: 14, rx: 4, fill: C.grey }, grp);
    TX(grp, 560, y + 40, r.q + "% / " + (r.c / 500).toFixed(2) + "× rel. $", { "font-size": 13, fill: C.sub });
    bars.push({ grp: grp, b1: b1, b2: b2, qw: 380 * r.q / 100, cw: 380 * r.c / 100 });
  });
  var foot = TX(g, 50, 460, "GPT-4 is the quality ceiling but also the reference price; small models are ~10× cheaper.", { "font-size": 16, fill: C.ink });
  return {
    update: function (t) {
      head.setAttribute("opacity", ease(t / 0.2).toFixed(2));
      f.setAttribute("opacity", ease((t - 0.12) / 0.2).toFixed(2));
      for (var i = 0; i < 3; i++) {
        var e = ease((t - 0.3 - i * 0.14) / 0.2);
        bars[i].grp.setAttribute("opacity", e.toFixed(2));
        bars[i].b1.setAttribute("width", (bars[i].qw * e).toFixed(1));
        bars[i].b2.setAttribute("width", (bars[i].cw * e).toFixed(1));
      }
      foot.setAttribute("opacity", ease((t - 0.82) / 0.18).toFixed(2));
    }
  };
});

/* ---------- Scene 4: the meta decision score ---------- */
step("one score weighs quality, cost, latency — and drift", "s = trade-off(λ) + 0.01·uncertainty − 0.1·waiting penalty; λ tuned per budget, latency refreshed every 10 s", function (g) {
  var f = TX(g, 50, 152, "s(m) = trade-off(m; λ) + α·e(m) − β·exp(γ(w − ξτ))", { "font-size": 18, fill: C.ink, "font-family": "ui-monospace,monospace" });
  var note = TX(g, 50, 180, "α = 0.01,  β = 0.1,  τ = 15 s latency budget,  λ swept 10⁻⁶ … 10⁶", { "font-size": 14, fill: C.dim });
  var rows = [
    { name: "GPT-4o", w: "25 s → late", score: 0.42, col: C.red, late: true },
    { name: "Claude 3.5", w: "6 s", score: 0.55, col: C.orange, win: true },
    { name: "Mistral 7B", w: "2 s", score: 0.493, col: C.blue }
  ];
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 216 + i * 66;
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, 50, y + 18, r.name, { "font-size": 15, fill: r.col, "font-weight": 700 });
    TX(grp, 50, y + 40, r.w, { "font-size": 12, fill: r.late ? C.red : C.dim });
    var b = S("rect", { x: 210, y: y + 6, width: 0, height: 26, rx: 5, fill: r.col, opacity: 0.8 }, grp);
    var sc = TX(grp, 210 + 380 * r.score + 10, y + 26, r.score.toFixed(3), { "font-size": 15, fill: C.ink, "font-weight": 700 });
    bars.push({ grp: grp, b: b, w: 380 * r.score / 0.6, sc: sc });
  });
  var win = TX(g, 210, 440, "argmax → route this query to Claude: cheaper than GPT-4, and on time", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  return {
    update: function (t) {
      f.setAttribute("opacity", ease(t / 0.2).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.1) / 0.2).toFixed(2));
      for (var i = 0; i < 3; i++) {
        var e = ease((t - 0.3 - i * 0.14) / 0.2);
        bars[i].grp.setAttribute("opacity", e.toFixed(2));
        bars[i].b.setAttribute("width", (bars[i].w * e).toFixed(1));
        bars[i].sc.setAttribute("opacity", e.toFixed(2));
      }
      win.setAttribute("opacity", ease((t - 0.82) / 0.18).toFixed(2));
    }
  };
});

/* ---------- Scene 5: continual learning ---------- */
step("the router keeps learning from every routed query", "offline: refined quality feedback updates predictors; online: users' binary accept/reject trains a choice policy", function (g) {
  var boxA = S("g", { opacity: 0 }, g);
  S("rect", { x: 50, y: 130, width: 400, height: 130, rx: 10, fill: "#171c23", stroke: C.purple, "stroke-width": 1.5 }, boxA);
  TX(boxA, 70, 158, "offline — refined feedback", { "font-size": 15, fill: C.purple, "font-weight": 700 });
  TX(boxA, 70, 184, "predictor gradients + covariance", { "font-size": 13, fill: C.sub });
  TX(boxA, 70, 208, "A_l ← A_l + e_nᵀ e_n", { "font-size": 15, fill: C.ink, "font-family": "ui-monospace,monospace" });
  TX(boxA, 70, 236, "uncertainty e_nᵀ A_l⁻¹ e_n shrinks", { "font-size": 13, fill: C.sub });
  var boxB = S("g", { opacity: 0 }, g);
  S("rect", { x: 510, y: 130, width: 400, height: 130, rx: 10, fill: "#171c23", stroke: C.teal, "stroke-width": 1.5 }, boxB);
  TX(boxB, 530, 158, "online — binary feedback", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(boxB, 530, 184, "user keeps or discards the answer", { "font-size": 13, fill: C.sub });
  TX(boxB, 530, 208, "s′ = s + κ·s^df,  κ = 1/(Var+ε)", { "font-size": 14, fill: C.ink, "font-family": "ui-monospace,monospace" });
  TX(boxB, 530, 236, "policy gradient on softmax π", { "font-size": 13, fill: C.sub });
  /* Table 1 mini bars: refined-feedback quality by offline:online split */
  TX(g, 50, 306, "Table 1 — quality with refined feedback (GPT-4 %):", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  var splits = [
    { lab: "80:20 offline:online", v: 76.45, d: "+1.21%" },
    { lab: "50:50", v: 72.99, d: "+1.39%" },
    { lab: "30:70", v: 71.29, d: "+2.22%" }
  ];
  var bars = [];
  splits.forEach(function (s, i) {
    var y = 324 + i * 42;
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, 50, y + 18, s.lab, { "font-size": 13, fill: C.sub });
    var b = S("rect", { x: 280, y: y + 6, width: 0, height: 16, rx: 4, fill: C.teal, opacity: 0.8 }, grp);
    TX(grp, 280 + 300 * s.v / 80 + 10, y + 19, s.v + "%  (" + s.d + ")", { "font-size": 13, fill: C.ink });
    bars.push({ grp: grp, b: b, w: 300 * s.v / 80 });
  });
  var foot = TX(g, 50, 470, "The less offline data, the more online feedback helps — up to +2.22% quality.", { "font-size": 16, fill: C.ink });
  return {
    update: function (t) {
      boxA.setAttribute("opacity", ease(t / 0.22).toFixed(2));
      boxB.setAttribute("opacity", ease((t - 0.15) / 0.22).toFixed(2));
      for (var i = 0; i < 3; i++) {
        var e = ease((t - 0.4 - i * 0.12) / 0.18);
        bars[i].grp.setAttribute("opacity", e.toFixed(2));
        bars[i].b.setAttribute("width", (bars[i].w * e).toFixed(1));
      }
      foot.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 6: headline result ---------- */
step("97.25% of GPT-4 quality at 24.18% of its cost", "λ = 1.4 under the latency constraint — beating every baseline on the quality–cost frontier", function (g) {
  TX(g, 50, 148, "share of GPT-4, under the latency constraint", { "font-size": 15, fill: C.sub });
  var rows = [
    { name: "MixLLM  (λ=1.4)", q: 97.25, c: 24.18, col: C.teal, win: true },
    { name: "OptLLM (best baseline)", q: 96.39, c: 32.94, col: C.blue },
    { name: "GPT-4 itself", q: 100, c: 100, col: C.grey }
  ];
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 170 + i * 92;
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, 50, y + 18, r.name, { "font-size": 16, fill: r.col, "font-weight": 700 });
    TX(grp, 50, y + 44, "quality", { "font-size": 12, fill: C.dim });
    var b1 = S("rect", { x: 130, y: y + 32, width: 0, height: 15, rx: 4, fill: r.col, opacity: 0.9 }, grp);
    TX(grp, 545, y + 45, r.q + "%", { "font-size": 14, fill: C.ink });
    TX(grp, 50, y + 74, "cost", { "font-size": 12, fill: C.dim });
    var b2 = S("rect", { x: 130, y: y + 62, width: 0, height: 15, rx: 4, fill: r.col, opacity: 0.45 }, grp);
    TX(grp, 545, y + 75, r.c + "%", { "font-size": 14, fill: C.ink });
    bars.push({ grp: grp, b1: b1, b2: b2, w1: 390 * r.q / 100, w2: 390 * r.c / 100 });
  });
  var bonus = TX(g, 50, 462, "Add Llama 3.1 8B to the pool → 98.55% quality at just 16.79% cost (Fig. 6).", { "font-size": 16, fill: C.orange, "font-weight": 700 });
  return {
    update: function (t) {
      for (var i = 0; i < 3; i++) {
        var e = ease((t - 0.1 - i * 0.16) / 0.2);
        bars[i].grp.setAttribute("opacity", e.toFixed(2));
        bars[i].b1.setAttribute("width", (bars[i].w1 * e).toFixed(1));
        bars[i].b2.setAttribute("width", (bars[i].w2 * e).toFixed(1));
      }
      bonus.setAttribute("opacity", ease((t - 0.75) / 0.25).toFixed(2));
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
    TX(svg, 40, 54, "MixLLM: routing each query to the best LLM", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A meta decision maker trades quality, cost and latency across 13 candidate models.", { "font-size": 17, fill: C.sub });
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