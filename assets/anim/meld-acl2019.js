/* ESIM (ACL 2016) — animated explainer.
   <script src="assets/anim/enhanced-lstm-for-nli-acl2016.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

// ---- Scene 1: the task ----
step("MELD labels the emotion of every utterance in multi-party conversations - like Friends - where 3+ speakers interleave and feelings shift mid-scene.",
  "Emotion Recognition in Conversation (ERC)", function (g) {
  var nodes = [];
  var turns = [
    { who: "Chandler", txt: "\"You liked it?\"", emo: "joy", x: 70, y: 130 },
    { who: "Joey", txt: "\"Oh, yeah!\"", emo: "joy", x: 380, y: 185 },
    { who: "Chandler", txt: "\"The whole thing!\"", emo: "neutral", x: 70, y: 240 },
    { who: "Joey", txt: "\"A kangaroo in a war epic?\"", emo: "surprise", x: 380, y: 295 },
    { who: "Chandler", txt: "\"Don't go, I'm sorry.\"", emo: "sadness", x: 70, y: 350 }
  ];
  var col = { joy: C.teal, neutral: C.sub, surprise: C.orange, sadness: C.blue };
  turns.forEach(function (tn) {
    var b = box(g, tn.x, tn.y, 300, 42, tn.who + ": " + tn.txt, col[tn.emo], 12);
    nodes.push(b);
    var dot = S("circle", { cx: tn.x - 14, cy: tn.y + 21, r: 6, fill: col[tn.emo] }, g);
    nodes.push(dot);
  });
  var note = TX(g, 480, 118, "same scene, 3+ speakers", { fill: C.dim, "font-size": 12 });
  nodes.push(note);
  var shift = TX(g, 70, 425, "Chandler: joy -> neutral -> sadness across turns = an emotion shift (4003 in train)", { fill: C.ink, "font-size": 13 });
  nodes.push(shift);
  return { update: function (e) { show(nodes, e > 0.15); } };
});

// ---- Scene 2: dataset construction ----
step("From Friends subtitles to MELD: stratify 1000 EmotionLines dialogues by length, chain turns by timestamp within episode+scene, then 5 crowd annotators vote on 7 labels.",
  "Dataset construction", function (g) {
  var nodes = [];
  var steps = [
    { x: 60, w: 190, label: "EmotionLines\n(Friends excerpts)", sub: "1000 dialogues" },
    { x: 300, w: 190, label: "Stratify + chain\nby timestamp", sub: "250 per length bucket" },
    { x: 540, w: 190, label: "5 MTurk annotators\nmajority vote", sub: "kappa 0.34" },
    { x: 780, w: 130, label: "MELD", sub: "1371 dialogues" }
  ];
  steps.forEach(function (st, i) {
    var b = box(g, st.x, 140, st.w, 74, st.label, i === 3 ? C.teal : C.line, 12);
    nodes.push(b);
    var s = TX(g, st.x + st.w / 2, 232, st.sub, { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    nodes.push(s);
    if (i < 3) nodes.push(arrow(g, st.x + st.w, 177, steps[i + 1].x, 177, C.dim));
  });
  var stats = [
    ["dialogues", "1039 / 114 / 280", "train / dev / test"],
    ["utterances", "9989 / 1109 / 2610", "avg 3.59 s each"],
    ["labels", "6 Ekman emotions + neutral", "sentiment mapped free"]
  ];
  stats.forEach(function (row, i) {
    var y = 290 + i * 46;
    nodes.push(TX(g, 90, y, row[0], { fill: C.dim, "font-size": 13 }));
    nodes.push(TX(g, 240, y, row[1], { fill: C.ink, "font-size": 14, "font-weight": "bold" }));
    nodes.push(TX(g, 560, y, row[2], { fill: C.sub, "font-size": 12 }));
    nodes.push(S("line", { x1: 90, y1: y + 10, x2: 870, y2: y + 10, stroke: C.line, "stroke-width": 1 }, g));
  });
  return { update: function (e) { show(nodes, e > 0.1); } };
});

// ---- Scene 3: class distribution ----
step("The label mix is heavily skewed: neutral dominates training, while disgust (271) and fear (268) are tiny - a built-in handicap.",
  "Emotion distribution, train split (Table 7)", function (g) {
  var nodes = [];
  var data = [
    ["neutral", 4710, C.sub], ["joy", 1743, C.teal], ["surprise", 1205, C.orange],
    ["anger", 1109, C.red], ["sadness", 683, C.blue], ["disgust", 271, C.dim], ["fear", 268, C.dim]
  ];
  var maxV = 4710, baseY = 420, bw = 70, gap = 45, x0 = 110;
  nodes.push(TX(g, 90, 125, "# utterances", { fill: C.dim, "font-size": 12 }));
  data.forEach(function (d, i) {
    var x = x0 + i * (bw + gap);
    var h = Math.round(4710 / maxV * 250);
    var bh = Math.max(3, Math.round(d[1] / maxV * 250));
    var r = S("rect", { x: x, y: baseY - bh, width: bw, height: bh, fill: d[2], rx: 3 }, g);
    var v = TX(g, x + bw / 2, baseY - bh - 8, String(d[1]), { fill: C.ink, "font-size": 13, "text-anchor": "middle", "font-weight": "bold" });
    var lb = TX(g, x + bw / 2, baseY + 20, d[0], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    nodes.push(r); nodes.push(v); nodes.push(lb);
  });
  nodes.push(S("line", { x1: 90, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1 }, g));
  var warn = TX(g, 90, 465, "17x more neutral than the smallest class", { fill: C.orange, "font-size": 13 });
  nodes.push(warn);
  return { update: function (e) { show(nodes, e > 0.1); } };
});

// ---- Scene 4: baseline architecture ----
step("Baseline: a text CNN and an audio openSMILE encoder feed per-modality context GRUs; the features are concatenated, passed through a second GRU, then a softmax classifier.",
  "Multimodal GRU baseline", function (g) {
  var nodes = [];
  nodes.push(box(g, 60, 130, 200, 46, "utterance text\n(GloVe 300-d, 50 words)", C.line, 12));
  nodes.push(box(g, 60, 250, 200, 46, "audio (openSMILE\n6373 LLDs @ 30 Hz)", C.line, 12));
  nodes.push(box(g, 320, 130, 150, 46, "CNN\nf_T", C.blue, 13));
  nodes.push(box(g, 320, 250, 150, 46, "MLP\nf_A", C.orange, 13));
  nodes.push(box(g, 530, 130, 160, 46, "GRU_T\ncontext", C.blue, 13));
  nodes.push(box(g, 530, 250, 160, 46, "GRU_A\ncontext", C.orange, 13));
  nodes.push(box(g, 530, 355, 160, 50, "concat  [F_A; F_T]\n+ GRU_AT", C.teal, 13));
  nodes.push(box(g, 760, 355, 150, 50, "softmax\n7 emotions", C.teal, 13));
  nodes.push(arrow(g, 260, 153, 320, 153, C.dim));
  nodes.push(arrow(g, 260, 273, 320, 273, C.dim));
  nodes.push(arrow(g, 470, 153, 530, 153, C.dim));
  nodes.push(arrow(g, 470, 273, 530, 273, C.dim));
  nodes.push(arrow(g, 610, 176, 610, 355, C.blue));
  nodes.push(arrow(g, 640, 296, 640, 355, C.orange));
  nodes.push(arrow(g, 690, 380, 760, 380, C.teal));
  var why = TX(g, 60, 445, "GRUs read the turn sequence: an utterance's emotion depends on the speaker's previous one.", { fill: C.sub, "font-size": 13 });
  nodes.push(why);
  return { update: function (e) { show(nodes, e > 0.1); } };
});

// ---- Scene 5: results by modality ----
step("Weighted-average F-score on the MELD test set: text carries the task, audio alone is weak, and fusion adds only a little on top of text.",
  "F1 (%) - Tables 11 & 12", function (g) {
  var nodes = [];
  var setups = ["text-CNN", "text+ctx", "audio", "text+audio"];
  var sent = [64.25, 66.33, 46.43, 66.68];
  var emo = [55.12, 56.75, 39.74, 57.85];
  var maxV = 70, baseY = 300, bw = 44, maxH = 190;
  setups.forEach(function (s, i) {
    var x = 130 + i * 190;
    var h1 = sent[i] / maxV * maxH, h2 = emo[i] / maxV * maxH;
    nodes.push(S("rect", { x: x, y: baseY - h1, width: bw, height: h1, fill: C.teal, rx: 3 }, g));
    nodes.push(S("rect", { x: x + bw + 6, y: baseY - h2, width: bw, height: h2, fill: C.blue, rx: 3 }, g));
    nodes.push(TX(g, x + bw / 2, baseY - h1 - 7, sent[i].toFixed(2), { fill: C.teal, "font-size": 12, "text-anchor": "middle" }));
    nodes.push(TX(g, x + bw + 6 + bw / 2, baseY - h2 - 7, emo[i].toFixed(2), { fill: C.blue, "font-size": 12, "text-anchor": "middle" }));
    nodes.push(TX(g, x + bw + 3, baseY + 20, s, { fill: C.sub, "font-size": 12, "text-anchor": "middle" }));
  });
  nodes.push(S("line", { x1: 100, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1 }, g));
  nodes.push(S("rect", { x: 130, y: 450, width: 14, height: 14, fill: C.teal, rx: 2 }, g));
  nodes.push(TX(g, 152, 462, "sentiment", { fill: C.sub, "font-size": 12 }));
  nodes.push(S("rect", { x: 248, y: 450, width: 14, height: 14, fill: C.blue, rx: 2 }, g));
  nodes.push(TX(g, 270, 462, "emotion", { fill: C.sub, "font-size": 12 }));
  var t1 = TX(g, 130, 380, "context GRU lifts text: 55.12 -> 56.75 emotion F1", { fill: C.ink, "font-size": 13 });
  var t2 = TX(g, 130, 408, "audio alone: 39.74 emotion / 46.43 sentiment (positive class: 10.88)", { fill: C.ink, "font-size": 13 });
  var t3 = TX(g, 130, 436, "fusion on top of text: only +1.10 emotion, +0.35 sentiment", { fill: C.orange, "font-size": 13 });
  nodes.push(t1); nodes.push(t2); nodes.push(t3);
  return { update: function (e) { show(nodes, e > 0.1); } };
});

// ---- Scene 6: headline ----
step("Headline: fused multimodal reaches 57.85 emotion F1 - but disgust and fear score 0.0 for every setup. MELD's honest floor became ERC's benchmark bar.",
  "The benchmark's lesson", function (g) {
  var nodes = [];
  nodes.push(box(g, 90, 130, 340, 90, "57.85\nemotion F1, text+audio", C.teal, 17));
  nodes.push(box(g, 530, 130, 340, 90, "0.0\nF1 for disgust & fear", C.red, 17));
  nodes.push(TX(g, 90, 265, "280 test dialogues, 2610 utterances, 1003 emotion shifts", { fill: C.sub, "font-size": 13 }));
  nodes.push(TX(g, 90, 295, "Every ERC model since 2019 is measured against these splits.", { fill: C.sub, "font-size": 13 }));
  var b1 = TX(g, 90, 350, "context helps (+1.6 emotion over plain CNN)", { fill: C.ink, "font-size": 14 });
  var b2 = TX(g, 90, 382, "rare classes are the real wall, not fusion", { fill: C.ink, "font-size": 14 });
  var b3 = TX(g, 90, 414, "kappa 0.34: the gold labels themselves are noisy", { fill: C.orange, "font-size": 14 });
  nodes.push(b1); nodes.push(b2); nodes.push(b3);
  return { update: function (e) { show(nodes, e > 0.1); } };
});

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MELD · Multimodal Multi-Party ERC", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sitcom dialogues, crowd emotions, and a GRU that watches everyone in the scene", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();