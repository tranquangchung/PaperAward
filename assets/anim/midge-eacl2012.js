/* Midge: Generating Image Descriptions From Computer Vision Detections (EACL 2012) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/midge-eacl2012.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — the noisy input triple ============ */
  step("Midge's input is a pile of scored detections, not a sentence (Figure 2).",
    "vision triple <objects+attributes, actions/poses, spatial relations> · values = detection scores",
    function (g) {
      TX(g, 40, 128, "One image, one vision dump (Figure 2)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [
        ["stuff   sky    .999   (id 1)", C.ink],
        ["        atts   clear:0.432  blue:0.945  grey:0.853", C.sub],
        ["stuff   road   .908   (id 2)", C.ink],
        ["        atts   wooden:0.722  clear:0.020", C.sub],
        ["object  bus    .307   (id 3)", C.ink],
        ["        atts   black:0.872  red:0.244", C.sub],
        ["preps   1-2: by   1-3: by   2-3: below", C.orange]
      ];
      var rowTx = [];
      for (var i = 0; i < rows.length; i++) {
        rowTx.push(TX(g, 40, 162 + i * 27, rows[i][0], {
          "font-size": 14, fill: rows[i][1], "font-family": "monospace", opacity: 0
        }));
      }
      S("line", { x1: 600, y1: 116, x2: 600, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 630, 128, "Midge's job", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var qs = ["which detections are real?", "in which order?", "which verbs & prepositions?"].map(function (s, k) {
        var y = 166 + k * 44;
        S("rect", { x: 630, y: y - 20, width: 290, height: 34, rx: 8, fill: C.line, opacity: 0.55 }, g);
        return TX(g, 645, y + 2, s, { "font-size": 15, fill: C.sub, opacity: 0 });
      });
      var job = TX(g, 630, 330, "one grammatical sentence out", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "scored detections" },
        { x: 480, c: C.orange, label: "attribute scores shown" },
        { x: 800, c: C.blue, label: "preposition pairs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rowTx.length; i++) {
            rowTx[i].setAttribute("opacity", clamp(e * 8 - i, 0, 1));
          }
          for (var k = 0; k < qs.length; k++) {
            qs[k].setAttribute("opacity", clamp(e * 4 - k - 1, 0, 1));
          }
          job.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
          ctr.set([String(Math.round(3 * ease(clamp(e * 2, 0, 1)))), String(Math.round(8 * ease(clamp(e * 2, 0, 1)))), String(Math.round(3 * ease(clamp(e * 2, 0, 1))))]);
        }
      };
    });

  /* ============ scene 2 — group and order the nouns ============ */
  step("Step 2 orders each noun group; the position model puts animate nouns first.",
    "greedy: place each noun at argmax p(p_i | n, h_a) · hypernyms from WordNet, counts from 700K Flickr captions",
    function (g) {
      TX(g, 40, 128, "Step 2: order the nouns  —  greedily maximize p(p_i | n, h_a)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      function chip(x, y, label, fill) {
        var grp = S("g", { transform: "translate(" + x + "," + y + ")" }, g);
        S("rect", { x: 0, y: 0, width: 118, height: 34, rx: 8, fill: fill, opacity: 0.85 }, grp);
        TX(grp, 59, 22, label, { "font-size": 15, fill: C.bg, "font-weight": 700, "text-anchor": "middle" });
        return grp;
      }
      var rowA = [["bottle", 60], ["table", 210], ["person", 360]], rowA2 = ["person", "bottle", "table"];
      var rowB = [["road", 60], ["sky", 210], ["cow", 360]], rowB2 = ["cow", "road", "sky"];
      var chipsA = [], chipsB = [];
      for (var i = 0; i < 3; i++) {
        chipsA.push(chip(rowA[i][1], 168, rowA[i][0], C.teal));
        chipsB.push(chip(rowB[i][1], 268, rowB[i][0], C.blue));
      }
      var arrowA = TX(g, 520, 192, "→", { "font-size": 26, fill: C.dim });
      var arrowB = TX(g, 520, 292, "→", { "font-size": 26, fill: C.dim });
      var outA = [], outB = [];
      for (var j = 0; j < 3; j++) {
        outA.push(chip(580 + j * 120, 168, rowA2[j], C.teal));
        outB.push(chip(580 + j * 120, 268, rowB2[j], C.blue));
        outA[j].setAttribute("opacity", 0); outB[j].setAttribute("opacity", 0);
      }
      TX(g, 60, 156, "unordered detections", { "font-size": 13, fill: C.dim });
      TX(g, 580, 148, "ordered: subject first", { "font-size": 14, fill: C.dim });
      TX(g, 40, 382, "person and cow lead: animate nouns name the scene first (Figure 8).", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "Flickr training captions" },
        { x: 480, c: C.orange, label: "Flickr sentences with ≤3 objects" },
        { x: 800, c: C.blue, label: "nouns per group (split above)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < 3; i++) {
            outA[i].setAttribute("opacity", e);
            outB[i].setAttribute("opacity", e);
          }
          arrowA.setAttribute("opacity", e); arrowB.setAttribute("opacity", e);
          ctr.set(["700K", "92%", "3"]);
        }
      };
    });

  /* ============ scene 3 — filter attributes ============ */
  step("Step 3 keeps ONE max-likelihood value per bootstrapped attribute class.",
    "attribute classes from adjective co-occurrence (Table 2) · each adjective keeps its top-1000 PMI-weighted nouns",
    function (g) {
      TX(g, 40, 128, "Attribute classes (Table 2)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var classes = [
        ["COLOR", "purple blue green red white …", C.teal],
        ["MATERIAL", "plastic wooden silver …", C.blue],
        ["SURFACE", "furry fluffy hard soft …", C.orange],
        ["QUALITY", "shiny rust dirty broken …", C.red]
      ];
      for (var i = 0; i < 4; i++) {
        TX(g, 40, 166 + i * 30, classes[i][0], { "font-size": 15, fill: classes[i][2], "font-weight": 700 });
        TX(g, 150, 166 + i * 30, classes[i][1], { "font-size": 15, fill: C.sub });
      }
      TX(g, 40, 300, "COLOR co-occurs with a second value <2% of the time", { "font-size": 14, fill: C.dim });
      TX(g, 40, 326, "so one value per attribute is the right default.", { "font-size": 14, fill: C.dim });
      S("line", { x1: 520, y1: 116, x2: 520, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 550, 128, "bus detections: max-likelihood value", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var barB = S("rect", { x: 550, y: 150, width: 300, height: 26, rx: 4, fill: C.ink, opacity: 0.9 }, g);
      var barR = S("rect", { x: 550, y: 186, width: 300, height: 26, rx: 4, fill: C.red, opacity: 0.9 }, g);
      var labB = TX(g, 550, 170, "black: 0.872", { "font-size": 15, fill: C.bg, "font-weight": 700 });
      var labR = TX(g, 648, 206, "red: 0.244", { "font-size": 15, fill: C.sub });
      var keep = TX(g, 550, 250, "keep → \"the bus in black\"", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 550, 292, "same rule for sky: blue:0.945 beats grey:0.853,", { "font-size": 14, fill: C.sub });
      TX(g, 550, 314, "clear:0.432 and white:0.501 for the COLOR slot.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "bootstrapped attribute classes" },
        { x: 480, c: C.orange, label: "PMI-weighted nouns per adjective" },
        { x: 800, c: C.red, label: "COLOR co-occurrence rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          barB.setAttribute("width", 300 * ease(clamp(e * 2, 0, 1)));
          barR.setAttribute("width", Math.max(6, 300 * 0.244 / 0.872 * ease(clamp(e * 2 - 0.3, 0, 1))));
          keep.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set(["4", "1000", "<2%"]);
        }
      };
    });

  /* ============ scene 4 — microplanning intersection ============ */
  step("Microplanning: intersect subject and object fragments (Figure 10).",
    "duck selects {above, on, by} · grass selects {on, by, over} · frames kept above α=0.01, count γ=3",
    function (g) {
      TX(g, 60, 128, "subject: duck", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(g, 620, 128, "object: grass", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      var prepL = ["above", "on", "by"], prepR = ["on", "by", "over"];
      function chip(x, y, s, col) {
        var grp = S("g", { transform: "translate(" + x + "," + y + ")" }, g);
        S("rect", { x: 0, y: 0, width: 86, height: 30, rx: 15, fill: "none", stroke: col, "stroke-width": 2 }, grp);
        TX(grp, 43, 20, s, { "font-size": 14, fill: col, "text-anchor": "middle" });
        return grp;
      }
      var L = [], R = [];
      for (var i = 0; i < 3; i++) {
        L.push(chip(60, 150 + i * 44, prepL[i], C.teal));
        R.push(chip(620, 150 + i * 44, prepR[i], C.blue));
      }
      TX(g, 330, 128, "intersection", { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var mid = [];
      for (var m = 0; m < 2; m++) {
        mid.push(chip(292, 150 + m * 44, ["on", "by"][m], C.orange));
      }
      var s1 = TX(g, 480, 300, "The duck on the grass", { "font-size": 18, fill: C.ink, "font-weight": 700, opacity: 0 });
      var s2 = TX(g, 480, 332, "The duck by the grass", { "font-size": 18, fill: C.ink, "font-weight": 700, opacity: 0 });
      var fn = TX(g, 480, 372, "longest-string step then prints one of them (step 7).", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "likelihood cutoff α" },
        { x: 480, c: C.blue, label: "observation cutoff γ" },
        { x: 800, c: C.orange, label: "full trees from duck × grass" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var keepL = prepL[i] !== "above";
            L[i].setAttribute("opacity", keepL ? 1 : 1 - ease(clamp(e * 2 - 0.5, 0, 1)));
            var keepR = prepR[i] !== "over";
            R[i].setAttribute("opacity", keepR ? 1 : 1 - ease(clamp(e * 2 - 0.5, 0, 1)));
          }
          for (var m = 0; m < 2; m++) mid[m].setAttribute("opacity", ease(clamp(e * 2 - 0.6, 0, 1)));
          s1.setAttribute("opacity", ease(clamp(e * 3 - 1.4, 0, 1)));
          s2.setAttribute("opacity", ease(clamp(e * 3 - 1.8, 0, 1)));
          fn.setAttribute("opacity", ease(clamp(e * 3 - 2.2, 0, 1)));
          ctr.set(["0.01", "3", "2"]);
        }
      };
    });

  /* ============ scene 5 — headline human evaluation ============ */
  step("Headline: on 840 PASCAL images, humans rate Midge a median 3 of 5 (Table 4).",
    "Medians per dimension · Wilcoxon signed-rank: Midge > Kulkarni p<.01 · Midge > Yang p<.001 · humans > all p<.001",
    function (g) {
      legend(g, [
        { c: C.ink, label: "Human" }, { c: C.teal, label: "Midge" },
        { c: C.blue, label: "Kulkarni 2011" }, { c: C.red, label: "Yang 2011" }
      ], 126, 40);
      TX(g, 40, 162, "Medians (5-point Likert): Human 4 · Midge 3 · Kulkarni 3 · Yang 3, except 2 on the middle three dimensions.", { "font-size": 15, fill: C.sub });
      var dims = ["Grammaticality", "Main aspects", "Correctness", "Word order", "Humanlikeness"];
      var meds = [[4, 3, 3, 3], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3]];
      var cols = [C.ink, C.teal, C.blue, C.red];
      var bars = [], vls = [];
      for (var d = 0; d < 5; d++) {
        var cx = 120 + d * 180;
        for (var s = 0; s < 4; s++) {
          var h = meds[d][s] * 40;
          bars.push(S("rect", {
            x: cx - 72 + s * 38, y: 380 - h, width: 30, height: h, rx: 3,
            fill: cols[s], opacity: 0.9
          }, g));
          vls.push(TX(g, cx - 57 + s * 38, 380 - h - 6, String(meds[d][s]), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        TX(g, cx, 400, dims[d], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 40, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var gr = Math.floor(i / 4), st = clamp(e * 6 - gr, 0, 1);
            var h = parseFloat(bars[i].getAttribute("height"));
            bars[i].setAttribute("height", h * st);
            bars[i].setAttribute("y", 380 - h * st);
            vls[i].setAttribute("opacity", st > 0.9 ? 1 : 0);
          }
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
    TX(svg, 40, 54, "Midge: detections in, sentences out", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mitchell et al., EACL 2012 · ACL 2022 Test-of-Time — image descriptions from vision detections",
      { "font-size": 16, fill: C.sub });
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