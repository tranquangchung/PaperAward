/* REPLUG: Retrieval-Augmented Black-Box Language Models — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/lora-iclr2022.js.
 * Usage: <script src="assets/anim/replug-naacl2024.js"></script>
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

/* ---------- Scene 1: the black box problem ---------- */
step("a frozen API model lacks rare facts", "no weights, no gradients — GPT-3 and Codex are query-only", function (g) {
  var ctx = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 150, width: 250, height: 110, rx: 10, fill: "#171c23", stroke: C.blue, "stroke-width": 1.5 }, ctx);
  TX(ctx, 80, 180, "input context x", { "font-size": 15, fill: C.blue });
  TX(ctx, 80, 208, "\"Li Bai was a famous poet", { "font-size": 15, fill: C.ink });
  TX(ctx, 80, 230, "of the ___ dynasty\"", { "font-size": 15, fill: C.ink });
  var a1 = arrow(g, 316, 205, 60, C.dim);
  var lm = S("g", { opacity: 0 }, g);
  S("rect", { x: 384, y: 140, width: 220, height: 130, rx: 10, fill: "#1a222c", stroke: C.grey, "stroke-width": 2 }, lm);
  TX(lm, 494, 175, "GPT-3 / Codex", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(lm, 494, 200, "175B parameters", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(lm, 494, 224, "API only", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var stamp = S("g", { opacity: 0 }, g);
  S("rect", { x: 414, y: 282, width: 160, height: 34, rx: 8, fill: "#0e1217", opacity: 0.9 }, stamp);
  TX(stamp, 494, 305, "FROZEN", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
  var a2 = arrow(g, 610, 205, 60, C.dim);
  var out = S("g", { opacity: 0 }, g);
  S("rect", { x: 676, y: 150, width: 224, height: 110, rx: 10, fill: "#171c23", stroke: C.line, "stroke-width": 1.5 }, out);
  TX(out, 696, 180, "output: unsure", { "font-size": 15, fill: C.sub });
  TX(out, 696, 208, "p(\"Tang\") = 0.30", { "font-size": 16, fill: C.red });
  TX(out, 696, 232, "rare fact it never saw", { "font-size": 14, fill: C.dim });
  var ask = S("g", { opacity: 0 }, g);
  S("rect", { x: 160, y: 360, width: 640, height: 70, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, ask);
  TX(ask, 480, 390, "Can we improve the model without touching its weights?", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(ask, 480, 414, "REPLUG's answer: train only an external retriever around it.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  return {
    update: function (t) {
      ctx.setAttribute("opacity", ease(t / 0.15).toFixed(2));
      a1.grow(ease((t - 0.12) / 0.15));
      lm.setAttribute("opacity", ease((t - 0.2) / 0.15).toFixed(2));
      stamp.setAttribute("opacity", ease((t - 0.32) / 0.15).toFixed(2));
      a2.grow(ease((t - 0.45) / 0.15));
      out.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      ask.setAttribute("opacity", ease((t - 0.72) / 0.2).toFixed(2));
    }
  };
});

/* ---------- Scene 2: inference — retrieve, pass, ensemble ---------- */
step("inference: k passes, similarity-weighted ensemble", "each document prepended alone — same token budget as one long prompt", function (g) {
  TX(g, 60, 136, "context x", { "font-size": 15, fill: C.blue });
  S("rect", { x: 60, y: 146, width: 150, height: 64, rx: 8, fill: "#171c23", stroke: C.blue, "stroke-width": 1.5 }, g);
  TX(g, 76, 172, "\"...poet of the", { "font-size": 14, fill: C.ink });
  TX(g, 76, 192, "___ dynasty\"", { "font-size": 14, fill: C.ink });
  var a1 = arrow(g, 214, 178, 46, C.dim);
  var ret = S("g", { opacity: 0 }, g);
  S("rect", { x: 264, y: 146, width: 130, height: 64, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, ret);
  TX(ret, 329, 172, "retriever", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(ret, 329, 194, "dual encoder", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var docs = [
    { y: 118, name: "d1  Tang poetry article", s: "cos 0.90", lam: "λ = 0.472", p: "p = 0.70", c: C.teal },
    { y: 208, name: "d2  generic poetry", s: "cos 0.50", lam: "λ = 0.316", p: "p = 0.30", c: C.orange },
    { y: 298, name: "d3  calligraphy", s: "cos 0.10", lam: "λ = 0.212", p: "p = 0.20", c: C.red }
  ];
  var dG = [], lmP = [], ens = [], i;
  for (i = 0; i < 3; i++) {
    var d = docs[i];
    var dg = S("g", { opacity: 0 }, g); dG.push(dg);
    S("rect", { x: 430, y: d.y, width: 190, height: 56, rx: 8, fill: "#171c23", stroke: d.c, "stroke-width": 1.5 }, dg);
    TX(dg, 444, d.y + 22, d.name, { "font-size": 13.5, fill: C.ink });
    TX(dg, 444, d.y + 44, d.s + "   " + d.lam, { "font-size": 13.5, fill: d.c });
    var ag = S("g", { opacity: 0 }, g);
    S("rect", { x: 648, y: d.y, width: 130, height: 56, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, ag);
    TX(ag, 713, d.y + 22, "frozen LM pass", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(ag, 713, d.y + 44, d.p + " for \"Tang\"", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    lmP.push(ag);
  }
  var a2 = arrow(g, 800, 230, 40, C.dim);
  var out = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 386, width: 840, height: 76, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, out);
  TX(out, 80, 416, "ensemble  p(y|x) = 0.472·0.70 + 0.316·0.30 + 0.212·0.20 = 0.468", { "font-size": 17, "font-weight": 700, fill: C.teal });
  TX(out, 80, 444, "vs 0.30 with no retrieval — a 55.8% relative lift from 3 documents", { "font-size": 15, fill: C.sub });
  ens.push(out);
  return {
    update: function (t) {
      a1.grow(ease(t / 0.12));
      ret.setAttribute("opacity", ease((t - 0.08) / 0.12).toFixed(2));
      for (i = 0; i < 3; i++) {
        dG[i].setAttribute("opacity", ease((t - 0.18 - i * 0.07) / 0.12).toFixed(2));
        lmP[i].setAttribute("opacity", ease((t - 0.42 - i * 0.07) / 0.12).toFixed(2));
      }
      a2.grow(ease((t - 0.66) / 0.12));
      out.setAttribute("opacity", ease((t - 0.76) / 0.18).toFixed(2));
    }
  };
});

/* ---------- Scene 3: LSR training ---------- */
step("LSR: the LM grades documents, retriever imitates", "KL loss updates the retriever only — the LM never sees gradients", function (g) {
  var samp = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 140, width: 200, height: 88, rx: 10, fill: "#171c23", stroke: C.blue, "stroke-width": 1.5 }, samp);
  TX(samp, 160, 168, "sample (x, y) from Pile", { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
  TX(samp, 160, 192, "x = 128 tok, y = 128 tok", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
  TX(samp, 160, 214, "800K sequences", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
  var a1 = arrow(g, 264, 184, 50, C.dim);
  var rt = S("g", { opacity: 0 }, g);
  S("rect", { x: 318, y: 140, width: 190, height: 88, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, rt);
  TX(rt, 413, 168, "retriever (trainable)", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(rt, 413, 192, "top-20 candidates D′", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
  TX(rt, 413, 214, "P_R(d|x), temp γ = 0.1", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
  var a2 = arrow(g, 512, 184, 50, C.dim);
  var lm = S("g", { opacity: 0 }, g);
  S("rect", { x: 566, y: 140, width: 190, height: 88, rx: 10, fill: "#1a222c", stroke: C.grey, "stroke-width": 2 }, lm);
  TX(lm, 661, 168, "frozen LM grades", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(lm, 661, 192, "P(y | d∘x) per candidate", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
  TX(lm, 661, 214, "→ Q(d|x,y), temp β", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
  var back = S("g", { opacity: 0 }, g);
  var bl = S("path", { d: "M 661 232 L 661 290 L 413 290 L 413 236", fill: "none", stroke: C.purple, "stroke-width": 3 }, back);
  S("path", { d: "M 413 236 l -5 9 h 10 z", fill: C.purple }, back);
  TX(back, 537, 280, "KL(P_R ‖ Q)  →  gradients to retriever only", { "font-size": 14.5, fill: C.purple, "text-anchor": "middle" });
  var idx = S("g", { opacity: 0 }, g);
  S("rect", { x: 318, y: 330, width: 380, height: 60, rx: 10, fill: "#171c23", stroke: C.line, "stroke-width": 1.5 }, idx);
  TX(idx, 508, 355, "rebuild FAISS index every 3K steps", { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
  TX(idx, 508, 378, "25K training steps, Adam lr 2e-5, batch 64", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
  var note = S("g", { opacity: 0 }, g);
  TX(note, 60, 430, "supervisor for GPT-3: Curie log-probs label the candidates —", { "font-size": 14.5, fill: C.sub });
  TX(note, 60, 452, "the trained retriever then serves Codex, Davinci, even GPT-2 unchanged.", { "font-size": 14.5, fill: C.sub });
  return {
    update: function (t) {
      samp.setAttribute("opacity", ease(t / 0.12).toFixed(2));
      a1.grow(ease((t - 0.1) / 0.12));
      rt.setAttribute("opacity", ease((t - 0.2) / 0.12).toFixed(2));
      a2.grow(ease((t - 0.3) / 0.12));
      lm.setAttribute("opacity", ease((t - 0.4) / 0.12).toFixed(2));
      back.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      idx.setAttribute("opacity", ease((t - 0.7) / 0.12).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 4: BPB on Pile ---------- */
step("every frozen model gets cheaper in bits per byte", "Table 1: 8 models, 117M → 175B — average gain 4.7% (retrieval) → 7.7% (LSR)", function (g) {
  var data = [
    { name: "GPT-2 Small 117M", v: [1.33, 1.26, 1.21] },
    { name: "GPT-3 Ada 350M", v: [1.05, 0.98, 0.96] },
    { name: "GPT-3 Curie 6.7B", v: [0.88, 0.85, 0.82] },
    { name: "GPT-3 Davinci 175B", v: [0.80, 0.77, 0.75] }
  ];
  var cols = [C.grey, C.blue, C.teal];
  var labs = ["original", "+REPLUG", "+LSR"];
  var i, j;
  var lg = S("g", { opacity: 0 }, g);
  for (i = 0; i < 3; i++) {
    S("rect", { x: 330 + i * 170, y: 126, width: 14, height: 14, rx: 3, fill: cols[i] }, lg);
    TX(lg, 350 + i * 170, 138, labs[i], { "font-size": 15, fill: C.sub });
  }
  var bars = [];
  var x0 = 120, baseY = 430, maxH = 250, vmax = 1.4;
  for (i = 0; i < data.length; i++) {
    var gx = x0 + i * 210;
    TX(g, gx + 75, 462, data[i].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    for (j = 0; j < 3; j++) {
      var bg = S("g", { opacity: 0 }, g); bars.push({ g: bg, i: i, j: j, v: data[i].v[j] });
      var h = data[i].v[j] / vmax * maxH;
      S("rect", { x: gx + j * 52, y: baseY - h, width: 44, height: h, rx: 4, fill: cols[j] }, bg);
      TX(bg, gx + j * 52 + 22, baseY - h - 8, data[i].v[j].toFixed(2), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    }
  }
  S("line", { x1: 90, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
  return {
    update: function (t) {
      lg.setAttribute("opacity", ease(t / 0.15).toFixed(2));
      for (var k = 0; k < bars.length; k++) {
        bars[k].g.setAttribute("opacity", ease((t - 0.1 - k * 0.03) / 0.15).toFixed(2));
      }
    }
  };
});

/* ---------- Scene 5: headline results ---------- */
step("headline: +5.1 MMLU points without touching the weights", "Codex 175B: MMLU 68.3 → 71.8 · NQ 40.6 → 45.5 · TQA 73.6 → 77.3", function (g) {
  var panels = [
    { x: 60, title: "MMLU (5-shot)", rows: [["original", 68.3], ["+REPLUG", 71.4], ["+LSR", 71.8]], max: 75, gain: "+5.1%" },
    { x: 370, title: "Natural Questions EM", rows: [["original", 40.6], ["+REPLUG", 44.7], ["+LSR", 45.5]], max: 50, gain: "+12.0%" },
    { x: 680, title: "TriviaQA EM", rows: [["original", 73.6], ["+REPLUG", 76.8], ["+LSR", 77.3]], max: 82, gain: "+5.0%" }
  ];
  var cols = [C.grey, C.blue, C.teal];
  var groups = [], i, j;
  for (i = 0; i < panels.length; i++) {
    var pn = panels[i];
    var pg = S("g", { opacity: 0 }, g); groups.push(pg);
    S("rect", { x: pn.x, y: 120, width: 250, height: 300, rx: 10, fill: "#171c23", stroke: C.line, "stroke-width": 1.5 }, pg);
    TX(pg, pn.x + 125, 150, pn.title, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    for (j = 0; j < 3; j++) {
      var bx = pn.x + 30 + j * 70, bw = 52;
      var h = pn.rows[j][1] / pn.max * 210;
      S("rect", { x: bx, y: 380 - h, width: bw, height: h, rx: 4, fill: cols[j] }, pg);
      TX(pg, bx + bw / 2, 372 - h, String(pn.rows[j][1]), { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(pg, bx + bw / 2, 398, pn.rows[j][0], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    }
    TX(pg, pn.x + 125, 442, "relative gain: " + pn.gain, { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  }
  var foot = S("g", { opacity: 0 }, g);
  TX(foot, 480, 478, "a frozen 175B model + a trained retriever rivals instruction-tuned scale on knowledge tasks", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
  return {
    update: function (t) {
      for (i = 0; i < groups.length; i++) groups[i].setAttribute("opacity", ease((t - i * 0.12) / 0.2).toFixed(2));
      foot.setAttribute("opacity", ease((t - 0.55) / 0.2).toFixed(2));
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
    TX(svg, 40, 54, "REPLUG: retrieval for a black-box LM", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze GPT-3, train a dense retriever against the LM's own preferences.", { "font-size": 17, fill: C.sub });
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