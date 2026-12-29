/* EmpatheticDialogues (ACL 2019) - dataset construction -> fine-tuning -> empathy gains */
(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
          teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#3d4956" };
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function fade(el, t01) { el.setAttribute("opacity", String(clamp(t01, 0, 1))); }
function arrow(g, x1, y1, x2, y2, col, dash) {
  var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
  if (dash) ln.setAttribute("stroke-dasharray", dash);
  var ang = Math.atan2(y2 - y1, x2 - x1);
  S("polygon", { points: "0,-4 9,0 0,4", fill: col || C.dim,
    transform: "translate(" + x2 + "," + y2 + ") rotate(" + (ang * 180 / Math.PI) + ")" }, g);
}
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function bar(g, x, y, w0, h, col) {
  return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
}

var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* Scene 1: dataset construction pipeline */
step("Collecting one conversation", "An emotion label seeds the speaker; the listener never sees it", function (g) {
  var p1 = panel(g, 60, 90, 200, 90, C.blue);
  TX(g, 80, 125, "Emotion label", { fill: C.ink, "font-size": 17 });
  TX(g, 80, 150, "one of 32, e.g. 'grateful'", { "font-size": 13 });
  var p2 = panel(g, 380, 90, 220, 90, C.teal);
  TX(g, 400, 125, "Speaker writes situation", { fill: C.ink, "font-size": 17 });
  TX(g, 400, 150, "1-3 sentences, avg 19.8 words", { "font-size": 13 });
  var p3 = panel(g, 700, 90, 200, 90, C.orange);
  TX(g, 720, 125, "Pair converses", { fill: C.ink, "font-size": 17 });
  TX(g, 720, 150, "4-8 utterances, avg 4.31", { "font-size": 13 });
  arrow(g, 265, 135, 375, 135, C.dim);
  arrow(g, 605, 135, 695, 135, C.dim);
  var bubble = panel(g, 250, 250, 460, 120, C.line);
  var t1 = TX(g, 270, 285, "Speaker: 'I just got the job I interviewed", { fill: C.ink, "font-size": 15 });
  var t2 = TX(g, 270, 310, "for weeks - I am so grateful!'", { fill: C.ink, "font-size": 15 });
  var t3 = TX(g, 270, 345, "Listener: 'That is wonderful - congratulations!'", { fill: C.teal, "font-size": 15 });
  var lbl = TX(g, 270, 405, "Listener replies without seeing the label", { "font-size": 13 });
  arrow(g, 800, 185, 800, 230, C.dim, "4 4");
  arrow(g, 800, 230, 715, 250, C.dim, "4 4");
  var stats = TX(g, 60, 445, "810 US MTurk workers via ParlAI -> ~25k conversations", { fill: C.sub, "font-size": 15 });
  return { update: function (t) {
    fade(p1, ease(t * 4)); fade(p2, ease(t * 4 - 0.6)); fade(p3, ease(t * 4 - 1.2));
    fade(bubble, ease(t * 3 - 1)); fade(t1, ease(t * 3 - 1.2)); fade(t2, ease(t * 3 - 1.2));
    fade(t3, ease(t * 3 - 1.7)); fade(lbl, ease(t * 3 - 1.9)); fade(stats, ease(t * 3 - 2.2));
  } };
});

/* Scene 2: emotion label balance */
step("32 balanced emotion labels", "Drawn from Scherer, Mohammad and other emotion schemas, sampled uniformly", function (g) {
  TX(g, 60, 80, "Emotions are not just happy and sad:", { fill: C.ink, "font-size": 18 });
  var words = ["grateful", "afraid", "jealous", "embarrassed", "anticipation", "trust",
               "disappointed", "lonely", "proud", "excited", "sentimental", "prepared"];
  var chipW = 210, chipH = 44;
  var chips = [];
  for (var i = 0; i < words.length; i++) {
    var col = i % 4, row = Math.floor(i / 4);
    var cx = 60 + col * (chipW + 20), cy = 110 + row * (chipH + 18);
    var ch = panel(g, cx, cy, chipW, chipH, C.line);
    var ct = TX(g, cx + 16, cy + 28, words[i], { fill: C.ink, "font-size": 15 });
    chips.push(ch); chips.push(ct);
  }
  var note = TX(g, 60, 330, "12 of the 32 labels shown. Each pair is assigned a label", { "font-size": 14 });
  var note2 = TX(g, 60, 355, "and conversations are sampled so all 32 are equally represented.", { "font-size": 14 });
  var split = TX(g, 60, 420, "Split by situation: 19,533 train / 2,770 validation / 2,547 test", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    for (var i = 0; i < chips.length; i++) fade(chips[i], ease(t * 3 - i * 0.12));
    fade(note, ease(t * 3 - 1.4)); fade(note2, ease(t * 3 - 1.5)); fade(split, ease(t * 3 - 2));
  } };
});

/* Scene 3: pretrain -> fine-tune pipeline */
step("Pretrain on Reddit, fine-tune on ED", "A 4-layer 6-head Transformer (85.1M params) or BERT-base", function (g) {
  var pR = panel(g, 70, 110, 240, 110, C.blue);
  TX(g, 90, 145, "1.7B Reddit conversations", { fill: C.ink, "font-size": 17 });
  TX(g, 90, 172, "2 days, 32 GPUs", { "font-size": 13 });
  TX(g, 90, 195, "next-utterance pretraining", { "font-size": 13 });
  var pE = panel(g, 70, 290, 240, 100, C.orange);
  TX(g, 90, 325, "EmpatheticDialogues", { fill: C.ink, "font-size": 17 });
  TX(g, 90, 352, "19,533 training dialogues", { "font-size": 13 });
  TX(g, 90, 375, "listener-role fine-tuning", { "font-size": 13 });
  var pM = panel(g, 430, 190, 220, 110, C.teal);
  TX(g, 455, 228, "Listener model", { fill: C.ink, "font-size": 18 });
  TX(g, 455, 255, "Transformer / BERT-base", { "font-size": 13 });
  TX(g, 455, 278, "batch 512 (256 for BERT)", { "font-size": 13 });
  var pG = panel(g, 740, 205, 160, 80, C.line);
  TX(g, 762, 240, "Empathetic", { fill: C.teal, "font-size": 16 });
  TX(g, 762, 265, "reply", { fill: C.teal, "font-size": 16 });
  arrow(g, 315, 165, 425, 220, C.dim);
  arrow(g, 315, 340, 425, 270, C.dim);
  arrow(g, 655, 245, 735, 245, C.teal);
  var note = TX(g, 430, 370, "Fine-tuning on ED alone lifts human Empathy", { "font-size": 14 });
  var note2 = TX(g, 430, 392, "from 2.31 to 3.25 (Table 2)", { "font-size": 14 });
  return { update: function (t) {
    fade(pR, ease(t * 4)); fade(pE, ease(t * 4 - 0.5)); fade(pM, ease(t * 4 - 1));
    fade(pG, ease(t * 4 - 1.6)); fade(note, ease(t * 3 - 1.8)); fade(note2, ease(t * 3 - 1.9));
  } };
});

/* Scene 4: retrieval candidate pool upgrade */
step("Retrieval: real ED replies as candidates", "P@1,100: 4.10 with Reddit candidates -> 43.25 with ED candidates", function (g) {
  TX(g, 60, 85, "Pick the right reply from 100 candidates (P@1,100, %):", { fill: C.ink, "font-size": 17 });
  var rows = [
    { name: "Pretrained, Reddit candidates", val: 4.10, col: C.red },
    { name: "Pretrained, ED candidates", val: 43.25, col: C.orange },
    { name: "Fine-tuned, ED candidates", val: 56.90, col: C.teal }
  ];
  var x0 = 330, scale = 7.5, bars = [], vals = [], lbls = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 130 + i * 80;
    var lb = TX(g, 60, y + 22, rows[i].name, { fill: C.sub, "font-size": 15 });
    var b = bar(g, x0, y, 0, 34, rows[i].col);
    var v = TX(g, x0 + rows[i].val * scale + 10, y + 24, rows[i].val.toFixed(2), { fill: C.ink, "font-size": 16 });
    bars.push(b); vals.push(v); lbls.push(lb);
  }
  var best = TX(g, 60, 400, "Fine-tuned retrieval reaches 56.90 - a 13.9x jump over Reddit candidates.", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    for (var i = 0; i < rows.length; i++) {
      var tt = ease(t * 2.5 - i * 0.35);
      bars[i].setAttribute("width", String(rows[i].val * scale * tt));
      fade(vals[i], tt); fade(lbls[i], ease(t * 3 - i * 0.2));
    }
    fade(best, ease(t * 3 - 1.6));
  } };
});

/* Scene 5 (headline): human empathy ratings */
step("Headline result: human Empathy ratings (1-5)", "Fine-tuning and BERT retrieval with TopicPrepend approach the gold human reply", function (g) {
  var rows = [
    { name: "Generative, pretrained (Reddit)", val: 2.31, col: C.red },
    { name: "Generative, fine-tuned (ED)", val: 3.25, col: C.orange },
    { name: "BERT retrieval + TopicPrepend-1", val: 4.03, col: C.blue },
    { name: "Gold Response (human)", val: 4.19, col: C.teal }
  ];
  var x0 = 360, scale = 110, bars = [], vals = [], lbls = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 130 + i * 74;
    var lb = TX(g, 60, y + 22, rows[i].name, { fill: C.sub, "font-size": 15 });
    var b = bar(g, x0, y, 0, 32, rows[i].col);
    var v = TX(g, 0, y + 23, rows[i].val.toFixed(2), { fill: C.ink, "font-size": 16 });
    bars.push(b); vals.push(v); lbls.push(lb);
  }
  var note = TX(g, 60, 455, "Fine-tuned BERT retrieval (4.03) closes most of the gap to human gold (4.19).", { fill: C.teal, "font-size": 16 });
  return { update: function (t) {
    for (var i = 0; i < rows.length; i++) {
      var tt = ease(t * 2.2 - i * 0.4);
      var w = rows[i].val * scale * tt;
      bars[i].setAttribute("width", String(w));
      vals[i].setAttribute("x", String(x0 + w + 10));
      fade(vals[i], tt); fade(lbls[i], ease(t * 3 - i * 0.2));
    }
    fade(note, ease(t * 3 - 1.9));
  } };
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
    TX(svg, 40, 54, "EMPATHETIC DIALOGUES", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "25k grounded conversations, 32 emotion labels: fine-tuning and retrieval make replies empathetic", { "font-size": 17, fill: C.sub });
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
