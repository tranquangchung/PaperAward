(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};

function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var e = S("text", {x: x, y: y, fill: opts.fill || C.ink, "font-size": opts.fs || 15,
    "font-weight": opts.w || 400, "text-anchor": opts.anchor || "start",
    "font-family": "ui-monospace, Menlo, Consolas, monospace"}, parent);
  e.textContent = str;
  return e;
}
function clamp(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function fade(els, t) {
  for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", typeof t === "number" ? t : 1);
}
function panel(g, x, y, w, h, label, color) {
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 1.2}, p);
  if (label) TX(p, x + 12, y + 20, label, {fill: color || C.sub, fs: 13, w: 700});
  return p;
}
function chip(g, x, y, str, color, fs) {
  fs = fs || 13;
  var wch = str.length * fs * 0.62 + 18;
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: wch, height: fs + 14, rx: (fs + 14) / 2, fill: "none", stroke: color, "stroke-width": 1.2}, p);
  TX(p, x + wch / 2, y + fs + 4, str, {fill: color, fs: fs, anchor: "middle"});
  return p;
}
function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
  var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  if (markerId) a["marker-end"] = "url(#" + markerId + ")";
  return S("line", a, g);
}
function bar(g, x, yTop, w, yBase, color, valTx, label) {
  var p = S("g", {}, g);
  var h = Math.max(0, yBase - yTop);
  S("rect", {x: x, y: yTop, width: w, height: h, rx: 3, fill: color, opacity: 0.85}, p);
  if (valTx) TX(p, x + w / 2, yTop - 6, valTx, {fill: color, fs: 13, anchor: "middle", w: 700});
  if (label) TX(p, x + w / 2, yBase + 16, label, {fill: C.sub, fs: 12, anchor: "middle"});
  return p;
}

var STEPS = [
  {
    cap: "One pair becomes a triple: words, tags, regions",
    foot: "Faster R-CNN adds detected object tags and region features to the sentence",
    build: function (g, t) {
      var els = [];
      var ig = S("g", {}, g);
      panel(ig, 40, 130, 240, 200, "image", C.blue);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) {
        S("rect", {x: 60 + c * 30, y: 160 + r * 26, width: 26, height: 22, rx: 2,
          fill: C.blue, opacity: 0.15 + 0.45 * (((r * 7 + c) * 7919) % 89) / 89}, ig);
      }
      S("rect", {x: 90, y: 196, width: 64, height: 52, fill: "none", stroke: C.teal, "stroke-width": 1.6}, ig);
      S("rect", {x: 176, y: 236, width: 56, height: 44, fill: "none", stroke: C.orange, "stroke-width": 1.6}, ig);
      els.push(ig);
      var mg = S("g", {}, g);
      panel(mg, 350, 170, 200, 120, "Faster R-CNN", C.purple);
      TX(mg, 450, 250, "detector", {fill: C.sub, fs: 12, anchor: "middle"});
      arrow(mg, 285, 230, 346, 230, C.purple, "arrP");
      els.push(mg);
      var wg = S("g", {}, g);
      panel(wg, 610, 120, 310, 62, "words  w", C.teal);
      TX(wg, 626, 162, "\"a dog and a couch\"", {fill: C.teal, fs: 14});
      els.push(wg);
      var qg = S("g", {}, g);
      panel(qg, 610, 200, 310, 62, "object tags  q", C.orange);
      chip(qg, 626, 224, "dog", C.orange);
      chip(qg, 706, 224, "couch", C.orange);
      chip(qg, 812, 224, "table", C.orange);
      els.push(qg);
      var vg = S("g", {}, g);
      panel(vg, 610, 280, 310, 62, "region features  v", C.pink);
      for (var i = 0; i < 12; i++) {
        S("rect", {x: 626 + i * 24, y: 304, width: 18, height: 18, rx: 2, fill: C.pink,
          opacity: 0.3 + 0.5 * ((i * 7919) % 83) / 83}, vg);
      }
      TX(vg, 626 + 12 * 24 + 8, 318, "...", {fill: C.sub, fs: 15});
      TX(vg, 900, 318, "x50", {fill: C.dim, fs: 11});
      els.push(vg);
      arrow(mg, 554, 210, 606, 158, C.purple, "arrP");
      arrow(mg, 554, 230, 606, 230, C.purple, "arrP");
      arrow(mg, 554, 250, 606, 304, C.purple, "arrP");
      chip(g, 350, 380, "one input triple  x = [w, q, v]", C.teal, 14);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "One sequence, two views",
    foot: "modality view: all three streams as peers - dictionary view: regions ground the tags",
    build: function (g, t) {
      var els = [];
      var m = S("g", {}, g);
      panel(m, 60, 130, 840, 130, "modality view   x = [w, q, v]", C.teal);
      TX(m, 80, 175, "[CLS]", {fill: C.sub, fs: 13});
      S("rect", {x: 80, y: 186, width: 330, height: 26, rx: 4, fill: C.teal, opacity: 0.5}, m);
      TX(m, 245, 204, "words  (35 tokens)", {fill: "#0e1217", fs: 13, anchor: "middle", w: 700});
      S("rect", {x: 422, y: 186, width: 150, height: 26, rx: 4, fill: C.orange, opacity: 0.5}, m);
      TX(m, 497, 204, "tags  q", {fill: "#0e1217", fs: 13, anchor: "middle", w: 700});
      S("rect", {x: 584, y: 186, width: 296, height: 26, rx: 4, fill: C.pink, opacity: 0.5}, m);
      TX(m, 732, 204, "50 projected region features  v", {fill: "#0e1217", fs: 13, anchor: "middle", w: 700});
      TX(m, 80, 242, "full attention: every token attends to words, tags, and regions alike", {fill: C.sub, fs: 12});
      els.push(m);
      var d = S("g", {}, g);
      panel(d, 60, 284, 840, 130, "dictionary view   x' = [w, q | v]", C.orange);
      TX(d, 80, 329, "[CLS]", {fill: C.sub, fs: 13});
      S("rect", {x: 80, y: 340, width: 330, height: 26, rx: 4, fill: C.teal, opacity: 0.5}, d);
      TX(d, 245, 358, "words  w", {fill: "#0e1217", fs: 13, anchor: "middle", w: 700});
      S("rect", {x: 422, y: 340, width: 150, height: 26, rx: 4, fill: C.orange, opacity: 0.5}, d);
      TX(d, 497, 358, "tags  q", {fill: "#0e1217", fs: 13, anchor: "middle", w: 700});
      S("rect", {x: 592, y: 340, width: 288, height: 26, rx: 4, fill: "none", stroke: C.pink, "stroke-width": 1.4, "stroke-dasharray": "5 4"}, d);
      TX(d, 736, 358, "regions condition the pair", {fill: C.pink, fs: 13, anchor: "middle"});
      TX(d, 80, 396, "tags must explain the regions: recover language that accounts for the image", {fill: C.sub, fs: 12});
      els.push(d);
      chip(g, 60, 436, "v_i = W [v'_i || z_i] : detector output becomes a BERT-sized token", C.pink, 13);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Loss 1: mask words and tags, keep regions visible",
    foot: "masked token loss - 15% of [w, q] hidden, the image is always in view",
    build: function (g, t) {
      var els = [];
      var pg = S("g", {}, g);
      panel(pg, 60, 130, 840, 140, "sequence  h = [w, q]", C.teal);
      var toks = ["a", "[MASK]", "dog", "sat", "on", "the", "[MASK]"];
      for (var i = 0; i < toks.length; i++) {
        var mask = toks[i] === "[MASK]";
        S("rect", {x: 84 + i * 96, y: 168, width: 86, height: 30, rx: 6,
          fill: mask ? "none" : C.teal, opacity: mask ? 1 : 0.45,
          stroke: mask ? C.orange : "none", "stroke-width": 1.4,
          "stroke-dasharray": mask ? "5 4" : "none"}, pg);
        TX(pg, 127 + i * 96, 188, toks[i], {fill: mask ? C.orange : "#0e1217", fs: 13, anchor: "middle", w: 700});
      }
      var tg = ["dog", "[MASK]", "couch"];
      for (var j = 0; j < tg.length; j++) {
        var m2 = tg[j] === "[MASK]";
        S("rect", {x: 84 + j * 96, y: 214, width: 86, height: 30, rx: 6,
          fill: m2 ? "none" : C.orange, opacity: m2 ? 1 : 0.45,
          stroke: m2 ? C.orange : "none", "stroke-width": 1.4,
          "stroke-dasharray": m2 ? "5 4" : "none"}, pg);
        TX(pg, 127 + j * 96, 234, tg[j], {fill: m2 ? C.orange : "#0e1217", fs: 13, anchor: "middle", w: 700});
      }
      els.push(pg);
      var rg = S("g", {}, g);
      panel(rg, 60, 292, 400, 120, "regions  v  (always visible)", C.pink);
      for (var k = 0; k < 14; k++) {
        S("rect", {x: 80 + k * 26, y: 330, width: 20, height: 20, rx: 2, fill: C.pink,
          opacity: 0.35 + 0.45 * ((k * 7919) % 83) / 83}, rg);
      }
      TX(rg, 80, 384, "each masked token predicted from h + v", {fill: C.sub, fs: 12});
      els.push(rg);
      var lg = S("g", {}, g);
      panel(lg, 500, 292, 400, 120, "masked token loss", C.orange);
      TX(lg, 520, 340, "L_MTL = -E log p(h_i | h_\\i , v)", {fill: C.orange, fs: 15, w: 700});
      TX(lg, 520, 372, "15% mask rate, applied to words and tags", {fill: C.sub, fs: 12});
      els.push(lg);
      arrow(rg, 464, 340, 496, 340, C.pink, "arrP");
      chip(g, 500, 434, "unlike BERT, the image never gets masked", C.teal, 13);
      fade(els, ease(t * 1.6));
    }
  },
{
    cap: "Loss 2: real tags vs polluted tags",
    foot: "contrastive loss - half the time the tags are swapped for a random sequence",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 60, 130, 400, 150, "real sequence   (y = 1)", C.teal);
      TX(a, 80, 176, "q = [dog, couch]", {fill: C.teal, fs: 14, w: 700});
      TX(a, 80, 204, "+ the same image regions v", {fill: C.sub, fs: 12});
      TX(a, 80, 236, "[CLS] -> FC -> real", {fill: C.teal, fs: 13});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 500, 130, 400, 150, "polluted sequence   (y = 0)", C.red);
      TX(b, 520, 176, "q' = [cloud, spoon]  ~50%", {fill: C.red, fs: 14, w: 700});
      TX(b, 520, 204, "random tags drawn from the corpus", {fill: C.sub, fs: 12});
      TX(b, 520, 236, "[CLS] -> FC -> fake", {fill: C.red, fs: 13});
      els.push(b);
      var lg = S("g", {}, g);
      panel(lg, 60, 310, 840, 90, "contrastive loss", C.orange);
      TX(lg, 80, 350, "L_C = -E log p(y | f(h', w))", {fill: C.orange, fs: 16, w: 700});
      TX(lg, 80, 382, "a binary real-vs-fake test on the same image: shapes BERT's word space against tag-image mismatches", {fill: C.sub, fs: 12});
      els.push(lg);
      arrow(a, 260, 284, 260, 306, C.teal, "arrT");
      arrow(b, 700, 284, 700, 306, C.red, "arrT");
      chip(g, 60, 424, "L_pre = L_MTL + L_C : both losses train the same transformer", C.purple, 14);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Why tags work: anchors, then results",
    foot: "same-class words cluster with tags (t-SNE), and every tag source beats the no-tag baseline",
    build: function (g, t) {
      var els = [];
      var w = S("g", {}, g);
      panel(w, 60, 130, 400, 190, "with tags: classes cluster", C.teal);
      var cx = [[150, 200], [280, 250], [200, 165]];
      var cols = [C.teal, C.orange, C.purple];
      for (var c = 0; c < 3; c++) for (var i = 0; i < 9; i++) {
        var a2 = i * 0.698 + c;
        S("circle", {cx: cx[c][0] + 26 * Math.cos(a2) * (0.6 + 0.4 * ((i * 7919) % 31) / 31),
          cy: cx[c][1] + 20 * Math.sin(a2) * (0.6 + 0.4 * ((i * 104729) % 29) / 29),
          r: 3.4, fill: cols[c], opacity: 0.85}, w);
      }
      TX(w, 80, 300, "same color = same object class", {fill: C.sub, fs: 12});
      els.push(w);
      var n = S("g", {}, g);
      panel(n, 500, 130, 400, 190, "without tags: words blur", C.dim);
      for (var j = 0; j < 27; j++) {
        S("circle", {cx: 560 + ((j * 7919) % 300), cy: 170 + ((j * 104729) % 120), r: 3.4,
          fill: cols[j % 3], opacity: 0.4}, n);
      }
      TX(n, 520, 300, "no anchors to pull them together", {fill: C.sub, fs: 12});
      els.push(n);
      var hb = function (v) { return (v - 60) * 2.0; };
      var s = S("g", {}, g);
      panel(s, 60, 344, 840, 130, "Table 4: CIDEr on COCO by tag source", C.orange);
      var base = 452;
      bar(s, 130, base - hb(115.6), 70, base, C.dim, "115.6", "no tags");
      bar(s, 240, base - hb(123.4), 70, base, C.blue, "123.4", "OscarVG");
      bar(s, 350, base - hb(119.5), 70, base, C.blue, "119.5", "OscarOI");
      bar(s, 460, base - hb(137.6), 70, base, C.teal, "137.6", "Oscar");
      TX(s, 580, 400, "VQA 70.9 -> 73.4", {fill: C.sub, fs: 13});
      TX(s, 580, 424, "every source helps;", {fill: C.sub, fs: 12});
      TX(s, 580, 442, "high-precision tags help most", {fill: C.sub, fs: 12});
      els.push(s);
      fade(els, ease(t * 1.6));
    }
  }
];

var DUR = 2600, HOLD = 500;
var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;

function draw() {
  while (stage.lastChild) stage.removeChild(stage.lastChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  btnTx.textContent = playing ? "pause" : "play";
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  if (playing) {
    var el = performance.now() - t0;
    if (el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = performance.now(); draw(); }
  }
  raf = requestAnimationFrame(frame);
}
function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t0 = performance.now(); draw(); }
function btn(parent, x, label, fn) {
  var g = S("g", {cursor: "pointer"}, parent);
  S("rect", {x: x, y: 452, width: 74, height: 26, rx: 13, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, g);
  var tx = S("text", {x: x + 37, y: 470, fill: C.sub, "font-size": 13, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace"}, g);
  tx.textContent = label;
  g.onclick = fn;
  return tx;
}

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;font-family:system-ui,sans-serif;";
  svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = function (id, color) {
    var m = S("marker", {id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, m);
  };
  mk("arrS", C.sub); mk("arrT", C.teal); mk("arrR", C.red); mk("arrP", C.purple); mk("arrB", C.blue); mk("arrO", C.orange);
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  subTx = TX(svg, 40, 84, "Chen, Fan et al., ICCV 2021 - CrossViT", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  btn(svg, 740, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 824, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 908, "next", function () { go(idx + 1); });
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
  t0 = performance.now();
  draw();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
  root.appendChild(wrap);
}
window.PaperAnim = {mount: mount};
})();