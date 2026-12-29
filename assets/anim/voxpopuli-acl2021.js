/* VoxPopuli (ACL 2021) - 400K-hour corpus: pre-training, alignment, headline WER gains */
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

/* Scene 1: three tracks from one archive */
step("One archive, three supervision tracks", "EP recordings 2009-2020 -> VAD clips of 15-30s; ~16% dropped as silence", function (g) {
  var src = panel(g, 60, 150, 240, 180, C.blue);
  TX(g, 80, 190, "European Parliament", { fill: C.ink, "font-size": 18, "font-weight": 700 });
  TX(g, 80, 220, "event recordings", { "font-size": 14 });
  TX(g, 80, 245, "2009-2020, 23 languages", { "font-size": 14 });
  TX(g, 80, 285, "VAD -> 15-30s clips", { fill: C.orange, "font-size": 14 });
  arrow(g, 305, 200, 415, 140, C.dim);
  arrow(g, 305, 240, 415, 245, C.dim);
  arrow(g, 305, 280, 415, 355, C.dim);
  var t1 = panel(g, 420, 100, 480, 80, C.teal);
  var l1 = TX(g, 440, 133, "Track 1: 400K h unlabeled speech", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var s1 = TX(g, 440, 160, "zero labels - fuels self-supervised pre-training", { "font-size": 14 });
  var t2 = panel(g, 420, 205, 480, 80, C.blue);
  var l2 = TX(g, 440, 238, "Track 2: 1.8K h transcribed", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var s2 = TX(g, 440, 265, "16 languages, ~4.3K speakers - fine-tuning fuel", { "font-size": 14 });
  var t3 = panel(g, 420, 310, 480, 80, C.orange);
  var l3 = TX(g, 440, 343, "Track 3: 17.3K h aligned interpretations", { fill: C.ink, "font-size": 17, "font-weight": 700 });
  var s3 = TX(g, 440, 370, "source + target speech, 15x15 language directions", { "font-size": 14 });
  var note = TX(g, 60, 440, "8K-24K unlabeled hours per language; 0.8K h of transcribed interpretese added on top", { "font-size": 14, fill: C.dim });
  return { update: function (t) {
    fade(src, ease(t * 4)); fade(t1, ease(t * 3 - 0.4)); fade(l1, ease(t * 3 - 0.6)); fade(s1, ease(t * 3 - 0.6));
    fade(t2, ease(t * 3 - 0.9)); fade(l2, ease(t * 3 - 1.1)); fade(s2, ease(t * 3 - 1.1));
    fade(t3, ease(t * 3 - 1.4)); fade(l3, ease(t * 3 - 1.6)); fade(s3, ease(t * 3 - 1.6));
    fade(note, ease(t * 3 - 1.9));
  } };
});

/* Scene 2: contrastive pre-training on raw audio */
step("Pre-training: no transcripts needed", "wav2vec 2.0 Base (95M): masked latents must pick the true quantized code", function (g) {
  var wave = panel(g, 60, 120, 250, 90, C.line);
  var path = S("path", { d: "M70 165 q10 -30 20 0 q10 30 20 0 q10 -25 20 0 q10 25 20 0 q10 -30 20 0 q10 30 20 0 q10 -20 20 0 q10 20 20 0", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
  var mask = TX(g, 70, 195, "mask random span", { fill: C.orange, "font-size": 13 });
  arrow(g, 315, 165, 395, 165, C.dim);
  var enc = panel(g, 400, 130, 150, 70, C.blue);
  TX(g, 425, 160, "encoder -> q", { fill: C.ink, "font-size": 16 });
  TX(g, 425, 185, "latent at mask", { "font-size": 13 });
  arrow(g, 555, 165, 635, 120, C.dim);
  arrow(g, 555, 165, 635, 185, C.dim);
  arrow(g, 555, 165, 635, 250, C.dim);
  var cp = panel(g, 640, 85, 260, 200, C.line);
  TX(g, 660, 115, "quantized targets", { fill: C.sub, "font-size": 14 });
  var pos = panel(g, 660, 130, 100, 34, C.teal);
  var postx = TX(g, 675, 152, "c+ (true)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
  var n1 = panel(g, 780, 130, 100, 34, C.gray);
  var n1x = TX(g, 795, 152, "c1 (wrong)", { fill: C.sub, "font-size": 14 });
  var n2 = panel(g, 660, 180, 100, 34, C.gray);
  var n2x = TX(g, 675, 202, "c2 (wrong)", { fill: C.sub, "font-size": 14 });
  var n3 = panel(g, 780, 180, 100, 34, C.gray);
  var n3x = TX(g, 795, 202, "... (wrong)", { fill: C.sub, "font-size": 14 });
  var loss = TX(g, 660, 250, "softmax cross-entropy, temp kappa", { "font-size": 13, fill: C.dim });
  var ltx = TX(g, 60, 320, "L = -log  exp(s(q,c+)/kappa)  /  sum_i exp(s(q,c_i)/kappa)", { fill: C.ink, "font-size": 18, "font-family": "Georgia,serif" });
  var note = TX(g, 60, 360, "s = cosine similarity; VP-10K/VP-50K/VP-100K = 10K/50K/100K h of unlabeled EP audio", { "font-size": 14, fill: C.dim });
  var note2 = TX(g, 60, 400, "Labels enter only at fine-tuning: 1.8K h total across 16 languages", { "font-size": 14, fill: C.teal });
  return { update: function (t) {
    fade(wave, ease(t * 4)); fade(path, ease(t * 3 - 0.2)); fade(mask, ease(t * 3 - 0.4));
    fade(enc, ease(t * 3 - 0.7)); fade(cp, ease(t * 3 - 1.0));
    fade(pos, ease(t * 3 - 1.3)); fade(postx, ease(t * 3 - 1.3));
    fade(n1, ease(t * 3 - 1.5)); fade(n1x, ease(t * 3 - 1.5));
    fade(n2, ease(t * 3 - 1.6)); fade(n2x, ease(t * 3 - 1.6));
    fade(n3, ease(t * 3 - 1.7)); fade(n3x, ease(t * 3 - 1.7)); fade(loss, ease(t * 3 - 1.8));
    fade(ltx, ease(t * 3 - 2.0)); fade(note, ease(t * 3 - 2.2)); fade(note2, ease(t * 3 - 2.4));
  } };
});

/* Scene 3: aligning interpretations */
step("Aligning interpreters automatically", "Embed both streams, dynamic-program on cosine similarity; drop pairs below threshold (~12%)", function (g) {
  TX(g, 60, 125, "French source speech", { fill: C.blue, "font-size": 15, "font-weight": 700 });
  TX(g, 60, 305, "English interpretation (lags ~30s)", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  var segS = [], segT = [], i;
  for (i = 0; i < 8; i++) {
    segS.push(S("rect", { x: 60 + i * 105, y: 140, width: 90, height: 36, rx: 6, fill: C.gray }, g));
    segT.push(S("rect", { x: 60 + i * 105, y: 320, width: 90, height: 36, rx: 6, fill: C.gray }, g));
  }
  TX(g, 70, 163, "seg u1", { fill: C.ink, "font-size": 13 });
  TX(g, 70, 343, "seg v2", { fill: C.ink, "font-size": 13 });
  var lnk = [];
  for (i = 0; i < 6; i++) {
    lnk.push(arrow(g, 105 + i * 105, 182, 105 + i * 105, 315, C.teal));
  }
  var bad = arrow(g, 105 + 7 * 105, 182, 105 + 6.2 * 105, 315, C.red, "5 4");
  var drop = TX(g, 640, 250, "s(u,v) < thresh -> dropped (12%)", { fill: C.red, "font-size": 14 });
  var s = TX(g, 60, 400, "s(u,v) = cos(e_u, e_v) = (e_u . e_v) / (||e_u|| ||e_v||)", { fill: C.ink, "font-size": 17, "font-family": "Georgia,serif" });
  var q = TX(g, 60, 440, "Quality check: ASR on aligned targets reaches WER 31.7 (En), similar to human-annotated speech", { "font-size": 14, fill: C.dim });
  return { update: function (t) {
    for (var j = 0; j < 8; j++) { fade(segS[j], ease(t * 4 - j * 0.08)); fade(segT[j], ease(t * 4 - 0.4 - j * 0.08)); }
    for (var k = 0; k < 6; k++) fade(lnk[k], ease(t * 3 - 1.0 - k * 0.12));
    fade(bad, ease(t * 3 - 1.9)); fade(drop, ease(t * 3 - 2.1));
    fade(s, ease(t * 3 - 1.4)); fade(q, ease(t * 3 - 2.4));
  } };
});
/* Scene 4: self-training */
step("Self-training: pseudo-labels for free", "Transcribe unlabeled audio, keep confident hypotheses, re-fine-tune: BLEU 24.5 -> 27.4", function (g) {
  var lab = panel(g, 60, 130, 220, 80, C.blue);
  TX(g, 80, 162, "1.8K h labeled", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  TX(g, 80, 190, "EP transcripts", { "font-size": 13 });
  var unl = panel(g, 60, 240, 220, 80, C.teal);
  TX(g, 80, 272, "unlabeled pool", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  TX(g, 80, 300, "400K h, no transcripts", { "font-size": 13 });
  arrow(g, 285, 170, 400, 230, C.dim);
  arrow(g, 285, 280, 400, 250, C.dim);
  var mdl = panel(g, 405, 200, 180, 80, C.orange);
  TX(g, 425, 232, "ASR model", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  TX(g, 425, 260, "wav2vec 2.0 + CTC", { "font-size": 13 });
  arrow(g, 590, 240, 700, 240, C.dim);
  var ps = panel(g, 705, 200, 195, 80, C.gray);
  var pstx = TX(g, 723, 232, "pseudo-labels", { fill: C.ink, "font-size": 16, "font-weight": 700 });
  var pss = TX(g, 723, 260, "keep confident ones", { "font-size": 13 });
  arrow(g, 800, 285, 500, 330, C.orange, "5 4");
  var loop = TX(g, 540, 360, "add to training set, repeat", { fill: C.orange, "font-size": 13 });
  var b1 = bar(g, 120, 430, 150, 22, C.gray);
  var b2 = bar(g, 320, 430, 200, 22, C.blue);
  var b3 = bar(g, 570, 430, 240, 22, C.teal);
  TX(g, 60, 425, "BLEU Fr-En:", { "font-size": 14 });
  var v1 = TX(g, 130, 472, "24.5 base", { fill: C.sub, "font-size": 14 });
  var v2 = TX(g, 330, 472, "26.7 +ST", { fill: C.sub, "font-size": 14 });
  var v3 = TX(g, 580, 472, "27.4 +labeled", { fill: C.sub, "font-size": 14 });
  return { update: function (t) {
    fade(lab, ease(t * 4)); fade(unl, ease(t * 4 - 0.2)); fade(mdl, ease(t * 3 - 0.7));
    fade(ps, ease(t * 3 - 1.2)); fade(pstx, ease(t * 3 - 1.3)); fade(pss, ease(t * 3 - 1.3)); fade(loop, ease(t * 3 - 1.6));
    fade(b1, ease(t * 3 - 1.8)); fade(v1, ease(t * 3 - 2.0));
    fade(b2, ease(t * 3 - 2.2)); fade(v2, ease(t * 3 - 2.4));
    fade(b3, ease(t * 3 - 2.6)); fade(v3, ease(t * 3 - 2.8));
    b1.setAttribute("width", String(150 * ease(t * 3 - 1.8)));
    b2.setAttribute("width", String(200 * ease(t * 3 - 2.2)));
    b3.setAttribute("width", String(240 * ease(t * 3 - 2.6)));
  } };
});

/* Scene 5: per-language WER bars */
step("VP-10K pre-training + 10h fine-tune beats fully supervised", "WER % on VoxPopuli test; gray = supervised baseline, teal = + VoxPopuli pre-training", function (g) {
  var rows = [
    ["Sl", 96.5, 26.1], ["It", 45.2, 21.5], ["Fi", 41.6, 17.1], ["Nl", 38.3, 19.7],
    ["En", 30.0, 16.2], ["De", 29.3, 16.2], ["Avg", 37.5, 15.3]
  ];
  var y0 = 125, rh = 46, sc = 7.5;
  var bars = [], vals = [], labs = [], i;
  TX(g, 60, 110, "language", { "font-size": 13, fill: C.dim });
  TX(g, 150, 110, "baseline", { "font-size": 13, fill: C.dim });
  TX(g, 375, 110, "+VP-10K", { "font-size": 13, fill: C.teal });
  for (i = 0; i < rows.length; i++) {
    var y = y0 + i * rh;
    var isAvg = rows[i][0] === "Avg";
    labs.push(TX(g, 60, y + 30, rows[i][0], { fill: isAvg ? C.ink : C.sub, "font-size": 16, "font-weight": isAvg ? 700 : 400 }));
    var bA = bar(g, 150, y + 8, rows[i][1] * sc, 18, isAvg ? C.gray : "#46586b");
    var bB = bar(g, 150, y + 30, rows[i][2] * sc, 18, C.teal);
    bA.__target = rows[i][1] * sc; bB.__target = rows[i][2] * sc;
    bars.push(bA); bars.push(bB);
    vals.push(TX(g, 158 + rows[i][1] * sc, y + 22, String(rows[i][1]), { fill: C.sub, "font-size": 13 }));
    vals.push(TX(g, 158 + rows[i][2] * sc, y + 44, String(rows[i][2]), { fill: C.ink, "font-size": 13, "font-weight": 700 }));
  }
  var note = TX(g, 60, 478, "Every language improves; Slovenian (hardest, least data) drops 96.5 -> 26.1", { "font-size": 14, fill: C.dim });
  return { update: function (t) {
    for (var j = 0; j < bars.length; j++) {
      var e01 = ease(t * 3 - 0.3 - Math.floor(j / 2) * 0.15);
      fade(bars[j], e01);
      bars[j].setAttribute("width", String(bars[j].__target * e01));
    }
    for (var k = 0; k < vals.length; k++) fade(vals[k], ease(t * 3 - 1.8));
    for (var l = 0; l < labs.length; l++) fade(labs[l], ease(t * 3 - 0.3));
    fade(note, ease(t * 3 - 2.2));
  } };
});
/* Scene 6: headline results */
step("Headline: unlabeled radio-level data closes the gap", "VoxPopuli pre-training + 10h labeled audio outperforms fully supervised training on 14 languages", function (g) {
  var big1 = TX(g, 110, 180, "37.5", { fill: C.dim, "font-size": 52, "font-weight": 800 });
  var big2 = TX(g, 480, 180, "15.3", { fill: C.teal, "font-size": 52, "font-weight": 800 });
  arrow(g, 280, 160, 460, 160, C.teal);
  var cap1 = TX(g, 110, 215, "avg WER, supervised", { "font-size": 15 });
  var cap2 = TX(g, 480, 215, "avg WER, +VP-10K", { "font-size": 15 });
  var pct = TX(g, 690, 180, "-59%", { fill: C.teal, "font-size": 40, "font-weight": 800 });
  var r2 = panel(g, 60, 250, 400, 70, C.line);
  var l2 = TX(g, 80, 280, "Slovenian:  96.5 -> 26.1", { fill: C.ink, "font-size": 19, "font-weight": 700 });
  var s2 = TX(g, 80, 305, "the largest relative gain (-73%)", { "font-size": 13, fill: C.dim });
  var r3 = panel(g, 490, 250, 410, 70, C.line);
  var l3 = TX(g, 510, 280, "Common Voice:  12.5 vs 13.8 PER", { fill: C.ink, "font-size": 19, "font-weight": 700 });
  var s3 = TX(g, 510, 305, "VP-10K vs XLSR-10; wins 8/10 languages", { "font-size": 13, fill: C.dim });
  var r4 = panel(g, 60, 350, 840, 70, C.line);
  var l4 = TX(g, 80, 380, "Speech translation:  BLEU 24.5 -> 27.4 (Fr->En)", { fill: C.ink, "font-size": 19, "font-weight": 700 });
  var s4 = TX(g, 80, 405, "self-training on 1.8K h + unlabeled audio, zero parallel target-side ST data", { "font-size": 13, fill: C.dim });
  var foot = TX(g, 60, 465, "400K h of EP speech, released free for the community (Data Collective)", { "font-size": 14, fill: C.teal });
  return { update: function (t) {
    fade(big1, ease(t * 3 - 0.3)); fade(cap1, ease(t * 3 - 0.5));
    fade(big2, ease(t * 3 - 1.0)); fade(cap2, ease(t * 3 - 1.2)); fade(pct, ease(t * 3 - 1.5));
    fade(r2, ease(t * 3 - 1.8)); fade(l2, ease(t * 3 - 1.9)); fade(s2, ease(t * 3 - 1.9));
    fade(r3, ease(t * 3 - 2.1)); fade(l3, ease(t * 3 - 2.2)); fade(s3, ease(t * 3 - 2.2));
    fade(r4, ease(t * 3 - 2.4)); fade(l4, ease(t * 3 - 2.5)); fade(s4, ease(t * 3 - 2.5));
    fade(foot, ease(t * 3 - 2.7));
  } };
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
    TX(svg, 40, 54, "VOXPOPULI", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "400K hours of European Parliament speech: pre-training cuts low-resource WER by 59% on average", { "font-size": 17, fill: C.sub });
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
