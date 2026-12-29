/* Greedy, beam search & sampling — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-decoding.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — greedy vs beam on a toy tree ---------- */
  step("Scene 1 — the model scores every next token. Greedy takes the argmax each step and gets trapped: aaa = −6.5. Beam (k=2) keeps both openings alive and finds bbb = −0.8 — 300× more likely.",
    "One early mistake is enough to lose under greedy; a beam can wait and see.",
    function (g) {
      TX(g, 40, 128, "a tiny search tree: tokens 'a' and 'b', three steps", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gEdges = S("g", { opacity: 0 }, g);
      function edge(x1, y1, x2, y2, col, w) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.grey, "stroke-width": w || 2 }, gEdges);
      }
      function node(x, y, label, col, lx, ly, bold) {
        S("circle", { cx: x, cy: y, r: 5, fill: col }, gEdges);
        TX(gEdges, lx, ly, label, { "font-size": 13, fill: col, "text-anchor": "middle", "font-family": MONO, "font-weight": bold ? 700 : 400 });
      }
      edge(96, 250, 244, 190); edge(96, 250, 244, 310);
      edge(256, 190, 444, 150, C.dim); edge(256, 190, 444, 225, C.dim);
      edge(256, 310, 444, 280, C.dim); edge(256, 310, 444, 350, C.dim);
      node(90, 250, "start", C.sub, 90, 232);
      node(250, 190, "a  −0.5", C.ink, 250, 174);
      node(250, 310, "b  −0.6", C.ink, 250, 334);
      node(450, 150, "aa  −3.5", C.sub, 450, 176);
      node(450, 225, "ab  −3.6", C.dim, 450, 247);
      node(450, 280, "ba  −3.6", C.dim, 450, 302);
      node(450, 350, "bb  −0.7", C.ink, 450, 374);
      var gG = S("g", { opacity: 0 }, g), gB = S("g", { opacity: 0 }, g);
      edge(456, 150, 664, 150, C.red, 3);
      S("circle", { cx: 670, cy: 150, r: 6, fill: C.red }, gG);
      TX(gG, 670, 132, "aaa  −6.5", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gG, 780, 180, "greedy:", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO });
      TX(gG, 780, 200, "argmax each step", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      edge(456, 350, 664, 350, C.teal, 3);
      S("circle", { cx: 670, cy: 350, r: 6, fill: C.teal }, gB);
      TX(gB, 670, 374, "bbb  −0.8", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gB, 780, 320, "beam (k=2):", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-family": MONO });
      TX(gB, 780, 340, "kept both alive", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "greedy: aaa (P = 0.0015)", c: C.red },
        { x: 480, label: "beam: bbb (P = 0.449)", c: C.teal },
        { x: 780, label: "probability ratio", c: C.orange }
      ]);
      cnt.set(["−6.5", "−0.8", "300×"]);
      return {
        update: function (t) {
          var p = ease(t);
          gEdges.setAttribute("opacity", clamp(p * 1.8, 0, 1));
          gG.setAttribute("opacity", clamp(p * 2 - 0.7, 0, 1));
          gB.setAttribute("opacity", clamp(p * 2 - 1.2, 0, 1));
        }
      };
    });
/* ---------- scene 2 — temperature: sharpen or flatten the same logits ---------- */
  step("Scene 2 — sampling starts from temperature. Divide the logits [2, 1, 0] by T, then softmax: T = 0.5 sharpens the favourite to 0.87, T = 2 flattens it to 0.51. Same model, different courage.",
    "Temperature does not change the ranking — only how strongly the top token wins.",
    function (g) {
      TX(g, 40, 128, "softmax(logits / T)  with  logits = [2, 1, 0]", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gBars = S("g", { opacity: 0 }, g);
      var temps = [
        { x: 200, name: "T = 0.5  (sharp)", p: [0.867, 0.117, 0.016] },
        { x: 480, name: "T = 1    (model)", p: [0.665, 0.245, 0.090] },
        { x: 760, name: "T = 2    (flat)", p: [0.507, 0.307, 0.186] }
      ];
      var toks = ["a", "b", "c"];
      var cols = [C.teal, C.blue, C.purple];
      var i, j;
      for (i = 0; i < temps.length; i++) {
        TX(gBars, temps[i].x, 392, temps[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
        for (j = 0; j < 3; j++) {
          var bx = temps[i].x - 66 + j * 48;
          var h = temps[i].p[j] * 240;
          S("rect", { x: bx, y: 370 - h, width: 40, height: h, rx: 4, fill: cols[j], opacity: 0.9 }, gBars);
          TX(gBars, bx + 20, 370 - h - 8, toks[j] + " " + temps[i].p[j].toFixed(2), { "font-size": 13, fill: cols[j], "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
        }
      }
      var cnt = makeCounters(g, [
        { x: 180, label: "P(a) at T = 0.5", c: C.teal },
        { x: 480, label: "P(a) at T = 1", c: C.blue },
        { x: 780, label: "P(a) at T = 2", c: C.purple }
      ]);
      cnt.set(["0.87", "0.67", "0.51"]);
      return {
        update: function (t) {
          var p = ease(t);
          gBars.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — top-k and top-p: cut the tail, renormalize ---------- */
  step("Scene 3 — before sampling, the tail gets cut. Top-k (k=2) keeps the two best tokens and renormalizes to 0.615 / 0.385. Top-p (p=0.80) keeps the smallest set covering 80% mass — three tokens here.",
    "Both keep the distribution sane: no 1-in-a-million token sneaking in and wrecking the sentence.",
    function (g) {
      TX(g, 40, 128, "raw probabilities:  0.40   0.25   0.15   0.10   0.06   0.04", { "font-size": 16, fill: C.ink, "font-weight": 700, "font-family": MONO });
      var gPan = S("g", { opacity: 0 }, g);
      function panel(x0, title, keep, keepCol, note1, note2) {
        TX(gPan, x0 + 190, 158, title, { "font-size": 15, fill: keepCol, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
        var raw = [0.40, 0.25, 0.15, 0.10, 0.06, 0.04];
        var s = 0, i;
        for (i = 0; i < keep; i++) s += raw[i];
        for (i = 0; i < 6; i++) {
          var bx = x0 + 20 + i * 60;
          var on = i < keep;
          var h = raw[i] * 480;
          S("rect", { x: bx, y: 340 - h, width: 44, height: h, rx: 4, fill: on ? keepCol : C.grey, opacity: on ? 0.95 : 0.55 }, gPan);
          TX(gPan, bx + 22, 340 - h - 8, raw[i].toFixed(2), { "font-size": 12, fill: on ? C.ink : C.dim, "text-anchor": "middle", "font-family": MONO });
          if (on) {
            var pn = (raw[i] / s);
            TX(gPan, bx + 22, 340 + 18, pn.toFixed(3), { "font-size": 12, fill: keepCol, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
          }
        }
        TX(gPan, x0 + 190, 372, note1, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(gPan, x0 + 190, 390, note2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 480, y1: 146, x2: 480, y2: 392, stroke: C.line, "stroke-width": 1.5 }, gPan);
      panel(60, "top-k  (k = 2)", 2, C.teal, "renormalized: 0.615 / 0.385", "4 junk tokens dropped");
      panel(540, "top-p  (p = 0.80)", 3, C.orange, "cumulative = 0.80 at 3rd token", "renormalized: 0.50 / 0.313 / 0.188");
      var cnt = makeCounters(g, [
        { x: 180, label: "top-k keeps", c: C.teal },
        { x: 480, label: "top-p keeps", c: C.orange },
        { x: 780, label: "tokens dropped (top-k)", c: C.red }
      ]);
      cnt.set(["2", "3", "4"]);
      return {
        update: function (t) {
          var p = ease(t);
          gPan.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });
/* ---------- scene 4 — which decoder for which job ---------- */
  step("Scene 4 — the trade-off in one line each. Greedy is deterministic and free, beam is safer but can drift toward safe, boring text, and sampling with temperature + top-p is what makes open-ended generation feel alive.",
    "Translations reward beams; open-ended chat rewards sampling; facts reward neither — they reward knowing what the model knows.",
    function (g) {
      TX(g, 40, 128, "pick your decoder", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gCards = S("g", { opacity: 0 }, g);
      var cards = [
        { x: 50,  col: C.blue,   name: "greedy",  ln1: "argmax, always the same", ln2: "translation, summarizing,", ln3: "reproducible facts" },
        { x: 345, col: C.teal,   name: "beam (k=2..8)", ln1: "keep k best prefixes", ln2: "search-like tasks;", ln3: "watch out: safe, bland text" },
        { x: 640, col: C.orange, name: "sampling", ln1: "temperature + top-k/p", ln2: "open-ended dialogue,", ln3: "stories, brainstorming" }
      ];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        S("rect", { x: c.x, y: 160, width: 270, height: 200, rx: 12, fill: C.bg, stroke: c.col, "stroke-width": 2 }, gCards);
        S("rect", { x: c.x, y: 160, width: 270, height: 8, rx: 4, fill: c.col }, gCards);
        TX(gCards, c.x + 135, 208, c.name, { "font-size": 19, fill: c.col, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
        TX(gCards, c.x + 135, 244, c.ln1, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(gCards, c.x + 135, 284, c.ln2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(gCards, c.x + 135, 306, c.ln3, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var cnt = makeCounters(g, [
        { x: 180, label: "deterministic", c: C.blue },
        { x: 480, label: "k paths at once", c: C.teal },
        { x: 780, label: "dice roll each step", c: C.orange }
      ]);
      cnt.set(["argmax", "top-B", "sample"]);
      return {
        update: function (t) {
          var p = ease(t);
          gCards.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Greedy, beam search & sampling", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One model, one probability cloud per step — three philosophies for turning it into words.", { "font-size": 17, fill: C.sub });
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