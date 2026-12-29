/* Conceptual Captions: A Cleaned, Hypernymed, Image Alt-text Dataset (ACL 2018)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/conceptual-captions-acl2018.js"></script>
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

  /* rounded chip with centered label; returns group for opacity control */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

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
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — the funnel: billions in, 3.3M out ============ */
  step("Billions of web image-alt-text pairs enter the pipeline; four filters keep only ~0.2% - 3.3 million training captions come out.",
    "Conceptual Captions: 3,318,333 train / 28,355 valid / 22,530 test.",
    function (g) {
      heading(g, "A funnel with taste");
      var stages = [
        { name: "web image + alt-text pairs", pct: "100%", col: C.sub, note: "billions of candidates" },
        { name: "1  image filters  (JPEG, >400px, AR<=2)", pct: "~35%", col: C.blue, note: "65% discarded here" },
        { name: "2  text filters  (grammar, vocabulary, boilerplate)", pct: "~3%", col: C.orange, note: "fluent English only" },
        { name: "3  image-text consistency  (Vision labels vs tokens)", pct: "~1.2%", col: C.red, note: "~60% more discarded" },
        { name: "4  hypernymization  (entities -> generic hypernyms)", pct: "0.2%", col: C.teal, note: "3.3M captions survive" }
      ];
      var bars = [];
      var y0 = 160;
      for (var i = 0; i < stages.length; i++) {
        var st = stages[i];
        var wFull = 620, ww = wFull * (0.18 + 0.82 * Math.pow(1 - i / 5, 1.6));
        var yy = y0 + i * 62;
        var grp = S("g", null, g);
        TX(grp, 170, yy + 14, st.name, { "font-size": 15, fill: C.ink });
        var track = S("rect", { x: 170, y: yy + 22, width: wFull, height: 16, rx: 8, fill: C.line }, grp);
        var fill = S("rect", { x: 170, y: yy + 22, width: 0, height: 16, rx: 8, fill: st.col }, grp);
        var pv = TX(grp, 810, yy + 36, st.pct, { "font-size": 17, "font-weight": 800, fill: st.col });
        var nt = TX(grp, 170, yy + 56, st.note, { "font-size": 12, fill: C.dim });
        bars.push({ fill: fill, maxW: wFull, frac: 1 - i * 0.24, grp: grp, pv: pv, nt: nt });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var tt = seg(t, i * 0.16, i * 0.16 + 0.3);
            b.fill.setAttribute("width", Math.max(2, b.maxW * b.frac * tt));
            b.pv.setAttribute("opacity", tt > 0.5 ? 1 : 0);
            b.nt.setAttribute("opacity", tt > 0.7 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 2 — worked example: hypernymization ============ */
  step("One pair, end to end: 'Harrison Ford arriving at the premiere of Indiana Jones' becomes 'an actor arriving at a premiere' - generic, fluent, transferable.",
    "Named entities are mapped to knowledge-graph hypernyms; dates, places and modifiers are stripped.",
    function (g) {
      heading(g, "From a tabloid line to a training caption");
      /* top: raw alt-text with entity highlighted */
      var top = S("g", null, g);
      TX(top, 480, 160, "raw alt-text", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var raw = TX(top, 480, 195, "Harrison Ford arriving at the premiere of Indiana Jones",
        { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": "600" });
      var box1 = S("rect", { x: 190, y: 138, width: 580, height: 76, rx: 12, fill: "none",
        stroke: C.line, "stroke-width": 1.5 }, top);
      var ent = S("rect", { x: 258, y: 176, width: 158, height: 28, rx: 6, fill: C.red, opacity: 0 }, top);
      var entTx = TX(top, 480, 240, "named entities -> knowledge-graph hypernyms",
        { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      entTx.setAttribute("opacity", 0);
      /* arrow */
      var arr = S("path", { d: "M480 270 L480 310 M468 298 L480 312 L492 298", stroke: C.dim,
        "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, g);
      /* bottom: cleaned caption */
      var bot = S("g", null, g);
      TX(bot, 480, 350, "Conceptual caption", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var clean = TX(bot, 480, 385, "an actor arriving at a premiere",
        { "font-size": 21, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var box2 = S("rect", { x: 250, y: 328, width: 460, height: 76, rx: 12, fill: "none",
        stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, bot);
      var why = TX(bot, 480, 435, "no identity to memorize - the pattern transfers to every 'someone at an event' photo",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      why.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e1 = seg(t, 0.15, 0.4);
          ent.setAttribute("opacity", e1 * 0.25);
          entTx.setAttribute("opacity", e1);
          var e2 = seg(t, 0.5, 0.75);
          clean.setAttribute("opacity", e2);
          box2.setAttribute("opacity", e2);
          why.setAttribute("opacity", seg(t, 0.75, 0.95));
          arr.setAttribute("opacity", seg(t, 0.45, 0.6));
        }
      };
    });

  /* ============ scene 3 — cross-modal consistency ============ */
  step("The cleverest filter: label the image with Cloud Vision, then check the caption shares at least one stemmed word with those labels - no overlap, no pair.",
    "~60% of survivors are discarded because their words describe a different picture (logos, ads, thumbnails).",
    function (g) {
      heading(g, "Do the words match the pixels?");
      function row(y, imgLabels, caption, ok, verdict) {
        var grp = S("g", null, g);
        TX(grp, 60, y, "image labels", { "font-size": 13, fill: C.dim });
        for (var i = 0; i < imgLabels.length; i++)
          chip(grp, 150 + i * 130, y + 30, 120, 30, imgLabels[i], C.blue, 13);
        TX(grp, 60, y + 84, "caption tokens", { "font-size": 13, fill: C.dim });
        var toks = caption.split(" ");
        for (var j = 0; j < toks.length; j++) {
          var hit = false;
          for (var k = 0; k < imgLabels.length; k++)
            if (imgLabels[k].indexOf(toks[j]) >= 0) hit = true;
          chip(grp, 170 + j * 118, y + 114, 108, 30, toks[j], hit ? C.teal : C.orange, 13);
        }
        var mark = TX(grp, 890, y + 70, ok ? "KEEP" : "DROP",
          { "font-size": 20, "font-weight": 800, fill: ok ? C.teal : C.red, "text-anchor": "middle" });
        return { grp: grp, mark: mark };
      }
      var r1 = row(160, ["man", "outdoor", "grass"], "a man on the grass", true);
      var r2 = row(330, ["logo", "company"], "buy tickets now", false);
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.4), b = seg(t, 0.45, 0.8);
          r1.grp.setAttribute("opacity", a);
          r2.grp.setAttribute("opacity", b);
          r1.mark.setAttribute("opacity", seg(t, 0.35, 0.5));
          r2.mark.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    });

  /* ============ scene 4 — the captioner ============ */
  step("Training is a standard encoder-decoder: a CNN turns the image into an 8x8 grid, and a T2T transformer with self- and cross-attention writes one word at a time.",
    "RNN and transformer decoders both work; the transformer wins on the Conceptual test set.",
    function (g) {
      heading(g, "CNN eyes, transformer pen");
      /* image box -> grid */
      var img = S("g", null, g);
      S("rect", { x: 60, y: 180, width: 110, height: 110, rx: 8, fill: C.line, stroke: C.blue, "stroke-width": 2 }, img);
      TX(img, 115, 240, "image", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var dots = [];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++)
        dots.push(S("circle", { cx: 250 + c * 26, cy: 200 + r * 26, r: 5, fill: C.blue, opacity: 0 }, g));
      TX(g, 289, 340, "8x8 CNN grid", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* encoder + decoder boxes */
      var enc = chip(g, 470, 235, 120, 44, "encoder", C.teal, 16);
      var dec = chip(g, 660, 235, 150, 44, "T2T decoder", C.orange, 16);
      S("path", { d: "M532 235 L580 235 M570 227 L582 235 L570 243", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      /* generated words */
      var words = ["a", "man", "walking", "on", "the", "beach"];
      var chips2 = [];
      for (var i = 0; i < words.length; i++)
        chips2.push(chip(g, 560 + (i % 6) * 62, 330, 56, 30, words[i], C.ink, 14));
      TX(g, 700, 375, "caption, one token per step", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++)
            dots[i].setAttribute("opacity", seg(t, 0.05 + i * 0.012, 0.2 + i * 0.012));
          var e = seg(t, 0.35, 0.55);
          enc.setAttribute("opacity", e);
          var d = seg(t, 0.5, 0.68);
          dec.setAttribute("opacity", d);
          for (var j = 0; j < chips2.length; j++)
            chips2[j].setAttribute("opacity", seg(t, 0.62 + j * 0.06, 0.74 + j * 0.06));
        }
      };
    });

  /* ============ scene 5 — the metric twist ============ */
  step("The twist: humans rate Conceptual-caption models far better (0.506 vs 0.362 GOOD), yet COCO-trained models score higher on Flickr CIDEr - the benchmark rewards a different dataset's vocabulary.",
    "Human 2+ on Flickr 1K: Conceptual 0.506 > COCO 0.362.  Flickr CIDEr: COCO 0.359 > Conceptual 0.227.  Trust the metric you choose.",
    function (g) {
      heading(g, "Humans and CIDEr disagree");
      function group(x, title, unit, rows, colA, colB) {
        var grp = S("g", null, g);
        TX(grp, x + 150, 168, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + 150, 190, unit, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        var bars = [];
        for (var i = 0; i < rows.length; i++) {
          var yy = 230 + i * 90;
          TX(grp, x, yy + 14, rows[i].lab, { "font-size": 14, fill: C.sub });
          var b = hbar(grp, x, yy + 24, 300, 20, i === 0 ? colA : colB, "", rows[i].val);
          bars.push(b);
        }
        return { grp: grp, bars: bars };
      }
      var G1 = group(60, "Human 2+ GOOD (Flickr 1K)", "higher = better captions", [
        { lab: "trained on Conceptual", val: "0.506" },
        { lab: "trained on COCO", val: "0.362" }
      ], C.teal, C.dim);
      var G2 = group(540, "CIDEr (Flickr test, auto)", "higher = better captions", [
        { lab: "trained on Conceptual", val: "0.227" },
        { lab: "trained on COCO", val: "0.359" }
      ], C.dim, C.red);
      var flip = TX(g, 480, 460, "Same models, opposite winners - COCO-tuned models mimic Flickr's own captions",
        { "font-size": 15, "font-weight": 600, fill: C.orange, "text-anchor": "middle" });
      flip.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.45), b = seg(t, 0.4, 0.8);
          G1.bars[0].set(0.506 / 0.6 * a, a > 0.6);
          G1.bars[1].set(0.362 / 0.6 * a, a > 0.6);
          G2.bars[0].set(0.227 / 0.4 * b, b > 0.6);
          G2.bars[1].set(0.359 / 0.4 * b, b > 0.6);
          flip.setAttribute("opacity", seg(t, 0.8, 0.95));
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
    TX(svg, 40, 54, "Conceptual Captions: the cleaning funnel", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sharma et al., ACL 2018 - 3.3M web image-alt-text pairs cleaned, filtered and hypernymed for captioning.",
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