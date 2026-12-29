/* Vision-language models — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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



  /* ============ scene 1 — one shared space ============ */
  step("After training on image-caption pairs, photos and sentences become points in one space: matched pairs sit close.",
    "one space, two kinds of points — distance is meaning",
    function (g) {
      TX(g, 40, 118, "Every image and every sentence becomes one point in the same vector space.", { "font-size": 16 });
      var sp = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 150, width: 420, height: 210, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, sp);
      var pts = [
        { x: 170, y: 300, lab: "dog photo", col: C.teal, sq: true, lx: 104, ly: 330 },
        { x: 205, y: 272, lab: "\"a photo of a dog\"", col: C.teal, sq: false },
        { x: 360, y: 310, lab: "cat photo", col: C.purple, sq: true },
        { x: 398, y: 284, lab: "\"a photo of a cat\"", col: C.purple, sq: false }
      ];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (p.sq) S("rect", { x: p.x - 8, y: p.y - 8, width: 16, height: 16, rx: 4, fill: p.col, "fill-opacity": 0.85 }, sp);
        else S("circle", { cx: p.x, cy: p.y, r: 8, fill: p.col, "fill-opacity": 0.85 }, sp);
        TX(sp, p.lx || p.x + 14, p.ly || p.y + 4, p.lab, { "font-size": 12.5, fill: C.sub });
      }
      S("line", { x1: 178, y1: 292, x2: 199, y2: 280, stroke: C.teal, "stroke-width": 2 }, sp);
      TX(sp, 148, 252, "0.82 close", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      S("line", { x1: 180, y1: 302, x2: 388, y2: 288, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, sp);
      TX(sp, 248, 332, "0.21 far", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 170, width: 16, height: 16, rx: 4, fill: C.teal }, lg);
      TX(lg, 586, 183, "photo (image encoder)", { "font-size": 13, fill: C.sub });
      S("circle", { cx: 568, cy: 212, r: 8, fill: C.purple }, lg);
      TX(lg, 586, 217, "sentence (text encoder)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 560, y1: 244, x2: 576, y2: 244, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, lg);
      TX(lg, 586, 249, "mismatch: pushed apart", { "font-size": 13, fill: C.sub });
      TX(lg, 560, 292, "same axes for both kinds:", { "font-size": 13, fill: C.dim });
      TX(lg, 560, 314, "cosine = meaning", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var note = TX(g, 40, 372, "Matched pairs pull together and mismatches push apart — that is the whole training signal.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "cos(matched pair)", c: C.teal, x: 260 },
        { label: "cos(mismatched pair)", c: C.red, x: 500 },
        { label: "shared spaces", c: C.grey, x: 740 }
      ]);
      cnt.set(["0.82", "0.21", "1"]);
      return {
        update: function (t) {
          sp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          lg.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — the similarity matrix ============ */
  step("Batch of 2 images x 2 captions: similarities form a matrix; cross-entropy makes the diagonal win in both directions.",
    "the diagonal is the answer",
    function (g) {
      TX(g, 40, 118, "Each batch: an N x N similarity matrix; the matched pairs are the diagonal.", { "font-size": 16 });
      var mx = S("g", { opacity: 0 }, g);
      var vals = [[0.82, 0.21], [0.25, 0.79]];
      for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
        var diag = r === c;
        S("rect", { x: 150 + c * 96, y: 170 + r * 70, width: 92, height: 66, rx: 8, fill: diag ? "#123f33" : "#141b22", stroke: diag ? C.teal : C.line, "stroke-width": diag ? 2 : 1.5 }, mx);
        TX(mx, 196 + c * 96, 212 + r * 70, vals[r][c].toFixed(2), { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: diag ? C.teal : C.sub });
      }
      TX(mx, 138, 208, "dog photo", { "font-size": 13, "text-anchor": "end", fill: C.sub });
      TX(mx, 138, 278, "cat photo", { "font-size": 13, "text-anchor": "end", fill: C.sub });
      TX(mx, 196, 160, "cap: dog", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(mx, 292, 160, "cap: cat", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var sb = S("g", { opacity: 0 }, g);
      TX(sb, 470, 172, "dog photo, softmax over captions (τ = 0.5):", { "font-size": 14, fill: C.sub });
      S("rect", { x: 470, y: 186, width: 232, height: 20, rx: 5, fill: C.teal, "fill-opacity": 0.85 }, sb);
      TX(sb, 712, 201, "0.77 cap: dog", { "font-size": 13, "font-weight": 700, fill: C.teal });
      S("rect", { x: 470, y: 212, width: 68, height: 20, rx: 5, fill: C.grey }, sb);
      TX(sb, 548, 227, "0.23 cap: cat", { "font-size": 13, fill: C.sub });
      TX(sb, 470, 262, "cat photo, softmax over captions:", { "font-size": 14, fill: C.sub });
      S("rect", { x: 470, y: 276, width: 224, height: 20, rx: 5, fill: C.teal, "fill-opacity": 0.85 }, sb);
      TX(sb, 704, 291, "0.75 cap: cat", { "font-size": 13, "font-weight": 700, fill: C.teal });
      S("rect", { x: 470, y: 302, width: 75, height: 20, rx: 5, fill: C.grey }, sb);
      TX(sb, 555, 317, "0.25 cap: dog", { "font-size": 13, fill: C.sub });
      TX(sb, 470, 352, "loss = 0.28: push the diagonal up", { "font-size": 15, "font-weight": 800, fill: C.orange });
      var note = TX(g, 40, 388, "Cross-entropy over the row (and over the column) is the contrastive loss — every mismatch is a negative.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "p(correct caption)", c: C.teal, x: 260 },
        { label: "p(wrong caption)", c: C.grey, x: 500 },
        { label: "loss", c: C.orange, x: 740 }
      ]);
      cnt.set(["0.77", "0.23", "0.28"]);
      return {
        update: function (t) {
          mx.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          sb.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — zero-shot retrieval ============ */
  step("A bird photo no training ever saw: score it against three caption templates and pick the closest.",
    "classification as nearest-caption retrieval",
    function (g) {
      TX(g, 40, 118, "Zero-shot: the image is matched against every class name inside a prompt template.", { "font-size": 16 });
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 170, width: 150, height: 100, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, q);
      S("path", { d: "M 110 228 Q 130 202 150 220 Q 165 206 178 216", fill: "none", stroke: C.blue, "stroke-width": 3 }, q);
      S("circle", { cx: 176, cy: 214, r: 3, fill: C.blue }, q);
      TX(q, 145, 254, "new photo", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(q, 70, 296, "never seen in training", { "font-size": 12.5, fill: C.dim });
      var rows = [
        { lab: "\"a photo of a dog\"", v: 0.18, col: C.grey },
        { lab: "\"a photo of a cat\"", v: 0.22, col: C.grey },
        { lab: "\"a photo of a bird\"", v: 0.66, col: C.teal }
      ];
      var bs = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 3; i++) {
        var y = 180 + i * 52;
        TX(bs, 300, y + 16, rows[i].lab, { "font-size": 13.5, fill: C.sub });
        S("rect", { x: 480, y: y, width: rows[i].v * 420, height: 22, rx: 5, fill: rows[i].col, "fill-opacity": 0.8 }, bs);
        TX(bs, 490 + rows[i].v * 420, y + 16, rows[i].v.toFixed(2), { "font-size": 14, "font-weight": 700, fill: i === 2 ? C.teal : C.sub });
      }
      TX(bs, 300, 352, "softmax → 0.56 bird, 0.23 cat, 0.21 dog", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var note = TX(g, 40, 388, "The template matters: the class word inside a full sentence is what the text encoder aligns with.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "best cosine", c: C.teal, x: 260 },
        { label: "softmax probability", c: C.teal, x: 500 },
        { label: "predicted class", c: C.blue, x: 740 }
      ]);
      cnt.set(["0.66", "0.56", "bird"]);
      return {
        update: function (t) {
          q.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          bs.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — LLaVA: pictures become tokens ============ */
  step("LLaVA projects image-encoder outputs into the language model's token space and trains on image-plus-question-answer examples.",
    "pixels become tokens the LLM already speaks",
    function (g) {
      TX(g, 40, 118, "LLaVA: a projector rewrites image features into fake tokens the LLM can read.", { "font-size": 16 });
      var a = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 4; i++) S("rect", { x: 90 + i * 40, y: 165, width: 34, height: 34, rx: 4, fill: "#141b22", stroke: C.blue, "stroke-width": 1.5 }, a);
      TX(a, 90, 224, "image patches", { "font-size": 12.5, fill: C.dim });
      S("line", { x1: 262, y1: 182, x2: 316, y2: 182, stroke: C.dim, "stroke-width": 2 }, a);
      S("path", { d: "M 316 177 L 326 182 L 316 187 Z", fill: C.dim }, a);
      S("rect", { x: 330, y: 163, width: 120, height: 38, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, a);
      TX(a, 390, 187, "projector", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: 454, y1: 182, x2: 508, y2: 182, stroke: C.dim, "stroke-width": 2 }, a);
      S("path", { d: "M 508 177 L 518 182 L 508 187 Z", fill: C.dim }, a);
      for (var j = 0; j < 4; j++) S("circle", { cx: 545 + j * 34, cy: 182, r: 10, fill: C.teal, "fill-opacity": 0.85 }, a);
      TX(a, 520, 224, "visual tokens", { "font-size": 12.5, fill: C.dim });
      S("line", { x1: 562, y1: 198, x2: 562, y2: 250, stroke: C.dim, "stroke-width": 2 }, a);
      S("path", { d: "M 557 250 L 562 260 L 567 250 Z", fill: C.dim }, a);
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 262, width: 700, height: 52, rx: 10, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, b);
      var toks = ["Q", "Q", "V", "V", "V", "V", "A", "A"];
      for (var k = 0; k < toks.length; k++) {
        var isV = toks[k] === "V";
        S("rect", { x: 110 + k * 62, y: 274, width: 50, height: 28, rx: 6, fill: isV ? "#123f33" : "#1b2530", stroke: isV ? C.teal : C.line, "stroke-width": isV ? 2 : 1 }, b);
        TX(b, 135 + k * 62, 293, toks[k], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: isV ? C.teal : C.sub });
      }
      TX(b, 90, 340, "one stream: question tokens + visual tokens + answer tokens", { "font-size": 13.5, fill: C.sub });
      var note = TX(g, 40, 372, "Training is ordinary next-token prediction — the pictures just arrive as extra tokens.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "patches in", c: C.blue, x: 260 },
        { label: "visual tokens out", c: C.teal, x: 500 },
        { label: "one token stream", c: C.purple, x: 740 }
      ]);
      cnt.set(["4", "4", "1"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Vision-language models: space + tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CLIP aligns photos and sentences into one space; LLaVA feeds both into a language model.", { "font-size": 17, fill: C.sub });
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
