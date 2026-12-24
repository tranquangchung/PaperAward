/* Self-supervised learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-self-supervised learning.js.js"></script>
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

/* helpers local to this concept */
function chip(g, x, y, w, h, txt, col, fs, dash) {
  var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c25", stroke: col, "stroke-width": 2 }, g);
  if (dash) r.setAttribute("stroke-dasharray", dash);
  if (txt) TX(g, x + w / 2, y + h / 2 + fs * 0.36, txt, { "font-size": fs, "font-weight": 700, fill: col, "text-anchor": "middle" });
  return r;
}
function arrow(g, x, y1, y2, col) {
  S("line", { x1: x, y1: y1, x2: x, y2: y2 - 8, stroke: col, "stroke-width": 2 }, g);
  S("polygon", { points: (x - 6) + "," + (y2 - 10) + " " + (x + 6) + "," + (y2 - 10) + " " + x + "," + y2, fill: col }, g);
}
function harrow(g, x1, x2, y, col) {
  S("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, stroke: col, "stroke-width": 2 }, g);
  S("polygon", { points: (x2 - 10) + "," + (y - 6) + " " + (x2 - 10) + "," + (y + 6) + " " + x2 + "," + y, fill: col }, g);
}

/* ============ scene 1 — the mask is the label ============ */
step("The mask is the label: hide a word, score the candidates, and the hidden word itself is the answer.",
  "no human needed — the sentence grades itself",
  function (g) {
    TX(g, 480, 118, "masked language modeling — the answer key is in the sentence", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var toks = ["the", "cat", "?", "on", "the", "mat"];
    var x = 243, i;
    var gs = [];
    for (i = 0; i < 6; i++) {
      var gc = S("g", { opacity: 0 }, g); gs.push(gc);
      chip(gc, x, 160, 74, 46, toks[i], toks[i] === "?" ? C.purple : C.ink, 20, toks[i] === "?" ? "6 4" : null);
      x += 82;
    }
    TX(g, 480, 244, "candidates for the masked slot — softmax of toy logits [2, 0.5, 0]:", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var cands = [["sat", "2.0", "0.736", C.teal], ["slept", "0.5", "0.164", C.blue], ["cook", "0.0", "0.100", C.purple]];
    var cg = [];
    x = 115;
    for (i = 0; i < 3; i++) {
      var c = S("g", { opacity: 0 }, g); cg.push(c);
      S("rect", { x: x, y: 270, width: 230, height: 44, rx: 8, fill: "#151c25", stroke: C.line, "stroke-width": 2 }, c);
      TX(c, x + 16, 298, cands[i][0], { "font-size": 18, "font-weight": 700, fill: cands[i][3] });
      TX(c, x + 214, 298, "logit " + cands[i][1] + "  →  p " + cands[i][2], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      x += 250;
    }
    makeCounters(g, [
      { x: 180, c: C.teal, label: "p(sat) · the hidden word" },
      { x: 480, c: C.blue, label: "p(slept)" },
      { x: 780, c: C.purple, label: "p(cook)" }
    ]).set(["0.736", "0.164", "0.100"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 6; j++) gs[j].setAttribute("opacity", clamp(t * 4 - j * 0.3, 0, 1).toFixed(2));
        for (j = 0; j < 3; j++) cg[j].setAttribute("opacity", clamp(t * 3 - 1.5 - j * 0.3, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 2 — labels are scarce, data is not ============ */
step("Labels are the bottleneck: 24 examples of one kind, only 3 with a human label — self-supervised learning still uses all 24.",
  "the unlabeled majority is not wasted, it is the point",
  function (g) {
    TX(g, 310, 120, "one batch of raw examples", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var i, r, c, labeled = [2, 9, 17], chips = [];
    for (i = 0; i < 24; i++) {
      r = Math.floor(i / 6); c = i % 6;
      var on = labeled.indexOf(i) >= 0;
      var gc = S("g", { opacity: 0 }, g); chips.push(gc);
      chip(gc, 90 + c * 76, 150 + r * 44, 66, 36, on ? "lab" : "", on ? C.teal : C.line, on ? 12 : 16);
    }
    TX(g, 310, 350, "teal = human-labeled (costs money) · gray = raw (free)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 700, 120, "and a million more like these", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var dots = S("g", { opacity: 0 }, g), j;
    for (j = 0; j < 60; j++) {
      r = Math.floor(j / 10); c = j % 10;
      S("circle", { cx: 590 + c * 26, cy: 160 + r * 26, r: 5, fill: C.grey }, dots);
    }
    TX(g, 700, 350, "no labels at all — and that is fine", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "examples in the batch" },
      { x: 480, c: C.teal, label: "human labels" },
      { x: 780, c: C.orange, label: "still usable raw" }
    ]).set(["24", "3", "21"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 24; j++) chips[j].setAttribute("opacity", clamp(t * 3 - j * 0.06, 0, 1).toFixed(2));
        dots.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — every field invents its own task ============ */
step("Every field invents its own pretext task — masking, rotation, inpainting — because the transformation defines the answer.",
  "if a machine can do the task without being told, the task teaches representations",
  function (g) {
    var px = [60, 345, 630], i, j;
    var ttl = ["mask a word (NLP)", "rotate a patch (vision)", "mask a spectrogram (speech)"];
    var cols = [C.blue, C.teal, C.orange];
    var pgs = [];
    for (i = 0; i < 3; i++) {
      var gp = S("g", { opacity: 0 }, g); pgs.push(gp);
      S("rect", { x: px[i], y: 120, width: 270, height: 210, rx: 12, fill: "#10161d", stroke: C.line }, gp);
      TX(gp, px[i] + 135, 150, ttl[i], { "font-size": 15, "font-weight": 700, fill: cols[i], "text-anchor": "middle" });
      if (i === 0) {
        var wds = ["the", "cat", "?", "the", "mat"];
        var wx = px[0] + 22;
        for (j = 0; j < 5; j++) {
          chip(gp, wx, 200, 44, 32, wds[j], wds[j] === "?" ? C.purple : C.sub, 13, wds[j] === "?" ? "4 3" : null);
          wx += 48;
        }
        TX(gp, px[0] + 135, 280, "answer: the word that was there", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      } else if (i === 1) {
        var cx = px[1] + 80, cy = 210, cx2 = px[1] + 190;
        S("rect", { x: cx - 34, y: cy - 34, width: 68, height: 68, rx: 8, fill: "#151c25", stroke: C.sub, "stroke-width": 2 }, gp);
        S("polygon", { points: (cx - 20) + "," + (cy + 20) + " " + (cx + 20) + "," + (cy + 20) + " " + (cx - 20) + "," + (cy - 20), fill: C.teal, opacity: 0.85 }, gp);
        S("rect", { x: cx2 - 34, y: cy - 34, width: 68, height: 68, rx: 8, fill: "#151c25", stroke: C.sub, "stroke-width": 2 }, gp);
        S("polygon", { points: (cx2 - 20) + "," + (cy - 20) + " " + (cx2 + 20) + "," + (cy - 20) + " " + (cx2 + 20) + "," + (cy + 20), fill: C.orange, opacity: 0.85 }, gp);
        TX(gp, px[1] + 135, cy + 8, "→", { "font-size": 24, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
        TX(gp, px[1] + 135, 280, "answer: the rotation angle", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      } else {
        for (var rr = 0; rr < 4; rr++) {
          for (var cc = 0; cc < 8; cc++) {
            var masked = (rr === 1 && (cc === 2 || cc === 3));
            S("rect", { x: px[2] + 25 + cc * 28, y: 180 + rr * 28, width: 24, height: 24, rx: 4,
              fill: masked ? "#151c25" : ((rr + cc) % 2 ? "#182029" : "#1c2733"),
              stroke: masked ? C.purple : "none", "stroke-width": masked ? 2 : 0, "stroke-dasharray": masked ? "4 3" : null }, gp);
          }
        }
        TX(gp, px[2] + 135, 310, "answer: the pixels that were removed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
    }
    TX(g, 480, 372, "the trick: create the label from the data transformation — free at any scale", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "pretext tasks shown" },
      { x: 480, c: C.teal, label: "one shared trick" },
      { x: 780, c: C.orange, label: "human labels used" }
    ]).set(["3", "1", "0"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) pgs[j].setAttribute("opacity", clamp(t * 3 - j, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — contrastive: same, but two views ============ */
step("Contrastive learning turns “same thing, two views” into geometry: pull pairs close, push different things apart.",
  "one point per example — the distance is the whole lesson",
  function (g) {
    TX(g, 480, 118, "embedding space — distance = dissimilarity", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var gPos = S("g", { opacity: 0 }, g), gNeg = S("g", { opacity: 0 }, g), gNote = S("g", { opacity: 0 }, g);
    S("line", { x1: 400, y1: 250, x2: 416, y2: 250, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 3" }, gPos);
    S("circle", { cx: 400, cy: 250, r: 7, fill: C.teal }, gPos);
    S("circle", { cx: 416, cy: 250, r: 7, fill: C.teal }, gPos);
    TX(gPos, 390, 288, "view a", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    TX(gPos, 418, 226, "view b", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    TX(gPos, 408, 204, "d = 0.2", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 400, y1: 250, x2: 496, y2: 378, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3" }, gNeg);
    S("circle", { cx: 496, cy: 378, r: 7, fill: C.red }, gNeg);
    TX(gNeg, 496, 404, "different item", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
    TX(gNeg, 414, 322, "d = 2.0", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(gNote, 700, 200, "two augmented views of one example", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(gNote, 700, 228, "→ the loss pulls them together", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gNote, 700, 278, "a different example → push apart", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    TX(gNote, 700, 306, "no labels: the views come from the data", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "same-item distance" },
      { x: 480, c: C.red, label: "different distance" },
      { x: 780, c: C.orange, label: "push-to-pull gap" }
    ]).set(["0.2", "2.0", "10×"]);
    return {
      update: function (t) {
        gPos.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        gNeg.setAttribute("opacity", clamp(t * 3 - 1, 0, 1).toFixed(2));
        gNote.setAttribute("opacity", clamp(t * 3 - 2, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — pretrain big, finetune small ============ */
step("Pretrain on the free mountain of data, then finetune on a tiny labeled set — the model arrives already knowing.",
  "a million unlabeled examples do the learning; a thousand labels only choose the output",
  function (g) {
    var gA = S("g", { opacity: 0 }, g), gB = S("g", { opacity: 0 }, g), gC = S("g", { opacity: 0 }, g);
    var r, c;
    for (r = 0; r < 4; r++) {
      for (c = 0; c < 12; c++) {
        S("circle", { cx: 80 + c * 22, cy: 160 + r * 22, r: 5, fill: C.grey }, gA);
      }
    }
    TX(gA, 200, 268, "1,000,000 unlabeled examples", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(gA, 200, 292, "free — scraped, not curated", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    harrow(gA, 350, 414, 200, C.dim);
    S("rect", { x: 420, y: 150, width: 200, height: 100, rx: 12, fill: "#10161d", stroke: C.teal, "stroke-width": 2 }, gB);
    TX(gB, 520, 196, "pretrained model", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(gB, 520, 224, "already knows the structure", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    harrow(gB, 626, 690, 200, C.dim);
    chip(gC, 700, 140, 90, 30, "lab", C.teal, 13);
    chip(gC, 700, 176, 90, 30, "lab", C.teal, 13);
    chip(gC, 700, 212, 90, 30, "lab", C.teal, 13);
    TX(gC, 745, 268, "1,000 labeled", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(gC, 745, 292, "picks the output format", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 356, "finetune once → a speech, vision or NLP head on top", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "unlabeled pretraining" },
      { x: 480, c: C.teal, label: "labeled finetuning" },
      { x: 780, c: C.orange, label: "data ratio" }
    ]).set(["1M", "1k", "1000×"]);
    return {
      update: function (t) {
        gA.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        gB.setAttribute("opacity", clamp(t * 3 - 1, 0, 1).toFixed(2));
        gC.setAttribute("opacity", clamp(t * 3 - 2, 0, 1).toFixed(2));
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
    TX(svg, 40, 54, "Self-supervised learning: labels from the data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mask a word, rotate a picture, mask a patch — the transformation itself is the answer key.", { "font-size": 17, fill: C.sub });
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