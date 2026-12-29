/* assets/anim/dep-embeddings-acl2014.js - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/edm-neurips2022.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/edm-neurips2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  /* ================= scene 1 — the linear window ================= */
  step(
    "Linear contexts: a window of k tokens around the target. For 'discovers' in 'Australian scientist discovers star with telescope', window 2 admits Australian, scientist, star and with, never reaches telescope, and carries no labels at all.",
    "BOW2 contexts of 'discovers': Australian, scientist, star, with - telescope out of reach, one accidental",
    function (g) {
      var words = ["Australian", "scientist", "discovers", "star", "with", "telescope"];
      var xs = [120, 265, 420, 560, 660, 770], i;
      for (i = 0; i < 6; i++) TX(g, xs[i], 178, words[i], { "font-size": 18, "text-anchor": "middle", fill: C.ink });
      var win = S("rect", { x: 208, y: 146, width: 410, height: 52, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 2, rx: 8 }, g);
      TX(g, 413, 132, "window k = 2", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
      var chips = [];
      function chip(x, label, col) {
        var w = label.length * 9 + 26;
        var r = S("rect", { x: x - w / 2, y: 240, width: w, height: 34, fill: "none", stroke: col, "stroke-width": 2, rx: 17 }, g);
        var t = TX(g, x, 263, label, { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        chips.push([r, t]);
        return [r, t];
      }
      chip(120, "Australian", C.orange);
      chip(265, "scientist", C.teal);
      chip(405, "star", C.teal);
      chip(545, "with", C.teal);
      TX(g, 120, 296, "accidental", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      var tel = TX(g, 770, 263, "telescope", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 770, 296, "out of reach", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      TX(g, 80, 350, "contexts are untyped: 'discovers' becomes a context of both star and scientist,", { "font-size": 15, fill: C.sub });
      TX(g, 80, 374, "so stars and scientists drift together with no signal about which relation holds.", { "font-size": 15, fill: C.sub });
      TX(g, 80, 408, "window 5 widens topicality; window 2 focuses but still misses distant dependents.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          win.setAttribute("opacity", clamp(t * 3, 0, 1));
          for (var i = 0; i < chips.length; i++) {
            var o = clamp(t * 3 - 0.5 - i * 0.4, 0, 1);
            chips[i][0].setAttribute("opacity", o); chips[i][1].setAttribute("opacity", o);
          }
          tel.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1) * 0.9 + 0.1);
        }
      };
    });

  /* ================= scene 2 — typed dependency arcs ================= */
  step(
    "The dependency parse types every relation as head-to-modifier arcs: amod, nsubj, dobj, prep, pobj. Context can now be read off the tree instead of the tape - and it reaches far words.",
    "arcs amod, nsubj, dobj, prep, pobj: every context now carries its relation label",
    function (g) {
      var words = ["Australian", "scientist", "discovers", "star", "with", "telescope"];
      var xs = [120, 265, 420, 560, 660, 770], i;
      for (i = 0; i < 6; i++) TX(g, xs[i], 250, words[i], { "font-size": 18, "text-anchor": "middle", fill: C.ink });
      var arcs = [];
      function arc(x1, x2, peak, label, col, dash) {
        var p = S("path", {
          d: "M " + x1 + " 228 Q " + ((x1 + x2) / 2) + " " + peak + " " + x2 + " 228",
          fill: "none", stroke: col, "stroke-width": 2
        }, g);
        if (dash) p.setAttribute("stroke-dasharray", dash);
        var ang = 0; /* label sits above arc midpoint */
        TX(g, (x1 + x2) / 2, peak + 16, label, { "font-size": 13, "text-anchor": "middle", fill: col });
        arcs.push(p);
      }
      arc(265, 120, 168, "amod", C.gray);
      arc(420, 265, 152, "nsubj", C.gray);
      arc(420, 560, 132, "dobj", C.teal);
      arc(560, 660, 176, "prep", C.dim, "4 4");
      arc(660, 770, 172, "pobj", C.dim, "4 4");
      TX(g, 80, 330, "each arc says how the words relate, not merely that they co-occurred:", { "font-size": 15, fill: C.sub });
      TX(g, 80, 354, "a scientist is the subject of discovery, a star its object.", { "font-size": 15, fill: C.sub });
      TX(g, 80, 400, "fast transition-based parsing (Goldberg & Nivre 2012) makes this affordable on full Wikipedia.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < arcs.length; i++) arcs[i].setAttribute("opacity", clamp(t * 2.4 - i * 0.35, 0, 1));
        }
      };
    });

  /* ================= scene 3 — collapse + typed contexts ================= */
  step(
    "Preposition chains collapse into single arcs, so telescope joins discovers's context as prep_with. Every context is now a (word, label) pair, and heads see the inverse relation.",
    "collapse: discovers-prep_with-telescope; contexts are typed pairs like star/dobj, discovers/dobj-inv",
    function (g) {
      var words = ["Australian", "scientist", "discovers", "star", "telescope"];
      var xs = [130, 280, 440, 580, 730], i;
      for (i = 0; i < 5; i++) TX(g, xs[i], 185, words[i], { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      S("path", { d: "M 280 170 Q 205 143 130 170", fill: "none", stroke: C.gray, "stroke-width": 2 }, g);
      TX(g, 205, 139, "amod", { "font-size": 12, "text-anchor": "middle", fill: C.gray });
      S("path", { d: "M 440 170 Q 360 133 280 170", fill: "none", stroke: C.gray, "stroke-width": 2 }, g);
      TX(g, 360, 129, "nsubj", { "font-size": 12, "text-anchor": "middle", fill: C.gray });
      S("path", { d: "M 440 170 Q 510 137 580 170", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 510, 133, "dobj", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
      var coll = S("path", { d: "M 440 170 Q 585 118 730 170", fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
      TX(g, 585, 114, "prep_with", { "font-size": 13, "text-anchor": "middle", fill: C.purple });
      TX(g, 90, 230, "WORD", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 260, 230, "CONTEXTS", { "font-size": 14, "font-weight": 700, fill: C.sub });
      S("line", { x1: 80, y1: 239, x2: 880, y2: 239, stroke: C.line, "stroke-width": 1 }, g);
      var rows = [
        ["australian", "scientist/amod-inv"],
        ["scientist", "australian/amod, discovers/nsubj-inv"],
        ["discovers", "scientist/nsubj, star/dobj, telescope/prep_with"],
        ["star", "discovers/dobj-inv"],
        ["telescope", "discovers/prep_with-inv"]
      ];
      var rts = [];
      for (i = 0; i < rows.length; i++) {
        rts.push(TX(g, 90, 265 + i * 29, rows[i][0], { "font-size": 15, fill: C.ink }));
        rts.push(TX(g, 260, 265 + i * 29, rows[i][1], { "font-size": 15, fill: C.sub }));
      }
      TX(g, 80, 420, "the instrument telescope, once out of window reach, is now a first-class context of the verb.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          coll.setAttribute("opacity", clamp(t * 2, 0, 1));
          for (var i = 0; i < rts.length; i++) rts[i].setAttribute("opacity", clamp(t * 2.2 - 0.4 - Math.floor(i / 2) * 0.25, 0, 1));
        }
      };
    });

  /* ================= scene 4 — SGNS does not care what a context is ================= */
  step(
    "Nothing in the negative-sampling objective cares what a context is: pull observed pairs together, push n = 15 negatives sampled from unigram to the 3/4 power, online stochastic gradients.",
    "SGNS unchanged: pull pairs, push n=15 negatives ~ unigram^3/4; 175k words, 900k+ contexts, d=300",
    function (g) {
      dot(g, 170, 170, 10, C.teal);
      TX(g, 195, 176, "w  =  discovers", { "font-size": 17, fill: C.ink });
      dot(g, 170, 290, 10, C.teal);
      TX(g, 195, 296, "c  =  star/dobj", { "font-size": 17, fill: C.ink });
      arrow(g, 170, 184, 170, 276, C.teal);
      TX(g, 190, 238, "v_w . v_c", { "font-size": 16, fill: C.teal });
      TX(g, 330, 238, "sigma(v_c . v_w) = p(pair is real)", { "font-size": 16, fill: C.sub });
      var neg = [];
      for (var i = 0; i < 3; i++) {
        var y = 150 + i * 60;
        neg.push(dot(g, 735, y, 8, C.red));
        arrow(g, 640, y, 705, y, C.red);
        TX(g, 755, y + 5, i === 0 ? "negative #1 .. #15" : "", { "font-size": 14, fill: C.red });
      }
      TX(g, 600, 320, "sampled from unigram(c) raised to 3/4", { "font-size": 14, fill: C.dim });
      TX(g, 80, 420, "English Wikipedia, lowercased, min freq 100  ->  ~175,000 words and 900,000+ typed contexts;", { "font-size": 15, fill: C.sub });
      TX(g, 80, 444, "results at d = 300 (600 shows the same trends). word2vec modified to accept any contexts.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < neg.length; i++) neg[i].setAttribute("opacity", clamp(t * 3 - 0.6 - i * 0.4, 0, 1));
        }
      };
    });

  /* ================= scene 5 — neighborhoods change kind ================= */
  step(
    "The geometry shifts with the contexts: window-trained neighbors share topics and parts (cities inside Florida); dependency-trained neighbors share roles and types (other US states).",
    "florida -> BOW5: gainesville, fla, jacksonville, tampa | DEPS: texas, louisiana, georgia, california",
    function (g) {
      TX(g, 480, 128, "target:  florida", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(g, 250, 168, "BOW5 (window words)", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      TX(g, 710, 168, "DEPS (dependency contexts)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      S("line", { x1: 480, y1: 150, x2: 480, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
      var left = ["gainesville", "fla", "jacksonville", "tampa", "lauderdale"];
      var right = ["texas", "louisiana", "georgia", "california", "carolina"];
      var ls = [], rs = [], i;
      for (i = 0; i < 5; i++) {
        ls.push(TX(g, 250, 200 + i * 32, left[i], { "font-size": 16, "text-anchor": "middle", fill: C.blue }));
        rs.push(TX(g, 710, 200 + i * 32, right[i], { "font-size": 16, "text-anchor": "middle", fill: C.teal }));
      }
      TX(g, 80, 392, "BOW neighbors are meronyms - parts of the whole (Floridian places).", { "font-size": 15, fill: C.sub });
      TX(g, 80, 416, "DEPS neighbors are co-hyponyms - siblings under one superordinate (US states).", { "font-size": 15, fill: C.sub });
      TX(g, 80, 448, "same shift for hogwarts: Harry-Potter domain words vs famous schools (Table 1).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            ls[i].setAttribute("opacity", clamp(t * 2.5 - i * 0.3, 0, 1));
            rs[i].setAttribute("opacity", clamp(t * 2.5 - 0.6 - i * 0.3, 0, 1));
          }
        }
      };
    });

  /* ================= scene 6 — headline: the ranking curves ================= */
  step(
    "Headline: ranking 'similar' pairs above 'related' ones by cosine similarity, the DEPS recall-precision curve sits above BOW2 above BOW5 - on WordSim353 and on the Chiarello et al. dataset.",
    "Figure 2a: DEPS > BOW2 > BOW5 ranking functional similarity; Table 2: contexts are conj/appos/nn/amod",
    function (g) {
      S("line", { x1: 90, y1: 400, x2: 440, y2: 400, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 120, x2: 90, y2: 400, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 285, 420, "recall", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 98, 110, "precision", { "font-size": 12, fill: C.dim });
      var c5 = S("polyline", { points: "90,132 200,132 200,180 230,180 230,230 270,230 270,280 310,280 310,330 360,330 360,372 440,382", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var c2 = S("polyline", { points: "90,132 250,132 250,170 280,170 280,220 310,220 310,270 350,270 350,320 390,320 390,360 440,368", fill: "none", stroke: "#3aa76d", "stroke-width": 2.5 }, g);
      var cd = S("polyline", { points: "90,132 330,132 330,152 360,152 360,200 390,200 390,262 415,262 415,330 440,340", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 470, 160, "Deps  (DEPS)", { "font-size": 15, fill: C.red });
      TX(g, 470, 186, "K=2  (BOW2)", { "font-size": 15, fill: "#3aa76d" });
      TX(g, 470, 212, "K=5  (BOW5)", { "font-size": 15, fill: C.blue });
      TX(g, 470, 258, "WordSim353: rank 'similar' above 'related';", { "font-size": 14, fill: C.sub });
      TX(g, 470, 280, "DEPS above BOW2 above BOW5 (Figure 2a),", { "font-size": 14, fill: C.sub });
      TX(g, 470, 302, "same trend on Chiarello et al. (Figure 2b).", { "font-size": 14, fill: C.sub });
      TX(g, 470, 344, "Introspection (Table 2): the contexts a word", { "font-size": 14, fill: C.sub });
      TX(g, 470, 366, "activates most are conj / appos / nn / amod -", { "font-size": 14, fill: C.sub });
      TX(g, 470, 388, "never verb subjects or objects.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "words in vocab" },
        { x: 400, c: C.teal, label: "typed contexts" },
        { x: 630, c: C.orange, label: "dims" },
        { x: 850, c: C.purple, label: "negatives / word" }
      ]);
      return {
        update: function (t) {
          c5.setAttribute("opacity", clamp(t * 3, 0, 1));
          c2.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          cd.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          ctr.set([
            t > 0.25 ? "175k" : "-",
            t > 0.45 ? "900k+" : "-",
            t > 0.65 ? "300" : "-",
            t > 0.85 ? "15" : "-"
          ]);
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
    TX(svg, 40, 54, "DEPENDENCY-BASED WORD EMBEDDINGS: NOT JUST WORDS NEARBY", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Levy & Goldberg (ACL 2014): typed dependency arcs replace the window - similarity turns functional", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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